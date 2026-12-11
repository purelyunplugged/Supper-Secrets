import React, { useState } from 'react';
import {
  Armchair,
  Bell,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Feather,
  Flame,
  Lock,
  Mail,
  MailOpen,
  Moon,
  Plus,
  RotateCcw,
  ScrollText,
  Sparkles,
  Stamp,
  Trash2,
  Unlock,
} from 'lucide-react';
import { createDefaultArchivistEnhancements } from '../../data/archiveContent';
import { useArchive } from '../../context/ArchiveContext';
import {
  ArchivistBellCategory,
  ArchivistFeatureFlags,
  ArchivistOwlDialogue,
  AtmosphereSceneId,
  OwlMood,
} from '../../types/archive';
import { ArchivalDivider } from '../ArchivalIcons';
import { ArchiveAtmosphereModal } from '../ArchiveAtmosphereModal';
import { ArchiveCatalogueModal } from '../ArchiveCatalogueModal';
import { ArchivistCorrespondenceModal } from '../ArchivistCorrespondenceModal';
import { AntiqueBrassBellSvg } from '../ArchivistsBell';
import { FinalRegisterModal } from '../FinalRegisterModal';
import { ProfessorHootsworthSvg } from '../ProfessorHootsworth';
import { SealedMessagesModal } from '../SealedMessagesModal';

const FEATURE_SWITCHES: {
  key: keyof ArchivistFeatureFlags;
  label: string;
  description: string;
}[] = [
  {
    key: 'owlGuide',
    label: 'Professor Hootsworth (Owl Guide)',
    description: 'Animated Victorian archivist owl & short chapter commentary cards.',
  },
  {
    key: 'archivistBell',
    label: 'The Archivist’s Bell',
    description: 'Antique brass desk bell summoning Professor Hootsworth with host-selected messages.',
  },
  {
    key: 'stamps',
    label: 'The Archivist’s Stamps',
    description: 'Decorative vintage ink stamps upon verified chapter & evidence milestones.',
  },
  {
    key: 'casefile',
    label: 'Casefile Polish ("What Have We Discovered?")',
    description: 'Adds Hootsworth notes, Casefile header stats, and stamps inside the Archive ledger.',
  },
  {
    key: 'sealedMessages',
    label: 'Sealed Messages from the Archivist',
    description: 'Atmospheric wax-sealed parchment dispatches manually released by Host.',
  },
  {
    key: 'catalogue',
    label: 'The Archive Catalogue',
    description: '4-part progressive Library Index (Stories, Witnesses, Evidence, Records).',
  },
  {
    key: 'correspondence',
    label: 'The Archivist’s Correspondence',
    description: 'Letters & telegrams from Hootsworth unlocked individually by Host.',
  },
  {
    key: 'sealedRedactions',
    label: 'Sealed & Redacted Records Styling',
    description: 'Archival black redaction bars and wax seals on unreleased/locked records.',
  },
  {
    key: 'atmosphereScreen',
    label: 'Archive Atmosphere Display',
    description: 'Ambient manor library hearth & flickering candle screen for the room.',
  },
  {
    key: 'finalRegister',
    label: 'The Archive’s Final Register',
    description: 'Formal closing register revealed by Host after Epilogue & TIME.',
  },
];

const DIALOGUE_FIELDS: { key: keyof ArchivistOwlDialogue; label: string }[] = [
  { key: 'welcome', label: 'Prologue Welcome' },
  { key: 'prologueConfirmed', label: 'Prologue Confirmed' },
  { key: 'chapter1Intro', label: 'Chapter I Intro' },
  { key: 'chapter1Complete', label: 'Chapter I Complete' },
  { key: 'chapter2Intro', label: 'Chapter II Intro' },
  { key: 'witnessRoom', label: 'Chapter II · Witness Room' },
  { key: 'evidenceRoom', label: 'Chapter II · Evidence Room' },
  { key: 'chapter2Complete', label: 'Chapter II Complete' },
  { key: 'chapter3Intro', label: 'Chapter III Intro' },
  { key: 'chapter3Complete', label: 'Chapter III Complete' },
  { key: 'chapter4Intro', label: 'Chapter IV Intro' },
  { key: 'beforeFinalCipher', label: 'Chapter IV · Before Final Cipher' },
  { key: 'chapter4Complete', label: 'Chapter IV Complete' },
  { key: 'epilogueFinal', label: 'Epilogue Reflection' },
  { key: 'atmosphereLine', label: 'Atmosphere Display Line' },
];

