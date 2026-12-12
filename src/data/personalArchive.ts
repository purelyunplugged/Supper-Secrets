import {
  ArchiveProgressState,
  LiteraryStoryId,
  PersonalArchiveBookEntry,
  PersonalArchiveDossier,
  PersonalArchiveEvidenceEntry,
  PersonalArchiveState,
  PersonalArchiveWitnessEntry,
} from '../types/archive';
import { resolveActiveMystery } from './customMysteryResolver';
import { getStoryCatalogEntry } from './storyExpansionCatalog';

function toRomanNumeral(num: number): string {
  const value = Math.max(1, Math.min(39, Math.floor(num)));
  const numerals: Array<[number, string]> = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let rem = value;
  let out = '';
  for (const [n, sym] of numerals) {
    while (rem >= n) {
      out += sym;
      rem -= n;
    }
  }
  return out;
}

export function formatInvestigationDateDisplay(date = new Date()): string {
  try {
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '10 December 2026';
  }
}

export function buildPersonalArchiveNumber(
  roomId?: string,
  gameResetCounter = 0,
  date = new Date()
): string {
  const year = date.getFullYear();
  const cleanRoom = (roomId || 'MAIN')
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4)
    .padEnd(4, 'X');
  const seq = toRomanNumeral((gameResetCounter || 0) + 1);
  return `CA-${year}-${cleanRoom}-${seq}`;
}

export function isPersonalArchiveReady(state: ArchiveProgressState): boolean {
  return Boolean(
    state.unlockedChapters?.epilogue ||
      state.milestones?.chapter4Completed ||
      state.chapter4?.stage === 'complete' ||
      state.chapter4?.stage === 'explanation'
  );
}

