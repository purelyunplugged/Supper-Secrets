export type ChapterId =
  | 'prologue'
  | 'four-stories'
  | 'witnesses'
  | 'six-word-story'
  | 'final-cipher'
  | 'epilogue';

export type ClassicStoryId =
  | 'alice-in-wonderland'
  | 'the-great-gatsby'
  | 'romeo-and-juliet'
  | 'frankenstein';

export type UpcomingStoryId =
  | 'sherlock-holmes'
  | 'pride-and-prejudice'
  | 'the-three-musketeers'
  | 'peter-pan';

export type LiteraryStoryId = ClassicStoryId | UpcomingStoryId;

export type StoryPageId = `story:${LiteraryStoryId}`;

export type PageId =
  | ChapterId
  | 'host-desk'
  | 'archivist-private-desk'
  | 'secret-reading-room'
  | 'living-timeline'
  | 'portrait-gallery'
  | 'connections-wall'
  | 'literary-atlas'
  | 'daily-gazette'
  | 'personal-archive'
  | 'unclaimed-secrets'
  | StoryPageId;

export type ArchivePlayMode = 'host-analogue' | 'digital-hostless';

export type ApprovalSource = 'host' | 'archive';

export interface NavItem {
  id: PageId;
  label: string;
  shortLabel: string;
  isChapter: boolean;
}

export type EnvelopeStatus = 'not-opened' | 'opened' | 'discussed';

export type Chapter1ClueGroupId = 'group-1' | 'group-2' | 'group-3' | 'group-4';

export interface EnvelopeState {
  id: string;
  romanNumeral: string;
  label: string;
  status: EnvelopeStatus;
  hostNote?: string;
}

export type UnknownWorkSymbol =
  | 'white-rabbit'
  | 'green-light'
  | 'red-rose'
  | 'creature'
  | 'magnifying-lens'
  | 'wax-seal'
  | 'fleur-de-lis'
  | 'second-star';

export interface UnknownWorkCard {
  id: string;
  heading: string;
  symbol: UnknownWorkSymbol;
  symbolTitle: string;
}

export type Chapter1Stage =
  | 'intro'
  | 'investigate'
  | 'submitted'
  | 'restored'
  | 'reveal'
  | 'completed';

export type Chapter1ReviewStatus = 'none' | 'incorrect' | 'correct';

// Chapter II — The Witnesses Types
export type Chapter2Stage =
  | 'intro'
  | 'workspace'
  | 'extraordinary'
  | 'report'
  | 'recorded'
  | 'complete';

export type QuestionChoice = 'A' | 'B';

export interface WitnessInterrogationState {
  selectedQuestion: QuestionChoice | null;
  answerRevealed: boolean;
  revealedAnswerText: string | null;
}

export interface ExtraordinaryQuestionState {
  unlockedByHost: boolean;
  selectedWitnessId: string;
  recordedQuestion: string;
  completed: boolean;
}

export type InvestigatorsArchiveEntryId =
  | 'prologue'
  | 'chapter1'
  | 'chapter2'
  | 'chapter3'
  | 'chapter4'
  | 'epilogue';

export type Chapter2ReportStepKey =
  | 'q1WhoMurdered'
  | 'q2ReallyMurdered'
  | 'q3TryingToDo'
  | 'q4PossibleRoute'
  | 'q5SignificantEvidence'
  | 'q6AssistingWitnesses'
  | 'q7LeastReliable'
  | 'q8Unexplained';

export type Chapter2ReportStepStatus = 'none' | 'pending_host' | 'approved' | 'rejected';

export interface Chapter2ReportStepReview {
  status: Chapter2ReportStepStatus;
  submittedByGuestId?: string;
  submittedByName?: string;
  hostNote?: string;
  approvedBy?: ApprovalSource;
}

export interface InvestigatorsReportState {
  q0WhoMurdered: string;
  q0IsSheReallyMurdered: string;
  q1TryingToDo: string;
  q2PossibleRoute: string;
  q3SignificantEvidenceIds: string[];
  q3EvidenceNote: string;
  q4AssistingWitnesses: string;
  q5LeastReliable: string;
  q6Unexplained: string;
  signature: string;
  submitted: boolean;
  stepReviews: Record<Chapter2ReportStepKey, Chapter2ReportStepReview>;
}

export interface Chapter2State {
  stage: Chapter2Stage;
  enteredWitnessRoomByGuest?: Record<string, boolean>;
  reviewedWitnessIds: string[];
  reviewedWitnessIdsByGuest?: Record<string, string[]>;
  examinedEvidenceIds: string[];
  examinedEvidenceIdsByGuest?: Record<string, string[]>;
  evidenceNotes: Record<string, string>;
  evidenceNotesByGuest?: Record<string, Record<string, string>>;
  witnessNotesByGuest?: Record<string, Record<string, string>>;
  interrogations: Record<string, WitnessInterrogationState>;
  interrogationVotesByGuest?: Record<string, Record<string, QuestionChoice>>;
  extraordinary: ExtraordinaryQuestionState;
  extraordinaryVotesByGuest?: Record<string, { witnessId: string; confirmed?: boolean }>;
  report: InvestigatorsReportState;
  reportsByGuest?: Record<string, InvestigatorsReportState>;
  completed: boolean;
}

