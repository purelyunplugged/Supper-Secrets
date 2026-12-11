import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookMarked, CheckCircle2, Lock, ScrollText, X } from 'lucide-react';
import { CHAPTER_BRIEFS } from '../data/archiveContent';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { getGuestReliabilityMark } from '../data/unreliableArchive';
import { useArchive } from '../context/ArchiveContext';
import { ArchiveProgressState, InvestigatorsArchiveEntryId } from '../types/archive';
import { ArchivistMilestoneStamp } from './ArchivistStamps';
import { HootsworthCompanionCard, ProfessorHootsworthSvg } from './ProfessorHootsworth';
import { ReliabilityStatusBadge, ReliabilityStatusControl } from './ReliabilityStatusControl';

function getCaseRecordDocumentId(id: InvestigatorsArchiveEntryId): string | null {
  if (id === 'prologue') return 'doc:prologue-report';
  if (id === 'chapter1') return 'doc:ch1-quartet';
  if (id === 'chapter3') return 'doc:ch3-fragment';
  return null;
}

export interface InvestigatorsArchiveDisplayEntry {
  id: InvestigatorsArchiveEntryId;
  stageCode: string;
  title: string;
  centralQuestion: string;
  unlocked: boolean;
  hiddenByHost: boolean;
  discoveryHeading: string;
  discoverySummary: string;
  verifiedFragment?: string;
  subDetails?: string[];
}

export function getInvestigatorsArchiveEntries(
  state: ArchiveProgressState
): InvestigatorsArchiveDisplayEntry[] {
  const hiddenSet = new Set(state.hiddenDiscoveryIds || []);
  const resolved = resolveActiveMystery(state);

  const prologueUnlocked =
    state.investigationConfirmed || state.milestones.disappearanceCompleted;

  const ch1Unlocked =
    state.fourStoriesSolved ||
    state.chapter1ReviewStatus === 'correct' ||
    state.chapter1BookRevealUnlocked ||
    state.milestones.chapter1Completed;

  const ch2Unlocked =
    state.chapter2.report.submitted ||
    state.chapter2.completed ||
    state.milestones.chapter2Completed;

  const ch3Unlocked =
    state.chapter3.submissionStatus === 'correct' ||
    state.chapter3.completed ||
    state.milestones.chapter3Completed ||
    state.sixWordSolved;

  const ch4Unlocked =
    state.chapter4.finalMessageStatus === 'correct' ||
    state.chapter4.completed ||
    state.milestones.chapter4Completed ||
    state.finalCipherSolved;

  const epilogueUnlocked =
    state.unlockedChapters.epilogue ||
    (state.chapter4.explanationUnlockedByHost &&
      (state.chapter4.stage === 'explanation' || state.chapter4.stage === 'complete'));

  return [
    {
      id: 'prologue',
      stageCode: 'PROLOGUE',
      title: 'The Incident',
      centralQuestion: CHAPTER_BRIEFS.prologue.centralQuestion,
      unlocked: prologueUnlocked && !hiddenSet.has('prologue'),
      hiddenByHost: hiddenSet.has('prologue'),
      discoveryHeading: CHAPTER_BRIEFS.prologue.discoveryHeading,
      discoverySummary: CHAPTER_BRIEFS.prologue.discoverySummary,
    },
    {
      id: 'chapter1',
      stageCode: 'CHAPTER I',
      title: 'The Four Stories',
      centralQuestion: CHAPTER_BRIEFS.chapter1.centralQuestion,
      unlocked: ch1Unlocked && !hiddenSet.has('chapter1'),
      hiddenByHost: hiddenSet.has('chapter1'),
      discoveryHeading: CHAPTER_BRIEFS.chapter1.discoveryHeading,
      discoverySummary: CHAPTER_BRIEFS.chapter1.discoverySummary,
      subDetails:
        ch1Unlocked && !hiddenSet.has('chapter1')
          ? resolved.revealVolumes.map((v) => `${v.title} — ${v.symbolTitle}`)
          : undefined,
    },
    {
      id: 'chapter2',
      stageCode: 'CHAPTER II',
      title: 'The Witnesses',
      centralQuestion: CHAPTER_BRIEFS.chapter2.centralQuestion,
      unlocked: ch2Unlocked && !hiddenSet.has('chapter2'),
      hiddenByHost: hiddenSet.has('chapter2'),
      discoveryHeading: CHAPTER_BRIEFS.chapter2.discoveryHeading,
      discoverySummary: CHAPTER_BRIEFS.chapter2.discoverySummary,
    },
    {
      id: 'chapter3',
      stageCode: 'CHAPTER III',
      title: 'The Six-Word Story',
      centralQuestion: CHAPTER_BRIEFS.chapter3.centralQuestion,
      unlocked: ch3Unlocked && !hiddenSet.has('chapter3'),
      hiddenByHost: hiddenSet.has('chapter3'),
      discoveryHeading: CHAPTER_BRIEFS.chapter3.discoveryHeading,
      discoverySummary: CHAPTER_BRIEFS.chapter3.discoverySummary,
      verifiedFragment:
        ch3Unlocked && !hiddenSet.has('chapter3') && state.chapter3.restoredSentence.trim()
          ? state.chapter3.restoredSentence.trim()
          : undefined,
    },
    {
      id: 'chapter4',
      stageCode: 'CHAPTER IV',
      title: 'The Final Cipher',
      centralQuestion: CHAPTER_BRIEFS.chapter4.centralQuestion,
      unlocked: ch4Unlocked && !hiddenSet.has('chapter4'),
      hiddenByHost: hiddenSet.has('chapter4'),
      discoveryHeading: CHAPTER_BRIEFS.chapter4.discoveryHeading,
      discoverySummary: CHAPTER_BRIEFS.chapter4.discoverySummary,
    },
    {
      id: 'epilogue',
      stageCode: 'EPILOGUE',
      title: 'The Truth',
      centralQuestion: CHAPTER_BRIEFS.epilogue.centralQuestion,
      unlocked: epilogueUnlocked && !hiddenSet.has('epilogue'),
      hiddenByHost: hiddenSet.has('epilogue'),
      discoveryHeading: CHAPTER_BRIEFS.epilogue.discoveryHeading,
      discoverySummary: CHAPTER_BRIEFS.epilogue.discoverySummary,
    },
  ];
}

