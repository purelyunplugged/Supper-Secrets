import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Feather,
  Flame,
  FolderOpen,
  KeyRound,
  Lock,
  MailCheck,
  MailOpen,
  Plus,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Sparkles,
  Stamp,
  Trash2,
  Volume2,
  Watch,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  PRIVATE_DESK_DRAWERS,
  PRIVATE_DESK_OBJECTS,
  PRIVATE_DESK_SOUND_CUES,
  playPrivateDeskCue,
} from '../data/archivistPrivateDesk';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import {
  OwlMood,
  PrivateDeskDrawerId,
  PrivateDeskItem,
  PrivateDeskItemKind,
  PrivateDeskObjectId,
  PrivateDeskSoundCueId,
} from '../types/archive';
import { CornerFiligree, WaxSealEmblem } from '../components/ArchivalIcons';
import { ProfessorHootsworthSvg } from '../components/ProfessorHootsworth';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { archiveAudio } from '../utils/sound';
import deskBackdropImg from '../assets/images/archivist_private_desk_1796814231338.jpg';

const hostVerifiedMemory = new Map<string, boolean>();

function isHostVerifiedStored(roomId: string): boolean {
  if (hostVerifiedMemory.get(roomId)) return true;
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(`chaptered_archive_host_verified_${roomId}`) === '1';
  } catch {
    return false;
  }
}

