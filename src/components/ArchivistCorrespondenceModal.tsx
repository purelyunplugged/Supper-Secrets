import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Lock, Mail, MailOpen, Radio, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { isCorrespondenceUnlocked, isDigitalHostlessMode } from '../utils/archivistAvailability';
import { archiveAudio } from '../utils/sound';
import { CornerFiligree } from './ArchivalIcons';
import { SealedRedactedPanel } from './ArchivistStamps';
import { ProfessorHootsworthSvg } from './ProfessorHootsworth';

export function ArchivistCorrespondenceModal({
  isOpen,
  initialSelectedId,
  onClose,
}: {
  isOpen: boolean;
  initialSelectedId?: string | null;
  onClose: () => void;
}) {
  const { state, localGuestId, dismissCorrespondenceItem } = useArchive();
  const osReduced = useReducedMotion();
  const arch = state.archivistEnhancements;
  const reduced = Boolean(osReduced) || Boolean(arch?.owlSettings?.reducedMotion);

  const items = arch?.correspondence || [];
  const isAppOnly = isDigitalHostlessMode(state);
  const unlockedItems = items.filter((c) => isCorrespondenceUnlocked(c, state));
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId || null);
  const letterPaneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && initialSelectedId) {
      setSelectedId(initialSelectedId);
    }
  }, [isOpen, initialSelectedId]);

  const activeItem =
    unlockedItems.find((i) => i.id === selectedId) || unlockedItems[0] || null;

  useEffect(() => {
    if (
      isOpen &&
      activeItem &&
      state.activePage !== 'host-desk' &&
      !activeItem.dismissedByGuestIds?.[localGuestId]
    ) {
      dismissCorrespondenceItem(activeItem.id);
    }
  }, [isOpen, activeItem, state.activePage, localGuestId, dismissCorrespondenceItem]);

  if (!arch?.features?.correspondence) {
    return null;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/82 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="correspondence-modal-title"
        >
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
            className="w-full max-w-4xl max-h-[92dvh] bg-[#0B1D15] border border-[#C9A86A]/65 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
          >
            <div className="px-5 sm:px-7 py-4 border-b border-[#C9A86A]/25 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {arch.features.owlGuide && (
                  <ProfessorHootsworthSvg mood="speaking" className="w-12 h-12 shrink-0" />
                )}
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-0.5">
                    Post &amp; Wire · {unlockedItems.length}/{items.length} Unsealed
                  </p>
                  <h2
                    id="correspondence-modal-title"
                    className="font-display text-2xl sm:text-3xl font-semibold text-[#F2E4C4]"
                  >
                    THE ARCHIVIST’S CORRESPONDENCE
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Correspondence"
                className="p-2 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.4} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#07130E]/80 grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Left Index */}
              <div className="md:col-span-5 space-y-2.5">
                {items.map((item) => {
                  const isUnlocked = isCorrespondenceUnlocked(item, state);
                  const isSelected = activeItem?.id === item.id;
                  const isUnread =
                    isUnlocked &&
                    state.activePage !== 'host-desk' &&
                    !item.dismissedByGuestIds?.[localGuestId];

                  if (!isUnlocked) {
                    return (
                      <SealedRedactedPanel
                        key={item.id}
                        title={`${item.referenceCode} · ${item.timingLabel}`}
                        note={
                          isAppOnly
                            ? 'Unlocks as the investigation advances to this stage.'
                            : 'Held by the Host until this hour of the evening.'
                        }
                        waxLabel={item.kind === 'telegram' ? 'WIRE' : 'FOLIO'}
                      />
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        archiveAudio.playPageTurn();
                        setSelectedId(item.id);
                        if (
                          state.activePage !== 'host-desk' &&
                          !item.dismissedByGuestIds?.[localGuestId]
                        ) {
                          dismissCorrespondenceItem(item.id);
                        }
                        letterPaneRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'nearest',
                        });
                      }}
                      className={`w-full text-left p-4 border transition-colors ${
                        isSelected
                          ? 'bg-[#163326] border-[#C9A86A] text-[#F2E4C4]'
                          : 'bg-[#0A1A13] border-[#C9A86A]/30 text-[#EDE3CE] hover:border-[#C9A86A]/65'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                          {item.referenceCode} · {item.timingLabel}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isUnread && (
                            <span className="px-1.5 py-0.5 bg-[#6B1B21] text-[#F7EFE0] font-mono text-[9px] uppercase tracking-[0.12em]">
                              New
                            </span>
                          )}
                          {item.kind === 'telegram' ? (
                            <Radio className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                          ) : (
                            <MailOpen className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                          )}
                        </div>
                      </div>
                      <p className="font-display text-lg font-semibold leading-snug">
                        {item.title}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right Letter / Telegram Folio */}
              <div ref={letterPaneRef} className="md:col-span-7">
                {!activeItem ? (
                  <div className="archival-card p-6 sm:p-10 text-center h-full flex flex-col items-center justify-center">
                    <Mail className="w-8 h-8 text-[#C9A86A]/70 mb-3" strokeWidth={1.15} />
                    <p className="font-display text-2xl text-[#F2E4C4] mb-2">
                      Folio Drawer Sealed
                    </p>
                    <p className="text-xs sm:text-sm text-[#BFB49C] max-w-sm">
                      {isAppOnly
                        ? 'Letters and telegrams from Professor Hootsworth unlock automatically as you advance through the chapters.'
                        : 'Letters and telegrams from Professor Hootsworth appear here once the Host unseals them during the evening.'}
                    </p>
                  </div>
                ) : activeItem.kind === 'telegram' ? (
                  <div className="border-2 border-[#8A6C34] bg-[#EDE0C6] text-[#1C1917] p-5 sm:p-7 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
                    <div className="border-b-2 border-[#1C1917]/75 pb-3 mb-4 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#6B1B21] font-semibold">
                          THE CHAPTERED ARCHIVE TELEGRAPH OFFICE
                        </p>
                        <h3 className="font-mono text-base sm:text-lg font-bold tracking-[0.06em] mt-0.5">
                          {activeItem.title}
                        </h3>
                      </div>
                      <span className="font-mono text-[11px] px-2.5 py-1 border border-[#1C1917]/50 bg-[#F7F1E3]">
                        {activeItem.referenceCode}
                      </span>
                    </div>

                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#5A4A3A] mb-3">
                      {activeItem.salutation}
                    </p>

                    <div className="bg-[#F7F1E3] border border-[#8A6C34]/45 p-4 sm:p-5 font-mono text-xs sm:text-sm leading-relaxed tracking-[0.04em] text-[#1C1917] whitespace-pre-line mb-4">
                      {activeItem.body}
                    </div>

                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6B1B21] text-right">
                      {activeItem.signOff}
                    </p>
                  </div>
                ) : (
                  <div className="archival-parchment-sheet relative p-5 sm:p-8">
                    <CornerFiligree position="top-left" className="absolute top-2.5 left-2.5 opacity-65" />
                    <CornerFiligree position="top-right" className="absolute top-2.5 right-2.5 opacity-65" />
                    <CornerFiligree position="bottom-left" className="absolute bottom-2.5 left-2.5 opacity-65" />
                    <CornerFiligree position="bottom-right" className="absolute bottom-2.5 right-2.5 opacity-65" />

                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B1B21] mb-1">
                      {activeItem.referenceCode} · {activeItem.timingLabel}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#241B14] pb-3 mb-4 border-b border-[#8A6C34]/35">
                      {activeItem.title}
                    </h3>

                    <p className="font-serif italic text-sm sm:text-base text-[#5C431C] mb-4">
                      {activeItem.salutation}
                    </p>

                    <div className="space-y-3 font-serif text-sm sm:text-base leading-relaxed text-[#241B14] whitespace-pre-line mb-6">
                      {activeItem.body}
                    </div>

                    <p className="font-display italic text-base sm:text-lg text-[#5C431C] whitespace-pre-line text-right pt-3 border-t border-[#8A6C34]/25">
                      {activeItem.signOff}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 sm:px-7 py-3.5 border-t border-[#C9A86A]/20 bg-[#091711] flex items-center justify-between gap-3">
              <p className="text-[11px] text-[#BFB49C] inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
                <span>
                  {isAppOnly
                    ? 'Locked correspondence unlocks progressively as chapters are completed.'
                    : 'Locked correspondence unlocks only on Host command.'}
                </span>
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                Close Correspondence
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
