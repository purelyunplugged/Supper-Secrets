import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookMarked, CheckCircle2, Compass, Sparkles, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { getInvestigatorsArchiveEntries } from './InvestigatorsArchiveModal';
import { ArchivalDivider } from './ArchivalIcons';

interface DiscoveriesSoFarModalProps {
  suppressed?: boolean;
}

export function DiscoveriesSoFarModal({ suppressed = false }: DiscoveriesSoFarModalProps) {
  const {
    state,
    hasJoinedTable,
    localGuestId,
    localGuestName,
    acknowledgeDiscoveriesForSelf,
  } = useArchive();

  const hasRegisteredName = Boolean(
    localGuestName.trim() || state.guestProfiles?.[localGuestId]?.name?.trim()
  );
  const colorLocked = Boolean(state.notebookByGuest?.[localGuestId]?.colorLocked);

  const canShowOnScreen =
    hasJoinedTable &&
    state.activePage !== 'host-desk' &&
    hasRegisteredName &&
    colorLocked &&
    !suppressed;

  const allEntries = getInvestigatorsArchiveEntries(state);
  const unlockedEntries = allEntries.filter((entry) => entry.unlocked);
  const acknowledgedIds = new Set(state.acknowledgedDiscoveriesByGuest?.[localGuestId] || []);
  const unseenEntries = unlockedEntries.filter((entry) => !acknowledgedIds.has(entry.id));

  const isOpen = canShowOnScreen && unseenEntries.length > 0;

  const unseenIdSet = new Set(unseenEntries.map((entry) => entry.id));
  const latestUnseen = unseenEntries[unseenEntries.length - 1];
  const playerName =
    localGuestName.trim() ||
    state.guestProfiles?.[localGuestId]?.name?.trim() ||
    'Investigator';

  const handleDismiss = () => {
    if (unlockedEntries.length === 0) return;
    acknowledgeDiscoveriesForSelf(unlockedEntries.map((entry) => entry.id));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="discoveries-so-far-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#06100C]/85 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="discoveries-so-far-title"
        >
          <motion.div
            key="discoveries-so-far-panel"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl max-h-[88dvh] flex flex-col bg-[#0D1F17] border border-[#C9A86A]/55 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 sm:px-6 pt-5 pb-4 bg-[#10261D] border-b border-[#C9A86A]/25 shrink-0">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.26em] text-[#C9A86A]">
                    <Compass className="w-3.5 h-3.5 shrink-0" strokeWidth={1.4} />
                    <span>Personal Case Recap · Ducks in a Row</span>
                  </p>
                  <h2
                    id="discoveries-so-far-title"
                    className="mt-1.5 font-display text-xl sm:text-2xl text-[#F2E4C4] tracking-wide"
                  >
                    {unseenEntries.length === 1 && latestUnseen
                      ? `New Discovery: ${latestUnseen.title}`
                      : 'What You Have Discovered So Far'}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#BFB49C] leading-relaxed">
                    Here is everything verified in the archive up to this moment,{' '}
                    <span className="text-[#F2E4C4] font-medium">{playerName}</span>, so your
                    timeline stays clear before the next clue.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Close discoveries recap"
                  className="p-1.5 border border-[#C9A86A]/35 text-[#C9A86A] hover:bg-[#C9A86A]/15 transition-colors shrink-0"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.18em]">
                <span className="px-2.5 py-1 bg-[#091711] border border-[#C9A86A]/35 text-[#DFCA9B]">
                  {unlockedEntries.length} of {allEntries.length} Case Milestones Uncovered
                </span>
                <span className="text-[#8FA896]">
                  Individual Check-In · Dismiss on your own screen
                </span>
              </div>
            </div>

            {/* Scrollable Chronological Discoveries List */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3 bg-[#091711]/70">
              {unlockedEntries.map((entry) => {
                const isNew = unseenIdSet.has(entry.id);
                return (
                  <div
                    key={entry.id}
                    className={`p-4 border transition-colors ${
                      isNew
                        ? 'bg-[#12291E] border-[#C9A86A]/70 shadow-md'
                        : 'bg-[#0D1F17]/90 border-[#C9A86A]/25'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {isNew ? (
                          <Sparkles
                            className="w-4 h-4 text-[#C9A86A] shrink-0"
                            strokeWidth={1.5}
                          />
                        ) : (
                          <CheckCircle2
                            className="w-4 h-4 text-[#8FA896] shrink-0"
                            strokeWidth={1.5}
                          />
                        )}
                        <span className="text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] font-semibold">
                          {entry.stageCode} · {entry.title}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] border shrink-0 ${
                          isNew
                            ? 'bg-[#C9A86A]/20 border-[#C9A86A]/65 text-[#F2E4C4]'
                            : 'bg-[#091711] border-[#8FA896]/35 text-[#8FA896]'
                        }`}
                      >
                        {isNew ? 'Newly Discovered' : 'Logged Earlier'}
                      </span>
                    </div>

                    <h3 className="font-display text-base sm:text-lg text-[#F2E4C4]">
                      {entry.discoveryHeading}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#DFCA9B]/90 leading-relaxed">
                      {entry.discoverySummary}
                    </p>

                    {entry.subDetails && entry.subDetails.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#C9A86A]/15 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {entry.subDetails.map((detail) => (
                          <div
                            key={detail}
                            className="px-2.5 py-1.5 bg-[#091711]/85 border border-[#C9A86A]/20 text-[11px] text-[#DFCA9B]"
                          >
                            {detail}
                          </div>
                        ))}
                      </div>
                    )}

                    {entry.verifiedFragment && (
                      <div className="mt-3 p-2.5 bg-[#091711] border-l-2 border-[#C9A86A] text-xs italic text-[#F2E4C4]">
                        “{entry.verifiedFragment}”
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-4 sm:px-6 py-4 bg-[#10261D] border-t border-[#C9A86A]/25 shrink-0">
              <ArchivalDivider className="mb-3" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-xs text-[#BFB49C]">
                  <BookMarked className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.3} />
                  <span>
                    Closing this briefing clears it only for you — every investigator dismisses it
                    individually.
                  </span>
                </p>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="px-5 py-2.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.2em] font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Got It — Ducks in a Row
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
