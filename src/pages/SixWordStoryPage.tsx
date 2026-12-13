import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lock,
  Mail,
  MailOpen,
  Send,
  Sparkles,
  Users,
  Utensils,
  XCircle,
} from 'lucide-react';
import { DEFAULT_ARCHIVIST_ENHANCEMENTS } from '../data/archiveContent';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { useArchive } from '../context/ArchiveContext';
import {
  computeChapter3ActiveTurn,
  ensureScrambledChapter3Tiles,
  getChapter3Config,
  getChapter3EarnedEnvelopesCount,
} from '../utils/chapter3Helpers';
import { archiveAudio } from '../utils/sound';
import { ArchivalDivider, UnderSupervisionStamp, WaxSealEmblem } from '../components/ArchivalIcons';
import { ArchiveProgressBar } from '../components/ArchiveProgressBar';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { CourseGradeModal, formatCourseGradeDisplay } from '../components/CourseGradeModal';
import { DiscoveryRecordCard, InvestigationBriefCard } from '../components/InvestigationBriefCard';
import { LockedChamber } from '../components/LockedChamber';
import { HootsworthCompanionCard } from '../components/ProfessorHootsworth';
import { ArchivistMilestoneStamp } from '../components/ArchivistStamps';
import { formatApprovalLabel } from '../utils/approvalLabel';
import { STORY_WORLD_LORE } from '../data/eightStoryNarrativeEngine';
import { LiteraryStoryId } from '../types/archive';
import { getTableInvestigatorRoster } from '../utils/investigatorImmersion';

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'] as const;

