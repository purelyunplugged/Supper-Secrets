import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Lock,
  Mail,
  MailOpen,
  MessageSquare,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { DEFAULT_ARCHIVIST_ENHANCEMENTS } from '../data/archiveContent';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { useArchive } from '../context/ArchiveContext';
import { ArchiveProgressBar } from '../components/ArchiveProgressBar';
import {
  FleuronDivider,
  UnderSupervisionStamp,
  UnknownWorkSymbolIcon,
  WaxSealEmblem,
} from '../components/ArchivalIcons';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { CourseGradeModal, formatCourseGradeDisplay } from '../components/CourseGradeModal';
import { DiscoveryRecordCard, InvestigationBriefCard } from '../components/InvestigationBriefCard';
import { LockedChamber } from '../components/LockedChamber';
import { Chapter1ClueGroupId, EnvelopeStatus } from '../types/archive';
import { BookReaderModal } from '../components/BookReaderModal';
import { archiveAudio } from '../utils/sound';
import { formatApprovalLabel } from '../utils/approvalLabel';
import { HootsworthCompanionCard } from '../components/ProfessorHootsworth';
import { ArchivistMilestoneStamp } from '../components/ArchivistStamps';
import { getTableInvestigatorRoster } from '../utils/investigatorImmersion';

const EMPTY_CH1_WORK_MAP: Record<string, string> = {
  'unknown-1': '',
  'unknown-2': '',
  'unknown-3': '',
  'unknown-4': '',
};

const ENVELOPE_STATUS_LABEL: Record<EnvelopeStatus, string> = {
  'not-opened': 'Not yet opened',
  opened: 'Opened',
  discussed: 'Clues discussed',
};

