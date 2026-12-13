import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Clock, Download, Lock, Printer, ScrollText, Sparkles, X } from 'lucide-react';
import { DEFAULT_ARCHIVIST_ENHANCEMENTS } from '../data/archiveContent';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import {
  buildPersonalArchiveDossierFromState,
  buildPrintablePersonalArchiveHtml,
} from '../data/personalArchive';
import { triggerDownloadHtml } from '../utils/archivistPrintKit';
import { useArchive } from '../context/ArchiveContext';
import { archiveAudio } from '../utils/sound';
import { isFinalRegisterUnlocked } from '../utils/archivistAvailability';
import {
  ArchivalDivider,
  CornerFiligree,
  KeyFiligreeDivider,
  WaxSealEmblem,
} from '../components/ArchivalIcons';
import { DetectiveCertificate } from '../components/DetectiveCertificate';
import { InvestigationBriefCard } from '../components/InvestigationBriefCard';
import { HootsworthCompanionCard } from '../components/ProfessorHootsworth';
import { ArchivistMilestoneStamp } from '../components/ArchivistStamps';
import { getTableInvestigatorRoster } from '../utils/investigatorImmersion';

export function EpiloguePage({
  onOpenFinalRegister,
}: {
  onOpenFinalRegister?: () => void;
} = {}) {
  const {
    state,
    roomId,
    localGuestId,
    setInvestigatorName,
    requestTimeSecretForSelf,
    navigateTo,
  } = useArchive();
  const bottomSentinelRef = useRef<HTMLDivElement>(null);
  const [timePromptOpen, setTimePromptOpen] = useState(false);
  const [hasAutoPrompted, setHasAutoPrompted] = useState(false);

  const arch = state.archivistEnhancements;
  const owlDialogue = arch?.owlDialogue || DEFAULT_ARCHIVIST_ENHANCEMENTS.owlDialogue;
  const isAppOnly = state.playMode === 'digital-hostless';
  const resolved = resolveActiveMystery(state);
  const roster = getTableInvestigatorRoster(state, localGuestId);
  const finalRecord = resolved.epilogueFinalRecord;
  const timeLastPage = resolved.timeLastPage;

  if (!state.unlockedChapters.epilogue) {
    return (
      <section className="max-w-3xl mx-auto py-8 sm:py-14 px-3 sm:px-4">
        <div className="archival-folio p-5 sm:p-14 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-[#C9A86A]/40 bg-[#07130E] mb-6">
            <Lock className="w-6 h-6 text-[#C9A86A]" strokeWidth={1.15} />
          </div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#C9A86A]/80 mb-3">
            23:15 · Epilogue · Sealed Vault
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-4">
            THE FINAL DOCUMENT REMAINS SEALED.
          </h1>
          <ArchivalDivider className="max-w-xs mx-auto" />
          <p className="text-sm text-[#BFB49C] max-w-md mx-auto leading-relaxed">
            {isAppOnly
              ? 'This vault unlocks automatically once Chapter IV — The Final Cipher is completed.'
              : 'The Archivist will break this seal only after Chapter IV is complete and the physical envelope has been recovered.'}
          </p>
        </div>
      </section>
    );
  }

  const registeredGuestNames = Object.values(state.guestProfiles || {})
    .sort((a, b) => a.joinedAt.localeCompare(b.joinedAt))
    .map((p) => p.name.trim())
    .filter(Boolean);

  const customEnteredCount = state.investigatorNames.filter(
    (n) => n.trim() && !/^Investigator\s+[IVX0-9]+$/i.test(n.trim())
  ).length;
  const targetCount = Math.max(
    3,
    Math.min(8, Math.max(registeredGuestNames.length, customEnteredCount, state.investigatorNames.length))
  );

  const mergedInvestigatorNames = Array.from({ length: targetCount }, (_, idx) => {
    const saved = state.investigatorNames[idx]?.trim() || '';
    const isPlaceholder = /^Investigator\s+[IVX0-9]+$/i.test(saved);
    if (saved && !isPlaceholder) return saved;
    return registeredGuestNames[idx] || saved || `Investigator ${idx + 1}`;
  });

  const timeSecretUnlocked = Boolean(state.chapter4.timeSecretUnlockedByHost);
  const activeGuestIds = Object.keys(state.guestProfiles || {});
  const effectiveGuestIds = activeGuestIds.length > 0 ? activeGuestIds : [localGuestId];
  const requestsMap = state.chapter4.timeSecretRequestsByGuest || {};
  const localRequested = Boolean(requestsMap[localGuestId]);
  const requestedCount = effectiveGuestIds.filter((gid) => Boolean(requestsMap[gid])).length;

  useEffect(() => {
    if (!state.unlockedChapters.epilogue || timeSecretUnlocked || localRequested || hasAutoPrompted) {
      return;
    }
    const target = bottomSentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasAutoPrompted(true);
          archiveAudio.playChime();
          setTimePromptOpen(true);
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [state.unlockedChapters.epilogue, timeSecretUnlocked, localRequested, hasAutoPrompted]);

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
      <div className="no-print text-center mb-6 sm:mb-8">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/85 mb-2 sm:mb-3">
          23:15 · Epilogue — The Truth
        </p>
        <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4]">
          EPILOGUE — THE TRUTH
        </h1>
      </div>

      <KeyFiligreeDivider className="no-print max-w-md mx-auto mb-8" />

      <InvestigationBriefCard
        briefId="epilogue"
        collapsible
        defaultOpen={false}
        className="no-print mb-10"
        briefOverride={
          resolved.isClassicPreset
            ? undefined
            : {
                centralQuestion: `What really happened to ${resolved.victimName}?`,
                objective: `Unseal the final correspondence recovered behind the clock and confront the truth of ${resolved.victimName}’s fate across ${resolved.revealVolumes.map((v) => v.title).join(', ')}.`,
                taskSteps: [
                  `Read the final dispatch concerning ${resolved.victimName} together and review the complete reconstruction.`,
                  'Record the investigators’ names for your commemorative Archive certificates.',
                ],
              }
        }
      />

      {/* First Ending: THE FINAL RECORD (Case Resolution & Eight Factual Clarifications) */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="no-print archival-folio-ornate p-4 sm:p-11 mb-8 sm:mb-12"
      >
        <div className="text-center mb-8">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
            {finalRecord.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-4xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-5">
            {finalRecord.title}
          </h2>
          <ArchivalDivider className="max-w-xs mx-auto mb-6" />

          <div className="max-w-xl mx-auto space-y-1.5 text-base sm:text-lg text-[#EDE3CE]/90">
            {roster.hasNamedPlayers && (
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C9A86A]/90 pb-1">
                Entered in the name of {roster.addressedList}
              </p>
            )}
            {finalRecord.openingLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p className="font-display italic text-2xl sm:text-3xl text-[#DFCA9B] pt-3">
              {finalRecord.pivotLine}
            </p>
          </div>

          <div className="mt-6 border border-[#C9A86A]/45 bg-[#07130E]/75 px-6 py-4 max-w-lg mx-auto">
            {finalRecord.revealLines.map((line, idx) => (
              <p
                key={line}
                className={`font-display text-xl sm:text-2xl ${
                  idx === 1 ? 'font-semibold text-[#DFCA9B] mt-1' : 'text-[#F2E4C4]'
                }`}
              >
                {line}
              </p>
            ))}
          </div>
        </div>

        <div className="border-t border-[#C9A86A]/25 pt-7">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] text-center mb-5">
            Official Reconstruction of Events
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {finalRecord.factualExplanations.map((fact) => (
              <div
                key={fact}
                className="archival-card px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[#EDE3CE]/92 leading-snug"
              >
                <CheckCircle2
                  className="w-4 h-4 text-[#C9A86A] mt-0.5 shrink-0"
                  strokeWidth={1.2}
                />
                <span>{fact}</span>
              </div>
            ))}
          </div>

          {state.customTexts.epilogueResurrectionPublished &&
            state.customTexts.epilogueResurrectionDetails?.trim() && (
              <div className="mt-5 border border-[#C9A86A]/45 bg-[#07130E]/80 px-5 py-4 text-left">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1.5">
                  Archivist’s Sealed Addendum · Confirmed by Host
                </p>
                <p className="text-xs sm:text-sm leading-relaxed text-[#EDE3CE]/95 whitespace-pre-line">
                  {state.customTexts.epilogueResurrectionDetails.trim()}
                </p>
              </div>
            )}
        </div>
      </motion.section>

      {/* The Archivist's Closing Words (Shown when released from Host Desk or in App-Only mode) */}
      {(state.chapter4.closingWordsUnlockedByHost || isAppOnly) && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="no-print archival-folio-ornate p-4 sm:p-11 mb-8 sm:mb-12 text-center"
        >
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
            Final Address
          </p>
          <h2 className="text-2xl sm:text-4xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-6">
            THE ARCHIVIST’S CLOSING WORDS
          </h2>
          <div className="max-w-2xl mx-auto space-y-4 font-display italic text-xl sm:text-2xl leading-relaxed text-[#EDE3CE]/95">
            {resolved.hostFinalSpeechParagraphs.map((line, idx) => (
              <p key={idx} className={idx >= 5 ? 'text-[#DFCA9B] font-semibold pt-1' : ''}>
                {line}
              </p>
            ))}
          </div>
        </motion.section>
      )}

      {/* Printable Certificate of Detective Excellence */}
      <DetectiveCertificate
        investigatorNames={mergedInvestigatorNames}
        onChangeName={setInvestigatorName}
      />

      {/* Final Evening Closing Screen (Part 9) */}
      <section className="no-print archival-folio-ornate p-5 sm:p-12 mt-8 sm:mt-12 text-center">
        <WaxSealEmblem label="CA" className="mx-auto mb-5" />
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/85 mb-2">
          {resolved.isClassicPreset
            ? 'The Chaptered Archive · 30 January 2027'
            : `The Chaptered Archive · The Case of ${resolved.victimName}`}
        </p>
        <h2 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-5">
          THE ARCHIVE IS COMPLETE
        </h2>
        <KeyFiligreeDivider className="max-w-xs mx-auto mb-6" />
        <div className="space-y-2 font-display italic text-2xl sm:text-3xl text-[#DFCA9B]">
          <p>Four stories. Six witnesses. One mystery.</p>
          <p>
            {resolved.isClassicPreset
              ? roster.hasNamedPlayers
                ? `And an ending nobody expected—unsealed by ${roster.addressedList}.`
                : 'And an ending nobody expected.'
              : `And at its heart, the restored truth of ${resolved.victimName}${
                  roster.hasNamedPlayers ? `—recovered by ${roster.addressedList}` : ''
                }.`}
          </p>
        </div>

        <div className="mt-7 flex justify-center">
          <ArchivistMilestoneStamp label="ARCHIVE RESTORED." showOwlBadge />
        </div>

        <HootsworthCompanionCard
          mood="achievement"
          line={owlDialogue.epilogueFinal}
          className="mt-7 max-w-2xl mx-auto text-left"
        />

        {arch?.features?.finalRegister && isFinalRegisterUnlocked(state) && (
          <div className="mt-7">
            <button
              type="button"
              onClick={() => onOpenFinalRegister?.()}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.2em] font-semibold transition-colors shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
            >
              <ScrollText className="w-4 h-4" strokeWidth={1.3} />
              <span>Open The Archive’s Final Register</span>
            </button>
          </div>
        )}
      </section>

      {/* The Investigators' Personal Archive — Generated End-of-Game Archival Dossier */}
      {((state.personalArchive?.releasedToGuests ?? true) || isAppOnly) &&
        (() => {
          const dossier =
            state.personalArchive?.currentDossier ||
            buildPersonalArchiveDossierFromState(state, roomId, null);

          return (
            <section className="no-print archival-parchment-sheet relative p-5 sm:p-10 mt-8 sm:mt-12 text-[#221912]">
              <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-75" />
              <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-75" />
              <CornerFiligree position="bottom-left" className="absolute bottom-3 left-3 opacity-75" />
              <CornerFiligree position="bottom-right" className="absolute bottom-3 right-3 opacity-75" />

              <div className="relative z-10 max-w-2xl mx-auto text-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#6B1B21] mb-2">
                  Official Case Keepsake · Archival No. {dossier.archivalNumber}
                </p>
                <h2 className="text-2xl sm:text-4xl font-display font-semibold tracking-[0.06em] text-[#1D150E] mb-2">
                  THE INVESTIGATORS’ PERSONAL ARCHIVE
                </h2>
                <p className="font-display italic text-lg sm:text-xl text-[#5B4938] mb-5">
                  {dossier.caseSubtitle} · {dossier.investigationDate}
                </p>

                <p className="text-xs sm:text-sm text-[#382A1E] leading-relaxed mb-6">
                  Bound for your sitting circle with an individual cover, the four selected books,
                  victim record, six sworn witnesses, {dossier.discoveredEvidence.length} catalogued
                  exhibits, collective group theory, final solution, and Professor Hootsworth’s
                  signature.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigateTo('personal-archive')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#11281E] text-[#F2E4C4] hover:bg-[#193A2B] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                  >
                    <Printer className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.3} />
                    <span>Open &amp; Print Personal Dossier</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const { filename, html } = buildPrintablePersonalArchiveHtml(dossier);
                      triggerDownloadHtml(filename, html);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 border border-[#7D6232]/65 bg-[#FBF6EA] text-[#241B14] hover:bg-[#EFE2C6] text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
                  >
                    <Download className="w-4 h-4 text-[#6B1B21]" strokeWidth={1.3} />
                    <span>Save Dossier (.html)</span>
                  </button>
                </div>
              </div>
            </section>
          );
        })()}

      {/* Second Ending: THE ARCHIVIST'S LAST PAGE — Secret of TIME (Unlocked ONLY by Host after Epilogue) */}
      {timeSecretUnlocked && (
        <motion.section
          initial={{ opacity: 0, y: 20, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className="no-print archival-parchment-sheet relative p-4 sm:p-14 mt-10 sm:mt-14 text-center"
        >
          <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-75" />
          <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-75" />
          <CornerFiligree position="bottom-left" className="absolute bottom-3 left-3 opacity-75" />
          <CornerFiligree position="bottom-right" className="absolute bottom-3 right-3 opacity-75" />

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-[#8A6C34]/55 bg-[#FBF6EA] mb-5 shadow-inner">
            <Clock className="w-6 h-6 text-[#6B1B21]" strokeWidth={1.25} />
          </div>

          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#6B1B21] mb-2">
            {timeLastPage.eyebrow}
          </p>
          <h2 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#241B14] mb-6">
            {timeLastPage.title}
          </h2>

          <div className="h-[1px] max-w-xs mx-auto bg-[#8A6C34]/45 mb-7" />

          <div className="max-w-2xl mx-auto space-y-3 text-base sm:text-lg leading-relaxed text-[#2D231A] mb-8">
            {timeLastPage.introLines.map((line, idx) => (
              <p
                key={idx}
                className={
                  idx === timeLastPage.introLines.length - 1
                    ? 'font-display italic text-xl sm:text-2xl text-[#4E3818] pt-2'
                    : ''
                }
              >
                {line}
              </p>
            ))}
          </div>

          {/* Focal Secret Word: TIME. */}
          <div className="max-w-md mx-auto border-y-2 border-[#6B1B21]/65 bg-[#FBF6EA]/90 py-6 px-4 mb-9 shadow-sm">
            <p className="font-display text-4xl sm:text-6xl font-semibold tracking-[0.22em] text-[#6B1B21]">
              {timeLastPage.secretWord}
            </p>
          </div>

          <div className="max-w-xl mx-auto space-y-2.5 text-base sm:text-lg font-display italic text-[#241B14] mb-9">
            {timeLastPage.outroLines.map((line, idx) => (
              <p
                key={idx}
                className={
                  idx === timeLastPage.outroLines.length - 1
                    ? 'font-semibold text-[#6B1B21] pt-2 not-italic'
                    : ''
                }
              >
                {line}
              </p>
            ))}
          </div>

          {/* Retrospective Four-Book Reflection */}
          <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left mb-10">
            {timeLastPage.fourBooksReflection.map((item) => (
              <div
                key={item.bookTitle}
                className="border border-[#8A6C34]/45 bg-[#FBF6EA]/85 p-4"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B1B21] mb-1">
                  {item.emblem}
                </p>
                <h3 className="font-display text-lg font-semibold text-[#241B14] mb-1">
                  {item.bookTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#3F3124] leading-snug">{item.themeLine}</p>
              </div>
            ))}
          </div>

          <div className="max-w-xl mx-auto space-y-2 text-sm sm:text-base text-[#3D3126] mb-8">
            <p>{timeLastPage.closingPrompt}</p>
            <p className="font-display italic text-xl sm:text-2xl text-[#6B1B21] pt-1">
              {timeLastPage.closingReveal}
            </p>
          </div>

          <div className="border-t border-[#8A6C34]/40 pt-7 max-w-md mx-auto">
            <p className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.1em] text-[#241B14]">
              {timeLastPage.brandTitle}
            </p>
            <p className="font-display italic text-lg sm:text-xl text-[#6B1B21] mt-1.5">
              {timeLastPage.brandTagline}
            </p>
          </div>
        </motion.section>
      )}
      {/* Scroll-to-Bottom Surprise Secret of TIME Trigger & Waiting Status */}
      {!timeSecretUnlocked && (
        <div ref={bottomSentinelRef} className="no-print mt-8 text-center">
          <div className="archival-card max-w-xl mx-auto p-5 sm:p-6 space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.25} />
              <span>
                {resolved.isClassicPreset
                  ? 'Hidden Postscript · Secret of TIME'
                  : 'Hidden Postscript · Themes Across the Quartet'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#EDE3CE]/85 leading-relaxed">
              {localRequested
                ? `You have requested the Archivist’s final secret (${requestedCount}/${effectiveGuestIds.length} investigators requested). ${
                    isAppOnly
                      ? 'Waiting for the remaining investigators to request it.'
                      : 'Waiting for the remaining investigators or the Host to unseal it.'
                  }`
                : 'Wait... there is still one hidden question woven into all four books.'}
            </p>
            {!localRequested && (
              <button
                type="button"
                onClick={() => {
                  archiveAudio.playTick();
                  setTimePromptOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#C9A86A]/55 bg-[#12291E] text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.25} />
                <span>Wait... There Is One More Secret</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Secret of TIME Surprise Popup Modal */}
      <AnimatePresence>
        {timePromptOpen && !timeSecretUnlocked && (
          <div
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="time-secret-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.28 }}
              className="w-full max-w-md archival-folio-ornate p-6 sm:p-8 text-center relative"
            >
              <button
                type="button"
                onClick={() => setTimePromptOpen(false)}
                aria-label="Close popup"
                className="absolute top-3 right-3 p-1.5 border border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#11281E]"
              >
                <X className="w-4 h-4" strokeWidth={1.3} />
              </button>

              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-[#C9A86A]/50 bg-[#07130E] mb-4">
                <Clock className="w-6 h-6 text-[#C9A86A]" strokeWidth={1.2} />
              </div>

              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C9A86A] mb-2">
                One Final Secret Awaits
              </p>
              <h3
                id="time-secret-modal-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#F2E4C4] mb-3"
              >
                Do You Wish to Know the Secret of TIME?
              </h3>
              <p className="text-xs sm:text-sm text-[#EDE3CE]/85 leading-relaxed mb-6">
                Behind all four stories and every witness’s account lies one final word binding the
                entire Archive together. When every investigator requests it
                {isAppOnly ? '' : ' (or the Host reveals it)'}, the Archivist’s Last Page will open.
              </p>

              {localRequested ? (
                <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#DFCA9B] py-2">
                  Requested ({requestedCount}/{effectiveGuestIds.length} Investigators)
                </p>
              ) : (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      requestTimeSecretForSelf();
                      setTimePromptOpen(false);
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                  >
                    <Sparkles className="w-4 h-4" strokeWidth={1.25} />
                    <span>Request the Secret of TIME</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimePromptOpen(false)}
                    className="w-full sm:w-auto px-4 py-3 border border-[#C9A86A]/35 text-xs uppercase tracking-[0.16em] text-[#BFB49C] hover:text-[#DFCA9B]"
                  >
                    Not Yet
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
