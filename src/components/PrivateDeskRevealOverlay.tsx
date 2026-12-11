import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Feather, MailOpen, ScrollText, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { PrivateDeskItem } from '../types/archive';
import { archiveAudio } from '../utils/sound';
import { CornerFiligree, WaxSealEmblem } from './ArchivalIcons';
import { ProfessorHootsworthSvg } from './ProfessorHootsworth';

export function PrivateDeskRevealOverlay() {
  const { state, localGuestId, dismissPrivateDeskReveal } = useArchive();
  const osReduced = useReducedMotion();
  const reduced =
    Boolean(osReduced) || Boolean(state.archivistEnhancements?.owlSettings?.reducedMotion);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [unfoldedIds, setUnfoldedIds] = useState<Record<string, boolean>>({});

  const isHostWorkspace =
    state.activePage === 'host-desk' || state.activePage === 'archivist-private-desk';

  const revealedItems: PrivateDeskItem[] = isHostWorkspace
    ? []
    : (state.archivistPrivateDesk?.items || []).filter((item) => item.revealed === true);

  const unreadItems = revealedItems.filter(
    (item) => !item.dismissedByGuestIds?.[localGuestId]
  );

  useEffect(() => {
    if (revealedItems.length === 0) {
      setModalOpen(false);
      setSelectedId(null);
      return;
    }
    if (selectedId && revealedItems.some((item) => item.id === selectedId)) {
      return;
    }
    const firstUnread = unreadItems[0] || revealedItems[0];
    setSelectedId(firstUnread?.id || null);
  }, [revealedItems, unreadItems, selectedId]);

  useEffect(() => {
    if (!modalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen]);

  if (isHostWorkspace || revealedItems.length === 0) {
    return null;
  }

  const activeItem =
    revealedItems.find((item) => item.id === selectedId) || unreadItems[0] || revealedItems[0];

  const hasUnread = unreadItems.length > 0;
  const featuredUnread = unreadItems[0];
  const isActiveRead = Boolean(activeItem?.dismissedByGuestIds?.[localGuestId]);
  const isActiveUnfolded = isActiveRead || Boolean(activeItem && unfoldedIds[activeItem.id]);

  const handleOpenDispatch = (targetItem?: PrivateDeskItem) => {
    if (targetItem) {
      setSelectedId(targetItem.id);
    } else if (featuredUnread) {
      setSelectedId(featuredUnread.id);
    }
    setModalOpen(true);
  };

  return (
    <>
      <div className="no-print border-b border-[#C9A86A]/45 bg-[#10241A] px-3 sm:px-6 py-2">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {hasUnread && featuredUnread ? (
            <>
              <div className="flex items-center gap-2.5 min-w-0">
                <Feather className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.3} />
                <p className="text-xs text-[#F2E4C4] truncate">
                  <strong className="font-semibold text-[#DFCA9B]">
                    From the Archivist&apos;s Private Desk:
                  </strong>{' '}
                  <span>{featuredUnread.title}</span>
                  {unreadItems.length > 1 && (
                    <span className="ml-2 font-mono text-[10px] text-[#C9A86A]">
                      (+{unreadItems.length - 1} more)
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenDispatch(featuredUnread)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-[10px] uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <MailOpen className="w-3.5 h-3.5" strokeWidth={1.35} />
                <span>Break Seal &amp; Read Dispatch</span>
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-xs text-[#BFB49C]">
                <ScrollText className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" strokeWidth={1.3} />
                <span>
                  {revealedItems.length === 1
                    ? `1 revealed dispatch from the Archivist's Desk: ${revealedItems[0].title}`
                    : `${revealedItems.length} revealed dispatches from the Archivist's Desk`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleOpenDispatch(revealedItems[0])}
                className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#C9A86A]/45 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#163326] text-[10px] uppercase tracking-[0.15em] transition-colors whitespace-nowrap shrink-0"
              >
                <ScrollText className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.3} />
                <span>Review Dispatches</span>
              </button>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && activeItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/82 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="private-desk-dispatch-title"
          >
            <motion.div
              initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: reduced ? 0 : 0.25 }}
              className="w-full max-w-2xl max-h-[92dvh] bg-[#0B1D15] border border-[#C9A86A]/65 shadow-[0_24px_60px_rgba(0,0,0,0.88)] flex flex-col overflow-hidden"
            >
              <div className="px-5 sm:px-7 py-4 border-b border-[#C9A86A]/25 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <ProfessorHootsworthSvg mood="speaking" className="w-12 h-12 shrink-0" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-0.5">
                      Professor Hootsworth · Private Desk Dispatch
                    </p>
                    <h2
                      id="private-desk-dispatch-title"
                      className="font-display text-2xl sm:text-3xl font-semibold text-[#F2E4C4]"
                    >
                      THE ARCHIVIST&apos;S DISPATCHES
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close Archivist Dispatch"
                  className="p-2 border border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors shrink-0"
                >
                  <X className="w-4 h-4" strokeWidth={1.4} />
                </button>
              </div>

              {revealedItems.length > 1 && (
                <div className="px-4 sm:px-7 py-2.5 border-b border-[#C9A86A]/18 bg-[#08150F] flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {revealedItems.map((item) => {
                    const isSelected = item.id === activeItem.id;
                    const itemRead = Boolean(item.dismissedByGuestIds?.[localGuestId]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] border whitespace-nowrap shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                            : 'bg-[#0D2118] text-[#DFCA9B] border-[#C9A86A]/35 hover:border-[#C9A86A]'
                        }`}
                      >
                        <span>{item.title}</span>
                        {!itemRead && (
                          <span
                            className={`px-1 py-0.5 font-mono text-[9px] border ${
                              isSelected
                                ? 'bg-[#6B1B21] text-[#F7EFE0] border-[#6B1B21]'
                                : 'bg-[#6B1B21] text-[#F7EFE0] border-[#C9A86A]/40'
                            }`}
                          >
                            NEW
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex-1 overflow-y-auto p-4 sm:p-7 bg-[#07130E]/90">
                <div className="archival-parchment-sheet relative p-5 sm:p-8">
                  <CornerFiligree position="top-left" className="absolute top-2 left-2 opacity-65" />
                  <CornerFiligree position="top-right" className="absolute top-2 right-2 opacity-65" />
                  <CornerFiligree
                    position="bottom-left"
                    className="absolute bottom-2 left-2 opacity-65"
                  />
                  <CornerFiligree
                    position="bottom-right"
                    className="absolute bottom-2 right-2 opacity-65"
                  />

                  {!isActiveUnfolded ? (
                    <div className="text-center py-5">
                      <div className="mb-3">
                        <WaxSealEmblem
                          label={activeItem.sealCode || 'ARCH'}
                          className="mx-auto"
                        />
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B1B21] mb-1">
                        {activeItem.folderLabel} · Sealed Folio
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#241B14] mb-1.5">
                        {activeItem.title}
                      </h3>
                      {activeItem.subtitle && (
                        <p className="font-serif italic text-sm text-[#5C492B] mb-5">
                          {activeItem.subtitle}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          archiveAudio.playPageTurn();
                          setUnfoldedIds((prev) => ({ ...prev, [activeItem.id]: true }));
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#6B1B21] text-[#F7EFE0] hover:bg-[#521419] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                      >
                        <MailOpen className="w-4 h-4" strokeWidth={1.25} />
                        <span>Break Wax Seal &amp; Read</span>
                      </button>
                    </div>
                  ) : (
                    <motion.div
                      key={activeItem.id}
                      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reduced ? 0 : 0.28 }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2 pb-3 mb-4 border-b border-[#8A6C34]/30">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21] mb-0.5">
                            {activeItem.folderLabel}
                            {activeItem.subtitle ? ` · ${activeItem.subtitle}` : ''}
                          </p>
                          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#241B14]">
                            {activeItem.title}
                          </h3>
                        </div>
                        {isActiveRead && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#11281E] text-[#DFCA9B] font-mono text-[9px] uppercase tracking-[0.15em]">
                            <CheckCircle2 className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.3} />
                            <span>Read</span>
                          </span>
                        )}
                      </div>

                      <div className="font-serif text-sm sm:text-base leading-relaxed text-[#2D231A] whitespace-pre-line mb-6">
                        {activeItem.body}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#8A6C34]/25">
                        <span className="font-display italic text-sm text-[#6B542E]">
                          — Professor Hootsworth, Keeper of the Archive
                        </span>
                        {!isActiveRead && (
                          <button
                            type="button"
                            onClick={() => dismissPrivateDeskReveal(activeItem.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#11281E] text-[#F2E4C4] hover:bg-[#193A2B] text-[11px] uppercase tracking-[0.16em] font-semibold transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
                            <span>Mark Read &amp; Dismiss</span>
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="px-5 sm:px-7 py-3.5 border-t border-[#C9A86A]/20 bg-[#091711] flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#BFB49C]">
                  {unreadItems.length > 0
                    ? `${unreadItems.length} Unread Dispatch${unreadItems.length === 1 ? '' : 'es'}`
                    : 'All Revealed Dispatches Read'}
                </span>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