export function ArchivistHostPanel() {
  const {
    state,
    updateArchivistFeatures,
    updateArchivistOwlSettings,
    updateArchivistOwlDialogue,
    updateArchivistBell,
    ringArchivistBell,
    updateSealedMessage,
    updateCorrespondenceItem,
    setArchiveAtmosphereActive,
    setArchiveAtmosphereScene,
    updateFinalRegister,
    restoreDefaultArchivistEnhancements,
  } = useArchive();

  const arch = state.archivistEnhancements || createDefaultArchivistEnhancements();
  const rawBell = arch.bell || createDefaultArchivistEnhancements().bell!;
  const bellMessages =
    Array.isArray(rawBell.messages) && rawBell.messages.length > 0
      ? rawBell.messages
      : createDefaultArchivistEnhancements().bell!.messages;
  const bellState = { ...rawBell, messages: bellMessages };
  const bellFeatureOn = arch.features.archivistBell ?? true;
  const activeBellMsg =
    bellState.messages.find((m) => m.id === bellState.activeMessageId) || bellState.messages[0];
  const activeAtmosphereScene: AtmosphereSceneId = arch.atmosphereScene || 'hearth-fire';
  const [previewMood, setPreviewMood] = useState<OwlMood>('greeting');
  const [bellPreviewRinging, setBellPreviewRinging] = useState(false);
  const [previewSealedOpen, setPreviewSealedOpen] = useState(false);
  const [previewCatalogueOpen, setPreviewCatalogueOpen] = useState(false);
  const [previewCorrOpen, setPreviewCorrOpen] = useState(false);
  const [previewAtmosphereOpen, setPreviewAtmosphereOpen] = useState(false);
  const [previewFinalRegisterOpen, setPreviewFinalRegisterOpen] = useState(false);
  const [confirmRestoreDefaults, setConfirmRestoreDefaults] = useState(false);

  return (
    <div className="space-y-8">
      {/* 1. Feature Toggles & Accessibility */}
      <section className="archival-folio p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#C9A86A]/20">
          <div className="flex items-start gap-3">
            <Feather className="w-5 h-5 text-[#C9A86A] mt-1 shrink-0" strokeWidth={1.2} />
            <div>
              <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                Archivist Enhancements &amp; Feature Controls
              </h2>
              <p className="text-xs text-[#BFB49C] mt-0.5">
                Toggle every optional immersion feature independently for all connected devices.
                Core puzzles, scoring, and unlocks remain unchanged.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (confirmRestoreDefaults) {
                restoreDefaultArchivistEnhancements();
                setConfirmRestoreDefaults(false);
              } else {
                setConfirmRestoreDefaults(true);
              }
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.15em] border transition-colors self-start md:self-auto ${
              confirmRestoreDefaults
                ? 'border-red-400 bg-[#5C1D1D] text-red-100'
                : 'border-[#C9A86A]/40 text-[#DFCA9B] hover:bg-[#11281E]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.25} />
            <span>
              {confirmRestoreDefaults ? 'Confirm Restore Defaults' : 'Restore Archivist Defaults'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {FEATURE_SWITCHES.map((item) => {
            const enabled =
              item.key === 'archivistBell'
                ? Boolean(arch.features.archivistBell ?? true)
                : Boolean(arch.features[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => updateArchivistFeatures({ [item.key]: !enabled })}
                className={`p-4 border text-left transition-colors flex flex-col justify-between gap-2.5 ${
                  enabled
                    ? 'border-[#C9A86A] bg-[#132C20] text-[#F2E4C4]'
                    : 'border-[#C9A86A]/20 bg-[#07130E] text-[#BFB49C]/75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display text-base font-semibold leading-snug">
                    {item.label}
                  </span>
                  <span
                    className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] border shrink-0 ${
                      enabled
                        ? 'border-emerald-400/55 bg-emerald-950/50 text-emerald-200'
                        : 'border-[#C9A86A]/25 text-[#BFB49C]/70'
                    }`}
                  >
                    {enabled ? 'ON' : 'OFF'}
                  </span>
                </div>
                <p className="text-xs opacity-85 leading-snug">{item.description}</p>
              </button>
            );
          })}
        </div>

        {/* Reduced Motion & Quick Previews */}
        <div className="archival-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                updateArchivistOwlSettings({ reducedMotion: !arch.owlSettings.reducedMotion })
              }
              className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] border transition-colors ${
                arch.owlSettings.reducedMotion
                  ? 'border-[#C9A86A] bg-[#C9A86A] text-[#091711] font-semibold'
                  : 'border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#11281E]'
              }`}
            >
              Owl Motion: {arch.owlSettings.reducedMotion ? 'Reduced (Static)' : 'Animated'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewCatalogueOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/40 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E]"
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.25} />
              <span>Preview Catalogue</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewSealedOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/40 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E]"
            >
              <MailOpen className="w-3.5 h-3.5" strokeWidth={1.25} />
              <span>Preview Dispatches</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewCorrOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/40 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E]"
            >
              <Mail className="w-3.5 h-3.5" strokeWidth={1.25} />
              <span>Preview Correspondence</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Atmosphere Display & Final Register Controls */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="archival-folio p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
                Manor Reading Room Display
              </p>
              <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
                Archive Atmosphere Screen
              </h3>
            </div>
            <Flame className="w-5 h-5 text-[#E89E3C]" strokeWidth={1.25} />
          </div>

          <p className="text-xs text-[#BFB49C] leading-relaxed">
            Choose an ambient scene to display during table pauses or dinner courses—complete with
            the current chapter title and zero clues or controls.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                {
                  id: 'hearth-fire' as AtmosphereSceneId,
                  label: 'Calm Hearth & Fire',
                  detail: 'Crackling fireplace, warm embers & brass candlesticks.',
                  Icon: Flame,
                },
                {
                  id: 'library-armchairs' as AtmosphereSceneId,
                  label: 'Library & Armchairs',
                  detail: 'Deep leather wingback chairs, green lamp & tall shelves.',
                  Icon: Armchair,
                },
                {
                  id: 'moonlit-study' as AtmosphereSceneId,
                  label: 'Moonlit Study',
                  detail: 'Arched rain window, candlelight & softly turning pages.',
                  Icon: Moon,
                },
              ] as const
            ).map((opt) => {
              const selected = activeAtmosphereScene === opt.id;
              const Icon = opt.Icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setArchiveAtmosphereScene(opt.id)}
                  className={`p-3 border text-left transition-colors space-y-1 ${
                    selected
                      ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4]'
                      : 'border-[#C9A86A]/25 bg-[#07130E] text-[#BFB49C] hover:border-[#C9A86A]/55'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        selected ? 'text-[#DFCA9B]' : 'text-[#C9A86A]/70'
                      }`}
                      strokeWidth={1.3}
                    />
                    {selected && (
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-emerald-300">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="font-display text-sm font-semibold leading-tight">{opt.label}</p>
                  <p className="text-[11px] opacity-80 leading-snug">{opt.detail}</p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setArchiveAtmosphereActive(!arch.atmosphereActive)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.15em] font-semibold border transition-colors ${
                arch.atmosphereActive
                  ? 'bg-[#6B1B21] text-[#F7EFE0] border-[#8E242D] hover:bg-[#521419]'
                  : 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] hover:bg-[#DFCA9B]'
              }`}
            >
              {arch.atmosphereActive ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>End Table Atmosphere Display</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Show Atmosphere to Table</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setPreviewAtmosphereOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#C9A86A]/45 text-xs uppercase tracking-[0.15em] text-[#DFCA9B] hover:bg-[#11281E]"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview on This Screen</span>
            </button>
          </div>
        </div>

        <div className="archival-folio p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
                Post-Epilogue Closing Folio
              </p>
              <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
                The Archive’s Final Register
              </h3>
            </div>
            <Stamp className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.25} />
          </div>

          <textarea
            rows={3}
            value={arch.finalRegister.resolutionSummary}
            onChange={(e) => updateFinalRegister({ resolutionSummary: e.target.value })}
            aria-label="Final Register approved resolution summary"
            className="w-full bg-[#07130E] border border-[#C9A86A]/35 p-3 text-xs leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                updateFinalRegister({ unlockedByHost: !arch.finalRegister.unlockedByHost })
              }
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.15em] font-semibold border transition-colors ${
                arch.finalRegister.unlockedByHost
                  ? 'bg-[#163326] text-emerald-200 border-emerald-400/50'
                  : 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] hover:bg-[#DFCA9B]'
              }`}
            >
              {arch.finalRegister.unlockedByHost ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Final Register Revealed (Click to Seal)</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Reveal Final Register (After Epilogue)</span>
                </>
              )}
            </button>

            {arch.finalRegister.unlockedByHost && (
              <button
                type="button"
                onClick={() => setPreviewFinalRegisterOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#C9A86A]/45 text-xs uppercase tracking-[0.15em] text-[#DFCA9B] hover:bg-[#11281E]"
              >
                <ScrollText className="w-3.5 h-3.5" />
                <span>Open Final Register</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Sealed Messages from the Archivist */}
      <section className="archival-folio p-6 sm:p-8 space-y-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
            Manual Atmospheric Dispatches
          </p>
          <h3 className="text-2xl font-display font-semibold text-[#F2E4C4]">
            Sealed Messages from Professor Hootsworth
          </h3>
          <p className="text-xs text-[#BFB49C] mt-0.5">
            Release or conceal each wax-sealed dispatch manually at the moment you choose. No
            spoilers or puzzles included.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {arch.sealedMessages.map((msg) => (
            <div key={msg.id} className="archival-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                  {msg.timingLabel}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateSealedMessage(msg.id, { revealedByHost: !msg.revealedByHost })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                    msg.revealedByHost
                      ? 'border-emerald-400/55 bg-emerald-950/45 text-emerald-200'
                      : 'border-[#C9A86A] bg-[#C9A86A] text-[#091711] font-semibold hover:bg-[#DFCA9B]'
                  }`}
                >
                  {msg.revealedByHost ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Released · Hide</span>
                    </>
                  ) : (
                    <>
                      <MailOpen className="w-3 h-3" />
                      <span>Release Dispatch</span>
                    </>
                  )}
                </button>
              </div>

              <input
                type="text"
                value={msg.title}
                onChange={(e) => updateSealedMessage(msg.id, { title: e.target.value })}
                className="w-full bg-[#07130E] border border-[#C9A86A]/30 px-3 py-1.5 font-display text-base font-semibold text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />

              <textarea
                rows={3}
                value={msg.body}
                onChange={(e) => updateSealedMessage(msg.id, { body: e.target.value })}
                className="w-full bg-[#07130E] border border-[#C9A86A]/25 p-2.5 text-xs leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 4. The Archivist's Correspondence */}
      <section className="archival-folio p-6 sm:p-8 space-y-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
            Letters &amp; Telegrams
          </p>
          <h3 className="text-2xl font-display font-semibold text-[#F2E4C4]">
            The Archivist’s Correspondence
          </h3>
          <p className="text-xs text-[#BFB49C] mt-0.5">
            Unlock individual archival letters or wires to enrich the table’s reading drawer.
          </p>
        </div>

        <div className="space-y-4">
          {arch.correspondence.map((corr) => (
            <div key={corr.id} className="archival-card p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                  {corr.referenceCode} · {corr.kind.toUpperCase()} · {corr.timingLabel}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateCorrespondenceItem(corr.id, { unlockedByHost: !corr.unlockedByHost })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                    corr.unlockedByHost
                      ? 'border-emerald-400/55 bg-emerald-950/45 text-emerald-200'
                      : 'border-[#C9A86A] bg-[#C9A86A] text-[#091711] font-semibold hover:bg-[#DFCA9B]'
                  }`}
                >
                  {corr.unlockedByHost ? (
                    <>
                      <Unlock className="w-3 h-3" />
                      <span>Unlocked · Seal Again</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3" />
                      <span>Unlock Letter</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={corr.title}
                  onChange={(e) => updateCorrespondenceItem(corr.id, { title: e.target.value })}
                  className="bg-[#07130E] border border-[#C9A86A]/30 px-3 py-1.5 font-display text-base font-semibold text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
                <input
                  type="text"
                  value={corr.salutation}
                  onChange={(e) => updateCorrespondenceItem(corr.id, { salutation: e.target.value })}
                  className="bg-[#07130E] border border-[#C9A86A]/25 px-3 py-1.5 text-xs text-[#DFCA9B] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <textarea
                rows={3}
                value={corr.body}
                onChange={(e) => updateCorrespondenceItem(corr.id, { body: e.target.value })}
                className="w-full bg-[#07130E] border border-[#C9A86A]/25 p-2.5 text-xs leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 4b. The Archivist's Bell — Availability & Host-Selected Announcements */}
      <section className="archival-folio p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#C9A86A]/20">
          <div className="flex items-start gap-3">
            <AntiqueBrassBellSvg
              ringing={bellPreviewRinging}
              reducedMotion={arch.owlSettings.reducedMotion}
              className="w-11 h-11 shrink-0"
            />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-0.5">
                Guest Interactive Bell · Host Controlled
              </p>
              <h3 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                The Archivist’s Bell
              </h3>
              <p className="text-xs text-[#BFB49C] mt-0.5 max-w-2xl">
                Decide when the antique brass bell appears on guest screens and select which
                announcement or reaction Professor Hootsworth delivers when guests ring it.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            <button
              type="button"
              onClick={() =>
                updateArchivistBell((curr) => ({
                  ...curr,
                  availableToGuests: !curr.availableToGuests,
                }))
              }
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.15em] border transition-colors ${
                bellState.availableToGuests && bellFeatureOn
                  ? 'border-emerald-400/55 bg-emerald-950/50 text-emerald-200 hover:bg-emerald-900/50'
                  : 'border-[#C9A86A]/40 bg-[#07130E] text-[#DFCA9B] hover:bg-[#11281E]'
              }`}
            >
              {bellState.availableToGuests ? (
                <Bell className="w-3.5 h-3.5" strokeWidth={1.3} />
              ) : (
                <Lock className="w-3.5 h-3.5" strokeWidth={1.3} />
              )}
              <span>
                {bellState.availableToGuests
                  ? 'Available to Guests (Visible)'
                  : 'Put Away (Hidden from Guests)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBellPreviewRinging(true);
                ringArchivistBell();
                window.setTimeout(() => setBellPreviewRinging(false), 780);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.15em] font-semibold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Test Ring</span>
            </button>
          </div>
        </div>

        {/* Active Bell Announcement Preview */}
        {activeBellMsg && (
          <div className="archival-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#C9A86A]/45">
            <div className="flex items-start gap-3.5">
              <div className="shrink-0 bg-[#07130E] border border-[#C9A86A]/35 p-1.5">
                <ProfessorHootsworthSvg mood={activeBellMsg.mood} className="w-16 h-16" />
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                  Armed Message · {activeBellMsg.category.replace('-', ' ')} · {activeBellMsg.label}
                </p>
                <p className="font-serif italic text-sm text-[#F2E4C4] mt-1 leading-relaxed">
                  “{activeBellMsg.text}”
                </p>
                {bellState.lastRungBy && bellState.lastRungAt && (
                  <p className="text-[10px] font-mono text-[#BFB49C]/80 mt-1.5">
                    Last rung by {bellState.lastRungBy} at{' '}
                    {new Date(bellState.lastRungAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Editable & Selectable Messages */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
              Bell Announcements &amp; Chapter Reactions ({bellState.messages.length})
            </p>
            <button
              type="button"
              onClick={() => {
                const newId = `bell-custom-${Date.now()}`;
                updateArchivistBell((curr) => ({
                  ...curr,
                  activeMessageId: newId,
                  messages: [
                    ...curr.messages,
                    {
                      id: newId,
                      category: 'announcement',
                      label: 'Custom Announcement',
                      mood: 'speaking',
                      text: 'Take a breath, investigators—the evening unfolds at its proper pace.',
                    },
                  ],
                }));
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/50 bg-[#07130E] text-[10px] uppercase tracking-[0.15em] text-[#DFCA9B] hover:border-[#C9A86A]"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Add Message</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {bellState.messages.map((msg) => {
              const isArmed = msg.id === bellState.activeMessageId;
              return (
                <div
                  key={msg.id}
                  className={`archival-card p-3.5 space-y-2.5 border transition-colors ${
                    isArmed ? 'border-[#C9A86A] bg-[#12291E]' : 'border-[#C9A86A]/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateArchivistBell((curr) => ({
                          ...curr,
                          activeMessageId: msg.id,
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] border transition-colors ${
                        isArmed
                          ? 'border-[#C9A86A] bg-[#C9A86A] text-[#091711] font-semibold'
                          : 'border-[#C9A86A]/35 text-[#DFCA9B] hover:border-[#C9A86A]'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" strokeWidth={1.3} />
                      <span>{isArmed ? 'Active Bell Message' : 'Select This Message'}</span>
                    </button>

                    {bellState.messages.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateArchivistBell((curr) => {
                            const remaining = curr.messages.filter((m) => m.id !== msg.id);
                            return {
                              ...curr,
                              activeMessageId:
                                curr.activeMessageId === msg.id
                                  ? remaining[0]?.id || ''
                                  : curr.activeMessageId,
                              messages: remaining,
                            };
                          })
                        }
                        aria-label={`Remove ${msg.label}`}
                        className="p-1 text-[#BFB49C]/70 hover:text-red-300 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.3} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={msg.label}
                      onChange={(e) =>
                        updateArchivistBell((curr) => ({
                          ...curr,
                          messages: curr.messages.map((m) =>
                            m.id === msg.id ? { ...m, label: e.target.value } : m
                          ),
                        }))
                      }
                      placeholder="Message title"
                      className="sm:col-span-1 bg-[#07130E] border border-[#C9A86A]/25 px-2.5 py-1.5 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                    />
                    <select
                      value={msg.category}
                      onChange={(e) =>
                        updateArchivistBell((curr) => ({
                          ...curr,
                          messages: curr.messages.map((m) =>
                            m.id === msg.id
                              ? { ...m, category: e.target.value as ArchivistBellCategory }
                              : m
                          ),
                        }))
                      }
                      className="bg-[#07130E] border border-[#C9A86A]/25 px-2 py-1.5 text-[11px] text-[#DFCA9B] focus:outline-none focus:border-[#C9A86A]"
                    >
                      <option value="chapter-transition">Chapter Transition</option>
                      <option value="discovery">Discovery</option>
                      <option value="announcement">Announcement</option>
                    </select>
                    <select
                      value={msg.mood}
                      onChange={(e) =>
                        updateArchivistBell((curr) => ({
                          ...curr,
                          messages: curr.messages.map((m) =>
                            m.id === msg.id ? { ...m, mood: e.target.value as OwlMood } : m
                          ),
                        }))
                      }
                      className="bg-[#07130E] border border-[#C9A86A]/25 px-2 py-1.5 text-[11px] text-[#DFCA9B] focus:outline-none focus:border-[#C9A86A]"
                    >
                      <option value="greeting">Mood: Greeting</option>
                      <option value="speaking">Mood: Speaking</option>
                      <option value="thinking">Mood: Thinking</option>
                      <option value="surprise">Mood: Surprise</option>
                      <option value="achievement">Mood: Achievement</option>
                      <option value="idle">Mood: Idle</option>
                    </select>
                  </div>

                  <textarea
                    rows={2}
                    value={msg.text}
                    onChange={(e) =>
                      updateArchivistBell((curr) => ({
                        ...curr,
                        messages: curr.messages.map((m) =>
                          m.id === msg.id ? { ...m, text: e.target.value } : m
                        ),
                      }))
                    }
                    className="w-full bg-[#07130E] border border-[#C9A86A]/25 p-2 text-xs leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Professor Hootsworth Preview & Dialogue Editor */}
      <section className="archival-folio p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#C9A86A]/20">
          <div className="flex items-center gap-4">
            <div className="border border-[#C9A86A]/45 bg-[#07130E] p-2 shrink-0">
              <ProfessorHootsworthSvg mood={previewMood} className="w-20 h-20" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1">
                Character Pose Preview &amp; Lines
              </p>
              <h3 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                Professor Hootsworth’s Dialogue
              </h3>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {(
                  ['idle', 'greeting', 'thinking', 'speaking', 'surprise', 'achievement'] as OwlMood[]
                ).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPreviewMood(m)}
                    className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                      previewMood === m
                        ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                        : 'border-[#C9A86A]/30 text-[#BFB49C] hover:text-[#DFCA9B]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <ArchivalDivider />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DIALOGUE_FIELDS.map((field) => (
            <div key={field.key} className="archival-card p-3.5">
              <label
                htmlFor={`owl-line-${field.key}`}
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1.5"
              >
                {field.label}
              </label>
              <textarea
                id={`owl-line-${field.key}`}
                rows={2}
                value={arch.owlDialogue[field.key]}
                onChange={(e) => updateArchivistOwlDialogue({ [field.key]: e.target.value })}
                className="w-full bg-[#07130E] border border-[#C9A86A]/25 p-2.5 text-xs leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          ))}
        </div>
      </section>

      <SealedMessagesModal isOpen={previewSealedOpen} onClose={() => setPreviewSealedOpen(false)} />
      <ArchiveCatalogueModal
        isOpen={previewCatalogueOpen}
        onClose={() => setPreviewCatalogueOpen(false)}
      />
      <ArchivistCorrespondenceModal
        isOpen={previewCorrOpen}
        onClose={() => setPreviewCorrOpen(false)}
      />
      <ArchiveAtmosphereModal
        isOpen={previewAtmosphereOpen}
        onClose={() => setPreviewAtmosphereOpen(false)}
      />
      <FinalRegisterModal
        isOpen={previewFinalRegisterOpen}
        onClose={() => setPreviewFinalRegisterOpen(false)}
      />
    </div>
  );
}
