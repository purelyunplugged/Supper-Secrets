import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Lock,
  MailOpen,
  Maximize2,
  Pause,
  Play,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Unlock,
  Users,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { resolveActiveMystery } from '../../data/customMysteryResolver';
import { useArchive } from '../../context/ArchiveContext';
import { Chapter4SymbolId } from '../../types/archive';
import {
  PrintKitSection,
  buildDownloadableHtmlKit,
  resolveInsertWord,
  triggerDownloadHtml,
} from '../../utils/archivistPrintKit';
import { CipherSymbolIcon } from '../ArchivalIcons';

interface PendingAction {
  title: string;
  description: string;
  confirmLabel: string;
  isDanger?: boolean;
  run: () => void;
}

type PrintTarget = PrintKitSection | Chapter4SymbolId;

const SYMBOL_ORDER: Chapter4SymbolId[] = ['rose', 'creature', 'rabbit', 'green-light'];
const RIDDLE_LABELS = [
  'Number I · Page',
  'Number II · Line',
  'Number III · Word',
] as const;

function pickDeepestMaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const femaleTerms = [
    'female',
    'woman',
    'girl',
    'samantha',
    'victoria',
    'karen',
    'moira',
    'tessa',
    'fiona',
    'kate',
    'serena',
    'allison',
    'ava',
    'susan',
    'zoe',
    'zira',
    'hazel',
    'sara',
    'anna',
    'alice',
    'emma',
    'olivia',
    'jenny',
    'aria',
    'sonia',
    'libby',
    'martha',
    'shelley',
    'sandy',
    'flo',
    'kathy',
    'ellen',
    'nicky',
    'veena',
    'tina',
  ];
  const maleTerms = [
    'uk english male',
    'google uk english male',
    'microsoft george',
    'microsoft ryan',
    'microsoft david',
    'microsoft mark',
    'daniel',
    'george',
    'arthur',
    'oliver',
    'alex',
    'david',
    'mark',
    'james',
    'ryan',
    'brian',
    'guy',
    'christopher',
    'eric',
    'liam',
    'thomas',
    'edward',
    'reed',
    'grandpa',
    'male',
  ];

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;

  for (const voice of voices) {
    const lowerName = `${voice.name} ${voice.voiceURI}`.toLowerCase();
    const lang = (voice.lang || '').toLowerCase();
    let score = 0;

    if (lang.startsWith('en-gb')) score += 25;
    else if (lang.startsWith('en-us')) score += 18;
    else if (lang.startsWith('en')) score += 12;
    else score -= 40;

    if (femaleTerms.some((t) => lowerName.includes(t))) {
      score -= 80;
    }
    const matchedMaleIdx = maleTerms.findIndex((t) => lowerName.includes(t));
    if (matchedMaleIdx !== -1) {
      score += 60 - matchedMaleIdx;
    }
    if (lowerName.includes('natural') || lowerName.includes('online')) {
      score += 6;
    }

    if (score > bestScore) {
      bestScore = score;
      best = voice;
    }
  }

  return best || voices[0];
}

