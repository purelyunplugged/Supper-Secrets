import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Eye,
  Feather,
  KeyRound,
  Lock,
  ScrollText,
  Unlock,
  X,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  ensureCabinetMatchesApprovedMystery,
  getCabinetMysterySummaryTitle,
} from '../data/cabinetOfSecrets';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { CabinetOfSecretsDrawer } from '../types/archive';
import { archiveAudio } from '../utils/sound';
import { ArchivalDivider, WaxSealEmblem } from '../components/ArchivalIcons';
import { HootsworthCompanionCard } from '../components/ProfessorHootsworth';

function WitnessPortraitCameo({
  url,
  name,
  locked,
}: {
  url?: string;
  name: string;
  locked: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div
      className={`relative w-12 h-12 shrink-0 overflow-hidden border transition-all duration-300 ${
        locked
          ? 'border-[#C9A86A]/25 bg-[#120D09] grayscale opacity-70'
          : 'border-[#C9A86A]/60 bg-[#1B130C]'
      }`}
    >
      {url && !imgFailed ? (
        <img
          src={url}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center font-display text-sm tracking-[0.14em] text-[#DFCA9B]">
          {initials || 'W'}
        </div>
      )}
    </div>
  );
}

export function CabinetOfSecretsPage() {
  const {
    state,
    localGuestId,
    navigateTo,
    openCabinetDrawerAsGuest,
  } = useArchive();
  const osReduced = useReducedMotion();
  const reducedMotion = Boolean(
    osReduced || state.archivistEnhancements?.owlSettings?.reducedMotion
  );

  const resolved = useMemo(() => resolveActiveMystery(state), [state]);
  const cabinet = useMemo(() => ensureCabinetMatchesApprovedMystery(state), [state]);

  const [openDrawerIds, setOpenDrawerIds] = useState<Record<string, boolean>>({});
  const [lockedNoticeDrawerId, setLockedNoticeDrawerId] = useState<string | null>(null);
  const [activeReactionDrawerId, setActiveReactionDrawerId] = useState<string | null>(null);

  const availableCount = cabinet.drawers.filter((d) => d.isAvailable).length;
  const revealedCount = cabinet.drawers.filter((d) => d.isAvailable && d.isRevealed).length;
  const reactionsEnabled = cabinet.hootsworthReactionsEnabled ?? true;

  const activeReactionDrawer = useMemo(
    () =>
      activeReactionDrawerId
        ? cabinet.drawers.find(
            (d) => d.id === activeReactionDrawerId && d.isAvailable && d.isRevealed
          ) || null
        : null,
    [activeReactionDrawerId, cabinet.drawers]
  );

  const handleDrawerToggle = (drawer: CabinetOfSecretsDrawer) => {
    if (!drawer.isAvailable) {
      archiveAudio.playLockClick();
      setLockedNoticeDrawerId(drawer.id);
      return;
    }

    setLockedNoticeDrawerId(null);
    const willOpen = !openDrawerIds[drawer.id];

    setOpenDrawerIds((prev) => ({
      ...prev,
      [drawer.id]: willOpen,
    }));

    if (willOpen) {
      if (drawer.isRevealed) {
        archiveAudio.playKeyLock();
        window.setTimeout(() => archiveAudio.playPageTurn(), 180);
        openCabinetDrawerAsGuest(drawer.id);
        if (reactionsEnabled && drawer.hootsworthReaction.trim()) {
          setActiveReactionDrawerId(drawer.id);
        }
      } else {
        archiveAudio.playLockClick();
      }
    } else if (activeReactionDrawerId === drawer.id) {
      setActiveReactionDrawerId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-12">
      {/* Return Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigateTo('witnesses')}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#C9A86A]/35 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] text-xs uppercase tracking-[0.16em] transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
          <span>Back to Chapter II · Witnesses</span>
        </button>

        <div className="flex items-center gap-3 text-xs text-[#BFB49C] tabular-nums">
          <span>Drawers Available · {availableCount}/6</span>
          <span aria-hidden="true">·</span>
          <span>Secrets Unsealed · {revealedCount}/6</span>
        </div>
      </div>

      {/* Pediment / Header */}
      <section className="archival-folio p-6 sm:p-10 mb-8 text-center relative">
        <WaxSealEmblem label="VI" className="mx-auto mb-4" />
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/85 mb-2">
          The Witness Wing · Sealed Repository
        </p>
        <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] text-balance max-w-3xl mx-auto">
          THE CABINET OF UNCLAIMED SECRETS
        </h1>
        <p className="mt-3 text-xs sm:text-sm text-[#BFB49C] max-w-2xl mx-auto leading-relaxed">
          {cabinet.cabinetNotice}
        </p>

        <ArchivalDivider className="max-w-xs mx-auto my-5" />

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#DFCA9B]/85">
          <span>Active Case · {getCabinetMysterySummaryTitle(state, resolved)}</span>
          <span aria-hidden="true">·</span>
          <span>Presiding Subject · {resolved.victimName}</span>
          <span aria-hidden="true">·</span>
          <span>
            Hootsworth Remarks · {reactionsEnabled ? 'Active on Drawer Open' : 'Silent Mode'}
          </span>
        </div>
      </section>

      {/* Optional Professor Hootsworth Live Reaction Banner when a Revealed Drawer Opens */}
      <AnimatePresence mode="wait">
        {reactionsEnabled && activeReactionDrawer && (
          <motion.section
            key={`reaction-${activeReactionDrawer.id}`}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="mb-8 relative"
            aria-live="polite"
          >
            <div className="relative">
              <HootsworthCompanionCard
                mood={activeReactionDrawer.hootsworthMood || 'thinking'}
                title={`Professor Hootsworth · ${activeReactionDrawer.drawerNumberLabel} (${activeReactionDrawer.witnessName})`}
                line={activeReactionDrawer.hootsworthReaction}
                dismissible={false}
              />
              <button
                type="button"
                onClick={() => setActiveReactionDrawerId(null)}
                aria-label="Dismiss Professor Hootsworth reaction"
                className="absolute top-3 right-3 p-1.5 border border-[#C9A86A]/35 bg-[#091711]/90 text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] transition-colors"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.4} />
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Antique Mahogany & Brass Six-Drawer Cabinet */}
      <section
        aria-label="Six Witness Drawers"
        className="relative rounded-sm border-2 border-[#C9A86A]/45 bg-gradient-to-b from-[#231710] via-[#1B120C] to-[#130C08] p-4 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      >
        {/* Cabinet Crown Moulding Line */}
        <div className="flex items-center justify-between border-b border-[#C9A86A]/30 pb-3.5 mb-6 text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/85">
          <span>Mahogany Case · Six Sworn Compartments</span>
          <span className="hidden sm:inline tabular-nums">
            Host-Governed Brass Locks · Nos. I – VI
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {cabinet.drawers.map((drawer) => {
            const isAvailable = drawer.isAvailable;
            const isRevealed = drawer.isAvailable && drawer.isRevealed;
            const isOpen = isAvailable && Boolean(openDrawerIds[drawer.id]);
            const guestHasOpened = Boolean(drawer.openedByGuestIds?.[localGuestId]);
            const showLockedNotice = !isAvailable && lockedNoticeDrawerId === drawer.id;

            return (
              <div
                key={drawer.id}
                className={`relative border transition-colors duration-300 ${
                  isOpen && isRevealed
                    ? 'border-[#C9A86A] bg-[#160F0A]'
                    : isAvailable
                      ? 'border-[#C9A86A]/55 bg-[#1E140E]'
                      : 'border-[#C9A86A]/22 bg-[#160F0B]'
                }`}
              >
                {/* Drawer Front Plate (Interactive Brass Pull + Nameplate) */}
                <motion.button
                  type="button"
                  onClick={() => handleDrawerToggle(drawer)}
                  aria-expanded={isAvailable ? isOpen : false}
                  animate={
                    reducedMotion
                      ? undefined
                      : isOpen
                        ? { y: -2, scale: 1.005 }
                        : { y: 0, scale: 1 }
                  }
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-full text-left p-4 sm:p-5 relative overflow-hidden transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A86A] ${
                    isAvailable
                      ? 'cursor-pointer hover:bg-[#271B12]'
                      : 'cursor-not-allowed'
                  }`}
                >
                  {/* Subtle inner bevel wood frame */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-2 border ${
                      isAvailable ? 'border-[#C9A86A]/30' : 'border-[#C9A86A]/12'
                    }`}
                  />

                  <div className="relative flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <WitnessPortraitCameo
                        url={drawer.witnessPortraitUrl}
                        name={drawer.witnessName}
                        locked={!isAvailable}
                      />

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] tabular-nums">
                          <span>{drawer.drawerNumberLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#DFCA9B]/80 truncate">
                            {drawer.witnessOrigin}
                          </span>
                        </div>

                        <h2 className="mt-1 font-display text-lg sm:text-xl font-semibold text-[#F2E4C4] truncate">
                          {drawer.witnessName}
                        </h2>

                        <p className="mt-1 text-xs text-[#BFB49C]">
                          {!isAvailable ? (
                            <span className="inline-flex items-center gap-1.5 text-[#BFB49C]/75">
                              <Lock className="w-3 h-3 text-[#C9A86A]/65 shrink-0" />
                              <span>Drawer Bolted · Awaiting Host Authorization</span>
                            </span>
                          ) : !isRevealed ? (
                            <span className="inline-flex items-center gap-1.5 text-[#DFCA9B]">
                              <KeyRound className="w-3 h-3 text-[#C9A86A] shrink-0" />
                              <span>
                                {isOpen
                                  ? 'Drawer Open · Packet Still Wax-Sealed'
                                  : 'Drawer Available · Click Brass Pull to Inspect'}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-[#E5C989]">
                              <Unlock className="w-3 h-3 text-[#C9A86A] shrink-0" />
                              <span>
                                {isOpen
                                  ? 'Drawer Open · Secret Unsealed'
                                  : guestHasOpened
                                    ? 'Secret Unsealed · Click to Re-Open'
                                    : 'Host Approved Reveal · Pull Drawer to Open'}
                              </span>
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Antique Brass Keyhole & Pull Handle Graphic */}
                    <div className="shrink-0 flex flex-col items-center gap-1.5 pt-1">
                      <div
                        className={`w-14 h-7 border flex items-center justify-center transition-all duration-300 ${
                          isOpen
                            ? 'border-[#DFCA9B] bg-[#C9A86A]/20 shadow-[0_6px_14px_rgba(201,168,106,0.25)]'
                            : isAvailable
                              ? 'border-[#C9A86A]/70 bg-[#2E2014]'
                              : 'border-[#C9A86A]/25 bg-[#120C08]'
                        }`}
                      >
                        {/* Brass Bail Handle SVG */}
                        <svg
                          viewBox="0 0 48 20"
                          className="w-10 h-4"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle
                            cx="10"
                            cy="6"
                            r="2.2"
                            fill={isAvailable ? '#DFCA9B' : '#7D6845'}
                          />
                          <circle
                            cx="38"
                            cy="6"
                            r="2.2"
                            fill={isAvailable ? '#DFCA9B' : '#7D6845'}
                          />
                          <path
                            d="M10 6 C10 15, 38 15, 38 6"
                            stroke={isAvailable ? '#DFCA9B' : '#7D6845'}
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                      <span className="text-[9.5px] uppercase tracking-[0.18em] text-[#C9A86A]/75 whitespace-nowrap">
                        {!isAvailable ? 'Locked' : isOpen ? 'Close' : 'Pull'}
                      </span>
                    </div>
                  </div>
                </motion.button>

                {/* Locked Warning Notice */}
                <AnimatePresence>
                  {showLockedNotice && (
                    <motion.div
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="px-4 sm:px-5 pb-4 pt-1 text-xs text-[#DFCA9B]/85 border-t border-[#C9A86A]/15"
                    >
                      This compartment stays sealed until the Host authorizes{' '}
                      <strong>{drawer.drawerNumberLabel}</strong> in the Host Desk.
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Slide-Out Velvet Tray (Rendered ONLY when drawer isAvailable && isOpen) */}
                <AnimatePresence initial={false}>
                  {isAvailable && isOpen && (
                    <motion.div
                      initial={
                        reducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: -12, scale: 0.985 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -8, scale: 0.985 }
                      }
                      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                      className="border-t border-[#C9A86A]/45 bg-gradient-to-b from-[#0E241A] to-[#08150F] p-4 sm:p-6 shadow-[inset_0_12px_28px_rgba(0,0,0,0.55)]"
                    >
                      {!isRevealed ? (
                        /* Available but Host has NOT revealed secret contents yet -> NO SECRET RENDERED */
                        <div className="border border-[#C9A86A]/30 bg-[#0A1B14]/85 p-5 text-center space-y-3">
                          <div className="w-11 h-11 mx-auto rounded-full border border-[#8E2B32] bg-[#5B171D] flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
                            <Lock className="w-4 h-4 text-[#F3D8BA]" strokeWidth={1.35} />
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.24em] text-[#C9A86A] mb-1">
                              Packet Seated in Velvet · Seal Unbroken
                            </p>
                            <h3 className="font-display text-lg text-[#F2E4C4]">
                              Awaiting Host Release of Contents
                            </h3>
                            <p className="mt-1.5 text-xs text-[#BFB49C] max-w-md mx-auto leading-relaxed">
                              The Host has unlocked {drawer.drawerNumberLabel} so the table may see
                              the sealed dossier resting inside, but its crimson wax seal remains
                              closed until the Host reveals the secret.
                            </p>
                          </div>
                        </div>
                      ) : (
                        /* Host approved BOTH available AND revealed -> Secret Unfolded */
                        <motion.div
                          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                          className="space-y-4"
                        >
                          {/* Antique Parchment Slip */}
                          <div className="archival-parchment-sheet relative p-5 sm:p-6 text-[#231912]">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#7B5F36]/30 text-[10px] uppercase tracking-[0.2em] text-[#6B502C]">
                              <span>
                                {drawer.artifactTitle} · {drawer.witnessName}
                              </span>
                              <span>Seal Broken</span>
                            </div>

                            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#241911] mb-2.5 text-balance">
                              {drawer.sealedSecretTitle}
                            </h3>

                            <p className="font-serif text-sm sm:text-[15px] leading-relaxed text-[#2B2017] max-w-prose">
                              {drawer.sealedSecretBody}
                            </p>

                            {drawer.archivalContextNote.trim() && (
                              <div className="mt-4 pt-3 border-t border-[#7B5F36]/25 flex items-start gap-2 text-xs text-[#4C3923] italic">
                                <ScrollText
                                  className="w-3.5 h-3.5 text-[#7B5F36] shrink-0 mt-0.5"
                                  strokeWidth={1.3}
                                />
                                <span>{drawer.archivalContextNote}</span>
                              </div>
                            )}
                          </div>

                          {/* Optional Inline Professor Hootsworth Note & Focus Button */}
                          {reactionsEnabled && drawer.hootsworthReaction.trim() && (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-xs text-[#DFCA9B]/90">
                              <div className="flex items-start gap-2.5 min-w-0">
                                <Feather
                                  className="w-3.5 h-3.5 text-[#C9A86A] shrink-0 mt-0.5"
                                  strokeWidth={1.3}
                                />
                                <p className="italic leading-relaxed">
                                  <strong className="not-italic text-[#F2E4C4]">
                                    Professor Hootsworth:
                                  </strong>{' '}
                                  “{drawer.hootsworthReaction}”
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveReactionDrawerId(drawer.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/40 text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] text-[10px] uppercase tracking-[0.16em] whitespace-nowrap shrink-0 self-start sm:self-center"
                              >
                                <Eye className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.3} />
                                <span>Focus Reaction</span>
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Cabinet Base Moulding */}
        <div className="mt-6 pt-4 border-t border-[#C9A86A]/25 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#BFB49C]/80">
          <span>
            Each drawer corresponds strictly to one of tonight’s six selected Chapter II witnesses.
          </span>
          <span>Archive Cabinet · Witness Vault</span>
        </div>
      </section>
    </div>
  );
}
