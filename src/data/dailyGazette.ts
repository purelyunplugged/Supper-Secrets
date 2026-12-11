import {
  ArchiveProgressState,
  Chapter4SymbolId,
  DailyGazetteState,
  GazetteDispatchColumn,
  GazetteEditionKind,
  GazetteEditionRecord,
} from '../types/archive';
import { resolveActiveMystery } from './customMysteryResolver';
import { buildLivingTimelineSnapshot } from './livingTimeline';

export interface GazetteEditionBlueprintMeta {
  id: string;
  kind: GazetteEditionKind;
  issueNumber: string;
  editionLabel: string;
  momentHint: string;
  isFinalEdition?: boolean;
}

export const GAZETTE_EDITION_BLUEPRINTS: GazetteEditionBlueprintMeta[] = [
  {
    id: 'edition-prologue',
    kind: 'prologue',
    issueNumber: 'NO. I',
    editionLabel: 'Evening Extra',
    momentHint: 'Release after the Prologue dossier is unsealed and guests join the table.',
  },
  {
    id: 'edition-ch1',
    kind: 'chapter-1',
    issueNumber: 'NO. II',
    editionLabel: 'First Supplement',
    momentHint: 'Release after Chapter I as envelopes open and the four works are identified.',
  },
  {
    id: 'edition-ch2',
    kind: 'chapter-2',
    issueNumber: 'NO. III',
    editionLabel: 'Mid-Evening Chronicle',
    momentHint: 'Release during or after Chapter II as testimonies and exhibits enter the record.',
  },
  {
    id: 'edition-ch3',
    kind: 'chapter-3',
    issueNumber: 'NO. IV',
    editionLabel: 'Late Night Dispatch',
    momentHint: 'Release after Chapter III or as Chapter IV cipher coordinates begin surface.',
  },
  {
    id: 'edition-final',
    kind: 'final-commemorative',
    issueNumber: 'FINAL EDITION',
    editionLabel: 'Commemorative Broadsheet',
    momentHint: 'Release at the evening’s close as a printable record of all verified discoveries.',
    isFinalEdition: true,
  },
];

export interface RevealedGazetteFacts {
  tableCode: string;
  hostArchivistLabel: string;
  investigatorNames: string[];
  prologueRevealed: boolean;
  openedEnvelopeLabels: string[];
  chapter1BooksRevealed: boolean;
  revealedVolumes: Array<{ title: string; author: string; year: string }>;
  reviewedWitnesses: Array<{ name: string; bookTitle: string; statement: string }>;
  totalWitnessesInCase: number;
  examinedEvidence: Array<{ title: string; category: string; description: string; tableNote?: string }>;
  totalEvidenceInCase: number;
  revealedFollowUps: Array<{ witnessName: string; answerText: string }>;
  revealedContradictions: Array<{ title: string; summary: string }>;
  victimIdentityKnown: boolean;
  revealedVictimName: string;
  mechanismKnown: boolean;
  mechanismNote: string;
  reasonKnown: boolean;
  reasonNote: string;
  timelineReportKnown: boolean;
  timelineReportNote: string;
  chapter2Completed: boolean;
  ch3AnsweredCount: number;
  ch3TotalQuestions: number;
  ch3OpenedEnvelopesCount: number;
  chapter3Solved: boolean;
  revealedSixWordSentence: string;
  ch4CatalogueDone: boolean;
  ch4ChronologyDone: boolean;
  chronologyTitlesInOrder: string[];
  recoveredCipherWords: Array<{ symbolId: Chapter4SymbolId; word: string }>;
  ch4MessageDeciphered: boolean;
  revealedFinalMessage: string;
  ch4EnvelopeRecovered: boolean;
  ch4LetterUnlocked: boolean;
  victimLetterTitle: string;
  victimLetterExcerpt: string;
  ch4ExplanationUnlocked: boolean;
  mysteryExplanationTitle: string;
  mysteryExplanationLead: string;
  epiloguePublished: boolean;
  isCustomMystery: boolean;
}

function getEffectiveWitnessStatement(
  state: ArchiveProgressState,
  witnessId: string,
  fallback: string
): string {
  const override = state.customTexts?.witnessStatements?.[witnessId];
  return override && override.trim() ? override.trim() : fallback;
}

function getEffectiveEvidenceDescription(
  state: ArchiveProgressState,
  evidenceId: string,
  fallback: string
): string {
  const override = state.customTexts?.evidenceDescriptions?.[evidenceId];
  return override && override.trim() ? override.trim() : fallback;
}

function excerptText(text: string, maxLength = 210): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  const sliced = normalized.slice(0, maxLength);
  const lastBreak = Math.max(sliced.lastIndexOf('. '), sliced.lastIndexOf('; '), sliced.lastIndexOf(' '));
  return `${(lastBreak > 90 ? sliced.slice(0, lastBreak) : sliced).trim()}…`;
}

/**
 * Collects strictly verified, ALREADY-REVEALED facts from current game state.
 * Never touches unexamined evidence, unreviewed witness accounts, hidden secrets,
 * or unreached chapters/culprit reveals.
 */