export function FourStoriesPage() {
  const {
    state,
    localGuestId,
    beginChapter1Investigation,
    setEnvelopeStatus,
    setChapter1EnvelopeShared,
    assignChapter1ClueToGroup,
    resetChapter1ClueGroups,
    verifyChapter1ClueGroups,
    setChapter1Selection,
    setChapter1Note,
    flushNotebookEntryToast,
    submitChapter1Collection,
    setChapter1Stage,
    hostUnlockChapter1BookReveal,
    unwrapChapter1Volumes,
    completeChapter1VolumesFound,
    confirmStarterCheckpoint,
    skipCourseCheckpoint,
    navigateTo,
  } = useArchive();
  const isAppOnly = state.playMode === 'digital-hostless';

  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [starterModalOpen, setStarterModalOpen] = useState(false);
  const [coverErrors, setCoverErrors] = useState<Record<string, boolean>>({});
  const [activeDeckEnvelopeId, setActiveDeckEnvelopeId] = useState<string | null>(null);
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [cardFlipDir, setCardFlipDir] = useState<1 | -1>(1);
  const [selectedClueForGroup, setSelectedClueForGroup] = useState<string | null>(null);
  const [readingVolumeId, setReadingVolumeId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [state.chapter1Stage]);

  if (!state.unlockedChapters['four-stories']) {
    return (
      <LockedChamber
        chapterTitle="CHAPTER I — THE FOUR STORIES"
        message="This chamber remains sealed until the Host confirms that the investigation has begun."
      />
    );
  }

  const resolved = resolveActiveMystery(state);
  const roster = getTableInvestigatorRoster(state, localGuestId);
  const owlDialogue =
    state.archivistEnhancements?.owlDialogue || DEFAULT_ARCHIVIST_ENHANCEMENTS.owlDialogue;

  const activeGuestIds = Object.keys(state.guestProfiles || {});
  const effectiveGuestIds = activeGuestIds.length > 0 ? activeGuestIds : [localGuestId];

  const isThreePlayerMode = effectiveGuestIds.length === 3;
  const displayedEnvelopes = isThreePlayerMode
    ? state.chapter1Envelopes.slice(0, 3)
    : state.chapter1Envelopes;
  const clueMap = isThreePlayerMode
    ? resolved.chapter1ThreePlayerEnvelopes
    : resolved.chapter1EnvelopeClues;

  const openedEnvelopesCount = displayedEnvelopes.filter(
    (env) => env.status !== 'not-opened'
  ).length;
  const allEnvelopesOpened =
    displayedEnvelopes.length > 0 && openedEnvelopesCount === displayedEnvelopes.length;

  const envelopeOwners = state.chapter1EnvelopeOwners || {};
  const envelopeSharedMap = state.chapter1EnvelopeShared || {};
  const sharedEnvelopesCount = displayedEnvelopes.filter(
    (env) => env.status !== 'not-opened' && Boolean(envelopeSharedMap[env.id])
  ).length;
  const displayedEnvelopeIds = new Set(displayedEnvelopes.map((e) => e.id));
  const distinctOwnerIds = new Set(
    Object.entries(envelopeOwners)
      .filter(([envId]) => displayedEnvelopeIds.has(envId))
      .map(([, o]) => o.guestId)
  );
  const requiredDistinctOwners = Math.min(effectiveGuestIds.length, displayedEnvelopes.length);
  const allActiveGuestsOpenedOne = distinctOwnerIds.size >= requiredDistinctOwners;
  const localAlreadyOwnsEnvelope = distinctOwnerIds.has(localGuestId);

  const canGuestViewEnvelope = (envId: string, status: EnvelopeStatus) => {
    if (status === 'not-opened') return false;
    const owner = envelopeOwners[envId];
    if (!owner) return Boolean(envelopeSharedMap[envId]);
    return owner.guestId === localGuestId || Boolean(envelopeSharedMap[envId]);
  };

  const viewableOpenedEnvelopes = displayedEnvelopes.filter((env) =>
    canGuestViewEnvelope(env.id, env.status)
  );

  const starterSubmissionsMap = state.courseSubmissions?.starter || {};
  const starterSubmittedCount = effectiveGuestIds.filter((gid) =>
    Boolean(starterSubmissionsMap[gid]?.gradeWord && starterSubmissionsMap[gid]?.photoDataUrl)
  ).length;
  const localStarterSubmission = starterSubmissionsMap[localGuestId];
  const pendingStarterNames = effectiveGuestIds
    .filter(
      (gid) => !(starterSubmissionsMap[gid]?.gradeWord && starterSubmissionsMap[gid]?.photoDataUrl)
    )
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

  const activeDeckEnvelope = activeDeckEnvelopeId
    ? displayedEnvelopes.find((env) => env.id === activeDeckEnvelopeId) || null
    : null;
  const activeDeckClues = activeDeckEnvelopeId ? clueMap[activeDeckEnvelopeId] : null;

  const openDeckForEnvelope = (envId: string) => {
    const target = displayedEnvelopes.find((env) => env.id === envId);
    if (!target || !canGuestViewEnvelope(envId, target.status)) return;
    setActiveDeckEnvelopeId(envId);
    setActiveCardIndex(0);
    setCardFlipDir(1);
  };

  const localSelections = state.chapter1SelectionsByGuest?.[localGuestId] || EMPTY_CH1_WORK_MAP;
  const localNotes = state.chapter1NotesByGuest?.[localGuestId] || EMPTY_CH1_WORK_MAP;
  const localReviewStatus = state.chapter1ReviewStatusByGuest?.[localGuestId] || 'none';
  const solvedGuestsCount = effectiveGuestIds.filter(
    (gid) => state.chapter1ReviewStatusByGuest?.[gid] === 'correct'
  ).length;
  const pendingWorksNames = effectiveGuestIds
    .filter((gid) => state.chapter1ReviewStatusByGuest?.[gid] !== 'correct')
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

  const allFourSelected = resolved.unknownWorks.every((work) =>
    Boolean(localSelections[work.id]?.trim())
  );

  // STAGE 1: Dramatic Chapter Introduction Screen
  if (state.chapter1Stage === 'intro') {
    const startedByGuest = state.chapter1StartedByGuest || {};
    const localStarted = Boolean(startedByGuest[localGuestId]);
    const startedCount = effectiveGuestIds.filter((gid) => Boolean(startedByGuest[gid])).length;

    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="archival-folio p-5 sm:p-10 md:p-12 text-center"
        >
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#C9A86A]/85 mb-3 sm:mb-4">
            THE CHAPTERED ARCHIVE
          </p>
          <p className="text-xs uppercase tracking-[0.26em] text-[#DFCA9B] mb-2">CHAPTER I</p>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-4 sm:mb-5">
            THE FOUR STORIES
          </h1>

          <FleuronDivider className="max-w-xs mx-auto mb-6" />

          <div className="max-w-3xl mx-auto space-y-0.5 text-[13px] md:text-sm leading-tight text-[#EDE3CE]/90 mb-8">
            <p className="md:whitespace-nowrap">Four stories have been removed from their proper places in the Archive.</p>
            <p className="md:whitespace-nowrap">Their titles are missing. Their identities have been concealed.</p>
            <p className="md:whitespace-nowrap">Only fragments remain.</p>
            <p className="md:whitespace-nowrap">3–8 investigators have been entrusted with the task of restoring the collection.</p>
            <p className="md:whitespace-nowrap">Read carefully. Compare your findings. Every detail may matter.</p>
            <p className="font-display italic text-base sm:text-lg leading-tight text-[#DFCA9B] pt-2 md:whitespace-nowrap">
              The Archive will not reveal its secrets to those who work alone.
            </p>
          </div>

          <InvestigationBriefCard briefId="chapter1" className="mb-6 text-left" />

          <HootsworthCompanionCard
            mood="greeting"
            line={owlDialogue.chapter1Intro}
            compact
            className="mb-7 text-left"
          />

          <div className="max-w-xl mx-auto border border-[#C9A86A]/35 bg-[#0A1A13] p-4 mb-7 space-y-2.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
              Investigator Readiness ({startedCount}/{effectiveGuestIds.length} Ready)
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {effectiveGuestIds.map((gid) => {
                const name = state.guestProfiles?.[gid]?.name || 'Investigator';
                const ready = Boolean(startedByGuest[gid]);
                return (
                  <span
                    key={gid}
                    className={`px-2.5 py-1 border text-[11px] inline-flex items-center gap-1.5 ${
                      ready
                        ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                        : 'border-amber-400/40 bg-amber-950/20 text-amber-200'
                    }`}
                  >
                    {ready ? <CheckCircle2 className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    <span>{name}</span>
                  </span>
                );
              })}
            </div>
            <p className="text-[11px] text-[#BFB49C]">
              Every investigator must press “Begin the Investigation” before the envelopes are revealed.
            </p>
          </div>

          <button
            type="button"
            disabled={localStarted}
            onClick={() => beginChapter1Investigation(false)}
            className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.22em] font-semibold hover:bg-[#DFCA9B] disabled:opacity-65 disabled:cursor-default transition-colors shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            <span>
              {localStarted
                ? `Started · Waiting for Others (${startedCount}/${effectiveGuestIds.length})`
                : 'BEGIN THE INVESTIGATION'}
            </span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
          </button>
        </motion.section>
      </div>
    );
  }

  // STAGE 4: Physical Book Reveal ("THE FOUR VOLUMES")
  if (
    (state.chapter1Stage === 'reveal' && state.chapter1BookRevealUnlocked) ||
    state.chapter1Stage === 'completed'
  ) {
    const localVolumesUnwrapped = Boolean(state.chapter1VolumesUnwrappedByGuest?.[localGuestId]);
    const unwrappedGuestsCount = effectiveGuestIds.filter((gid) =>
      Boolean(state.chapter1VolumesUnwrappedByGuest?.[gid])
    ).length;

    return (
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="archival-folio p-4 sm:p-12"
        >
          <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/85 mb-2 sm:mb-3">
              Chapter I · Restoration Ceremony
            </p>
            <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-4 sm:mb-6">
              THE FOUR VOLUMES
            </h1>
            <div className="space-y-3 text-base sm:text-lg leading-relaxed text-[#EDE3CE]/90">
              <p>You have identified the four missing works.</p>
              <p>But an identification is not a restoration.</p>
              <p className="font-display italic text-xl text-[#DFCA9B]">
                The original volumes must now be returned to the collection.
              </p>
            </div>
          </div>

          {state.milestones.chapter1Completed && (
            <div className="flex flex-col items-center gap-5 max-w-2xl mx-auto mb-10 pb-8 border-b border-[#C9A86A]/25 text-center">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#DFCA9B]">
                <CheckCircle2 className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.2} />
                <span>
                  Chapter I Completed · Volumes Restored ·{' '}
                  {formatApprovalLabel(state, state.chapter1ApprovedBy)}
                </span>
              </div>

              <ArchivistMilestoneStamp label="CHAPTER COMPLETED." showOwlBadge />

              <HootsworthCompanionCard
                mood="achievement"
                line={owlDialogue.chapter1Complete}
                compact
                className="w-full text-left"
              />

              {/* 19:00 First Course Tasting Card */}
              <div className="archival-card w-full p-5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Utensils className="w-5 h-5 text-[#C9A86A] mt-0.5 shrink-0" strokeWidth={1.15} />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                      19:00 · First Course ({starterSubmittedCount}/{effectiveGuestIds.length}{' '}
                      Submitted)
                    </p>
                    <p className="font-display text-lg font-semibold text-[#F2E4C4]">
                      Chapter One — A Garden of Secrets
                    </p>
                    <p className="text-xs text-[#BFB49C] mt-0.5">
                      {state.milestones.starterServed
                        ? `First Course checked off${
                            state.courseGrades.starter
                              ? ` · Latest Grade: ${formatCourseGradeDisplay(state.courseGrades.starter)} / Ten`
                              : ''
                          }.`
                        : isAppOnly
                          ? 'Optional tasting log if dining — Chapter II is already unlocked below, or you can skip this course checkpoint.'
                          : localStarterSubmission
                            ? `Your grade (${formatCourseGradeDisplay(localStarterSubmission.gradeWord)}) and photo are submitted. Awaiting ${pendingStarterNames.join(', ')}.`
                            : 'Every guest must grade the Starter course (one to ten) and add a photo to continue.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!localStarterSubmission ? (
                    <button
                      type="button"
                      onClick={() => setStarterModalOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Grade &amp; Check Off Course</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.2} />
                    </button>
                  ) : !state.milestones.starterServed ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#163326] text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
                      <span>
                        Submitted · Awaiting ({starterSubmittedCount}/{effectiveGuestIds.length})
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#163326] text-[11px] uppercase tracking-[0.16em] text-[#DFCA9B] whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
                      <span>
                        {state.courseGrades.starter
                          ? `All Graded (${starterSubmittedCount}/${effectiveGuestIds.length})`
                          : 'Course Checked Off'}
                      </span>
                    </span>
                  )}

                  {isAppOnly && !state.milestones.starterServed && (
                    <button
                      type="button"
                      onClick={() => skipCourseCheckpoint('starter')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#C9A86A]/40 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Skip Dinner Course</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('prologue')}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.16em] transition-colors"
                >
                  <span>Return to Main Archive</span>
                </button>

                {!state.milestones.starterServed && !isAppOnly ? (
                  <span className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/35 bg-[#0A1A13] text-[#BFB49C] text-xs uppercase tracking-[0.16em]">
                    <Utensils className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
                    <span>
                      Every Guest Must Grade &amp; Photo Above ({starterSubmittedCount}/
                      {effectiveGuestIds.length})
                    </span>
                  </span>
                ) : state.unlockedChapters.witnesses ? (
                  <button
                    type="button"
                    onClick={() => navigateTo('witnesses')}
                    className="inline-flex items-center gap-2 px-7 py-3 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                  >
                    <span>Next: Chapter II — The Witnesses</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/35 bg-[#0A1A13] text-[#BFB49C] text-xs uppercase tracking-[0.16em]">
                    <Lock className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
                    <span>Awaiting Host to Unlock Chapter II</span>
                  </span>
                )}
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {!localVolumesUnwrapped ? (
              <motion.div
                key="sealed-volumes-vault"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04, y: -12 }}
                transition={{ duration: 0.45 }}
                className="relative max-w-2xl mx-auto mb-10 border border-[#C9A86A]/65 bg-gradient-to-b from-[#11281E] via-[#0B1C14] to-[#07130E] p-7 sm:p-10 text-center overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
              >
                {/* Ribbon crossbars */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 bg-gradient-to-r from-[#5F1824]/40 via-[#8E2434]/85 to-[#5F1824]/40 border-y border-[#C9A86A]/35"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-3 bg-gradient-to-b from-[#5F1824]/40 via-[#8E2434]/85 to-[#5F1824]/40 border-x border-[#C9A86A]/35"
                />

                <div className="relative z-10 bg-[#08150F]/92 border border-[#C9A86A]/45 p-6 sm:p-8">
                  <motion.div
                    animate={{ rotate: [0, -3, 3, 0], scale: [1, 1.04, 1] }}
                    transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
                    className="inline-block mb-4"
                  >
                    <WaxSealEmblem label="IV" className="mx-auto" />
                  </motion.div>

                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C9A86A] mb-2">
                    Sealed Velvet Parcel · Personal Unwrapping
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2E4C4] mb-3">
                    Four Bound Volumes Await You
                  </h2>
                  <p className="text-xs sm:text-sm text-[#EDE3CE]/85 max-w-md mx-auto leading-relaxed mb-6">
                    Each investigator may individually cut the archival ribbon to unwrap their own
                    digital folios and read all four restored books page by page.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      archiveAudio.playChime();
                      unwrapChapter1Volumes();
                    }}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors shadow-[0_12px_32px_rgba(201,168,106,0.28)]"
                  >
                    <Sparkles className="w-4 h-4" strokeWidth={1.3} />
                    <span>Unwrap The Four Volumes</span>
                  </button>

                  <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#BFB49C]/80">
                    {unwrappedGuestsCount}/{effectiveGuestIds.length} Investigators Unwrapped
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="unwrapped-volumes-grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10"
              >
                {resolved.revealVolumes.map((vol, idx) => (
                  <motion.div
                    key={vol.id}
                    initial={{ opacity: 0, y: 28, rotateY: -22, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, rotateY: 0, scale: 1 }}
                    transition={{ delay: idx * 0.14, duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                    className="border border-[#C9A86A]/55 p-3.5 flex flex-col justify-between bg-[#0A1A13] shadow-[0_18px_36px_rgba(0,0,0,0.5)]"
                  >
                    <div>
                      <div className="w-full aspect-[2/3] border border-[#C9A86A]/40 bg-[#07130E] overflow-hidden mb-3.5 relative">
                        {!coverErrors[vol.id] ? (
                          <img
                            src={vol.coverUrl}
                            alt={`Archival edition cover of ${vol.title}`}
                            referrerPolicy="no-referrer"
                            onError={() => setCoverErrors((prev) => ({ ...prev, [vol.id]: true }))}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className="w-full h-full p-4 flex flex-col items-center justify-center text-center"
                            style={{
                              background: `linear-gradient(155deg, ${vol.bindingColor} 0%, #091711 94%)`,
                            }}
                          >
                            <UnknownWorkSymbolIcon
                              symbol={vol.symbol}
                              variant="gold-on-forest"
                              className="w-16 h-16 mb-3"
                            />
                            <p className="font-display text-lg font-semibold text-[#F2E4C4]">
                              {vol.title}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="px-1 text-center mb-3">
                        <div className="flex flex-col items-center mb-2">
                          <UnknownWorkSymbolIcon
                            symbol={vol.symbol}
                            variant="gold-on-forest"
                            className="w-9 h-9 mb-1"
                          />
                          <span className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]/85">
                            {vol.symbolTitle}
                          </span>
                        </div>
                        <p className="font-mono text-[10px] tracking-[0.18em] text-[#C9A86A]/85 tabular-nums mb-1">
                          {vol.year}
                        </p>
                        <h2 className="text-lg font-display font-semibold text-[#F2E4C4] leading-snug mb-0.5">
                          {vol.title}
                        </h2>
                        <p className="text-xs text-[#DFCA9B]/85">{vol.author}</p>
                        <p className="mt-2 pt-2 border-t border-[#C9A86A]/20 text-[10px] uppercase tracking-[0.14em] text-[#BFB49C]/80">
                          {vol.editionNote}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        archiveAudio.playBookFlip(true);
                        setReadingVolumeId(vol.id);
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[#C9A86A]/55 bg-[#12291E] text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] text-[10px] uppercase tracking-[0.16em] font-semibold transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" strokeWidth={1.25} />
                      <span>Read Digital Volume</span>
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="h-2 bg-gradient-to-r from-[#5A4624]/30 via-[#C9A86A]/55 to-[#5A4624]/30 mb-8" />

          {!state.hiddenDiscoveryIds.includes('chapter1') && (
            <DiscoveryRecordCard briefId="chapter1" className="max-w-2xl mx-auto mb-8" />
          )}

          {!state.milestones.chapter1Completed ? (
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.2em] text-[#BFB49C] mb-4">
                {isAppOnly
                  ? 'Unwrap and read the four restored digital volumes above, then confirm below.'
                  : 'Unwrap the four physical volumes, then confirm below.'}
              </p>
              <button
                type="button"
                onClick={completeChapter1VolumesFound}
                className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                <BookOpen className="w-4 h-4" strokeWidth={1.2} />
                <span>THE VOLUMES HAVE BEEN FOUND</span>
              </button>
            </div>
          ) : (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => navigateTo('prologue')}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.16em] transition-colors"
              >
                <span>Return to Main Archive</span>
              </button>
            </div>
          )}
        </motion.section>

        <CourseGradeModal
          isOpen={starterModalOpen}
          courseTitle="Chapter One — A Garden of Secrets"
          courseSubtitle="19:00 · First Course Tasting"
          description="At the end of the Starter course, write out your grade in whole words from one to ten and attach a photograph of the food or table."
          confirmLabel="Submit Grade, Photo & Check Off Course"
          skipLabel="Skip Dinner Course"
          onSkip={
            isAppOnly && !state.milestones.starterServed
              ? () => {
                  setStarterModalOpen(false);
                  skipCourseCheckpoint('starter');
                }
              : undefined
          }
          onConfirm={(gradeWord, photoDataUrl) => {
            setStarterModalOpen(false);
            confirmStarterCheckpoint(gradeWord, photoDataUrl);
          }}
          onCancel={() => setStarterModalOpen(false)}
        />

        {readingVolumeId && (
          <BookReaderModal
            initialBookId={readingVolumeId}
            initialMode="folio"
            onClose={() => setReadingVolumeId(null)}
          />
        )}
      </div>
    );
  }

  // STAGE 3: Collection Restored (Waiting for Host to unlock Physical Book Reveal)
  if (state.chapter1Stage === 'restored') {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <motion.section
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="archival-folio p-5 sm:p-14 text-center"
        >
          <WaxSealEmblem label="I" className="mx-auto mb-6" />

          <p className="text-xs uppercase tracking-[0.28em] text-[#C9A86A] mb-4">
            {formatApprovalLabel(state, state.chapter1ApprovedBy)}
          </p>

          <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-6">
            THE COLLECTION HAS BEEN RESTORED.
          </h1>

          <FleuronDivider className="max-w-xs mx-auto mb-6" />

          <p className="font-display italic text-2xl sm:text-3xl text-[#DFCA9B] mb-6">
            “Four stories. Four identities. Four volumes returned to the Archive.”
          </p>

          <div className="mb-7 flex justify-center">
            <ArchivistMilestoneStamp label="RECORD RESTORED." showOwlBadge />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 max-w-3xl mx-auto mb-8 text-left">
            {resolved.revealVolumes.map((vol) => (
              <div key={vol.id} className="archival-card p-4 flex flex-col items-center text-center">
                <UnknownWorkSymbolIcon
                  symbol={vol.symbol}
                  variant="gold-on-forest"
                  className="w-12 h-12 mb-2.5"
                />
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                  {vol.symbolTitle}
                </p>
                <p className="font-display text-base font-semibold text-[#F2E4C4] leading-snug">
                  {vol.title}
                </p>
                <p className="text-[11px] text-[#BFB49C] mt-0.5">{vol.author}</p>
              </div>
            ))}
          </div>

          {!state.hiddenDiscoveryIds.includes('chapter1') && (
            <DiscoveryRecordCard briefId="chapter1" className="max-w-2xl mx-auto mb-7" />
          )}

          <p className="text-sm text-[#BFB49C] max-w-md mx-auto leading-relaxed mb-7">
            {isAppOnly
              ? 'The four missing literary works have been verified. Proceed to unwrap your digital folios and read their restored covers and complete editions.'
              : 'The four missing literary works have been verified. Unwrap the four physical volumes and proceed to unseal their restored covers and complete editions.'}
            <span className="block mt-2 text-[#DFCA9B]/90">
              {resolved.isClassicPreset
                ? `${roster.hasNamedPlayers ? `${roster.addressedList}, six` : 'Six'} figures drawn directly from these four shelves stand ready in Chapter II to give conflicting accounts of tonight’s crime.`
                : `${roster.hasNamedPlayers ? `${roster.addressedList}, six` : 'Six'} figures stepped straight out of ${resolved.revealVolumes.map((v) => v.title).join(', ')}—and their conflicting statements wait behind Chapter II’s door.`}
            </span>
          </p>

          <button
            type="button"
            onClick={hostUnlockChapter1BookReveal}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.2em] font-semibold transition-colors"
          >
            <BookOpen className="w-4 h-4" strokeWidth={1.2} />
            <span>Next: Reveal The Four Volumes</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
          </button>
        </motion.section>
      </div>
    );
  }

  // STAGE 2B: Submitted & Awaiting Host Review
  if (state.chapter1Stage === 'submitted') {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="archival-folio p-5 sm:p-12 text-center"
        >
          <UnderSupervisionStamp className="mx-auto mb-6" />
          <p className="text-xs uppercase tracking-[0.25em] text-[#C9A86A] mb-3">
            Ledger Under Examination
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold text-[#F2E4C4] mb-4">
            COLLECTION SUBMITTED TO THE ARCHIVIST
          </h1>
          <p className="text-base text-[#EDE3CE]/85 max-w-xl mx-auto leading-relaxed mb-8">
            Your four entries did not automatically match the catalogue—the Host is now reviewing
            your ledger and may approve (even with spelling typos) or reject it from the Host Desk.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto text-left">
            {resolved.unknownWorks.map((work, idx) => {
              const roman = ['I', 'II', 'III', 'IV'][idx] || String(idx + 1);
              return (
                <div key={work.id} className="archival-card p-4 flex items-center gap-3.5">
                  <div
                    className="w-10 h-10 rounded-full border border-[#C9A86A]/45 bg-[#07130E] flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <span className="font-display text-sm font-semibold tracking-wider text-[#DFCA9B]">
                      {roman}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]/80">
                      {work.heading}
                    </p>
                    <p className="font-display text-lg font-semibold text-[#F2E4C4] truncate">
                      {localSelections[work.id] || 'Unassigned'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-[#C9A86A]/20 flex flex-col sm:flex-row items-center justify-center gap-3">
            <span className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/35 bg-[#0A1A13] text-[#BFB49C] text-xs uppercase tracking-[0.16em]">
              <Lock className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
              <span>Awaiting Host Approval or Rejection</span>
            </span>
            <button
              type="button"
              onClick={() => setChapter1Stage('investigate')}
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.16em] transition-colors"
            >
              <span>Edit Entries</span>
            </button>
          </div>
        </motion.section>
      </div>
    );
  }

  // STAGE 2A: Investigation Workspace (Six Envelopes + Four Unknown Works Board)
  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-12">
      <ArchiveProgressBar />

      <div className="text-center mb-5 sm:mb-6">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/80 mb-2">
          Chapter I · Collaborative Investigation
        </p>
        <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-3">
          THE FOUR STORIES
        </h1>
      </div>

      <InvestigationBriefCard
        briefId="chapter1"
        collapsible
        defaultOpen={false}
        className="mb-8"
      />

      {/* Incorrect submission alert */}
      {localReviewStatus === 'incorrect' && (
        <div
          role="alert"
          className="mb-8 border border-[#C9A86A]/50 bg-[#3B1717]/75 px-6 py-4 text-center"
        >
          <p className="font-display italic text-xl text-[#F7DFDF]">
            “The Archive remains unconvinced. Reconsider your entries.”
          </p>
        </div>
      )}

      {/* SECTION A: THE ENVELOPES */}
      <section aria-labelledby="six-envelopes-heading" className="archival-folio p-4 sm:p-8 mb-8 sm:mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-6 border-b border-[#C9A86A]/25">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80">
                {isThreePlayerMode
                  ? isAppOnly
                    ? 'Three Digital Clue Packets (8 Clues Each)'
                    : 'Three Physical Clue Packets (8 Clues Each)'
                  : isAppOnly
                    ? 'Six Digital Clue Packets'
                    : 'Six Physical Clue Packets'}
              </p>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 border border-[#C9A86A]/40 bg-[#0A1A13] text-[#DFCA9B]">
                {openedEnvelopesCount}/{displayedEnvelopes.length} Opened · {sharedEnvelopesCount}/
                {displayedEnvelopes.length} Shared
              </span>
            </div>
            <h2 id="six-envelopes-heading" className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]">
              {isThreePlayerMode ? 'The Three Envelopes' : 'The Six Envelopes'}
            </h2>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2.5">
            <p className="text-xs sm:text-sm italic text-[#DFCA9B]/90 max-w-md md:text-right">
              {isThreePlayerMode
                ? '“With 3 investigators, each player opens one envelope containing 8 clue cards. Even after all 3 envelopes are opened, your clue card deck stays private until you approve sharing it with the table.”'
                : '“Each investigator opens only their own envelope first. Even after all envelopes are opened, each clue card deck stays private until its owner approves sharing it with the table.”'}
            </p>
            {viewableOpenedEnvelopes.length > 0 && (
              <button
                type="button"
                onClick={() => openDeckForEnvelope(viewableOpenedEnvelopes[0].id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#0A1A13] text-[11px] uppercase tracking-[0.16em] text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.2} />
                <span>Inspect Clue Card Deck</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedEnvelopes.map((env) => {
            const isOpened = env.status === 'opened';
            const isDiscussed = env.status === 'discussed';
            const clueData = clueMap[env.id];
            const owner = envelopeOwners[env.id];
            const isExactOwner = Boolean(owner && owner.guestId === localGuestId);
            const isDeckShared = Boolean(envelopeSharedMap[env.id]);
            const canViewClues = canGuestViewEnvelope(env.id, env.status);
            const canOpenThisEnvelope = !localAlreadyOwnsEnvelope || allActiveGuestsOpenedOne;

            return (
              <div
                key={env.id}
                className={`p-5 border transition-colors flex flex-col justify-between ${
                  isDiscussed && canViewClues
                    ? 'bg-[#EAE0CC] text-[#1C1917] border-[#A88749]'
                    : isOpened && canViewClues
                      ? 'bg-[#F4EDE0] text-[#1C1917] border-[#C9A86A]'
                      : 'bg-[#0C1D16] text-[#EDE3CE] border-[#C9A86A]/25'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-current/15">
                    <div className="flex items-center gap-2.5">
                      {env.status === 'not-opened' || !canViewClues ? (
                        <Mail className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.15} />
                      ) : (
                        <MailOpen className="w-4 h-4 text-[#7D5C28]" strokeWidth={1.15} />
                      )}
                      <div>
                        <h3 className="font-display text-xl font-semibold tracking-wide leading-none">
                          {env.label}
                        </h3>
                        {owner && (
                          <p
                            className={`text-[10px] mt-1 ${
                              canViewClues ? 'text-[#6A4F22]' : 'text-[#DFCA9B]/80'
                            }`}
                          >
                            {owner.guestId === localGuestId
                              ? 'Opened by You'
                              : `Opened by ${owner.guestName}`}
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] uppercase tracking-[0.16em] font-medium ${
                        env.status === 'not-opened' || !canViewClues
                          ? 'text-[#BFB49C]/75'
                          : 'text-[#6A4F22]'
                      }`}
                    >
                      {ENVELOPE_STATUS_LABEL[env.status]}
                    </span>
                  </div>

                  {env.status === 'not-opened' ? (
                    <p className="text-xs text-[#BFB49C]/75 leading-relaxed">
                      {isAppOnly
                        ? `Sealed in the Archive. Claim and unseal your assigned packet below to reveal its ${clueData?.cards.length || 4} clue cards privately first.`
                        : `Sealed on the table. Open your own physical envelope and claim it below to reveal its ${clueData?.cards.length || 4} clue cards privately first.`}
                    </p>
                  ) : !canViewClues ? (
                    <div className="border border-[#C9A86A]/25 bg-[#08150F] p-4 text-center space-y-2">
                      <Lock className="w-5 h-5 text-[#C9A86A]/85 mx-auto" strokeWidth={1.2} />
                      <p className="text-xs text-[#EDE3CE]/85 leading-relaxed">
                        Opened privately by{' '}
                        <strong className="text-[#DFCA9B]">
                          {owner?.guestName || 'another investigator'}
                        </strong>
                        . Their clue card deck stays private—even after all {displayedEnvelopes.length}{' '}
                        envelopes are opened—until {owner?.guestName || 'they'} approves sharing it
                        with the table.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {env.hostNote?.trim() && (
                        <p className="text-xs text-[#3F372C] leading-relaxed">{env.hostNote}</p>
                      )}

                      {clueData && (
                        <div className="grid grid-cols-1 gap-2">
                          {clueData.cards.map((cardText, cardIdx) => (
                            <div
                              key={cardIdx}
                              className="border border-[#8C6D38]/35 bg-[#FAF6ED] px-3 py-2.5 text-center shadow-[0_2px_6px_rgba(28,25,23,0.06)]"
                            >
                              <p className="text-[9px] uppercase tracking-[0.2em] text-[#6B542E] font-semibold pb-1 mb-1 border-b border-[#8C6D38]/20">
                                Clueless Inquiry · Card {cardIdx + 1}
                              </p>
                              <p className="text-xs font-medium text-[#1C1917] leading-snug">
                                {cardText}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {env.status === 'not-opened' ? (
                  <div className="mt-4 pt-3 border-t border-[#C9A86A]/20 flex flex-col items-end gap-1.5">
                    <button
                      type="button"
                      disabled={!canOpenThisEnvelope}
                      onClick={() => setEnvelopeStatus(env.id, 'opened')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                    >
                      <MailOpen className="w-3 h-3" strokeWidth={1.15} />
                      <span>
                        {localAlreadyOwnsEnvelope && !allActiveGuestsOpenedOne
                          ? 'Own Envelope Opened'
                          : 'Open My Envelope'}
                      </span>
                    </button>
                    {localAlreadyOwnsEnvelope && !allActiveGuestsOpenedOne && (
                      <span className="text-[10px] text-[#BFB49C]/70">
                        Wait for all other players to open their own envelope first.
                      </span>
                    )}
                  </div>
                ) : !canViewClues ? (
                  <div className="mt-4 pt-3 border-t border-[#C9A86A]/15 flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#BFB49C]/75">
                    <span className="inline-flex items-center gap-1">
                      <Lock className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.2} />
                      <span>Awaiting Owner Approval</span>
                    </span>
                    <span>
                      {sharedEnvelopesCount}/{displayedEnvelopes.length} Shared
                    </span>
                  </div>
                ) : (
                  <div className="mt-4 pt-3 border-t border-[#7D6232]/20 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {clueData && (
                        <button
                          type="button"
                          onClick={() => openDeckForEnvelope(env.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] border border-[#7D6232]/40 text-[#5C431C] hover:bg-[#E2D6BE] transition-colors"
                        >
                          <Sparkles className="w-3 h-3" strokeWidth={1.15} />
                          <span>View Clue Cards</span>
                        </button>
                      )}

                      {isExactOwner ? (
                        <button
                          type="button"
                          onClick={() =>
                            setEnvelopeStatus(env.id, isDiscussed ? 'opened' : 'discussed')
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors ml-auto ${
                            isDiscussed
                              ? 'bg-[#11281E] text-[#F2E4C4] border-[#11281E]'
                              : 'border-[#7D6232]/45 text-[#3F372C] hover:bg-[#E2D6BE]'
                          }`}
                        >
                          <MessageSquare className="w-3 h-3" strokeWidth={1.15} />
                          <span>{isDiscussed ? 'Clues Discussed' : 'Mark Clues Discussed'}</span>
                        </button>
                      ) : (
                        <span className="text-[10px] uppercase tracking-[0.14em] text-[#6A4F22] ml-auto">
                          Shared by {owner?.guestName || 'Table'}
                        </span>
                      )}
                    </div>

                    {isExactOwner && (
                      <button
                        type="button"
                        onClick={() => setChapter1EnvelopeShared(env.id, !isDeckShared)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[10.5px] uppercase tracking-[0.14em] border transition-colors ${
                          isDeckShared
                            ? 'bg-emerald-950/90 text-emerald-100 border-emerald-700 hover:bg-emerald-900'
                            : 'bg-[#C9A86A] text-[#091711] border-[#9B7B3F] font-semibold hover:bg-[#DFCA9B]'
                        }`}
                      >
                        {isDeckShared ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                            <span>Shared with Table · Click to Make Private</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                            <span>Approve &amp; Share Clue Deck with Players</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION B: CONNECT THE CLUES INTO 4 STORY GROUPS */}
      {(() => {
        const CLUE_GROUP_META: { id: Chapter1ClueGroupId; title: string; roman: string }[] = [
          { id: 'group-1', title: 'Story Pile I', roman: 'I' },
          { id: 'group-2', title: 'Story Pile II', roman: 'II' },
          { id: 'group-3', title: 'Story Pile III', roman: 'III' },
          { id: 'group-4', title: 'Story Pile IV', roman: 'IV' },
        ];

        const visibleClueCards = viewableOpenedEnvelopes.flatMap((env) => {
          const pack = clueMap[env.id];
          if (!pack) return [];
          return pack.cards.map((text) => ({
            text,
            envelopeLabel: env.label,
            romanNumeral: env.romanNumeral,
          }));
        });
        const visibleClueSet = new Set(visibleClueCards.map((c) => c.text));
        const localClueGroups = state.chapter1ClueGroupsByGuest?.[localGuestId] || {};
        const localClueGroupStatus = state.chapter1ClueGroupStatusByGuest?.[localGuestId] || 'none';
        const groupsVerified = localClueGroupStatus === 'correct';

        const ungroupedVisibleClues = visibleClueCards.filter((c) => !localClueGroups[c.text]);
        const assignedVisibleCount = visibleClueCards.length - ungroupedVisibleClues.length;
        const totalCluesCount = Object.keys(resolved.chapter1ClueWorkByText).length;
        const readyToVerifyGroups =
          !groupsVerified &&
          CLUE_GROUP_META.every(
            (g) =>
              visibleClueCards.filter((c) => localClueGroups[c.text] === g.id).length === 6
          ) &&
          assignedVisibleCount === totalCluesCount;

        const pureGroupsCount = CLUE_GROUP_META.filter((g) => {
          const cardsInGroup = visibleClueCards
            .filter((c) => localClueGroups[c.text] === g.id)
            .map((c) => c.text);
          if (cardsInGroup.length === 0) return false;
          const distinctStories = new Set(
            cardsInGroup.map((t) => resolved.chapter1ClueWorkByText[t]).filter(Boolean)
          );
          return distinctStories.size === 1;
        }).length;

        const activeSelection =
          selectedClueForGroup && visibleClueSet.has(selectedClueForGroup)
            ? selectedClueForGroup
            : null;

        return (
          <section
            aria-labelledby="connect-clues-heading"
            className="archival-folio p-4 sm:p-8 mb-8 sm:mb-10"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-6 border-b border-[#C9A86A]/25">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-1">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80">
                    Tabletop Sorting · 4 Stories × 6 Clues
                  </p>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 border border-[#C9A86A]/40 bg-[#0A1A13] text-[#DFCA9B] tabular-nums">
                    {assignedVisibleCount}/{totalCluesCount} Connected
                  </span>
                </div>
                <h2
                  id="connect-clues-heading"
                  className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]"
                >
                  Connect the Clues into Four Stories
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!groupsVerified && assignedVisibleCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedClueForGroup(null);
                      resetChapter1ClueGroups();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#BFB49C] hover:text-[#DFCA9B] hover:bg-[#11281E] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.2} />
                    <span>Clear Piles</span>
                  </button>
                )}

                {readyToVerifyGroups && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedClueForGroup(null);
                      verifyChapter1ClueGroups();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] transition-colors"
                  >
                    <Layers className="w-3.5 h-3.5" strokeWidth={1.3} />
                    <span>Verify Clue Groups</span>
                  </button>
                )}
              </div>
            </div>

            {visibleClueCards.length === 0 ? (
              <div className="border border-[#C9A86A]/25 bg-[#0A1A13] p-6 text-center">
                <p className="text-sm text-[#BFB49C]">
                  Open your envelope above (and approve/receive shared clue decks) to spread clue
                  cards onto your sorting table.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {groupsVerified && (
                  <div className="border border-emerald-400/50 bg-[#12291E] px-5 py-4 text-center space-y-1">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-200 inline-flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" strokeWidth={1.4} />
                      <span>All 24 Clues Connected into 4 Matching Story Piles</span>
                    </p>
                    <p className="text-xs text-[#DFCA9B]/90">
                      Use your four connected clue piles below to deduce and submit The Four
                      Unidentified Works.
                    </p>
                  </div>
                )}

                {localClueGroupStatus === 'incorrect' && (
                  <div
                    role="alert"
                    className="border border-[#C9A86A]/50 bg-[#3B1717]/75 px-5 py-3.5 text-center space-y-1"
                  >
                    <p className="font-display italic text-lg text-[#F7DFDF]">
                      “Some clues are tangled across the wrong stories.”
                    </p>
                    <p className="text-xs text-[#EDE3CE]/85">
                      {pureGroupsCount} of 4 piles currently match a single story cleanly. Move any
                      mismatched clues between piles and verify again.
                    </p>
                  </div>
                )}

                {/* Unassigned Visible Clue Pool */}
                {!groupsVerified && (
                  <div className="border border-[#C9A86A]/25 bg-[#0A1A13] p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        Unconnected Clue Cards ({ungroupedVisibleClues.length} Waiting)
                      </p>
                      <p className="text-[11px] text-[#BFB49C]">
                        {activeSelection
                          ? 'Now click one of the 4 Story Piles below to place this clue.'
                          : 'Click any clue card below to select it, then click a Story Pile to connect it.'}
                      </p>
                    </div>

                    {ungroupedVisibleClues.length === 0 ? (
                      <p className="text-xs italic text-[#DFCA9B]/80 py-2 text-center">
                        {visibleClueCards.length < totalCluesCount
                          ? `All ${visibleClueCards.length} currently visible clues are placed. Waiting for remaining shared decks (${totalCluesCount - visibleClueCards.length} more clues).`
                          : 'All 24 clue cards have been placed into piles! Review each pile of 6 and press “Verify Clue Groups”.'}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {ungroupedVisibleClues.map((card) => {
                          const isSelected = activeSelection === card.text;
                          return (
                            <button
                              key={card.text}
                              type="button"
                              onClick={() =>
                                setSelectedClueForGroup((prev) =>
                                  prev === card.text ? null : card.text
                                )
                              }
                              className={`text-left p-3 border transition-all flex flex-col justify-between gap-2 ${
                                isSelected
                                  ? 'border-[#F2E4C4] bg-[#C9A86A] text-[#091711] ring-2 ring-[#C9A86A]/55'
                                  : 'border-[#8C6D38]/40 bg-[#FAF6ED] text-[#1C1917] hover:border-[#C9A86A]'
                              }`}
                            >
                              <span className="text-xs font-medium leading-snug">{card.text}</span>
                              <span
                                className={`font-mono text-[9px] uppercase tracking-[0.16em] ${
                                  isSelected ? 'text-[#091711]/80 font-semibold' : 'text-[#6B542E]'
                                }`}
                              >
                                {isSelected
                                  ? 'Selected · Pick a Story Pile'
                                  : `${card.envelopeLabel}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 4 Story Group Drop/Connect Piles */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {CLUE_GROUP_META.map((group) => {
                    const groupCards = visibleClueCards.filter(
                      (c) => localClueGroups[c.text] === group.id
                    );
                    const isFull = groupCards.length >= 6;
                    const canDropSelected = Boolean(activeSelection) && !groupsVerified;

                    return (
                      <div
                        key={group.id}
                        className={`border p-4 flex flex-col justify-between transition-colors ${
                          groupsVerified
                            ? 'border-emerald-500/50 bg-[#12291E]/90'
                            : canDropSelected
                              ? 'border-[#C9A86A] bg-[#10251C]'
                              : 'border-[#C9A86A]/30 bg-[#0C1D16]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#C9A86A]/20">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full border border-[#C9A86A]/50 bg-[#07130E] flex items-center justify-center font-display text-xs font-semibold text-[#DFCA9B]">
                                {group.roman}
                              </span>
                              <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                                {group.title}
                              </h3>
                            </div>
                            <span
                              className={`font-mono text-[10px] px-1.5 py-0.5 border tabular-nums ${
                                groupCards.length === 6
                                  ? 'border-emerald-400/50 bg-emerald-950/40 text-emerald-200'
                                  : 'border-[#C9A86A]/35 bg-[#07130E] text-[#DFCA9B]'
                              }`}
                            >
                              {groupCards.length}/6
                            </span>
                          </div>

                          {groupCards.length === 0 ? (
                            <p className="text-[11px] italic text-[#BFB49C]/65 py-6 text-center">
                              No clues placed in {group.title} yet.
                            </p>
                          ) : (
                            <div className="space-y-2 mb-3">
                              {groupCards.map((card) => {
                                const isSelected = activeSelection === card.text;
                                return (
                                  <div
                                    key={card.text}
                                    className={`border px-2.5 py-2 flex items-start justify-between gap-2 transition-colors ${
                                      isSelected
                                        ? 'border-[#F2E4C4] bg-[#C9A86A] text-[#091711]'
                                        : 'border-[#8C6D38]/35 bg-[#F5EFE3] text-[#1C1917]'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      disabled={groupsVerified}
                                      onClick={() =>
                                        setSelectedClueForGroup((prev) =>
                                          prev === card.text ? null : card.text
                                        )
                                      }
                                      className="text-left text-[11.5px] font-medium leading-snug flex-1 disabled:cursor-default"
                                    >
                                      {card.text}
                                    </button>
                                    {!groupsVerified && (
                                      <button
                                        type="button"
                                        aria-label={`Remove clue from ${group.title}`}
                                        onClick={() => {
                                          if (selectedClueForGroup === card.text) {
                                            setSelectedClueForGroup(null);
                                          }
                                          assignChapter1ClueToGroup(card.text, null);
                                        }}
                                        className={`p-0.5 shrink-0 transition-colors ${
                                          isSelected
                                            ? 'text-[#091711] hover:text-[#6B1B21]'
                                            : 'text-[#6B542E] hover:text-[#6B1B21]'
                                        }`}
                                      >
                                        <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {!groupsVerified && (
                          <button
                            type="button"
                            disabled={!activeSelection || (isFull && localClueGroups[activeSelection] !== group.id)}
                            onClick={() => {
                              if (!activeSelection) return;
                              assignChapter1ClueToGroup(activeSelection, group.id);
                              setSelectedClueForGroup(null);
                            }}
                            className={`mt-2 w-full py-2 px-3 text-[10.5px] uppercase tracking-[0.14em] border transition-colors ${
                              activeSelection && (!isFull || localClueGroups[activeSelection] === group.id)
                                ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold hover:bg-[#DFCA9B]'
                                : 'border-[#C9A86A]/20 text-[#BFB49C]/45 cursor-not-allowed'
                            }`}
                          >
                            {activeSelection
                              ? isFull && localClueGroups[activeSelection] !== group.id
                                ? 'Pile Full (6/6)'
                                : `Place Clue in ${group.title}`
                              : 'Select a Clue Card'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        );
      })()}

      {/* SECTION C: THE INVESTIGATION BOARD */}
      <section aria-labelledby="unknown-works-heading" className="archival-folio p-4 sm:p-8">
        <div className="pb-5 mb-7 border-b border-[#C9A86A]/25">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80">
              Individual Deduction Ledger
            </p>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 border border-[#C9A86A]/40 bg-[#0A1A13] text-[#DFCA9B]">
              {solvedGuestsCount}/{effectiveGuestIds.length} Investigators Verified
            </span>
          </div>
          <h2 id="unknown-works-heading" className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4] mb-2">
            The Four Unidentified Works
          </h2>
          <p className="text-sm text-[#BFB49C]">
            Every investigator must individually enter and verify the four missing literary works
            deduced from Envelopes {isThreePlayerMode ? 'I–III' : 'I–VI'} in any order before the
            collection is restored.
          </p>
        </div>

        {!(allEnvelopesOpened && allActiveGuestsOpenedOne) ? (
          <div className="border border-[#C9A86A]/35 bg-[#0A1A13] p-6 sm:p-8 text-center">
            <Lock className="w-7 h-7 text-[#C9A86A] mx-auto mb-3" strokeWidth={1.2} />
            <h3 className="font-display text-2xl font-semibold text-[#F2E4C4] mb-2">
              {isThreePlayerMode ? 'Open All Three Envelopes First' : 'Open All Six Envelopes First'}
            </h3>
            <p className="text-sm text-[#BFB49C] max-w-lg mx-auto leading-relaxed mb-4">
              Every investigator must open their own envelope ({distinctOwnerIds.size}/
              {requiredDistinctOwners} joined guests) and all {displayedEnvelopes.length} envelopes
              must be opened ({openedEnvelopesCount}/{displayedEnvelopes.length} opened) before
              continuing to The Four Unidentified Works.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-2 px-4 py-2 border border-[#C9A86A]/40 bg-[#11281E] font-mono text-xs uppercase tracking-[0.18em] text-[#DFCA9B]">
                {openedEnvelopesCount} of {displayedEnvelopes.length} Envelopes Opened
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 border border-[#C9A86A]/40 bg-[#11281E] font-mono text-xs uppercase tracking-[0.18em] text-[#DFCA9B]">
                {distinctOwnerIds.size} of {requiredDistinctOwners} Players Claimed
              </span>
            </div>
          </div>
        ) : (
          <>
            {localReviewStatus === 'correct' && (
              <div className="mb-7 border border-emerald-400/45 bg-[#12291E] px-6 py-5 text-center space-y-1.5">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#DFCA9B]">
                  Your 4 Works Are Verified ·{' '}
                  {formatApprovalLabel(
                    state,
                    state.chapter1ApprovedByByGuest?.[localGuestId] || state.chapter1ApprovedBy
                  )}{' '}
                  ({solvedGuestsCount}/{effectiveGuestIds.length} Investigators Complete)
                </p>
                {pendingWorksNames.length > 0 && (
                  <p className="text-xs sm:text-sm text-[#BFB49C]">
                    Waiting for fellow investigators to verify their 4 works:{' '}
                    {pendingWorksNames.join(', ')}.
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {resolved.unknownWorks.map((work, idx) => {
                const currentChoice = localSelections[work.id] || '';
                const currentNotes = localNotes[work.id] || '';
                const roman = ['I', 'II', 'III', 'IV'][idx] || String(idx + 1);
                const locked = localReviewStatus === 'correct';

                return (
                  <article
                    key={work.id}
                    className="bg-[#F4EDE0] text-[#1F1B16] border border-[#C9A86A] p-6 shadow-[0_14px_34px_rgba(0,0,0,0.45)] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-4 pb-4 mb-4 border-b border-[#8C6D38]/30">
                        <div
                          className="w-12 h-12 rounded-full border border-[#8C6D38]/55 bg-[#FAF6ED] flex items-center justify-center shrink-0"
                          aria-hidden="true"
                        >
                          <span className="font-display text-lg font-semibold tracking-wider text-[#6B542E]">
                            {roman}
                          </span>
                        </div>
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#785B2A] mb-1">
                            Unidentified Volume
                          </p>
                          <h3 className="text-2xl font-display font-semibold text-[#1C1917]">
                            {work.heading}
                          </h3>
                        </div>
                      </div>

                      <div className="mb-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                          <label
                            htmlFor={`notes-${work.id}`}
                            className="block text-[11px] uppercase tracking-[0.18em] text-[#6B542E] font-medium"
                          >
                            Your Notes &amp; Clue Fragments
                          </label>
                          <span className="text-[10px] italic text-[#786D5B]">
                            Syncs to Notebook · Field Notes
                          </span>
                        </div>
                        <textarea
                          id={`notes-${work.id}`}
                          rows={3}
                          disabled={locked}
                          value={currentNotes}
                          onChange={(e) => setChapter1Note(work.id, e.target.value)}
                          onBlur={() =>
                            flushNotebookEntryToast(
                              `ch1-${work.id}`,
                              'Chapter I · The Four Stories',
                              work.heading,
                              currentNotes
                            )
                          }
                          placeholder={`Record clues from Envelopes ${isThreePlayerMode ? 'I–III' : 'I–VI'}...`}
                          className="w-full bg-[#FAF6ED] border border-[#8C6D38]/35 px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#786D5B]/60 focus:outline-none focus:border-[#785B2A] disabled:opacity-70"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`select-${work.id}`}
                        className="block text-[11px] uppercase tracking-[0.18em] text-[#6B542E] font-medium mb-1.5"
                      >
                        Suspected Literary Work
                      </label>
                      <input
                        id={`select-${work.id}`}
                        type="text"
                        disabled={locked}
                        value={currentChoice}
                        onChange={(e) => setChapter1Selection(work.id, e.target.value)}
                        autoComplete="off"
                        placeholder="Write the suspected book title..."
                        className="w-full bg-[#FAF6ED] border border-[#8C6D38]/55 px-3.5 py-2.5 text-sm font-medium text-[#1C1917] placeholder:text-[#786D5B]/60 focus:outline-none focus:border-[#5C431C] disabled:opacity-70"
                      />
                    </div>
                  </article>
                );
              })}
            </div>

            <AnimatePresence>
              <div className="border-t border-[#C9A86A]/25 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-[#BFB49C]">
                  {localReviewStatus === 'correct'
                    ? `Verified! Waiting for ${pendingWorksNames.length > 0 ? pendingWorksNames.join(', ') : 'others'}.`
                    : allFourSelected
                      ? 'All four titles have been entered. Ready to verify your individual answers.'
                      : 'Enter a suspected literary work for all four entries to enable submission.'}
                </p>

                {allFourSelected && localReviewStatus !== 'correct' && (
                  <motion.button
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    type="button"
                    onClick={() => setSubmitModalOpen(true)}
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" strokeWidth={1.2} />
                    <span>SUBMIT MY 4 WORKS</span>
                  </motion.button>
                )}
              </div>
            </AnimatePresence>
          </>
        )}
      </section>

      <ConfirmActionModal
        isOpen={submitModalOpen}
        title="Submit the Collection?"
        description="If all four titles match the catalogue, the restored volumes unlock immediately. If any entry has a spelling typo or differs, it will go to the Host Desk for approval or rejection."
        confirmLabel="Submit Collection"
        onConfirm={() => {
          setSubmitModalOpen(false);
          submitChapter1Collection();
        }}
        onCancel={() => setSubmitModalOpen(false)}
      />

      {/* Individual Animated Victorian Clue Card Deck Modal */}
      <AnimatePresence>
        {activeDeckEnvelopeId && activeDeckClues && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="clue-deck-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.28 }}
              className="w-full max-w-xl max-h-[94dvh] bg-[#0B1D15] border border-[#C9A86A]/65 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
            >
              <div className="px-4 sm:px-6 py-4 border-b border-[#C9A86A]/25 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]/85">
                    Chapter I · Individual Clue Card Deck
                  </p>
                  <h3
                    id="clue-deck-modal-title"
                    className="font-display text-xl sm:text-2xl font-semibold text-[#F2E4C4]"
                  >
                    {activeDeckEnvelope?.label || 'Clue Cards'}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveDeckEnvelopeId(null)}
                  className="p-2 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors"
                  aria-label="Close clue card deck"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              {/* Envelope Switcher Tabs */}
              <div className="px-4 sm:px-6 py-2.5 border-b border-[#C9A86A]/20 bg-[#08150F] flex items-center gap-1.5 overflow-x-auto shrink-0">
                {displayedEnvelopes.map((env) => {
                  const isActive = env.id === activeDeckEnvelopeId;
                  const isLocked = !canGuestViewEnvelope(env.id, env.status);
                  return (
                    <button
                      key={env.id}
                      type="button"
                      disabled={isLocked}
                      onClick={() => openDeckForEnvelope(env.id)}
                      className={`px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                        isActive
                          ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                          : isLocked
                            ? 'border-[#C9A86A]/15 text-[#BFB49C]/40 cursor-not-allowed'
                            : 'border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#11281E]'
                      }`}
                    >
                      {isLocked && <Lock className="w-2.5 h-2.5" strokeWidth={1.3} />}
                      <span>{env.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Animated & Swipeable Single Victorian Clue Card */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-8 bg-[#07130E] flex flex-col items-center justify-center">
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#C9A86A]/75 mb-4">
                  Swipe left or right to turn cards
                </p>
                <div className="w-full max-w-[300px] sm:max-w-[330px]" style={{ perspective: '1200px' }}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`${activeDeckEnvelopeId}-${activeCardIndex}`}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.28}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -55 && activeCardIndex < activeDeckClues.cards.length - 1) {
                          archiveAudio.playBookFlip(true);
                          setCardFlipDir(1);
                          setActiveCardIndex((prev) =>
                            Math.min(activeDeckClues.cards.length - 1, prev + 1)
                          );
                        } else if (info.offset.x > 55 && activeCardIndex > 0) {
                          archiveAudio.playBookFlip(true);
                          setCardFlipDir(-1);
                          setActiveCardIndex((prev) => Math.max(0, prev - 1));
                        }
                      }}
                      whileDrag={{ rotateZ: cardFlipDir * 2, cursor: 'grabbing' }}
                      initial={{
                        opacity: 0,
                        rotateY: cardFlipDir * 24,
                        x: cardFlipDir * 36,
                        scale: 0.94,
                      }}
                      animate={{ opacity: 1, rotateY: 0, x: 0, scale: 1 }}
                      exit={{
                        opacity: 0,
                        rotateY: -cardFlipDir * 24,
                        x: -cardFlipDir * 36,
                        scale: 0.94,
                      }}
                      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        borderColor: activeDeckClues.accentColor,
                        backgroundImage:
                          'radial-gradient(circle at 22% 18%, #FCF8EE 0%, #EFE6D5 62%, #E2D4BC 100%)',
                      }}
                      className="relative aspect-[5/7] w-full rounded-[14px] border-[6px] p-3.5 shadow-[0_24px_50px_rgba(0,0,0,0.7)] flex flex-col cursor-grab select-none touch-pan-y"
                    >
                      {/* Inner printed card border */}
                      <div className="w-full h-full rounded-[8px] border-[1.5px] border-[#1F1A14]/75 bg-[#F5EFE3]/85 px-5 py-6 flex flex-col items-center justify-between text-center text-[#1A1612] shadow-inner">
                        <div className="w-full">
                          <p className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.14em] leading-tight text-[#1A1612]">
                            CLUELESS
                            <br />
                            INQUIRY
                          </p>
                          <div className="mt-3.5 h-[1px] w-full bg-[#1A1612]/55" />
                        </div>

                        <div className="flex-1 flex items-center justify-center px-1 py-4">
                          <p className="font-serif text-lg sm:text-[21px] font-semibold leading-[1.42] text-[#1A1612]">
                            {activeDeckClues.cards[activeCardIndex]}
                          </p>
                        </div>

                        <div className="w-full">
                          <div className="mb-3 h-[1px] w-full bg-[#1A1612]/55" />
                          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#5C4930]">
                            {activeDeckEnvelope?.label} · Card {activeCardIndex + 1} of{' '}
                            {activeDeckClues.cards.length}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Card Deck Controls */}
                <div className="mt-6 w-full max-w-sm flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={activeCardIndex === 0}
                    onClick={() => {
                      archiveAudio.playBookFlip(true);
                      setCardFlipDir(-1);
                      setActiveCardIndex((prev) => Math.max(0, prev - 1));
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-30 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.3} />
                    <span>Prev</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {activeDeckClues.cards.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`View Card ${idx + 1}`}
                        onClick={() => {
                          if (idx !== activeCardIndex) archiveAudio.playBookFlip(true);
                          setCardFlipDir(idx >= activeCardIndex ? 1 : -1);
                          setActiveCardIndex(idx);
                        }}
                        className={`h-2.5 transition-all ${
                          idx === activeCardIndex
                            ? 'w-7 bg-[#C9A86A]'
                            : 'w-2.5 bg-[#C9A86A]/35 hover:bg-[#C9A86A]/65'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={activeCardIndex >= activeDeckClues.cards.length - 1}
                    onClick={() => {
                      archiveAudio.playBookFlip(true);
                      setCardFlipDir(1);
                      setActiveCardIndex((prev) =>
                        Math.min(activeDeckClues.cards.length - 1, prev + 1)
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-30 transition-colors"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" strokeWidth={1.3} />
                  </button>
                </div>

                {/* Owner-only Deck Sharing & Clues Discussed Controls */}
                {activeDeckEnvelope && (() => {
                  const deckOwner = envelopeOwners[activeDeckEnvelope.id];
                  const isDeckOwner = Boolean(deckOwner && deckOwner.guestId === localGuestId);
                  const isDeckShared = Boolean(envelopeSharedMap[activeDeckEnvelope.id]);
                  const isDeckDiscussed = activeDeckEnvelope.status === 'discussed';

                  if (!isDeckOwner) {
                    return (
                      <p className="mt-5 text-[11px] uppercase tracking-[0.16em] text-[#BFB49C]/80 text-center">
                        Shared by {deckOwner?.guestName || 'Deck Owner'} ·{' '}
                        {isDeckDiscussed ? 'Clues Discussed' : 'Opened'}
                      </p>
                    );
                  }

                  return (
                    <div className="mt-5 pt-4 border-t border-[#C9A86A]/20 w-full max-w-md flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setChapter1EnvelopeShared(activeDeckEnvelope.id, !isDeckShared)
                        }
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                          isDeckShared
                            ? 'border-emerald-500/60 bg-emerald-950/45 text-emerald-200 hover:bg-emerald-950/75'
                            : 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold hover:bg-[#DFCA9B]'
                        }`}
                      >
                        {isDeckShared ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.3} />
                            <span>Shared with Table</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5" strokeWidth={1.3} />
                            <span>Approve &amp; Share Deck</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setEnvelopeStatus(
                            activeDeckEnvelope.id,
                            isDeckDiscussed ? 'opened' : 'discussed'
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                          isDeckDiscussed
                            ? 'bg-[#F2E4C4] text-[#091711] border-[#F2E4C4] font-semibold'
                            : 'border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E]'
                        }`}
                      >
                        <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.25} />
                        <span>
                          {isDeckDiscussed ? 'Clues Discussed' : 'Mark Clues Discussed'}
                        </span>
                      </button>
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
