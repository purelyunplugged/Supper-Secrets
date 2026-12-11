import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Feather, X } from 'lucide-react';
import { DEFAULT_ARCHIVIST_ENHANCEMENTS } from '../data/archiveContent';
import { useArchive } from '../context/ArchiveContext';
import { ArchivistBellCategory } from '../types/archive';
import { ProfessorHootsworthSvg } from './ProfessorHootsworth';

const CATEGORY_LABELS: Record<ArchivistBellCategory, string> = {
  'chapter-transition': 'Chapter Transition',
  discovery: 'Discovery',
  announcement: 'Archivist Announcement',
};

export function AntiqueBrassBellSvg({
  ringing = false,
  reducedMotion = false,
  className = 'w-9 h-9',
}: {
  ringing?: boolean;
  reducedMotion?: boolean;
  className?: string;
}) {
  return (
    <motion.svg
      viewBox="0 0 80 84"
      fill="none"
      aria-hidden="true"
      className={className}
      animate={
        reducedMotion || !ringing
          ? { rotate: 0 }
          : { rotate: [0, -14, 13, -9, 7, -3, 0] }
      }
      style={{ transformOrigin: '40px 14px' }}
      transition={{ duration: 0.72, ease: 'easeInOut' }}
    >
      <defs>
        <radialGradient id="brassBellGlow" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#DFCA9B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#091711" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="brassDomeGrad" x1="18" y1="16" x2="62" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5E6C4" />
          <stop offset="28%" stopColor="#D7B778" />
          <stop offset="68%" stopColor="#A57E3B" />
          <stop offset="100%" stopColor="#5D421A" />
        </linearGradient>
        <linearGradient id="brassRimGrad" x1="12" y1="58" x2="68" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C5B24" />
          <stop offset="42%" stopColor="#F2DFB4" />
          <stop offset="78%" stopColor="#B89048" />
          <stop offset="100%" stopColor="#573D16" />
        </linearGradient>
        <linearGradient id="mahoganyBase" x1="14" y1="68" x2="66" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#321C14" />
          <stop offset="50%" stopColor="#4A2B1F" />
          <stop offset="100%" stopColor="#24130D" />
        </linearGradient>
      </defs>

      {/* Subtle warm halo */}
      <circle cx="40" cy="42" r="36" fill="url(#brassBellGlow)" />

      {/* Ornate Brass Finial & Plunger Cap */}
      <circle cx="40" cy="12" r="4.5" fill="url(#brassDomeGrad)" stroke="#4C3515" strokeWidth="1" />
      <rect x="37.5" y="15" width="5" height="6" rx="1" fill="#A57E3B" stroke="#4C3515" strokeWidth="0.9" />
      <ellipse cx="40" cy="21" rx="7.5" ry="2.2" fill="#DFCA9B" stroke="#5D421A" strokeWidth="0.9" />

      {/* Antique Bell Body */}
      <path
        d="M40 21 C27 21 21 31 19 45 C17.5 53 13 57 11 60 H69 C67 57 62.5 53 61 45 C59 31 53 21 40 21 Z"
        fill="url(#brassDomeGrad)"
        stroke="#4C3515"
        strokeWidth="1.2"
      />
      {/* Specular highlight curve */}
      <path
        d="M32 25 C26 28 24 37 22 48"
        stroke="#FFF4DA"
        strokeOpacity="0.6"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Engraved archival band */}
      <path
        d="M17.5 52 H62.5"
        stroke="#5D421A"
        strokeOpacity="0.65"
        strokeWidth="1"
        strokeDasharray="2 2.5"
      />

      {/* Flared Lip Rim */}
      <rect
        x="10"
        y="59"
        width="60"
        height="5.5"
        rx="2.6"
        fill="url(#brassRimGrad)"
        stroke="#4C3515"
        strokeWidth="1.1"
      />

      {/* Clapper Bead */}
      <motion.circle
        cx="40"
        cy="66.5"
        r="3.2"
        fill="#6B1B21"
        stroke="#DFCA9B"
        strokeWidth="1"
        animate={
          reducedMotion || !ringing
            ? { cx: 40 }
            : { cx: [40, 46, 34, 44, 37, 40] }
        }
        transition={{ duration: 0.65, ease: 'easeInOut' }}
      />

      {/* Turned Mahogany Pedestal */}
      <rect
        x="14"
        y="70"
        width="52"
        height="6.5"
        rx="2"
        fill="url(#mahoganyBase)"
        stroke="#C9A86A"
        strokeOpacity="0.6"
        strokeWidth="1"
      />
      <line x1="16" y1="72" x2="64" y2="72" stroke="#C9A86A" strokeOpacity="0.35" strokeWidth="0.8" />
    </motion.svg>
  );
}