// Chapter III — The Six-Word Story Types
export type Chapter3Stage =
  | 'intro'
  | 'quiz'
  | 'envelopes-earned'
  | 'arrange'
  | 'restored'
  | 'complete';

export type QuizOptionLetter = 'A' | 'B' | 'C' | 'D';

export type Chapter3QuestionTier = 'original' | 'level-1';

export interface Chapter3Question {
  id: number;
  numberLabel: string;
  bookTitle: string;
  prompt: string;
  options: Record<QuizOptionLetter, string>;
  tier?: Chapter3QuestionTier;
  tierLabel?: string;
}

export interface Chapter3AnsweredRecord {
  questionId: number;
  guestIndex: number;
  selectedOption?: QuizOptionLetter;
  typedAnswer?: string;
  guestId?: string;
  guestName?: string;
  isCorrect: boolean;
  approvedBy?: ApprovalSource;
}

export interface Chapter3TypedSubmission {
  questionId: number;
  guestIndex: number;
  guestId: string;
  guestName: string;
  typedAnswer: string;
  status: 'pending_host' | 'approved' | 'rejected';
  submittedAt: string;
}

export interface Chapter3ChoiceSubmission {
  questionId: number;
  guestIndex: number;
  guestId: string;
  guestName: string;
  selectedOption: QuizOptionLetter;
  status: 'locked' | 'revealed';
  submittedAt: string;
}

export interface Chapter3EnvelopeOwner {
  openedByGuestId: string;
  openedByGuestName: string;
  openedAt: string;
}

export interface Chapter3ArrangedTile {
  envelopeIndex: number;
  word: string;
}

export interface Chapter3GuestProgress {
  guestIndex: number;
  label: string;
  attempts: number;
  correctCount: number;
  earnedEnvelope: boolean;
  hostGrantedEnvelope?: boolean;
}

export type Chapter3SubmissionStatus = 'none' | 'submitted' | 'incorrect' | 'correct';

export interface Chapter3State {
  stage: Chapter3Stage;
  activeQuestionId: number;
  revealedQuestionId: number | null;
  selectedGuestIndex: number;
  currentTurnGuestId?: string | null;
  answeredQuestions: Record<number, Chapter3AnsweredRecord>;
  pendingTypedSubmissions: Record<number, Chapter3TypedSubmission>;
  pendingChoiceSubmissions?: Record<number, Chapter3ChoiceSubmission>;
  guests: Chapter3GuestProgress[];
  sixWordUnlockedByHost: boolean;
  openedEnvelopeIndices: number[];
  envelopeOwners: Record<number, Chapter3EnvelopeOwner>;
  // Host-editable envelope words & target sentence (supports 6, 7, or 8 envelopes)
  hostEnvelopeWords: string[];
  hostTargetSentence: string;
  hostEnvelopeWords7?: string[];
  hostTargetSentence7?: string;
  hostEnvelopeWords8?: string[];
  hostTargetSentence8?: string;
  guestArrangedSlots: string[];
  guestArrangedTiles: Chapter3ArrangedTile[];
  readyToArrangeByGuest?: Record<string, boolean>;
  arrangedTilesByGuest?: Record<string, Chapter3ArrangedTile[]>;
  submissionStatusByGuest?: Record<string, Chapter3SubmissionStatus>;
  submissionStatus: Chapter3SubmissionStatus;
  submissionApprovedBy?: ApprovalSource;
  submissionApprovedByByGuest?: Record<string, ApprovalSource>;
  restoredSentence: string;
  completed: boolean;
}

// Chapter IV — The Final Cipher Types
export type Chapter4SymbolId = 'rose' | 'creature' | 'rabbit' | 'green-light';

export type Chapter4Stage =
  | 'intro'
  | 'catalogue'
  | 'catalogue-restored'
  | 'chronology'
  | 'chronology-restored'
  | 'codes'
  | 'words-recovered'
  | 'final-message'
  | 'message-deciphered'
  | 'searching-clock'
  | 'envelope-recovered'
  | 'letter'
  | 'explanation'
  | 'complete';

export type Chapter4ReviewStatus = 'none' | 'submitted' | 'incorrect' | 'correct';

export interface Chapter4RiddleConfig {
  id: string;
  positionIndex: 1 | 2 | 3;
  prompt: string;
  expectedAnswer: number;
  sourceHint: string;
}

export interface Chapter4RiddleSubmission {
  enteredValue: string;
  status: Chapter4ReviewStatus;
  approvedBy?: ApprovalSource;
}

export interface Chapter4CodeConfig {
  symbolId: Chapter4SymbolId;
  symbolLabel: string;
  dossierTitle: string;
  bookId: string;
  bookTitle: string;
  editionLabel: string;
  archivePage: number;
  line: number;
  word: number;
  digitalPage: number;
  digitalLine: number;
  digitalWord: number;
  locationHint: string;
  codexHeading?: string;
  expectedWord: string;
  insertLines: string[];
  ruleFragmentText: string;
  riddles: [Chapter4RiddleConfig, Chapter4RiddleConfig, Chapter4RiddleConfig];
}

