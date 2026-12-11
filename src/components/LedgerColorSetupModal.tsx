import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Check, Lock } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { LedgerCoverColorId } from '../types/archive';
import { archiveAudio } from '../utils/sound';
import { ArchivalDivider } from './ArchivalIcons';
import { LEDGER_COLOR_LIST, LEDGER_COLOR_THEMES } from './LedgerStickers';

export function LedgerColorSetupModal() {
  const {
    state,
    hasJoinedTable,
    localGuestId,
    localGuestName,
    confirmInitialLedgerColor,
  } = useArchive();

  const existingNotebook = state.notebookByGuest?.[localGuestId];
  const hasRegisteredName = Boolean(
    localGuestName.trim() || state.guestProfiles?.[localGuestId]?.name?.trim()
  );
  const shouldOpen =
    hasJoinedTable &&
    state.activePage !== 'host-desk' &&
    hasRegisteredName &&
    !existingNotebook?.colorLocked;

  const [selectedColor, setSelectedColor] = useState<LedgerCoverColorId>(
    existingNotebook?.coverColor || 'burgundy'
  );

  if (!shouldOpen) return null;

  const displayName =
    localGuestName.trim() ||
    state.guestProfiles?.[localGuestId]?.name?.trim() ||
    'Investigator';
  const activeTheme = LEDGER_COLOR_THEMES[selectedColor] || LEDGER_COLOR_THEMES.burgundy;

  const handleConfirm = () => {
    confirmInitialLedgerColor(selectedColor);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#050E0A]/90 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ledger-color-setup-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md archival-folio p-5 sm:p-8 my-auto text-center"
      >
        <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.22em] text-[#C9A86A] mb-2">
          <BookOpen className="w-3.5 h-3.5" strokeWidth={1.3} />
          <span>Personal Investigation Ledger</span>
        </div>

        <h2
          id="ledger-color-setup-title"
          className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]"
        >
          Choose Your Ledger Binding
        </h2>
        <p className="mt-2 text-xs sm:text-sm leading-snug text-[#BFB49C]">
          Select your leather binding once for the entire evening. Your pseudonym is engraved in
          gold on the cover and sealed with a brass clasp lock.
        </p>

        <ArchivalDivider className="my-5" />

        {/* Live Cover Preview */}
        <div
          className="relative mx-auto max-w-[260px] rounded-r-md border-2 px-5 py-6 mb-5 shadow-[0_18px_42px_rgba(0,0,0,0.65)] transition-all duration-300"
          style={{
            background: activeTheme.coverGradient,
            borderColor: activeTheme.borderHex,
          }}
        >
          <div
            className="absolute inset-y-0 left-0 w-3.5 border-r border-black/35"
            style={{ background: activeTheme.spineGradient }}
          />
          <div className="pl-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#C9A86A]/85 mb-1">
              Engraved Edition
            </p>
            <div
              className="border border-[#C9A86A]/55 px-3 py-2.5"
              style={{ background: activeTheme.plateBg }}
            >
              <p className="font-display text-lg font-semibold text-[#E6CD96] truncate">
                {displayName}
              </p>
            </div>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#DFCA9B]/80">
              {activeTheme.label}
            </p>
          </div>
        </div>

        {/* One-Time Color Swatches */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
          {LEDGER_COLOR_LIST.map((theme) => {
            const isSelected = theme.id === selectedColor;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  archiveAudio.playTick();
                  setSelectedColor(theme.id);
                }}
                aria-label={`Select ${theme.label} binding`}
                aria-pressed={isSelected}
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-transform ${
                  isSelected
                    ? 'border-[#F5E7C4] scale-110 ring-2 ring-[#C9A86A]/75'
                    : 'border-[#C9A86A]/40 opacity-80 hover:opacity-100 hover:scale-105'
                }`}
                style={{ backgroundColor: theme.swatchHex }}
                title={theme.label}
              >
                {isSelected && <Check className="w-4 h-4 text-[#F5E7C4]" strokeWidth={2.4} />}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] italic text-[#BFB49C]/80 mb-5 flex items-center justify-center gap-1.5">
          <Lock className="w-3 h-3 text-[#C9A86A]" />
          <span>Color is permanently bound once confirmed for this game.</span>
        </p>

        <button
          type="button"
          onClick={handleConfirm}
          className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
        >
          <Lock className="w-4 h-4" strokeWidth={1.5} />
          <span>Bind &amp; Lock My Ledger</span>
        </button>
      </motion.div>
    </div>
  );
}
