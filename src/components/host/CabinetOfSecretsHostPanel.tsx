import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Edit3,
  Eye,
  EyeOff,
  Feather,
  KeyRound,
  Lock,
  RefreshCw,
  RotateCcw,
  Unlock,
} from 'lucide-react';
import { useArchive } from '../../context/ArchiveContext';
import {
  ensureCabinetMatchesApprovedMystery,
  getCabinetMysterySummaryTitle,
} from '../../data/cabinetOfSecrets';
import { resolveActiveMystery } from '../../data/customMysteryResolver';
import { CabinetOfSecretsDrawer, OwlMood } from '../../types/archive';

const MOOD_OPTIONS: Array<{ value: OwlMood; label: string }> = [
  { value: 'thinking', label: 'Thoughtful Tilt' },
  { value: 'surprise', label: 'Startled Discovery' },
  { value: 'speaking', label: 'Advisory Hoot' },
  { value: 'greeting', label: 'Courteous Welcome' },
  { value: 'achievement', label: 'Triumphant Nod' },
  { value: 'idle', label: 'Quiet Watch' },
];

export function CabinetOfSecretsHostPanel() {
  const {
    state,
    navigateTo,
    setCabinetDrawerAvailable,
    setCabinetDrawerRevealed,
    setAllCabinetDrawersState,
    updateCabinetDrawer,
    updateCabinetSettings,
    syncCabinetToApprovedMystery,
  } = useArchive();

  const resolved = useMemo(() => resolveActiveMystery(state), [state]);
  const cabinet = useMemo(() => ensureCabinetMatchesApprovedMystery(state), [state]);
  const [expandedEditIds, setExpandedEditIds] = useState<Record<string, boolean>>({});
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const availableCount = cabinet.drawers.filter((d) => d.isAvailable).length;
  const revealedCount = cabinet.drawers.filter((d) => d.isAvailable && d.isRevealed).length;
  const guestCount = Object.keys(state.guestProfiles || {}).length;

  const toggleEdit = (id: string) => {
    setExpandedEditIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSync = (overwriteEdited: boolean) => {
    syncCabinetToApprovedMystery(overwriteEdited);
    setSyncMessage(
      overwriteEdited
        ? 'All six drawers regenerated from the currently approved mystery and witness profiles.'
        : 'Drawers synchronized to the approved mystery (host-edited secrets preserved).'
    );
    window.setTimeout(() => setSyncMessage(null), 4000);
  };

  const renderDrawerCard = (drawer: CabinetOfSecretsDrawer) => {
    const isExpanded = Boolean(expandedEditIds[drawer.id]);
    const openedByCount = Object.keys(drawer.openedByGuestIds || {}).length;

    return (
      <div
        key={drawer.id}
        className={`border p-4 sm:p-5 transition-colors ${
          drawer.isAvailable && drawer.isRevealed
            ? 'border-[#C9A86A]/70 bg-[#12291E]/80'
            : drawer.isAvailable
              ? 'border-[#C9A86A]/45 bg-[#0F231A]'
              : 'border-[#C9A86A]/20 bg-[#0A1712]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] uppercase tracking-[0.2em] text-[#C9A86A] tabular-nums">
              <span>{drawer.drawerNumberLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#DFCA9B]">{drawer.witnessOrigin}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#BFB49C]">
                {!drawer.isAvailable
                  ? 'Status: Bolted'
                  : !drawer.isRevealed
                    ? 'Status: Available (Wax-Sealed)'
                    : 'Status: Revealed to Guests'}
              </span>
              {openedByCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#E5C989]">
                    Opened by {openedByCount}/{Math.max(1, guestCount)}
                  </span>
                </>
              )}
            </div>

            <h4 className="font-display text-lg text-[#F2E4C4]">
              {drawer.witnessName} —{' '}
              <span className="italic font-normal text-[#DFCA9B]">{drawer.sealedSecretTitle}</span>
            </h4>

            <p className="text-xs text-[#BFB49C]/90">
              <strong className="text-[#DFCA9B]">Packet Label:</strong> {drawer.artifactTitle}
              {drawer.editedByHost ? ' · Host Customized' : ''}
            </p>
          </div>

          {/* Host Two-Stage Gate Controls + Edit Toggle */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCabinetDrawerAvailable(drawer.id, !drawer.isAvailable)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                drawer.isAvailable
                  ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold hover:bg-[#DFCA9B]'
                  : 'border-[#C9A86A]/45 text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#143023]'
              }`}
            >
              {drawer.isAvailable ? (
                <>
                  <KeyRound className="w-3.5 h-3.5" strokeWidth={1.3} />
                  <span>Available · Click to Lock</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" strokeWidth={1.3} />
                  <span>Make Available</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCabinetDrawerRevealed(drawer.id, !drawer.isRevealed)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                drawer.isRevealed
                  ? 'bg-[#74481D] text-[#F9EED7] border-[#C9A86A] font-semibold hover:bg-[#8B5724]'
                  : 'border-[#C9A86A]/35 text-[#BFB49C] hover:border-[#C9A86A] hover:text-[#F2E4C4]'
              }`}
            >
              {drawer.isRevealed ? (
                <>
                  <Unlock className="w-3.5 h-3.5" strokeWidth={1.3} />
                  <span>Revealed · Re-Seal</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" strokeWidth={1.3} />
                  <span>{drawer.isAvailable ? 'Reveal Secret' : 'Unlock & Reveal'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleEdit(drawer.id)}
              aria-expanded={isExpanded}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-[0.14em] border border-[#C9A86A]/30 text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] transition-colors whitespace-nowrap shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
              <span>{isExpanded ? 'Hide Editor' : 'Preview & Edit'}</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Host-Only Private Preview & Editor */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-[#C9A86A]/20 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Physical Packet / Artifact Title
                </label>
                <input
                  type="text"
                  value={drawer.artifactTitle}
                  onChange={(e) =>
                    updateCabinetDrawer(drawer.id, { artifactTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-[#07110D] border border-[#C9A86A]/35 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Sealed Secret Heading
                </label>
                <input
                  type="text"
                  value={drawer.sealedSecretTitle}
                  onChange={(e) =>
                    updateCabinetDrawer(drawer.id, { sealedSecretTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-[#07110D] border border-[#C9A86A]/35 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                Sealed Secret Text (Hidden Until Host Clicks Reveal Secret)
              </label>
              <textarea
                rows={3}
                value={drawer.sealedSecretBody}
                onChange={(e) =>
                  updateCabinetDrawer(drawer.id, { sealedSecretBody: e.target.value })
                }
                className="w-full px-3 py-2 bg-[#07110D] border border-[#C9A86A]/35 text-xs leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                Archival Cross-Reference Note
              </label>
              <input
                type="text"
                value={drawer.archivalContextNote}
                onChange={(e) =>
                  updateCabinetDrawer(drawer.id, { archivalContextNote: e.target.value })
                }
                className="w-full px-3 py-2 bg-[#07110D] border border-[#C9A86A]/35 text-xs text-[#DFCA9B] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Optional Professor Hootsworth Reaction When Opened
                </label>
                <textarea
                  rows={2}
                  value={drawer.hootsworthReaction}
                  onChange={(e) =>
                    updateCabinetDrawer(drawer.id, { hootsworthReaction: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-[#07110D] border border-[#C9A86A]/35 text-xs leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Hootsworth Expression
                </label>
                <select
                  value={drawer.hootsworthMood}
                  onChange={(e) =>
                    updateCabinetDrawer(drawer.id, {
                      hootsworthMood: e.target.value as OwlMood,
                    })
                  }
                  className="w-full px-3 py-2 bg-[#07110D] border border-[#C9A86A]/35 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                >
                  {MOOD_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Approved Mystery Alignment */}
      <section className="archival-folio p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#C9A86A]/25">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#C9A86A] mb-1">
              Host Controls · Six Witness Drawers
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#F2E4C4]">
              The Cabinet of Unclaimed Secrets
            </h2>
            <p className="text-xs text-[#BFB49C] mt-1 max-w-2xl">
              Secrets stay strictly bolted and unrevealed until you make each drawer available and
              authorize its contents to be broken open. Matched to:{' '}
              <strong className="text-[#DFCA9B]">
                {getCabinetMysterySummaryTitle(state, resolved)}
              </strong>{' '}
              (Victim: {resolved.victimName}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('unclaimed-secrets')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Open Guest Cabinet</span>
            </button>
          </div>
        </div>

        {/* Summary Counters & Global Settings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="border border-[#C9A86A]/25 bg-[#0A1812] p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
              Drawers Available
            </p>
            <p className="font-mono text-xl text-[#F2E4C4] tabular-nums">{availableCount} / 6</p>
          </div>

          <div className="border border-[#C9A86A]/25 bg-[#0A1812] p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
              Secrets Revealed
            </p>
            <p className="font-mono text-xl text-[#DFCA9B] tabular-nums">{revealedCount} / 6</p>
          </div>

          <div className="border border-[#C9A86A]/25 bg-[#0A1812] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
                Hootsworth Reaction
              </p>
              <p className="text-xs text-[#F2E4C4]">
                {cabinet.hootsworthReactionsEnabled ? 'Enabled on open' : 'Disabled'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateCabinetSettings({
                  hootsworthReactionsEnabled: !cabinet.hootsworthReactionsEnabled,
                })
              }
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                cabinet.hootsworthReactionsEnabled
                  ? 'bg-[#173628] border-[#C9A86A] text-[#F2E4C4]'
                  : 'bg-[#08130E] border-[#C9A86A]/30 text-[#BFB49C]'
              }`}
            >
              <Feather className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
              <span>{cabinet.hootsworthReactionsEnabled ? 'On' : 'Off'}</span>
            </button>
          </div>
        </div>

        {/* Cabinet Banner Placard Notice */}
        <div>
          <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1.5">
            Cabinet Brass Placard Notice (Shown to Guests)
          </label>
          <input
            type="text"
            value={cabinet.cabinetNotice}
            onChange={(e) => updateCabinetSettings({ cabinetNotice: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[#07110D] border border-[#C9A86A]/35 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
          />
        </div>

        {/* Bulk Controls & Mystery Sync */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#C9A86A]/20">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAllCabinetDrawersState('available-all')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#132E22] text-[11px] uppercase tracking-[0.14em] whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#C9A86A]" />
              <span>Make All 6 Available</span>
            </button>

            <button
              type="button"
              onClick={() => setAllCabinetDrawersState('reveal-available')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#132E22] text-[11px] uppercase tracking-[0.14em] whitespace-nowrap shrink-0"
            >
              <Unlock className="w-3.5 h-3.5 text-[#C9A86A]" />
              <span>Reveal All Available</span>
            </button>

            <button
              type="button"
              onClick={() => setAllCabinetDrawersState('lock-all')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/60 hover:text-[#F2E4C4] text-[11px] uppercase tracking-[0.14em] whitespace-nowrap shrink-0"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Lock &amp; Seal All</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSync(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/35 text-[#DFCA9B] hover:border-[#C9A86A] text-[11px] uppercase tracking-[0.14em] whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#C9A86A]" />
              <span>Sync to Approved Mystery</span>
            </button>

            <button
              type="button"
              onClick={() => handleSync(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/60 hover:text-[#F2E4C4] text-[11px] uppercase tracking-[0.14em] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Default Secrets</span>
            </button>
          </div>
        </div>

        {syncMessage && (
          <p className="text-xs text-[#DFCA9B] border border-[#C9A86A]/35 bg-[#12291E] px-3.5 py-2">
            {syncMessage}
          </p>
        )}
      </section>

      {/* Six Witness Drawer Controls */}
      <section className="space-y-3" aria-label="Cabinet Drawer Controls">
        {cabinet.drawers.map(renderDrawerCard)}
      </section>
    </div>
  );
}
