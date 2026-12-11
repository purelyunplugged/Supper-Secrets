import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, CheckCircle2, ScrollText, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { isFinalRegisterUnlocked } from '../utils/archivistAvailability';
import { CornerFiligree, FleuronDivider, WaxSealEmblem } from './ArchivalIcons';
import { ArchivistMilestoneStamp } from './ArchivistStamps';
import { ProfessorHootsworthSvg } from './ProfessorHootsworth';

export function FinalRegisterModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { state } = useArchive();
  const osReduced = useReducedMotion();
  const arch = state.archivistEnhancements;
  const reduced = Boolean(osReduced) || Boolean(arch?.owlSettings?.reducedMotion);

  if (!arch?.features?.finalRegister || !isFinalRegisterUnlocked(state)) {
    return null;
  }

  const resolved = resolveActiveMystery(state);

  const orderedProfiles = Object.values(state.guestProfiles || {}).sort(
    (a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.guestId.localeCompare(b.guestId)
  );
  const keeperNames =
    orderedProfiles.length > 0
      ? orderedProfiles.map((p) => p.name)
      : state.investigatorNames.filter((n) => n.trim().length > 0);

  const sixWordSentence =
    state.chapter3.restoredSentence?.trim() ||
    state.chapter3.guestArrangedSlots?.filter(Boolean).join(' ').trim() ||
    resolved.sixWordDefaultSentence;

  const finalInstructionDisplay = resolved.isClassicPreset
    ? 'LOOK BEHIND THE CLOCK'
    : resolved.chapter4FinalMessageTarget;

  const resolutionText =
    arch.finalRegister.resolutionSummary?.trim() || resolved.finalRegisterSummary;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/85 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="final-register-title"
        >
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: reduced ? 0 : 0.35 }}
            className="w-full max-w-3xl max-h-[93dvh] bg-[#0B1D15] border border-[#C9A86A]/70 shadow-[0_28px_70px_rgba(0,0,0,0.88)] flex flex-col overflow-hidden"
          >
            <div className="px-5 sm:px-7 py-4 border-b border-[#C9A86A]/25 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.3} />
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C9A86A]">
                  Commemorative Folio · Sealed &amp; Recorded
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Final Register"
                className="p-2 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.4} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#07130E]">
              <div className="archival-parchment-sheet relative p-6 sm:p-10 text-center">
                <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-75" />
                <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-75" />
                <CornerFiligree position="bottom-left" className="absolute bottom-3 left-3 opacity-75" />
                <CornerFiligree position="bottom-right" className="absolute bottom-3 right-3 opacity-75" />

                <div className="flex flex-col items-center mb-4">
                  <WaxSealEmblem label="KEEP" className="mb-3" />
                  <ArchivistMilestoneStamp
                    label="ARCHIVE RESTORED."
                    sublabel="Signed & Entered Into Permanent Record"
                    showOwlBadge={false}
                  />
                </div>

                <h2
                  id="final-register-title"
                  className="font-display text-3xl sm:text-4xl font-semibold tracking-[0.08em] text-[#241B14] mt-4 mb-3"
                >
                  THE ARCHIVE’S FINAL REGISTER
                </h2>

                <FleuronDivider className="max-w-xs mx-auto mb-6" />

                {/* Established Evening Facts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left mb-6">
                  <div className="border border-[#8A6C34]/45 bg-[#FBF6EA]/90 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21] mb-1.5 inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" strokeWidth={1.3} />
                      <span>Four Restored Volumes</span>
                    </p>
                    <ul className="space-y-1 text-xs sm:text-sm text-[#2D231A]">
                      {resolved.revealVolumes.map((v) => (
                        <li key={v.id} className="flex items-center justify-between gap-2">
                          <span className="font-medium">{v.title}</span>
                          <span className="font-mono text-[10px] text-[#6B542E]">{v.year}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border border-[#8A6C34]/45 bg-[#FBF6EA]/90 p-4 space-y-2.5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21]">
                        Witnesses &amp; Exhibits
                      </p>
                      <p className="text-xs sm:text-sm text-[#2D231A] mt-0.5">
                        All 6 sworn depositions examined &amp; 6 physical exhibits catalogued.
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21]">
                        Restored Fragment &amp; Cipher
                      </p>
                      <p className="font-serif italic text-xs sm:text-sm text-[#2D231A] mt-0.5">
                        “{sixWordSentence}”
                      </p>
                      <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#11281E] mt-1">
                        {finalInstructionDisplay}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Approved Resolution Summary */}
                <div className="border-y border-[#8A6C34]/45 bg-[#EFE4CD]/75 py-5 px-4 sm:px-6 mb-7 text-left max-w-2xl mx-auto">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21] mb-2">
                    Approved Archival Resolution
                  </p>
                  <p className="font-serif text-sm sm:text-base leading-relaxed text-[#241B14]">
                    {resolutionText}
                  </p>
                </div>

                {/* Registered Keepers */}
                {keeperNames.length > 0 && (
                  <div className="mb-7">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B542E] mb-2.5">
                      Inscribed Keepers of This Evening
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {keeperNames.map((name, i) => (
                        <span
                          key={`${name}-${i}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#8A6C34]/50 bg-[#FBF6EA] text-xs font-display font-semibold text-[#241B14]"
                        >
                          <CheckCircle2 className="w-3 h-3 text-[#6B1B21]" strokeWidth={1.4} />
                          <span>{name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Professor Hootsworth Closing Ledger & Exact Required Lines */}
                <div className="pt-5 border-t border-[#8A6C34]/35 flex flex-col items-center">
                  {arch.features.owlGuide && (
                    <div className="mb-4 p-2 rounded-full border border-[#8A6C34]/40 bg-[#0B1D15] shadow-md">
                      <ProfessorHootsworthSvg
                        mood="achievement"
                        closingLedger
                        className="w-24 h-24 sm:w-28 sm:h-28"
                      />
                    </div>
                  )}

                  <p className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.12em] text-[#241B14] mb-3">
                    THE CHAPTERED ARCHIVE
                  </p>
                  <div className="space-y-1 font-serif text-base sm:text-lg text-[#2D231A]">
                    <p>The records have been restored.</p>
                    <p>The witnesses have been heard.</p>
                    <p>The final page has been written.</p>
                    <p className="font-display text-xl sm:text-2xl font-semibold text-[#6B1B21] pt-2">
                      You are now Keepers of the Archive.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 sm:px-7 py-3.5 border-t border-[#C9A86A]/20 bg-[#091711] flex items-center justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                Return to Archive
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