function getEntryStampLabel(id: InvestigatorsArchiveEntryId) {
  switch (id) {
    case 'chapter2':
      return 'WITNESS EXAMINED.' as const;
    case 'chapter4':
      return 'CIPHER DECODED.' as const;
    case 'epilogue':
      return 'ARCHIVE RESTORED.' as const;
    default:
      return 'RECORD RESTORED.' as const;
  }
}

function CasefileSummaryStrip({ state }: { state: ArchiveProgressState }) {
  const arch = state.archivistEnhancements;
  if (!arch?.features?.casefile) return null;
  const resolved = resolveActiveMystery(state);

  const ch1Solved =
    state.fourStoriesSolved ||
    state.chapter1ReviewStatus === 'correct' ||
    state.chapter1BookRevealUnlocked ||
    state.milestones.chapter1Completed;
  const ch2Open = state.unlockedChapters.witnesses && state.chapter2.stage !== 'intro';
  const interrogationsDone = Object.values(state.chapter2.interrogations || {}).filter(
    (i) => i.answerRevealed
  ).length;
  const ch3Solved =
    state.chapter3.submissionStatus === 'correct' ||
    state.chapter3.completed ||
    state.sixWordSolved;
  const ch4Solved =
    state.chapter4.finalMessageStatus === 'correct' ||
    state.chapter4.completed ||
    state.finalCipherSolved;

  return (
    <div className="mb-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
      <div className="border border-[#C9A86A]/30 bg-[#08150F] px-3 py-2.5">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#C9A86A]/85">
          Restored Volumes
        </p>
        <p className="font-display text-base font-semibold text-[#F2E4C4] mt-0.5">
          {ch1Solved ? '4 of 4 Identified' : 'Pending Ch. I'}
        </p>
      </div>
      <div className="border border-[#C9A86A]/30 bg-[#08150F] px-3 py-2.5">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#C9A86A]/85">
          Testimonies &amp; Exhibits
        </p>
        <p className="font-display text-base font-semibold text-[#F2E4C4] mt-0.5">
          {ch2Open ? `${interrogationsDone}/6 Questioned · 6 Exhibits` : 'Sealed Until Ch. II'}
        </p>
      </div>
      <div className="border border-[#C9A86A]/30 bg-[#08150F] px-3 py-2.5">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#C9A86A]/85">
          Recovered Fragment
        </p>
        <p className="font-display text-base font-semibold text-[#F2E4C4] truncate mt-0.5">
          {ch3Solved && state.chapter3.restoredSentence.trim()
            ? `“${state.chapter3.restoredSentence.trim()}”`
            : 'Pending Ch. III'}
        </p>
      </div>
      <div className="border border-[#C9A86A]/30 bg-[#08150F] px-3 py-2.5">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#C9A86A]/85">
          Final Instruction
        </p>
        <p className="font-display text-base font-semibold text-[#F2E4C4] mt-0.5">
          {ch4Solved
            ? resolved.isClassicPreset
              ? 'LOOK BEHIND THE CLOCK'
              : resolved.chapter4FinalMessageTarget
            : 'Pending Ch. IV'}
        </p>
      </div>
    </div>
  );
}