export interface Chapter4WordSubmission {
  enteredWord: string;
  status: Chapter4ReviewStatus;
  approvedBy?: ApprovalSource;
}

export interface Chapter4State {
  stage: Chapter4Stage;
  catalogueOpenedByGuest?: Record<string, boolean>;
  // Stage I — Restore the Dossiers & Publication Order
  catalogueSelections: Record<Chapter4SymbolId, string>;
  catalogueStatus: Chapter4ReviewStatus;
  catalogueSelectionsByGuest?: Record<string, Record<Chapter4SymbolId, string>>;
  catalogueStatusByGuest?: Record<string, Chapter4ReviewStatus>;
  catalogueApprovedBy?: ApprovalSource;
  catalogueApprovedByByGuest?: Record<string, ApprovalSource>;
  chronologyOrder: string[]; // array of bookIds
  chronologyStatus: Chapter4ReviewStatus;
  chronologyOrderByGuest?: Record<string, string[]>;
  chronologyStatusByGuest?: Record<string, Chapter4ReviewStatus>;
  chronologyApprovedBy?: ApprovalSource;
  chronologyApprovedByByGuest?: Record<string, ApprovalSource>;
  enteredChronologyByGuest?: Record<string, boolean>;
  // Stage II — The Archivist's Index (Rule + 12 Riddles + Coordinates + Words)
  enteredIndexByGuest?: Record<string, boolean>;
  codesUnlockedByHost: boolean;
  requireHostApprovalForIndex: boolean;
  ruleOrder: Chapter4SymbolId[];
  ruleStatus: Chapter4ReviewStatus;
  ruleOrderByGuest?: Record<string, Chapter4SymbolId[]>;
  ruleStatusByGuest?: Record<string, Chapter4ReviewStatus>;
  ruleApprovedBy?: ApprovalSource;
  ruleApprovedByByGuest?: Record<string, ApprovalSource>;
  activeScribeGuestId?: string | null;
  activeScribeName?: string | null;
  riddleSubmissions: Record<
    Chapter4SymbolId,
    [Chapter4RiddleSubmission, Chapter4RiddleSubmission, Chapter4RiddleSubmission]
  >;
  codeConfigs: Record<Chapter4SymbolId, Chapter4CodeConfig>;
  wordSubmissions: Record<Chapter4SymbolId, Chapter4WordSubmission>;
  // Stage III — The Final Instruction & Finale
  enteredFinalMessageByGuest?: Record<string, boolean>;
  finalWordTiles: Chapter4SymbolId[]; // order of symbolIds arranged by guests
  finalMessageStatus: Chapter4ReviewStatus;
  finalMessageApprovedBy?: ApprovalSource;
  enteredSearchingClockByGuest?: Record<string, boolean>;
  envelopeRecoveredByHost: boolean;
  letterUnlockedByHost: boolean;
  letterOpenedByGuest?: Record<string, boolean>;
  explanationUnlockedByHost: boolean;
  closingWordsUnlockedByHost?: boolean;
  timeSecretUnlockedByHost?: boolean;
  timeSecretRequestsByGuest?: Record<string, boolean>;
  completed: boolean;
}

export interface GuestProfile {
  guestId: string;
  clientId?: string;
  name: string;
  joinedAt: string;
}

export interface GuestPresenceEntry {
  guestId: string;
  guestName?: string;
  activePage: PageId;
  online: boolean;
  updatedAt: number;
}

export type LedgerCoverColorId = 'emerald' | 'burgundy' | 'mahogany' | 'umber' | 'midnight';

export type LedgerStickerId =
  | 'red-rose'
  | 'white-rabbit'
  | 'green-light'
  | 'pocket-watch'
  | 'golden-key'
  | 'drink-me'
  | 'wax-seal'
  | 'quill-ink'
  | 'magnifying-glass'
  | 'mask'
  | 'grandfather-clock'
  | 'hourglass'
  | 'candlestick'
  | 'teacup'
  | 'wax-envelope'
  | 'chalice'
  | 'velvet-book'
  | 'compass'
  | 'storm-lightning'
  | 'ribbon-bookmark';

export interface PlacedLedgerSticker {
  id: string;
  stickerId: LedgerStickerId;
  pageIndex: number;
  xPercent: number;
  yPercent: number;
  rotation?: number;
  scale?: number;
}

export interface PlacedLedgerNote {
  id: string;
  pageIndex: number;
  text: string;
  xPercent: number;
  yPercent: number;
  widthMode?: 'compact' | 'wide';
}

export type LedgerTabColorId = 'parchment' | 'crimson' | 'forest' | 'ochre' | 'navy';

export interface LedgerLeafTabMeta {
  label?: string;
  color?: LedgerTabColorId;
}

export interface NotebookEntryToast {
  id: number;
  chapterLabel: string;
  sourceLabel: string;
  excerpt: string;
}

export interface GuestNotebookState {
  pages: string[];
  coverColor?: LedgerCoverColorId;
  colorLocked?: boolean;
  stickers?: PlacedLedgerSticker[];
  noteBlocks?: PlacedLedgerNote[];
  leafTabs?: LedgerLeafTabMeta[];
  bookmarkedLeafIndex?: number | null;
  isOpen?: boolean;
  updatedAt: string;
}