function getMergedInvestigatorRoster(state: ArchiveProgressState): string[] {
  const registeredGuestNames = Object.values(state.guestProfiles || {})
    .sort((a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.guestId.localeCompare(b.guestId))
    .map((p) => p.name.trim())
    .filter(Boolean);

  const nonPlaceholderSaved = (state.investigatorNames || [])
    .map((n) => n.trim())
    .filter((n) => n && !/^Investigator\s+[IVX0-9]+$/i.test(n));

  const merged = new Set<string>();
  registeredGuestNames.forEach((n) => merged.add(n));
  nonPlaceholderSaved.forEach((n) => merged.add(n));

  if (merged.size > 0) {
    return Array.from(merged);
  }

  return (state.investigatorNames || [])
    .map((n) => n.trim())
    .filter(Boolean)
    .slice(0, 6);
}

function collectGroupTheorySynthesis(state: ArchiveProgressState): string {
  const sections: string[] = [];

  // 1. Collaborative theories & notes placed on The Connections Wall
  const wallNodes = state.connectionsWall?.nodes || [];
  const wallTheoryNodes = wallNodes.filter(
    (n) => n.category === 'theory' || n.category === 'note'
  );
  if (wallTheoryNodes.length > 0) {
    const items = wallTheoryNodes.slice(0, 5).map((n) => {
      const content = n.excerpt?.trim() || n.title.trim();
      const attribution = n.authorName?.trim() ? ` (${n.authorName.trim()})` : '';
      return `• ${n.title.trim()}${content !== n.title.trim() ? `: ${content}` : ''}${attribution}`;
    });
    sections.push(`Table Theories Recorded on the Connections Wall:\n${items.join('\n')}`);
  }

  const labeledEdges = (state.connectionsWall?.edges || []).filter((e) => e.label?.trim());
  if (labeledEdges.length > 0) {
    const nodeMap = new Map(wallNodes.map((n) => [n.id, n.title]));
    const links = labeledEdges.slice(0, 5).map((e) => {
      const from = nodeMap.get(e.fromNodeId) || 'Record';
      const to = nodeMap.get(e.toNodeId) || 'Record';
      return `• ${from} — [${e.label.trim()}] → ${to}`;
    });
    sections.push(`Linked Deductions:\n${links.join('\n')}`);
  }

  // 2. Chapter II Investigators' Report synthesis
  const report = state.chapter2?.report;
  if (report) {
    const reportLines: string[] = [];
    if (report.q1TryingToDo?.trim()) {
      reportLines.push(`Victim’s Apparent Purpose: ${report.q1TryingToDo.trim()}`);
    }
    if (report.q2PossibleRoute?.trim()) {
      reportLines.push(`Suspected Means or Cause: ${report.q2PossibleRoute.trim()}`);
    }
    if (report.q6Unexplained?.trim()) {
      reportLines.push(`Table’s Central Unresolved Question: ${report.q6Unexplained.trim()}`);
    }
    if (reportLines.length > 0) {
      sections.push(`Investigators’ Report Synthesis:\n${reportLines.join('\n')}`);
    }
  }

  // 3. Shared Investigator Board notes
  const boardEntries = (state.boardEntries || [])
    .filter((entry) => entry.category === 'theories' || Boolean(entry.notes?.trim()))
    .slice(0, 4);
  if (boardEntries.length > 0) {
    const lines = boardEntries.map((entry) => `• ${entry.title}: ${entry.notes}`);
    sections.push(`Bench Marginalia:\n${lines.join('\n')}`);
  }

  if (sections.length === 0) {
    return 'Working round the evening table, the sitting circle cross-examined six sworn callers, weighed contradictory timelines against physical exhibits, and traced the concealed cipher binding the four volumes together.';
  }

  return sections.join('\n\n');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function createDefaultPersonalArchiveState(): PersonalArchiveState {
  return {
    currentDossier: null,
    savedDossiers: [],
    releasedToGuests: true,
    lastHostReviewedAt: undefined,
  };
}

export function buildPersonalArchiveDossierFromState(
  state: ArchiveProgressState,
  roomId = 'MAIN',
  existingDraft?: PersonalArchiveDossier | null
): PersonalArchiveDossier {
  const resolved = resolveActiveMystery(state);
  const now = new Date();
  const nowIso = now.toISOString();
  const finalRevealUnlocked = isPersonalArchiveReady(state);

  const ch1BooksRevealed = Boolean(
    finalRevealUnlocked ||
      state.chapter1BookRevealUnlocked ||
      state.milestones?.chapter1Completed ||
      state.fourStoriesSolved ||
      state.chapter1Stage === 'reveal' ||
      state.chapter1Stage === 'completed'
  );

  const selectedBooks: PersonalArchiveBookEntry[] = ch1BooksRevealed
    ? resolved.revealVolumes.map((vol) => {
        const refBook = resolved.fourStoryBooksReference.find((b) => b.id === vol.id);
        const cat = getStoryCatalogEntry(vol.id as LiteraryStoryId);
        return {
          id: vol.id,
          title: vol.title,
          author: vol.author,
          year: vol.year,
          symbolTitle: vol.symbolTitle,
          editionNote: vol.editionNote,
          summary: refBook?.interpretation || cat?.archivalSummary || '',
        };
      })
    : [];

  const ch2Entered = Boolean(
    finalRevealUnlocked ||
      (state.unlockedChapters?.witnesses && state.chapter2?.stage !== 'intro')
  );

  const reviewedWitnessIds = new Set<string>([
    ...(state.chapter2?.reviewedWitnessIds || []),
    ...Object.values(state.chapter2?.reviewedWitnessIdsByGuest || {}).flat(),
  ]);

  const witnesses: PersonalArchiveWitnessEntry[] = ch2Entered
    ? resolved.witnesses.map((w) => {
        const inter = state.chapter2?.interrogations?.[w.id];
        const statementText =
          state.customTexts?.witnessStatements?.[w.id]?.trim() || w.statement;
        const selectedQ =
          inter?.selectedQuestion === 'B'
            ? w.questionB
            : inter?.selectedQuestion === 'A'
              ? w.questionA
              : undefined;
        return {
          id: w.id,
          numberLabel: w.numberLabel,
          name: w.name,
          origin: w.origin,
          portraitUrl: w.portraitUrl,
          statementExcerpt:
            reviewedWitnessIds.has(w.id) || finalRevealUnlocked
              ? statementText
              : 'Deposition filed at the Witness Table.',
          revealedQuestion: inter?.answerRevealed ? selectedQ : undefined,
          revealedAnswer:
            inter?.answerRevealed && inter?.revealedAnswerText?.trim()
              ? inter.revealedAnswerText.trim()
              : undefined,
        };
      })
    : [];

  const examinedEvidenceIds = new Set<string>([
    ...(state.chapter2?.examinedEvidenceIds || []),
    ...Object.values(state.chapter2?.examinedEvidenceIdsByGuest || {}).flat(),
  ]);

  const ch2Completed = Boolean(
    finalRevealUnlocked || state.chapter2?.completed || state.milestones?.chapter2Completed
  );

  const discoveredEvidence: PersonalArchiveEvidenceEntry[] = ch2Entered
    ? resolved.evidence
        .filter((ev) => examinedEvidenceIds.has(ev.id) || (examinedEvidenceIds.size === 0 && ch2Completed))
        .map((ev) => {
          const guestNotes = Object.entries(state.chapter2?.evidenceNotesByGuest || {})
            .map(([, map]) => map?.[ev.id]?.trim())
            .filter(Boolean);
          return {
            id: ev.id,
            numberLabel: ev.numberLabel,
            title: ev.title,
            description:
              state.customTexts?.evidenceDescriptions?.[ev.id]?.trim() || ev.description,
            discoveredByNote: guestNotes[0] || undefined,
          };
        })
    : [];

  const victimBookTitle = getStoryCatalogEntry(resolved.victimStoryId).title;
  const victim = finalRevealUnlocked
    ? {
        name: resolved.victimName,
        bookTitle: victimBookTitle,
        summary: resolved.isClassicPreset
          ? 'Targeted by the Queen of Hearts and fatally wounded in the library with the silver letter opener, Alice suffered genuine death beside the garden stone arch before the remorseful White Rabbit revived her with an unlabelled herbal-and-ozone phial distinct from "DRINK ME".'
          : resolved.victimRoleNote ||
            `${resolved.victimName} of ${victimBookTitle} stood at the quiet centre of the evening’s events.`,
      }
    : {
        name: state.chapter2?.report?.q0WhoMurdered?.trim() || 'Victim Under Inquiry',
        bookTitle: 'Pending Final Verification',
        summary:
          'Full victim dossier and resolution summary will unlock once the Final Reveal is reached.',
      };

  const sixWordUnlocked = Boolean(
    finalRevealUnlocked ||
      state.chapter3?.completed ||
      state.milestones?.chapter3Completed ||
      state.sixWordSolved
  );
  const sixWordFragment = sixWordUnlocked
    ? state.chapter3?.restoredSentence?.trim() || resolved.sixWordDefaultSentence
    : undefined;

  const ch4CipherUnlocked = Boolean(
    finalRevealUnlocked ||
      state.chapter4?.finalMessageStatus === 'correct' ||
      state.chapter4?.completed ||
      state.finalCipherSolved
  );
  const finalCipherMessage = ch4CipherUnlocked
    ? resolved.isClassicPreset
      ? 'LOOK BEHIND THE CLOCK'
      : resolved.chapter4FinalMessageTarget
    : undefined;

  const addendumNote =
    finalRevealUnlocked &&
    state.customTexts?.epilogueResurrectionPublished &&
    state.customTexts?.epilogueResurrectionDetails?.trim()
      ? state.customTexts.epilogueResurrectionDetails.trim()
      : '';

  const finalSolutionFacts = finalRevealUnlocked
    ? [
        ...resolved.epilogueFinalRecord.factualExplanations,
        ...(addendumNote ? [`Archivist’s Sealed Addendum: ${addendumNote}`] : []),
      ]
    : [];

  const finalSolutionSummary = finalRevealUnlocked
    ? [
        resolved.epilogueFinalRecord.revealLines.join(' '),
        state.archivistEnhancements?.finalRegister?.resolutionSummary?.trim() ||
          resolved.finalRegisterSummary,
      ]
        .filter(Boolean)
        .join(' ')
    : 'Sealed until Epilogue — The Final Reveal is opened. No ending revelations appear prematurely.';

  const investigatorNames = getMergedInvestigatorRoster(state);
  const hostArchivistName = state.hostName?.trim() || 'The Presiding Archivist';
  const archivalNumber =
    existingDraft?.archivalNumber?.trim() ||
    buildPersonalArchiveNumber(roomId, state.gameResetCounter, now);

  const generatedCaseSubtitle = finalRevealUnlocked
    ? resolved.isClassicPreset
      ? 'Case Dossier · The Mystery of Alice'
      : `Case Dossier · ${resolved.mysteryExplanationTitle}`
    : 'Provisional Investigation File · In Progress';

  return {
    id: existingDraft?.id || `dossier-${archivalNumber.toLowerCase()}-${now.getTime()}`,
    archivalNumber,
    dossierTitle:
      existingDraft?.editedByHost && existingDraft.dossierTitle.trim()
        ? existingDraft.dossierTitle
        : "The Investigators' Personal Archive",
    caseSubtitle:
      existingDraft?.editedByHost && existingDraft.caseSubtitle.trim()
        ? existingDraft.caseSubtitle
        : generatedCaseSubtitle,
    investigationDate:
      existingDraft?.editedByHost && existingDraft.investigationDate.trim()
        ? existingDraft.investigationDate
        : formatInvestigationDateDisplay(now),
    generatedAt: existingDraft?.generatedAt || nowIso,
    updatedAt: nowIso,
    dedicationNote:
      existingDraft?.editedByHost && existingDraft.dedicationNote.trim()
        ? existingDraft.dedicationNote
        : 'Compiled from the restored ledgers, sworn depositions, physical exhibits, and closing record of this evening’s sitting circle.',
    investigatorNames,
    hostArchivistName,
    isFinalRevealUnlocked: finalRevealUnlocked,
    selectedBooks,
    victim,
    witnesses,
    discoveredEvidence,
    totalEvidenceInCase: resolved.evidence.length,
    groupTheory:
      existingDraft?.editedByHost && existingDraft.groupTheory.trim()
        ? existingDraft.groupTheory
        : collectGroupTheorySynthesis(state),
    sixWordFragment,
    finalCipherMessage,
    finalSolutionHeadline: finalRevealUnlocked
      ? resolved.epilogueFinalRecord.title
      : 'Sealed Pending Final Reveal',
    finalSolutionSummary:
      existingDraft?.editedByHost &&
      finalRevealUnlocked &&
      existingDraft.finalSolutionSummary.trim()
        ? existingDraft.finalSolutionSummary
        : finalSolutionSummary,
    finalSolutionFacts,
    hostClosingNote:
      existingDraft?.hostClosingNote?.trim() ||
      (finalRevealUnlocked
        ? 'The records have been restored, the witnesses weighed, and this personal folio entered into the permanent keeping of the Archive.'
        : 'Field records compiled mid-inquiry; closing findings remain withheld until Epilogue.'),
    hootsworthSignatory: 'Professor Aurelius Hootsworth',
    hootsworthAttestation:
      existingDraft?.hootsworthAttestation?.trim() ||
      'Keeper of Manuscripts & Seal · Certified Complete at Close of Inquiry',
    editedByHost: Boolean(existingDraft?.editedByHost),
    savedAt: existingDraft?.savedAt,
  };
}

export function buildPrintablePersonalArchiveHtml(dossier: PersonalArchiveDossier): {
  filename: string;
  html: string;
} {
  const safeNum = dossier.archivalNumber.replace(/[^A-Za-z0-9-_]+/g, '-');
  const filename = `personal-archive-${safeNum.toLowerCase()}.html`;

  const booksHtml =
    dossier.selectedBooks.length > 0
      ? dossier.selectedBooks
          .map(
            (book) => `
          <div class="box">
            <div class="kicker">${escapeHtml(book.symbolTitle)} · ${escapeHtml(String(book.year))}</div>
            <h4>${escapeHtml(book.title)}</h4>
            <p class="muted">${escapeHtml(book.author)} · ${escapeHtml(book.editionNote)}</p>
            <p>${escapeHtml(book.summary)}</p>
          </div>`
          )
          .join('')
      : '<p class="muted"><em>Selected volumes awaiting Chapter I identification.</em></p>';

  const witnessesHtml =
    dossier.witnesses.length > 0
      ? dossier.witnesses
          .map(
            (w) => `
          <div class="box">
            <div class="kicker">${escapeHtml(w.numberLabel)} · ${escapeHtml(w.origin)}</div>
            <h4>${escapeHtml(w.name)}</h4>
            <p>${escapeHtml(w.statementExcerpt)}</p>
            ${
              w.revealedAnswer
                ? `<p class="followup"><strong>Cross-Examination:</strong> ${escapeHtml(
                    w.revealedQuestion || 'Question Recorded'
                  )}<br/><em>“${escapeHtml(w.revealedAnswer)}”</em></p>`
                : ''
            }
          </div>`
          )
          .join('')
      : '<p class="muted"><em>Witness room depositions not yet unsealed.</em></p>';

  const evidenceHtml =
    dossier.discoveredEvidence.length > 0
      ? dossier.discoveredEvidence
          .map(
            (ev) => `
          <div class="box">
            <div class="kicker">${escapeHtml(ev.numberLabel)}</div>
            <h4>${escapeHtml(ev.title)}</h4>
            <p>${escapeHtml(ev.description)}</p>
            ${
              ev.discoveredByNote
                ? `<p class="muted"><em>Table Note: ${escapeHtml(ev.discoveredByNote)}</em></p>`
                : ''
            }
          </div>`
          )
          .join('')
      : '<p class="muted"><em>No physical exhibits catalogued on record yet.</em></p>';

  const factsHtml =
    dossier.finalSolutionFacts.length > 0
      ? `<ul class="facts">${dossier.finalSolutionFacts
          .map((fact) => `<li>${escapeHtml(fact)}</li>`)
          .join('')}</ul>`
      : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(dossier.dossierTitle)} — ${escapeHtml(dossier.archivalNumber)}</title>
  <style>
    @page { margin: 16mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      background: #ffffff;
      color: #211811;
      font-family: Georgia, "Times New Roman", serif;
      line-height: 1.62;
    }
    .folio {
      max-width: 780px;
      margin: 0 auto 28px auto;
      background: #f6eedc;
      border: 2px solid #8a6c34;
      padding: 38px 42px;
      box-shadow: inset 0 0 0 1px rgba(138, 108, 52, 0.35);
      page-break-after: always;
    }
    .folio:last-child { page-break-after: auto; }
    .cover {
      text-align: center;
      border: 3px double #7a5c28;
      padding: 54px 44px;
    }
    .kicker {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.22em;
      color: #6b1b21;
      margin: 0 0 6px 0;
      font-weight: 600;
    }
    h1 {
      font-size: 34px;
      letter-spacing: 0.06em;
      margin: 8px 0 6px 0;
      color: #1d150e;
    }
    h2 {
      font-size: 22px;
      margin: 0 0 12px 0;
      color: #1d150e;
      border-bottom: 1px solid rgba(138, 108, 52, 0.45);
      padding-bottom: 6px;
    }
    h3 {
      font-size: 16px;
      margin: 18px 0 8px 0;
      color: #5a421d;
      text-transform: uppercase;
      letter-spacing: 0.14em;
    }
    h4 {
      font-size: 16px;
      margin: 0 0 4px 0;
      color: #1d150e;
    }
    p { margin: 0 0 10px 0; font-size: 13.5px; }
    .muted { color: #5b4936; font-size: 12.5px; }
    .rule { border: 0; border-top: 1px solid rgba(138, 108, 52, 0.48); margin: 22px auto; }
    .archive-num {
      display: inline-block;
      border: 1px solid #8a6c34;
      background: #fbf5e6;
      padding: 6px 16px;
      font-size: 12px;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #6b1b21;
      margin-bottom: 22px;
    }
    .seal {
      width: 68px;
      height: 68px;
      border-radius: 999px;
      border: 2px solid #591117;
      background: #7b1720;
      color: #f4e2bd;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      letter-spacing: 0.14em;
      margin: 18px auto;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-bottom: 14px;
    }
    .box {
      background: #fbf6ea;
      border: 1px solid rgba(138, 108, 52, 0.45);
      padding: 12px 14px;
      page-break-inside: avoid;
    }
    .followup {
      margin-top: 8px;
      padding-top: 6px;
      border-top: 1px dashed rgba(138, 108, 52, 0.35);
      font-size: 12.5px;
    }
    .facts {
      margin: 10px 0 0 18px;
      padding: 0;
      font-size: 13px;
    }
    .facts li { margin-bottom: 6px; }
    .pre { white-space: pre-line; }
    .sig-block {
      margin-top: 26px;
      padding-top: 16px;
      border-top: 1px solid rgba(138, 108, 52, 0.45);
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 20px;
    }
    .sig-script {
      font-family: "Brush Script MT", "Cormorant Garamond", Georgia, cursive;
      font-style: italic;
      font-size: 26px;
      color: #6b1b21;
      line-height: 1.1;
    }
  </style>
</head>
<body>
  <section class="folio cover">
    <p class="kicker">The Chaptered Archive · Department of Literary Restorations</p>
    <div class="archive-num">Archival No. ${escapeHtml(dossier.archivalNumber)}</div>
    <h1>${escapeHtml(dossier.dossierTitle)}</h1>
    <p style="font-style: italic; font-size: 17px; color: #5b4936;">${escapeHtml(
      dossier.caseSubtitle
    )}</p>
    <hr class="rule" style="max-width: 260px;" />
    <p style="max-width: 520px; margin: 0 auto 22px auto;">${escapeHtml(
      dossier.dedicationNote
    )}</p>
    <div class="seal">ARCHIVE</div>
    <div class="grid-2" style="text-align: left; margin-top: 22px;">
      <div class="box">
        <div class="kicker">Investigation Date</div>
        <p><strong>${escapeHtml(dossier.investigationDate)}</strong></p>
      </div>
      <div class="box">
        <div class="kicker">Presiding Archivist</div>
        <p><strong>${escapeHtml(dossier.hostArchivistName)}</strong></p>
      </div>
    </div>
    <div class="box" style="text-align: left;">
      <div class="kicker">Sitting Investigators</div>
      <p>${escapeHtml(
        dossier.investigatorNames.length > 0
          ? dossier.investigatorNames.join(' · ')
          : 'The Sitting Circle of Investigators'
      )}</p>
    </div>
    <div class="sig-block" style="text-align: left;">
      <div>
        <div class="sig-script">${escapeHtml(dossier.hootsworthSignatory)}</div>
        <div class="kicker" style="margin-top: 4px;">${escapeHtml(
          dossier.hootsworthAttestation
        )}</div>
      </div>
      <div class="muted">Folio Cover · ${escapeHtml(dossier.archivalNumber)}</div>
    </div>
  </section>

  <section class="folio">
    <p class="kicker">Folio I · Restored Volumes &amp; Central Victim · ${escapeHtml(
      dossier.archivalNumber
    )}</p>
    <h2>Selected Books &amp; Victim Record</h2>
    <h3>I. The Four Selected Volumes</h3>
    <div class="grid-2">${booksHtml}</div>
    <h3>II. Victim Under Inquiry</h3>
    <div class="box">
      <div class="kicker">${escapeHtml(dossier.victim.bookTitle)}</div>
      <h4>${escapeHtml(dossier.victim.name)}</h4>
      <p>${escapeHtml(dossier.victim.summary)}</p>
    </div>
  </section>

  <section class="folio">
    <p class="kicker">Folio II · Depositions &amp; Exhibits · ${escapeHtml(
      dossier.archivalNumber
    )}</p>
    <h2>The Six Witnesses &amp; Discovered Evidence</h2>
    <h3>III. The Six Sworn Witnesses</h3>
    <div class="grid-2">${witnessesHtml}</div>
    <h3>IV. Discovered Physical Evidence (${dossier.discoveredEvidence.length}/${
      dossier.totalEvidenceInCase
    } Catalogued)</h3>
    <div class="grid-2">${evidenceHtml}</div>
  </section>

  <section class="folio">
    <p class="kicker">Folio III · Synthesis &amp; Final Record · ${escapeHtml(
      dossier.archivalNumber
    )}</p>
    <h2>Group Theory &amp; Final Solution</h2>
    <h3>V. Collective Table Theory</h3>
    <div class="box">
      <p class="pre">${escapeHtml(dossier.groupTheory)}</p>
    </div>
    <h3>VI. Final Solution &amp; Official Reconstruction</h3>
    <div class="box">
      <div class="kicker">${escapeHtml(dossier.finalSolutionHeadline)}</div>
      <p>${escapeHtml(dossier.finalSolutionSummary)}</p>
      ${
        dossier.sixWordFragment
          ? `<p><strong>Restored Six-Word Fragment:</strong> <em>“${escapeHtml(
              dossier.sixWordFragment
            )}”</em></p>`
          : ''
      }
      ${
        dossier.finalCipherMessage
          ? `<p><strong>Final Cipher Directive:</strong> <strong>${escapeHtml(
              dossier.finalCipherMessage
            )}</strong></p>`
          : ''
      }
      ${factsHtml}
    </div>
    <h3>VII. Keeper’s Closing Attestation</h3>
    <p>${escapeHtml(dossier.hostClosingNote)}</p>
    <div class="sig-block">
      <div>
        <div class="sig-script">${escapeHtml(dossier.hootsworthSignatory)}</div>
        <div class="kicker" style="margin-top: 4px;">${escapeHtml(
          dossier.hootsworthAttestation
        )}</div>
      </div>
      <div class="muted">${escapeHtml(dossier.investigationDate)} · ${escapeHtml(
        dossier.archivalNumber
      )}</div>
    </div>
  </section>
</body>
</html>`;

  return { filename, html };
}