export function SixWordStoryPage() {
  const {
    state,
    localGuestId,
    guestPresence,
    beginChapter3Examination,
    setChapter3Stage,
    lockChapter3ChoiceOption,
    revealChapter3ChoiceResult,
    advanceChapter3NextQuestion,
    proceedToChapter3Envelopes,
    openChapter3Envelope,
    enterChapter3ArrangeWorkspace,
    setChapter3GuestSlot,
    swapChapter3GuestSlots,
    submitChapter3Arrangement,
    closeChapter3Examination,
    confirmDessertCheckpoint,
    skipCourseCheckpoint,
    navigateTo,
  } = useArchive();
  const isAppOnly = state.playMode === 'digital-hostless';

  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [dessertModalOpen, setDessertModalOpen] = useState(false);
  const [viewingEnvelopesInArrange, setViewingEnvelopesInArrange] = useState(false);

  const orderedProfiles = Object.values(state.guestProfiles || {}).sort(
    (a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.guestId.localeCompare(b.guestId)
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setViewingEnvelopesInArrange(false);
  }, [state.chapter3.stage]);

  if (!state.unlockedChapters['six-word-story']) {
    return (
      <LockedChamber
        chapterTitle="CHAPTER III — THE SIX-WORD STORY"
        message="The Archive Examination and six sealed word envelopes remain closed until the Host unseals Chapter III."
      />
    );
  }

  const ch3 = state.chapter3;
  const resolved = resolveActiveMystery(state);
  const roster = getTableInvestigatorRoster(state, localGuestId);
  const activeBookTitles = resolved.revealVolumes.map((v) => v.title).join(', ');
  const activeChamberSummary = Array.from(
    new Set(
      resolved.revealVolumes
        .map((v) => STORY_WORLD_LORE[v.id as LiteraryStoryId]?.chamberName)
        .filter(Boolean)
    )
  ).join(', ');
  const owlDialogue =
    state.archivistEnhancements?.owlDialogue || DEFAULT_ARCHIVIST_ENHANCEMENTS.owlDialogue;
  const activeGuestIds = Object.keys(state.guestProfiles || {});
  const effectiveGuestIds = activeGuestIds.length > 0 ? activeGuestIds : [localGuestId];

  const dessertSubmissionsMap = state.courseSubmissions?.dessert || {};
  const dessertSubmittedCount = effectiveGuestIds.filter((gid) =>
    Boolean(dessertSubmissionsMap[gid]?.gradeWord && dessertSubmissionsMap[gid]?.photoDataUrl)
  ).length;
  const localDessertSubmission = dessertSubmissionsMap[localGuestId];
  const pendingDessertNames = effectiveGuestIds
    .filter(
      (gid) => !(dessertSubmissionsMap[gid]?.gradeWord && dessertSubmissionsMap[gid]?.photoDataUrl)
    )
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

  const effectivePlayerCount =
    orderedProfiles.length > 0
      ? Math.min(8, orderedProfiles.length)
      : Math.max(1, ch3.guests.length);
  const cfg = getChapter3Config(effectivePlayerCount, ch3);
  const turn = computeChapter3ActiveTurn(ch3, orderedProfiles, state.investigatorNames);

  const totalGuestsCount = effectivePlayerCount;
  const totalEnvelopes = cfg.totalEnvelopes;
  const requiredTotalCorrect = cfg.totalRequiredCorrect;
  const answeredCount = Object.keys(ch3.answeredQuestions).length;
  const totalCorrectCount = Object.values(ch3.answeredQuestions).filter((r) => r.isCorrect).length;
  const activeGuestSlices = Array.from(
    { length: totalGuestsCount },
    (_, idx) =>
      ch3.guests[idx] || {
        guestIndex: idx,
        label: `Guest ${idx + 1}`,
        attempts: 0,
        correctCount: 0,
        earnedEnvelope: false,
      }
  );
  const totalEarnedEnvelopes = getChapter3EarnedEnvelopesCount(
    activeGuestSlices,
    cfg,
    totalGuestsCount
  );
  const hasHostEnvelopeOverride = activeGuestSlices.some((g) => Boolean(g.hostGrantedEnvelope));
  const enoughCorrectAndEnvelopes =
    turn.allRequiredComplete &&
    totalEarnedEnvelopes >= totalEnvelopes &&
    (hasHostEnvelopeOverride || totalCorrectCount >= requiredTotalCorrect);
  const canUnlockEnvelopes = enoughCorrectAndEnvelopes || ch3.sixWordUnlockedByHost;
  const openedIndices = ch3.openedEnvelopeIndices || [];
  const allEnvelopesOpened = openedIndices.length >= totalEnvelopes;

  const sixWordStoryStatus =
    ch3.stage === 'restored' || ch3.stage === 'complete' || ch3.completed
      ? 'Completed'
      : ch3.stage === 'arrange' || (ch3.stage === 'envelopes-earned' && canUnlockEnvelopes) || canUnlockEnvelopes
        ? 'Ready'
        : `Round ${turn.currentRound}`;

  // STAGE 1: Chapter III Introduction + Same-Page Readiness Gate
  if (ch3.stage === 'intro') {
    const allGuestsOnPage =
      orderedProfiles.length === 0 ||
      orderedProfiles.every((g) => {
        if (g.guestId === localGuestId) return true;
        return guestPresence[g.guestId]?.activePage === 'six-word-story';
      });
    const onPageCount = orderedProfiles.filter(
      (g) => g.guestId === localGuestId || guestPresence[g.guestId]?.activePage === 'six-word-story'
    ).length;

    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="archival-folio p-5 sm:p-14 text-center"
        >
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#C9A86A]/85 mb-2.5 sm:mb-3">
            THE CHAPTERED ARCHIVE
          </p>
          <h1 className="text-2xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-4 sm:mb-6">
            CHAPTER III — THE {totalEnvelopes}-WORD STORY
          </h1>

          <ArchivalDivider className="max-w-xs mx-auto mb-8" />

          <div className="max-w-xl mx-auto space-y-3 text-base sm:text-lg leading-snug text-[#EDE3CE]/92 mb-10">
            <p>
              {roster.hasNamedPlayers
                ? `${roster.addressedList}, you have identified the four restored volumes and questioned six conflicting witnesses.`
                : 'You have identified the four restored volumes and questioned six witnesses.'}
            </p>
            {resolved.isClassicPreset ? (
              <p className="text-[#DFCA9B]/90">
                Yet the sealed warning beneath the stone bench and the second unlabelled phial
                between the library desk and the garden arch still lack a clear connection.
              </p>
            ) : (
              <p className="text-[#DFCA9B]/90">
                Across {activeBookTitles} ({activeChamberSummary || 'the Private Wing'}), the
                exhibits and witness accounts point toward {resolved.victimName}—yet one withheld
                phrase still separates polite alibis from the truth.
              </p>
            )}
            <p>
              Yet {totalEnvelopes} sealed word fragments remain withheld. To claim them, the table
              progresses turn by turn — questions remain sealed until it is your turn.
            </p>
            <p>
              {effectivePlayerCount <= 5
                ? `In Round 1, every investigator answers 2 questions correctly to earn 1 envelope. In Round 2, investigators return to earn the remaining envelopes (${totalEnvelopes} total).`
                : `Every investigator answers 2 questions correctly to unlock ${totalEnvelopes} sealed envelopes across the table.`}
            </p>
            <p className="font-display italic text-xl sm:text-2xl text-[#DFCA9B] pt-2">
              Once all {totalEnvelopes} envelopes are earned, unseal them and arrange their words
              into a single sentence.
            </p>
          </div>

          <InvestigationBriefCard briefId="chapter3" className="mb-6 text-left" />

          <HootsworthCompanionCard
            mood="greeting"
            line={owlDialogue.chapter3Intro}
            compact
            className="mb-7 text-left"
          />

          {orderedProfiles.length > 0 && (
            <div className="max-w-lg mx-auto border border-[#C9A86A]/35 bg-[#0A1A13] p-4 sm:p-5 mb-7 text-center space-y-3">
              <div className="flex items-center justify-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#C9A86A]">
                <Users className="w-4 h-4" strokeWidth={1.25} />
                <span>
                  Same-Page Assembly ({onPageCount}/{orderedProfiles.length} on Chapter III)
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {orderedProfiles.map((g) => {
                  const ready =
                    g.guestId === localGuestId ||
                    guestPresence[g.guestId]?.activePage === 'six-word-story';
                  return (
                    <span
                      key={g.guestId}
                      className={`px-2.5 py-1 border text-[11px] inline-flex items-center gap-1.5 ${
                        ready
                          ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                          : 'border-amber-400/40 bg-amber-950/20 text-amber-200'
                      }`}
                    >
                      {ready ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Lock className="w-3 h-3" />
                      )}
                      <span>
                        {g.name}
                        {ready ? '' : ' (Not Here Yet)'}
                      </span>
                    </span>
                  );
                })}
              </div>
              {!allGuestsOnPage && (
                <p className="text-xs text-[#BFB49C]">
                  The Archive Examination remains locked until all joined investigators open
                  Chapter III on their devices.
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={!allGuestsOnPage}
            onClick={() => beginChapter3Examination(false)}
            className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.22em] font-semibold hover:bg-[#DFCA9B] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            <span>BEGIN THE ARCHIVE EXAMINATION</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
          </button>
        </motion.section>
      </div>
    );
  }

  // STAGE 6: Chapter III Complete + 22:15 Dessert Checkpoint
  if (ch3.stage === 'complete' || ch3.completed) {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="archival-folio p-5 sm:p-14 text-center"
        >
          <WaxSealEmblem label="III" className="mx-auto mb-6" />
          <p className="text-xs uppercase tracking-[0.26em] text-[#C9A86A] mb-3">
            Examination Concluded
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-6">
            CHAPTER III COMPLETE
          </h1>

          {ch3.restoredSentence && (
            <div className="border-y border-[#C9A86A]/35 py-6 px-4 mb-8 bg-[#07130E]/70 max-w-2xl mx-auto">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]/75 mb-2">
                Restored Six-Word Record
              </p>
              <p className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.06em] text-[#F2E4C4]">
                “{ch3.restoredSentence}”
              </p>
            </div>
          )}

          <div className="mb-6 flex justify-center">
            <ArchivistMilestoneStamp label="CHAPTER COMPLETED." showOwlBadge />
          </div>

          <HootsworthCompanionCard
            mood="achievement"
            line={owlDialogue.chapter3Complete}
            compact
            className="max-w-2xl mx-auto mb-7 text-left"
          />

          <div className="max-w-lg mx-auto space-y-2.5 text-base leading-snug text-[#EDE3CE]/90 mb-7">
            <p>
              {roster.hasNamedPlayers
                ? `${roster.addressedList}, all six fragments now stand in their rightful order.`
                : 'All six fragments have been placed in order.'}
            </p>
            {resolved.isClassicPreset ? (
              <p>
                Echoing Romeo’s sealed warning—<em>“Some doors are opened only once.”</em>—these
                words confront you with the central contradiction: if death’s door opens only once,
                who struck Alice in the library and how did she cross back?
              </p>
            ) : (
              <p>
                Together across {activeBookTitles}, these words sharpen every contradiction around{' '}
                {resolved.victimName}’s fate—leaving only the coded coordinates to locate who sealed
                the final record.
              </p>
            )}
            <p>Yet the Archive has not yet yielded its final secret.</p>
            <p className="font-display italic text-xl text-[#DFCA9B] pt-1">
              The next stage is Chapter IV — The Final Cipher.
            </p>
          </div>

          {!state.hiddenDiscoveryIds.includes('chapter3') && (
            <DiscoveryRecordCard
              briefId="chapter3"
              summaryOverride={
                ch3.restoredSentence
                  ? `Verified six-word statement entered into the Investigators’ Archive: “${ch3.restoredSentence}”`
                  : undefined
              }
              className="max-w-2xl mx-auto mb-8"
            />
          )}

          {/* 22:15 Final Course Tasting Card */}
          <div className="archival-card max-w-xl mx-auto p-5 mb-8 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Utensils className="w-5 h-5 text-[#C9A86A] mt-0.5 shrink-0" strokeWidth={1.15} />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                  22:15 · Final Course ({dessertSubmittedCount}/{effectiveGuestIds.length}{' '}
                  Submitted)
                </p>
                <p className="font-display text-lg font-semibold text-[#F2E4C4]">
                  Chapter Three — Veiled Treasure
                </p>
                <p className="text-xs text-[#BFB49C] mt-0.5">
                  {state.milestones.dessertServed
                    ? `Dessert course checked off${
                        state.courseGrades.dessert
                          ? ` · Latest Grade: ${formatCourseGradeDisplay(state.courseGrades.dessert)} / Ten`
                          : ''
                      }.`
                    : isAppOnly
                      ? 'Optional tasting log if dining — Chapter IV is already unlocked below, or you can skip this course checkpoint.'
                      : localDessertSubmission
                        ? `Your grade (${formatCourseGradeDisplay(localDessertSubmission.gradeWord)}) and photo are submitted. Awaiting ${pendingDessertNames.join(', ')}.`
                        : 'Every guest must grade the Dessert course in full words (one to ten) and add a photo to continue.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!localDessertSubmission ? (
                <button
                  type="button"
                  onClick={() => setDessertModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Grade &amp; Check Off Course</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.2} />
                </button>
              ) : !state.milestones.dessertServed ? (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#163326] text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] whitespace-nowrap shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
                  <span>
                    Submitted · Awaiting ({dessertSubmittedCount}/{effectiveGuestIds.length})
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#163326] text-[11px] uppercase tracking-[0.16em] text-[#DFCA9B] whitespace-nowrap shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
                  <span>
                    {state.courseGrades.dessert
                      ? `All Graded (${dessertSubmittedCount}/${effectiveGuestIds.length})`
                      : 'Course Checked Off'}
                  </span>
                </span>
              )}

              {isAppOnly && !state.milestones.dessertServed && (
                <button
                  type="button"
                  onClick={() => skipCourseCheckpoint('dessert')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#C9A86A]/40 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Skip Dinner Course</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setChapter3Stage('quiz')}
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.16em]"
            >
              <BookOpen className="w-4 h-4" strokeWidth={1.15} />
              <span>Review Examination Record</span>
            </button>

            {!state.milestones.dessertServed && !isAppOnly ? (
              <div className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/25 text-xs uppercase tracking-[0.16em] text-[#BFB49C]">
                <Utensils className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.15} />
                <span>
                  Every Guest Must Grade &amp; Photo Above ({dessertSubmittedCount}/
                  {effectiveGuestIds.length})
                </span>
              </div>
            ) : state.unlockedChapters['final-cipher'] ? (
              <button
                type="button"
                onClick={() => navigateTo('final-cipher')}
                className="inline-flex items-center gap-2 px-7 py-3 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
              >
                <span>Next: Enter Chapter IV — The Final Cipher</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/25 text-xs uppercase tracking-[0.16em] text-[#BFB49C]">
                <Lock className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.15} />
                <span>Awaiting Host to Unlock Chapter IV</span>
              </div>
            )}
          </div>
        </motion.section>

        <CourseGradeModal
          isOpen={dessertModalOpen}
          courseTitle="Chapter Three — Veiled Treasure"
          courseSubtitle="22:15 · Final Course Tasting"
          description="At the end of the Dessert course, write out a whole number word from one to ten and add a photo of the dish or table."
          confirmLabel="Submit Grade & Check Off Course"
          skipLabel="Skip Dinner Course"
          onSkip={
            isAppOnly && !state.milestones.dessertServed
              ? () => {
                  setDessertModalOpen(false);
                  skipCourseCheckpoint('dessert');
                }
              : undefined
          }
          onConfirm={(gradeWord, photoDataUrl) => {
            setDessertModalOpen(false);
            confirmDessertCheckpoint(gradeWord, photoDataUrl);
          }}
          onCancel={() => setDessertModalOpen(false)}
        />
      </div>
    );
  }

  // STAGE 5: Sentence Restored
  if (ch3.stage === 'restored') {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <motion.section
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="archival-folio p-5 sm:p-14 text-center"
        >
          <WaxSealEmblem label="III" className="mx-auto mb-6" />
          <p className="text-xs uppercase tracking-[0.26em] text-[#C9A86A] mb-3">
            {formatApprovalLabel(state, ch3.submissionApprovedBy)}
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-6">
            THE SIX-WORD STORY HAS BEEN RESTORED
          </h1>

          <div className="border-y border-[#C9A86A]/45 py-8 px-4 mb-8 bg-[#07130E]/75 max-w-2xl mx-auto">
            <p className="font-display text-2xl sm:text-4xl font-semibold tracking-[0.08em] text-[#DFCA9B]">
              “{ch3.restoredSentence || ch3.guestArrangedSlots.filter(Boolean).join(' ')}”
            </p>
          </div>

          <div className="mb-6 flex justify-center">
            <ArchivistMilestoneStamp label="RECORD RESTORED." showOwlBadge />
          </div>

          <HootsworthCompanionCard
            mood="achievement"
            line={owlDialogue.chapter3Complete}
            compact
            className="max-w-2xl mx-auto mb-7 text-left"
          />

          <p className="text-base leading-relaxed text-[#EDE3CE]/88 max-w-xl mx-auto mb-7">
            {resolved.isClassicPreset
              ? `${roster.hasNamedPlayers ? `${roster.addressedList}, notice` : 'Notice'} how this stark six-word rule answers Romeo’s sealed bench warning (“Some doors are opened only once.”)—yet leaves one riddle standing for Chapter IV: if death opens only once, who forced that door in the library, and how did Alice pass back through it?`
              : `${roster.hasNamedPlayers ? `${roster.addressedList}, consider` : 'Consider'} carefully how these words cut through the alibis across ${activeBookTitles}: in Chapter IV, the four coded dossiers reveal where ${resolved.victimName}’s decisive truth was hidden.`}
          </p>

          {!state.hiddenDiscoveryIds.includes('chapter3') && (
            <DiscoveryRecordCard
              briefId="chapter3"
              summaryOverride={
                ch3.restoredSentence
                  ? `Verified six-word statement entered into the Investigators’ Archive: “${ch3.restoredSentence}”`
                  : undefined
              }
              className="max-w-2xl mx-auto mb-8"
            />
          )}

          <button
            type="button"
            onClick={() => setCloseModalOpen(true)}
            className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
          >
            <span>Next: Complete Chapter III</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
          </button>
        </motion.section>

        <ConfirmActionModal
          isOpen={closeModalOpen}
          title="Close the Archive Examination?"
          description="Confirm completion of Chapter III — The Six-Word Story to proceed to the Final Course (Dessert) and Chapter IV."
          confirmLabel="Complete Chapter III"
          onConfirm={() => {
            setCloseModalOpen(false);
            closeChapter3Examination();
          }}
          onCancel={() => setCloseModalOpen(false)}
        />
      </div>
    );
  }

  // STAGE 4 (or Individual Early Continue from Stage 3): Word Arrangement Workspace
  const localReadyToArrange = Boolean(ch3.readyToArrangeByGuest?.[localGuestId]);
  const showArrangeWorkspace =
    ch3.stage === 'arrange' ||
    (ch3.stage === 'envelopes-earned' && localReadyToArrange && !viewingEnvelopesInArrange);

  if (showArrangeWorkspace) {
    const personalTiles = ch3.arrangedTilesByGuest?.[localGuestId];
    const tiles =
      Array.isArray(personalTiles) && personalTiles.length === totalEnvelopes
        ? personalTiles
        : Array.isArray(ch3.guestArrangedTiles) && ch3.guestArrangedTiles.length === totalEnvelopes
          ? ch3.guestArrangedTiles
          : ensureScrambledChapter3Tiles(cfg.effectiveWords, cfg.targetSentence);
    const filledCount = tiles.filter((t) => t.word.trim().length > 0).length;
    const personalStatus = ch3.submissionStatusByGuest?.[localGuestId] || ch3.submissionStatus;
    const solvedGuestsCount = effectiveGuestIds.filter(
      (gid) => ch3.submissionStatusByGuest?.[gid] === 'correct'
    ).length;
    const pendingArrangeNames = effectiveGuestIds
      .filter((gid) => ch3.submissionStatusByGuest?.[gid] !== 'correct')
      .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

    const handleSlotClick = (idx: number) => {
      if (personalStatus === 'submitted' || personalStatus === 'correct') return;
      if (selectedSlotIdx === null) {
        setSelectedSlotIdx(idx);
      } else if (selectedSlotIdx === idx) {
        setSelectedSlotIdx(null);
      } else {
        swapChapter3GuestSlots(selectedSlotIdx, idx);
        setSelectedSlotIdx(null);
      }
    };

    const handleMove = (idx: number, dir: -1 | 1) => {
      if (personalStatus === 'submitted' || personalStatus === 'correct') return;
      const target = idx + dir;
      if (target < 0 || target >= totalEnvelopes) return;
      swapChapter3GuestSlots(idx, target);
      setSelectedSlotIdx(null);
    };

    const gridColsClass =
      totalEnvelopes >= 7
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-6';

    return (
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <div className="text-center mb-6 sm:mb-8">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/80 mb-2">
            Chapter III · {totalEnvelopes} Revealed Words ({solvedGuestsCount}/
            {effectiveGuestIds.length} Restored)
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-3">
            THE {totalEnvelopes}-WORD STORY
          </h1>
          <p className="text-sm sm:text-base text-[#EDE3CE]/80 max-w-xl mx-auto">
            Each investigator arranges the {totalEnvelopes} revealed words into the hidden sentence
            individually before the table advances.
          </p>
        </div>

        {personalStatus === 'correct' && (
          <div className="mb-8 border border-emerald-400/50 bg-[#12291E] px-6 py-6 text-center">
            <CheckCircle2 className="w-7 h-7 text-emerald-300 mx-auto mb-2.5" strokeWidth={1.3} />
            <p className="font-display text-2xl font-semibold text-[#F2E4C4] mb-1">
              YOUR SENTENCE HAS BEEN VERIFIED ({solvedGuestsCount}/{effectiveGuestIds.length})
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300 mb-1.5">
              {formatApprovalLabel(
                state,
                ch3.submissionApprovedByByGuest?.[localGuestId] || ch3.submissionApprovedBy
              )}
            </p>
            {pendingArrangeNames.length > 0 && (
              <p className="text-sm text-[#BFB49C] max-w-lg mx-auto">
                Waiting for fellow investigators to restore their sentence:{' '}
                {pendingArrangeNames.join(', ')}.
              </p>
            )}
          </div>
        )}

        {personalStatus === 'submitted' && (
          <div className="mb-8 border border-[#C9A86A]/55 bg-[#0A1A13] px-6 py-6 text-center">
            <UnderSupervisionStamp className="mx-auto mb-3" />
            <p className="font-display text-2xl font-semibold text-[#F2E4C4] mb-1">
              SENTENCE SUBMITTED FOR ARCHIVIST VERIFICATION
            </p>
            <p className="text-sm text-[#BFB49C] max-w-lg mx-auto">
              Your arrangement is currently under review at the Host Desk. Once verified, the
              statement will be recorded in The Investigators’ Archive.
            </p>
          </div>
        )}

        {personalStatus === 'incorrect' && (
          <div
            role="alert"
            className="mb-8 border border-[#C9A86A]/55 bg-[#3B1717]/75 px-6 py-5 text-center"
          >
            <p className="font-display text-2xl font-semibold text-[#F7DFDF] mb-1">
              THE FRAGMENT REMAINS UNRESOLVED.
            </p>
            <p className="text-sm italic text-[#F5D6D6]/90">
              Examine the words again. Their meaning depends upon their arrangement.
            </p>
          </div>
        )}

        <section className="archival-folio p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-[#C9A86A]/20">
            <p className="text-xs uppercase tracking-[0.18em] text-[#C9A86A]">
              Use arrows, drag, or click Swap to reorder the {totalEnvelopes} words
            </p>
            <button
              type="button"
              onClick={() => {
                if (ch3.stage === 'envelopes-earned') {
                  setViewingEnvelopesInArrange(true);
                } else {
                  setChapter3Stage('envelopes-earned');
                }
              }}
              className="text-xs text-[#BFB49C] hover:text-[#DFCA9B] underline self-start sm:self-auto"
            >
              Return to Unsealed Envelopes
            </button>
          </div>

          <div className={`grid ${gridColsClass} gap-3 mb-8`}>
            {tiles.map((tile, idx) => {
              const isSelected = selectedSlotIdx === idx;
              const owner = ch3.envelopeOwners?.[tile.envelopeIndex];
              const isOwnerEditable = !owner || owner.openedByGuestId === localGuestId;
              const isLockedGlobal = personalStatus === 'submitted' || personalStatus === 'correct';
              const inputLocked = isLockedGlobal || (!isOwnerEditable && !tile.word.trim());

              return (
                <div
                  key={`${tile.envelopeIndex}-${idx}`}
                  draggable={!isLockedGlobal}
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (!isLockedGlobal && dragIdx !== null && dragIdx !== idx) {
                      swapChapter3GuestSlots(dragIdx, idx);
                    }
                    setDragIdx(null);
                  }}
                  className={`archival-card p-3.5 flex flex-col justify-between min-h-[160px] transition-all ${
                    isSelected
                      ? 'border-[#DFCA9B] bg-[#183629] ring-1 ring-[#C9A86A]'
                      : 'hover:border-[#C9A86A]/55'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-[#C9A86A]/75 tabular-nums">
                      WORD 0{idx + 1}
                    </span>
                    <button
                      type="button"
                      disabled={isLockedGlobal}
                      onClick={() => handleSlotClick(idx)}
                      className="text-[10px] uppercase tracking-[0.12em] text-[#DFCA9B]/80 hover:text-[#F2E4C4] disabled:opacity-35"
                    >
                      {isSelected ? 'Cancel' : 'Swap'}
                    </button>
                  </div>

                  <div className="my-2.5">
                    <label htmlFor={`six-word-slot-${idx}`} className="sr-only">
                      Word {idx + 1}
                    </label>
                    <input
                      id={`six-word-slot-${idx}`}
                      type="text"
                      disabled={inputLocked}
                      value={tile.word}
                      onChange={(e) => setChapter3GuestSlot(idx, e.target.value)}
                      placeholder={
                        isOwnerEditable
                          ? `Env ${ROMAN_NUMERALS[tile.envelopeIndex]}`
                          : owner?.openedByGuestName || `Env ${ROMAN_NUMERALS[tile.envelopeIndex]}`
                      }
                      className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-2.5 py-2 text-center font-display text-lg font-semibold tracking-[0.06em] uppercase text-[#F2E4C4] placeholder:text-[#BFB49C]/35 focus:outline-none focus:border-[#C9A86A] disabled:opacity-65"
                    />
                    <p className="mt-1.5 text-[10px] text-center truncate text-[#BFB49C]/80">
                      {owner
                        ? isOwnerEditable
                          ? `Your envelope (${owner.openedByGuestName})`
                          : `From ${owner.openedByGuestName}’s Env ${ROMAN_NUMERALS[tile.envelopeIndex]}`
                        : `Envelope ${ROMAN_NUMERALS[tile.envelopeIndex]}`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#C9A86A]/15">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0 || isLockedGlobal}
                      aria-label={`Move word ${idx + 1} left`}
                      className="p-1 text-[#BFB49C] hover:text-[#DFCA9B] disabled:opacity-25"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === totalEnvelopes - 1 || isLockedGlobal}
                      aria-label={`Move word ${idx + 1} right`}
                      className="p-1 text-[#BFB49C] hover:text-[#DFCA9B] disabled:opacity-25"
                    >
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Preview */}
          <div className="bg-[#07130E] border border-[#C9A86A]/25 px-5 py-5 text-center mb-8">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#C9A86A]/75 mb-2">
              Your Proposed {totalEnvelopes}-Word Sentence
            </p>
            <p className="font-display text-2xl sm:text-3xl tracking-[0.06em] text-[#DFCA9B] uppercase">
              {filledCount > 0
                ? `“${tiles.map((t) => t.word.trim() || '____').join(' ')}”`
                : `“${Array.from({ length: totalEnvelopes }, () => '____').join(' ')}”`}
            </p>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              disabled={
                filledCount < totalEnvelopes ||
                personalStatus === 'submitted' ||
                personalStatus === 'correct'
              }
              onClick={submitChapter3Arrangement}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors disabled:opacity-40"
            >
              <Send className="w-4 h-4" strokeWidth={1.2} />
              <span>
                {personalStatus === 'correct'
                  ? `VERIFIED (${solvedGuestsCount}/${effectiveGuestIds.length})`
                  : personalStatus === 'submitted'
                    ? 'AWAITING HOST VERIFICATION'
                    : 'SUBMIT MY SENTENCE'}
              </span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  // STAGE 3: Openable Adaptive Envelopes with Cute Animation
  if (ch3.stage === 'envelopes-earned' && canUnlockEnvelopes) {
    const ownersMap = ch3.envelopeOwners || {};
    const myProfileIdx = orderedProfiles.findIndex((p) => p.guestId === localGuestId);
    const myTargetEnvelopes =
      myProfileIdx >= 0 ? (cfg.targetEnvelopesPerPlayer[myProfileIdx] ?? 1) : 1;
    const myClaimedCount = Object.values(ownersMap).filter(
      (owner) => owner.openedByGuestId === localGuestId
    ).length;
    const distinctOwnerCount = new Set(
      Object.values(ownersMap).map((owner) => owner.openedByGuestId)
    ).size;
    const targetFirstRound = Math.min(effectiveGuestIds.length, totalEnvelopes);
    const blockedDueToRoundRobin =
      orderedProfiles.length > 0 &&
      myClaimedCount >= 1 &&
      distinctOwnerCount < targetFirstRound;
    const blockedDueToLimit =
      orderedProfiles.length > 0 && myClaimedCount >= myTargetEnvelopes;
    const readyCount = effectiveGuestIds.filter((gid) =>
      Boolean(ch3.readyToArrangeByGuest?.[gid])
    ).length;

    return (
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="archival-folio p-4 sm:p-10 text-center"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-[#C9A86A]/50 bg-[#07130E] mb-4">
            <MailOpen className="w-6 h-6 text-[#C9A86A]" strokeWidth={1.15} />
          </div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
            Enough Correct Answers Given · {openedIndices.length}/{totalEnvelopes} Envelopes
            Unsealed
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-4">
            UNSEAL THE {totalEnvelopes} ENVELOPES
          </h1>
          <ArchivalDivider className="max-w-xs mx-auto mb-5" />

          <p className="max-w-xl mx-auto text-sm sm:text-base leading-snug text-[#EDE3CE]/90 mb-5">
            {myTargetEnvelopes > 1
              ? `With ${effectiveGuestIds.length} investigators at the table, your share is ${myTargetEnvelopes} envelopes. Claim your first envelope now; once every player holds one, claim your second.`
              : `Each investigator claims and unseals an envelope from the Archive to reveal the hidden word inside.`}
          </p>

          {(blockedDueToRoundRobin || blockedDueToLimit) && !allEnvelopesOpened && (
            <p className="max-w-lg mx-auto text-xs text-[#DFCA9B] border border-[#C9A86A]/35 bg-[#12291E] px-4 py-2.5 mb-5">
              {blockedDueToLimit
                ? `You have unsealed your ${myTargetEnvelopes === 1 ? 'envelope' : `${myTargetEnvelopes} envelopes`}. Waiting for fellow investigators (${openedIndices.length}/${totalEnvelopes} unsealed).`
                : `You have unsealed your Round 1 envelope. Invite fellow investigators (${distinctOwnerCount}/${targetFirstRound}) to open their first envelope before claiming your second.`}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            <button
              type="button"
              onClick={() => setChapter3Stage('quiz')}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A86A]/35 text-[#BFB49C] hover:text-[#DFCA9B] text-xs uppercase tracking-[0.14em]"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.2} />
              <span>Return to Quiz</span>
            </button>
          </div>

          {/* Adaptive Interactive Animated Envelopes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-9 text-left">
            {ROMAN_NUMERALS.slice(0, totalEnvelopes).map((numeral, idx) => {
              const displayName =
                state.investigatorNames[idx]?.trim() ||
                ch3.guests[idx]?.label ||
                `Envelope ${numeral}`;
              const isOpened = openedIndices.includes(idx);
              const revealedWord = isOpened ? cfg.effectiveWords[idx]?.trim() || '' : '';
              const ownerInfo = ownersMap[idx];
              const isBlocked = !isOpened && (blockedDueToRoundRobin || blockedDueToLimit);

              return (
                <AnimatedEnvelopeCard
                  key={idx}
                  index={idx}
                  numeral={numeral}
                  investigatorName={displayName}
                  claimedByName={ownerInfo?.openedByGuestName}
                  word={revealedWord}
                  isOpened={isOpened}
                  blockedForGuest={isBlocked}
                  onOpen={() => openChapter3Envelope(idx)}
                />
              );
            })}
          </div>

          {allEnvelopesOpened ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="border-t border-[#C9A86A]/25 pt-7"
            >
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] mb-3">
                All {totalEnvelopes} Words Revealed · {readyCount}/{effectiveGuestIds.length}{' '}
                In Arrangement Workspace
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 mb-7">
                {cfg.effectiveWords.map((w, i) => (
                  <span
                    key={i}
                    className="px-4 py-1.5 bg-[#F4EDE0] text-[#1C1917] border border-[#C9A86A] font-display text-lg font-semibold tracking-[0.08em] uppercase shadow-sm"
                  >
                    {w.trim() || `Envelope ${ROMAN_NUMERALS[i]}`}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setViewingEnvelopesInArrange(false);
                  enterChapter3ArrangeWorkspace();
                }}
                className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
              >
                <span>Next: Arrange the {totalEnvelopes}-Word Story</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
              </button>
            </motion.div>
          ) : (
            <p className="text-xs uppercase tracking-[0.18em] text-[#BFB49C]/80">
              Unseal all {totalEnvelopes} envelopes above to proceed to the Arrangement Workspace
            </p>
          )}
        </motion.section>
      </div>
    );
  }

  // STAGE 2: Interactive Strict Turn-Based Hidden Quiz Before Envelopes
  const activeQuestions = resolveActiveMystery(state).quizQuestions;
  const activeQuizSequence = activeQuestions.map((q) => q.id);
  const totalQuestionsCount = activeQuestions.length;
  const currentQuestionId =
    (activeQuizSequence.includes(ch3.activeQuestionId) ? ch3.activeQuestionId : null) ||
    activeQuestions.find((q) => !ch3.answeredQuestions[q.id])?.id ||
    activeQuizSequence[0] ||
    1;
  const activeQuestion =
    activeQuestions.find((q) => q.id === currentQuestionId) || activeQuestions[0];
  const activeFlowIndex = Math.max(0, activeQuizSequence.indexOf(activeQuestion.id));
  const activeRecord = ch3.answeredQuestions[activeQuestion.id];
  const actingGuestIdx = turn.activeGuestIndex;
  const isMyTurn = orderedProfiles.length === 0 || turn.activeGuestId === localGuestId;
  const currentGuestName = turn.activeGuestName;
  const answeredList = activeQuestions.filter((q) => Boolean(ch3.answeredQuestions[q.id]));

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-12">
      <ArchiveProgressBar />

      <div className="text-center mb-5 sm:mb-6">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/80 mb-2">
          Chapter III · Turn-Based Examination (Round {turn.currentRound})
        </p>
        <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4]">
          THE {totalEnvelopes}-WORD STORY
        </h1>
      </div>

      <InvestigationBriefCard
        briefId="chapter3"
        collapsible
        defaultOpen={false}
        className="mb-6"
      />

      {/* Chapter III Progress Strip */}
      <section
        aria-label="The Archive Examination Progress"
        className="archival-card p-4 sm:p-5 mb-8 grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div className="border-l border-[#C9A86A]/35 pl-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]/80">
            Active Turn
          </p>
          <p className="font-mono text-sm text-[#DFCA9B] truncate mt-0.5">
            {currentGuestName} (R{turn.currentRound})
          </p>
        </div>
        <div className="border-l border-[#C9A86A]/35 pl-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]/80">
            Correct answers
          </p>
          <p className="font-mono text-sm text-[#F2E4C4] tabular-nums mt-0.5">
            {totalCorrectCount}/{requiredTotalCorrect}
          </p>
        </div>
        <div className="border-l border-[#C9A86A]/35 pl-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]/80">
            Envelopes Earned
          </p>
          <p className="font-mono text-sm text-[#F2E4C4] tabular-nums mt-0.5">
            {totalEarnedEnvelopes}/{totalEnvelopes}
          </p>
        </div>
        <div className="border-l border-[#C9A86A]/35 pl-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]/80">
            {totalEnvelopes}-word envelopes
          </p>
          <p className="font-mono text-sm text-[#DFCA9B] mt-0.5">{sixWordStoryStatus}</p>
        </div>
      </section>

      {/* Investigator Progress Cards */}
      <section aria-labelledby="guest-envelopes-heading" className="archival-folio p-4 sm:p-8 mb-6 sm:mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 mb-6 border-b border-[#C9A86A]/20">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80 mb-1">
              {totalGuestsCount} Active Investigators · {totalEarnedEnvelopes}/{totalEnvelopes}{' '}
              Envelopes Earned · Round {turn.currentRound}
            </p>
            <h2
              id="guest-envelopes-heading"
              className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]"
            >
              Investigator Scoreboard
            </h2>
          </div>

          {canUnlockEnvelopes ? (
            <button
              type="button"
              onClick={proceedToChapter3Envelopes}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#DFCA9B] transition-colors shadow-[0_8px_24px_rgba(0,0,0,0.4)]"
            >
              <MailOpen className="w-4 h-4" strokeWidth={1.2} />
              <span>Next: Open the {totalEnvelopes} Envelopes</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2 border border-[#C9A86A]/25 text-[11px] uppercase tracking-[0.15em] text-[#BFB49C]">
              <Lock className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.15} />
              <span>
                {Math.max(0, requiredTotalCorrect - totalCorrectCount)} more correct answers needed
                ({totalEarnedEnvelopes}/{totalEnvelopes} envelopes earned)
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {activeGuestSlices.map((guest, idx) => {
            const displayName =
              orderedProfiles[idx]?.name?.trim() ||
              state.investigatorNames[idx]?.trim() ||
              guest.label;
            const isLocalCard =
              orderedProfiles.length > 0
                ? orderedProfiles[idx]?.guestId === localGuestId
                : ch3.selectedGuestIndex === idx;
            const isActiveTurnCard = idx === turn.activeGuestIndex && !canUnlockEnvelopes;
            const reqCorrect = cfg.requiredCorrectPerPlayer[idx] ?? 2;
            const envCount = cfg.targetEnvelopesPerPlayer[idx] ?? 1;
            const guestEarnedEnvelopes = Math.max(
              Math.min(envCount, Math.floor(guest.correctCount / 2)),
              guest.hostGrantedEnvelope ? envCount : 0
            );
            const qualified = guest.correctCount >= reqCorrect || Boolean(guest.hostGrantedEnvelope);
            const inTurnCorrect = guest.correctCount % 2;

            return (
              <motion.div
                key={guest.guestIndex}
                layout
                className={`p-5 border text-left transition-colors ${
                  qualified
                    ? isLocalCard
                      ? 'bg-[#F4EDE0] text-[#1C1917] border-[#C9A86A] ring-2 ring-[#DFCA9B]'
                      : 'bg-[#F4EDE0] text-[#1C1917] border-[#C9A86A]'
                    : isActiveTurnCard
                      ? 'bg-[#173527] text-[#EDE3CE] border-[#DFCA9B] ring-2 ring-[#C9A86A]'
                      : isLocalCard
                        ? 'bg-[#142B20] text-[#EDE3CE] border-[#C9A86A]/70'
                        : 'bg-[#091711]/75 text-[#EDE3CE] border-[#C9A86A]/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-current/15">
                  <div>
                    <p
                      className={`font-mono text-[10px] tracking-[0.18em] ${
                        qualified ? 'text-[#785B2A]' : 'text-[#C9A86A]/80'
                      }`}
                    >
                      {isActiveTurnCard ? 'ACTIVE TURN' : `INVESTIGATOR 0${idx + 1}`}
                    </p>
                    <h3 className="font-display text-lg font-semibold truncate">{displayName}</h3>
                  </div>

                  {qualified ? (
                    <MailOpen className="w-5 h-5 text-[#7D5C28] shrink-0" strokeWidth={1.15} />
                  ) : (
                    <Mail className="w-5 h-5 text-[#C9A86A]/70 shrink-0" strokeWidth={1.15} />
                  )}
                </div>

                {qualified ? (
                  <div className="space-y-1.5">
                    <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#6B542E]">
                      {guest.correctCount}/{reqCorrect} CORRECT · {guestEarnedEnvelopes}/{envCount}{' '}
                      {envCount === 1 ? 'ENVELOPE' : 'ENVELOPES'}
                    </p>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#11281E] text-[#DFCA9B] text-[10px] uppercase tracking-[0.16em]">
                      <CheckCircle2 className="w-3 h-3" strokeWidth={1.2} />
                      <span>ENVELOPES EARNED</span>
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="font-mono text-xs tabular-nums text-[#DFCA9B]">
                      {Math.min(guest.correctCount, reqCorrect)}/{reqCorrect} correct ·{' '}
                      {guestEarnedEnvelopes}/{envCount} {envCount === 1 ? 'env.' : 'envs.'}
                    </p>
                    <p className="text-[11px] text-[#BFB49C]/85 tabular-nums">
                      {isActiveTurnCard
                        ? `Current turn: ${inTurnCorrect}/2 toward next envelope`
                        : `Attempts recorded: ${guest.attempts}`}
                    </p>
                    {isLocalCard && (
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#C9A86A] pt-1">
                        Your Profile
                      </p>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Interactive Strict Turn-Based Question Panel */}
      <section aria-labelledby="active-question-heading" className="mb-8">
        <motion.article
          key={activeQuestion.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="bg-[#F4EDE0] text-[#1C1917] border border-[#C9A86A] p-6 sm:p-10 shadow-[0_18px_42px_rgba(0,0,0,0.45)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#8C6D38]/30">
            <div>
              <span className="font-mono text-xs tracking-[0.2em] text-[#785B2A] block">
                ROUND {turn.currentRound} · ACTIVE TURN
              </span>
              <span className="text-xs uppercase tracking-[0.14em] text-[#6B542E] font-medium">
                {activeRecord
                  ? `Answer Revealed for ${
                      activeRecord.guestName ||
                      state.investigatorNames[activeRecord.guestIndex]?.trim() ||
                      `Investigator ${activeRecord.guestIndex + 1}`
                    }`
                  : isMyTurn
                    ? `Your Turn (${currentGuestName}) — Question #${activeFlowIndex + 1}`
                    : `Waiting for ${currentGuestName} to answer`}
              </span>
            </div>

            <span className="font-mono text-xs text-[#6B542E] px-2 tabular-nums">
              {answeredCount} Answered · {totalCorrectCount}/{requiredTotalCorrect} Correct
            </span>
          </div>

          {!isMyTurn && !activeRecord ? (
            <div className="border border-[#8C6D38]/45 bg-[#EAE0CC] p-6 sm:p-10 text-center space-y-4">
              <Lock className="w-7 h-7 text-[#6B542E] mx-auto" strokeWidth={1.3} />
              <h2
                id="active-question-heading"
                className="text-2xl sm:text-3xl font-display font-semibold text-[#1C1917]"
              >
                Sealed Turn — Waiting for {currentGuestName}
              </h2>
              <p className="text-sm text-[#3F372C] max-w-md mx-auto leading-relaxed">
                Questions remain hidden for all other investigators until it is your turn.{' '}
                <strong>{currentGuestName}</strong> must answer <strong>2 questions correctly</strong>{' '}
                to earn an envelope before their turn is sealed.
              </p>
            </div>
          ) : (
            <>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#785B2A] mb-2">
                {activeQuestion.bookTitle}
              </p>
              <h2
                id="active-question-heading"
                className="text-2xl sm:text-3xl font-display font-semibold text-[#1C1917] leading-snug mb-6"
              >
                {activeQuestion.prompt}
              </h2>

              {(() => {
                const pendingChoice = ch3.pendingChoiceSubmissions?.[activeQuestion.id];
                const isLockedPending = pendingChoice?.status === 'locked' && !activeRecord;
                const actingName =
                  activeRecord?.guestName ||
                  state.investigatorNames[activeRecord?.guestIndex ?? 0]?.trim() ||
                  `Guest ${(activeRecord?.guestIndex ?? 0) + 1}`;
                const actingProfileIdx = activeRecord
                  ? orderedProfiles.findIndex((p) => p.guestId === activeRecord.guestId)
                  : -1;
                const resolvedActingIdx =
                  actingProfileIdx >= 0
                    ? actingProfileIdx
                    : (activeRecord?.guestIndex ?? 0);
                const actingGuestStats = activeGuestSlices[resolvedActingIdx];
                const actingCorrectTotal = actingGuestStats?.correctCount || 0;
                const actingReqTotal = cfg.requiredCorrectPerPlayer[resolvedActingIdx] ?? 2;
                const justEarnedEnvelope = Boolean(
                  activeRecord?.isCorrect &&
                    (actingCorrectTotal % 2 === 0 || actingCorrectTotal >= actingReqTotal)
                );
                const inTurnCorrectCount =
                  activeRecord?.isCorrect && justEarnedEnvelope ? 2 : actingCorrectTotal % 2;
                const remainingForEnvelope = Math.max(0, 2 - inTurnCorrectCount);
                const canAdvanceTurn =
                  orderedProfiles.length === 0 ||
                  !activeRecord?.guestId ||
                  activeRecord.guestId === localGuestId ||
                  isMyTurn;

                return (
                  <>
                    <div className="mb-6">
                      <p className="block text-[11px] uppercase tracking-[0.16em] text-[#6B542E] font-semibold mb-3">
                        {activeRecord
                          ? 'Revealed Selection'
                          : 'Select Your Answer (Click Once to Lock · Click Again to Reveal)'}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {(['A', 'B', 'C', 'D'] as const).map((letter) => {
                          const optionText = activeQuestion.options[letter];
                          const isLockedOption =
                            isLockedPending && pendingChoice?.selectedOption === letter;
                          const isAnsweredOption = activeRecord?.selectedOption === letter;

                          let buttonStyle =
                            'bg-[#FAF6ED] border-[#8C6D38]/45 text-[#1C1917] hover:bg-[#EAE0CC] hover:border-[#6B542E]';

                          if (activeRecord) {
                            if (isAnsweredOption) {
                              buttonStyle = activeRecord.isCorrect
                                ? 'bg-[#E6F1EB] border-[#164A33] text-[#123726] ring-2 ring-[#164A33]'
                                : 'bg-[#F4E3E3] border-[#7A2727] text-[#5B1B1B] ring-2 ring-[#7A2727]';
                            } else {
                              buttonStyle = 'bg-[#FAF6ED]/65 border-[#8C6D38]/25 text-[#5A4A3A]/75';
                            }
                          } else if (isLockedOption) {
                            buttonStyle =
                              'bg-[#EAE0CC] border-[#6B542E] text-[#1C1917] ring-2 ring-[#C9A86A] shadow-sm';
                          }

                          return (
                            <button
                              key={letter}
                              type="button"
                              disabled={Boolean(activeRecord) || !isMyTurn}
                              onClick={() => {
                                if (activeRecord || !isMyTurn) return;
                                if (isLockedOption) {
                                  revealChapter3ChoiceResult(activeQuestion.id);
                                } else {
                                  lockChapter3ChoiceOption(
                                    activeQuestion.id,
                                    actingGuestIdx,
                                    letter
                                  );
                                }
                              }}
                              className={`p-4 border text-left transition-all flex items-start gap-3 disabled:cursor-default ${buttonStyle}`}
                            >
                              <span
                                className={`w-7 h-7 flex items-center justify-center font-mono text-xs font-bold border shrink-0 ${
                                  isLockedOption
                                    ? 'bg-[#11281E] text-[#DFCA9B] border-[#11281E]'
                                    : isAnsweredOption && activeRecord
                                      ? activeRecord.isCorrect
                                        ? 'bg-[#164A33] text-white border-[#164A33]'
                                        : 'bg-[#7A2727] text-white border-[#7A2727]'
                                      : 'bg-[#F4EDE0] text-[#6B542E] border-[#8C6D38]/55'
                                }`}
                              >
                                {letter}
                              </span>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm sm:text-base font-medium leading-snug">
                                  {optionText}
                                </p>
                                {isLockedOption && (
                                  <span className="inline-block mt-1.5 text-[10px] uppercase tracking-[0.14em] text-[#6B542E] font-semibold">
                                    Choice Locked — Tap Again or Reveal Below
                                  </span>
                                )}
                                {isAnsweredOption && activeRecord && (
                                  <span
                                    className={`inline-block mt-1.5 text-[10px] uppercase tracking-[0.14em] font-semibold ${
                                      activeRecord.isCorrect ? 'text-[#164A33]' : 'text-[#7A2727]'
                                    }`}
                                  >
                                    {activeRecord.isCorrect
                                      ? '✓ Correct Answer'
                                      : '✕ Incorrect Answer'}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {activeRecord ? (
                      <div
                        className={`border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          activeRecord.isCorrect
                            ? 'border-[#164A33]/50 bg-[#E6F1EB] text-[#123726]'
                            : 'border-[#7A2727]/50 bg-[#F4E3E3] text-[#5B1B1B]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {activeRecord.isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" strokeWidth={1.4} />
                          ) : (
                            <XCircle className="w-5 h-5 mt-0.5 shrink-0" strokeWidth={1.4} />
                          )}
                          <div>
                            <p className="text-xs uppercase tracking-[0.16em] font-semibold">
                              {activeRecord.isCorrect
                                ? justEarnedEnvelope
                                  ? `Correct Answer! · Envelope Earned (2/2) · ${formatApprovalLabel(state, activeRecord.approvedBy)}`
                                  : `Correct Answer! · ${inTurnCorrectCount}/2 Toward Envelope · ${formatApprovalLabel(state, activeRecord.approvedBy)}`
                                : `Incorrect Answer · ${inTurnCorrectCount}/2 Toward Envelope · Declined by the Archive`}
                            </p>
                            <p className="text-xs opacity-90 mt-1 leading-relaxed">
                              {actingName}{' '}
                              {activeRecord.selectedOption
                                ? `chose ${activeRecord.selectedOption} — “${activeQuestion.options[activeRecord.selectedOption]}”. `
                                : activeRecord.typedAnswer
                                  ? `submitted “${activeRecord.typedAnswer}”. `
                                  : 'answered. '}
                              {canUnlockEnvelopes
                                ? `All ${totalEnvelopes} envelopes (${totalCorrectCount}/${requiredTotalCorrect} correct answers) have now been earned!`
                                : activeRecord.isCorrect && justEarnedEnvelope
                                  ? `${actingName} answered 2 questions correctly and earned an envelope! Their turn is now sealed — next up: ${turn.activeGuestName}.`
                                  : `${actingName} needs ${remainingForEnvelope} more correct ${
                                      remainingForEnvelope === 1 ? 'answer' : 'answers'
                                    } before their turn is sealed.`}
                            </p>
                          </div>
                        </div>

                        {canUnlockEnvelopes ? (
                          <button
                            type="button"
                            onClick={proceedToChapter3Envelopes}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#11281E] text-[#F2E4C4] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#193A2B] whitespace-nowrap shrink-0"
                          >
                            <span>Next: Open the {totalEnvelopes} Envelopes</span>
                            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.25} />
                          </button>
                        ) : canAdvanceTurn ? (
                          <button
                            type="button"
                            onClick={advanceChapter3NextQuestion}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#11281E] text-[#F2E4C4] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#193A2B] whitespace-nowrap shrink-0"
                          >
                            <span>
                              {activeRecord.isCorrect && justEarnedEnvelope
                                ? `Seal Turn & Pass to ${turn.activeGuestName}`
                                : 'Next Question'}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.25} />
                          </button>
                        ) : (
                          <span className="text-[11px] uppercase tracking-[0.14em] font-medium opacity-80 whitespace-nowrap shrink-0">
                            Waiting for {actingName} to continue…
                          </span>
                        )}
                      </div>
                    ) : isLockedPending ? (
                      <div className="border border-[#8C6D38]/55 bg-[#EAE0CC] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[#6B542E]">
                            Choice {pendingChoice?.selectedOption} Locked for{' '}
                            {pendingChoice?.guestName}
                          </p>
                          <p className="text-xs text-[#3F372C] mt-0.5">
                            Click Option {pendingChoice?.selectedOption} again or press Reveal Result
                            to see whether the Archive accepts this answer.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => revealChapter3ChoiceResult(activeQuestion.id)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#11281E] text-[#F2E4C4] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#193A2B] transition-colors self-start sm:self-auto whitespace-nowrap shrink-0"
                        >
                          <span>Reveal Result</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.2} />
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-[#6B542E] italic">
                        Choose A, B, C, or D for {currentGuestName} — first click locks your choice
                        without revealing it, second click reveals whether you are right and
                        advances the turn.
                      </p>
                    )}
                  </>
                );
              })()}
            </>
          )}
        </motion.article>
      </section>

      {/* Answered Examination Record (Never reveals unchosen or upcoming questions) */}
      <section aria-labelledby="continuous-questions-heading" className="archival-folio p-4 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 mb-5 border-b border-[#C9A86A]/20">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80 mb-1">
              Unanswered Questions Remain Sealed
            </p>
            <h2
              id="continuous-questions-heading"
              className="text-2xl font-display font-semibold text-[#F2E4C4]"
            >
              Answered Examination Record ({answeredList.length}/{totalQuestionsCount})
            </h2>
          </div>

          {canUnlockEnvelopes && (
            <button
              type="button"
              onClick={proceedToChapter3Envelopes}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B]"
            >
              <span>Next: Open the {totalEnvelopes} Envelopes</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
            </button>
          )}
        </div>

        {answeredList.length === 0 ? (
          <p className="text-xs text-[#BFB49C] italic py-2">
            No questions have been answered yet. Future questions remain hidden until drawn on an
            investigator’s active turn.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {answeredList.map((q) => {
              const record = ch3.answeredQuestions[q.id];
              const guestLabel =
                record.guestName ||
                state.investigatorNames[record.guestIndex]?.trim() ||
                `Guest ${record.guestIndex + 1}`;
              return (
                <div
                  key={q.id}
                  className="p-4 border border-[#C9A86A]/30 bg-[#091711]/70 text-left"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[11px] text-[#C9A86A]">
                      {q.bookTitle}
                    </span>
                    <span
                      className={`text-[10px] uppercase tracking-[0.14em] ${
                        record.isCorrect ? 'text-emerald-300' : 'text-red-300'
                      }`}
                    >
                      {guestLabel} ·{' '}
                      {record.isCorrect
                        ? formatApprovalLabel(state, record.approvedBy)
                        : 'Declined'}
                    </span>
                  </div>
                  <p className="text-sm text-[#EDE3CE]/90 leading-snug">{q.prompt}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function AnimatedEnvelopeCard({
  index,
  numeral,
  investigatorName,
  claimedByName,
  word,
  isOpened,
  blockedForGuest,
  onOpen,
}: {
  index: number;
  numeral: string;
  investigatorName: string;
  claimedByName?: string;
  word: string;
  isOpened: boolean;
  blockedForGuest: boolean;
  onOpen: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.45 }}
      className="relative"
    >
      <motion.button
        type="button"
        onClick={onOpen}
        disabled={isOpened || blockedForGuest}
        whileHover={!isOpened && !blockedForGuest ? { y: -4, scale: 1.015 } : undefined}
        whileTap={!isOpened && !blockedForGuest ? { scale: 0.985 } : undefined}
        className={`w-full relative overflow-hidden border p-5 pt-7 pb-6 text-center transition-colors ${
          isOpened
            ? 'bg-[#10261C] border-[#C9A86A] shadow-[0_16px_38px_rgba(0,0,0,0.5)] cursor-default'
            : blockedForGuest
              ? 'bg-[#E9DBC2]/65 border-[#C9A86A]/45 text-[#241B14]/70 cursor-not-allowed'
              : 'bg-[#E9DBC2] border-[#C9A86A] text-[#241B14] shadow-[0_14px_32px_rgba(0,0,0,0.42)] hover:shadow-[0_18px_40px_rgba(201,168,106,0.22)] cursor-pointer'
        }`}
      >
        {/* Envelope top header */}
        <div className="flex items-center justify-between text-[10px] font-mono tracking-[0.18em] uppercase mb-4">
          <span className={isOpened ? 'text-[#C9A86A]' : 'text-[#6B542E]'}>
            ENVELOPE {numeral}
          </span>
          <span className={isOpened ? 'text-[#DFCA9B]' : 'text-[#4A3A28]'}>
            {claimedByName || investigatorName}
          </span>
        </div>

        {/* Interactive Envelope Visual Body */}
        <div className="relative h-40 flex items-center justify-center">
          {/* Envelope Back Body */}
          <div
            className={`relative w-full h-36 border transition-colors ${
              isOpened
                ? 'bg-[#163326] border-[#C9A86A]/55'
                : 'bg-[#F4EDE0] border-[#8C6D38]/55'
            }`}
          >
            {/* Inner pocket diagonal lines */}
            <svg
              viewBox="0 0 260 140"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
              aria-hidden="true"
            >
              <path
                d="M0 140 L130 62 L260 140"
                fill="none"
                stroke={isOpened ? '#C9A86A' : '#8C6D38'}
                strokeWidth="1.2"
              />
            </svg>

            {/* Animated Top Flap */}
            <motion.div
              initial={false}
              animate={{
                rotateX: isOpened ? -168 : 0,
                opacity: isOpened ? 0.35 : 1,
              }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
              className="absolute inset-x-0 top-0 h-20 z-20 pointer-events-none"
            >
              <svg
                viewBox="0 0 260 80"
                preserveAspectRatio="none"
                className="w-full h-full drop-shadow-sm"
                aria-hidden="true"
              >
                <polygon
                  points="0,0 260,0 130,76"
                  fill={isOpened ? '#1E4332' : '#DFCFAF'}
                  stroke={isOpened ? '#C9A86A' : '#8C6D38'}
                  strokeWidth="1.5"
                />
              </svg>
            </motion.div>

            {/* Cute Wax Seal Popping Off */}
            <AnimatePresence>
              {!isOpened && (
                <motion.div
                  initial={{ scale: 1, opacity: 1 }}
                  exit={{ scale: [1, 1.35, 0], rotate: [0, 14, -18], opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center"
                >
                  <div className="w-11 h-11 rounded-full bg-[#6B1B21] border-2 border-[#C9A86A] shadow-md flex items-center justify-center">
                    <span className="font-display text-sm font-semibold text-[#F4EDE0]">
                      {numeral}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Rising Word Card Inside Opened Envelope */}
            <AnimatePresence>
              {isOpened && (
                <motion.div
                  initial={{ y: 36, opacity: 0, scale: 0.88 }}
                  animate={{ y: -8, opacity: 1, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 210,
                    damping: 18,
                    delay: 0.16,
                  }}
                  className="relative z-20 mx-3 -mt-2 bg-[#F7F1E3] border-2 border-[#C9A86A] px-4 py-4 shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
                >
                  {/* Cute little golden sparkles */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: [0, 1, 0.75], scale: [0.5, 1.15, 1] }}
                    transition={{ duration: 0.65, delay: 0.25 }}
                    className="flex items-center justify-center gap-1.5 mb-1 text-[#8C6D38]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#A67F3C]" strokeWidth={1.3} />
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em]">
                      {word ? 'Unsealed Word' : 'Seal Broken'}
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-[#A67F3C]" strokeWidth={1.3} />
                  </motion.div>
                  {word ? (
                    <p className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.12em] uppercase text-[#1C1917]">
                      {word}
                    </p>
                  ) : (
                    <p className="font-display text-sm italic text-[#3F372C] leading-snug">
                      Open Physical Envelope {numeral}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p
          className={`mt-2 text-[11px] uppercase tracking-[0.16em] font-medium ${
            isOpened
              ? 'text-[#DFCA9B]'
              : blockedForGuest
                ? 'text-[#5A4A3A]'
                : 'text-[#6B1B21]'
          }`}
        >
          {isOpened
            ? claimedByName
              ? `Unsealed by ${claimedByName}`
              : 'Envelope Unsealed'
            : blockedForGuest
              ? 'Reserved for Another Investigator'
              : 'Tap to Break Seal & Reveal'}
        </p>
      </motion.button>
    </motion.div>
  );
}