export type CourseKey = 'starter' | 'risotto' | 'dessert';

export interface CoursePhotoSubmission {
  guestId: string;
  guestName: string;
  gradeWord: string;
  photoDataUrl: string;
  submittedAt: string;
}

export interface BookClue {
  id: string;
  title: string;
  author: string;
  year: number;
  acceptedAliases: string[];
  interpretation: string;
  spineColor: string;
  symbolName: 'rose' | 'creature' | 'rabbit' | 'green-light';
  symbolLabel: string;
  cipherReference: string;
  decodedWord: string;
}

export interface WitnessProfile {
  id: string;
  numberLabel: string;
  name: string;
  origin: string;
  portraitUrl: string;
  statement: string;
  questionA: string;
  questionB: string;
}

export interface EvidenceItem {
  id: string;
  numberLabel: string;
  title: string;
  description: string;
}

export type BoardCategory = 'witnesses' | 'evidence' | 'theories';

export interface BoardEntry {
  id: string;
  category: BoardCategory;
  title: string;
  notes: string;
  linkedWitnessId?: string;
  linkedEvidenceId?: string;
  createdAt: string;
}

export interface ScheduleItem {
  time: string;
  event: string;
  notes: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  category: string;
}

export interface HostNarrationBlock {
  id: string;
  phase: string;
  timing: string;
  cue: string;
  script: string;
}

export interface EditableTexts {
  archivistLetterTitle: string;
  archivistLetterBody: string;
  witnessStatements: Record<string, string>;
  evidenceDescriptions: Record<string, string>;
  cipherCoordinates: Record<string, string>;
  aliceLetterTitle: string;
  aliceLetterBody: string;
  epilogueResurrectionDetails?: string;
  epilogueResurrectionPublished?: boolean;
}

export type OwlMood =
  | 'idle'
  | 'greeting'
  | 'thinking'
  | 'speaking'
  | 'surprise'
  | 'achievement';

export type ArchivistStampLabel =
  | 'RECORD RESTORED.'
  | 'WITNESS EXAMINED.'
  | 'EVIDENCE CATALOGUED.'
  | 'CHAPTER COMPLETED.'
  | 'CIPHER DECODED.'
  | 'ARCHIVE RESTORED.';

export interface ArchivistFeatureFlags {
  owlGuide: boolean;
  archivistBell?: boolean;
  stamps: boolean;
  casefile: boolean;
  sealedMessages: boolean;
  catalogue: boolean;
  correspondence: boolean;
  sealedRedactions: boolean;
  atmosphereScreen: boolean;
  finalRegister: boolean;
}

export type ArchivistBellCategory = 'chapter-transition' | 'discovery' | 'announcement';

export interface ArchivistBellMessage {
  id: string;
  category: ArchivistBellCategory;
  label: string;
  mood: OwlMood;
  text: string;
}

export interface ArchivistBellState {
  availableToGuests: boolean;
  activeMessageId: string;
  messages: ArchivistBellMessage[];
  lastRungAt?: string;
  lastRungBy?: string;
  lastRungNonce?: number;
}

export interface ArchivistOwlSettings {
  reducedMotion: boolean;
  showIdleHints: boolean;
}

export interface ArchivistOwlDialogue {
  welcome: string;
  prologueConfirmed: string;
  chapter1Intro: string;
  chapter1Complete: string;
  chapter2Intro: string;
  chapter2Complete: string;
  witnessRoom: string;
  evidenceRoom: string;
  chapter3Intro: string;
  chapter3Complete: string;
  chapter4Intro: string;
  beforeFinalCipher: string;
  chapter4Complete: string;
  epilogueFinal: string;
  atmosphereLine: string;
}

export interface SealedArchivistMessage {
  id: string;
  timingLabel: string;
  title: string;
  body: string;
  revealedByHost: boolean;
  dismissedByGuestIds: Record<string, boolean>;
}

export type AtmosphereSceneId = 'hearth-fire' | 'library-armchairs' | 'moonlit-study';

export interface ArchivistCorrespondenceItem {
  id: string;
  kind: 'letter' | 'telegram';
  referenceCode: string;
  timingLabel: string;
  title: string;
  salutation: string;
  body: string;
  signOff: string;
  unlockedByHost: boolean;
  dismissedByGuestIds?: Record<string, boolean>;
}

export interface ArchivistFinalRegisterState {
  unlockedByHost: boolean;
  resolutionSummary: string;
}

export interface ArchivistEnhancementsState {
  features: ArchivistFeatureFlags;
  owlSettings: ArchivistOwlSettings;
  owlDialogue: ArchivistOwlDialogue;
  bell?: ArchivistBellState;
  sealedMessages: SealedArchivistMessage[];
  correspondence: ArchivistCorrespondenceItem[];
  atmosphereActive: boolean;
  atmosphereScene?: AtmosphereSceneId;
  finalRegister: ArchivistFinalRegisterState;
}

export type SecretRoomPlacementKind = 'none' | 'message' | 'document' | 'object';

export type SecretRoomDecorativeObjectId =
  | 'brass-hourglass'
  | 'crimson-wax-seal'
  | 'pocket-astrolabe'
  | 'pressed-nightshade-folio'
  | 'velvet-key-box';

