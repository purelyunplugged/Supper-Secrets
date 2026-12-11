import {
  ArchiveProgressState,
  PersonalArchiveDossier,
  PreviousCaseCompletedChapter,
  PreviousCaseCoverTheme,
  PreviousCaseRecord,
  PreviousCasesArchiveState,
} from '../types/archive';
import { resolveActiveMystery } from './customMysteryResolver';
import { getStoryCatalogEntry } from './storyExpansionCatalog';
import {
  buildPersonalArchiveDossierFromState,
  formatInvestigationDateDisplay,
} from './personalArchive';

const PERMANENT_PREVIOUS_CASES_STORAGE_KEY = 'chaptered_archive_previous_cases_vault_v1';

const COVER_THEMES: PreviousCaseCoverTheme[] = [
  'emerald-gilt',
  'burgundy-wax',
  'walnut-brass',
  'midnight-slate',
];

export function createDefaultPreviousCasesState(): PreviousCasesArchiveState {
  return {
    cases: [],
    nextSequenceNumber: 1,
  };
}

export function buildPreviousCaseArchivalNumber(
  sequenceNumber: number,
  date = new Date()
): string {
  const year = date.getFullYear();
  const padded = String(Math.max(1, Math.floor(sequenceNumber))).padStart(3, '0');
  return `CASE-${year}-${padded}`;
}

export function pickCaseCoverTheme(sequenceNumber: number): PreviousCaseCoverTheme {
  const idx = Math.max(0, sequenceNumber - 1) % COVER_THEMES.length;
  return COVER_THEMES[idx];
}

export function collectCompletedChaptersSnapshot(
  state: ArchiveProgressState
): PreviousCaseCompletedChapter[] {
  const m = state.milestones;
  const epilogueReached = Boolean(
    state.unlockedChapters?.epilogue ||
      m?.chapter4Completed ||
      state.chapter4?.completed ||
      state.chapter4?.stage === 'complete'
  );

  return [
    {
      id: 'prologue',
      romanNumeral: '0',
      title: 'Prologue · The Unfolding Incident',
      completed: Boolean(state.investigationConfirmed || m?.disappearanceCompleted),
    },
    {
      id: 'four-stories',
      romanNumeral: 'I',
      title: 'Chapter I · The Four Stories',
      completed: Boolean(
        m?.chapter1Completed || state.chapter1Stage === 'completed' || state.fourStoriesSolved
      ),
    },
    {
      id: 'witnesses',
      romanNumeral: 'II',
      title: 'Chapter II · The Witnesses',
      completed: Boolean(
        m?.chapter2Completed || state.chapter2?.completed || state.chapter2?.stage === 'complete'
      ),
    },
    {
      id: 'six-word-story',
      romanNumeral: 'III',
      title: 'Chapter III · The Six-Word Story',
      completed: Boolean(
        m?.chapter3Completed ||
          state.chapter3?.completed ||
          state.chapter3?.stage === 'complete' ||
          state.sixWordSolved
      ),
    },
    {
      id: 'final-cipher',
      romanNumeral: 'IV',
      title: 'Chapter IV · The Final Cipher',
      completed: Boolean(
        m?.chapter4Completed ||
          state.chapter4?.completed ||
          state.chapter4?.stage === 'complete' ||
          state.finalCipherSolved
      ),
    },
    {
      id: 'epilogue',
      romanNumeral: 'V',
      title: 'Epilogue · The Final Reveal',
      completed: epilogueReached,
    },
  ];
}

