import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Mail, MailOpen, Radio, ScrollText, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  isCorrespondenceUnlocked,
  isSealedMessageUnlocked,
} from '../utils/archivistAvailability';
import { CornerFiligree, WaxSealEmblem } from './ArchivalIcons';
import { ProfessorHootsworthSvg } from './ProfessorHootsworth';

interface ArchivistArrivalModalProps {
  suppressed?: boolean;
  onOpenSealedMessages: () => void;
  onOpenCorrespondence: (itemId: string) => void;
}

export function ArchivistArrivalModal({
  suppressed = false,
  onOpenSealedMessages,
  onOpenCorrespondence,
}: ArchivistArrivalModalProps) {
  const {
    state,
    hasJoinedTable,
    localGuestId,
    localGuestName,
    dismissSealedMessage,
    dismissCorrespondenceItem,
  } = useArchive();
  const osReduced = useReducedMotion();

  const hasRegisteredName = Boolean(
    localGuestName.trim() || state.guestProfiles?.[localGuestId]?.name?.trim()
  );
  const colorLocked = Boolean(state.notebookByGuest?.[localGuestId]?.colorLocked);
  const arch = state.archivistEnhancements;
  const reduced = Boolean(osReduced) || Boolean(arch?.owlSettings?.reducedMotion);

  const canShowOnScreen =
    hasJoinedTable &&
    state.activePage !== 'host-desk' &&
    hasRegisteredName &&
    colorLocked &&
    !suppressed;

  const pendingSealed = arch?.features?.sealedMessages
    ? (arch.sealedMessages || []).filter(
        (m) => isSealedMessageUnlocked(m, state) && !m.dismissedByGuestIds?.[localGuestId]
      )
    : [];

  const pendingCorrespondence = arch?.features?.correspondence
    ? (arch.correspondence || []).filter(
        (c) => isCorrespondenceUnlocked(c, state) && !c.dismissedByGuestIds?.[localGuestId]
      )
    : [];

  const totalPending = pendingSealed.length + pendingCorrespondence.length;
  const isOpen = canShowOnScreen && totalPending > 0;

  const nextSealed = pendingSealed[0] || null;
  const nextCorr = !nextSealed ? pendingCorrespondence[0] || null : null;

  const handleOpen = () => {
    if (nextSealed) {
      dismissSealedMessage(nextSealed.id);
      onOpenSealedMessages();
    } else if (nextCorr) {
      dismissCorrespondenceItem(nextCorr.id);
      onOpenCorrespondence(nextCorr.id);
    }
  };

  const handleDismiss = () => {
    if (nextSealed) {
      dismissSealedMessage(nextSealed.id);
    } else if (nextCorr) {
      dismissCorrespondenceItem(nextCorr.id);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (nextSealed || nextCorr) && (
        <motion.div
          key="archivist-arrival-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#06100C]/85 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="archivist-arrival-title"
        >
          <motion.div
            key={nextSealed ? `sealed-${nextSealed.id}` : `corr-${nextCorr?.id}`}
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: reduced ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg bg-[#0B1D15] border border-[#C9A86A]/70 shadow-[0_24px_60px_rgba(0,0,0,0.9)] overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#10261D] border-b border-[#C9A86A]/25 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {arch?.features?.owlGuide && (
                  <ProfessorHootsworthSvg mood="greeting" className="w-11 h-11 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                    {nextSealed
                      ? 'Sealed Dispatch Received'
                      : nextCorr?.kind === 'telegram'
                        ? 'Urgent Archive Wire'
                        : 'The Archivist’s Correspondence'}
                  </p>
                  <h2
                    id="archivist-arrival-title"
                    className="font-display text-xl sm:text-2xl font-semibold text-[#F2E4C4] truncate"
                  >
                    {nextSealed
                      ? 'A Sealed Dispatch Has Arrived'
                      : nextCorr?.kind === 'telegram'
                        ? 'A Telegram Has Arrived'
                        : 'A Letter from the Archivist'}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss notification"
                className="p-1.5 border border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] transition-colors shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.4} />
              </button>
            </div>

            {/* Parchment Preview Card */}
            <div className="p-5 sm:p-7 bg-[#07130E]/90">
              <div className="archival-parchment-sheet relative p-5 sm:p-6 text-center">
                <CornerFiligree position="top-left" className="absolute top-2 left-2 opacity-65" />
                <CornerFiligree position="top-right" className="absolute top-2 right-2 opacity-65" />
                <CornerFiligree position="bottom-left" className="absolute bottom-2 left-2 opacity-65" />
                <CornerFiligree position="bottom-right" className="absolute bottom-2 right-2 opacity-65" />

                <div className="mb-3 flex justify-center">
                  {nextSealed ? (
                    <WaxSealEmblem label="ARCH" />
                  ) : nextCorr?.kind === 'telegram' ? (
                    <div className="w-12 h-12 rounded-full border-2 border-[#6B1B21]/60 bg-[#FBF6EA] flex items-center justify-center">
                      <Radio className="w-5 h-5 text-[#6B1B21]" strokeWidth={1.5} />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full border-2 border-[#6B1B21]/60 bg-[#FBF6EA] flex items-center justify-center">
                      <Mail className="w-5 h-5 text-[#6B1B21]" strokeWidth={1.5} />
                    </div>
                  )}
                </div>

                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B1B21] mb-1">
                  {nextSealed
                    ? `${nextSealed.timingLabel} · Sealed Envelope`
                    : `${nextCorr?.referenceCode} · ${nextCorr?.timingLabel}`}
                </p>

                <h3 className="font-display text-2xl font-semibold text-[#241B14] mb-2">
                  {nextSealed ? nextSealed.title : nextCorr?.title}
                </h3>

                <p className="font-serif italic text-sm text-[#5C431C] mb-5">
                  {nextSealed
                    ? 'Professor Hootsworth has sent a sealed dispatch to your reading desk.'
                    : nextCorr?.salutation}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleOpen}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#6B1B21] text-[#F7EFE0] hover:bg-[#521419] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                  >
                    <MailOpen className="w-4 h-4" strokeWidth={1.3} />
                    <span>
                      {nextSealed
                        ? 'Break Seal & Read'
                        : nextCorr?.kind === 'telegram'
                          ? 'Read Telegram'
                          : 'Open & Read Letter'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDismiss}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3 border border-[#8A6C34]/60 text-[#3D3126] hover:bg-[#EFE3CC] text-[11px] uppercase tracking-[0.15em] font-medium transition-colors"
                  >
                    <ScrollText className="w-3.5 h-3.5" strokeWidth={1.3} />
                    <span>Read Later</span>
                  </button>
                </div>
              </div>

              {totalPending > 1 && (
                <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]/85">
                  {totalPending} unread items awaiting in the Archivist Wing
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