export interface SecretReadingRoomState {
  isOpen: boolean;
  openedAt?: string;
  candlelightLevel: 'warm' | 'dim';
  placementKind: SecretRoomPlacementKind;
  messageTitle: string;
  messageBody: string;
  messageSignature: string;
  documentTitle: string;
  documentReference: string;
  documentBody: string;
  documentNote: string;
  decorativeObjectId: SecretRoomDecorativeObjectId;
  decorativeObjectLabel: string;
  decorativeObjectNote: string;
}

export interface ArchiveProgressState {
  activePage: PageId;
  playMode?: ArchivePlayMode;
  unlockedChapters: Record<ChapterId, boolean>;
  soundEnabled: boolean;
  gameResetCounter?: number;

  // Evening Progress Milestones & Course Grades
  milestones: {
    disappearanceCompleted: boolean;
    starterServed: boolean;
    chapter1Completed: boolean;
    chapter2Completed: boolean;
    risottoServed: boolean;
    chapter3Completed: boolean;
    dessertServed: boolean;
    chapter4Completed: boolean;
  };
  courseGrades: {
    starter: string;
    risotto: string;
    dessert: string;
  };

  // Prologue
  prologueUnfolded: boolean;
  prologueUnfoldedByGuest?: Record<string, boolean>;
  incidentConfirmedByGuest?: Record<string, boolean>;
  investigationConfirmed: boolean;

  // Chapter I — The Four Stories
  chapter1Stage: Chapter1Stage;
  chapter1StartedByGuest?: Record<string, boolean>;
  chapter1Envelopes: EnvelopeState[];
  chapter1EnvelopeOwners?: Record<string, { guestId: string; guestName: string }>;
  chapter1EnvelopeShared?: Record<string, boolean>;
  chapter1ClueGroupsByGuest?: Record<string, Record<string, Chapter1ClueGroupId>>;
  chapter1ClueGroupStatusByGuest?: Record<string, 'none' | 'incorrect' | 'correct'>;
  chapter1Selections: Record<string, string>;
  chapter1SelectionsByGuest?: Record<string, Record<string, string>>;
  chapter1Notes: Record<string, string>;
  chapter1NotesByGuest?: Record<string, Record<string, string>>;
  chapter1ReviewStatus: Chapter1ReviewStatus;
  chapter1ReviewStatusByGuest?: Record<string, Chapter1ReviewStatus>;
  chapter1ApprovedBy?: ApprovalSource;
  chapter1ApprovedByByGuest?: Record<string, ApprovalSource>;
  chapter1BookRevealUnlocked: boolean;
  chapter1VolumesUnwrappedByGuest?: Record<string, boolean>;

  // Chapter II — The Witnesses
  chapter2: Chapter2State;

  // Chapter III — The Six-Word Story
  chapter3: Chapter3State;

  // Chapter IV — The Final Cipher
  chapter4: Chapter4State;

  // Legacy/shared compatibility fields
  selectedBooks: [string, string, string, string];
  themeInput: string;
  fourStoriesSolved: boolean;

  revealedWitnessIds: string[];
  witnessObservations: Record<string, string>;
  revealedEvidenceIds: string[];
  evidenceNotes: Record<string, string>;
  boardEntries: BoardEntry[];

  sixWordOrder: string[];
  sixWordSolved: boolean;

  // Final Cipher legacy fields
  cipherBookOrder: string[];
  cipherWords: [string, string, string, string];
  finalCipherSolved: boolean;

  // Epilogue (3 to 8 investigators supported dynamically)
  investigatorNames: string[];

  // Investigators' Archive Visibility
  hiddenDiscoveryIds: InvestigatorsArchiveEntryId[];
  acknowledgedDiscoveriesByGuest?: Record<string, InvestigatorsArchiveEntryId[]>;

  // Multiplayer Guest Registry, Personal Notebooks & Course Photo Submissions
  guestProfiles: Record<string, GuestProfile>;
  removedGuestIds?: string[];
  notebookByGuest?: Record<string, GuestNotebookState>;
  courseSubmissions: Record<CourseKey, Record<string, CoursePhotoSubmission>>;

  // Host Desk
  hostChecklistCompleted: Record<string, boolean>;
  hostPinEnabled: boolean;
  hostPin: string;
  hostName?: string;
  customTexts: EditableTexts;

  // The Archivist's Grand Enhancement (Optional Host-Controlled Immersive Layer)
  archivistEnhancements?: ArchivistEnhancementsState;

  // The Secret Reading Room (Optional Atmospheric Victorian Wing Controlled by Host)
  secretReadingRoom?: SecretReadingRoomState;

  // The Archivist's Private Desk (Atmospheric Host-Only Antique Writing Desk)
  archivistPrivateDesk?: ArchivistPrivateDeskState;

  // The Connections Wall (Collaborative Shared Detective Evidence Board)
  connectionsWall?: ConnectionsWallState;

  // The Daily Archive Gazette (Victorian Broadsheet Editions Released & Edited by Host)
  dailyGazette?: DailyGazetteState;

  // The Unreliable Archive (Per-Guest Reliability Assessments on Discovered Records)
  unreliableArchive?: UnreliableArchiveState;

