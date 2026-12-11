import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Clock,
  Feather,
  KeyRound,
  Lock,
  MailOpen,
  ScrollText,
} from 'lucide-react';
import { DEFAULT_ARCHIVIST_ENHANCEMENTS } from '../data/archiveContent';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { useArchive } from '../context/ArchiveContext';
import {
  ArchivalDivider,
  CipherSymbolIcon,
  CornerFiligree,
  KeyFiligreeDivider,
  WaxSealEmblem,
} from '../components/ArchivalIcons';
import { ArchiveProgressBar } from '../components/ArchiveProgressBar';
import { AliceFinalLetterSheet } from '../components/AliceFinalLetterSheet';
import { BookReaderModal } from '../components/BookReaderModal';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { DiscoveryRecordCard, InvestigationBriefCard } from '../components/InvestigationBriefCard';
import { LockedChamber } from '../components/LockedChamber';
import { Chapter4SymbolId } from '../types/archive';
import { HootsworthCompanionCard } from '../components/ProfessorHootsworth';
import { ArchivistMilestoneStamp } from '../components/ArchivistStamps';
import { formatApprovalLabel } from '../utils/approvalLabel';

const SYMBOL_ORDER: Chapter4SymbolId[] = ['rose', 'creature', 'rabbit', 'green-light'];