export function createPreviousCaseSnapshotFromState(
  state: ArchiveProgressState,
  roomId: string,
  sequenceNumber: number,
  options?: {
    customCaseTitle?: string;
    customHostNotes?: string;
  }
): PreviousCaseRecord {
  const now = new Date();
  const nowIso = now.toISOString();
  const resolved = resolveActiveMystery(state);
  const archivalCaseNumber = buildPreviousCaseArchivalNumber(sequenceNumber, now);

  // Build or clone the saved Investigators' Personal Archive for this investigation
  const baseDossier: PersonalArchiveDossier =
    state.personalArchive?.currentDossier
      ? structuredClone(state.personalArchive.currentDossier)
      : state.personalArchive?.savedDossiers?.[0]
        ? structuredClone(state.personalArchive.savedDossiers[0])
        : buildPersonalArchiveDossierFromState(state, roomId, null);

  // Ensure books & witnesses on the permanent case snapshot always capture the complete case quartet & 6 witnesses
  const selectedBooks =
    baseDossier.selectedBooks.length > 0
      ? structuredClone(baseDossier.selectedBooks)
      : resolved.revealVolumes.map((vol) => {
          const refBook = resolved.fourStoryBooksReference.find((b) => b.id === vol.id);
          const cat = getStoryCatalogEntry(vol.id as typeof resolved.victimStoryId);
          return {
            id: vol.id,
            title: vol.title,
            author: vol.author,
            year: vol.year,
            symbolTitle: vol.symbolTitle,
            editionNote: vol.editionNote,
            summary: refBook?.interpretation || cat?.archivalSummary || '',
          };
        });

  const witnesses =
    baseDossier.witnesses.length > 0
      ? structuredClone(baseDossier.witnesses)
      : resolved.witnesses.map((w) => {
          const inter = state.chapter2?.interrogations?.[w.id];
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
            statementExcerpt: state.customTexts?.witnessStatements?.[w.id]?.trim() || w.statement,
            revealedQuestion: inter?.answerRevealed ? selectedQ : undefined,
            revealedAnswer:
              inter?.answerRevealed && inter?.revealedAnswerText?.trim()
                ? inter.revealedAnswerText.trim()
                : undefined,
          };
        });

  const victimBookTitle = getStoryCatalogEntry(resolved.victimStoryId)?.title || baseDossier.victim.bookTitle;
  const victim = {
    name: resolved.victimName || baseDossier.victim.name,
    bookTitle: victimBookTitle,
    summary:
      baseDossier.isFinalRevealUnlocked && baseDossier.victim.summary
        ? baseDossier.victim.summary
        : resolved.isClassicPreset
          ? 'Alice suffered a genuine, fatal assault inside the Archive, yet was returned from death by a mysterious intervention distinct from Wonderland’s ordinary lore.'
          : resolved.victimRoleNote || `${resolved.victimName} stood at the centre of the mystery.`,
  };

  const addendumNote =
    state.customTexts?.epilogueResurrectionPublished &&
    state.customTexts?.epilogueResurrectionDetails?.trim()
      ? state.customTexts.epilogueResurrectionDetails.trim()
      : '';

  const finalSolution = {
    headline:
      baseDossier.isFinalRevealUnlocked && baseDossier.finalSolutionHeadline
        ? baseDossier.finalSolutionHeadline
        : resolved.epilogueFinalRecord.title,
    summary:
      baseDossier.isFinalRevealUnlocked && baseDossier.finalSolutionSummary
        ? baseDossier.finalSolutionSummary
        : [
            resolved.epilogueFinalRecord.revealLines.join(' '),
            state.archivistEnhancements?.finalRegister?.resolutionSummary?.trim() ||
              resolved.finalRegisterSummary,
          ]
            .filter(Boolean)
            .join(' '),
    facts:
      baseDossier.isFinalRevealUnlocked && baseDossier.finalSolutionFacts.length > 0
        ? structuredClone(baseDossier.finalSolutionFacts)
        : [
            ...resolved.epilogueFinalRecord.factualExplanations,
            ...(addendumNote ? [`Archivist’s Sealed Addendum: ${addendumNote}`] : []),
          ],
    sixWordFragment:
      baseDossier.sixWordFragment ||
      state.chapter3?.restoredSentence?.trim() ||
      resolved.sixWordDefaultSentence,
    finalCipherMessage:
      baseDossier.finalCipherMessage ||
      (resolved.isClassicPreset ? 'LOOK BEHIND THE CLOCK' : resolved.chapter4FinalMessageTarget),
  };

  const defaultCaseTitle = resolved.isClassicPreset
    ? `The Case of ${victim.name}`
    : state.storyExpansionSetup?.proposedMystery?.title?.trim() || `The Case of ${victim.name}`;

  const cleanCustomTitle = options?.customCaseTitle?.trim();
  const caseTitle = cleanCustomTitle || defaultCaseTitle;
  const caseSubtitle = `${selectedBooks.map((b) => b.title).slice(0, 2).join(' & ')} — Four Volumes`;

  const savedPersonalArchive: PersonalArchiveDossier = {
    ...structuredClone(baseDossier),
    savedAt: baseDossier.savedAt || nowIso,
  };

  return {
    id: `prev-case-${now.getTime()}-${sequenceNumber}`,
    archivalCaseNumber,
    caseTitle,
    caseSubtitle,
    coverTheme: pickCaseCoverTheme(sequenceNumber),
    investigationDate: baseDossier.investigationDate || formatInvestigationDateDisplay(now),
    recordedAt: nowIso,
    roomId,
    hostArchivistName: state.hostName?.trim() || 'The Presiding Archivist',
    investigatorNames: structuredClone(baseDossier.investigatorNames),
    selectedBooks,
    victim,
    witnesses,
    finalSolution,
    completedChapters: collectCompletedChaptersSnapshot(state),
    savedPersonalArchive,
    hostNotes: options?.customHostNotes?.trim() || undefined,
    immutable: true,
  };
}