  // The Investigators' Personal Archive (End-of-Game Printable Archival Dossier)
  personalArchive?: PersonalArchiveState;

  // The Cabinet of Unclaimed Secrets (Six Host-Gated Antique Drawers for Selected Witnesses)
  cabinetOfSecrets?: CabinetOfSecretsState;

  // The Archive of Previous Cases (Permanent Host-Only Collection of Completed Investigations)
  previousCases?: PreviousCasesArchiveState;

  // Host-Only 8-Story Expansion Setup (Classic 4-Story Game remains default preset)
  storyExpansionSetup?: HostStorySetupState;
}

export type ConnectionsWallNodeCategory =
  | 'witness'
  | 'evidence'
  | 'location'
  | 'book'
  | 'event'
  | 'note'
  | 'theory';

export type ConnectionsWallPinColor = 'crimson' | 'brass' | 'emerald' | 'ivory';

export interface ConnectionsWallNode {
  id: string;
  sourceKey?: string;
  category: ConnectionsWallNodeCategory;
  title: string;
  subtitle: string;
  excerpt: string;
  authorGuestId: string;
  authorName: string;
  x: number;
  y: number;
  rotation: number;
  pinColor: ConnectionsWallPinColor;
  pinnedByHost?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectionsWallEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  color: ConnectionsWallPinColor;
  label: string;
  authorGuestId: string;
  authorName: string;
  createdAt: string;
}

export interface ConnectionsWallSnapshot {
  id: string;
  label: string;
  savedAt: string;
  savedBy: string;
  nodeCount: number;
  edgeCount: number;
  nodes: ConnectionsWallNode[];
  edges: ConnectionsWallEdge[];
}

export interface ConnectionsWallState {
  nodes: ConnectionsWallNode[];
  edges: ConnectionsWallEdge[];
  preserved: boolean;
  preservedAt?: string;
  preservedBy?: string;
  lastClearedAt?: string;
  lastClearedBy?: string;
  boardNotice: string;
  snapshots: ConnectionsWallSnapshot[];
}

export type PrivateDeskDrawerId =
  | 'announcements'
  | 'witness-intros'
  | 'sound-cues'
  | 'chapter-transitions'
  | 'final-reveals';

export type PrivateDeskSoundCueId =
  | 'none'
  | 'brass-bell'
  | 'archival-chime'
  | 'page-turn'
  | 'book-flip'
  | 'key-lock'
  | 'lock-click'
  | 'pocket-tick'
  | 'hearth-crackling'
  | 'midnight-ambient';

export type PrivateDeskItemKind =
  | 'letter'
  | 'folder'
  | 'announcement'
  | 'dossier'
  | 'cue-card'
  | 'sealed-reveal';

export type PrivateDeskObjectId =
  | 'brass-bell'
  | 'wax-seal'
  | 'pocket-watch'
  | 'quill-inkwell'
  | 'candle-taper';

export interface PrivateDeskItem {
  id: string;
  drawerId: PrivateDeskDrawerId;
  folderLabel: string;
  kind: PrivateDeskItemKind;
  title: string;
  subtitle: string;
  body: string;
  hostStageNote: string;
  soundCueId: PrivateDeskSoundCueId;
  linkedChapterId?: ChapterId;
  linkedWitnessId?: string;
  sealCode: string;
  revealed: boolean;
  revealedAt?: string;
  dismissedByGuestIds?: Record<string, boolean>;
  isCustom?: boolean;
}

export interface ArchivistPrivateDeskState {
  openDrawerId: PrivateDeskDrawerId;
  selectedItemId: string;
  candlelightBright: boolean;
  bellRingNonce: number;
  waxSealPressNonce: number;
  lastTriggeredCue?: {
    cueId: PrivateDeskSoundCueId;
    label: string;
    nonce: number;
    triggeredAt: string;
  };
  items: PrivateDeskItem[];
}

export type StoryAdditionStatus = 'classic-preset' | 'pending-addition' | 'ready';

export interface StoryVictimSlot {
  id: string;
  label: string;
  roleNote: string;
  isCanonicalClassic?: boolean;
  ready: boolean;
}

export interface StoryMechanicReadiness {
  storyPageReady: boolean;
  chapter1CluesReady: boolean;
  chapter2WitnessesReady: boolean;
  chapter3WordsReady: boolean;
  chapter4CipherReady: boolean;
}

export interface StoryExpansionEntry {
  id: LiteraryStoryId;
  pageId: StoryPageId;
  title: string;
  author: string;
  year: number;
  isClassicPreset: boolean;
  additionNumber: number;
  status: StoryAdditionStatus;
  editionNote: string;
  symbolLabel: string;
  spineColor: string;
  readerBookId?: string;
  archivalSummary: string;
  victimSlots: StoryVictimSlot[];
  mechanicReadiness: StoryMechanicReadiness;
}

export type HostStorySetupMode = 'classic-preset' | 'custom-setup';

export type HostStorySetupStatus =
  | 'preset-active'
  | 'drafting'
  | 'ready-for-review'
  | 'approved'
  | 'activated';

export interface SherlockClueCard {
  id: string;
  title: string;
  referenceTopic: string;
  text: string;
  solvableHint: string;
}