export function FinalCipherPage() {
  const {
    state,
    localGuestId,
    openLostCatalogue,
    setChapter4CatalogueSelection,
    submitChapter4Catalogue,
    continueToChronology,
    moveChapter4ChronologyBook,
    submitChapter4Chronology,
    continueToBookCodes,
    claimChapter4Scribe,
    setChapter4RiddleInput,
    submitChapter4Riddle,
    moveChapter4RuleFragment,
    swapChapter4RuleFragments,
    submitChapter4Rule,
    setChapter4SubmittedWord,
    submitChapter4Word,
    submitAllChapter4Words,
    proceedToFinalMessage,
    moveChapter4WordTile,
    swapChapter4WordTiles,
    submitChapter4FinalMessage,
    acknowledgeFinalMessageFound,
    hostMarkEnvelopeRecovered,
    hostUnlockAliceLetter,
    hostUnlockMysteryExplanation,
    openAliceLetterForSelf,
    closeTheArchiveChapter4,
    navigateTo,
  } = useArchive();

  const [activeDossier, setActiveDossier] = useState<Chapter4SymbolId>('rose');
  const [selectedRuleSwap, setSelectedRuleSwap] = useState<number | null>(null);
  const [selectedSwapTile, setSelectedSwapTile] = useState<number | null>(null);
  const [confirmRecoveredOpen, setConfirmRecoveredOpen] = useState(false);
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [readerConfig, setReaderConfig] = useState<{
    bookId: string;
    mode: 'folio' | 'codex';
    pageNumber?: number;
  } | null>(null);
  const isAppOnly = state.playMode === 'digital-hostless';
  const resolved = resolveActiveMystery(state);

  const ch4Stage = state.chapter4.stage;
  const localEnteredChronologyHook = Boolean(
    state.chapter4.enteredChronologyByGuest?.[localGuestId]
  );
  const localEnteredIndexHook = Boolean(state.chapter4.enteredIndexByGuest?.[localGuestId]);
  const localEnteredFinalMessageHook = Boolean(
    state.chapter4.enteredFinalMessageByGuest?.[localGuestId]
  );
  const localEnteredSearchingClockHook = Boolean(
    state.chapter4.enteredSearchingClockByGuest?.[localGuestId]
  );

  const localVisibleScreen = (() => {
    if (ch4Stage === 'catalogue-restored') {
      return localEnteredChronologyHook ? 'chronology' : 'catalogue-restored';
    }
    if (ch4Stage === 'chronology-restored') {
      return localEnteredIndexHook ? 'codes' : 'chronology-restored';
    }
    if (ch4Stage === 'words-recovered') {
      return localEnteredFinalMessageHook ? 'final-message' : 'words-recovered';
    }
    if (ch4Stage === 'message-deciphered') {
      return localEnteredSearchingClockHook ? 'searching-clock' : 'message-deciphered';
    }
    if (ch4Stage === 'explanation') {
      return state.unlockedChapters.epilogue ? 'explanation-epilogue-ready' : 'explanation';
    }
    if (ch4Stage === 'complete') {
      return state.unlockedChapters.epilogue ? 'complete-epilogue-ready' : 'complete';
    }
    return ch4Stage;
  })();

  const prevVisibleScreenRef = useRef<string>(localVisibleScreen);

  useEffect(() => {
    if (prevVisibleScreenRef.current !== localVisibleScreen) {
      prevVisibleScreenRef.current = localVisibleScreen;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [localVisibleScreen]);

  if (!state.unlockedChapters['final-cipher']) {
    return (
      <LockedChamber
        chapterTitle="CHAPTER IV — THE FINAL CIPHER"
        message={
          isAppOnly
            ? 'The oldest catalogue and four archival folders remain sealed until Chapter III — The Six-Word Story is completed.'
            : 'The oldest catalogue and four archival folders remain sealed until Chapter III is completed.'
        }
      />
    );
  }

  const ch4 = state.chapter4;
  const owlDialogue =
    state.archivistEnhancements?.owlDialogue || DEFAULT_ARCHIVIST_ENHANCEMENTS.owlDialogue;
  const activeGuestIds = Object.keys(state.guestProfiles || {});
  const effectiveGuestIds = activeGuestIds.length > 0 ? activeGuestIds : [localGuestId];

  const localCatalogueSelections = ch4.catalogueSelectionsByGuest?.[localGuestId] || {
    rose: '',
    creature: '',
    rabbit: '',
    'green-light': '',
  };
  const localCatalogueStatus = ch4.catalogueStatusByGuest?.[localGuestId] || 'none';
  const catalogueSolvedGuestsCount = effectiveGuestIds.filter(
    (gid) => (ch4.catalogueStatusByGuest?.[gid] || 'none') === 'correct'
  ).length;
  const pendingCatalogueNames = effectiveGuestIds
    .filter((gid) => (ch4.catalogueStatusByGuest?.[gid] || 'none') !== 'correct')
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');
  const allCatalogueMatched = SYMBOL_ORDER.every((sym) =>
    Boolean(localCatalogueSelections[sym]?.trim())
  );

  const localChronologyOrder =
    ch4.chronologyOrderByGuest?.[localGuestId] ||
    (ch4.chronologyOrder.length > 0 ? ch4.chronologyOrder : resolved.selectedStoryIds);
  const localChronologyStatus = ch4.chronologyStatusByGuest?.[localGuestId] || 'none';
  const chronologySolvedGuestsCount = effectiveGuestIds.filter(
    (gid) => (ch4.chronologyStatusByGuest?.[gid] || 'none') === 'correct'
  ).length;
  const pendingChronologyNames = effectiveGuestIds
    .filter((gid) => (ch4.chronologyStatusByGuest?.[gid] || 'none') !== 'correct')
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

  const localRuleOrder =
    ch4.ruleOrderByGuest?.[localGuestId] ||
    (['creature', 'green-light', 'rose', 'rabbit'] as Chapter4SymbolId[]);
  const localRuleStatus = ch4.ruleStatusByGuest?.[localGuestId] || 'none';
  const ruleSolvedGuestsCount = effectiveGuestIds.filter(
    (gid) => (ch4.ruleStatusByGuest?.[gid] || 'none') === 'correct'
  ).length;
  const pendingRuleNames = effectiveGuestIds
    .filter((gid) => (ch4.ruleStatusByGuest?.[gid] || 'none') !== 'correct')
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');

  const activeScribeId = ch4.activeScribeGuestId || null;
  const isScribe = !activeScribeId || activeScribeId === localGuestId;
  const activeScribeDisplay =
    (activeScribeId && state.guestProfiles?.[activeScribeId]?.name) ||
    ch4.activeScribeName ||
    'Table Scribe';

  const localEnteredChronology = Boolean(ch4.enteredChronologyByGuest?.[localGuestId]);
  const enteredChronologyCount = effectiveGuestIds.filter((gid) =>
    Boolean(ch4.enteredChronologyByGuest?.[gid])
  ).length;
  const pendingChronologyEntryNames = effectiveGuestIds
    .filter((gid) => !ch4.enteredChronologyByGuest?.[gid])
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');
  const showCatalogueRestored = ch4.stage === 'catalogue-restored' && !localEnteredChronology;
  const showChronology =
    ch4.stage === 'chronology' ||
    (ch4.stage === 'catalogue-restored' && localEnteredChronology);
  const isChronologyLockedWaiting = ch4.stage !== 'chronology';

  const localEnteredIndex = Boolean(ch4.enteredIndexByGuest?.[localGuestId]);
  const enteredIndexCount = effectiveGuestIds.filter((gid) =>
    Boolean(ch4.enteredIndexByGuest?.[gid])
  ).length;
  const pendingIndexEntryNames = effectiveGuestIds
    .filter((gid) => !ch4.enteredIndexByGuest?.[gid])
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');
  const showChronologyRestored = ch4.stage === 'chronology-restored' && !localEnteredIndex;
  const showArchivistIndex =
    ch4.stage === 'codes' || (ch4.stage === 'chronology-restored' && localEnteredIndex);
  const isIndexLockedWaiting = ch4.stage !== 'codes';

  const localEnteredFinalMessage = Boolean(ch4.enteredFinalMessageByGuest?.[localGuestId]);
  const enteredFinalMessageCount = effectiveGuestIds.filter((gid) =>
    Boolean(ch4.enteredFinalMessageByGuest?.[gid])
  ).length;
  const pendingFinalMessageEntryNames = effectiveGuestIds
    .filter((gid) => !ch4.enteredFinalMessageByGuest?.[gid])
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');
  const showWordsRecovered = ch4.stage === 'words-recovered' && !localEnteredFinalMessage;
  const showFinalMessage =
    ch4.stage === 'final-message' ||
    (ch4.stage === 'words-recovered' && localEnteredFinalMessage);
  const isFinalMessageLockedWaiting = ch4.stage !== 'final-message';

  const localEnteredSearchingClock = Boolean(ch4.enteredSearchingClockByGuest?.[localGuestId]);
  const enteredSearchingClockCount = effectiveGuestIds.filter((gid) =>
    Boolean(ch4.enteredSearchingClockByGuest?.[gid])
  ).length;
  const pendingSearchingClockEntryNames = effectiveGuestIds
    .filter((gid) => !ch4.enteredSearchingClockByGuest?.[gid])
    .map((gid) => state.guestProfiles?.[gid]?.name || 'Fellow Investigator');
  const showMessageDeciphered =
    ch4.stage === 'message-deciphered' && !localEnteredSearchingClock;
  const showSearchingClock =
    ch4.stage === 'searching-clock' ||
    (ch4.stage === 'message-deciphered' && localEnteredSearchingClock);
  const isSearchingClockLockedWaiting = ch4.stage !== 'searching-clock';

  const hasOpenedAliceLetter = Boolean(ch4.letterOpenedByGuest?.[localGuestId]);

  const anyWordIncorrect = SYMBOL_ORDER.some(
    (sym) => ch4.wordSubmissions[sym].status === 'incorrect'
  );
  const allWordsEntered = SYMBOL_ORDER.every(
    (sym) => Boolean(ch4.wordSubmissions[sym].enteredWord.trim())
  );
  const allWordsApproved = SYMBOL_ORDER.every(
    (sym) => ch4.wordSubmissions[sym].status === 'correct'
  );

  // Subtle chapter progress indicator
  const stageStepIndex = (() => {
    switch (ch4.stage) {
      case 'intro':
        return 0;
      case 'catalogue':
      case 'catalogue-restored':
      case 'chronology':
        return 1;
      case 'chronology-restored':
        return localEnteredIndex ? 2 : 1;
      case 'codes':
        return 2;
      case 'words-recovered':
        return localEnteredFinalMessage ? 3 : 2;
      case 'final-message':
      case 'message-deciphered':
      case 'searching-clock':
        return 3;
      default:
        return 4;
    }
  })();

  const handleTileClickForSwap = (idx: number) => {
    if (
      isFinalMessageLockedWaiting ||
      !isScribe ||
      ch4.finalMessageStatus === 'submitted' ||
      ch4.finalMessageStatus === 'correct'
    ) {
      return;
    }
    if (selectedSwapTile === null) {
      setSelectedSwapTile(idx);
      return;
    }
    if (selectedSwapTile !== idx) {
      swapChapter4WordTiles(selectedSwapTile, idx);
    }
    setSelectedSwapTile(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-14">
      <ArchiveProgressBar />

      {/* Chapter Header */}
      <div className="text-center mb-6 sm:mb-8">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/85 mb-2 sm:mb-3">
          THE CHAPTERED ARCHIVE · 22:45 · CHAPTER IV
        </p>
        <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-3 sm:mb-4">
          THE FINAL CIPHER
        </h1>
      </div>

      <KeyFiligreeDivider className="max-w-lg mx-auto mb-8" />

      {/* Stage Strip (after intro) */}
      {ch4.stage !== 'intro' && (
        <>
          <InvestigationBriefCard
            briefId="chapter4"
            collapsible
            defaultOpen={false}
            className="mb-6"
          />

          <div className="archival-card px-4 py-3 mb-8 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            {[
              { idx: 1, label: 'Stage I · Restore Dossiers' },
              { idx: 2, label: 'Stage II · Archivist’s Index' },
              { idx: 3, label: 'Stage III · Final Instruction' },
              { idx: 4, label: 'Finale · The Final Record' },
            ].map((step) => {
              const active = stageStepIndex === step.idx;
              const done = stageStepIndex > step.idx;
              return (
                <div
                  key={step.idx}
                  className={`px-2.5 py-2 border text-[11px] uppercase tracking-[0.14em] ${
                    active
                      ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4] font-medium'
                      : done
                        ? 'border-[#C9A86A]/35 text-[#DFCA9B]'
                        : 'border-[#C9A86A]/15 text-[#BFB49C]/50'
                  }`}
                >
                  {step.label}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* CHAPTER INTRODUCTION (§6) */}
      {ch4.stage === 'intro' &&
        (() => {
          const openedMap = ch4.catalogueOpenedByGuest || {};
          const localOpened = Boolean(openedMap[localGuestId]);
          const openedCount = effectiveGuestIds.filter((gid) => Boolean(openedMap[gid])).length;

          return (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="archival-folio-ornate relative p-5 sm:p-12 text-center"
            >
              <CornerFiligree position="top-left" className="absolute top-3 left-3" />
              <CornerFiligree position="top-right" className="absolute top-3 right-3" />
              <CornerFiligree position="bottom-left" className="absolute bottom-3 left-3" />
              <CornerFiligree position="bottom-right" className="absolute bottom-3 right-3" />

              <WaxSealEmblem label="IV" className="mb-6" />

              <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-6">
                CHAPTER IV — THE FINAL CIPHER
              </h2>

              <div className="max-w-2xl mx-auto space-y-4 text-base sm:text-lg leading-relaxed text-[#EDE3CE]/92 font-body mb-9">
                <p>The Archive has preserved four works.</p>
                <p>
                  Their characters have spoken. Their stories have been examined. Their fragments
                  have been restored.
                </p>
                <p>Yet something remains concealed.</p>
                <p>The final record was never written in one place.</p>
                <p>
                  It was scattered across four volumes, hidden in their pages and waiting to be
                  found.
                </p>
                <p>The Archive now grants you access to its oldest catalogue.</p>
                <p className="italic text-[#DFCA9B]">Read carefully. Look beyond the obvious.</p>
                <p className="font-display text-xl text-[#F2E4C4]">
                  The final truth belongs to those who know where to search.
                </p>
              </div>

              <InvestigationBriefCard briefId="chapter4" className="mb-6 text-left" />

              <HootsworthCompanionCard
                mood="thinking"
                line={owlDialogue.chapter4Intro}
                compact
                className="mb-7 text-left"
              />

              <div className="max-w-xl mx-auto border border-[#C9A86A]/35 bg-[#0A1A13] p-4 mb-7 space-y-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
                  Catalogue Access ({openedCount}/{effectiveGuestIds.length} Ready)
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {effectiveGuestIds.map((gid) => {
                    const name = state.guestProfiles?.[gid]?.name || 'Investigator';
                    const ready = Boolean(openedMap[gid]);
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
                  Every investigator must open the Lost Catalogue on their own device before the
                  dossiers unseal.
                </p>
              </div>

              <button
                type="button"
                disabled={localOpened}
                onClick={() => openLostCatalogue(false)}
                className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] disabled:opacity-65 disabled:cursor-default transition-colors"
              >
                <ScrollText className="w-4 h-4" strokeWidth={1.2} />
                <span>
                  {localOpened
                    ? `Catalogue Opened · Waiting for Others (${openedCount}/${effectiveGuestIds.length})`
                    : 'OPEN THE LOST CATALOGUE'}
                </span>
              </button>
            </motion.section>
          );
        })()}

      {/* STAGE I (PART 1): THE LOST CATALOGUE (§7) */}
      {ch4.stage === 'catalogue' && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="archival-folio-ornate p-4 sm:p-10">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#C9A86A]/85 mb-2">
                Stage I · Restore the Dossiers
              </p>
              <h2 className="text-3xl font-display font-semibold text-[#F2E4C4] mb-3">
                THE SEALED ARCHIVAL DOSSIERS
              </h2>
              <p className="text-sm sm:text-base text-[#BFB49C] leading-relaxed">
                Four sealed archival folders bear four literary emblems. Examine each dossier’s
                fragments carefully and restore every folder to the volume it belongs to.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
              {resolved.chapter4CatalogueRecords.map((rec) => {
                const selectedBook = localCatalogueSelections[rec.symbolId] || '';
                const lockedSubmission =
                  localCatalogueStatus === 'submitted' || localCatalogueStatus === 'correct';

                return (
                  <div
                    key={rec.id}
                    className="archival-parchment-sheet relative p-6 flex flex-col justify-between"
                  >
                    <CornerFiligree position="top-left" className="absolute top-2 left-2 opacity-60" />
                    <CornerFiligree position="top-right" className="absolute top-2 right-2 opacity-60" />

                    <div>
                      <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-[#8A6C34]/30">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21]">
                            {rec.recordLabel}
                          </p>
                          <h3 className="text-2xl font-display font-semibold text-[#241B14] mt-1">
                            {rec.symbolTitle}
                          </h3>
                        </div>
                        <CipherSymbolIcon
                          symbol={rec.symbolId}
                          symbolOverride={resolved.symbolOverrideBySlot[rec.symbolId]}
                          variant="dark-on-ivory"
                          className="w-14 h-14 shrink-0"
                        />
                      </div>

                      <ul className="space-y-2 text-sm sm:text-base text-[#2E241C] mb-6 leading-relaxed">
                        {rec.clues.map((line, i) => (
                          <li key={i} className="flex items-baseline gap-2.5">
                            <span className="text-[#6B1B21] text-xs" aria-hidden="true">
                              ◆
                            </span>
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-[#8A6C34]/25">
                      <label
                        htmlFor={`catalogue-select-${rec.symbolId}`}
                        className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A4A3A] mb-2"
                      >
                        Assigned Literary Work
                      </label>
                      <select
                        id={`catalogue-select-${rec.symbolId}`}
                        disabled={lockedSubmission}
                        value={selectedBook}
                        onChange={(e) => setChapter4CatalogueSelection(rec.symbolId, e.target.value)}
                        className="w-full bg-[#FBF7EE] border border-[#8A6C34]/50 px-3.5 py-2.5 text-sm text-[#241B14] font-serif focus:outline-none focus:border-[#6B1B21] disabled:opacity-65"
                      >
                        <option value="">— Select matching volume —</option>
                        {resolved.chapter4BookOptions.map((opt) => (
                          <option key={opt.id} value={opt.title}>
                            {opt.title} — {opt.author}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>

            {localCatalogueStatus === 'incorrect' && (
              <div
                role="alert"
                className="mb-6 border border-red-400/45 bg-[#461616]/75 px-6 py-4 text-center"
              >
                <p className="font-display text-xl font-semibold tracking-[0.06em] text-[#F7DFDF] mb-1">
                  THE CATALOGUE REMAINS INCOMPLETE.
                </p>
                <p className="text-sm text-[#E8C5C5]">
                  Some entries have been misplaced. Examine the records again.
                </p>
              </div>
            )}

            {localCatalogueStatus === 'correct' ? (
              <div className="border border-[#C9A86A]/45 bg-[#12291E] px-6 py-5 text-center space-y-1.5">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#DFCA9B]">
                  Your Dossiers Are Restored ·{' '}
                  {formatApprovalLabel(
                    state,
                    ch4.catalogueApprovedByByGuest?.[localGuestId] || ch4.catalogueApprovedBy
                  )}{' '}
                  ({catalogueSolvedGuestsCount}/{effectiveGuestIds.length} Complete)
                </p>
                <p className="text-xs sm:text-sm text-[#BFB49C]">
                  Awaiting fellow investigators before advancing to Publication Order:{' '}
                  {pendingCatalogueNames.join(', ')}.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <button
                  type="button"
                  disabled={!allCatalogueMatched}
                  onClick={submitChapter4Catalogue}
                  className="px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors disabled:opacity-40"
                >
                  Submit My Dossiers ({catalogueSolvedGuestsCount}/{effectiveGuestIds.length}{' '}
                  Restored)
                </button>
                {!allCatalogueMatched && (
                  <p className="text-xs text-[#BFB49C]/75">
                    Assign all four symbols to a literary work before submitting.
                  </p>
                )}
              </div>
            )}
          </div>
        </motion.section>
      )}

      {/* STAGE I-A CONCLUSION: CATALOGUE RESTORED */}
      {showCatalogueRestored && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="archival-folio-ornate p-8 sm:p-12 text-center space-y-6"
        >
          <WaxSealEmblem label="I" className="mb-2" />
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A]">
            Stage I · Catalogue Verified · {formatApprovalLabel(state, ch4.catalogueApprovedBy)}
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4]">
            THE CATALOGUE HAS BEEN RESTORED.
          </h2>
          <div className="space-y-1.5 text-base sm:text-lg font-display italic text-[#DFCA9B] max-w-xl mx-auto">
            <p>Four symbols. Four volumes. Four dates.</p>
            <p>The Archive has preserved more than the titles of these works.</p>
            <p>It has preserved their order.</p>
          </div>

          <DiscoveryRecordCard
            briefId="chapter4"
            badgeLabel="Stage I Discovery · Archival Dossiers Matched"
            headingOverride="FOUR EMBLEMS RESTORED TO THEIR VOLUMES"
            summaryOverride="Every archival symbol has been matched to its volume across the four core works. Next, restore the volumes into their original chronological publication order."
            className="max-w-2xl mx-auto"
          />

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={() => continueToChronology(false)}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
            >
              <span>CONTINUE TO PUBLICATION ORDER</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
            </button>
            <p className="font-mono text-[11px] text-[#BFB49C]">
              Each investigator continues individually ({enteredChronologyCount}/
              {effectiveGuestIds.length} ready). All players must enter before solving begins.
            </p>
          </div>
        </motion.section>
      )}

      {/* STAGE I (PART 2): PUBLICATION ORDER PUZZLE (§7) */}
      {showChronology && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {isChronologyLockedWaiting && (
            <div className="border border-amber-400/50 bg-[#0A1A13] p-5 text-center space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#DFCA9B] flex items-center justify-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[#C9A86A]" />
                <span>
                  Waiting for All Investigators to Enter Publication Order ({enteredChronologyCount}
                  /{effectiveGuestIds.length} Ready)
                </span>
              </p>
              <p className="text-xs sm:text-sm text-[#BFB49C] max-w-xl mx-auto">
                Every investigator must finish reading the Catalogue conclusion on their own device
                before anyone can arrange the volumes. Still reading:{' '}
                {pendingChronologyEntryNames.join(', ')}.
              </p>
            </div>
          )}

          {/* Catalogue Restored Proclamation */}
          <div className="archival-folio p-6 sm:p-8 text-center">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#C9A86A] mb-2">
              Stage I · Catalogue Verified · {formatApprovalLabel(state, ch4.catalogueApprovedBy)}
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-4">
              THE CATALOGUE HAS BEEN RESTORED.
            </h2>
            <div className="space-y-1.5 text-base font-display italic text-[#DFCA9B] max-w-xl mx-auto">
              <p>Four symbols. Four volumes. Four dates.</p>
              <p>The Archive has preserved more than the titles of these works.</p>
              <p>It has preserved their order.</p>
            </div>
          </div>

          {/* Publication Order Cards */}
          <div className="archival-folio-ornate p-4 sm:p-10">
            <div className="mb-6">
              <h3 className="text-2xl font-display font-semibold text-[#F2E4C4] mb-1.5">
                Publication Order Puzzle
              </h3>
              <p className="text-sm text-[#BFB49C]">
                Arrange the four literary works by their original publication year, from earliest
                (top) to latest (bottom).
              </p>
            </div>

            <div className="space-y-3 mb-8">
              {localChronologyOrder.map((bookId, idx) => {
                const bookMeta = resolved.chapter4BookOptions.find((b) => b.id === bookId);
                const matchedSym = SYMBOL_ORDER.find(
                  (sym) => ch4.codeConfigs[sym].bookId === bookId
                );
                const locked =
                  isChronologyLockedWaiting ||
                  localChronologyStatus === 'submitted' ||
                  localChronologyStatus === 'correct';

                return (
                  <div
                    key={bookId}
                    className="archival-card p-4 sm:p-5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-mono text-sm text-[#C9A86A] tabular-nums w-8 shrink-0">
                        0{idx + 1}.
                      </span>
                      {matchedSym && (
                        <CipherSymbolIcon
                          symbol={matchedSym}
                          symbolOverride={resolved.symbolOverrideBySlot[matchedSym]}
                          className="w-10 h-10 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-display text-lg sm:text-xl font-semibold text-[#F2E4C4] truncate">
                          {matchedSym ? ch4.codeConfigs[matchedSym].bookTitle : bookMeta?.title}
                        </p>
                        <p className="text-xs text-[#BFB49C]">{bookMeta?.author}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0 || locked}
                        onClick={() => moveChapter4ChronologyBook(idx, -1)}
                        aria-label={`Move ${bookMeta?.title || 'volume'} earlier`}
                        className="p-2 border border-[#C9A86A]/30 text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-25"
                      >
                        <ArrowUp className="w-4 h-4" strokeWidth={1.15} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === localChronologyOrder.length - 1 || locked}
                        onClick={() => moveChapter4ChronologyBook(idx, 1)}
                        aria-label={`Move ${bookMeta?.title || 'volume'} later`}
                        className="p-2 border border-[#C9A86A]/30 text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-25"
                      >
                        <ArrowDown className="w-4 h-4" strokeWidth={1.15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reference reminder of dates from the Catalogue */}
            <details className="archival-card p-4 mb-6">
              <summary className="cursor-pointer text-xs uppercase tracking-[0.16em] text-[#C9A86A]">
                Inspect Catalogue Records (Original Publication Dates)
              </summary>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 text-xs text-[#EDE3CE]/85">
                {resolved.chapter4CatalogueRecords.map((r) => (
                  <div key={r.id} className="border border-[#C9A86A]/20 p-3">
                    <p className="font-mono text-[10px] text-[#C9A86A] mb-1">{r.recordLabel}</p>
                    <p>{r.clues.join(' ')}</p>
                  </div>
                ))}
              </div>
            </details>

            {localChronologyStatus === 'incorrect' && (
              <div
                role="alert"
                className="mb-6 border border-red-400/45 bg-[#461616]/75 px-6 py-4 text-center"
              >
                <p className="font-display text-xl font-semibold tracking-[0.06em] text-[#F7DFDF] mb-1">
                  THE CHRONOLOGY REMAINS UNSETTLED.
                </p>
                <p className="text-sm text-[#E8C5C5]">
                  One or more volumes are out of publication order. Consult the catalogue dates and
                  try again.
                </p>
              </div>
            )}

            {localChronologyStatus === 'correct' ? (
              <div className="border border-[#C9A86A]/45 bg-[#12291E] px-6 py-5 text-center space-y-1.5">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#DFCA9B]">
                  Your Chronology Is Verified ·{' '}
                  {formatApprovalLabel(
                    state,
                    ch4.chronologyApprovedByByGuest?.[localGuestId] || ch4.chronologyApprovedBy
                  )}{' '}
                  ({chronologySolvedGuestsCount}/{effectiveGuestIds.length} Complete)
                </p>
                <p className="text-xs sm:text-sm text-[#BFB49C]">
                  Awaiting fellow investigators before opening The Archivist’s Index:{' '}
                  {pendingChronologyNames.join(', ')}.
                </p>
              </div>
            ) : (
              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={isChronologyLockedWaiting}
                  onClick={submitChapter4Chronology}
                  className="px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors disabled:opacity-40"
                >
                  {isChronologyLockedWaiting
                    ? `Waiting for Table (${enteredChronologyCount}/${effectiveGuestIds.length})`
                    : `Submit Publication Order (${chronologySolvedGuestsCount}/${effectiveGuestIds.length} Solved)`}
                </button>
              </div>
            )}
          </div>
        </motion.section>
      )}

      {/* STAGE I COMPLETE: THE CHRONOLOGY IS RESTORED (§7) */}
      {showChronologyRestored && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="archival-folio-ornate p-8 sm:p-12 text-center"
        >
          <WaxSealEmblem label="I" className="mb-6" />
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
            Stage I Complete · {formatApprovalLabel(state, ch4.chronologyApprovedBy)}
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-6">
            THE CHRONOLOGY IS RESTORED
          </h2>

          <div className="max-w-xl mx-auto space-y-3 text-base sm:text-lg font-display italic text-[#DFCA9B] mb-7">
            <p>An order has emerged.</p>
            <p>But a date is not a destination.</p>
            <p>The Archive has one final use for these volumes.</p>
          </div>

          <DiscoveryRecordCard
            briefId="chapter4"
            badgeLabel="Stage I Discovery · Publication Order"
            headingOverride="CHRONOLOGICAL SEQUENCE RESTORED"
            summaryOverride={
              resolved.isClassicPreset
                ? "Romeo and Juliet (1597) → Frankenstein (1818) → Alice's Adventures in Wonderland (1865) → The Great Gatsby (1925)."
                : `${resolved.chapter4ChronologyOrderBookIds
                    .map((bid) => {
                      const opt = resolved.chapter4BookOptions.find((b) => b.id === bid);
                      return opt?.title || bid;
                    })
                    .join(' → ')}.`
            }
            className="max-w-2xl mx-auto mb-8"
          />

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => continueToBookCodes(false)}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
            >
              <span>ENTER THE ARCHIVIST’S INDEX</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
            </button>
            <p className="font-mono text-[11px] text-[#BFB49C]">
              Each investigator enters The Archivist’s Index individually on their own device (
              {enteredIndexCount}/{effectiveGuestIds.length} entered).
            </p>
          </div>
        </motion.section>
      )}

      {/* STAGE II-C: CLEAN WORDS RECOVERED VIEW (Hides Rule/Riddles/Inputs) */}
      {showWordsRecovered && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="archival-folio-ornate p-7 sm:p-11 text-center border-[#C9A86A] space-y-6"
        >
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#C9A86A]">
            The Archivist’s Index Complete
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4]">
            FOUR WORDS HAVE BEEN RECOVERED
          </h2>
          <div className="max-w-lg mx-auto space-y-2 text-base font-display italic text-[#DFCA9B]">
            <p>Each dossier surrendered its coordinate. Each volume yielded its word.</p>
            <p>
              Now assemble the four recovered words into a clear four-word instruction to uncover
              where the final envelope is hidden.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 py-2">
            {SYMBOL_ORDER.map((sym) => {
              const word = ch4.wordSubmissions[sym].enteredWord.trim().toUpperCase();
              const cfg = ch4.codeConfigs[sym];
              return (
                <div
                  key={sym}
                  className="archival-parchment-sheet px-5 py-3 flex items-center gap-3 min-w-[145px]"
                >
                  <CipherSymbolIcon
                    symbol={sym}
                    symbolOverride={resolved.symbolOverrideBySlot[sym]}
                    variant="dark-on-ivory"
                    className="w-8 h-8 shrink-0"
                  />
                  <div className="text-left">
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6B1B21]">
                      {cfg.dossierTitle}
                    </p>
                    <p className="font-display text-xl font-semibold tracking-[0.1em] text-[#241B14]">
                      {word || '—'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <DiscoveryRecordCard
            briefId="chapter4"
            badgeLabel="Stage II Discovery · Reference Codex & Physical Volumes"
            headingOverride="FOUR CODE WORDS RECOVERED"
            summaryOverride="The Archivist’s indexing rule and twelve literary riddles yielded four coordinates across the Reference Codex and physical editions. Arrange the four recovered words into a coherent instruction."
            className="max-w-2xl mx-auto"
          />

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => proceedToFinalMessage(false)}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
            >
              <span>ARRANGE THE FINAL MESSAGE</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
            </button>
            <p className="font-mono text-[11px] text-[#BFB49C]">
              Each investigator enters The Final Instruction individually ({enteredFinalMessageCount}/
              {effectiveGuestIds.length} ready). All players must enter before arranging begins.
            </p>
          </div>
        </motion.section>
      )}

      {/* STAGE II: THE ARCHIVIST'S INDEX (Rule + 12 Riddles + Coordinates + Physical Words) */}
      {showArchivistIndex && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {isIndexLockedWaiting && (
            <div className="border border-amber-400/50 bg-[#0A1A13] p-5 text-center space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#DFCA9B] flex items-center justify-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[#C9A86A]" />
                <span>
                  Waiting for All Investigators to Enter The Archivist’s Index ({enteredIndexCount}/
                  {effectiveGuestIds.length} Ready)
                </span>
              </p>
              <p className="text-xs sm:text-sm text-[#BFB49C] max-w-xl mx-auto">
                Every investigator must finish reading Stage I’s conclusion and enter The Archivist’s
                Index on their own device before solving begins. Still reading:{' '}
                {pendingIndexEntryNames.join(', ')}.
              </p>
            </div>
          )}

          {/* Overview Folio — Zero spoilers about Page/Line/Word before Rule is solved */}
          <div className="archival-folio-ornate relative p-6 sm:p-10 text-center">
            <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-60" />
            <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-60" />
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#C9A86A] mb-2">
              Stage II · Concealed Library System
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-3">
              THE ARCHIVIST’S INDEX
            </h2>
            <p className="text-sm sm:text-base text-[#BFB49C] max-w-2xl mx-auto leading-relaxed">
              The Archive no longer yields its book codes openly. First assemble the four scattered
              indexing fragments to uncover how coordinates are read, solve all twelve literary
              riddles to construct each dossier’s coordinate,{' '}
              {isAppOnly
                ? 'and search the Reference Codex volumes for four hidden words.'
                : 'and search the physical volumes for four hidden words.'}
            </p>
          </div>

          {!ch4.codesUnlockedByHost && !isAppOnly ? (
            <div className="archival-folio p-8 sm:p-10 text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-[#C9A86A]/40 bg-[#07130E] mb-4">
                <Lock className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.15} />
              </div>
              <h3 className="text-2xl font-display font-semibold text-[#F2E4C4] mb-2">
                THE ARCHIVIST’S INDEX IS SEALED
              </h3>
              <p className="text-sm text-[#BFB49C] max-w-md mx-auto">
                Distribute the four physical dossiers, twelve riddle cards, and indexing slips at
                the table. The Host will unseal the digital index workspace when your table is ready.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* PART A: THE ARCHIVIST'S RULE (Stage 3) */}
              <div className="archival-parchment-sheet relative p-4 sm:p-9">
                <CornerFiligree position="top-left" className="absolute top-2.5 left-2.5 opacity-60" />
                <CornerFiligree position="top-right" className="absolute top-2.5 right-2.5 opacity-60" />

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 mb-6 border-b border-[#8A6C34]/35">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B1B21] mb-1">
                      Part I · Recover the Indexing Instruction
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-display font-semibold text-[#241B14]">
                      THE ARCHIVIST’S RULE
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A4A3A]">
                    {ch4.ruleStatus === 'correct'
                      ? `System Unsealed · ${formatApprovalLabel(state, ch4.ruleApprovedBy)}`
                      : localRuleStatus === 'correct'
                        ? `Your Rule Assembled · ${formatApprovalLabel(
                            state,
                            ch4.ruleApprovedByByGuest?.[localGuestId] || ch4.ruleApprovedBy
                          )} (${ruleSolvedGuestsCount}/${effectiveGuestIds.length})`
                        : localRuleStatus === 'submitted'
                          ? 'Awaiting Archivist Approval'
                          : `Assemble 4 Fragments (${ruleSolvedGuestsCount}/${effectiveGuestIds.length} Solved)`}
                  </span>
                </div>

                {ch4.ruleStatus === 'correct' ? (
                  <div className="space-y-5">
                    <div className="bg-[#FBF6EA] border border-[#8A6C34]/45 p-5 sm:p-6 space-y-2 text-sm sm:text-base text-[#241B14]">
                      {resolved.chapter4RuleOrderSymbols.map((sym, idx) => (
                        <p key={sym} className="leading-relaxed">
                          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B1B21] mr-2">
                            0{idx + 1}.
                          </span>
                          {ch4.codeConfigs[sym].ruleFragmentText}
                        </p>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                      <div className="bg-[#EFE3CC] border border-[#8A6C34]/45 px-4 py-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21]">
                          First Number
                        </p>
                        <p className="font-display text-xl font-semibold text-[#241B14] mt-0.5">
                          Archive Page
                        </p>
                      </div>
                      <div className="bg-[#EFE3CC] border border-[#8A6C34]/45 px-4 py-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21]">
                          Second Number
                        </p>
                        <p className="font-display text-xl font-semibold text-[#241B14] mt-0.5">
                          Numbered Line
                        </p>
                      </div>
                      <div className="bg-[#EFE3CC] border border-[#8A6C34]/45 px-4 py-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21]">
                          Third Number
                        </p>
                        <p className="font-display text-xl font-semibold text-[#241B14] mt-0.5">
                          Word Position
                        </p>
                      </div>
                    </div>
                  </div>
                ) : localRuleStatus === 'correct' ? (
                  <div className="border border-[#8A6C34]/50 bg-[#EFE3CC] px-6 py-5 text-center space-y-2">
                    <p className="font-display text-xl font-semibold text-[#241B14]">
                      YOUR INDEXING RULE IS ASSEMBLED
                    </p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B1B21]">
                      {formatApprovalLabel(
                        state,
                        ch4.ruleApprovedByByGuest?.[localGuestId] || ch4.ruleApprovedBy
                      )}
                    </p>
                    <p className="text-xs sm:text-sm text-[#3D3126]">
                      {ruleSolvedGuestsCount} of {effectiveGuestIds.length} investigators have
                      solved The Archivist’s Rule. Waiting for {pendingRuleNames.join(', ')} before
                      unsealing the coordinate key for the table.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <p className="text-sm text-[#3D3126] leading-relaxed">
                      Each archival dossier contained one torn indexing slip. Arrange the four
                      fragments from top to bottom so they form a coherent rule explaining how
                      three-number references unlock the physical books. Every investigator must
                      assemble their own rule before the coordinate system unseals.
                    </p>

                    <div className="space-y-2.5">
                      {localRuleOrder.map((sym, idx) => {
                        const cfg = ch4.codeConfigs[sym];
                        const isSelected = selectedRuleSwap === idx;
                        const locked = localRuleStatus === 'submitted' || isIndexLockedWaiting;

                        return (
                          <div
                            key={sym}
                            className={`bg-[#FBF7EE] border p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-colors ${
                              isSelected ? 'border-[#6B1B21] ring-1 ring-[#6B1B21]' : 'border-[#8A6C34]/45'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={locked}
                              onClick={() => {
                                if (locked) return;
                                if (selectedRuleSwap === null) {
                                  setSelectedRuleSwap(idx);
                                } else {
                                  if (selectedRuleSwap !== idx) {
                                    swapChapter4RuleFragments(selectedRuleSwap, idx);
                                  }
                                  setSelectedRuleSwap(null);
                                }
                              }}
                              className="flex items-start gap-3 text-left flex-1 min-w-0 focus:outline-none"
                            >
                              <span className="font-mono text-xs text-[#6B1B21] tabular-nums pt-0.5 shrink-0">
                                0{idx + 1}.
                              </span>
                              <CipherSymbolIcon
                                symbol={sym}
                                symbolOverride={resolved.symbolOverrideBySlot[sym]}
                                variant="dark-on-ivory"
                                className="w-8 h-8 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A4A3A]">
                                  From {cfg.dossierTitle}
                                </p>
                                <p className="text-sm sm:text-base text-[#241B14] leading-snug mt-0.5">
                                  “{cfg.ruleFragmentText}”
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0 || locked}
                                onClick={() => {
                                  setSelectedRuleSwap(null);
                                  moveChapter4RuleFragment(idx, -1);
                                }}
                                aria-label="Move fragment up"
                                className="p-1.5 border border-[#8A6C34]/45 text-[#241B14] hover:bg-[#E5D5B8] disabled:opacity-25"
                              >
                                <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.2} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === localRuleOrder.length - 1 || locked}
                                onClick={() => {
                                  setSelectedRuleSwap(null);
                                  moveChapter4RuleFragment(idx, 1);
                                }}
                                aria-label="Move fragment down"
                                className="p-1.5 border border-[#8A6C34]/45 text-[#241B14] hover:bg-[#E5D5B8] disabled:opacity-25"
                              >
                                <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.2} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {localRuleStatus === 'incorrect' && (
                      <div
                        role="alert"
                        className="border border-[#6B1B21]/50 bg-[#6B1B21]/10 px-5 py-3.5 text-center"
                      >
                        <p className="font-display text-lg font-semibold text-[#6B1B21]">
                          THE RULE REMAINS FRAGMENTED.
                        </p>
                        <p className="text-xs sm:text-sm text-[#3D3126]">
                          Read how each sentence introduces or builds upon the previous step and arrange
                          them again.
                        </p>
                      </div>
                    )}

                    {localRuleStatus === 'submitted' ? (
                      <div className="border border-[#8A6C34]/50 bg-[#EFE3CC] px-5 py-3.5 text-center">
                        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6B1B21]">
                          Assembled Rule Submitted · Awaiting Archivist Approval
                        </p>
                      </div>
                    ) : (
                      <div className="flex justify-center">
                        <button
                          type="button"
                          disabled={isIndexLockedWaiting}
                          onClick={submitChapter4Rule}
                          className="px-7 py-3 bg-[#6B1B21] text-[#F7EFE0] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#521419] transition-colors disabled:opacity-40"
                        >
                          {isIndexLockedWaiting
                            ? `Waiting for Table (${enteredIndexCount}/${effectiveGuestIds.length})`
                            : `Submit My Rule (${ruleSolvedGuestsCount}/${effectiveGuestIds.length} Assembled)`}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Single Scribe Control Bar for Collaborative Stage II-B Inputs */}
              <div className="archival-card px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-[#EDE3CE]">
                  <Feather className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.2} />
                  <span>
                    {isIndexLockedWaiting
                      ? `Controls locked until all investigators enter The Archivist’s Index (${enteredIndexCount}/${effectiveGuestIds.length} ready).`
                      : !activeScribeId
                        ? 'Shared Scribe Slot Open — first player to type or claim below becomes the active Scribe for riddles and words.'
                        : isScribe
                          ? 'Active Scribe: You — your riddle and word entries sync live across the table.'
                          : `Active Scribe: ${activeScribeDisplay} (read-only view while they type)`}
                  </span>
                </div>
                {(!activeScribeId || !isScribe) && (
                  <button
                    type="button"
                    disabled={isIndexLockedWaiting}
                    onClick={() => claimChapter4Scribe()}
                    className="px-4 py-1.5 border border-[#C9A86A] text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-35"
                  >
                    {activeScribeId ? 'Take Over Typing' : 'Become Scribe'}
                  </button>
                )}
              </div>

              {/* PART B: THE FOUR DOSSIERS & TWELVE NUMERICAL RIDDLES */}
              <div className="archival-folio-ornate p-4 sm:p-9 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#C9A86A]/20">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
                      Part II · Twelve Numerical Riddles
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]">
                      THE FOUR ARCHIVAL DOSSIERS
                    </h3>
                  </div>
                  <p className="text-xs text-[#BFB49C]">
                    Consult the volumes in the Archive Reader or on your table
                  </p>
                </div>

                {/* Dossier Selector Tabs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {SYMBOL_ORDER.map((sym, idx) => {
                    const cfg = ch4.codeConfigs[sym];
                    const rSubs = ch4.riddleSubmissions[sym];
                    const solvedCount = rSubs.filter((r) => r.status === 'correct').length;
                    const wordApproved = ch4.wordSubmissions[sym].status === 'correct';
                    const isActive = activeDossier === sym;

                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => setActiveDossier(sym)}
                        className={`p-3 border text-left transition-colors ${
                          isActive
                            ? 'border-[#C9A86A] bg-[#163326]'
                            : 'border-[#C9A86A]/25 bg-[#07130E]/85 hover:border-[#C9A86A]/55'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                            Dossier 0{idx + 1}
                          </span>
                          <CipherSymbolIcon
                            symbol={sym}
                            symbolOverride={resolved.symbolOverrideBySlot[sym]}
                            className="w-6 h-6 shrink-0"
                          />
                        </div>
                        <p className="font-display text-base font-semibold text-[#F2E4C4] truncate">
                          {cfg.dossierTitle}
                        </p>
                        <p className="text-[11px] text-[#BFB49C] truncate">{cfg.bookTitle}</p>
                        <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#DFCA9B] tabular-nums">
                          {solvedCount}/3 Numbers · {wordApproved ? 'Word ✓' : 'Word Pending'}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Active Dossier Workspace */}
                {(() => {
                  const cfg = ch4.codeConfigs[activeDossier];
                  const rSubs = ch4.riddleSubmissions[activeDossier];
                  const all3RiddlesSolved = rSubs.every((r) => r.status === 'correct');
                  const ruleSolved = ch4.ruleStatus === 'correct';
                  const coordinateConstructed = all3RiddlesSolved && ruleSolved;
                  const wordSub = ch4.wordSubmissions[activeDossier];
                  const isWordApproved = wordSub.status === 'correct';
                  const isWordSubmitted = !isAppOnly && wordSub.status === 'submitted';

                  return (
                    <div className="archival-card p-5 sm:p-7 space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#C9A86A]/20">
                        <div className="flex items-center gap-3.5">
                          <CipherSymbolIcon
                            symbol={activeDossier}
                            symbolOverride={resolved.symbolOverrideBySlot[activeDossier]}
                            className="w-12 h-12 shrink-0"
                          />
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
                              {cfg.dossierTitle} · Literary Identity
                            </p>
                            <h4 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                              {cfg.bookTitle}
                            </h4>
                            <p className="text-xs text-[#BFB49C]">{cfg.editionLabel}</p>
                          </div>
                        </div>

                        <div className="flex flex-col sm:items-end gap-2 shrink-0">
                          <div className="border border-[#C9A86A]/35 bg-[#07130E] px-4 py-2.5 text-center sm:text-right">
                            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#BFB49C]/80">
                              {coordinateConstructed
                                ? 'Constructed Coordinate (Codex & Physical)'
                                : 'Recovered Index'}
                            </p>
                            <p className="font-mono text-sm sm:text-base text-[#DFCA9B] tabular-nums mt-0.5">
                              {coordinateConstructed
                                ? `Codex P.${cfg.digitalPage || cfg.archivePage} · L.${cfg.digitalLine || cfg.line} · W.${cfg.digitalWord || cfg.word}`
                                : rSubs
                                    .map((r) =>
                                      r.status === 'correct' ? r.enteredValue.trim() : '?'
                                    )
                                    .join(' — ')}
                            </p>
                            {coordinateConstructed && (
                              <p className="font-mono text-[10px] text-[#BFB49C]/75 tabular-nums mt-0.5">
                                Physical Shelf: P.{cfg.archivePage} · L.{cfg.line} · W.{cfg.word}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setReaderConfig({
                                bookId: cfg.bookId,
                                mode: 'codex',
                                pageNumber: coordinateConstructed ? cfg.digitalPage || 1 : 1,
                              })
                            }
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] transition-colors"
                          >
                            <BookOpen className="w-3.5 h-3.5" strokeWidth={1.2} />
                            <span>
                              {coordinateConstructed && cfg.digitalPage
                                ? `Open Codex Page ${cfg.digitalPage}`
                                : 'Open Volume in Reference Codex'}
                            </span>
                          </button>
                        </div>
                      </div>

                      {cfg.locationHint && (
                        <div className="border border-[#C9A86A]/25 bg-[#07130E]/75 px-4 py-3 text-xs sm:text-sm text-[#EDE3CE]/90 leading-relaxed">
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] block mb-1">
                            Archivist Passage Cue
                          </span>
                          {cfg.locationHint}
                        </div>
                      )}

                      {/* Three Numerical Riddles */}
                      <div className="space-y-4">
                        {cfg.riddles.map((riddle, rIdx) => {
                          const idx = rIdx as 0 | 1 | 2;
                          const sub = rSubs[idx];
                          const isCorrect = sub.status === 'correct';
                          const isPending = !isAppOnly && sub.status === 'submitted';
                          const isWrong = sub.status === 'incorrect';

                          const numLabel =
                            idx === 0 ? 'Number I' : idx === 1 ? 'Number II' : 'Number III';
                          const roleSuffix = ruleSolved
                            ? idx === 0
                              ? ' · Archive Page'
                              : idx === 1
                                ? ' · Numbered Line'
                                : ' · Word Position'
                            : '';

                          return (
                            <div
                              key={riddle.id}
                              className={`border p-4 sm:p-5 transition-colors ${
                                isCorrect
                                  ? 'border-[#C9A86A]/65 bg-[#122B20]'
                                  : 'border-[#C9A86A]/25 bg-[#07130E]/90'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
                                  {numLabel}
                                  {roleSuffix}
                                </p>
                                <span
                                  className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                                    isCorrect
                                      ? 'text-emerald-300'
                                      : isPending
                                        ? 'text-[#DFCA9B]'
                                        : isWrong
                                          ? 'text-red-300'
                                          : 'text-[#BFB49C]/65'
                                  }`}
                                >
                                  {isCorrect
                                    ? `${formatApprovalLabel(state, sub.approvedBy)} (${sub.enteredValue})`
                                    : isPending
                                      ? 'Awaiting Verification'
                                      : isWrong
                                        ? 'Not Recognised'
                                        : 'Unsolved'}
                                </span>
                              </div>

                              <p className="text-sm sm:text-base text-[#EDE3CE] leading-relaxed mb-4">
                                {riddle.prompt}
                              </p>

                              {!isCorrect && (
                                <div className="flex flex-col sm:flex-row gap-2.5">
                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    min={1}
                                    disabled={isPending || !isScribe || isIndexLockedWaiting}
                                    value={sub.enteredValue}
                                    onChange={(e) =>
                                      setChapter4RiddleInput(activeDossier, idx, e.target.value)
                                    }
                                    placeholder={
                                      isIndexLockedWaiting
                                        ? 'Waiting for all players to enter...'
                                        : isScribe
                                          ? 'Enter numerical answer'
                                          : `Scribe (${activeScribeDisplay}) typing...`
                                    }
                                    className="flex-1 min-w-0 bg-[#091711] border border-[#C9A86A]/35 px-3.5 py-2 text-sm font-mono tabular-nums text-[#F2E4C4] placeholder:text-[#BFB49C]/35 focus:outline-none focus:border-[#C9A86A] disabled:opacity-65"
                                  />
                                  <button
                                    type="button"
                                    disabled={
                                      !sub.enteredValue.trim() ||
                                      isPending ||
                                      !isScribe ||
                                      isIndexLockedWaiting
                                    }
                                    onClick={() => submitChapter4Riddle(activeDossier, idx)}
                                    className="px-5 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] transition-colors disabled:opacity-35 whitespace-nowrap shrink-0"
                                  >
                                    {isPending ? 'Pending Review' : 'Submit Answer'}
                                  </button>
                                </div>
                              )}

                              {isWrong && (
                                <p className="mt-2.5 text-xs text-red-300">
                                  The Archive rejects this figure. Re-examine {cfg.bookTitle} and
                                  try again.
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Stage 4 & 5 inside Active Dossier */}
                      {coordinateConstructed ? (
                        <div className="archival-parchment-sheet p-5 sm:p-6 space-y-5">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#8A6C34]/35">
                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21]">
                                Stage IV · Coordinate Constructed
                              </p>
                              <h5 className="font-display text-2xl font-semibold text-[#241B14] mt-0.5">
                                {cfg.dossierTitle} — {cfg.bookTitle}
                              </h5>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                              <div className="bg-[#EFE3CC] border border-[#8A6C34]/55 px-3 py-2 text-center">
                                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#6B1B21]">
                                  Reference Codex
                                </p>
                                <p className="font-mono text-sm font-semibold text-[#241B14] tabular-nums mt-0.5">
                                  P.{cfg.digitalPage || cfg.archivePage} · L.{cfg.digitalLine || cfg.line} · W.{cfg.digitalWord || cfg.word}
                                </p>
                              </div>
                              <div className="bg-[#FBF6EA] border border-[#8A6C34]/45 px-3 py-2 text-center">
                                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5A4A3A]">
                                  Physical Copy
                                </p>
                                <p className="font-mono text-sm font-semibold text-[#241B14] tabular-nums mt-0.5">
                                  P.{cfg.archivePage} · L.{cfg.line} · W.{cfg.word}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <p className="text-xs sm:text-sm text-[#3D3126]">
                                {isAppOnly ? (
                                  <>
                                    Open{' '}
                                    <strong>
                                      Reference Codex Page {cfg.digitalPage || cfg.archivePage}
                                    </strong>
                                    , count to{' '}
                                    <strong>
                                      Line {cfg.digitalLine || cfg.line}, Word{' '}
                                      {cfg.digitalWord || cfg.word}
                                    </strong>
                                    , and enter the recovered word below.
                                  </>
                                ) : (
                                  <>
                                    Open{' '}
                                    <strong>
                                      Reference Codex Page {cfg.digitalPage || cfg.archivePage}
                                    </strong>{' '}
                                    (or your physical edition at Page {cfg.archivePage}, Line{' '}
                                    {cfg.line}, Word {cfg.word}), count to{' '}
                                    <strong>
                                      Line {cfg.digitalLine || cfg.line}, Word{' '}
                                      {cfg.digitalWord || cfg.word}
                                    </strong>
                                    , and enter the recovered word below.
                                  </>
                                )}
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  setReaderConfig({
                                    bookId: cfg.bookId,
                                    mode: 'codex',
                                    pageNumber: cfg.digitalPage || 1,
                                  })
                                }
                                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 border border-[#6B1B21] text-[#6B1B21] hover:bg-[#6B1B21] hover:text-[#F7EFE0] text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors whitespace-nowrap shrink-0"
                              >
                                <BookOpen className="w-3.5 h-3.5" strokeWidth={1.2} />
                                <span>Open Codex P.{cfg.digitalPage || cfg.archivePage}</span>
                              </button>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2.5">
                              <input
                                id={`code-word-input-${activeDossier}`}
                                type="text"
                                disabled={
                                  isWordApproved ||
                                  isWordSubmitted ||
                                  !isScribe ||
                                  isIndexLockedWaiting
                                }
                                value={wordSub.enteredWord}
                                onChange={(e) =>
                                  setChapter4SubmittedWord(activeDossier, e.target.value)
                                }
                                placeholder={
                                  isIndexLockedWaiting
                                    ? 'Waiting for all players to enter...'
                                    : isScribe
                                      ? 'Enter word recovered from book'
                                      : `Scribe (${activeScribeDisplay}) typing...`
                                }
                                className="flex-1 min-w-0 bg-[#FBF7EE] border border-[#8A6C34]/55 px-3.5 py-2.5 text-sm uppercase tracking-[0.16em] text-[#241B14] placeholder:text-[#5A4A3A]/45 focus:outline-none focus:border-[#6B1B21] disabled:opacity-70"
                              />
                              {!isWordApproved && (
                                <button
                                  type="button"
                                  disabled={
                                    !wordSub.enteredWord.trim() ||
                                    isWordSubmitted ||
                                    !isScribe ||
                                    isIndexLockedWaiting
                                  }
                                  onClick={() => submitChapter4Word(activeDossier)}
                                  className="px-5 py-2.5 bg-[#6B1B21] text-[#F7EFE0] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#521419] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
                                >
                                  {isWordSubmitted ? 'Awaiting Review' : 'Submit Word'}
                                </button>
                              )}
                            </div>

                            <p className="font-mono text-[11px] uppercase tracking-[0.12em]">
                              Status:{' '}
                              {isWordApproved ? (
                                <span className="text-[#14532D] font-semibold">
                                  {formatApprovalLabel(state, wordSub.approvedBy)} (
                                  {wordSub.enteredWord.toUpperCase()})
                                </span>
                              ) : isWordSubmitted ? (
                                <span className="text-[#6B1B21]">
                                  Awaiting Archivist Verification
                                </span>
                              ) : wordSub.status === 'incorrect' ? (
                                <span className="text-[#6B1B21]">
                                  {isAppOnly
                                    ? 'Not Recognised — Recount the Reference Codex Volume'
                                    : 'Not Recognised — Recount the Physical Volume'}
                                </span>
                              ) : (
                                <span className="text-[#5A4A3A]">Awaiting Discovery</span>
                              )}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="border border-[#C9A86A]/25 bg-[#07130E] p-4 text-center text-xs sm:text-sm text-[#BFB49C]">
                          {all3RiddlesSolved
                            ? 'All three numbers for this dossier are recovered. Assemble and approve The Archivist’s Rule above to construct the Page–Line–Word coordinate.'
                            : 'Solve all three numerical riddles above (and assemble The Archivist’s Rule) to construct this dossier’s coordinate.'}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* PART C: CONSTRUCTED COORDINATES & FOUR HIDDEN WORDS OVERVIEW (Stages 4 & 5) */}
              <div className="archival-folio-ornate p-6 sm:p-9 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#C9A86A]/20">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
                      Parts III &amp; IV · Coordinates &amp; Discovered Words
                    </p>
                    <h3 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                      THE FOUR HIDDEN WORDS
                    </h3>
                  </div>
                  <p className="text-xs text-[#BFB49C] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.15} />
                    <span>
                      {isAppOnly
                        ? 'Consult the Reference Codex volumes'
                        : 'Consult the physical books on your table'}
                    </span>
                  </p>
                </div>

                {anyWordIncorrect && (
                  <div
                    role="alert"
                    className="border border-red-400/45 bg-[#461616]/75 px-6 py-4 text-center"
                  >
                    <p className="font-display text-xl font-semibold tracking-[0.06em] text-[#F7DFDF] mb-1">
                      THE ARCHIVE DOES NOT RECOGNISE THIS ENTRY.
                    </p>
                    <p className="text-sm text-[#E8C5C5]">
                      Check the volume, the line and the position of the word.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {SYMBOL_ORDER.map((sym) => {
                    const cfg = ch4.codeConfigs[sym];
                    const sub = ch4.wordSubmissions[sym];
                    const riddlesDone = ch4.riddleSubmissions[sym].every(
                      (r) => r.status === 'correct'
                    );
                    const coordReady = riddlesDone && ch4.ruleStatus === 'correct';
                    const isApproved = sub.status === 'correct';
                    const isSubmitted = !isAppOnly && sub.status === 'submitted';

                    return (
                      <div
                        key={sym}
                        className={`archival-card p-5 flex flex-col justify-between transition-colors ${
                          isApproved ? 'border-[#C9A86A] bg-[#132E22]' : ''
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 pb-3 mb-4 border-b border-[#C9A86A]/20">
                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
                                {cfg.dossierTitle}
                              </p>
                              <h4 className="text-xl font-display font-semibold text-[#F2E4C4] mt-0.5">
                                {cfg.bookTitle}
                              </h4>
                            </div>
                            <CipherSymbolIcon
                              symbol={sym}
                              symbolOverride={resolved.symbolOverrideBySlot[sym]}
                              className="w-10 h-10 shrink-0"
                            />
                          </div>

                          {coordReady ? (
                            <div className="space-y-2.5 mb-4">
                              <div className="grid grid-cols-2 gap-2 text-center">
                                <div className="border border-[#C9A86A]/40 bg-[#07130E] py-2 px-2">
                                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#C9A86A]">
                                    Reference Codex
                                  </p>
                                  <p className="font-mono text-sm text-[#DFCA9B] tabular-nums mt-0.5">
                                    P.{cfg.digitalPage || cfg.archivePage} · L.{cfg.digitalLine || cfg.line} · W.{cfg.digitalWord || cfg.word}
                                  </p>
                                </div>
                                <div className="border border-[#C9A86A]/25 bg-[#07130E] py-2 px-2">
                                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#BFB49C]/75">
                                    Physical Volume
                                  </p>
                                  <p className="font-mono text-sm text-[#EDE3CE]/90 tabular-nums mt-0.5">
                                    P.{cfg.archivePage} · L.{cfg.line} · W.{cfg.word}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setReaderConfig({
                                    bookId: cfg.bookId,
                                    mode: 'codex',
                                    pageNumber: cfg.digitalPage || 1,
                                  })
                                }
                                className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E]"
                              >
                                <BookOpen className="w-3.5 h-3.5" strokeWidth={1.15} />
                                <span>Open Volume in Reference Codex (P.{cfg.digitalPage || cfg.archivePage})</span>
                              </button>
                            </div>
                          ) : (
                            <div className="border border-[#C9A86A]/20 bg-[#07130E] py-3 px-3 mb-4 text-center text-xs text-[#BFB49C]/75">
                              Coordinate Locked — Complete Dossier &amp; Rule First
                            </div>
                          )}
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              disabled={
                                !coordReady ||
                                isApproved ||
                                isSubmitted ||
                                !isScribe ||
                                isIndexLockedWaiting
                              }
                              value={sub.enteredWord}
                              onChange={(e) => setChapter4SubmittedWord(sym, e.target.value)}
                              placeholder={
                                isIndexLockedWaiting
                                  ? 'Waiting for table...'
                                  : !coordReady
                                    ? 'Coordinate locked'
                                    : isScribe
                                      ? 'Enter discovered word'
                                      : `Scribe (${activeScribeDisplay}) typing...`
                              }
                              className="flex-1 min-w-0 bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm uppercase tracking-[0.16em] text-[#F2E4C4] placeholder:text-[#BFB49C]/35 focus:outline-none focus:border-[#C9A86A] disabled:opacity-50"
                            />
                            {!isApproved && (
                              <button
                                type="button"
                                disabled={
                                  !coordReady ||
                                  !sub.enteredWord.trim() ||
                                  isSubmitted ||
                                  !isScribe ||
                                  isIndexLockedWaiting
                                }
                                onClick={() => submitChapter4Word(sym)}
                                className="px-3.5 py-2 border border-[#C9A86A]/50 text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors disabled:opacity-35 whitespace-nowrap shrink-0"
                              >
                                {isSubmitted ? 'Pending' : 'Submit'}
                              </button>
                            )}
                          </div>

                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#BFB49C]/75">Status:</span>
                            {isApproved ? (
                              <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.2} />
                                <span>{formatApprovalLabel(state, sub.approvedBy)}</span>
                              </span>
                            ) : isSubmitted ? (
                              <span className="text-[#DFCA9B]">Awaiting Archivist Verification</span>
                            ) : sub.status === 'incorrect' ? (
                              <span className="text-red-300">
                                {isAppOnly
                                  ? 'Not Recognised — Check Reference Codex Volume'
                                  : 'Not Recognised — Check Physical Volume'}
                              </span>
                            ) : (
                              <span className="text-[#BFB49C]/60">Awaiting Entry</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {!allWordsApproved && (
                  <div className="flex justify-center pt-1">
                    <button
                      type="button"
                      disabled={!allWordsEntered || !isScribe || isIndexLockedWaiting}
                      onClick={submitAllChapter4Words}
                      className="px-7 py-3 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#DFCA9B] transition-colors disabled:opacity-40"
                    >
                      Submit All Discovered Words
                    </button>
                  </div>
                )}

                {/* Stage II Complete Banner (shown inline if words auto-verified before transition) */}
                {allWordsApproved && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="archival-folio p-7 sm:p-9 text-center border-[#C9A86A]"
                  >
                    <p className="text-[11px] uppercase tracking-[0.24em] text-[#C9A86A] mb-2">
                      The Archivist’s Index Complete
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-4">
                      FOUR WORDS HAVE BEEN RECOVERED
                    </h3>
                    <div className="max-w-lg mx-auto space-y-2 text-base font-display italic text-[#DFCA9B] mb-6">
                      <p>Each dossier surrendered its coordinate. Each volume yielded its word.</p>
                      <p>
                        Now assemble the four recovered words into a clear four-word instruction to
                        uncover where the final envelope is hidden.
                      </p>
                    </div>
                    <DiscoveryRecordCard
                      briefId="chapter4"
                      badgeLabel="Stage II Discovery · Reference Codex & Physical Volumes"
                      headingOverride="FOUR CODE WORDS RECOVERED"
                      summaryOverride="The Archivist’s indexing rule and twelve literary riddles yielded four coordinates across the Reference Codex and physical editions. Arrange the four recovered words into a coherent instruction."
                      className="max-w-2xl mx-auto mb-7"
                    />
                    <button
                      type="button"
                      onClick={() => proceedToFinalMessage(false)}
                      className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
                    >
                      <span>ARRANGE THE FINAL MESSAGE</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
                    </button>
                  </motion.div>
                )}
              </div>
            </div>
          )}
        </motion.section>
      )}

      {/* STAGE III: ARRANGE THE FINAL INSTRUCTION (§12) */}
      {showFinalMessage && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="archival-folio-ornate p-6 sm:p-10 space-y-8"
        >
          {isFinalMessageLockedWaiting && (
            <div className="border border-amber-400/50 bg-[#0A1A13] p-5 text-center space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#DFCA9B] flex items-center justify-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[#C9A86A]" />
                <span>
                  Waiting for All Investigators to Enter The Final Instruction (
                  {enteredFinalMessageCount}/{effectiveGuestIds.length} Ready)
                </span>
              </p>
              <p className="text-xs sm:text-sm text-[#BFB49C] max-w-xl mx-auto">
                Every investigator must finish reading Stage II’s recovered words on their own
                device before anyone can arrange the final instruction. Still reading:{' '}
                {pendingFinalMessageEntryNames.join(', ')}.
              </p>
            </div>
          )}

          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#C9A86A] mb-2">
              Stage III · Hidden Instruction
            </p>
            <h2 className="text-3xl font-display font-semibold text-[#F2E4C4] mb-3">
              THE FINAL INSTRUCTION
            </h2>
            <p className="text-sm sm:text-base text-[#BFB49C] leading-relaxed">
              Arrange the four recovered word tiles into a coherent four-word instruction. Use the
              arrows or tap any two tiles to exchange their places.
            </p>
          </div>

          <HootsworthCompanionCard
            mood="speaking"
            line={owlDialogue.beforeFinalCipher}
            compact
            className="max-w-2xl mx-auto"
          />

          <div className="archival-card px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-[#EDE3CE]">
              <Feather className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.2} />
              <span>
                {isFinalMessageLockedWaiting
                  ? `Tile arrangement locked until all investigators enter (${enteredFinalMessageCount}/${effectiveGuestIds.length} ready).`
                  : !activeScribeId
                    ? 'Shared Scribe Slot Open — first player to move tiles or claim becomes the active Scribe.'
                    : isScribe
                      ? 'Active Scribe: You — arrange the four tiles and submit the final instruction.'
                      : `Active Scribe: ${activeScribeDisplay} (read-only mirror while they arrange tiles)`}
              </span>
            </div>
            {(!activeScribeId || !isScribe) && (
              <button
                type="button"
                disabled={isFinalMessageLockedWaiting}
                onClick={() => claimChapter4Scribe()}
                className="px-4 py-1.5 border border-[#C9A86A] text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-35"
              >
                {activeScribeId ? 'Take Over Arrangement' : 'Become Scribe'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ch4.finalWordTiles.map((sym, idx) => {
              const wordText =
                ch4.wordSubmissions[sym].enteredWord.trim().toUpperCase() || '—';
              const cfg = ch4.codeConfigs[sym];
              const isSelected = selectedSwapTile === idx;
              const locked =
                isFinalMessageLockedWaiting ||
                !isScribe ||
                ch4.finalMessageStatus === 'submitted';

              return (
                <div
                  key={sym}
                  className={`archival-parchment-sheet p-5 text-center flex flex-col justify-between transition-transform ${
                    isSelected ? 'ring-2 ring-[#C9A86A] -translate-y-0.5' : ''
                  }`}
                >
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => handleTileClickForSwap(idx)}
                    className="text-center w-full focus:outline-none disabled:cursor-default"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21] mb-2 tabular-nums">
                      Position 0{idx + 1}
                    </p>
                    <div className="flex justify-center mb-3">
                      <CipherSymbolIcon
                        symbol={sym}
                        symbolOverride={resolved.symbolOverrideBySlot[sym]}
                        variant="dark-on-ivory"
                        className="w-11 h-11"
                      />
                    </div>
                    <p className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.12em] text-[#241B14] py-2 border-y border-[#8A6C34]/30 mb-2">
                      {wordText}
                    </p>
                    <p className="text-xs italic text-[#5A4A3A]">{cfg.bookTitle}</p>
                  </button>

                  <div className="flex items-center justify-center gap-2 pt-4 mt-3 border-t border-[#8A6C34]/20">
                    <button
                      type="button"
                      disabled={idx === 0 || locked}
                      onClick={() => {
                        setSelectedSwapTile(null);
                        moveChapter4WordTile(idx, -1);
                      }}
                      aria-label={`Move ${wordText} earlier`}
                      className="p-1.5 border border-[#8A6C34]/45 text-[#241B14] hover:bg-[#E5D5B8] disabled:opacity-25"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.2} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === ch4.finalWordTiles.length - 1 || locked}
                      onClick={() => {
                        setSelectedSwapTile(null);
                        moveChapter4WordTile(idx, 1);
                      }}
                      aria-label={`Move ${wordText} later`}
                      className="p-1.5 border border-[#8A6C34]/45 text-[#241B14] hover:bg-[#E5D5B8] disabled:opacity-25"
                    >
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.2} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Assembled Preview */}
          <div className="archival-card p-5 text-center max-w-2xl mx-auto">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-2">
              Current Arrangement
            </p>
            <p className="font-display text-2xl sm:text-3xl tracking-[0.12em] text-[#F2E4C4]">
              {ch4.finalWordTiles
                .map((sym) => ch4.wordSubmissions[sym].enteredWord.trim().toUpperCase())
                .join(' ')}
              .
            </p>
          </div>

          {ch4.finalMessageStatus === 'incorrect' && (
            <div
              role="alert"
              className="border border-red-400/45 bg-[#461616]/75 px-6 py-4 text-center"
            >
              <p className="font-display text-xl font-semibold tracking-[0.06em] text-[#F7DFDF] mb-1">
                THE MESSAGE REMAINS UNRESOLVED.
              </p>
              <p className="text-sm text-[#E8C5C5]">
                The words have been recovered. Their order has not.
              </p>
            </div>
          )}

          <div className="flex justify-center">
            <button
              type="button"
              disabled={
                !isScribe ||
                ch4.finalMessageStatus === 'submitted' ||
                isFinalMessageLockedWaiting
              }
              onClick={submitChapter4FinalMessage}
              className="px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors disabled:opacity-40"
            >
              {isFinalMessageLockedWaiting
                ? `Waiting for Table (${enteredFinalMessageCount}/${effectiveGuestIds.length})`
                : 'Submit Final Message'}
            </button>
          </div>
        </motion.section>
      )}

      {/* STAGE III DECIPHERED: LOOK BEHIND THE CLOCK. (§12) */}
      {showMessageDeciphered && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="archival-parchment-sheet relative p-8 sm:p-14 text-center"
        >
          <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-70" />
          <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-70" />
          <CornerFiligree position="bottom-left" className="absolute bottom-3 left-3 opacity-70" />
          <CornerFiligree position="bottom-right" className="absolute bottom-3 right-3 opacity-70" />

          <WaxSealEmblem label="IV" className="mb-6" />

          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#6B1B21] mb-2">
            Stage III · Final Instruction ·{' '}
            {formatApprovalLabel(state, ch4.finalMessageApprovedBy)}
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.06em] text-[#241B14] mb-8">
            THE FINAL MESSAGE HAS BEEN DECIPHERED
          </h2>

          {/* Restrained Word-by-Word Reveal on Parchment */}
          <div className="border-y border-[#8A6C34]/45 py-8 px-4 mb-8 bg-[#FBF6EA]/70 max-w-2xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              {(resolved.isClassicPreset
                ? ['LOOK', 'BEHIND', 'THE', 'CLOCK.']
                : resolved.chapter4FinalMessageTarget.split(/\s+/).filter(Boolean)
              ).map((word, idx) => (
                <motion.span
                  key={`${word}-${idx}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.35 + idx * 0.45,
                    duration: 0.75,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="font-display text-3xl sm:text-5xl font-semibold tracking-[0.12em] text-[#6B1B21]"
                >
                  {word}
                </motion.span>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.1, duration: 0.7 }}
            className="max-w-lg mx-auto space-y-2 text-base sm:text-lg text-[#2E241C] mb-7"
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#6B1B21] mb-2">
              THE ARCHIVE HAS GIVEN ITS FINAL INSTRUCTION.
            </p>
            <p>The answer is no longer hidden in the books.</p>
            <p className="font-display italic text-xl text-[#241B14]">
              It is waiting somewhere in this room.
            </p>
          </motion.div>

          <div className="mb-7 flex justify-center">
            <ArchivistMilestoneStamp label="CIPHER DECODED." showOwlBadge />
          </div>

          {!state.hiddenDiscoveryIds.includes('chapter4') && (
            <DiscoveryRecordCard briefId="chapter4" className="max-w-2xl mx-auto mb-8" />
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => acknowledgeFinalMessageFound(false)}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#6B1B21] text-[#F7EFE0] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#521419] transition-colors"
            >
              <Clock className="w-4 h-4" strokeWidth={1.2} />
              <span>THE MESSAGE HAS BEEN FOUND</span>
            </button>
            <p className="font-mono text-[11px] text-[#5A4A3A]">
              Each investigator continues individually ({enteredSearchingClockCount}/
              {effectiveGuestIds.length} ready). All players must confirm before the envelope can
              be retrieved.
            </p>
          </div>
        </motion.section>
      )}

      {/* PHYSICAL OR DIGITAL FINALE SEARCHING CLOCK (§13) */}
      {showSearchingClock && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="archival-folio-ornate p-8 sm:p-12 text-center"
        >
          {isSearchingClockLockedWaiting && (
            <div className="border border-amber-400/50 bg-[#0A1A13] p-5 text-center space-y-2.5 mb-7 max-w-xl mx-auto">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#DFCA9B] flex items-center justify-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[#C9A86A]" />
                <span>
                  Waiting for All Investigators ({enteredSearchingClockCount}/
                  {effectiveGuestIds.length} Ready)
                </span>
              </p>
              <p className="text-xs sm:text-sm text-[#BFB49C]">
                Every investigator must finish reading the deciphered message before the sealed
                envelope can be retrieved. Still reading:{' '}
                {pendingSearchingClockEntryNames.join(', ')}.
              </p>
            </div>
          )}

          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-[#C9A86A]/45 bg-[#07130E] mb-6">
            <Clock className="w-7 h-7 text-[#C9A86A]" strokeWidth={1.1} />
          </div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
            {isAppOnly ? 'Archive Study · Grandfather Clock' : 'Physical Investigation in Progress'}
          </p>
          <h2 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.12em] text-[#DFCA9B] mb-5">
            {resolved.isClassicPreset ? 'LOOK BEHIND THE CLOCK.' : resolved.chapter4FinalMessageTarget}
          </h2>
          <p className="text-base text-[#EDE3CE]/90 max-w-lg mx-auto leading-relaxed mb-7">
            {resolved.isClassicPreset ||
            resolved.chapter4FinalMessageTarget.toUpperCase().includes('CLOCK')
              ? isAppOnly
                ? 'Cross the silent archive study toward the tall oak grandfather clock. Reach behind its pendulum case to retrieve the sealed envelope hidden inside.'
                : 'Search behind the physical clock in the room to retrieve the sealed envelope, then confirm once it has been recovered.'
              : isAppOnly
                ? 'Follow the recovered final cipher across the silent archive study and retrieve the sealed document waiting within.'
                : 'Retrieve the sealed final envelope indicated by the cipher in your room, then confirm once it has been recovered.'}
          </p>
          <HootsworthCompanionCard
            mood="speaking"
            line={owlDialogue.beforeFinalCipher}
            compact
            className="max-w-xl mx-auto mb-7 text-left"
          />
          {isAppOnly ? (
            <button
              type="button"
              disabled={isSearchingClockLockedWaiting}
              onClick={() => hostMarkEnvelopeRecovered(true)}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors disabled:opacity-40"
            >
              <MailOpen className="w-4 h-4" strokeWidth={1.2} />
              <span>
                {isSearchingClockLockedWaiting
                  ? `Waiting for Table (${enteredSearchingClockCount}/${effectiveGuestIds.length})`
                  : 'Look Behind the Grandfather Clock'}
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSearchingClockLockedWaiting}
              onClick={() => setConfirmRecoveredOpen(true)}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors disabled:opacity-40"
            >
              <MailOpen className="w-4 h-4" strokeWidth={1.2} />
              <span>
                {isSearchingClockLockedWaiting
                  ? `Waiting for Table (${enteredSearchingClockCount}/${effectiveGuestIds.length})`
                  : 'Confirm Sealed Envelope Recovered'}
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
            </button>
          )}
        </motion.section>
      )}

      {/* ENVELOPE RECOVERED — READY TO OPEN FINAL LETTER (§13) */}
      {ch4.stage === 'envelope-recovered' && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="archival-folio-ornate p-8 sm:p-12 text-center"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-[#C9A86A]/45 bg-[#07130E] mb-6">
            <MailOpen className="w-7 h-7 text-[#C9A86A]" strokeWidth={1.1} />
          </div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
            Sealed Envelope Recovered
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-6">
            THE FINAL RECORD
          </h2>
          <div className="max-w-lg mx-auto space-y-3 text-base sm:text-lg font-display italic text-[#DFCA9B] mb-8">
            <p>The Archive has preserved one final document.</p>
            <p>Its author has been silent for long enough.</p>
            <p>
              {resolved.isClassicPreset
                ? 'The time has come to hear her account.'
                : `The time has come to hear ${resolved.victimName}’s account.`}
            </p>
          </div>
          {isAppOnly ? (
            <button
              type="button"
              onClick={hostUnlockAliceLetter}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
            >
              <MailOpen className="w-4 h-4" strokeWidth={1.25} />
              <span>
                {resolved.isClassicPreset
                  ? 'Break Seal & Open Alice’s Final Letter'
                  : `Break Seal & Open ${resolved.victimName}’s Final Letter`}
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
            </button>
          ) : (
            <div className="inline-flex items-center gap-2.5 px-6 py-3 border border-[#C9A86A]/40 bg-[#07130E] text-xs uppercase tracking-[0.16em] text-[#DFCA9B]">
              <Lock className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.2} />
              <span>
                {resolved.isClassicPreset
                  ? 'Awaiting the Host to Unseal Alice’s Final Letter'
                  : `Awaiting the Host to Unseal ${resolved.victimName}’s Final Letter`}
              </span>
            </div>
          )}
        </motion.section>
      )}

      {/* ALICE'S FINAL LETTER & EXPLANATION & COMPLETION (§14, §15, §18) */}
      {(ch4.stage === 'letter' || ch4.stage === 'explanation' || ch4.stage === 'complete') && (() => {
        const showCompletionSection =
          (ch4.stage === 'explanation' || ch4.stage === 'complete') &&
          (ch4.explanationUnlockedByHost || ch4.completed || state.unlockedChapters.epilogue);
        const placeCompletionAtTop =
          showCompletionSection &&
          (ch4.completed || ch4.stage === 'complete' || state.unlockedChapters.epilogue);

        const completionCard = showCompletionSection ? (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="archival-folio p-7 sm:p-11 text-center border-[#C9A86A]/50"
          >
            <KeyFiligreeDivider className="max-w-sm mx-auto mb-6" />
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
              Chapter IV Complete
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-6">
              THE ARCHIVE IS COMPLETE
            </h2>

            <div className="max-w-lg mx-auto space-y-2.5 text-base sm:text-lg font-display italic text-[#DFCA9B] mb-7">
              <p>Four stories were restored.</p>
              <p>Six witnesses were heard.</p>
              <p>Four words were recovered.</p>
              <p>And one final truth was revealed.</p>
              <p className="font-semibold not-italic text-[#F2E4C4] pt-2">
                The Archive is no longer missing a chapter.
              </p>
            </div>

            <div className="mb-6 flex justify-center">
              <ArchivistMilestoneStamp label="ARCHIVE RESTORED." showOwlBadge />
            </div>

            <HootsworthCompanionCard
              mood="achievement"
              line={owlDialogue.chapter4Complete}
              compact
              className="max-w-2xl mx-auto mb-7 text-left"
            />

            {!state.hiddenDiscoveryIds.includes('chapter4') && (
              <DiscoveryRecordCard briefId="chapter4" className="max-w-2xl mx-auto mb-8" />
            )}

            {!ch4.completed && !state.unlockedChapters.epilogue ? (
              <button
                type="button"
                onClick={() => setConfirmCloseOpen(true)}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.2} />
                <span>CLOSE THE ARCHIVE</span>
              </button>
            ) : state.unlockedChapters.epilogue ? (
              <button
                type="button"
                onClick={() => navigateTo('epilogue')}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                <span>OPEN EPILOGUE — THE TRUTH</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#C9A86A]/35 text-xs uppercase tracking-[0.16em] text-[#BFB49C]">
                <KeyRound className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.15} />
                <span>
                  The Archive is closed. The Host may now open Epilogue — The Truth for
                  certificates and keepsakes.
                </span>
              </div>
            )}
          </motion.section>
        ) : null;

        return (
          <div className="space-y-10">
            {placeCompletionAtTop && completionCard}

            {/* THE MYSTERY OF ALICE / VICTIM (§15) */}
            {(ch4.stage === 'explanation' || ch4.stage === 'complete') &&
              ch4.explanationUnlockedByHost && (
                <motion.section
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="archival-folio-ornate p-7 sm:p-11 text-center"
                >
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
                    The Final Reveal
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.08em] text-[#F2E4C4] mb-7">
                    {resolved.isClassicPreset
                      ? 'THE MYSTERY OF ALICE'
                      : resolved.mysteryExplanationTitle}
                  </h2>

                  {resolved.isClassicPreset ? (
                    <div className="max-w-2xl mx-auto space-y-3.5 text-base sm:text-lg leading-relaxed text-[#EDE3CE]/92 text-left">
                      <p>Tonight, you searched for a murderer.</p>
                      <p>You searched for a victim.</p>
                      <p>You followed genuine blood through silent corridors.</p>
                      <p className="font-display italic text-2xl text-[#DFCA9B] py-1">
                        And Alice truly died.
                      </p>
                      <p className="font-semibold text-[#F2E4C4]">
                        Her death was real—not a trick, and not an escape in disguise.
                      </p>
                      <p>
                        Like <em>Romeo and Juliet</em>, the mystery turned upon a potion, apparent
                        finality, and mistaken conclusions at the boundary between life and death—yet
                        Juliet only slept, whereas Alice crossed the whole threshold of death.
                      </p>
                      <p>
                        And yet, death was not her final chapter. Someone intervened after her death
                        with a mysterious potion—entirely distinct from Wonderland’s “DRINK ME”
                        shrinking bottle—and brought her back to life.
                      </p>
                      <p>
                        The silver letter opener, the golden key, and the torn manuscript remain clues
                        to a night of real peril and a second beginning.
                      </p>
                      {state.customTexts.epilogueResurrectionPublished &&
                        state.customTexts.epilogueResurrectionDetails?.trim() && (
                          <div className="border border-[#C9A86A]/45 bg-[#07130E]/80 px-4 py-3.5 text-sm sm:text-base text-[#DFCA9B] whitespace-pre-line">
                            {state.customTexts.epilogueResurrectionDetails.trim()}
                          </div>
                        )}
                      <p className="font-display italic text-2xl text-[#DFCA9B] pt-1">
                        Death was real—yet her story was not finished.
                      </p>
                    </div>
                  ) : (
                    <div className="max-w-2xl mx-auto space-y-3.5 text-base sm:text-lg leading-relaxed text-[#EDE3CE]/92 text-left">
                      {resolved.mysteryExplanationParagraphs.map((para, idx) => (
                        <p
                          key={idx}
                          className={
                            idx === resolved.mysteryExplanationParagraphs.length - 1
                              ? 'font-display italic text-2xl text-[#DFCA9B] pt-1'
                              : idx === 1
                                ? 'font-semibold text-[#F2E4C4]'
                                : ''
                          }
                        >
                          {para}
                        </p>
                      ))}
                      {state.customTexts.epilogueResurrectionPublished &&
                        state.customTexts.epilogueResurrectionDetails?.trim() && (
                          <div className="border border-[#C9A86A]/45 bg-[#07130E]/80 px-4 py-3.5 text-sm sm:text-base text-[#DFCA9B] whitespace-pre-line">
                            {state.customTexts.epilogueResurrectionDetails.trim()}
                          </div>
                        )}
                    </div>
                  )}
                </motion.section>
              )}

            {!hasOpenedAliceLetter ? (
              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="archival-parchment-sheet relative p-8 sm:p-14 text-center max-w-2xl mx-auto"
              >
                <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-70" />
                <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-70" />
                <CornerFiligree position="bottom-left" className="absolute bottom-3 left-3 opacity-70" />
                <CornerFiligree position="bottom-right" className="absolute bottom-3 right-3 opacity-70" />

                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-[#8A6C34]/55 bg-[#FBF6EA] mb-6 shadow-inner">
                  <MailOpen className="w-7 h-7 text-[#6B1B21]" strokeWidth={1.2} />
                </div>
                <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#6B1B21] mb-2">
                  Personal Dispatch · Ready to Unseal
                </p>
                <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.06em] text-[#241B14] mb-4">
                  {resolved.isClassicPreset
                    ? 'Alice’s Final Letter Has Arrived'
                    : `${resolved.victimName}’s Final Letter Has Arrived`}
                </h2>
                <p className="text-sm sm:text-base text-[#3D3126] max-w-md mx-auto leading-relaxed mb-8">
                  {resolved.isClassicPreset
                    ? isAppOnly
                      ? 'The final document has been retrieved from behind the grandfather clock. Break the seal on your own copy below to read Alice’s own words at your own pace.'
                      : 'The Host has released the final document. Break the seal on your own copy below to read Alice’s own words at your own pace.'
                    : isAppOnly
                      ? `The final document has been recovered. Break the seal on your own copy below to read ${resolved.victimName}’s own words at your own pace.`
                      : `The Host has released the final document. Break the seal on your own copy below to read ${resolved.victimName}’s own words at your own pace.`}
                </p>
                <button
                  type="button"
                  onClick={openAliceLetterForSelf}
                  className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#6B1B21] text-[#F7EFE0] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#521419] transition-colors shadow-[0_12px_28px_rgba(28,25,23,0.3)]"
                >
                  <MailOpen className="w-4 h-4" strokeWidth={1.3} />
                  <span>
                    {resolved.isClassicPreset
                      ? 'Open Alice’s Final Letter'
                      : `Open ${resolved.victimName}’s Final Letter`}
                  </span>
                </button>
              </motion.section>
            ) : (
              <AliceFinalLetterSheet
                title={
                  resolved.isClassicPreset
                    ? state.customTexts.aliceLetterTitle
                    : resolved.victimLetterTitle
                }
                body={
                  resolved.isClassicPreset
                    ? state.customTexts.aliceLetterBody
                    : resolved.victimLetterBody
                }
                slowReveal={ch4.stage === 'letter'}
                allowReplay
              />
            )}

            {ch4.stage === 'letter' && !ch4.explanationUnlockedByHost && (
              <div className="archival-card p-6 text-center space-y-4">
                {isAppOnly ? (
                  <>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
                      Final Revelation Ready
                    </p>
                    <p className="text-sm text-[#BFB49C] max-w-lg mx-auto">
                      {resolved.isClassicPreset
                        ? 'Once everyone at the table has finished reading Alice’s final letter, unseal the complete archival explanation below.'
                        : `Once everyone at the table has finished reading ${resolved.victimName}’s final letter, unseal the complete archival explanation below.`}
                    </p>
                    <button
                      type="button"
                      onClick={hostUnlockMysteryExplanation}
                      className="inline-flex items-center gap-2 px-7 py-3 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                    >
                      <span>
                        {resolved.isClassicPreset
                          ? 'Proceed to The Mystery of Alice'
                          : `Proceed to ${resolved.mysteryExplanationTitle}`}
                      </span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.2} />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#DFCA9B]">
                      <Lock className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.2} />
                      <span>Awaiting Host Reveal</span>
                    </div>
                    <p className="text-sm text-[#BFB49C] max-w-lg mx-auto">
                      {resolved.isClassicPreset
                        ? 'Read Alice’s final letter together at the table. The Host Desk will reveal the final explanation when everyone is ready.'
                        : `Read ${resolved.victimName}’s final letter together at the table. The Host Desk will reveal the final explanation when everyone is ready.`}
                    </p>
                  </>
                )}
              </div>
            )}

            {!placeCompletionAtTop && completionCard}
          </div>
        );
      })()}

      <ConfirmActionModal
        isOpen={confirmRecoveredOpen}
        title="Confirm Sealed Envelope Recovered?"
        description="Confirm that the sealed envelope hidden behind the clock has been found and brought to the table."
        confirmLabel="Confirm Envelope Recovered"
        onConfirm={() => {
          setConfirmRecoveredOpen(false);
          hostMarkEnvelopeRecovered(true);
        }}
        onCancel={() => setConfirmRecoveredOpen(false)}
      />

      <ConfirmActionModal
        isOpen={confirmCloseOpen}
        title="Close The Archive (Mark Chapter IV Complete)?"
        description="Confirm that Chapter IV — The Final Cipher is complete to unlock Epilogue — The Truth and your archival keepsakes."
        confirmLabel="Close The Archive"
        onConfirm={() => {
          setConfirmCloseOpen(false);
          closeTheArchiveChapter4();
        }}
        onCancel={() => setConfirmCloseOpen(false)}
      />

      <BookReaderModal
        initialBookId={readerConfig?.bookId || null}
        initialMode={readerConfig?.mode}
        initialPageNumber={readerConfig?.pageNumber}
        onClose={() => setReaderConfig(null)}
      />
    </div>
  );
}
