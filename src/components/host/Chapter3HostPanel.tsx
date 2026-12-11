import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  MailOpen,
  RotateCcw,
  Unlock,
  XCircle,
} from 'lucide-react';
import { resolveActiveMystery } from '../../data/customMysteryResolver';
import { useArchive } from '../../context/ArchiveContext';
import {
  DEFAULT_CH3_SENTENCE_6,
  DEFAULT_CH3_SENTENCE_7,
  DEFAULT_CH3_SENTENCE_8,
  DEFAULT_CH3_WORDS_6,
  DEFAULT_CH3_WORDS_7,
  DEFAULT_CH3_WORDS_8,
  computeChapter3ActiveTurn,
  getChapter3Config,
} from '../../utils/chapter3Helpers';

interface PendingAction {
  title: string;
  description: string;
  confirmLabel: string;
  isDanger?: boolean;
  run: () => void;
}

export function Chapter3HostPanel({
  onRequestConfirm,
}: {
  onRequestConfirm: (action: PendingAction) => void;
}) {
  const {
    state,
    guestPresence,
    setChapterUnlocked,
    beginChapter3Examination,
    hostSelectChapter3Question,
    hostSelectChapter3Guest,
    hostToggleRevealQuestion,
    revealChapter3ChoiceResult,
    advanceChapter3NextQuestion,
    hostVerifyChapter3TypedAnswer,
    hostMarkChapter3Answer,
    hostToggleGuestEnvelope,
    hostResetChapter3Guest,
    openAllChapter3Envelopes,
    hostUnlockSixWordStage,
    hostSetEnvelopeWordBySize,
    hostSetTargetSentenceBySize,
    setChapter3GuestSlot,
    hostApproveChapter3Arrangement,
    hostRejectChapter3Arrangement,
    hostRevealChapter3Sentence,
    closeChapter3Examination,
    resetChapter3,
  } = useArchive();

  const [showQuizKey, setShowQuizKey] = useState(true);
  const [editingSize, setEditingSize] = useState<6 | 7 | 8 | null>(null);

  const ch3 = state.chapter3;
  const orderedProfiles = Object.values(state.guestProfiles || {}).sort(
    (a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.guestId.localeCompare(b.guestId)
  );
  const effectivePlayerCount =
    orderedProfiles.length > 0
      ? Math.min(8, orderedProfiles.length)
      : Math.max(1, ch3.guests.length);
  const ch3Cfg = getChapter3Config(effectivePlayerCount, ch3);
  const turn = computeChapter3ActiveTurn(ch3, orderedProfiles, state.investigatorNames);
  const activeEditSize = (editingSize ?? ch3Cfg.totalEnvelopes) as 6 | 7 | 8;

  const resolved = resolveActiveMystery(state);
  const quizQuestions = resolved.quizQuestions;
  const quizAnswerKey = resolved.quizAnswerKey;
  const quizSequence = quizQuestions.map((q) => q.id);

  const guestsOnChapter3Count = orderedProfiles.filter(
    (g) => guestPresence[g.guestId]?.activePage === 'six-word-story'
  ).length;
  const activeQuestion =
    quizQuestions.find((q) => q.id === ch3.activeQuestionId) || quizQuestions[0];
  const activeFlowIndex = Math.max(0, quizSequence.indexOf(activeQuestion.id));
  const activeQuestionOwner =
    orderedProfiles.length > 0
      ? orderedProfiles[
          ((activeFlowIndex % orderedProfiles.length) + orderedProfiles.length) %
            orderedProfiles.length
        ]
      : null;
  const answerKey = quizAnswerKey[activeQuestion.id];
  const activeGuestsList = Array.from(
    { length: orderedProfiles.length > 0 ? orderedProfiles.length : ch3.guests.length },
    (_, idx) =>
      ch3.guests[idx] || {
        guestIndex: idx,
        label: `Guest ${idx + 1}`,
        attempts: 0,
        correctCount: 0,
        earnedEnvelope: false,
      }
  );
  const earnedCount = activeGuestsList.filter((g) => g.earnedEnvelope).length;
  const isRevealed = ch3.revealedQuestionId === activeQuestion.id;
  const activeLockedChoice = ch3.pendingChoiceSubmissions?.[activeQuestion.id];
  const choiceSubmissions = Object.values(ch3.pendingChoiceSubmissions || {}).sort((a, b) => {
    if (a.status === 'locked' && b.status !== 'locked') return -1;
    if (a.status !== 'locked' && b.status === 'locked') return 1;
    return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
  });
  const pendingLockedChoiceCount = choiceSubmissions.filter(
    (s) => s.status === 'locked' && !ch3.answeredQuestions[s.questionId]
  ).length;
  const typedSubmissions = Object.values(ch3.pendingTypedSubmissions || {}).sort((a, b) => {
    if (a.status === 'pending_host' && b.status !== 'pending_host') return -1;
    if (a.status !== 'pending_host' && b.status === 'pending_host') return 1;
    return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
  });

  return (
    <div className="space-y-8">
      {/* Status & Open/Close/Reset */}
      <section className="archival-folio p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#C9A86A]/20">
          <div>
            <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
              Chapter III Status &amp; Flow Control
            </h2>
            <p className="text-xs text-[#BFB49C] mt-1">
              Stage: <span className="font-mono uppercase text-[#DFCA9B]">{ch3.stage}</span> · Access:{' '}
              <span className="text-[#DFCA9B]">
                {state.unlockedChapters['six-word-story'] ? 'Open' : 'Closed'}
              </span>{' '}
              · Round {turn.currentRound} · Active Turn:{' '}
              <span className="font-mono text-[#DFCA9B]">{turn.activeGuestName}</span> · Qualified:{' '}
              <span className="font-mono text-[#DFCA9B]">
                {earnedCount}/{activeGuestsList.length}
              </span>{' '}
              · Envelopes Opened:{' '}
              <span className="font-mono text-[#DFCA9B]">
                {ch3.openedEnvelopeIndices.length}/{ch3Cfg.totalEnvelopes}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: state.unlockedChapters['six-word-story']
                    ? 'Close Chapter III?'
                    : 'Open Chapter III?',
                  description: state.unlockedChapters['six-word-story']
                    ? 'Guests will see Chapter III as sealed until reopened.'
                    : 'Guests will gain access to Chapter III — The Six-Word Story.',
                  confirmLabel: state.unlockedChapters['six-word-story']
                    ? 'Close Chapter III'
                    : 'Open Chapter III',
                  run: () =>
                    setChapterUnlocked('six-word-story', !state.unlockedChapters['six-word-story']),
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.15em] border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E]"
            >
              {state.unlockedChapters['six-word-story'] ? (
                <>
                  <Lock className="w-3.5 h-3.5" strokeWidth={1.15} />
                  <span>Close Chapter III</span>
                </>
              ) : (
                <>
                  <Unlock className="w-3.5 h-3.5" strokeWidth={1.15} />
                  <span>Open Chapter III</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: 'Reset Chapter III?',
                  description:
                    'Resets quiz answers, guest envelopes, and group six-word arrangement while keeping your privately configured 6 envelope words.',
                  confirmLabel: 'Reset Chapter III',
                  isDanger: true,
                  run: resetChapter3,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.15em] border border-red-400/40 text-red-200 hover:bg-[#5C1A1A]"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.15} />
              <span>Reset Chapter III</span>
            </button>
          </div>
        </div>

        {/* Same-Page Readiness & Quiz Start Gate */}
        <div className="archival-card p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] font-semibold">
                Same-Page Quiz Readiness
              </span>
              <span className="font-mono text-xs text-[#DFCA9B]">
                {ch3.stage !== 'intro'
                  ? 'Quiz Active'
                  : orderedProfiles.length > 0
                    ? `${guestsOnChapter3Count}/${orderedProfiles.length} on Chapter III`
                    : 'Awaiting Investigators'}
              </span>
            </div>
            {orderedProfiles.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {orderedProfiles.map((g) => {
                  const onPage = guestPresence[g.guestId]?.activePage === 'six-word-story';
                  return (
                    <span
                      key={g.guestId}
                      className={`px-2 py-0.5 text-[10px] border ${
                        onPage || ch3.stage !== 'intro'
                          ? 'border-emerald-400/45 bg-emerald-950/30 text-emerald-200'
                          : 'border-[#C9A86A]/25 text-[#BFB49C]'
                      }`}
                    >
                      {g.name}: {onPage ? 'On Chapter III' : 'Elsewhere'}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {ch3.stage === 'intro' && (
            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: 'Force Start Chapter III Quiz?',
                  description:
                    'Starts the 36-question quiz immediately even if not every investigator has navigated to Chapter III.',
                  confirmLabel: 'Force Start Quiz',
                  run: () => beginChapter3Examination(true),
                })
              }
              className="px-4 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] shrink-0"
            >
              Force Start Quiz (Host Override)
            </button>
          )}
        </div>

        {/* Continuous 36-Question Quiz Runner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question Selector Grid */}
          <div className="lg:col-span-5 archival-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-lg font-display font-semibold text-[#F2E4C4]">
                Select Question (01 – {String(quizQuestions.length).padStart(2, '0')} · Mixed Flow)
              </h3>
              <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-amber-200/90">
                L1 = Level 1 Easier Clue
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5 mb-4">
              {quizQuestions.map((q, flowIdx) => {
                const answered = ch3.answeredQuestions[q.id];
                const isSelected = q.id === activeQuestion.id;
                const isShown = ch3.revealedQuestionId === q.id;
                const isLevel1 = q.tier === 'level-1';
                return (
                  <button
                    key={q.id}
                    type="button"
                    title={`Flow ${String(flowIdx + 1).padStart(2, '0')} · ${q.numberLabel} (${q.bookTitle})${isLevel1 ? ' · Level 1 – The Easier Clues' : ''}`}
                    onClick={() => hostSelectChapter3Question(q.id)}
                    className={`relative py-1.5 font-mono text-[11px] border transition-colors flex flex-col items-center justify-center leading-tight ${
                      isSelected
                        ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                        : isShown
                          ? 'border-[#DFCA9B] bg-[#163326] text-[#DFCA9B]'
                          : answered
                            ? answered.isCorrect
                              ? 'border-emerald-400/40 bg-emerald-950/35 text-emerald-200'
                              : 'border-red-400/40 bg-red-950/35 text-red-200'
                            : isLevel1
                              ? 'border-amber-300/45 bg-amber-950/20 text-amber-100 hover:border-[#C9A86A]'
                              : 'border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]'
                    }`}
                  >
                    <span>{String(flowIdx + 1).padStart(2, '0')}</span>
                    <span className="text-[8px] opacity-75">
                      {isLevel1 ? `L1·${q.id}` : `Q${q.id}`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h4 className="text-xs uppercase tracking-[0.16em] text-[#C9A86A]">
                Answering Investigator
              </h4>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#DFCA9B]">
                Round {turn.currentRound} · Turn: {turn.activeGuestName}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {activeGuestsList.map((g, idx) => {
                const name =
                  orderedProfiles[idx]?.name?.trim() ||
                  state.investigatorNames[idx]?.trim() ||
                  g.label;
                const active = ch3.selectedGuestIndex === idx;
                const isTurnNow = turn.activeGuestIndex === idx;
                return (
                  <button
                    key={g.guestIndex}
                    type="button"
                    onClick={() => hostSelectChapter3Guest(idx)}
                    className={`px-2.5 py-2 text-xs border truncate transition-colors ${
                      active
                        ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                        : isTurnNow
                          ? 'border-emerald-400/55 bg-emerald-950/30 text-emerald-200'
                          : 'border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/60'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Question Control + Private Key */}
          <div className="lg:col-span-7 archival-card p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#C9A86A]/20">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[#C9A86A]">
                    Flow {String(activeFlowIndex + 1).padStart(2, '0')}/{quizQuestions.length} · {activeQuestion.numberLabel} · {activeQuestion.bookTitle}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em] border ${
                      activeQuestion.tier === 'level-1'
                        ? 'border-amber-400/50 bg-amber-950/35 text-amber-200'
                        : 'border-[#C9A86A]/30 bg-[#091711] text-[#BFB49C]'
                    }`}
                  >
                    {activeQuestion.tier === 'level-1'
                      ? 'Level 1 – The Easier Clues'
                      : 'Original Clue'}
                  </span>
                  {activeQuestionOwner && (
                    <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em] border border-[#C9A86A]/45 bg-[#163326] text-[#DFCA9B]">
                      Assigned Owner: {activeQuestionOwner.name}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuizKey((p) => !p)}
                  className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#C9A86A] hover:text-[#DFCA9B]"
                >
                  {showQuizKey ? (
                    <EyeOff className="w-3.5 h-3.5" strokeWidth={1.15} />
                  ) : (
                    <Eye className="w-3.5 h-3.5" strokeWidth={1.15} />
                  )}
                  <span>{showQuizKey ? 'Hide Answer Key' : 'Show Answer Key'}</span>
                </button>
              </div>

              <p className="text-base font-medium text-[#F2E4C4] mb-3">{activeQuestion.prompt}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-4">
                {(['A', 'B', 'C', 'D'] as const).map((letter) => {
                  const isAnswer = showQuizKey && answerKey?.correctOption === letter;
                  const isLockedChoice = activeLockedChoice?.selectedOption === letter;
                  return (
                    <div
                      key={letter}
                      className={`px-3 py-2 border ${
                        isLockedChoice
                          ? 'border-amber-400/75 bg-amber-950/35 text-amber-100'
                          : isAnswer
                            ? 'border-emerald-400/55 bg-emerald-950/35 text-emerald-100'
                            : 'border-[#C9A86A]/20 bg-[#07130E] text-[#EDE3CE]/85'
                      }`}
                    >
                      <span className="font-mono font-semibold mr-1.5">{letter}.</span>
                      {activeQuestion.options[letter]}
                      {isLockedChoice && (
                        <span className="ml-2 text-[10px] font-mono uppercase text-amber-300">
                          [{activeLockedChoice?.status === 'locked' ? 'Locked' : 'Chosen'} ·{' '}
                          {activeLockedChoice?.guestName}]
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {showQuizKey && answerKey && (
                <p className="text-xs text-emerald-300">
                  Host Key: Option {answerKey.correctOption} — {answerKey.correctText}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-[#C9A86A]/20 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  hostToggleRevealQuestion(isRevealed ? null : activeQuestion.id)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A86A]/50 text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E]"
              >
                <Eye className="w-3.5 h-3.5" strokeWidth={1.15} />
                <span>{isRevealed ? 'Hide From Guests' : 'Reveal Question'}</span>
              </button>

              {activeLockedChoice?.status === 'locked' &&
                !ch3.answeredQuestions[activeQuestion.id] && (
                  <button
                    type="button"
                    onClick={() => revealChapter3ChoiceResult(activeQuestion.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#DFCA9B] text-[#091711] text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#F2E4C4]"
                  >
                    <Eye className="w-3.5 h-3.5" strokeWidth={1.2} />
                    <span>Reveal Locked Choice ({activeLockedChoice.selectedOption})</span>
                  </button>
                )}

              <button
                type="button"
                onClick={() =>
                  hostMarkChapter3Answer(activeQuestion.id, ch3.selectedGuestIndex, true)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B]"
              >
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.2} />
                <span>Mark Correct</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  hostMarkChapter3Answer(activeQuestion.id, ch3.selectedGuestIndex, false)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-xs uppercase tracking-[0.14em]"
              >
                <XCircle className="w-3.5 h-3.5" strokeWidth={1.2} />
                <span>Mark Incorrect</span>
              </button>

              {ch3.answeredQuestions[activeQuestion.id] && !turn.allRequiredComplete && (
                <button
                  type="button"
                  onClick={advanceChapter3NextQuestion}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#DFCA9B] text-[#091711] text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#F2E4C4]"
                >
                  <span>Advance to Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.2} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Locked Multiple-Choice Queue */}
        <div className="mt-6 archival-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/20">
            <div>
              <h3 className="text-lg font-display font-semibold text-[#F2E4C4]">
                Locked Multiple-Choice Answers ({pendingLockedChoiceCount} Pending Reveal)
              </h3>
              <p className="text-xs text-[#BFB49C]">
                When an investigator locks an option (A–D), reveal the result here once the table is
                ready.
              </p>
            </div>
          </div>

          {choiceSubmissions.length === 0 ? (
            <p className="text-xs italic text-[#BFB49C]/75 py-2">
              No multiple-choice options locked yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
              {choiceSubmissions.map((sub) => {
                const q = quizQuestions.find((item) => item.id === sub.questionId);
                const qKey = quizAnswerKey[sub.questionId];
                const isLockedPending =
                  sub.status === 'locked' && !ch3.answeredQuestions[sub.questionId];
                const matchesKey = qKey ? qKey.correctOption === sub.selectedOption : false;

                return (
                  <div
                    key={`choice-${sub.questionId}-${sub.submittedAt}`}
                    className={`border p-3.5 space-y-2 text-xs ${
                      isLockedPending
                        ? 'border-amber-400/60 bg-[#13291F]'
                        : 'border-[#C9A86A]/20 bg-[#07130E]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[#C9A86A]">
                        #{String(sub.questionId).padStart(2, '0')} · {sub.guestName} (Slot{' '}
                        {sub.guestIndex + 1})
                        {q?.tier === 'level-1' ? ' · Level 1' : ''}
                      </span>
                      <span
                        className={`px-2 py-0.5 border text-[10px] uppercase tracking-[0.12em] ${
                          isLockedPending
                            ? 'border-amber-400/60 text-amber-200'
                            : 'border-emerald-400/45 text-emerald-300'
                        }`}
                      >
                        {isLockedPending ? 'Locked · Awaiting Reveal' : 'Revealed'}
                      </span>
                    </div>

                    {q && <p className="text-[#BFB49C] leading-snug">{q.prompt}</p>}

                    <div className="bg-[#091711] border border-[#C9A86A]/20 px-2.5 py-2 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] block mb-0.5">
                          Selected Option
                        </span>
                        <span className="text-sm font-medium text-[#F2E4C4]">
                          {sub.selectedOption}. {q?.options[sub.selectedOption]}
                        </span>
                      </div>
                      {showQuizKey && qKey && (
                        <span
                          className={`font-mono text-[11px] shrink-0 ${
                            matchesKey ? 'text-emerald-300' : 'text-red-300'
                          }`}
                        >
                          {matchesKey ? 'Correct' : `Key: ${qKey.correctOption}`}
                        </span>
                      )}
                    </div>

                    {isLockedPending && (
                      <button
                        type="button"
                        onClick={() => revealChapter3ChoiceResult(sub.questionId)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B]"
                      >
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.2} />
                        <span>Reveal Choice Result</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Incoming Typed Quiz Submissions Queue */}
        <div className="mt-6 archival-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/20">
            <div>
              <h3 className="text-lg font-display font-semibold text-[#F2E4C4]">
                Incoming Typed Quiz Submissions ({typedSubmissions.filter((s) => s.status === 'pending_host').length} Pending)
              </h3>
              <p className="text-xs text-[#BFB49C]">
                Verify free-text answers submitted by investigators on their phones against the private answer key.
              </p>
            </div>
          </div>

          {typedSubmissions.length === 0 ? (
            <p className="text-xs italic text-[#BFB49C]/75 py-2">
              No typed quiz submissions awaiting verification yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
              {typedSubmissions.map((sub) => {
                const q = quizQuestions.find((item) => item.id === sub.questionId);
                const qKey = quizAnswerKey[sub.questionId];
                const isPending = sub.status === 'pending_host';

                return (
                  <div
                    key={`${sub.questionId}-${sub.submittedAt}`}
                    className={`border p-3.5 space-y-2 text-xs ${
                      isPending
                        ? 'border-amber-400/60 bg-[#13291F]'
                        : 'border-[#C9A86A]/20 bg-[#07130E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[#C9A86A]">
                        #{String(sub.questionId).padStart(2, '0')} · {sub.guestName} (Slot {sub.guestIndex + 1})
                      </span>
                      <span
                        className={`px-2 py-0.5 border text-[10px] uppercase tracking-[0.12em] ${
                          sub.status === 'approved'
                            ? 'border-emerald-400/50 text-emerald-300'
                            : sub.status === 'rejected'
                              ? 'border-red-400/50 text-red-200'
                              : 'border-amber-400/60 text-amber-200'
                        }`}
                      >
                        {sub.status === 'pending_host'
                          ? 'Pending Review'
                          : sub.status === 'approved'
                            ? 'Approved'
                            : 'Rejected'}
                      </span>
                    </div>

                    {q && <p className="text-[#BFB49C] leading-snug">{q.prompt}</p>}

                    <div className="bg-[#091711] border border-[#C9A86A]/20 px-2.5 py-2">
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] block mb-0.5">
                        Typed Answer
                      </span>
                      <span className="text-sm font-medium text-[#F2E4C4]">{sub.typedAnswer}</span>
                    </div>

                    {showQuizKey && qKey && (
                      <p className="text-[11px] text-emerald-300">
                        Host Key: <span className="font-medium">{qKey.correctText}</span>
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => hostVerifyChapter3TypedAnswer(sub.questionId, true)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.12em] font-semibold hover:bg-[#DFCA9B]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.2} />
                        <span>Mark Correct</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => hostVerifyChapter3TypedAnswer(sub.questionId, false)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-[11px] uppercase tracking-[0.12em]"
                      >
                        <XCircle className="w-3.5 h-3.5" strokeWidth={1.2} />
                        <span>Mark Incorrect</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Private Guest Progress & Envelope Control Table */}
      <section className="archival-folio p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[#C9A86A]/20">
          <div>
            <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
              Private Investigator Progress &amp; Envelopes ({earnedCount}/{activeGuestsList.length}{' '}
              Qualified · {ch3Cfg.totalEnvelopes} Envelopes Active)
            </h3>
            <p className="text-xs text-[#BFB49C] mt-0.5">
              2 correct answers earn 1 envelope ({ch3Cfg.totalRequiredCorrect} table correct answers
              unlock all {ch3Cfg.totalEnvelopes} envelopes across Round 1 &amp; Round 2).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              disabled={
                ch3.openedEnvelopeIndices.length >= ch3Cfg.totalEnvelopes ||
                !(ch3.sixWordUnlockedByHost || turn.allRequiredComplete)
              }
              onClick={() =>
                onRequestConfirm({
                  title: `Open All ${ch3Cfg.totalEnvelopes} Envelopes?`,
                  description: `Marks all ${ch3Cfg.totalEnvelopes} envelopes opened for the table if any envelopes remain sealed.`,
                  confirmLabel: 'Open All Envelopes',
                  run: openAllChapter3Envelopes,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#C9A86A]/45 text-[#DFCA9B] text-xs uppercase tracking-[0.15em] hover:bg-[#11281E] disabled:opacity-45"
            >
              <MailOpen className="w-3.5 h-3.5" strokeWidth={1.2} />
              <span>Open All {ch3Cfg.totalEnvelopes} Envelopes</span>
            </button>

            <button
              type="button"
              disabled={ch3.sixWordUnlockedByHost || turn.allRequiredComplete}
              onClick={() =>
                onRequestConfirm({
                  title: 'Unlock Word Arrangement Stage?',
                  description: `Displays ALL ${ch3Cfg.totalEnvelopes} FRAGMENTS HAVE BEEN RECOVERED and unlocks the Arrangement workspace for guests.`,
                  confirmLabel: 'Unlock Word Stage',
                  run: hostUnlockSixWordStage,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] disabled:opacity-45"
            >
              <MailOpen className="w-3.5 h-3.5" strokeWidth={1.2} />
              <span>
                {ch3.sixWordUnlockedByHost || turn.allRequiredComplete
                  ? 'Fragment Stage Unlocked'
                  : 'Unlock Fragment Stage'}
              </span>
            </button>
          </div>
        </div>

        {/* Envelope Claim Ownership Grid */}
        <div
          className={`grid grid-cols-2 sm:grid-cols-3 ${
            ch3Cfg.totalEnvelopes >= 7 ? 'lg:grid-cols-4' : 'lg:grid-cols-6'
          } gap-2.5 mb-5`}
        >
          {Array.from({ length: ch3Cfg.totalEnvelopes }, (_, envIdx) => envIdx).map((envIdx) => {
            const owner = ch3.envelopeOwners?.[envIdx];
            const isOpened = ch3.openedEnvelopeIndices.includes(envIdx);
            const word = ch3Cfg.effectiveWords[envIdx]?.trim();
            return (
              <div
                key={envIdx}
                className="border border-[#C9A86A]/25 bg-[#07130E] px-3 py-2.5 text-xs space-y-1"
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-[#C9A86A]">
                  <span>Envelope {envIdx + 1}</span>
                  <span>{isOpened ? 'Opened' : 'Sealed'}</span>
                </div>
                <p className="text-[#F2E4C4] font-medium truncate">
                  {owner?.openedByGuestName || (isOpened ? 'Host Opened' : 'Unclaimed')}
                </p>
                {word && (
                  <p className="font-mono text-[11px] uppercase text-[#DFCA9B] truncate">
                    “{word}”
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#C9A86A]/25 text-[#C9A86A] uppercase tracking-[0.15em]">
                <th className="py-2.5 pr-4">Guest</th>
                <th className="py-2.5 pr-4">Correct Answers</th>
                <th className="py-2.5 pr-4">Target Envelopes</th>
                <th className="py-2.5 pr-4">Attempts</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Host Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C9A86A]/15">
              {activeGuestsList.map((g, idx) => {
                const name =
                  orderedProfiles[idx]?.name?.trim() ||
                  state.investigatorNames[idx]?.trim() ||
                  g.label;
                const reqCorrect = ch3Cfg.requiredCorrectPerPlayer[idx] ?? 2;
                const reqEnvelopes = ch3Cfg.targetEnvelopesPerPlayer[idx] ?? 1;
                return (
                  <tr key={g.guestIndex}>
                    <td className="py-3 pr-4 font-medium text-[#F2E4C4]">
                      {name}
                      {turn.activeGuestIndex === idx && (
                        <span className="ml-2 px-1.5 py-0.5 text-[9px] font-mono uppercase bg-[#163326] border border-[#C9A86A]/50 text-[#DFCA9B]">
                          Turn
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-[#DFCA9B]">
                      {g.correctCount}/{reqCorrect}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-[#BFB49C]">
                      {Math.min(reqEnvelopes, Math.floor(g.correctCount / 2))}/{reqEnvelopes}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-[#BFB49C]">
                      {g.attempts}/{reqCorrect * 2}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2.5 py-0.5 border text-[10px] uppercase tracking-[0.14em] ${
                          g.earnedEnvelope
                            ? 'border-emerald-400/50 text-emerald-300'
                            : 'border-[#C9A86A]/25 text-[#BFB49C]'
                        }`}
                      >
                        {g.earnedEnvelope ? 'Earned' : 'Locked'}
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => hostToggleGuestEnvelope(idx, !g.earnedEnvelope)}
                        className="px-2.5 py-1 border border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#11281E]"
                      >
                        {g.earnedEnvelope ? 'Mark Locked' : 'Grant Envelope'}
                      </button>
                      <button
                        type="button"
                        onClick={() => hostResetChapter3Guest(idx)}
                        className="px-2.5 py-1 border border-red-400/35 text-red-200 hover:bg-[#5C1A1A]"
                      >
                        Reset Guest
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Host-Configurable Adaptive 6 / 7 / 8 Envelope Words & Group Submission Review */}
      <section className="archival-folio p-6 sm:p-8">
        <div className="pb-4 mb-6 border-b border-[#C9A86A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
              Host-Configurable {ch3Cfg.totalEnvelopes}-Word Sentence &amp; Group Review
            </h3>
            <p className="text-xs text-[#BFB49C] mt-1">
              Adapts automatically to table size: 6 envelopes (3–6 players), 7 envelopes (7 players),
              or 8 envelopes (8 players).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([6, 7, 8] as const).map((sz) => {
              const isSelected = activeEditSize === sz;
              const isTableActive = ch3Cfg.totalEnvelopes === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setEditingSize(sz)}
                  className={`px-3 py-1.5 text-[11px] font-mono border transition-colors ${
                    isSelected
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/30 text-[#BFB49C] hover:border-[#C9A86A]'
                  }`}
                >
                  {sz} Words{isTableActive ? ' ★' : ''}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Host Private Envelope Words Configuration (6, 7, or 8) */}
          {(() => {
            const editWords =
              activeEditSize === 7
                ? Array.from(
                    { length: 7 },
                    (_, i) => ch3.hostEnvelopeWords7?.[i] ?? DEFAULT_CH3_WORDS_7[i]
                  )
                : activeEditSize === 8
                  ? Array.from(
                      { length: 8 },
                      (_, i) => ch3.hostEnvelopeWords8?.[i] ?? DEFAULT_CH3_WORDS_8[i]
                    )
                  : Array.from(
                      { length: 6 },
                      (_, i) => ch3.hostEnvelopeWords?.[i] ?? DEFAULT_CH3_WORDS_6[i]
                    );
            const editSentence =
              activeEditSize === 7
                ? (ch3.hostTargetSentence7 ?? DEFAULT_CH3_SENTENCE_7)
                : activeEditSize === 8
                  ? (ch3.hostTargetSentence8 ?? DEFAULT_CH3_SENTENCE_8)
                  : (ch3.hostTargetSentence ?? DEFAULT_CH3_SENTENCE_6);
            const defaultSentenceExample =
              activeEditSize === 7
                ? DEFAULT_CH3_SENTENCE_7
                : activeEditSize === 8
                  ? DEFAULT_CH3_SENTENCE_8
                  : DEFAULT_CH3_SENTENCE_6;

            return (
              <div className="archival-card p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#C9A86A]">
                    Private Envelope Words (1 – {activeEditSize})
                  </p>
                  {ch3Cfg.totalEnvelopes === activeEditSize && (
                    <span className="px-2 py-0.5 text-[9px] font-mono uppercase bg-[#163326] border border-[#C9A86A]/45 text-[#DFCA9B]">
                      Active for Current Table
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {editWords.map((word, idx) => (
                    <div key={`${activeEditSize}-${idx}`}>
                      <label
                        htmlFor={`host-word-${activeEditSize}-${idx}`}
                        className="block text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] mb-1"
                      >
                        Env {idx + 1}
                      </label>
                      <input
                        id={`host-word-${activeEditSize}-${idx}`}
                        type="text"
                        value={word}
                        onChange={(e) =>
                          hostSetEnvelopeWordBySize(activeEditSize, idx, e.target.value)
                        }
                        placeholder={`Word ${idx + 1}`}
                        className="w-full bg-[#07130E] border border-[#C9A86A]/30 px-2.5 py-1.5 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="host-target-sentence"
                    className="block text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1"
                  >
                    Final Target {activeEditSize}-Word Sentence (Host Key)
                  </label>
                  <input
                    id="host-target-sentence"
                    type="text"
                    value={editSentence}
                    onChange={(e) =>
                      hostSetTargetSentenceBySize(activeEditSize, e.target.value)
                    }
                    placeholder={`Enter your finalized ${activeEditSize}-word sentence...`}
                    className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                  />
                  <p className="text-[11px] text-[#BFB49C] mt-2 leading-snug">
                    Default for {activeEditSize} words: “{defaultSentenceExample}”. If cleared,
                    submissions route here for manual host review.
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Review Group Submission & Per-Guest Arrangements */}
          <div className="archival-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] mb-2">
                  Current Table Arrangement ({ch3Cfg.totalEnvelopes} Words)
                </p>
                <div className="bg-[#07130E] border border-[#C9A86A]/25 p-4 text-center mb-3">
                  {(() => {
                    const activeWords =
                      ch3.guestArrangedTiles && ch3.guestArrangedTiles.length > 0
                        ? ch3.guestArrangedTiles.map((t) => t.word)
                        : ch3.guestArrangedSlots;
                    const hasAny = activeWords.some((w) => w.trim());
                    return (
                      <p className="font-display text-xl text-[#F2E4C4]">
                        {hasAny
                          ? `“${activeWords.map((w) => w.trim() || '____').join(' ')}”`
                          : '— Not yet arranged by guests —'}
                      </p>
                    );
                  })()}
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#BFB49C] mt-1.5">
                    Submission Status: {ch3.submissionStatus}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Array.from({ length: ch3Cfg.totalEnvelopes }, (_, slotIdx) => slotIdx).map(
                    (slotIdx) => {
                      const tile = ch3.guestArrangedTiles?.[slotIdx];
                      const val = tile ? tile.word : ch3.guestArrangedSlots[slotIdx] || '';
                      const ownerName =
                        tile && ch3.envelopeOwners?.[tile.envelopeIndex]?.openedByGuestName;
                      return (
                        <div key={slotIdx}>
                          <label
                            htmlFor={`host-slot-override-${slotIdx}`}
                            className="block text-[10px] font-mono text-[#BFB49C] mb-0.5 truncate"
                          >
                            Slot {slotIdx + 1}
                            {ownerName ? ` · ${ownerName}` : ''}
                          </label>
                          <input
                            id={`host-slot-override-${slotIdx}`}
                            type="text"
                            value={val}
                            onChange={(e) => setChapter3GuestSlot(slotIdx, e.target.value, true)}
                            placeholder={`Slot ${slotIdx + 1}`}
                            className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-2 py-1 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                          />
                        </div>
                      );
                    }
                  )}
                </div>
              </div>

              {orderedProfiles.length > 0 && (
                <div className="border border-[#C9A86A]/20 bg-[#07130E] p-3 space-y-2">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-[#C9A86A]">
                    Per-Investigator Workspace &amp; Verification (
                    {
                      orderedProfiles.filter(
                        (g) => ch3.submissionStatusByGuest?.[g.guestId] === 'correct'
                      ).length
                    }
                    /{orderedProfiles.length} Restored)
                  </p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {orderedProfiles.map((guest) => {
                      const ready = Boolean(ch3.readyToArrangeByGuest?.[guest.guestId]);
                      const subStatus = ch3.submissionStatusByGuest?.[guest.guestId] || 'none';
                      const personalTiles = ch3.arrangedTilesByGuest?.[guest.guestId];
                      const sentencePreview = personalTiles
                        ? personalTiles.map((t) => t.word.trim() || '___').join(' ')
                        : '';
                      return (
                        <div
                          key={guest.guestId}
                          className="flex items-center justify-between gap-2 text-[11px] border-b border-[#C9A86A]/10 pb-1 last:border-b-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <span className="font-medium text-[#F2E4C4]">{guest.name}</span>
                            {sentencePreview && (
                              <span className="ml-2 font-mono text-[10px] text-[#BFB49C] truncate">
                                “{sentencePreview}”
                              </span>
                            )}
                          </div>
                          <span
                            className={`px-1.5 py-0.5 border text-[9px] uppercase tracking-[0.1em] shrink-0 ${
                              subStatus === 'correct'
                                ? 'border-emerald-400/50 text-emerald-300'
                                : subStatus === 'incorrect'
                                  ? 'border-red-400/45 text-red-200'
                                  : ready
                                    ? 'border-[#C9A86A]/45 text-[#DFCA9B]'
                                    : 'border-[#C9A86A]/20 text-[#BFB49C]/70'
                            }`}
                          >
                            {subStatus === 'correct'
                              ? 'Verified'
                              : subStatus === 'incorrect'
                                ? 'Retry'
                                : ready
                                  ? 'In Workspace'
                                  : 'Viewing Env'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Accept Word Arrangement?',
                      description: `Accepts the sentence for all investigators and marks the ${ch3Cfg.totalEnvelopes}-word fragment restored.`,
                      confirmLabel: 'Accept Arrangement',
                      run: hostApproveChapter3Arrangement,
                    })
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.2} />
                  <span>Accept All</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Reject Word Arrangement?',
                      description:
                        'Returns guests to the arrangement screen with: THE FRAGMENT REMAINS UNRESOLVED.',
                      confirmLabel: 'Reject Arrangement',
                      run: hostRejectChapter3Arrangement,
                    })
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-xs uppercase tracking-[0.14em]"
                >
                  <XCircle className="w-3.5 h-3.5" strokeWidth={1.2} />
                  <span>Reject</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onRequestConfirm({
                    title: 'Reveal Host-Configured Sentence Directly?',
                    description:
                      'Places your configured Target Sentence on the guest screen and marks the sentence restored.',
                    confirmLabel: 'Reveal Sentence',
                    run: hostRevealChapter3Sentence,
                  })
                }
                className="w-full py-2 px-4 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.15em]"
              >
                Reveal Configured Sentence Directly
              </button>

              <button
                type="button"
                disabled={ch3.completed}
                onClick={() =>
                  onRequestConfirm({
                    title: 'Complete Chapter III?',
                    description:
                      'Marks Chapter III — The Six-Word Story complete and displays the transition to Chapter IV.',
                    confirmLabel: 'Complete Chapter III',
                    run: closeChapter3Examination,
                  })
                }
                className="w-full py-2.5 px-4 border border-[#C9A86A]/55 text-[#DFCA9B] hover:bg-[#163326] text-xs uppercase tracking-[0.15em] disabled:opacity-45"
              >
                {ch3.completed ? 'Chapter III Completed' : 'Complete Chapter III'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Host-Only Question Order & Guest Distribution Overview (36 Mixed-Difficulty Clues) */}
      <section className="archival-folio p-6 sm:p-8">
        <div className="pb-4 mb-5 border-b border-[#C9A86A]/20">
          <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
            36-Question Interleaved Flow &amp; Guest Assignment Map (Host View)
          </h3>
          <p className="text-xs text-[#BFB49C] mt-1">
            All 24 Original clues and 12 <strong className="text-amber-200">Level 1 – The Easier Clues</strong> questions are interleaved evenly so each investigator covers all four books with a balanced mix of difficulty.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeGuestsList.map((g, guestSlotIdx) => {
            const name =
              orderedProfiles[guestSlotIdx]?.name?.trim() ||
              state.investigatorNames[guestSlotIdx]?.trim() ||
              g.label;
            const slotTotal = Math.max(1, activeGuestsList.length);
            const assignedQuestions = quizQuestions.map((q, flowIdx) => ({
              q,
              flowNum: flowIdx + 1,
            })).filter((_, flowIdx) => flowIdx % slotTotal === guestSlotIdx);

            return (
              <div
                key={`dist-${g.guestIndex}`}
                className="archival-card p-4 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between border-b border-[#C9A86A]/20 pb-2">
                  <span className="font-display text-base font-semibold text-[#F2E4C4] truncate">
                    {name}
                  </span>
                  <span className="font-mono text-[10px] text-[#C9A86A] uppercase">
                    {assignedQuestions.length} Clues
                  </span>
                </div>
                <div className="space-y-1.5">
                  {assignedQuestions.map(({ q, flowNum }) => {
                    const ans = ch3.answeredQuestions[q.id];
                    const isL1 = q.tier === 'level-1';
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => hostSelectChapter3Question(q.id)}
                        className="w-full text-left px-2.5 py-1.5 border border-[#C9A86A]/20 bg-[#07130E] hover:border-[#C9A86A]/55 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-[10px] text-[#DFCA9B] mr-1.5">
                            #{String(flowNum).padStart(2, '0')} (Q{q.id})
                          </span>
                          <span className="text-[11px] text-[#BFB49C] truncate">
                            {q.bookTitle.replace("Alice's Adventures in Wonderland", 'Alice')}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className={`px-1.5 py-0.5 text-[9px] font-mono uppercase border ${
                              isL1
                                ? 'border-amber-400/50 text-amber-200 bg-amber-950/30'
                                : 'border-[#C9A86A]/25 text-[#BFB49C]'
                            }`}
                          >
                            {isL1 ? 'Level 1' : 'Orig'}
                          </span>
                          {ans && (
                            <span
                              className={`text-[9px] font-mono ${
                                ans.isCorrect ? 'text-emerald-300' : 'text-red-300'
                              }`}
                            >
                              {ans.isCorrect ? '✓' : '✗'}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
