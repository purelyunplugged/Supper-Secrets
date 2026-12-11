import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  CHAPTER1_CLUE_WORK_BY_TEXT,
  CHAPTER3_QUIZ_SEQUENCE,
  createDefaultArchivistEnhancements,
  createDefaultSecretReadingRoomState,
  DEFAULT_EDITABLE_TEXTS,
  EVIDENCE_ITEMS,
  FOUR_STORY_BOOKS,
  INITIAL_CHAPTER1_ENVELOPES,
  WITNESS_PROFILES,
} from '../data/archiveContent';
import {
  buildSyncedWitnessIntroItems,
  createDefaultArchivistPrivateDeskState,
  playPrivateDeskCue,
} from '../data/archivistPrivateDesk';
import {
  ConnectionsWallCatalogItem,
  computeAutoPinPosition,
  createDefaultConnectionsWallState,
} from '../data/connectionsWall';
import {
  createDefaultDailyGazetteState,
  GAZETTE_EDITION_BLUEPRINTS,
  generateGazetteEditionFromRevealedState,
} from '../data/dailyGazette';
import {
  buildPersonalArchiveDossierFromState,
  createDefaultPersonalArchiveState,
} from '../data/personalArchive';
import {
  createDefaultCabinetOfSecretsState,
  ensureCabinetMatchesApprovedMystery,
  syncCabinetDrawersToApprovedMystery,
} from '../data/cabinetOfSecrets';
import {
  createPreviousCaseSnapshotFromState,
  loadPermanentPreviousCasesVault,
  mergePreviousCasesCollections,
  savePermanentPreviousCasesVault,
} from '../data/previousCases';
import {
  CHAPTER1_HOST_ANSWER_KEY,
  CHAPTER2_HOST_DATA,
  CHAPTER3_QUIZ_ANSWER_KEY,
  CHAPTER4_HOST_DATA,
  evaluateChapter2ReportAnswer,
  matchChapter1BookTitle,
} from '../data/hostKey';
import {
  ApprovalSource,
  ArchivePlayMode,
  ArchiveProgressState,
  ArchivistBellState,
  ArchivistCorrespondenceItem,
  ArchivistEnhancementsState,
  ArchivistFeatureFlags,
  ArchivistFinalRegisterState,
  ArchivistOwlDialogue,
  ArchivistOwlSettings,
  ArchivistPrivateDeskState,
  AtmosphereSceneId,
  BoardEntry,
  CabinetOfSecretsDrawer,
  CabinetOfSecretsState,
  Chapter1ClueGroupId,
  Chapter1Stage,
  Chapter2ReportStepKey,
  Chapter2ReportStepReview,
  Chapter2Stage,
  Chapter2State,
  Chapter3Stage,
  Chapter3State,
  Chapter4CodeConfig,
  Chapter4RiddleConfig,
  Chapter4RiddleSubmission,
  Chapter4Stage,
  Chapter4State,
  Chapter4SymbolId,
  ChapterId,
  ConnectionsWallEdge,
  ConnectionsWallNode,
  ConnectionsWallPinColor,
  ConnectionsWallState,
  CourseKey,
  CoursePhotoSubmission,
  DailyGazetteState,
  EditableTexts,
  EnvelopeStatus,
  GazetteEditionRecord,
  GuestNotebookState,
  GuestPresenceEntry,
  GuestProfile,
  HostStorySetupState,
  InvestigatorsArchiveEntryId,
  InvestigatorsReportState,
  LedgerCoverColorId,
  NotebookEntryToast,
  PageId,
  PersonalArchiveDossier,
  PersonalArchiveState,
  PreviousCaseRecord,
  PreviousCasesArchiveState,
  PrivateDeskDrawerId,
  PrivateDeskItem,
  PrivateDeskSoundCueId,
  QuestionChoice,
  QuizOptionLetter,
  SealedArchivistMessage,
  SecretReadingRoomState,
  UnreliableArchiveItemKind,
  UnreliableArchiveMark,
  UnreliableArchiveState,
  WitnessInterrogationState,
} from '../types/archive';
import { createClassicPresetSetupState } from '../data/storyExpansionCatalog';
import {
  buildDefaultProposedMystery,
  isClassicPresetActive,
  resolveActiveMystery,
} from '../data/customMysteryResolver';
import { normalizeCourseGradeWord } from '../components/CourseGradeModal';
import { archiveAudio } from '../utils/sound';
import {
  computeChapter3ActiveTurn,
  DEFAULT_CH3_SENTENCE_6,
  DEFAULT_CH3_SENTENCE_7,
  DEFAULT_CH3_SENTENCE_8,
  DEFAULT_CH3_WORDS_6,
  DEFAULT_CH3_WORDS_7,
  DEFAULT_CH3_WORDS_8,
  ensureScrambledChapter3Tiles,
  getChapter3Config,
  getChapter3EarnedEnvelopesCount,
  OLD_ORDERED_CH3_WORDS_6,
  OLD_ORDERED_CH3_WORDS_7,
  OLD_ORDERED_CH3_WORDS_8,
} from '../utils/chapter3Helpers';

export interface SavedRoomSummary {
  roomId: string;
  updatedAt: string;
  playerCount: number;
  playerNames: string[];
  connectedCount: number;
  playMode?: ArchivePlayMode;
}

const DEFAULT_CH3_ENVELOPE_WORDS = [...DEFAULT_CH3_WORDS_6];
const DEFAULT_CH3_TARGET_SENTENCE = DEFAULT_CH3_SENTENCE_6;
const DEFAULT_CH4_CHRONOLOGY_ORDER = [
  'alice-in-wonderland',
  'the-great-gatsby',
  'romeo-and-juliet',
  'frankenstein',
];
const DEFAULT_CH4_RULE_ORDER: Chapter4SymbolId[] = [
  'creature',
  'green-light',
  'rose',
  'rabbit',
];

const STORAGE_KEY = 'the_archive_state_v3';
const LOCAL_PREFS_KEY = 'the_archive_local_prefs_v1';
const ROOM_STORAGE_KEY = 'the_archive_room_id_v1';
const RECENT_TABLES_KEY = 'the_archive_recent_tables_v1';
const JOINED_TABLE_ROOM_KEY = 'archive_joined_room_v1';
const DEFAULT_ROOM_ID = 'ARCHIVE-TABLE';

function safeStorageGet(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore
  }
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function safeStorageRemove(key: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function safeSessionGet(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key: string, value: string) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function safeSessionRemove(key: string) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function sanitizeRoomId(raw: string | null | undefined): string {
  if (!raw) return DEFAULT_ROOM_ID;
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
  return cleaned || DEFAULT_ROOM_ID;
}

function getRoomStorageKey(roomId: string): string {
  return `${STORAGE_KEY}__${sanitizeRoomId(roomId)}`;
}

function getInitialHasJoinedTable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const joinedRoom = safeSessionGet(JOINED_TABLE_ROOM_KEY);
    if (!joinedRoom) return false;
    const currentRoom = getInitialRoomId();
    return sanitizeRoomId(joinedRoom) === currentRoom;
  } catch {
    return false;
  }
}

function getInitialRoomId(): string {
  if (typeof window === 'undefined') return DEFAULT_ROOM_ID;
  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get('room');
  if (urlRoom) {
    const clean = sanitizeRoomId(urlRoom);
    safeSessionSet(ROOM_STORAGE_KEY, clean);
    return clean;
  }
  const tabStored = safeSessionGet(ROOM_STORAGE_KEY);
  if (tabStored) return sanitizeRoomId(tabStored);
  try {
    const stored = window.localStorage.getItem(ROOM_STORAGE_KEY);
    if (stored) return sanitizeRoomId(stored);
  } catch {
    // ignore
  }
  return DEFAULT_ROOM_ID;
}

function loadRecentTables(currentRoom: string): string[] {
  const cleanCurrent = sanitizeRoomId(currentRoom);
  if (typeof window === 'undefined') return [cleanCurrent];
  try {
    const raw = window.localStorage.getItem(RECENT_TABLES_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const list = Array.isArray(parsed)
      ? parsed.map((item) => sanitizeRoomId(String(item))).filter(Boolean)
      : [];
    const merged = Array.from(new Set([cleanCurrent, ...list])).slice(0, 8);
    return merged;
  } catch {
    return [cleanCurrent];
  }
}

function getClientId(): string {
  if (typeof window === 'undefined') return 'server-client';
  const existing = safeSessionGet('archive_client_id');
  if (existing) return existing;
  const generated = `inv-${Math.random().toString(36).slice(2, 10)}`;
  safeSessionSet('archive_client_id', generated);
  return generated;
}

function getGuestIdForRoom(roomId: string): string {
  const cleanRoom = sanitizeRoomId(roomId);
  if (typeof window === 'undefined') return 'guest-server';
  const key = `archive_guest_id_${cleanRoom}`;
  const existing = safeSessionGet(key);
  if (existing) return existing;
  const generated = `guest-${Math.random().toString(36).slice(2, 10)}`;
  safeSessionSet(key, generated);
  return generated;
}

function getStoredGuestNameForRoom(roomId: string): string {
  const cleanRoom = sanitizeRoomId(roomId);
  return safeSessionGet(`archive_guest_name_${cleanRoom}`) || '';
}

function saveStoredGuestNameForRoom(roomId: string, name: string) {
  const cleanRoom = sanitizeRoomId(roomId);
  safeSessionSet(`archive_guest_name_${cleanRoom}`, name);
}

function clearStoredGuestNameForRoom(roomId: string) {
  const cleanRoom = sanitizeRoomId(roomId);
  safeSessionRemove(`archive_guest_name_${cleanRoom}`);
}

function rotateGuestIdForRoom(roomId: string): string {
  const cleanRoom = sanitizeRoomId(roomId);
  const generated = `guest-${Math.random().toString(36).slice(2, 10)}`;
  safeSessionSet(`archive_guest_id_${cleanRoom}`, generated);
  return generated;
}

function loadLocalPrefs(): { activePage: PageId; soundEnabled: boolean } {
  if (typeof window === 'undefined') {
    return { activePage: 'prologue', soundEnabled: false };
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_PREFS_KEY);
    if (!raw) return { activePage: 'prologue', soundEnabled: false };
    const parsed = JSON.parse(raw) as Partial<{ activePage: PageId; soundEnabled: boolean }>;
    return {
      activePage: parsed.activePage || 'prologue',
      soundEnabled: Boolean(parsed.soundEnabled),
    };
  } catch {
    return { activePage: 'prologue', soundEnabled: false };
  }
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function computeDeepPatch(
  prev: Record<string, unknown>,
  next: Record<string, unknown>
): Record<string, unknown> | null {
  const patch: Record<string, unknown> = {};
  let hasChanges = false;

  for (const key of Object.keys(next)) {
    if (key === 'activePage' || key === 'soundEnabled') continue;
    const prevVal = prev[key];
    const nextVal = next[key];
    if (prevVal === nextVal) continue;

    if (isPlainObject(prevVal) && isPlainObject(nextVal)) {
      const subPatch = computeDeepPatch(prevVal, nextVal);
      if (subPatch) {
        patch[key] = subPatch;
        hasChanges = true;
      }
    } else if (JSON.stringify(prevVal) !== JSON.stringify(nextVal)) {
      patch[key] = nextVal;
      hasChanges = true;
    }
  }

  return hasChanges ? patch : null;
}

function stripLocalOnlyFields(state: ArchiveProgressState): Record<string, unknown> {
  const { activePage: _a, soundEnabled: _s, ...shared } = state;
  return shared as unknown as Record<string, unknown>;
}

function deepMergeObjects<T extends Record<string, unknown>>(
  base: T,
  patch: Record<string, unknown>,
  skipLocalOnlyRootKeys = false
): T {
  const result: Record<string, unknown> = { ...base };
  for (const [key, val] of Object.entries(patch)) {
    if (skipLocalOnlyRootKeys && (key === 'activePage' || key === 'soundEnabled')) {
      continue;
    }
    const prevVal = result[key];
    if (isPlainObject(prevVal) && isPlainObject(val)) {
      result[key] = deepMergeObjects(prevVal, val, false);
    } else {
      result[key] = val;
    }
  }
  return result as T;
}

const TYPING_ONLY_TOP_KEYS = new Set([
  'notebookByGuest',
  'chapter1NotesByGuest',
  'chapter1ClueGroupsByGuest',
  'chapter1SelectionsByGuest',
  'customTexts',
  'investigatorNames',
  'cipherWords',
]);

function isTypingOnlyPatch(patch: Record<string, unknown>): boolean {
  const topKeys = Object.keys(patch);
  if (topKeys.length === 0) return false;

  for (const key of topKeys) {
    if (TYPING_ONLY_TOP_KEYS.has(key)) continue;

    if (key === 'chapter2' && isPlainObject(patch.chapter2)) {
      const ch2Keys = Object.keys(patch.chapter2);
      const allowedCh2 = new Set([
        'evidenceNotesByGuest',
        'witnessNotesByGuest',
        'witnesses',
        'evidence',
        'report',
        'reportsByGuest',
      ]);
      if (!ch2Keys.every((k) => allowedCh2.has(k))) return false;
      const rep = patch.chapter2.report;
      if (isPlainObject(rep)) {
        const repKeys = Object.keys(rep);
        if (!repKeys.every((k) => k === 'answers' || k === 'selectedEvidenceIds')) return false;
      }
      const rbg = patch.chapter2.reportsByGuest;
      if (isPlainObject(rbg)) {
        for (const guestRep of Object.values(rbg)) {
          if (!isPlainObject(guestRep)) return false;
          if (
            !Object.keys(guestRep).every(
              (k) => k === 'answers' || k === 'selectedEvidenceIds'
            )
          ) {
            return false;
          }
        }
      }
      continue;
    }

    if (key === 'chapter3' && isPlainObject(patch.chapter3)) {
      const ch3Keys = Object.keys(patch.chapter3);
      const allowedCh3 = new Set([
        'pendingTypedSubmissions',
        'arrangedTilesByGuest',
        'guestArrangedSlots',
        'guestArrangedTiles',
        'hostEnvelopeWords',
        'hostEnvelopeWords7',
        'hostEnvelopeWords8',
        'hostTargetSentence',
        'hostTargetSentence7',
        'hostTargetSentence8',
      ]);
      if (!ch3Keys.every((k) => allowedCh3.has(k))) return false;
      continue;
    }

    if (key === 'chapter4' && isPlainObject(patch.chapter4)) {
      const ch4Keys = Object.keys(patch.chapter4);
      const allowedCh4 = new Set(['customCodes', 'cipherInputWords']);
      if (!ch4Keys.every((k) => allowedCh4.has(k))) return false;
      continue;
    }

    return false;
  }

  return true;
}

function createEmptyStepReviews(): Record<Chapter2ReportStepKey, Chapter2ReportStepReview> {
  return {
    q1WhoMurdered: { status: 'none' },
    q2ReallyMurdered: { status: 'none' },
    q3TryingToDo: { status: 'none' },
    q4PossibleRoute: { status: 'none' },
    q5SignificantEvidence: { status: 'none' },
    q6AssistingWitnesses: { status: 'none' },
    q7LeastReliable: { status: 'none' },
    q8Unexplained: { status: 'none' },
  };
}

function getActiveGuestIds(state: ArchiveProgressState, fallbackGuestId: string): string[] {
  const ids = Object.keys(state.guestProfiles || {});
  return ids.length > 0 ? ids : [fallbackGuestId];
}

function getOrderedGuestProfiles(
  guestProfiles?: Record<string, GuestProfile>
): GuestProfile[] {
  return Object.values(guestProfiles || {}).sort(
    (a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.guestId.localeCompare(b.guestId)
  );
}

function syncChapter3GuestsToProfiles(
  currentGuests: Chapter3State['guests'],
  orderedProfiles: GuestProfile[],
  investigatorNames: string[]
): Chapter3State['guests'] {
  const desiredCount =
    orderedProfiles.length > 0
      ? Math.min(8, orderedProfiles.length)
      : Math.max(3, Math.min(8, currentGuests.length || 6));

  return Array.from({ length: desiredCount }, (_, idx) => {
    const existing = currentGuests[idx];
    const label =
      orderedProfiles[idx]?.name?.trim() ||
      investigatorNames[idx]?.trim() ||
      existing?.label ||
      `Guest ${idx + 1}`;
    return {
      guestIndex: idx,
      label,
      attempts: existing?.attempts ?? 0,
      correctCount: existing?.correctCount ?? 0,
      earnedEnvelope: existing?.earnedEnvelope ?? false,
      hostGrantedEnvelope: existing?.hostGrantedEnvelope ?? false,
    };
  });
}

function createEmptyReportState(): InvestigatorsReportState {
  return {
    q0WhoMurdered: '',
    q0IsSheReallyMurdered: '',
    q1TryingToDo: '',
    q2PossibleRoute: '',
    q3SignificantEvidenceIds: [],
    q3EvidenceNote: '',
    q4AssistingWitnesses: '',
    q5LeastReliable: '',
    q6Unexplained: '',
    signature: '',
    submitted: false,
    stepReviews: createEmptyStepReviews(),
  };
}

function createInitialChapter2State(): Chapter2State {
  const interrogations: Record<string, WitnessInterrogationState> = {};
  for (const w of WITNESS_PROFILES) {
    interrogations[w.id] = {
      selectedQuestion: null,
      answerRevealed: false,
      revealedAnswerText: null,
    };
  }
  return {
    stage: 'intro',
    enteredWitnessRoomByGuest: {},
    reviewedWitnessIds: [],
    reviewedWitnessIdsByGuest: {},
    examinedEvidenceIds: [],
    examinedEvidenceIdsByGuest: {},
    evidenceNotes: {},
    evidenceNotesByGuest: {},
    witnessNotesByGuest: {},
    interrogations,
    interrogationVotesByGuest: {},
    extraordinary: {
      unlockedByHost: false,
      selectedWitnessId: '',
      recordedQuestion: '',
      completed: false,
    },
    extraordinaryVotesByGuest: {},
    report: createEmptyReportState(),
    reportsByGuest: {},
    completed: false,
  };
}

function createInitialChapter3State(): Chapter3State {
  return {
    stage: 'intro',
    activeQuestionId: CHAPTER3_QUIZ_SEQUENCE[0] ?? 25,
    revealedQuestionId: CHAPTER3_QUIZ_SEQUENCE[0] ?? 25,
    selectedGuestIndex: 0,
    currentTurnGuestId: null,
    answeredQuestions: {},
    pendingTypedSubmissions: {},
    pendingChoiceSubmissions: {},
    guests: Array.from({ length: 6 }, (_, i) => ({
      guestIndex: i,
      label: `Guest ${i + 1}`,
      attempts: 0,
      correctCount: 0,
      earnedEnvelope: false,
    })),
    sixWordUnlockedByHost: false,
    openedEnvelopeIndices: [],
    envelopeOwners: {},
    hostEnvelopeWords: [...DEFAULT_CH3_WORDS_6],
    hostTargetSentence: DEFAULT_CH3_TARGET_SENTENCE,
    hostEnvelopeWords7: [...DEFAULT_CH3_WORDS_7],
    hostTargetSentence7: DEFAULT_CH3_SENTENCE_7,
    hostEnvelopeWords8: [...DEFAULT_CH3_WORDS_8],
    hostTargetSentence8: DEFAULT_CH3_SENTENCE_8,
    guestArrangedSlots: ['', '', '', '', '', ''],
    guestArrangedTiles: Array.from({ length: 6 }, (_, i) => ({
      envelopeIndex: i,
      word: '',
    })),
    readyToArrangeByGuest: {},
    arrangedTilesByGuest: {},
    submissionStatusByGuest: {},
    submissionStatus: 'none',
    submissionApprovedByByGuest: {},
    restoredSentence: '',
    completed: false,
  };
}

function createInitialChapter4State(): Chapter4State {
  const defaults = CHAPTER4_HOST_DATA.defaultCodeCards;
  const buildConfig = (sym: Chapter4SymbolId): Chapter4CodeConfig => ({
    symbolId: sym,
    symbolLabel: defaults[sym].symbolLabel,
    dossierTitle: defaults[sym].dossierTitle,
    bookId: defaults[sym].bookId,
    bookTitle: defaults[sym].bookTitle,
    editionLabel: defaults[sym].editionLabel,
    archivePage: defaults[sym].archivePage,
    line: defaults[sym].line,
    word: defaults[sym].word,
    digitalPage: defaults[sym].digitalPage,
    digitalLine: defaults[sym].digitalLine,
    digitalWord: defaults[sym].digitalWord,
    locationHint: defaults[sym].locationHint,
    codexHeading: defaults[sym].codexHeading,
    expectedWord: defaults[sym].expectedWord,
    insertLines: [...defaults[sym].insertLines],
    ruleFragmentText: defaults[sym].ruleFragmentText,
    riddles: defaults[sym].riddles.map((r) => ({ ...r })) as [
      Chapter4RiddleConfig,
      Chapter4RiddleConfig,
      Chapter4RiddleConfig,
    ],
  });

  const codeConfigs: Record<Chapter4SymbolId, Chapter4CodeConfig> = {
    rose: buildConfig('rose'),
    creature: buildConfig('creature'),
    rabbit: buildConfig('rabbit'),
    'green-light': buildConfig('green-light'),
  };

  const emptyRiddles = (): [
    Chapter4RiddleSubmission,
    Chapter4RiddleSubmission,
    Chapter4RiddleSubmission,
  ] => [
    { enteredValue: '', status: 'none' },
    { enteredValue: '', status: 'none' },
    { enteredValue: '', status: 'none' },
  ];

  return {
    stage: 'intro',
    catalogueOpenedByGuest: {},
    catalogueSelections: {
      rose: '',
      creature: '',
      rabbit: '',
      'green-light': '',
    },
    catalogueStatus: 'none',
    catalogueSelectionsByGuest: {},
    catalogueStatusByGuest: {},
    catalogueApprovedByByGuest: {},
    enteredChronologyByGuest: {},
    chronologyOrder: [...DEFAULT_CH4_CHRONOLOGY_ORDER],
    chronologyStatus: 'none',
    chronologyOrderByGuest: {},
    chronologyStatusByGuest: {},
    chronologyApprovedByByGuest: {},
    enteredIndexByGuest: {},
    codesUnlockedByHost: false,
    requireHostApprovalForIndex: true,
    ruleOrder: [...DEFAULT_CH4_RULE_ORDER],
    ruleStatus: 'none',
    ruleOrderByGuest: {},
    ruleStatusByGuest: {},
    ruleApprovedByByGuest: {},
    activeScribeGuestId: null,
    activeScribeName: null,
    riddleSubmissions: {
      rose: emptyRiddles(),
      creature: emptyRiddles(),
      rabbit: emptyRiddles(),
      'green-light': emptyRiddles(),
    },
    codeConfigs,
    wordSubmissions: {
      rose: { enteredWord: '', status: 'none' },
      creature: { enteredWord: '', status: 'none' },
      rabbit: { enteredWord: '', status: 'none' },
      'green-light': { enteredWord: '', status: 'none' },
    },
    enteredFinalMessageByGuest: {},
    finalWordTiles: ['rabbit', 'green-light', 'rose', 'creature'],
    finalMessageStatus: 'none',
    enteredSearchingClockByGuest: {},
    envelopeRecoveredByHost: false,
    letterUnlockedByHost: false,
    letterOpenedByGuest: {},
    explanationUnlockedByHost: false,
    closingWordsUnlockedByHost: false,
    timeSecretUnlockedByHost: false,
    timeSecretRequestsByGuest: {},
    completed: false,
  };
}

function createInitialState(): ArchiveProgressState {
  return {
    activePage: 'prologue',
    playMode: 'host-analogue',
    unlockedChapters: {
      prologue: true,
      'four-stories': false,
      witnesses: false,
      'six-word-story': false,
      'final-cipher': false,
      epilogue: false,
    },
    soundEnabled: false,
    gameResetCounter: 0,

    milestones: {
      disappearanceCompleted: false,
      starterServed: false,
      chapter1Completed: false,
      chapter2Completed: false,
      risottoServed: false,
      chapter3Completed: false,
      dessertServed: false,
      chapter4Completed: false,
    },
    courseGrades: {
      starter: '',
      risotto: '',
      dessert: '',
    },

    prologueUnfolded: false,
    prologueUnfoldedByGuest: {},
    incidentConfirmedByGuest: {},
    investigationConfirmed: false,

    chapter1Stage: 'intro',
    chapter1StartedByGuest: {},
    chapter1Envelopes: structuredClone(INITIAL_CHAPTER1_ENVELOPES),
    chapter1EnvelopeOwners: {},
    chapter1EnvelopeShared: {},
    chapter1ClueGroupsByGuest: {},
    chapter1ClueGroupStatusByGuest: {},
    chapter1Selections: {
      'unknown-1': '',
      'unknown-2': '',
      'unknown-3': '',
      'unknown-4': '',
    },
    chapter1SelectionsByGuest: {},
    chapter1Notes: {
      'unknown-1': '',
      'unknown-2': '',
      'unknown-3': '',
      'unknown-4': '',
    },
    chapter1NotesByGuest: {},
    chapter1ReviewStatus: 'none',
    chapter1ReviewStatusByGuest: {},
    chapter1ApprovedByByGuest: {},
    chapter1BookRevealUnlocked: false,
    chapter1VolumesUnwrappedByGuest: {},

    chapter2: createInitialChapter2State(),
    chapter3: createInitialChapter3State(),
    chapter4: createInitialChapter4State(),

    selectedBooks: ['', '', '', ''],
    themeInput: '',
    fourStoriesSolved: false,

    revealedWitnessIds: [],
    witnessObservations: {},
    revealedEvidenceIds: EVIDENCE_ITEMS.map((e) => e.id),
    evidenceNotes: {},
    boardEntries: [],

    sixWordOrder: ['', '', '', '', '', ''],
    sixWordSolved: false,

    cipherBookOrder: [
      'alice-in-wonderland',
      'the-great-gatsby',
      'romeo-and-juliet',
      'frankenstein',
    ],
    cipherWords: ['', '', '', ''],
    finalCipherSolved: false,

    investigatorNames: [
      'Investigator I',
      'Investigator II',
      'Investigator III',
      'Investigator IV',
      'Investigator V',
      'Investigator VI',
    ],

    hiddenDiscoveryIds: [],
    acknowledgedDiscoveriesByGuest: {},

    guestProfiles: {},
    removedGuestIds: [],
    notebookByGuest: {},
    courseSubmissions: {
      starter: {},
      risotto: {},
      dessert: {},
    },

    hostChecklistCompleted: {},
    hostPinEnabled: true,
    hostPin: 'TIME',
    hostName: '',
    customTexts: structuredClone(DEFAULT_EDITABLE_TEXTS),
    archivistEnhancements: createDefaultArchivistEnhancements(),
    secretReadingRoom: createDefaultSecretReadingRoomState(),
    archivistPrivateDesk: createDefaultArchivistPrivateDeskState(),
    connectionsWall: createDefaultConnectionsWallState(),
    dailyGazette: createDefaultDailyGazetteState(),
    unreliableArchive: { marksByGuest: {} },
    personalArchive: createDefaultPersonalArchiveState(),
    cabinetOfSecrets: createDefaultCabinetOfSecretsState(),
    previousCases: loadPermanentPreviousCasesVault(),
    storyExpansionSetup: createClassicPresetSetupState(),
  };
}

function hydrateArchiveState(
  parsed: Partial<ArchiveProgressState>,
  localPrefs: { activePage: PageId; soundEnabled: boolean }
): ArchiveProgressState {
  const defaults = createInitialState();
  const oldWhiteRabbit =
    parsed.customTexts?.witnessStatements?.['white-rabbit'] || '';
  const hasLegacyWitnessStatements =
    oldWhiteRabbit.startsWith('I encountered a young woman near the eastern passage') ||
    oldWhiteRabbit.startsWith(
      'I was hurrying along the eastern corridor—already twelve minutes behind my pocket-watch'
    );

  return {
    ...defaults,
    ...parsed,
    activePage: localPrefs.activePage,
    playMode: parsed.playMode === 'digital-hostless' ? 'digital-hostless' : 'host-analogue',
    soundEnabled: localPrefs.soundEnabled,
    gameResetCounter:
      typeof parsed.gameResetCounter === 'number'
        ? parsed.gameResetCounter
        : (defaults.gameResetCounter ?? 0),
    unlockedChapters: {
      ...defaults.unlockedChapters,
      ...(parsed.unlockedChapters || {}),
      prologue: true,
    },
    milestones: {
      ...defaults.milestones,
      ...(parsed.milestones || {}),
    },
    courseGrades: {
      ...defaults.courseGrades,
      ...(parsed.courseGrades || {}),
    },
    prologueUnfoldedByGuest: {
      ...(parsed.prologueUnfoldedByGuest || {}),
    },
    incidentConfirmedByGuest: {
      ...(parsed.incidentConfirmedByGuest || {}),
    },
    chapter1Envelopes:
      Array.isArray(parsed.chapter1Envelopes) && parsed.chapter1Envelopes.length === 6
        ? parsed.chapter1Envelopes
        : defaults.chapter1Envelopes,
    chapter1StartedByGuest: {
      ...(parsed.chapter1StartedByGuest || {}),
    },
    chapter1EnvelopeOwners: {
      ...(parsed.chapter1EnvelopeOwners || {}),
    },
    chapter1EnvelopeShared: {
      ...(parsed.chapter1EnvelopeShared || {}),
    },
    chapter1ClueGroupsByGuest: {
      ...(parsed.chapter1ClueGroupsByGuest || {}),
    },
    chapter1ClueGroupStatusByGuest: {
      ...(parsed.chapter1ClueGroupStatusByGuest || {}),
    },
    chapter1Selections: {
      ...defaults.chapter1Selections,
      ...(parsed.chapter1Selections || {}),
    },
    chapter1SelectionsByGuest: {
      ...(parsed.chapter1SelectionsByGuest || {}),
    },
    chapter1Notes: {
      ...defaults.chapter1Notes,
      ...(parsed.chapter1Notes || {}),
    },
    chapter1NotesByGuest: {
      ...(parsed.chapter1NotesByGuest || {}),
    },
    chapter1ReviewStatusByGuest: {
      ...(parsed.chapter1ReviewStatusByGuest || {}),
    },
    chapter1ApprovedByByGuest: {
      ...(parsed.chapter1ApprovedByByGuest || {}),
    },
    chapter1VolumesUnwrappedByGuest: {
      ...(parsed.chapter1VolumesUnwrappedByGuest || {}),
    },
    chapter2: {
      ...defaults.chapter2,
      ...(parsed.chapter2 || {}),
      enteredWitnessRoomByGuest: {
        ...(parsed.chapter2?.enteredWitnessRoomByGuest || {}),
      },
      reviewedWitnessIdsByGuest: {
        ...(parsed.chapter2?.reviewedWitnessIdsByGuest || {}),
      },
      examinedEvidenceIdsByGuest: {
        ...(parsed.chapter2?.examinedEvidenceIdsByGuest || {}),
      },
      evidenceNotesByGuest: {
        ...(parsed.chapter2?.evidenceNotesByGuest || {}),
      },
      witnessNotesByGuest: {
        ...(parsed.chapter2?.witnessNotesByGuest || {}),
      },
      interrogations: {
        ...defaults.chapter2.interrogations,
        ...(parsed.chapter2?.interrogations || {}),
      },
      interrogationVotesByGuest: {
        ...(parsed.chapter2?.interrogationVotesByGuest || {}),
      },
      extraordinary: {
        ...defaults.chapter2.extraordinary,
        ...(parsed.chapter2?.extraordinary || {}),
      },
      extraordinaryVotesByGuest: {
        ...(parsed.chapter2?.extraordinaryVotesByGuest || {}),
      },
      report: {
        ...defaults.chapter2.report,
        ...(parsed.chapter2?.report || {}),
        stepReviews: {
          ...defaults.chapter2.report.stepReviews,
          ...(parsed.chapter2?.report?.stepReviews || {}),
        },
      },
      reportsByGuest: {
        ...(parsed.chapter2?.reportsByGuest || {}),
      },
    },
    chapter3: {
      ...defaults.chapter3,
      ...(parsed.chapter3 || {}),
      currentTurnGuestId: parsed.chapter3?.currentTurnGuestId ?? null,
      guests:
        Array.isArray(parsed.chapter3?.guests) &&
        parsed.chapter3.guests.length >= 1 &&
        parsed.chapter3.guests.length <= 8
          ? parsed.chapter3.guests
          : defaults.chapter3.guests,
      openedEnvelopeIndices: Array.isArray(parsed.chapter3?.openedEnvelopeIndices)
        ? parsed.chapter3.openedEnvelopeIndices
        : defaults.chapter3.openedEnvelopeIndices,
      envelopeOwners: {
        ...defaults.chapter3.envelopeOwners,
        ...(parsed.chapter3?.envelopeOwners || {}),
      },
      hostEnvelopeWords: (() => {
        const raw = parsed.chapter3?.hostEnvelopeWords;
        const valid =
          Array.isArray(raw) &&
          raw.length >= 6 &&
          (raw.some((w) => w.trim().length > 0) ||
            Boolean(parsed.chapter3?.hostTargetSentence?.trim()));
        if (!valid) return defaults.chapter3.hostEnvelopeWords;
        const openedCount = Array.isArray(parsed.chapter3?.openedEnvelopeIndices)
          ? parsed.chapter3.openedEnvelopeIndices.length
          : 0;
        const isExactOldOrder =
          openedCount === 0 &&
          raw.length === 6 &&
          raw.every((w, i) => w.trim().toUpperCase() === OLD_ORDERED_CH3_WORDS_6[i]);
        return isExactOldOrder ? defaults.chapter3.hostEnvelopeWords : raw;
      })(),
      hostTargetSentence:
        typeof parsed.chapter3?.hostTargetSentence === 'string' &&
        (parsed.chapter3.hostTargetSentence.trim().length > 0 ||
          (Array.isArray(parsed.chapter3?.hostEnvelopeWords) &&
            parsed.chapter3.hostEnvelopeWords.some((w) => w.trim().length > 0)))
          ? parsed.chapter3.hostTargetSentence
          : defaults.chapter3.hostTargetSentence,
      hostEnvelopeWords7: (() => {
        const raw = parsed.chapter3?.hostEnvelopeWords7;
        if (!Array.isArray(raw) || raw.length !== 7) return defaults.chapter3.hostEnvelopeWords7;
        const openedCount = Array.isArray(parsed.chapter3?.openedEnvelopeIndices)
          ? parsed.chapter3.openedEnvelopeIndices.length
          : 0;
        const isExactOldOrder =
          openedCount === 0 &&
          raw.every((w, i) => w.trim().toUpperCase() === OLD_ORDERED_CH3_WORDS_7[i]);
        return isExactOldOrder ? defaults.chapter3.hostEnvelopeWords7 : raw;
      })(),
      hostTargetSentence7:
        typeof parsed.chapter3?.hostTargetSentence7 === 'string' &&
        parsed.chapter3.hostTargetSentence7.trim().length > 0
          ? parsed.chapter3.hostTargetSentence7
          : defaults.chapter3.hostTargetSentence7,
      hostEnvelopeWords8: (() => {
        const raw = parsed.chapter3?.hostEnvelopeWords8;
        if (!Array.isArray(raw) || raw.length !== 8) return defaults.chapter3.hostEnvelopeWords8;
        const openedCount = Array.isArray(parsed.chapter3?.openedEnvelopeIndices)
          ? parsed.chapter3.openedEnvelopeIndices.length
          : 0;
        const isExactOldOrder =
          openedCount === 0 &&
          raw.every((w, i) => w.trim().toUpperCase() === OLD_ORDERED_CH3_WORDS_8[i]);
        return isExactOldOrder ? defaults.chapter3.hostEnvelopeWords8 : raw;
      })(),
      hostTargetSentence8:
        typeof parsed.chapter3?.hostTargetSentence8 === 'string' &&
        parsed.chapter3.hostTargetSentence8.trim().length > 0
          ? parsed.chapter3.hostTargetSentence8
          : defaults.chapter3.hostTargetSentence8,
      guestArrangedSlots:
        Array.isArray(parsed.chapter3?.guestArrangedSlots) &&
        parsed.chapter3.guestArrangedSlots.length >= 6
          ? parsed.chapter3.guestArrangedSlots
          : defaults.chapter3.guestArrangedSlots,
      guestArrangedTiles:
        Array.isArray(parsed.chapter3?.guestArrangedTiles) &&
        parsed.chapter3.guestArrangedTiles.length >= 6
          ? parsed.chapter3.guestArrangedTiles
          : Array.from({ length: 6 }, (_, idx) => ({
              envelopeIndex: idx,
              word:
                (Array.isArray(parsed.chapter3?.guestArrangedSlots) &&
                  parsed.chapter3.guestArrangedSlots[idx]) ||
                '',
            })),
      readyToArrangeByGuest: {
        ...(parsed.chapter3?.readyToArrangeByGuest || {}),
      },
      arrangedTilesByGuest: {
        ...(parsed.chapter3?.arrangedTilesByGuest || {}),
      },
      submissionStatusByGuest: {
        ...(parsed.chapter3?.submissionStatusByGuest || {}),
      },
      submissionApprovedByByGuest: {
        ...(parsed.chapter3?.submissionApprovedByByGuest || {}),
      },
      answeredQuestions: {
        ...defaults.chapter3.answeredQuestions,
        ...(parsed.chapter3?.answeredQuestions || {}),
      },
      pendingTypedSubmissions: {
        ...defaults.chapter3.pendingTypedSubmissions,
        ...(parsed.chapter3?.pendingTypedSubmissions || {}),
      },
      pendingChoiceSubmissions: {
        ...(parsed.chapter3?.pendingChoiceSubmissions || {}),
      },
    },
    investigatorNames:
      Array.isArray(parsed.investigatorNames) && parsed.investigatorNames.length >= 3
        ? parsed.investigatorNames.slice(0, 8)
        : defaults.investigatorNames,
    hiddenDiscoveryIds: Array.isArray(parsed.hiddenDiscoveryIds)
      ? parsed.hiddenDiscoveryIds
      : defaults.hiddenDiscoveryIds,
    acknowledgedDiscoveriesByGuest: Object.fromEntries(
      Object.entries(parsed.acknowledgedDiscoveriesByGuest || {}).map(([gid, ids]) => [
        gid,
        Array.isArray(ids)
          ? ids.filter((item): item is InvestigatorsArchiveEntryId => typeof item === 'string')
          : [],
      ])
    ),
    guestProfiles: {
      ...defaults.guestProfiles,
      ...(parsed.guestProfiles || {}),
    },
    removedGuestIds: Array.isArray(parsed.removedGuestIds)
      ? parsed.removedGuestIds.filter((id): id is string => typeof id === 'string')
      : [],
    notebookByGuest: Object.fromEntries(
      Object.entries(parsed.notebookByGuest || {}).map(([gid, nb]) => [
        gid,
        {
          pages: Array.isArray(nb?.pages) && nb.pages.length > 0 ? nb.pages : [''],
          coverColor: nb?.coverColor || 'burgundy',
          colorLocked: Boolean(nb?.colorLocked),
          stickers: Array.isArray(nb?.stickers) ? nb.stickers : [],
          noteBlocks: Array.isArray(nb?.noteBlocks) ? nb.noteBlocks : [],
          leafTabs: Array.isArray(nb?.leafTabs) ? nb.leafTabs : undefined,
          bookmarkedLeafIndex:
            nb?.bookmarkedLeafIndex === null || typeof nb?.bookmarkedLeafIndex === 'number'
              ? nb.bookmarkedLeafIndex
              : undefined,
          isOpen: Boolean(nb?.isOpen),
          updatedAt: nb?.updatedAt || new Date().toISOString(),
        },
      ])
    ),
    courseSubmissions: {
      starter: {
        ...defaults.courseSubmissions.starter,
        ...(parsed.courseSubmissions?.starter || {}),
      },
      risotto: {
        ...defaults.courseSubmissions.risotto,
        ...(parsed.courseSubmissions?.risotto || {}),
      },
      dessert: {
        ...defaults.courseSubmissions.dessert,
        ...(parsed.courseSubmissions?.dessert || {}),
      },
    },
    chapter4: (() => {
      const pCh4 = parsed.chapter4;
      const isUntouchedLegacyCh4 =
        pCh4 &&
        ((!Array.isArray(pCh4.ruleOrder) &&
          pCh4.codeConfigs?.rose?.archivePage === 1 &&
          pCh4.codeConfigs?.rose?.insertLines?.[0] === 'The word LOOK is hidden.') ||
          (pCh4.codeConfigs?.creature?.expectedWord === 'BEHIND' &&
            pCh4.codeConfigs?.rabbit?.expectedWord === 'THE' &&
            !pCh4.codeConfigs?.rose?.digitalPage));

      const hydrateCodeConfig = (sym: Chapter4SymbolId): Chapter4CodeConfig => {
        const def = defaults.chapter4.codeConfigs[sym];
        const inc = isUntouchedLegacyCh4 ? undefined : pCh4?.codeConfigs?.[sym];
        return {
          ...def,
          ...(inc || {}),
          digitalPage: inc?.digitalPage ?? def.digitalPage,
          digitalLine: inc?.digitalLine ?? def.digitalLine,
          digitalWord: inc?.digitalWord ?? def.digitalWord,
          locationHint: inc?.locationHint || def.locationHint,
          codexHeading: inc?.codexHeading || def.codexHeading,
          insertLines:
            Array.isArray(inc?.insertLines) && inc.insertLines.length > 0
              ? inc.insertLines
              : def.insertLines,
          riddles:
            Array.isArray(inc?.riddles) && inc.riddles.length === 3
              ? ([
                  { ...def.riddles[0], ...(inc.riddles[0] || {}) },
                  { ...def.riddles[1], ...(inc.riddles[1] || {}) },
                  { ...def.riddles[2], ...(inc.riddles[2] || {}) },
                ] as [Chapter4RiddleConfig, Chapter4RiddleConfig, Chapter4RiddleConfig])
              : def.riddles,
        };
      };

      const hydrateRiddleSubs = (
        sym: Chapter4SymbolId
      ): [Chapter4RiddleSubmission, Chapter4RiddleSubmission, Chapter4RiddleSubmission] => {
        const def = defaults.chapter4.riddleSubmissions[sym];
        const inc = pCh4?.riddleSubmissions?.[sym];
        return Array.isArray(inc) && inc.length === 3
          ? ([
              { ...def[0], ...(inc[0] || {}) },
              { ...def[1], ...(inc[1] || {}) },
              { ...def[2], ...(inc[2] || {}) },
            ] as [
              Chapter4RiddleSubmission,
              Chapter4RiddleSubmission,
              Chapter4RiddleSubmission,
            ])
          : def;
      };

      return {
        ...defaults.chapter4,
        ...(pCh4 || {}),
        catalogueOpenedByGuest: {
          ...(pCh4?.catalogueOpenedByGuest || {}),
        },
        catalogueSelections: {
          ...defaults.chapter4.catalogueSelections,
          ...(pCh4?.catalogueSelections || {}),
        },
        catalogueSelectionsByGuest: {
          ...(pCh4?.catalogueSelectionsByGuest || {}),
        },
        catalogueStatusByGuest: {
          ...(pCh4?.catalogueStatusByGuest || {}),
        },
        catalogueApprovedByByGuest: {
          ...(pCh4?.catalogueApprovedByByGuest || {}),
        },
        enteredChronologyByGuest: {
          ...(pCh4?.enteredChronologyByGuest || {}),
        },
        chronologyOrder:
          Array.isArray(pCh4?.chronologyOrder) && pCh4.chronologyOrder.length === 4
            ? pCh4.chronologyOrder
            : defaults.chapter4.chronologyOrder,
        chronologyOrderByGuest: {
          ...(pCh4?.chronologyOrderByGuest || {}),
        },
        chronologyStatusByGuest: {
          ...(pCh4?.chronologyStatusByGuest || {}),
        },
        chronologyApprovedByByGuest: {
          ...(pCh4?.chronologyApprovedByByGuest || {}),
        },
        enteredIndexByGuest: {
          ...(pCh4?.enteredIndexByGuest || {}),
        },
        requireHostApprovalForIndex:
          typeof pCh4?.requireHostApprovalForIndex === 'boolean'
            ? pCh4.requireHostApprovalForIndex
            : defaults.chapter4.requireHostApprovalForIndex,
        ruleOrder:
          Array.isArray(pCh4?.ruleOrder) && pCh4.ruleOrder.length === 4
            ? pCh4.ruleOrder
            : defaults.chapter4.ruleOrder,
        ruleStatus: pCh4?.ruleStatus || defaults.chapter4.ruleStatus,
        ruleOrderByGuest: {
          ...(pCh4?.ruleOrderByGuest || {}),
        },
        ruleStatusByGuest: {
          ...(pCh4?.ruleStatusByGuest || {}),
        },
        ruleApprovedByByGuest: {
          ...(pCh4?.ruleApprovedByByGuest || {}),
        },
        activeScribeGuestId: pCh4?.activeScribeGuestId ?? null,
        activeScribeName: pCh4?.activeScribeName ?? null,
        riddleSubmissions: {
          rose: hydrateRiddleSubs('rose'),
          creature: hydrateRiddleSubs('creature'),
          rabbit: hydrateRiddleSubs('rabbit'),
          'green-light': hydrateRiddleSubs('green-light'),
        },
        codeConfigs: {
          rose: hydrateCodeConfig('rose'),
          creature: hydrateCodeConfig('creature'),
          rabbit: hydrateCodeConfig('rabbit'),
          'green-light': hydrateCodeConfig('green-light'),
        },
        wordSubmissions: {
          ...defaults.chapter4.wordSubmissions,
          ...(pCh4?.wordSubmissions || {}),
        },
        enteredFinalMessageByGuest: {
          ...(pCh4?.enteredFinalMessageByGuest || {}),
        },
        finalWordTiles:
          Array.isArray(pCh4?.finalWordTiles) && pCh4.finalWordTiles.length === 4
            ? pCh4.finalWordTiles
            : defaults.chapter4.finalWordTiles,
        enteredSearchingClockByGuest: {
          ...(pCh4?.enteredSearchingClockByGuest || {}),
        },
        letterOpenedByGuest: {
          ...(pCh4?.letterOpenedByGuest || {}),
        },
        closingWordsUnlockedByHost: Boolean(pCh4?.closingWordsUnlockedByHost),
        timeSecretUnlockedByHost: Boolean(pCh4?.timeSecretUnlockedByHost),
        timeSecretRequestsByGuest: {
          ...(pCh4?.timeSecretRequestsByGuest || {}),
        },
      };
    })(),
    customTexts: {
      ...defaults.customTexts,
      ...(parsed.customTexts || {}),
      archivistLetterTitle:
        parsed.customTexts?.archivistLetterTitle &&
        parsed.customTexts.archivistLetterTitle !==
          'PRIVATE ARCHIVE — CONFIDENTIAL INCIDENT REPORT'
          ? parsed.customTexts.archivistLetterTitle
          : defaults.customTexts.archivistLetterTitle,
      aliceLetterBody:
        parsed.customTexts?.aliceLetterBody &&
        !parsed.customTexts.aliceLetterBody.includes(
          'If you are reading these lines, then you have looked behind the clock'
        ) &&
        !parsed.customTexts.aliceLetterBody.includes('I was not murdered.') &&
        !parsed.customTexts.aliceLetterBody.includes('I am not dead.')
          ? parsed.customTexts.aliceLetterBody
          : defaults.customTexts.aliceLetterBody,
      epilogueResurrectionDetails:
        typeof parsed.customTexts?.epilogueResurrectionDetails === 'string' &&
        parsed.customTexts.epilogueResurrectionDetails.trim().length > 0
          ? parsed.customTexts.epilogueResurrectionDetails
          : defaults.customTexts.epilogueResurrectionDetails,
      epilogueResurrectionPublished: Boolean(
        parsed.customTexts?.epilogueResurrectionPublished
      ),
      witnessStatements: hasLegacyWitnessStatements
        ? defaults.customTexts.witnessStatements
        : {
            ...defaults.customTexts.witnessStatements,
            ...(parsed.customTexts?.witnessStatements || {}),
          },
      evidenceDescriptions: (() => {
        const legacyEvidenceDefaults: Record<string, string[]> = {
          'golden-key': [
            'A small golden key bearing an engraved rabbit.',
            'A small golden key bearing an engraved rabbit, left behind near the corridor threshold.',
          ],
          'glass-bottle': [
            'A small glass bottle with a label reading "DRINK ME".',
          ],
          'sealed-letter': [
            'A sealed letter with the following message written on its exterior: "Some doors are opened only once."',
          ],
          'stained-paper': [
            'A piece of folded paper bearing a red stain.',
            'A piece of folded paper bearing a deep crimson stain—resembling blood in lamplight, though unverified.',
          ],
          'silver-letter-opener': [
            'A silver letter opener found among the papers in the archive.',
          ],
          'torn-manuscript': [
            'A torn page from an unidentified manuscript.',
            'A torn page from an unidentified manuscript speaking of endings, borders, and impossible departures.',
          ],
        };
        const merged = { ...defaults.customTexts.evidenceDescriptions };
        const incoming = parsed.customTexts?.evidenceDescriptions || {};
        for (const [id, val] of Object.entries(incoming)) {
          if (typeof val === 'string' && val.trim().length > 0) {
            const isLegacyDefault = (legacyEvidenceDefaults[id] || []).includes(val.trim());
            if (!isLegacyDefault) {
              merged[id] = val;
            }
          }
        }
        return merged;
      })(),
      cipherCoordinates: {
        ...defaults.customTexts.cipherCoordinates,
        ...(parsed.customTexts?.cipherCoordinates || {}),
      },
    },
    hostPinEnabled: true,
    hostPin:
      parsed.hostPin && parsed.hostPin.trim() && parsed.hostPin.trim() !== '1865'
        ? parsed.hostPin
        : 'TIME',
    hostName: typeof parsed.hostName === 'string' ? parsed.hostName : '',
    archivistEnhancements: (() => {
      const def = createDefaultArchivistEnhancements();
      const inc = parsed.archivistEnhancements;
      if (!inc) return def;

      const incSealedById = new Map(
        (Array.isArray(inc.sealedMessages) ? inc.sealedMessages : []).map((m) => [m.id, m])
      );
      const hydratedSealed = def.sealedMessages.map((defMsg) => {
        const match = incSealedById.get(defMsg.id);
        return match
          ? {
              ...defMsg,
              ...match,
              dismissedByGuestIds: { ...(match.dismissedByGuestIds || {}) },
            }
          : defMsg;
      });
      if (Array.isArray(inc.sealedMessages)) {
        for (const m of inc.sealedMessages) {
          if (m && m.id && !def.sealedMessages.some((d) => d.id === m.id)) {
            hydratedSealed.push({
              ...m,
              dismissedByGuestIds: { ...(m.dismissedByGuestIds || {}) },
            });
          }
        }
      }

      const incCorrById = new Map(
        (Array.isArray(inc.correspondence) ? inc.correspondence : []).map((c) => [c.id, c])
      );
      const hydratedCorr = def.correspondence.map((defItem) => {
        const match = incCorrById.get(defItem.id);
        if (!match) return defItem;
        const isLegacyFarewell =
          defItem.id === 'corr-closing-farewell' &&
          typeof match.body === 'string' &&
          match.body.includes('chose to step through an open door');
        return isLegacyFarewell
          ? {
              ...defItem,
              unlockedByHost: match.unlockedByHost,
              dismissedByGuestIds: { ...(match.dismissedByGuestIds || {}) },
            }
          : {
              ...defItem,
              ...match,
              dismissedByGuestIds: { ...(match.dismissedByGuestIds || {}) },
            };
      });
      if (Array.isArray(inc.correspondence)) {
        for (const c of inc.correspondence) {
          if (c && c.id && !def.correspondence.some((d) => d.id === c.id)) {
            hydratedCorr.push({
              ...c,
              dismissedByGuestIds: { ...(c.dismissedByGuestIds || {}) },
            });
          }
        }
      }

      const incomingDialogue = inc.owlDialogue || {};
      const hydratedDialogue = {
        ...def.owlDialogue,
        ...incomingDialogue,
        epilogueFinal:
          typeof incomingDialogue.epilogueFinal === 'string' &&
          !incomingDialogue.epilogueFinal.includes('discovered a departure written in time')
            ? incomingDialogue.epilogueFinal
            : def.owlDialogue.epilogueFinal,
      };

      const incomingRegister = inc.finalRegister || {};
      const hydratedRegister = {
        ...def.finalRegister,
        ...incomingRegister,
        resolutionSummary:
          typeof incomingRegister.resolutionSummary === 'string' &&
          !incomingRegister.resolutionSummary.includes('There was no murder in the Archive.')
            ? incomingRegister.resolutionSummary
            : def.finalRegister.resolutionSummary,
      };

      const incomingBell = inc.bell;
      const hydratedBell = def.bell
        ? {
            ...def.bell,
            ...(incomingBell || {}),
            messages:
              Array.isArray(incomingBell?.messages) && incomingBell.messages.length > 0
                ? incomingBell.messages
                : def.bell.messages,
          }
        : incomingBell;

      return {
        features: { ...def.features, ...(inc.features || {}) },
        owlSettings: { ...def.owlSettings, ...(inc.owlSettings || {}) },
        owlDialogue: hydratedDialogue,
        bell: hydratedBell,
        sealedMessages: hydratedSealed,
        correspondence: hydratedCorr,
        atmosphereActive: Boolean(inc.atmosphereActive),
        atmosphereScene: inc.atmosphereScene || def.atmosphereScene || 'hearth-fire',
        finalRegister: hydratedRegister,
      };
    })(),
    storyExpansionSetup: (() => {
      const def = createClassicPresetSetupState();
      const inc = parsed.storyExpansionSetup;
      if (!inc) return def;
      return {
        ...def,
        ...inc,
        selectedStoryIds:
          Array.isArray(inc.selectedStoryIds) && inc.selectedStoryIds.length > 0
            ? inc.selectedStoryIds
            : def.selectedStoryIds,
        selectedWitnessIds: Array.isArray(inc.selectedWitnessIds)
          ? inc.selectedWitnessIds
          : def.selectedWitnessIds,
        sherlockContent: inc.sherlockContent ? inc.sherlockContent : def.sherlockContent,
        prideContent: inc.prideContent ? inc.prideContent : def.prideContent,
        musketeersContent: inc.musketeersContent ? inc.musketeersContent : def.musketeersContent,
        peterPanContent: inc.peterPanContent ? inc.peterPanContent : def.peterPanContent,
      };
    })(),
    secretReadingRoom: (() => {
      const def = createDefaultSecretReadingRoomState();
      const inc = parsed.secretReadingRoom;
      if (!inc) return def;
      return {
        ...def,
        ...inc,
        isOpen: Boolean(inc.isOpen),
        candlelightLevel: inc.candlelightLevel === 'dim' ? 'dim' : 'warm',
        placementKind:
          inc.placementKind === 'message' ||
          inc.placementKind === 'document' ||
          inc.placementKind === 'object'
            ? inc.placementKind
            : 'none',
      };
    })(),
    archivistPrivateDesk: (() => {
      const def = createDefaultArchivistPrivateDeskState();
      const inc = parsed.archivistPrivateDesk;
      if (!inc) return def;
      const validDrawers: PrivateDeskDrawerId[] = [
        'announcements',
        'witness-intros',
        'sound-cues',
        'chapter-transitions',
        'final-reveals',
      ];
      const normalizedItems = Array.isArray(inc.items) && inc.items.length > 0
        ? inc.items.map((item) => ({
            ...item,
            revealed: Boolean(item.revealed),
            dismissedByGuestIds: item.dismissedByGuestIds || {},
          }))
        : def.items;
      return {
        ...def,
        ...inc,
        openDrawerId: validDrawers.includes(inc.openDrawerId as PrivateDeskDrawerId)
          ? (inc.openDrawerId as PrivateDeskDrawerId)
          : def.openDrawerId,
        selectedItemId:
          typeof inc.selectedItemId === 'string' &&
          normalizedItems.some((item) => item.id === inc.selectedItemId)
            ? inc.selectedItemId
            : normalizedItems[0]?.id || def.selectedItemId,
        candlelightBright:
          typeof inc.candlelightBright === 'boolean'
            ? inc.candlelightBright
            : def.candlelightBright,
        bellRingNonce: typeof inc.bellRingNonce === 'number' ? inc.bellRingNonce : 0,
        waxSealPressNonce:
          typeof inc.waxSealPressNonce === 'number' ? inc.waxSealPressNonce : 0,
        items: normalizedItems,
      };
    })(),
    connectionsWall: (() => {
      const def = createDefaultConnectionsWallState();
      const inc = parsed.connectionsWall;
      if (!inc) return def;
      const validColors: ConnectionsWallPinColor[] = ['crimson', 'brass', 'emerald', 'ivory'];
      const normalizedNodes: ConnectionsWallNode[] = Array.isArray(inc.nodes)
        ? inc.nodes
            .filter((n) => n && typeof n.id === 'string' && typeof n.title === 'string')
            .map((n) => ({
              ...n,
              x: typeof n.x === 'number' ? Math.max(6, Math.min(94, n.x)) : 50,
              y: typeof n.y === 'number' ? Math.max(8, Math.min(92, n.y)) : 50,
              rotation: typeof n.rotation === 'number' ? Math.max(-5, Math.min(5, n.rotation)) : 0,
              pinColor: validColors.includes(n.pinColor) ? n.pinColor : 'brass',
              subtitle: typeof n.subtitle === 'string' ? n.subtitle : '',
              excerpt: typeof n.excerpt === 'string' ? n.excerpt : '',
              authorGuestId: typeof n.authorGuestId === 'string' ? n.authorGuestId : 'table',
              authorName: typeof n.authorName === 'string' ? n.authorName : 'Investigator',
            }))
        : [];
      const nodeIds = new Set(normalizedNodes.map((n) => n.id));
      const normalizedEdges: ConnectionsWallEdge[] = Array.isArray(inc.edges)
        ? inc.edges
            .filter(
              (e) =>
                e &&
                typeof e.id === 'string' &&
                nodeIds.has(e.fromNodeId) &&
                nodeIds.has(e.toNodeId) &&
                e.fromNodeId !== e.toNodeId
            )
            .map((e) => ({
              ...e,
              color: validColors.includes(e.color) ? e.color : 'crimson',
              label: typeof e.label === 'string' ? e.label : '',
              authorGuestId: typeof e.authorGuestId === 'string' ? e.authorGuestId : 'table',
              authorName: typeof e.authorName === 'string' ? e.authorName : 'Investigator',
            }))
        : [];
      return {
        ...def,
        ...inc,
        nodes: normalizedNodes,
        edges: normalizedEdges,
        preserved: Boolean(inc.preserved),
        boardNotice: typeof inc.boardNotice === 'string' ? inc.boardNotice : '',
        snapshots: Array.isArray(inc.snapshots) ? inc.snapshots : [],
      };
    })(),
    dailyGazette: (() => {
      const def = createDefaultDailyGazetteState();
      const inc = parsed.dailyGazette;
      if (!inc || !Array.isArray(inc.editions)) return def;
      const byId = new Map(
        inc.editions
          .filter((ed) => ed && typeof ed.id === 'string')
          .map((ed) => [ed.id, ed])
      );
      const mergedEditions: GazetteEditionRecord[] = def.editions.map((fallbackEd) => {
        const saved = byId.get(fallbackEd.id);
        if (!saved) return fallbackEd;
        return {
          ...fallbackEd,
          ...saved,
          id: fallbackEd.id,
          kind: fallbackEd.kind,
          isFinalEdition: fallbackEd.isFinalEdition,
          dispatches:
            Array.isArray(saved.dispatches) && saved.dispatches.length > 0
              ? saved.dispatches
              : fallbackEd.dispatches,
          notices: Array.isArray(saved.notices) ? saved.notices : fallbackEd.notices,
          status: saved.status === 'published' ? 'published' : 'draft',
        };
      });
      const validIds = new Set(mergedEditions.map((e) => e.id));
      return {
        editions: mergedEditions,
        selectedHostEditionId: validIds.has(inc.selectedHostEditionId)
          ? inc.selectedHostEditionId
          : GAZETTE_EDITION_BLUEPRINTS[0].id,
        selectedGuestEditionId:
          inc.selectedGuestEditionId && validIds.has(inc.selectedGuestEditionId)
            ? inc.selectedGuestEditionId
            : undefined,
        readByGuestIds:
          inc.readByGuestIds && typeof inc.readByGuestIds === 'object'
            ? inc.readByGuestIds
            : {},
      } satisfies DailyGazetteState;
    })(),
    unreliableArchive: (() => {
      const inc = parsed.unreliableArchive;
      if (!inc || !inc.marksByGuest || typeof inc.marksByGuest !== 'object') {
        return { marksByGuest: {} } satisfies UnreliableArchiveState;
      }
      const normalizedByGuest: Record<string, Record<string, UnreliableArchiveMark>> = {};
      const validStatuses = new Set(['verified', 'questionable', 'contradicted', 'unresolved']);
      const validKinds = new Set(['document', 'statement', 'evidence']);
      Object.entries(inc.marksByGuest).forEach(([gid, itemMap]) => {
        if (!itemMap || typeof itemMap !== 'object') return;
        const cleanMap: Record<string, UnreliableArchiveMark> = {};
        Object.entries(itemMap).forEach(([itemId, mark]) => {
          if (!mark || typeof mark !== 'object') return;
          if (!validStatuses.has(mark.status)) return;
          cleanMap[itemId] = {
            itemId,
            kind: validKinds.has(mark.kind) ? mark.kind : 'document',
            status: mark.status,
            note: typeof mark.note === 'string' ? mark.note : undefined,
            updatedByGuestId:
              typeof mark.updatedByGuestId === 'string' ? mark.updatedByGuestId : gid,
            updatedByName:
              typeof mark.updatedByName === 'string' ? mark.updatedByName : undefined,
            updatedAt:
              typeof mark.updatedAt === 'string'
                ? mark.updatedAt
                : new Date().toISOString(),
          };
        });
        normalizedByGuest[gid] = cleanMap;
      });
      return { marksByGuest: normalizedByGuest } satisfies UnreliableArchiveState;
    })(),
    personalArchive: (() => {
      const def = createDefaultPersonalArchiveState();
      const inc = parsed.personalArchive;
      if (!inc || typeof inc !== 'object') return def;
      return {
        currentDossier:
          inc.currentDossier && typeof inc.currentDossier === 'object'
            ? inc.currentDossier
            : null,
        savedDossiers: Array.isArray(inc.savedDossiers)
          ? inc.savedDossiers.filter((d) => d && typeof d.id === 'string')
          : [],
        releasedToGuests:
          typeof inc.releasedToGuests === 'boolean' ? inc.releasedToGuests : true,
        lastHostReviewedAt:
          typeof inc.lastHostReviewedAt === 'string' ? inc.lastHostReviewedAt : undefined,
      } satisfies PersonalArchiveState;
    })(),
    cabinetOfSecrets: (() => {
      const def = createDefaultCabinetOfSecretsState();
      const inc = parsed.cabinetOfSecrets;
      if (!inc || typeof inc !== 'object') return def;
      return {
        drawers: Array.isArray(inc.drawers) ? inc.drawers : [],
        hootsworthReactionsEnabled:
          typeof inc.hootsworthReactionsEnabled === 'boolean'
            ? inc.hootsworthReactionsEnabled
            : true,
        cabinetNotice:
          typeof inc.cabinetNotice === 'string' ? inc.cabinetNotice : def.cabinetNotice,
        mysteryFingerprint:
          typeof inc.mysteryFingerprint === 'string' ? inc.mysteryFingerprint : undefined,
        lastSyncedAt: typeof inc.lastSyncedAt === 'string' ? inc.lastSyncedAt : undefined,
      } satisfies CabinetOfSecretsState;
    })(),
    previousCases: (() => {
      const vault = loadPermanentPreviousCasesVault();
      const inc = parsed.previousCases;
      if (!inc || typeof inc !== 'object' || !Array.isArray(inc.cases)) {
        return vault;
      }
      const normalizedInc: PreviousCasesArchiveState = {
        cases: inc.cases.filter((c) => c && typeof c.id === 'string'),
        nextSequenceNumber:
          typeof inc.nextSequenceNumber === 'number' && inc.nextSequenceNumber > 0
            ? inc.nextSequenceNumber
            : inc.cases.length + 1,
      };
      return mergePreviousCasesCollections(normalizedInc, vault);
    })(),
  };
}

function loadStateForRoom(
  targetRoomId: string,
  overridePrefs?: Partial<{ activePage: PageId; soundEnabled: boolean }>
): ArchiveProgressState {
  const localPrefs = loadLocalPrefs();
  const effectivePrefs = {
    activePage: overridePrefs?.activePage ?? localPrefs.activePage,
    soundEnabled: overridePrefs?.soundEnabled ?? localPrefs.soundEnabled,
  };
  if (typeof window === 'undefined') {
    return {
      ...createInitialState(),
      activePage: effectivePrefs.activePage,
      soundEnabled: effectivePrefs.soundEnabled,
    };
  }
  const cleanRoom = sanitizeRoomId(targetRoomId);
  try {
    let raw = window.localStorage.getItem(getRoomStorageKey(cleanRoom));
    if (!raw && cleanRoom === DEFAULT_ROOM_ID) {
      raw = window.localStorage.getItem(STORAGE_KEY);
    }
    if (!raw) {
      return {
        ...createInitialState(),
        activePage: effectivePrefs.activePage,
        soundEnabled: effectivePrefs.soundEnabled,
      };
    }
    const parsed = JSON.parse(raw) as Partial<ArchiveProgressState>;
    return hydrateArchiveState(parsed, effectivePrefs);
  } catch {
    return {
      ...createInitialState(),
      activePage: effectivePrefs.activePage,
      soundEnabled: effectivePrefs.soundEnabled,
    };
  }
}

interface ArchiveContextValue {
  state: ArchiveProgressState;
  navigateTo: (page: PageId) => void;
  toggleSound: () => void;

  // Prologue
  unfoldPrologue: () => void;
  confirmInvestigationBegun: () => void;

  // Chapter I — The Four Stories
  beginChapter1Investigation: (forceByHost?: boolean) => void;
  setChapter1Stage: (stage: Chapter1Stage) => void;
  setEnvelopeStatus: (envelopeId: string, status: EnvelopeStatus, byHost?: boolean) => void;
  setChapter1EnvelopeShared: (envelopeId: string, shared: boolean, byHost?: boolean) => void;
  assignChapter1ClueToGroup: (clueText: string, groupId: Chapter1ClueGroupId | null) => void;
  resetChapter1ClueGroups: () => void;
  verifyChapter1ClueGroups: () => void;
  setEnvelopeHostNote: (envelopeId: string, note: string) => void;
  setChapter1Selection: (workId: string, bookTitle: string) => void;
  setChapter1Note: (workId: string, note: string) => void;
  submitChapter1Collection: () => void;
  verifyAndProceedChapter1: () => boolean;
  hostApproveChapter1: (targetGuestId?: string) => void;
  hostRejectChapter1: (targetGuestId?: string) => void;
  hostUnlockChapter1BookReveal: () => void;
  unwrapChapter1Volumes: () => void;
  completeChapter1VolumesFound: () => void;
  resetChapter1: () => void;
  checkChapter1MatchesKey: (targetGuestId?: string) => boolean;

  // Chapter II — The Witnesses
  enterChapter2WitnessRoom: () => void;
  hostForceEnterAllWitnessRoom: () => void;
  setChapter2Stage: (stage: Chapter2Stage) => void;
  toggleChapter2WitnessReviewed: (witnessId: string, force?: boolean, targetGuestId?: string) => void;
  toggleChapter2EvidenceExamined: (evidenceId: string, force?: boolean, targetGuestId?: string) => void;
  setChapter2EvidenceNote: (evidenceId: string, note: string) => void;
  setChapter2WitnessNote: (witnessId: string, note: string) => void;
  selectChapter2Question: (witnessId: string, choice: QuestionChoice) => void;
  voteChapter2Interrogation: (witnessId: string, choice: QuestionChoice) => void;
  hostRevealChapter2Answer: (witnessId: string) => void;
  hostUnlockExtraordinaryQuestion: () => void;
  setExtraordinaryWitness: (witnessId: string) => void;
  voteChapter2ExtraordinaryWitness: (witnessId: string, confirm?: boolean) => void;
  setExtraordinaryRecordedQuestion: (questionText: string) => void;
  hostCompleteExtraordinaryQuestion: () => void;
  updateChapter2Report: (patch: Partial<InvestigatorsReportState>, targetGuestId?: string) => void;
  toggleReportEvidenceSelection: (evidenceId: string, targetGuestId?: string) => void;
  submitChapter2ReportStep: (stepKey: Chapter2ReportStepKey, targetGuestId?: string) => void;
  hostApproveChapter2ReportStep: (stepKey: Chapter2ReportStepKey, targetGuestId?: string) => void;
  hostRejectChapter2ReportStep: (stepKey: Chapter2ReportStepKey, note?: string, targetGuestId?: string) => void;
  guestSubmitOwnChapter2Report: () => void;
  hostSubmitChapter2Report: () => void;
  closeChapter2Investigation: () => void;
  resetChapter2: () => void;

  // Chapter III — The Six-Word Story
  beginChapter3Examination: (forceByHost?: boolean) => void;
  setChapter3Stage: (stage: Chapter3Stage) => void;
  hostSelectChapter3Question: (questionId: number) => void;
  hostSelectChapter3Guest: (guestIndex: number) => void;
  hostToggleRevealQuestion: (questionId: number | null) => void;
  submitChapter3GuestAnswer: (
    questionId: number,
    guestIndex: number,
    option: QuizOptionLetter
  ) => void;
  lockChapter3ChoiceOption: (
    questionId: number,
    guestIndex: number,
    option: QuizOptionLetter
  ) => void;
  revealChapter3ChoiceResult: (questionId: number) => void;
  advanceChapter3NextQuestion: () => void;
  submitChapter3TypedAnswer: (
    questionId: number,
    guestIndex: number,
    typedAnswer: string
  ) => void;
  hostVerifyChapter3TypedAnswer: (questionId: number, isCorrect: boolean) => void;
  hostMarkChapter3Answer: (questionId: number, guestIndex: number, isCorrect: boolean) => void;
  hostToggleGuestEnvelope: (guestIndex: number, earned: boolean) => void;
  hostResetChapter3Guest: (guestIndex: number) => void;
  proceedToChapter3Envelopes: () => void;
  openChapter3Envelope: (index: number) => void;
  openAllChapter3Envelopes: () => void;
  enterChapter3ArrangeWorkspace: () => void;
  hostUnlockSixWordStage: () => void;
  hostSetSixEnvelopeWord: (index: number, word: string) => void;
  hostSetSixWordTargetSentence: (sentence: string) => void;
  hostSetEnvelopeWordBySize: (size: 6 | 7 | 8, index: number, word: string) => void;
  hostSetTargetSentenceBySize: (size: 6 | 7 | 8, sentence: string) => void;
  setChapter3GuestSlot: (index: number, word: string, bypassOwnership?: boolean) => void;
  swapChapter3GuestSlots: (indexA: number, indexB: number) => void;
  submitChapter3Arrangement: () => void;
  hostApproveChapter3Arrangement: () => void;
  hostRejectChapter3Arrangement: () => void;
  hostRevealChapter3Sentence: () => void;
  closeChapter3Examination: () => void;
  resetChapter3: () => void;

  // Chapter IV — The Final Cipher
  openLostCatalogue: (forceByHost?: boolean) => void;
  setChapter4Stage: (stage: Chapter4Stage) => void;
  setChapter4CatalogueSelection: (symbolId: Chapter4SymbolId, bookTitle: string) => void;
  submitChapter4Catalogue: () => void;
  hostApproveChapter4Catalogue: () => void;
  hostRejectChapter4Catalogue: () => void;
  continueToChronology: (forceByHost?: boolean) => void;
  moveChapter4ChronologyBook: (index: number, direction: -1 | 1) => void;
  submitChapter4Chronology: () => void;
  hostApproveChapter4Chronology: () => void;
  hostRejectChapter4Chronology: () => void;
  continueToBookCodes: (forceByHost?: boolean) => void;
  hostToggleChapter4CodesUnlocked: (unlocked: boolean) => void;
  hostToggleChapter4ApprovalMode: (requireApproval: boolean) => void;
  hostUpdateChapter4CodeConfig: (
    symbolId: Chapter4SymbolId,
    patch: Partial<Chapter4CodeConfig>
  ) => void;
  hostUpdateChapter4RiddleConfig: (
    symbolId: Chapter4SymbolId,
    riddleIndex: 0 | 1 | 2,
    patch: Partial<Chapter4RiddleConfig>
  ) => void;
  claimChapter4Scribe: (guestId?: string, guestName?: string) => void;
  setChapter4RiddleInput: (
    symbolId: Chapter4SymbolId,
    riddleIndex: 0 | 1 | 2,
    value: string
  ) => void;
  submitChapter4Riddle: (symbolId: Chapter4SymbolId, riddleIndex: 0 | 1 | 2) => void;
  hostApproveChapter4Riddle: (symbolId: Chapter4SymbolId, riddleIndex: 0 | 1 | 2) => void;
  hostRejectChapter4Riddle: (symbolId: Chapter4SymbolId, riddleIndex: 0 | 1 | 2) => void;
  hostApproveAllMatchingChapter4Riddles: () => void;
  moveChapter4RuleFragment: (index: number, direction: -1 | 1) => void;
  swapChapter4RuleFragments: (indexA: number, indexB: number) => void;
  submitChapter4Rule: () => void;
  hostApproveChapter4Rule: () => void;
  hostRejectChapter4Rule: () => void;
  setChapter4SubmittedWord: (symbolId: Chapter4SymbolId, word: string) => void;
  submitChapter4Word: (symbolId: Chapter4SymbolId) => void;
  submitAllChapter4Words: () => void;
  hostApproveChapter4Word: (symbolId: Chapter4SymbolId) => void;
  hostRejectChapter4Word: (symbolId: Chapter4SymbolId) => void;
  hostApproveAllMatchingChapter4Words: () => void;
  proceedToFinalMessage: (forceByHost?: boolean) => void;
  moveChapter4WordTile: (index: number, direction: -1 | 1) => void;
  swapChapter4WordTiles: (indexA: number, indexB: number) => void;
  submitChapter4FinalMessage: () => void;
  hostApproveChapter4FinalMessage: () => void;
  hostRejectChapter4FinalMessage: () => void;
  acknowledgeFinalMessageFound: (forceByHost?: boolean) => void;
  hostMarkEnvelopeRecovered: (fromGuest?: boolean) => void;
  hostUnlockAliceLetter: () => void;
  openAliceLetterForSelf: () => void;
  hostUnlockMysteryExplanation: () => void;
  hostToggleClosingWords: (unlocked: boolean) => void;
  hostToggleTimeSecret: (unlocked: boolean) => void;
  requestTimeSecretForSelf: () => void;
  closeTheArchiveChapter4: () => void;
  resetChapter4: () => void;

  roomId: string;
  hasJoinedTable: boolean;
  recentTables: string[];
  localGuestId: string;
  localGuestName: string;
  registerGuestPseudonym: (name: string) => void;
  saveNotebookPages: (pages: string[]) => void;
  saveNotebookState: (patch: Partial<GuestNotebookState>) => void;
  confirmInitialLedgerColor: (color: LedgerCoverColorId) => void;
  notebookEntryToast: NotebookEntryToast | null;
  dismissNotebookEntryToast: () => void;
  flushNotebookEntryToast: (
    noteKey: string,
    chapterLabel: string,
    sourceLabel: string,
    text: string
  ) => void;
  notebookOpenRequest: { nonce: number; target: 'field-notes' | number } | null;
  requestOpenNotebook: (target?: 'field-notes' | number) => void;
  clearNotebookOpenRequest: () => void;
  fetchSavedRooms: () => Promise<SavedRoomSummary[]>;
  deleteSavedRoom: (targetRoomId: string) => Promise<boolean>;
  deleteUnusedRooms: (targetRoomIds: string[]) => Promise<string[]>;
  isCurrentRoomDeleted: boolean;
  enterTable: (
    rawCode: string,
    targetPage?: PageId,
    guestName?: string,
    initialPlayMode?: ArchivePlayMode
  ) => void;
  setPlayMode: (mode: ArchivePlayMode) => void;
  leaveTable: () => void;
  setRoomId: (newRoomId: string) => void;
  connectedDevicesCount: number;
  guestPresence: Record<string, GuestPresenceEntry>;
  lanUrls: string[];
  syncStatus: 'connecting' | 'live' | 'reconnecting';

  // Evening Milestones & Course Confirmations
  toggleMilestone: (
    key:
      | 'disappearanceCompleted'
      | 'starterServed'
      | 'chapter1Completed'
      | 'chapter2Completed'
      | 'risottoServed'
      | 'chapter3Completed'
      | 'dessertServed'
      | 'chapter4Completed'
  ) => void;
  confirmDisappearanceCheckpoint: () => void;
  confirmStarterCheckpoint: (gradeWord?: string, photoDataUrl?: string) => void;
  confirmRisottoCheckpoint: (gradeWord?: string, photoDataUrl?: string) => void;
  confirmDessertCheckpoint: (gradeWord?: string, photoDataUrl?: string) => void;
  skipCourseCheckpoint: (course: CourseKey) => void;

  // Legacy helpers kept for Host custom text editing
  toggleRevealWitness: (witnessId: string, forceState?: boolean) => void;
  setWitnessObservation: (witnessId: string, note: string) => void;
  toggleRevealEvidence: (evidenceId: string, forceState?: boolean) => void;
  setEvidenceNote: (evidenceId: string, note: string) => void;
  addBoardEntry: (entry: Omit<BoardEntry, 'id' | 'createdAt'>) => void;
  removeBoardEntry: (entryId: string) => void;

  // Final Cipher legacy
  setCipherBookOrder: (bookIds: string[]) => void;
  setCipherWord: (index: number, word: string) => void;
  validateFinalCipher: () => { ok: boolean; message: string };
  solveFinalCipherByHost: () => void;

  // Epilogue
  setInvestigatorName: (index: number, name: string) => void;

  // Host Controls
  setChapterUnlocked: (chapter: ChapterId, unlocked: boolean) => void;
  toggleHideDiscoveryEntry: (id: InvestigatorsArchiveEntryId) => void;
  acknowledgeDiscoveriesForSelf: (entryIds: InvestigatorsArchiveEntryId[]) => void;
  resetDiscoveryEntry: (id: InvestigatorsArchiveEntryId) => void;
  toggleChecklistItem: (id: string) => void;
  setHostPinSettings: (enabled: boolean, pin?: string) => void;
  setHostName: (name: string) => void;
  updateCustomTexts: (updater: (prev: EditableTexts) => EditableTexts) => void;
  restoreDefaultTexts: () => void;
  hostRemoveGuest: (guestId: string) => void;
  resetGame: () => void;

  // Archivist Enhancements (Professor Hootsworth, Stamps, Sealed Messages, Catalogue, Correspondence, Atmosphere, Final Register)
  updateArchivistFeatures: (patch: Partial<ArchivistFeatureFlags>) => void;
  updateArchivistOwlSettings: (patch: Partial<ArchivistOwlSettings>) => void;
  updateArchivistOwlDialogue: (patch: Partial<ArchivistOwlDialogue>) => void;
  updateArchivistBell: (updater: (curr: ArchivistBellState) => ArchivistBellState) => void;
  ringArchivistBell: () => void;
  updateSealedMessage: (id: string, patch: Partial<Omit<SealedArchivistMessage, 'id'>>) => void;
  dismissSealedMessage: (id: string) => void;
  updateCorrespondenceItem: (
    id: string,
    patch: Partial<Omit<ArchivistCorrespondenceItem, 'id'>>
  ) => void;
  dismissCorrespondenceItem: (id: string) => void;
  setArchiveAtmosphereActive: (active: boolean, scene?: AtmosphereSceneId) => void;
  setArchiveAtmosphereScene: (scene: AtmosphereSceneId) => void;
  updateFinalRegister: (patch: Partial<ArchivistFinalRegisterState>) => void;
  restoreDefaultArchivistEnhancements: () => void;

  // Host-Only 8-Story Expansion Setup
  updateStoryExpansionSetup: (updater: (curr: HostStorySetupState) => HostStorySetupState) => void;
  activateCustomMysterySetup: () => void;
  restoreClassicStoryPreset: () => void;

  // The Secret Reading Room (Atmospheric Victorian Wing)
  setSecretReadingRoomOpen: (isOpen: boolean) => void;
  updateSecretReadingRoom: (patch: Partial<SecretReadingRoomState>) => void;
  resetSecretReadingRoomPlacement: () => void;

  // The Archivist's Private Desk (Atmospheric Host-Only Antique Writing Desk)
  setPrivateDeskDrawer: (drawerId: PrivateDeskDrawerId) => void;
  selectPrivateDeskItem: (itemId: string) => void;
  setPrivateDeskCandlelight: (bright: boolean) => void;
  updatePrivateDeskItem: (itemId: string, patch: Partial<Omit<PrivateDeskItem, 'id'>>) => void;
  addPrivateDeskItem: (drawerId: PrivateDeskDrawerId) => string;
  deletePrivateDeskItem: (itemId: string) => void;
  revealPrivateDeskItem: (itemId: string) => void;
  hidePrivateDeskItem: (itemId: string) => void;
  dismissPrivateDeskReveal: (itemId: string) => void;
  triggerPrivateDeskSoundCue: (cueId: PrivateDeskSoundCueId, customLabel?: string) => void;
  ringPrivateDeskBell: () => void;
  pressPrivateDeskWaxSeal: () => void;
  syncPrivateDeskWitnessIntros: () => void;
  restoreDefaultPrivateDesk: () => void;

  // The Connections Wall (Collaborative Detective Board)
  pinCatalogItemToWall: (
    item: ConnectionsWallCatalogItem,
    coords?: { x?: number; y?: number; pinColor?: ConnectionsWallPinColor },
    isHostAction?: boolean
  ) => string | null;
  addWallNoteOrTheory: (
    payload: {
      category: 'note' | 'theory';
      title: string;
      excerpt: string;
      pinColor?: ConnectionsWallPinColor;
      x?: number;
      y?: number;
    },
    isHostAction?: boolean
  ) => string | null;
  updateWallNode: (
    nodeId: string,
    patch: Partial<
      Pick<
        ConnectionsWallNode,
        'x' | 'y' | 'title' | 'subtitle' | 'excerpt' | 'pinColor' | 'rotation'
      >
    >,
    isHostAction?: boolean
  ) => void;
  removeWallNode: (nodeId: string, isHostAction?: boolean) => void;
  connectWallNodes: (
    fromNodeId: string,
    toNodeId: string,
    color?: ConnectionsWallPinColor,
    label?: string,
    isHostAction?: boolean
  ) => string | null;
  updateWallEdge: (
    edgeId: string,
    patch: Partial<Pick<ConnectionsWallEdge, 'color' | 'label'>>,
    isHostAction?: boolean
  ) => void;
  removeWallEdge: (edgeId: string, isHostAction?: boolean) => void;
  hostSetWallPreserved: (preserved: boolean) => void;
  hostSetWallNotice: (notice: string) => void;
  hostClearConnectionsWall: () => void;
  hostSaveWallSnapshot: (label?: string) => void;
  hostRestoreWallSnapshot: (snapshotId: string) => void;
  hostDeleteWallSnapshot: (snapshotId: string) => void;
  updateGazetteEdition: (
    editionId: string,
    patch: Partial<Omit<GazetteEditionRecord, 'id' | 'kind'>>
  ) => void;
  refreshGazetteEditionFromState: (editionId: string) => void;
  publishGazetteEdition: (editionId: string) => void;
  unpublishGazetteEdition: (editionId: string) => void;
  selectHostGazetteEdition: (editionId: string) => void;
  selectGuestGazetteEdition: (editionId: string) => void;
  markGazetteEditionRead: (editionId: string) => void;
  restoreDefaultGazette: () => void;
  setUnreliableArchiveMark: (
    itemId: string,
    kind: UnreliableArchiveItemKind,
    status: ArchiveProgressState['unreliableArchive'] extends infer _
      ? import('../types/archive').ArchiveReliabilityStatus | null
      : never,
    note?: string
  ) => void;
  clearUnreliableArchiveMarksForSelf: () => void;
  generateOrRefreshPersonalArchive: () => void;
  updatePersonalArchiveDraft: (patch: Partial<PersonalArchiveDossier>) => void;
  saveCurrentDossierToPersonalArchive: () => void;
  loadSavedDossierAsCurrent: (dossierId: string) => void;
  deleteSavedPersonalArchiveDossier: (dossierId: string) => void;
  setPersonalArchiveReleasedToGuests: (released: boolean) => void;
  resetPersonalArchiveDraft: () => void;

  // The Cabinet of Unclaimed Secrets (Host-Gated Six Witness Drawers)
  setCabinetDrawerAvailable: (drawerId: string, available: boolean) => void;
  setCabinetDrawerRevealed: (drawerId: string, revealed: boolean) => void;
  setAllCabinetDrawersState: (mode: 'lock-all' | 'available-all' | 'reveal-available') => void;
  updateCabinetDrawer: (
    drawerId: string,
    patch: Partial<
      Pick<
        CabinetOfSecretsDrawer,
        | 'artifactTitle'
        | 'sealedSecretTitle'
        | 'sealedSecretBody'
        | 'archivalContextNote'
        | 'hootsworthReaction'
        | 'hootsworthMood'
      >
    >
  ) => void;
  updateCabinetSettings: (
    patch: Partial<Pick<CabinetOfSecretsState, 'hootsworthReactionsEnabled' | 'cabinetNotice'>>
  ) => void;
  syncCabinetToApprovedMystery: (overwriteEdited?: boolean) => void;
  openCabinetDrawerAsGuest: (drawerId: string) => void;

  // The Archive of Previous Cases (Permanent Host-Only Collection)
  archiveCurrentInvestigation: (
    customCaseTitle?: string,
    customHostNotes?: string
  ) => PreviousCaseRecord;
}

const ArchiveContext = createContext<ArchiveContextValue | null>(null);

export function ArchiveProvider({ children }: { children: React.ReactNode }) {
  const [roomId, setRoomIdState] = useState<string>(getInitialRoomId);
  const [hasJoinedTable, setHasJoinedTable] = useState<boolean>(getInitialHasJoinedTable);
  const [localGuestId, setLocalGuestId] = useState<string>(() =>
    getGuestIdForRoom(getInitialRoomId())
  );
  const [localGuestName, setLocalGuestName] = useState<string>(() =>
    getStoredGuestNameForRoom(getInitialRoomId())
  );
  const [recentTables, setRecentTables] = useState<string[]>(() =>
    loadRecentTables(getInitialRoomId())
  );
  const [state, setStateRaw] = useState<ArchiveProgressState>(() =>
    loadStateForRoom(getInitialRoomId())
  );
  const [connectedDevicesCount, setConnectedDevicesCount] = useState<number>(1);
  const [guestPresence, setGuestPresence] = useState<Record<string, GuestPresenceEntry>>({});
  const [lanUrls, setLanUrls] = useState<string[]>([]);
  const [syncStatus, setSyncStatus] = useState<'connecting' | 'live' | 'reconnecting'>('connecting');
  const [isCurrentRoomDeleted, setIsCurrentRoomDeleted] = useState<boolean>(false);
  const [notebookEntryToast, setNotebookEntryToast] = useState<NotebookEntryToast | null>(null);
  const [notebookOpenRequest, setNotebookOpenRequest] = useState<{
    nonce: number;
    target: 'field-notes' | number;
  } | null>(null);

  const clientIdRef = useRef<string>(getClientId());
  const wsRef = useRef<WebSocket | null>(null);
  const stateRef = useRef<ArchiveProgressState>(state);
  const localGuestIdRef = useRef<string>(localGuestId);
  const localGuestNameRef = useRef<string>(localGuestName);
  const lastHandledResetCounterRef = useRef<number>(state.gameResetCounter ?? 0);
  const pendingResetRef = useRef<boolean>(false);
  const lastPrivateDeskCueNonceRef = useRef<number>(
    state.archivistPrivateDesk?.lastTriggeredCue?.nonce ?? 0
  );
  const pendingRemoveGuestIdsRef = useRef<string[]>([]);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noteToastDebounceRefs = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const noteToastLastShownRef = useRef<Record<string, string>>({});
  const noteToastDismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const serverRevisionRef = useRef<number>(0);
  const lastSyncedRevRef = useRef<number>(0);
  const roomHydratedFromServerRef = useRef<boolean>(false);
  const requestFullSyncRef = useRef<(() => void) | null>(null);
  const pendingPatchRef = useRef<Record<string, unknown> | null>(null);
  const inFlightPatchRef = useRef<Record<string, unknown> | null>(null);
  const inFlightSeqRef = useRef<number>(0);
  const patchFlushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const patchFirstQueuedAtRef = useRef<number>(0);
  const syncGapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastGapRequestAtRef = useRef<number>(0);
  const localSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingJoinRef = useRef<{
    roomId: string;
    guestId: string;
    guestName: string;
  } | null>(null);
  const pendingInitialPlayModeRef = useRef<{
    roomId: string;
    mode: ArchivePlayMode;
  } | null>(null);

  const showNotebookEntryToast = useCallback(
    (noteKey: string, chapterLabel: string, sourceLabel: string, rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;
      if (noteToastLastShownRef.current[noteKey] === trimmed) return;
      noteToastLastShownRef.current[noteKey] = trimmed;
      const excerpt = trimmed.length > 72 ? `${trimmed.slice(0, 72)}…` : trimmed;
      setNotebookEntryToast({
        id: Date.now() + Math.floor(Math.random() * 1000),
        chapterLabel,
        sourceLabel,
        excerpt,
      });
      if (noteToastDismissTimerRef.current) {
        clearTimeout(noteToastDismissTimerRef.current);
      }
      noteToastDismissTimerRef.current = setTimeout(() => {
        setNotebookEntryToast(null);
      }, 4500);
    },
    []
  );

  const scheduleNotebookEntryToast = useCallback(
    (noteKey: string, chapterLabel: string, sourceLabel: string, rawText: string) => {
      const existingTimer = noteToastDebounceRefs.current[noteKey];
      if (existingTimer) {
        clearTimeout(existingTimer);
        delete noteToastDebounceRefs.current[noteKey];
      }
      if (!rawText.trim()) {
        delete noteToastLastShownRef.current[noteKey];
        return;
      }
      noteToastDebounceRefs.current[noteKey] = setTimeout(() => {
        delete noteToastDebounceRefs.current[noteKey];
        showNotebookEntryToast(noteKey, chapterLabel, sourceLabel, rawText);
      }, 950);
    },
    [showNotebookEntryToast]
  );

  const flushNotebookEntryToast = useCallback(
    (noteKey: string, chapterLabel: string, sourceLabel: string, rawText: string) => {
      const existingTimer = noteToastDebounceRefs.current[noteKey];
      if (existingTimer) {
        clearTimeout(existingTimer);
        delete noteToastDebounceRefs.current[noteKey];
      }
      if (!rawText.trim()) {
        delete noteToastLastShownRef.current[noteKey];
        return;
      }
      showNotebookEntryToast(noteKey, chapterLabel, sourceLabel, rawText);
    },
    [showNotebookEntryToast]
  );

  const dismissNotebookEntryToast = useCallback(() => {
    if (noteToastDismissTimerRef.current) {
      clearTimeout(noteToastDismissTimerRef.current);
      noteToastDismissTimerRef.current = null;
    }
    setNotebookEntryToast(null);
  }, []);

  const requestOpenNotebook = useCallback((target: 'field-notes' | number = 'field-notes') => {
    setNotebookOpenRequest({ nonce: Date.now(), target });
  }, []);

  const clearNotebookOpenRequest = useCallback(() => {
    setNotebookOpenRequest(null);
  }, []);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    localGuestIdRef.current = localGuestId;
  }, [localGuestId]);

  useEffect(() => {
    localGuestNameRef.current = localGuestName;
  }, [localGuestName]);

  useEffect(() => {
    const incomingCounter = state.gameResetCounter ?? 0;
    if (incomingCounter > lastHandledResetCounterRef.current) {
      lastHandledResetCounterRef.current = incomingCounter;
      clearStoredGuestNameForRoom(roomId);
      setLocalGuestName('');
      localGuestNameRef.current = '';
      const nextId = rotateGuestIdForRoom(roomId);
      setLocalGuestId(nextId);
      localGuestIdRef.current = nextId;
    }
  }, [state.gameResetCounter, roomId]);

  const recordRecentTable = useCallback((cleanRoom: string) => {
    setRecentTables((prev) => {
      const next = Array.from(new Set([cleanRoom, ...prev])).slice(0, 8);
      try {
        window.localStorage.setItem(RECENT_TABLES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const sendPatchToServer = useCallback(
    (
      patch: Record<string, unknown> | null,
      isFullReset: boolean,
      nextState: ArchiveProgressState,
      removeGuestIds: string[] = [],
      keepalive = false
    ) => {
      const ws = wsRef.current;
      const sharedSnapshot = stripLocalOnlyFields(nextState);

      if (patch && !isFullReset) {
        inFlightPatchRef.current = inFlightPatchRef.current
          ? deepMergeObjects(inFlightPatchRef.current, patch)
          : patch;
        inFlightSeqRef.current += 1;
      } else if (isFullReset) {
        inFlightPatchRef.current = null;
        inFlightSeqRef.current += 1;
      }
      const sentSeq = inFlightSeqRef.current;

      if (!keepalive && ws && ws.readyState === WebSocket.OPEN) {
        if (isFullReset) {
          ws.send(
            JSON.stringify({
              type: 'state:patch',
              reset: true,
              state: sharedSnapshot,
            })
          );
        } else if (patch || removeGuestIds.length > 0) {
          ws.send(
            JSON.stringify({
              type: 'state:patch',
              patch: patch || {},
              ...(removeGuestIds.length > 0 ? { removeGuestIds } : {}),
            })
          );
        }
        return;
      }

      if (isFullReset || patch || removeGuestIds.length > 0) {
        fetch(`/api/room/${encodeURIComponent(roomId)}/state`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive,
          body: JSON.stringify(
            isFullReset
              ? {
                  clientId: clientIdRef.current,
                  guestId: localGuestIdRef.current,
                  guestName: localGuestNameRef.current || undefined,
                  activePage: nextState.activePage,
                  reset: true,
                  state: sharedSnapshot,
                }
              : {
                  clientId: clientIdRef.current,
                  guestId: localGuestIdRef.current,
                  guestName: localGuestNameRef.current || undefined,
                  activePage: nextState.activePage,
                  patch: patch || {},
                  ...(removeGuestIds.length > 0 ? { removeGuestIds } : {}),
                }
          ),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (inFlightSeqRef.current === sentSeq) {
              inFlightPatchRef.current = null;
            }
            if (!data) return;
            if (typeof data.revision === 'number') {
              const rev = data.revision;
              const prevSynced = lastSyncedRevRef.current;
              serverRevisionRef.current = Math.max(serverRevisionRef.current, rev);
              if (rev > prevSynced + 1) {
                if (!syncGapTimerRef.current) {
                  syncGapTimerRef.current = setTimeout(() => {
                    syncGapTimerRef.current = null;
                    if (serverRevisionRef.current > lastSyncedRevRef.current) {
                      requestFullSyncRef.current?.();
                    }
                  }, 180);
                }
              } else {
                lastSyncedRevRef.current = Math.max(prevSynced, rev);
              }
            }
            if (typeof data.connectedCount === 'number') {
              setConnectedDevicesCount(Math.max(1, data.connectedCount));
            }
            if (data.guestPresence && typeof data.guestPresence === 'object') {
              setGuestPresence(data.guestPresence);
            }
          })
          .catch(() => {
            if (inFlightSeqRef.current === sentSeq) {
              inFlightPatchRef.current = null;
            }
          });
      }
    },
    [roomId]
  );

  const flushPendingPatches = useCallback(
    (keepalive = false) => {
      if (patchFlushTimerRef.current) {
        clearTimeout(patchFlushTimerRef.current);
        patchFlushTimerRef.current = null;
      }
      patchFirstQueuedAtRef.current = 0;
      const pending = pendingPatchRef.current;
      if (!pending) return;
      pendingPatchRef.current = null;
      sendPatchToServer(pending, false, stateRef.current, [], keepalive);
    },
    [sendPatchToServer]
  );

  const setState: React.Dispatch<React.SetStateAction<ArchiveProgressState>> = useCallback(
    (updater) => {
      const prev = stateRef.current;
      const next =
        typeof updater === 'function'
          ? (updater as (prevState: ArchiveProgressState) => ArchiveProgressState)(prev)
          : updater;

      const isFullReset = pendingResetRef.current;
      pendingResetRef.current = false;
      const removeIds = pendingRemoveGuestIdsRef.current;
      pendingRemoveGuestIdsRef.current = [];

      if (next === prev && !isFullReset && removeIds.length === 0) return;

      stateRef.current = next;
      setStateRaw(next);

      if (isFullReset) {
        if (patchFlushTimerRef.current) {
          clearTimeout(patchFlushTimerRef.current);
          patchFlushTimerRef.current = null;
        }
        patchFirstQueuedAtRef.current = 0;
        pendingPatchRef.current = null;
        sendPatchToServer(null, true, next, removeIds);
        return;
      }

      const patch = computeDeepPatch(
        prev as unknown as Record<string, unknown>,
        next as unknown as Record<string, unknown>
      );

      if (!patch && removeIds.length === 0) return;

      const mergedPatch =
        patch && pendingPatchRef.current
          ? deepMergeObjects(pendingPatchRef.current, patch)
          : patch || pendingPatchRef.current;

      if (removeIds.length > 0 || (patch && !isTypingOnlyPatch(patch))) {
        if (patchFlushTimerRef.current) {
          clearTimeout(patchFlushTimerRef.current);
          patchFlushTimerRef.current = null;
        }
        patchFirstQueuedAtRef.current = 0;
        pendingPatchRef.current = null;
        sendPatchToServer(mergedPatch, false, next, removeIds);
        return;
      }

      pendingPatchRef.current = mergedPatch;
      const now = Date.now();
      if (!patchFirstQueuedAtRef.current) {
        patchFirstQueuedAtRef.current = now;
      }
      const elapsed = now - patchFirstQueuedAtRef.current;
      if (elapsed >= 650) {
        flushPendingPatches(false);
        return;
      }
      if (patchFlushTimerRef.current) {
        clearTimeout(patchFlushTimerRef.current);
      }
      patchFlushTimerRef.current = setTimeout(() => {
        flushPendingPatches(false);
      }, 240);
    },
    [sendPatchToServer, flushPendingPatches]
  );

  const persistRoomSelection = useCallback(
    (clean: string) => {
      safeSessionSet(ROOM_STORAGE_KEY, clean);
      try {
        window.localStorage.setItem(ROOM_STORAGE_KEY, clean);
        const url = new URL(window.location.href);
        url.searchParams.set('room', clean);
        window.history.replaceState({}, '', url.toString());
      } catch {
        // ignore
      }
      recordRecentTable(clean);
    },
    [recordRecentTable]
  );

  const applyGuestNameIntoState = useCallback(
    (cleanRoom: string, guestId: string, rawName: string) => {
      const cleanName = rawName.trim().slice(0, 32);
      if (!cleanName) return;
      saveStoredGuestNameForRoom(cleanRoom, cleanName);
      setLocalGuestName(cleanName);

      setState((prev) => {
        const lowerTarget = cleanName.toLowerCase();
        const myClientId = clientIdRef.current;
        const nextProfiles: Record<string, GuestProfile> = {
          ...(prev.guestProfiles || {}),
        };
        const staleDuplicateIds: string[] = [];

        Object.entries(nextProfiles).forEach(([otherId, prof]) => {
          if (otherId === guestId) return;
          const sameClient = Boolean(prof.clientId && prof.clientId === myClientId);
          const sameName = prof.name.trim().toLowerCase() === lowerTarget;
          if (sameClient || sameName) {
            staleDuplicateIds.push(otherId);
            delete nextProfiles[otherId];
          }
        });

        const existingProfile: GuestProfile | undefined = prev.guestProfiles?.[guestId];
        nextProfiles[guestId] = {
          guestId,
          clientId: myClientId,
          name: cleanName,
          joinedAt: existingProfile?.joinedAt || new Date().toISOString(),
        };

        const nextNotebooks = { ...(prev.notebookByGuest || {}) };
        if (!nextNotebooks[guestId]) {
          for (const dupId of staleDuplicateIds) {
            if (nextNotebooks[dupId]) {
              nextNotebooks[guestId] = nextNotebooks[dupId];
              break;
            }
          }
        }
        staleDuplicateIds.forEach((dupId) => {
          delete nextNotebooks[dupId];
        });

        const nextNames = [...prev.investigatorNames];
        const alreadyIdx = nextNames.findIndex(
          (n) => n.trim().toLowerCase() === lowerTarget
        );
        if (alreadyIdx === -1) {
          const oldIdx = existingProfile?.name
            ? nextNames.findIndex(
                (n) => n.trim().toLowerCase() === existingProfile.name.trim().toLowerCase()
              )
            : -1;
          if (oldIdx !== -1) {
            nextNames[oldIdx] = cleanName;
          } else {
            const emptySlot = nextNames.findIndex(
              (n) => !n.trim() || /^Investigator\s+[IVX0-9]+$/i.test(n.trim())
            );
            if (emptySlot !== -1) {
              nextNames[emptySlot] = cleanName;
            } else if (nextNames.length < 8) {
              nextNames.push(cleanName);
            }
          }
        }

        const orderedProfiles = getOrderedGuestProfiles(nextProfiles);
        const nextCh3Guests = syncChapter3GuestsToProfiles(
          prev.chapter3.guests,
          orderedProfiles,
          nextNames
        );

        // Keep existing owner labels in sync if player updates their pseudonym
        const nextCh1Owners = { ...(prev.chapter1EnvelopeOwners || {}) };
        Object.entries(nextCh1Owners).forEach(([envId, owner]) => {
          if (owner.guestId === guestId || staleDuplicateIds.includes(owner.guestId)) {
            nextCh1Owners[envId] = { guestId, guestName: cleanName };
          }
        });

        const nextCh3Owners = { ...(prev.chapter3.envelopeOwners || {}) };
        Object.entries(nextCh3Owners).forEach(([idxKey, owner]) => {
          const numKey = Number(idxKey);
          if (
            owner.openedByGuestId === guestId ||
            staleDuplicateIds.includes(owner.openedByGuestId)
          ) {
            nextCh3Owners[numKey] = {
              ...owner,
              openedByGuestId: guestId,
              openedByGuestName: cleanName,
            };
          }
        });

        const nextCourseSubmissions: Record<CourseKey, Record<string, CoursePhotoSubmission>> = {
          starter: { ...(prev.courseSubmissions?.starter || {}) },
          risotto: { ...(prev.courseSubmissions?.risotto || {}) },
          dessert: { ...(prev.courseSubmissions?.dessert || {}) },
        };
        (['starter', 'risotto', 'dessert'] as CourseKey[]).forEach((courseKey) => {
          const existingSub = nextCourseSubmissions[courseKey][guestId];
          if (existingSub) {
            nextCourseSubmissions[courseKey][guestId] = {
              ...existingSub,
              guestName: cleanName,
            };
          }
          staleDuplicateIds.forEach((dupId) => {
            delete nextCourseSubmissions[courseKey][dupId];
          });
        });

        return {
          ...prev,
          guestProfiles: nextProfiles,
          notebookByGuest: nextNotebooks,
          investigatorNames: nextNames,
          chapter1EnvelopeOwners: nextCh1Owners,
          chapter3: {
            ...prev.chapter3,
            guests: nextCh3Guests,
            envelopeOwners: nextCh3Owners,
          },
          courseSubmissions: nextCourseSubmissions,
        };
      });
    },
    [setState]
  );

  const registerGuestPseudonym = useCallback(
    (name: string) => {
      applyGuestNameIntoState(roomId, localGuestId, name);
    },
    [applyGuestNameIntoState, roomId, localGuestId]
  );

  const saveNotebookState = useCallback(
    (patch: Partial<GuestNotebookState>) => {
      setState((prev) => {
        const gid = localGuestIdRef.current || localGuestId;
        const existing = prev.notebookByGuest?.[gid];
        const lockedColor = Boolean(existing?.colorLocked);
        return {
          ...prev,
          notebookByGuest: {
            ...(prev.notebookByGuest || {}),
            [gid]: {
              pages:
                patch.pages && patch.pages.length > 0
                  ? patch.pages
                  : existing?.pages && existing.pages.length > 0
                    ? existing.pages
                    : [''],
              coverColor: lockedColor
                ? existing?.coverColor ?? 'burgundy'
                : patch.coverColor ?? existing?.coverColor ?? 'burgundy',
              colorLocked: lockedColor || Boolean(patch.colorLocked),
              stickers:
                patch.stickers !== undefined ? patch.stickers : existing?.stickers ?? [],
              noteBlocks:
                patch.noteBlocks !== undefined ? patch.noteBlocks : existing?.noteBlocks ?? [],
              leafTabs:
                patch.leafTabs !== undefined ? patch.leafTabs : existing?.leafTabs,
              bookmarkedLeafIndex:
                patch.bookmarkedLeafIndex !== undefined
                  ? patch.bookmarkedLeafIndex
                  : existing?.bookmarkedLeafIndex,
              isOpen: patch.isOpen !== undefined ? patch.isOpen : existing?.isOpen ?? false,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [setState, localGuestId]
  );

  const confirmInitialLedgerColor = useCallback(
    (color: LedgerCoverColorId) => {
      archiveAudio.playKeyLock(true);
      setState((prev) => {
        const gid = localGuestIdRef.current || localGuestId;
        const existing = prev.notebookByGuest?.[gid];
        if (existing?.colorLocked) return prev;
        return {
          ...prev,
          notebookByGuest: {
            ...(prev.notebookByGuest || {}),
            [gid]: {
              pages: existing?.pages && existing.pages.length > 0 ? existing.pages : [''],
              coverColor: color,
              colorLocked: true,
              stickers: existing?.stickers ?? [],
              noteBlocks: existing?.noteBlocks ?? [],
              isOpen: existing?.isOpen ?? false,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [setState, localGuestId]
  );

  const saveNotebookPages = useCallback(
    (pages: string[]) => {
      saveNotebookState({ pages: pages.length > 0 ? pages : [''] });
    },
    [saveNotebookState]
  );

  const fetchSavedRooms = useCallback(async (): Promise<SavedRoomSummary[]> => {
    try {
      const res = await fetch('/api/rooms');
      if (!res.ok) return [];
      const data = (await res.json()) as { rooms?: SavedRoomSummary[] };
      const list = Array.isArray(data.rooms) ? data.rooms : [];
      const validIds = new Set(list.map((r) => sanitizeRoomId(r.roomId)));
      setRecentTables((prev) => {
        const next = prev.filter((id) => validIds.has(id));
        if (next.length === prev.length && next.every((v, i) => v === prev[i])) {
          return prev;
        }
        try {
          window.localStorage.setItem(RECENT_TABLES_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      return list;
    } catch {
      return [];
    }
  }, []);

  const clearLocalRoomData = useCallback((cleanId: string) => {
    safeStorageRemove(getRoomStorageKey(cleanId));
    clearStoredGuestNameForRoom(cleanId);
    safeSessionRemove(`archive_guest_id_${cleanId}`);
  }, []);

  const applyHostDeletedCurrentRoom = useCallback((cleanId: string) => {
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }
    if (patchFlushTimerRef.current) {
      clearTimeout(patchFlushTimerRef.current);
      patchFlushTimerRef.current = null;
    }
    if (syncGapTimerRef.current) {
      clearTimeout(syncGapTimerRef.current);
      syncGapTimerRef.current = null;
    }
    patchFirstQueuedAtRef.current = 0;
    pendingPatchRef.current = null;
    inFlightPatchRef.current = null;
    serverRevisionRef.current = 0;
    lastSyncedRevRef.current = 0;
    roomHydratedFromServerRef.current = false;
    setIsCurrentRoomDeleted(true);
    setConnectedDevicesCount(0);
    setGuestPresence({});
    const fresh = createInitialState();
    stateRef.current = {
      ...fresh,
      activePage: 'host-desk',
      soundEnabled: stateRef.current.soundEnabled,
    };
    setStateRaw(stateRef.current);
    clearLocalRoomData(cleanId);
  }, [clearLocalRoomData]);

  const deleteSavedRoom = useCallback(
    async (targetRoomId: string): Promise<boolean> => {
      const clean = sanitizeRoomId(targetRoomId);
      try {
        const res = await fetch(`/api/room/${encodeURIComponent(clean)}`, {
          method: 'DELETE',
        });
        if (!res.ok) return false;
      } catch {
        return false;
      }
      clearLocalRoomData(clean);
      if (safeSessionGet(ROOM_STORAGE_KEY) === clean) {
        safeSessionRemove(ROOM_STORAGE_KEY);
      }
      if (safeStorageGet(ROOM_STORAGE_KEY) === clean) {
        safeStorageRemove(ROOM_STORAGE_KEY);
      }
      setRecentTables((prev) => {
        const next = prev.filter((id) => id !== clean);
        try {
          window.localStorage.setItem(RECENT_TABLES_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      if (clean === roomId && hasJoinedTable) {
        if (stateRef.current.activePage === 'host-desk') {
          applyHostDeletedCurrentRoom(clean);
        } else {
          safeSessionRemove(JOINED_TABLE_ROOM_KEY);
          setHasJoinedTable(false);
        }
      }
      return true;
    },
    [roomId, hasJoinedTable, clearLocalRoomData, applyHostDeletedCurrentRoom]
  );

  const deleteUnusedRooms = useCallback(
    async (targetRoomIds: string[]): Promise<string[]> => {
      const cleanedIds = Array.from(
        new Set(targetRoomIds.map((id) => sanitizeRoomId(id)).filter(Boolean))
      );
      if (cleanedIds.length === 0) return [];
      let deletedIds: string[] = [];
      try {
        const res = await fetch('/api/rooms/delete-batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ roomIds: cleanedIds }),
        });
        if (!res.ok) return [];
        const data = (await res.json()) as { deletedIds?: string[] };
        deletedIds = Array.isArray(data.deletedIds) ? data.deletedIds : cleanedIds;
      } catch {
        return [];
      }
      const deletedSet = new Set(deletedIds);
      deletedIds.forEach((id) => clearLocalRoomData(id));
      const tabStoredRoom = safeSessionGet(ROOM_STORAGE_KEY);
      if (tabStoredRoom && deletedSet.has(sanitizeRoomId(tabStoredRoom))) {
        safeSessionRemove(ROOM_STORAGE_KEY);
      }
      const storedRoom = safeStorageGet(ROOM_STORAGE_KEY);
      if (storedRoom && deletedSet.has(sanitizeRoomId(storedRoom))) {
        safeStorageRemove(ROOM_STORAGE_KEY);
      }
      setRecentTables((prev) => {
        const next = prev.filter((id) => !deletedSet.has(id));
        try {
          window.localStorage.setItem(RECENT_TABLES_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      if (deletedSet.has(roomId) && hasJoinedTable) {
        if (stateRef.current.activePage === 'host-desk') {
          applyHostDeletedCurrentRoom(roomId);
        } else {
          safeSessionRemove(JOINED_TABLE_ROOM_KEY);
          setHasJoinedTable(false);
        }
      }
      return deletedIds;
    },
    [roomId, hasJoinedTable, clearLocalRoomData, applyHostDeletedCurrentRoom]
  );

  const setRoomId = useCallback(
    (newRoom: string) => {
      const clean = sanitizeRoomId(newRoom);
      setIsCurrentRoomDeleted(false);
      persistRoomSelection(clean);
      const nextGuestId = getGuestIdForRoom(clean);
      const nextGuestName = getStoredGuestNameForRoom(clean);
      setLocalGuestId(nextGuestId);
      setLocalGuestName(nextGuestName);
      localGuestIdRef.current = nextGuestId;
      localGuestNameRef.current = nextGuestName;

      if (patchFlushTimerRef.current) {
        clearTimeout(patchFlushTimerRef.current);
        patchFlushTimerRef.current = null;
      }
      if (syncGapTimerRef.current) {
        clearTimeout(syncGapTimerRef.current);
        syncGapTimerRef.current = null;
      }
      patchFirstQueuedAtRef.current = 0;
      pendingPatchRef.current = null;
      inFlightPatchRef.current = null;
      serverRevisionRef.current = 0;
      lastSyncedRevRef.current = 0;
      roomHydratedFromServerRef.current = false;
      pendingJoinRef.current = nextGuestName
        ? { roomId: clean, guestId: nextGuestId, guestName: nextGuestName }
        : null;

      const nextRoomState = loadStateForRoom(clean, {
        activePage: stateRef.current.activePage,
        soundEnabled: stateRef.current.soundEnabled,
      });
      lastHandledResetCounterRef.current = nextRoomState.gameResetCounter ?? 0;
      stateRef.current = nextRoomState;
      setStateRaw(nextRoomState);
      setConnectedDevicesCount(1);
      setRoomIdState(clean);
    },
    [persistRoomSelection]
  );

  const enterTable = useCallback(
    (
      rawCode: string,
      targetPage: PageId = 'prologue',
      guestName?: string,
      initialPlayMode?: ArchivePlayMode
    ) => {
      const clean = sanitizeRoomId(rawCode);
      setIsCurrentRoomDeleted(false);
      persistRoomSelection(clean);
      safeSessionSet(JOINED_TABLE_ROOM_KEY, clean);
      const nextGuestId = getGuestIdForRoom(clean);
      const cleanGuestName =
        guestName !== undefined
          ? guestName.trim().slice(0, 32)
          : targetPage === 'host-desk'
            ? ''
            : getStoredGuestNameForRoom(clean);
      if (cleanGuestName) {
        saveStoredGuestNameForRoom(clean, cleanGuestName);
      }
      setLocalGuestId(nextGuestId);
      setLocalGuestName(cleanGuestName);
      localGuestIdRef.current = nextGuestId;
      localGuestNameRef.current = cleanGuestName;

      if (patchFlushTimerRef.current) {
        clearTimeout(patchFlushTimerRef.current);
        patchFlushTimerRef.current = null;
      }
      if (syncGapTimerRef.current) {
        clearTimeout(syncGapTimerRef.current);
        syncGapTimerRef.current = null;
      }
      patchFirstQueuedAtRef.current = 0;
      pendingPatchRef.current = null;
      inFlightPatchRef.current = null;
      serverRevisionRef.current = 0;
      lastSyncedRevRef.current = 0;
      roomHydratedFromServerRef.current = false;
      pendingJoinRef.current = cleanGuestName
        ? { roomId: clean, guestId: nextGuestId, guestName: cleanGuestName }
        : null;
      pendingInitialPlayModeRef.current = initialPlayMode
        ? { roomId: clean, mode: initialPlayMode }
        : null;

      const loadedRoomState = loadStateForRoom(clean, {
        activePage: targetPage,
        soundEnabled: stateRef.current.soundEnabled,
      });
      if (initialPlayMode && !window.localStorage.getItem(getRoomStorageKey(clean))) {
        loadedRoomState.playMode = initialPlayMode;
      }

      lastHandledResetCounterRef.current = loadedRoomState.gameResetCounter ?? 0;
      stateRef.current = loadedRoomState;
      setStateRaw(loadedRoomState);
      setConnectedDevicesCount(1);
      setRoomIdState(clean);
      setHasJoinedTable(true);
    },
    [persistRoomSelection]
  );

  const setPlayMode = useCallback(
    (mode: ArchivePlayMode) => {
      archiveAudio.playTick();
      setState((prev) => {
        const isAppOnly = mode === 'digital-hostless';
        return {
          ...prev,
          playMode: mode,
          unlockedChapters: {
            ...prev.unlockedChapters,
            'four-stories':
              prev.unlockedChapters['four-stories'] || (isAppOnly && prev.investigationConfirmed),
            witnesses:
              prev.unlockedChapters.witnesses || (isAppOnly && prev.milestones.chapter1Completed),
            'six-word-story':
              prev.unlockedChapters['six-word-story'] ||
              (isAppOnly && (prev.milestones.chapter2Completed || prev.chapter2.completed)),
            'final-cipher':
              prev.unlockedChapters['final-cipher'] ||
              (isAppOnly && (prev.milestones.chapter3Completed || prev.chapter3.completed)),
            epilogue:
              prev.unlockedChapters.epilogue ||
              (isAppOnly && (prev.milestones.chapter4Completed || prev.chapter4.completed)),
          },
        };
      });
    },
    [setState]
  );

  const leaveTable = useCallback(() => {
    if (patchFlushTimerRef.current) {
      clearTimeout(patchFlushTimerRef.current);
      patchFlushTimerRef.current = null;
    }
    if (syncGapTimerRef.current) {
      clearTimeout(syncGapTimerRef.current);
      syncGapTimerRef.current = null;
    }
    patchFirstQueuedAtRef.current = 0;
    pendingPatchRef.current = null;
    inFlightPatchRef.current = null;
    safeSessionRemove(JOINED_TABLE_ROOM_KEY);
    pendingJoinRef.current = null;
    pendingInitialPlayModeRef.current = null;
    roomHydratedFromServerRef.current = false;
    serverRevisionRef.current = 0;
    lastSyncedRevRef.current = 0;
    setIsCurrentRoomDeleted(false);
    setHasJoinedTable(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !hasJoinedTable || isCurrentRoomDeleted) return;
    let cancelled = false;
    let attempt = 0;
    let pollTick = 0;
    roomHydratedFromServerRef.current = false;
    serverRevisionRef.current = 0;
    lastSyncedRevRef.current = 0;

    const preserveUnsentLocalEdits = (targetState: ArchiveProgressState): ArchiveProgressState => {
      let merged = targetState;
      if (inFlightPatchRef.current) {
        merged = deepMergeObjects(
          merged as unknown as Record<string, unknown>,
          inFlightPatchRef.current,
          true
        ) as unknown as ArchiveProgressState;
      }
      if (pendingPatchRef.current) {
        merged = deepMergeObjects(
          merged as unknown as Record<string, unknown>,
          pendingPatchRef.current,
          true
        ) as unknown as ArchiveProgressState;
      }
      return merged;
    };

    const applyRemoteState = (
      remoteState: Partial<ArchiveProgressState>,
      revision?: number
    ) => {
      if (typeof revision === 'number') {
        serverRevisionRef.current = Math.max(serverRevisionRef.current, revision);
        lastSyncedRevRef.current = Math.max(lastSyncedRevRef.current, revision);
      }
      const prev = stateRef.current;
      const isRemoteReset =
        (remoteState.gameResetCounter ?? 0) > (prev.gameResetCounter ?? 0);
      if (isRemoteReset) {
        if (patchFlushTimerRef.current) {
          clearTimeout(patchFlushTimerRef.current);
          patchFlushTimerRef.current = null;
        }
        patchFirstQueuedAtRef.current = 0;
        pendingPatchRef.current = null;
        inFlightPatchRef.current = null;
      }
      const hydrated = hydrateArchiveState(remoteState, {
        activePage:
          isRemoteReset && prev.activePage !== 'host-desk' ? 'prologue' : prev.activePage,
        soundEnabled: prev.soundEnabled,
      });

      const activeGuestId = localGuestIdRef.current;
      // If the Host removed this guest from the table, return cleanly to TableCodeGate
      if (
        prev.activePage !== 'host-desk' &&
        Array.isArray(hydrated.removedGuestIds) &&
        hydrated.removedGuestIds.includes(activeGuestId)
      ) {
        clearStoredGuestNameForRoom(roomId);
        setLocalGuestName('');
        localGuestNameRef.current = '';
        const nextId = rotateGuestIdForRoom(roomId);
        setLocalGuestId(nextId);
        localGuestIdRef.current = nextId;
        leaveTable();
        return;
      }

      const shouldPreserveLocalProfile =
        !isRemoteReset &&
        Boolean(localGuestNameRef.current) &&
        prev.activePage !== 'host-desk' &&
        Boolean(prev.guestProfiles?.[activeGuestId]) &&
        !hydrated.guestProfiles?.[activeGuestId];

      let nextState: ArchiveProgressState = shouldPreserveLocalProfile
        ? {
            ...hydrated,
            guestProfiles: {
              ...hydrated.guestProfiles,
              [activeGuestId]: prev.guestProfiles[activeGuestId],
            },
          }
        : hydrated;

      if (!isRemoteReset) {
        nextState = preserveUnsentLocalEdits(nextState);
      }

      stateRef.current = nextState;
      setStateRaw(nextState);

      if (shouldPreserveLocalProfile && localGuestNameRef.current) {
        applyGuestNameIntoState(roomId, activeGuestId, localGuestNameRef.current);
      }
    };

    const applyIncomingPatch = (
      patch: Record<string, unknown>,
      revision: number
    ) => {
      serverRevisionRef.current = Math.max(serverRevisionRef.current, revision);
      lastSyncedRevRef.current = Math.max(lastSyncedRevRef.current, revision);
      if (syncGapTimerRef.current && serverRevisionRef.current <= lastSyncedRevRef.current) {
        clearTimeout(syncGapTimerRef.current);
        syncGapTimerRef.current = null;
      }

      const prev = stateRef.current;
      let nextState = deepMergeObjects(
        prev as unknown as Record<string, unknown>,
        patch,
        true
      ) as unknown as ArchiveProgressState;

      const activeGuestId = localGuestIdRef.current;
      if (
        prev.activePage !== 'host-desk' &&
        Array.isArray(nextState.removedGuestIds) &&
        nextState.removedGuestIds.includes(activeGuestId)
      ) {
        clearStoredGuestNameForRoom(roomId);
        setLocalGuestName('');
        localGuestNameRef.current = '';
        const nextId = rotateGuestIdForRoom(roomId);
        setLocalGuestId(nextId);
        localGuestIdRef.current = nextId;
        leaveTable();
        return;
      }

      nextState = preserveUnsentLocalEdits(nextState);
      stateRef.current = nextState;
      setStateRaw(nextState);
    };

    const flushPendingJoin = () => {
      const pending = pendingJoinRef.current;
      if (pending && pending.roomId === roomId && pending.guestName) {
        pendingJoinRef.current = null;
        applyGuestNameIntoState(pending.roomId, pending.guestId, pending.guestName);
      }
    };

    const requestCatchupSync = () => {
      const now = Date.now();
      if (now - lastGapRequestAtRef.current < 250) return;
      lastGapRequestAtRef.current = now;
      requestFullSyncRef.current?.();
    };

    const handleServerSnapshot = (
      remoteState: Partial<ArchiveProgressState> | null | undefined,
      revision?: number,
      sourceClientId?: string | null,
      remotePatch?: Record<string, unknown> | null,
      baseRevision?: number
    ) => {
      if (typeof revision === 'number') {
        serverRevisionRef.current = Math.max(serverRevisionRef.current, revision);
        if (!roomHydratedFromServerRef.current) {
          if (remoteState || !remotePatch) {
            lastSyncedRevRef.current = revision;
          }
        } else if (revision <= lastSyncedRevRef.current && (remoteState || remotePatch)) {
          return;
        }
      }

      if (!roomHydratedFromServerRef.current) {
        if (!remoteState && remotePatch) {
          requestCatchupSync();
          return;
        }
        roomHydratedFromServerRef.current = true;
        const pendingMode = pendingInitialPlayModeRef.current;
        pendingInitialPlayModeRef.current = null;
        if (remoteState) {
          applyRemoteState(remoteState, revision);
          flushPendingJoin();
        } else {
          if (pendingMode && pendingMode.roomId === roomId) {
            stateRef.current = {
              ...stateRef.current,
              playMode: pendingMode.mode,
            };
            setStateRaw(stateRef.current);
          }
          flushPendingJoin();
          const snapshot = stripLocalOnlyFields(stateRef.current);
          const ws = wsRef.current;
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                type: 'state:init',
                state: snapshot,
              })
            );
          } else {
            sendPatchToServer(snapshot, false, stateRef.current);
          }
        }
        return;
      }

      if (sourceClientId === clientIdRef.current) {
        return;
      }

      if (
        remotePatch &&
        typeof revision === 'number' &&
        typeof baseRevision === 'number'
      ) {
        if (baseRevision <= lastSyncedRevRef.current) {
          applyIncomingPatch(remotePatch, revision);
        } else {
          // Missed an intervening revision; catch up cleanly with one throttled request
          requestCatchupSync();
        }
        return;
      }

      if (remoteState) {
        applyRemoteState(remoteState, revision);
      }
    };

    const pollRoomFromHttp = (forceFull = false) => {
      if (cancelled) return;
      const params = new URLSearchParams();
      if (!forceFull && roomHydratedFromServerRef.current && lastSyncedRevRef.current > 0) {
        params.set('sinceRev', String(lastSyncedRevRef.current));
      }
      params.set('clientId', clientIdRef.current);
      if (localGuestIdRef.current) params.set('guestId', localGuestIdRef.current);
      if (localGuestNameRef.current) params.set('guestName', localGuestNameRef.current);
      params.set('activePage', stateRef.current.activePage);

      fetch(`/api/room/${encodeURIComponent(roomId)}?${params.toString()}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (cancelled || !data) return;
          if (data.deleted) {
            clearLocalRoomData(roomId);
            if (stateRef.current.activePage !== 'host-desk') {
              clearStoredGuestNameForRoom(roomId);
              setLocalGuestName('');
              localGuestNameRef.current = '';
              leaveTable();
            } else {
              applyHostDeletedCurrentRoom(roomId);
            }
            return;
          }
          if (Array.isArray(data.lanUrls)) {
            setLanUrls(data.lanUrls);
          }
          if (data.guestPresence && typeof data.guestPresence === 'object') {
            setGuestPresence(data.guestPresence);
          }
          if (typeof data.connectedCount === 'number') {
            setConnectedDevicesCount(Math.max(1, data.connectedCount));
          }
          if (data.upToDate) {
            if (typeof data.revision === 'number') {
              serverRevisionRef.current = Math.max(serverRevisionRef.current, data.revision);
              lastSyncedRevRef.current = Math.max(lastSyncedRevRef.current, data.revision);
            }
            return;
          }
          handleServerSnapshot(data.state, data.revision, null);
        })
        .catch(() => {
          // ignore transient network errors
        });
    };

    requestFullSyncRef.current = () => {
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'state:request' }));
      } else {
        pollRoomFromHttp(true);
      }
    };

    const sendHttpPresence = () => {
      if (cancelled) return;
      fetch(`/api/room/${encodeURIComponent(roomId)}/presence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: clientIdRef.current,
          guestId: localGuestIdRef.current,
          guestName: localGuestNameRef.current || undefined,
          activePage: stateRef.current.activePage,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (cancelled || !data) return;
          if (typeof data.connectedCount === 'number') {
            setConnectedDevicesCount(Math.max(1, data.connectedCount));
          }
          if (data.guestPresence && typeof data.guestPresence === 'object') {
            setGuestPresence(data.guestPresence);
          }
        })
        .catch(() => {
          // ignore
        });
    };

    const connectWs = () => {
      if (cancelled) return;
      if (
        wsRef.current &&
        (wsRef.current.readyState === WebSocket.OPEN ||
          wsRef.current.readyState === WebSocket.CONNECTING)
      ) {
        return;
      }
      setSyncStatus(attempt === 0 ? 'connecting' : 'reconnecting');

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const sinceRevSuffix =
        roomHydratedFromServerRef.current && lastSyncedRevRef.current > 0
          ? `&sinceRev=${lastSyncedRevRef.current}`
          : '';
      const wsUrl = `${protocol}//${window.location.host}/ws?room=${encodeURIComponent(
        roomId
      )}&clientId=${encodeURIComponent(clientIdRef.current)}&guestId=${encodeURIComponent(
        localGuestIdRef.current
      )}&guestName=${encodeURIComponent(localGuestNameRef.current || '')}&activePage=${encodeURIComponent(
        stateRef.current.activePage
      )}${sinceRevSuffix}`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) return;
        attempt = 0;
        setSyncStatus('live');
        ws.send(
          JSON.stringify({
            type: 'presence:hello',
            guestId: localGuestIdRef.current,
            guestName: localGuestNameRef.current || undefined,
            activePage: stateRef.current.activePage,
          })
        );
        ws.send(JSON.stringify({ type: 'state:request' }));
      };

      ws.onmessage = (event) => {
        if (cancelled) return;
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            revision?: number;
            baseRevision?: number;
            patch?: Record<string, unknown> | null;
            state?: Partial<ArchiveProgressState> | null;
            connectedCount?: number;
            guestPresence?: Record<string, GuestPresenceEntry>;
            sourceClientId?: string | null;
          };

          if (typeof msg.connectedCount === 'number') {
            setConnectedDevicesCount(Math.max(1, msg.connectedCount));
          }
          if (msg.guestPresence && typeof msg.guestPresence === 'object') {
            setGuestPresence(msg.guestPresence);
          }

          if (msg.type === 'state:ack' && typeof msg.revision === 'number') {
            inFlightPatchRef.current = null;
            const rev = msg.revision;
            serverRevisionRef.current = Math.max(serverRevisionRef.current, rev);
            // Only request full state if a concurrent revision gap persists after 180ms
            if (rev > lastSyncedRevRef.current + 1) {
              if (!syncGapTimerRef.current) {
                syncGapTimerRef.current = setTimeout(() => {
                  syncGapTimerRef.current = null;
                  if (serverRevisionRef.current > lastSyncedRevRef.current) {
                    requestCatchupSync();
                  }
                }, 180);
              }
            } else {
              lastSyncedRevRef.current = Math.max(lastSyncedRevRef.current, rev);
              if (syncGapTimerRef.current) {
                clearTimeout(syncGapTimerRef.current);
                syncGapTimerRef.current = null;
              }
            }
          }

          if (msg.type === 'state:sync') {
            handleServerSnapshot(
              msg.state,
              msg.revision,
              msg.sourceClientId,
              msg.patch,
              msg.baseRevision
            );
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = (ev) => {
        if (cancelled) return;
        if (wsRef.current === ws) wsRef.current = null;
        if (ev.code === 4001) {
          pollRoomFromHttp(true);
          return;
        }
        if (ev.code === 4002) {
          clearLocalRoomData(roomId);
          if (stateRef.current.activePage !== 'host-desk') {
            clearStoredGuestNameForRoom(roomId);
            setLocalGuestName('');
            localGuestNameRef.current = '';
            leaveTable();
          } else {
            applyHostDeletedCurrentRoom(roomId);
          }
          setSyncStatus('reconnecting');
          return;
        }
        setSyncStatus('reconnecting');
        const delay = Math.min(3500, 750 * Math.pow(1.5, attempt));
        attempt += 1;
        if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = setTimeout(connectWs, delay);
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    pollRoomFromHttp(true);
    connectWs();

    const syncInterval = setInterval(() => {
      if (cancelled) return;
      pollTick += 1;
      const ws = wsRef.current;
      const wsOpen = Boolean(ws && ws.readyState === WebSocket.OPEN);
      if (!wsOpen) {
        pollRoomFromHttp(false);
        sendHttpPresence();
        connectWs();
      } else {
        if (pollTick % 3 === 0) {
          // Keepalive WS + HTTP poll every ~7.5s so mobile reverse proxies & presence never lapse
          ws!.send(
            JSON.stringify({
              type: 'presence:hello',
              guestId: localGuestIdRef.current,
              guestName: localGuestNameRef.current || undefined,
              activePage: stateRef.current.activePage,
            })
          );
          pollRoomFromHttp(false);
        }
      }
    }, 2500);

    const handleResumeSync = () => {
      if (cancelled || document.visibilityState === 'hidden') return;
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: 'presence:hello',
            guestId: localGuestIdRef.current,
            guestName: localGuestNameRef.current || undefined,
            activePage: stateRef.current.activePage,
          })
        );
        ws.send(JSON.stringify({ type: 'state:request' }));
      } else {
        pollRoomFromHttp(true);
        sendHttpPresence();
        connectWs();
      }
    };

    const handleVisibilityOrUnloadFlush = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingPatches(true);
      }
    };
    const handlePageHide = () => {
      flushPendingPatches(true);
    };

    window.addEventListener('focus', handleResumeSync);
    window.addEventListener('pageshow', handleResumeSync);
    window.addEventListener('online', handleResumeSync);
    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleResumeSync);
    document.addEventListener('visibilitychange', handleVisibilityOrUnloadFlush);

    return () => {
      cancelled = true;
      requestFullSyncRef.current = null;
      flushPendingPatches(true);
      if (syncGapTimerRef.current) {
        clearTimeout(syncGapTimerRef.current);
        syncGapTimerRef.current = null;
      }
      clearInterval(syncInterval);
      window.removeEventListener('focus', handleResumeSync);
      window.removeEventListener('pageshow', handleResumeSync);
      window.removeEventListener('online', handleResumeSync);
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleResumeSync);
      document.removeEventListener('visibilitychange', handleVisibilityOrUnloadFlush);
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [
    roomId,
    hasJoinedTable,
    isCurrentRoomDeleted,
    applyGuestNameIntoState,
    sendPatchToServer,
    flushPendingPatches,
    leaveTable,
    clearLocalRoomData,
    applyHostDeletedCurrentRoom,
  ]);

  useEffect(() => {
    if (!hasJoinedTable || isCurrentRoomDeleted) return;
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: 'presence:hello',
          guestId: localGuestId,
          guestName: localGuestName || undefined,
          activePage: state.activePage,
        })
      );
    } else {
      fetch(`/api/room/${encodeURIComponent(roomId)}/presence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: clientIdRef.current,
          guestId: localGuestId,
          guestName: localGuestName || undefined,
          activePage: state.activePage,
        }),
      }).catch(() => {
        // ignore
      });
    }
  }, [hasJoinedTable, isCurrentRoomDeleted, roomId, localGuestId, localGuestName, state.activePage]);

  useEffect(() => {
    if (!hasJoinedTable || isCurrentRoomDeleted) return;
    try {
      window.localStorage.setItem(
        LOCAL_PREFS_KEY,
        JSON.stringify({
          activePage: state.activePage,
          soundEnabled: state.soundEnabled,
        })
      );
    } catch {
      // Ignore storage quota errors
    }

    if (localSaveTimerRef.current) {
      clearTimeout(localSaveTimerRef.current);
    }
    localSaveTimerRef.current = setTimeout(() => {
      localSaveTimerRef.current = null;
      try {
        window.localStorage.setItem(
          getRoomStorageKey(roomId),
          JSON.stringify(stateRef.current)
        );
      } catch {
        // Ignore storage quota errors
      }
    }, 650);

    return () => {
      if (localSaveTimerRef.current) {
        clearTimeout(localSaveTimerRef.current);
        localSaveTimerRef.current = null;
      }
    };
  }, [state, roomId, hasJoinedTable, isCurrentRoomDeleted]);

  useEffect(() => {
    archiveAudio.setEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  const navigateTo = (page: PageId) => {
    archiveAudio.playPageTurn();
    setStateRaw((prev) => ({ ...prev, activePage: page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSound = () => {
    setState((prev) => {
      const next = !prev.soundEnabled;
      if (next) {
        archiveAudio.setEnabled(true);
        archiveAudio.playTick();
      }
      return { ...prev, soundEnabled: next };
    });
  };

  const unfoldPrologue = () => {
    archiveAudio.playPageTurn();
    setState((prev) => ({
      ...prev,
      prologueUnfolded: true,
      prologueUnfoldedByGuest: {
        ...(prev.prologueUnfoldedByGuest || {}),
        [localGuestId]: true,
      },
    }));
  };

  const confirmInvestigationBegun = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      prologueUnfolded: true,
      prologueUnfoldedByGuest: {
        ...(prev.prologueUnfoldedByGuest || {}),
        [localGuestId]: true,
      },
      investigationConfirmed: true,
      unlockedChapters:
        prev.playMode === 'digital-hostless'
          ? { ...prev.unlockedChapters, 'four-stories': true }
          : prev.unlockedChapters,
    }));
  };

  // Chapter I actions
  const beginChapter1Investigation = (forceByHost = false) => {
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextStarted = { ...(prev.chapter1StartedByGuest || {}) };
      if (forceByHost) {
        activeIds.forEach((id) => {
          nextStarted[id] = true;
        });
        archiveAudio.playChime();
        return {
          ...prev,
          chapter1StartedByGuest: nextStarted,
          chapter1Stage: 'investigate',
        };
      }
      nextStarted[localGuestId] = true;
      const allStarted = activeIds.every((id) => Boolean(nextStarted[id]));
      if (allStarted) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playPageTurn();
      }
      return {
        ...prev,
        chapter1StartedByGuest: nextStarted,
        chapter1Stage: allStarted ? 'investigate' : prev.chapter1Stage,
      };
    });
  };

  const setChapter1Stage = (stage: Chapter1Stage) => {
    archiveAudio.playPageTurn();
    setState((prev) => ({ ...prev, chapter1Stage: stage }));
  };

  const setEnvelopeStatus = (envelopeId: string, status: EnvelopeStatus, byHost = false) => {
    setState((prev) => {
      const isHostOverride = byHost === true;
      const targetEnv = prev.chapter1Envelopes.find((env) => env.id === envelopeId);
      const owners = { ...(prev.chapter1EnvelopeOwners || {}) };
      const sharedMap = { ...(prev.chapter1EnvelopeShared || {}) };
      const existingOwner = owners[envelopeId];
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const targetEnvelopeCount = activeIds.length === 3 ? 3 : 6;
      const distinctOwners = new Set(Object.values(owners).map((o) => o.guestId));
      const localAlreadyOwns = distinctOwners.has(localGuestId);

      if (status === 'discussed') {
        if (!isHostOverride && (!existingOwner || existingOwner.guestId !== localGuestId)) {
          archiveAudio.playLockClick();
          return prev;
        }
      } else if (status === 'opened') {
        if (targetEnv?.status === 'discussed') {
          if (!isHostOverride && (!existingOwner || existingOwner.guestId !== localGuestId)) {
            archiveAudio.playLockClick();
            return prev;
          }
        } else if (!existingOwner && !isHostOverride) {
          if (localAlreadyOwns && distinctOwners.size < Math.min(activeIds.length, targetEnvelopeCount)) {
            archiveAudio.playLockClick();
            return prev;
          }
          owners[envelopeId] = {
            guestId: localGuestId,
            guestName: localGuestName || 'Investigator',
          };
          sharedMap[envelopeId] = false;
        }
      } else if (status === 'not-opened') {
        if (!isHostOverride && existingOwner && existingOwner.guestId !== localGuestId) {
          archiveAudio.playLockClick();
          return prev;
        }
        delete owners[envelopeId];
        delete sharedMap[envelopeId];
      }

      archiveAudio.playPageTurn();
      return {
        ...prev,
        chapter1EnvelopeOwners: owners,
        chapter1EnvelopeShared: sharedMap,
        chapter1Envelopes: prev.chapter1Envelopes.map((env) =>
          env.id === envelopeId ? { ...env, status } : env
        ),
      };
    });
  };

  const setChapter1EnvelopeShared = (envelopeId: string, shared: boolean, byHost = false) => {
    setState((prev) => {
      const isHostOverride = byHost === true;
      const targetEnv = prev.chapter1Envelopes.find((env) => env.id === envelopeId);
      if (!targetEnv || targetEnv.status === 'not-opened') {
        archiveAudio.playLockClick();
        return prev;
      }
      const existingOwner = prev.chapter1EnvelopeOwners?.[envelopeId];
      if (!isHostOverride && (!existingOwner || existingOwner.guestId !== localGuestId)) {
        archiveAudio.playLockClick();
        return prev;
      }
      if (shared) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playLockClick();
      }
      return {
        ...prev,
        chapter1EnvelopeShared: {
          ...(prev.chapter1EnvelopeShared || {}),
          [envelopeId]: shared,
        },
      };
    });
  };

  const assignChapter1ClueToGroup = (
    clueText: string,
    groupId: Chapter1ClueGroupId | null
  ) => {
    archiveAudio.playTick();
    setState((prev) => {
      const gid = localGuestId;
      if (prev.chapter1ClueGroupStatusByGuest?.[gid] === 'correct') {
        return prev;
      }
      const nextGuestGroups = { ...(prev.chapter1ClueGroupsByGuest?.[gid] || {}) };
      if (groupId === null) {
        delete nextGuestGroups[clueText];
      } else {
        nextGuestGroups[clueText] = groupId;
      }
      const nextStatusMap = { ...(prev.chapter1ClueGroupStatusByGuest || {}) };
      if (nextStatusMap[gid] === 'incorrect') {
        nextStatusMap[gid] = 'none';
      }
      return {
        ...prev,
        chapter1ClueGroupsByGuest: {
          ...(prev.chapter1ClueGroupsByGuest || {}),
          [gid]: nextGuestGroups,
        },
        chapter1ClueGroupStatusByGuest: nextStatusMap,
      };
    });
  };

  const resetChapter1ClueGroups = () => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const gid = localGuestId;
      if (prev.chapter1ClueGroupStatusByGuest?.[gid] === 'correct') {
        return prev;
      }
      return {
        ...prev,
        chapter1ClueGroupsByGuest: {
          ...(prev.chapter1ClueGroupsByGuest || {}),
          [gid]: {},
        },
        chapter1ClueGroupStatusByGuest: {
          ...(prev.chapter1ClueGroupStatusByGuest || {}),
          [gid]: 'none',
        },
      };
    });
  };

  const verifyChapter1ClueGroups = () => {
    setState((prev) => {
      const gid = localGuestId;
      const resolved = resolveActiveMystery(prev);
      const allClueTexts = Object.keys(resolved.chapter1ClueWorkByText);
      const guestGroups = prev.chapter1ClueGroupsByGuest?.[gid] || {};
      const groupBuckets: Record<Chapter1ClueGroupId, string[]> = {
        'group-1': [],
        'group-2': [],
        'group-3': [],
        'group-4': [],
      };
      allClueTexts.forEach((text) => {
        const assigned = guestGroups[text];
        if (assigned && groupBuckets[assigned]) {
          groupBuckets[assigned].push(text);
        }
      });

      const storiesCovered = new Set<string>();
      const allGroupsPure = (['group-1', 'group-2', 'group-3', 'group-4'] as Chapter1ClueGroupId[]).every(
        (groupId) => {
          const items = groupBuckets[groupId];
          if (items.length !== 6) return false;
          const distinctStories = new Set(
            items.map((clue) => resolved.chapter1ClueWorkByText[clue]).filter(Boolean)
          );
          if (distinctStories.size !== 1) return false;
          const story = Array.from(distinctStories)[0];
          storiesCovered.add(story);
          return true;
        }
      );

      const isValid = allGroupsPure && storiesCovered.size === 4;
      if (isValid) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playLockClick();
      }
      return {
        ...prev,
        chapter1ClueGroupStatusByGuest: {
          ...(prev.chapter1ClueGroupStatusByGuest || {}),
          [gid]: isValid ? 'correct' : 'incorrect',
        },
      };
    });
  };

  const setEnvelopeHostNote = (envelopeId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      chapter1Envelopes: prev.chapter1Envelopes.map((env) =>
        env.id === envelopeId ? { ...env, hostNote: note } : env
      ),
    }));
  };

  const setChapter1Selection = (workId: string, bookTitle: string) => {
    setState((prev) => {
      const gid = localGuestId;
      const currentGuestSel = prev.chapter1SelectionsByGuest?.[gid] || {
        'unknown-1': '',
        'unknown-2': '',
        'unknown-3': '',
        'unknown-4': '',
      };
      const nextGuestSel = {
        ...currentGuestSel,
        [workId]: bookTitle,
      };
      const nextStatusMap = { ...(prev.chapter1ReviewStatusByGuest || {}) };
      if (nextStatusMap[gid] === 'incorrect') {
        nextStatusMap[gid] = 'none';
      }
      return {
        ...prev,
        chapter1SelectionsByGuest: {
          ...(prev.chapter1SelectionsByGuest || {}),
          [gid]: nextGuestSel,
        },
        chapter1ReviewStatusByGuest: nextStatusMap,
      };
    });
  };

  const setChapter1Note = (workId: string, note: string) => {
    const workIndex =
      workId === 'unknown-1'
        ? 'I'
        : workId === 'unknown-2'
          ? 'II'
          : workId === 'unknown-3'
            ? 'III'
            : workId === 'unknown-4'
              ? 'IV'
              : workId;
    setState((prev) => {
      const gid = localGuestId;
      const currentGuestNotes = prev.chapter1NotesByGuest?.[gid] || {
        'unknown-1': '',
        'unknown-2': '',
        'unknown-3': '',
        'unknown-4': '',
      };
      return {
        ...prev,
        chapter1NotesByGuest: {
          ...(prev.chapter1NotesByGuest || {}),
          [gid]: {
            ...currentGuestNotes,
            [workId]: note,
          },
        },
      };
    });
    scheduleNotebookEntryToast(
      `ch1-${workId}`,
      'Chapter I · The Four Stories',
      `Unidentified Work ${workIndex}`,
      note
    );
  };

  const evaluateCh1SelectionsMatch = (
    selections: Record<string, string>,
    targetState: ArchiveProgressState
  ): boolean => {
    const resolved = resolveActiveMystery(targetState);
    const matchedTitles = new Set(
      Object.values(selections || {})
        .map((val) => resolved.matchChapter1Title(val || ''))
        .filter((val): val is string => Boolean(val))
    );
    return resolved.chapter1AnswerKey.every((entry) => matchedTitles.has(entry.correctTitle));
  };

  const checkChapter1MatchesKey = (targetGuestId?: string): boolean => {
    const gid = targetGuestId || localGuestId;
    const selections = state.chapter1SelectionsByGuest?.[gid] || {};
    return evaluateCh1SelectionsMatch(selections, state);
  };

  const submitChapter1Collection = () => {
    setState((prev) => {
      const gid = localGuestId;
      const selections = prev.chapter1SelectionsByGuest?.[gid] || {};
      const matches = evaluateCh1SelectionsMatch(selections, prev);
      const nextStatusMap = {
        ...(prev.chapter1ReviewStatusByGuest || {}),
        [gid]: matches ? ('correct' as const) : ('incorrect' as const),
      };
      const nextApprovedByMap = { ...(prev.chapter1ApprovedByByGuest || {}) };
      if (matches) {
        nextApprovedByMap[gid] = 'archive';
      } else {
        delete nextApprovedByMap[gid];
      }
      const activeIds = getActiveGuestIds(prev, gid);
      const allCorrect = activeIds.every((id) => nextStatusMap[id] === 'correct');
      if (allCorrect || matches) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playLockClick();
      }
      if (allCorrect) {
        const overallApprovedBy: ApprovalSource = activeIds.some(
          (id) => nextApprovedByMap[id] === 'host'
        )
          ? 'host'
          : 'archive';
        return {
          ...prev,
          chapter1Stage: 'restored',
          chapter1ReviewStatus: 'correct',
          chapter1ReviewStatusByGuest: nextStatusMap,
          chapter1ApprovedBy: overallApprovedBy,
          chapter1ApprovedByByGuest: nextApprovedByMap,
          chapter1BookRevealUnlocked: true,
          fourStoriesSolved: true,
        };
      }
      return {
        ...prev,
        chapter1ReviewStatusByGuest: nextStatusMap,
        chapter1ApprovedByByGuest: nextApprovedByMap,
      };
    });
  };

  const verifyAndProceedChapter1 = (): boolean => {
    const gid = localGuestId;
    const selections = state.chapter1SelectionsByGuest?.[gid] || {};
    const matches = evaluateCh1SelectionsMatch(selections, state);
    setState((prev) => {
      const prevSel = prev.chapter1SelectionsByGuest?.[gid] || {};
      const isOk = evaluateCh1SelectionsMatch(prevSel, prev);
      const nextStatusMap = {
        ...(prev.chapter1ReviewStatusByGuest || {}),
        [gid]: isOk ? ('correct' as const) : ('incorrect' as const),
      };
      const nextApprovedByMap = { ...(prev.chapter1ApprovedByByGuest || {}) };
      if (isOk) {
        nextApprovedByMap[gid] = 'archive';
      } else {
        delete nextApprovedByMap[gid];
      }
      const activeIds = getActiveGuestIds(prev, gid);
      const allCorrect = activeIds.every((id) => nextStatusMap[id] === 'correct');
      if (allCorrect) {
        archiveAudio.playChime();
        const overallApprovedBy: ApprovalSource = activeIds.some(
          (id) => nextApprovedByMap[id] === 'host'
        )
          ? 'host'
          : 'archive';
        return {
          ...prev,
          chapter1Stage: 'restored',
          chapter1ReviewStatus: 'correct',
          chapter1ReviewStatusByGuest: nextStatusMap,
          chapter1ApprovedBy: overallApprovedBy,
          chapter1ApprovedByByGuest: nextApprovedByMap,
          chapter1BookRevealUnlocked: true,
          fourStoriesSolved: true,
        };
      }
      if (isOk) {
        archiveAudio.playPageTurn();
      } else {
        archiveAudio.playLockClick();
      }
      return {
        ...prev,
        chapter1Stage: 'investigate',
        chapter1ReviewStatusByGuest: nextStatusMap,
        chapter1ApprovedByByGuest: nextApprovedByMap,
      };
    });
    return matches;
  };

  const hostApproveChapter1 = (targetGuestId?: string) => {
    archiveAudio.playChime();
    setState((prev) => {
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextStatusMap = { ...(prev.chapter1ReviewStatusByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter1ApprovedByByGuest || {}) };
      if (targetGuestId) {
        nextStatusMap[targetGuestId] = 'correct';
        nextApprovedByMap[targetGuestId] = source;
      } else {
        activeIds.forEach((id) => {
          nextStatusMap[id] = 'correct';
          nextApprovedByMap[id] = source;
        });
      }
      const allCorrect = !targetGuestId || activeIds.every((id) => nextStatusMap[id] === 'correct');
      const overallApprovedBy: ApprovalSource | undefined = allCorrect
        ? !targetGuestId || activeIds.some((id) => nextApprovedByMap[id] === 'host')
          ? source
          : 'archive'
        : prev.chapter1ApprovedBy;
      return {
        ...prev,
        chapter1ReviewStatusByGuest: nextStatusMap,
        chapter1ApprovedByByGuest: nextApprovedByMap,
        chapter1ApprovedBy: overallApprovedBy,
        chapter1Stage: allCorrect ? 'restored' : prev.chapter1Stage,
        chapter1ReviewStatus: allCorrect ? 'correct' : prev.chapter1ReviewStatus,
        chapter1BookRevealUnlocked: allCorrect ? true : prev.chapter1BookRevealUnlocked,
        fourStoriesSolved: allCorrect ? true : prev.fourStoriesSolved,
      };
    });
  };

  const hostRejectChapter1 = (targetGuestId?: string) => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextStatusMap = { ...(prev.chapter1ReviewStatusByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter1ApprovedByByGuest || {}) };
      if (targetGuestId) {
        nextStatusMap[targetGuestId] = 'incorrect';
        delete nextApprovedByMap[targetGuestId];
      } else {
        activeIds.forEach((id) => {
          nextStatusMap[id] = 'incorrect';
          delete nextApprovedByMap[id];
        });
      }
      return {
        ...prev,
        chapter1Stage: 'investigate',
        chapter1ReviewStatus: targetGuestId ? prev.chapter1ReviewStatus : 'none',
        chapter1ApprovedBy: targetGuestId ? prev.chapter1ApprovedBy : undefined,
        chapter1ReviewStatusByGuest: nextStatusMap,
        chapter1ApprovedByByGuest: nextApprovedByMap,
      };
    });
  };

  const hostUnlockChapter1BookReveal = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const nextStatusMap = { ...(prev.chapter1ReviewStatusByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter1ApprovedByByGuest || {}) };
      getActiveGuestIds(prev, localGuestId).forEach((id) => {
        if (nextStatusMap[id] !== 'correct') {
          nextStatusMap[id] = 'correct';
          nextApprovedByMap[id] = source;
        }
      });
      return {
        ...prev,
        chapter1BookRevealUnlocked: true,
        chapter1Stage: 'reveal',
        chapter1ReviewStatus: 'correct',
        chapter1ApprovedBy: prev.chapter1ApprovedBy || source,
        chapter1ReviewStatusByGuest: nextStatusMap,
        chapter1ApprovedByByGuest: nextApprovedByMap,
        fourStoriesSolved: true,
      };
    });
  };

  const unwrapChapter1Volumes = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      chapter1VolumesUnwrappedByGuest: {
        ...(prev.chapter1VolumesUnwrappedByGuest || {}),
        [localGuestId]: true,
      },
    }));
  };

  const completeChapter1VolumesFound = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      chapter1Stage: 'completed',
      milestones: {
        ...prev.milestones,
        chapter1Completed: true,
      },
      unlockedChapters:
        prev.playMode === 'digital-hostless'
          ? { ...prev.unlockedChapters, witnesses: true }
          : prev.unlockedChapters,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetChapter1 = () => {
    archiveAudio.playLockClick();
    setState((prev) => ({
      ...prev,
      chapter1Stage: 'intro',
      chapter1StartedByGuest: {},
      chapter1Envelopes: structuredClone(INITIAL_CHAPTER1_ENVELOPES),
      chapter1EnvelopeOwners: {},
      chapter1EnvelopeShared: {},
      chapter1ClueGroupsByGuest: {},
      chapter1ClueGroupStatusByGuest: {},
      chapter1Selections: {
        'unknown-1': '',
        'unknown-2': '',
        'unknown-3': '',
        'unknown-4': '',
      },
      chapter1SelectionsByGuest: {},
      chapter1Notes: {
        'unknown-1': '',
        'unknown-2': '',
        'unknown-3': '',
        'unknown-4': '',
      },
      chapter1NotesByGuest: {},
      chapter1ReviewStatus: 'none',
      chapter1ReviewStatusByGuest: {},
      chapter1ApprovedBy: undefined,
      chapter1ApprovedByByGuest: {},
      chapter1BookRevealUnlocked: false,
      chapter1VolumesUnwrappedByGuest: {},
      fourStoriesSolved: false,
      milestones: {
        ...prev.milestones,
        chapter1Completed: false,
      },
    }));
  };

  // Chapter II actions
  const enterChapter2WitnessRoom = () => {
    setState((prev) => {
      const nextEntered = {
        ...(prev.chapter2.enteredWitnessRoomByGuest || {}),
        [localGuestId]: true,
      };
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const allEntered = activeIds.every((id) => Boolean(nextEntered[id]));
      if (allEntered) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playPageTurn();
      }
      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          enteredWitnessRoomByGuest: nextEntered,
          stage: allEntered ? 'workspace' : prev.chapter2.stage,
        },
      };
    });
  };

  const hostForceEnterAllWitnessRoom = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const nextEntered = { ...(prev.chapter2.enteredWitnessRoomByGuest || {}) };
      getActiveGuestIds(prev, localGuestId).forEach((id) => {
        nextEntered[id] = true;
      });
      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          enteredWitnessRoomByGuest: nextEntered,
          stage: 'workspace',
        },
      };
    });
  };

  const setChapter2Stage = (stage: Chapter2Stage) => {
    archiveAudio.playPageTurn();
    setState((prev) => ({
      ...prev,
      chapter2: {
        ...prev.chapter2,
        stage,
      },
    }));
  };

  const toggleChapter2WitnessReviewed = (
    witnessId: string,
    force?: boolean,
    targetGuestId?: string
  ) => {
    archiveAudio.playTick();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const gid = targetGuestId || localGuestId;
      const currentMap = prev.chapter2.reviewedWitnessIdsByGuest || {};
      const currentList = currentMap[gid] || [];
      const exists = currentList.includes(witnessId);
      const shouldAdd = force !== undefined ? force : !exists;
      const nextList = shouldAdd
        ? Array.from(new Set([...currentList, witnessId]))
        : currentList.filter((id) => id !== witnessId);

      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextMap = {
        ...currentMap,
        [gid]: nextList,
      };
      const allGuestsDone = activeIds.every(
        (id) => (nextMap[id] || []).length >= resolved.witnesses.length
      );
      const sharedList = allGuestsDone
        ? resolved.witnesses.map((w) => w.id)
        : gid === localGuestId
          ? nextList
          : prev.chapter2.reviewedWitnessIds;

      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          reviewedWitnessIds: sharedList,
          reviewedWitnessIdsByGuest: nextMap,
        },
      };
    });
  };

  const toggleChapter2EvidenceExamined = (
    evidenceId: string,
    force?: boolean,
    targetGuestId?: string
  ) => {
    archiveAudio.playTick();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const gid = targetGuestId || localGuestId;
      const currentMap = prev.chapter2.examinedEvidenceIdsByGuest || {};
      const currentList = currentMap[gid] || [];
      const exists = currentList.includes(evidenceId);
      const shouldAdd = force !== undefined ? force : !exists;
      const nextList = shouldAdd
        ? Array.from(new Set([...currentList, evidenceId]))
        : currentList.filter((id) => id !== evidenceId);

      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextMap = {
        ...currentMap,
        [gid]: nextList,
      };
      const allGuestsDone = activeIds.every(
        (id) => (nextMap[id] || []).length >= resolved.evidence.length
      );
      const sharedList = allGuestsDone
        ? resolved.evidence.map((e) => e.id)
        : gid === localGuestId
          ? nextList
          : prev.chapter2.examinedEvidenceIds;

      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          examinedEvidenceIds: sharedList,
          examinedEvidenceIdsByGuest: nextMap,
        },
      };
    });
  };

  const setChapter2EvidenceNote = (evidenceId: string, note: string) => {
    const exhibit = resolveActiveMystery(state).evidence.find((e) => e.id === evidenceId);
    const label = exhibit ? `${exhibit.numberLabel} · ${exhibit.title}` : 'Archival Exhibit';
    setState((prev) => {
      const gid = localGuestId;
      const prevGuestMap = prev.chapter2.evidenceNotesByGuest?.[gid] || {};
      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          evidenceNotesByGuest: {
            ...(prev.chapter2.evidenceNotesByGuest || {}),
            [gid]: {
              ...prevGuestMap,
              [evidenceId]: note,
            },
          },
        },
      };
    });
    scheduleNotebookEntryToast(
      `ch2-ev-${evidenceId}`,
      'Chapter II · Evidence Room',
      label,
      note
    );
  };

  const setChapter2WitnessNote = (witnessId: string, note: string) => {
    const witness = resolveActiveMystery(state).witnesses.find((w) => w.id === witnessId);
    const label = witness ? `${witness.numberLabel} · ${witness.name}` : 'Witness Deposition';
    setState((prev) => {
      const gid = localGuestId;
      const prevGuestMap = prev.chapter2.witnessNotesByGuest?.[gid] || {};
      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          witnessNotesByGuest: {
            ...(prev.chapter2.witnessNotesByGuest || {}),
            [gid]: {
              ...prevGuestMap,
              [witnessId]: note,
            },
          },
        },
      };
    });
    scheduleNotebookEntryToast(
      `ch2-wit-${witnessId}`,
      'Chapter II · The Six Witnesses',
      label,
      note
    );
  };

  const voteChapter2Interrogation = (witnessId: string, choice: QuestionChoice) => {
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const existing = prev.chapter2.interrogations[witnessId];
      if (existing && existing.selectedQuestion !== null && existing.answerRevealed) {
        return prev;
      }
      const prevWitnessVotes = prev.chapter2.interrogationVotesByGuest?.[witnessId] || {};
      const nextWitnessVotes = {
        ...prevWitnessVotes,
        [localGuestId]: choice,
      };
      const nextVotesByWitness = {
        ...(prev.chapter2.interrogationVotesByGuest || {}),
        [witnessId]: nextWitnessVotes,
      };
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const isUnanimous =
        activeIds.length > 0 && activeIds.every((id) => nextWitnessVotes[id] === choice);

      if (!isUnanimous) {
        archiveAudio.playTick();
        return {
          ...prev,
          chapter2: {
            ...prev.chapter2,
            interrogationVotesByGuest: nextVotesByWitness,
          },
        };
      }

      const hostWitness = resolved.chapter2HostData[witnessId];
      const answerText = hostWitness
        ? choice === 'A'
          ? hostWitness.answerA
          : hostWitness.answerB
        : null;

      archiveAudio.playChime();
      const nextInterrogations = {
        ...prev.chapter2.interrogations,
        [witnessId]: {
          selectedQuestion: choice,
          answerRevealed: Boolean(answerText),
          revealedAnswerText: answerText,
        },
      };

      const allSixRevealed = resolved.witnesses.every(
        (w) => nextInterrogations[w.id]?.answerRevealed
      );

      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          interrogationVotesByGuest: nextVotesByWitness,
          interrogations: nextInterrogations,
          extraordinary: {
            ...prev.chapter2.extraordinary,
            unlockedByHost: allSixRevealed ? true : prev.chapter2.extraordinary.unlockedByHost,
          },
        },
      };
    });
  };

  const selectChapter2Question = (witnessId: string, choice: QuestionChoice) => {
    voteChapter2Interrogation(witnessId, choice);
  };

  const hostRevealChapter2Answer = (witnessId: string) => {
    archiveAudio.playPageTurn();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const current = prev.chapter2.interrogations[witnessId];
      const hostWitness = resolved.chapter2HostData[witnessId];
      if (!hostWitness) return prev;
      const votes = prev.chapter2.interrogationVotesByGuest?.[witnessId] || {};
      const fallbackChoice = current?.selectedQuestion || Object.values(votes)[0];
      if (!fallbackChoice) return prev;

      const answerText =
        fallbackChoice === 'A' ? hostWitness.answerA : hostWitness.answerB;

      const nextInterrogations = {
        ...prev.chapter2.interrogations,
        [witnessId]: {
          selectedQuestion: fallbackChoice,
          answerRevealed: true,
          revealedAnswerText: answerText,
        },
      };

      const allSixRevealed = resolved.witnesses.every(
        (w) => nextInterrogations[w.id]?.answerRevealed
      );

      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          interrogations: nextInterrogations,
          extraordinary: {
            ...prev.chapter2.extraordinary,
            unlockedByHost: allSixRevealed ? true : prev.chapter2.extraordinary.unlockedByHost,
          },
        },
      };
    });
  };

  const hostUnlockExtraordinaryQuestion = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      chapter2: {
        ...prev.chapter2,
        stage: 'extraordinary',
        extraordinary: {
          ...prev.chapter2.extraordinary,
          unlockedByHost: true,
        },
      },
    }));
  };

  const setExtraordinaryWitness = (witnessId: string) => {
    archiveAudio.playTick();
    setState((prev) => ({
      ...prev,
      chapter2: {
        ...prev.chapter2,
        extraordinary: {
          ...prev.chapter2.extraordinary,
          selectedWitnessId: witnessId,
        },
        extraordinaryVotesByGuest: {
          ...(prev.chapter2.extraordinaryVotesByGuest || {}),
          [localGuestId]: {
            witnessId,
            confirmed: false,
          },
        },
      },
    }));
  };

  const voteChapter2ExtraordinaryWitness = (witnessId: string, confirm = true) => {
    setState((prev) => {
      if (prev.chapter2.extraordinary.completed) return prev;
      const nextVotes = {
        ...(prev.chapter2.extraordinaryVotesByGuest || {}),
        [localGuestId]: {
          witnessId,
          confirmed: confirm,
        },
      };
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const isUnanimousConfirmed =
        confirm &&
        Boolean(witnessId) &&
        activeIds.length > 0 &&
        activeIds.every(
          (id) => nextVotes[id]?.witnessId === witnessId && Boolean(nextVotes[id]?.confirmed)
        );

      if (isUnanimousConfirmed) {
        archiveAudio.playChime();
        const isDigitalOnly = prev.playMode === 'digital-hostless';
        return {
          ...prev,
          chapter2: {
            ...prev.chapter2,
            stage: isDigitalOnly ? 'extraordinary' : 'report',
            extraordinaryVotesByGuest: nextVotes,
            extraordinary: {
              ...prev.chapter2.extraordinary,
              unlockedByHost: true,
              selectedWitnessId: witnessId,
              completed: true,
            },
          },
        };
      }

      archiveAudio.playTick();
      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          extraordinaryVotesByGuest: nextVotes,
          extraordinary: {
            ...prev.chapter2.extraordinary,
            selectedWitnessId: witnessId,
          },
        },
      };
    });
  };

  const setExtraordinaryRecordedQuestion = (questionText: string) => {
    setState((prev) => ({
      ...prev,
      chapter2: {
        ...prev.chapter2,
        extraordinary: {
          ...prev.chapter2.extraordinary,
          recordedQuestion: questionText,
        },
      },
    }));
    scheduleNotebookEntryToast(
      'ch2-extraordinary',
      'Chapter II · Extraordinary Inquiry',
      'Follow-Up Question Log',
      questionText
    );
  };

  const hostCompleteExtraordinaryQuestion = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      chapter2: {
        ...prev.chapter2,
        stage: 'report',
        extraordinary: {
          ...prev.chapter2.extraordinary,
          unlockedByHost: true,
          completed: true,
        },
      },
    }));
  };

  const updateChapter2Report = (
    patch: Partial<InvestigatorsReportState>,
    targetGuestId?: string
  ) => {
    setState((prev) => {
      const gid = targetGuestId || localGuestId;
      const currentRep = prev.chapter2.reportsByGuest?.[gid] || createEmptyReportState();
      const nextStepReviews = { ...currentRep.stepReviews };
      const resetIfRejected = (key: Chapter2ReportStepKey) => {
        if (nextStepReviews[key]?.status === 'rejected') {
          nextStepReviews[key] = { status: 'none' };
        }
      };
      if (patch.q0WhoMurdered !== undefined) resetIfRejected('q1WhoMurdered');
      if (patch.q0IsSheReallyMurdered !== undefined) resetIfRejected('q2ReallyMurdered');
      if (patch.q1TryingToDo !== undefined) resetIfRejected('q3TryingToDo');
      if (patch.q2PossibleRoute !== undefined) resetIfRejected('q4PossibleRoute');
      if (patch.q3EvidenceNote !== undefined) resetIfRejected('q5SignificantEvidence');
      if (patch.q4AssistingWitnesses !== undefined) resetIfRejected('q6AssistingWitnesses');
      if (patch.q5LeastReliable !== undefined) resetIfRejected('q7LeastReliable');
      if (patch.q6Unexplained !== undefined) resetIfRejected('q8Unexplained');

      const nextRep: InvestigatorsReportState = {
        ...currentRep,
        ...patch,
        stepReviews: nextStepReviews,
      };

      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          report: gid === localGuestId ? nextRep : prev.chapter2.report,
          reportsByGuest: {
            ...(prev.chapter2.reportsByGuest || {}),
            [gid]: nextRep,
          },
        },
      };
    });
  };

  const toggleReportEvidenceSelection = (evidenceId: string, targetGuestId?: string) => {
    archiveAudio.playTick();
    setState((prev) => {
      const gid = targetGuestId || localGuestId;
      const currentRep = prev.chapter2.reportsByGuest?.[gid] || createEmptyReportState();
      const current = currentRep.q3SignificantEvidenceIds;
      const exists = current.includes(evidenceId);
      const next = exists
        ? current.filter((id) => id !== evidenceId)
        : [...current, evidenceId];
      const nextReviews = { ...currentRep.stepReviews };
      if (nextReviews.q5SignificantEvidence?.status === 'rejected') {
        nextReviews.q5SignificantEvidence = { status: 'none' };
      }
      const nextRep: InvestigatorsReportState = {
        ...currentRep,
        q3SignificantEvidenceIds: next,
        stepReviews: nextReviews,
      };
      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          report: gid === localGuestId ? nextRep : prev.chapter2.report,
          reportsByGuest: {
            ...(prev.chapter2.reportsByGuest || {}),
            [gid]: nextRep,
          },
        },
      };
    });
  };

  const submitChapter2ReportStep = (stepKey: Chapter2ReportStepKey, targetGuestId?: string) => {
    setState((prev) => {
      const gid = targetGuestId || localGuestId;
      const rep = prev.chapter2.reportsByGuest?.[gid] || createEmptyReportState();
      if (rep.stepReviews[stepKey]?.status === 'approved') return prev;
      let rawText = '';
      switch (stepKey) {
        case 'q1WhoMurdered':
          rawText = rep.q0WhoMurdered;
          break;
        case 'q2ReallyMurdered':
          rawText = rep.q0IsSheReallyMurdered;
          break;
        case 'q3TryingToDo':
          rawText = rep.q1TryingToDo;
          break;
        case 'q4PossibleRoute':
          rawText = rep.q2PossibleRoute;
          break;
        case 'q5SignificantEvidence':
          rawText = rep.q3EvidenceNote;
          break;
        case 'q6AssistingWitnesses':
          rawText = rep.q4AssistingWitnesses;
          break;
        case 'q7LeastReliable':
          rawText = rep.q5LeastReliable;
          break;
        case 'q8Unexplained':
          rawText = rep.q6Unexplained;
          break;
      }

      if (
        !rawText.trim() &&
        !(stepKey === 'q5SignificantEvidence' && rep.q3SignificantEvidenceIds.length > 0)
      ) {
        return prev;
      }

      const resolved = resolveActiveMystery(prev);
      const matchesPrepared = resolved.evaluateChapter2Report(
        stepKey,
        rawText,
        rep.q3SignificantEvidenceIds
      );
      const isDigitalOnly = prev.playMode === 'digital-hostless';

      const getReportStepHint = (key: Chapter2ReportStepKey): string => {
        if (!resolved.isClassicPreset) {
          switch (key) {
            case 'q1WhoMurdered':
              return `Identify the apparent victim named in this case (${resolved.victimName}).`;
            case 'q2ReallyMurdered':
              return 'Confirm whether the evidence indicates genuine foul play rather than a staged disappearance.';
            case 'q3TryingToDo':
              return 'Summarize what the victim or culprits were attempting to conceal or recover.';
            case 'q4PossibleRoute':
              return 'Reference one of the recovered exhibits or movements described across the six depositions.';
            case 'q5SignificantEvidence':
              return 'Select at least one key exhibit and explain how it supports the crime reconstruction.';
            case 'q6AssistingWitnesses':
              return 'Name the witnesses whose accounts or possessions touched the central incident.';
            case 'q7LeastReliable':
              return 'Identify which witness showed motive, bias, or contradiction under questioning.';
            case 'q8Unexplained':
              return 'Note the remaining mystery thread connecting all four chosen volumes.';
          }
        }
        switch (key) {
          case 'q1WhoMurdered':
            return 'Identify the apparent victim named inside the Archive briefing and witness accounts.';
          case 'q2ReallyMurdered':
            return 'Compare the genuine blood described by the witnesses against whether her death was staged or real.';
          case 'q3TryingToDo':
            return 'Look at what witnesses observed around the phial, the body, and any desperate effort to restore life or return.';
          case 'q4PossibleRoute':
            return 'Trace the corridor, archway, clock, or study route described across the statements and exhibits.';
          case 'q5SignificantEvidence':
            return 'Select key exhibits such as the bloodstained sheet, glass phial, golden key, or torn manuscript, and note how they support real blood and revival.';
          case 'q6AssistingWitnesses':
            return 'Review which witnesses handled messages, keys, or objects near the scene.';
          case 'q7LeastReliable':
            return 'Compare whose boastful or panicked testimony leaves gaps when tested against the physical evidence.';
          case 'q8Unexplained':
            return 'Note what no single witness has yet resolved—such as who brewed or administered the second phial, or how the four books connect.';
        }
      };

      if (matchesPrepared) {
        archiveAudio.playChime();
      } else if (isDigitalOnly) {
        archiveAudio.playLockClick();
      } else {
        archiveAudio.playPageTurn();
      }

      const submitterName =
        prev.guestProfiles?.[gid]?.name || localGuestName || 'Table Investigator';
      const nextRep: InvestigatorsReportState = {
        ...rep,
        stepReviews: {
          ...rep.stepReviews,
          [stepKey]: {
            status: matchesPrepared ? 'approved' : isDigitalOnly ? 'rejected' : 'pending_host',
            submittedByGuestId: gid,
            submittedByName: submitterName,
            approvedBy: matchesPrepared ? 'archive' : undefined,
            ...( !matchesPrepared && isDigitalOnly ? { hostNote: getReportStepHint(stepKey) } : {} ),
          },
        },
      };

      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          report: gid === localGuestId ? nextRep : prev.chapter2.report,
          reportsByGuest: {
            ...(prev.chapter2.reportsByGuest || {}),
            [gid]: nextRep,
          },
        },
      };
    });
  };

  const hostApproveChapter2ReportStep = (
    stepKey: Chapter2ReportStepKey,
    targetGuestId?: string
  ) => {
    archiveAudio.playChime();
    setState((prev) => {
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const gid = targetGuestId || localGuestId;
      const targetRep =
        prev.chapter2.reportsByGuest?.[gid] ||
        (gid === localGuestId ? prev.chapter2.report : createEmptyReportState());
      const nextRep: InvestigatorsReportState = {
        ...targetRep,
        stepReviews: {
          ...targetRep.stepReviews,
          [stepKey]: {
            ...targetRep.stepReviews[stepKey],
            status: 'approved',
            submittedByGuestId: gid,
            submittedByName:
              targetRep.stepReviews[stepKey]?.submittedByName ||
              prev.guestProfiles?.[gid]?.name ||
              'Investigator',
            hostNote: undefined,
            approvedBy: source,
          },
        },
      };
      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          report: !targetGuestId || targetGuestId === localGuestId ? nextRep : prev.chapter2.report,
          reportsByGuest: {
            ...(prev.chapter2.reportsByGuest || {}),
            [gid]: nextRep,
          },
        },
      };
    });
  };

  const hostRejectChapter2ReportStep = (
    stepKey: Chapter2ReportStepKey,
    note?: string,
    targetGuestId?: string
  ) => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const gid = targetGuestId || localGuestId;
      const targetRep =
        prev.chapter2.reportsByGuest?.[gid] ||
        (gid === localGuestId ? prev.chapter2.report : createEmptyReportState());
      const nextRep: InvestigatorsReportState = {
        ...targetRep,
        stepReviews: {
          ...targetRep.stepReviews,
          [stepKey]: {
            ...targetRep.stepReviews[stepKey],
            status: 'rejected',
            submittedByGuestId: gid,
            approvedBy: undefined,
            hostNote:
              note ||
              'Not accepted yet—discuss again at the table and revise your deduction.',
          },
        },
      };
      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          report: !targetGuestId || targetGuestId === localGuestId ? nextRep : prev.chapter2.report,
          reportsByGuest: {
            ...(prev.chapter2.reportsByGuest || {}),
            [gid]: nextRep,
          },
        },
      };
    });
  };

  const guestSubmitOwnChapter2Report = () => {
    setState((prev) => {
      const currentRep = prev.chapter2.reportsByGuest?.[localGuestId] || createEmptyReportState();
      const updatedRep: InvestigatorsReportState = {
        ...currentRep,
        submitted: true,
      };
      const nextReportsByGuest = {
        ...(prev.chapter2.reportsByGuest || {}),
        [localGuestId]: updatedRep,
      };
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const allGuestsSubmitted = activeIds.every((id) => Boolean(nextReportsByGuest[id]?.submitted));
      if (allGuestsSubmitted) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playPageTurn();
      }
      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          stage: allGuestsSubmitted ? 'recorded' : prev.chapter2.stage,
          report: allGuestsSubmitted
            ? { ...updatedRep, submitted: true }
            : prev.chapter2.report,
          reportsByGuest: nextReportsByGuest,
        },
      };
    });
  };

  const hostSubmitChapter2Report = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const nextReportsByGuest = { ...(prev.chapter2.reportsByGuest || {}) };
      getActiveGuestIds(prev, localGuestId).forEach((id) => {
        const rep = nextReportsByGuest[id] || createEmptyReportState();
        nextReportsByGuest[id] = { ...rep, submitted: true };
      });
      return {
        ...prev,
        chapter2: {
          ...prev.chapter2,
          stage: 'recorded',
          report: {
            ...prev.chapter2.report,
            submitted: true,
          },
          reportsByGuest: nextReportsByGuest,
        },
      };
    });
  };

  const closeChapter2Investigation = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      chapter2: {
        ...prev.chapter2,
        stage: 'complete',
        completed: true,
      },
      milestones: {
        ...prev.milestones,
        chapter2Completed: true,
      },
      unlockedChapters:
        prev.playMode === 'digital-hostless'
          ? { ...prev.unlockedChapters, 'six-word-story': true }
          : prev.unlockedChapters,
    }));
  };

  const resetChapter2 = () => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const baseCh2 = createInitialChapter2State();
      if (!resolved.isClassicPreset) {
        const customInterrogations: Record<string, WitnessInterrogationState> = {};
        resolved.witnesses.forEach((w) => {
          customInterrogations[w.id] = {
            selectedQuestion: null,
            answerRevealed: false,
            revealedAnswerText: null,
          };
        });
        baseCh2.interrogations = customInterrogations;
      }
      return {
        ...prev,
        chapter2: baseCh2,
        milestones: {
          ...prev.milestones,
          chapter2Completed: false,
        },
      };
    });
  };

  // Chapter III actions
  const findNextUnansweredQuestionId = (
    answered: Chapter3State['answeredQuestions'],
    afterQuestionId: number,
    quizSequence: number[] = CHAPTER3_QUIZ_SEQUENCE
  ): number => {
    const seq = quizSequence.length > 0 ? quizSequence : CHAPTER3_QUIZ_SEQUENCE;
    const startIdx = Math.max(0, seq.indexOf(afterQuestionId));
    for (let offset = 1; offset <= seq.length; offset += 1) {
      const candidate = seq[(startIdx + offset) % seq.length];
      if (!answered[candidate]) return candidate;
    }
    return afterQuestionId;
  };

  const beginChapter3Examination = (forceByHost = false) => {
    setState((prev) => {
      const ordered = getOrderedGuestProfiles(prev.guestProfiles);
      if (!forceByHost && ordered.length > 0) {
        const allGuestsOnPage = ordered.every((g) => {
          if (g.guestId === localGuestId) return true;
          const presence = guestPresence[g.guestId];
          if (!presence) return false;
          return presence.activePage === 'six-word-story';
        });
        if (!allGuestsOnPage) {
          archiveAudio.playLockClick();
          return prev;
        }
      }
      const syncedGuests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        ordered,
        prev.investigatorNames
      );
      const resolved = resolveActiveMystery(prev);
      const quizIds = resolved.isClassicPreset
        ? CHAPTER3_QUIZ_SEQUENCE
        : resolved.quizQuestions.map((q) => q.id);
      const activeQValid = quizIds.includes(prev.chapter3.activeQuestionId);
      const initialQId = activeQValid ? prev.chapter3.activeQuestionId : (quizIds[0] ?? 1);
      const revealedQValid =
        prev.chapter3.revealedQuestionId !== null &&
        quizIds.includes(prev.chapter3.revealedQuestionId);
      const nextCh3 = {
        ...prev.chapter3,
        guests: syncedGuests,
        activeQuestionId: initialQId,
        revealedQuestionId: revealedQValid ? prev.chapter3.revealedQuestionId : initialQId,
      };
      const initialTurn = computeChapter3ActiveTurn(
        nextCh3,
        ordered,
        prev.investigatorNames
      );
      archiveAudio.playPageTurn();
      return {
        ...prev,
        chapter3: {
          ...nextCh3,
          selectedGuestIndex: initialTurn.activeGuestIndex,
          currentTurnGuestId: initialTurn.activeGuestId,
          stage: 'quiz',
        },
      };
    });
  };

  const setChapter3Stage = (stage: Chapter3Stage) => {
    archiveAudio.playPageTurn();
    setState((prev) => ({
      ...prev,
      chapter3: {
        ...prev.chapter3,
        stage,
      },
    }));
  };

  const hostSelectChapter3Question = (questionId: number) => {
    archiveAudio.playTick();
    setState((prev) => ({
      ...prev,
      chapter3: {
        ...prev.chapter3,
        activeQuestionId: questionId,
      },
    }));
  };

  const hostSelectChapter3Guest = (guestIndex: number) => {
    archiveAudio.playTick();
    setState((prev) => {
      const ordered = getOrderedGuestProfiles(prev.guestProfiles);
      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          selectedGuestIndex: guestIndex,
          currentTurnGuestId: ordered[guestIndex]?.guestId || null,
        },
      };
    });
  };

  const hostToggleRevealQuestion = (questionId: number | null) => {
    archiveAudio.playPageTurn();
    setState((prev) => ({
      ...prev,
      chapter3: {
        ...prev.chapter3,
        revealedQuestionId: questionId,
      },
    }));
  };

  const recomputeCh3AfterAnswer = (
    prev: ArchiveProgressState,
    questionId: number,
    actingIdx: number,
    nextAnswered: Chapter3State['answeredQuestions'],
    syncedGuests: Chapter3State['guests']
  ) => {
    const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
    const activeCount =
      orderedProfiles.length > 0
        ? Math.min(8, orderedProfiles.length)
        : Math.max(1, syncedGuests.length);
    const cfg = getChapter3Config(activeCount, prev.chapter3);

    const nextGuests = syncedGuests.map((g, idx) => {
      const profileId = orderedProfiles[idx]?.guestId;
      const recordsForGuest = Object.values(nextAnswered).filter((r) =>
        profileId ? r.guestId === profileId || (!r.guestId && r.guestIndex === idx) : r.guestIndex === idx
      );
      const attempts = recordsForGuest.length;
      const correctCount = recordsForGuest.filter((r) => r.isCorrect).length;
      const req = cfg.requiredCorrectPerPlayer[idx] ?? 2;
      const hostGranted = Boolean(g.hostGrantedEnvelope);
      return {
        ...g,
        attempts,
        correctCount,
        earnedEnvelope: correctCount >= req || hostGranted,
        hostGrantedEnvelope: hostGranted,
      };
    });

    const justRecord = nextAnswered[questionId];
    const actingGuest = nextGuests[actingIdx];
    const actingReq = cfg.requiredCorrectPerPlayer[actingIdx] ?? 2;
    const justEarnedThisTurnEnvelope = Boolean(
      justRecord?.isCorrect &&
        actingGuest &&
        (actingGuest.correctCount % 2 === 0 || actingGuest.correctCount >= actingReq)
    );

    let nextSelectedIndex = actingIdx;
    if (
      !justEarnedThisTurnEnvelope &&
      actingGuest &&
      !actingGuest.hostGrantedEnvelope &&
      actingGuest.correctCount < actingReq
    ) {
      nextSelectedIndex = actingIdx;
    } else {
      const maxEnvelopesForAnyPlayer = Math.max(...cfg.targetEnvelopesPerPlayer, 1);
      for (let round = 1; round <= maxEnvelopesForAnyPlayer; round += 1) {
        const roundIncomplete = nextGuests
          .slice(0, activeCount)
          .map((g, idx) => ({ g, idx, req: cfg.requiredCorrectPerPlayer[idx] ?? 2 }))
          .filter(
            ({ g, req }) =>
              !g.hostGrantedEnvelope && g.correctCount < Math.min(round * 2, req)
          );
        if (roundIncomplete.length > 0) {
          const nextEntry =
            roundIncomplete.find((entry) => entry.idx > actingIdx) || roundIncomplete[0];
          nextSelectedIndex = nextEntry.idx;
          break;
        }
      }
    }

    const turnSchedule = computeChapter3ActiveTurn(
      {
        ...prev.chapter3,
        guests: nextGuests,
        selectedGuestIndex: nextSelectedIndex,
      },
      orderedProfiles,
      prev.investigatorNames
    );

    const totalCorrectCount = Object.values(nextAnswered).filter((r) => r.isCorrect).length;
    const hasHostGrant = nextGuests.slice(0, activeCount).some((g) => Boolean(g.hostGrantedEnvelope));
    const totalEarnedEnvelopes = getChapter3EarnedEnvelopesCount(nextGuests, cfg, activeCount);
    const allRequiredComplete =
      turnSchedule.allRequiredComplete &&
      totalEarnedEnvelopes >= cfg.totalEnvelopes &&
      (hasHostGrant || totalCorrectCount >= cfg.totalRequiredCorrect);

    const resolved = resolveActiveMystery(prev);
    const quizSequence = resolved.isClassicPreset
      ? CHAPTER3_QUIZ_SEQUENCE
      : resolved.quizQuestions.map((q) => q.id);

    return {
      nextGuests,
      allRequiredComplete,
      turnSchedule,
      nextQuestionId: findNextUnansweredQuestionId(nextAnswered, questionId, quizSequence),
    };
  };

  const submitChapter3TypedAnswer = (
    questionId: number,
    guestIndex: number,
    typedAnswer: string
  ) => {
    const clean = typedAnswer.trim();
    if (!clean) return;

    setState((prev) => {
      const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
      const syncedGuests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        orderedProfiles,
        prev.investigatorNames
      );
      const turn = computeChapter3ActiveTurn(
        { ...prev.chapter3, guests: syncedGuests },
        orderedProfiles,
        prev.investigatorNames
      );
      if (orderedProfiles.length > 0 && turn.activeGuestId && turn.activeGuestId !== localGuestId) {
        archiveAudio.playLockClick();
        return prev;
      }

      const profileIdx = orderedProfiles.findIndex((p) => p.guestId === localGuestId);
      const resolvedGuestIndex =
        profileIdx !== -1 && profileIdx < syncedGuests.length
          ? profileIdx
          : Math.min(guestIndex, Math.max(0, syncedGuests.length - 1));

      if (prev.chapter3.answeredQuestions[questionId]) return prev;

      archiveAudio.playPageTurn();
      const displayName =
        localGuestName.trim() ||
        syncedGuests[resolvedGuestIndex]?.label ||
        prev.investigatorNames[resolvedGuestIndex]?.trim() ||
        `Guest ${resolvedGuestIndex + 1}`;

      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          guests: syncedGuests,
          pendingTypedSubmissions: {
            ...(prev.chapter3.pendingTypedSubmissions || {}),
            [questionId]: {
              questionId,
              guestIndex: resolvedGuestIndex,
              guestId: localGuestId,
              guestName: displayName,
              typedAnswer: clean,
              status: 'pending_host',
              submittedAt: new Date().toISOString(),
            },
          },
        },
      };
    });
  };

  const hostVerifyChapter3TypedAnswer = (questionId: number, isCorrect: boolean) => {
    if (isCorrect) {
      archiveAudio.playChime();
    } else {
      archiveAudio.playLockClick();
    }

    setState((prev) => {
      const sub = prev.chapter3.pendingTypedSubmissions?.[questionId];
      if (!sub) return prev;

      const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
      const syncedGuests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        orderedProfiles,
        prev.investigatorNames
      );
      const nextPending = { ...(prev.chapter3.pendingTypedSubmissions || {}) };
      nextPending[questionId] = {
        ...sub,
        status: isCorrect ? 'approved' : 'rejected',
      };

      const nextAnswered = {
        ...prev.chapter3.answeredQuestions,
        [questionId]: {
          questionId,
          guestIndex: sub.guestIndex,
          typedAnswer: sub.typedAnswer,
          guestId: sub.guestId,
          guestName: sub.guestName,
          isCorrect,
          approvedBy: isCorrect
            ? prev.playMode !== 'digital-hostless'
              ? ('host' as const)
              : ('archive' as const)
            : undefined,
        },
      };

      const computed = recomputeCh3AfterAnswer(
        prev,
        questionId,
        sub.guestIndex,
        nextAnswered,
        syncedGuests
      );

      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          pendingTypedSubmissions: nextPending,
          answeredQuestions: nextAnswered,
          guests: computed.nextGuests,
          selectedGuestIndex: computed.turnSchedule.activeGuestIndex,
          currentTurnGuestId: computed.turnSchedule.activeGuestId,
          activeQuestionId: questionId,
          revealedQuestionId: questionId,
        },
      };
    });
  };

  const hostMarkChapter3Answer = (questionId: number, guestIndex: number, isCorrect: boolean) => {
    if (isCorrect) {
      archiveAudio.playChime();
    } else {
      archiveAudio.playLockClick();
    }
    setState((prev) => {
      const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
      const syncedGuests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        orderedProfiles,
        prev.investigatorNames
      );
      const safeGuestIdx = Math.min(Math.max(0, guestIndex), Math.max(0, syncedGuests.length - 1));
      const nextAnswered = {
        ...prev.chapter3.answeredQuestions,
        [questionId]: {
          questionId,
          guestIndex: safeGuestIdx,
          guestId: orderedProfiles[safeGuestIdx]?.guestId,
          guestName: syncedGuests[safeGuestIdx]?.label,
          isCorrect,
          approvedBy: isCorrect
            ? prev.playMode !== 'digital-hostless'
              ? ('host' as const)
              : ('archive' as const)
            : undefined,
        },
      };

      const nextPending = { ...(prev.chapter3.pendingTypedSubmissions || {}) };
      if (nextPending[questionId]) {
        nextPending[questionId] = {
          ...nextPending[questionId],
          status: isCorrect ? 'approved' : 'rejected',
        };
      }

      const computed = recomputeCh3AfterAnswer(
        prev,
        questionId,
        safeGuestIdx,
        nextAnswered,
        syncedGuests
      );

      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          pendingTypedSubmissions: nextPending,
          answeredQuestions: nextAnswered,
          guests: computed.nextGuests,
          selectedGuestIndex: computed.turnSchedule.activeGuestIndex,
          currentTurnGuestId: computed.turnSchedule.activeGuestId,
          activeQuestionId: questionId,
          revealedQuestionId: questionId,
        },
      };
    });
  };

  const lockChapter3ChoiceOption = (
    questionId: number,
    guestIndex: number,
    option: QuizOptionLetter
  ) => {
    setState((prev) => {
      const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
      const syncedGuests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        orderedProfiles,
        prev.investigatorNames
      );
      const turn = computeChapter3ActiveTurn(
        { ...prev.chapter3, guests: syncedGuests },
        orderedProfiles,
        prev.investigatorNames
      );
      if (orderedProfiles.length > 0 && turn.activeGuestId && turn.activeGuestId !== localGuestId) {
        archiveAudio.playLockClick();
        return prev;
      }
      if (prev.chapter3.answeredQuestions[questionId]) return prev;

      const profileIdx = orderedProfiles.findIndex((p) => p.guestId === localGuestId);
      const resolvedGuestIndex =
        profileIdx !== -1 && profileIdx < syncedGuests.length
          ? profileIdx
          : Math.min(guestIndex, Math.max(0, syncedGuests.length - 1));

      archiveAudio.playPageTurn();
      const displayName =
        localGuestName.trim() ||
        syncedGuests[resolvedGuestIndex]?.label ||
        prev.investigatorNames[resolvedGuestIndex]?.trim() ||
        `Guest ${resolvedGuestIndex + 1}`;

      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          guests: syncedGuests,
          pendingChoiceSubmissions: {
            ...(prev.chapter3.pendingChoiceSubmissions || {}),
            [questionId]: {
              questionId,
              guestIndex: resolvedGuestIndex,
              guestId: localGuestId,
              guestName: displayName,
              selectedOption: option,
              status: 'locked',
              submittedAt: new Date().toISOString(),
            },
          },
        },
      };
    });
  };

  const revealChapter3ChoiceResult = (questionId: number) => {
    setState((prev) => {
      const pendingSub = prev.chapter3.pendingChoiceSubmissions?.[questionId];
      if (!pendingSub || pendingSub.status === 'revealed') return prev;
      if (prev.chapter3.answeredQuestions[questionId]) return prev;

      const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
      const syncedGuests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        orderedProfiles,
        prev.investigatorNames
      );
      const safeGuestIdx = Math.min(pendingSub.guestIndex, Math.max(0, syncedGuests.length - 1));

      const resolved = resolveActiveMystery(prev);
      const keyEntry = resolved.quizAnswerKey[questionId];
      const isCorrect = keyEntry ? keyEntry.correctOption === pendingSub.selectedOption : false;

      if (isCorrect) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playLockClick();
      }

      const nextPending = {
        ...(prev.chapter3.pendingChoiceSubmissions || {}),
        [questionId]: {
          ...pendingSub,
          status: 'revealed' as const,
        },
      };

      const nextAnswered = {
        ...prev.chapter3.answeredQuestions,
        [questionId]: {
          questionId,
          guestIndex: safeGuestIdx,
          guestId: pendingSub.guestId,
          guestName: pendingSub.guestName,
          selectedOption: pendingSub.selectedOption,
          isCorrect,
          approvedBy: isCorrect ? ('archive' as const) : undefined,
        },
      };

      const computed = recomputeCh3AfterAnswer(
        prev,
        questionId,
        safeGuestIdx,
        nextAnswered,
        syncedGuests
      );

      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          pendingChoiceSubmissions: nextPending,
          answeredQuestions: nextAnswered,
          guests: computed.nextGuests,
          selectedGuestIndex: computed.turnSchedule.activeGuestIndex,
          currentTurnGuestId: computed.turnSchedule.activeGuestId,
          activeQuestionId: questionId,
          revealedQuestionId: questionId,
        },
      };
    });
  };

  const advanceChapter3NextQuestion = () => {
    setState((prev) => {
      const currQId = prev.chapter3.activeQuestionId;
      if (!prev.chapter3.answeredQuestions[currQId]) {
        return prev;
      }
      const resolved = resolveActiveMystery(prev);
      const quizSequence = resolved.isClassicPreset
        ? CHAPTER3_QUIZ_SEQUENCE
        : resolved.quizQuestions.map((q) => q.id);
      const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
      const syncedGuests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        orderedProfiles,
        prev.investigatorNames
      );
      const turnSchedule = computeChapter3ActiveTurn(
        { ...prev.chapter3, guests: syncedGuests },
        orderedProfiles,
        prev.investigatorNames
      );
      const nextQuestionId = findNextUnansweredQuestionId(
        prev.chapter3.answeredQuestions,
        currQId,
        quizSequence
      );
      archiveAudio.playPageTurn();
      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          guests: syncedGuests,
          selectedGuestIndex: turnSchedule.activeGuestIndex,
          currentTurnGuestId: turnSchedule.activeGuestId,
          activeQuestionId: nextQuestionId,
          revealedQuestionId: nextQuestionId,
        },
      };
    });
  };

  const submitChapter3GuestAnswer = (
    questionId: number,
    guestIndex: number,
    option: QuizOptionLetter
  ) => {
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const keyEntry = resolved.quizAnswerKey[questionId];
      const isCorrect = keyEntry ? keyEntry.correctOption === option : false;
      const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
      const syncedGuests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        orderedProfiles,
        prev.investigatorNames
      );
      const turn = computeChapter3ActiveTurn(
        { ...prev.chapter3, guests: syncedGuests },
        orderedProfiles,
        prev.investigatorNames
      );
      if (orderedProfiles.length > 0 && turn.activeGuestId && turn.activeGuestId !== localGuestId) {
        archiveAudio.playLockClick();
        return prev;
      }

      if (isCorrect) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playLockClick();
      }

      const profileIdx = orderedProfiles.findIndex((p) => p.guestId === localGuestId);
      const effectiveGuestIdx =
        profileIdx !== -1 && profileIdx < syncedGuests.length
          ? profileIdx
          : Math.min(guestIndex, Math.max(0, syncedGuests.length - 1));

      const nextAnswered = {
        ...prev.chapter3.answeredQuestions,
        [questionId]: {
          questionId,
          guestIndex: effectiveGuestIdx,
          guestId: localGuestId,
          guestName: localGuestName || syncedGuests[effectiveGuestIdx]?.label,
          selectedOption: option,
          isCorrect,
          approvedBy: isCorrect ? ('archive' as const) : undefined,
        },
      };

      const computed = recomputeCh3AfterAnswer(
        prev,
        questionId,
        effectiveGuestIdx,
        nextAnswered,
        syncedGuests
      );

      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          answeredQuestions: nextAnswered,
          guests: computed.nextGuests,
          selectedGuestIndex: computed.turnSchedule.activeGuestIndex,
          currentTurnGuestId: computed.turnSchedule.activeGuestId,
          activeQuestionId: questionId,
          revealedQuestionId: questionId,
        },
      };
    });
  };

  const proceedToChapter3Envelopes = () => {
    setState((prev) => {
      const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
      const syncedGuests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        orderedProfiles,
        prev.investigatorNames
      );
      const activeCount =
        orderedProfiles.length > 0
          ? Math.min(8, orderedProfiles.length)
          : Math.max(1, syncedGuests.length);
      const cfg = getChapter3Config(activeCount, prev.chapter3);
      const turnSchedule = computeChapter3ActiveTurn(
        { ...prev.chapter3, guests: syncedGuests },
        orderedProfiles,
        prev.investigatorNames
      );
      const totalCorrectCount = Object.values(prev.chapter3.answeredQuestions).filter(
        (r) => r.isCorrect
      ).length;
      const totalEarnedEnvelopes = getChapter3EarnedEnvelopesCount(syncedGuests, cfg, activeCount);
      const hasHostGrant = syncedGuests
        .slice(0, activeCount)
        .some((g) => Boolean(g.hostGrantedEnvelope));
      const enoughEarned =
        turnSchedule.allRequiredComplete &&
        totalEarnedEnvelopes >= cfg.totalEnvelopes &&
        (hasHostGrant || totalCorrectCount >= cfg.totalRequiredCorrect);

      if (!enoughEarned && !prev.chapter3.sixWordUnlockedByHost) {
        archiveAudio.playLockClick();
        return prev;
      }

      archiveAudio.playChime();
      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          guests: syncedGuests,
          stage: 'envelopes-earned',
        },
      };
    });
  };

  const openChapter3Envelope = (index: number) => {
    setState((prev) => {
      const currentOpened = prev.chapter3.openedEnvelopeIndices || [];
      if (currentOpened.includes(index)) return prev;

      const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
      const syncedGuests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        orderedProfiles,
        prev.investigatorNames
      );
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const activeCount =
        orderedProfiles.length > 0
          ? Math.min(8, orderedProfiles.length)
          : Math.max(1, syncedGuests.length);
      const cfg = getChapter3Config(activeCount, prev.chapter3);
      if (index < 0 || index >= cfg.totalEnvelopes) return prev;

      const turnSchedule = computeChapter3ActiveTurn(
        { ...prev.chapter3, guests: syncedGuests },
        orderedProfiles,
        prev.investigatorNames
      );
      const totalCorrectCount = Object.values(prev.chapter3.answeredQuestions).filter(
        (r) => r.isCorrect
      ).length;
      const totalEarnedEnvelopes = getChapter3EarnedEnvelopesCount(syncedGuests, cfg, activeCount);
      const hasHostGrant = syncedGuests
        .slice(0, activeCount)
        .some((g) => Boolean(g.hostGrantedEnvelope));
      const enoughEarned =
        turnSchedule.allRequiredComplete &&
        totalEarnedEnvelopes >= cfg.totalEnvelopes &&
        (hasHostGrant || totalCorrectCount >= cfg.totalRequiredCorrect);

      if (!enoughEarned && !prev.chapter3.sixWordUnlockedByHost) {
        archiveAudio.playLockClick();
        return prev;
      }

      const currentOwners = prev.chapter3.envelopeOwners || {};
      const distinctOwnerGuestIds = new Set(
        Object.values(currentOwners).map((owner) => owner.openedByGuestId)
      );
      const myClaimedCount = Object.values(currentOwners).filter(
        (owner) => owner.openedByGuestId === localGuestId
      ).length;
      const myProfileIdx = orderedProfiles.findIndex((p) => p.guestId === localGuestId);
      const myTargetEnvelopes =
        myProfileIdx >= 0 ? (cfg.targetEnvelopesPerPlayer[myProfileIdx] ?? 1) : cfg.totalEnvelopes;
      const targetFirstRound = Math.min(activeIds.length, cfg.totalEnvelopes);

      if (orderedProfiles.length > 0 && myClaimedCount >= myTargetEnvelopes) {
        archiveAudio.playLockClick();
        return prev;
      }
      if (myClaimedCount >= 1 && distinctOwnerGuestIds.size < targetFirstRound) {
        archiveAudio.playLockClick();
        return prev;
      }

      const nextOpened = [...currentOpened, index];
      if (nextOpened.length >= cfg.totalEnvelopes) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playPageTurn();
      }

      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          openedEnvelopeIndices: nextOpened,
          envelopeOwners: {
            ...currentOwners,
            [index]: {
              openedByGuestId: localGuestId,
              openedByGuestName: localGuestName || `Guest ${index + 1}`,
              openedAt: new Date().toISOString(),
            },
          },
        },
      };
    });
  };

  const openAllChapter3Envelopes = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const cfg = getChapter3Config(Math.max(activeIds.length, prev.chapter3.guests.length, 1), prev.chapter3);
      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          openedEnvelopeIndices: Array.from({ length: cfg.totalEnvelopes }, (_, i) => i),
        },
      };
    });
  };

  const enterChapter3ArrangeWorkspace = () => {
    archiveAudio.playPageTurn();
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const cfg = getChapter3Config(Math.max(activeIds.length, prev.chapter3.guests.length, 1), prev.chapter3);
      const n = cfg.totalEnvelopes;

      const buildSeededTiles = () =>
        ensureScrambledChapter3Tiles(cfg.effectiveWords, cfg.targetSentence);

      const existingPersonal = prev.chapter3.arrangedTilesByGuest?.[localGuestId];
      const nextPersonalTiles =
        Array.isArray(existingPersonal) && existingPersonal.length === n
          ? existingPersonal.map((t, idx) => ({
              envelopeIndex: t.envelopeIndex ?? idx,
              word: t.word || cfg.effectiveWords[t.envelopeIndex ?? idx] || '',
            }))
          : buildSeededTiles();

      const nextReady = {
        ...(prev.chapter3.readyToArrangeByGuest || {}),
        [localGuestId]: true,
      };
      const allReady = activeIds.every((id) => Boolean(nextReady[id]));

      const hasSharedTiles =
        Array.isArray(prev.chapter3.guestArrangedTiles) &&
        prev.chapter3.guestArrangedTiles.length === n &&
        prev.chapter3.guestArrangedTiles.some((t) => t.word.trim().length > 0);
      const nextSharedTiles = hasSharedTiles ? prev.chapter3.guestArrangedTiles : buildSeededTiles();

      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          stage: allReady ? 'arrange' : prev.chapter3.stage,
          readyToArrangeByGuest: nextReady,
          arrangedTilesByGuest: {
            ...(prev.chapter3.arrangedTilesByGuest || {}),
            [localGuestId]: nextPersonalTiles,
          },
          guestArrangedSlots: nextSharedTiles.map((t) => t.word),
          guestArrangedTiles: nextSharedTiles,
        },
      };
    });
  };

  const hostToggleGuestEnvelope = (guestIndex: number, earned: boolean) => {
    if (earned) archiveAudio.playChime();
    else archiveAudio.playLockClick();
    setState((prev) => ({
      ...prev,
      chapter3: {
        ...prev.chapter3,
        guests: prev.chapter3.guests.map((g, idx) =>
          idx === guestIndex
            ? { ...g, earnedEnvelope: earned, hostGrantedEnvelope: earned }
            : g
        ),
      },
    }));
  };

  const hostResetChapter3Guest = (guestIndex: number) => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const orderedProfiles = getOrderedGuestProfiles(prev.guestProfiles);
      const targetGuestId = orderedProfiles[guestIndex]?.guestId;
      const nextAnswered: Chapter3State['answeredQuestions'] = {};
      for (const [qIdStr, rec] of Object.entries(prev.chapter3.answeredQuestions)) {
        const matchesGuest = targetGuestId
          ? rec.guestId === targetGuestId || (!rec.guestId && rec.guestIndex === guestIndex)
          : rec.guestIndex === guestIndex;
        if (!matchesGuest) {
          nextAnswered[Number(qIdStr)] = rec;
        }
      }
      const nextPending = { ...(prev.chapter3.pendingTypedSubmissions || {}) };
      for (const [qIdStr, sub] of Object.entries(prev.chapter3.pendingTypedSubmissions || {})) {
        if (sub.guestIndex === guestIndex || (targetGuestId && sub.guestId === targetGuestId)) {
          delete nextPending[Number(qIdStr)];
        }
      }
      const nextChoicePending = { ...(prev.chapter3.pendingChoiceSubmissions || {}) };
      for (const [qIdStr, sub] of Object.entries(prev.chapter3.pendingChoiceSubmissions || {})) {
        if (sub.guestIndex === guestIndex || (targetGuestId && sub.guestId === targetGuestId)) {
          delete nextChoicePending[Number(qIdStr)];
        }
      }
      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          answeredQuestions: nextAnswered,
          pendingTypedSubmissions: nextPending,
          pendingChoiceSubmissions: nextChoicePending,
          guests: prev.chapter3.guests.map((g, idx) =>
            idx === guestIndex
              ? {
                  ...g,
                  attempts: 0,
                  correctCount: 0,
                  earnedEnvelope: false,
                  hostGrantedEnvelope: false,
                }
              : g
          ),
        },
      };
    });
  };

  const hostUnlockSixWordStage = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      chapter3: {
        ...prev.chapter3,
        sixWordUnlockedByHost: true,
        stage: 'envelopes-earned',
      },
    }));
  };

  const hostSetEnvelopeWordBySize = (size: 6 | 7 | 8, index: number, word: string) => {
    setState((prev) => {
      if (size === 7) {
        const next = [...(prev.chapter3.hostEnvelopeWords7 || DEFAULT_CH3_WORDS_7)];
        while (next.length < 7) next.push('');
        next[index] = word;
        return {
          ...prev,
          chapter3: {
            ...prev.chapter3,
            hostEnvelopeWords7: next,
          },
        };
      }
      if (size === 8) {
        const next = [...(prev.chapter3.hostEnvelopeWords8 || DEFAULT_CH3_WORDS_8)];
        while (next.length < 8) next.push('');
        next[index] = word;
        return {
          ...prev,
          chapter3: {
            ...prev.chapter3,
            hostEnvelopeWords8: next,
          },
        };
      }
      const next = [...(prev.chapter3.hostEnvelopeWords || DEFAULT_CH3_WORDS_6)];
      while (next.length < 6) next.push('');
      next[index] = word;
      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          hostEnvelopeWords: next,
        },
      };
    });
  };

  const hostSetTargetSentenceBySize = (size: 6 | 7 | 8, sentence: string) => {
    setState((prev) => ({
      ...prev,
      chapter3: {
        ...prev.chapter3,
        ...(size === 7
          ? { hostTargetSentence7: sentence }
          : size === 8
            ? { hostTargetSentence8: sentence }
            : { hostTargetSentence: sentence }),
      },
    }));
  };

  const hostSetSixEnvelopeWord = (index: number, word: string) => {
    hostSetEnvelopeWordBySize(6, index, word);
  };

  const hostSetSixWordTargetSentence = (sentence: string) => {
    hostSetTargetSentenceBySize(6, sentence);
  };

  const setChapter3GuestSlot = (index: number, word: string, bypassOwnership = false) => {
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const cfg = getChapter3Config(Math.max(activeIds.length, prev.chapter3.guests.length, 1), prev.chapter3);
      const n = cfg.totalEnvelopes;
      const basePersonal = prev.chapter3.arrangedTilesByGuest?.[localGuestId];
      const currentTiles =
        Array.isArray(basePersonal) && basePersonal.length === n
          ? [...basePersonal]
          : Array.isArray(prev.chapter3.guestArrangedTiles) &&
              prev.chapter3.guestArrangedTiles.length === n
            ? [...prev.chapter3.guestArrangedTiles]
            : cfg.effectiveWords.map((w, i) => ({ envelopeIndex: i, word: w }));

      const tile = currentTiles[index] || { envelopeIndex: index, word: '' };
      const owner = prev.chapter3.envelopeOwners?.[tile.envelopeIndex];
      if (!bypassOwnership && owner && owner.openedByGuestId !== localGuestId && !tile.word.trim()) {
        return prev;
      }

      currentTiles[index] = { ...tile, word };
      const nextSlots = currentTiles.map((t) => t.word);
      const prevSubStatus = prev.chapter3.submissionStatusByGuest?.[localGuestId] || 'none';

      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          guestArrangedSlots: nextSlots,
          guestArrangedTiles: currentTiles,
          arrangedTilesByGuest: {
            ...(prev.chapter3.arrangedTilesByGuest || {}),
            [localGuestId]: currentTiles,
          },
          submissionStatusByGuest: {
            ...(prev.chapter3.submissionStatusByGuest || {}),
            [localGuestId]: prevSubStatus === 'incorrect' ? 'none' : prevSubStatus,
          },
          submissionStatus:
            prev.chapter3.submissionStatus === 'incorrect'
              ? 'none'
              : prev.chapter3.submissionStatus,
        },
      };
    });
  };

  const swapChapter3GuestSlots = (indexA: number, indexB: number) => {
    archiveAudio.playTick();
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const cfg = getChapter3Config(Math.max(activeIds.length, prev.chapter3.guests.length, 1), prev.chapter3);
      const n = cfg.totalEnvelopes;
      const basePersonal = prev.chapter3.arrangedTilesByGuest?.[localGuestId];
      const currentTiles =
        Array.isArray(basePersonal) && basePersonal.length === n
          ? [...basePersonal]
          : Array.isArray(prev.chapter3.guestArrangedTiles) &&
              prev.chapter3.guestArrangedTiles.length === n
            ? [...prev.chapter3.guestArrangedTiles]
            : cfg.effectiveWords.map((w, i) => ({ envelopeIndex: i, word: w }));

      if (indexA < 0 || indexB < 0 || indexA >= n || indexB >= n) return prev;
      const tempTile = currentTiles[indexA];
      currentTiles[indexA] = currentTiles[indexB];
      currentTiles[indexB] = tempTile;
      const nextSlots = currentTiles.map((t) => t.word);
      const prevSubStatus = prev.chapter3.submissionStatusByGuest?.[localGuestId] || 'none';

      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          guestArrangedSlots: nextSlots,
          guestArrangedTiles: currentTiles,
          arrangedTilesByGuest: {
            ...(prev.chapter3.arrangedTilesByGuest || {}),
            [localGuestId]: currentTiles,
          },
          submissionStatusByGuest: {
            ...(prev.chapter3.submissionStatusByGuest || {}),
            [localGuestId]: prevSubStatus === 'incorrect' ? 'none' : prevSubStatus,
          },
          submissionStatus:
            prev.chapter3.submissionStatus === 'incorrect'
              ? 'none'
              : prev.chapter3.submissionStatus,
        },
      };
    });
  };

  const submitChapter3Arrangement = () => {
    setState((prev) => {
      const normalize = (str: string) =>
        str
          .trim()
          .replace(/[.!?]+$/g, '')
          .replace(/\s+/g, ' ')
          .toUpperCase();

      const activeIds = getActiveGuestIds(prev, localGuestId);
      const cfg = getChapter3Config(Math.max(activeIds.length, prev.chapter3.guests.length, 1), prev.chapter3);
      const personalTiles =
        prev.chapter3.arrangedTilesByGuest?.[localGuestId] || prev.chapter3.guestArrangedTiles;
      const targetRaw = cfg.targetSentence.trim();

      const proposed = normalize(personalTiles.map((t) => t.word).join(' '));
      const target = normalize(targetRaw);

      if (proposed === target) {
        const nextStatusMap = {
          ...(prev.chapter3.submissionStatusByGuest || {}),
          [localGuestId]: 'correct' as const,
        };
        const nextApprovedByMap = {
          ...(prev.chapter3.submissionApprovedByByGuest || {}),
          [localGuestId]: 'archive' as const,
        };
        const allGuestsCorrect = activeIds.every((id) => nextStatusMap[id] === 'correct');
        const overallApprovedBy: ApprovalSource = activeIds.some(
          (id) => nextApprovedByMap[id] === 'host'
        )
          ? 'host'
          : 'archive';
        archiveAudio.playChime();
        return {
          ...prev,
          sixWordSolved: allGuestsCorrect ? true : prev.sixWordSolved,
          chapter3: {
            ...prev.chapter3,
            stage: allGuestsCorrect ? 'restored' : prev.chapter3.stage,
            submissionStatusByGuest: nextStatusMap,
            submissionApprovedByByGuest: nextApprovedByMap,
            submissionStatus: allGuestsCorrect ? 'correct' : prev.chapter3.submissionStatus,
            submissionApprovedBy: allGuestsCorrect
              ? overallApprovedBy
              : prev.chapter3.submissionApprovedBy,
            restoredSentence: allGuestsCorrect ? targetRaw : prev.chapter3.restoredSentence,
          },
        };
      }

      archiveAudio.playLockClick();
      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          submissionStatusByGuest: {
            ...(prev.chapter3.submissionStatusByGuest || {}),
            [localGuestId]: 'incorrect',
          },
          submissionStatus: 'incorrect',
        },
      };
    });
  };

  const hostApproveChapter3Arrangement = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const cfg = getChapter3Config(Math.max(activeIds.length, prev.chapter3.guests.length, 1), prev.chapter3);
      const target =
        cfg.targetSentence.trim() ||
        prev.chapter3.guestArrangedSlots
          .map((w) => w.trim())
          .filter(Boolean)
          .join(' ');
      const nextStatusMap = { ...(prev.chapter3.submissionStatusByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter3.submissionApprovedByByGuest || {}) };
      activeIds.forEach((id) => {
        nextStatusMap[id] = 'correct';
        nextApprovedByMap[id] = source;
      });
      return {
        ...prev,
        sixWordSolved: true,
        chapter3: {
          ...prev.chapter3,
          stage: 'restored',
          submissionStatusByGuest: nextStatusMap,
          submissionApprovedByByGuest: nextApprovedByMap,
          submissionStatus: 'correct',
          submissionApprovedBy: source,
          restoredSentence: target,
        },
      };
    });
  };

  const hostRejectChapter3Arrangement = () => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const nextStatusMap = { ...(prev.chapter3.submissionStatusByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter3.submissionApprovedByByGuest || {}) };
      getActiveGuestIds(prev, localGuestId).forEach((id) => {
        nextStatusMap[id] = 'incorrect';
        delete nextApprovedByMap[id];
      });
      return {
        ...prev,
        chapter3: {
          ...prev.chapter3,
          stage: 'arrange',
          submissionStatusByGuest: nextStatusMap,
          submissionApprovedByByGuest: nextApprovedByMap,
          submissionStatus: 'incorrect',
          submissionApprovedBy: undefined,
        },
      };
    });
  };

  const hostRevealChapter3Sentence = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const cfg = getChapter3Config(Math.max(activeIds.length, prev.chapter3.guests.length, 1), prev.chapter3);
      const target =
        cfg.targetSentence.trim() || cfg.effectiveWords.join(' ');
      const wordsFromSentence = target ? target.split(/\s+/).slice(0, cfg.totalEnvelopes) : cfg.effectiveWords;
      const paddedSlots = Array.from({ length: cfg.totalEnvelopes }, (_, i) => wordsFromSentence[i] || '');
      const nextStatusMap = { ...(prev.chapter3.submissionStatusByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter3.submissionApprovedByByGuest || {}) };
      activeIds.forEach((id) => {
        nextStatusMap[id] = 'correct';
        nextApprovedByMap[id] = source;
      });
      return {
        ...prev,
        sixWordSolved: true,
        chapter3: {
          ...prev.chapter3,
          sixWordUnlockedByHost: true,
          stage: 'restored',
          submissionStatusByGuest: nextStatusMap,
          submissionApprovedByByGuest: nextApprovedByMap,
          submissionStatus: 'correct',
          submissionApprovedBy: source,
          guestArrangedSlots: paddedSlots,
          restoredSentence: target,
        },
      };
    });
  };

  const closeChapter3Examination = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      sixWordSolved: true,
      chapter3: {
        ...prev.chapter3,
        stage: 'complete',
        completed: true,
      },
      milestones: {
        ...prev.milestones,
        chapter3Completed: true,
      },
      unlockedChapters:
        prev.playMode === 'digital-hostless'
          ? { ...prev.unlockedChapters, 'final-cipher': true }
          : prev.unlockedChapters,
    }));
  };

  const resetChapter3 = () => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const baseCh3 = createInitialChapter3State();
      if (!resolved.isClassicPreset && resolved.quizQuestions.length > 0) {
        baseCh3.activeQuestionId = resolved.quizQuestions[0].id;
        baseCh3.revealedQuestionId = resolved.quizQuestions[0].id;
      }
      return {
        ...prev,
        sixWordSolved: false,
        chapter3: {
          ...baseCh3,
          // Preserve host-configured target words/sentence if already entered
          hostEnvelopeWords: prev.chapter3.hostEnvelopeWords,
          hostTargetSentence: prev.chapter3.hostTargetSentence,
          hostEnvelopeWords7: prev.chapter3.hostEnvelopeWords7,
          hostTargetSentence7: prev.chapter3.hostTargetSentence7,
          hostEnvelopeWords8: prev.chapter3.hostEnvelopeWords8,
          hostTargetSentence8: prev.chapter3.hostTargetSentence8,
        },
        milestones: {
          ...prev.milestones,
          chapter3Completed: false,
        },
      };
    });
  };

  // Chapter IV actions
  const openLostCatalogue = (forceByHost = false) => {
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextOpened = { ...(prev.chapter4.catalogueOpenedByGuest || {}) };
      if (forceByHost) {
        activeIds.forEach((id) => {
          nextOpened[id] = true;
        });
        archiveAudio.playChime();
        return {
          ...prev,
          chapter4: {
            ...prev.chapter4,
            catalogueOpenedByGuest: nextOpened,
            stage: 'catalogue',
          },
        };
      }
      nextOpened[localGuestId] = true;
      const allOpened = activeIds.every((id) => Boolean(nextOpened[id]));
      if (allOpened) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playPageTurn();
      }
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          catalogueOpenedByGuest: nextOpened,
          stage: allOpened ? 'catalogue' : prev.chapter4.stage,
        },
      };
    });
  };

  const setChapter4Stage = (stage: Chapter4Stage) => {
    archiveAudio.playPageTurn();
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        stage,
      },
    }));
  };

  const setChapter4CatalogueSelection = (symbolId: Chapter4SymbolId, bookTitle: string) => {
    archiveAudio.playTick();
    setState((prev) => {
      if (prev.chapter4.stage !== 'catalogue') return prev;
      const localStatus = prev.chapter4.catalogueStatusByGuest?.[localGuestId] || 'none';
      if (prev.chapter4.catalogueStatus === 'correct' || localStatus === 'correct') return prev;
      const currentByGuest = prev.chapter4.catalogueSelectionsByGuest?.[localGuestId] || {
        rose: '',
        creature: '',
        rabbit: '',
        'green-light': '',
      };
      const nextLocalSelections = {
        ...currentByGuest,
        [symbolId]: bookTitle,
      };
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          catalogueSelectionsByGuest: {
            ...(prev.chapter4.catalogueSelectionsByGuest || {}),
            [localGuestId]: nextLocalSelections,
          },
          catalogueStatusByGuest: {
            ...(prev.chapter4.catalogueStatusByGuest || {}),
            [localGuestId]: localStatus === 'incorrect' ? 'none' : localStatus,
          },
        },
      };
    });
  };

  const submitChapter4Catalogue = () => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'catalogue') return prev;
      const localStatus = prev.chapter4.catalogueStatusByGuest?.[localGuestId] || 'none';
      if (prev.chapter4.catalogueStatus === 'correct' || localStatus === 'correct') return prev;
      const resolved = resolveActiveMystery(prev);
      const localSelections = prev.chapter4.catalogueSelectionsByGuest?.[localGuestId] || {
        rose: '',
        creature: '',
        rabbit: '',
        'green-light': '',
      };
      const matchesKey = (['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]).every(
        (sym) => localSelections[sym] === resolved.chapter4CatalogueKey[sym]
      );
      if (matchesKey) {
        archiveAudio.playChime();
        const nextStatusMap = {
          ...(prev.chapter4.catalogueStatusByGuest || {}),
          [localGuestId]: 'correct' as const,
        };
        const nextApprovedByMap = {
          ...(prev.chapter4.catalogueApprovedByByGuest || {}),
          [localGuestId]: 'archive' as const,
        };
        const activeIds = getActiveGuestIds(prev, localGuestId);
        const allCorrect = activeIds.every((id) => nextStatusMap[id] === 'correct');
        const overallApprovedBy: ApprovalSource = activeIds.some(
          (id) => nextApprovedByMap[id] === 'host'
        )
          ? 'host'
          : 'archive';
        return {
          ...prev,
          chapter4: {
            ...prev.chapter4,
            catalogueStatusByGuest: nextStatusMap,
            catalogueApprovedByByGuest: nextApprovedByMap,
            catalogueSelections: allCorrect
              ? { ...resolved.chapter4CatalogueKey }
              : prev.chapter4.catalogueSelections,
            catalogueStatus: allCorrect ? 'correct' : prev.chapter4.catalogueStatus,
            catalogueApprovedBy: allCorrect
              ? overallApprovedBy
              : prev.chapter4.catalogueApprovedBy,
            stage: allCorrect ? 'catalogue-restored' : prev.chapter4.stage,
          },
        };
      }
      archiveAudio.playLockClick();
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          catalogueStatusByGuest: {
            ...(prev.chapter4.catalogueStatusByGuest || {}),
            [localGuestId]: 'incorrect',
          },
        },
      };
    });
  };

  const hostApproveChapter4Catalogue = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextStatusMap = { ...(prev.chapter4.catalogueStatusByGuest || {}) };
      const nextSelectionsMap = { ...(prev.chapter4.catalogueSelectionsByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter4.catalogueApprovedByByGuest || {}) };
      activeIds.forEach((id) => {
        nextStatusMap[id] = 'correct';
        nextSelectionsMap[id] = { ...resolved.chapter4CatalogueKey };
        nextApprovedByMap[id] = source;
      });
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          catalogueSelections: { ...resolved.chapter4CatalogueKey },
          catalogueStatus: 'correct',
          catalogueApprovedBy: source,
          catalogueSelectionsByGuest: nextSelectionsMap,
          catalogueStatusByGuest: nextStatusMap,
          catalogueApprovedByByGuest: nextApprovedByMap,
          stage: 'catalogue-restored',
        },
      };
    });
  };

  const hostRejectChapter4Catalogue = () => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const nextStatusMap = { ...(prev.chapter4.catalogueStatusByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter4.catalogueApprovedByByGuest || {}) };
      getActiveGuestIds(prev, localGuestId).forEach((id) => {
        if (nextStatusMap[id] !== 'correct') {
          nextStatusMap[id] = 'incorrect';
          delete nextApprovedByMap[id];
        }
      });
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          catalogueStatus: 'incorrect',
          catalogueApprovedBy: undefined,
          catalogueStatusByGuest: nextStatusMap,
          catalogueApprovedByByGuest: nextApprovedByMap,
          enteredChronologyByGuest: {},
          stage: 'catalogue',
        },
      };
    });
  };

  const continueToChronology = (forceByHost = false) => {
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextEntered = { ...(prev.chapter4.enteredChronologyByGuest || {}) };
      if (forceByHost === true) {
        activeIds.forEach((id) => {
          nextEntered[id] = true;
        });
        archiveAudio.playChime();
        return {
          ...prev,
          chapter4: {
            ...prev.chapter4,
            enteredChronologyByGuest: nextEntered,
            stage: 'chronology',
          },
        };
      }
      nextEntered[localGuestId] = true;
      const allEntered = activeIds.every((id) => Boolean(nextEntered[id]));
      if (allEntered) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playPageTurn();
      }
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          enteredChronologyByGuest: nextEntered,
          stage:
            allEntered && prev.chapter4.stage === 'catalogue-restored'
              ? 'chronology'
              : prev.chapter4.stage,
        },
      };
    });
  };

  const moveChapter4ChronologyBook = (index: number, direction: -1 | 1) => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'chronology') return prev;
      const localStatus = prev.chapter4.chronologyStatusByGuest?.[localGuestId] || 'none';
      if (prev.chapter4.chronologyStatus === 'correct' || localStatus === 'correct') return prev;
      const fallbackOrder = prev.chapter4.chronologyOrder?.length === 4
        ? [...prev.chapter4.chronologyOrder]
        : [...DEFAULT_CH4_CHRONOLOGY_ORDER];
      const currentOrder = prev.chapter4.chronologyOrderByGuest?.[localGuestId] || fallbackOrder;
      const target = index + direction;
      if (target < 0 || target >= currentOrder.length) return prev;
      archiveAudio.playTick();
      const next = [...currentOrder];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          chronologyOrderByGuest: {
            ...(prev.chapter4.chronologyOrderByGuest || {}),
            [localGuestId]: next,
          },
          chronologyStatusByGuest: {
            ...(prev.chapter4.chronologyStatusByGuest || {}),
            [localGuestId]: localStatus === 'incorrect' ? 'none' : localStatus,
          },
        },
      };
    });
  };

  const submitChapter4Chronology = () => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'chronology') return prev;
      const localStatus = prev.chapter4.chronologyStatusByGuest?.[localGuestId] || 'none';
      if (prev.chapter4.chronologyStatus === 'correct' || localStatus === 'correct') return prev;
      const resolved = resolveActiveMystery(prev);
      const fallbackOrder = prev.chapter4.chronologyOrder?.length === 4
        ? [...prev.chapter4.chronologyOrder]
        : [...DEFAULT_CH4_CHRONOLOGY_ORDER];
      const localOrder = prev.chapter4.chronologyOrderByGuest?.[localGuestId] || fallbackOrder;
      const matchesOrder = localOrder.every(
        (bookId, idx) => bookId === resolved.chapter4ChronologyOrderBookIds[idx]
      );
      if (matchesOrder) {
        archiveAudio.playChime();
        const nextStatusMap = {
          ...(prev.chapter4.chronologyStatusByGuest || {}),
          [localGuestId]: 'correct' as const,
        };
        const nextApprovedByMap = {
          ...(prev.chapter4.chronologyApprovedByByGuest || {}),
          [localGuestId]: 'archive' as const,
        };
        const activeIds = getActiveGuestIds(prev, localGuestId);
        const allGuestsCorrect = activeIds.every((id) => nextStatusMap[id] === 'correct');
        const overallApprovedBy: ApprovalSource = activeIds.some(
          (id) => nextApprovedByMap[id] === 'host'
        )
          ? 'host'
          : 'archive';
        return {
          ...prev,
          chapter4: {
            ...prev.chapter4,
            chronologyStatusByGuest: nextStatusMap,
            chronologyApprovedByByGuest: nextApprovedByMap,
            chronologyOrder: allGuestsCorrect
              ? [...resolved.chapter4ChronologyOrderBookIds]
              : prev.chapter4.chronologyOrder,
            chronologyStatus: allGuestsCorrect ? 'correct' : prev.chapter4.chronologyStatus,
            chronologyApprovedBy: allGuestsCorrect
              ? overallApprovedBy
              : prev.chapter4.chronologyApprovedBy,
            stage: allGuestsCorrect ? 'chronology-restored' : prev.chapter4.stage,
          },
        };
      }
      archiveAudio.playLockClick();
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          chronologyStatusByGuest: {
            ...(prev.chapter4.chronologyStatusByGuest || {}),
            [localGuestId]: 'incorrect',
          },
        },
      };
    });
  };

  const hostApproveChapter4Chronology = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextStatusMap = { ...(prev.chapter4.chronologyStatusByGuest || {}) };
      const nextOrderMap = { ...(prev.chapter4.chronologyOrderByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter4.chronologyApprovedByByGuest || {}) };
      activeIds.forEach((id) => {
        nextStatusMap[id] = 'correct';
        nextOrderMap[id] = [...resolved.chapter4ChronologyOrderBookIds];
        nextApprovedByMap[id] = source;
      });
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          chronologyOrder: [...resolved.chapter4ChronologyOrderBookIds],
          chronologyStatus: 'correct',
          chronologyApprovedBy: source,
          chronologyOrderByGuest: nextOrderMap,
          chronologyStatusByGuest: nextStatusMap,
          chronologyApprovedByByGuest: nextApprovedByMap,
          stage: 'chronology-restored',
        },
      };
    });
  };

  const hostRejectChapter4Chronology = () => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const nextStatusMap = { ...(prev.chapter4.chronologyStatusByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter4.chronologyApprovedByByGuest || {}) };
      getActiveGuestIds(prev, localGuestId).forEach((id) => {
        if (nextStatusMap[id] !== 'correct') {
          nextStatusMap[id] = 'incorrect';
          delete nextApprovedByMap[id];
        }
      });
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          chronologyStatus: 'incorrect',
          chronologyApprovedBy: undefined,
          chronologyStatusByGuest: nextStatusMap,
          chronologyApprovedByByGuest: nextApprovedByMap,
          enteredIndexByGuest: {},
          stage: 'chronology',
        },
      };
    });
  };

  const continueToBookCodes = (forceByHost = false) => {
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextEntered = { ...(prev.chapter4.enteredIndexByGuest || {}) };
      if (forceByHost === true) {
        activeIds.forEach((id) => {
          nextEntered[id] = true;
        });
        archiveAudio.playChime();
        return {
          ...prev,
          chapter4: {
            ...prev.chapter4,
            enteredIndexByGuest: nextEntered,
            codesUnlockedByHost: true,
            stage: 'codes',
          },
        };
      }
      nextEntered[localGuestId] = true;
      const allEntered = activeIds.every((id) => Boolean(nextEntered[id]));
      if (allEntered) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playPageTurn();
      }
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          enteredIndexByGuest: nextEntered,
          codesUnlockedByHost: true,
          stage:
            allEntered && prev.chapter4.stage === 'chronology-restored'
              ? 'codes'
              : prev.chapter4.stage,
        },
      };
    });
  };

  const hostToggleChapter4CodesUnlocked = (unlocked: boolean) => {
    if (unlocked) archiveAudio.playChime();
    else archiveAudio.playLockClick();
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        codesUnlockedByHost: unlocked,
      },
    }));
  };

  const hostToggleChapter4ApprovalMode = (requireApproval: boolean) => {
    archiveAudio.playTick();
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        requireHostApprovalForIndex: requireApproval,
      },
    }));
  };

  const hostUpdateChapter4CodeConfig = (
    symbolId: Chapter4SymbolId,
    patch: Partial<Chapter4CodeConfig>
  ) => {
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        codeConfigs: {
          ...prev.chapter4.codeConfigs,
          [symbolId]: {
            ...prev.chapter4.codeConfigs[symbolId],
            ...patch,
          },
        },
      },
    }));
  };

  const hostUpdateChapter4RiddleConfig = (
    symbolId: Chapter4SymbolId,
    riddleIndex: 0 | 1 | 2,
    patch: Partial<Chapter4RiddleConfig>
  ) => {
    setState((prev) => {
      const current = prev.chapter4.codeConfigs[symbolId];
      const nextRiddles = [...current.riddles] as [
        Chapter4RiddleConfig,
        Chapter4RiddleConfig,
        Chapter4RiddleConfig,
      ];
      nextRiddles[riddleIndex] = { ...nextRiddles[riddleIndex], ...patch };

      const coordPatch: Partial<Chapter4CodeConfig> = { riddles: nextRiddles };
      if (typeof patch.expectedAnswer === 'number' && !Number.isNaN(patch.expectedAnswer)) {
        const cleanNum = Math.max(1, Math.floor(patch.expectedAnswer));
        if (riddleIndex === 0) coordPatch.archivePage = cleanNum;
        if (riddleIndex === 1) coordPatch.line = cleanNum;
        if (riddleIndex === 2) coordPatch.word = cleanNum;
      }

      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          codeConfigs: {
            ...prev.chapter4.codeConfigs,
            [symbolId]: {
              ...current,
              ...coordPatch,
            },
          },
        },
      };
    });
  };

  const claimChapter4Scribe = (guestId?: string, guestName?: string) => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'codes' && prev.chapter4.stage !== 'final-message') {
        return prev;
      }
      archiveAudio.playTick();
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          activeScribeGuestId: guestId || localGuestId,
          activeScribeName:
            guestName ||
            (guestId ? prev.guestProfiles?.[guestId]?.name : localGuestName) ||
            'Investigator',
        },
      };
    });
  };

  const setChapter4RiddleInput = (
    symbolId: Chapter4SymbolId,
    riddleIndex: 0 | 1 | 2,
    value: string
  ) => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'codes') return prev;
      if (
        prev.chapter4.activeScribeGuestId &&
        prev.chapter4.activeScribeGuestId !== localGuestId
      ) {
        return prev;
      }
      const nextSubs = [...prev.chapter4.riddleSubmissions[symbolId]] as [
        Chapter4RiddleSubmission,
        Chapter4RiddleSubmission,
        Chapter4RiddleSubmission,
      ];
      if (nextSubs[riddleIndex].status === 'correct') return prev;
      nextSubs[riddleIndex] = {
        enteredValue: value,
        status: nextSubs[riddleIndex].status === 'incorrect' ? 'none' : nextSubs[riddleIndex].status,
      };
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          activeScribeGuestId: prev.chapter4.activeScribeGuestId || localGuestId,
          activeScribeName: prev.chapter4.activeScribeName || localGuestName || 'Investigator',
          riddleSubmissions: {
            ...prev.chapter4.riddleSubmissions,
            [symbolId]: nextSubs,
          },
        },
      };
    });
  };

  const submitChapter4Riddle = (symbolId: Chapter4SymbolId, riddleIndex: 0 | 1 | 2) => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'codes') return prev;
      if (
        prev.chapter4.activeScribeGuestId &&
        prev.chapter4.activeScribeGuestId !== localGuestId
      ) {
        return prev;
      }
      const currentSub = prev.chapter4.riddleSubmissions[symbolId][riddleIndex];
      if (currentSub.status === 'correct') return prev;
      const rawVal = currentSub.enteredValue.trim();
      if (!rawVal) return prev;

      const parsedNum = Number(rawVal);
      const cfg = prev.chapter4.codeConfigs[symbolId];
      const expectedNum = cfg.riddles[riddleIndex].expectedAnswer;
      const physicalVal =
        riddleIndex === 0 ? cfg.archivePage : riddleIndex === 1 ? cfg.line : cfg.word;
      const digitalVal =
        riddleIndex === 0 ? cfg.digitalPage : riddleIndex === 1 ? cfg.digitalLine : cfg.digitalWord;
      const isExact =
        Number.isFinite(parsedNum) &&
        (parsedNum === expectedNum || parsedNum === physicalVal || parsedNum === digitalVal);

      const effectiveRequireApproval =
        prev.playMode !== 'digital-hostless' && prev.chapter4.requireHostApprovalForIndex;
      const nextStatus: Chapter4RiddleSubmission['status'] = isExact
        ? 'correct'
        : effectiveRequireApproval
          ? 'submitted'
          : 'incorrect';

      if (nextStatus === 'correct') archiveAudio.playChime();
      else if (nextStatus === 'incorrect') archiveAudio.playLockClick();
      else archiveAudio.playPageTurn();

      const nextSubs = [...prev.chapter4.riddleSubmissions[symbolId]] as [
        Chapter4RiddleSubmission,
        Chapter4RiddleSubmission,
        Chapter4RiddleSubmission,
      ];
      nextSubs[riddleIndex] = {
        ...currentSub,
        status: nextStatus,
        approvedBy: nextStatus === 'correct' ? 'archive' : undefined,
      };

      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          riddleSubmissions: {
            ...prev.chapter4.riddleSubmissions,
            [symbolId]: nextSubs,
          },
        },
      };
    });
  };

  const hostApproveChapter4Riddle = (symbolId: Chapter4SymbolId, riddleIndex: 0 | 1 | 2) => {
    archiveAudio.playChime();
    setState((prev) => {
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const nextSubs = [...prev.chapter4.riddleSubmissions[symbolId]] as [
        Chapter4RiddleSubmission,
        Chapter4RiddleSubmission,
        Chapter4RiddleSubmission,
      ];
      const expectedAnswer = prev.chapter4.codeConfigs[symbolId].riddles[riddleIndex].expectedAnswer;
      nextSubs[riddleIndex] = {
        enteredValue: nextSubs[riddleIndex].enteredValue.trim() || String(expectedAnswer),
        status: 'correct',
        approvedBy: source,
      };
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          riddleSubmissions: {
            ...prev.chapter4.riddleSubmissions,
            [symbolId]: nextSubs,
          },
        },
      };
    });
  };

  const hostRejectChapter4Riddle = (symbolId: Chapter4SymbolId, riddleIndex: 0 | 1 | 2) => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const nextSubs = [...prev.chapter4.riddleSubmissions[symbolId]] as [
        Chapter4RiddleSubmission,
        Chapter4RiddleSubmission,
        Chapter4RiddleSubmission,
      ];
      nextSubs[riddleIndex] = {
        ...nextSubs[riddleIndex],
        status: 'incorrect',
        approvedBy: undefined,
      };
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          riddleSubmissions: {
            ...prev.chapter4.riddleSubmissions,
            [symbolId]: nextSubs,
          },
        },
      };
    });
  };

  const hostApproveAllMatchingChapter4Riddles = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const nextMap = { ...prev.chapter4.riddleSubmissions };
      (['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]).forEach((sym) => {
        const subs = [...nextMap[sym]] as [
          Chapter4RiddleSubmission,
          Chapter4RiddleSubmission,
          Chapter4RiddleSubmission,
        ];
        ([0, 1, 2] as const).forEach((idx) => {
          const val = subs[idx].enteredValue.trim();
          const expected = prev.chapter4.codeConfigs[sym].riddles[idx].expectedAnswer;
          if (val && Number(val) === expected) {
            subs[idx] = {
              ...subs[idx],
              status: 'correct',
              approvedBy: subs[idx].status === 'correct' ? subs[idx].approvedBy || 'archive' : source,
            };
          } else if (val && subs[idx].status === 'submitted') {
            subs[idx] = { ...subs[idx], status: 'incorrect', approvedBy: undefined };
          }
        });
        nextMap[sym] = subs;
      });
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          riddleSubmissions: nextMap,
        },
      };
    });
  };

  const moveChapter4RuleFragment = (index: number, direction: -1 | 1) => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'codes') return prev;
      const localStatus = prev.chapter4.ruleStatusByGuest?.[localGuestId] || 'none';
      if (prev.chapter4.ruleStatus === 'correct' || localStatus === 'correct') return prev;
      const currentOrder = prev.chapter4.ruleOrderByGuest?.[localGuestId] || [
        ...DEFAULT_CH4_RULE_ORDER,
      ];
      const target = index + direction;
      if (target < 0 || target >= currentOrder.length) return prev;
      archiveAudio.playTick();
      const next = [...currentOrder];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          ruleOrderByGuest: {
            ...(prev.chapter4.ruleOrderByGuest || {}),
            [localGuestId]: next,
          },
          ruleStatusByGuest: {
            ...(prev.chapter4.ruleStatusByGuest || {}),
            [localGuestId]: localStatus === 'incorrect' ? 'none' : localStatus,
          },
        },
      };
    });
  };

  const swapChapter4RuleFragments = (indexA: number, indexB: number) => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'codes') return prev;
      const localStatus = prev.chapter4.ruleStatusByGuest?.[localGuestId] || 'none';
      if (prev.chapter4.ruleStatus === 'correct' || localStatus === 'correct') return prev;
      archiveAudio.playTick();
      const currentOrder = prev.chapter4.ruleOrderByGuest?.[localGuestId] || [
        ...DEFAULT_CH4_RULE_ORDER,
      ];
      const next = [...currentOrder];
      const temp = next[indexA];
      next[indexA] = next[indexB];
      next[indexB] = temp;
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          ruleOrderByGuest: {
            ...(prev.chapter4.ruleOrderByGuest || {}),
            [localGuestId]: next,
          },
          ruleStatusByGuest: {
            ...(prev.chapter4.ruleStatusByGuest || {}),
            [localGuestId]: localStatus === 'incorrect' ? 'none' : localStatus,
          },
        },
      };
    });
  };

  const submitChapter4Rule = () => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'codes') return prev;
      const localStatus = prev.chapter4.ruleStatusByGuest?.[localGuestId] || 'none';
      if (prev.chapter4.ruleStatus === 'correct' || localStatus === 'correct') return prev;
      const resolved = resolveActiveMystery(prev);
      const localOrder =
        prev.chapter4.ruleOrderByGuest?.[localGuestId] || [...DEFAULT_CH4_RULE_ORDER];
      const matchesRule = localOrder.every(
        (sym, idx) => sym === resolved.chapter4RuleOrderSymbols[idx]
      );
      if (matchesRule) {
        archiveAudio.playChime();
        const nextStatusMap = {
          ...(prev.chapter4.ruleStatusByGuest || {}),
          [localGuestId]: 'correct' as const,
        };
        const nextApprovedByMap = {
          ...(prev.chapter4.ruleApprovedByByGuest || {}),
          [localGuestId]: 'archive' as const,
        };
        const activeIds = getActiveGuestIds(prev, localGuestId);
        const allGuestsCorrect = activeIds.every((id) => nextStatusMap[id] === 'correct');
        const overallApprovedBy: ApprovalSource = activeIds.some(
          (id) => nextApprovedByMap[id] === 'host'
        )
          ? 'host'
          : 'archive';
        return {
          ...prev,
          chapter4: {
            ...prev.chapter4,
            ruleStatusByGuest: nextStatusMap,
            ruleApprovedByByGuest: nextApprovedByMap,
            ruleOrder: allGuestsCorrect ? [...resolved.chapter4RuleOrderSymbols] : prev.chapter4.ruleOrder,
            ruleStatus: allGuestsCorrect ? 'correct' : prev.chapter4.ruleStatus,
            ruleApprovedBy: allGuestsCorrect
              ? overallApprovedBy
              : prev.chapter4.ruleApprovedBy,
          },
        };
      }
      if (prev.playMode !== 'digital-hostless' && prev.chapter4.requireHostApprovalForIndex) {
        archiveAudio.playPageTurn();
        return {
          ...prev,
          chapter4: {
            ...prev.chapter4,
            ruleStatus: 'submitted',
            ruleStatusByGuest: {
              ...(prev.chapter4.ruleStatusByGuest || {}),
              [localGuestId]: 'submitted',
            },
          },
        };
      }
      archiveAudio.playLockClick();
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          ruleStatusByGuest: {
            ...(prev.chapter4.ruleStatusByGuest || {}),
            [localGuestId]: 'incorrect',
          },
        },
      };
    });
  };

  const hostApproveChapter4Rule = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextStatusMap = { ...(prev.chapter4.ruleStatusByGuest || {}) };
      const nextOrderMap = { ...(prev.chapter4.ruleOrderByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter4.ruleApprovedByByGuest || {}) };
      activeIds.forEach((id) => {
        nextStatusMap[id] = 'correct';
        nextOrderMap[id] = [...resolved.chapter4RuleOrderSymbols];
        nextApprovedByMap[id] = source;
      });
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          ruleOrder: [...resolved.chapter4RuleOrderSymbols],
          ruleStatus: 'correct',
          ruleApprovedBy: source,
          ruleOrderByGuest: nextOrderMap,
          ruleStatusByGuest: nextStatusMap,
          ruleApprovedByByGuest: nextApprovedByMap,
        },
      };
    });
  };

  const hostRejectChapter4Rule = () => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const nextStatusMap = { ...(prev.chapter4.ruleStatusByGuest || {}) };
      const nextApprovedByMap = { ...(prev.chapter4.ruleApprovedByByGuest || {}) };
      getActiveGuestIds(prev, localGuestId).forEach((id) => {
        if (nextStatusMap[id] !== 'correct') {
          nextStatusMap[id] = 'incorrect';
          delete nextApprovedByMap[id];
        }
      });
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          ruleStatus: 'incorrect',
          ruleApprovedBy: undefined,
          ruleStatusByGuest: nextStatusMap,
          ruleApprovedByByGuest: nextApprovedByMap,
        },
      };
    });
  };

  const setChapter4SubmittedWord = (symbolId: Chapter4SymbolId, word: string) => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'codes') return prev;
      if (
        prev.chapter4.activeScribeGuestId &&
        prev.chapter4.activeScribeGuestId !== localGuestId
      ) {
        return prev;
      }
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          activeScribeGuestId: prev.chapter4.activeScribeGuestId || localGuestId,
          activeScribeName: prev.chapter4.activeScribeName || localGuestName || 'Investigator',
          wordSubmissions: {
            ...prev.chapter4.wordSubmissions,
            [symbolId]: {
              enteredWord: word,
              status:
                prev.chapter4.wordSubmissions[symbolId].status === 'incorrect'
                  ? 'none'
                  : prev.chapter4.wordSubmissions[symbolId].status,
            },
          },
        },
      };
    });
  };

  const submitChapter4Word = (symbolId: Chapter4SymbolId) => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'codes') return prev;
      if (
        prev.chapter4.activeScribeGuestId &&
        prev.chapter4.activeScribeGuestId !== localGuestId
      ) {
        return prev;
      }
      const expected = prev.chapter4.codeConfigs[symbolId].expectedWord.trim().toUpperCase();
      const entered = prev.chapter4.wordSubmissions[symbolId].enteredWord.trim().toUpperCase();
      if (!entered) return prev;
      const isCorrect = expected.length > 0 && entered === expected;
      const effectiveRequireApproval =
        prev.playMode !== 'digital-hostless' && prev.chapter4.requireHostApprovalForIndex;
      const nextStatus: 'correct' | 'incorrect' | 'submitted' = isCorrect
        ? 'correct'
        : effectiveRequireApproval
          ? 'submitted'
          : 'incorrect';

      if (nextStatus === 'correct') archiveAudio.playChime();
      else if (nextStatus === 'incorrect') archiveAudio.playLockClick();
      else archiveAudio.playPageTurn();

      const nextSubmissions = {
        ...prev.chapter4.wordSubmissions,
        [symbolId]: {
          ...prev.chapter4.wordSubmissions[symbolId],
          status: nextStatus,
          approvedBy: nextStatus === 'correct' ? ('archive' as const) : undefined,
        },
      };
      const allFourCorrect = (['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]).every(
        (sym) => nextSubmissions[sym].status === 'correct'
      );
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          wordSubmissions: nextSubmissions,
          stage: allFourCorrect ? 'words-recovered' : prev.chapter4.stage,
        },
      };
    });
  };

  const submitAllChapter4Words = () => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'codes') return prev;
      if (
        prev.chapter4.activeScribeGuestId &&
        prev.chapter4.activeScribeGuestId !== localGuestId
      ) {
        return prev;
      }
      const nextSubmissions = { ...prev.chapter4.wordSubmissions };
      const effectiveRequireApproval =
        prev.playMode !== 'digital-hostless' && prev.chapter4.requireHostApprovalForIndex;
      (['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]).forEach((sym) => {
        if (nextSubmissions[sym].status === 'correct') return;
        const expected = prev.chapter4.codeConfigs[sym].expectedWord.trim().toUpperCase();
        const entered = nextSubmissions[sym].enteredWord.trim().toUpperCase();
        if (entered.length > 0) {
          const isExact = expected.length > 0 && entered === expected;
          const nextStatus = isExact
            ? 'correct'
            : effectiveRequireApproval
              ? 'submitted'
              : 'incorrect';
          nextSubmissions[sym] = {
            ...nextSubmissions[sym],
            status: nextStatus,
            approvedBy: nextStatus === 'correct' ? 'archive' : undefined,
          };
        }
      });
      const allFourCorrect = (['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]).every(
        (sym) => nextSubmissions[sym].status === 'correct'
      );
      if (allFourCorrect) archiveAudio.playChime();
      else archiveAudio.playPageTurn();
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          wordSubmissions: nextSubmissions,
          stage: allFourCorrect ? 'words-recovered' : prev.chapter4.stage,
        },
      };
    });
  };

  const hostApproveChapter4Word = (symbolId: Chapter4SymbolId) => {
    archiveAudio.playChime();
    setState((prev) => {
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const nextSubmissions = {
        ...prev.chapter4.wordSubmissions,
        [symbolId]: {
          ...prev.chapter4.wordSubmissions[symbolId],
          enteredWord:
            prev.chapter4.wordSubmissions[symbolId].enteredWord.trim() ||
            prev.chapter4.codeConfigs[symbolId].expectedWord,
          status: 'correct' as const,
          approvedBy: source,
        },
      };
      const allFourCorrect = (['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]).every(
        (sym) => nextSubmissions[sym].status === 'correct'
      );
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          wordSubmissions: nextSubmissions,
          stage: allFourCorrect ? 'words-recovered' : prev.chapter4.stage,
        },
      };
    });
  };

  const hostRejectChapter4Word = (symbolId: Chapter4SymbolId) => {
    archiveAudio.playLockClick();
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        wordSubmissions: {
          ...prev.chapter4.wordSubmissions,
          [symbolId]: {
            ...prev.chapter4.wordSubmissions[symbolId],
            status: 'incorrect',
            approvedBy: undefined,
          },
        },
        enteredFinalMessageByGuest:
          prev.chapter4.stage === 'words-recovered'
            ? {}
            : prev.chapter4.enteredFinalMessageByGuest,
        stage: prev.chapter4.stage === 'words-recovered' ? 'codes' : prev.chapter4.stage,
      },
    }));
  };

  const hostApproveAllMatchingChapter4Words = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const nextSubmissions = { ...prev.chapter4.wordSubmissions };
      (['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]).forEach((sym) => {
        const expected = prev.chapter4.codeConfigs[sym].expectedWord.trim().toUpperCase();
        const entered = nextSubmissions[sym].enteredWord.trim().toUpperCase();
        if (entered === expected && expected.length > 0) {
          nextSubmissions[sym] = {
            ...nextSubmissions[sym],
            status: 'correct',
            approvedBy:
              nextSubmissions[sym].status === 'correct'
                ? nextSubmissions[sym].approvedBy || 'archive'
                : source,
          };
        } else if (nextSubmissions[sym].enteredWord.trim().length > 0) {
          nextSubmissions[sym] = {
            ...nextSubmissions[sym],
            status: 'incorrect',
            approvedBy: undefined,
          };
        }
      });
      const allFourCorrect = (['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]).every(
        (sym) => nextSubmissions[sym].status === 'correct'
      );
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          wordSubmissions: nextSubmissions,
          stage: allFourCorrect ? 'words-recovered' : prev.chapter4.stage,
        },
      };
    });
  };

  const proceedToFinalMessage = (forceByHost = false) => {
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextEntered = { ...(prev.chapter4.enteredFinalMessageByGuest || {}) };
      if (forceByHost === true) {
        activeIds.forEach((id) => {
          nextEntered[id] = true;
        });
        archiveAudio.playChime();
        return {
          ...prev,
          chapter4: {
            ...prev.chapter4,
            enteredFinalMessageByGuest: nextEntered,
            stage: 'final-message',
          },
        };
      }
      nextEntered[localGuestId] = true;
      const allEntered = activeIds.every((id) => Boolean(nextEntered[id]));
      if (allEntered) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playPageTurn();
      }
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          enteredFinalMessageByGuest: nextEntered,
          stage:
            allEntered && prev.chapter4.stage === 'words-recovered'
              ? 'final-message'
              : prev.chapter4.stage,
        },
      };
    });
  };

  const moveChapter4WordTile = (index: number, direction: -1 | 1) => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'final-message') return prev;
      if (
        prev.chapter4.activeScribeGuestId &&
        prev.chapter4.activeScribeGuestId !== localGuestId
      ) {
        return prev;
      }
      const target = index + direction;
      if (target < 0 || target >= prev.chapter4.finalWordTiles.length) return prev;
      archiveAudio.playTick();
      const next = [...prev.chapter4.finalWordTiles];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          activeScribeGuestId: prev.chapter4.activeScribeGuestId || localGuestId,
          activeScribeName: prev.chapter4.activeScribeName || localGuestName || 'Investigator',
          finalWordTiles: next,
          finalMessageStatus:
            prev.chapter4.finalMessageStatus === 'incorrect'
              ? 'none'
              : prev.chapter4.finalMessageStatus,
        },
      };
    });
  };

  const swapChapter4WordTiles = (indexA: number, indexB: number) => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'final-message') return prev;
      if (
        prev.chapter4.activeScribeGuestId &&
        prev.chapter4.activeScribeGuestId !== localGuestId
      ) {
        return prev;
      }
      archiveAudio.playTick();
      const next = [...prev.chapter4.finalWordTiles];
      const temp = next[indexA];
      next[indexA] = next[indexB];
      next[indexB] = temp;
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          activeScribeGuestId: prev.chapter4.activeScribeGuestId || localGuestId,
          activeScribeName: prev.chapter4.activeScribeName || localGuestName || 'Investigator',
          finalWordTiles: next,
          finalMessageStatus:
            prev.chapter4.finalMessageStatus === 'incorrect'
              ? 'none'
              : prev.chapter4.finalMessageStatus,
        },
      };
    });
  };

  const submitChapter4FinalMessage = () => {
    setState((prev) => {
      if (prev.chapter4.stage !== 'final-message') return prev;
      if (
        prev.chapter4.activeScribeGuestId &&
        prev.chapter4.activeScribeGuestId !== localGuestId
      ) {
        return prev;
      }
      const resolved = resolveActiveMystery(prev);
      const matchesSymbols = prev.chapter4.finalWordTiles.every(
        (sym, idx) => sym === resolved.chapter4FinalTargetSymbolOrder[idx]
      );
      const assembled = prev.chapter4.finalWordTiles
        .map((sym) =>
          (
            prev.chapter4.wordSubmissions[sym].enteredWord.trim() ||
            prev.chapter4.codeConfigs[sym].expectedWord.trim()
          ).toUpperCase()
        )
        .join(' ');
      const target = resolved.chapter4FinalMessageTarget
        .replace(/[.!?]+$/g, '')
        .trim()
        .toUpperCase();
      if (matchesSymbols || assembled === target) {
        archiveAudio.playChime();
        return {
          ...prev,
          finalCipherSolved: true,
          chapter4: {
            ...prev.chapter4,
            finalMessageStatus: 'correct',
            finalMessageApprovedBy: 'archive',
            stage: 'message-deciphered',
          },
        };
      }
      archiveAudio.playLockClick();
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          finalMessageStatus: 'incorrect',
        },
      };
    });
  };

  const hostApproveChapter4FinalMessage = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      return {
        ...prev,
        finalCipherSolved: true,
        chapter4: {
          ...prev.chapter4,
          finalWordTiles: [...resolved.chapter4FinalTargetSymbolOrder],
          finalMessageStatus: 'correct',
          finalMessageApprovedBy:
            prev.playMode !== 'digital-hostless' ? 'host' : 'archive',
          stage: 'message-deciphered',
        },
      };
    });
  };

  const hostRejectChapter4FinalMessage = () => {
    archiveAudio.playLockClick();
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        finalMessageStatus: 'incorrect',
        finalMessageApprovedBy: undefined,
        enteredSearchingClockByGuest: {},
        stage: 'final-message',
      },
    }));
  };

  const acknowledgeFinalMessageFound = (forceByHost = false) => {
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextEntered = { ...(prev.chapter4.enteredSearchingClockByGuest || {}) };
      if (forceByHost === true) {
        activeIds.forEach((id) => {
          nextEntered[id] = true;
        });
        archiveAudio.playChime();
        return {
          ...prev,
          chapter4: {
            ...prev.chapter4,
            enteredSearchingClockByGuest: nextEntered,
            stage: 'searching-clock',
          },
        };
      }
      nextEntered[localGuestId] = true;
      const allEntered = activeIds.every((id) => Boolean(nextEntered[id]));
      if (allEntered) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playPageTurn();
      }
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          enteredSearchingClockByGuest: nextEntered,
          stage:
            allEntered && prev.chapter4.stage === 'message-deciphered'
              ? 'searching-clock'
              : prev.chapter4.stage,
        },
      };
    });
  };

  const hostMarkEnvelopeRecovered = (fromGuest = false) => {
    setState((prev) => {
      if (fromGuest === true && prev.chapter4.stage !== 'searching-clock') return prev;
      archiveAudio.playChime();
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          envelopeRecoveredByHost: true,
          stage: 'envelope-recovered',
        },
      };
    });
  };

  const hostUnlockAliceLetter = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        envelopeRecoveredByHost: true,
        letterUnlockedByHost: true,
        stage: 'letter',
      },
    }));
  };

  const openAliceLetterForSelf = () => {
    archiveAudio.playPageTurn();
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        letterOpenedByGuest: {
          ...(prev.chapter4.letterOpenedByGuest || {}),
          [localGuestId]: true,
        },
      },
    }));
  };

  const hostUnlockMysteryExplanation = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        envelopeRecoveredByHost: true,
        letterUnlockedByHost: true,
        explanationUnlockedByHost: true,
        stage: 'explanation',
      },
    }));
  };

  const hostToggleClosingWords = (unlocked: boolean) => {
    if (unlocked) archiveAudio.playChime();
    else archiveAudio.playLockClick();
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        closingWordsUnlockedByHost: unlocked,
      },
    }));
  };

  const hostToggleTimeSecret = (unlocked: boolean) => {
    if (unlocked) archiveAudio.playChime();
    else archiveAudio.playLockClick();
    setState((prev) => ({
      ...prev,
      chapter4: {
        ...prev.chapter4,
        timeSecretUnlockedByHost: unlocked,
      },
    }));
  };

  const requestTimeSecretForSelf = () => {
    setState((prev) => {
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const nextReq = {
        ...(prev.chapter4.timeSecretRequestsByGuest || {}),
        [localGuestId]: true,
      };
      const allRequested = activeIds.every((id) => Boolean(nextReq[id]));
      if (allRequested) {
        archiveAudio.playChime();
      } else {
        archiveAudio.playPageTurn();
      }
      return {
        ...prev,
        chapter4: {
          ...prev.chapter4,
          timeSecretRequestsByGuest: nextReq,
          timeSecretUnlockedByHost: allRequested
            ? true
            : prev.chapter4.timeSecretUnlockedByHost,
        },
      };
    });
  };

  const closeTheArchiveChapter4 = () => {
    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      finalCipherSolved: true,
      chapter4: {
        ...prev.chapter4,
        completed: true,
        stage: 'complete',
      },
      milestones: {
        ...prev.milestones,
        chapter4Completed: true,
      },
      unlockedChapters:
        prev.playMode === 'digital-hostless'
          ? { ...prev.unlockedChapters, epilogue: true }
          : prev.unlockedChapters,
    }));
  };

  const resetChapter4 = () => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const baseCh4 = createInitialChapter4State();
      if (!resolved.isClassicPreset) {
        baseCh4.chronologyOrder = [...resolved.selectedStoryIds];
      }
      return {
        ...prev,
        finalCipherSolved: false,
        chapter4: {
          ...baseCh4,
          // Preserve custom host riddles, coordinates, fragments & inserts if edited
          codeConfigs: prev.chapter4.codeConfigs,
          requireHostApprovalForIndex: prev.chapter4.requireHostApprovalForIndex,
        },
        milestones: {
          ...prev.milestones,
          chapter4Completed: false,
        },
      };
    });
  };

  const toggleMilestone = (
    key:
      | 'disappearanceCompleted'
      | 'starterServed'
      | 'chapter1Completed'
      | 'chapter2Completed'
      | 'risottoServed'
      | 'chapter3Completed'
      | 'dessertServed'
      | 'chapter4Completed'
  ) => {
    archiveAudio.playTick();
    setState((prev) => {
      const nextVal = !prev.milestones[key];
      const nextCourseGrades = { ...prev.courseGrades };
      const nextCourseSubs = { ...prev.courseSubmissions };
      let nextIncidentMap = prev.incidentConfirmedByGuest;
      if (!nextVal) {
        if (key === 'disappearanceCompleted') {
          nextIncidentMap = {};
        }
        if (key === 'starterServed') {
          nextCourseGrades.starter = '';
          nextCourseSubs.starter = {};
        }
        if (key === 'risottoServed') {
          nextCourseGrades.risotto = '';
          nextCourseSubs.risotto = {};
        }
        if (key === 'dessertServed') {
          nextCourseGrades.dessert = '';
          nextCourseSubs.dessert = {};
        }
      }
      return {
        ...prev,
        incidentConfirmedByGuest: nextIncidentMap,
        milestones: {
          ...prev.milestones,
          [key]: nextVal,
        },
        courseGrades: nextCourseGrades,
        courseSubmissions: nextCourseSubs,
      };
    });
  };

  const confirmDisappearanceCheckpoint = () => {
    setState((prev) => {
      const nextMap = {
        ...(prev.incidentConfirmedByGuest || {}),
        [localGuestId]: true,
      };
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const allConfirmed = activeIds.every((id) => Boolean(nextMap[id]));
      if (allConfirmed) archiveAudio.playChime();
      else archiveAudio.playPageTurn();
      return {
        ...prev,
        incidentConfirmedByGuest: nextMap,
        milestones: {
          ...prev.milestones,
          disappearanceCompleted: allConfirmed,
        },
      };
    });
  };

  const recordCourseCheckpoint = (
    course: CourseKey,
    milestoneKey: 'starterServed' | 'risottoServed' | 'dessertServed',
    gradeWord?: string,
    photoDataUrl?: string
  ) => {
    const validGrade = gradeWord ? normalizeCourseGradeWord(gradeWord) : null;
    if (!validGrade || !photoDataUrl || !photoDataUrl.trim()) return;
    setState((prev) => {
      const existingCourseMap = prev.courseSubmissions?.[course] || {};
      const nextCourseMap: Record<string, CoursePhotoSubmission> = {
        ...existingCourseMap,
        [localGuestId]: {
          guestId: localGuestId,
          guestName: localGuestName || 'Table Guest',
          gradeWord: validGrade,
          photoDataUrl,
          submittedAt: new Date().toISOString(),
        },
      };
      const activeIds = getActiveGuestIds(prev, localGuestId);
      const allGuestsSubmitted = activeIds.every((id) => {
        const sub = nextCourseMap[id];
        return Boolean(sub && normalizeCourseGradeWord(sub.gradeWord) && sub.photoDataUrl);
      });
      if (allGuestsSubmitted) archiveAudio.playChime();
      else archiveAudio.playPageTurn();
      return {
        ...prev,
        milestones: {
          ...prev.milestones,
          [milestoneKey]: allGuestsSubmitted,
        },
        courseGrades: {
          ...prev.courseGrades,
          [course]: validGrade,
        },
        courseSubmissions: {
          ...(prev.courseSubmissions || { starter: {}, risotto: {}, dessert: {} }),
          [course]: nextCourseMap,
        },
      };
    });
  };

  const confirmStarterCheckpoint = (gradeWord?: string, photoDataUrl?: string) => {
    recordCourseCheckpoint('starter', 'starterServed', gradeWord, photoDataUrl);
  };

  const confirmRisottoCheckpoint = (gradeWord?: string, photoDataUrl?: string) => {
    recordCourseCheckpoint('risotto', 'risottoServed', gradeWord, photoDataUrl);
  };

  const confirmDessertCheckpoint = (gradeWord?: string, photoDataUrl?: string) => {
    recordCourseCheckpoint('dessert', 'dessertServed', gradeWord, photoDataUrl);
  };

  const skipCourseCheckpoint = (course: CourseKey) => {
    archiveAudio.playTick();
    const milestoneKey: 'starterServed' | 'risottoServed' | 'dessertServed' =
      course === 'starter'
        ? 'starterServed'
        : course === 'risotto'
          ? 'risottoServed'
          : 'dessertServed';
    setState((prev) => ({
      ...prev,
      milestones: {
        ...prev.milestones,
        [milestoneKey]: true,
      },
    }));
  };

  const toggleRevealWitness = (witnessId: string, forceState?: boolean) => {
    archiveAudio.playPageTurn();
    setState((prev) => {
      const exists = prev.revealedWitnessIds.includes(witnessId);
      const shouldReveal = forceState !== undefined ? forceState : !exists;
      const next = shouldReveal
        ? Array.from(new Set([...prev.revealedWitnessIds, witnessId]))
        : prev.revealedWitnessIds.filter((id) => id !== witnessId);
      return { ...prev, revealedWitnessIds: next };
    });
  };

  const setWitnessObservation = (witnessId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      witnessObservations: {
        ...prev.witnessObservations,
        [witnessId]: note,
      },
    }));
  };

  const toggleRevealEvidence = (evidenceId: string, forceState?: boolean) => {
    archiveAudio.playTick();
    setState((prev) => {
      const exists = prev.revealedEvidenceIds.includes(evidenceId);
      const shouldReveal = forceState !== undefined ? forceState : !exists;
      const next = shouldReveal
        ? Array.from(new Set([...prev.revealedEvidenceIds, evidenceId]))
        : prev.revealedEvidenceIds.filter((id) => id !== evidenceId);
      return { ...prev, revealedEvidenceIds: next };
    });
  };

  const setEvidenceNote = (evidenceId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      evidenceNotes: {
        ...prev.evidenceNotes,
        [evidenceId]: note,
      },
    }));
  };

  const addBoardEntry = (entry: Omit<BoardEntry, 'id' | 'createdAt'>) => {
    archiveAudio.playTick();
    const newEntry: BoardEntry = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: '',
    };
    setState((prev) => ({
      ...prev,
      boardEntries: [newEntry, ...prev.boardEntries],
    }));
  };

  const removeBoardEntry = (entryId: string) => {
    setState((prev) => ({
      ...prev,
      boardEntries: prev.boardEntries.filter((e) => e.id !== entryId),
    }));
  };

  const setCipherBookOrder = (bookIds: string[]) => {
    archiveAudio.playTick();
    setState((prev) => ({ ...prev, cipherBookOrder: bookIds }));
  };

  const setCipherWord = (index: number, word: string) => {
    setState((prev) => {
      const next: [string, string, string, string] = [...prev.cipherWords] as [
        string,
        string,
        string,
        string,
      ];
      next[index] = word;
      return { ...prev, cipherWords: next };
    });
  };

  const validateFinalCipher = (): { ok: boolean; message: string } => {
    const resolved = resolveActiveMystery(state);
    const expectedOrder = resolved.chapter4ChronologyOrderBookIds;
    const orderMatches = state.cipherBookOrder.every((id, idx) => id === expectedOrder[idx]);
    const cleanWords = state.cipherWords.map((w) => w.trim().toUpperCase());
    const expectedWords = resolved.chapter4FinalTargetSymbolOrder.map((sym) =>
      resolved.chapter4DefaultCodeCards[sym].expectedWord.trim().toUpperCase()
    );
    const wordsMatch = expectedWords.every((w, i) => cleanWords[i] === w);

    if (!orderMatches) {
      archiveAudio.playLockClick();
      return {
        ok: false,
        message:
          'The Archive remembers beginnings. Arrange the four books in chronological order of their first publication first.',
      };
    }

    if (!wordsMatch) {
      archiveAudio.playLockClick();
      return {
        ok: false,
        message:
          'The chronological sequence is sound, yet the four decoded words do not form the final instruction.',
      };
    }

    archiveAudio.playChime();
    setState((prev) => ({
      ...prev,
      cipherWords: [
        expectedWords[0] || '',
        expectedWords[1] || '',
        expectedWords[2] || '',
        expectedWords[3] || '',
      ],
      finalCipherSolved: true,
    }));
    return { ok: true, message: 'Cipher decoded.' };
  };

  const solveFinalCipherByHost = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const resolved = resolveActiveMystery(prev);
      const source: ApprovalSource =
        prev.playMode !== 'digital-hostless' ? 'host' : 'archive';
      const solvedWords = resolved.chapter4FinalTargetSymbolOrder.map(
        (sym) => prev.chapter4.codeConfigs[sym]?.expectedWord || resolved.chapter4DefaultCodeCards[sym].expectedWord
      );
      return {
        ...prev,
        cipherBookOrder: [...resolved.chapter4ChronologyOrderBookIds],
        cipherWords: [
          solvedWords[0] || '',
          solvedWords[1] || '',
          solvedWords[2] || '',
          solvedWords[3] || '',
        ],
        finalCipherSolved: true,
        chapter4: {
          ...prev.chapter4,
          catalogueSelections: { ...resolved.chapter4CatalogueKey },
          catalogueStatus: 'correct',
          catalogueApprovedBy: source,
          chronologyOrder: [...resolved.chapter4ChronologyOrderBookIds],
          chronologyStatus: 'correct',
          chronologyApprovedBy: source,
          codesUnlockedByHost: true,
          ruleOrder: [...resolved.chapter4RuleOrderSymbols],
          ruleStatus: 'correct',
          ruleApprovedBy: source,
          riddleSubmissions: {
            rose: [
              { enteredValue: String(prev.chapter4.codeConfigs.rose.riddles[0].expectedAnswer), status: 'correct', approvedBy: source },
              { enteredValue: String(prev.chapter4.codeConfigs.rose.riddles[1].expectedAnswer), status: 'correct', approvedBy: source },
              { enteredValue: String(prev.chapter4.codeConfigs.rose.riddles[2].expectedAnswer), status: 'correct', approvedBy: source },
            ],
            creature: [
              { enteredValue: String(prev.chapter4.codeConfigs.creature.riddles[0].expectedAnswer), status: 'correct', approvedBy: source },
              { enteredValue: String(prev.chapter4.codeConfigs.creature.riddles[1].expectedAnswer), status: 'correct', approvedBy: source },
              { enteredValue: String(prev.chapter4.codeConfigs.creature.riddles[2].expectedAnswer), status: 'correct', approvedBy: source },
            ],
            rabbit: [
              { enteredValue: String(prev.chapter4.codeConfigs.rabbit.riddles[0].expectedAnswer), status: 'correct', approvedBy: source },
              { enteredValue: String(prev.chapter4.codeConfigs.rabbit.riddles[1].expectedAnswer), status: 'correct', approvedBy: source },
              { enteredValue: String(prev.chapter4.codeConfigs.rabbit.riddles[2].expectedAnswer), status: 'correct', approvedBy: source },
            ],
            'green-light': [
              { enteredValue: String(prev.chapter4.codeConfigs['green-light'].riddles[0].expectedAnswer), status: 'correct', approvedBy: source },
              { enteredValue: String(prev.chapter4.codeConfigs['green-light'].riddles[1].expectedAnswer), status: 'correct', approvedBy: source },
              { enteredValue: String(prev.chapter4.codeConfigs['green-light'].riddles[2].expectedAnswer), status: 'correct', approvedBy: source },
            ],
          },
          wordSubmissions: {
            rose: { enteredWord: prev.chapter4.codeConfigs.rose.expectedWord, status: 'correct', approvedBy: source },
            creature: {
              enteredWord: prev.chapter4.codeConfigs.creature.expectedWord,
              status: 'correct',
              approvedBy: source,
            },
            rabbit: {
              enteredWord: prev.chapter4.codeConfigs.rabbit.expectedWord,
              status: 'correct',
              approvedBy: source,
            },
            'green-light': {
              enteredWord: prev.chapter4.codeConfigs['green-light'].expectedWord,
              status: 'correct',
              approvedBy: source,
            },
          },
          finalWordTiles: [...resolved.chapter4FinalTargetSymbolOrder],
          finalMessageStatus: 'correct',
          finalMessageApprovedBy: source,
          stage: 'message-deciphered',
        },
      };
    });
  };

  const setInvestigatorName = (index: number, name: string) => {
    setState((prev) => {
      const next = [...prev.investigatorNames];
      while (next.length <= index && next.length < 8) {
        next.push(`Investigator ${next.length + 1}`);
      }
      if (index >= 0 && index < 8) {
        next[index] = name;
      }
      return { ...prev, investigatorNames: next };
    });
  };

  const setChapterUnlocked = (chapter: ChapterId, unlocked: boolean) => {
    if (chapter === 'prologue') return;
    if (unlocked) {
      archiveAudio.playChime();
    } else {
      archiveAudio.playLockClick();
    }
    setState((prev) => ({
      ...prev,
      unlockedChapters: {
        ...prev.unlockedChapters,
        [chapter]: unlocked,
      },
    }));
  };

  const toggleChecklistItem = (id: string) => {
    archiveAudio.playTick();
    setState((prev) => ({
      ...prev,
      hostChecklistCompleted: {
        ...prev.hostChecklistCompleted,
        [id]: !prev.hostChecklistCompleted[id],
      },
    }));
  };

  const setHostPinSettings = (_enabled: boolean, pin?: string) => {
    setState((prev) => ({
      ...prev,
      hostPinEnabled: true,
      hostPin: pin !== undefined ? pin : prev.hostPin,
    }));
  };

  const setHostName = (name: string) => {
    setState((prev) => ({
      ...prev,
      hostName: name,
    }));
  };

  const updateCustomTexts = (updater: (prev: EditableTexts) => EditableTexts) => {
    setState((prev) => ({
      ...prev,
      customTexts: updater(prev.customTexts),
    }));
  };

  const restoreDefaultTexts = () => {
    setState((prev) => ({
      ...prev,
      customTexts: structuredClone(DEFAULT_EDITABLE_TEXTS),
    }));
  };

  const toggleHideDiscoveryEntry = (id: InvestigatorsArchiveEntryId) => {
    archiveAudio.playTick();
    setState((prev) => {
      const exists = prev.hiddenDiscoveryIds.includes(id);
      const next = exists
        ? prev.hiddenDiscoveryIds.filter((item) => item !== id)
        : [...prev.hiddenDiscoveryIds, id];
      return { ...prev, hiddenDiscoveryIds: next };
    });
  };

  const acknowledgeDiscoveriesForSelf = (entryIds: InvestigatorsArchiveEntryId[]) => {
    if (!localGuestId || entryIds.length === 0) return;
    archiveAudio.playPageTurn();
    setState((prev) => {
      const currentMap = prev.acknowledgedDiscoveriesByGuest || {};
      const existing = currentMap[localGuestId] || [];
      const merged = Array.from(new Set([...existing, ...entryIds]));
      return {
        ...prev,
        acknowledgedDiscoveriesByGuest: {
          ...currentMap,
          [localGuestId]: merged,
        },
      };
    });
  };

  const resetDiscoveryEntry = (id: InvestigatorsArchiveEntryId) => {
    archiveAudio.playLockClick();
    setState((prev) => {
      const nextHidden = prev.hiddenDiscoveryIds.filter((item) => item !== id);
      const nextAcknowledged: Record<string, InvestigatorsArchiveEntryId[]> = {};
      Object.entries(prev.acknowledgedDiscoveriesByGuest || {}).forEach(([gid, ids]) => {
        nextAcknowledged[gid] = (ids || []).filter((item) => item !== id);
      });
      switch (id) {
        case 'prologue':
          return {
            ...prev,
            hiddenDiscoveryIds: nextHidden,
            acknowledgedDiscoveriesByGuest: nextAcknowledged,
            investigationConfirmed: false,
            milestones: {
              ...prev.milestones,
              disappearanceCompleted: false,
            },
          };
        case 'chapter1':
          return {
            ...prev,
            hiddenDiscoveryIds: nextHidden,
            acknowledgedDiscoveriesByGuest: nextAcknowledged,
            fourStoriesSolved: false,
            chapter1Stage: prev.chapter1BookRevealUnlocked ? 'reveal' : 'investigate',
            milestones: {
              ...prev.milestones,
              chapter1Completed: false,
            },
          };
        case 'chapter2':
          return {
            ...prev,
            hiddenDiscoveryIds: nextHidden,
            acknowledgedDiscoveriesByGuest: nextAcknowledged,
            chapter2: {
              ...prev.chapter2,
              completed: false,
              stage: prev.chapter2.report.submitted ? 'recorded' : 'workspace',
            },
            milestones: {
              ...prev.milestones,
              chapter2Completed: false,
            },
          };
        case 'chapter3':
          return {
            ...prev,
            hiddenDiscoveryIds: nextHidden,
            acknowledgedDiscoveriesByGuest: nextAcknowledged,
            sixWordSolved: false,
            chapter3: {
              ...prev.chapter3,
              completed: false,
              restoredSentence: '',
              submissionStatus: 'none',
              submissionApprovedBy: undefined,
              submissionApprovedByByGuest: {},
              stage: prev.chapter3.sixWordUnlockedByHost ? 'arrange' : 'quiz',
            },
            milestones: {
              ...prev.milestones,
              chapter3Completed: false,
            },
          };
        case 'chapter4':
          return {
            ...prev,
            hiddenDiscoveryIds: nextHidden,
            acknowledgedDiscoveriesByGuest: nextAcknowledged,
            finalCipherSolved: false,
            chapter4: {
              ...prev.chapter4,
              finalMessageStatus: 'none',
              finalMessageApprovedBy: undefined,
              completed: false,
              stage: prev.chapter4.codesUnlockedByHost ? 'final-message' : 'catalogue',
            },
            milestones: {
              ...prev.milestones,
              chapter4Completed: false,
            },
          };
        case 'epilogue':
          return {
            ...prev,
            hiddenDiscoveryIds: nextHidden,
            acknowledgedDiscoveriesByGuest: nextAcknowledged,
            unlockedChapters: {
              ...prev.unlockedChapters,
              epilogue: false,
            },
            chapter4: {
              ...prev.chapter4,
              explanationUnlockedByHost: false,
              timeSecretUnlockedByHost: false,
            },
          };
        default:
          return prev;
      }
    });
  };

  const hostRemoveGuest = (guestId: string) => {
    const cleanTarget = guestId.trim();
    if (!cleanTarget) return;
    archiveAudio.playLockClick();
    pendingRemoveGuestIdsRef.current.push(cleanTarget);
    setState((prev) => {
      const nextProfiles = { ...(prev.guestProfiles || {}) };
      const removedProfile = nextProfiles[cleanTarget];
      delete nextProfiles[cleanTarget];

      const omitKey = <T,>(mapObj?: Record<string, T>): Record<string, T> => {
        const copy = { ...(mapObj || {}) };
        delete copy[cleanTarget];
        return copy;
      };

      const nextCh1Owners = { ...(prev.chapter1EnvelopeOwners || {}) };
      const freedEnvIds = new Set<string>();
      Object.entries(nextCh1Owners).forEach(([envId, owner]) => {
        if (owner.guestId === cleanTarget) {
          delete nextCh1Owners[envId];
          freedEnvIds.add(envId);
        }
      });

      const nextCh3Owners = { ...(prev.chapter3.envelopeOwners || {}) };
      const freedCh3Indices = new Set<number>();
      Object.entries(nextCh3Owners).forEach(([idxKey, owner]) => {
        const idx = Number(idxKey);
        if (owner.openedByGuestId === cleanTarget) {
          delete nextCh3Owners[idx];
          freedCh3Indices.add(idx);
        }
      });

      const removedLower = removedProfile?.name?.trim().toLowerCase();
      let nextInvestigatorNames = removedLower
        ? prev.investigatorNames.filter((n) => n.trim().toLowerCase() !== removedLower)
        : [...prev.investigatorNames];
      const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
      while (nextInvestigatorNames.length < 3) {
        nextInvestigatorNames.push(
          `Investigator ${roman[nextInvestigatorNames.length] || nextInvestigatorNames.length + 1}`
        );
      }

      const orderedProfiles = getOrderedGuestProfiles(nextProfiles);
      const nextCh3Guests = syncChapter3GuestsToProfiles(
        prev.chapter3.guests,
        orderedProfiles,
        nextInvestigatorNames
      );

      const nextIncidentMap = omitKey(prev.incidentConfirmedByGuest);
      const nextCourseSubmissions: Record<CourseKey, Record<string, CoursePhotoSubmission>> = {
        starter: omitKey(prev.courseSubmissions?.starter),
        risotto: omitKey(prev.courseSubmissions?.risotto),
        dessert: omitKey(prev.courseSubmissions?.dessert),
      };

      const remainingIds = Object.keys(nextProfiles);
      const nextMilestones = { ...prev.milestones };
      if (remainingIds.length > 0) {
        if (remainingIds.every((id) => Boolean(nextIncidentMap[id]))) {
          nextMilestones.disappearanceCompleted = true;
        }
        (['starter', 'risotto', 'dessert'] as CourseKey[]).forEach((ck) => {
          const mKey =
            ck === 'starter'
              ? 'starterServed'
              : ck === 'risotto'
                ? 'risottoServed'
                : 'dessertServed';
          if (
            remainingIds.every((id) =>
              Boolean(
                nextCourseSubmissions[ck][id]?.gradeWord &&
                  nextCourseSubmissions[ck][id]?.photoDataUrl
              )
            )
          ) {
            nextMilestones[mKey] = true;
          }
        });
      }

      const nextInterrogationVotes: Record<string, Record<string, QuestionChoice>> = {};
      Object.entries(prev.chapter2.interrogationVotesByGuest || {}).forEach(([wId, vMap]) => {
        nextInterrogationVotes[wId] = omitKey(vMap);
      });

      return {
        ...prev,
        guestProfiles: nextProfiles,
        removedGuestIds: Array.from(
          new Set([...(prev.removedGuestIds || []), cleanTarget])
        ).slice(-50),
        notebookByGuest: omitKey(prev.notebookByGuest),
        acknowledgedDiscoveriesByGuest: omitKey(prev.acknowledgedDiscoveriesByGuest),
        unreliableArchive: {
          marksByGuest: omitKey(prev.unreliableArchive?.marksByGuest),
        },
        prologueUnfoldedByGuest: omitKey(prev.prologueUnfoldedByGuest),
        incidentConfirmedByGuest: nextIncidentMap,
        chapter1StartedByGuest: omitKey(prev.chapter1StartedByGuest),
        chapter1ClueGroupsByGuest: omitKey(prev.chapter1ClueGroupsByGuest),
        chapter1ClueGroupStatusByGuest: omitKey(prev.chapter1ClueGroupStatusByGuest),
        chapter1SelectionsByGuest: omitKey(prev.chapter1SelectionsByGuest),
        chapter1NotesByGuest: omitKey(prev.chapter1NotesByGuest),
        chapter1ReviewStatusByGuest: omitKey(prev.chapter1ReviewStatusByGuest),
        chapter1ApprovedByByGuest: omitKey(prev.chapter1ApprovedByByGuest),
        chapter1VolumesUnwrappedByGuest: omitKey(prev.chapter1VolumesUnwrappedByGuest),
        chapter1EnvelopeOwners: nextCh1Owners,
        chapter1EnvelopeShared: (() => {
          const nextShared = { ...(prev.chapter1EnvelopeShared || {}) };
          freedEnvIds.forEach((envId) => {
            delete nextShared[envId];
          });
          return nextShared;
        })(),
        chapter1Envelopes:
          freedEnvIds.size > 0
            ? prev.chapter1Envelopes.map((env) =>
                freedEnvIds.has(env.id) && (env.status === 'opened' || env.status === 'discussed')
                  ? { ...env, status: 'not-opened' }
                  : env
              )
            : prev.chapter1Envelopes,
        chapter2: {
          ...prev.chapter2,
          enteredWitnessRoomByGuest: omitKey(prev.chapter2.enteredWitnessRoomByGuest),
          reviewedWitnessIdsByGuest: omitKey(prev.chapter2.reviewedWitnessIdsByGuest),
          examinedEvidenceIdsByGuest: omitKey(prev.chapter2.examinedEvidenceIdsByGuest),
          evidenceNotesByGuest: omitKey(prev.chapter2.evidenceNotesByGuest),
          witnessNotesByGuest: omitKey(prev.chapter2.witnessNotesByGuest),
          interrogationVotesByGuest: nextInterrogationVotes,
          extraordinaryVotesByGuest: omitKey(prev.chapter2.extraordinaryVotesByGuest),
          reportsByGuest: omitKey(prev.chapter2.reportsByGuest),
        },
        chapter3: {
          ...prev.chapter3,
          guests: nextCh3Guests,
          envelopeOwners: nextCh3Owners,
          readyToArrangeByGuest: omitKey(prev.chapter3.readyToArrangeByGuest),
          arrangedTilesByGuest: omitKey(prev.chapter3.arrangedTilesByGuest),
          submissionStatusByGuest: omitKey(prev.chapter3.submissionStatusByGuest),
          submissionApprovedByByGuest: omitKey(prev.chapter3.submissionApprovedByByGuest),
          openedEnvelopeIndices:
            freedCh3Indices.size > 0 &&
            prev.chapter3.stage !== 'arrange' &&
            prev.chapter3.stage !== 'restored' &&
            prev.chapter3.stage !== 'complete'
              ? prev.chapter3.openedEnvelopeIndices.filter((i) => !freedCh3Indices.has(i))
              : prev.chapter3.openedEnvelopeIndices,
        },
        chapter4: {
          ...prev.chapter4,
          catalogueOpenedByGuest: omitKey(prev.chapter4.catalogueOpenedByGuest),
          catalogueSelectionsByGuest: omitKey(prev.chapter4.catalogueSelectionsByGuest),
          catalogueStatusByGuest: omitKey(prev.chapter4.catalogueStatusByGuest),
          catalogueApprovedByByGuest: omitKey(prev.chapter4.catalogueApprovedByByGuest),
          enteredChronologyByGuest: omitKey(prev.chapter4.enteredChronologyByGuest),
          chronologyOrderByGuest: omitKey(prev.chapter4.chronologyOrderByGuest),
          chronologyStatusByGuest: omitKey(prev.chapter4.chronologyStatusByGuest),
          chronologyApprovedByByGuest: omitKey(prev.chapter4.chronologyApprovedByByGuest),
          enteredIndexByGuest: omitKey(prev.chapter4.enteredIndexByGuest),
          ruleOrderByGuest: omitKey(prev.chapter4.ruleOrderByGuest),
          ruleStatusByGuest: omitKey(prev.chapter4.ruleStatusByGuest),
          ruleApprovedByByGuest: omitKey(prev.chapter4.ruleApprovedByByGuest),
          enteredFinalMessageByGuest: omitKey(prev.chapter4.enteredFinalMessageByGuest),
          enteredSearchingClockByGuest: omitKey(prev.chapter4.enteredSearchingClockByGuest),
          letterOpenedByGuest: omitKey(prev.chapter4.letterOpenedByGuest),
          timeSecretRequestsByGuest: omitKey(prev.chapter4.timeSecretRequestsByGuest),
          activeScribeGuestId:
            prev.chapter4.activeScribeGuestId === cleanTarget
              ? null
              : prev.chapter4.activeScribeGuestId,
          activeScribeName:
            prev.chapter4.activeScribeGuestId === cleanTarget
              ? null
              : prev.chapter4.activeScribeName,
        },
        courseSubmissions: nextCourseSubmissions,
        investigatorNames: nextInvestigatorNames,
        milestones: nextMilestones,
      };
    });
  };

  const updateArchivistEnhancementsState = useCallback(
    (updater: (current: ArchivistEnhancementsState) => ArchivistEnhancementsState) => {
      setState((prev) => {
        const current = prev.archivistEnhancements || createDefaultArchivistEnhancements();
        return {
          ...prev,
          archivistEnhancements: updater(current),
        };
      });
    },
    [setState]
  );

  const updateArchivistFeatures = (patch: Partial<ArchivistFeatureFlags>) => {
    archiveAudio.playTick();
    updateArchivistEnhancementsState((curr) => ({
      ...curr,
      features: { ...curr.features, ...patch },
    }));
  };

  const updateArchivistOwlSettings = (patch: Partial<ArchivistOwlSettings>) => {
    archiveAudio.playTick();
    updateArchivistEnhancementsState((curr) => ({
      ...curr,
      owlSettings: { ...curr.owlSettings, ...patch },
    }));
  };

  const updateArchivistOwlDialogue = (patch: Partial<ArchivistOwlDialogue>) => {
    updateArchivistEnhancementsState((curr) => ({
      ...curr,
      owlDialogue: { ...curr.owlDialogue, ...patch },
    }));
  };

  const updateArchivistBell = (updater: (curr: ArchivistBellState) => ArchivistBellState) => {
    updateArchivistEnhancementsState((curr) => {
      const currentBell = curr.bell || createDefaultArchivistEnhancements().bell!;
      return {
        ...curr,
        bell: updater(currentBell),
      };
    });
  };

  const ringArchivistBell = () => {
    archiveAudio.playBrassBell();
    setState((prev) => {
      const defaults = createDefaultArchivistEnhancements();
      const curr = prev.archivistEnhancements || defaults;
      const defaultBell = defaults.bell!;
      const rawBell = curr.bell || defaultBell;
      const safeMessages =
        Array.isArray(rawBell.messages) && rawBell.messages.length > 0
          ? rawBell.messages
          : defaultBell.messages;
      const callerName =
        prev.guestProfiles?.[localGuestIdRef.current]?.name ||
        localGuestNameRef.current ||
        'A Guest';
      return {
        ...prev,
        archivistEnhancements: {
          ...curr,
          bell: {
            ...defaultBell,
            ...rawBell,
            messages: safeMessages,
            lastRungAt: new Date().toISOString(),
            lastRungBy: callerName,
            lastRungNonce: (rawBell.lastRungNonce || 0) + 1,
          },
        },
      };
    });
  };

  const updateSealedMessage = (
    id: string,
    patch: Partial<Omit<SealedArchivistMessage, 'id'>>
  ) => {
    if (patch.revealedByHost !== undefined) {
      archiveAudio.playChime();
    }
    updateArchivistEnhancementsState((curr) => ({
      ...curr,
      sealedMessages: curr.sealedMessages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const dismissSealedMessage = (id: string) => {
    archiveAudio.playPageTurn();
    const gid = localGuestIdRef.current;
    updateArchivistEnhancementsState((curr) => ({
      ...curr,
      sealedMessages: curr.sealedMessages.map((m) =>
        m.id === id
          ? {
              ...m,
              dismissedByGuestIds: {
                ...(m.dismissedByGuestIds || {}),
                [gid]: true,
              },
            }
          : m
      ),
    }));
  };

  const updateCorrespondenceItem = (
    id: string,
    patch: Partial<Omit<ArchivistCorrespondenceItem, 'id'>>
  ) => {
    if (patch.unlockedByHost === true) {
      archiveAudio.playChime();
    } else if (patch.unlockedByHost === false) {
      archiveAudio.playLockClick();
    }
    updateArchivistEnhancementsState((curr) => ({
      ...curr,
      correspondence: curr.correspondence.map((c) =>
        c.id === id
          ? {
              ...c,
              ...patch,
              ...(patch.unlockedByHost === false ? { dismissedByGuestIds: {} } : {}),
            }
          : c
      ),
    }));
  };

  const dismissCorrespondenceItem = (id: string) => {
    archiveAudio.playPageTurn();
    const gid = localGuestIdRef.current;
    updateArchivistEnhancementsState((curr) => ({
      ...curr,
      correspondence: curr.correspondence.map((c) =>
        c.id === id
          ? {
              ...c,
              dismissedByGuestIds: {
                ...(c.dismissedByGuestIds || {}),
                [gid]: true,
              },
            }
          : c
      ),
    }));
  };

  const setArchiveAtmosphereActive = (active: boolean, scene?: AtmosphereSceneId) => {
    archiveAudio.playChime();
    updateArchivistEnhancementsState((curr) => ({
      ...curr,
      atmosphereActive: active,
      ...(scene ? { atmosphereScene: scene } : {}),
    }));
  };

  const setArchiveAtmosphereScene = (scene: AtmosphereSceneId) => {
    archiveAudio.playTick();
    updateArchivistEnhancementsState((curr) => ({
      ...curr,
      atmosphereScene: scene,
    }));
  };

  const updateFinalRegister = (patch: Partial<ArchivistFinalRegisterState>) => {
    if (patch.unlockedByHost !== undefined) {
      archiveAudio.playChime();
    }
    updateArchivistEnhancementsState((curr) => ({
      ...curr,
      finalRegister: { ...curr.finalRegister, ...patch },
    }));
  };

  const restoreDefaultArchivistEnhancements = () => {
    archiveAudio.playLockClick();
    setState((prev) => ({
      ...prev,
      archivistEnhancements: createDefaultArchivistEnhancements(),
    }));
  };

  const setSecretReadingRoomOpen = (isOpen: boolean) => {
    if (isOpen) {
      archiveAudio.playChime();
    } else {
      archiveAudio.playLockClick();
    }
    setState((prev) => {
      const curr = prev.secretReadingRoom || createDefaultSecretReadingRoomState();
      return {
        ...prev,
        secretReadingRoom: {
          ...curr,
          isOpen,
          openedAt: isOpen ? new Date().toISOString() : curr.openedAt,
        },
      };
    });
  };

  const updateSecretReadingRoom = (patch: Partial<SecretReadingRoomState>) => {
    setState((prev) => {
      const curr = prev.secretReadingRoom || createDefaultSecretReadingRoomState();
      return {
        ...prev,
        secretReadingRoom: {
          ...curr,
          ...patch,
        },
      };
    });
  };

  const resetSecretReadingRoomPlacement = () => {
    archiveAudio.playTick();
    const def = createDefaultSecretReadingRoomState();
    setState((prev) => {
      const curr = prev.secretReadingRoom || def;
      return {
        ...prev,
        secretReadingRoom: {
          ...def,
          isOpen: curr.isOpen,
          openedAt: curr.openedAt,
          candlelightLevel: curr.candlelightLevel,
        },
      };
    });
  };

  useEffect(() => {
    const cue = state.archivistPrivateDesk?.lastTriggeredCue;
    if (!cue || !cue.nonce) return;
    if (cue.nonce <= lastPrivateDeskCueNonceRef.current) return;
    lastPrivateDeskCueNonceRef.current = cue.nonce;
    if (state.soundEnabled && state.activePage !== 'archivist-private-desk') {
      playPrivateDeskCue(cue.cueId, false);
    }
  }, [
    state.archivistPrivateDesk?.lastTriggeredCue?.nonce,
    state.archivistPrivateDesk?.lastTriggeredCue,
    state.soundEnabled,
    state.activePage,
  ]);

  const setPrivateDeskDrawer = (drawerId: PrivateDeskDrawerId) => {
    archiveAudio.playBookFlip(true);
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      const firstInDrawer = curr.items.find((item) => item.drawerId === drawerId);
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          openDrawerId: drawerId,
          selectedItemId: firstInDrawer ? firstInDrawer.id : curr.selectedItemId,
        },
      };
    });
  };

  const selectPrivateDeskItem = (itemId: string) => {
    archiveAudio.playPageTurn(true);
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      const found = curr.items.find((item) => item.id === itemId);
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          openDrawerId: found ? found.drawerId : curr.openDrawerId,
          selectedItemId: itemId,
        },
      };
    });
  };

  const setPrivateDeskCandlelight = (bright: boolean) => {
    archiveAudio.playTick(true);
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          candlelightBright: bright,
        },
      };
    });
  };

  const updatePrivateDeskItem = (
    itemId: string,
    patch: Partial<Omit<PrivateDeskItem, 'id'>>
  ) => {
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          items: curr.items.map((item) =>
            item.id === itemId ? { ...item, ...patch } : item
          ),
        },
      };
    });
  };

  const addPrivateDeskItem = (drawerId: PrivateDeskDrawerId): string => {
    archiveAudio.playPageTurn(true);
    const id = `desk-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const defaultsByDrawer: Record<
      PrivateDeskDrawerId,
      {
        folderLabel: string;
        kind: PrivateDeskItem['kind'];
        title: string;
        subtitle: string;
        sealCode: string;
        soundCueId: PrivateDeskSoundCueId;
      }
    > = {
      announcements: {
        folderLabel: 'Custom Notice',
        kind: 'announcement',
        title: 'Untitled Table Notice',
        subtitle: 'Evening Announcement · Custom Host Card',
        sealCode: 'NOTE',
        soundCueId: 'brass-bell',
      },
      'witness-intros': {
        folderLabel: 'Custom Witness',
        kind: 'dossier',
        title: 'Additional Witness Dossier',
        subtitle: 'Custom Testimony · Witness Introduction',
        sealCode: 'WITN',
        soundCueId: 'page-turn',
      },
      'sound-cues': {
        folderLabel: 'Custom Cue',
        kind: 'cue-card',
        title: 'Custom Acoustic Signal',
        subtitle: 'Host Audio Prompt · Custom Trigger',
        sealCode: 'ACOU',
        soundCueId: 'archival-chime',
      },
      'chapter-transitions': {
        folderLabel: 'Custom Act Bridge',
        kind: 'letter',
        title: 'Untitled Chapter Transition',
        subtitle: 'Narrative Bridge · Custom Act Cue',
        sealCode: 'BRDG',
        soundCueId: 'book-flip',
      },
      'final-reveals': {
        folderLabel: 'Sealed Revelation',
        kind: 'sealed-reveal',
        title: 'Sealed Final Disclosure',
        subtitle: 'Climax Reveal · Host Only Until Unsealed',
        sealCode: 'FINL',
        soundCueId: 'key-lock',
      },
    };

    const meta = defaultsByDrawer[drawerId];
    const newItem: PrivateDeskItem = {
      id,
      drawerId,
      folderLabel: meta.folderLabel,
      kind: meta.kind,
      title: meta.title,
      subtitle: meta.subtitle,
      body: 'Write your host announcement, narrative bridge, or sealed revelation here...',
      hostStageNote: 'Private stage direction visible only at The Archivist’s Private Desk.',
      soundCueId: meta.soundCueId,
      sealCode: meta.sealCode,
      revealed: false,
      dismissedByGuestIds: {},
      isCustom: true,
    };

    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          openDrawerId: drawerId,
          selectedItemId: id,
          items: [...curr.items, newItem],
        },
      };
    });
    return id;
  };

  const deletePrivateDeskItem = (itemId: string) => {
    archiveAudio.playLockClick(true);
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      const remaining = curr.items.filter((item) => item.id !== itemId);
      const safeItems =
        remaining.length > 0 ? remaining : createDefaultArchivistPrivateDeskState().items;
      const nextInDrawer =
        safeItems.find((item) => item.drawerId === curr.openDrawerId) || safeItems[0];
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          selectedItemId:
            curr.selectedItemId === itemId ? nextInDrawer.id : curr.selectedItemId,
          items: safeItems,
        },
      };
    });
  };

  const triggerPrivateDeskSoundCue = (
    cueId: PrivateDeskSoundCueId,
    customLabel?: string
  ) => {
    playPrivateDeskCue(cueId, true);
    const nonce = Date.now() + Math.floor(Math.random() * 100);
    lastPrivateDeskCueNonceRef.current = nonce;
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          lastTriggeredCue: {
            cueId,
            label: customLabel || cueId,
            nonce,
            triggeredAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const revealPrivateDeskItem = (itemId: string) => {
    const existing = state.archivistPrivateDesk?.items.find((i) => i.id === itemId);
    const cueToPlay = existing?.soundCueId && existing.soundCueId !== 'none'
      ? existing.soundCueId
      : 'archival-chime';
    playPrivateDeskCue(cueToPlay, true);
    const nonce = Date.now() + Math.floor(Math.random() * 100);
    lastPrivateDeskCueNonceRef.current = nonce;

    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          waxSealPressNonce: curr.waxSealPressNonce + 1,
          lastTriggeredCue: {
            cueId: cueToPlay,
            label: existing?.title || 'Revealed Dispatch',
            nonce,
            triggeredAt: new Date().toISOString(),
          },
          items: curr.items.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  revealed: true,
                  revealedAt: new Date().toISOString(),
                  dismissedByGuestIds: {},
                }
              : item
          ),
        },
      };
    });
  };

  const hidePrivateDeskItem = (itemId: string) => {
    archiveAudio.playLockClick(true);
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          items: curr.items.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  revealed: false,
                  revealedAt: undefined,
                  dismissedByGuestIds: {},
                }
              : item
          ),
        },
      };
    });
  };

  const dismissPrivateDeskReveal = (itemId: string) => {
    archiveAudio.playPageTurn();
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          items: curr.items.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  dismissedByGuestIds: {
                    ...(item.dismissedByGuestIds || {}),
                    [localGuestId]: true,
                  },
                }
              : item
          ),
        },
      };
    });
  };

  const ringPrivateDeskBell = () => {
    archiveAudio.playBrassBell(true);
    const nonce = Date.now() + Math.floor(Math.random() * 100);
    lastPrivateDeskCueNonceRef.current = nonce;
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          bellRingNonce: curr.bellRingNonce + 1,
          lastTriggeredCue: {
            cueId: 'brass-bell',
            label: 'Antique Brass Desk Bell',
            nonce,
            triggeredAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const pressPrivateDeskWaxSeal = () => {
    archiveAudio.playLockClick(true);
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          waxSealPressNonce: curr.waxSealPressNonce + 1,
        },
      };
    });
  };

  const syncPrivateDeskWitnessIntros = () => {
    archiveAudio.playChime(true);
    setState((prev) => {
      const curr = prev.archivistPrivateDesk || createDefaultArchivistPrivateDeskState();
      const nextItems = buildSyncedWitnessIntroItems(prev, curr.items);
      return {
        ...prev,
        archivistPrivateDesk: {
          ...curr,
          items: nextItems,
        },
      };
    });
  };

  const restoreDefaultPrivateDesk = () => {
    archiveAudio.playChime(true);
    setState((prev) => ({
      ...prev,
      archivistPrivateDesk: createDefaultArchivistPrivateDeskState(),
    }));
  };

  const getWallAuthorName = (currState: ArchiveProgressState, isHostAction?: boolean) => {
    if (isHostAction) {
      return currState.hostName?.trim() || 'Archivist (Host)';
    }
    return (
      currState.guestProfiles?.[localGuestIdRef.current]?.name ||
      localGuestNameRef.current?.trim() ||
      'Investigator'
    );
  };

  const pinCatalogItemToWall = (
    item: ConnectionsWallCatalogItem,
    coords?: { x?: number; y?: number; pinColor?: ConnectionsWallPinColor },
    isHostAction = false
  ): string | null => {
    if (!item.discovered && !isHostAction) return null;
    const now = new Date().toISOString();
    let createdId: string | null = null;
    let played = false;

    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      if (curr.preserved && !isHostAction) return prev;
      const existing = curr.nodes.find((n) => n.sourceKey === item.sourceKey);
      if (existing) {
        createdId = existing.id;
        return prev;
      }
      const autoPos = computeAutoPinPosition(curr.nodes);
      const id = `wall-node-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      createdId = id;
      played = true;
      const newNode: ConnectionsWallNode = {
        id,
        sourceKey: item.sourceKey,
        category: item.category,
        title: item.title,
        subtitle: item.subtitle,
        excerpt: item.excerpt,
        authorGuestId: isHostAction ? 'host' : localGuestIdRef.current,
        authorName: getWallAuthorName(prev, isHostAction),
        x: typeof coords?.x === 'number' ? Math.max(8, Math.min(92, coords.x)) : autoPos.x,
        y: typeof coords?.y === 'number' ? Math.max(10, Math.min(90, coords.y)) : autoPos.y,
        rotation: autoPos.rotation,
        pinColor: coords?.pinColor || item.defaultPinColor,
        pinnedByHost: isHostAction,
        createdAt: now,
        updatedAt: now,
      };
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          nodes: [...curr.nodes, newNode],
        },
      };
    });
    if (played) {
      archiveAudio.playPageTurn(state.soundEnabled);
    }
    return createdId;
  };

  const addWallNoteOrTheory = (
    payload: {
      category: 'note' | 'theory';
      title: string;
      excerpt: string;
      pinColor?: ConnectionsWallPinColor;
      x?: number;
      y?: number;
    },
    isHostAction = false
  ): string | null => {
    const cleanTitle = payload.title.trim();
    const cleanExcerpt = payload.excerpt.trim();
    if (!cleanTitle && !cleanExcerpt) return null;

    const now = new Date().toISOString();
    const id = `wall-${payload.category}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    let created = false;

    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      if (curr.preserved && !isHostAction) return prev;
      const autoPos = computeAutoPinPosition(curr.nodes);
      created = true;
      const newNode: ConnectionsWallNode = {
        id,
        category: payload.category,
        title: cleanTitle || (payload.category === 'theory' ? 'Untitled Theory' : 'Field Note'),
        subtitle:
          payload.category === 'theory'
            ? isHostAction
              ? 'Archivist Hypothesis'
              : 'Shared Group Theory'
            : isHostAction
              ? 'Host Marginalia'
              : 'Investigator Note',
        excerpt: cleanExcerpt,
        authorGuestId: isHostAction ? 'host' : localGuestIdRef.current,
        authorName: getWallAuthorName(prev, isHostAction),
        x: typeof payload.x === 'number' ? Math.max(8, Math.min(92, payload.x)) : autoPos.x,
        y: typeof payload.y === 'number' ? Math.max(10, Math.min(90, payload.y)) : autoPos.y,
        rotation: autoPos.rotation,
        pinColor: payload.pinColor || (payload.category === 'theory' ? 'crimson' : 'ivory'),
        pinnedByHost: isHostAction,
        createdAt: now,
        updatedAt: now,
      };
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          nodes: [...curr.nodes, newNode],
        },
      };
    });

    if (created) {
      archiveAudio.playPageTurn(state.soundEnabled);
      return id;
    }
    return null;
  };

  const updateWallNode = (
    nodeId: string,
    patch: Partial<
      Pick<
        ConnectionsWallNode,
        'x' | 'y' | 'title' | 'subtitle' | 'excerpt' | 'pinColor' | 'rotation'
      >
    >,
    isHostAction = false
  ) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      if (curr.preserved && !isHostAction) return prev;
      let changed = false;
      const nextNodes = curr.nodes.map((n) => {
        if (n.id !== nodeId) return n;
        changed = true;
        return {
          ...n,
          ...patch,
          x:
            typeof patch.x === 'number'
              ? Math.max(6, Math.min(94, Number(patch.x.toFixed(2))))
              : n.x,
          y:
            typeof patch.y === 'number'
              ? Math.max(8, Math.min(92, Number(patch.y.toFixed(2))))
              : n.y,
          updatedAt: now,
        };
      });
      if (!changed) return prev;
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          nodes: nextNodes,
        },
      };
    });
  };

  const removeWallNode = (nodeId: string, isHostAction = false) => {
    let removed = false;
    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      if (curr.preserved && !isHostAction) return prev;
      const exists = curr.nodes.some((n) => n.id === nodeId);
      if (!exists) return prev;
      removed = true;
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          nodes: curr.nodes.filter((n) => n.id !== nodeId),
          edges: curr.edges.filter((e) => e.fromNodeId !== nodeId && e.toNodeId !== nodeId),
        },
      };
    });
    if (removed) {
      archiveAudio.playLockClick(state.soundEnabled);
    }
  };

  const connectWallNodes = (
    fromNodeId: string,
    toNodeId: string,
    color: ConnectionsWallPinColor = 'crimson',
    label = '',
    isHostAction = false
  ): string | null => {
    if (!fromNodeId || !toNodeId || fromNodeId === toNodeId) return null;
    const now = new Date().toISOString();
    let edgeId: string | null = null;

    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      if (curr.preserved && !isHostAction) return prev;
      const hasFrom = curr.nodes.some((n) => n.id === fromNodeId);
      const hasTo = curr.nodes.some((n) => n.id === toNodeId);
      if (!hasFrom || !hasTo) return prev;

      const existing = curr.edges.find(
        (e) =>
          (e.fromNodeId === fromNodeId && e.toNodeId === toNodeId) ||
          (e.fromNodeId === toNodeId && e.toNodeId === fromNodeId)
      );
      if (existing) {
        edgeId = existing.id;
        return {
          ...prev,
          connectionsWall: {
            ...curr,
            edges: curr.edges.map((e) =>
              e.id === existing.id
                ? { ...e, color, label: label.trim() || e.label }
                : e
            ),
          },
        };
      }

      const id = `wall-edge-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      edgeId = id;
      const newEdge: ConnectionsWallEdge = {
        id,
        fromNodeId,
        toNodeId,
        color,
        label: label.trim(),
        authorGuestId: isHostAction ? 'host' : localGuestIdRef.current,
        authorName: getWallAuthorName(prev, isHostAction),
        createdAt: now,
      };
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          edges: [...curr.edges, newEdge],
        },
      };
    });

    if (edgeId) {
      archiveAudio.playPageTurn(state.soundEnabled);
    }
    return edgeId;
  };

  const updateWallEdge = (
    edgeId: string,
    patch: Partial<Pick<ConnectionsWallEdge, 'color' | 'label'>>,
    isHostAction = false
  ) => {
    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      if (curr.preserved && !isHostAction) return prev;
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          edges: curr.edges.map((e) => (e.id === edgeId ? { ...e, ...patch } : e)),
        },
      };
    });
  };

  const removeWallEdge = (edgeId: string, isHostAction = false) => {
    let removed = false;
    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      if (curr.preserved && !isHostAction) return prev;
      if (!curr.edges.some((e) => e.id === edgeId)) return prev;
      removed = true;
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          edges: curr.edges.filter((e) => e.id !== edgeId),
        },
      };
    });
    if (removed) {
      archiveAudio.playLockClick(state.soundEnabled);
    }
  };

  const hostSetWallPreserved = (preserved: boolean) => {
    archiveAudio.playLockClick(state.soundEnabled);
    const now = new Date().toISOString();
    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          preserved,
          preservedAt: preserved ? now : curr.preservedAt,
          preservedBy: preserved ? prev.hostName?.trim() || 'Archivist (Host)' : curr.preservedBy,
        },
      };
    });
  };

  const hostSetWallNotice = (notice: string) => {
    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          boardNotice: notice,
        },
      };
    });
  };

  const hostClearConnectionsWall = () => {
    archiveAudio.playLockClick(state.soundEnabled);
    const now = new Date().toISOString();
    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          nodes: [],
          edges: [],
          preserved: false,
          lastClearedAt: now,
          lastClearedBy: prev.hostName?.trim() || 'Archivist (Host)',
        },
      };
    });
  };

  const hostSaveWallSnapshot = (label?: string) => {
    archiveAudio.playChime(state.soundEnabled);
    const now = new Date().toISOString();
    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      const snapshotLabel =
        label?.trim() || `Board Record #${(curr.snapshots?.length || 0) + 1}`;
      const snapshot = {
        id: `snap-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        label: snapshotLabel,
        savedAt: now,
        savedBy: prev.hostName?.trim() || 'Archivist (Host)',
        nodeCount: curr.nodes.length,
        edgeCount: curr.edges.length,
        nodes: structuredClone(curr.nodes),
        edges: structuredClone(curr.edges),
      };
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          snapshots: [snapshot, ...(curr.snapshots || [])].slice(0, 10),
        },
      };
    });
  };

  const hostRestoreWallSnapshot = (snapshotId: string) => {
    archiveAudio.playChime(state.soundEnabled);
    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      const target = (curr.snapshots || []).find((s) => s.id === snapshotId);
      if (!target) return prev;
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          nodes: structuredClone(target.nodes),
          edges: structuredClone(target.edges),
        },
      };
    });
  };

  const hostDeleteWallSnapshot = (snapshotId: string) => {
    setState((prev) => {
      const curr = prev.connectionsWall || createDefaultConnectionsWallState();
      return {
        ...prev,
        connectionsWall: {
          ...curr,
          snapshots: (curr.snapshots || []).filter((s) => s.id !== snapshotId),
        },
      };
    });
  };

  const updateGazetteEdition = (
    editionId: string,
    patch: Partial<Omit<GazetteEditionRecord, 'id' | 'kind'>>
  ) => {
    setState((prev) => {
      const curr = prev.dailyGazette || createDefaultDailyGazetteState(prev);
      return {
        ...prev,
        dailyGazette: {
          ...curr,
          editions: curr.editions.map((ed) =>
            ed.id === editionId
              ? {
                  ...ed,
                  ...patch,
                  id: ed.id,
                  kind: ed.kind,
                  editedByHost: true,
                }
              : ed
          ),
        },
      };
    });
  };

  const refreshGazetteEditionFromState = (editionId: string) => {
    archiveAudio.playChime(state.soundEnabled);
    setState((prev) => {
      const curr = prev.dailyGazette || createDefaultDailyGazetteState(prev);
      const existing = curr.editions.find((e) => e.id === editionId);
      const regenerated = generateGazetteEditionFromRevealedState(prev, editionId, existing);
      return {
        ...prev,
        dailyGazette: {
          ...curr,
          editions: curr.editions.map((ed) => (ed.id === editionId ? regenerated : ed)),
        },
      };
    });
  };

  const publishGazetteEdition = (editionId: string) => {
    archiveAudio.playChime(state.soundEnabled);
    setState((prev) => {
      const curr = prev.dailyGazette || createDefaultDailyGazetteState(prev);
      const nowIso = new Date().toISOString();
      return {
        ...prev,
        dailyGazette: {
          ...curr,
          selectedGuestEditionId: editionId,
          editions: curr.editions.map((ed) =>
            ed.id === editionId
              ? {
                  ...ed,
                  status: 'published',
                  publishedAt: ed.publishedAt || nowIso,
                }
              : ed
          ),
        },
      };
    });
  };

  const unpublishGazetteEdition = (editionId: string) => {
    setState((prev) => {
      const curr = prev.dailyGazette || createDefaultDailyGazetteState(prev);
      const nextEditions = curr.editions.map((ed) =>
        ed.id === editionId
          ? {
              ...ed,
              status: 'draft' as const,
              publishedAt: undefined,
            }
          : ed
      );
      const nextPublished = nextEditions.filter((e) => e.status === 'published');
      return {
        ...prev,
        dailyGazette: {
          ...curr,
          selectedGuestEditionId:
            curr.selectedGuestEditionId === editionId
              ? nextPublished[nextPublished.length - 1]?.id
              : curr.selectedGuestEditionId,
          editions: nextEditions,
        },
      };
    });
  };

  const selectHostGazetteEdition = (editionId: string) => {
    setState((prev) => {
      const curr = prev.dailyGazette || createDefaultDailyGazetteState(prev);
      return {
        ...prev,
        dailyGazette: {
          ...curr,
          selectedHostEditionId: editionId,
        },
      };
    });
  };

  const selectGuestGazetteEdition = (editionId: string) => {
    setState((prev) => {
      const curr = prev.dailyGazette || createDefaultDailyGazetteState(prev);
      return {
        ...prev,
        dailyGazette: {
          ...curr,
          selectedGuestEditionId: editionId,
        },
      };
    });
  };

  const markGazetteEditionRead = (editionId: string) => {
    setState((prev) => {
      const curr = prev.dailyGazette || createDefaultDailyGazetteState(prev);
      const readList = curr.readByGuestIds?.[localGuestId] || [];
      if (readList.includes(editionId)) return prev;
      return {
        ...prev,
        dailyGazette: {
          ...curr,
          readByGuestIds: {
            ...(curr.readByGuestIds || {}),
            [localGuestId]: [...readList, editionId],
          },
        },
      };
    });
  };

  const restoreDefaultGazette = () => {
    setState((prev) => ({
      ...prev,
      dailyGazette: createDefaultDailyGazetteState(prev),
    }));
  };

  const setUnreliableArchiveMark = (
    itemId: string,
    kind: UnreliableArchiveItemKind,
    status: import('../types/archive').ArchiveReliabilityStatus | null,
    note?: string
  ) => {
    archiveAudio.playTick(state.soundEnabled);
    setState((prev) => {
      const prevByGuest = prev.unreliableArchive?.marksByGuest || {};
      const guestMarks = { ...(prevByGuest[localGuestId] || {}) };
      if (!status) {
        delete guestMarks[itemId];
      } else {
        const existing = guestMarks[itemId];
        guestMarks[itemId] = {
          itemId,
          kind,
          status,
          note: note !== undefined ? note : existing?.note,
          updatedByGuestId: localGuestId,
          updatedByName:
            prev.guestProfiles?.[localGuestId]?.name || localGuestName || 'Investigator',
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ...prev,
        unreliableArchive: {
          marksByGuest: {
            ...prevByGuest,
            [localGuestId]: guestMarks,
          },
        },
      };
    });
  };

  const clearUnreliableArchiveMarksForSelf = () => {
    setState((prev) => {
      const prevByGuest = { ...(prev.unreliableArchive?.marksByGuest || {}) };
      delete prevByGuest[localGuestId];
      return {
        ...prev,
        unreliableArchive: {
          marksByGuest: prevByGuest,
        },
      };
    });
  };

  const generateOrRefreshPersonalArchive = () => {
    archiveAudio.playChime(state.soundEnabled);
    setState((prev) => {
      const curr = prev.personalArchive || createDefaultPersonalArchiveState();
      const regenerated = buildPersonalArchiveDossierFromState(prev, roomId, null);
      return {
        ...prev,
        personalArchive: {
          ...curr,
          currentDossier: regenerated,
          lastHostReviewedAt: new Date().toISOString(),
        },
      };
    });
  };

  const updatePersonalArchiveDraft = (patch: Partial<PersonalArchiveDossier>) => {
    setState((prev) => {
      const curr = prev.personalArchive || createDefaultPersonalArchiveState();
      const base =
        curr.currentDossier || buildPersonalArchiveDossierFromState(prev, roomId, null);
      const updated: PersonalArchiveDossier = {
        ...base,
        ...patch,
        id: base.id,
        updatedAt: new Date().toISOString(),
        editedByHost: true,
      };
      return {
        ...prev,
        personalArchive: {
          ...curr,
          currentDossier: updated,
          lastHostReviewedAt: new Date().toISOString(),
        },
      };
    });
  };

  const saveCurrentDossierToPersonalArchive = () => {
    archiveAudio.playChime(state.soundEnabled);
    setState((prev) => {
      const curr = prev.personalArchive || createDefaultPersonalArchiveState();
      const base =
        curr.currentDossier || buildPersonalArchiveDossierFromState(prev, roomId, null);
      const nowIso = new Date().toISOString();
      const snapshot: PersonalArchiveDossier = {
        ...base,
        updatedAt: nowIso,
        savedAt: nowIso,
      };
      const remaining = (curr.savedDossiers || []).filter((d) => d.id !== snapshot.id);
      return {
        ...prev,
        personalArchive: {
          ...curr,
          currentDossier: snapshot,
          savedDossiers: [snapshot, ...remaining].slice(0, 20),
          lastHostReviewedAt: nowIso,
        },
      };
    });
  };

  const loadSavedDossierAsCurrent = (dossierId: string) => {
    archiveAudio.playTick(state.soundEnabled);
    setState((prev) => {
      const curr = prev.personalArchive || createDefaultPersonalArchiveState();
      const found = curr.savedDossiers.find((d) => d.id === dossierId);
      if (!found) return prev;
      return {
        ...prev,
        personalArchive: {
          ...curr,
          currentDossier: { ...found },
          lastHostReviewedAt: new Date().toISOString(),
        },
      };
    });
  };

  const deleteSavedPersonalArchiveDossier = (dossierId: string) => {
    setState((prev) => {
      const curr = prev.personalArchive || createDefaultPersonalArchiveState();
      return {
        ...prev,
        personalArchive: {
          ...curr,
          savedDossiers: curr.savedDossiers.filter((d) => d.id !== dossierId),
        },
      };
    });
  };

  const setPersonalArchiveReleasedToGuests = (released: boolean) => {
    archiveAudio.playTick(state.soundEnabled);
    setState((prev) => {
      const curr = prev.personalArchive || createDefaultPersonalArchiveState();
      return {
        ...prev,
        personalArchive: {
          ...curr,
          releasedToGuests: released,
        },
      };
    });
  };

  const resetPersonalArchiveDraft = () => {
    archiveAudio.playTick(state.soundEnabled);
    setState((prev) => {
      const curr = prev.personalArchive || createDefaultPersonalArchiveState();
      return {
        ...prev,
        personalArchive: {
          ...curr,
          currentDossier: null,
        },
      };
    });
  };

  const setCabinetDrawerAvailable = (drawerId: string, available: boolean) => {
    if (available) {
      archiveAudio.playKeyLock();
    } else {
      archiveAudio.playLockClick();
    }
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const curr = ensureCabinetMatchesApprovedMystery(prev);
      return {
        ...prev,
        cabinetOfSecrets: {
          ...curr,
          drawers: curr.drawers.map((d) =>
            d.id === drawerId
              ? {
                  ...d,
                  isAvailable: available,
                  isRevealed: available ? d.isRevealed : false,
                  madeAvailableAt: available ? d.madeAvailableAt || nowIso : undefined,
                  revealedAt: available ? d.revealedAt : undefined,
                }
              : d
          ),
        },
      };
    });
  };

  const setCabinetDrawerRevealed = (drawerId: string, revealed: boolean) => {
    if (revealed) {
      archiveAudio.playChime();
    } else {
      archiveAudio.playLockClick();
    }
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const curr = ensureCabinetMatchesApprovedMystery(prev);
      return {
        ...prev,
        cabinetOfSecrets: {
          ...curr,
          drawers: curr.drawers.map((d) =>
            d.id === drawerId
              ? {
                  ...d,
                  isAvailable: revealed ? true : d.isAvailable,
                  madeAvailableAt: revealed ? d.madeAvailableAt || nowIso : d.madeAvailableAt,
                  isRevealed: revealed,
                  revealedAt: revealed ? d.revealedAt || nowIso : undefined,
                }
              : d
          ),
        },
      };
    });
  };

  const setAllCabinetDrawersState = (
    mode: 'lock-all' | 'available-all' | 'reveal-available'
  ) => {
    if (mode === 'lock-all') {
      archiveAudio.playLockClick();
    } else {
      archiveAudio.playChime();
    }
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const curr = ensureCabinetMatchesApprovedMystery(prev);
      return {
        ...prev,
        cabinetOfSecrets: {
          ...curr,
          drawers: curr.drawers.map((d) => {
            if (mode === 'lock-all') {
              return {
                ...d,
                isAvailable: false,
                isRevealed: false,
                madeAvailableAt: undefined,
                revealedAt: undefined,
              };
            }
            if (mode === 'available-all') {
              return {
                ...d,
                isAvailable: true,
                madeAvailableAt: d.madeAvailableAt || nowIso,
              };
            }
            // reveal-available
            return d.isAvailable
              ? {
                  ...d,
                  isRevealed: true,
                  revealedAt: d.revealedAt || nowIso,
                }
              : d;
          }),
        },
      };
    });
  };

  const updateCabinetDrawer = (
    drawerId: string,
    patch: Partial<
      Pick<
        CabinetOfSecretsDrawer,
        | 'artifactTitle'
        | 'sealedSecretTitle'
        | 'sealedSecretBody'
        | 'archivalContextNote'
        | 'hootsworthReaction'
        | 'hootsworthMood'
      >
    >
  ) => {
    setState((prev) => {
      const curr = ensureCabinetMatchesApprovedMystery(prev);
      return {
        ...prev,
        cabinetOfSecrets: {
          ...curr,
          drawers: curr.drawers.map((d) =>
            d.id === drawerId
              ? {
                  ...d,
                  ...patch,
                  editedByHost: true,
                }
              : d
          ),
        },
      };
    });
  };

  const updateCabinetSettings = (
    patch: Partial<Pick<CabinetOfSecretsState, 'hootsworthReactionsEnabled' | 'cabinetNotice'>>
  ) => {
    setState((prev) => {
      const curr = ensureCabinetMatchesApprovedMystery(prev);
      return {
        ...prev,
        cabinetOfSecrets: {
          ...curr,
          ...patch,
        },
      };
    });
  };

  const syncCabinetToApprovedMystery = (overwriteEdited = false) => {
    archiveAudio.playPageTurn();
    setState((prev) => {
      const nextCab = syncCabinetDrawersToApprovedMystery(
        prev.cabinetOfSecrets,
        prev,
        overwriteEdited
      );
      return {
        ...prev,
        cabinetOfSecrets: nextCab,
      };
    });
  };

  const openCabinetDrawerAsGuest = (drawerId: string) => {
    const gid = localGuestIdRef.current || localGuestId;
    if (!gid) return;
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const curr = ensureCabinetMatchesApprovedMystery(prev);
      const target = curr.drawers.find((d) => d.id === drawerId);
      if (!target || !target.isAvailable || !target.isRevealed) return prev;
      if (target.openedByGuestIds?.[gid]) return prev;
      return {
        ...prev,
        cabinetOfSecrets: {
          ...curr,
          drawers: curr.drawers.map((d) =>
            d.id === drawerId
              ? {
                  ...d,
                  openedByGuestIds: {
                    ...(d.openedByGuestIds || {}),
                    [gid]: nowIso,
                  },
                }
              : d
          ),
        },
      };
    });
  };

  const archiveCurrentInvestigation = (
    customCaseTitle?: string,
    customHostNotes?: string
  ): PreviousCaseRecord => {
    archiveAudio.playChime();
    const vault = loadPermanentPreviousCasesVault();
    const existingCollection = mergePreviousCasesCollections(state.previousCases, vault);
    const seq = existingCollection.nextSequenceNumber;
    const record = createPreviousCaseSnapshotFromState(state, roomId, seq, {
      customCaseTitle,
      customHostNotes,
    });
    const nextCollection: PreviousCasesArchiveState = {
      cases: [record, ...existingCollection.cases],
      nextSequenceNumber: seq + 1,
    };
    savePermanentPreviousCasesVault(nextCollection);

    setState((prev) => {
      const mergedPrev = mergePreviousCasesCollections(prev.previousCases, nextCollection);
      return {
        ...prev,
        previousCases: mergedPrev,
      };
    });

    return record;
  };

  const updateStoryExpansionSetup = (
    updater: (curr: HostStorySetupState) => HostStorySetupState
  ) => {
    setState((prev) => {
      const current = prev.storyExpansionSetup || createClassicPresetSetupState();
      return {
        ...prev,
        storyExpansionSetup: updater(current),
      };
    });
  };

  const buildSeededChapterStateForSetup = (
    baseState: ArchiveProgressState,
    setup: HostStorySetupState
  ): ArchiveProgressState => {
    const withSetup = { ...baseState, storyExpansionSetup: setup };
    const resolved = resolveActiveMystery(withSetup);
    if (resolved.isClassicPreset) {
      const wasCustom = !isClassicPresetActive(baseState.storyExpansionSetup);
      const nextClassicState: ArchiveProgressState = {
        ...withSetup,
        ...(wasCustom
          ? {
              chapter1Stage: 'intro' as const,
              chapter1StartedByGuest: {},
              chapter1Envelopes: structuredClone(INITIAL_CHAPTER1_ENVELOPES),
              chapter1EnvelopeOwners: {},
              chapter1EnvelopeShared: {},
              chapter1ClueGroupsByGuest: {},
              chapter1ClueGroupStatusByGuest: {},
              chapter1Selections: {
                'unknown-1': '',
                'unknown-2': '',
                'unknown-3': '',
                'unknown-4': '',
              },
              chapter1SelectionsByGuest: {},
              chapter1Notes: {
                'unknown-1': '',
                'unknown-2': '',
                'unknown-3': '',
                'unknown-4': '',
              },
              chapter1NotesByGuest: {},
              chapter1ReviewStatus: 'none' as const,
              chapter1ReviewStatusByGuest: {},
              chapter1ApprovedBy: undefined,
              chapter1ApprovedByByGuest: {},
              chapter1BookRevealUnlocked: false,
              chapter1VolumesUnwrappedByGuest: {},
              fourStoriesSolved: false,
              sixWordSolved: false,
              finalCipherSolved: false,
            }
          : {}),
        chapter2: createInitialChapter2State(),
        chapter3: createInitialChapter3State(),
        chapter4: createInitialChapter4State(),
        revealedEvidenceIds: EVIDENCE_ITEMS.map((e) => e.id),
        unreliableArchive: { marksByGuest: {} },
        personalArchive: {
          currentDossier: null,
          savedDossiers: baseState.personalArchive?.savedDossiers || [],
          releasedToGuests: baseState.personalArchive?.releasedToGuests ?? true,
        },
        previousCases: mergePreviousCasesCollections(
          baseState.previousCases,
          loadPermanentPreviousCasesVault()
        ),
      };
      const syncedClassicCab = syncCabinetDrawersToApprovedMystery(
        baseState.cabinetOfSecrets,
        nextClassicState,
        true
      );
      return {
        ...nextClassicState,
        dailyGazette: createDefaultDailyGazetteState(nextClassicState),
        cabinetOfSecrets: {
          ...syncedClassicCab,
          drawers: syncedClassicCab.drawers.map((d) => ({
            ...d,
            isAvailable: false,
            isRevealed: false,
            openedByGuestIds: {},
            madeAvailableAt: undefined,
            revealedAt: undefined,
          })),
        },
      };
    }

    const customCh2 = createInitialChapter2State();
    const customInterrogations: Record<string, WitnessInterrogationState> = {};
    resolved.witnesses.forEach((w) => {
      customInterrogations[w.id] = {
        selectedQuestion: null,
        answerRevealed: false,
        revealedAnswerText: null,
      };
    });
    customCh2.interrogations = customInterrogations;

    const customCh3 = createInitialChapter3State();
    if (resolved.quizQuestions.length > 0) {
      customCh3.activeQuestionId = resolved.quizQuestions[0].id;
      customCh3.revealedQuestionId = resolved.quizQuestions[0].id;
    }
    const scrambledSix = ensureScrambledChapter3Tiles(
      resolved.sixWordDefaultWords,
      resolved.sixWordDefaultSentence
    ).map((t) => t.word);
    customCh3.hostEnvelopeWords = scrambledSix;
    customCh3.hostTargetSentence = resolved.sixWordDefaultSentence;

    const customCh4 = createInitialChapter4State();
    const defaultCards = resolved.chapter4DefaultCodeCards;
    (['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]).forEach((sym) => {
      const card = defaultCards[sym];
      customCh4.codeConfigs[sym] = {
        symbolId: card.symbolId,
        symbolLabel: card.symbolLabel,
        dossierTitle: card.dossierTitle,
        bookId: card.bookId,
        bookTitle: card.bookTitle,
        editionLabel: card.editionLabel,
        archivePage: card.archivePage,
        line: card.line,
        word: card.word,
        digitalPage: card.digitalPage,
        digitalLine: card.digitalLine,
        digitalWord: card.digitalWord,
        locationHint: card.locationHint,
        codexHeading: card.codexHeading,
        expectedWord: card.expectedWord,
        insertLines: [...card.insertLines],
        ruleFragmentText: card.ruleFragmentText,
        riddles: card.riddles.map((r) => ({ ...r })) as [
          Chapter4RiddleConfig,
          Chapter4RiddleConfig,
          Chapter4RiddleConfig,
        ],
      };
    });
    // Ensure starting chronology order isn't already solved
    const startChron = [...resolved.selectedStoryIds];
    if (
      startChron.every((id, i) => id === resolved.chapter4ChronologyOrderBookIds[i]) &&
      startChron.length >= 2
    ) {
      const tmp = startChron[0];
      startChron[0] = startChron[1];
      startChron[1] = tmp;
    }
    customCh4.chronologyOrder = startChron;

    const nextCustomState: ArchiveProgressState = {
      ...withSetup,
      chapter1Stage: 'intro',
      chapter1StartedByGuest: {},
      chapter1Envelopes: structuredClone(INITIAL_CHAPTER1_ENVELOPES),
      chapter1EnvelopeOwners: {},
      chapter1EnvelopeShared: {},
      chapter1ClueGroupsByGuest: {},
      chapter1ClueGroupStatusByGuest: {},
      chapter1Selections: {
        'unknown-1': '',
        'unknown-2': '',
        'unknown-3': '',
        'unknown-4': '',
      },
      chapter1SelectionsByGuest: {},
      chapter1Notes: {
        'unknown-1': '',
        'unknown-2': '',
        'unknown-3': '',
        'unknown-4': '',
      },
      chapter1NotesByGuest: {},
      chapter1ReviewStatus: 'none',
      chapter1ReviewStatusByGuest: {},
      chapter1ApprovedBy: undefined,
      chapter1ApprovedByByGuest: {},
      chapter1BookRevealUnlocked: false,
      chapter1VolumesUnwrappedByGuest: {},
      fourStoriesSolved: false,
      sixWordSolved: false,
      finalCipherSolved: false,
      revealedEvidenceIds: resolved.evidence.map((e) => e.id),
      chapter2: customCh2,
      chapter3: customCh3,
      chapter4: customCh4,
      unreliableArchive: { marksByGuest: {} },
      personalArchive: {
        currentDossier: null,
        savedDossiers: baseState.personalArchive?.savedDossiers || [],
        releasedToGuests: baseState.personalArchive?.releasedToGuests ?? true,
      },
      previousCases: mergePreviousCasesCollections(
        baseState.previousCases,
        loadPermanentPreviousCasesVault()
      ),
    };
    const syncedCustomCab = syncCabinetDrawersToApprovedMystery(
      baseState.cabinetOfSecrets,
      nextCustomState,
      true
    );
    return {
      ...nextCustomState,
      dailyGazette: createDefaultDailyGazetteState(nextCustomState),
      cabinetOfSecrets: {
        ...syncedCustomCab,
        drawers: syncedCustomCab.drawers.map((d) => ({
          ...d,
          isAvailable: false,
          isRevealed: false,
          openedByGuestIds: {},
          madeAvailableAt: undefined,
          revealedAt: undefined,
        })),
      },
    };
  };

  const restoreClassicStoryPreset = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const def = createClassicPresetSetupState();
      const restoredSetup: HostStorySetupState = {
        ...def,
        sherlockContent: prev.storyExpansionSetup?.sherlockContent,
        prideContent: prev.storyExpansionSetup?.prideContent,
        musketeersContent: prev.storyExpansionSetup?.musketeersContent,
        peterPanContent: prev.storyExpansionSetup?.peterPanContent,
      };
      return buildSeededChapterStateForSetup(prev, restoredSetup);
    });
  };

  const activateCustomMysterySetup = () => {
    archiveAudio.playChime();
    setState((prev) => {
      const curr = prev.storyExpansionSetup || createClassicPresetSetupState();
      const activatedSetup: HostStorySetupState = {
        ...curr,
        mode: 'custom-setup',
        status: 'activated',
        activatedAt: new Date().toISOString(),
        proposedMystery: curr.proposedMystery || buildDefaultProposedMystery(curr),
      };
      if (isClassicPresetActive(activatedSetup)) {
        const def = createClassicPresetSetupState();
        return buildSeededChapterStateForSetup(prev, {
          ...def,
          sherlockContent: curr.sherlockContent,
          prideContent: curr.prideContent,
          musketeersContent: curr.musketeersContent,
          peterPanContent: curr.peterPanContent,
        });
      }
      return buildSeededChapterStateForSetup(prev, activatedSetup);
    });
  };

  const resetGame = () => {
    archiveAudio.playLockClick();
    clearStoredGuestNameForRoom(roomId);
    setLocalGuestName('');
    localGuestNameRef.current = '';
    const nextId = rotateGuestIdForRoom(roomId);
    setLocalGuestId(nextId);
    localGuestIdRef.current = nextId;
    pendingResetRef.current = true;
    setState((prev) => {
      const fresh = createInitialState();
      const nextCounter = (prev.gameResetCounter || 0) + 1;
      lastHandledResetCounterRef.current = nextCounter;
      const prevArch = prev.archivistEnhancements;
      const resetArchivist: ArchivistEnhancementsState = prevArch
        ? {
            ...prevArch,
            atmosphereActive: false,
            sealedMessages: prevArch.sealedMessages.map((m) => ({
              ...m,
              revealedByHost: false,
              dismissedByGuestIds: {},
            })),
            correspondence: prevArch.correspondence.map((c) => ({
              ...c,
              unlockedByHost: false,
              dismissedByGuestIds: {},
            })),
            finalRegister: {
              ...prevArch.finalRegister,
              unlockedByHost: false,
            },
          }
        : createDefaultArchivistEnhancements();
      const keptSetup = prev.storyExpansionSetup || createClassicPresetSetupState();
      const baseReset: ArchiveProgressState = {
        ...fresh,
        playMode: prev.playMode || 'host-analogue',
        gameResetCounter: nextCounter,
        activePage: prev.activePage === 'host-desk' ? 'host-desk' : 'prologue',
        soundEnabled: prev.soundEnabled,
        customTexts: prev.customTexts,
        hostChecklistCompleted: prev.hostChecklistCompleted,
        hostPinEnabled: prev.hostPinEnabled,
        hostPin: prev.hostPin,
        hostName: prev.hostName || '',
        archivistEnhancements: resetArchivist,
        secretReadingRoom: prev.secretReadingRoom
          ? { ...prev.secretReadingRoom, isOpen: false }
          : createDefaultSecretReadingRoomState(),
        archivistPrivateDesk: prev.archivistPrivateDesk
          ? {
              ...prev.archivistPrivateDesk,
              lastTriggeredCue: undefined,
              items: prev.archivistPrivateDesk.items.map((item) => ({
                ...item,
                revealed: false,
                revealedAt: undefined,
                dismissedByGuestIds: {},
              })),
            }
          : createDefaultArchivistPrivateDeskState(),
        connectionsWall: prev.connectionsWall?.preserved
          ? prev.connectionsWall
          : {
              ...createDefaultConnectionsWallState(),
              snapshots: prev.connectionsWall?.snapshots || [],
            },
        dailyGazette: createDefaultDailyGazetteState(),
        unreliableArchive: { marksByGuest: {} },
        personalArchive: {
          currentDossier: null,
          savedDossiers: prev.personalArchive?.savedDossiers || [],
          releasedToGuests: true,
        },
        cabinetOfSecrets: (() => {
          const synced = syncCabinetDrawersToApprovedMystery(
            prev.cabinetOfSecrets,
            { ...fresh, storyExpansionSetup: keptSetup },
            false
          );
          return {
            ...synced,
            drawers: synced.drawers.map((d) => ({
              ...d,
              isAvailable: false,
              isRevealed: false,
              openedByGuestIds: {},
              madeAvailableAt: undefined,
              revealedAt: undefined,
            })),
          };
        })(),
        previousCases: mergePreviousCasesCollections(
          prev.previousCases,
          loadPermanentPreviousCasesVault()
        ),
        storyExpansionSetup: keptSetup,
      };
      return isClassicPresetActive(keptSetup)
        ? baseReset
        : buildSeededChapterStateForSetup(baseReset, keptSetup);
    });
  };

  void FOUR_STORY_BOOKS;

  return (
    <ArchiveContext.Provider
      value={{
        state,
        navigateTo,
        toggleSound,
        roomId,
        hasJoinedTable,
        recentTables,
        localGuestId,
        localGuestName,
        registerGuestPseudonym,
        saveNotebookPages,
        saveNotebookState,
        confirmInitialLedgerColor,
        notebookEntryToast,
        dismissNotebookEntryToast,
        flushNotebookEntryToast,
        notebookOpenRequest,
        requestOpenNotebook,
        clearNotebookOpenRequest,
        fetchSavedRooms,
        deleteSavedRoom,
        deleteUnusedRooms,
        isCurrentRoomDeleted,
        enterTable,
        setPlayMode,
        leaveTable,
        setRoomId,
        connectedDevicesCount,
        guestPresence,
        lanUrls,
        syncStatus,
        unfoldPrologue,
        confirmInvestigationBegun,
        beginChapter1Investigation,
        setChapter1Stage,
        setEnvelopeStatus,
        setChapter1EnvelopeShared,
        assignChapter1ClueToGroup,
        resetChapter1ClueGroups,
        verifyChapter1ClueGroups,
        setEnvelopeHostNote,
        setChapter1Selection,
        setChapter1Note,
        submitChapter1Collection,
        verifyAndProceedChapter1,
        hostApproveChapter1,
        hostRejectChapter1,
        hostUnlockChapter1BookReveal,
        unwrapChapter1Volumes,
        completeChapter1VolumesFound,
        resetChapter1,
        checkChapter1MatchesKey,
        enterChapter2WitnessRoom,
        hostForceEnterAllWitnessRoom,
        setChapter2Stage,
        toggleChapter2WitnessReviewed,
        toggleChapter2EvidenceExamined,
        setChapter2EvidenceNote,
        setChapter2WitnessNote,
        selectChapter2Question,
        voteChapter2Interrogation,
        hostRevealChapter2Answer,
        hostUnlockExtraordinaryQuestion,
        setExtraordinaryWitness,
        voteChapter2ExtraordinaryWitness,
        setExtraordinaryRecordedQuestion,
        hostCompleteExtraordinaryQuestion,
        updateChapter2Report,
        toggleReportEvidenceSelection,
        submitChapter2ReportStep,
        hostApproveChapter2ReportStep,
        hostRejectChapter2ReportStep,
        guestSubmitOwnChapter2Report,
        hostSubmitChapter2Report,
        closeChapter2Investigation,
        resetChapter2,
        beginChapter3Examination,
        setChapter3Stage,
        hostSelectChapter3Question,
        hostSelectChapter3Guest,
        hostToggleRevealQuestion,
        submitChapter3GuestAnswer,
        lockChapter3ChoiceOption,
        revealChapter3ChoiceResult,
        advanceChapter3NextQuestion,
        submitChapter3TypedAnswer,
        hostVerifyChapter3TypedAnswer,
        hostMarkChapter3Answer,
        hostToggleGuestEnvelope,
        hostResetChapter3Guest,
        proceedToChapter3Envelopes,
        openChapter3Envelope,
        openAllChapter3Envelopes,
        enterChapter3ArrangeWorkspace,
        hostUnlockSixWordStage,
        hostSetSixEnvelopeWord,
        hostSetSixWordTargetSentence,
        hostSetEnvelopeWordBySize,
        hostSetTargetSentenceBySize,
        setChapter3GuestSlot,
        swapChapter3GuestSlots,
        submitChapter3Arrangement,
        hostApproveChapter3Arrangement,
        hostRejectChapter3Arrangement,
        hostRevealChapter3Sentence,
        closeChapter3Examination,
        resetChapter3,
        openLostCatalogue,
        setChapter4Stage,
        setChapter4CatalogueSelection,
        submitChapter4Catalogue,
        hostApproveChapter4Catalogue,
        hostRejectChapter4Catalogue,
        continueToChronology,
        moveChapter4ChronologyBook,
        submitChapter4Chronology,
        hostApproveChapter4Chronology,
        hostRejectChapter4Chronology,
        continueToBookCodes,
        hostToggleChapter4CodesUnlocked,
        hostToggleChapter4ApprovalMode,
        hostUpdateChapter4CodeConfig,
        hostUpdateChapter4RiddleConfig,
        claimChapter4Scribe,
        setChapter4RiddleInput,
        submitChapter4Riddle,
        hostApproveChapter4Riddle,
        hostRejectChapter4Riddle,
        hostApproveAllMatchingChapter4Riddles,
        moveChapter4RuleFragment,
        swapChapter4RuleFragments,
        submitChapter4Rule,
        hostApproveChapter4Rule,
        hostRejectChapter4Rule,
        setChapter4SubmittedWord,
        submitChapter4Word,
        submitAllChapter4Words,
        hostApproveChapter4Word,
        hostRejectChapter4Word,
        hostApproveAllMatchingChapter4Words,
        proceedToFinalMessage,
        moveChapter4WordTile,
        swapChapter4WordTiles,
        submitChapter4FinalMessage,
        hostApproveChapter4FinalMessage,
        hostRejectChapter4FinalMessage,
        acknowledgeFinalMessageFound,
        hostMarkEnvelopeRecovered,
        hostUnlockAliceLetter,
        openAliceLetterForSelf,
        hostUnlockMysteryExplanation,
        hostToggleClosingWords,
        hostToggleTimeSecret,
        requestTimeSecretForSelf,
        closeTheArchiveChapter4,
        resetChapter4,
        toggleMilestone,
        confirmDisappearanceCheckpoint,
        confirmStarterCheckpoint,
        confirmRisottoCheckpoint,
        confirmDessertCheckpoint,
        skipCourseCheckpoint,
        toggleRevealWitness,
        setWitnessObservation,
        toggleRevealEvidence,
        setEvidenceNote,
        addBoardEntry,
        removeBoardEntry,
        setCipherBookOrder,
        setCipherWord,
        validateFinalCipher,
        solveFinalCipherByHost,
        setInvestigatorName,
        setChapterUnlocked,
        toggleHideDiscoveryEntry,
        acknowledgeDiscoveriesForSelf,
        resetDiscoveryEntry,
        toggleChecklistItem,
        setHostPinSettings,
        setHostName,
        updateCustomTexts,
        restoreDefaultTexts,
        hostRemoveGuest,
        resetGame,
        updateArchivistFeatures,
        updateArchivistOwlSettings,
        updateArchivistOwlDialogue,
        updateArchivistBell,
        ringArchivistBell,
        updateSealedMessage,
        dismissSealedMessage,
        updateCorrespondenceItem,
        dismissCorrespondenceItem,
        setArchiveAtmosphereActive,
        setArchiveAtmosphereScene,
        updateFinalRegister,
        restoreDefaultArchivistEnhancements,
        updateStoryExpansionSetup,
        activateCustomMysterySetup,
        restoreClassicStoryPreset,
        setSecretReadingRoomOpen,
        updateSecretReadingRoom,
        resetSecretReadingRoomPlacement,
        setPrivateDeskDrawer,
        selectPrivateDeskItem,
        setPrivateDeskCandlelight,
        updatePrivateDeskItem,
        addPrivateDeskItem,
        deletePrivateDeskItem,
        revealPrivateDeskItem,
        hidePrivateDeskItem,
        dismissPrivateDeskReveal,
        triggerPrivateDeskSoundCue,
        ringPrivateDeskBell,
        pressPrivateDeskWaxSeal,
        syncPrivateDeskWitnessIntros,
        restoreDefaultPrivateDesk,
        pinCatalogItemToWall,
        addWallNoteOrTheory,
        updateWallNode,
        removeWallNode,
        connectWallNodes,
        updateWallEdge,
        removeWallEdge,
        hostSetWallPreserved,
        hostSetWallNotice,
        hostClearConnectionsWall,
        hostSaveWallSnapshot,
        hostRestoreWallSnapshot,
        hostDeleteWallSnapshot,
        updateGazetteEdition,
        refreshGazetteEditionFromState,
        publishGazetteEdition,
        unpublishGazetteEdition,
        selectHostGazetteEdition,
        selectGuestGazetteEdition,
        markGazetteEditionRead,
        restoreDefaultGazette,
        setUnreliableArchiveMark,
        clearUnreliableArchiveMarksForSelf,
        generateOrRefreshPersonalArchive,
        updatePersonalArchiveDraft,
        saveCurrentDossierToPersonalArchive,
        loadSavedDossierAsCurrent,
        deleteSavedPersonalArchiveDossier,
        setPersonalArchiveReleasedToGuests,
        resetPersonalArchiveDraft,
        setCabinetDrawerAvailable,
        setCabinetDrawerRevealed,
        setAllCabinetDrawersState,
        updateCabinetDrawer,
        updateCabinetSettings,
        syncCabinetToApprovedMystery,
        openCabinetDrawerAsGuest,
        archiveCurrentInvestigation,
      }}
    >
      {children}
    </ArchiveContext.Provider>
  );
}

export function useArchive(): ArchiveContextValue {
  const ctx = useContext(ArchiveContext);
  if (!ctx) {
    throw new Error('useArchive must be used within ArchiveProvider');
  }
  return ctx;
}
