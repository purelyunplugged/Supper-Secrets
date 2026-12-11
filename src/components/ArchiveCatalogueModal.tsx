import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, CheckCircle2, FileSearch, Library, ScrollText, Users, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { getGuestReliabilityMark } from '../data/unreliableArchive';
import { UnknownWorkSymbolIcon } from './ArchivalIcons';
import { ArchivistMilestoneStamp, SealedRedactedPanel } from './ArchivistStamps';
import { getInvestigatorsArchiveEntries } from './InvestigatorsArchiveModal';
import { ProfessorHootsworthSvg } from './ProfessorHootsworth';
import { ReliabilityStatusBadge, ReliabilityStatusControl } from './ReliabilityStatusControl';

type CatalogueSection = 'stories' | 'witnesses' | 'evidence' | 'records';

function getCatalogueRecordReliabilityId(entryId: string): string | null {
  if (entryId === 'prologue') return 'doc:prologue-report';
  if (entryId === 'chapter1') return 'doc:ch1-quartet';
  if (entryId === 'chapter3') return 'doc:ch3-fragment';
  return null;
}

export function ArchiveCatalogueModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { state, localGuestId } = useArchive();
  const osReduced = useReducedMotion();
  const [section, setSection] = useState<CatalogueSection>('stories');

  const arch = state.archivistEnhancements;
  const reduced = Boolean(osReduced) || Boolean(arch?.owlSettings?.reducedMotion);
  const resolved = resolveActiveMystery(state);

  if (!arch?.features?.catalogue) {
    return null;
  }

  const storiesRestored = Boolean(
    state.fourStoriesSolved ||
      state.chapter1ReviewStatus === 'correct' ||
      state.chapter1BookRevealUnlocked ||
      state.milestones.chapter1Completed
  );

  const witnessRoomEntered = Boolean(
    state.unlockedChapters.witnesses && state.chapter2.stage !== 'intro'
  );
  const localReviewedWitnessIds =
    state.chapter2.reviewedWitnessIdsByGuest?.[localGuestId] || [];
  const localExaminedEvidenceIds =
    state.chapter2.examinedEvidenceIdsByGuest?.[localGuestId] || [];

  const records = getInvestigatorsArchiveEntries(state);
  const unlockedRecordsCount = records.filter((r) => r.unlocked).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/82 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="archive-catalogue-modal-title"
        >
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
            className="w-full max-w-4xl max-h-[92dvh] bg-[#0B1D15] border border-[#C9A86A]/65 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-[#C9A86A]/25 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {arch.features.owlGuide && (
                  <ProfessorHootsworthSvg mood="thinking" className="w-12 h-12 shrink-0" />
                )}
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-0.5">
                    Progressive Library Index · Spoiler-Protected
                  </p>
                  <h2
                    id="archive-catalogue-modal-title"
                    className="font-display text-2xl sm:text-3xl font-semibold text-[#F2E4C4]"
                  >
                    THE ARCHIVE CATALOGUE
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Archive Catalogue"
                className="p-2 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.4} />
              </button>
            </div>

            {/* Section Tabs */}
            <div className="px-4 sm:px-7 py-3 border-b border-[#C9A86A]/20 bg-[#08150F] flex flex-wrap items-center gap-2">
              {(
                [
                  {
                    id: 'stories',
                    label: `1. The Four Stories (${storiesRestored ? '4/4' : '0/4'})`,
                    icon: BookOpen,
                  },
                  {
                    id: 'witnesses',
                    label: `2. The Witnesses (${witnessRoomEntered ? '6' : 'Sealed'})`,
                    icon: Users,
                  },
                  {
                    id: 'evidence',
                    label: `3. The Evidence (${witnessRoomEntered ? '6' : 'Sealed'})`,
                    icon: FileSearch,
                  },
                  {
                    id: 'records',
                    label: `4. Archival Records (${unlockedRecordsCount}/6)`,
                    icon: ScrollText,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = section === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSection(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                        : 'border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/55'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.25} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-7 bg-[#07130E]/85">
              {section === 'stories' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/20">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#F2E4C4]">
                        The Four Stories
                      </h3>
                      <p className="text-xs text-[#BFB49C]">
                        {storiesRestored
                          ? 'All four removed volumes have been catalogued and restored to their shelf emblems.'
                          : 'Volumes remain redacted until Chapter I identifies all four missing works.'}
                      </p>
                    </div>
                    {storiesRestored && <ArchivistMilestoneStamp inline label="RECORD RESTORED." />}
                  </div>

                  {storiesRestored ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {resolved.revealVolumes.map((vol) => (
                        <article
                          key={vol.id}
                          className="bg-[#F4EDE0] text-[#1C1917] border border-[#C9A86A] p-4 flex items-start gap-4"
                        >
                          <div className="w-16 aspect-[2/3] border border-[#8C6D38]/45 bg-[#091711] shrink-0 overflow-hidden">
                            <img
                              src={vol.coverUrl}
                              alt={vol.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <UnknownWorkSymbolIcon
                                symbol={vol.symbol}
                                variant="dark-on-ivory"
                                className="w-6 h-6 shrink-0"
                              />
                              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B1B21]">
                                {vol.year} · {vol.symbolTitle}
                              </span>
                            </div>
                            <h4 className="font-display text-xl font-semibold text-[#1C1917] leading-snug">
                              {vol.title}
                            </h4>
                            <p className="text-xs text-[#5C431C] mb-1.5">{vol.author}</p>
                            <p className="text-[11px] uppercase tracking-[0.12em] text-[#785B2A] border-t border-[#8C6D38]/25 pt-1.5">
                              {vol.editionNote}
                            </p>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {resolved.unknownWorks.map((work, idx) => (
                        <SealedRedactedPanel
                          key={work.id}
                          title={`Missing Volume 0${idx + 1} · ${work.symbolTitle}`}
                          note="Title, author, and publication date remain uncatalogued until Chapter I is solved."
                          waxLabel={`0${idx + 1}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {section === 'witnesses' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/20">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#F2E4C4]">
                        The Witnesses
                      </h3>
                      <p className="text-xs text-[#BFB49C]">
                        {witnessRoomEntered
                          ? 'Six callers whose depositions are entered in the Witness Room.'
                          : 'Witness identities remain sealed until every investigator enters the Witness Room in Chapter II.'}
                      </p>
                    </div>
                    {witnessRoomEntered && localReviewedWitnessIds.length === resolved.witnesses.length && (
                      <ArchivistMilestoneStamp inline label="WITNESS EXAMINED." />
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {resolved.witnesses.map((w, idx) => {
                      if (!witnessRoomEntered) {
                        return (
                          <SealedRedactedPanel
                            key={w.id}
                            title={`Witness File 0${idx + 1}`}
                            note="Sealed until Chapter II Witness Room is unsealed."
                            waxLabel={`W0${idx + 1}`}
                          />
                        );
                      }

                      const inter = state.chapter2.interrogations[w.id];
                      const reviewed = localReviewedWitnessIds.includes(w.id);
                      const reliabilityMark = getGuestReliabilityMark(
                        state,
                        localGuestId,
                        `stmt:${w.id}`
                      );

                      return (
                        <article
                          key={w.id}
                          className="archival-card p-4 flex flex-col justify-between gap-3"
                        >
                          <div className="flex items-start gap-3">
                            {w.portraitUrl ? (
                              <img
                                src={w.portraitUrl}
                                alt={w.name}
                                className="w-12 h-14 object-cover border border-[#C9A86A]/45 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-14 border border-[#C9A86A]/45 bg-[#091711] flex items-center justify-center shrink-0">
                                <span className="font-display text-sm font-semibold text-[#C9A86A]">
                                  {w.name
                                    .split(/\s+/)
                                    .slice(0, 2)
                                    .map((p) => p[0] || '')
                                    .join('')
                                    .toUpperCase()}
                                </span>
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                                {w.numberLabel}
                              </p>
                              <h4 className="font-display text-lg font-semibold text-[#F2E4C4] truncate">
                                {w.name}
                              </h4>
                              <p className="text-xs italic text-[#DFCA9B]/80 truncate">{w.origin}</p>
                            </div>
                          </div>

                          {reliabilityMark && (
                            <div>
                              <ReliabilityStatusBadge status={reliabilityMark.status} variant="dark" />
                            </div>
                          )}

                          <div className="pt-2.5 border-t border-[#C9A86A]/20 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.14em]">
                            <span className={reviewed ? 'text-emerald-300' : 'text-[#BFB49C]'}>
                              {reviewed ? 'Deposition Read ✓' : 'Statement Unread'}
                            </span>
                            <span className="text-[#DFCA9B]">
                              {inter?.answerRevealed
                                ? `Q.${inter.selectedQuestion} Answered`
                                : 'Awaiting Question'}
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {section === 'evidence' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/20">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#F2E4C4]">
                        The Evidence
                      </h3>
                      <p className="text-xs text-[#BFB49C]">
                        {witnessRoomEntered
                          ? 'Physical exhibits catalogued upon the Chapter II evidence table.'
                          : 'Physical exhibits remain locked inside the Evidence Vault until Chapter II opens.'}
                      </p>
                    </div>
                    {witnessRoomEntered && localExaminedEvidenceIds.length === resolved.evidence.length && (
                      <ArchivistMilestoneStamp inline label="EVIDENCE CATALOGUED." />
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {resolved.evidence.map((item, idx) => {
                      if (!witnessRoomEntered) {
                        return (
                          <SealedRedactedPanel
                            key={item.id}
                            title={`Archival Exhibit 0${idx + 1}`}
                            note="Locked until the Witness Room and Evidence Room are opened."
                            waxLabel={`E0${idx + 1}`}
                          />
                        );
                      }

                      const examined = localExaminedEvidenceIds.includes(item.id);
                      const tableNote =
                        state.chapter2.evidenceNotesByGuest?.[localGuestId]?.[item.id]?.trim();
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
                          className={`border p-4 flex flex-col justify-between gap-3 ${
                            examined
                              ? 'bg-[#F4EDE0] text-[#1C1917] border-[#C9A86A]'
                              : 'bg-[#0C1D16] text-[#EDE3CE] border-[#C9A86A]/30'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span
                                className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                                  examined ? 'text-[#6B1B21]' : 'text-[#C9A86A]'
                                }`}
                              >
                                {item.numberLabel}
                              </span>
                              {examined && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#14532D]" strokeWidth={1.4} />
                              )}
                            </div>
                            <h4 className="font-display text-lg font-semibold mb-1">{item.title}</h4>
                            <p
                              className={`text-xs leading-snug ${
                                examined ? 'text-[#3F372C]' : 'text-[#BFB49C]'
                              }`}
                            >
                              {description}
                            </p>
                            {reliabilityMark && (
                              <div className="mt-2">
                                <ReliabilityStatusBadge
                                  status={reliabilityMark.status}
                                  variant={examined ? 'parchment' : 'dark'}
                                />
                              </div>
                            )}
                            {tableNote && (
                              <p
                                className={`mt-2 pt-2 border-t text-[11px] italic ${
                                  examined
                                    ? 'border-[#8C6D38]/30 text-[#5C431C]'
                                    : 'border-[#C9A86A]/20 text-[#DFCA9B]'
                                }`}
                              >
                                Note: {tableNote}
                              </p>
                            )}
                          </div>
                          <span
                            className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                              examined ? 'text-[#14532D] font-semibold' : 'text-[#BFB49C]/80'
                            }`}
                          >
                            {examined ? 'Catalogued by You' : 'Awaiting Inspection'}
                          </span>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {section === 'records' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/20">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#F2E4C4]">
                        The Archival Records
                      </h3>
                      <p className="text-xs text-[#BFB49C]">
                        Chronological case records from Prologue through Epilogue. Sealed entries reveal no future details.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {records.map((entry, idx) => {
                      const recordDocId = getCatalogueRecordReliabilityId(entry.id);
                      const recordMark = recordDocId
                        ? getGuestReliabilityMark(state, localGuestId, recordDocId)
                        : undefined;

                      return entry.unlocked ? (
                        <article
                          key={entry.id}
                          className="bg-[#F4EDE0] text-[#1C1917] border border-[#C9A86A] p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#8C6D38]/30">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21]">
                                0{idx + 1} · {entry.stageCode}
                              </span>
                              <h4 className="font-display text-xl font-semibold text-[#1C1917]">
                                {entry.title}
                              </h4>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {recordMark && (
                                <ReliabilityStatusBadge
                                  status={recordMark.status}
                                  variant="parchment"
                                />
                              )}
                              <ArchivistMilestoneStamp inline label="RECORD RESTORED." />
                            </div>
                          </div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B1B21] mb-1">
                            {entry.discoveryHeading}
                          </p>
                          <p className="text-xs sm:text-sm text-[#2D231A] leading-relaxed">
                            {entry.discoverySummary}
                          </p>
                          {entry.verifiedFragment && (
                            <p className="mt-2 font-display text-base font-semibold text-[#6B1B21]">
                              “{entry.verifiedFragment}”
                            </p>
                          )}
                          {recordDocId && (
                            <ReliabilityStatusControl
                              itemId={recordDocId}
                              kind="document"
                              variant="parchment"
                              compact
                              className="pt-2.5 mt-3 border-t border-[#8C6D38]/25"
                            />
                          )}
                        </article>
                      ) : (
                        <SealedRedactedPanel
                          key={entry.id}
                          title={`0${idx + 1} · ${entry.stageCode} — ${entry.title}`}
                          note="Record sealed until this chapter milestone is verified by your table."
                          waxLabel={`0${idx + 1}`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-7 py-3.5 border-t border-[#C9A86A]/20 bg-[#091711] flex items-center justify-between gap-3">
              <p className="text-[11px] text-[#BFB49C] inline-flex items-center gap-1.5">
                <Library className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                <span>Catalogue reveals only records already unsealed by your investigation.</span>
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                Close Catalogue
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