export function collectRevealedGazetteFacts(
  state?: ArchiveProgressState
): RevealedGazetteFacts {
  if (!state) {
    return {
      tableCode: 'THE CHAPTERED ARCHIVE',
      hostArchivistLabel: 'The Chief Archivist',
      investigatorNames: [],
      prologueRevealed: false,
      openedEnvelopeLabels: [],
      chapter1BooksRevealed: false,
      revealedVolumes: [],
      reviewedWitnesses: [],
      totalWitnessesInCase: 6,
      examinedEvidence: [],
      totalEvidenceInCase: 6,
      revealedFollowUps: [],
      revealedContradictions: [],
      victimIdentityKnown: false,
      revealedVictimName: 'the unnamed scholar',
      mechanismKnown: false,
      mechanismNote: '',
      reasonKnown: false,
      reasonNote: '',
      timelineReportKnown: false,
      timelineReportNote: '',
      chapter2Completed: false,
      ch3AnsweredCount: 0,
      ch3TotalQuestions: 6,
      ch3OpenedEnvelopesCount: 0,
      chapter3Solved: false,
      revealedSixWordSentence: '',
      ch4CatalogueDone: false,
      ch4ChronologyDone: false,
      chronologyTitlesInOrder: [],
      recoveredCipherWords: [],
      ch4MessageDeciphered: false,
      revealedFinalMessage: '',
      ch4EnvelopeRecovered: false,
      ch4LetterUnlocked: false,
      victimLetterTitle: '',
      victimLetterExcerpt: '',
      ch4ExplanationUnlocked: false,
      mysteryExplanationTitle: '',
      mysteryExplanationLead: '',
      epiloguePublished: false,
      isCustomMystery: false,
    };
  }

  const resolved = resolveActiveMystery(state);
  const timelineSnapshot = buildLivingTimelineSnapshot(state);

  const hostArchivistLabel =
    state.hostName && state.hostName.trim()
      ? `${state.hostName.trim()} (Chief Archivist)`
      : 'The Chief Archivist';

  const investigatorNames = Object.values(state.guestProfiles || {})
    .sort((a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.guestId.localeCompare(b.guestId))
    .map((g) => g.name.trim())
    .filter(Boolean);

  const prologueRevealed = Boolean(
    state.investigationConfirmed ||
      state.prologueUnfolded ||
      state.unlockedChapters?.['four-stories']
  );

  const openedEnvelopeLabels = Object.values(state.chapter1Envelopes || {})
    .filter((env) => env.status !== 'not-opened' || Boolean(state.chapter1EnvelopeShared?.[env.id]))
    .map((env) => env.label || `Envelope ${env.romanNumeral}`);

  const chapter1BooksRevealed = Boolean(
    state.chapter1BookRevealUnlocked ||
      state.milestones?.chapter1Completed ||
      state.fourStoriesSolved ||
      state.chapter1Stage === 'reveal' ||
      state.chapter1Stage === 'completed'
  );

  const revealedVolumes = chapter1BooksRevealed
    ? resolved.revealVolumes.map((v) => ({
        title: v.title,
        author: v.author,
        year: v.year,
      }))
    : [];

  const reviewedIdSet = new Set(state.chapter2?.reviewedWitnessIds || []);
  const reviewedWitnesses = resolved.witnesses
    .filter((w) => reviewedIdSet.has(w.id))
    .map((w) => ({
      name: w.name,
      bookTitle: w.origin,
      statement: excerptText(getEffectiveWitnessStatement(state, w.id, w.statement), 220),
    }));

  const examinedIdSet = new Set(state.chapter2?.examinedEvidenceIds || []);
  const examinedEvidence = resolved.evidence
    .filter((ev) => examinedIdSet.has(ev.id))
    .map((ev) => ({
      title: ev.title,
      category: ev.numberLabel,
      description: excerptText(
        getEffectiveEvidenceDescription(state, ev.id, ev.description),
        195
      ),
      tableNote: state.chapter2?.evidenceNotes?.[ev.id]?.trim() || undefined,
    }));

  const interrogations = state.chapter2?.interrogations || {};
  const revealedFollowUps = resolved.witnesses
    .map((w) => {
      const record = interrogations[w.id];
      const text = record?.revealedAnswerText?.trim();
      if (!record?.answerRevealed || !text) return null;
      return {
        witnessName: w.name,
        answerText: excerptText(text, 190),
      };
    })
    .filter((entry): entry is { witnessName: string; answerText: string } => Boolean(entry));

  const revealedContradictions = timelineSnapshot.revealedContradictions.map((c) => ({
    title: c.title,
    summary: c.summary,
  }));

  const report = state.chapter2?.report;
  const stepReviews = report?.stepReviews;
  const chapter2Completed = Boolean(
    state.chapter2?.completed || state.milestones?.chapter2Completed
  );

  const ch4Stage = state.chapter4?.stage || 'intro';
  const epiloguePublished = Boolean(state.customTexts?.epilogueResurrectionPublished);
  const ch4LetterUnlocked = Boolean(
    state.chapter4?.letterUnlockedByHost ||
      state.chapter4?.explanationUnlockedByHost ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );
  const ch4ExplanationUnlocked = Boolean(
    state.chapter4?.explanationUnlockedByHost ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete' ||
      epiloguePublished
  );

  const victimIdentityKnown = Boolean(
    stepReviews?.q1WhoMurdered?.status === 'approved' ||
      chapter2Completed ||
      ch4LetterUnlocked ||
      ch4ExplanationUnlocked
  );
  const revealedVictimName = victimIdentityKnown
    ? resolved.victimName
    : 'the unnamed scholar';

  const mechanismKnown = Boolean(
    stepReviews?.q2ReallyMurdered?.status === 'approved' || chapter2Completed
  );
  const mechanismNote =
    mechanismKnown && report?.q0IsSheReallyMurdered?.trim()
      ? report.q0IsSheReallyMurdered.trim()
      : mechanismKnown
      ? 'Physical markings and testimonies established the mechanism of the disturbance.'
      : '';

  const reasonKnown = Boolean(
    stepReviews?.q3TryingToDo?.status === 'approved' || chapter2Completed
  );
  const reasonNote =
    reasonKnown && report?.q1TryingToDo?.trim()
      ? report.q1TryingToDo.trim()
      : reasonKnown
      ? 'Investigators verified the underlying purpose behind the Archive disturbance.'
      : '';

  const timelineReportKnown = Boolean(
    stepReviews?.q4PossibleRoute?.status === 'approved' || chapter2Completed
  );
  const timelineReportNote =
    timelineReportKnown && report?.q2PossibleRoute?.trim()
      ? report.q2PossibleRoute.trim()
      : timelineReportKnown
      ? 'The sequence of candlelit encounters along the Archive corridor has been verified.'
      : '';

  const ch3AnsweredCount = Object.values(state.chapter3?.answeredQuestions || {}).filter(
    (q) => q?.isCorrect
  ).length;
  const ch3OpenedEnvelopesCount = (state.chapter3?.openedEnvelopeIndices || []).length;
  const chapter3Solved = Boolean(
    state.chapter3?.completed || state.milestones?.chapter3Completed || state.sixWordSolved
  );
  const revealedSixWordSentence = chapter3Solved
    ? state.chapter3?.restoredSentence?.trim() || resolved.sixWordDefaultSentence
    : '';

  const ch4CatalogueDone = Boolean(
    state.chapter4?.catalogueStatus === 'correct' ||
      ch4Stage === 'catalogue-restored' ||
      ch4Stage === 'chronology-restored' ||
      ch4Stage === 'words-recovered' ||
      ch4Stage === 'message-deciphered' ||
      ch4Stage === 'searching-clock' ||
      ch4Stage === 'envelope-recovered' ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );

  const ch4ChronologyDone = Boolean(
    state.chapter4?.chronologyStatus === 'correct' ||
      ch4Stage === 'chronology-restored' ||
      ch4Stage === 'words-recovered' ||
      ch4Stage === 'message-deciphered' ||
      ch4Stage === 'searching-clock' ||
      ch4Stage === 'envelope-recovered' ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );

  const chronologyTitlesInOrder = ch4ChronologyDone
    ? resolved.chapter4ChronologyOrderBookIds.map((bookId) => {
        const match = resolved.chapter4BookOptions.find((b) => b.id === bookId);
        return match ? `${match.title} (${match.author})` : bookId;
      })
    : [];

  const symbolOrder: Chapter4SymbolId[] = ['rose', 'creature', 'rabbit', 'green-light'];
  const recoveredCipherWords = symbolOrder
    .map((symbolId) => {
      const sub = state.chapter4?.wordSubmissions?.[symbolId];
      if (sub?.status === 'correct' && sub.enteredWord?.trim()) {
        return {
          symbolId,
          word: sub.enteredWord.trim().toUpperCase(),
        };
      }
      return null;
    })
    .filter((entry): entry is { symbolId: Chapter4SymbolId; word: string } => Boolean(entry));

  const ch4MessageDeciphered = Boolean(
    state.chapter4?.finalMessageStatus === 'correct' ||
      ch4Stage === 'message-deciphered' ||
      ch4Stage === 'searching-clock' ||
      ch4Stage === 'envelope-recovered' ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );
  const revealedFinalMessage = ch4MessageDeciphered
    ? resolved.chapter4FinalMessageTarget
    : '';

  const ch4EnvelopeRecovered = Boolean(
    state.chapter4?.envelopeRecoveredByHost ||
      ch4Stage === 'envelope-recovered' ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );

  const victimLetterExcerpt = ch4LetterUnlocked
    ? excerptText(
        state.customTexts?.aliceLetterBody?.trim() || resolved.victimLetterBody,
        240
      )
    : '';

  const mysteryExplanationLead = ch4ExplanationUnlocked
    ? excerptText(
        resolved.mysteryExplanationParagraphs[0] ||
          resolved.epilogueFinalRecord.revealLines.join(' '),
        250
      )
    : '';

  return {
    tableCode: 'THE CHAPTERED ARCHIVE',
    hostArchivistLabel,
    investigatorNames,
    prologueRevealed,
    openedEnvelopeLabels,
    chapter1BooksRevealed,
    revealedVolumes,
    reviewedWitnesses,
    totalWitnessesInCase: resolved.witnesses.length,
    examinedEvidence,
    totalEvidenceInCase: resolved.evidence.length,
    revealedFollowUps,
    revealedContradictions,
    victimIdentityKnown,
    revealedVictimName,
    mechanismKnown,
    mechanismNote,
    reasonKnown,
    reasonNote,
    timelineReportKnown,
    timelineReportNote,
    chapter2Completed,
    ch3AnsweredCount,
    ch3TotalQuestions: resolved.quizQuestions.length,
    ch3OpenedEnvelopesCount,
    chapter3Solved,
    revealedSixWordSentence,
    ch4CatalogueDone,
    ch4ChronologyDone,
    chronologyTitlesInOrder,
    recoveredCipherWords,
    ch4MessageDeciphered,
    revealedFinalMessage,
    ch4EnvelopeRecovered,
    ch4LetterUnlocked,
    victimLetterTitle: ch4LetterUnlocked
      ? state.customTexts?.aliceLetterTitle?.trim() || resolved.victimLetterTitle
      : '',
    victimLetterExcerpt,
    ch4ExplanationUnlocked,
    mysteryExplanationTitle: ch4ExplanationUnlocked ? resolved.mysteryExplanationTitle : '',
    mysteryExplanationLead,
    epiloguePublished,
    isCustomMystery: !resolved.isClassicPreset,
  };
}

function formatInvestigatorList(names: string[]): string {
  if (names.length === 0) return 'an assembly of invited scholars';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function generateGazetteEditionFromRevealedState(
  state: ArchiveProgressState | undefined,
  editionId: string,
  previousRecord?: GazetteEditionRecord
): GazetteEditionRecord {
  const meta =
    GAZETTE_EDITION_BLUEPRINTS.find((b) => b.id === editionId) || GAZETTE_EDITION_BLUEPRINTS[0];
  const facts = collectRevealedGazetteFacts(state);
  const nowIso = new Date().toISOString();
  const baseDateline = 'LONDON · ARCHIVE QUARTER · CANDLELIT EVENING EDITION';

  const rosterLine =
    facts.investigatorNames.length > 0
      ? `Seated at the Inquiry Table: ${formatInvestigatorList(facts.investigatorNames)}.`
      : 'Seated Investigators: The full bench is presently taking its places.';

  if (meta.kind === 'prologue') {
    const dispatches: GazetteDispatchColumn[] = [
      {
        id: 'pro-1',
        rubric: 'Reading Room Dispatch',
        headline: facts.prologueRevealed
          ? 'Unsealed Memorandum Confirms Four Volumes Disturbed'
          : 'Sealed Archivist Envelope Awaits Breaking of Wax',
        body: facts.prologueRevealed
          ? 'According to the confidential memorandum now placed before the table, four bound literary volumes were discovered out of place and a handful of troubling objects recovered from the wing. Six witnesses stand named for preliminary inquiry.'
          : 'A heavy cream envelope stamped by the Chief Archivist rests upon the reading baize. Until the table confirms its seal, particulars of the disturbance remain locked inside the folder.',
      },
      {
        id: 'pro-2',
        rubric: 'Table Register',
        headline: `${Math.max(1, facts.investigatorNames.length)} Correspondents Enter the Wing`,
        body: `${rosterLine} All private journals and notebooks have been issued under the supervision of ${facts.hostArchivistLabel}. Correspondents are reminded that appearances inside the Archive seldom tell the whole tale.`,
      },
      {
        id: 'pro-3',
        rubric: 'Editorial Caution',
        headline: 'Identity of Missing Figure Strictly Withheld',
        body: facts.victimIdentityKnown
          ? `Latest ledger filings have now placed the name of ${facts.revealedVictimName} upon the record, though the surrounding motives remain under close examination.`
          : 'Rumours circulating along the corridor remain unverified. Out of prudence, neither the identity of the missing scholar nor any culprit may be printed until authenticated by evidence.',
      },
    ];

    return {
      id: meta.id,
      kind: meta.kind,
      issueNumber: meta.issueNumber,
      editionLabel: meta.editionLabel,
      momentHint: meta.momentHint,
      dateline: baseDateline,
      mastheadMotto: 'Printed by Candlelight · Verified Fact Only · No Premature Surmise',
      bannerHeadline: facts.prologueRevealed
        ? 'GRAVE INCIDENT STIRS PRIVATE LITERARY ARCHIVE'
        : 'URGENT SUMMONS ISSUED FROM THE ARCHIVE WING',
      deck: facts.prologueRevealed
        ? 'Confidential incident memorandum unsealed before assembled investigators; four volumes and physical items noted at the scene.'
        : 'Guests assemble under lamp-light as the Chief Archivist prepares to break the opening seal.',
      byline: `By Our Archive Correspondent · Supervised by ${facts.hostArchivistLabel}`,
      leadTitle: facts.prologueRevealed
        ? 'An Evening of Closed Doors & Questioned Witnesses'
        : 'Doors Shut Upon the Private Collection',
      leadBody: facts.prologueRevealed
        ? 'Consternation swept the candlelit reading room this evening after an official memorandum confirmed foul play within the private literary archive. Though the identity of the injured party remains guarded, initial inspection noted four disturbed volumes alongside a sealed letter, a mysterious bottle, and an object suspected as a weapon. No reliable conclusion has yet been reached, and the assembled table has been tasked with weighing every statement.'
        : 'A summons stamped in crimson wax has gathered invited readers to the emerald table. Quiet footsteps have been heard above the stacks, and lamps remain lit behind the inner study curtains. Further particulars await the unsealing of the Archivist’s preliminary report.',
      pullQuote: '“You are advised not to trust appearances. The archive has a history of keeping secrets.”',
      caption: 'Fig. 1 — Engraving of the Archive Brass Press & Private Dispatch Folio.',
      dispatches,
      notices: [
        rosterLine,
        'NOTICE TO READERS: Conjecture unaccompanied by docketed proof will not be printed in these columns.',
        'DESK REMINDER: The Secret Reading Room opens solely at the Chief Archivist’s discretion.',
      ],
      status: previousRecord?.status || 'draft',
      publishedAt: previousRecord?.publishedAt,
      editedByHost: false,
      lastSyncedFromRevealAt: nowIso,
    };
  }

  if (meta.kind === 'chapter-1') {
    const dispatches: GazetteDispatchColumn[] = [
      {
        id: 'ch1-1',
        rubric: 'Catalogue Bureau',
        headline: facts.chapter1BooksRevealed
          ? `Quartet Identified: ${facts.revealedVolumes.length} Works Entered`
          : `${facts.openedEnvelopeLabels.length} Clue Envelopes Examined So Far`,
        body: facts.chapter1BooksRevealed
          ? `Inspectors have formally identified the four disturbed books: ${facts.revealedVolumes
              .map((v) => `${v.title} (${v.author}, ${v.year})`)
              .join('; ')}. Each shelf now falls under direct scrutiny.`
          : facts.openedEnvelopeLabels.length > 0
          ? `Envelopes unsealed thus far (${facts.openedEnvelopeLabels.join(', ')}) have yielded enigmatic literary fragments, though the titles of the four volumes remain withheld pending full agreement at the table.`
          : 'The sealed clue packets from Chapter I remain undisturbed upon the baize. Literary identification awaits the first envelope to be opened.',
      },
      {
        id: 'ch1-2',
        rubric: 'Shelf Inspection',
        headline: 'Displaced Folios Point Toward Shared Corridors',
        body: facts.chapter1BooksRevealed
          ? 'Cataloguers observe that although the four identified volumes span centuries of print, their displacement occurred within a single evening inside the main reading wing.'
          : 'Clerks report mismatched bookmark ribbons and faint pencil tallies left beside the missing spines, urging careful cross-reading among the group.',
      },
      {
        id: 'ch1-3',
        rubric: 'Table Register',
        headline: 'Inquiry Proceeds in Good Order',
        body: `${rosterLine} All confirmed titles and book-marks have been entered into the Living Timeline for comparison.`,
      },
    ];

    return {
      id: meta.id,
      kind: meta.kind,
      issueNumber: meta.issueNumber,
      editionLabel: meta.editionLabel,
      momentHint: meta.momentHint,
      dateline: baseDateline,
      mastheadMotto: 'First Supplement · Literary Catalogues & Displaced Volumes',
      bannerHeadline: facts.chapter1BooksRevealed
        ? 'FOUR DISTURBED VOLUMES OFFICIALLY NAMED'
        : 'ENVELOPE FRAGMENTS HINT AT LITERARY QUARTET',
      deck: facts.chapter1BooksRevealed
        ? `Table consensus establishes ${facts.revealedVolumes.map((v) => v.title).join(', ')} at the heart of the inquiry.`
        : 'Investigators unseal preliminary clue envelopes while the missing shelf titles stay under examination.',
      byline: `By Our Bibliographic Desk · ${facts.hostArchivistLabel}`,
      leadTitle: facts.chapter1BooksRevealed
        ? 'From Scattered Clues to a Confirmed Shelf List'
        : 'Fragments Sorted Beside the Brass Lamp',
      leadBody: facts.chapter1BooksRevealed
        ? `Following sustained deliberation over folded paper slips and thematic clues, the inquiry has formally established the four literary works disturbed during the incident: ${facts.revealedVolumes
            .map((v) => `${v.title} by ${v.author}`)
            .join(', ')}. Yet naming the books only sharpens the central puzzle—for witnesses linked to these very pages are now due to appear before the desk.`
        : `Investigators have begun breaking seals across ${Math.max(1, facts.openedEnvelopeLabels.length || 0)} preliminary dossier packet(s), sorting subtle epigraphs and emblems across the table. Until the quartet of titles is ratified, the Catalogue Ledger marks the four shelves as “Under Verification.”`,
      pullQuote: facts.chapter1BooksRevealed
        ? '“Four bindings disturbed in a single night—four mirrors turned toward one hidden motive.”'
        : '“Every clue slip speaks of an older page; only patient comparison names the volume.”',
      caption: 'Fig. 1 — Facsimile Press Mark of the Four-Volume Catalogue Supplement.',
      dispatches,
      notices: [
        rosterLine,
        facts.chapter1BooksRevealed
          ? 'NEXT INQUIRY: Sworn witness accounts and physical exhibits open for inspection.'
          : 'REMINDER: Do not conjecture titles not yet verified by the Archive Ledger.',
      ],
      status: previousRecord?.status || 'draft',
      publishedAt: previousRecord?.publishedAt,
      editedByHost: false,
      lastSyncedFromRevealAt: nowIso,
    };
  }

  if (meta.kind === 'chapter-2') {
    const firstWitness = facts.reviewedWitnesses[0];
    const secondWitness = facts.reviewedWitnesses[1];
    const firstExhibit = facts.examinedEvidence[0];
    const firstContradiction = facts.revealedContradictions[0];

    const witnessDigest =
      facts.reviewedWitnesses.length > 0
        ? facts.reviewedWitnesses
            .slice(0, 3)
            .map((w) => `${w.name} (${w.bookTitle}): “${excerptText(w.statement, 120)}”`)
            .join(' · ')
        : 'No witness statements have yet been placed upon the public reading ledger.';

    const evidenceDigest =
      facts.examinedEvidence.length > 0
        ? facts.examinedEvidence
            .slice(0, 3)
            .map((e) => `${e.title} [${e.category}]: ${excerptText(e.description, 115)}`)
            .join(' · ')
        : 'Physical exhibits remain sealed inside their velvet trays awaiting close examination.';

    const dispatches: GazetteDispatchColumn[] = [
      {
        id: 'ch2-1',
        rubric: `Witnesses (${facts.reviewedWitnesses.length}/${facts.totalWitnessesInCase})`,
        headline: firstWitness
          ? `${firstWitness.name}${secondWitness ? ` & ${secondWitness.name}` : ''} Give Testimony`
          : 'Witness Dossiers Await First Reading',
        body: witnessDigest,
      },
      {
        id: 'ch2-2',
        rubric: `Exhibits (${facts.examinedEvidence.length}/${facts.totalEvidenceInCase})`,
        headline: firstExhibit
          ? `${firstExhibit.title} Entered into the Evidence Register`
          : 'Evidence Trays Uninspected',
        body:
          facts.revealedFollowUps.length > 0
            ? `${evidenceDigest} Follow-up inquiry also drew on record from ${facts.revealedFollowUps[0].witnessName}: “${excerptText(facts.revealedFollowUps[0].answerText, 120)}”`
            : evidenceDigest,
      },
      {
        id: 'ch2-3',
        rubric: 'Contradictions & Record',
        headline: firstContradiction
          ? firstContradiction.title
          : 'Cross-Examination Ongoing',
        body: firstContradiction
          ? `${firstContradiction.summary} ${
              facts.victimIdentityKnown
                ? `In further verification, ${facts.revealedVictimName} has been confirmed upon the Chapter II inquiry report.`
                : 'No formal conclusion has yet been ratified by the desk.'
            }`
          : facts.victimIdentityKnown
          ? `The inquiry report now records the identity of ${facts.revealedVictimName}${
              facts.mechanismKnown ? ` alongside verified physical findings` : ''
            }, while investigators continue testing remaining testimonies.`
          : 'As testimonies accumulate, discrepancies in times, keys, and corridor sightings are being weighed against physical exhibits on the Connections Wall.',
      },
    ];

    return {
      id: meta.id,
      kind: meta.kind,
      issueNumber: meta.issueNumber,
      editionLabel: meta.editionLabel,
      momentHint: meta.momentHint,
      dateline: baseDateline,
      mastheadMotto: 'Mid-Evening Chronicle · Sworn Statements & Physical Exhibits',
      bannerHeadline:
        facts.reviewedWitnesses.length > 0 || facts.examinedEvidence.length > 0
          ? `${facts.reviewedWitnesses.length} WITNESSES HEARD AS ${facts.examinedEvidence.length} EXHIBITS ENTER RECORD`
          : 'CHAMBER OF TESTIMONY OPENS TO INVESTIGATORS',
      deck:
        facts.revealedContradictions.length > 0
          ? `${facts.revealedContradictions.length} sharp contradiction(s) flagged between corridor accounts and catalogued evidence.`
          : 'Correspondents sift sworn testimonies and tangible objects gathered inside the private wing.',
      byline: `By Our Court & Archive Reporter · ${facts.hostArchivistLabel}`,
      leadTitle: facts.chapter2Completed
        ? 'Case Report Ratified as Cross-Examination Closes'
        : 'Conflicting Accounts Tested Beside the Evidence Trays',
      leadBody:
        facts.reviewedWitnesses.length > 0 || facts.examinedEvidence.length > 0
          ? `Testimony inside the inquiry room deepened tonight as ${facts.reviewedWitnesses.length} witness statement(s) and ${facts.examinedEvidence.length} physical exhibit(s) were formally reviewed. ${
              facts.victimIdentityKnown
                ? `Official filings have confirmed the name of ${facts.revealedVictimName}.`
                : 'The identity of the affected individual remains strictly under seal.'
            } ${
              facts.mechanismKnown && facts.mechanismNote
                ? `Verified notes record: ${excerptText(facts.mechanismNote, 150)}`
                : 'Each clue card and marginal note is now open for comparison against the Living Timeline.'
            }`
          : 'Witness folders and velvet-lined evidence trays stand ready at the head of the table. No statements or exhibits have yet been formally logged in the evening chronicle.',
      pullQuote: firstContradiction
        ? `“${excerptText(firstContradiction.summary, 145)}”`
        : '“Where two honest witnesses differ by five minutes, an unnoted key often tells the truth.”',
      caption: 'Fig. 1 — Archival Folio Stamp · Chapter II Evidence & Testimony Ledger.',
      dispatches,
      notices: [
        rosterLine,
        facts.revealedFollowUps.length > 0
          ? `FOLLOW-UP QUERIES LOGGED: ${facts.revealedFollowUps.map((f) => f.witnessName).join(', ')}.`
          : 'PRESS NOTICE: Follow-up answers remain sealed until explicitly released by the Archivist.',
      ],
      status: previousRecord?.status || 'draft',
      publishedAt: previousRecord?.publishedAt,
      editedByHost: false,
      lastSyncedFromRevealAt: nowIso,
    };
  }

  if (meta.kind === 'chapter-3') {
    const wordsListText =
      facts.recoveredCipherWords.length > 0
        ? facts.recoveredCipherWords.map((w) => w.word).join(' · ')
        : 'No final coordinate words unlocked yet';

    const dispatches: GazetteDispatchColumn[] = [
      {
        id: 'ch3-1',
        rubric: 'Six-Word Inquiry',
        headline: facts.chapter3Solved
          ? 'Restored Six-Word Line Entered Into the Record'
          : `${facts.ch3AnsweredCount} of ${facts.ch3TotalQuestions} Literary Queries Verified`,
        body: facts.chapter3Solved
          ? `Following completion of the six-word reconstruction, correspondents confirmed the restored line: “${facts.revealedSixWordSentence}”.`
          : `Investigators have answered ${facts.ch3AnsweredCount} literary question(s) and opened ${facts.ch3OpenedEnvelopesCount} envelope packet(s) toward assembling the missing six-word phrase.`,
      },
      {
        id: 'ch3-2',
        rubric: 'Archive Cipher',
        headline: facts.ch4MessageDeciphered
          ? 'Coordinate Message Deciphered'
          : facts.recoveredCipherWords.length > 0
          ? `${facts.recoveredCipherWords.length} Coordinate Word(s) Verified`
          : 'Book-Coordinate Decipherment Awaits',
        body: facts.ch4MessageDeciphered
          ? `Every coordinate recovered from the four dossiers has converged into a single verified directive: “${facts.revealedFinalMessage}”.`
          : facts.ch4ChronologyDone
          ? `Chronological alignment is now verified (${facts.chronologyTitlesInOrder.join(' → ')}). Recovered coordinate words thus far: ${wordsListText}.`
          : facts.ch4CatalogueDone
          ? `The four archive dossiers have been matched to their proper shelves. Recovered coordinate tokens thus far: ${wordsListText}.`
          : 'Dossier coordinates and chronological shelf rules remain under study at the cipher desk.',
      },
      {
        id: 'ch3-3',
        rubric: 'Inner Wing Watch',
        headline: facts.ch4EnvelopeRecovered
          ? 'Hidden Envelope Recovered from the Clock Case'
          : 'Silence Hangs Around the Standing Clock',
        body: facts.ch4EnvelopeRecovered
          ? 'Following the deciphered directive, a concealed paper packet was recovered from behind the Archive’s standing clock—opening the final chapter of the inquiry.'
          : 'Reporters note heightened attention near the tall mahogany clock at the back of the room, though no concealed packet has yet been declared recovered.',
      },
    ];

    return {
      id: meta.id,
      kind: meta.kind,
      issueNumber: meta.issueNumber,
      editionLabel: meta.editionLabel,
      momentHint: meta.momentHint,
      dateline: baseDateline,
      mastheadMotto: 'Late Night Dispatch · Cryptograms, Chronology & Hidden Words',
      bannerHeadline: facts.ch4MessageDeciphered
        ? 'FINAL COORDINATE PHRASE DECIPHERED AT THE ARCHIVE'
        : facts.chapter3Solved
        ? 'SIX-WORD LITERARY FRAGMENT SUCCESSFULLY RESTORED'
        : 'CIPHER CLUES & SEALED PHRASES DRAW INQUIRY CLOSER',
      deck: facts.ch4MessageDeciphered
        ? `Table decipherment produces verified message: “${facts.revealedFinalMessage}”.`
        : facts.chapter3Solved
        ? `Six-word line verified (“${facts.revealedSixWordSentence}”); eyes turn toward the final shelf coordinates.`
        : 'Scattered paper envelopes and chronological book tests narrow the evening’s remaining riddle.',
      byline: `By Our Cipher & Manuscript Correspondent · ${facts.hostArchivistLabel}`,
      leadTitle: facts.chapter3Solved
        ? 'Six Words Bound Back Into Order'
        : 'Sorting Inked Fragments Beneath the Clock',
      leadBody: facts.chapter3Solved
        ? `A decisive breakthrough arrived late this evening when the assembled table verified all six words of the fragmentary sentence: “${facts.revealedSixWordSentence}”. ${
            facts.ch4CatalogueDone || facts.ch4ChronologyDone
              ? `Subsequent cipher tests have confirmed ${
                  facts.ch4ChronologyDone ? 'both dossier cataloguing and literary chronology' : 'the four dossier shelves'
                }.`
              : 'Attention now turns to the numbered coordinates slumbering inside the Reference Codex.'
          }`
        : `Across Chapter III’s literary desk, investigators have correctly resolved ${facts.ch3AnsweredCount} of ${facts.ch3TotalQuestions} prompts and opened ${facts.ch3OpenedEnvelopesCount} word envelope(s). Until the full six-word line is verified, the Gazette withholds partial arrangements to preserve clean deduction.`,
      pullQuote: facts.ch4MessageDeciphered
        ? `“${facts.revealedFinalMessage}”`
        : facts.chapter3Solved
        ? `“${facts.revealedSixWordSentence}”`
        : '“Four centuries of ink keep one appointment; count every line as the rule commands.”',
      caption: 'Fig. 1 — Cipher Desk Engraving · Numbered Coordinate Rule & Brass Key.',
      dispatches,
      notices: [
        rosterLine,
        facts.ch4EnvelopeRecovered
          ? 'DISPATCH ALERT: Concealed envelope verified as recovered.'
          : 'SECURITY NOTE: Unrecovered cipher words remain redacted from press editions.',
      ],
      status: previousRecord?.status || 'draft',
      publishedAt: previousRecord?.publishedAt,
      editedByHost: false,
      lastSyncedFromRevealAt: nowIso,
    };
  }

  // FINAL EDITION · Commemorative Broadsheet (strictly zero-spoiler if released early,
  // or full verified chronicle once Final Cipher / Epilogue are unlocked)
  const finalDispatches: GazetteDispatchColumn[] = [
    {
      id: 'fin-1',
      rubric: 'The Four Volumes',
      headline: facts.chapter1BooksRevealed
        ? 'Verified Literary Shelf Quartet'
        : 'Shelf Identification Pending',
      body: facts.chapter1BooksRevealed
        ? facts.revealedVolumes
            .map((v, i) => `${i + 1}. ${v.title} — ${v.author} (${v.year})`)
            .join(' · ')
        : 'The four literary works have not yet been formally ratified in Chapter I.',
    },
    {
      id: 'fin-2',
      rubric: 'Verified Testimony & Exhibits',
      headline: `${facts.reviewedWitnesses.length} Witnesses · ${facts.examinedEvidence.length} Exhibits`,
      body:
        facts.reviewedWitnesses.length > 0 || facts.examinedEvidence.length > 0
          ? `${
              facts.reviewedWitnesses.length > 0
                ? `Reviewed Voices: ${facts.reviewedWitnesses
                    .map((w) => `${w.name} (${w.bookTitle})`)
                    .join(', ')}. `
                : ''
            }${
              facts.examinedEvidence.length > 0
                ? `Catalogued Objects: ${facts.examinedEvidence
                    .map((e) => e.title)
                    .join(', ')}.`
                : ''
            }`
          : 'No witness dossiers or physical exhibits have been verified upon the public ledger.',
    },
    {
      id: 'fin-3',
      rubric: facts.ch4ExplanationUnlocked ? 'Resolution & Closing Record' : 'Cipher & Chronology Standing',
      headline: facts.ch4ExplanationUnlocked
        ? facts.mysteryExplanationTitle || 'The Truth Inside the Archive'
        : facts.ch4MessageDeciphered
        ? 'Final Coordinate Message Verified'
        : 'Investigation Record Preserved to Date',
      body: facts.ch4ExplanationUnlocked
        ? `${facts.mysteryExplanationLead}${
            facts.ch4LetterUnlocked && facts.victimLetterExcerpt
              ? ` Enclosed Letter Excerpt: “${excerptText(facts.victimLetterExcerpt, 145)}”`
              : ''
          }`
        : facts.ch4LetterUnlocked && facts.victimLetterExcerpt
        ? `${facts.victimLetterTitle || 'Recovered Letter'}: “${facts.victimLetterExcerpt}”`
        : facts.ch4MessageDeciphered
        ? `Cipher Directive Deciphered: “${facts.revealedFinalMessage}”. ${
            facts.ch4EnvelopeRecovered
              ? 'The hidden envelope behind the clock has been recovered.'
              : 'Search for the final concealed packet continues.'
          }`
        : facts.chapter3Solved
        ? `Verified Six-Word Phrase: “${facts.revealedSixWordSentence}”.`
        : 'Only discoveries ratified thus far appear in this commemorative sheet; sealed chapters remain strictly unprinted.',
    },
  ];

  const finalLeadParagraphs: string[] = [];
  if (facts.ch4ExplanationUnlocked) {
    finalLeadParagraphs.push(
      `At the close of a remarkable evening beneath ${facts.hostArchivistLabel}, the assembled investigators—${formatInvestigatorList(
        facts.investigatorNames
      )}—brought the inquiry of The Chaptered Archive to its full resolution.`
    );
    if (facts.chapter1BooksRevealed) {
      finalLeadParagraphs.push(
        `Beginning from the four disturbed volumes (${facts.revealedVolumes
          .map((v) => v.title)
          .join(', ')}), the table cross-examined ${facts.reviewedWitnesses.length} witnesses, inspected ${facts.examinedEvidence.length} physical exhibits, restored the six-word phrase (“${facts.revealedSixWordSentence || 'verified in Chapter III'}”), and decoded the final directive (${facts.revealedFinalMessage || 'verified'}).`
      );
    }
    if (facts.mysteryExplanationLead) {
      finalLeadParagraphs.push(facts.mysteryExplanationLead);
    }
  } else {
    finalLeadParagraphs.push(
      `This commemorative broadsheet preserves all facts verified by the inquiry table under ${facts.hostArchivistLabel} as of press time. Sealed dossiers, unexamined exhibits, and undisclosed conclusions remain strictly omitted until earned.`
    );
    if (facts.victimIdentityKnown) {
      finalLeadParagraphs.push(
        `Confirmed Record: ${facts.revealedVictimName} has been entered into the Chapter II record alongside ${facts.reviewedWitnesses.length} reviewed witness statement(s) and ${facts.examinedEvidence.length} catalogued exhibit(s).`
      );
    }
    if (facts.chapter3Solved) {
      finalLeadParagraphs.push(
        `Recovered Six-Word Line: “${facts.revealedSixWordSentence}”.`
      );
    }
  }

  return {
    id: meta.id,
    kind: meta.kind,
    issueNumber: meta.issueNumber,
    editionLabel: meta.editionLabel,
    momentHint: meta.momentHint,
    dateline: `${baseDateline} · COMMEMORATIVE RECORD`,
    mastheadMotto: 'Official Final Broadsheet · Permanent Record of Verified Discoveries',
    bannerHeadline: facts.ch4ExplanationUnlocked
      ? 'ARCHIVE MYSTERY RESOLVED; FULL RECORD COMMITTED TO PRINT'
      : 'THE DAILY ARCHIVE GAZETTE · RECORD OF DISCOVERIES TO DATE',
    deck: facts.ch4ExplanationUnlocked
      ? `Complete evening chronicle honoring ${formatInvestigatorList(facts.investigatorNames)} and the verified findings across Chapters I–IV.`
      : 'Printable broadsheet gathering all confirmed volumes, testimonies, exhibits, and breakthroughs unlocked so far.',
    byline: `Compiled by the Archive Press · Certified by ${facts.hostArchivistLabel}`,
    leadTitle: facts.ch4ExplanationUnlocked
      ? `From Four Disturbed Shelves to ${facts.mysteryExplanationTitle || 'The Final Truth'}`
      : 'An Official Compilation of Verified Findings',
    leadBody: finalLeadParagraphs.join('\n\n'),
    pullQuote: facts.ch4ExplanationUnlocked
      ? '“Every candlelit contradiction found its answer between the pages; nothing true inside the Archive stays lost.”'
      : '“Printed solely from verified folios—what remains unsealed rests for the table still to uncover.”',
    caption: 'Fig. 1 — Commemorative Seal of The Chaptered Archive Broadsheet.',
    dispatches: finalDispatches,
    notices: [
      rosterLine,
      facts.revealedContradictions.length > 0
        ? `VERIFIED CONTRADICTIONS RECORDED: ${facts.revealedContradictions
            .map((c) => c.title)
            .join(' · ')}.`
        : 'ARCHIVE LEDGER: Timeline entries synchronized at press time.',
      facts.epiloguePublished
        ? 'EPILOGUE SEAL: The Final Record & Resurrection Reading has been formally published.'
        : 'PRINTABLE EDITION: Use the Print Broadsheet button to keep a paper souvenir of this evening.',
    ],
    isFinalEdition: true,
    status: previousRecord?.status || 'draft',
    publishedAt: previousRecord?.publishedAt,
    editedByHost: false,
    lastSyncedFromRevealAt: nowIso,
  };
}

export function createDefaultDailyGazetteState(
  initialState?: ArchiveProgressState
): DailyGazetteState {
  const editions = GAZETTE_EDITION_BLUEPRINTS.map((bp) =>
    generateGazetteEditionFromRevealedState(initialState, bp.id)
  );

  return {
    editions,
    selectedHostEditionId: GAZETTE_EDITION_BLUEPRINTS[0].id,
    selectedGuestEditionId: undefined,
    readByGuestIds: {},
  };
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildPrintableGazetteHtml(
  edition: GazetteEditionRecord,
  state: ArchiveProgressState
): { filename: string; html: string } {
  const facts = collectRevealedGazetteFacts(state);
  const slug = edition.id.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  const leadParagraphs = edition.leadBody
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const ledgerBlock = edition.isFinalEdition
    ? `
      <section class="ledger-box">
        <p class="rubric">Commemorative Investigation Ledger · Verified Discoveries</p>
        <div class="ledger-grid">
          <div>
            <h4>Four Disturbed Volumes</h4>
            ${
              facts.chapter1BooksRevealed
                ? `<ul>${facts.revealedVolumes
                    .map(
                      (v) =>
                        `<li><strong>${escapeHtml(v.title)}</strong> — ${escapeHtml(v.author)} (${escapeHtml(v.year)})</li>`
                    )
                    .join('')}</ul>`
                : '<p class="muted">Not yet ratified at time of printing.</p>'
            }
            <h4>Sitting Investigators</h4>
            <p>${escapeHtml(
              facts.investigatorNames.length > 0
                ? facts.investigatorNames.join(' · ')
                : 'Table register awaiting signatures'
            )}</p>
          </div>
          <div>
            <h4>Witnesses Reviewed (${facts.reviewedWitnesses.length}/${facts.totalWitnessesInCase})</h4>
            ${
              facts.reviewedWitnesses.length > 0
                ? `<ul>${facts.reviewedWitnesses
                    .map((w) => `<li><strong>${escapeHtml(w.name)}</strong> (${escapeHtml(w.bookTitle)})</li>`)
                    .join('')}</ul>`
                : '<p class="muted">No witness statements reviewed yet.</p>'
            }
            <h4>Exhibits Examined (${facts.examinedEvidence.length}/${facts.totalEvidenceInCase})</h4>
            ${
              facts.examinedEvidence.length > 0
                ? `<ul>${facts.examinedEvidence
                    .map((e) => `<li><strong>${escapeHtml(e.title)}</strong> — ${escapeHtml(e.category)}</li>`)
                    .join('')}</ul>`
                : '<p class="muted">No physical exhibits examined yet.</p>'
            }
          </div>
        </div>
      </section>
    `
    : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>The Daily Archive Gazette — ${escapeHtml(edition.editionLabel)}</title>
  <style>
    @page { margin: 14mm; }
    * { box-sizing: border-box; }
    body { background: #ffffff; color: #1f1711; font-family: Georgia, "Times New Roman", serif; margin: 0; padding: 20px; }
    .broadsheet { max-width: 780px; margin: 0 auto; background: #F8F1E2; border: 2px solid #6E5327; padding: 34px 38px; box-shadow: inset 0 0 0 1px rgba(110,83,39,0.28); }
    .masthead { text-align: center; border-bottom: 3px double #36271A; padding-bottom: 14px; margin-bottom: 12px; }
    .kicker { font-size: 10px; letter-spacing: 0.24em; text-transform: uppercase; color: #6B1B21; margin: 0 0 6px 0; }
    .title { font-size: 36px; letter-spacing: 0.08em; margin: 0; font-weight: 700; color: #1B140E; }
    .dateline-bar { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; border-bottom: 1px solid #6E5327; padding: 6px 0; margin-bottom: 18px; font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: #4C3B2B; }
    .banner { text-align: center; margin: 0 0 8px 0; font-size: 24px; line-height: 1.2; text-transform: uppercase; letter-spacing: 0.04em; color: #1B140E; }
    .deck { text-align: center; font-style: italic; font-size: 14px; color: #4A3929; max-width: 620px; margin: 0 auto 14px auto; line-height: 1.5; }
    .byline { text-align: center; font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: #6B1B21; border-top: 1px solid rgba(110,83,39,0.35); border-bottom: 1px solid rgba(110,83,39,0.35); padding: 6px 0; margin-bottom: 20px; }
    .lead-grid { display: grid; grid-template-columns: 1.45fr 1fr; gap: 22px; border-bottom: 1px solid rgba(110,83,39,0.4); padding-bottom: 18px; margin-bottom: 18px; }
    .lead-title { font-size: 20px; margin: 0 0 10px 0; color: #1B140E; }
    .lead-copy p { font-size: 13.5px; line-height: 1.7; margin: 0 0 10px 0; color: #281E15; text-align: justify; }
    .lead-copy p:first-of-type::first-letter { font-size: 38px; float: left; line-height: 0.85; margin-right: 7px; margin-top: 3px; color: #6B1B21; font-weight: 700; }
    .pullquote { border-top: 1px solid #6E5327; border-bottom: 1px solid #6E5327; padding: 12px 10px; font-style: italic; font-size: 14px; line-height: 1.55; color: #3A2A1C; margin: 0 0 14px 0; text-align: center; }
    .fig-caption { font-size: 11px; font-style: italic; color: #5B4938; text-align: center; margin-top: 8px; }
    .columns { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; border-bottom: 1px solid rgba(110,83,39,0.4); padding-bottom: 18px; margin-bottom: 16px; }
    .col { border-right: 1px solid rgba(110,83,39,0.25); padding-right: 14px; }
    .col:last-child { border-right: 0; padding-right: 0; }
    .rubric { font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; color: #6B1B21; margin: 0 0 5px 0; font-weight: 700; }
    .col h3 { font-size: 15px; margin: 0 0 8px 0; color: #1B140E; line-height: 1.25; }
    .col p { font-size: 12.5px; line-height: 1.6; margin: 0; color: #2E2318; }
    .ledger-box { background: rgba(255,255,255,0.4); border: 1px solid rgba(110,83,39,0.45); padding: 16px 18px; margin-bottom: 16px; }
    .ledger-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .ledger-box h4 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; margin: 10px 0 4px 0; color: #1B140E; }
    .ledger-box ul { margin: 0 0 6px 0; padding-left: 18px; font-size: 12px; line-height: 1.55; }
    .muted { font-size: 12px; font-style: italic; color: #63513F; margin: 0 0 6px 0; }
    .notices { font-size: 11.5px; line-height: 1.6; color: #3D2E20; }
    .notices p { margin: 0 0 4px 0; }
    .footer { border-top: 2px solid #36271A; margin-top: 16px; padding-top: 10px; display: flex; justify-content: space-between; font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: #4C3B2B; }
    @media print { body { padding: 0; } .broadsheet { border-width: 1.5px; } }
  </style>
</head>
<body>
  <article class="broadsheet">
    <header class="masthead">
      <p class="kicker">${escapeHtml(edition.mastheadMotto)}</p>
      <h1 class="title">THE DAILY ARCHIVE GAZETTE</h1>
    </header>
    <div class="dateline-bar">
      <span>${escapeHtml(edition.issueNumber)} · ${escapeHtml(edition.editionLabel)}</span>
      <span>${escapeHtml(edition.dateline)}</span>
      <span>Archive Press · Folio Copy</span>
    </div>
    <h2 class="banner">${escapeHtml(edition.bannerHeadline)}</h2>
    <p class="deck">${escapeHtml(edition.deck)}</p>
    <div class="byline">${escapeHtml(edition.byline)}</div>

    <section class="lead-grid">
      <div class="lead-copy">
        <h3 class="lead-title">${escapeHtml(edition.leadTitle)}</h3>
        ${leadParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
      </div>
      <aside>
        <blockquote class="pullquote">${escapeHtml(edition.pullQuote)}</blockquote>
        <div style="border: 1px solid rgba(110,83,39,0.45); padding: 14px; text-align: center; background: rgba(236,223,198,0.45);">
          <svg viewBox="0 0 220 96" width="100%" height="84" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="8" y="8" width="204" height="80" stroke="#5A452C" stroke-width="1" stroke-dasharray="3 2"/>
            <circle cx="110" cy="48" r="26" stroke="#6B1B21" stroke-width="1.2"/>
            <circle cx="110" cy="48" r="20" stroke="#6E5327" stroke-width="0.8"/>
            <path d="M98 48H122M110 36V60" stroke="#36271A" stroke-width="1.1"/>
            <path d="M40 34H74M40 48H68M40 62H74M146 34H180M152 48H180M146 62H180" stroke="#6E5327" stroke-width="0.9"/>
          </svg>
          <p class="fig-caption">${escapeHtml(edition.caption)}</p>
        </div>
      </aside>
    </section>

    <section class="columns">
      ${edition.dispatches
        .map(
          (col) => `
          <div class="col">
            <p class="rubric">${escapeHtml(col.rubric)}</p>
            <h3>${escapeHtml(col.headline)}</h3>
            <p>${escapeHtml(col.body)}</p>
          </div>
        `
        )
        .join('')}
    </section>

    ${ledgerBlock}

    <section class="notices">
      <p class="rubric">Archive Notices &amp; Table Bulletins</p>
      ${edition.notices.map((n) => `<p>▪ ${escapeHtml(n)}</p>`).join('')}
    </section>

    <footer class="footer">
      <span>The Chaptered Archive Press</span>
      <span>${escapeHtml(edition.issueNumber)}</span>
      <span>Verified Evening Chronicle</span>
    </footer>
  </article>
</body>
</html>`;

  return {
    filename: `daily-archive-gazette-${slug}.html`,
    html,
  };
}