export function ArchivistsBell({ suppressed = false }: { suppressed?: boolean }) {
  const { state, ringArchivistBell } = useArchive();
  const osReduced = useReducedMotion();
  const [panelOpen, setPanelOpen] = useState(false);
  const [ringingAnim, setRingingAnim] = useState(false);

  const arch = state.archivistEnhancements || DEFAULT_ARCHIVIST_ENHANCEMENTS;
  const bellFeatureEnabled = arch.features?.archivistBell ?? true;
  const rawBell = arch.bell || DEFAULT_ARCHIVIST_ENHANCEMENTS.bell!;
  const bellMessages =
    Array.isArray(rawBell.messages) && rawBell.messages.length > 0
      ? rawBell.messages
      : DEFAULT_ARCHIVIST_ENHANCEMENTS.bell!.messages;
  const bellState = { ...rawBell, messages: bellMessages };
  const reducedMotion = Boolean(osReduced || arch.owlSettings?.reducedMotion);

  const activeMessage =
    bellState.messages.find((m) => m.id === bellState.activeMessageId) ||
    bellState.messages[0];

  useEffect(() => {
    if (!ringingAnim) return;
    const t = window.setTimeout(() => setRingingAnim(false), 780);
    return () => window.clearTimeout(t);
  }, [ringingAnim]);

  useEffect(() => {
    if (!bellFeatureEnabled || !bellState.availableToGuests) {
      setPanelOpen(false);
    }
  }, [bellFeatureEnabled, bellState.availableToGuests]);

  if (
    suppressed ||
    state.activePage === 'host-desk' ||
    !bellFeatureEnabled ||
    !bellState.availableToGuests ||
    !activeMessage
  ) {
    return null;
  }

  const handleRingBell = () => {
    setRingingAnim(true);
    setPanelOpen(true);
    ringArchivistBell();
  };

  return (
    <div className="no-print fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end gap-3 pointer-events-none">
      <AnimatePresence>
        {panelOpen && (
          <motion.aside
            key={`${activeMessage.id}-${bellState.lastRungNonce || 0}`}
            role="status"
            aria-label="Professor Hootsworth responds to The Archivist's Bell"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-[min(92vw,390px)] border border-[#C9A86A]/60 bg-[#0A1A13]/98 text-[#EDE3CE] shadow-[0_22px_54px_rgba(0,0,0,0.85)] p-4 sm:p-5 backdrop-blur-md"
          >
            <div className="flex items-start gap-3.5">
              <div className="shrink-0 bg-[#07130E] border border-[#C9A86A]/45 p-1.5">
                <ProfessorHootsworthSvg
                  mood={activeMessage.mood}
                  className="w-16 h-16 sm:w-20 sm:h-20"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#C9A86A]">
                      <Feather className="w-3 h-3 shrink-0" strokeWidth={1.3} />
                      <span>{CATEGORY_LABELS[activeMessage.category]}</span>
                    </p>
                    <p className="font-display text-xs uppercase tracking-[0.12em] text-[#DFCA9B] mt-0.5">
                      Professor Hootsworth · {activeMessage.label}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPanelOpen(false)}
                    aria-label="Close Professor Hootsworth's announcement"
                    className="p-1 text-[#BFB49C]/80 hover:text-[#F2E4C4] transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" strokeWidth={1.3} />
                  </button>
                </div>

                <p className="font-serif italic text-sm text-[#F2E4C4] leading-relaxed mt-1.5">
                  “{activeMessage.text}”
                </p>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="pointer-events-auto relative">
        {!reducedMotion && ringingAnim && (
          <motion.span
            initial={{ opacity: 0.65, scale: 0.85 }}
            animate={{ opacity: 0, scale: 1.48 }}
            transition={{ duration: 0.72, ease: 'easeOut' }}
            className="absolute inset-0 rounded-full border border-[#DFCA9B]/75 pointer-events-none"
          />
        )}

        <button
          type="button"
          onClick={handleRingBell}
          aria-label="Ring The Archivist's Bell"
          title="Ring The Archivist's Bell to summon Professor Hootsworth"
          className="group relative flex items-center gap-2.5 pl-2.5 pr-3.5 py-2 rounded-full border border-[#C9A86A]/65 bg-[#091711]/95 hover:bg-[#11281E] hover:border-[#DFCA9B] shadow-[0_12px_32px_rgba(0,0,0,0.65)] transition-all focus-visible:outline-2 focus-visible:outline-[#C9A86A]"
        >
          <AntiqueBrassBellSvg
            ringing={ringingAnim}
            reducedMotion={reducedMotion}
            className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 drop-shadow-[0_2px_6px_rgba(201,168,106,0.3)]"
          />
          <div className="text-left hidden sm:block">
            <span className="block font-display text-[11px] uppercase tracking-[0.16em] text-[#F2E4C4] group-hover:text-[#DFCA9B] transition-colors leading-none">
              Archivist’s Bell
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#C9A86A]/85 mt-1 leading-none">
              Ring for Keeper
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