export function mergePreviousCasesCollections(
  primary?: PreviousCasesArchiveState | null,
  secondary?: PreviousCasesArchiveState | null
): PreviousCasesArchiveState {
  const map = new Map<string, PreviousCaseRecord>();
  const addAll = (list?: PreviousCaseRecord[]) => {
    if (!Array.isArray(list)) return;
    list.forEach((item) => {
      if (item && typeof item.id === 'string' && !map.has(item.id)) {
        map.set(item.id, item);
      }
    });
  };
  addAll(secondary?.cases);
  addAll(primary?.cases);

  const mergedCases = Array.from(map.values()).sort((a, b) =>
    b.recordedAt.localeCompare(a.recordedAt)
  );
  const nextSequenceNumber = Math.max(
    1,
    primary?.nextSequenceNumber || 1,
    secondary?.nextSequenceNumber || 1,
    mergedCases.length + 1
  );

  return {
    cases: mergedCases,
    nextSequenceNumber,
  };
}

export function loadPermanentPreviousCasesVault(): PreviousCasesArchiveState {
  if (typeof window === 'undefined') return createDefaultPreviousCasesState();
  try {
    const raw = window.localStorage.getItem(PERMANENT_PREVIOUS_CASES_STORAGE_KEY);
    if (!raw) return createDefaultPreviousCasesState();
    const parsed = JSON.parse(raw) as Partial<PreviousCasesArchiveState>;
    if (!parsed || !Array.isArray(parsed.cases)) return createDefaultPreviousCasesState();
    return {
      cases: parsed.cases.filter((c) => c && typeof c.id === 'string'),
      nextSequenceNumber:
        typeof parsed.nextSequenceNumber === 'number' && parsed.nextSequenceNumber > 0
          ? parsed.nextSequenceNumber
          : parsed.cases.length + 1,
    };
  } catch {
    return createDefaultPreviousCasesState();
  }
}

export function savePermanentPreviousCasesVault(nextState: PreviousCasesArchiveState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PERMANENT_PREVIOUS_CASES_STORAGE_KEY,
      JSON.stringify(nextState)
    );
  } catch {
    // Ignore storage quota issues safely without affecting active game
  }
}
