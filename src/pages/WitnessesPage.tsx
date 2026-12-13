import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileSearch,
  FileText,
  KeyRound,
  Lock,
  MessageCircleQuestion,
  ScrollText,
  Send,
  ShieldQuestion,
  Utensils,
  X,
} from 'lucide-react';
import { DEFAULT_ARCHIVIST_ENHANCEMENTS } from '../data/archiveContent';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { useArchive } from '../context/ArchiveContext';
import {
  ArchiveReliabilityStatus,
  Chapter2ReportStepKey,
  EvidenceItem,
  InvestigatorsReportState,
  WitnessProfile,
} from '../types/archive';
import { getGuestReliabilityMark } from '../data/unreliableArchive';
import { ArchivalDivider, WaxSealEmblem } from '../components/ArchivalIcons';
import { ArchiveProgressBar } from '../components/ArchiveProgressBar';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { CourseGradeModal, formatCourseGradeDisplay } from '../components/CourseGradeModal';
import { DiscoveryRecordCard, InvestigationBriefCard } from '../components/InvestigationBriefCard';
import { LockedChamber } from '../components/LockedChamber';
import { HootsworthCompanionCard } from '../components/ProfessorHootsworth';
import { ArchivistMilestoneStamp } from '../components/ArchivistStamps';
import {
  ReliabilityStatusBadge,
  ReliabilityStatusControl,
} from '../components/ReliabilityStatusControl';
import { formatApprovalLabel } from '../utils/approvalLabel';
import { STORY_WORLD_LORE } from '../data/eightStoryNarrativeEngine';
import { getTableInvestigatorRoster } from '../utils/investigatorImmersion';

type WorkspaceSection = 'overview' | 'evidence' | 'interrogation' | 'extraordinary' | 'report';

interface SequentialReportStep {
  key: Chapter2ReportStepKey;
  number: number;
  question: string;
  placeholder: string;
}

const EMPTY_REPORT_STATE: InvestigatorsReportState = {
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
  stepReviews: {
    q1WhoMurdered: { status: 'none' },
    q2ReallyMurdered: { status: 'none' },
    q3TryingToDo: { status: 'none' },
    q4PossibleRoute: { status: 'none' },
    q5SignificantEvidence: { status: 'none' },
    q6AssistingWitnesses: { status: 'none' },
    q7LeastReliable: { status: 'none' },
    q8Unexplained: { status: 'none' },
  },
};

const SEQUENTIAL_REPORT_STEPS: SequentialReportStep[] = [
  {
    key: 'q1WhoMurdered',
    number: 1,
    question: 'Who is murdered?',
    placeholder: 'Name the victim (or identify who met their end inside the Archive)...',
  },
  {
    key: 'q2ReallyMurdered',
    number: 2,
    question: 'Did she genuinely die—and was it really murder?',
    placeholder: 'Weigh the blood evidence and testimonies to record whether real death occurred...',
  },
  {
    key: 'q3TryingToDo',
    number: 3,
    question: 'What was unfolding—or what was she seeking—before she fell?',
    placeholder: 'Record the table’s deduction regarding what happened before she collapsed...',
  },
  {
    key: 'q4PossibleRoute',
    number: 4,
    question: 'Which weapon, potion, or passage might have been involved?',
    placeholder: 'Trace the phials, objects, corridors, or library clues mentioned...',
  },
  {
    key: 'q5SignificantEvidence',
    number: 5,
    question: 'Which pieces of evidence seem most significant, and why?',
    placeholder: 'Explain what the blood, bottles, letter, key, opener, or manuscript reveal...',
  },
  {
    key: 'q6AssistingWitnesses',
    number: 6,
    question: 'Which suspects or witnesses may have been involved, intentionally or unknowingly?',
    placeholder: 'Identify who threatened, fled, concealed evidence, or hovered near the scene...',
  },
  {
    key: 'q7LeastReliable',
    number: 7,
    question: 'Which witness appears least reliable?',
    placeholder: 'Note contradictions, evasions, vanity, or bias...',
  },
  {
    key: 'q8Unexplained',
    number: 8,
    question: 'What still remains unexplained before closing this chapter?',
    placeholder: 'Record lingering mysteries—especially the unfamiliar phial and missing answers...',
  },
];

