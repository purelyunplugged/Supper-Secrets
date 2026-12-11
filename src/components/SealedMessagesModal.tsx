import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, MailOpen, ScrollText, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { isDigitalHostlessMode, isSealedMessageUnlocked } from '../utils/archivistAvailability';
import { archiveAudio } from '../utils/sound';
import { CornerFiligree, WaxSealEmblem } from './ArchivalIcons';
import { ProfessorHootsworthSvg } from './ProfessorHootsworth';

export function SealedMessagesModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { state, localGuestId, dismissSealedMessage } = useArchive();
  const osReduced = useReducedMotion();
  const arch = state.archivistEnhancements;
  const reduced = Boolean(osReduced) || Boolean(arch?.owlSettings?.reducedMotion);
  const [unsealedIds, setUnsealedIds] = useState<Record<string, boolean>>({});

  if (!arch?.features?.sealedMessages) {
    return null;
  }

  const releasedMessages = (arch.sealedMessages || []).filter((m) =>
    isSealedMessageUnlocked(m, state)
  );
  const isAppOnly = isDigitalHostlessMode(state);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/82 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sealed-messages-modal-title"
        >
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: reduced ? 0 : 0.28 }}
            className="w-full max-w-2xl max-h-[92dvh] bg-[#0B1D15] border border-[#C9A86A]/65 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
          >
            <div className="px-5 sm:px-7 py-4 border-b border-[#C9A86A]/25 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {arch.features.owlGuide && (
                  <ProfessorHootsworthSvg mood="greeting" className="w-12 h-12 shrink-0" />
                )}
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-0.5">
                    Professor Hootsworth · Sealed Dispatches
                  </p>
                  <h2
                    id="sealed-messages-modal-title"
                    className="font-display text-2xl sm:text-3xl font-semibold text-[#F2E4C4]"
                  >
                    MESSAGES FROM THE ARCHIVIST
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Sealed Messages"
                className="p-2 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.4} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-5 bg-[#07130E]/85">
              {releasedMessages.length === 0 ? (
                <div className="archival-card p-6 sm:p-8 text-center">
                  <ScrollText className="w-8 h-8 text-[#C9A86A]/70 mx-auto mb-3" strokeWidth={1.15} />
                  <p className="font-display text-xl text-[#F2E4C4] mb-1.5">
                    No Dispatches Unsealed Yet
                  </p>
                  <p className="text-xs sm:text-sm text-[#BFB49C] max-w-md mx-auto">
                    {isAppOnly
                      ? 'Sealed dispatches from Professor Hootsworth arrive progressively as each chapter of your investigation unfolds.'
                      : 'When the Host releases a sealed message from Professor Hootsworth during the evening, it will arrive here with its wax seal intact.'}
                  </p>
                </div>
              ) : (
                releasedMessages.map((msg) => {
                  const alreadyRead = Boolean(msg.dismissedByGuestIds?.[localGuestId]);
                  const isUnfolded = alreadyRead || Boolean(unsealedIds[msg.id]);

                  return (
                    <div key={msg.id} className="archival-parchment-sheet relative p-5 sm:p-7">
                      <CornerFiligree position="top-left" className="absolute top-2 left-2 opacity-65" />
                      <CornerFiligree position="top-right" className="absolute top-2 right-2 opacity-65" />

                      {!isUnfolded ? (
                        <div className="text-center py-4">
                          <div className="mb-3">
                            <WaxSealEmblem label="ARCH" className="mx-auto" />
                          </div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B1B21] mb-1">
                            {msg.timingLabel} · Sealed Envelope
                          </p>
                          <h3 className="font-display text-2xl font-semibold text-[#241B14] mb-4">
                            {msg.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => {
                              archiveAudio.playPageTurn();
                              setUnsealedIds((prev) => ({ ...prev, [msg.id]: true }));
                              if (state.activePage !== 'host-desk' && !alreadyRead) {
                                dismissSealedMessage(msg.id);
                              }
                            }}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-[#6B1B21] text-[#F7EFE0] hover:bg-[#521419] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                          >
                            <MailOpen className="w-4 h-4" strokeWidth={1.25} />
                            <span>Break Wax Seal &amp; Read</span>
                          </button>
                        </div>
                      ) : (
                        <motion.div
                          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8, scaleY: 0.96 }}
                          animate={{ opacity: 1, y: 0, scaleY: 1 }}
                          transition={{ duration: reduced ? 0 : 0.35 }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#8A6C34]/30">
                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21]">
                                {msg.timingLabel}
                              </p>
                              <h3 className="font-display text-2xl font-semibold text-[#241B14]">
                                {msg.title}
                              </h3>
                            </div>
                            {alreadyRead && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#11281E] text-[#DFCA9B] font-mono text-[9px] uppercase tracking-[0.15em]">
                                <CheckCircle2 className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.3} />
                                <span>Read</span>
                              </span>
                            )}
                          </div>

                          <p className="font-serif text-sm sm:text-base leading-relaxed text-[#2D231A] whitespace-pre-line mb-5">
                            {msg.body}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#8A6C34]/25">
                            <span className="font-display italic text-sm text-[#6B542E]">
                              — Professor Hootsworth, Keeper of the Archive
                            </span>
                            {!alreadyRead && (
                              <button
                                type="button"
                                onClick={() => dismissSealedMessage(msg.id)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#11281E] text-[#F2E4C4] hover:bg-[#193A2B] text-[11px] uppercase tracking-[0.16em] font-semibold transition-colors"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
                                <span>Mark Dispatch Read</span>
                              </button>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="px-5 sm:px-7 py-3.5 border-t border-[#C9A86A]/20 bg-[#091711] flex items-center justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                Close Dispatches
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