export interface SherlockWitnessPoolEntry {
  id: string;
  name: string;
  origin: string;
  traits: string;
  loyaltyPerspective: string;
  statement: string;
  secret: string;
  questionA: string;
  answerA: string;
  questionB: string;
  answerB: string;
  investigativeSignificance: string;
  characterGuide: string[];
}

export interface SherlockSecondarySuspect {
  id: string;
  name: string;
  storySource: string;
  roleSummary: string;
  suspicionAngle: string;
}

export interface SherlockEvidenceProp {
  id: string;
  title: string;
  categoryLabel: string;
  description: string;
  forensicNote: string;
  includedAsOptionalProp: boolean;
}

export interface SherlockMysteryTheme {
  id: string;
  title: string;
  description: string;
}

export interface SherlockQuizQuestion {
  id: number;
  prompt: string;
  options: Record<QuizOptionLetter, string>;
  correctOption: QuizOptionLetter;
  tier: Chapter3QuestionTier;
}

export interface SherlockExpansionEditableContent {
  literaryIdentity: string;
  mysteryStyle: string;
  symbolLabel: string;
  cipherWord: string;
  cipherReference: string;
  clueCards: SherlockClueCard[];
  witnesses: SherlockWitnessPoolEntry[];
  secondarySuspects: SherlockSecondarySuspect[];
  evidenceProps: SherlockEvidenceProp[];
  mysteryThemes: SherlockMysteryTheme[];
  quizQuestions: SherlockQuizQuestion[];
  approvedByHost: boolean;
  approvedAt?: string;
}

export interface PrideExpansionEditableContent {
  literaryIdentity: string;
  mysteryStyle: string;
  symbolLabel: string;
  cipherWord: string;
  cipherReference: string;
  clueCards: SherlockClueCard[];
  witnesses: SherlockWitnessPoolEntry[];
  secondarySuspects: SherlockSecondarySuspect[];
  evidenceProps: SherlockEvidenceProp[];
  mysteryThemes: SherlockMysteryTheme[];
  quizQuestions: SherlockQuizQuestion[];
  approvedByHost: boolean;
  approvedAt?: string;
}

export interface MusketeersExpansionEditableContent {
  literaryIdentity: string;
  mysteryStyle: string;
  symbolLabel: string;
  cipherWord: string;
  cipherReference: string;
  clueCards: SherlockClueCard[];
  witnesses: SherlockWitnessPoolEntry[];
  secondarySuspects: SherlockSecondarySuspect[];
  evidenceProps: SherlockEvidenceProp[];
  mysteryThemes: SherlockMysteryTheme[];
  quizQuestions: SherlockQuizQuestion[];
  approvedByHost: boolean;
  approvedAt?: string;
}

export interface PeterPanExpansionEditableContent {
  literaryIdentity: string;
  mysteryStyle: string;
  symbolLabel: string;
  cipherWord: string;
  cipherReference: string;
  clueCards: SherlockClueCard[];
  witnesses: SherlockWitnessPoolEntry[];
  secondarySuspects: SherlockSecondarySuspect[];
  evidenceProps: SherlockEvidenceProp[];
  mysteryThemes: SherlockMysteryTheme[];
  quizQuestions: SherlockQuizQuestion[];
  approvedByHost: boolean;
  approvedAt?: string;
}

export interface ProposedCustomMystery {
  title: string;
  themeTitle: string;
  themeDescription: string;
  prologueTitle: string;
  prologueBody: string;
  sixWordSentence: string;
  finalCipherSentence: string;
  victimLetterTitle: string;
  victimLetterBody: string;
  mysteryExplanationTitle: string;
  mysteryExplanationParagraphs: string[];
  hostClosingSpeechParagraphs: string[];
  cipherOverrides?: Partial<Record<Chapter4SymbolId, { expectedWord: string; locationHint: string; digitalPage: number; digitalLine: number; digitalWord: number }>>;
}

export interface HostStorySetupState {
  mode: HostStorySetupMode;
  classicCustomCourse?: boolean;
  selectedStoryIds: LiteraryStoryId[];
  selectedVictimStoryId: LiteraryStoryId | null;
  selectedVictimId: string;
  selectedVictimName: string;
  selectedWitnessIds?: string[];
  selectedMysteryThemeId?: string;
  proposedMystery?: ProposedCustomMystery;
  sherlockContent?: SherlockExpansionEditableContent;
  prideContent?: PrideExpansionEditableContent;
  musketeersContent?: MusketeersExpansionEditableContent;
  peterPanContent?: PeterPanExpansionEditableContent;
  status: HostStorySetupStatus;
  hostReviewApproved: boolean;
  hostReviewNotes: string;
  approvedAt?: string;
  activatedAt?: string;
}

export type GazetteEditionKind =
  | 'prologue'
  | 'chapter-1'
  | 'chapter-2'
  | 'chapter-3'
  | 'final-commemorative';

export interface GazetteDispatchColumn {
  id: string;
  rubric: string;
  headline: string;
  body: string;
}