function ArchiveEntryTimelineList({
  entries,
  compact = false,
  casefileEnabled = true,
  redactionsEnabled = true,
}: {
  entries: InvestigatorsArchiveDisplayEntry[];
  compact?: boolean;
  casefileEnabled?: boolean;
  redactionsEnabled?: boolean;
}) {
  const { state, localGuestId } = useArchive();

  return (
    <div className="space-y-3.5">
      {entries.map((entry, idx) => {
        const recordDocId = getCaseRecordDocumentId(entry.id);
        const recordMark = recordDocId
          ? getGuestReliabilityMark(state, localGuestId, recordDocId)
          : undefined;

        return (
          <article
            key={entry.id}
            className={`border p-4 sm:p-5 transition-colors ${
              entry.unlocked
                ? 'bg-[#F4EDE0] text-[#1C1917] border-[#C9A86A]'
                : 'bg-[#091711]/80 text-[#BFB49C] border-[#C9A86A]/20'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-current/15">
              <div className="flex items-center gap-2">
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.2em] ${
                    entry.unlocked ? 'text-[#785B2A]' : 'text-[#C9A86A]/70'
                  }`}
                >
                  0{idx + 1} · {entry.stageCode}
                </span>
                <span className="font-display text-lg font-semibold">{entry.title}</span>
              </div>

              {entry.unlocked ? (
                <div className="flex flex-wrap items-center gap-2">
                  {recordMark && (
                    <ReliabilityStatusBadge status={recordMark.status} variant="parchment" />
                  )}
                  {casefileEnabled && (
                    <ArchivistMilestoneStamp inline label={getEntryStampLabel(entry.id)} />
                  )}
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#11281E] text-[#DFCA9B] font-mono text-[9px] uppercase tracking-[0.16em]">
                    <CheckCircle2 className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.3} />
                    <span>Unsealed</span>
                  </span>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 border border-[#C9A86A]/25 text-[#BFB49C]/75 font-mono text-[9px] uppercase tracking-[0.16em]">
                  <Lock className="w-3 h-3" strokeWidth={1.25} />
                  <span>Sealed</span>
                </span>
              )}
            </div>

            {entry.unlocked ? (
              <div className="space-y-2 text-left">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B1B21]">
                  {entry.discoveryHeading}
                </p>
                <p
                  className={`${compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'} text-[#241B14] leading-relaxed`}
                >
                  {entry.discoverySummary}
                </p>
                {entry.verifiedFragment && (
                  <div className="bg-[#FAF6ED] border border-[#8C6D38]/45 px-3.5 py-2.5 text-center">
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#6B542E] mb-0.5">
                      Verified Six-Word Fragment
                    </p>
                    <p className="font-display text-lg font-semibold tracking-[0.06em] text-[#1C1917]">
                      “{entry.verifiedFragment}”
                    </p>
                  </div>
                )}
                {entry.subDetails && (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-xs text-[#3F372C]">
                    {entry.subDetails.map((detail) => (
                      <li
                        key={detail}
                        className="bg-[#FAF6ED] border border-[#8C6D38]/30 px-2.5 py-1.5"
                      >
                        {detail}
                      </li>
                    ))}
                  </ul>
                )}
                {recordDocId && (
                  <ReliabilityStatusControl
                    itemId={recordDocId}
                    kind="document"
                    variant="parchment"
                    compact
                    className="pt-2.5 mt-2.5 border-t border-[#8C6D38]/25"
                  />
                )}
              </div>
            ) : (
              <div className="text-left space-y-2">
                {redactionsEnabled && (
                  <div className="space-y-1.5" aria-hidden="true">
                    <div className="h-2 w-3/4 bg-[#030A07] border border-[#C9A86A]/10" />
                    <div className="h-2 w-1/2 bg-[#030A07] border border-[#C9A86A]/10" />
                  </div>
                )}
                <p className="text-xs italic text-[#BFB49C]/70">
                  {redactionsEnabled
                    ? '[REDACTED BY ORDER OF THE ARCHIVIST] — Pending Investigation.'
                    : 'Sealed Record — Pending Investigation.'}
                </p>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

export function InvestigatorsArchiveSection() {
  const { state } = useArchive();
  const entries = getInvestigatorsArchiveEntries(state);
  const unlockedCount = entries.filter((e) => e.unlocked).length;
  const arch = state.archivistEnhancements;
  const casefileEnabled = arch?.features?.casefile ?? true;
  const redactionsEnabled = arch?.features?.sealedRedactions ?? true;

  return (
    <section
      aria-labelledby="investigators-archive-inline-heading"
      className="archival-folio p-4 sm:p-8 mb-6 sm:mb-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 mb-5 border-b border-[#C9A86A]/25">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BookMarked className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.25} />
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
              Cumulative Case Ledger · {unlockedCount} of {entries.length} Unsealed
            </p>
          </div>
          <h2
            id="investigators-archive-inline-heading"
            className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]"
          >
            {casefileEnabled ? 'THE ARCHIVE CASEFILE' : 'THE INVESTIGATORS’ ARCHIVE'}
          </h2>
          <p className="text-xs sm:text-sm italic text-[#DFCA9B]/90 mt-0.5">
            What Have We Discovered?
          </p>
        </div>
        <p className="text-xs text-[#BFB49C] max-w-sm">
          Each verified finding is entered here chronologically as the evening progresses.
        </p>
      </div>

      {casefileEnabled && <CasefileSummaryStrip state={state} />}

      <ArchiveEntryTimelineList
        entries={entries}
        compact
        casefileEnabled={casefileEnabled}
        redactionsEnabled={redactionsEnabled}
      />
    </section>
  );
}

export function InvestigatorsArchiveModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { state } = useArchive();
  const entries = getInvestigatorsArchiveEntries(state);
  const unlockedCount = entries.filter((e) => e.unlocked).length;
  const arch = state.archivistEnhancements;
  const casefileEnabled = arch?.features?.casefile ?? true;
  const redactionsEnabled = arch?.features?.sealedRedactions ?? true;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="investigators-archive-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-3xl max-h-[92dvh] sm:max-h-[90vh] bg-[#0B1D15] border border-[#C9A86A]/65 shadow-[0_24px_60px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden"
          >
            <div className="px-5 sm:px-7 py-4 border-b border-[#C9A86A]/25 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {casefileEnabled && arch?.features?.owlGuide && (
                  <ProfessorHootsworthSvg mood="thinking" className="w-12 h-12 shrink-0" />
                )}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <ScrollText className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.25} />
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                      What Have We Discovered? · {unlockedCount}/6 Records Unsealed
                    </p>
                  </div>
                  <h2
                    id="investigators-archive-modal-title"
                    className="font-display text-2xl sm:text-3xl font-semibold text-[#F2E4C4]"
                  >
                    {casefileEnabled ? 'THE ARCHIVE’S CASEFILE' : 'THE INVESTIGATORS’ ARCHIVE'}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Investigators' Archive"
                className="p-2 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.4} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-7 bg-[#07130E]/75">
              {casefileEnabled && (
                <>
                  <CasefileSummaryStrip state={state} />
                  <HootsworthCompanionCard
                    compact
                    dismissible={false}
                    mood="thinking"
                    line="Only confirmed facts and verified findings enter this Casefile. Every sealed section awaits your table’s own proof."
                    className="mb-5"
                  />
                </>
              )}
              <ArchiveEntryTimelineList
                entries={entries}
                casefileEnabled={casefileEnabled}
                redactionsEnabled={redactionsEnabled}
              />
            </div>

            <div className="px-5 sm:px-7 py-3.5 border-t border-[#C9A86A]/20 bg-[#091711] flex items-center justify-between gap-3">
              <p className="text-[11px] text-[#BFB49C]">
                Locked records remain sealed until your table uncovers them.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                Close Ledger
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

