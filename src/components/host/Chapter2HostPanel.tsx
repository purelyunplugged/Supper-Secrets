import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Lock,
  MessageCircleQuestion,
  RotateCcw,
  ShieldAlert,
  Unlock,
  Users,
} from 'lucide-react';
import { CHAPTER2_REPORT_STEPS } from '../../data/hostKey';
import { resolveActiveMystery } from '../../data/customMysteryResolver';
import { useArchive } from '../../context/ArchiveContext';
import { Chapter2ReportStepKey, InvestigatorsReportState } from '../../types/archive';

interface PendingAction {
  title: string;
  description: string;
  confirmLabel: string;
  isDanger?: boolean;
  run: () => void;
}

export function Chapter2HostPanel({
  onRequestConfirm,
}: {
  onRequestConfirm: (action: PendingAction) => void;
}) {
  const {
    state,
    localGuestId,
    setChapterUnlocked,
    hostForceEnterAllWitnessRoom,
    toggleChapter2WitnessReviewed,
    toggleChapter2EvidenceExamined,
    hostRevealChapter2Answer,
    hostUnlockExtraordinaryQuestion,
    setExtraordinaryWitness,
    setExtraordinaryRecordedQuestion,
    hostCompleteExtraordinaryQuestion,
    updateChapter2Report,
    submitChapter2ReportStep,
    hostApproveChapter2ReportStep,
    hostRejectChapter2ReportStep,
    hostSubmitChapter2Report,
    closeChapter2Investigation,
    resetChapter2,
  } = useArchive();

  const [showHostSecrets, setShowHostSecrets] = useState(false);
  const [stepNotes, setStepNotes] = useState<Partial<Record<Chapter2ReportStepKey, string>>>({});
  const [selectedGuestId, setSelectedGuestId] = useState<string>('');

  const resolved = resolveActiveMystery(state);
  const witnesses = resolved.witnesses;
  const evidenceItems = resolved.evidence;
  const ch2HostData = resolved.chapter2HostData;
  const reportSteps = resolved.reportStepMeta;

  const ch2 = state.chapter2;
  const interrogationsDone = witnesses.filter(
    (w) => ch2.interrogations[w.id]?.answerRevealed
  ).length;

  const guestProfiles = Object.values(state.guestProfiles || {});
  const guestWithPending = guestProfiles.find((g) => {
    const rep = ch2.reportsByGuest?.[g.guestId];
    return rep && Object.values(rep.stepReviews || {}).some((r) => r.status === 'pending_host');
  });
  const activeGuestId =
    selectedGuestId && guestProfiles.some((g) => g.guestId === selectedGuestId)
      ? selectedGuestId
      : guestWithPending?.guestId || guestProfiles[0]?.guestId || localGuestId;
  const targetGuestArg = guestProfiles.length > 0 ? activeGuestId : undefined;
  const selectedGuestName =
    guestProfiles.find((g) => g.guestId === activeGuestId)?.name || 'Table Investigator';

  const EMPTY_REPORT: InvestigatorsReportState = {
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
  const activeReport: InvestigatorsReportState =
    guestProfiles.length > 0
      ? ch2.reportsByGuest?.[activeGuestId] || EMPTY_REPORT
      : ch2.report;

  const enteredWitnessRoomCount = guestProfiles.filter((g) =>
    Boolean(ch2.enteredWitnessRoomByGuest?.[g.guestId])
  ).length;
  const submittedReportsCount = guestProfiles.filter((g) =>
    Boolean(ch2.reportsByGuest?.[g.guestId]?.submitted)
  ).length;

  return (
    <div className="space-y-8">
      {/* Status & Open/Close/Reset */}
      <section className="archival-folio p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#C9A86A]/20">
          <div>
            <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
              Chapter II Status &amp; Flow Control
            </h2>
            <p className="text-xs text-[#BFB49C] mt-1">
              Stage: <span className="font-mono uppercase text-[#DFCA9B]">{ch2.stage}</span> · Access:{' '}
              <span className="text-[#DFCA9B]">
                {state.unlockedChapters.witnesses ? 'Open' : 'Closed'}
              </span>{' '}
              · Interrogations: <span className="font-mono text-[#DFCA9B]">{interrogationsDone}/6</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: state.unlockedChapters.witnesses ? 'Close Chapter II?' : 'Open Chapter II?',
                  description: state.unlockedChapters.witnesses
                    ? 'Guests will see Chapter II as sealed until you reopen it.'
                    : 'Guests will gain access to Chapter II — The Witnesses.',
                  confirmLabel: state.unlockedChapters.witnesses
                    ? 'Close Chapter II'
                    : 'Open Chapter II',
                  run: () => setChapterUnlocked('witnesses', !state.unlockedChapters.witnesses),
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.15em] border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E]"
            >
              {state.unlockedChapters.witnesses ? (
                <>
                  <Lock className="w-3.5 h-3.5" strokeWidth={1.15} />
                  <span>Close Chapter II</span>
                </>
              ) : (
                <>
                  <Unlock className="w-3.5 h-3.5" strokeWidth={1.15} />
                  <span>Open Chapter II</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: 'Reset Chapter II?',
                  description:
                    'Clears all witness statement reviews, examined evidence, interrogation selections, Extraordinary Question, and Investigators’ Report.',
                  confirmLabel: 'Reset Chapter II',
                  isDanger: true,
                  run: resetChapter2,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.15em] border border-red-400/40 text-red-200 hover:bg-[#5C1A1A]"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.15} />
              <span>Reset Chapter II</span>
            </button>
          </div>
        </div>

        {/* Witness Room Vestibule Entry Gate Tracker */}
        <div className="archival-card p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] font-semibold">
                Witness Room Entry Gate
              </span>
              <span className="font-mono text-xs text-[#DFCA9B]">
                {ch2.stage !== 'intro'
                  ? 'Unlocked (Inside Witness Room)'
                  : guestProfiles.length > 0
                    ? `${enteredWitnessRoomCount}/${guestProfiles.length} Entered`
                    : 'Awaiting Table Entry'}
              </span>
            </div>
            {guestProfiles.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {guestProfiles.map((g) => {
                  const entered =
                    ch2.stage !== 'intro' || Boolean(ch2.enteredWitnessRoomByGuest?.[g.guestId]);
                  return (
                    <span
                      key={g.guestId}
                      className={`px-2 py-0.5 text-[10px] border ${
                        entered
                          ? 'border-emerald-400/45 bg-emerald-950/30 text-emerald-200'
                          : 'border-[#C9A86A]/25 text-[#BFB49C]'
                      }`}
                    >
                      {g.name}: {entered ? 'Entered' : 'Outside'}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {ch2.stage === 'intro' && (
            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: 'Open Witness Room for All Investigators?',
                  description:
                    'Overrides the vestibule gate and immediately brings all investigators into the Witness Room so statements can be read.',
                  confirmLabel: 'Open Witness Room',
                  run: hostForceEnterAllWitnessRoom,
                })
              }
              className="px-4 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] shrink-0"
            >
              Open Witness Room for All
            </button>
          )}
        </div>

        {/* Per-Guest Progress Overview */}
        {guestProfiles.length > 0 && (
          <div className="archival-card p-4 mb-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.2} />
                <span className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] font-semibold">
                  Investigator Checklist &amp; Report Progress (Click to Focus)
                </span>
              </div>
              <span className="text-[11px] text-[#BFB49C]">
                Focused Investigator: <strong className="text-[#DFCA9B]">{selectedGuestName}</strong>
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {guestProfiles.map((guest) => {
                const witCount = (ch2.reviewedWitnessIdsByGuest?.[guest.guestId] || []).length;
                const evCount = (ch2.examinedEvidenceIdsByGuest?.[guest.guestId] || []).length;
                const rep = ch2.reportsByGuest?.[guest.guestId];
                const approvedSteps = CHAPTER2_REPORT_STEPS.filter(
                  (s) => rep?.stepReviews?.[s.key]?.status === 'approved'
                ).length;
                const hasPending = CHAPTER2_REPORT_STEPS.some(
                  (s) => rep?.stepReviews?.[s.key]?.status === 'pending_host'
                );
                const isFocused = guest.guestId === activeGuestId;

                return (
                  <button
                    key={guest.guestId}
                    type="button"
                    onClick={() => setSelectedGuestId(guest.guestId)}
                    className={`p-3 border text-left transition-colors ${
                      isFocused
                        ? 'border-[#C9A86A] bg-[#163326]'
                        : hasPending
                          ? 'border-amber-400/60 bg-amber-950/20 hover:border-[#C9A86A]'
                          : 'border-[#C9A86A]/25 bg-[#07130E] hover:border-[#C9A86A]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <span className="text-xs font-medium text-[#F2E4C4] truncate">
                        {guest.name}
                      </span>
                      {hasPending && (
                        <span className="px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] bg-amber-950/60 border border-amber-400/60 text-amber-200 shrink-0">
                          Review
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] font-mono text-[#BFB49C]">
                      Witnesses {witCount}/6 · Evidence {evCount}/6 · Q {approvedSteps}/8
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Six Witness Interrogations & Statement Controls */}
        <h3 className="text-lg font-display font-semibold text-[#F2E4C4] mb-3">
          Six Witnesses — Statement Review ({selectedGuestName}) &amp; Interrogation Reveals
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {witnesses.map((w) => {
            const inter = ch2.interrogations[w.id];
            const reviewed =
              guestProfiles.length > 0
                ? (ch2.reviewedWitnessIdsByGuest?.[activeGuestId] || []).includes(w.id)
                : ch2.reviewedWitnessIds.includes(w.id);
            const reviewedGuestsCount = guestProfiles.filter((g) =>
              (ch2.reviewedWitnessIdsByGuest?.[g.guestId] || []).includes(w.id)
            ).length;
            const selectedQ = inter?.selectedQuestion;
            const revealed = Boolean(inter?.answerRevealed);
            const selectedText =
              selectedQ === 'A' ? w.questionA : selectedQ === 'B' ? w.questionB : null;

            return (
              <div key={w.id} className="archival-card p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[10px] text-[#C9A86A]">
                      {w.numberLabel} · {w.origin}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {guestProfiles.length > 0 && (
                        <span className="text-[10px] font-mono text-[#BFB49C]">
                          {reviewedGuestsCount}/{guestProfiles.length}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          toggleChapter2WitnessReviewed(w.id, undefined, targetGuestArg)
                        }
                        className={`text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 border ${
                          reviewed
                            ? 'border-[#C9A86A] text-[#DFCA9B]'
                            : 'border-[#C9A86A]/25 text-[#BFB49C]'
                        }`}
                      >
                        {reviewed ? 'Statement Reviewed' : 'Mark Reviewed'}
                      </button>
                    </div>
                  </div>

                  <p className="font-display text-xl font-semibold text-[#F2E4C4] mb-2">{w.name}</p>

                  {selectedQ ? (
                    <div className="bg-[#07130E] border border-[#C9A86A]/20 p-3 text-xs space-y-1.5">
                      <p className="text-[#C9A86A] uppercase tracking-[0.14em] text-[10px]">
                        Unanimous Choice: Question {selectedQ}
                      </p>
                      <p className="text-[#EDE3CE]/90">“{selectedText}”</p>
                    </div>
                  ) : (
                    (() => {
                      const votesMap = ch2.interrogationVotesByGuest?.[w.id] || {};
                      const votersA = guestProfiles.filter((g) => votesMap[g.guestId] === 'A');
                      const votersB = guestProfiles.filter((g) => votesMap[g.guestId] === 'B');
                      const awaitingVoters = guestProfiles.filter((g) => !votesMap[g.guestId]);
                      const hasSplit = votersA.length > 0 && votersB.length > 0;
                      const anyVotes = votersA.length + votersB.length > 0;

                      if (!anyVotes) {
                        return (
                          <p className="text-xs italic text-[#BFB49C]/75">
                            No interrogation votes cast by Investigators yet.
                          </p>
                        );
                      }

                      return (
                        <div className="bg-[#07130E] border border-[#C9A86A]/25 p-3 text-xs space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                              Live Consensus Vote (A: {votersA.length} · B: {votersB.length})
                            </span>
                            {hasSplit && (
                              <span className="px-1.5 py-0.5 border border-amber-400/55 bg-amber-950/35 text-[9px] uppercase tracking-[0.12em] text-amber-200">
                                Split Vote — Discussion Needed
                              </span>
                            )}
                          </div>

                          <div className="space-y-1">
                            <p className="text-[11px] text-[#EDE3CE]/90">
                              <strong className="font-mono text-[#DFCA9B]">A:</strong> {w.questionA}
                            </p>
                            {votersA.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {votersA.map((g) => (
                                  <span
                                    key={g.guestId}
                                    className="px-1.5 py-0.5 border border-[#C9A86A]/45 bg-[#163326] text-[10px] text-[#DFCA9B]"
                                  >
                                    {g.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="space-y-1">
                            <p className="text-[11px] text-[#EDE3CE]/90">
                              <strong className="font-mono text-[#DFCA9B]">B:</strong> {w.questionB}
                            </p>
                            {votersB.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {votersB.map((g) => (
                                  <span
                                    key={g.guestId}
                                    className="px-1.5 py-0.5 border border-[#C9A86A]/45 bg-[#163326] text-[10px] text-[#DFCA9B]"
                                  >
                                    {g.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {awaitingVoters.length > 0 && (
                            <p className="text-[10px] text-[#BFB49C]/80">
                              Awaiting: {awaitingVoters.map((g) => g.name).join(', ')}
                            </p>
                          )}
                        </div>
                      );
                    })()
                  )}
                </div>

                <div className="pt-2 border-t border-[#C9A86A]/15 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#BFB49C]">
                    {revealed
                      ? 'Answer Revealed'
                      : selectedQ
                        ? 'Awaiting Host Reveal'
                        : 'Pending Question'}
                  </span>

                  {selectedQ && !revealed && (
                    <button
                      type="button"
                      onClick={() =>
                        onRequestConfirm({
                          title: `Reveal ${w.name}’s Prepared Answer?`,
                          description: `Reveals the answer to Question ${selectedQ} on the guest screen.`,
                          confirmLabel: 'Reveal Prepared Answer',
                          run: () => hostRevealChapter2Answer(w.id),
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B]"
                    >
                      <Eye className="w-3.5 h-3.5" strokeWidth={1.2} />
                      <span>Reveal Answer</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Evidence Room Host Toggles */}
        <h3 className="text-lg font-display font-semibold text-[#F2E4C4] mb-3">
          Evidence Room — Mark Exhibits Examined ({selectedGuestName})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {evidenceItems.map((ev) => {
            const examined =
              guestProfiles.length > 0
                ? (ch2.examinedEvidenceIdsByGuest?.[activeGuestId] || []).includes(ev.id)
                : ch2.examinedEvidenceIds.includes(ev.id);
            const examinedGuestsCount = guestProfiles.filter((g) =>
              (ch2.examinedEvidenceIdsByGuest?.[g.guestId] || []).includes(ev.id)
            ).length;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => toggleChapter2EvidenceExamined(ev.id, undefined, targetGuestArg)}
                className={`archival-card p-3.5 flex items-center justify-between gap-2 text-left transition-colors ${
                  examined ? 'border-[#C9A86A]' : 'hover:border-[#C9A86A]/55'
                }`}
              >
                <div>
                  <p className="font-mono text-[10px] text-[#C9A86A]">{ev.numberLabel}</p>
                  <p className="text-sm font-medium text-[#F2E4C4]">{ev.title}</p>
                </div>
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] shrink-0">
                  {examined ? 'Examined' : 'Unexamined'}
                  {guestProfiles.length > 0
                    ? ` (${examinedGuestsCount}/${guestProfiles.length})`
                    : ''}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Extraordinary Question & Investigators' Report Host Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="archival-folio p-6">
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#C9A86A]/20">
            <MessageCircleQuestion className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.15} />
            <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
              Extraordinary Question Control
            </h3>
          </div>

          <div className="space-y-4">
            <p className="text-xs text-[#BFB49C]">
              Regular Interrogations Completed:{' '}
              <span className="font-mono text-[#DFCA9B]">{interrogationsDone}/6</span>
            </p>

            <button
              type="button"
              disabled={ch2.extraordinary.unlockedByHost}
              onClick={() =>
                onRequestConfirm({
                  title: 'Unlock The Extraordinary Question?',
                  description:
                    'Makes the Extraordinary Question stage accessible to guests. Deliver the physical card at the table.',
                  confirmLabel: 'Unlock Stage',
                  run: hostUnlockExtraordinaryQuestion,
                })
              }
              className="w-full py-2.5 px-4 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] disabled:opacity-45"
            >
              {ch2.extraordinary.unlockedByHost
                ? 'Extraordinary Question Unlocked'
                : 'Unlock Extraordinary Question'}
            </button>

            <div>
              <label
                htmlFor="host-extra-witness"
                className="block text-[11px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1.5"
              >
                Chosen Witness
              </label>
              <select
                id="host-extra-witness"
                value={ch2.extraordinary.selectedWitnessId}
                onChange={(e) => setExtraordinaryWitness(e.target.value)}
                className="w-full bg-[#07130E] border border-[#C9A86A]/30 px-3 py-2 text-xs text-[#EDE3CE]"
              >
                <option value="">— Select Witness —</option>
                {witnesses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            {guestProfiles.length > 0 && (
              <div className="border border-[#C9A86A]/20 bg-[#07130E] p-3 space-y-2">
                {(() => {
                  const extraVotes = ch2.extraordinaryVotesByGuest || {};
                  const confirmedIds = guestProfiles.filter(
                    (g) => Boolean(extraVotes[g.guestId]?.witnessId && extraVotes[g.guestId]?.confirmed)
                  );
                  const chosenIds = new Set(
                    guestProfiles
                      .map((g) => extraVotes[g.guestId]?.witnessId)
                      .filter(Boolean)
                  );
                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em]">
                        <span className="text-[#C9A86A]">
                          Witness Consensus ({confirmedIds.length}/{guestProfiles.length} Confirmed)
                        </span>
                        {chosenIds.size > 1 && (
                          <span className="text-amber-300">Split Picks</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {guestProfiles.map((g) => {
                          const vote = extraVotes[g.guestId];
                          const witName = vote?.witnessId
                            ? witnesses.find((w) => w.id === vote.witnessId)?.name ||
                              vote.witnessId
                            : 'None';
                          return (
                            <span
                              key={g.guestId}
                              className={`px-2 py-0.5 text-[10px] border ${
                                vote?.confirmed
                                  ? 'border-emerald-400/50 bg-emerald-950/30 text-emerald-200'
                                  : vote?.witnessId
                                    ? 'border-amber-400/45 text-amber-200'
                                    : 'border-[#C9A86A]/20 text-[#BFB49C]'
                              }`}
                            >
                              {g.name}: {witName}
                              {vote?.confirmed ? ' ✓' : vote?.witnessId ? ' (Picked)' : ''}
                            </span>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            <div>
              <label
                htmlFor="host-extra-question"
                className="block text-[11px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1.5"
              >
                Recorded Question (Optional)
              </label>
              <textarea
                id="host-extra-question"
                rows={2}
                value={ch2.extraordinary.recordedQuestion}
                onChange={(e) => setExtraordinaryRecordedQuestion(e.target.value)}
                placeholder="Log the group’s spoken question..."
                className="w-full bg-[#07130E] border border-[#C9A86A]/30 p-2.5 text-xs text-[#EDE3CE]"
              />
            </div>

            <button
              type="button"
              disabled={ch2.extraordinary.completed}
              onClick={() =>
                onRequestConfirm({
                  title: 'Complete Extraordinary Question?',
                  description:
                    'Marks the spoken Extraordinary Question complete and opens The Investigators’ Report.',
                  confirmLabel: 'Mark Completed',
                  run: hostCompleteExtraordinaryQuestion,
                })
              }
              className="w-full py-2.5 px-4 border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.16em] disabled:opacity-45"
            >
              {ch2.extraordinary.completed
                ? 'Extraordinary Question Completed'
                : 'Mark Extraordinary Question Completed'}
            </button>
          </div>
        </section>

        <section className="archival-folio p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#C9A86A]/20">
              <ClipboardCheck className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.15} />
              <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
                Investigators’ Report &amp; Completion
              </h3>
            </div>

            {guestProfiles.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-1.5">
                {guestProfiles.map((guest) => {
                  const rep = ch2.reportsByGuest?.[guest.guestId];
                  const approvedCount = CHAPTER2_REPORT_STEPS.filter(
                    (s) => rep?.stepReviews?.[s.key]?.status === 'approved'
                  ).length;
                  const hasPending = CHAPTER2_REPORT_STEPS.some(
                    (s) => rep?.stepReviews?.[s.key]?.status === 'pending_host'
                  );
                  const isSelected = guest.guestId === activeGuestId;
                  return (
                    <button
                      key={guest.guestId}
                      type="button"
                      onClick={() => setSelectedGuestId(guest.guestId)}
                      className={`px-2.5 py-1 text-[11px] border transition-colors inline-flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                          : hasPending
                            ? 'border-amber-400/60 bg-amber-950/35 text-amber-200 hover:border-[#C9A86A]'
                            : 'border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/60'
                      }`}
                    >
                      <span>{guest.name}</span>
                      <span className="font-mono text-[10px] opacity-80">
                        ({approvedCount}/8)
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="space-y-3 mb-5 max-h-[34rem] overflow-y-auto pr-1">
              {reportSteps.map((step) => {
                const review = activeReport.stepReviews?.[step.key] || { status: 'none' };
                const selectedEvidenceTitles = activeReport.q3SignificantEvidenceIds
                  .map((id) => evidenceItems.find((ev) => ev.id === id)?.title || id)
                  .filter(Boolean);

                const answerValue = (() => {
                  switch (step.key) {
                    case 'q1WhoMurdered':
                      return activeReport.q0WhoMurdered;
                    case 'q2ReallyMurdered':
                      return activeReport.q0IsSheReallyMurdered;
                    case 'q3TryingToDo':
                      return activeReport.q1TryingToDo;
                    case 'q4PossibleRoute':
                      return activeReport.q2PossibleRoute;
                    case 'q5SignificantEvidence':
                      return activeReport.q3EvidenceNote;
                    case 'q6AssistingWitnesses':
                      return activeReport.q4AssistingWitnesses;
                    case 'q7LeastReliable':
                      return activeReport.q5LeastReliable;
                    case 'q8Unexplained':
                      return activeReport.q6Unexplained;
                  }
                })();

                const statusBadge =
                  review.status === 'approved'
                    ? { label: 'Approved', cls: 'border-emerald-400/50 text-emerald-300' }
                    : review.status === 'pending_host'
                      ? { label: 'Awaiting Host Review', cls: 'border-amber-400/60 text-amber-200 bg-amber-950/35' }
                      : review.status === 'rejected'
                        ? { label: 'Needs Revision', cls: 'border-red-400/50 text-red-200' }
                        : { label: 'Unanswered', cls: 'border-[#C9A86A]/25 text-[#BFB49C]/75' };

                return (
                  <div
                    key={step.key}
                    className={`border p-3 space-y-2 text-xs ${
                      review.status === 'pending_host'
                        ? 'border-amber-400/60 bg-[#13291F]'
                        : 'border-[#C9A86A]/20 bg-[#07130E]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#F2E4C4]">
                        <span className="font-mono text-[#C9A86A] mr-1.5">Q{step.number}.</span>
                        {step.question}
                      </span>
                      <span
                        className={`px-2 py-0.5 border text-[10px] uppercase tracking-[0.12em] shrink-0 ${statusBadge.cls}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>

                    {review.submittedByName && (
                      <p className="text-[10px] font-mono text-[#C9A86A]/85">
                        Submitted by: {review.submittedByName}
                      </p>
                    )}

                    {step.key === 'q5SignificantEvidence' && (
                      <p className="text-[11px] text-[#BFB49C]">
                        Selected Exhibits:{' '}
                        <span className="text-[#DFCA9B]">
                          {selectedEvidenceTitles.length > 0
                            ? selectedEvidenceTitles.join(', ')
                            : 'None selected yet'}
                        </span>
                      </p>
                    )}

                    <div className="bg-[#091711] border border-[#C9A86A]/20 px-2.5 py-2 text-[#EDE3CE] min-h-[2rem]">
                      {answerValue.trim() ? answerValue : <span className="italic text-[#BFB49C]/60">— Not entered yet —</span>}
                    </div>

                    <p className="text-[10px] italic text-[#BFB49C]/80 leading-snug">
                      {step.preparedHint}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={stepNotes[step.key] ?? ''}
                        onChange={(e) =>
                          setStepNotes((prev) => ({ ...prev, [step.key]: e.target.value }))
                        }
                        placeholder="Optional host feedback note..."
                        className="flex-1 min-w-[140px] bg-[#091711] border border-[#C9A86A]/20 px-2 py-1 text-[11px] text-[#EDE3CE]"
                      />
                      <button
                        type="button"
                        onClick={() => hostApproveChapter2ReportStep(step.key, targetGuestArg)}
                        className="px-2.5 py-1 bg-[#C9A86A] text-[#091711] text-[10px] uppercase tracking-[0.12em] font-semibold hover:bg-[#DFCA9B]"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          hostRejectChapter2ReportStep(
                            step.key,
                            stepNotes[step.key]?.trim() || undefined,
                            targetGuestArg
                          )
                        }
                        className="px-2.5 py-1 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-[10px] uppercase tracking-[0.12em]"
                      >
                        Reject
                      </button>
                      {review.status === 'none' && answerValue.trim() && (
                        <button
                          type="button"
                          onClick={() => submitChapter2ReportStep(step.key, targetGuestArg)}
                          className="px-2 py-1 border border-[#C9A86A]/35 text-[#DFCA9B] text-[10px] uppercase tracking-[0.12em]"
                        >
                          Check
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="pt-1">
                <label className="block text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                  Investigator’s Signature ({selectedGuestName})
                </label>
                <input
                  type="text"
                  value={activeReport.signature}
                  onChange={(e) =>
                    updateChapter2Report({ signature: e.target.value }, targetGuestArg)
                  }
                  placeholder="Investigator signature..."
                  className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-3 py-1.5 text-xs text-[#EDE3CE]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {guestProfiles.length > 0 && (
              <p className="text-[11px] font-mono text-[#DFCA9B] text-center">
                Individual Submissions: {submittedReportsCount}/{guestProfiles.length} Investigators
              </p>
            )}
            <button
              type="button"
              disabled={ch2.report.submitted}
              onClick={() =>
                onRequestConfirm({
                  title: 'Mark Investigators’ Report Submitted?',
                  description:
                    'Advances Chapter II to THE TESTIMONIES HAVE BEEN RECORDED.',
                  confirmLabel: 'Submit Report',
                  run: hostSubmitChapter2Report,
                })
              }
              className="w-full py-2.5 px-4 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] disabled:opacity-45"
            >
              {ch2.report.submitted ? 'Report Marked Submitted' : 'Mark Table Report Submitted'}
            </button>

            <button
              type="button"
              disabled={ch2.completed}
              onClick={() =>
                onRequestConfirm({
                  title: 'Complete Chapter II?',
                  description:
                    'Marks Chapter II complete and displays the transition notice for Chapter III.',
                  confirmLabel: 'Complete Chapter II',
                  run: closeChapter2Investigation,
                })
              }
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.16em] disabled:opacity-45"
            >
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.2} />
              <span>{ch2.completed ? 'Chapter II Completed' : 'Complete Chapter II'}</span>
            </button>
          </div>
        </section>
      </div>

      {/* All Investigators' Q1-Q8 Answers Overview */}
      {guestProfiles.length > 0 && (
        <section className="archival-folio p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[#C9A86A]/20">
            <div>
              <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
                All Investigators’ Report Answers (Q1–Q8)
              </h3>
              <p className="text-xs text-[#BFB49C] mt-0.5">
                Compare every player’s individual Q1–Q8 responses side by side.
              </p>
            </div>
            <span className="font-mono text-xs text-[#DFCA9B]">
              {submittedReportsCount}/{guestProfiles.length} Signed &amp; Submitted
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-[42rem] overflow-y-auto pr-1">
            {guestProfiles.map((guest) => {
              const rep = ch2.reportsByGuest?.[guest.guestId] || EMPTY_REPORT;
              const approvedCount = CHAPTER2_REPORT_STEPS.filter(
                (s) => rep.stepReviews?.[s.key]?.status === 'approved'
              ).length;
              const evTitles = (rep.q3SignificantEvidenceIds || [])
                .map((id) => evidenceItems.find((e) => e.id === id)?.title || id)
                .filter(Boolean);

              return (
                <div
                  key={guest.guestId}
                  className="archival-card p-4 space-y-2.5 text-xs border border-[#C9A86A]/25"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#C9A86A]/15">
                    <span className="font-display text-base font-semibold text-[#F2E4C4]">
                      {guest.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 border border-[#C9A86A]/35 font-mono text-[10px] text-[#DFCA9B]">
                        {approvedCount}/8 Approved
                      </span>
                      <span
                        className={`px-2 py-0.5 border text-[10px] uppercase tracking-[0.12em] ${
                          rep.submitted
                            ? 'border-emerald-400/50 text-emerald-300'
                            : 'border-[#C9A86A]/25 text-[#BFB49C]'
                        }`}
                      >
                        {rep.submitted ? 'Submitted' : 'In Progress'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {reportSteps.map((step) => {
                      const val = (() => {
                        switch (step.key) {
                          case 'q1WhoMurdered':
                            return rep.q0WhoMurdered;
                          case 'q2ReallyMurdered':
                            return rep.q0IsSheReallyMurdered;
                          case 'q3TryingToDo':
                            return rep.q1TryingToDo;
                          case 'q4PossibleRoute':
                            return rep.q2PossibleRoute;
                          case 'q5SignificantEvidence':
                            return evTitles.length > 0
                              ? `[${evTitles.join(', ')}] ${rep.q3EvidenceNote}`.trim()
                              : rep.q3EvidenceNote;
                          case 'q6AssistingWitnesses':
                            return rep.q4AssistingWitnesses;
                          case 'q7LeastReliable':
                            return rep.q5LeastReliable;
                          case 'q8Unexplained':
                            return rep.q6Unexplained;
                        }
                      })();

                      return (
                        <div key={step.key} className="bg-[#07130E] border border-[#C9A86A]/15 px-2.5 py-1.5">
                          <p className="text-[10px] uppercase tracking-[0.12em] text-[#C9A86A]">
                            Q{step.number}. {step.question}
                          </p>
                          <p className="text-[#EDE3CE] mt-0.5">
                            {val?.trim() ? val : <span className="italic text-[#BFB49C]/55">— Not answered —</span>}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {rep.signature?.trim() && (
                    <p className="text-[11px] font-mono text-[#DFCA9B] pt-1">
                      Signed: {rep.signature}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Private Host-Only Answers, Secrets & Character Guides */}
      <section className="archival-folio p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[#C9A86A]/20">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-[#C9A86A] mt-0.5 shrink-0" strokeWidth={1.15} />
            <div>
              <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
                Host-Only Answers, Secrets &amp; Character Guides
              </h3>
              <p className="text-xs text-[#BFB49C]">
                Never expose unselected answers or secrets on the guest screen.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowHostSecrets((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] self-start sm:self-auto"
          >
            {showHostSecrets ? (
              <EyeOff className="w-3.5 h-3.5" strokeWidth={1.2} />
            ) : (
              <Eye className="w-3.5 h-3.5" strokeWidth={1.2} />
            )}
            <span>{showHostSecrets ? 'Hide Host Key' : 'Show Answers & Secrets'}</span>
          </button>
        </div>

        {!showHostSecrets ? (
          <p className="py-6 text-center text-xs text-[#BFB49C]">
            Concealed for table safety. Reveal privately when reading an answer or playing a witness
            in character.
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {witnesses.map((w) => {
              const hostInfo = ch2HostData[w.id];
              if (!hostInfo) return null;
              return (
                <div key={w.id} className="archival-card p-5 space-y-3 text-xs leading-relaxed">
                  <div className="border-b border-[#C9A86A]/20 pb-2">
                    <p className="font-mono text-[10px] text-[#C9A86A]">{w.numberLabel}</p>
                    <p className="font-display text-xl font-semibold text-[#F2E4C4]">
                      {hostInfo.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-[#C9A86A] uppercase tracking-[0.14em] text-[10px]">
                      Answer A — “{w.questionA}”
                    </p>
                    <p className="text-[#EDE3CE]/90 mt-0.5">“{hostInfo.answerA}”</p>
                  </div>

                  <div>
                    <p className="text-[#C9A86A] uppercase tracking-[0.14em] text-[10px]">
                      Answer B — “{w.questionB}”
                    </p>
                    <p className="text-[#EDE3CE]/90 mt-0.5">“{hostInfo.answerB}”</p>
                  </div>

                  <div className="bg-[#3B1717]/40 border border-red-400/25 p-3 space-y-2">
                    <div>
                      <p className="text-red-200 uppercase tracking-[0.14em] text-[10px] mb-1">
                        Host-Only Secret (Never Show Guests)
                      </p>
                      <p className="text-[#F5ECD7]/90">{hostInfo.secret}</p>
                    </div>
                    <div className="pt-2 border-t border-red-400/20">
                      <p className="text-[#C9A86A] uppercase tracking-[0.14em] text-[10px] mb-0.5">
                        Investigative Significance
                      </p>
                      <p className="text-[#EDE3CE]/85">{hostInfo.investigativeSignificance}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[#DFCA9B] uppercase tracking-[0.14em] text-[10px] mb-1">
                      Character Guide &amp; Fallback Line
                    </p>
                    <p className="text-[#BFB49C] mb-1">{hostInfo.characterGuide.join(' · ')}</p>
                    <p className="italic text-[#DFCA9B]">Fallback: “{hostInfo.fallbackLine}”</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