function setHostVerifiedStored(roomId: string, verified: boolean): void {
  if (verified) {
    hostVerifiedMemory.set(roomId, true);
  } else {
    hostVerifiedMemory.delete(roomId);
  }
  if (typeof window === 'undefined') return;
  try {
    const key = `chaptered_archive_host_verified_${roomId}`;
    if (verified) {
      window.sessionStorage.setItem(key, '1');
    } else {
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore storage restrictions
  }
}

const ITEM_KIND_LABELS: Record<PrivateDeskItemKind, string> = {
  announcement: 'Announcement',
  dossier: 'Witness Dossier',
  folder: 'Archive Folder',
  'cue-card': 'Sound Cue Card',
  letter: 'Transition Letter',
  'sealed-reveal': 'Sealed Reveal',
};

function DeskImplementArtwork({
  objectId,
  candleBright,
}: {
  objectId: PrivateDeskObjectId;
  candleBright: boolean;
}) {
  switch (objectId) {
    case 'brass-bell':
      return (
        <Bell
          className="w-5 h-5 text-[#DFCA9B] group-hover:scale-110 transition-transform"
          strokeWidth={1.35}
        />
      );
    case 'wax-seal':
      return (
        <Stamp
          className="w-5 h-5 text-[#D86E73] group-hover:scale-110 transition-transform"
          strokeWidth={1.35}
        />
      );
    case 'pocket-watch':
      return (
        <Watch
          className="w-5 h-5 text-[#C9A86A] group-hover:rotate-12 transition-transform"
          strokeWidth={1.35}
        />
      );
    case 'quill-inkwell':
      return (
        <Feather
          className="w-5 h-5 text-[#E8D7B2] group-hover:-translate-y-0.5 transition-transform"
          strokeWidth={1.35}
        />
      );
    case 'candle-taper':
      return (
        <Flame
          className={`w-5 h-5 transition-all ${
            candleBright
              ? 'text-[#F0B45B] drop-shadow-[0_0_6px_rgba(240,180,91,0.55)]'
              : 'text-[#9A8C72]'
          }`}
          strokeWidth={1.35}
        />
      );
  }
}

export function ArchivistPrivateDeskPage() {
  const {
    state,
    roomId,
    navigateTo,
    setPrivateDeskDrawer,
    selectPrivateDeskItem,
    setPrivateDeskCandlelight,
    updatePrivateDeskItem,
    addPrivateDeskItem,
    deletePrivateDeskItem,
    revealPrivateDeskItem,
    hidePrivateDeskItem,
    triggerPrivateDeskSoundCue,
    ringPrivateDeskBell,
    pressPrivateDeskWaxSeal,
    syncPrivateDeskWitnessIntros,
    restoreDefaultPrivateDesk,
  } = useArchive();

  const [hostVerified, setHostVerified] = useState<boolean>(() => isHostVerifiedStored(roomId));
  const [pinEntry, setPinEntry] = useState('');
  const [showPinEntry, setShowPinEntry] = useState(false);
  const [pinError, setPinError] = useState('');

  const [activeFolder, setActiveFolder] = useState<string>('ALL');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [inspectedObjectId, setInspectedObjectId] = useState<PrivateDeskObjectId>('brass-bell');
  const [hootsworthMood, setHootsworthMood] = useState<OwlMood>('greeting');
  const [hootsworthWhisper, setHootsworthWhisper] = useState<string>(
    'Every drawer stays sealed until you choose to break its wax. Pull a drawer below to rehearse a line, strike the bell, or send a formal dispatch across the table.'
  );
  const [pendingConfirm, setPendingConfirm] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    isDanger?: boolean;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    setHostVerified(isHostVerifiedStored(roomId));
  }, [roomId]);

  const desk = state.archivistPrivateDesk;
  const openDrawerId: PrivateDeskDrawerId = desk?.openDrawerId || 'announcements';
  const candleBright = desk?.candlelightBright ?? true;
  const items = desk?.items || [];

  const activeDrawerMeta =
    PRIVATE_DESK_DRAWERS.find((d) => d.id === openDrawerId) || PRIVATE_DESK_DRAWERS[0];

  const drawerItems = useMemo(
    () => items.filter((item) => item.drawerId === openDrawerId),
    [items, openDrawerId]
  );

  const folderNames = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    drawerItems.forEach((item) => {
      const label = item.folderLabel?.trim() || 'Loose Leaf';
      if (!seen.has(label)) {
        seen.add(label);
        list.push(label);
      }
    });
    return list;
  }, [drawerItems]);

  useEffect(() => {
    setActiveFolder('ALL');
  }, [openDrawerId]);

  const filteredDrawerItems = useMemo(() => {
    if (activeFolder === 'ALL') return drawerItems;
    return drawerItems.filter(
      (item) => (item.folderLabel?.trim() || 'Loose Leaf') === activeFolder
    );
  }, [drawerItems, activeFolder]);

  const selectedItem: PrivateDeskItem | null = useMemo(() => {
    const byId = drawerItems.find((i) => i.id === desk?.selectedItemId);
    if (byId) return byId;
    return filteredDrawerItems[0] || drawerItems[0] || null;
  }, [drawerItems, filteredDrawerItems, desk?.selectedItemId]);

  const totalRevealedCount = useMemo(
    () => items.filter((item) => item.revealed).length,
    [items]
  );

  const guestProfileList = useMemo(
    () => Object.values(state.guestProfiles || {}),
    [state.guestProfiles]
  );

  const activeMystery = useMemo(() => resolveActiveMystery(state), [state]);
  const unlockedChaptersCount = useMemo(
    () => Object.values(state.unlockedChapters || {}).filter(Boolean).length,
    [state.unlockedChapters]
  );

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = (state.hostPin || 'TIME').trim() || 'TIME';
    if (pinEntry.trim().toUpperCase() !== expected.toUpperCase()) {
      archiveAudio.playLockClick(true);
      setPinError('Incorrect Host Password. The desk drawers remain locked.');
      return;
    }
    archiveAudio.playChime(true);
    setPinEntry('');
    setPinError('');
    setShowPinEntry(false);
    setHostVerifiedStored(roomId, true);
    setHostVerified(true);
  };

  const handleLockDesk = () => {
    archiveAudio.playLockClick(true);
    setHostVerifiedStored(roomId, false);
    setHostVerified(false);
  };

  const handleOpenDrawer = (drawerId: PrivateDeskDrawerId) => {
    setPrivateDeskDrawer(drawerId);
    setEditingItemId(null);
    const meta = PRIVATE_DESK_DRAWERS.find((d) => d.id === drawerId);
    archiveAudio.playPageTurn(true);
    setHootsworthMood('thinking');
    setHootsworthWhisper(
      meta
        ? `Drawer ${meta.roman} slides open on oiled mahogany runners — ${meta.title}. Nothing inside is visible to guests unless you break its seal.`
        : 'Drawer opened softly.'
    );
  };

  const handleObjectInteraction = (objectId: PrivateDeskObjectId) => {
    setInspectedObjectId(objectId);
    switch (objectId) {
      case 'brass-bell':
        ringPrivateDeskBell();
        setHootsworthMood('surprise');
        setHootsworthWhisper(
          'A crisp ring from the Sheffield brass bell! Every connected screen with sound enabled hears the summons.'
        );
        break;
      case 'wax-seal':
        pressPrivateDeskWaxSeal();
        setHootsworthMood('achievement');
        setHootsworthWhisper(
          selectedItem
            ? `The burgundy beeswax cools beside "${selectedItem.title}". Use "Reveal Dispatch to Guests" below when you are ready for the table to receive it.`
            : 'The Crimson Archive Signet stamps a fresh impression onto parchment.'
        );
        break;
      case 'pocket-watch':
        archiveAudio.playTick(true);
        setHootsworthMood('thinking');
        setHootsworthWhisper(
          `By the Hunter watch: ${unlockedChaptersCount} chapters currently open, ${totalRevealedCount} desk dispatch${
            totalRevealedCount === 1 ? '' : 'es'
          } unsealed to guests.`
        );
        break;
      case 'quill-inkwell': {
        archiveAudio.playPageTurn(true);
        const createdId = addPrivateDeskItem(openDrawerId);
        setEditingItemId(createdId);
        setHootsworthMood('speaking');
        setHootsworthWhisper(
          `Fresh ink upon laid cream folio inside Drawer ${activeDrawerMeta.roman}. Draft your private note or announcement on the blotter.`
        );
        break;
      }
      case 'candle-taper': {
        const nextBright = !candleBright;
        archiveAudio.playLockClick(true);
        setPrivateDeskCandlelight(nextBright);
        setHootsworthMood(nextBright ? 'greeting' : 'idle');
        setHootsworthWhisper(
          nextBright
            ? 'The beeswax taper flares warmer across the green leather blotter.'
            : 'The wick burns low, leaving the desk in hushed midnight shadow.'
        );
        break;
      }
    }
  };

  if (!hostVerified) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 sm:py-16">
        <div className="archival-folio p-7 sm:p-10 text-center relative">
          <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-65" />
          <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-65" />

          <div className="flex justify-center mb-4">
            <ProfessorHootsworthSvg mood="thinking" className="w-20 h-20" />
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
            Host-Only Study Sanctuary · Table {roomId}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F2E4C4] mb-3">
            THE ARCHIVIST’S PRIVATE DESK
          </h1>
          <p className="text-sm leading-relaxed text-[#BFB49C] mb-6 max-w-md mx-auto">
            Inside these locked mahogany drawers rest prepared table announcements, witness
            introductions, sound cues, chapter bridges, and final reveals. Enter the Host
            Password to sit at the writing desk.
          </p>

          <form onSubmit={handleVerifyPin} className="max-w-xs mx-auto space-y-4 text-left">
            <div>
              <label
                htmlFor="private-desk-pin-input"
                className="block text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5"
              >
                Host Password
              </label>
              <div className="relative">
                <input
                  id="private-desk-pin-input"
                  type={showPinEntry ? 'text' : 'password'}
                  value={pinEntry}
                  onChange={(e) => {
                    setPinEntry(e.target.value);
                    if (pinError) setPinError('');
                  }}
                  placeholder="Enter Host Password"
                  autoComplete="off"
                  className="w-full bg-[#07130E] border border-[#C9A86A]/45 px-3.5 py-2.5 pr-10 text-sm text-[#F2E4C4] font-mono tracking-[0.15em] focus:outline-none focus:border-[#C9A86A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPinEntry((v) => !v)}
                  aria-label={showPinEntry ? 'Hide host password' : 'Show host password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#C9A86A]/75 hover:text-[#DFCA9B] p-1"
                >
                  {showPinEntry ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.3} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.3} />
                  )}
                </button>
              </div>
              {pinError && <p className="mt-2 text-xs text-red-400">{pinError}</p>}
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.18em] font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" strokeWidth={1.4} />
              <span>Unlock Private Desk</span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#C9A86A]/20 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigateTo('prologue')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Return to Archive</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('host-desk')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A]"
            >
              <KeyRound className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Host Control Desk</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeObjectMeta =
    PRIVATE_DESK_OBJECTS.find((obj) => obj.id === inspectedObjectId) || PRIVATE_DESK_OBJECTS[0];
  const isEditingSelected = Boolean(selectedItem && editingItemId === selectedItem.id);
  const selectedReadCount = selectedItem
    ? guestProfileList.filter((g) => Boolean(selectedItem.dismissedByGuestIds?.[g.guestId])).length
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6">
      {/* Top Study Bar */}
      <header className="archival-folio p-4 sm:p-6 relative">
        <CornerFiligree position="top-left" className="absolute top-2 left-2 opacity-50" />
        <CornerFiligree position="top-right" className="absolute top-2 right-2 opacity-50" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 bg-[#6B1B21] border border-[#C9A86A]/55 text-[#F7EFE0] font-mono text-[10px] uppercase tracking-[0.18em]">
                Host Eyes Only
              </span>
              <span className="px-2 py-0.5 bg-[#07130E] border border-[#C9A86A]/35 text-[#DFCA9B] font-mono text-[10px] uppercase tracking-[0.16em] tabular-nums">
                Table {roomId} · {totalRevealedCount}/{items.length} Dispatches Revealed
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#F2E4C4] tracking-wide">
              THE ARCHIVIST’S PRIVATE DESK
            </h1>
            <p className="text-xs sm:text-sm text-[#BFB49C] max-w-2xl leading-relaxed">
              An atmospheric Victorian writing desk for prepared table announcements, witness
              introductions, sound cues, chapter transitions, and final reveals. Companion to—never
              a replacement for—your Host Control Desk.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('host-desk')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/50 bg-[#11281E] text-[#DFCA9B] hover:bg-[#173629] hover:border-[#C9A86A] text-[11px] uppercase tracking-[0.14em] transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
              <span>Host Control Desk</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setPendingConfirm({
                  title: 'Restore Default Desk Drawers?',
                  description:
                    'Restores all five desk drawers to Professor Hootsworth’s original prepared letters, scripts, and cues, clearing any custom edits or unsealed dispatches.',
                  confirmLabel: 'Restore Defaults',
                  isDanger: true,
                  onConfirm: () => {
                    restoreDefaultPrivateDesk();
                    setEditingItemId(null);
                    setHootsworthMood('greeting');
                    setHootsworthWhisper(
                      'Fresh archival stationery has been laid cleanly back into all five mahogany drawers.'
                    );
                  },
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/30 bg-[#07130E] text-[#BFB49C] hover:text-[#DFCA9B] hover:border-[#C9A86A] text-[11px] uppercase tracking-[0.14em] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Reset Desk</span>
            </button>

            <button
              type="button"
              onClick={handleLockDesk}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#B43D43]/60 bg-[#3B1014]/70 text-[#F7EFE0] hover:bg-[#52151B] text-[11px] uppercase tracking-[0.14em] transition-colors"
            >
              <Lock className="w-3.5 h-3.5" strokeWidth={1.35} />
              <span>Lock Desk</span>
            </button>
          </div>
        </div>
      </header>

      {/* Atmospheric Victorian Mahogany Writing Desk Vignette + Desk Objects + Professor Hootsworth */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Desk Plate & Clickable Surface Implements */}
        <div className="lg:col-span-8 archival-folio overflow-hidden flex flex-col">
          <div className="relative h-52 sm:h-64 overflow-hidden border-b border-[#C9A86A]/30">
            <img
              src={deskBackdropImg}
              alt="Candlelit Victorian mahogany writing desk in The Chaptered Archive"
              className={`w-full h-full object-cover object-center transition-all duration-700 ${
                candleBright
                  ? 'brightness-100 contrast-105 saturate-110'
                  : 'brightness-60 contrast-115 saturate-75'
              }`}
            />
            <div
              className={`absolute inset-0 transition-opacity duration-700 ${
                candleBright
                  ? 'bg-gradient-to-t from-[#091711] via-[#091711]/35 to-transparent'
                  : 'bg-gradient-to-t from-[#050D09] via-[#07130E]/65 to-[#050D09]/55'
              }`}
            />

            {/* Warm Candlelight Glow Overlay */}
            {candleBright && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_32%,rgba(232,165,68,0.24),transparent_58%)]"
              />
            )}

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#DFCA9B] mb-1">
                  {candleBright ? 'Candlelit Study · Taper Burning' : 'Midnight Shadow · Taper Low'}
                </p>
                <p className="font-serif italic text-sm sm:text-base text-[#F2E4C4]">
                  Touch any implement along the blotter edge below to test cues, stamp wax, or
                  compose a note.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleObjectInteraction('candle-taper')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#091711]/90 border border-[#C9A86A]/55 text-[#DFCA9B] hover:bg-[#11281E] text-[10px] uppercase tracking-[0.16em] transition-colors"
              >
                <Flame
                  className={`w-3.5 h-3.5 ${candleBright ? 'text-[#F0B45B]' : 'text-[#BFB49C]'}`}
                  strokeWidth={1.35}
                />
                <span>{candleBright ? 'Dim Study Taper' : 'Relight Study Taper'}</span>
              </button>
            </div>
          </div>

          {/* 5 Interactive Small Desk Objects */}
          <div className="p-4 sm:p-5 bg-[#08150F] space-y-3 flex-1 flex flex-col justify-between">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {PRIVATE_DESK_OBJECTS.map((obj) => {
                const isInspected = obj.id === inspectedObjectId;
                return (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => handleObjectInteraction(obj.id)}
                    className={`group text-left p-3 border transition-all ${
                      isInspected
                        ? 'bg-[#12291F] border-[#C9A86A] shadow-[0_6px_18px_rgba(0,0,0,0.45)]'
                        : 'bg-[#0C1D16] border-[#C9A86A]/25 hover:border-[#C9A86A]/70 hover:bg-[#10251C]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <DeskImplementArtwork objectId={obj.id} candleBright={candleBright} />
                      <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-[#C9A86A]/80">
                        Use
                      </span>
                    </div>
                    <p className="font-display text-xs sm:text-sm font-medium text-[#F2E4C4] leading-tight">
                      {obj.name}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="border border-[#C9A86A]/25 bg-[#0A1812] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                  {activeObjectMeta.name} · {activeObjectMeta.subtitle}
                </p>
                <p className="text-xs text-[#EDE3CE]/85 mt-0.5 leading-snug">
                  {activeObjectMeta.description}
                </p>
              </div>
              <span className="font-mono text-[10px] text-[#BFB49C] shrink-0">
                {activeObjectMeta.id === 'brass-bell' &&
                  `Rung ${desk?.bellRingNonce || 0}×`}
                {activeObjectMeta.id === 'wax-seal' &&
                  `Stamped ${desk?.waxSealPressNonce || 0}×`}
                {activeObjectMeta.id === 'pocket-watch' &&
                  `${unlockedChaptersCount}/5 Chapters Open`}
                {activeObjectMeta.id === 'quill-inkwell' && 'Ready to Draft'}
                {activeObjectMeta.id === 'candle-taper' &&
                  (candleBright ? 'Warm Illumination' : 'Low Ember')}
              </span>
            </div>
          </div>
        </div>

        {/* Professor Hootsworth Study Companion */}
        <aside className="lg:col-span-4 archival-folio p-5 flex flex-col justify-between bg-[#091812]">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#C9A86A]/25">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Curator at the Blotter</span>
              </p>
              <span className="font-mono text-[10px] text-[#BFB49C] tabular-nums">
                {guestProfileList.length} Guest{guestProfileList.length === 1 ? '' : 's'} Seated
              </span>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="p-2 bg-[#07130E] border border-[#C9A86A]/35 mb-3">
                <ProfessorHootsworthSvg mood={hootsworthMood} className="w-28 h-28" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#DFCA9B] mb-1">
                Professor Hootsworth
              </h2>
              <p className="font-serif italic text-sm text-[#F2E4C4]/95 leading-relaxed min-h-[4.25rem]">
                “{hootsworthWhisper}”
              </p>
            </div>
          </div>

          {/* Quick Live Sound Cue Console */}
          <div className="mt-5 pt-4 border-t border-[#C9A86A]/25 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                Instant Desk Audio Cues
              </p>
              <span className="font-mono text-[10px] text-[#BFB49C]">
                {state.soundEnabled ? 'Table Sound Ready' : 'Host Preview / Sync'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'brass-bell', label: 'Desk Bell' },
                  { id: 'archival-chime', label: 'Sanctuary Chime' },
                  { id: 'key-lock', label: 'Iron Lock Turn' },
                  { id: 'hearth-crackling', label: 'Hearth Firelight' },
                ] as const
              ).map((cue) => (
                <button
                  key={cue.id}
                  type="button"
                  onClick={() => {
                    playPrivateDeskCue(cue.id, true);
                    triggerPrivateDeskSoundCue(cue.id, cue.label);
                    setHootsworthMood('speaking');
                    setHootsworthWhisper(`Sent acoustic cue: ${cue.label}.`);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 bg-[#0C1E16] border border-[#C9A86A]/30 hover:border-[#C9A86A] hover:bg-[#143023] text-[10.5px] uppercase tracking-[0.12em] text-[#F2E4C4] transition-colors"
                >
                  <Volume2 className="w-3 h-3 text-[#C9A86A] shrink-0" strokeWidth={1.35} />
                  <span className="truncate">{cue.label}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* Five Interactive Mahogany Drawers */}
      <section aria-label="Mahogany Writing Desk Drawers" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]">
            Pull a Mahogany Drawer to Inspect Its Folders &amp; Letters
          </h2>
          <span className="font-mono text-[10px] text-[#BFB49C]">
            Active Drawer: <strong className="text-[#F2E4C4]">{activeDrawerMeta.title}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PRIVATE_DESK_DRAWERS.map((drawer) => {
            const isOpen = drawer.id === openDrawerId;
            const countInDrawer = items.filter((i) => i.drawerId === drawer.id).length;
            const revealedInDrawer = items.filter(
              (i) => i.drawerId === drawer.id && i.revealed
            ).length;

            return (
              <button
                key={drawer.id}
                type="button"
                onClick={() => handleOpenDrawer(drawer.id)}
                aria-pressed={isOpen}
                className={`relative text-left p-3.5 border transition-all ${
                  isOpen
                    ? 'bg-gradient-to-b from-[#2E1B11] to-[#1D100A] border-[#DFCA9B] shadow-[0_14px_28px_rgba(0,0,0,0.65)] translate-y-[-2px]'
                    : 'bg-gradient-to-b from-[#1E120C] to-[#120A07] border-[#C9A86A]/35 hover:border-[#C9A86A]/80 hover:from-[#26160E]'
                }`}
              >
                {/* Brass Escutcheon Label */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 border tracking-[0.16em] uppercase ${
                      isOpen
                        ? 'bg-[#C9A86A] text-[#091711] border-[#DFCA9B] font-semibold'
                        : 'bg-[#0C1D16] text-[#DFCA9B] border-[#C9A86A]/35'
                    }`}
                  >
                    {drawer.escutcheon}
                  </span>
                  <span className="font-mono text-[10px] text-[#BFB49C] tabular-nums">
                    {countInDrawer} {countInDrawer === 1 ? 'file' : 'files'}
                  </span>
                </div>

                <p className="font-display text-base font-semibold text-[#F2E4C4] mb-1">
                  {drawer.title}
                </p>
                <p className="text-[11px] text-[#C8B99D]/85 leading-snug line-clamp-2 mb-3">
                  {drawer.description}
                </p>

                {/* Brass Drawer Pull Handle */}
                <div className="pt-2 border-t border-[#C9A86A]/20 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-8 h-2 border border-[#DFCA9B]/60 ${
                        isOpen ? 'bg-[#C9A86A]' : 'bg-[#8A6C34]/75'
                      }`}
                    />
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#DFCA9B]/85">
                      {isOpen ? 'Drawer Pulled' : 'Pull Drawer'}
                    </span>
                  </div>
                  {revealedInDrawer > 0 && (
                    <span className="font-mono text-[9.5px] px-1.5 py-0.5 bg-[#6B1B21] border border-[#C9A86A]/45 text-[#F7EFE0] tabular-nums">
                      {revealedInDrawer} live
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Open Drawer Workspace: Left Folders & Files + Right Parchment Blotter */}
      <section className="archival-folio p-4 sm:p-6 space-y-5">
        {/* Drawer Subheader & Folder Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#C9A86A]/25">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
              {activeDrawerMeta.compartmentHint}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F2E4C4]">
              Drawer {activeDrawerMeta.roman} · {activeDrawerMeta.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {openDrawerId === 'witness-intros' && (
              <button
                type="button"
                onClick={() => {
                  archiveAudio.playPageTurn(true);
                  syncPrivateDeskWitnessIntros();
                  setHootsworthMood('thinking');
                  setHootsworthWhisper(
                    `Synchronized introductions for your ${activeMystery.witnesses.length} active table witnesses.`
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/45 bg-[#11281E] text-[#DFCA9B] hover:border-[#C9A86A] text-[11px] uppercase tracking-[0.14em] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
                <span>Sync Active {activeMystery.witnesses.length} Witnesses</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                archiveAudio.playPageTurn(true);
                const newId = addPrivateDeskItem(openDrawerId);
                setActiveFolder('ALL');
                setEditingItemId(newId);
                setHootsworthMood('speaking');
                setHootsworthWhisper(
                  `Laid a fresh sheet in Drawer ${activeDrawerMeta.roman}. Edit the contents freely—nothing reaches the guests until you click Reveal.`
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-[11px] uppercase tracking-[0.15em] font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Draft New Item</span>
            </button>
          </div>
        </div>

        {/* Folder Filter Tabs */}
        {folderNames.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveFolder('ALL')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10.5px] uppercase tracking-[0.14em] border transition-colors ${
                activeFolder === 'ALL'
                  ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                  : 'bg-[#07130E] text-[#BFB49C] border-[#C9A86A]/25 hover:border-[#C9A86A]/65 hover:text-[#DFCA9B]'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>All Folders ({drawerItems.length})</span>
            </button>
            {folderNames.map((folder) => {
              const count = drawerItems.filter(
                (i) => (i.folderLabel?.trim() || 'Loose Leaf') === folder
              ).length;
              const isSelected = activeFolder === folder;
              return (
                <button
                  key={folder}
                  type="button"
                  onClick={() => setActiveFolder(folder)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10.5px] uppercase tracking-[0.14em] border transition-colors ${
                    isSelected
                      ? 'bg-[#163326] text-[#F2E4C4] border-[#C9A86A]'
                      : 'bg-[#07130E] text-[#BFB49C] border-[#C9A86A]/25 hover:border-[#C9A86A]/65 hover:text-[#DFCA9B]'
                  }`}
                >
                  <span>{folder}</span>
                  <span className="font-mono text-[9.5px] opacity-80 tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Drawer III Special Acoustic Console */}
        {openDrawerId === 'sound-cues' && (
          <div className="border border-[#C9A86A]/35 bg-[#07130E]/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                Host Soundboard · Click Any Acoustic Effect to Play &amp; Broadcast
              </p>
              <span className="font-mono text-[10px] text-[#BFB49C]">
                Audible immediately here &amp; on guest devices with Sound On
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {PRIVATE_DESK_SOUND_CUES.filter((c) => c.id !== 'none').map((cue) => (
                <button
                  key={cue.id}
                  type="button"
                  onClick={() => {
                    playPrivateDeskCue(cue.id, true);
                    triggerPrivateDeskSoundCue(cue.id, cue.label);
                    setHootsworthMood('speaking');
                    setHootsworthWhisper(`Sound cue sounded: ${cue.label} (${cue.durationHint}).`);
                  }}
                  className="text-left p-2.5 border border-[#C9A86A]/25 bg-[#0C1D16] hover:border-[#C9A86A] hover:bg-[#12291F] transition-colors flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#F2E4C4] truncate">{cue.label}</p>
                    <p className="text-[11px] text-[#BFB49C] line-clamp-1">{cue.description}</p>
                  </div>
                  <span className="font-mono text-[9px] px-1.5 py-0.5 bg-[#163326] border border-[#C9A86A]/35 text-[#DFCA9B] shrink-0">
                    {cue.durationHint}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Two-Column Split: Envelopes List (Left) & Reading/Editing Blotter (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Folder Envelopes & Letters */}
          <div className="lg:col-span-5 space-y-2.5">
            {filteredDrawerItems.length === 0 ? (
              <div className="border border-[#C9A86A]/25 bg-[#07130E]/80 p-6 text-center space-y-3">
                <ScrollText className="w-7 h-7 text-[#C9A86A]/65 mx-auto" strokeWidth={1.2} />
                <p className="font-display text-lg text-[#F2E4C4]">This Folder Holds No Letters</p>
                <p className="text-xs text-[#BFB49C]">
                  Use “Draft New Item” above to place a custom card, script, or host dispatch here.
                </p>
              </div>
            ) : (
              filteredDrawerItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                const cueMeta = PRIVATE_DESK_SOUND_CUES.find((c) => c.id === item.soundCueId);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      archiveAudio.playPageTurn(true);
                      selectPrivateDeskItem(item.id);
                      setEditingItemId(null);
                    }}
                    className={`w-full text-left p-3.5 border transition-all ${
                      isSelected
                        ? 'bg-[#132B20] border-[#DFCA9B] shadow-[0_8px_22px_rgba(0,0,0,0.45)]'
                        : 'bg-[#08150F] border-[#C9A86A]/25 hover:border-[#C9A86A]/65 hover:bg-[#0E2219]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#C9A86A]">
                        {item.folderLabel} · {ITEM_KIND_LABELS[item.kind]}
                      </span>
                      {item.revealed ? (
                        <span className="font-mono text-[9px] uppercase tracking-[0.14em] px-1.5 py-0.5 bg-[#6B1B21] border border-[#C9A86A]/50 text-[#F7EFE0] shrink-0">
                          Revealed
                        </span>
                      ) : (
                        <span className="font-mono text-[9px] uppercase tracking-[0.14em] px-1.5 py-0.5 bg-[#07130E] border border-[#C9A86A]/30 text-[#BFB49C] shrink-0">
                          Private Draft
                        </span>
                      )}
                    </div>

                    <p className="font-display text-base sm:text-lg font-semibold text-[#F2E4C4] leading-snug mb-1">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#BFB49C] line-clamp-2 mb-2">{item.subtitle}</p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#C9A86A]/15 text-[10px] font-mono text-[#DFCA9B]/80">
                      <span>Seal: {item.sealCode || 'ARCH'}</span>
                      {cueMeta && cueMeta.id !== 'none' && (
                        <span className="inline-flex items-center gap-1 text-[#C9A86A]">
                          <Volume2 className="w-3 h-3" strokeWidth={1.3} />
                          <span>{cueMeta.label}</span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Reading / Editing Leather Writing Blotter */}
          <div className="lg:col-span-7">
            {!selectedItem ? (
              <div className="border border-[#C9A86A]/30 bg-[#08150F] p-8 text-center">
                <BookOpen className="w-8 h-8 text-[#C9A86A]/60 mx-auto mb-3" strokeWidth={1.2} />
                <p className="font-display text-xl text-[#F2E4C4] mb-1">Select a Letter or Card</p>
                <p className="text-xs text-[#BFB49C]">
                  Choose an item on the left to read it on the blotter, edit its words, or reveal it
                  deliberately to your guests.
                </p>
              </div>
            ) : (
              <div className="border border-[#C9A86A]/55 bg-[#0A2218] p-3 sm:p-5 shadow-[0_18px_42px_rgba(0,0,0,0.65)] space-y-4">
                {/* Blotter Action Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/25">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingItemId(isEditingSelected ? null : selectedItem.id)
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10.5px] uppercase tracking-[0.14em] border transition-colors ${
                        isEditingSelected
                          ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                          : 'bg-[#07130E] text-[#DFCA9B] border-[#C9A86A]/40 hover:border-[#C9A86A]'
                      }`}
                    >
                      {isEditingSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Finish Editing</span>
                        </>
                      ) : (
                        <>
                          <Edit3 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
                          <span>Edit Contents</span>
                        </>
                      )}
                    </button>

                    {selectedItem.soundCueId !== 'none' && (
                      <button
                        type="button"
                        onClick={() => {
                          const cueMeta = PRIVATE_DESK_SOUND_CUES.find(
                            (c) => c.id === selectedItem.soundCueId
                          );
                          playPrivateDeskCue(selectedItem.soundCueId, true);
                          triggerPrivateDeskSoundCue(
                            selectedItem.soundCueId,
                            cueMeta?.label || selectedItem.title
                          );
                          setHootsworthMood('speaking');
                          setHootsworthWhisper(
                            `Sounded "${cueMeta?.label || selectedItem.soundCueId}" for "${selectedItem.title}".`
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10.5px] uppercase tracking-[0.14em] border border-[#C9A86A]/40 bg-[#07130E] text-[#F2E4C4] hover:border-[#C9A86A] transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
                        <span>Play Cue</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setPendingConfirm({
                          title: `Remove "${selectedItem.title}"?`,
                          description:
                            'Permanently removes this sheet from the desk drawer. If already revealed, it will also disappear from guest dispatch screens.',
                          confirmLabel: 'Remove Sheet',
                          isDanger: true,
                          onConfirm: () => {
                            deletePrivateDeskItem(selectedItem.id);
                            setEditingItemId(null);
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[10.5px] uppercase tracking-[0.14em] border border-red-400/35 bg-[#361114]/70 text-red-200 hover:bg-[#4F181D] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.35} />
                      <span>Delete</span>
                    </button>
                  </div>

                  {/* Deliberate Guest Reveal Toggle */}
                  {selectedItem.revealed ? (
                    <button
                      type="button"
                      onClick={() => {
                        archiveAudio.playLockClick(true);
                        hidePrivateDeskItem(selectedItem.id);
                        setHootsworthMood('thinking');
                        setHootsworthWhisper(
                          `"${selectedItem.title}" has been withdrawn back into your private drawer.`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#07130E] border border-[#DFCA9B] text-[#DFCA9B] hover:bg-[#11281E] text-[10.5px] uppercase tracking-[0.15em] font-semibold transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5" strokeWidth={1.4} />
                      <span>Withdraw from Guests</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedItem.soundCueId !== 'none') {
                          playPrivateDeskCue(selectedItem.soundCueId, true);
                        } else {
                          archiveAudio.playChime(true);
                        }
                        revealPrivateDeskItem(selectedItem.id);
                        setHootsworthMood('achievement');
                        setHootsworthWhisper(
                          `Wax broken! "${selectedItem.title}" has been dispatched across the table to all seated guests.`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#6B1B21] border border-[#C9A86A]/75 text-[#F7EFE0] hover:bg-[#822128] text-[10.5px] uppercase tracking-[0.15em] font-semibold transition-colors"
                    >
                      <MailOpen className="w-3.5 h-3.5" strokeWidth={1.4} />
                      <span>Reveal Dispatch to Guests</span>
                    </button>
                  )}
                </div>

                {/* Guest Read Status Bar when Revealed */}
                {selectedItem.revealed && (
                  <div className="border border-[#C9A86A]/45 bg-[#10261D] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#F2E4C4]">
                    <span className="inline-flex items-center gap-1.5">
                      <MailCheck className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.35} />
                      <span>
                        <strong>Live on Guest Screens</strong> — guests can open the parchment text
                        below. Your private Host Stage Note stays hidden.
                      </span>
                    </span>
                    <span className="font-mono text-[10.5px] text-[#DFCA9B] tabular-nums">
                      Read by {selectedReadCount}/{guestProfileList.length} seated
                    </span>
                  </div>
                )}

                {/* Parchment Sheet Reading or Editing Surface */}
                {!isEditingSelected ? (
                  <div className="archival-parchment-sheet relative p-5 sm:p-8 space-y-5">
                    <CornerFiligree position="top-left" className="absolute top-2.5 left-2.5 opacity-65" />
                    <CornerFiligree position="top-right" className="absolute top-2.5 right-2.5 opacity-65" />
                    <CornerFiligree position="bottom-left" className="absolute bottom-2.5 left-2.5 opacity-65" />
                    <CornerFiligree position="bottom-right" className="absolute bottom-2.5 right-2.5 opacity-65" />

                    <div className="flex items-start justify-between gap-4 border-b border-[#8A6C34]/35 pb-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21] mb-1">
                          {selectedItem.folderLabel} · {selectedItem.subtitle}
                        </p>
                        <h4 className="font-display text-2xl sm:text-3xl font-semibold text-[#241B14]">
                          {selectedItem.title}
                        </h4>
                      </div>
                      <WaxSealEmblem label={selectedItem.sealCode || 'ARCH'} />
                    </div>

                    <div className="font-serif text-sm sm:text-base leading-relaxed text-[#2D231A] whitespace-pre-line">
                      {selectedItem.body}
                    </div>

                    <div className="pt-3 border-t border-[#8A6C34]/25 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B542E] font-serif italic">
                      <span>— Prepared on the Archivist’s Desk</span>
                      <span className="font-mono not-italic text-[10px] uppercase tracking-[0.15em]">
                        {selectedItem.revealed ? 'Unsealed to Guests' : 'Sealed Host Draft'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#07130E] border border-[#C9A86A]/45 p-4 sm:p-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor="desk-edit-title"
                          className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1"
                        >
                          Headline / Witness Name
                        </label>
                        <input
                          id="desk-edit-title"
                          type="text"
                          value={selectedItem.title}
                          onChange={(e) =>
                            updatePrivateDeskItem(selectedItem.id, { title: e.target.value })
                          }
                          className="w-full bg-[#0C1D16] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="desk-edit-folder"
                          className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1"
                        >
                          Folder Tab Label
                        </label>
                        <input
                          id="desk-edit-folder"
                          type="text"
                          value={selectedItem.folderLabel}
                          onChange={(e) =>
                            updatePrivateDeskItem(selectedItem.id, { folderLabel: e.target.value })
                          }
                          className="w-full bg-[#0C1D16] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="desk-edit-subtitle"
                          className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1"
                        >
                          Timing / Occasion Subtitle
                        </label>
                        <input
                          id="desk-edit-subtitle"
                          type="text"
                          value={selectedItem.subtitle}
                          onChange={(e) =>
                            updatePrivateDeskItem(selectedItem.id, { subtitle: e.target.value })
                          }
                          className="w-full bg-[#0C1D16] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label
                            htmlFor="desk-edit-seal"
                            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1"
                          >
                            Wax Seal Stamp
                          </label>
                          <input
                            id="desk-edit-seal"
                            type="text"
                            maxLength={5}
                            value={selectedItem.sealCode}
                            onChange={(e) =>
                              updatePrivateDeskItem(selectedItem.id, {
                                sealCode: e.target.value.toUpperCase(),
                              })
                            }
                            className="w-full bg-[#0C1D16] border border-[#C9A86A]/35 px-3 py-2 text-sm font-mono text-[#F2E4C4] uppercase focus:outline-none focus:border-[#C9A86A]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="desk-edit-kind"
                            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1"
                          >
                            Stationery Type
                          </label>
                          <select
                            id="desk-edit-kind"
                            value={selectedItem.kind}
                            onChange={(e) =>
                              updatePrivateDeskItem(selectedItem.id, {
                                kind: e.target.value as PrivateDeskItemKind,
                              })
                            }
                            className="w-full bg-[#0C1D16] border border-[#C9A86A]/35 px-2.5 py-2 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                          >
                            {Object.entries(ITEM_KIND_LABELS).map(([k, lbl]) => (
                              <option key={k} value={k}>
                                {lbl}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="desk-edit-cue"
                        className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1"
                      >
                        Accompanying Sound Cue
                      </label>
                      <select
                        id="desk-edit-cue"
                        value={selectedItem.soundCueId}
                        onChange={(e) =>
                          updatePrivateDeskItem(selectedItem.id, {
                            soundCueId: e.target.value as PrivateDeskSoundCueId,
                          })
                        }
                        className="w-full bg-[#0C1D16] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                      >
                        {PRIVATE_DESK_SOUND_CUES.map((cue) => (
                          <option key={cue.id} value={cue.id}>
                            {cue.label} ({cue.durationHint})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="desk-edit-body"
                        className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1"
                      >
                        Script / Dispatch Text (Shown to Guests Only If Revealed)
                      </label>
                      <textarea
                        id="desk-edit-body"
                        rows={7}
                        value={selectedItem.body}
                        onChange={(e) =>
                          updatePrivateDeskItem(selectedItem.id, { body: e.target.value })
                        }
                        className="w-full bg-[#0C1D16] border border-[#C9A86A]/35 px-3.5 py-2.5 text-sm font-serif leading-relaxed text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="desk-edit-stage-note"
                        className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#D86E73] mb-1"
                      >
                        Private Host Stage Note (Strictly Host-Only · Never Disclosed)
                      </label>
                      <textarea
                        id="desk-edit-stage-note"
                        rows={3}
                        value={selectedItem.hostStageNote}
                        onChange={(e) =>
                          updatePrivateDeskItem(selectedItem.id, { hostStageNote: e.target.value })
                        }
                        className="w-full bg-[#1C0B0D] border border-[#B43D43]/45 px-3.5 py-2 text-xs text-[#F7EFE0] leading-relaxed focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>
                  </div>
                )}

                {/* Host-Only Private Stage Note Card (Never transmitted to guest modals) */}
                {!isEditingSelected && (
                  <div className="border border-[#B43D43]/55 bg-[#1B0B0D]/90 p-3.5 sm:p-4 space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D86E73] flex items-center justify-between gap-2">
                      <span>Private Host Stage Direction · Never Shown to Guests</span>
                      <Lock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.35} />
                    </p>
                    <p className="text-xs sm:text-sm text-[#F7EFE0]/90 leading-relaxed">
                      {selectedItem.hostStageNote?.trim() ||
                        'No private stage note recorded for this card yet.'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <ConfirmActionModal
        isOpen={Boolean(pendingConfirm)}
        title={pendingConfirm?.title || ''}
        description={pendingConfirm?.description || ''}
        confirmLabel={pendingConfirm?.confirmLabel}
        isDanger={pendingConfirm?.isDanger}
        onConfirm={() => {
          pendingConfirm?.onConfirm();
          setPendingConfirm(null);
        }}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
}