export function Chapter4HostPanel({
  onRequestConfirm,
}: {
  onRequestConfirm: (action: PendingAction) => void;
}) {
  const {
    state,
    setChapterUnlocked,
    openLostCatalogue,
    hostApproveChapter4Catalogue,
    hostRejectChapter4Catalogue,
    hostApproveChapter4Chronology,
    hostRejectChapter4Chronology,
    hostToggleChapter4CodesUnlocked,
    hostToggleChapter4ApprovalMode,
    claimChapter4Scribe,
    hostUpdateChapter4CodeConfig,
    hostUpdateChapter4RiddleConfig,
    hostApproveChapter4Riddle,
    hostRejectChapter4Riddle,
    hostApproveAllMatchingChapter4Riddles,
    hostApproveChapter4Rule,
    hostRejectChapter4Rule,
    hostApproveChapter4Word,
    hostRejectChapter4Word,
    hostApproveAllMatchingChapter4Words,
    hostApproveChapter4FinalMessage,
    hostRejectChapter4FinalMessage,
    hostMarkEnvelopeRecovered,
    hostUnlockAliceLetter,
    hostUnlockMysteryExplanation,
    hostToggleClosingWords,
    hostToggleTimeSecret,
    closeTheArchiveChapter4,
    resetChapter4,
  } = useArchive();

  const [showKey, setShowKey] = useState(true);
  const [speechModalOpen, setSpeechModalOpen] = useState(false);
  const [printTarget, setPrintTarget] = useState<PrintTarget>('book-inserts');

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('');
  const [speechPitch, setSpeechPitch] = useState<number>(0.62);
  const [speechRate, setSpeechRate] = useState<number>(0.8);
  const [speechStatus, setSpeechStatus] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const [activeSpeechIndex, setActiveSpeechIndex] = useState<number | null>(null);
  const speechSessionRef = useRef<number>(0);

  const stopSpeech = useCallback(() => {
    speechSessionRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeechStatus('idle');
    setActiveSpeechIndex(null);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length === 0) return;
      setVoices(list);
      setSelectedVoiceUri((prev) => {
        if (prev && list.some((v) => v.voiceURI === prev)) return prev;
        const best = pickDeepestMaleVoice(list);
        return best?.voiceURI || list[0].voiceURI;
      });
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      if (window.speechSynthesis.onvoiceschanged === loadVoices) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!speechModalOpen) {
      stopSpeech();
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      stopSpeech();
    };
  }, [speechModalOpen, stopSpeech]);

  const resolved = resolveActiveMystery(state);

  const speakFromIndex = useCallback(
    (startIndex: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const paragraphs = resolved.hostFinalSpeechParagraphs;
      if (startIndex < 0 || startIndex >= paragraphs.length) {
        stopSpeech();
        return;
      }

      speechSessionRef.current += 1;
      const sessionId = speechSessionRef.current;
      window.speechSynthesis.cancel();

      const chosenVoice =
        voices.find((v) => v.voiceURI === selectedVoiceUri) || pickDeepestMaleVoice(voices);

      const speakOne = (idx: number) => {
        if (speechSessionRef.current !== sessionId) return;
        if (idx >= paragraphs.length) {
          setSpeechStatus('idle');
          setActiveSpeechIndex(null);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(paragraphs[idx]);
        if (chosenVoice) utterance.voice = chosenVoice;
        utterance.lang = chosenVoice?.lang || 'en-GB';
        utterance.pitch = speechPitch;
        utterance.rate = speechRate;

        utterance.onstart = () => {
          if (speechSessionRef.current !== sessionId) return;
          setActiveSpeechIndex(idx);
          setSpeechStatus('speaking');
        };
        utterance.onend = () => {
          if (speechSessionRef.current !== sessionId) return;
          speakOne(idx + 1);
        };
        utterance.onerror = () => {
          if (speechSessionRef.current !== sessionId) return;
          setSpeechStatus('idle');
          setActiveSpeechIndex(null);
        };

        setActiveSpeechIndex(idx);
        setSpeechStatus('speaking');
        window.speechSynthesis.speak(utterance);
      };

      speakOne(startIndex);
    },
    [voices, selectedVoiceUri, speechPitch, speechRate, stopSpeech, resolved.hostFinalSpeechParagraphs]
  );

  const togglePauseResumeSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speechStatus === 'speaking') {
      window.speechSynthesis.pause();
      setSpeechStatus('paused');
    } else if (speechStatus === 'paused') {
      window.speechSynthesis.resume();
      setSpeechStatus('speaking');
    } else {
      speakFromIndex(0);
    }
  };

  const ch4 = state.chapter4;
  const guestProfiles = Object.values(state.guestProfiles || {});
  const catalogueSolvedGuestsCount = guestProfiles.filter(
    (g) => ch4.catalogueStatusByGuest?.[g.guestId] === 'correct'
  ).length;
  const chronologySolvedGuestsCount = guestProfiles.filter(
    (g) => ch4.chronologyStatusByGuest?.[g.guestId] === 'correct'
  ).length;
  const ruleSolvedGuestsCount = guestProfiles.filter(
    (g) => ch4.ruleStatusByGuest?.[g.guestId] === 'correct'
  ).length;
  const catalogueOpenedCount = guestProfiles.filter((g) =>
    Boolean(ch4.catalogueOpenedByGuest?.[g.guestId])
  ).length;
  const enteredIndexCount = guestProfiles.filter((g) =>
    Boolean(ch4.enteredIndexByGuest?.[g.guestId])
  ).length;
  const timeRequestedCount = guestProfiles.filter((g) =>
    Boolean(ch4.timeSecretRequestsByGuest?.[g.guestId])
  ).length;

  const catalogueMatchesKey = SYMBOL_ORDER.every(
    (sym) => ch4.catalogueSelections[sym] === resolved.chapter4CatalogueKey[sym]
  );

  const chronologyMatchesKey = ch4.chronologyOrder.every(
    (bookId, idx) => bookId === resolved.chapter4ChronologyOrderBookIds[idx]
  );

  const ruleMatchesKey = ch4.ruleOrder.every(
    (sym, idx) => sym === resolved.chapter4RuleOrderSymbols[idx]
  );

  const arrangedMessageString = ch4.finalWordTiles
    .map((sym) => ch4.wordSubmissions[sym].enteredWord.trim().toUpperCase())
    .join(' ');
  const finalMessageMatchesKey = ch4.finalWordTiles.every(
    (sym, idx) => sym === resolved.chapter4FinalTargetSymbolOrder[idx]
  );

  // Pending submission counts for host awareness
  const pendingRiddlesCount = SYMBOL_ORDER.reduce(
    (sum, sym) => sum + ch4.riddleSubmissions[sym].filter((r) => r.status === 'submitted').length,
    0
  );
  const pendingWordsCount = SYMBOL_ORDER.filter(
    (sym) => ch4.wordSubmissions[sym].status === 'submitted'
  ).length;
  const totalPendingCount =
    (ch4.catalogueStatus === 'submitted' ? 1 : 0) +
    (ch4.chronologyStatus === 'submitted' ? 1 : 0) +
    (ch4.ruleStatus === 'submitted' ? 1 : 0) +
    pendingRiddlesCount +
    pendingWordsCount +
    (ch4.finalMessageStatus === 'submitted' ? 1 : 0);

  const triggerPrintTarget = (target: PrintTarget) => {
    setPrintTarget(target);
    window.setTimeout(() => {
      window.print();
    }, 80);
  };

  const handleDownloadKit = (section: PrintKitSection, singleSym?: Chapter4SymbolId) => {
    const chronologySummary = resolved.chapter4ChronologyOrderBookIds
      .map((id) => {
        const vol = resolved.revealVolumes.find((v) => v.id === id);
        return vol ? `${vol.title} (${vol.year})` : id;
      })
      .join(' → ');
    const { filename, html } = buildDownloadableHtmlKit(section, ch4.codeConfigs, singleSym, {
      catalogueRecords: resolved.chapter4CatalogueRecords,
      ruleOrderSymbols: resolved.chapter4RuleOrderSymbols,
      chronologySummary,
      finalMessageTarget: resolved.chapter4FinalMessageTarget,
    });
    triggerDownloadHtml(filename, html);
  };

  const isSingleInsertTarget = SYMBOL_ORDER.includes(printTarget as Chapter4SymbolId);
  const insertSymbolsToPrint = isSingleInsertTarget
    ? [printTarget as Chapter4SymbolId]
    : SYMBOL_ORDER;

  return (
    <>
      {/* PRINT-ONLY ARCHIVAL KITS (visible only during window.print()) */}
      <div className="hidden print:block">
        {(printTarget === 'book-inserts' || isSingleInsertTarget) &&
          insertSymbolsToPrint.map((sym) => {
            const cfg = ch4.codeConfigs[sym];
            return (
              <article key={sym} className="print-only-insert max-w-2xl mx-auto">
                <div className="flex items-start justify-between pb-5 mb-7 border-b border-[#8A6C34]/40">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#6B1B21] mb-1">
                      The Chaptered Archive · Insert Leaf
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-[#211913]">
                      {cfg.bookTitle}
                    </h2>
                    <p className="text-xs italic text-[#5A4A3A] mt-0.5">{cfg.editionLabel}</p>
                  </div>
                  <CipherSymbolIcon
                    symbol={sym}
                    symbolOverride={resolved.symbolOverrideBySlot[sym]}
                    variant="dark-on-ivory"
                    className="w-12 h-12"
                  />
                </div>

                <p className="text-center font-mono text-xs uppercase tracking-[0.28em] text-[#5A4A3A] mb-7">
                  PAGE {cfg.archivePage}
                </p>

                <div className="space-y-4 mb-10">
                  {cfg.insertLines.map((line, i) => (
                    <div key={i} className="flex items-baseline gap-4">
                      <span className="font-mono text-xs text-[#6B1B21] w-6 shrink-0 select-none">
                        {i + 1}.
                      </span>
                      <p className="font-serif text-xl leading-relaxed text-[#211913]">{line}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#8A6C34]/35 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#5A4A3A]">
                  <span>Archive Reference Leaf</span>
                  <span>Line Numbers Do Not Count As Words</span>
                </div>
              </article>
            );
          })}

        {printTarget === 'dossier-covers' &&
          SYMBOL_ORDER.map((sym, idx) => {
            const cfg = ch4.codeConfigs[sym];
            const rec = resolved.chapter4CatalogueRecords.find((r) => r.symbolId === sym);
            return (
              <article key={sym} className="print-only-insert max-w-2xl mx-auto text-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#6B1B21] mb-1">
                  The Chaptered Archive · Private Collection
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#5A4A3A] mb-6">
                  CONFIDENTIAL ARCHIVAL DOSSIER · FILE 0{idx + 1}
                </p>
                <div className="flex justify-center mb-5">
                  <CipherSymbolIcon
                    symbol={sym}
                    symbolOverride={resolved.symbolOverrideBySlot[sym]}
                    variant="dark-on-ivory"
                    className="w-20 h-20"
                  />
                </div>
                <h2 className="font-display text-3xl font-semibold tracking-[0.08em] text-[#211913] mb-1">
                  {cfg.dossierTitle}
                </h2>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6B1B21] mb-6">
                  Emblem: {cfg.symbolLabel}
                </p>

                <div className="border-t border-b border-[#8A6C34]/40 py-5 my-5 text-left max-w-md mx-auto">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21] mb-2">
                    Cataloguing Clues
                  </p>
                  <ul className="space-y-1.5 text-sm text-[#241B14]">
                    {(rec?.clues || []).map((c, cIdx) => (
                      <li key={cIdx}>◆ {c}</li>
                    ))}
                  </ul>
                </div>

                <div className="border border-[#8A6C34]/50 bg-[#FBF6EA] p-4 max-w-md mx-auto mb-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#5A4A3A] mb-2">
                    Recovered Three-Number Index
                  </p>
                  <p className="font-mono text-lg tracking-[0.24em] text-[#211913]">
                    [ ___ ] — [ ___ ] — [ ___ ]
                  </p>
                </div>

                <div className="pt-3 border-t border-[#8A6C34]/35 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#5A4A3A]">
                  <span>The Archivist’s Index</span>
                  <span>Handle With Care</span>
                </div>
              </article>
            );
          })}

        {printTarget === 'riddle-cards' &&
          SYMBOL_ORDER.map((sym, dIdx) => {
            const cfg = ch4.codeConfigs[sym];
            return (
              <article key={sym} className="print-only-insert max-w-2xl mx-auto space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-center text-[#6B1B21] mb-3">
                  The Archivist’s Index · Riddle Cards ({cfg.dossierTitle})
                </p>
                {cfg.riddles.map((riddle, rIdx) => (
                  <div
                    key={riddle.id}
                    className="border border-[#8A6C34]/55 bg-[#FBF6EA] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-[#8A6C34]/30 pb-2">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B1B21]">
                          Dossier 0{dIdx + 1} · {cfg.dossierTitle}
                        </p>
                        <p className="font-display text-lg font-semibold text-[#211913]">
                          Numerical Riddle {rIdx === 0 ? 'I' : rIdx === 1 ? 'II' : 'III'} — Position{' '}
                          {rIdx + 1}
                        </p>
                      </div>
                      <CipherSymbolIcon
                        symbol={sym}
                        symbolOverride={resolved.symbolOverrideBySlot[sym]}
                        variant="dark-on-ivory"
                        className="w-9 h-9"
                      />
                    </div>
                    <p className="font-serif text-sm leading-relaxed text-[#241B14]">
                      {riddle.prompt}
                    </p>
                    <div className="flex items-center justify-between border-t border-[#8A6C34]/25 pt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A4A3A]">
                      <span>Consult: {cfg.bookTitle}</span>
                      <span>Number {rIdx + 1}: [ _____ ]</span>
                    </div>
                  </div>
                ))}
              </article>
            );
          })}

        {printTarget === 'rule-fragments' && (
          <article className="print-only-insert max-w-3xl mx-auto">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-center text-[#6B1B21] mb-2">
              The Archivist’s Index · Indexing Fragments
            </p>
            <h2 className="font-display text-2xl font-semibold text-center text-[#211913] mb-6">
              Four Indexing Instruction Fragments
            </h2>
            <div className="grid grid-cols-2 gap-5">
              {SYMBOL_ORDER.map((sym, idx) => {
                const cfg = ch4.codeConfigs[sym];
                return (
                  <div
                    key={sym}
                    className="border border-[#8A6C34]/55 bg-[#FBF6EA] p-5 flex flex-col justify-between min-h-[190px]"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-[#8A6C34]/30 pb-2 mb-3">
                        <div>
                          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#6B1B21]">
                            Indexing Fragment
                          </p>
                          <p className="font-display text-sm font-semibold text-[#211913]">
                            Dossier 0{idx + 1} · {cfg.symbolLabel}
                          </p>
                        </div>
                        <CipherSymbolIcon
                          symbol={sym}
                          symbolOverride={resolved.symbolOverrideBySlot[sym]}
                          variant="dark-on-ivory"
                          className="w-8 h-8"
                        />
                      </div>
                      <p className="font-serif italic text-base leading-relaxed text-[#211913]">
                        “{cfg.ruleFragmentText}”
                      </p>
                    </div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5A4A3A] border-t border-[#8A6C34]/25 pt-2 mt-4">
                      Arrange with companion fragments
                    </p>
                  </div>
                );
              })}
            </div>
          </article>
        )}

        {printTarget === 'answer-key' && (
          <article className="print-only-sheet-flow max-w-3xl mx-auto space-y-5">
            <div className="border border-[#8A6C34] bg-[#F7EFE0] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#6B1B21] mb-1">
                Host-Only Confidential Key · Do Not Show Guests
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#211913]">
                THE ARCHIVIST’S INDEX — COMPLETE ANSWER KEY
              </h2>
              <p className="text-xs italic text-[#5A4A3A] mt-1">
                Publication Order:{' '}
                {resolved.isClassicPreset
                  ? '1597 Romeo & Juliet → 1818 Frankenstein → 1865 Alice → 1925 Gatsby'
                  : resolved.chapter4ChronologyOrderBookIds
                      .map((bid) => resolved.chapter4BookOptions.find((b) => b.id === bid)?.title || bid)
                      .join(' → ')}
              </p>
              <div className="mt-4 pt-3 border-t border-[#8A6C34]/35">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21] mb-1.5">
                  Assembled Indexing Rule
                </p>
                <ol className="list-decimal pl-5 space-y-1 text-xs text-[#241B14]">
                  {resolved.chapter4RuleOrderSymbols.map((sym, idx) => (
                    <li key={sym}>
                      <strong>
                        Step {idx + 1} ({ch4.codeConfigs[sym].symbolLabel}):
                      </strong>{' '}
                      {ch4.codeConfigs[sym].ruleFragmentText}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {SYMBOL_ORDER.map((sym, idx) => {
              const cfg = ch4.codeConfigs[sym];
              const resolvedWord = resolveInsertWord(cfg.insertLines, cfg.line, cfg.word);
              return (
                <div
                  key={sym}
                  className="border border-[#8A6C34] bg-[#F7EFE0] p-5 break-inside-avoid space-y-2.5"
                >
                  <div className="flex items-center justify-between border-b border-[#8A6C34]/35 pb-2">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21]">
                        Dossier 0{idx + 1} · {cfg.dossierTitle}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#211913]">
                        {cfg.bookTitle} — Page {cfg.archivePage} · Line {cfg.line} · Word {cfg.word}{' '}
                        → <span className="text-[#6B1B21]">{cfg.expectedWord}</span>
                      </h3>
                    </div>
                    <CipherSymbolIcon
                      symbol={sym}
                      symbolOverride={resolved.symbolOverrideBySlot[sym]}
                      variant="dark-on-ivory"
                      className="w-9 h-9"
                    />
                  </div>
                  <ol className="list-decimal pl-5 space-y-1 text-xs text-[#241B14]">
                    {cfg.riddles.map((r, rIdx) => (
                      <li key={r.id}>
                        <strong>
                          {rIdx === 0 ? 'Page' : rIdx === 1 ? 'Line' : 'Word'} = {r.expectedAnswer}
                        </strong>{' '}
                        — {r.prompt}{' '}
                        <span className="italic text-[#5A4A3A]">({r.sourceHint})</span>
                      </li>
                    ))}
                  </ol>
                  <p className="text-xs bg-[#FBF6EA] border border-[#8A6C34]/30 px-3 py-2 text-[#211913]">
                    <strong>Insert Line {cfg.line}:</strong> “{cfg.insertLines[cfg.line - 1] || '—'}”
                    {' | '}
                    <strong>Word {cfg.word} Verified:</strong> {resolvedWord || 'Check coordinate!'}
                  </p>
                </div>
              );
            })}

            <div className="border-2 border-[#6B1B21] bg-[#FBF6EA] p-4 text-center break-inside-avoid">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21]">
                Stage VI · Final Arranged Instruction
              </p>
              <p className="font-display text-2xl font-semibold tracking-[0.14em] text-[#6B1B21] mt-1">
                {resolved.isClassicPreset ? 'LOOK BEHIND THE CLOCK.' : resolved.chapter4FinalMessageTarget}
              </p>
            </div>
          </article>
        )}
      </div>

      {/* SCREEN HOST PANEL (hidden during print so only selected kit prints) */}
      <div className="no-print space-y-8">
        {/* 1. Chapter IV Status, Verification Mode & Stage I Controls */}
        <section className="archival-folio p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#C9A86A]/20">
            <div>
              <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                Chapter IV — The Archivist’s Index Controls
              </h2>
              <p className="text-xs text-[#BFB49C] mt-1">
                Stage: <span className="font-mono uppercase text-[#DFCA9B]">{ch4.stage}</span> ·
                Chapter Access:{' '}
                <span className="text-[#DFCA9B]">
                  {state.unlockedChapters['final-cipher'] ? 'Open' : 'Closed'}
                </span>{' '}
                · Index Revealed:{' '}
                <span className="text-[#DFCA9B]">{ch4.codesUnlockedByHost ? 'Yes' : 'No'}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => hostToggleChapter4ApprovalMode(!ch4.requireHostApprovalForIndex)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-[0.14em] border transition-colors ${
                  ch4.requireHostApprovalForIndex
                    ? 'border-[#C9A86A]/55 bg-[#163326] text-[#DFCA9B]'
                    : 'border-emerald-500/45 bg-emerald-950/35 text-emerald-200'
                }`}
                title="Switch between Host approval queue and instant exact-match verification"
              >
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.2} />
                <span>
                  {ch4.requireHostApprovalForIndex
                    ? 'Mode: Host Approval'
                    : 'Mode: Auto-Verify Exact'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-[0.14em] border border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#11281E]"
              >
                {showKey ? (
                  <EyeOff className="w-3.5 h-3.5" strokeWidth={1.15} />
                ) : (
                  <Eye className="w-3.5 h-3.5" strokeWidth={1.15} />
                )}
                <span>{showKey ? 'Hide Solutions' : 'Show Solutions'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onRequestConfirm({
                    title: state.unlockedChapters['final-cipher']
                      ? 'Close Chapter IV?'
                      : 'Open Chapter IV?',
                    description: state.unlockedChapters['final-cipher']
                      ? 'Guests will see Chapter IV as sealed until reopened.'
                      : 'Guests will gain access to Chapter IV — The Final Cipher (22:45).',
                    confirmLabel: state.unlockedChapters['final-cipher']
                      ? 'Close Chapter IV'
                      : 'Open Chapter IV',
                    run: () =>
                      setChapterUnlocked('final-cipher', !state.unlockedChapters['final-cipher']),
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.15em] border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E]"
              >
                {state.unlockedChapters['final-cipher'] ? (
                  <>
                    <Lock className="w-3.5 h-3.5" strokeWidth={1.15} />
                    <span>Close Chapter IV</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5" strokeWidth={1.15} />
                    <span>Open Chapter IV</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  onRequestConfirm({
                    title: 'Reset Chapter IV?',
                    description:
                      'Resets Dossier matches, Publication Order, Archivist Rule, Riddle & Word submissions, Final Instruction, Envelope recovery, and completion status while preserving your edited riddles, rule fragments, coordinates & insert text.',
                    confirmLabel: 'Reset Chapter IV',
                    isDanger: true,
                    run: resetChapter4,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.15em] border border-red-400/40 text-red-200 hover:bg-[#5C1A1A]"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.15} />
                <span>Reset Chapter IV</span>
              </button>
            </div>
          </div>

          {/* Lost Catalogue Intro Gate Readiness */}
          <div className="archival-card p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] font-semibold">
                  Lost Catalogue Entry Gate
                </span>
                <span className="font-mono text-xs text-[#DFCA9B]">
                  {ch4.stage !== 'intro'
                    ? 'Catalogue Opened'
                    : guestProfiles.length > 0
                      ? `${catalogueOpenedCount}/${guestProfiles.length} Clicked Open`
                      : 'Awaiting Table Entry'}
                </span>
              </div>
              {guestProfiles.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {guestProfiles.map((g) => {
                    const opened =
                      ch4.stage !== 'intro' || Boolean(ch4.catalogueOpenedByGuest?.[g.guestId]);
                    return (
                      <span
                        key={g.guestId}
                        className={`px-2 py-0.5 text-[10px] border ${
                          opened
                            ? 'border-emerald-400/45 bg-emerald-950/30 text-emerald-200'
                            : 'border-[#C9A86A]/25 text-[#BFB49C]'
                        }`}
                      >
                        {g.name}: {opened ? 'Opened' : 'Waiting'}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {ch4.stage === 'intro' && (
              <button
                type="button"
                onClick={() =>
                  onRequestConfirm({
                    title: 'Force Open The Lost Catalogue?',
                    description:
                      'Overrides the entry gate and opens Stage I (Restored Dossiers) immediately for all investigators.',
                    confirmLabel: 'Force Open Catalogue',
                    run: () => openLostCatalogue(true),
                  })
                }
                className="px-4 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] shrink-0"
              >
                Force Open Catalogue
              </button>
            )}
          </div>

          {totalPendingCount > 0 && (
            <div className="mb-6 border border-[#C9A86A]/45 bg-[#163326]/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#F2E4C4]">
                <strong className="font-mono uppercase tracking-[0.14em] text-[#DFCA9B]">
                  {totalPendingCount} Guest Submission{totalPendingCount === 1 ? '' : 's'} Awaiting
                  Host Review:
                </strong>{' '}
                {ch4.catalogueStatus === 'submitted' && 'Dossiers · '}
                {ch4.chronologyStatus === 'submitted' && 'Chronology · '}
                {ch4.ruleStatus === 'submitted' && 'Archivist Rule · '}
                {pendingRiddlesCount > 0 && `${pendingRiddlesCount} Riddle(s) · `}
                {pendingWordsCount > 0 && `${pendingWordsCount} Word(s) · `}
                {ch4.finalMessageStatus === 'submitted' && 'Final Message'}
              </span>
              <span className="text-[11px] text-[#BFB49C]">
                Approve or reject below (incorrect answers are never shown to guests)
              </span>
            </div>
          )}

          {/* Stage I: Restored Dossiers & Chronology Review */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Dossiers Review */}
            <div className="archival-card p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-display font-semibold text-[#F2E4C4] pb-3 mb-4 border-b border-[#C9A86A]/20">
                  Stage I-A — Restored Dossiers Verification
                </h3>

                <div className="space-y-2.5 mb-4">
                  {resolved.chapter4CatalogueRecords.map((rec) => {
                    const guestPick = ch4.catalogueSelections[rec.symbolId] || '— Not chosen —';
                    const answer = resolved.chapter4CatalogueKey[rec.symbolId];
                    const match = guestPick === answer;

                    return (
                      <div
                        key={rec.id}
                        className="border border-[#C9A86A]/20 bg-[#07130E] px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[#C9A86A]">{rec.recordLabel}</span>
                          {showKey && (
                            <span className={match ? 'text-emerald-300' : 'text-amber-300'}>
                              {match ? 'Matches Key' : 'Mismatch'}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#F2E4C4] mt-1">
                          Guest Pick: <strong>{guestPick}</strong>
                        </p>
                        {showKey && (
                          <p className="text-[#BFB49C] mt-0.5">
                            Answer: {answer} ({rec.clues[2]})
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="text-xs text-[#BFB49C] mb-3">
                  Status:{' '}
                  <span className="font-mono uppercase text-[#DFCA9B]">{ch4.catalogueStatus}</span>{' '}
                  {guestProfiles.length > 0 && (
                    <span className="font-mono text-[#DFCA9B]">
                      · {catalogueSolvedGuestsCount}/{guestProfiles.length} Investigators Solved
                    </span>
                  )}
                  {showKey && (
                    <span className={catalogueMatchesKey ? 'text-emerald-300' : 'text-amber-300'}>
                      {' '}
                      · {catalogueMatchesKey ? 'All 4 match key' : 'Incomplete/mismatch'}
                    </span>
                  )}
                </p>

                {guestProfiles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {guestProfiles.map((guest) => {
                      const gStatus = ch4.catalogueStatusByGuest?.[guest.guestId] || 'none';
                      return (
                        <span
                          key={guest.guestId}
                          className={`px-2 py-0.5 text-[10px] border ${
                            gStatus === 'correct'
                              ? 'border-emerald-400/50 bg-emerald-950/30 text-emerald-200'
                              : gStatus === 'incorrect'
                                ? 'border-red-400/45 text-red-200'
                                : 'border-[#C9A86A]/25 text-[#BFB49C]'
                          }`}
                        >
                          {guest.name}: {gStatus === 'correct' ? 'Solved' : gStatus === 'incorrect' ? 'Retry' : 'Pending'}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Approve Restored Dossiers?',
                      description:
                        'Marks the four dossiers matched and advances guests to the Publication Order puzzle.',
                      confirmLabel: 'Approve Dossiers',
                      run: hostApproveChapter4Catalogue,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B]"
                >
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.2} />
                  <span>Approve Dossiers</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Reject Dossier Matching?',
                      description:
                        'Displays "THE DOSSIERS REMAIN UNRESTORED" without revealing which match is wrong.',
                      confirmLabel: 'Reject Dossiers',
                      run: hostRejectChapter4Catalogue,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-xs uppercase tracking-[0.15em]"
                >
                  <XCircle className="w-4 h-4" strokeWidth={1.2} />
                  <span>Reject</span>
                </button>
              </div>
            </div>

            {/* Publication Order Review */}
            <div className="archival-card p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-display font-semibold text-[#F2E4C4] pb-3 mb-4 border-b border-[#C9A86A]/20">
                  Stage I-B — Publication Order Verification
                </h3>

                <div className="space-y-2 mb-4">
                  {ch4.chronologyOrder.map((bookId, idx) => {
                    const opt = resolved.chapter4BookOptions.find((b) => b.id === bookId);
                    const expectedId = resolved.chapter4ChronologyOrderBookIds[idx];
                    const match = bookId === expectedId;
                    return (
                      <div
                        key={bookId}
                        className="border border-[#C9A86A]/20 bg-[#07130E] px-3.5 py-2.5 flex items-center justify-between text-xs"
                      >
                        <span className="text-[#F2E4C4]">
                          <strong className="font-mono text-[#C9A86A] mr-2">0{idx + 1}.</strong>
                          {opt?.title}
                        </span>
                        {showKey && (
                          <span className={match ? 'text-emerald-300' : 'text-amber-300'}>
                            {match ? 'Correct Slot' : 'Out of Order'}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {showKey && (
                  <p className="text-xs text-[#BFB49C] mb-2">
                    Target:{' '}
                    {resolved.isClassicPreset
                      ? '1597 Romeo & Juliet → 1818 Frankenstein → 1865 Alice → 1925 Gatsby'
                      : resolved.chapter4ChronologyOrderBookIds
                          .map((bid) => resolved.chapter4BookOptions.find((b) => b.id === bid)?.title || bid)
                          .join(' → ')}
                  </p>
                )}

                <p className="text-xs text-[#BFB49C] mb-3">
                  Status:{' '}
                  <span className="font-mono uppercase text-[#DFCA9B]">
                    {ch4.chronologyStatus}
                  </span>
                  {guestProfiles.length > 0 && (
                    <span className="font-mono text-[#DFCA9B]">
                      {' '}
                      · {chronologySolvedGuestsCount}/{guestProfiles.length} Investigators Solved
                    </span>
                  )}
                  {showKey && (
                    <span className={chronologyMatchesKey ? ' text-emerald-300' : ' text-amber-300'}>
                      {' '}
                      · {chronologyMatchesKey ? 'Exact match' : 'Sequence mismatch'}
                    </span>
                  )}
                </p>

                {guestProfiles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {guestProfiles.map((guest) => {
                      const gStatus = ch4.chronologyStatusByGuest?.[guest.guestId] || 'none';
                      return (
                        <span
                          key={guest.guestId}
                          className={`px-2 py-0.5 text-[10px] border ${
                            gStatus === 'correct'
                              ? 'border-emerald-400/50 bg-emerald-950/30 text-emerald-200'
                              : gStatus === 'incorrect'
                                ? 'border-red-400/45 text-red-200'
                                : 'border-[#C9A86A]/25 text-[#BFB49C]'
                          }`}
                        >
                          {guest.name}:{' '}
                          {gStatus === 'correct'
                            ? 'Solved'
                            : gStatus === 'incorrect'
                              ? 'Retry'
                              : 'Pending'}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Approve Publication Order?',
                      description:
                        'Displays "THE CHRONOLOGY IS RESTORED" and lets guests enter The Archivist’s Index.',
                      confirmLabel: 'Approve Order',
                      run: hostApproveChapter4Chronology,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B]"
                >
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.2} />
                  <span>Approve Order</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Reject Publication Order?',
                      description: 'Returns the cards to guests for reordering.',
                      confirmLabel: 'Reject Order',
                      run: hostRejectChapter4Chronology,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-xs uppercase tracking-[0.15em]"
                >
                  <XCircle className="w-4 h-4" strokeWidth={1.2} />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Stage II — THE ARCHIVIST'S INDEX (Rule, 12 Numerical Riddles, Coordinates & Words) */}
        <section className="archival-folio p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#C9A86A]/20">
            <div>
              <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                Stage II — The Archivist’s Index (Rule, 12 Riddles &amp; Words)
              </h2>
              <p className="text-xs text-[#BFB49C] mt-1">
                Verify the Archivist’s Rule, approve/reject individual riddle numbers and hidden
                words, or edit any riddle, fragment, coordinate, and insert leaf below.
                {guestProfiles.length > 0 && (
                  <span className="font-mono text-[#DFCA9B]">
                    {' '}
                    · {enteredIndexCount}/{guestProfiles.length} Entered Index
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onRequestConfirm({
                    title: ch4.codesUnlockedByHost
                      ? 'Hide The Archivist’s Index?'
                      : 'Reveal The Archivist’s Index?',
                    description: ch4.codesUnlockedByHost
                      ? 'Hides Stage II (Rule & 4 Dossiers) from the guest view.'
                      : 'Reveals Stage II (The Archivist’s Rule & Four Dossiers) without showing Page–Line–Word until earned.',
                    confirmLabel: ch4.codesUnlockedByHost ? 'Hide Index' : 'Reveal Index',
                    run: () => hostToggleChapter4CodesUnlocked(!ch4.codesUnlockedByHost),
                  })
                }
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.15em] border ${
                  ch4.codesUnlockedByHost
                    ? 'border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E]'
                    : 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold hover:bg-[#DFCA9B]'
                }`}
              >
                {ch4.codesUnlockedByHost ? (
                  <>
                    <Lock className="w-3.5 h-3.5" strokeWidth={1.15} />
                    <span>Hide Index</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5" strokeWidth={1.15} />
                    <span>Reveal The Archivist’s Index</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={hostApproveAllMatchingChapter4Riddles}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A86A]/45 text-[#DFCA9B] text-xs uppercase tracking-[0.15em] hover:bg-[#11281E]"
              >
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.2} />
                <span>Verify Matching Riddles</span>
              </button>

              <button
                type="button"
                onClick={hostApproveAllMatchingChapter4Words}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B]"
              >
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.2} />
                <span>Verify Matching Words</span>
              </button>
            </div>
          </div>

          {/* Active Single Scribe Lock Status & Control */}
          <div className="archival-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs">
              <Users className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.2} />
              <div>
                <span className="uppercase tracking-[0.14em] text-[#C9A86A] font-semibold">
                  Active Stage II-B &amp; III Scribe:
                </span>{' '}
                <strong className="text-[#F2E4C4]">
                  {ch4.activeScribeName || 'Unclaimed (First to edit claims lock)'}
                </strong>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => claimChapter4Scribe()}
                className="px-3 py-1.5 border border-[#C9A86A]/45 text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E]"
              >
                Claim Scribe for Host
              </button>
              {guestProfiles.length > 0 && (
                <select
                  aria-label="Assign Active Scribe to investigator"
                  value={ch4.activeScribeGuestId || ''}
                  onChange={(e) => {
                    const g = guestProfiles.find((p) => p.guestId === e.target.value);
                    if (g) claimChapter4Scribe(g.guestId, g.name);
                  }}
                  className="bg-[#07130E] border border-[#C9A86A]/35 px-2.5 py-1.5 text-[11px] text-[#EDE3CE]"
                >
                  <option value="">Assign Scribe to Guest...</option>
                  {guestProfiles.map((g) => (
                    <option key={g.guestId} value={g.guestId}>
                      {g.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Stage II-A: The Archivist's Rule Verification & Fragment Editor */}
          <div className="archival-card p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#C9A86A]/20">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                  Stage II-A · Indexing Principle
                </p>
                <h3 className="text-lg font-display font-semibold text-[#F2E4C4]">
                  The Archivist’s Rule — Fragment Order &amp; Text
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#BFB49C] mr-1">
                  Status:{' '}
                  <strong className="font-mono uppercase text-[#DFCA9B]">{ch4.ruleStatus}</strong>
                  {guestProfiles.length > 0 && (
                    <span className="font-mono text-[#DFCA9B]">
                      {' '}
                      · {ruleSolvedGuestsCount}/{guestProfiles.length} Solved
                    </span>
                  )}
                  {showKey && (
                    <span className={ruleMatchesKey ? ' text-emerald-300' : ' text-amber-300'}>
                      {' '}
                      · {ruleMatchesKey ? 'Matches Rule Order' : 'Out of Order'}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={hostApproveChapter4Rule}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.12em] font-semibold hover:bg-[#DFCA9B]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.2} />
                  <span>Approve Rule</span>
                </button>
                <button
                  type="button"
                  onClick={hostRejectChapter4Rule}
                  className="inline-flex items-center gap-1 px-3 py-1.5 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-[11px] uppercase tracking-[0.12em]"
                >
                  <XCircle className="w-3.5 h-3.5" strokeWidth={1.2} />
                  <span>Reject</span>
                </button>
              </div>
            </div>

            {guestProfiles.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {guestProfiles.map((guest) => {
                  const gStatus = ch4.ruleStatusByGuest?.[guest.guestId] || 'none';
                  return (
                    <span
                      key={guest.guestId}
                      className={`px-2 py-0.5 text-[10px] border ${
                        gStatus === 'correct'
                          ? 'border-emerald-400/50 bg-emerald-950/30 text-emerald-200'
                          : gStatus === 'submitted'
                            ? 'border-amber-400/55 text-amber-200'
                            : gStatus === 'incorrect'
                              ? 'border-red-400/45 text-red-200'
                              : 'border-[#C9A86A]/25 text-[#BFB49C]'
                      }`}
                    >
                      {guest.name}:{' '}
                      {gStatus === 'correct'
                        ? 'Solved'
                        : gStatus === 'submitted'
                          ? 'Submitted'
                          : gStatus === 'incorrect'
                            ? 'Retry'
                            : 'Pending'}
                    </span>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ch4.ruleOrder.map((sym, idx) => {
                const cfg = ch4.codeConfigs[sym];
                const expectedSym = resolved.chapter4RuleOrderSymbols[idx];
                const slotCorrect = sym === expectedSym;
                return (
                  <div
                    key={sym}
                    className="border border-[#C9A86A]/25 bg-[#07130E] p-3 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[#C9A86A]">
                        Guest Slot 0{idx + 1}: {cfg.symbolLabel}
                      </span>
                      {showKey && (
                        <span className={slotCorrect ? 'text-emerald-300' : 'text-amber-300'}>
                          {slotCorrect ? 'Correct Slot' : `Expected: ${expectedSym}`}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={cfg.ruleFragmentText}
                      onChange={(e) =>
                        hostUpdateChapter4CodeConfig(sym, { ruleFragmentText: e.target.value })
                      }
                      aria-label={`Rule fragment text for ${cfg.symbolLabel}`}
                      className="w-full bg-[#091711] border border-[#C9A86A]/25 px-2.5 py-1.5 text-xs text-[#EDE3CE]"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stage II-B: Four Dossiers, 12 Numerical Riddles, Coordinates & Words */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {SYMBOL_ORDER.map((sym, idx) => {
              const cfg = ch4.codeConfigs[sym];
              const sub = ch4.wordSubmissions[sym];
              const rSubs = ch4.riddleSubmissions[sym];
              const matchesExpectedWord =
                sub.enteredWord.trim().toUpperCase() === cfg.expectedWord.trim().toUpperCase() &&
                cfg.expectedWord.trim().length > 0;
              const resolvedInsertWord = resolveInsertWord(cfg.insertLines, cfg.line, cfg.word);
              const insertMatchesExpected =
                resolvedInsertWord !== null &&
                resolvedInsertWord === cfg.expectedWord.trim().toUpperCase();

              return (
                <div key={sym} className="archival-card p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#C9A86A]/20">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        Dossier 0{idx + 1} · {cfg.dossierTitle}
                      </p>
                      <h3 className="text-lg font-display font-semibold text-[#F2E4C4] mt-0.5">
                        {cfg.bookTitle}
                      </h3>
                    </div>
                    <CipherSymbolIcon
                      symbol={sym}
                      symbolOverride={resolved.symbolOverrideBySlot[sym]}
                      className="w-10 h-10 shrink-0"
                    />
                  </div>

                  {/* Three Numerical Riddles Review & Editor */}
                  <div className="space-y-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                      Three Numerical Riddles (Construct Coordinate)
                    </p>
                    {cfg.riddles.map((riddle, rIdx) => {
                      const typedIdx = rIdx as 0 | 1 | 2;
                      const rSub = rSubs[typedIdx];
                      const val = rSub.enteredValue.trim();
                      const rMatch = val.length > 0 && Number(val) === riddle.expectedAnswer;
                      return (
                        <div
                          key={riddle.id}
                          className="border border-[#C9A86A]/25 bg-[#07130E] p-3 space-y-2 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                              {RIDDLE_LABELS[typedIdx]}
                            </span>
                            <div className="flex items-center gap-2 text-[11px]">
                              <span className="text-[#BFB49C]">
                                Guest:{' '}
                                <strong className="font-mono text-[#F2E4C4]">{val || '—'}</strong>
                              </span>
                              {showKey && (
                                <span className={rMatch ? 'text-emerald-300' : 'text-amber-300'}>
                                  (Key: {riddle.expectedAnswer}
                                  {val ? (rMatch ? ' ✓' : ' ✗') : ''})
                                </span>
                              )}
                              <span className="font-mono uppercase text-[10px] text-[#DFCA9B]">
                                [{rSub.status}]
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-[1fr_76px] gap-2">
                            <textarea
                              rows={2}
                              value={riddle.prompt}
                              onChange={(e) =>
                                hostUpdateChapter4RiddleConfig(sym, typedIdx, {
                                  prompt: e.target.value,
                                })
                              }
                              aria-label={`${cfg.dossierTitle} riddle ${rIdx + 1} prompt`}
                              className="w-full bg-[#091711] border border-[#C9A86A]/25 px-2.5 py-1.5 text-xs text-[#EDE3CE]"
                            />
                            <div>
                              <label className="block text-[9px] uppercase tracking-[0.12em] text-[#BFB49C] mb-0.5">
                                Answer
                              </label>
                              <input
                                type="number"
                                min={1}
                                value={riddle.expectedAnswer}
                                onChange={(e) =>
                                  hostUpdateChapter4RiddleConfig(sym, typedIdx, {
                                    expectedAnswer: Math.max(1, Number(e.target.value) || 1),
                                  })
                                }
                                className="w-full bg-[#091711] border border-[#C9A86A]/25 px-2 py-1.5 font-mono text-[#DFCA9B]"
                              />
                            </div>
                          </div>

                          {showKey && (
                            <p className="text-[11px] italic text-[#BFB49C]/85">
                              Source: {riddle.sourceHint}
                            </p>
                          )}

                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => hostApproveChapter4Riddle(sym, typedIdx)}
                              className="px-2.5 py-1 bg-[#C9A86A] text-[#091711] text-[10px] uppercase tracking-[0.12em] font-semibold hover:bg-[#DFCA9B]"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => hostRejectChapter4Riddle(sym, typedIdx)}
                              className="px-2.5 py-1 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-[10px] uppercase tracking-[0.12em]"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Guest Word Submission Review */}
                  <div className="border border-[#C9A86A]/25 bg-[#07130E] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#BFB49C]">
                        Guest Word Entry:{' '}
                        <strong className="font-mono text-sm text-[#F2E4C4] uppercase">
                          {sub.enteredWord.trim() || '— None —'}
                        </strong>
                      </span>
                      {showKey && (
                        <span className="text-[#BFB49C]">
                          Expected:{' '}
                          <strong className="font-mono text-[#DFCA9B]">{cfg.expectedWord}</strong>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#BFB49C]">
                        Status: <span className="uppercase text-[#DFCA9B]">{sub.status}</span>
                        {showKey && sub.enteredWord.trim() && (
                          <span
                            className={
                              matchesExpectedWord ? ' text-emerald-300' : ' text-amber-300'
                            }
                          >
                            {' '}
                            · {matchesExpectedWord ? 'Matches Expected' : 'Mismatch'}
                          </span>
                        )}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => hostApproveChapter4Word(sym)}
                          className="px-2.5 py-1 bg-[#C9A86A] text-[#091711] uppercase tracking-[0.12em] font-semibold hover:bg-[#DFCA9B]"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => hostRejectChapter4Word(sym)}
                          className="px-2.5 py-1 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] uppercase tracking-[0.12em]"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Dossier Metadata, Synchronized Coordinates & Insert Text */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] mb-1">
                        Dossier Title
                      </label>
                      <input
                        type="text"
                        value={cfg.dossierTitle}
                        onChange={(e) =>
                          hostUpdateChapter4CodeConfig(sym, { dossierTitle: e.target.value })
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2.5 py-1.5 text-[#F2E4C4]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] mb-1">
                        Book Title
                      </label>
                      <input
                        type="text"
                        value={cfg.bookTitle}
                        onChange={(e) =>
                          hostUpdateChapter4CodeConfig(sym, { bookTitle: e.target.value })
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2.5 py-1.5 text-[#F2E4C4]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] mb-1">
                        Edition Label
                      </label>
                      <input
                        type="text"
                        value={cfg.editionLabel}
                        onChange={(e) =>
                          hostUpdateChapter4CodeConfig(sym, { editionLabel: e.target.value })
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2.5 py-1.5 text-[#F2E4C4]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-xs">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] mb-1">
                        Phys. Page
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={cfg.archivePage}
                        onChange={(e) =>
                          hostUpdateChapter4RiddleConfig(sym, 0, {
                            expectedAnswer: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2 py-1.5 font-mono text-[#DFCA9B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] mb-1">
                        Phys. Line
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={cfg.line}
                        onChange={(e) =>
                          hostUpdateChapter4RiddleConfig(sym, 1, {
                            expectedAnswer: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2 py-1.5 font-mono text-[#DFCA9B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] mb-1">
                        Phys. Word
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={cfg.word}
                        onChange={(e) =>
                          hostUpdateChapter4RiddleConfig(sym, 2, {
                            expectedAnswer: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2 py-1.5 font-mono text-[#DFCA9B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] mb-1">
                        Expected
                      </label>
                      <input
                        type="text"
                        value={cfg.expectedWord}
                        onChange={(e) =>
                          hostUpdateChapter4CodeConfig(sym, {
                            expectedWord: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2 py-1.5 font-mono uppercase text-[#DFCA9B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#C9A86A] mb-1">
                        Codex Page
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={cfg.digitalPage}
                        onChange={(e) =>
                          hostUpdateChapter4CodeConfig(sym, {
                            digitalPage: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2 py-1.5 font-mono text-[#DFCA9B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#C9A86A] mb-1">
                        Codex Line
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={cfg.digitalLine}
                        onChange={(e) =>
                          hostUpdateChapter4CodeConfig(sym, {
                            digitalLine: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2 py-1.5 font-mono text-[#DFCA9B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.14em] text-[#C9A86A] mb-1">
                        Codex Word
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={cfg.digitalWord}
                        onChange={(e) =>
                          hostUpdateChapter4CodeConfig(sym, {
                            digitalWord: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2 py-1.5 font-mono text-[#DFCA9B]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <label className="text-[10px] uppercase tracking-[0.14em] text-[#BFB49C]">
                        Archival Insert Lines (1 line per row)
                      </label>
                      <span
                        className={`font-mono text-[10px] ${
                          insertMatchesExpected ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        Insert Check (L{cfg.line} W{cfg.word}):{' '}
                        {resolvedInsertWord ? `"${resolvedInsertWord}"` : 'Out of bounds'}{' '}
                        {insertMatchesExpected ? '✓' : `≠ ${cfg.expectedWord}`}
                      </span>
                    </div>
                    <textarea
                      rows={Math.max(2, cfg.insertLines.length)}
                      value={cfg.insertLines.join('\n')}
                      onChange={(e) =>
                        hostUpdateChapter4CodeConfig(sym, {
                          insertLines: e.target.value.split('\n'),
                        })
                      }
                      className="w-full bg-[#07130E] border border-[#C9A86A]/25 p-2.5 text-xs leading-relaxed text-[#EDE3CE]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Printable Materials Studio (5 Kits + Individual Inserts) */}
        <section className="archival-folio p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#C9A86A]/20">
            <div>
              <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                Printable Physical Materials Studio
              </h2>
              <p className="text-xs text-[#BFB49C] mt-1">
                Print directly or download ready-to-print HTML sheets reflecting any live edits to
                your riddles, rule fragments, coordinates, or archival inserts.
              </p>
            </div>
          </div>

          {/* 5 Printable Kits */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
            {(
              [
                {
                  id: 'dossier-covers',
                  title: '4 Dossier Covers',
                  desc: 'Sealed folder covers with emblems, clues & blank index boxes.',
                },
                {
                  id: 'riddle-cards',
                  title: '12 Riddle Cards',
                  desc: 'All 12 numerical riddle cards (3 per dossier) ready to cut.',
                },
                {
                  id: 'rule-fragments',
                  title: '4 Rule Fragments',
                  desc: 'Four scrambled indexing rule slips to hide inside dossiers.',
                },
                {
                  id: 'book-inserts',
                  title: '4 Book Inserts',
                  desc: 'Ivory numbered insert leaves placed inside the 4 books.',
                },
                {
                  id: 'answer-key',
                  title: 'Host Answer Key',
                  desc: 'Complete Host-only sheet with all 12 solutions & sources.',
                },
              ] as const
            ).map((kit) => (
              <div
                key={kit.id}
                className="archival-card p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <p className="font-display text-lg font-semibold text-[#F2E4C4]">{kit.title}</p>
                  <p className="text-xs text-[#BFB49C] mt-1 leading-relaxed">{kit.desc}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#C9A86A]/15">
                  <button
                    type="button"
                    onClick={() => triggerPrintTarget(kit.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#C9A86A] text-[#091711] text-[10px] uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B]"
                  >
                    <Printer className="w-3 h-3" strokeWidth={1.2} />
                    <span>Print</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadKit(kit.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#C9A86A]/45 text-[#DFCA9B] text-[10px] uppercase tracking-[0.14em] hover:bg-[#11281E]"
                  >
                    <Download className="w-3 h-3" strokeWidth={1.2} />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Individual Ivory Archival Insert Previews */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            {SYMBOL_ORDER.map((sym) => {
              const cfg = ch4.codeConfigs[sym];
              const resolvedInsertWord = resolveInsertWord(cfg.insertLines, cfg.line, cfg.word);
              return (
                <div key={sym} className="archival-parchment-sheet p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 pb-3 mb-4 border-b border-[#8A6C34]/35">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21]">
                          Archival Insert · {cfg.symbolLabel}
                        </p>
                        <h3 className="font-display text-xl font-semibold text-[#241B14]">
                          {cfg.bookTitle}
                        </h3>
                      </div>
                      <CipherSymbolIcon
                        symbol={sym}
                        symbolOverride={resolved.symbolOverrideBySlot[sym]}
                        variant="dark-on-ivory"
                        className="w-10 h-10"
                      />
                    </div>

                    <p className="text-center font-mono text-[11px] uppercase tracking-[0.24em] text-[#5A4A3A] mb-4">
                      PAGE {cfg.archivePage}
                    </p>

                    <div className="space-y-2 mb-5">
                      {cfg.insertLines.map((line, i) => (
                        <div key={i} className="flex items-baseline gap-3">
                          <span className="font-mono text-xs text-[#6B1B21] w-5 shrink-0">
                            {i + 1}.
                          </span>
                          <p className="font-serif text-base text-[#241B14]">{line}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#8A6C34]/30">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => triggerPrintTarget(sym)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#6B1B21] text-[#F7EFE0] text-[11px] uppercase tracking-[0.14em] hover:bg-[#521419]"
                      >
                        <Printer className="w-3.5 h-3.5" strokeWidth={1.15} />
                        <span>Print Insert</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadKit('book-inserts', sym)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#8A6C34]/60 text-[#241B14] text-[11px] uppercase tracking-[0.14em] hover:bg-[#E7D8BE]"
                      >
                        <Download className="w-3.5 h-3.5" strokeWidth={1.15} />
                        <span>Download Sheet</span>
                      </button>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5A4A3A]">
                      L{cfg.line}·W{cfg.word} = {resolvedInsertWord || '—'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Stage III & Physical Finale Controls (§12–§18) */}
        <section className="archival-folio p-6 sm:p-8 space-y-6">
          <h2 className="text-2xl font-display font-semibold text-[#F2E4C4] pb-4 border-b border-[#C9A86A]/20">
            Stage III — Final Instruction &amp; Physical Finale Controls
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Final Four-Word Arrangement Approval */}
            <div className="archival-card p-5 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-lg font-display font-semibold text-[#F2E4C4] mb-2">
                  Guest Four-Word Arrangement
                </h3>
                <div className="border border-[#C9A86A]/25 bg-[#07130E] p-4 mb-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                    Submitted / Current Order
                  </p>
                  <p className="font-display text-2xl text-[#F2E4C4] tracking-[0.1em]">
                    {arrangedMessageString || '— Not yet arranged —'}
                  </p>
                  {showKey && (
                    <p className="text-xs text-[#BFB49C] mt-2">
                      Expected:{' '}
                      <strong className="text-[#DFCA9B]">
                        {resolved.isClassicPreset
                          ? 'LOOK BEHIND THE CLOCK.'
                          : resolved.chapter4FinalMessageTarget}
                      </strong>{' '}
                      ·{' '}
                      <span
                        className={finalMessageMatchesKey ? 'text-emerald-300' : 'text-amber-300'}
                      >
                        {finalMessageMatchesKey ? 'Matches Target Order' : 'Out of Order'}
                      </span>
                    </p>
                  )}
                </div>
                <p className="text-xs text-[#BFB49C]">
                  Status:{' '}
                  <span className="font-mono uppercase text-[#DFCA9B]">
                    {ch4.finalMessageStatus}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Accept Final Message?',
                      description: `Reveals the dramatic parchment display of "${
                        resolved.isClassicPreset
                          ? 'LOOK BEHIND THE CLOCK.'
                          : resolved.chapter4FinalMessageTarget
                      }" to the guests.`,
                      confirmLabel: 'Accept Message',
                      run: hostApproveChapter4FinalMessage,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B]"
                >
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.2} />
                  <span>Accept Final Message</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Reject Final Message?',
                      description:
                        'Displays "THE MESSAGE REMAINS UNRESOLVED. / The words have been recovered. Their order has not."',
                      confirmLabel: 'Reject Message',
                      run: hostRejectChapter4FinalMessage,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-xs uppercase tracking-[0.15em]"
                >
                  <XCircle className="w-4 h-4" strokeWidth={1.2} />
                  <span>Reject</span>
                </button>
              </div>
            </div>

            {/* Step-by-Step Physical Finale Triggers */}
            <div className="archival-card p-5 space-y-3">
              <h3 className="text-lg font-display font-semibold text-[#F2E4C4] mb-2">
                Physical Clock, Envelope &amp; Final Truth Sequence
              </h3>

              <button
                type="button"
                disabled={ch4.envelopeRecoveredByHost}
                onClick={() =>
                  onRequestConfirm({
                    title: 'Confirm Envelope Has Been Recovered?',
                    description:
                      'Press only after guests have physically located the sealed envelope behind the clock. Displays "THE FINAL RECORD" prompt.',
                    confirmLabel: 'THE ENVELOPE HAS BEEN RECOVERED',
                    run: hostMarkEnvelopeRecovered,
                  })
                }
                className="w-full flex items-center justify-between px-4 py-3 border border-[#C9A86A]/45 bg-[#07130E] text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A] disabled:opacity-45"
              >
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.15} />
                  <span>1. THE ENVELOPE HAS BEEN RECOVERED</span>
                </span>
                <span>{ch4.envelopeRecoveredByHost ? 'Confirmed' : 'Confirm'}</span>
              </button>

              <button
                type="button"
                disabled={ch4.letterUnlockedByHost}
                onClick={() =>
                  onRequestConfirm({
                    title: resolved.isClassicPreset
                      ? "Open Alice's Final Letter?"
                      : `Open ${resolved.victimName}'s Final Letter?`,
                    description: resolved.isClassicPreset
                      ? "Unseals Alice's letter digitally on parchment alongside the physical letter."
                      : `Unseals ${resolved.victimName}'s final letter digitally on parchment.`,
                    confirmLabel: 'OPEN THE FINAL LETTER',
                    run: hostUnlockAliceLetter,
                  })
                }
                className="w-full flex items-center justify-between px-4 py-3 border border-[#C9A86A]/45 bg-[#07130E] text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A] disabled:opacity-45"
              >
                <span className="flex items-center gap-2">
                  <MailOpen className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.15} />
                  <span>2. OPEN THE FINAL LETTER</span>
                </span>
                <span>{ch4.letterUnlockedByHost ? 'Opened' : 'Unlock'}</span>
              </button>

              <button
                type="button"
                disabled={ch4.explanationUnlockedByHost}
                onClick={() =>
                  onRequestConfirm({
                    title: resolved.isClassicPreset
                      ? 'Reveal THE MYSTERY OF ALICE?'
                      : `Reveal ${resolved.mysteryExplanationTitle}?`,
                    description: resolved.isClassicPreset
                      ? 'Reveals that Alice genuinely died inside the Archive, yet was brought back to life through a mysterious potion.'
                      : `Reveals the complete final explanation for ${resolved.victimName}.`,
                    confirmLabel: 'Reveal Explanation',
                    run: hostUnlockMysteryExplanation,
                  })
                }
                className="w-full flex items-center justify-between px-4 py-3 border border-[#C9A86A]/45 bg-[#07130E] text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A] disabled:opacity-45"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.15} />
                  <span>
                    {resolved.isClassicPreset
                      ? '3. REVEAL THE MYSTERY OF ALICE'
                      : `3. REVEAL ${resolved.mysteryExplanationTitle}`}
                  </span>
                </span>
                <span>{ch4.explanationUnlockedByHost ? 'Revealed' : 'Unlock'}</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={ch4.completed}
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Mark Chapter IV Complete?',
                      description:
                        'Marks Chapter IV — The Final Cipher as completed ("THE ARCHIVE IS COMPLETE").',
                      confirmLabel: 'Complete Chapter IV',
                      run: closeTheArchiveChapter4,
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B] disabled:opacity-45"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.2} />
                  <span>{ch4.completed ? 'Chapter IV Complete' : 'Mark Complete'}</span>
                </button>

                <button
                  type="button"
                  disabled={state.unlockedChapters.epilogue}
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Unlock Epilogue — The Truth?',
                      description:
                        'Opens the Epilogue page for presenting certificates and goodie bags.',
                      confirmLabel: 'Unlock Epilogue',
                      run: () => setChapterUnlocked('epilogue', true),
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 border border-[#C9A86A]/45 text-[#DFCA9B] text-xs uppercase tracking-[0.14em] hover:bg-[#11281E] disabled:opacity-45"
                >
                  <KeyRound className="w-3.5 h-3.5" strokeWidth={1.2} />
                  <span>
                    {state.unlockedChapters.epilogue ? 'Epilogue Open' : 'Unlock Epilogue'}
                  </span>
                </button>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  disabled={!state.unlockedChapters.epilogue}
                  onClick={() =>
                    onRequestConfirm({
                      title: ch4.timeSecretUnlockedByHost
                        ? "Hide THE ARCHIVIST'S LAST PAGE?"
                        : "Unlock Second Ending: THE ARCHIVIST'S LAST PAGE (TIME)?",
                      description: ch4.timeSecretUnlockedByHost
                        ? 'Conceals the TIME postscript section on the Epilogue page.'
                        : 'Reveal ONLY after the table thinks the Alice Epilogue is completely finished. Discloses the hidden TIME theme uniting all four volumes.',
                      confirmLabel: ch4.timeSecretUnlockedByHost
                        ? 'Hide Last Page'
                        : 'Unlock Secret of TIME',
                      run: () => hostToggleTimeSecret(!ch4.timeSecretUnlockedByHost),
                    })
                  }
                  className={`w-full flex items-center justify-between px-4 py-3 border text-xs uppercase tracking-[0.14em] transition-colors disabled:opacity-40 ${
                    ch4.timeSecretUnlockedByHost
                      ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4]'
                      : 'border-[#C9A86A]/65 bg-[#07130E] text-[#DFCA9B] hover:border-[#C9A86A]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-left">
                    <Clock className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.2} />
                    <span>4. UNLOCK THE ARCHIVIST’S LAST PAGE (SECRET OF TIME)</span>
                  </span>
                  <span className="shrink-0 ml-2">
                    {ch4.timeSecretUnlockedByHost ? 'Revealed' : 'Unlock After Epilogue'}
                  </span>
                </button>

                {guestProfiles.length > 0 && (
                  <div className="border border-[#C9A86A]/20 bg-[#07130E] px-3 py-2 space-y-1.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                      {timeRequestedCount}/{guestProfiles.length} Investigators Requested Secret of
                      TIME
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {guestProfiles.map((g) => {
                        const req = Boolean(ch4.timeSecretRequestsByGuest?.[g.guestId]);
                        return (
                          <span
                            key={g.guestId}
                            className={`px-2 py-0.5 text-[10px] border ${
                              req
                                ? 'border-emerald-400/50 bg-emerald-950/30 text-emerald-200'
                                : 'border-[#C9A86A]/20 text-[#BFB49C]'
                            }`}
                          >
                            {g.name}: {req ? 'Requested' : 'Waiting'}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Host's Final Words — Read-Aloud Presentation (§16) */}
        <section className="archival-folio-ornate p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-5 border-b border-[#C9A86A]/20">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
                Host-Only Script (§16)
              </p>
              <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                Host’s Final Words (Read Aloud After Final Explanation)
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => hostToggleClosingWords(!ch4.closingWordsUnlockedByHost)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.15em] border transition-colors ${
                  ch4.closingWordsUnlockedByHost
                    ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4]'
                    : 'border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E]'
                }`}
              >
                {ch4.closingWordsUnlockedByHost ? (
                  <EyeOff className="w-3.5 h-3.5" strokeWidth={1.2} />
                ) : (
                  <Eye className="w-3.5 h-3.5" strokeWidth={1.2} />
                )}
                <span>
                  {ch4.closingWordsUnlockedByHost
                    ? 'Hide Closing Words on Epilogue'
                    : 'Show Closing Words on Epilogue'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSpeechModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B]"
              >
                <Maximize2 className="w-4 h-4" strokeWidth={1.2} />
                <span>Open Read-Aloud Mode</span>
              </button>
            </div>
          </div>

          <div className="max-w-2xl space-y-3 font-display italic text-xl leading-relaxed text-[#EDE3CE]/95">
            {resolved.hostFinalSpeechParagraphs.map((line, i) => (
              <p key={i} className={i >= 5 ? 'text-[#DFCA9B] font-semibold' : ''}>
                {line}
              </p>
            ))}
          </div>
        </section>

        {/* 6. Second Ending Preview — THE ARCHIVIST'S LAST PAGE (Secret of TIME) */}
        <section className="archival-folio p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-5 border-b border-[#C9A86A]/20">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
                Host-Only Second Ending · After Epilogue
              </p>
              <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                The Archivist’s Last Page (The Secret of TIME)
              </h2>
              {guestProfiles.length > 0 && (
                <p className="font-mono text-[11px] text-[#DFCA9B] mt-1">
                  Guest Bottom-of-Epilogue Requests: {timeRequestedCount}/{guestProfiles.length}
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={!state.unlockedChapters.epilogue}
              onClick={() =>
                onRequestConfirm({
                  title: ch4.timeSecretUnlockedByHost
                    ? "Hide THE ARCHIVIST'S LAST PAGE?"
                    : "Unlock THE ARCHIVIST'S LAST PAGE (Secret of TIME)?",
                  description: ch4.timeSecretUnlockedByHost
                    ? 'Hides the final TIME postscript from the guest Epilogue page.'
                    : 'Releases the final TIME revelation at the bottom of the Epilogue page once guests believe the mystery has concluded.',
                  confirmLabel: ch4.timeSecretUnlockedByHost ? 'Hide Last Page' : 'Unlock Last Page',
                  run: () => hostToggleTimeSecret(!ch4.timeSecretUnlockedByHost),
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] disabled:opacity-40 self-start sm:self-auto"
            >
              <Clock className="w-4 h-4" strokeWidth={1.2} />
              <span>
                {ch4.timeSecretUnlockedByHost
                  ? 'Hide Secret of TIME'
                  : 'Reveal Secret of TIME'}
              </span>
            </button>
          </div>

          <div className="max-w-2xl space-y-2.5 text-sm sm:text-base leading-relaxed text-[#EDE3CE]/90">
            {resolved.timeLastPage.introLines.map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
            <p className="font-display text-2xl font-semibold tracking-[0.16em] text-[#DFCA9B] py-1">
              {resolved.timeLastPage.secretWord}
            </p>
            {resolved.timeLastPage.outroLines.map((line, idx) => (
              <p key={idx} className="italic text-[#DFCA9B]/95">
                {line}
              </p>
            ))}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {resolved.timeLastPage.fourBooksReflection.map((item) => (
                <div
                  key={item.bookTitle}
                  className="border border-[#C9A86A]/25 bg-[#07130E] p-3 text-xs"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#C9A86A]">
                    {item.emblem}
                  </p>
                  <p className="font-display text-sm font-semibold text-[#F2E4C4] mt-0.5">
                    {item.bookTitle}
                  </p>
                  <p className="text-[#BFB49C] mt-1 leading-snug">{item.themeLine}</p>
                </div>
              ))}
            </div>
            <p className="pt-2 text-xs text-[#BFB49C]">
              {resolved.timeLastPage.closingPrompt} {resolved.timeLastPage.closingReveal}
            </p>
          </div>
        </section>
      </div>

      {/* Full-Screen Host Read-Aloud Presentation Overlay */}
      {speechModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Host Final Words Read-Aloud Presentation"
          className="no-print fixed inset-0 z-[100] bg-[#06100C]/98 flex items-start sm:items-center justify-center p-4 sm:p-10 py-6 overflow-y-auto"
        >
          <div className="max-w-3xl w-full archival-folio-ornate p-6 sm:p-10 relative text-center my-auto">
            <div className="sticky top-0 z-10 pb-4 mb-6 border-b border-[#C9A86A]/25 bg-[#091711]/95 space-y-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.3} />
                  <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]">
                    Host Presentation Mode · Deep Archival Narration
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setSpeechModalOpen(false);
                  }}
                  aria-label="Close read-aloud mode"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/45 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E]"
                >
                  <X className="w-4 h-4" strokeWidth={1.2} />
                  <span>Close</span>
                </button>
              </div>

              {/* Web Speech API Voice Controls */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-[#07130E] border border-[#C9A86A]/25 p-3">
                <div className="md:col-span-5 flex flex-wrap items-center gap-2">
                  {speechStatus === 'idle' ? (
                    <button
                      type="button"
                      onClick={() => speakFromIndex(0)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B]"
                    >
                      <Play className="w-3.5 h-3.5" strokeWidth={1.4} />
                      <span>Speak Aloud</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={togglePauseResumeSpeech}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B]"
                      >
                        {speechStatus === 'paused' ? (
                          <>
                            <Play className="w-3.5 h-3.5" strokeWidth={1.4} />
                            <span>Resume</span>
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5" strokeWidth={1.4} />
                            <span>Pause</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={stopSpeech}
                        className="inline-flex items-center gap-1.5 px-3 py-2 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-[11px] uppercase tracking-[0.14em]"
                      >
                        <Square className="w-3.5 h-3.5" strokeWidth={1.4} />
                        <span>Stop</span>
                      </button>
                    </>
                  )}
                </div>

                <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
                  <div>
                    <label
                      htmlFor="speech-voice-select"
                      className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#C9A86A] mb-1"
                    >
                      Voice
                    </label>
                    <select
                      id="speech-voice-select"
                      value={selectedVoiceUri}
                      onChange={(e) => setSelectedVoiceUri(e.target.value)}
                      className="w-full bg-[#091711] border border-[#C9A86A]/30 px-2 py-1.5 text-[11px] text-[#EDE3CE]"
                    >
                      {voices.length === 0 ? (
                        <option value="">System Default Voice</option>
                      ) : (
                        voices.map((v) => (
                          <option key={v.voiceURI} value={v.voiceURI}>
                            {v.name} ({v.lang})
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="speech-pitch-range"
                      className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#C9A86A] mb-1"
                    >
                      Deep Pitch ({speechPitch.toFixed(2)})
                    </label>
                    <input
                      id="speech-pitch-range"
                      type="range"
                      min="0.4"
                      max="1.2"
                      step="0.02"
                      value={speechPitch}
                      onChange={(e) => setSpeechPitch(Number(e.target.value))}
                      className="w-full accent-[#C9A86A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="speech-rate-range"
                      className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#C9A86A] mb-1"
                    >
                      Pace ({speechRate.toFixed(2)}x)
                    </label>
                    <input
                      id="speech-rate-range"
                      type="range"
                      min="0.55"
                      max="1.2"
                      step="0.05"
                      value={speechRate}
                      onChange={(e) => setSpeechRate(Number(e.target.value))}
                      className="w-full accent-[#C9A86A]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <h2 className="text-xl sm:text-3xl font-display font-semibold text-[#F2E4C4] mb-6 sm:mb-8">
              THE ARCHIVIST’S CLOSING WORDS
            </h2>

            <div className="space-y-3 sm:space-y-5 font-display italic text-xl sm:text-3xl leading-[1.45] text-[#F2E4C4]">
              {resolved.hostFinalSpeechParagraphs.map((line, i) => {
                const isActive = activeSpeechIndex === i;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => speakFromIndex(i)}
                    title="Click to read from this passage"
                    className={`w-full text-center px-4 py-2 transition-all border ${
                      isActive
                        ? 'border-[#C9A86A] bg-[#163326]/90 text-[#F8EED8] shadow-[0_0_24px_rgba(201,168,106,0.25)] scale-[1.01]'
                        : i >= 5
                          ? 'border-transparent text-[#DFCA9B] font-semibold pt-2 hover:border-[#C9A86A]/25'
                          : 'border-transparent hover:border-[#C9A86A]/25'
                    }`}
                  >
                    {line}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