export interface GazetteEditionRecord {
  id: string;
  kind: GazetteEditionKind;
  issueNumber: string;
  editionLabel: string;
  momentHint: string;
  dateline: string;
  mastheadMotto: string;
  bannerHeadline: string;
  deck: string;
  byline: string;
  leadTitle: string;
  leadBody: string;
  pullQuote: string;
  caption: string;
  dispatches: GazetteDispatchColumn[];
  notices: string[];
  isFinalEdition?: boolean;
  status: 'draft' | 'published';
  publishedAt?: string;
  editedByHost?: boolean;
  lastSyncedFromRevealAt?: string;
}

export interface DailyGazetteState {
  editions: GazetteEditionRecord[];
  selectedHostEditionId: string;
  selectedGuestEditionId?: string;
  readByGuestIds?: Record<string, string[]>;
}

export type ArchiveReliabilityStatus =
  | 'verified'
  | 'questionable'
  | 'contradicted'
  | 'unresolved';

export type UnreliableArchiveItemKind = 'document' | 'statement' | 'evidence';

export interface UnreliableArchiveMark {
  itemId: string;
  kind: UnreliableArchiveItemKind;
  status: ArchiveReliabilityStatus;
  note?: string;
  updatedByGuestId?: string;
  updatedByName?: string;
  updatedAt: string;
}

export interface UnreliableArchiveState {
  marksByGuest: Record<string, Record<string, UnreliableArchiveMark>>;
}

export interface PersonalArchiveBookEntry {
  id: string;
  title: string;
  author: string;
  year: string | number;
  symbolTitle: string;
  editionNote: string;
  summary: string;
}

export interface PersonalArchiveWitnessEntry {
  id: string;
  numberLabel: string;
  name: string;
  origin: string;
  portraitUrl?: string;
  statementExcerpt: string;
  revealedQuestion?: string;
  revealedAnswer?: string;
}

export interface PersonalArchiveEvidenceEntry {
  id: string;
  numberLabel: string;
  title: string;
  description: string;
  discoveredByNote?: string;
}

export interface PersonalArchiveDossier {
  id: string;
  archivalNumber: string;
  dossierTitle: string;
  caseSubtitle: string;
  investigationDate: string;
  generatedAt: string;
  updatedAt: string;
  dedicationNote: string;
  investigatorNames: string[];
  hostArchivistName: string;
  isFinalRevealUnlocked: boolean;
  selectedBooks: PersonalArchiveBookEntry[];
  victim: {
    name: string;
    bookTitle: string;
    summary: string;
  };
  witnesses: PersonalArchiveWitnessEntry[];
  discoveredEvidence: PersonalArchiveEvidenceEntry[];
  totalEvidenceInCase: number;
  groupTheory: string;
  sixWordFragment?: string;
  finalCipherMessage?: string;
  finalSolutionHeadline: string;
  finalSolutionSummary: string;
  finalSolutionFacts: string[];
  hostClosingNote: string;
  hootsworthSignatory: string;
  hootsworthAttestation: string;
  editedByHost?: boolean;
  savedAt?: string;
}

export interface PersonalArchiveState {
  currentDossier: PersonalArchiveDossier | null;
  savedDossiers: PersonalArchiveDossier[];
  releasedToGuests: boolean;
  lastHostReviewedAt?: string;
}

export interface CabinetOfSecretsDrawer {
  id: string;
  witnessId: string;
  drawerIndex: number;
  drawerNumberLabel: string;
  witnessName: string;
  witnessOrigin: string;
  witnessPortraitUrl?: string;
  artifactTitle: string;
  sealedSecretTitle: string;
  sealedSecretBody: string;
  archivalContextNote: string;
  hootsworthReaction: string;
  hootsworthMood: OwlMood;
  isAvailable: boolean;
  isRevealed: boolean;
  openedByGuestIds?: Record<string, string>;
  madeAvailableAt?: string;
  revealedAt?: string;
  editedByHost?: boolean;
}

export interface CabinetOfSecretsState {
  drawers: CabinetOfSecretsDrawer[];
  hootsworthReactionsEnabled: boolean;
  cabinetNotice: string;
  mysteryFingerprint?: string;
  lastSyncedAt?: string;
}

export type PreviousCaseCoverTheme =
  | 'emerald-gilt'
  | 'burgundy-wax'
  | 'walnut-brass'
  | 'midnight-slate';

export interface PreviousCaseCompletedChapter {
  id: ChapterId;
  romanNumeral: string;
  title: string;
  completed: boolean;
}

export interface PreviousCaseRecord {
  id: string;
  archivalCaseNumber: string;
  caseTitle: string;
  caseSubtitle: string;
  coverTheme: PreviousCaseCoverTheme;
  investigationDate: string;
  recordedAt: string;
  roomId: string;
  hostArchivistName: string;
  investigatorNames: string[];
  selectedBooks: PersonalArchiveBookEntry[];
  victim: {
    name: string;
    bookTitle: string;
    summary: string;
  };
  witnesses: PersonalArchiveWitnessEntry[];
  finalSolution: {
    headline: string;
    summary: string;
    facts: string[];
    sixWordFragment?: string;
    finalCipherMessage?: string;
  };
  completedChapters: PreviousCaseCompletedChapter[];
  savedPersonalArchive: PersonalArchiveDossier;
  hostNotes?: string;
  immutable: true;
}

export interface PreviousCasesArchiveState {
  cases: PreviousCaseRecord[];
  nextSequenceNumber: number;
}
