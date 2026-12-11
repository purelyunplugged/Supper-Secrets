import React, { useState } from 'react';
import { Bookmark, Check, CircleDot, Lock, Utensils } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { PageId } from '../types/archive';
import { ConfirmActionModal } from './ConfirmActionModal';
import { CourseGradeModal, formatCourseGradeDisplay } from './CourseGradeModal';

type CourseOrEventId = 'disappearance' | 'starter' | 'risotto' | 'dessert';

interface ProgressStage {
  id: string;
  time: string;
  label: string;
  checkpointSubtitle?: string;
  status:
    | 'completed'
    | 'current'
    | 'open'
    | 'locked'
    | 'host-controlled'
    | 'checkpoint-pending'
    | 'checkpoint-done';
  targetPage?: PageId;
  checkpointId?: CourseOrEventId;
}

export function ArchiveProgressBar() {
  const {
    state,
    localGuestId,
    navigateTo,
    toggleMilestone,
    confirmStarterCheckpoint,
    confirmRisottoCheckpoint,
    confirmDessertCheckpoint,
    confirmDisappearanceCheckpoint,
    skipCourseCheckpoint,
  } = useArchive();
  const [pendingCheckpoint, setPendingCheckpoint] = useState<CourseOrEventId | null>(null);
  const isAppOnly = state.playMode === 'digital-hostless';

  const activeGuestIds = Object.keys(state.guestProfiles || {});
  const effectiveGuestIds = activeGuestIds.length > 0 ? activeGuestIds : [localGuestId];
  const localCourseDone = {
    starter: Boolean(
      state.courseSubmissions?.starter?.[localGuestId]?.gradeWord &&
        state.courseSubmissions?.starter?.[localGuestId]?.photoDataUrl
    ),
    risotto: Boolean(
      state.courseSubmissions?.risotto?.[localGuestId]?.gradeWord &&
        state.courseSubmissions?.risotto?.[localGuestId]?.photoDataUrl
    ),
    dessert: Boolean(
      state.courseSubmissions?.dessert?.[localGuestId]?.gradeWord &&
        state.courseSubmissions?.dessert?.[localGuestId]?.photoDataUrl
    ),
  };
  const localIncidentConfirmed = Boolean(
    state.incidentConfirmedByGuest?.[localGuestId] || state.milestones.disappearanceCompleted
  );

  const ch1Unlocked = state.unlockedChapters['four-stories'];
  const ch1Done = state.milestones.chapter1Completed;
  const ch2Unlocked = state.unlockedChapters.witnesses;
  const ch2Done = state.milestones.chapter2Completed || state.chapter2.completed;
  const ch3Unlocked = state.unlockedChapters['six-word-story'];
  const ch3Done = state.milestones.chapter3Completed || state.chapter3.completed;
  const ch4Unlocked = state.unlockedChapters['final-cipher'];
  const ch4Done = state.milestones.chapter4Completed || state.chapter4.completed;
  const epilogueUnlocked = state.unlockedChapters.epilogue;

  const stages: ProgressStage[] = [
    {
      id: 'prologue',
      time: '17:00',
      label: 'Arrival and Prologue',
      status: state.investigationConfirmed
        ? 'completed'
        : state.activePage === 'prologue'
          ? 'current'
          : 'open',
      targetPage: 'prologue',
    },
    {
      id: 'disappearance',
      time: '17:30',
      label: 'The Incident',
      checkpointSubtitle: 'Archival Event',
      status: state.milestones.disappearanceCompleted ? 'checkpoint-done' : 'host-controlled',
      checkpointId: 'disappearance',
    },
    {
      id: 'chapter-1',
      time: '18:15',
      label: 'Chapter I: The Four Stories',
      status: ch1Done
        ? 'completed'
        : ch1Unlocked
          ? state.activePage === 'four-stories'
            ? 'current'
            : 'open'
          : 'locked',
      targetPage: ch1Unlocked ? 'four-stories' : undefined,
    },
    {
      id: 'starter',
      time: '19:00',
      label: 'Chapter One - A Garden of Secrets',
      checkpointSubtitle: 'First Course',
      status: state.milestones.starterServed ? 'checkpoint-done' : 'checkpoint-pending',
      checkpointId: 'starter',
    },
    {
      id: 'chapter-2',
      time: '20:00',
      label: 'Chapter II: The Witnesses',
      status: ch2Done
        ? 'completed'
        : ch2Unlocked
          ? state.activePage === 'witnesses'
            ? 'current'
            : 'open'
          : 'locked',
      targetPage: ch2Unlocked ? 'witnesses' : undefined,
    },
    {
      id: 'risotto',
      time: '20:45',
      label: 'Chapter Two - Autumn Whispers',
      checkpointSubtitle: 'Second Course',
      status: state.milestones.risottoServed ? 'checkpoint-done' : 'checkpoint-pending',
      checkpointId: 'risotto',
    },
    {
      id: 'chapter-3',
      time: '21:45',
      label: 'Chapter III: The Six-Word Story',
      status: ch3Done || ch4Unlocked
        ? 'completed'
        : ch3Unlocked
          ? state.activePage === 'six-word-story'
            ? 'current'
            : 'open'
          : 'locked',
      targetPage: ch3Unlocked ? 'six-word-story' : undefined,
    },
    {
      id: 'dessert',
      time: '22:15',
      label: 'Chapter Three - Veiled Treasure',
      checkpointSubtitle: 'Final Course',
      status: state.milestones.dessertServed ? 'checkpoint-done' : 'checkpoint-pending',
      checkpointId: 'dessert',
    },
    {
      id: 'chapter-4',
      time: '22:45',
      label: 'Chapter IV: The Final Cipher',
      status: ch4Done || epilogueUnlocked
        ? 'completed'
        : ch4Unlocked
          ? state.activePage === 'final-cipher'
            ? 'current'
            : 'open'
          : 'locked',
      targetPage: ch4Unlocked ? 'final-cipher' : undefined,
    },
    {
      id: 'epilogue',
      time: '23:15',
      label: 'Epilogue',
      status: epilogueUnlocked
        ? state.activePage === 'epilogue'
          ? 'current'
          : 'open'
        : 'locked',
      targetPage: epilogueUnlocked ? 'epilogue' : undefined,
    },
  ];

  const getCheckpointModalCopy = (id: CourseOrEventId | null) => {
    switch (id) {
      case 'disappearance': {
        const tableDone = state.milestones.disappearanceCompleted;
        return {
          needsGrade: false,
          courseTitle: '',
          courseSubtitle: '',
          title: tableDone
            ? 'Unmark 17:30 · The Incident?'
            : localIncidentConfirmed
              ? 'Your Incident Confirmation Recorded'
              : 'Confirm 17:30 · The Incident?',
          description: tableDone
            ? 'Return The Incident milestone to pending status.'
            : localIncidentConfirmed
              ? `You have confirmed the 17:30 incident. All ${effectiveGuestIds.length} investigators must confirm before the table may begin Chapter I.`
              : 'Confirm that you have reviewed the 17:30 incident briefing and mark your confirmation.',
          confirmLabel: tableDone
            ? 'Mark Pending'
            : localIncidentConfirmed
              ? 'Confirmed'
              : 'Confirm Incident',
          run: () =>
            tableDone ? toggleMilestone('disappearanceCompleted') : confirmDisappearanceCheckpoint(),
          runWithGrade: (_grade: string, _photoDataUrl: string) =>
            confirmDisappearanceCheckpoint(),
        };
      }
      case 'starter': {
        const tableDone = state.milestones.starterServed;
        const needsLocal = !tableDone && !localCourseDone.starter;
        return {
          needsGrade: needsLocal,
          courseTitle: 'Chapter One — A Garden of Secrets',
          courseSubtitle: '19:00 · First Course Tasting',
          title: tableDone
            ? 'Unmark First Course Served?'
            : 'Your First Course Submission Recorded',
          description: tableDone
            ? 'Return Chapter One - A Garden of Secrets (Starter) to pending.'
            : !needsLocal
              ? 'Your grade and photograph have been submitted. Waiting for remaining table guests to submit their own grades and photographs.'
              : 'At the end of the Starter course, write out your grade as a whole word (one to ten) and attach a photograph of your dish or table.',
          confirmLabel: tableDone
            ? 'Mark Pending'
            : !needsLocal
              ? 'Resubmit My Grade & Photo'
              : 'Submit Grade & Photo',
          run: () => {
            if (tableDone) toggleMilestone('starterServed');
          },
          runWithGrade: (grade: string, photoDataUrl: string) =>
            confirmStarterCheckpoint(grade, photoDataUrl),
        };
      }
      case 'risotto': {
        const tableDone = state.milestones.risottoServed;
        const needsLocal = !tableDone && !localCourseDone.risotto;
        return {
          needsGrade: needsLocal,
          courseTitle: 'Chapter Two — Autumn Whispers',
          courseSubtitle: '20:45 · Second Course Tasting',
          title: tableDone
            ? 'Unmark Second Course Served?'
            : 'Your Second Course Submission Recorded',
          description: tableDone
            ? 'Return Chapter Two - Autumn Whispers (Risotto) to pending.'
            : !needsLocal
              ? 'Your grade and photograph have been submitted. Waiting for remaining table guests to submit their own grades and photographs.'
              : 'At the end of the Risotto course, write out your grade as a whole word (one to ten) and attach a photograph of your dish or table.',
          confirmLabel: tableDone
            ? 'Mark Pending'
            : !needsLocal
              ? 'Keep Submission'
              : 'Submit Grade & Photo',
          run: () => {
            if (tableDone) toggleMilestone('risottoServed');
          },
          runWithGrade: (grade: string, photoDataUrl: string) =>
            confirmRisottoCheckpoint(grade, photoDataUrl),
        };
      }
      case 'dessert': {
        const tableDone = state.milestones.dessertServed;
        const needsLocal = !tableDone && !localCourseDone.dessert;
        return {
          needsGrade: needsLocal,
          courseTitle: 'Chapter Three — Veiled Treasure',
          courseSubtitle: '22:15 · Final Course Tasting',
          title: tableDone
            ? 'Unmark Final Course Served?'
            : 'Your Final Course Submission Recorded',
          description: tableDone
            ? 'Return Chapter Three - Veiled Treasure (Dessert) to pending.'
            : !needsLocal
              ? 'Your grade and photograph have been submitted. Waiting for remaining table guests to submit their own grades and photographs.'
              : 'At the end of the Dessert course, write out your grade as a whole word (one to ten) and attach a photograph of your dish or table.',
          confirmLabel: tableDone
            ? 'Mark Pending'
            : !needsLocal
              ? 'Keep Submission'
              : 'Submit Grade & Photo',
          run: () => {
            if (tableDone) toggleMilestone('dessertServed');
          },
          runWithGrade: (grade: string, photoDataUrl: string) =>
            confirmDessertCheckpoint(grade, photoDataUrl),
        };
      }
      default:
        return null;
    }
  };

  const modalCopy = getCheckpointModalCopy(pendingCheckpoint);

  return (
    <section
      aria-label="Archive Investigation Schedule and Progress"
      className="no-print archival-card px-4 py-4 sm:px-6 sm:py-5 mb-8"
    >
      <div className="pb-3 mb-4 border-b border-[#C9A86A]/20">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]">
          Evening Schedule &amp; Courses
        </p>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {stages.map((stage) => {
          const isPageClickable = Boolean(stage.targetPage);
          const isCheckpointClickable = Boolean(stage.checkpointId);
          const isDisappearance = stage.id === 'disappearance';
          const courseKey =
            stage.id === 'starter'
              ? 'starter'
              : stage.id === 'risotto'
                ? 'risotto'
                : stage.id === 'dessert'
                  ? 'dessert'
                  : null;
          const courseSubCount = courseKey
            ? effectiveGuestIds.filter(
                (gid) =>
                  state.courseSubmissions?.[courseKey]?.[gid]?.gradeWord &&
                  state.courseSubmissions?.[courseKey]?.[gid]?.photoDataUrl
              ).length
            : 0;
          const courseGradeWord =
            stage.id === 'starter'
              ? state.courseSubmissions?.starter?.[localGuestId]?.gradeWord ||
                state.courseGrades.starter
              : stage.id === 'risotto'
                ? state.courseSubmissions?.risotto?.[localGuestId]?.gradeWord ||
                  state.courseGrades.risotto
                : stage.id === 'dessert'
                  ? state.courseSubmissions?.dessert?.[localGuestId]?.gradeWord ||
                    state.courseGrades.dessert
                  : '';
          const formattedGrade = formatCourseGradeDisplay(courseGradeWord);

          const statusText =
            stage.status === 'completed'
              ? 'Completed'
              : stage.status === 'current'
                ? 'Current'
                : stage.status === 'open'
                  ? 'Available'
                  : stage.status === 'checkpoint-done'
                    ? isDisappearance
                      ? 'Confirmed'
                      : formattedGrade
                        ? `Rated: ${formattedGrade}`
                        : 'Enjoyed'
                    : stage.status === 'checkpoint-pending'
                      ? courseKey && localCourseDone[courseKey]
                        ? `Submitted (${courseSubCount}/${effectiveGuestIds.length})`
                        : courseSubCount > 0
                          ? `Grade & Photo (${courseSubCount}/${effectiveGuestIds.length})`
                          : 'Grade & Photo'
                      : stage.status === 'host-controlled'
                        ? localIncidentConfirmed
                          ? 'Awaiting Table'
                          : 'Confirm'
                        : 'Locked';

          const isDiningCheckpoint =
            stage.id !== 'disappearance' &&
            (stage.status === 'checkpoint-done' || stage.status === 'checkpoint-pending');

          const inner = (
            <div className="flex items-start justify-between gap-2 w-full">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.14em] text-[#C9A86A]/80 tabular-nums">
                  {stage.time} · {statusText}
                </p>
                {stage.checkpointSubtitle && (
                  <p className="text-[9px] uppercase tracking-[0.16em] text-[#C9A86A]/70 mt-0.5">
                    {stage.checkpointSubtitle}
                  </p>
                )}
                <p
                  className={`text-xs sm:text-sm font-display font-semibold leading-snug mt-0.5 ${
                    stage.status === 'locked'
                      ? 'text-[#BFB49C]/45'
                      : stage.status === 'current'
                        ? 'text-[#DFCA9B]'
                        : isDiningCheckpoint
                          ? 'text-[#EDE3CE]'
                          : 'text-[#F2E4C4]'
                  }`}
                >
                  {stage.label}
                </p>
              </div>
              <span className="shrink-0 mt-1">
                {stage.status === 'completed' || stage.status === 'checkpoint-done' ? (
                  <Check className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.15} />
                ) : stage.status === 'current' || stage.status === 'open' ? (
                  <CircleDot className="w-3.5 h-3.5 text-[#DFCA9B]" strokeWidth={1.15} />
                ) : isDiningCheckpoint ? (
                  <Utensils className="w-3.5 h-3.5 text-[#C9A86A]/65" strokeWidth={1.15} />
                ) : stage.status === 'host-controlled' ? (
                  <Bookmark className="w-3.5 h-3.5 text-[#C9A86A]/60" strokeWidth={1.15} />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#BFB49C]/40" strokeWidth={1.15} />
                )}
              </span>
            </div>
          );

          return (
            <li key={stage.id}>
              {isPageClickable && stage.targetPage ? (
                <button
                  type="button"
                  onClick={() => navigateTo(stage.targetPage!)}
                  className={`w-full h-full text-left px-3 py-2.5 border transition-colors ${
                    stage.status === 'current'
                      ? 'border-[#C9A86A] bg-[#163326]'
                      : stage.status === 'completed'
                        ? 'border-[#C9A86A]/45 bg-[#12271D]/85 hover:border-[#C9A86A]/80'
                        : 'border-[#C9A86A]/25 bg-[#091711]/75 hover:border-[#C9A86A]/65'
                  }`}
                >
                  {inner}
                </button>
              ) : isCheckpointClickable && stage.checkpointId ? (
                <button
                  type="button"
                  onClick={() => setPendingCheckpoint(stage.checkpointId!)}
                  className={`w-full h-full text-left px-3 py-2.5 border transition-colors ${
                    stage.status === 'checkpoint-done'
                      ? 'border-[#C9A86A]/55 bg-[#142D22] hover:border-[#C9A86A]'
                      : 'border-[#C9A86A]/35 border-dashed bg-[#0B1B14]/85 hover:border-[#C9A86A]/75 hover:bg-[#10251B]'
                  }`}
                >
                  {inner}
                </button>
              ) : (
                <div className="w-full h-full px-3 py-2.5 border border-[#C9A86A]/15 bg-[#07130E]/65">
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <ConfirmActionModal
        isOpen={Boolean(modalCopy && !modalCopy.needsGrade)}
        title={modalCopy?.title || ''}
        description={modalCopy?.description || ''}
        confirmLabel={modalCopy?.confirmLabel || 'Confirm'}
        onConfirm={() => {
          modalCopy?.run();
          setPendingCheckpoint(null);
        }}
        onCancel={() => setPendingCheckpoint(null)}
      />

      <CourseGradeModal
        isOpen={Boolean(modalCopy && modalCopy.needsGrade)}
        courseTitle={modalCopy?.courseTitle || ''}
        courseSubtitle={modalCopy?.courseSubtitle || ''}
        description={modalCopy?.description || ''}
        confirmLabel={modalCopy?.confirmLabel || 'Submit Grade & Photo'}
        skipLabel="Skip Dinner Course"
        onSkip={
          isAppOnly &&
          (pendingCheckpoint === 'starter' ||
            pendingCheckpoint === 'risotto' ||
            pendingCheckpoint === 'dessert')
            ? () => {
                skipCourseCheckpoint(pendingCheckpoint);
                setPendingCheckpoint(null);
              }
            : undefined
        }
        onConfirm={(gradeWord, photoDataUrl) => {
          modalCopy?.runWithGrade(gradeWord, photoDataUrl);
          setPendingCheckpoint(null);
        }}
        onCancel={() => setPendingCheckpoint(null)}
      />
    </section>
  );
}