export function WitnessesPage() {
  const {
    state,
    localGuestId,
    enterChapter2WitnessRoom,
    setChapter2Stage,
    toggleChapter2WitnessReviewed,
    toggleChapter2EvidenceExamined,
    setChapter2EvidenceNote,
    setChapter2WitnessNote,
    flushNotebookEntryToast,
    voteChapter2Interrogation,
    hostRevealChapter2Answer,
    hostUnlockExtraordinaryQuestion,
    voteChapter2ExtraordinaryWitness,
    setExtraordinaryRecordedQuestion,
    updateChapter2Report,
    toggleReportEvidenceSelection,
    submitChapter2ReportStep,
    guestSubmitOwnChapter2Report,
    closeChapter2Investigation,
    confirmRisottoCheckpoint,
    skipCourseCheckpoint,
    navigateTo,
  } = useArchive();

  const [activeSection, setActiveSection] = useState<WorkspaceSection>('overview');
  const [readingWitness, setReadingWitness] = useState<WitnessProfile | null>(null);
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(null);
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [submitReportModalOpen, setSubmitReportModalOpen] = useState(false);
  const [risottoModalOpen, setRisottoModalOpen] = useState(false);
  const isAppOnly = state.playMode === 'digital-hostless';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [state.chapter2.stage, activeSection]);

  if (!state.unlockedChapters.witnesses) {
    return (
      <LockedChamber
        chapterTitle="CHAPTER II — THE WITNESSES"
        message={
          isAppOnly
            ? 'The Witness Dossiers and Evidence Room remain sealed until Chapter I — Four Stories is completed.'
            : 'The Witness Dossiers and Evidence Room remain sealed until the Host unseals Chapter II.'
        }
      />
    );
  }

  const resolved = resolveActiveMystery(state);
  const roster = getTableInvestigatorRoster(state, localGuestId);
  const activeWitnesses = resolved.witnesses;
  const activeEvidence = resolved.evidence;
  const ch2 = state.chapter2;
  const owlDialogue =
    state.archivistEnhancements?.owlDialogue || DEFAULT_ARCHIVIST_ENHANCEMENTS.owlDialogue;

  const activeGuestIds = Object.keys(state.guestProfiles || {});
  const effectiveGuestIds = activeGuestIds.length > 0 ? activeGuestIds : [localGuestId];

  const localWitnessIds = ch2.reviewedWitnessIdsByGuest?.[localGuestId] || [];
  const statementsReviewedCount = localWitnessIds.length;
  const allLocalWitnessesReviewed = statementsReviewedCount === activeWitnesses.length;
  const guestsCompletedWitnessesCount = effectiveGuestIds.filter(
    (gid) => (ch2.reviewedWitnessIdsByGuest?.[gid] || []).length === activeWitnesses.length
  ).length;
  const allWitnessesReviewed =
    allLocalWitnessesReviewed && guestsCompletedWitnessesCount === effectiveGuestIds.length;
  const pendingWitnessGuestNames = effectiveGuestIds
    .filter((gid) => (ch2.reviewedWitnessIdsByGuest?.[gid] || []).length < activeWitnesses.length)
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

  const localEvidenceIds = ch2.examinedEvidenceIdsByGuest?.[localGuestId] || [];
  const evidenceExaminedCount = localEvidenceIds.length;
  const allLocalEvidenceExamined = evidenceExaminedCount === activeEvidence.length;
  const guestsCompletedEvidenceCount = effectiveGuestIds.filter(
    (gid) => (ch2.examinedEvidenceIdsByGuest?.[gid] || []).length === activeEvidence.length
  ).length;
  const allEvidenceExamined =
    allLocalEvidenceExamined && guestsCompletedEvidenceCount === effectiveGuestIds.length;
  const pendingEvidenceGuestNames = effectiveGuestIds
    .filter((gid) => (ch2.examinedEvidenceIdsByGuest?.[gid] || []).length < activeEvidence.length)
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

  const interrogationsCompletedCount = activeWitnesses.filter(
    (w) => ch2.interrogations[w.id]?.answerRevealed
  ).length;
  const allInterrogationsCompleted = interrogationsCompletedCount === activeWitnesses.length;

  const extraordinaryStatus = ch2.extraordinary.completed
    ? 'Completed'
    : ch2.extraordinary.unlockedByHost && allInterrogationsCompleted
      ? 'Available'
      : 'Locked';

  const localReport = ch2.reportsByGuest?.[localGuestId] || EMPTY_REPORT_STATE;
  const submittedReportsCount = effectiveGuestIds.filter((gid) =>
    Boolean(ch2.reportsByGuest?.[gid]?.submitted)
  ).length;
  const pendingReportGuestNames = effectiveGuestIds
    .filter((gid) => !ch2.reportsByGuest?.[gid]?.submitted)
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');
  const stepReviews = localReport.stepReviews || {};
  const approvedStepsCount = SEQUENTIAL_REPORT_STEPS.filter(
    (s) => stepReviews[s.key]?.status === 'approved'
  ).length;
  const allStepsApproved = approvedStepsCount === SEQUENTIAL_REPORT_STEPS.length;

  const reportHasContent = Boolean(
    localReport.q0WhoMurdered?.trim() ||
      localReport.q0IsSheReallyMurdered?.trim() ||
      localReport.q1TryingToDo.trim() ||
      localReport.q2PossibleRoute.trim() ||
      localReport.q3SignificantEvidenceIds.length > 0 ||
      localReport.q3EvidenceNote.trim() ||
      localReport.q4AssistingWitnesses.trim() ||
      localReport.q5LeastReliable.trim() ||
      localReport.q6Unexplained.trim() ||
      localReport.signature.trim() ||
      approvedStepsCount > 0
  );

  const reportStatus = localReport.submitted
    ? 'Submitted'
    : reportHasContent
      ? `${approvedStepsCount}/8 Verified`
      : 'Not started';

  const risottoSubmissionsMap = state.courseSubmissions?.risotto || {};
  const risottoSubmittedCount = effectiveGuestIds.filter((gid) =>
    Boolean(risottoSubmissionsMap[gid]?.gradeWord && risottoSubmissionsMap[gid]?.photoDataUrl)
  ).length;
  const localRisottoSubmission = risottoSubmissionsMap[localGuestId];
  const pendingRisottoNames = effectiveGuestIds
    .filter(
      (gid) => !(risottoSubmissionsMap[gid]?.gradeWord && risottoSubmissionsMap[gid]?.photoDataUrl)
    )
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

  // STAGE 1: Dramatic Chapter II Introduction & Witness Room Entry Gate
  if (ch2.stage === 'intro') {
    const enteredMap = ch2.enteredWitnessRoomByGuest || {};
    const hasLocalEnteredWitnessRoom = Boolean(enteredMap[localGuestId]);
    const enteredCount = effectiveGuestIds.filter((gid) => Boolean(enteredMap[gid])).length;
    const awaitingRoomNames = effectiveGuestIds
      .filter((gid) => !enteredMap[gid])
      .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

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
            CHAPTER II — THE WITNESSES
          </h1>

          <ArchivalDivider className="max-w-xs mx-auto mb-6" />

          <div className="max-w-xl mx-auto space-y-1.5 text-sm sm:text-base leading-snug text-[#EDE3CE]/92 mb-8">
            <p>Six individuals have been asked to account for their movements and observations.</p>
            <p>Each claims to know something.</p>
            <p>
              Some may be mistaken. Some may be withholding information. And some may have
              misunderstood what they witnessed.
            </p>
            <p>The Archive has preserved their statements.</p>
            <p>
              You are invited to examine them, question their accounts and decide which details
              deserve your attention.
            </p>
            {resolved.isClassicPreset ? (
              <p className="text-[#DFCA9B]/90 pt-1">
                {roster.hasNamedPlayers ? `${roster.addressedList}, step` : 'Step'} inside with two
                connected places in mind: <strong>the velvet-curtained library desk</strong> (tea
                talk, blotter, and crooked silver opener) and <strong>the moonlit garden stone arch</strong>{' '}
                (bench letter, golden key, and two very different glass bottles).
              </p>
            ) : (
              <p className="text-[#DFCA9B]/90 pt-1">
                {roster.hasNamedPlayers ? `${roster.addressedList}, step` : 'Step'} across tonight’s
                four joined chambers (
                {resolved.selectedStoryIds
                  .map((sid) => STORY_WORLD_LORE[sid].chamberName)
                  .join(', ')}
                ) and watch where pride, delayed correspondence, or tampered timepieces contradict
                the physical exhibits.
              </p>
            )}
            <p className="font-display italic text-lg sm:text-xl leading-snug text-[#DFCA9B] pt-1.5">
              Remember: a witness may tell the truth without telling the whole truth.
            </p>
          </div>

          <InvestigationBriefCard briefId="chapter2" className="mb-6 text-left" />

          <HootsworthCompanionCard
            mood="greeting"
            line={owlDialogue.chapter2Intro}
            compact
            className="mb-7 text-left"
          />

          {!hasLocalEnteredWitnessRoom ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={enterChapter2WitnessRoom}
                className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.22em] font-semibold hover:bg-[#DFCA9B] transition-colors shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
              >
                <span>ENTER THE WITNESS ROOM</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
              </button>
              <p className="text-xs text-[#BFB49C]/80">
                All investigators ({enteredCount}/{effectiveGuestIds.length}) must enter the Witness
                Room together before the sworn statements unseal.
              </p>
            </div>
          ) : (
            <div className="max-w-lg mx-auto border border-[#C9A86A]/45 bg-[#0A1A13] p-5 text-center space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                Witness Room Vestibule · {enteredCount}/{effectiveGuestIds.length} Inside
              </p>
              <h2 className="font-display text-xl font-semibold text-[#F2E4C4]">
                Waiting for Fellow Investigators to Enter
              </h2>
              <p className="text-xs text-[#BFB49C] leading-relaxed">
                You have stepped inside the Witness Room. Statements remain sealed until{' '}
                <strong className="text-[#DFCA9B]">{awaitingRoomNames.join(', ')}</strong>{' '}
                {awaitingRoomNames.length === 1 ? 'enters' : 'enter'} as well.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {effectiveGuestIds.map((gid) => {
                  const name = state.guestProfiles?.[gid]?.name || 'Investigator';
                  const inside = Boolean(enteredMap[gid]);
                  return (
                    <span
                      key={gid}
                      className={`px-2.5 py-1 border text-[11px] inline-flex items-center gap-1.5 ${
                        inside
                          ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                          : 'border-[#C9A86A]/30 bg-[#07130E] text-[#BFB49C]'
                      }`}
                    >
                      {inside ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Lock className="w-3 h-3 opacity-70" />
                      )}
                      <span>{name}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </motion.section>
      </div>
    );
  }

  // STAGE 6: CHAPTER II COMPLETE
  if (ch2.stage === 'complete' || ch2.completed) {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="archival-folio p-5 sm:p-14 text-center"
        >
          <WaxSealEmblem label="II" className="mx-auto mb-6" />
          <p className="text-xs uppercase tracking-[0.26em] text-[#C9A86A] mb-3">
            Archive Record Sealed
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-5">
            CHAPTER II COMPLETE
          </h1>
          <ArchivalDivider className="max-w-xs mx-auto mb-6" />

          <div className="mb-6 flex justify-center">
            <ArchivistMilestoneStamp label="CHAPTER COMPLETED." showOwlBadge />
          </div>

          <HootsworthCompanionCard
            mood="speaking"
            line={owlDialogue.chapter2Complete}
            compact
            className="max-w-2xl mx-auto mb-7 text-left"
          />

          {!state.hiddenDiscoveryIds.includes('chapter2') && (
            <DiscoveryRecordCard briefId="chapter2" className="max-w-2xl mx-auto mb-7" />
          )}

          <p className="font-display italic text-2xl text-[#DFCA9B] mb-7">
            The next stage is Chapter III — The Six-Word Story.
          </p>

          {/* 20:45 Second Course Tasting Card */}
          <div className="archival-card max-w-xl mx-auto p-5 mb-8 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Utensils className="w-5 h-5 text-[#C9A86A] mt-0.5 shrink-0" strokeWidth={1.15} />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                  20:45 · Second Course ({risottoSubmittedCount}/{effectiveGuestIds.length}{' '}
                  Submitted)
                </p>
                <p className="font-display text-lg font-semibold text-[#F2E4C4]">
                  Chapter Two — Autumn Whispers
                </p>
                <p className="text-xs text-[#BFB49C] mt-0.5">
                  {state.milestones.risottoServed
                    ? `Risotto course checked off${
                        state.courseGrades.risotto
                          ? ` · Latest Grade: ${formatCourseGradeDisplay(state.courseGrades.risotto)} / Ten`
                          : ''
                      }.`
                    : localRisottoSubmission
                      ? `Your grade (${formatCourseGradeDisplay(localRisottoSubmission.gradeWord)}) and photo are submitted. Awaiting ${pendingRisottoNames.join(', ')}.`
                      : isAppOnly
                        ? 'Optional tasting log if dining — Chapter III is already unlocked below, or you can skip this course checkpoint.'
                        : 'Every guest must grade the Risotto course in full words (one to ten) and add a photo to continue.'}
                </p>
              </div>
            </div>

            {!localRisottoSubmission ? (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setRisottoModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Grade &amp; Check Off Course</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.2} />
                </button>
                {isAppOnly && !state.milestones.risottoServed && (
                  <button
                    type="button"
                    onClick={() => skipCourseCheckpoint('risotto')}
                    className="px-4 py-2.5 border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.15em] transition-colors whitespace-nowrap"
                  >
                    Skip Course
                  </button>
                )}
              </div>
            ) : !state.milestones.risottoServed ? (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#163326] text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] whitespace-nowrap">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
                  <span>
                    Submitted · Awaiting ({risottoSubmittedCount}/{effectiveGuestIds.length})
                  </span>
                </span>
                {isAppOnly && (
                  <button
                    type="button"
                    onClick={() => skipCourseCheckpoint('risotto')}
                    className="px-3.5 py-2 border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E] text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
                  >
                    Skip Wait
                  </button>
                )}
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#163326] text-[11px] uppercase tracking-[0.16em] text-[#DFCA9B] whitespace-nowrap shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
                <span>
                  {state.courseGrades.risotto
                    ? `All Graded (${risottoSubmittedCount}/${effectiveGuestIds.length})`
                    : 'Course Checked Off'}
                </span>
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setChapter2Stage('workspace')}
              className="inline-flex items-center gap-2 px-6 py-3 border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.18em] transition-colors"
            >
              <BookOpen className="w-4 h-4" strokeWidth={1.15} />
              <span>Review Recorded Testimonies</span>
            </button>

            {!state.milestones.risottoServed && !isAppOnly ? (
              <div className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/25 text-xs uppercase tracking-[0.16em] text-[#BFB49C]">
                <Utensils className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.15} />
                <span>
                  Every Guest Must Grade &amp; Photo Above ({risottoSubmittedCount}/
                  {effectiveGuestIds.length})
                </span>
              </div>
            ) : state.unlockedChapters['six-word-story'] ? (
              <button
                type="button"
                onClick={() => navigateTo('six-word-story')}
                className="inline-flex items-center gap-2 px-7 py-3 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
              >
                <span>Next: Enter Chapter III — The Six-Word Story</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/25 text-xs uppercase tracking-[0.16em] text-[#BFB49C]">
                <Lock className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.15} />
                <span>Awaiting Host to Unlock Chapter III</span>
              </div>
            )}
          </div>
        </motion.section>

        <CourseGradeModal
          isOpen={risottoModalOpen}
          courseTitle="Chapter Two — Autumn Whispers"
          courseSubtitle="20:45 · Second Course Tasting"
          description="At the end of the Risotto course, write out a whole number word from one to ten and add a photo of the dish or table."
          confirmLabel="Submit Grade & Check Off Course"
          onConfirm={(gradeWord, photoDataUrl) => {
            setRisottoModalOpen(false);
            confirmRisottoCheckpoint(gradeWord, photoDataUrl);
          }}
          onSkip={
            isAppOnly
              ? () => {
                  setRisottoModalOpen(false);
                  skipCourseCheckpoint('risotto');
                }
              : undefined
          }
          skipLabel="Skip Dinner Course"
          onCancel={() => setRisottoModalOpen(false)}
        />
      </div>
    );
  }

  // STAGE 5: THE TESTIMONIES HAVE BEEN RECORDED (Awaiting Host to Close the Investigation)
  if (ch2.stage === 'recorded') {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
        <ArchiveProgressBar />

        <motion.section
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="archival-folio p-5 sm:p-14 text-center"
        >
          <WaxSealEmblem label="II" className="mx-auto mb-6" />
          <p className="text-xs uppercase tracking-[0.26em] text-[#C9A86A] mb-3">
            Investigators’ Report Filed
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-6">
            THE TESTIMONIES HAVE BEEN RECORDED
          </h1>

          <ArchivalDivider className="max-w-xs mx-auto mb-8" />

          <div className="max-w-lg mx-auto space-y-1.5 text-sm sm:text-base leading-snug text-[#EDE3CE]/92 mb-8">
            <p>You have heard the witnesses.</p>
            <p>You have examined the evidence.</p>
            <p>You have recorded your suspicions.</p>
            {resolved.isClassicPreset ? (
              <p className="text-[#DFCA9B]/90 pt-1">
                You now know the blood was real and Alice fell at the stone arch—yet who struck
                with the silver blade, who sent the bench warning, and what the unfamiliar second
                phial truly accomplished still wait to be uncovered.
              </p>
            ) : (
              <p className="text-[#DFCA9B]/90 pt-1">
                {roster.hasNamedPlayers
                  ? `${roster.addressedList} have weighed six conflicting accounts and six exhibits—yet who engineered the strike against ${resolved.victimName} and how every room’s trail locks together remains veiled until Chapter IV.`
                  : `You have weighed six conflicting accounts and six exhibits—yet who engineered the strike against ${resolved.victimName} and how every room’s trail locks together remains veiled until Chapter IV.`}
              </p>
            )}
            <p>But the Archive is not yet ready to disclose the truth.</p>
            <p className="font-display italic text-lg sm:text-xl leading-snug text-[#DFCA9B] pt-1.5">
              Some stories are not understood by listening alone.
            </p>
          </div>

          <div className="mb-6 flex justify-center">
            <ArchivistMilestoneStamp label="RECORD RESTORED." showOwlBadge />
          </div>

          <HootsworthCompanionCard
            mood="speaking"
            line={owlDialogue.chapter2Complete}
            compact
            className="max-w-2xl mx-auto mb-7 text-left"
          />

          {!state.hiddenDiscoveryIds.includes('chapter2') && (
            <DiscoveryRecordCard briefId="chapter2" className="max-w-2xl mx-auto mb-8" />
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setChapter2Stage('workspace')}
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.16em]"
            >
              <span>Return to Files</span>
            </button>

            <button
              type="button"
              onClick={() => setCloseModalOpen(true)}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
            >
              <span>CLOSE THE INVESTIGATION</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
            </button>
          </div>

          <p className="mt-4 text-xs text-[#BFB49C]/75">
            Proceed when ready to seal Chapter II and continue to the Second Course (Risotto).
          </p>
        </motion.section>

        <ConfirmActionModal
          isOpen={closeModalOpen}
          title="Close Chapter II Investigation?"
          description={
            isAppOnly
              ? 'Confirm that Chapter II — The Witnesses is complete to unseal Chapter III — The Six-Word Story.'
              : 'Host Confirmation: Marks Chapter II — The Witnesses as complete and displays the transition screen for Chapter III.'
          }
          confirmLabel="Close the Investigation"
          onConfirm={() => {
            setCloseModalOpen(false);
            closeChapter2Investigation();
          }}
          onCancel={() => setCloseModalOpen(false)}
        />
      </div>
    );
  }

  // Determine current tab visibility inside Chapter II workspace
  const rawSection: WorkspaceSection =
    ch2.stage === 'extraordinary' && activeSection === 'overview'
      ? 'extraordinary'
      : ch2.stage === 'report' && activeSection === 'overview'
        ? 'report'
        : activeSection;

  const effectiveSection: WorkspaceSection =
    !allWitnessesReviewed && (rawSection === 'evidence' || rawSection === 'interrogation')
      ? 'overview'
      : !allEvidenceExamined && rawSection === 'interrogation'
        ? 'evidence'
        : rawSection;

  const extraordinaryAccessible =
    allWitnessesReviewed &&
    allEvidenceExamined &&
    (allInterrogationsCompleted || ch2.extraordinary.unlockedByHost);
  const reportAccessible = ch2.extraordinary.completed;

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-12">
      <ArchiveProgressBar />

      {/* Header */}
      <div className="text-center mb-5 sm:mb-6">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/80 mb-2">
          Chapter II · Sworn Accounts &amp; Physical Exhibits
        </p>
        <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4]">
          THE WITNESSES
        </h1>
      </div>

      <InvestigationBriefCard
        briefId="chapter2"
        collapsible
        defaultOpen={false}
        className="mb-6"
      />

      {/* Clear Chapter II Progress Indicators */}
      <section
        aria-label="Chapter II Progress"
        className="archival-card p-4 sm:p-5 mb-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
      >
        <div className="border-l border-[#C9A86A]/35 pl-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]/80">
            Witness statements
          </p>
          <p className="font-mono text-sm text-[#F2E4C4] tabular-nums mt-0.5">
            {statementsReviewedCount}/6 You · {guestsCompletedWitnessesCount}/
            {effectiveGuestIds.length} Guests
          </p>
        </div>
        <div className="border-l border-[#C9A86A]/35 pl-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]/80">Evidence</p>
          <p className="font-mono text-sm text-[#F2E4C4] tabular-nums mt-0.5">
            {evidenceExaminedCount}/6 You · {guestsCompletedEvidenceCount}/
            {effectiveGuestIds.length} Guests
          </p>
        </div>
        <div className="border-l border-[#C9A86A]/35 pl-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]/80">
            Interrogations
          </p>
          <p className="font-mono text-sm text-[#F2E4C4] tabular-nums mt-0.5">
            {interrogationsCompletedCount}/6 completed
          </p>
        </div>
        <div className="border-l border-[#C9A86A]/35 pl-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]/80">
            Extraordinary Question
          </p>
          <p className="font-mono text-sm text-[#DFCA9B] mt-0.5">{extraordinaryStatus}</p>
        </div>
        <div className="border-l border-[#C9A86A]/35 pl-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]/80">
            Investigators’ Report
          </p>
          <p className="font-mono text-sm text-[#DFCA9B] mt-0.5">{reportStatus}</p>
        </div>
      </section>

      {/* Section Navigation Bar */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-6 sm:mb-8">
        <button
          type="button"
          onClick={() => setActiveSection('overview')}
          className={`px-3 sm:px-4 py-2 sm:py-2.5 min-h-[40px] text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.15em] border transition-colors whitespace-nowrap shrink-0 ${
            effectiveSection === 'overview'
              ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
              : 'border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/55'
          }`}
        >
          1. The Six Witnesses
        </button>

        <button
          type="button"
          disabled={!allWitnessesReviewed}
          onClick={() => setActiveSection('evidence')}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 min-h-[40px] text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.15em] border transition-colors whitespace-nowrap shrink-0 ${
            effectiveSection === 'evidence'
              ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
              : !allWitnessesReviewed
                ? 'border-[#C9A86A]/15 text-[#BFB49C]/45 cursor-not-allowed'
                : 'border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/55'
          }`}
        >
          {!allWitnessesReviewed && <Lock className="w-3 h-3" strokeWidth={1.2} />}
          <span>
            2. The Evidence Room ({evidenceExaminedCount}/6 · {guestsCompletedEvidenceCount}/
            {effectiveGuestIds.length})
          </span>
        </button>

        <button
          type="button"
          disabled={!allWitnessesReviewed || !allEvidenceExamined}
          onClick={() => setActiveSection('interrogation')}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 min-h-[40px] text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.15em] border transition-colors whitespace-nowrap shrink-0 ${
            effectiveSection === 'interrogation'
              ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
              : !allWitnessesReviewed || !allEvidenceExamined
                ? 'border-[#C9A86A]/15 text-[#BFB49C]/45 cursor-not-allowed'
                : 'border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/55'
          }`}
        >
          {(!allWitnessesReviewed || !allEvidenceExamined) && (
            <Lock className="w-3 h-3" strokeWidth={1.2} />
          )}
          <span>3. The Interrogation Room ({interrogationsCompletedCount}/6)</span>
        </button>

        {extraordinaryAccessible && (
          <button
            type="button"
            onClick={() => setActiveSection('extraordinary')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 min-h-[40px] text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.15em] border transition-colors whitespace-nowrap shrink-0 ${
              effectiveSection === 'extraordinary'
                ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                : 'border-[#C9A86A]/45 text-[#DFCA9B] hover:border-[#C9A86A]'
            }`}
          >
            4. The Extraordinary Question
          </button>
        )}

        {reportAccessible && (
          <button
            type="button"
            onClick={() => setActiveSection('report')}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 min-h-[40px] text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.15em] border transition-colors whitespace-nowrap shrink-0 ${
              effectiveSection === 'report'
                ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                : 'border-[#C9A86A]/45 text-[#DFCA9B] hover:border-[#C9A86A]'
            }`}
          >
            5. Investigators’ Report
          </button>
        )}
      </div>

      {/* SECTION 1: THE SIX WITNESSES OVERVIEW */}
      {effectiveSection === 'overview' && (
        <section aria-labelledby="witness-overview-heading" className="space-y-6">
          <div className="archival-folio p-4 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-7 border-b border-[#C9A86A]/25">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80 mb-1">
                  Sworn Depositions · Six Figures
                </p>
                <h2
                  id="witness-overview-heading"
                  className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]"
                >
                  The Six Witnesses
                </h2>
                {allLocalWitnessesReviewed && (
                  <ArchivistMilestoneStamp
                    inline
                    label="WITNESS EXAMINED."
                    className="mt-2"
                  />
                )}
              </div>
              <div className="text-xs text-[#BFB49C] max-w-md space-y-1">
                <p>
                  {isAppOnly
                    ? 'Open and review each sworn digital witness deposition below.'
                    : 'Consult the physical witness folders at your table or open each digital deposition below for reference.'}
                </p>
                <p className="italic text-[#DFCA9B]/85">
                  Compare where these accounts intersect or contradict—notice what each witness
                  omits as closely as what they claim to have seen.
                </p>
              </div>
            </div>

            <HootsworthCompanionCard
              mood="thinking"
              line={owlDialogue.witnessRoom}
              compact
              className="mb-6"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeWitnesses.map((witness) => {
                const inter = ch2.interrogations[witness.id];
                const isReviewed = localWitnessIds.includes(witness.id);
                const statusLabel = inter?.answerRevealed
                  ? 'Interrogation complete'
                  : inter?.selectedQuestion
                    ? 'Under interrogation'
                    : 'Statement available';

                const reliabilityMark = getGuestReliabilityMark(
                  state,
                  localGuestId,
                  `stmt:${witness.id}`
                );

                return (
                  <WitnessOverviewCard
                    key={witness.id}
                    witness={witness}
                    statusLabel={statusLabel}
                    isReviewed={isReviewed}
                    reliabilityStatus={reliabilityMark?.status}
                    onReadStatement={() => setReadingWitness(witness)}
                    onToggleReviewed={() => toggleChapter2WitnessReviewed(witness.id)}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            {!allWitnessesReviewed ? (
              <div className="w-full archival-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-[#BFB49C]">
                  <Lock className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.2} />
                  <span>
                    {allLocalWitnessesReviewed
                      ? `You have reviewed all 6 statements! Awaiting ${pendingWitnessGuestNames.join(', ')} (${guestsCompletedWitnessesCount}/${effectiveGuestIds.length} guests complete).`
                      : `Every investigator must read and mark every witness account as reviewed (${statementsReviewedCount}/6 you · ${guestsCompletedWitnessesCount}/${effectiveGuestIds.length} guests) before continuing to The Evidence Room.`}
                  </span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DFCA9B] whitespace-nowrap shrink-0">
                  {statementsReviewedCount}/6 You · {guestsCompletedWitnessesCount}/
                  {effectiveGuestIds.length} Guests
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection('evidence')}
                className="ml-auto inline-flex items-center gap-2 px-6 py-3 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                <span>Proceed to The Evidence Room</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
              </button>
            )}
          </div>
        </section>
      )}

      {/* SECTION 2: THE EVIDENCE ROOM */}
      {effectiveSection === 'evidence' && (
        <section aria-labelledby="evidence-room-heading" className="space-y-6">
          <div className="archival-folio p-4 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-7 border-b border-[#C9A86A]/25">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80 mb-1">
                  {isAppOnly
                    ? 'Archival Exhibits Recovered From the Scene'
                    : 'Physical Exhibits Recovered From the Scene'}
                </p>
                <h2
                  id="evidence-room-heading"
                  className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]"
                >
                  THE EVIDENCE ROOM
                </h2>
                {allLocalEvidenceExamined && (
                  <ArchivistMilestoneStamp
                    inline
                    label="EVIDENCE CATALOGUED."
                    className="mt-2"
                  />
                )}
              </div>
              <p className="text-xs text-[#BFB49C] max-w-md">
                {isAppOnly
                  ? 'Inspect each archival exhibit record below. Mark items examined and record optional notes for the Investigators.'
                  : 'Inspect each physical object on the evidence table. Mark items examined and record optional notes for the Investigators.'}
              </p>
            </div>

            <HootsworthCompanionCard
              mood="thinking"
              line={owlDialogue.evidenceRoom}
              compact
              className="mb-6"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeEvidence.map((item) => {
                const isExamined = localEvidenceIds.includes(item.id);
                const note = ch2.evidenceNotesByGuest?.[localGuestId]?.[item.id] ?? '';
                const description =
                  state.customTexts.evidenceDescriptions[item.id] || item.description;
                const reliabilityMark = getGuestReliabilityMark(
                  state,
                  localGuestId,
                  `ev:${item.id}`
                );

                return (
                  <article
                    key={item.id}
                    className={`border p-5 flex flex-col justify-between transition-colors ${
                      isExamined
                        ? 'bg-[#F4EDE0] text-[#1C1917] border-[#C9A86A]'
                        : 'bg-[#0C1D16] text-[#EDE3CE] border-[#C9A86A]/30'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-current/15">
                        <span
                          className={`font-mono text-[11px] tracking-[0.18em] ${
                            isExamined ? 'text-[#785B2A]' : 'text-[#C9A86A]'
                          }`}
                        >
                          {item.numberLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedEvidence(item)}
                          className={`inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] ${
                            isExamined
                              ? 'text-[#6B542E] hover:text-[#1C1917]'
                              : 'text-[#DFCA9B] hover:text-[#F2E4C4]'
                          }`}
                        >
                          <FileSearch className="w-3.5 h-3.5" strokeWidth={1.15} />
                          <span>Notes</span>
                        </button>
                      </div>

                      <h3 className="text-xl font-display font-semibold mb-1.5">{item.title}</h3>
                      <p
                        className={`text-sm leading-snug ${
                          reliabilityMark ? 'mb-3' : 'mb-4'
                        } ${isExamined ? 'text-[#3F372C]' : 'text-[#EDE3CE]/85'}`}
                      >
                        {description}
                      </p>

                      {reliabilityMark && (
                        <div className="mb-3">
                          <ReliabilityStatusBadge
                            status={reliabilityMark.status}
                            variant={isExamined ? 'parchment' : 'dark'}
                          />
                        </div>
                      )}

                      {note.trim() && (
                        <div
                          className={`p-2.5 text-xs border mb-4 ${
                            isExamined
                              ? 'bg-[#FAF6ED] border-[#8C6D38]/30 text-[#3F372C]'
                              : 'bg-[#07130E] border-[#C9A86A]/20 text-[#BFB49C]'
                          }`}
                        >
                          <span className="uppercase tracking-[0.14em] text-[10px] block opacity-75 mb-0.5">
                            My Field Note
                          </span>
                          {note}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleChapter2EvidenceExamined(item.id)}
                      className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.16em] border transition-colors ${
                        isExamined
                          ? 'bg-[#11281E] text-[#F2E4C4] border-[#11281E]'
                          : 'border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.15} />
                      <span>{isExamined ? 'Examined' : 'Mark as Examined'}</span>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            {!allEvidenceExamined ? (
              <div className="w-full archival-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-[#BFB49C]">
                  <Lock className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.2} />
                  <span>
                    {allLocalEvidenceExamined
                      ? `You have examined all 6 exhibits! Awaiting ${pendingEvidenceGuestNames.join(', ')} (${guestsCompletedEvidenceCount}/${effectiveGuestIds.length} guests complete).`
                      : `Every investigator must mark all 6 ${isAppOnly ? 'archival exhibits below' : 'physical objects on the table'} as examined (${evidenceExaminedCount}/6 you · ${guestsCompletedEvidenceCount}/${effectiveGuestIds.length} guests) before entering The Interrogation Room.`}
                  </span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DFCA9B] whitespace-nowrap shrink-0">
                  {evidenceExaminedCount}/6 You · {guestsCompletedEvidenceCount}/
                  {effectiveGuestIds.length} Guests
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection('interrogation')}
                className="ml-auto inline-flex items-center gap-2 px-6 py-3 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                <span>Enter The Interrogation Room</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
              </button>
            )}
          </div>
        </section>
      )}

      {/* SECTION 3: THE INTERROGATION ROOM */}
      {effectiveSection === 'interrogation' && (
        <section aria-labelledby="interrogation-room-heading" className="space-y-6">
          <div className="archival-folio p-4 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-7 border-b border-[#C9A86A]/25">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80 mb-1">
                  One Question Per Witness · Six Total Selections
                </p>
                <h2
                  id="interrogation-room-heading"
                  className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]"
                >
                  THE INTERROGATION ROOM
                </h2>
              </div>
              <div className="text-xs max-w-md space-y-1">
                <p className="italic text-[#DFCA9B]/90">
                  Discuss carefully as a table. Once you choose Question A or Question B for a
                  witness, the second question is permanently sealed.
                </p>
                <p className="text-[#BFB49C]">
                  Cross-reference each response with the other five depositions and the physical
                  exhibits to test where accounts overlap.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {activeWitnesses.map((witness) => {
                const inter = ch2.interrogations[witness.id] || {
                  selectedQuestion: null,
                  answerRevealed: false,
                  revealedAnswerText: null,
                };
                const selectedChoice = inter.selectedQuestion;
                const votesForWitness = ch2.interrogationVotesByGuest?.[witness.id] || {};
                const localVote = votesForWitness[localGuestId];
                const votersForA = effectiveGuestIds
                  .filter((gid) => votesForWitness[gid] === 'A')
                  .map((gid) => state.guestProfiles?.[gid]?.name || 'Investigator');
                const votersForB = effectiveGuestIds
                  .filter((gid) => votesForWitness[gid] === 'B')
                  .map((gid) => state.guestProfiles?.[gid]?.name || 'Investigator');
                const anyVotesCast = votersForA.length > 0 || votersForB.length > 0;
                const splitDecision = votersForA.length > 0 && votersForB.length > 0;

                return (
                  <article key={witness.id} className="archival-card p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[#C9A86A]/20">
                      <div>
                        <p className="font-mono text-[11px] tracking-[0.18em] text-[#C9A86A]/80">
                          {witness.numberLabel} · {witness.origin}
                        </p>
                        <h3 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                          {witness.name}
                        </h3>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setReadingWitness(witness)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/30 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E]"
                        >
                          <FileText className="w-3.5 h-3.5" strokeWidth={1.15} />
                          <span>Statement</span>
                        </button>
                        <span
                          className={`px-3 py-1 text-[10px] uppercase tracking-[0.16em] border ${
                            inter.answerRevealed
                              ? 'border-[#C9A86A] bg-[#163326] text-[#DFCA9B]'
                              : selectedChoice
                                ? 'border-[#C9A86A]/45 text-[#DFCA9B]'
                                : 'border-[#C9A86A]/20 text-[#BFB49C]'
                          }`}
                        >
                          {inter.answerRevealed
                            ? 'Interrogation complete'
                            : selectedChoice
                              ? 'Under interrogation'
                              : anyVotesCast
                                ? `Consensus Voting (${votersForA.length + votersForB.length}/${effectiveGuestIds.length})`
                                : 'Statement available'}
                        </span>
                      </div>
                    </div>

                    {selectedChoice === null && (
                      <div
                        className={`mb-4 px-3.5 py-2.5 border text-xs ${
                          splitDecision
                            ? 'border-amber-400/50 bg-amber-950/25 text-amber-200'
                            : 'border-[#C9A86A]/25 bg-[#07130E]/75 text-[#BFB49C]'
                        }`}
                      >
                        {splitDecision
                          ? `No consensus yet (A: ${votersForA.length}, B: ${votersForB.length}). Discuss verbally until all ${effectiveGuestIds.length} investigators vote the same option.`
                          : `Verbal Consensus Required: All ${effectiveGuestIds.length} investigators must vote for Question A or Question B (${votersForA.length + votersForB.length}/${effectiveGuestIds.length} voted).`}
                      </div>
                    )}

                    {/* Two Prepared Questions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(['A', 'B'] as const).map((choice) => {
                        const questionText =
                          choice === 'A' ? witness.questionA : witness.questionB;
                        const isChosen = selectedChoice === choice;
                        const isLockedOut = selectedChoice !== null && !isChosen;
                        const votersForThisChoice = choice === 'A' ? votersForA : votersForB;
                        const isLocalVotedThis = selectedChoice === null && localVote === choice;

                        return (
                          <div
                            key={choice}
                            className={`p-4 border transition-colors flex flex-col justify-between ${
                              isChosen || isLocalVotedThis
                                ? 'border-[#C9A86A] bg-[#142B20]'
                                : isLockedOut
                                  ? 'border-[#C9A86A]/10 bg-[#07130E]/55 opacity-45'
                                  : 'border-[#C9A86A]/30 bg-[#091711]/70'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-2">
                                <span>Question {choice}</span>
                                {isLockedOut && (
                                  <span className="inline-flex items-center gap-1 text-[#BFB49C]">
                                    <Lock className="w-3 h-3" strokeWidth={1.15} />
                                    <span>Sealed</span>
                                  </span>
                                )}
                                {isChosen && (
                                  <span className="text-[#DFCA9B]">Selected by Investigators</span>
                                )}
                                {isLocalVotedThis && (
                                  <span className="text-emerald-300">Your Vote</span>
                                )}
                              </div>
                              <p className="text-sm sm:text-base text-[#F2E4C4] leading-snug mb-3">
                                “{questionText}”
                              </p>

                              {selectedChoice === null && votersForThisChoice.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mb-3">
                                  {votersForThisChoice.map((name, vIdx) => (
                                    <span
                                      key={vIdx}
                                      className="px-2 py-0.5 text-[10px] border border-[#C9A86A]/45 bg-[#0A1A13] text-[#DFCA9B]"
                                    >
                                      {name}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {selectedChoice === null && (
                              <button
                                type="button"
                                onClick={() => voteChapter2Interrogation(witness.id, choice)}
                                className={`w-full py-2.5 px-4 border text-xs uppercase tracking-[0.16em] font-medium transition-colors ${
                                  isLocalVotedThis
                                    ? 'border-[#C9A86A] bg-[#C9A86A] text-[#091711]'
                                    : 'border-[#C9A86A] text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711]'
                                }`}
                              >
                                {isLocalVotedThis
                                  ? `Voted Question ${choice} (${votersForThisChoice.length}/${effectiveGuestIds.length})`
                                  : `Vote Question ${choice}`}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Pending Reveal OR Revealed Archival Document */}
                    {selectedChoice && !inter.answerRevealed && (
                      <div className="mt-5 border border-[#C9A86A]/35 bg-[#07130E]/80 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <p className="text-xs uppercase tracking-[0.16em] text-[#DFCA9B]">
                          Question {selectedChoice} Selected · Ready to reveal {witness.name}’s
                          response
                        </p>
                        <button
                          type="button"
                          onClick={() => hostRevealChapter2Answer(witness.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" strokeWidth={1.2} />
                          <span>Reveal Witness Answer</span>
                        </button>
                      </div>
                    )}

                    <AnimatePresence>
                      {inter.answerRevealed && inter.revealedAnswerText && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                          className="mt-5 bg-[#F4EDE0] text-[#1C1917] border border-[#C9A86A] p-5 sm:p-6 shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
                        >
                          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#785B2A] mb-1.5">
                            Recorded Testimony · Question {selectedChoice} Response
                          </p>
                          <p className="font-display text-lg sm:text-xl italic text-[#1C1917] leading-snug">
                            “{inter.revealedAnswerText}”
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                );
              })}
            </div>

            {/* Transition notice after 6/6 */}
            <div className="mt-8 pt-6 border-t border-[#C9A86A]/25 text-center">
              {!allInterrogationsCompleted ? (
                <p className="text-xs text-[#BFB49C]">
                  Complete all six regular interrogations ({interrogationsCompletedCount}/6
                  completed) to become eligible for The Extraordinary Question.
                </p>
              ) : !ch2.extraordinary.unlockedByHost ? (
                <button
                  type="button"
                  onClick={() => {
                    hostUnlockExtraordinaryQuestion();
                    setActiveSection('extraordinary');
                  }}
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#DFCA9B] transition-colors"
                >
                  <span>Next: Open The Extraordinary Question</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveSection('extraordinary')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#DFCA9B] transition-colors"
                >
                  <span>Next: Proceed to The Extraordinary Question</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: THE EXTRAORDINARY QUESTION */}
      {effectiveSection === 'extraordinary' && extraordinaryAccessible && (
        <section aria-labelledby="extraordinary-heading" className="space-y-6">
          <div className="archival-folio p-6 sm:p-10">
            <div className="text-center max-w-2xl mx-auto pb-8 mb-8 border-b border-[#C9A86A]/25">
              <ShieldQuestion className="w-8 h-8 text-[#C9A86A] mx-auto mb-3" strokeWidth={1.1} />
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
                THE EXTRAORDINARY QUESTION
              </p>
              <h2
                id="extraordinary-heading"
                className="text-3xl sm:text-4xl font-display font-semibold text-[#F2E4C4] mb-5"
              >
                ONE QUESTION REMAINS
              </h2>
              <div className="space-y-1.5 text-sm sm:text-base leading-snug text-[#EDE3CE]/92">
                <p>
                  You have heard six accounts. You have examined the evidence. Yet one question
                  remains unanswered.
                </p>
                <p>You may ask one witness a question of your own choosing.</p>
                <p className="font-display italic text-lg sm:text-xl leading-snug text-[#DFCA9B]">
                  Choose carefully. The witness is not obliged to give you the answer you expect.
                </p>
              </div>
            </div>

            {(() => {
              const extraVotes = ch2.extraordinaryVotesByGuest || {};
              const localExtra = extraVotes[localGuestId];
              const localSelectedWitness =
                localExtra?.witnessId || ch2.extraordinary.selectedWitnessId;
              const confirmedVotes = effectiveGuestIds.filter((gid) => extraVotes[gid]?.confirmed);
              const distinctExtraWitnessIds = new Set(
                effectiveGuestIds.map((gid) => extraVotes[gid]?.witnessId).filter(Boolean)
              );
              const unanimousWitnessId =
                distinctExtraWitnessIds.size === 1 ? Array.from(distinctExtraWitnessIds)[0] : null;
              const unanimousConfirmedCount = unanimousWitnessId
                ? effectiveGuestIds.filter(
                    (gid) =>
                      extraVotes[gid]?.witnessId === unanimousWitnessId &&
                      extraVotes[gid]?.confirmed
                  ).length
                : 0;

              return (
                <>
                  <div className="mb-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
                        Select &amp; Agree Unanimously on One Witness
                      </p>
                      <span className="font-mono text-[11px] text-[#DFCA9B]">
                        {unanimousConfirmedCount}/{effectiveGuestIds.length} Agreed &amp; Confirmed
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {activeWitnesses.map((w) => {
                        const isSelectedByMe = localExtra?.witnessId === w.id;
                        const isFinalSelected =
                          ch2.extraordinary.completed && ch2.extraordinary.selectedWitnessId === w.id;
                        const votersForW = effectiveGuestIds
                          .filter((gid) => extraVotes[gid]?.witnessId === w.id)
                          .map((gid) => ({
                            name: state.guestProfiles?.[gid]?.name || 'Investigator',
                            confirmed: Boolean(extraVotes[gid]?.confirmed),
                          }));

                        return (
                          <button
                            key={w.id}
                            type="button"
                            disabled={ch2.extraordinary.completed}
                            onClick={() => voteChapter2ExtraordinaryWitness(w.id, false)}
                            className={`p-4 border text-left transition-colors ${
                              isFinalSelected || isSelectedByMe
                                ? 'bg-[#163326] border-[#C9A86A] text-[#F2E4C4]'
                                : 'bg-[#091711]/70 border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/60'
                            } disabled:opacity-75`}
                          >
                            <p className="font-mono text-[10px] tracking-[0.18em] text-[#C9A86A] mb-1">
                              {w.numberLabel}
                            </p>
                            <p className="font-display text-xl font-semibold text-[#F2E4C4]">
                              {w.name}
                            </p>
                            <p className="text-xs italic text-[#DFCA9B]/80">{w.origin}</p>
                            {votersForW.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-3 pt-2.5 border-t border-[#C9A86A]/20">
                                {votersForW.map((v, vIdx) => (
                                  <span
                                    key={vIdx}
                                    className={`px-2 py-0.5 text-[10px] border ${
                                      v.confirmed
                                        ? 'border-emerald-400/50 bg-emerald-950/40 text-emerald-200'
                                        : 'border-[#C9A86A]/45 bg-[#0A1A13] text-[#DFCA9B]'
                                    }`}
                                  >
                                    {v.name}
                                    {v.confirmed ? ' ✓' : ''}
                                  </span>
                                ))}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="max-w-2xl mx-auto space-y-5">
                    <div>
                      <label
                        htmlFor="extraordinary-question-box"
                        className="block text-xs uppercase tracking-[0.18em] text-[#C9A86A] mb-2"
                      >
                        Question Asked by The Investigators (Optional Log)
                      </label>
                      <textarea
                        id="extraordinary-question-box"
                        rows={3}
                        disabled={ch2.extraordinary.completed}
                        value={ch2.extraordinary.recordedQuestion}
                        onChange={(e) => setExtraordinaryRecordedQuestion(e.target.value)}
                        onBlur={() =>
                          flushNotebookEntryToast(
                            'ch2-extraordinary',
                            'Chapter II · Extraordinary Inquiry',
                            'Follow-Up Question Log',
                            ch2.extraordinary.recordedQuestion
                          )
                        }
                        placeholder="Optional: record the spoken question posed to the chosen witness..."
                        className="w-full bg-[#07130E] border border-[#C9A86A]/35 p-3.5 text-sm text-[#EDE3CE] placeholder:text-[#BFB49C]/40 focus:outline-none focus:border-[#C9A86A] disabled:opacity-70"
                      />
                    </div>

                    <div className="archival-card p-4 flex items-start gap-3">
                      <MessageCircleQuestion
                        className="w-5 h-5 text-[#C9A86A] mt-0.5 shrink-0"
                        strokeWidth={1.15}
                      />
                      <p className="text-xs sm:text-sm text-[#EDE3CE]/85 leading-snug">
                        {isAppOnly
                          ? `Digital Archival Examination: Discuss and agree unanimously on one witness, and optionally log your follow-up question above. Once all ${effectiveGuestIds.length} investigators confirm the same witness below, their sworn follow-up statement will unseal here.`
                          : `Spoken Examination: Discuss aloud and all vote for the same witness. The Host will answer verbally in character. Once all ${effectiveGuestIds.length} investigators confirm the same witness below, proceed to The Investigators’ Report.`}
                      </p>
                    </div>

                    {ch2.extraordinary.completed &&
                      isAppOnly &&
                      ch2.extraordinary.selectedWitnessId &&
                      (() => {
                        const chosenWitness = activeWitnesses.find(
                          (w) => w.id === ch2.extraordinary.selectedWitnessId
                        );
                        const hostWitnessData =
                          resolved.chapter2HostData[ch2.extraordinary.selectedWitnessId];
                        if (!chosenWitness || !hostWitnessData) return null;
                        return (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45 }}
                            className="archival-parchment-sheet p-5 sm:p-6 text-left space-y-3"
                          >
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21]">
                              Sworn Follow-Up Response · {chosenWitness.name}
                            </p>
                            {ch2.extraordinary.recordedQuestion.trim() && (
                              <p className="text-xs sm:text-sm text-[#5A4A3A] border-l-2 border-[#8A6C34]/50 pl-3">
                                Question logged: “{ch2.extraordinary.recordedQuestion.trim()}”
                              </p>
                            )}
                            <p className="font-display italic text-xl text-[#241B14] leading-snug">
                              “{hostWitnessData.fallbackLine}”
                            </p>
                            <p className="text-xs sm:text-sm text-[#3D3126] leading-relaxed border-t border-[#8A6C34]/25 pt-2.5">
                              {hostWitnessData.investigativeSignificance}
                            </p>
                          </motion.div>
                        );
                      })()}

                    <div className="text-center pt-3">
                      {!ch2.extraordinary.completed ? (
                        <button
                          type="button"
                          disabled={!localSelectedWitness || Boolean(localExtra?.confirmed)}
                          onClick={() => {
                            if (localSelectedWitness) {
                              voteChapter2ExtraordinaryWitness(localSelectedWitness, true);
                            }
                          }}
                          className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#DFCA9B] transition-colors disabled:opacity-55"
                        >
                          <span>
                            {localExtra?.confirmed
                              ? `Confirmed · Waiting for Others (${confirmedVotes.length}/${effectiveGuestIds.length})`
                              : `Confirm Witness Selection (${confirmedVotes.length}/${effectiveGuestIds.length})`}
                          </span>
                          <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setChapter2Stage('report');
                            setActiveSection('report');
                          }}
                          className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#DFCA9B] transition-colors"
                        >
                          <span>Next: Proceed to The Investigators’ Report</span>
                          <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
                        </button>
                      )}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </section>
      )}

      {/* SECTION 5: SEQUENTIAL INVESTIGATORS' REPORT */}
      {effectiveSection === 'report' && reportAccessible && (
        <section aria-labelledby="report-heading" className="archival-folio p-6 sm:p-10">
          <div className="max-w-3xl mx-auto">
            <div className="text-center pb-6 mb-8 border-b border-[#C9A86A]/25">
              <ClipboardCheck className="w-8 h-8 text-[#C9A86A] mx-auto mb-3" strokeWidth={1.1} />
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#C9A86A] mb-2">
                Sequential Inquiry · {approvedStepsCount} of {SEQUENTIAL_REPORT_STEPS.length} Steps Verified
              </p>
              <h2
                id="report-heading"
                className="text-3xl sm:text-4xl font-display font-semibold text-[#F2E4C4] mb-3"
              >
                THE INVESTIGATORS’ REPORT
              </h2>
              <p className="text-sm text-[#BFB49C] max-w-xl mx-auto">
                {isAppOnly
                  ? 'Each question unlocks only after your previous deduction has been verified by the Archive.'
                  : 'Each question unlocks only after your previous deduction has been verified by the Archive or approved at the Host Desk.'}
              </p>
            </div>

            <div className="space-y-6">
              {SEQUENTIAL_REPORT_STEPS.map((step, idx) => {
                const prevStep = idx > 0 ? SEQUENTIAL_REPORT_STEPS[idx - 1] : null;
                const isUnlocked =
                  idx === 0 || (prevStep ? stepReviews[prevStep.key]?.status === 'approved' : false);

                if (!isUnlocked) return null;

                const review = stepReviews[step.key] || { status: 'none' };
                const isApproved = review.status === 'approved';
                const isPendingHost = !isAppOnly && review.status === 'pending_host';
                const isRejected = review.status === 'rejected';
                const isLockedInput = localReport.submitted || isApproved || isPendingHost;

                const getValue = () => {
                  switch (step.key) {
                    case 'q1WhoMurdered':
                      return localReport.q0WhoMurdered || '';
                    case 'q2ReallyMurdered':
                      return localReport.q0IsSheReallyMurdered || '';
                    case 'q3TryingToDo':
                      return localReport.q1TryingToDo;
                    case 'q4PossibleRoute':
                      return localReport.q2PossibleRoute;
                    case 'q5SignificantEvidence':
                      return localReport.q3EvidenceNote;
                    case 'q6AssistingWitnesses':
                      return localReport.q4AssistingWitnesses;
                    case 'q7LeastReliable':
                      return localReport.q5LeastReliable;
                    case 'q8Unexplained':
                      return localReport.q6Unexplained;
                  }
                };

                const setValue = (val: string) => {
                  switch (step.key) {
                    case 'q1WhoMurdered':
                      updateChapter2Report({ q0WhoMurdered: val });
                      break;
                    case 'q2ReallyMurdered':
                      updateChapter2Report({ q0IsSheReallyMurdered: val });
                      break;
                    case 'q3TryingToDo':
                      updateChapter2Report({ q1TryingToDo: val });
                      break;
                    case 'q4PossibleRoute':
                      updateChapter2Report({ q2PossibleRoute: val });
                      break;
                    case 'q5SignificantEvidence':
                      updateChapter2Report({ q3EvidenceNote: val });
                      break;
                    case 'q6AssistingWitnesses':
                      updateChapter2Report({ q4AssistingWitnesses: val });
                      break;
                    case 'q7LeastReliable':
                      updateChapter2Report({ q5LeastReliable: val });
                      break;
                    case 'q8Unexplained':
                      updateChapter2Report({ q6Unexplained: val });
                      break;
                  }
                };

                const currentVal = getValue();
                const canSubmitStep =
                  step.key === 'q5SignificantEvidence'
                    ? localReport.q3SignificantEvidenceIds.length > 0 && currentVal.trim().length > 0
                    : currentVal.trim().length > 0;

                return (
                  <motion.div
                    key={step.key}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className={`archival-card p-5 sm:p-6 transition-colors ${
                      isApproved
                        ? 'border-[#C9A86A] bg-[#122B20]'
                        : isRejected
                          ? 'border-red-400/55 bg-[#291313]'
                          : 'border-[#C9A86A]/35'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
                        Question 0{step.number} of 0{SEQUENTIAL_REPORT_STEPS.length}
                      </span>

                      <span
                        className={`px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] border ${
                          isApproved
                            ? 'border-emerald-400/50 bg-emerald-950/40 text-emerald-300'
                            : isPendingHost
                              ? 'border-[#C9A86A]/60 bg-[#183326] text-[#DFCA9B]'
                              : isRejected
                                ? 'border-red-400/50 bg-red-950/40 text-red-200'
                                : 'border-[#C9A86A]/25 text-[#BFB49C]'
                        }`}
                      >
                        {isApproved
                          ? formatApprovalLabel(state, review.approvedBy)
                          : isPendingHost
                            ? 'Awaiting Host Review'
                            : isRejected
                              ? 'Needs Revision'
                              : 'Awaiting Answer'}
                      </span>
                    </div>

                    <label
                      htmlFor={`report-${step.key}`}
                      className="block font-display text-lg sm:text-xl font-semibold text-[#F2E4C4] mb-3"
                    >
                      {step.number}.{' '}
                      {resolved.isClassicPreset
                        ? step.question
                        : resolved.reportStepMeta.find((m) => m.key === step.key)?.question ||
                          step.question}
                    </label>

                    {step.key === 'q5SignificantEvidence' && (
                      <div className="mb-3">
                        <p className="text-xs text-[#BFB49C] mb-2.5 tabular-nums">
                          Select relevant exhibits ({localReport.q3SignificantEvidenceIds.length} of{' '}
                          {activeEvidence.length} selected):
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                          {activeEvidence.map((ev) => {
                            const checked = localReport.q3SignificantEvidenceIds.includes(ev.id);
                            return (
                              <button
                                key={ev.id}
                                type="button"
                                disabled={isLockedInput}
                                onClick={() => toggleReportEvidenceSelection(ev.id)}
                                className={`p-3 border text-left transition-colors ${
                                  checked
                                    ? 'bg-[#163326] border-[#C9A86A] text-[#F2E4C4]'
                                    : 'bg-[#091711]/70 border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/55'
                                } disabled:opacity-65`}
                              >
                                <p className="font-mono text-[10px] text-[#C9A86A]">
                                  {ev.numberLabel}
                                </p>
                                <p className="text-sm font-medium">{ev.title}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <textarea
                      id={`report-${step.key}`}
                      rows={step.key === 'q1WhoMurdered' || step.key === 'q2ReallyMurdered' ? 2 : 3}
                      disabled={isLockedInput}
                      value={currentVal}
                      onChange={(e) => setValue(e.target.value)}
                      placeholder={
                        resolved.isClassicPreset
                          ? step.placeholder
                          : resolved.reportStepMeta.find((m) => m.key === step.key)?.placeholder ||
                            step.placeholder
                      }
                      className="w-full bg-[#07130E] border border-[#C9A86A]/35 p-3.5 text-sm text-[#EDE3CE] placeholder:text-[#BFB49C]/40 focus:outline-none focus:border-[#C9A86A] disabled:opacity-75"
                    />

                    {isRejected && review.hostNote && (
                      <div className="mt-3 border border-red-400/40 bg-[#3B1717]/65 px-3.5 py-2.5 text-xs text-red-100">
                        <strong className="uppercase tracking-[0.14em] text-[10px] block text-red-300 mb-0.5">
                          {isAppOnly ? 'Archivist Review Hint' : 'Host Note'}
                        </strong>
                        {review.hostNote}
                      </div>
                    )}

                    {isPendingHost && (
                      <p className="mt-3 text-xs text-[#DFCA9B]">
                        Submitted by {review.submittedByName || 'Investigator'} — your answer has
                        been sent to the Host Desk for review.
                      </p>
                    )}

                    {!isApproved && !isPendingHost && !localReport.submitted && (
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          disabled={!canSubmitStep}
                          onClick={() => submitChapter2ReportStep(step.key)}
                          className="inline-flex items-center gap-2 px-5 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] transition-colors disabled:opacity-40"
                        >
                          <Send className="w-3.5 h-3.5" strokeWidth={1.25} />
                          <span>{isRejected ? 'Resubmit Answer' : 'Submit Answer'}</span>
                        </button>
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {/* Bottom Signature Block — Unlocks once all 8 steps are approved */}
              <div className="pt-6 border-t border-[#C9A86A]/25 space-y-4">
                <p className="text-xs uppercase tracking-[0.24em] text-[#DFCA9B] font-semibold">
                  SUBMITTED BY: THE INVESTIGATORS
                </p>

                {!allStepsApproved ? (
                  <div className="archival-card p-4 flex items-center gap-3 text-xs text-[#BFB49C]">
                    <Lock className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.2} />
                    <span>
                      Verify all eight report questions above ({approvedStepsCount}/8 approved) to
                      sign and file your completed Investigators’ Report.
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <label htmlFor="report-signature" className="text-sm text-[#BFB49C] shrink-0">
                        Signed:
                      </label>
                      <input
                        id="report-signature"
                        type="text"
                        disabled={localReport.submitted}
                        value={localReport.signature}
                        onChange={(e) => updateChapter2Report({ signature: e.target.value })}
                        placeholder="__________________________"
                        className="flex-1 bg-transparent border-b border-[#C9A86A]/45 py-1.5 font-display text-xl text-[#F2E4C4] placeholder:text-[#BFB49C]/40 focus:outline-none focus:border-[#DFCA9B]"
                      />
                    </div>
                    {!localReport.submitted ? (
                      <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-xs text-[#BFB49C]/80">
                          All deductions verified. Sign and file your final report to record your
                          testimonies.
                        </p>
                        <button
                          type="button"
                          onClick={() => setSubmitReportModalOpen(true)}
                          className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.18em] font-semibold transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Submit Investigators’ Report</span>
                          <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
                        </button>
                      </div>
                    ) : (
                      <div className="border border-[#C9A86A]/45 bg-[#12291E] p-4 text-xs text-[#DFCA9B] space-y-1">
                        <p className="font-semibold uppercase tracking-[0.14em]">
                          Your Report Is Submitted ({submittedReportsCount}/{effectiveGuestIds.length}{' '}
                          Investigators Filed)
                        </p>
                        {pendingReportGuestNames.length > 0 && (
                          <p className="text-[#BFB49C]">
                            Awaiting fellow investigators before closing testimonies:{' '}
                            {pendingReportGuestNames.join(', ')}.
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Host-Gated Cabinet of Unclaimed Secrets Access Strip (shown only once Host unlocks >= 1 drawer) */}
      {(state.cabinetOfSecrets?.drawers || []).some((d) => d.isAvailable) &&
        (() => {
          const availableDrawers = (state.cabinetOfSecrets?.drawers || []).filter(
            (d) => d.isAvailable
          ).length;
          const revealedDrawers = (state.cabinetOfSecrets?.drawers || []).filter(
            (d) => d.isAvailable && d.isRevealed
          ).length;
          return (
            <section className="mt-8 border border-[#C9A86A]/45 bg-[#0D2118] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#C9A86A]">
                  Witness Wing Vault · {availableDrawers}/6 Available · {revealedDrawers}/6 Unsealed
                </p>
                <h3 className="font-display text-xl text-[#F2E4C4]">
                  The Cabinet of Unclaimed Secrets
                </h3>
                <p className="text-xs text-[#BFB49C] max-w-2xl">
                  The Host has unlocked {availableDrawers} antique{' '}
                  {availableDrawers === 1 ? 'drawer' : 'drawers'} belonging to tonight’s witnesses.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('unclaimed-secrets')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <KeyRound className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Inspect Secrets Cabinet</span>
              </button>
            </section>
          );
        })()}

      {/* Witness Statement Modal */}
      {readingWitness && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2.5 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="statement-modal-title"
        >
          <div className="bg-[#F4EDE0] text-[#1C1917] border border-[#C9A86A] w-full max-w-xl p-5 sm:p-9 relative shadow-[0_24px_60px_rgba(0,0,0,0.65)] max-h-[92dvh] sm:max-h-[88vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setReadingWitness(null)}
              aria-label="Close statement"
              className="absolute top-4 right-4 p-2 text-[#6B542E] hover:text-[#1C1917]"
            >
              <X className="w-4 h-4" strokeWidth={1.25} />
            </button>

            <p className="font-mono text-[11px] tracking-[0.2em] text-[#785B2A] mb-1">
              {readingWitness.numberLabel} · SWORN STATEMENT
            </p>
            <h3
              id="statement-modal-title"
              className="text-3xl font-display font-semibold text-[#1C1917] mb-1"
            >
              {readingWitness.name}
            </h3>
            <p className="text-sm italic text-[#6B542E] pb-4 mb-5 border-b border-[#8C6D38]/30">
              {readingWitness.origin}
            </p>

            <div className="space-y-2 text-[15px] leading-[1.35] text-[#29231B] mb-6">
              {(state.customTexts.witnessStatements[readingWitness.id] || readingWitness.statement)
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean)
                .map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
            </div>

            <ReliabilityStatusControl
              itemId={`stmt:${readingWitness.id}`}
              kind="statement"
              variant="parchment"
              className="mb-5 pt-4 border-t border-[#8C6D38]/25"
            />

            <div className="mb-5 pt-4 border-t border-[#8C6D38]/25">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="witness-note-field"
                  className="block text-[11px] uppercase tracking-[0.18em] text-[#6B542E] font-medium"
                >
                  Your Witness Notes
                </label>
                <span className="text-[10px] italic text-[#786D5B]">
                  Syncs to Notebook · Field Notes
                </span>
              </div>
              <textarea
                id="witness-note-field"
                rows={3}
                value={ch2.witnessNotesByGuest?.[localGuestId]?.[readingWitness.id] || ''}
                onChange={(e) => setChapter2WitnessNote(readingWitness.id, e.target.value)}
                onBlur={() =>
                  flushNotebookEntryToast(
                    `ch2-wit-${readingWitness.id}`,
                    'Chapter II · The Six Witnesses',
                    `${readingWitness.numberLabel} · ${readingWitness.name}`,
                    ch2.witnessNotesByGuest?.[localGuestId]?.[readingWitness.id] || ''
                  )
                }
                placeholder={`Record impressions, contradictions, or alibis for ${readingWitness.name}...`}
                className="w-full bg-[#FAF6ED] border border-[#8C6D38]/35 p-3 text-sm text-[#1C1917] placeholder:text-[#786D5B]/60 focus:outline-none focus:border-[#785B2A]"
              />
            </div>

            <div className="pt-4 border-t border-[#8C6D38]/25 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => toggleChapter2WitnessReviewed(readingWitness.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.15em] border transition-colors ${
                  localWitnessIds.includes(readingWitness.id)
                    ? 'bg-[#11281E] text-[#F2E4C4] border-[#11281E]'
                    : 'border-[#7D6232]/50 text-[#3F372C] hover:bg-[#EAE0CC]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.15} />
                <span>
                  {localWitnessIds.includes(readingWitness.id)
                    ? 'Statement Reviewed'
                    : 'Mark Statement Reviewed'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  flushNotebookEntryToast(
                    `ch2-wit-${readingWitness.id}`,
                    'Chapter II · The Six Witnesses',
                    `${readingWitness.numberLabel} · ${readingWitness.name}`,
                    ch2.witnessNotesByGuest?.[localGuestId]?.[readingWitness.id] || ''
                  );
                  setReadingWitness(null);
                }}
                className="px-5 py-2 bg-[#1C1917] text-[#F4EDE0] text-xs uppercase tracking-[0.16em] hover:bg-[#3A3127]"
              >
                Close Document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evidence Note Modal */}
      {selectedEvidence && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2.5 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="evidence-modal-title"
        >
          <div className="archival-folio w-full max-w-lg p-5 sm:p-8 relative max-h-[92dvh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedEvidence(null)}
              aria-label="Close evidence notes"
              className="absolute top-4 right-4 p-2 text-[#BFB49C] hover:text-[#F2E4C4]"
            >
              <X className="w-4 h-4" strokeWidth={1.2} />
            </button>

            <p className="font-mono text-[11px] tracking-[0.2em] text-[#C9A86A]/80 mb-1.5">
              {selectedEvidence.numberLabel} · ARCHIVAL EXHIBIT
            </p>
            <h3
              id="evidence-modal-title"
              className="text-2xl font-display font-semibold text-[#F2E4C4] mb-3"
            >
              {selectedEvidence.title}
            </h3>

            <p className="text-sm leading-snug text-[#EDE3CE]/90 pb-5 mb-5 border-b border-[#C9A86A]/20">
              {state.customTexts.evidenceDescriptions[selectedEvidence.id] ||
                selectedEvidence.description}
            </p>

            <ReliabilityStatusControl
              itemId={`ev:${selectedEvidence.id}`}
              kind="evidence"
              variant="dark"
              className="mb-5 pb-5 border-b border-[#C9A86A]/20"
            />

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <label
                  htmlFor="evidence-note-field"
                  className="block text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]"
                >
                  Optional Investigator Notes
                </label>
                <span className="text-[10px] italic text-[#BFB49C]/75">
                  Syncs to Notebook · Field Notes
                </span>
              </div>
              <textarea
                id="evidence-note-field"
                rows={4}
                value={ch2.evidenceNotesByGuest?.[localGuestId]?.[selectedEvidence.id] ?? ''}
                onChange={(e) => setChapter2EvidenceNote(selectedEvidence.id, e.target.value)}
                onBlur={() =>
                  flushNotebookEntryToast(
                    `ch2-ev-${selectedEvidence.id}`,
                    'Chapter II · Evidence Room',
                    `${selectedEvidence.numberLabel} · ${selectedEvidence.title}`,
                    ch2.evidenceNotesByGuest?.[localGuestId]?.[selectedEvidence.id] ?? ''
                  )
                }
                placeholder="Record observations about this exhibit..."
                className="w-full bg-[#07130E] border border-[#C9A86A]/30 p-3 text-sm text-[#EDE3CE] placeholder:text-[#BFB49C]/40 focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  flushNotebookEntryToast(
                    `ch2-ev-${selectedEvidence.id}`,
                    'Chapter II · Evidence Room',
                    `${selectedEvidence.numberLabel} · ${selectedEvidence.title}`,
                    ch2.evidenceNotesByGuest?.[localGuestId]?.[selectedEvidence.id] ?? ''
                  );
                  setSelectedEvidence(null);
                }}
                className="px-5 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B]"
              >
                Save &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmActionModal
        isOpen={submitReportModalOpen}
        title="Submit Your Investigators’ Report?"
        description="Confirm that your individual 8-question Investigators’ Report is ready to be filed in the Archive."
        confirmLabel="Submit My Report"
        onConfirm={() => {
          setSubmitReportModalOpen(false);
          guestSubmitOwnChapter2Report();
        }}
        onCancel={() => setSubmitReportModalOpen(false)}
      />
    </div>
  );
}

function WitnessOverviewCard({
  witness,
  statusLabel,
  isReviewed,
  reliabilityStatus,
  onReadStatement,
  onToggleReviewed,
}: {
  witness: WitnessProfile;
  statusLabel: string;
  isReviewed: boolean;
  reliabilityStatus?: ArchiveReliabilityStatus;
  onReadStatement: () => void;
  onToggleReviewed: () => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="archival-card p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#C9A86A]/20">
          <span className="font-mono text-[10px] tracking-[0.18em] text-[#C9A86A]/85">
            {witness.numberLabel}
          </span>
          <span className="text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B]">
            {statusLabel}
          </span>
        </div>

        <div className="w-full h-52 border border-[#C9A86A]/35 bg-[#07130E] overflow-hidden mb-4">
          {witness.portraitUrl && !imgError ? (
            <img
              src={witness.portraitUrl}
              alt={`Portrait of ${witness.name}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
              <span className="font-display text-3xl text-[#C9A86A] mb-1">
                {witness.name.charAt(0)}
              </span>
              <span className="text-xs uppercase tracking-[0.16em] text-[#BFB49C]">
                {witness.name}
              </span>
            </div>
          )}
        </div>

        <h3 className="text-2xl font-display font-semibold text-[#F2E4C4]">{witness.name}</h3>
        <p className={`text-xs italic text-[#DFCA9B]/85 ${reliabilityStatus ? 'mb-2.5' : 'mb-4'}`}>
          {witness.origin}
        </p>
        {reliabilityStatus && (
          <div className="mb-4">
            <ReliabilityStatusBadge status={reliabilityStatus} variant="dark" />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-[#C9A86A]/15">
        <button
          type="button"
          onClick={onReadStatement}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] transition-colors"
        >
          <Eye className="w-3.5 h-3.5" strokeWidth={1.2} />
          <span>Read Statement</span>
        </button>

        <button
          type="button"
          onClick={onToggleReviewed}
          title={isReviewed ? 'Marked reviewed' : 'Mark statement reviewed'}
          className={`p-2 border transition-colors ${
            isReviewed
              ? 'border-[#C9A86A] bg-[#163326] text-[#DFCA9B]'
              : 'border-[#C9A86A]/30 text-[#BFB49C] hover:border-[#C9A86A]/65'
          }`}
        >
          <ScrollText className="w-4 h-4" strokeWidth={1.15} />
        </button>
      </div>
    </article>
  );
}
