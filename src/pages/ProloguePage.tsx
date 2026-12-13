import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, BookOpen, CheckCircle2, Edit3, Lock, ScrollText, Users } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ArchiveProgressBar } from '../components/ArchiveProgressBar';
import { ConfidentialStamp, FleuronDivider } from '../components/ArchivalIcons';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { CourseGradeModal, formatCourseGradeDisplay } from '../components/CourseGradeModal';
import { DiscoveryRecordCard, InvestigationBriefCard } from '../components/InvestigationBriefCard';
import { InvestigatorsArchiveSection } from '../components/InvestigatorsArchiveModal';
import { DEFAULT_ARCHIVIST_ENHANCEMENTS } from '../data/archiveContent';
import { HootsworthCompanionCard } from '../components/ProfessorHootsworth';
import { ArchivistMilestoneStamp } from '../components/ArchivistStamps';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { getTableInvestigatorRoster } from '../utils/investigatorImmersion';

export function ProloguePage() {
  const {
    state,
    roomId,
    localGuestId,
    localGuestName,
    registerGuestPseudonym,
    unfoldPrologue,
    confirmDisappearanceCheckpoint,
    confirmInvestigationBegun,
    confirmStarterCheckpoint,
    skipCourseCheckpoint,
    navigateTo,
  } = useArchive();
  const isAppOnly = state.playMode === 'digital-hostless';
  const [confirmDisappearanceOpen, setConfirmDisappearanceOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmStarterOpen, setConfirmStarterOpen] = useState(false);
  const [editingMyName, setEditingMyName] = useState(false);
  const [myNameDraft, setMyNameDraft] = useState(localGuestName || '');

  const resolved = resolveActiveMystery(state);
  const roster = getTableInvestigatorRoster(state, localGuestId, localGuestName);
  const owlDialogue =
    state.archivistEnhancements?.owlDialogue || DEFAULT_ARCHIVIST_ENHANCEMENTS.owlDialogue;

  const paragraphs = resolved.prologueBody
    .split(/\n\s*\n/)
    .map((p, idx) => {
      const trimmed = p.trim();
      if (idx === 0 && roster.hasNamedPlayers && /^To those seated for the investigation,$/i.test(trimmed)) {
        return `To ${roster.addressedList} — seated tonight for the investigation,`;
      }
      return trimmed;
    })
    .filter(Boolean);

  const activeGuestIds = Object.keys(state.guestProfiles || {});
  const effectiveGuestIds = activeGuestIds.length > 0 ? activeGuestIds : [localGuestId];

  const isPrologueUnfolded = Boolean(state.prologueUnfoldedByGuest?.[localGuestId]);
  const localIncidentConfirmed = Boolean(state.incidentConfirmedByGuest?.[localGuestId]);
  const incidentConfirmedCount = effectiveGuestIds.filter((gid) =>
    Boolean(state.incidentConfirmedByGuest?.[gid])
  ).length;
  const pendingIncidentNames = effectiveGuestIds
    .filter((gid) => !state.incidentConfirmedByGuest?.[gid])
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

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

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-12">
      {/* Page Hero Title */}
      <div className="text-center mb-6 sm:mb-8">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/80 mb-2 sm:mb-3">
          Supper &amp; Secrets · Private Literary Collection
        </p>
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-semibold tracking-[0.06em] sm:tracking-[0.08em] text-[#F2E4C4] mb-3 sm:mb-4">
          THE CHAPTERED ARCHIVE
        </h1>
        <p className="text-lg sm:text-xl font-display italic leading-tight text-[#DFCA9B]/90 max-w-xl mx-auto">
          “Some stories are better left undisturbed.
          <br />
          This is not one of them.”
        </p>
      </div>

      <FleuronDivider className="max-w-md mx-auto mb-8" />

      {/* Evening Schedule & Courses */}
      <ArchiveProgressBar />

      {/* Table Investigators Roster & Quick Pseudonym Entry */}
      <section
        aria-label="Investigators at This Table"
        className="archival-card px-4 py-3.5 sm:px-6 sm:py-4 mb-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.25} />
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A]">
              Table {roomId} Investigators ({Object.keys(state.guestProfiles || {}).length})
            </p>
          </div>
          {!editingMyName ? (
            <button
              type="button"
              onClick={() => {
                setMyNameDraft(
                  state.guestProfiles?.[localGuestId]?.name || localGuestName || ''
                );
                setEditingMyName(true);
              }}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] transition-colors"
            >
              <Edit3 className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.3} />
              <span>
                {state.guestProfiles?.[localGuestId]?.name ? 'Edit My Name' : 'Enter My Name'}
              </span>
            </button>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = myNameDraft.trim().slice(0, 32);
                if (!cleaned) return;
                registerGuestPseudonym(cleaned);
                setEditingMyName(false);
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                value={myNameDraft}
                onChange={(e) => setMyNameDraft(e.target.value.slice(0, 32))}
                placeholder="Your name or pseudonym"
                autoFocus
                className="bg-[#07130E] border border-[#C9A86A]/45 px-3 py-1.5 text-xs text-[#F2E4C4] placeholder:text-[#BFB49C]/40 focus:outline-none focus:border-[#C9A86A]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B]"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingMyName(false)}
                className="px-2.5 py-1.5 border border-[#C9A86A]/25 text-[11px] uppercase tracking-[0.14em] text-[#BFB49C] hover:text-[#DFCA9B]"
              >
                Cancel
              </button>
            </form>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {Object.keys(state.guestProfiles || {}).length === 0 ? (
            <p className="text-xs italic text-[#BFB49C]/75">
              No investigator pseudonyms entered yet for this round.
            </p>
          ) : (
            Object.values(state.guestProfiles || {})
              .sort((a, b) => a.joinedAt.localeCompare(b.joinedAt))
              .map((profile) => {
                const isSelf = profile.guestId === localGuestId;
                return (
                  <span
                    key={profile.guestId}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs border ${
                      isSelf
                        ? 'border-[#C9A86A]/65 bg-[#163326] text-[#F2E4C4]'
                        : 'border-[#C9A86A]/25 bg-[#07130E]/75 text-[#EDE3CE]'
                    }`}
                  >
                    <span>{profile.name}</span>
                    {isSelf && (
                      <span className="text-[9px] uppercase tracking-[0.14em] text-[#C9A86A]">
                        (You)
                      </span>
                    )}
                  </span>
                );
              })
          )}
        </div>
      </section>

      {/* Prologue Objective & Task Brief */}
      <InvestigationBriefCard
        briefId="prologue"
        collapsible={isPrologueUnfolded}
        defaultOpen={!isPrologueUnfolded}
        className="mb-6"
      />

      <HootsworthCompanionCard
        mood={state.investigationConfirmed ? 'achievement' : 'greeting'}
        line={state.investigationConfirmed ? owlDialogue.prologueConfirmed : owlDialogue.welcome}
        compact
        className="mb-8"
      />

      {/* Post-Chapter I Completion & First Course Tasting Banner */}
      {state.milestones.chapter1Completed && (
        <div className="archival-folio p-6 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#C9A86A] mt-0.5 shrink-0" strokeWidth={1.15} />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
                Chapter I Completed · 19:00 First Course ({starterSubmittedCount}/
                {effectiveGuestIds.length} Submitted)
              </p>
              <p className="text-sm text-[#EDE3CE]/90">
                {(state.milestones.starterServed || isAppOnly) && state.unlockedChapters.witnesses
                  ? `${
                      state.milestones.starterServed
                        ? `First Course checked off${
                            state.courseGrades.starter
                              ? ` (Latest Grade: ${formatCourseGradeDisplay(state.courseGrades.starter)} / Ten)`
                              : ''
                          }. `
                        : 'Optional tasting log open if dining. '
                    }Chapter II: The Witnesses is open.`
                  : state.milestones.starterServed
                    ? 'Starter course graded and photographed by all guests. Awaiting the Host to unlock Chapter II.'
                    : localStarterSubmission
                      ? `Your grade (${formatCourseGradeDisplay(localStarterSubmission.gradeWord)}) and photo are submitted. Awaiting ${pendingStarterNames.join(', ')}.`
                      : 'The four volumes are restored. Every guest must grade the Starter course (one to ten) and attach a photo to continue.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!localStarterSubmission ? (
              <button
                type="button"
                onClick={() => setConfirmStarterOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Grade &amp; Check Off Course</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
              </button>
            ) : !state.milestones.starterServed ? (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9A86A]/45 bg-[#163326] text-xs uppercase tracking-[0.14em] text-[#DFCA9B] whitespace-nowrap shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
                <span>
                  Your Grade &amp; Photo Submitted · Awaiting ({starterSubmittedCount}/
                  {effectiveGuestIds.length})
                </span>
              </div>
            ) : null}

            {isAppOnly && !state.milestones.starterServed && (
              <button
                type="button"
                onClick={() => skipCourseCheckpoint('starter')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Skip Dinner Course</span>
              </button>
            )}

            {(state.milestones.starterServed || isAppOnly) && state.unlockedChapters.witnesses ? (
              <button
                type="button"
                onClick={() => navigateTo('witnesses')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Next: Chapter II — The Witnesses</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
              </button>
            ) : state.milestones.starterServed ? (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9A86A]/30 text-xs uppercase tracking-[0.14em] text-[#BFB49C] whitespace-nowrap shrink-0">
                <Lock className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.15} />
                <span>Awaiting Host to Unlock Chapter II</span>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Archival Incident Report Document */}
      <article className="archival-folio p-4 sm:p-10 lg:p-12 relative">
        <div className="flex flex-row items-center justify-between gap-2 sm:gap-4 pb-3.5 mb-4 border-b border-[#C9A86A]/25">
          <div className="min-w-0">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-[#C9A86A]/75 mb-1">
              PROLOGUE · ARCHIVAL BRIEFING
            </p>
            <h2 className="text-xs sm:text-[16px] md:text-[18px] font-display font-semibold tracking-[0.04em] text-[#F2E4C4] leading-tight">
              {resolved.prologueTitle.replace(
                /^PRIVATE ARCHIVE\s*[—-]\s*/i,
                ''
              )}
            </h2>
          </div>
          <ConfidentialStamp className="shrink-0 scale-[0.78] sm:scale-100 origin-right" />
        </div>

        {/* Pre-unfold sealed state */}
        {!isPrologueUnfolded ? (
          <div className="py-3 sm:py-5 text-center">
            <ScrollText className="w-9 h-9 text-[#C9A86A]/75 mx-auto mb-3" strokeWidth={1.1} />
            <p className="text-base sm:text-lg leading-relaxed text-[#EDE3CE]/90 max-w-xl mx-auto mb-6">
              {roster.hasNamedPlayers
                ? `${roster.addressedList}: six sealed fragments await your scrutiny at the table. Step inside and unfold your personal copy of the report to begin.`
                : isAppOnly
                  ? 'Six digital dossier fragments are ready. Open your personal copy of the report to begin the investigation.'
                  : 'Six fragments have been distributed. Open your personal copy of the report to begin the investigation.'}
            </p>
            <button
              type="button"
              onClick={unfoldPrologue}
              className="min-h-[46px] inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
            >
              <span>START INVESTIGATION</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
            </button>
            <p className="mt-4 text-xs text-[#BFB49C]/70">
              Unfolds your own copy of the Archivist’s Opening Letter.
            </p>
          </div>
        ) : (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 18, scaleY: 0.96 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'top center' }}
            >
              {/* Complete Archivist's Opening Letter */}
              <div className="space-y-2.5 max-w-2xl mx-auto text-[#EDE3CE]/95 text-base sm:text-[17px] leading-[1.4] border-b border-[#C9A86A]/20 pt-0 pb-8">
                {paragraphs.map((paragraph, index) => {
                  const isSignature = index === paragraphs.length - 1;
                  return (
                    <p
                      key={index}
                      className={`whitespace-pre-line ${
                        index === 0
                          ? 'archival-dropcap'
                          : isSignature
                            ? 'font-display text-lg sm:text-xl tracking-[0.06em] text-[#DFCA9B] pt-2'
                            : ''
                      }`}
                    >
                      {paragraph}
                    </p>
                  );
                })}
              </div>

              {/* 17:30 Incident Event + Chapter I Unlock Flow */}
              <div className="mt-8 space-y-5">
                <div className="archival-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
                      17:30 · Archival Event ({incidentConfirmedCount}/{effectiveGuestIds.length}{' '}
                      Confirmed)
                    </p>
                    <p className="font-display text-xl font-semibold text-[#F2E4C4]">
                      The Incident
                    </p>
                    <p className="text-xs text-[#BFB49C] mt-0.5">
                      {state.milestones.disappearanceCompleted
                        ? 'Confirmed by all investigators — The incident briefing has taken place.'
                        : localIncidentConfirmed
                          ? `Your confirmation is recorded. Awaiting: ${pendingIncidentNames.join(', ')}.`
                          : 'Every investigator must confirm once the incident briefing has been read before continuing.'}
                    </p>
                  </div>

                  {state.milestones.disappearanceCompleted ? (
                    <span className="inline-flex items-center gap-2 px-4 py-2 border border-[#C9A86A]/50 bg-[#163326] text-xs uppercase tracking-[0.16em] text-[#DFCA9B] whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.2} />
                      <span>Incident Confirmed</span>
                    </span>
                  ) : localIncidentConfirmed ? (
                    <span className="inline-flex items-center gap-2 px-4 py-2 border border-[#C9A86A]/50 bg-[#163326] text-xs uppercase tracking-[0.16em] text-[#DFCA9B] whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.2} />
                      <span>
                        Confirmed by You ({incidentConfirmedCount}/{effectiveGuestIds.length})
                      </span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDisappearanceOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#C9A86A] text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] text-xs uppercase tracking-[0.16em] font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      <CheckCircle2 className="w-4 h-4" strokeWidth={1.15} />
                      <span>Confirm The Incident</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                  {!state.investigationConfirmed ? (
                    <>
                      <p className="text-xs text-[#BFB49C] leading-relaxed">
                        {state.milestones.disappearanceCompleted
                          ? 'Every investigator has confirmed the incident. Mark the Prologue complete to proceed.'
                          : `Awaiting every investigator to confirm The Incident above (${incidentConfirmedCount}/${effectiveGuestIds.length} confirmed).`}
                      </p>
                      <button
                        type="button"
                        disabled={!state.milestones.disappearanceCompleted}
                        onClick={() => setConfirmOpen(true)}
                        className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] disabled:opacity-40 disabled:cursor-not-allowed text-xs uppercase tracking-[0.18em] font-semibold transition-colors sm:whitespace-nowrap shrink-0"
                      >
                        <BookOpen className="w-4 h-4" strokeWidth={1.15} />
                        <span>
                          {state.unlockedChapters['four-stories'] || isAppOnly
                            ? 'Next: Enter Chapter I — The Four Stories'
                            : 'Confirm Prologue Read'}
                        </span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
                      </button>
                    </>
                  ) : state.unlockedChapters['four-stories'] ? (
                    <>
                      <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#DFCA9B]">
                        <CheckCircle2 className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.15} />
                        <span>
                          {state.milestones.chapter1Completed
                            ? 'Chapter I Completed'
                            : 'Investigation Confirmed · Chapter I Open'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTo('four-stories')}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.18em] font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>
                          {state.milestones.chapter1Completed
                            ? 'Revisit Chapter I: The Four Stories'
                            : 'Next: Enter Chapter I — The Four Stories'}
                        </span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.25} />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#DFCA9B]">
                        <CheckCircle2 className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.15} />
                        <span>Prologue Briefing Confirmed</span>
                      </div>
                      <div className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#C9A86A]/30 text-xs uppercase tracking-[0.16em] text-[#BFB49C] whitespace-nowrap shrink-0">
                        <Lock className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.15} />
                        <span>Awaiting Host to Unlock Chapter I</span>
                      </div>
                    </>
                  )}
                </div>

                {(state.investigationConfirmed || state.milestones.disappearanceCompleted) && (
                  <div className="pt-2 flex justify-center sm:justify-start">
                    <ArchivistMilestoneStamp label="RECORD RESTORED." />
                  </div>
                )}

                {(state.investigationConfirmed || state.milestones.disappearanceCompleted) &&
                  !state.hiddenDiscoveryIds.includes('prologue') && (
                    <DiscoveryRecordCard briefId="prologue" className="mt-6" />
                  )}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </article>

      {/* Cumulative Investigators' Archive ("What Have We Discovered?") */}
      <div className="mt-8">
        <InvestigatorsArchiveSection />
      </div>

      <ConfirmActionModal
        isOpen={confirmDisappearanceOpen}
        title="Confirm 17:30 · The Incident?"
        description="Confirm that you have read the opening briefing and acknowledge The Incident. Every investigator at the table must confirm before continuing."
        confirmLabel="Confirm Incident"
        onConfirm={() => {
          setConfirmDisappearanceOpen(false);
          confirmDisappearanceCheckpoint();
        }}
        onCancel={() => setConfirmDisappearanceOpen(false)}
      />

      <ConfirmActionModal
        isOpen={confirmOpen}
        title="Confirm Prologue Briefing?"
        description={
          state.unlockedChapters['four-stories'] || isAppOnly
            ? 'Confirm that the Prologue briefing is complete and enter Chapter I — The Four Stories.'
            : 'Confirm that the Prologue briefing is complete. Chapter I will open once unlocked by the Host.'
        }
        confirmLabel={
          state.unlockedChapters['four-stories'] || isAppOnly
            ? 'Enter Chapter I'
            : 'Confirm Prologue'
        }
        onConfirm={() => {
          setConfirmOpen(false);
          if (!state.milestones.disappearanceCompleted) return;
          confirmInvestigationBegun();
          if (state.unlockedChapters['four-stories'] || isAppOnly) {
            navigateTo('four-stories');
          }
        }}
        onCancel={() => setConfirmOpen(false)}
      />

      <CourseGradeModal
        isOpen={confirmStarterOpen}
        courseTitle="Chapter One — A Garden of Secrets"
        courseSubtitle="19:00 · First Course Tasting"
        description="At the end of the Starter course, write out your grade in whole words from one to ten and attach a photograph of the food or table."
        confirmLabel="Submit Grade, Photo & Check Off Course"
        skipLabel="Skip Dinner Course"
        onSkip={
          isAppOnly && !state.milestones.starterServed
            ? () => {
                setConfirmStarterOpen(false);
                skipCourseCheckpoint('starter');
              }
            : undefined
        }
        onConfirm={(gradeWord, photoDataUrl) => {
          setConfirmStarterOpen(false);
          confirmStarterCheckpoint(gradeWord, photoDataUrl);
        }}
        onCancel={() => setConfirmStarterOpen(false)}
      />
    </div>
  );
}
