import React, { useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Layers,
  Lock,
  MailOpen,
  RefreshCw,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Smartphone,
  Square,
  Trash2,
  Unlock,
  UserMinus,
  Users,
  Utensils,
  Wifi,
  WifiOff,
  X,
  XCircle,
} from 'lucide-react';
import {
  EVENING_SCHEDULE,
  HOST_NARRATIONS,
  HOST_PREPARATION_CHECKLIST,
  NAV_ITEMS,
} from '../data/archiveContent';
import {
  ARCHIVIST_TRUE_ACCOUNT,
  CHAPTER2_REPORT_STEPS,
  HOST_FULL_SOLUTION,
} from '../data/hostKey';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { SavedRoomSummary, useArchive } from '../context/ArchiveContext';
import { Chapter4SymbolId, ChapterId, EnvelopeStatus } from '../types/archive';
import {
  buildAnalogueSetupGuideHtml,
  triggerDownloadHtml,
} from '../utils/archivistPrintKit';
import { archiveAudio } from '../utils/sound';
import { ArchivalDivider } from '../components/ArchivalIcons';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { formatCourseGradeDisplay } from '../components/CourseGradeModal';
import { getInvestigatorsArchiveEntries } from '../components/InvestigatorsArchiveModal';
import { Chapter2HostPanel } from '../components/host/Chapter2HostPanel';
import { Chapter3HostPanel } from '../components/host/Chapter3HostPanel';
import { Chapter4HostPanel } from '../components/host/Chapter4HostPanel';
import { ArchivistHostPanel } from '../components/host/ArchivistHostPanel';
import { SecretReadingRoomHostPanel } from '../components/host/SecretReadingRoomHostPanel';
import { LivingTimelineHostPanel } from '../components/host/LivingTimelineHostPanel';
import { ConnectionsWallHostPanel } from '../components/host/ConnectionsWallHostPanel';
import { DailyGazetteHostPanel } from '../components/host/DailyGazetteHostPanel';
import { PersonalArchiveHostPanel } from '../components/host/PersonalArchiveHostPanel';
import { CabinetOfSecretsHostPanel } from '../components/host/CabinetOfSecretsHostPanel';
import { PreviousCasesHostPanel } from '../components/host/PreviousCasesHostPanel';
import { StoryExpansionSetupPanel } from '../components/host/StoryExpansionSetupPanel';
import {
  LEDGER_COLOR_THEMES,
  LEDGER_STICKER_CATALOG,
  LedgerStickerGraphic,
} from '../components/LedgerStickers';
import { WifiShareBlock } from '../components/WifiShareBlock';

type HostTab =
  | 'chapter1'
  | 'chapter2'
  | 'chapter3'
  | 'chapter4'
  | 'investigators'
  | 'controls'
  | 'courses'
  | 'schedule'
  | 'solution'
  | 'texts'
  | 'archivist'
  | 'reading-room'
  | 'timeline'
  | 'connections-wall'
  | 'daily-gazette'
  | 'personal-archive'
  | 'unclaimed-secrets'
  | 'previous-cases'
  | 'story-setup';

const VALID_HOST_TABS: readonly HostTab[] = [
  'chapter1',
  'chapter2',
  'chapter3',
  'chapter4',
  'investigators',
  'controls',
  'courses',
  'schedule',
  'solution',
  'texts',
  'archivist',
  'reading-room',
  'timeline',
  'connections-wall',
  'daily-gazette',
  'personal-archive',
  'unclaimed-secrets',
  'previous-cases',
  'story-setup',
];

const verifiedHostRoomsMemory = new Set<string>();
const hostTabMemory = new Map<string, HostTab>();

function isHostVerifiedStored(roomId: string): boolean {
  if (verifiedHostRoomsMemory.has(roomId)) return true;
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(`chaptered_archive_host_verified_${roomId}`) === '1';
  } catch {
    return false;
  }
}

function setHostVerifiedStored(roomId: string, verified: boolean): void {
  if (verified) {
    verifiedHostRoomsMemory.add(roomId);
  } else {
    verifiedHostRoomsMemory.delete(roomId);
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
    // Ignore storage restriction errors in sandboxed iframes
  }
}

function getStoredHostTab(roomId: string): HostTab {
  const mem = hostTabMemory.get(roomId);
  if (mem) return mem;
  if (typeof window !== 'undefined') {
    try {
      const saved = window.sessionStorage.getItem(`chaptered_archive_host_tab_${roomId}`);
      if (saved && (VALID_HOST_TABS as readonly string[]).includes(saved)) {
        return saved as HostTab;
      }
    } catch {
      // Ignore storage restriction errors
    }
  }
  return 'chapter1';
}

function setStoredHostTab(roomId: string, tab: HostTab): void {
  hostTabMemory.set(roomId, tab);
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(`chaptered_archive_host_tab_${roomId}`, tab);
  } catch {
    // Ignore storage restriction errors
  }
}

export function HostDeskPage() {
  const {
    state,
    roomId,
    recentTables,
    setRoomId,
    fetchSavedRooms,
    deleteSavedRoom,
    deleteUnusedRooms,
    isCurrentRoomDeleted,
    connectedDevicesCount,
    guestPresence,
    syncStatus,
    setChapterUnlocked,
    toggleHideDiscoveryEntry,
    resetDiscoveryEntry,
    beginChapter1Investigation,
    setEnvelopeStatus,
    setChapter1EnvelopeShared,
    setEnvelopeHostNote,
    hostApproveChapter1,
    hostRejectChapter1,
    hostUnlockChapter1BookReveal,
    completeChapter1VolumesFound,
    resetChapter1,
    checkChapter1MatchesKey,
    toggleMilestone,
    solveFinalCipherByHost,
    toggleChecklistItem,
    setHostPinSettings,
    updateCustomTexts,
    restoreDefaultTexts,
    hostRemoveGuest,
    setPlayMode,
    setHostName,
    navigateTo,
    resetGame,
  } = useArchive();

  const isAppOnly = state.playMode === 'digital-hostless';
  const resolved = resolveActiveMystery(state);

  const [hostVerified, setHostVerified] = useState<boolean>(() => isHostVerifiedStored(roomId));
  const [pinEntry, setPinEntry] = useState('');
  const [showPinEntry, setShowPinEntry] = useState(false);
  const [pinError, setPinError] = useState('');
  const [hostNameDraft, setHostNameDraft] = useState(state.hostName || '');
  const [hostNameTouched, setHostNameTouched] = useState(false);
  const [inspectedCh1GuestId, setInspectedCh1GuestId] = useState<string>('');

  const [activeTab, setActiveTabState] = useState<HostTab>(() => getStoredHostTab(roomId));
  const setActiveTab = (tab: HostTab) => {
    setActiveTabState(tab);
    setStoredHostTab(roomId, tab);
  };
  const [tableManagerOpen, setTableManagerOpen] = useState(false);
  const [selectedLedgerGuestId, setSelectedLedgerGuestId] = useState<string>('');
  const [inspectorLeafIndex, setInspectorLeafIndex] = useState<number>(0);
  const [showChapter1Key, setShowChapter1Key] = useState(true);
  const [showSolutionText, setShowSolutionText] = useState(false);
  const [storyBibleSection, setStoryBibleSection] = useState<
    'overview' | 'timeline' | 'witnesses' | 'evidence' | 'links' | 'chapters'
  >('overview');
  const [storyBibleCopied, setStoryBibleCopied] = useState(false);
  const [showAnalogueQuizAnswers, setShowAnalogueQuizAnswers] = useState(true);
  const [showAnalogueWitnessScripts, setShowAnalogueWitnessScripts] = useState(false);
  const [roomDraft, setRoomDraft] = useState(roomId);
  const [linkCopied, setLinkCopied] = useState(false);
  const [savedRooms, setSavedRooms] = useState<SavedRoomSummary[]>([]);
  const [roomsLoaded, setRoomsLoaded] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(false);

  const [pendingAction, setPendingAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    isDanger?: boolean;
    run: () => void;
  } | null>(null);

  const refreshSavedRooms = React.useCallback(async () => {
    setLoadingRooms(true);
    try {
      const list = await fetchSavedRooms();
      setSavedRooms(list);
      setRoomsLoaded(true);
    } finally {
      setLoadingRooms(false);
    }
  }, [fetchSavedRooms]);

  React.useEffect(() => {
    setRoomDraft(roomId);
  }, [roomId]);

  React.useEffect(() => {
    if (!hostNameTouched) {
      setHostNameDraft(state.hostName || '');
    }
  }, [state.hostName, hostNameTouched]);

  React.useEffect(() => {
    void refreshSavedRooms();
  }, [hostVerified, roomId, refreshSavedRooms]);

  const applyLockedTableSwitch = (rawCode: string) => {
    const cleaned =
      rawCode.trim().toUpperCase().replace(/[^A-Z0-9-_]/g, '') || 'ARCHIVE-TABLE';
    setRoomDraft(cleaned);
    setRoomId(cleaned);
    setHostVerified(isHostVerifiedStored(cleaned));
    setActiveTabState(getStoredHostTab(cleaned));
  };

  const unlockedCount = Object.values(state.unlockedChapters).filter(Boolean).length;
  const currentChapterLabel =
    NAV_ITEMS.filter((item) => state.unlockedChapters[item.id as ChapterId])
      .slice(-1)[0]?.label || 'PROLOGUE';

  const handleVerifyHost = (e: React.FormEvent) => {
    e.preventDefault();
    const expectedPassword = (state.hostPin || 'TIME').trim() || 'TIME';
    if (pinEntry.trim().toUpperCase() !== expectedPassword.toUpperCase()) {
      archiveAudio.playLockClick();
      setPinError('Incorrect Host Password. Access remains sealed.');
      return;
    }
    archiveAudio.playChime();
    if (!isAppOnly && (hostNameTouched || hostNameDraft.trim() !== (state.hostName || '').trim())) {
      setHostName(hostNameDraft.trim());
    }
    setHostNameTouched(false);
    setPinError('');
    setPinEntry('');
    setShowPinEntry(false);
    setHostVerifiedStored(roomId, true);
    setHostVerified(true);
  };

  if (!hostVerified) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="archival-folio p-8 sm:p-10 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-[#C9A86A]/45 bg-[#07130E] mb-5">
            <KeyRound className="w-6 h-6 text-[#C9A86A]" strokeWidth={1.15} />
          </div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A]/80 mb-2">
            Restricted Chamber
          </p>
          <h1 className="text-3xl font-display font-semibold text-[#F2E4C4] mb-3">
            HOST CONTROL DESK
          </h1>
          <p className="text-sm leading-relaxed text-[#BFB49C] mb-5">
            This chamber contains manual chapter locks, private answer keys, and the complete
            evening solution. Select a table if needed, then enter the host password to manage or
            delete table codes.
          </p>

          {isAppOnly && (
            <div className="max-w-sm mx-auto mb-5 p-3 border border-[#C9A86A]/35 bg-[#11281E]/75 text-left text-xs text-[#DFCA9B] leading-relaxed">
              This table is running in <strong>App-Only (No Host) Mode</strong> — a Game Master is
              not required to play. Unlock only if you are the organizer inspecting solutions,
              resetting the table, or switching modes.
            </div>
          )}

          <div className="max-w-sm mx-auto mb-6 p-3.5 border border-[#C9A86A]/25 bg-[#07130E]/80 text-left space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="uppercase tracking-[0.16em] text-[#C9A86A]">Active Table Code</span>
              <span className="font-mono text-[#F2E4C4]">{roomId}</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Switch table before unlocking"
                value={roomDraft}
                onChange={(e) => setRoomDraft(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyLockedTableSwitch(roomDraft);
                  }
                }}
                placeholder="ARCHIVE-TABLE"
                className="flex-1 bg-[#091711] border border-[#C9A86A]/30 px-2.5 py-1.5 text-xs font-mono text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
              <button
                type="button"
                onClick={() => applyLockedTableSwitch(roomDraft)}
                className="px-3 py-1.5 border border-[#C9A86A]/35 text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] shrink-0"
              >
                Switch Table
              </button>
            </div>
            {(() => {
              const savedIds = new Set(savedRooms.map((r) => r.roomId));
              const visibleTables = recentTables.filter(
                (tbl) =>
                  (!roomsLoaded || savedIds.has(tbl)) &&
                  !(isCurrentRoomDeleted && tbl === roomId)
              );
              if (visibleTables.length === 0) return null;
              return (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {visibleTables.map((tbl) => (
                    <button
                      key={tbl}
                      type="button"
                      onClick={() => applyLockedTableSwitch(tbl)}
                      className={`px-2 py-0.5 text-[10px] font-mono border transition-colors ${
                        tbl === roomId
                          ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4]'
                          : 'border-[#C9A86A]/20 text-[#BFB49C] hover:border-[#C9A86A]/50'
                      }`}
                    >
                      {tbl}
                    </button>
                  ))}
                </div>
              );
            })()}
          </div>

          <form onSubmit={handleVerifyHost} className="space-y-4">
            {!isAppOnly && (
              <div className="max-w-xs mx-auto text-left">
                <label
                  htmlFor="host-name-unlock-input"
                  className="block text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5"
                >
                  Host Name (Optional · Shown as HOST {hostNameDraft.trim() || '...'})
                </label>
                <input
                  id="host-name-unlock-input"
                  type="text"
                  value={hostNameDraft}
                  onChange={(e) => {
                    setHostNameTouched(true);
                    setHostNameDraft(e.target.value);
                  }}
                  maxLength={40}
                  autoComplete="off"
                  placeholder="Enter your name (e.g. Eleanor)..."
                  className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3.5 py-2.5 text-center text-sm text-[#F2E4C4] placeholder:text-[#BFB49C]/45 focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            )}

            <div className="max-w-xs mx-auto text-left">
              <label
                htmlFor="host-pin-input"
                className="block text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5"
              >
                Host Password
              </label>
              <div className="relative">
                <input
                  id="host-pin-input"
                  type={showPinEntry ? 'text' : 'password'}
                  value={pinEntry}
                  onChange={(e) => {
                    setPinEntry(e.target.value);
                    if (pinError) setPinError('');
                  }}
                  autoComplete="off"
                  autoFocus
                  placeholder="Enter password..."
                  className="w-full bg-[#07130E] border border-[#C9A86A]/35 pl-3.5 pr-10 py-2.5 text-center text-sm tracking-[0.22em] text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPinEntry((prev) => !prev)}
                  aria-label={showPinEntry ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#BFB49C]/75 hover:text-[#DFCA9B] p-1"
                >
                  {showPinEntry ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.15} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.15} />
                  )}
                </button>
              </div>
            </div>

            {pinError && <p className="text-xs text-red-400">{pinError}</p>}

            <button
              type="submit"
              className="px-7 py-3 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
            >
              Unlock Host Desk
            </button>
          </form>
        </div>
      </div>
    );
  }

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?room=${encodeURIComponent(roomId)}`
      : `/?room=${encodeURIComponent(roomId)}`;

  const handleCopyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2400);
    } catch {
      setLinkCopied(false);
    }
  };

  const handleApplyRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomDraft.trim().toUpperCase().replace(/[^A-Z0-9-_]/g, '') || 'ARCHIVE-TABLE';
    setRoomDraft(cleaned);
    setRoomId(cleaned);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      {/* Header Summary */}
      <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#C9A86A]/25">
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A]/80 mb-1.5">
            Private Host Control Centre
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold text-[#F2E4C4]">
            THE ARCHIVIST’S HOST DESK
          </h1>
          <p className="text-sm text-[#BFB49C] mt-1 tabular-nums">
            Current Furthest Chapter: <span className="text-[#DFCA9B]">{currentChapterLabel}</span> ·{' '}
            {unlockedCount} of 6 Chapters Open ·{' '}
            <span className="text-[#DFCA9B]">{connectedDevicesCount}</span>{' '}
            {connectedDevicesCount === 1 ? 'Device' : 'Devices'} Connected
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={() =>
              setPendingAction({
                title: 'Reset Entire Investigation?',
                description:
                  'This will lock all chapters after Prologue, clear guest notes, reset Chapters I–IV and course submissions, and return to the start. Your customized Host Texts and Checklist will be preserved.',
                confirmLabel: 'Reset Game',
                isDanger: true,
                run: resetGame,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.16em] bg-[#5C1A1A] border border-red-400/40 text-[#F5ECD7] hover:bg-[#7A2323] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.2} />
            <span>Reset Entire Game</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPinEntry('');
              setPinError('');
              setShowPinEntry(false);
              setHostVerifiedStored(roomId, false);
              setHostVerified(false);
            }}
            className="px-4 py-2 text-xs uppercase tracking-[0.16em] border border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#11281E]"
          >
            Lock Host Desk View
          </button>
        </div>
      </div>

      {/* Live Multi-User Table Session Bar */}
      <div className="no-print archival-card p-4 sm:p-5 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2">
            {syncStatus === 'live' ? (
              <Wifi className="w-4 h-4 text-emerald-300" strokeWidth={1.3} />
            ) : (
              <WifiOff className="w-4 h-4 text-amber-300" strokeWidth={1.3} />
            )}
            <span className="text-xs uppercase tracking-[0.16em] text-[#F2E4C4] font-medium">
              {syncStatus === 'live'
                ? 'Live Table Sync Active'
                : syncStatus === 'connecting'
                  ? 'Connecting to Table...'
                  : 'Reconnecting...'}
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs text-[#DFCA9B] tabular-nums">
            <Users className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.2} />
            <span>
              {connectedDevicesCount} {connectedDevicesCount === 1 ? 'device' : 'devices'} at table
            </span>
          </div>

          <span className="text-xs text-[#BFB49C]">
            Table Code: <span className="font-mono text-[#F2E4C4]">{roomId}</span>
          </span>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] border ${
              isAppOnly
                ? 'border-[#C9A86A]/55 bg-[#163326] text-[#DFCA9B]'
                : 'border-[#C9A86A]/30 bg-[#07130E] text-[#BFB49C]'
            }`}
          >
            {isAppOnly ? (
              <>
                <Smartphone className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.25} />
                <span>Mode: App-Only (No Host)</span>
              </>
            ) : (
              <>
                <KeyRound className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.25} />
                <span>
                  Mode: With Game Master
                  {state.hostName?.trim() ? ` · HOST ${state.hostName.trim()}` : ''}
                </span>
              </>
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleApplyRoom} className="flex items-center gap-1.5">
            <input
              type="text"
              aria-label="Table room code"
              value={roomDraft}
              onChange={(e) => setRoomDraft(e.target.value.toUpperCase())}
              placeholder="ARCHIVE-TABLE"
              className="w-36 bg-[#07130E] border border-[#C9A86A]/30 px-2.5 py-1.5 text-xs font-mono text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E]"
            >
              Switch Table
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              void refreshSavedRooms();
              setTableManagerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/45 bg-[#11281E] text-[#DFCA9B] text-[11px] uppercase tracking-[0.14em] hover:bg-[#163326] transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
            <span>Table Codes ({savedRooms.length})</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('archivist-private-desk')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/45 bg-[#11281E] text-[#DFCA9B] text-[11px] uppercase tracking-[0.14em] hover:bg-[#163326] transition-colors"
          >
            <ScrollText className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
            <span>Private Desk</span>
          </button>

          <button
            type="button"
            onClick={handleCopyInviteLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] transition-colors"
          >
            {linkCopied ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Invite Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Copy Player Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isCurrentRoomDeleted && (
        <div className="no-print mb-6 border border-[#C9A86A]/55 bg-[#163326]/90 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[#F2E4C4] leading-relaxed">
            Table code <strong className="font-mono text-[#DFCA9B]">{roomId}</strong> has been
            permanently deleted from the server. Switch to another saved table or enter a new Table
            Code above when ready.
          </div>
          <button
            type="button"
            onClick={() => {
              void refreshSavedRooms();
              setTableManagerOpen(true);
            }}
            className="px-3.5 py-1.5 border border-[#C9A86A] text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#091711] shrink-0"
          >
            Manage Table Codes
          </button>
        </div>
      )}

      {/* Same-WiFi LAN & QR Table Share */}
      <div className="no-print mb-6">
        <WifiShareBlock compact />
      </div>

      {/* Host Navigation Tabs */}
      <div className="no-print flex flex-wrap items-center gap-2 mb-8">
        {(
          [
            { id: 'chapter1', label: 'Chapter I: Four Stories' },
            { id: 'chapter2', label: 'Chapter II: Witnesses' },
            { id: 'chapter3', label: 'Chapter III: Six-Word' },
            { id: 'chapter4', label: 'Chapter IV: Final Cipher' },
            { id: 'investigators', label: 'Players & Ledgers' },
            { id: 'controls', label: 'Chapters & Flow' },
            { id: 'courses', label: 'Courses & Photos' },
            { id: 'schedule', label: 'Schedule & Checklist' },
            { id: 'solution', label: 'Full Solution' },
            { id: 'texts', label: 'Edit Archive Texts' },
            { id: 'archivist', label: 'Archivist & Owl' },
            { id: 'reading-room', label: 'Secret Reading Room' },
            { id: 'timeline', label: 'Living Timeline' },
            { id: 'connections-wall', label: 'Connections Wall' },
            { id: 'daily-gazette', label: 'Archive Gazette' },
            { id: 'personal-archive', label: 'Personal Archive' },
            { id: 'unclaimed-secrets', label: 'Secrets Cabinet' },
            { id: 'previous-cases', label: 'Previous Cases' },
            { id: 'story-setup', label: 'Story Setup (8-Book)' },
          ] as { id: HostTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                : 'border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB: HOST-ONLY 8-STORY EXPANSION SETUP */}
      {activeTab === 'story-setup' && (
        <StoryExpansionSetupPanel onOpenAnalogueGuide={() => setActiveTab('schedule')} />
      )}

      {/* TAB: ARCHIVIST & OWL ENHANCEMENTS */}
      {activeTab === 'archivist' && <ArchivistHostPanel />}

      {/* TAB: THE SECRET READING ROOM */}
      {activeTab === 'reading-room' && <SecretReadingRoomHostPanel />}

      {/* TAB: THE ARCHIVE'S LIVING TIMELINE (HOST CHRONOLOGY) */}
      {activeTab === 'timeline' && <LivingTimelineHostPanel />}

      {/* TAB: THE CONNECTIONS WALL (HOST OVERSIGHT & CONTROLS) */}
      {activeTab === 'connections-wall' && <ConnectionsWallHostPanel />}

      {/* TAB: THE DAILY ARCHIVE GAZETTE (HOST PRESSROOM & EDITIONS) */}
      {activeTab === 'daily-gazette' && <DailyGazetteHostPanel />}

      {/* TAB: THE INVESTIGATORS' PERSONAL ARCHIVE (DOSSIER REVIEW, SAVE & PRINT) */}
      {activeTab === 'personal-archive' && <PersonalArchiveHostPanel />}

      {/* TAB: THE CABINET OF UNCLAIMED SECRETS (HOST DRAWER & REVEAL GATES) */}
      {activeTab === 'unclaimed-secrets' && <CabinetOfSecretsHostPanel />}

      {/* TAB: THE ARCHIVE OF PREVIOUS CASES (PERMANENT HOST-ONLY COLLECTION) */}
      {activeTab === 'previous-cases' && <PreviousCasesHostPanel />}

      {/* TAB: CHAPTER I HOST CONTROL PANEL */}
      {activeTab === 'chapter1' &&
        (() => {
          const orderedProfiles = Object.values(state.guestProfiles || {}).sort(
            (a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.guestId.localeCompare(b.guestId)
          );
          const isThreePlayerMode = orderedProfiles.length === 3;
          const displayedEnvelopes = isThreePlayerMode
            ? state.chapter1Envelopes.slice(0, 3)
            : state.chapter1Envelopes;
          const startedGuestsCount = orderedProfiles.filter((g) =>
            Boolean(state.chapter1StartedByGuest?.[g.guestId])
          ).length;

          return (
            <div className="space-y-8">
              <section className="archival-folio p-6 sm:p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#C9A86A]/20">
                  <div>
                    <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                      Chapter I Status &amp; Flow Control
                    </h2>
                    <p className="text-xs text-[#BFB49C] mt-1">
                      Current Stage:{' '}
                      <span className="uppercase font-mono text-[#DFCA9B]">
                        {state.chapter1Stage}
                      </span>{' '}
                      · Chapter Access:{' '}
                      <span className="text-[#DFCA9B]">
                        {state.unlockedChapters['four-stories'] ? 'Open' : 'Closed'}
                      </span>
                      {isThreePlayerMode && ' · 3-Player Adaptive Mode (3 Envelopes)'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAction({
                          title: state.unlockedChapters['four-stories']
                            ? 'Close Chapter I?'
                            : 'Open Chapter I?',
                          description: state.unlockedChapters['four-stories']
                            ? 'Guests will see Chapter I as locked until you reopen it.'
                            : 'Guests will gain access to Chapter I: The Four Stories.',
                          confirmLabel: state.unlockedChapters['four-stories']
                            ? 'Close Chapter I'
                            : 'Open Chapter I',
                          run: () =>
                            setChapterUnlocked(
                              'four-stories',
                              !state.unlockedChapters['four-stories']
                            ),
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.15em] border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E]"
                    >
                      {state.unlockedChapters['four-stories'] ? (
                        <>
                          <Lock className="w-3.5 h-3.5" strokeWidth={1.15} />
                          <span>Close Chapter I</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5" strokeWidth={1.15} />
                          <span>Open Chapter I</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setPendingAction({
                          title: 'Reset Chapter I?',
                          description:
                            'Resets all envelope statuses, guest selections, group notes, book reveal, and Chapter I completion.',
                          confirmLabel: 'Reset Chapter I',
                          isDanger: true,
                          run: resetChapter1,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.15em] border border-red-400/40 text-red-200 hover:bg-[#5C1A1A]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.15} />
                      <span>Reset Chapter I</span>
                    </button>
                  </div>
                </div>

                {/* Chapter I Intro Investigation Readiness Gate */}
                <div className="archival-card p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] font-semibold">
                        Investigation Start Gate
                      </span>
                      <span className="font-mono text-xs text-[#DFCA9B]">
                        {state.chapter1Stage !== 'intro'
                          ? 'Investigation Active'
                          : orderedProfiles.length > 0
                            ? `${startedGuestsCount}/${orderedProfiles.length} Clicked Begin`
                            : 'Awaiting Table Entry'}
                      </span>
                    </div>
                    {orderedProfiles.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {orderedProfiles.map((g) => {
                          const started =
                            state.chapter1Stage !== 'intro' ||
                            Boolean(state.chapter1StartedByGuest?.[g.guestId]);
                          return (
                            <span
                              key={g.guestId}
                              className={`px-2 py-0.5 text-[10px] border ${
                                started
                                  ? 'border-emerald-400/45 bg-emerald-950/30 text-emerald-200'
                                  : 'border-[#C9A86A]/25 text-[#BFB49C]'
                              }`}
                            >
                              {g.name}: {started ? 'Ready' : 'Waiting'}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {state.chapter1Stage === 'intro' && (
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAction({
                          title: 'Force Start Chapter I Investigation?',
                          description:
                            'Overrides the readiness gate and immediately opens the Investigation Board and Envelopes for all players.',
                          confirmLabel: 'Force Start Chapter I',
                          run: () => beginChapter1Investigation(true),
                        })
                      }
                      className="px-4 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] shrink-0"
                    >
                      Force Start Chapter I
                    </button>
                  )}
                </div>

                {state.chapter1Stage === 'submitted' && (
                  <div className="mb-6 border border-[#C9A86A] bg-[#13291F] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className="w-5 h-5 text-[#C9A86A] shrink-0 mt-0.5"
                        strokeWidth={1.3}
                      />
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-[#C9A86A] font-semibold">
                          Player Submission Awaiting Host Review
                        </p>
                        <p className="text-xs sm:text-sm text-[#EDE3CE]/90 mt-1">
                          An investigator submitted answers that did not auto-match (possible typo or
                          alternate wording). Inspect entries below and click{' '}
                          <strong className="text-[#DFCA9B]">Approve (Correct)</strong> or{' '}
                          <strong className="text-[#DFCA9B]">Reject (Incorrect)</strong>.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="archival-card p-5">
                    <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#C9A86A]/20">
                      <h3 className="text-lg font-display font-semibold text-[#F2E4C4]">
                        Unidentified Works Submissions
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowChapter1Key((p) => !p)}
                        className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#C9A86A] hover:text-[#DFCA9B]"
                      >
                        {showChapter1Key ? (
                          <EyeOff className="w-3.5 h-3.5" strokeWidth={1.15} />
                        ) : (
                          <Eye className="w-3.5 h-3.5" strokeWidth={1.15} />
                        )}
                        <span>{showChapter1Key ? 'Hide Key' : 'Show Key'}</span>
                      </button>
                    </div>

                    {orderedProfiles.length > 0 && (
                      <div className="mb-4">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#BFB49C] mb-2">
                          Inspecting Individual Entries For:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {orderedProfiles.map((guest) => {
                            const activeId =
                              inspectedCh1GuestId &&
                              orderedProfiles.some((p) => p.guestId === inspectedCh1GuestId)
                                ? inspectedCh1GuestId
                                : orderedProfiles[0].guestId;
                            const isActive = guest.guestId === activeId;
                            return (
                              <button
                                key={guest.guestId}
                                type="button"
                                onClick={() => setInspectedCh1GuestId(guest.guestId)}
                                className={`px-2.5 py-1 text-[11px] border transition-colors ${
                                  isActive
                                    ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4] font-semibold'
                                    : 'border-[#C9A86A]/25 bg-[#07130E] text-[#BFB49C] hover:border-[#C9A86A]/55'
                                }`}
                              >
                                {guest.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {(() => {
                      const activeCh1GuestId =
                        inspectedCh1GuestId &&
                        orderedProfiles.some((p) => p.guestId === inspectedCh1GuestId)
                          ? inspectedCh1GuestId
                          : orderedProfiles[0]?.guestId || '';
                      const activeCh1Guest =
                        orderedProfiles.find((p) => p.guestId === activeCh1GuestId) || null;
                      const inspectedSelections = activeCh1GuestId
                        ? state.chapter1SelectionsByGuest?.[activeCh1GuestId] || {}
                        : {};
                      const inspectedNotes = activeCh1GuestId
                        ? state.chapter1NotesByGuest?.[activeCh1GuestId] || {}
                        : {};
                      const selectionsMatchKey = activeCh1GuestId
                        ? checkChapter1MatchesKey(activeCh1GuestId)
                        : false;

                      const matchCounts: Record<string, number> = {};
                      resolved.unknownWorks.forEach((w) => {
                        const m = resolved.matchChapter1Title(inspectedSelections[w.id] || '');
                        if (m) matchCounts[m] = (matchCounts[m] || 0) + 1;
                      });

                      return (
                        <>
                          <div className="space-y-3 mb-5">
                            {orderedProfiles.length === 0 ? (
                              <p className="text-xs text-[#BFB49C]/80 italic border border-[#C9A86A]/15 bg-[#07130E] px-3.5 py-3">
                                No investigators have joined yet. Each player’s entries remain
                                private to them and appear here per investigator once they join.
                              </p>
                            ) : (
                              resolved.unknownWorks.map((work) => {
                                const rawEntry = inspectedSelections[work.id] || '';
                                const rawNote = inspectedNotes[work.id] || '';
                                const matchedCanonical = resolved.matchChapter1Title(rawEntry);
                                const matchedKeyEntry = matchedCanonical
                                  ? resolved.chapter1AnswerKey.find(
                                      (k) => k.correctTitle === matchedCanonical
                                    )
                                  : undefined;
                                const isDuplicate = Boolean(
                                  matchedCanonical && (matchCounts[matchedCanonical] || 0) > 1
                                );

                                return (
                                  <div
                                    key={work.id}
                                    className="border border-[#C9A86A]/20 bg-[#07130E] px-3.5 py-2.5"
                                  >
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                      <span className="font-mono text-[#C9A86A]">{work.heading}</span>
                                      {showChapter1Key && (
                                        <span
                                          className={`text-[11px] font-medium ${
                                            matchedKeyEntry && !isDuplicate
                                              ? 'text-emerald-300'
                                              : 'text-amber-300/90'
                                          }`}
                                        >
                                          {matchedKeyEntry
                                            ? isDuplicate
                                              ? `Duplicate · ${matchedKeyEntry.correctTitle}`
                                              : `Matches ${matchedKeyEntry.correctTitle}`
                                            : 'Unmatched'}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-sm text-[#F2E4C4] mt-1">
                                      {activeCh1Guest ? `${activeCh1Guest.name}’s Entry:` : 'Entry:'}{' '}
                                      <span className="font-medium">
                                        {rawEntry.trim() ? rawEntry : '— Not entered —'}
                                      </span>
                                    </p>
                                    {rawNote.trim() && (
                                      <p className="text-xs text-[#BFB49C]/85 mt-1 italic">
                                        Notes: {rawNote}
                                      </p>
                                    )}
                                    {showChapter1Key && matchedKeyEntry && (
                                      <p className="text-xs text-[#BFB49C] mt-0.5">
                                        Revealed Symbol: {matchedKeyEntry.symbolLabel} ·{' '}
                                        {matchedKeyEntry.author}
                                      </p>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>

                          {showChapter1Key && (
                            <div className="border border-[#C9A86A]/20 bg-[#07130E]/70 px-3.5 py-3 mb-4">
                              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-2">
                                Target Works Key (Any Order Accepted)
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                                {resolved.chapter1AnswerKey.map((entry) => {
                                  const found = Object.values(inspectedSelections).some(
                                    (val) =>
                                      resolved.matchChapter1Title(val || '') === entry.correctTitle
                                  );
                                  return (
                                    <div
                                      key={entry.workId}
                                      className={`flex items-center gap-1.5 ${
                                        found ? 'text-emerald-300' : 'text-[#BFB49C]'
                                      }`}
                                    >
                                      <span>{found ? '✓' : '○'}</span>
                                      <span className="truncate">
                                        {entry.correctTitle} ({entry.symbolLabel})
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Per-Player Unidentified Works Verification */}
                          {orderedProfiles.length > 0 && (
                            <div className="border border-[#C9A86A]/25 bg-[#07130E]/85 p-3.5 mb-4 space-y-2.5">
                              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                                Individual Investigator Verification (
                                {
                                  orderedProfiles.filter(
                                    (g) => state.chapter1ReviewStatusByGuest?.[g.guestId] === 'correct'
                                  ).length
                                }
                                /{orderedProfiles.length} Verified)
                              </p>
                              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                                {orderedProfiles.map((guest) => {
                                  const guestSel =
                                    state.chapter1SelectionsByGuest?.[guest.guestId] || {};
                                  const guestStatus =
                                    state.chapter1ReviewStatusByGuest?.[guest.guestId] || 'none';
                                  const worksPreview = resolved.unknownWorks.map(
                                    (w) => guestSel[w.id]?.trim() || '—'
                                  ).join(' · ');

                                  return (
                                    <div
                                      key={guest.guestId}
                                      className="border border-[#C9A86A]/20 bg-[#091711] px-3 py-2 text-xs space-y-1.5"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="font-medium text-[#F2E4C4] truncate">
                                          {guest.name}
                                        </span>
                                        <span
                                          className={`px-2 py-0.5 border text-[10px] uppercase tracking-[0.12em] shrink-0 ${
                                            guestStatus === 'correct'
                                              ? 'border-emerald-400/50 text-emerald-300'
                                              : guestStatus === 'incorrect'
                                                ? 'border-red-400/50 text-red-200'
                                                : 'border-[#C9A86A]/25 text-[#BFB49C]'
                                          }`}
                                        >
                                          {guestStatus === 'correct'
                                            ? 'Verified'
                                            : guestStatus === 'incorrect'
                                              ? 'Retry'
                                              : 'Pending'}
                                        </span>
                                      </div>
                                      <p className="text-[11px] text-[#BFB49C] truncate">
                                        {worksPreview}
                                      </p>
                                      <div className="flex items-center gap-2 pt-0.5">
                                        <button
                                          type="button"
                                          onClick={() => hostApproveChapter1(guest.guestId)}
                                          className="px-2.5 py-1 bg-[#C9A86A] text-[#091711] text-[10px] uppercase tracking-[0.12em] font-semibold hover:bg-[#DFCA9B]"
                                        >
                                          Approve
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => hostRejectChapter1(guest.guestId)}
                                          className="px-2.5 py-1 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-[10px] uppercase tracking-[0.12em]"
                                        >
                                          Reject
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          <p className="text-xs text-[#BFB49C] mb-4">
                            Automated Key Check
                            {activeCh1Guest ? ` (${activeCh1Guest.name})` : ''}:{' '}
                            <span
                              className={selectionsMatchKey ? 'text-emerald-300' : 'text-amber-300'}
                            >
                              {selectionsMatchKey
                                ? 'All 4 target works identified.'
                                : 'Not all 4 target works identified yet.'}
                            </span>
                          </p>
                        </>
                      );
                    })()}

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            title: 'Approve All Investigators?',
                            description:
                              'Marks all investigators Correct and displays "THE COLLECTION HAS BEEN RESTORED." to the table.',
                            confirmLabel: 'Approve All',
                            run: () => hostApproveChapter1(),
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B]"
                      >
                        <CheckCircle2 className="w-4 h-4" strokeWidth={1.2} />
                        <span>Approve All (Correct)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            title: 'Reject Submission?',
                            description:
                              'Returns guests to the Investigation Board with the message: "The Archive remains unconvinced. Reconsider the evidence."',
                            confirmLabel: 'Reject Submission',
                            run: () => hostRejectChapter1(),
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-red-400/45 text-red-200 hover:bg-[#5C1A1A] text-xs uppercase tracking-[0.15em]"
                      >
                        <XCircle className="w-4 h-4" strokeWidth={1.2} />
                        <span>Reject (Incorrect)</span>
                      </button>
                    </div>
                  </div>

                  <div className="archival-card p-5 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-display font-semibold text-[#F2E4C4] pb-3 mb-4 border-b border-[#C9A86A]/20">
                        Physical Book Reveal &amp; Completion
                      </h3>
                      <p className="text-xs text-[#BFB49C] leading-relaxed mb-5">
                        After approving the table’s submissions and announcing the restoration,
                        unlock the <strong className="text-[#DFCA9B]">THE FOUR VOLUMES</strong>{' '}
                        screen so players can unwrap the physical books.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <button
                        type="button"
                        disabled={state.chapter1BookRevealUnlocked}
                        onClick={() =>
                          setPendingAction({
                            title: 'Unlock Physical Book Reveal?',
                            description:
                              'Displays THE FOUR VOLUMES and the four archival book covers on the guest screen.',
                            confirmLabel: 'Unlock Book Reveal',
                            run: hostUnlockChapter1BookReveal,
                          })
                        }
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] disabled:opacity-45"
                      >
                        <BookOpen className="w-4 h-4" strokeWidth={1.2} />
                        <span>
                          {state.chapter1BookRevealUnlocked
                            ? 'Physical Book Reveal Unlocked'
                            : 'Unlock Physical Book Reveal'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={state.milestones.chapter1Completed}
                        onClick={() =>
                          setPendingAction({
                            title: 'Mark Chapter I Completed?',
                            description:
                              'Marks Chapter I as completed and returns guests to the Main Archive view with Chapter II still sealed.',
                            confirmLabel: 'Mark Chapter I Complete',
                            run: completeChapter1VolumesFound,
                          })
                        }
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 border border-[#C9A86A]/45 text-[#DFCA9B] hover:bg-[#11281E] text-xs uppercase tracking-[0.16em] disabled:opacity-45"
                      >
                        <CheckCircle2 className="w-4 h-4" strokeWidth={1.2} />
                        <span>
                          {state.milestones.chapter1Completed
                            ? 'Chapter I Completed'
                            : 'Mark Chapter I as Completed'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <section className="archival-folio p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b border-[#C9A86A]/20">
                  <div>
                    <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                      {isThreePlayerMode
                        ? 'The Three Envelopes (3-Player Adaptive Mode)'
                        : 'The Six Envelopes (Host Control)'}
                    </h2>
                    <p className="text-xs text-[#BFB49C] mt-1">
                      {isThreePlayerMode
                        ? 'With 3 investigators at the table, only 3 envelopes (8 clues each) are active so every player receives one envelope.'
                        : 'Mark each envelope as opened as guests unseal their physical packets, and optionally add table reference notes.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      displayedEnvelopes.forEach((env) => {
                        if (env.status === 'not-opened') setEnvelopeStatus(env.id, 'opened', true);
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A86A]/40 text-xs uppercase tracking-[0.15em] text-[#DFCA9B] hover:bg-[#11281E] self-start sm:self-auto"
                  >
                    <MailOpen className="w-3.5 h-3.5" strokeWidth={1.15} />
                    <span>Mark All Opened</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {displayedEnvelopes.map((env) => {
                    const owner = state.chapter1EnvelopeOwners?.[env.id];
                    const isShared = Boolean(state.chapter1EnvelopeShared?.[env.id]);
                    return (
                      <div key={env.id} className="archival-card p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="font-display text-lg font-semibold text-[#F2E4C4]">
                              {env.label}
                            </span>
                            {owner && (
                              <p className="text-[10px] font-mono text-[#DFCA9B]">
                                Opened by {owner.guestName} · {isShared ? 'Shared' : 'Private'}
                              </p>
                            )}
                          </div>
                          <select
                            aria-label={`Status for ${env.label}`}
                            value={env.status}
                            onChange={(e) =>
                              setEnvelopeStatus(env.id, e.target.value as EnvelopeStatus, true)
                            }
                            className="bg-[#07130E] border border-[#C9A86A]/35 px-2.5 py-1 text-xs text-[#DFCA9B] focus:outline-none focus:border-[#C9A86A]"
                          >
                            <option value="not-opened">Not yet opened</option>
                            <option value="opened">Opened</option>
                            <option value="discussed">Clues discussed</option>
                          </select>
                        </div>

                        {env.status !== 'not-opened' && (
                          <button
                            type="button"
                            onClick={() => setChapter1EnvelopeShared(env.id, !isShared, true)}
                            className={`w-full px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                              isShared
                                ? 'border-emerald-500/45 bg-emerald-950/35 text-emerald-200 hover:bg-emerald-950/60'
                                : 'border-[#C9A86A]/35 text-[#BFB49C] hover:bg-[#11281E]'
                            }`}
                          >
                            {isShared ? 'Deck Shared with Table (Click to Lock)' : 'Deck Private (Host Override: Share)'}
                          </button>
                        )}

                        <div>
                          <label
                            htmlFor={`env-note-${env.id}`}
                            className="block text-[10px] uppercase tracking-[0.16em] text-[#BFB49C]/80 mb-1"
                          >
                            Optional Clue Text / Host Note
                          </label>
                          <input
                            id={`env-note-${env.id}`}
                            type="text"
                            value={env.hostNote || ''}
                            onChange={(e) => setEnvelopeHostNote(env.id, e.target.value)}
                            placeholder="Optional clue note for this envelope..."
                            className="w-full bg-[#07130E] border border-[#C9A86A]/20 px-3 py-1.5 text-xs text-[#EDE3CE] placeholder:text-[#BFB49C]/35 focus:outline-none focus:border-[#C9A86A]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          );
        })()}

      {/* TAB: CHAPTER II HOST CONTROL PANEL */}
      {activeTab === 'chapter2' && <Chapter2HostPanel onRequestConfirm={setPendingAction} />}

      {/* TAB: CHAPTER III HOST CONTROL PANEL */}
      {activeTab === 'chapter3' && <Chapter3HostPanel onRequestConfirm={setPendingAction} />}

      {/* TAB: CHAPTER IV HOST CONTROL PANEL */}
      {activeTab === 'chapter4' && <Chapter4HostPanel onRequestConfirm={setPendingAction} />}

      {/* TAB: ALL CHAPTERS & FLOW */}
      {activeTab === 'controls' && (
        <div className="space-y-8">
          <section className="archival-folio p-6 sm:p-8">
            <h2 className="text-2xl font-display font-semibold text-[#F2E4C4] mb-1.5">
              Play Format &amp; Game Master Mode
            </h2>
            <p className="text-xs text-[#BFB49C] mb-5 leading-relaxed">
              Choose whether this table runs with a live Game Master managing physical props and
              chapter seals, or completely inside the app with automatic progression. Switching to
              App-Only immediately unblocks any completed chapter gates and syncs live to all
              connected devices.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPlayMode('host-analogue')}
                className={`p-4 border text-left transition-colors ${
                  !isAppOnly
                    ? 'border-[#C9A86A] bg-[#163326]'
                    : 'border-[#C9A86A]/25 bg-[#07130E]/75 hover:border-[#C9A86A]/55'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#DFCA9B] font-semibold">
                    <KeyRound className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.25} />
                    <span>With Game Master</span>
                  </span>
                  {!isAppOnly && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#BFB49C] leading-relaxed">
                  Analogue envelopes, physical volumes, Host Desk approvals, verbal witness
                  follow-ups, and optional dinner course pacing.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPlayMode('digital-hostless')}
                className={`p-4 border text-left transition-colors ${
                  isAppOnly
                    ? 'border-[#C9A86A] bg-[#163326]'
                    : 'border-[#C9A86A]/25 bg-[#07130E]/75 hover:border-[#C9A86A]/55'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#DFCA9B] font-semibold">
                    <Smartphone className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.25} />
                    <span>App-Only (No Host)</span>
                  </span>
                  {isAppOnly && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#BFB49C] leading-relaxed">
                  Fully playable on phones &amp; tablets with auto-unlocked chapters, digital witness
                  &amp; Archive feedback, Reference Codex cues, and skippable courses.
                </p>
              </button>
            </div>

            {!isAppOnly && (
              <div className="mt-5 pt-5 border-t border-[#C9A86A]/20 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="flex-1 max-w-md">
                  <label
                    htmlFor="host-name-controls-input"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1.5"
                  >
                    Host Name (Displayed to Players as HOST ...)
                  </label>
                  <input
                    id="host-name-controls-input"
                    type="text"
                    value={state.hostName || ''}
                    onChange={(e) => setHostName(e.target.value)}
                    maxLength={40}
                    placeholder="Enter Host Name (e.g. Eleanor)..."
                    className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3.5 py-2 text-sm text-[#F2E4C4] placeholder:text-[#BFB49C]/45 focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div className="border border-[#C9A86A]/30 bg-[#07130E] px-3.5 py-2 text-xs text-[#DFCA9B]">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#BFB49C] block mb-0.5">
                    Approval Stamp Preview
                  </span>
                  <span className="font-mono uppercase tracking-[0.12em]">
                    {state.hostName?.trim()
                      ? `Approved by HOST ${state.hostName.trim()}`
                      : 'Approved by the Archive'}
                  </span>
                </div>
              </div>
            )}
          </section>

          <section className="archival-folio p-6 sm:p-8">
            <h2 className="text-2xl font-display font-semibold text-[#F2E4C4] mb-1.5">
              Chapter Access &amp; Evening Milestones
            </h2>
            <p className="text-xs text-[#BFB49C] mb-6">
              {isAppOnly
                ? 'App-Only Mode automatically unseals each chapter upon completion. You may still override locks or milestones manually below.'
                : 'All chapters unlock manually only. Every toggle requires confirmation to prevent accidental reveals.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {NAV_ITEMS.map((item) => {
                const chapterId = item.id as ChapterId;
                const isUnlocked = state.unlockedChapters[chapterId];
                const isPrologue = chapterId === 'prologue';

                return (
                  <div key={chapterId} className="archival-card p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-[#F2E4C4] font-medium">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-[#BFB49C] mt-0.5">
                        {isUnlocked ? 'Accessible to Guests' : 'Sealed'}
                      </p>
                    </div>

                    {isPrologue ? (
                      <span className="text-[11px] uppercase tracking-[0.14em] text-[#C9A86A]/80">
                        Always Open
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            title: `${isUnlocked ? 'Lock' : 'Unlock'} ${item.label}?`,
                            description: isUnlocked
                              ? `Guests will no longer be able to view ${item.label} until you unseal it again.`
                              : `Guests will gain immediate access to ${item.label}.`,
                            confirmLabel: isUnlocked ? 'Lock Chapter' : 'Unlock Chapter',
                            run: () => setChapterUnlocked(chapterId, !isUnlocked),
                          })
                        }
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                          isUnlocked
                            ? 'border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#11281E]'
                            : 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold hover:bg-[#DFCA9B]'
                        }`}
                      >
                        {isUnlocked ? (
                          <>
                            <Lock className="w-3.5 h-3.5" strokeWidth={1.15} />
                            <span>Lock</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3.5 h-3.5" strokeWidth={1.15} />
                            <span>Unlock</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-[#C9A86A]/20">
              {(
                [
                  {
                    key: 'disappearanceCompleted',
                    label: '17:30 · The Incident',
                    grade: '',
                  },
                  {
                    key: 'starterServed',
                    label: '19:00 · First Course: Chapter One — A Garden of Secrets',
                    grade: state.courseGrades.starter,
                  },
                  {
                    key: 'risottoServed',
                    label: '20:45 · Second Course: Chapter Two — Autumn Whispers',
                    grade: state.courseGrades.risotto,
                  },
                  {
                    key: 'chapter3Completed',
                    label: '21:45 · Chapter III Complete',
                    grade: '',
                  },
                  {
                    key: 'dessertServed',
                    label: '22:15 · Final Course: Chapter Three — Veiled Treasure',
                    grade: state.courseGrades.dessert,
                  },
                  {
                    key: 'chapter4Completed',
                    label: '22:45 · Chapter IV Complete',
                    grade: '',
                  },
                ] as const
              ).map((m) => {
                const checked = state.milestones[m.key];
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => toggleMilestone(m.key)}
                    className="archival-card p-4 flex items-center justify-between text-left hover:border-[#C9A86A]/55"
                  >
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-[#F2E4C4]">
                        {m.label}
                      </p>
                      <p className="text-[11px] text-[#BFB49C] mt-0.5">
                        {checked
                          ? m.grade
                            ? `Confirmed · Table Grade: ${formatCourseGradeDisplay(m.grade)} / Ten`
                            : 'Marked Completed'
                          : 'Awaiting Confirmation'}
                      </p>
                    </div>
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.15} />
                    ) : (
                      <Square className="w-4 h-4 text-[#BFB49C]/60" strokeWidth={1.15} />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* THE INVESTIGATORS' ARCHIVE CONTROLS */}
          <section className="archival-folio p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-1.5">
              <BookMarked className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.2} />
              <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                The Investigators’ Archive Controls
              </h2>
            </div>
            <p className="text-xs text-[#BFB49C] mb-6">
              Control which chronological discoveries appear in the guests’ cumulative ledger, hide
              individual entries without erasing progress, or reset an entry’s discovery status.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {getInvestigatorsArchiveEntries(state).map((entry) => {
                const isHidden = state.hiddenDiscoveryIds.includes(entry.id);
                return (
                  <div
                    key={entry.id}
                    className="archival-card p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                          {entry.stageCode}
                        </p>
                        <p className="font-display text-lg font-semibold text-[#F2E4C4]">
                          {entry.title}
                        </p>
                        <p className="text-[11px] text-[#BFB49C] mt-0.5">
                          {isHidden
                            ? 'Hidden from guests by Host'
                            : entry.unlocked
                              ? 'Unsealed in Investigators’ Archive'
                              : 'Locked — Pending table progression'}
                        </p>
                      </div>

                      <span
                        className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] border shrink-0 ${
                          isHidden
                            ? 'border-amber-400/45 text-amber-200'
                            : entry.unlocked
                              ? 'border-emerald-400/45 text-emerald-300'
                              : 'border-[#C9A86A]/25 text-[#BFB49C]/75'
                        }`}
                      >
                        {isHidden ? 'Hidden' : entry.unlocked ? 'Visible' : 'Sealed'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#C9A86A]/15">
                      <button
                        type="button"
                        onClick={() => toggleHideDiscoveryEntry(entry.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E]"
                      >
                        {isHidden ? (
                          <>
                            <Eye className="w-3.5 h-3.5" strokeWidth={1.2} />
                            <span>Show on Archive</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" strokeWidth={1.2} />
                            <span>Hide from Guests</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            title: `Reset ${entry.stageCode} Discovery?`,
                            description: `Resets the completion and discovery status for ${entry.stageCode} (${entry.title}) so the table can re-complete or re-reveal it.`,
                            confirmLabel: 'Reset Entry',
                            isDanger: true,
                            run: () => resetDiscoveryEntry(entry.id),
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-400/35 text-[11px] uppercase tracking-[0.14em] text-red-200 hover:bg-[#5C1A1A]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.2} />
                        <span>Reset Entry</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="archival-folio p-6">
              <h2 className="text-xl font-display font-semibold text-[#F2E4C4] mb-1">
                Final Cipher Override
              </h2>
              <p className="text-xs text-[#BFB49C] mb-4">
                Use only if the table is stuck and you wish to reveal the Final Cipher answer directly.
              </p>
              <button
                type="button"
                disabled={state.finalCipherSolved}
                onClick={() =>
                  setPendingAction({
                    title: 'Reveal Final Cipher Answer?',
                    description: `This will sort the four books chronologically and reveal ${
                      resolved.isClassicPreset
                        ? 'LOOK BEHIND THE CLOCK.'
                        : resolved.chapter4FinalMessageTarget
                    }`,
                    confirmLabel: 'Reveal Answer',
                    run: solveFinalCipherByHost,
                  })
                }
                className="w-full flex items-center justify-between px-4 py-3 archival-card text-xs uppercase tracking-[0.15em] text-[#DFCA9B] hover:border-[#C9A86A] disabled:opacity-45"
              >
                <span>
                  Final Cipher (
                  {resolved.isClassicPreset
                    ? 'LOOK BEHIND THE CLOCK'
                    : resolved.chapter4FinalMessageTarget}
                  )
                </span>
                <span>{state.finalCipherSolved ? 'Solved' : 'Reveal Answer'}</span>
              </button>
            </section>

            <section className="archival-folio p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-display font-semibold text-[#F2E4C4] mb-1">
                  Host Guard &amp; Reset
                </h2>
                <p className="text-xs text-[#BFB49C] mb-4">
                  A password is always required to open the Host Desk on a shared device.
                </p>

                <div className="archival-card p-4 mb-5 space-y-3">
                  <div className="flex items-center justify-between gap-3 text-sm text-[#EDE3CE]">
                    <span>Host Desk Password Protection</span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#C9A86A]">
                      <Lock className="w-3.5 h-3.5" strokeWidth={1.15} />
                      <span>Active</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#C9A86A]/15">
                    <div className="flex items-center gap-3">
                      <label htmlFor="set-host-pin" className="text-xs text-[#BFB49C]">
                        Password:
                      </label>
                      <input
                        id="set-host-pin"
                        type="text"
                        value={state.hostPin}
                        onChange={(e) => setHostPinSettings(true, e.target.value)}
                        onBlur={() => {
                          if (!state.hostPin.trim()) {
                            setHostPinSettings(true, 'TIME');
                          }
                        }}
                        className="w-32 bg-[#07130E] border border-[#C9A86A]/30 px-2.5 py-1 text-xs font-mono text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>
                    {state.hostPin.trim().toUpperCase() !== 'TIME' && (
                      <button
                        type="button"
                        onClick={() => setHostPinSettings(true, 'TIME')}
                        className="text-[11px] uppercase tracking-[0.14em] text-[#C9A86A] hover:text-[#F2E4C4]"
                      >
                        Reset to TIME
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setPendingAction({
                    title: 'Reset Entire Investigation?',
                    description:
                      'This will lock all chapters after Prologue, clear guest notes, reset Chapters I–IV, and return to the start. Your customized Host Texts and Checklist will be preserved.',
                    confirmLabel: 'Reset Game',
                    isDanger: true,
                    run: resetGame,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#5C1A1A] border border-red-400/40 text-[#F5ECD7] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#7A2323] transition-colors"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.2} />
                <span>Reset Entire Game</span>
              </button>
            </section>
          </div>

          {/* Saved Table Codes & Older Games Manager */}
          <section className="archival-folio p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[#C9A86A]/20">
              <div>
                <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                  Saved Table Codes &amp; Older Games ({savedRooms.length})
                </h2>
                <p className="text-xs text-[#BFB49C] mt-1">
                  Switch between saved dinner tables or permanently delete unused table codes from
                  the server and archive storage.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                {(() => {
                  const unusedOtherRooms = savedRooms.filter(
                    (r) =>
                      r.connectedCount === 0 &&
                      (r.roomId !== roomId || isCurrentRoomDeleted)
                  );
                  if (unusedOtherRooms.length === 0) return null;
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAction({
                          title: `Delete ${unusedOtherRooms.length} Unused Table ${unusedOtherRooms.length === 1 ? 'Code' : 'Codes'}?`,
                          description: `Permanently deletes ${unusedOtherRooms.map((r) => r.roomId).join(', ')} (0 online devices) from the server and local archive storage.`,
                          confirmLabel: `Delete ${unusedOtherRooms.length} Unused`,
                          isDanger: true,
                          run: () => {
                            const ids = unusedOtherRooms.map((r) => r.roomId);
                            const idSet = new Set(ids);
                            setSavedRooms((prev) => prev.filter((r) => !idSet.has(r.roomId)));
                            void deleteUnusedRooms(ids).then(() => void refreshSavedRooms());
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-red-400/45 text-xs uppercase tracking-[0.14em] text-red-200 hover:bg-[#5C1A1A] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.3} />
                      <span>Delete Unused ({unusedOtherRooms.length})</span>
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => void refreshSavedRooms()}
                  disabled={loadingRooms}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/40 text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loadingRooms ? 'animate-spin' : ''}`}
                    strokeWidth={1.3}
                  />
                  <span>{loadingRooms ? 'Refreshing...' : 'Refresh List'}</span>
                </button>
              </div>
            </div>

            {savedRooms.length === 0 ? (
              <p className="text-xs italic text-[#BFB49C]/75">
                No saved game codes found on the server yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {savedRooms.map((room) => {
                  const isCurrent = room.roomId === roomId && !isCurrentRoomDeleted;
                  const isUnused = room.connectedCount === 0;
                  return (
                    <div
                      key={room.roomId}
                      className={`archival-card p-4 flex flex-col justify-between gap-3 ${
                        isCurrent ? 'border-[#C9A86A]' : ''
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-semibold text-[#F2E4C4] truncate">
                            {room.roomId}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isUnused && !isCurrent && (
                              <span className="px-2 py-0.5 text-[9px] font-mono uppercase tracking-[0.12em] bg-[#07130E] border border-[#C9A86A]/30 text-[#BFB49C]">
                                Unused
                              </span>
                            )}
                            {isCurrent && (
                              <span className="px-2 py-0.5 text-[9px] font-mono uppercase tracking-[0.14em] bg-[#163326] border border-[#C9A86A]/60 text-[#DFCA9B]">
                                Active
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-[11px] font-mono text-[#BFB49C]">
                          {room.playerCount} {room.playerCount === 1 ? 'player' : 'players'} ·{' '}
                          {room.connectedCount} online ·{' '}
                          {room.playMode === 'digital-hostless' ? 'App-Only' : 'Game Master'}
                        </p>
                        {room.playerNames.length > 0 && (
                          <p className="text-xs text-[#DFCA9B]/90 truncate">
                            {room.playerNames.join(', ')}
                          </p>
                        )}
                        <p className="text-[10px] font-mono text-[#BFB49C]/70">
                          Updated{' '}
                          {new Date(room.updatedAt).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-[#C9A86A]/15">
                        <button
                          type="button"
                          disabled={isCurrent}
                          onClick={() => applyLockedTableSwitch(room.roomId)}
                          className="flex-1 px-3 py-1.5 border border-[#C9A86A]/40 text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-40"
                        >
                          {isCurrent ? 'Current Table' : 'Switch Table'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingAction({
                              title: `Delete Game Code "${room.roomId}"?`,
                              description: `Permanently deletes table ${room.roomId} (${room.playerCount} players) from the server, disconnects any devices on that code, and removes its saved progress.`,
                              confirmLabel: 'Delete Game Code',
                              isDanger: true,
                              run: () => {
                                setSavedRooms((prev) =>
                                  prev.filter((r) => r.roomId !== room.roomId)
                                );
                                void deleteSavedRoom(room.roomId).then((ok) => {
                                  if (ok) void refreshSavedRooms();
                                });
                              },
                            })
                          }
                          aria-label={`Delete table code ${room.roomId}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-red-400/40 text-[10px] uppercase tracking-[0.14em] text-red-200 hover:bg-[#5C1A1A] transition-colors"
                        >
                          <Trash2 className="w-3 h-3" strokeWidth={1.3} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB: PLAYERS & PERSONAL LEDGERS INSPECTOR */}
      {activeTab === 'investigators' &&
        (() => {
          const orderedProfiles = Object.values(state.guestProfiles || {}).sort(
            (a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.guestId.localeCompare(b.guestId)
          );
          const effectiveSelectedGuestId =
            (selectedLedgerGuestId &&
              state.guestProfiles?.[selectedLedgerGuestId] &&
              selectedLedgerGuestId) ||
            orderedProfiles[0]?.guestId ||
            '';
          const selectedProfile = effectiveSelectedGuestId
            ? state.guestProfiles?.[effectiveSelectedGuestId]
            : undefined;
          const selectedNotebook = effectiveSelectedGuestId
            ? state.notebookByGuest?.[effectiveSelectedGuestId]
            : undefined;
          const selectedPages =
            selectedNotebook?.pages && selectedNotebook.pages.length > 0
              ? selectedNotebook.pages
              : [''];
          const safeLeafIdx = Math.min(inspectorLeafIndex, Math.max(0, selectedPages.length - 1));
          const selectedColorId = selectedNotebook?.coverColor || 'burgundy';
          const selectedTheme =
            LEDGER_COLOR_THEMES[selectedColorId] || LEDGER_COLOR_THEMES.burgundy;
          const selectedStickers = Array.isArray(selectedNotebook?.stickers)
            ? selectedNotebook.stickers
            : [];
          const selectedNoteBlocks = Array.isArray(selectedNotebook?.noteBlocks)
            ? selectedNotebook.noteBlocks
            : [];
          const leafStickers = selectedStickers.filter((s) => s.pageIndex === safeLeafIdx);
          const leafNoteBlocks = selectedNoteBlocks.filter((n) => n.pageIndex === safeLeafIdx);
          const isSelectedLedgerOpen = Boolean(selectedNotebook?.isOpen);
          const onlineCount = orderedProfiles.filter((p) => guestPresence[p.guestId]?.online).length;

          const formatChamberName = (pageId?: string) => {
            if (!pageId) return 'Not Currently Open';
            if (pageId === 'secret-reading-room') return 'Secret Reading Room';
            if (pageId === 'living-timeline') return 'Living Timeline';
            if (pageId === 'portrait-gallery') return 'Portrait Gallery';
            if (pageId === 'connections-wall') return 'Connections Wall';
            if (pageId === 'literary-atlas') return 'Literary Atlas';
            if (pageId === 'daily-gazette') return 'Daily Archive Gazette';
            if (pageId === 'personal-archive') return 'Personal Archive';
            if (pageId === 'unclaimed-secrets') return 'Cabinet of Unclaimed Secrets';
            if (pageId === 'archivist-private-desk') return "Archivist's Private Desk";
            const found = NAV_ITEMS.find((item) => item.id === pageId);
            return found ? found.label : pageId;
          };

          const promptRemoveGuest = (guestId: string, name: string) => {
            setPendingAction({
              title: `Remove ${name} from Table?`,
              description: `Deletes ${name} from table ${roomId} (including offline/uninvited entries) and unblocks any collective guest confirmations they were holding up.`,
              confirmLabel: 'Remove Player',
              isDanger: true,
              run: () => {
                if (selectedLedgerGuestId === guestId) {
                  setSelectedLedgerGuestId('');
                }
                hostRemoveGuest(guestId);
              },
            });
          };

          return (
            <div className="space-y-8">
              <section className="archival-folio p-5 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#C9A86A]/20">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1">
                      <Users className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.2} />
                      <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                        Table Players &amp; Personal Ledgers ({orderedProfiles.length})
                      </h2>
                    </div>
                    <p className="text-xs text-[#BFB49C]">
                      Live investigator roster for table{' '}
                      <span className="font-mono text-[#DFCA9B]">{roomId}</span> ·{' '}
                      <span className="text-emerald-300 font-mono">{onlineCount} Online</span> · You
                      can only view inside a player’s ledger while they have it unlocked and open.
                    </p>
                  </div>
                </div>

                {orderedProfiles.length === 0 ? (
                  <div className="archival-card p-6 text-center text-xs text-[#BFB49C] italic">
                    No players have entered their name or pseudonym at table {roomId} yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Column: Players Roster */}
                    <div className="lg:col-span-5 space-y-3">
                      {orderedProfiles.map((profile, idx) => {
                        const presence = guestPresence[profile.guestId];
                        const nb = state.notebookByGuest?.[profile.guestId];
                        const pages = nb?.pages && nb.pages.length > 0 ? nb.pages : [''];
                        const nonEmptyPages = pages.filter((p) => p.trim().length > 0).length;
                        const stickerCount = Array.isArray(nb?.stickers) ? nb.stickers.length : 0;
                        const floatingNoteCount = Array.isArray(nb?.noteBlocks)
                          ? nb.noteBlocks.length
                          : 0;
                        const nbOpen = Boolean(nb?.isOpen);
                        const colorTheme =
                          LEDGER_COLOR_THEMES[nb?.coverColor || 'burgundy'] ||
                          LEDGER_COLOR_THEMES.burgundy;
                        const isSelected = profile.guestId === effectiveSelectedGuestId;

                        return (
                          <div
                            key={profile.guestId}
                            onClick={() => {
                              setSelectedLedgerGuestId(profile.guestId);
                              setInspectorLeafIndex(0);
                            }}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedLedgerGuestId(profile.guestId);
                                setInspectorLeafIndex(0);
                              }
                            }}
                            className={`w-full text-left p-4 border transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-[#C9A86A] bg-[#163326]'
                                : 'border-[#C9A86A]/25 bg-[#091711]/75 hover:border-[#C9A86A]/55'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span
                                    className="w-3 h-3 rounded-full border border-[#DFCA9B]/75 shrink-0"
                                    style={{ backgroundColor: colorTheme.swatchHex }}
                                    title={`Ledger color: ${colorTheme.label}`}
                                  />
                                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                                    Investigator 0{idx + 1}
                                  </span>
                                </div>
                                <h3 className="font-display text-lg font-semibold text-[#F2E4C4] truncate">
                                  {profile.name}
                                </h3>
                                <p className="text-[11px] text-[#BFB49C] mt-0.5 truncate">
                                  Chamber: {formatChamberName(presence?.activePage)}
                                </p>
                              </div>

                              <div className="flex flex-col items-end gap-1.5 shrink-0">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`px-2 py-0.5 border text-[10px] font-mono uppercase tracking-[0.12em] ${
                                      presence?.online
                                        ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-300'
                                        : 'border-[#C9A86A]/25 text-[#BFB49C]/70'
                                    }`}
                                  >
                                    {presence?.online ? 'Online' : 'Idle'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      promptRemoveGuest(profile.guestId, profile.name);
                                    }}
                                    title={`Remove ${profile.name} from table`}
                                    aria-label={`Remove ${profile.name} from table`}
                                    className="p-1.5 border border-red-400/35 text-red-200/85 hover:bg-[#5C1A1A] hover:text-white transition-colors"
                                  >
                                    <UserMinus className="w-3.5 h-3.5" strokeWidth={1.4} />
                                  </button>
                                </div>
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 border text-[9px] font-mono uppercase tracking-[0.12em] ${
                                    nbOpen
                                      ? 'border-[#C9A86A]/65 bg-[#283B23] text-[#F2E4C4]'
                                      : 'border-[#C9A86A]/20 text-[#BFB49C]/75'
                                  }`}
                                >
                                  {nbOpen ? (
                                    <>
                                      <Unlock className="w-2.5 h-2.5 text-[#DFCA9B]" />
                                      <span>Ledger Open</span>
                                    </>
                                  ) : (
                                    <>
                                      <Lock className="w-2.5 h-2.5" />
                                      <span>Locked</span>
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-[#C9A86A]/15 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[#DFCA9B]/85">
                              <span>{colorTheme.label}</span>
                              <span>
                                {nbOpen
                                  ? `${
                                      nonEmptyPages > 0 || floatingNoteCount > 0
                                        ? `${Math.max(1, nonEmptyPages)} active ${
                                            nonEmptyPages === 1 ? 'leaf' : 'leaves'
                                          }`
                                        : 'Open & blank'
                                    } · ${stickerCount} ${
                                      stickerCount === 1 ? 'sticker' : 'stickers'
                                    }`
                                  : 'Sealed while closed'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Right Column: Interactive Ledger Viewer */}
                    <div className="lg:col-span-7">
                      {selectedProfile && (
                        <div className="archival-card p-4 sm:p-5 space-y-5">
                          {/* Mini Engraved Leather Cover Banner */}
                          <div
                            className="relative rounded-r-lg rounded-l-xs border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 overflow-hidden"
                            style={{
                              background: selectedTheme.coverGradient,
                              borderColor: selectedTheme.borderHex,
                            }}
                          >
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#C9A86A]/85">
                                Engraved Field Ledger · {selectedTheme.label}
                              </p>
                              <h3 className="font-display text-2xl font-semibold text-[#F2E4C4] mt-0.5">
                                {selectedProfile.name}
                              </h3>
                              <p className="text-[11px] text-[#DFCA9B]/75 mt-0.5">
                                Joined{' '}
                                {new Date(selectedProfile.joinedAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                                {selectedNotebook?.updatedAt
                                  ? ` · Updated ${new Date(selectedNotebook.updatedAt).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}`
                                  : ''}
                              </p>
                            </div>

                            <div className="flex flex-col items-end gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10px] font-mono uppercase tracking-[0.14em] ${
                                  isSelectedLedgerOpen
                                    ? 'border-emerald-400/55 bg-emerald-950/50 text-emerald-200'
                                    : 'border-[#C9A86A]/45 bg-black/40 text-[#DFCA9B]'
                                }`}
                              >
                                {isSelectedLedgerOpen ? (
                                  <>
                                    <Unlock className="w-3 h-3" />
                                    <span>Open on Player Device</span>
                                  </>
                                ) : (
                                  <>
                                    <Lock className="w-3 h-3" />
                                    <span>Clasped &amp; Locked</span>
                                  </>
                                )}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  promptRemoveGuest(selectedProfile.guestId, selectedProfile.name)
                                }
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-red-400/40 bg-black/30 text-[10px] font-mono uppercase tracking-[0.12em] text-red-200 hover:bg-[#5C1A1A] transition-colors"
                              >
                                <UserMinus className="w-3 h-3" />
                                <span>Remove Player</span>
                              </button>
                            </div>
                          </div>

                          {!isSelectedLedgerOpen ? (
                            /* Locked / Closed Leather Cover View — Host Cannot Peek Inside */
                            <div
                              className="relative mx-auto max-w-sm rounded-r-xl rounded-l-sm border-2 p-6 sm:p-8 min-h-[290px] flex flex-col items-center justify-center text-center shadow-[0_18px_42px_rgba(0,0,0,0.6)]"
                              style={{
                                background: selectedTheme.coverGradient,
                                borderColor: selectedTheme.borderHex,
                              }}
                            >
                              <div className="pointer-events-none absolute inset-3 border border-dashed border-[#C9A86A]/40 rounded-r-lg rounded-l-xs" />
                              <div
                                className="pointer-events-none absolute inset-y-0 left-0 w-5 border-r border-[#C9A86A]/20"
                                style={{ background: selectedTheme.spineGradient }}
                              />
                              {/* Closed brass clasp badge on right edge */}
                              <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 px-2 py-2.5 rounded-l-md bg-gradient-to-b from-[#DFCA9B] to-[#8C6A2E] border border-[#F5E7C4]/70 shadow-md">
                                <Lock className="w-3.5 h-3.5 text-[#1A0C09]" strokeWidth={1.8} />
                              </div>

                              <div
                                className="w-12 h-12 rounded-full border border-[#C9A86A]/60 flex items-center justify-center mb-4"
                                style={{ backgroundColor: selectedTheme.sealBg }}
                              >
                                <Lock className="w-5 h-5 text-[#DFCA9B]" strokeWidth={1.4} />
                              </div>

                              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1.5">
                                Ledger Sealed
                              </p>
                              <h4 className="font-display text-xl font-semibold text-[#F2E4C4] mb-2">
                                {selectedProfile.name}’s Clasp Is Shut
                              </h4>
                              <p className="text-xs leading-relaxed text-[#EDE3CE]/80 max-w-xs">
                                Notes and stickers inside this leather notebook remain locked until{' '}
                                <span className="text-[#DFCA9B]">{selectedProfile.name}</span>{' '}
                                turns the lock open on their device.
                              </p>
                            </div>
                          ) : (
                            <>
                              {/* Cream Ruled Leaf Preview with Draggable Notes & Scaled Stickers */}
                              <div
                                className="relative overflow-hidden rounded-sm border border-[#BFA87E] bg-[#F4ECE0] text-[#1F1A14] pl-8 pr-5 sm:pl-11 sm:pr-8 py-5 min-h-[340px]"
                                style={{
                                  backgroundImage:
                                    'repeating-linear-gradient(transparent, transparent 31px, rgba(132, 108, 76, 0.22) 31px, rgba(132, 108, 76, 0.22) 32px)',
                                  backgroundPositionY: '18px',
                                }}
                              >
                                <div className="pointer-events-none absolute inset-y-0 left-6 sm:left-8 w-px bg-[#8C3B34]/30" />

                                <div className="flex items-center justify-between gap-2 pb-2 mb-3 border-b border-[#8C6D46]/25">
                                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B5438]">
                                    Leaf {String(safeLeafIdx + 1).padStart(2, '0')}
                                    {selectedNotebook?.leafTabs?.[safeLeafIdx]?.label?.trim()
                                      ? ` (${selectedNotebook.leafTabs[safeLeafIdx].label.trim()})`
                                      : ''}{' '}
                                    · {selectedProfile.name}
                                  </span>
                                  <span className="font-mono text-[10px] text-[#6B5438]">
                                    {leafNoteBlocks.length}{' '}
                                    {leafNoteBlocks.length === 1 ? 'note slip' : 'note slips'} ·{' '}
                                    {leafStickers.length}{' '}
                                    {leafStickers.length === 1 ? 'sticker' : 'stickers'}
                                  </span>
                                </div>

                                <div className="relative z-10 min-h-[250px] whitespace-pre-wrap font-serif text-base leading-[32px] text-[#1F1A14]">
                                  {selectedPages[safeLeafIdx]?.trim() ? (
                                    selectedPages[safeLeafIdx]
                                  ) : leafNoteBlocks.length === 0 ? (
                                    <span className="italic text-[#7B6952]/70">
                                      No notes written on this leaf yet.
                                    </span>
                                  ) : null}
                                </div>

                                {leafNoteBlocks.length > 0 && (
                                  <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
                                    {leafNoteBlocks.map((note) => (
                                      <div
                                        key={note.id}
                                        style={{
                                          left: `${note.xPercent}%`,
                                          top: `${note.yPercent}%`,
                                          transform: 'translate(-50%, -50%)',
                                        }}
                                        className={`absolute ${
                                          note.widthMode === 'wide' ? 'w-48 sm:w-56' : 'w-36 sm:w-44'
                                        } bg-[#FBF4E4]/95 border border-[#8C6D46]/70 shadow-md rounded-xs`}
                                      >
                                        <div className="px-2 py-0.5 bg-[#E5D6B8] border-b border-[#8C6D46]/35 font-mono text-[8px] uppercase tracking-[0.12em] text-[#5B4631]">
                                          Note
                                        </div>
                                        <div className="px-2 py-1.5 text-xs font-serif text-[#1F1A14] whitespace-pre-wrap">
                                          {note.text?.trim() || '…'}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {leafStickers.length > 0 && (
                                  <div className="pointer-events-none absolute inset-0 z-[25] overflow-hidden">
                                    {leafStickers.map((stk) => {
                                      const meta = LEDGER_STICKER_CATALOG.find(
                                        (c) => c.id === stk.stickerId
                                      );
                                      const sizePx = Math.round(42 * (stk.scale ?? 1));
                                      return (
                                        <div
                                          key={stk.id}
                                          title={meta?.label || stk.stickerId}
                                          style={{
                                            left: `${stk.xPercent}%`,
                                            top: `${stk.yPercent}%`,
                                            transform: `translate(-50%, -50%) rotate(${stk.rotation ?? 0}deg)`,
                                          }}
                                          className="absolute"
                                        >
                                          <LedgerStickerGraphic
                                            stickerId={stk.stickerId}
                                            sizePx={sizePx}
                                          />
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>

                              {/* Leaf Pagination */}
                              <div className="flex items-center justify-between gap-3">
                                <button
                                  type="button"
                                  disabled={safeLeafIdx === 0}
                                  onClick={() => setInspectorLeafIndex((i) => Math.max(0, i - 1))}
                                  className="px-3.5 py-1.5 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-35"
                                >
                                  Previous Leaf
                                </button>
                                <span className="font-mono text-xs text-[#BFB49C]">
                                  Leaf {safeLeafIdx + 1} of {selectedPages.length}
                                </span>
                                <button
                                  type="button"
                                  disabled={safeLeafIdx >= selectedPages.length - 1}
                                  onClick={() =>
                                    setInspectorLeafIndex((i) =>
                                      Math.min(selectedPages.length - 1, i + 1)
                                    )
                                  }
                                  className="px-3.5 py-1.5 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-35"
                                >
                                  Next Leaf
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </div>
          );
        })()}

      {/* TAB: COURSES, TABLE PHOTOS & GUEST ROSTER */}
      {activeTab === 'courses' && (
        <div className="space-y-8">
          <section className="archival-folio p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-2">
              <Users className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.15} />
              <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                Registered Table Investigators ({Object.keys(state.guestProfiles || {}).length})
              </h2>
            </div>
            <p className="text-xs text-[#BFB49C] mb-5">
              Pseudonyms entered when guests joined table <span className="font-mono text-[#DFCA9B]">{roomId}</span>. You can remove offline or uninvited players here anytime.
            </p>

            {Object.keys(state.guestProfiles || {}).length === 0 ? (
              <p className="text-xs italic text-[#BFB49C]/75">
                No investigator pseudonyms registered yet for this table.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {Object.values(state.guestProfiles || {}).map((profile) => {
                  const presence = guestPresence[profile.guestId];
                  return (
                    <div
                      key={profile.guestId}
                      className="archival-card px-4 py-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#F2E4C4] truncate">
                          {profile.name}
                        </p>
                        <p className="text-[10px] font-mono text-[#BFB49C]/70">
                          {presence?.online ? 'Online' : 'Idle'} · Joined{' '}
                          {new Date(profile.joinedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            title: `Remove ${profile.name} from Table?`,
                            description: `Deletes ${profile.name} from table ${roomId} (including offline/uninvited entries) and unblocks any collective guest confirmations they were holding up.`,
                            confirmLabel: 'Remove Player',
                            isDanger: true,
                            run: () => hostRemoveGuest(profile.guestId),
                          })
                        }
                        title={`Remove ${profile.name}`}
                        aria-label={`Remove ${profile.name} from table`}
                        className="p-2 border border-red-400/35 text-red-200 hover:bg-[#5C1A1A] transition-colors shrink-0"
                      >
                        <UserMinus className="w-3.5 h-3.5" strokeWidth={1.4} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {(
            [
              {
                key: 'starter',
                title: 'First Course — Chapter One: A Garden of Secrets',
                time: '19:00',
              },
              {
                key: 'risotto',
                title: 'Second Course — Chapter Two: Autumn Whispers',
                time: '20:45',
              },
              {
                key: 'dessert',
                title: 'Final Course — Chapter Three: Veiled Treasure',
                time: '22:15',
              },
            ] as const
          ).map((course) => {
            const courseMap = state.courseSubmissions?.[course.key] || {};
            const submissions = Object.values(courseMap);
            const fallbackGrade = state.courseGrades[course.key];
            const guestProfiles = Object.values(state.guestProfiles || {});
            const completedProfilesCount = guestProfiles.filter(
              (g) => Boolean(courseMap[g.guestId]?.gradeWord && courseMap[g.guestId]?.photoDataUrl)
            ).length;
            const awaitingProfiles = guestProfiles.filter(
              (g) => !courseMap[g.guestId]?.gradeWord || !courseMap[g.guestId]?.photoDataUrl
            );
            const totalExpected = guestProfiles.length;
            const totalCompleted =
              totalExpected > 0
                ? completedProfilesCount
                : submissions.filter((s) => Boolean(s.gradeWord && s.photoDataUrl)).length;

            return (
              <section key={course.key} className="archival-folio p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-[#C9A86A]/20">
                  <div className="flex items-center gap-2.5">
                    <Utensils className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.15} />
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        {course.time} · Dining &amp; Photograph Log
                      </p>
                      <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
                        {course.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-1 border text-xs font-mono ${
                        totalExpected > 0 && totalCompleted >= totalExpected
                          ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                          : 'border-[#C9A86A]/35 bg-[#07130E] text-[#DFCA9B]'
                      }`}
                    >
                      {totalExpected > 0
                        ? `${totalCompleted} / ${totalExpected} Submitted`
                        : `${submissions.length} ${submissions.length === 1 ? 'submission' : 'submissions'}`}
                    </span>
                    {fallbackGrade && (
                      <span className="text-xs font-mono text-[#BFB49C]">
                        Latest Grade: {formatCourseGradeDisplay(fallbackGrade)} / Ten
                      </span>
                    )}
                  </div>
                </div>

                {awaitingProfiles.length > 0 && (
                  <div className="mb-4 px-3.5 py-2.5 border border-[#C9A86A]/20 bg-[#07130E]/80 flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[#C9A86A] mr-1">
                      Awaiting Grade &amp; Photo:
                    </span>
                    {awaitingProfiles.map((guest) => (
                      <span
                        key={guest.guestId}
                        className="px-2 py-0.5 border border-amber-400/35 bg-amber-950/25 text-[11px] text-amber-200"
                      >
                        {guest.name}
                      </span>
                    ))}
                  </div>
                )}

                {submissions.length === 0 ? (
                  <p className="text-xs italic text-[#BFB49C]/80 py-3">
                    No guest grades or photographs uploaded for this course yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {submissions.map((sub) => (
                      <div key={sub.guestId} className="archival-card p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-[#F2E4C4] truncate">
                            {sub.guestName}
                          </span>
                          <span className="text-xs font-mono text-[#DFCA9B] shrink-0">
                            {sub.gradeWord
                              ? `${formatCourseGradeDisplay(sub.gradeWord)} / Ten`
                              : 'Grade missing'}
                          </span>
                        </div>

                        {sub.photoDataUrl ? (
                          <div className="border border-[#C9A86A]/25 bg-[#07130E] overflow-hidden">
                            <img
                              src={sub.photoDataUrl}
                              alt={`${course.title} by ${sub.guestName}`}
                              className="w-full h-44 object-cover"
                            />
                          </div>
                        ) : (
                          <div className="h-24 border border-dashed border-[#C9A86A]/20 flex items-center justify-center text-[11px] text-[#BFB49C]/65 gap-1.5">
                            <Camera className="w-3.5 h-3.5" strokeWidth={1.2} />
                            <span>No photo attached</span>
                          </div>
                        )}

                        <p className="text-[10px] font-mono text-[#BFB49C]/70 text-right">
                          {new Date(sub.submittedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* TAB: SCHEDULE, NARRATION & CHECKLIST */}
      {activeTab === 'schedule' &&
        (() => {
          const orderedGuestCount = Object.keys(state.guestProfiles || {}).length;
          const isThreePlayerMode = orderedGuestCount === 3;
          const envelopeEntries = isThreePlayerMode
            ? Object.entries(resolved.chapter1ThreePlayerEnvelopes).map(([envId, group], idx) => ({
                id: envId,
                label: `Envelope ${['I', 'II', 'III'][idx] || envId.toUpperCase()}`,
                cards: group.cards,
              }))
            : Object.entries(resolved.chapter1EnvelopeClues).map(([envId, group], idx) => ({
                id: envId,
                label: `Envelope ${['I', 'II', 'III', 'IV', 'V', 'VI'][idx] || envId.toUpperCase()}`,
                cards: group.cards,
              }));

          const codeConfigsList = (
            ['rose', 'creature', 'rabbit', 'green-light'] as Chapter4SymbolId[]
          ).map((sym) => state.chapter4.codeConfigs[sym] || resolved.chapter4DefaultCodeCards[sym]);

          const workTagMap: Record<'alice' | 'gatsby' | 'frankenstein' | 'romeo', string> =
            resolved.isClassicPreset
              ? {
                  romeo: 'Romeo and Juliet',
                  gatsby: 'The Great Gatsby',
                  frankenstein: 'Frankenstein',
                  alice: "Alice's Adventures in Wonderland",
                }
              : {
                  alice:
                    resolved.chapter1AnswerKey[0]?.correctTitle ||
                    resolved.revealVolumes[0]?.title ||
                    'Book I',
                  gatsby:
                    resolved.chapter1AnswerKey[1]?.correctTitle ||
                    resolved.revealVolumes[1]?.title ||
                    'Book II',
                  frankenstein:
                    resolved.chapter1AnswerKey[2]?.correctTitle ||
                    resolved.revealVolumes[2]?.title ||
                    'Book III',
                  romeo:
                    resolved.chapter1AnswerKey[3]?.correctTitle ||
                    resolved.revealVolumes[3]?.title ||
                    'Book IV',
                };

          const analogueBooks = resolved.chapter4ChronologyOrderBookIds.map((bookId, idx) => {
            const vol = resolved.revealVolumes.find((v) => v.id === bookId);
            const cfg =
              codeConfigsList.find((c) => c.bookId === bookId) ||
              codeConfigsList[idx] ||
              codeConfigsList[0];
            return {
              chronologyIndex: idx + 1,
              title: vol?.title || cfg.bookTitle,
              author: vol?.author || '',
              year: vol?.year || '',
              symbolLabel: vol?.symbolTitle || cfg.symbolLabel,
              editionNote: vol?.editionNote || cfg.editionLabel,
              dossierTitle: cfg.dossierTitle,
              archivePage: cfg.archivePage,
              archiveLine: cfg.line,
              archiveWord: cfg.word,
              digitalPage: cfg.digitalPage || cfg.archivePage,
              digitalLine: cfg.digitalLine || cfg.line,
              digitalWord: cfg.digitalWord || cfg.word,
              expectedWord: cfg.expectedWord,
              insertLines: cfg.insertLines,
              riddles: cfg.riddles,
              ruleFragmentText: cfg.ruleFragmentText,
            };
          });

          const activeSixWords = (state.chapter3.hostEnvelopeWords || [])
            .map((w) => w.trim())
            .filter(Boolean);
          const displaySixWords =
            activeSixWords.length === 6
              ? activeSixWords
              : resolved.sixWordDefaultWords.length === 6
                ? resolved.sixWordDefaultWords
                : [];
          const displayTargetSentence = (
            state.chapter3.hostTargetSentence ||
            resolved.sixWordDefaultSentence ||
            ''
          ).trim();

          const orderedQuizForGuide = resolved.quizQuestions.map((q, idx) => {
            const ans = resolved.quizAnswerKey[q.id];
            return {
              flowNumber: idx + 1,
              id: q.id,
              numberLabel: q.numberLabel,
              bookTitle: q.bookTitle,
              tierLabel:
                q.tierLabel || (q.tier === 'level-1' ? 'Level 1 – Easier' : 'Deep Investigation'),
              prompt: q.prompt,
              options: q.options,
              correctOption: ans?.correctOption || 'A',
              correctText: ans?.correctText || '',
            };
          });

          const witnessesForGuide = resolved.witnesses.map((w) => {
            const hostInfo = resolved.chapter2HostData[w.id];
            return {
              name: w.name,
              origin: w.origin,
              role: w.numberLabel,
              statement: w.statement,
              questionA: w.questionA,
              answerA: hostInfo?.answerA,
              questionB: w.questionB,
              answerB: hostInfo?.answerB,
              secret: hostInfo?.secret,
              investigativeSignificance: hostInfo?.investigativeSignificance,
            };
          });

          const reportStepsForGuide = resolved.reportStepMeta.map((s) => ({
            number: s.number,
            question: s.question,
            expectedHint: s.preparedHint,
          }));

          const ruleOrderStepsForGuide = resolved.chapter4RuleOrderSymbols.map((sym, idx) => {
            const cfg = state.chapter4.codeConfigs[sym] || resolved.chapter4DefaultCodeCards[sym];
            return {
              stepNumber: idx + 1,
              symbolLabel: cfg.symbolLabel,
              ruleFragmentText: cfg.ruleFragmentText,
            };
          });

          const chronologySummaryForGuide = analogueBooks
            .map((b) => `${b.title} (${b.year})`)
            .join(' → ');

          const handleDownloadAnalogueGuide = () => {
            const { filename, html } = buildAnalogueSetupGuideHtml({
              mysteryTitle: resolved.isClassicPreset
                ? 'The Chaptered Archive — Classic Four-Story Investigation'
                : `The Case of ${resolved.victimName}`,
              victimName: resolved.victimName,
              isClassicPreset: resolved.isClassicPreset,
              isThreePlayerMode,
              prologueTitle: resolved.prologueTitle,
              prologueBody: resolved.prologueBody,
              envelopes: envelopeEntries.map((e) => ({
                label: e.label,
                cards: e.cards,
                cardEntries: e.cards.map((card) => {
                  const workKey = resolved.chapter1ClueWorkByText[card];
                  return {
                    text: card,
                    bookHint: workKey ? workTagMap[workKey] : undefined,
                  };
                }),
              })),
              books: analogueBooks,
              witnesses: witnessesForGuide,
              evidenceItems: resolved.evidence.map((ev) => ({
                title: ev.title,
                origin: ev.numberLabel,
                summary: ev.description,
              })),
              reportSteps: reportStepsForGuide,
              sixWordTokens: displaySixWords,
              sixWordTargetSentence: displayTargetSentence,
              quizQuestions: orderedQuizForGuide,
              ruleOrderSteps: ruleOrderStepsForGuide,
              chronologySummary: chronologySummaryForGuide,
              finalCipherSentence: resolved.chapter4FinalMessageTarget,
              victimLetterTitle: resolved.victimLetterTitle,
              victimLetterBody: resolved.victimLetterBody,
              mysteryExplanationTitle: resolved.mysteryExplanationTitle,
              mysteryExplanationParagraphs: resolved.mysteryExplanationParagraphs,
              hostFinalSpeechParagraphs: resolved.hostFinalSpeechParagraphs,
            });
            triggerDownloadHtml(filename, html);
          };

          return (
            <div className="space-y-8">
              {/* Complete Analogue Host Arrangement Guide */}
              <section className="archival-folio p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#C9A86A]/20">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
                      Complete Real-Life Room &amp; Table Setup
                    </p>
                    <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                      Analogue Host Arrangement Guide &amp; Printable Start Kit
                    </h2>
                    <p className="text-xs sm:text-sm text-[#BFB49C] mt-1 max-w-3xl leading-relaxed">
                      Everything you need to print, cut, prepare, wrap, ask aloud, and hide
                      physically for the active mystery (
                      {resolved.isClassicPreset
                        ? 'Classic Four-Story Preset'
                        : `Custom Quartet · Victim: ${resolved.victimName}`}
                      ).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadAnalogueGuide}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] transition-colors shrink-0 self-start"
                  >
                    <Download className="w-4 h-4" strokeWidth={1.3} />
                    <span>Download Complete Real-Life Kit (.html)</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* 1. Prologue */}
                  <div className="archival-card p-5 space-y-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                      1. Prologue · Paper Fragments
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                      6 Opening Report Fragments
                    </h3>
                    <p className="text-xs text-[#BFB49C] leading-relaxed">
                      Print and cut <strong className="text-[#EDE3CE]">{resolved.prologueTitle}</strong>{' '}
                      into 6 physical slips (cut-out boxes included in the downloadable kit) so
                      guests piece the opening report together on the table before opening Chapter I.
                    </p>
                  </div>

                  {/* 2. Physical Books to Acquire & Wrap */}
                  <div className="archival-card p-5 space-y-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                      2. Chapter I &amp; IV · The 4 Physical Books
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                      4 Wrapped Physical Volumes
                    </h3>
                    <p className="text-xs text-[#BFB49C] leading-relaxed">
                      Wrap these 4 physical books (with their Chapter IV Archival Inserts tucked
                      inside) and reveal them when guests solve Chapter I:
                    </p>
                    <ul className="space-y-1 text-xs text-[#EDE3CE] pt-1">
                      {analogueBooks.map((b) => (
                        <li key={b.title}>
                          <span className="font-mono text-[#C9A86A]">#{b.chronologyIndex} ({b.year})</span>{' '}
                          <strong>{b.title}</strong> — {b.author} ({b.symbolLabel})
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 3. Chapter I Envelopes & Clue Cards */}
                <div className="archival-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        3. Chapter I · Envelopes &amp; Printed Clue Cards
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                        {isThreePlayerMode
                          ? '3 Numbered Envelopes (12 Printable Clue Cards · 3-Player Mode)'
                          : '6 Numbered Envelopes (24 Printable Clue Cards · 4 Cards Per Envelope)'}
                      </h3>
                    </div>
                    <span className="text-[11px] font-mono text-[#BFB49C]">
                      1 clue card per book inside each envelope (cut-out grid in kit)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {envelopeEntries.map((env) => (
                      <div
                        key={env.id}
                        className="border border-[#C9A86A]/25 bg-[#07130E]/80 p-3.5 space-y-1.5"
                      >
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DFCA9B]">
                          {env.label}
                        </p>
                        <ul className="list-disc pl-4 space-y-1 text-[11px] text-[#EDE3CE]/90 leading-snug">
                          {env.cards.map((card, cIdx) => {
                            const workKey = resolved.chapter1ClueWorkByText[card];
                            const bookHint = workKey ? workTagMap[workKey] : '';
                            return (
                              <li key={cIdx}>
                                {card}
                                {bookHint ? (
                                  <span className="text-[#C9A86A]/80 font-mono text-[10px]">
                                    {' '}
                                    [{bookHint}]
                                  </span>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Chapter II Physical Evidence & Witness Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="archival-card p-5 space-y-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                      4. Chapter II · Physical Evidence Table
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                      6 Physical Exhibits &amp; Printed Labels
                    </h3>
                    <p className="text-xs text-[#BFB49C]">
                      Arrange 6 physical prop items on the table with numbered label tags, plus 1
                      Extraordinary Question card and 1 printed Investigators’ Report:
                    </p>
                    <ul className="space-y-1.5 text-xs text-[#EDE3CE] pt-1">
                      {resolved.evidence.map((ev) => (
                        <li key={ev.id} className="border-l-2 border-[#C9A86A]/45 pl-2.5">
                          <strong>{ev.numberLabel}: {ev.title}</strong>
                          <span className="block text-[11px] text-[#BFB49C]">{ev.description}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="archival-card p-5 space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                          5. Chapter II · Witness Cards &amp; Scripts
                        </p>
                        <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                          6 Witness Folders &amp; Host Answers
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAnalogueWitnessScripts((v) => !v)}
                        className="px-2.5 py-1 border border-[#C9A86A]/40 bg-[#07130E] text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A]"
                      >
                        {showAnalogueWitnessScripts ? 'Hide Scripts' : 'Show Q&A Scripts'}
                      </button>
                    </div>
                    <p className="text-xs text-[#BFB49C]">
                      Place 6 witness name placards or folded statement folders at the table (guests
                      choose Question A or Question B verbally per witness):
                    </p>
                    <ul className="space-y-2 text-xs text-[#EDE3CE] pt-1">
                      {witnessesForGuide.map((w) => (
                        <li key={w.name} className="border-l-2 border-[#C9A86A]/45 pl-2.5 space-y-1">
                          <div>
                            <strong>{w.name}</strong>{' '}
                            <span className="text-[#BFB49C]">({w.origin})</span>
                          </div>
                          {showAnalogueWitnessScripts && (
                            <div className="text-[11px] text-[#BFB49C] space-y-1 pt-0.5">
                              {w.questionA && (
                                <p>
                                  <span className="text-[#DFCA9B]">Q-A:</span> {w.questionA} →{' '}
                                  <span className="text-[#EDE3CE]">{w.answerA}</span>
                                </p>
                              )}
                              {w.questionB && (
                                <p>
                                  <span className="text-[#DFCA9B]">Q-B:</span> {w.questionB} →{' '}
                                  <span className="text-[#EDE3CE]">{w.answerB}</span>
                                </p>
                              )}
                              {w.secret && (
                                <p className="text-amber-200/90">
                                  <span>Host Secret:</span> {w.secret}
                                </p>
                              )}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 6. Chapter III Six Sealed Word Envelopes */}
                <div className="archival-card p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        6. Chapter III · Six Sealed Word Envelopes
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                        6 Envelopes Containing One Word Slip Each
                      </h3>
                    </div>
                    {displayTargetSentence && (
                      <span className="px-2.5 py-1 border border-[#C9A86A]/45 bg-[#07130E] font-mono text-[11px] text-[#DFCA9B]">
                        Target Sentence: <strong className="text-[#F2E4C4]">{displayTargetSentence}</strong>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#BFB49C]">
                    Write or cut each word slip below, seal them into 6 numbered envelopes (1–6),
                    and hand 1 envelope to an investigator after they answer 2 quiz questions
                    correctly:
                  </p>
                  {displaySixWords.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {displaySixWords.map((word, idx) => (
                        <span
                          key={`${word}-${idx}`}
                          className="px-3 py-1.5 border border-[#C9A86A]/40 bg-[#07130E] font-mono text-xs text-[#DFCA9B]"
                        >
                          Env {idx + 1}: <strong className="text-[#F2E4C4]">{word}</strong>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-amber-200/90">
                      Enter your 6 words privately in the <strong>Chapter III: Six-Word</strong> tab,
                      then seal one word slip into each of the 6 envelopes.
                    </p>
                  )}
                </div>

                {/* 6B. Chapter III Ordered Quiz Questions & Answer Key */}
                <div className="archival-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        6B. Chapter III · Complete Quiz Script ({orderedQuizForGuide.length} Questions)
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                        Quiz Questions in Exact Ask Order (#01–#{String(orderedQuizForGuide.length).padStart(2, '0')})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAnalogueQuizAnswers((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/45 bg-[#07130E] text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A]"
                    >
                      {showAnalogueQuizAnswers ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" strokeWidth={1.3} />
                          <span>Hide Answer Key</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" strokeWidth={1.3} />
                          <span>Show Answer Key</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-[#BFB49C]">
                    Read questions in this exact sequence (Level 1 easier questions first, followed
                    by Deep Investigation questions). Every question below matches your active 4
                    books and the live Chapter III Host Panel turn order.
                  </p>
                  <div className="max-h-[420px] overflow-y-auto pr-1 space-y-2.5">
                    {orderedQuizForGuide.map((q) => (
                      <div
                        key={q.id}
                        className="border border-[#C9A86A]/25 bg-[#07130E]/85 p-3.5 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#C9A86A]">
                            Ask #{String(q.flowNumber).padStart(2, '0')} · {q.bookTitle}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 border border-[#C9A86A]/30 text-[#BFB49C]">
                            {q.tierLabel}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#F2E4C4] font-medium leading-snug">
                          {q.prompt}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-[#BFB49C]">
                          {(['A', 'B', 'C', 'D'] as const).map((letter) => (
                            <div
                              key={letter}
                              className={
                                showAnalogueQuizAnswers && q.correctOption === letter
                                  ? 'text-emerald-300 font-semibold'
                                  : ''
                              }
                            >
                              <span className="font-mono">{letter}:</span> {q.options[letter]}
                            </div>
                          ))}
                        </div>
                        {showAnalogueQuizAnswers && (
                          <p className="text-[11px] font-mono text-emerald-300 pt-0.5">
                            Answer: {q.correctOption} — {q.correctText}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 7. Chapter IV Physical Book Codes & Archival Inserts */}
                <div className="archival-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        7. Chapter IV · Physical Book Codes, Inserts &amp; Dossiers
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                        Exact Codes Leading to Each Word ({resolved.chapter4FinalMessageTarget})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('chapter4')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/45 bg-[#07130E] text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A]"
                    >
                      <FileText className="w-3.5 h-3.5" strokeWidth={1.25} />
                      <span>Open Chapter IV Print Kits</span>
                    </button>
                  </div>
                  <p className="text-xs text-[#BFB49C] leading-relaxed">
                    Print the <strong>4 Archival Dossier Covers</strong>,{' '}
                    <strong>12 Numerical Riddle Cards</strong>, and{' '}
                    <strong>4 Indexing Rule Fragments</strong> from the Chapter IV Host tab (also
                    summarized in your downloadable kit). Tuck each printed{' '}
                    <strong>Archival Insert</strong> inside its physical book at the page below so
                    guests decode the exact word even if their physical edition has different
                    pagination:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {analogueBooks.map((b) => (
                      <div
                        key={b.title}
                        className="border border-[#C9A86A]/30 bg-[#07130E]/85 p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                            Chronology #{b.chronologyIndex} · {b.year} · {b.symbolLabel}
                          </span>
                          <span className="px-2 py-0.5 border border-[#C9A86A]/50 bg-[#163326] font-mono text-xs font-semibold text-[#F2E4C4]">
                            {b.expectedWord}
                          </span>
                        </div>
                        <p className="font-display text-base font-semibold text-[#F2E4C4]">
                          {b.title}
                        </p>
                        <p className="text-[11px] font-mono text-[#DFCA9B]">
                          Physical / Insert: P.{b.archivePage} · L.{b.archiveLine} · W.{b.archiveWord}
                          {' | '}Codex: P.{b.digitalPage} · L.{b.digitalLine} · W.{b.digitalWord}
                        </p>
                        <p className="text-[11px] text-[#BFB49C] italic">
                          Insert Line {b.archiveLine}: “{b.insertLines[b.archiveLine - 1] || '—'}”
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 8. Finale & Epilogue Room Hiding Spot */}
                <div className="border border-[#C9A86A]/50 bg-[#07130E]/90 p-5 space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                    8. Finale &amp; Epilogue · Real-Life Hiding Spot &amp; Closing Props
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#F2E4C4]">
                    Final Instruction: {resolved.chapter4FinalMessageTarget}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#EDE3CE]/90 leading-relaxed">
                    Place a <strong>visible physical clock</strong> in the room before guests
                    arrive. Print and wax-seal{' '}
                    <strong className="text-[#DFCA9B]">{resolved.victimLetterTitle}</strong> inside a
                    physical envelope and <strong>hide it behind the clock</strong>. Keep printed
                    Investigator Certificates and optional goodie bags ready for after the Epilogue.
                  </p>
                </div>
              </section>

              <section className="archival-folio p-6 sm:p-8">
                <div className="flex items-center gap-2.5 mb-2">
                  <Clock className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.15} />
                  <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                    Evening Schedule
                  </h2>
                </div>
                <p className="text-xs text-[#BFB49C] mb-6">
                  Reference timetable only. Chapters never unlock automatically by clock time — all
                  reveals remain under your manual control.
                </p>

                <div className="divide-y divide-[#C9A86A]/15 border-y border-[#C9A86A]/25">
                  {EVENING_SCHEDULE.map((row) => (
                    <div
                      key={row.time}
                      className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-baseline"
                    >
                      <span className="md:col-span-2 font-mono text-sm text-[#DFCA9B] tabular-nums">
                        {row.time}
                      </span>
                      <span className="md:col-span-4 font-display text-lg font-semibold text-[#F2E4C4]">
                        {row.event}
                      </span>
                      <span className="md:col-span-6 text-xs sm:text-sm text-[#BFB49C]">
                        {row.time === '22:45' && !resolved.isClassicPreset
                          ? `Restore Lost Catalogue, order by publication year (${analogueBooks.map((b) => b.year).join(', ')}), decode physical books & find ${resolved.chapter4FinalMessageTarget}`
                          : row.notes}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="archival-folio p-6 sm:p-8">
                <h2 className="text-2xl font-display font-semibold text-[#F2E4C4] mb-4">
                  Host Preparation Checklist
                </h2>
                <div className="space-y-2.5">
                  {HOST_PREPARATION_CHECKLIST.map((item) => {
                    const done = Boolean(state.hostChecklistCompleted[item.id]);
                    let displayLabel = item.label;
                    if (!resolved.isClassicPreset) {
                      if (item.id === 'prep-2b') {
                        displayLabel = `Wrap the 4 physical books (${analogueBooks.map((b) => b.title).join(', ')}) ready for the Volume Reveal.`;
                      } else if (item.id === 'prep-6') {
                        displayLabel = `Place a visible physical clock in the room and hide the sealed envelope containing ${resolved.victimName}’s final letter behind it before guests arrive.`;
                      }
                    }
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleChecklistItem(item.id)}
                        className="w-full archival-card px-4 py-3.5 flex items-start gap-3 text-left hover:border-[#C9A86A]/55 transition-colors"
                      >
                        {done ? (
                          <CheckSquare className="w-4 h-4 text-[#C9A86A] mt-0.5 shrink-0" strokeWidth={1.15} />
                        ) : (
                          <Square className="w-4 h-4 text-[#BFB49C]/60 mt-0.5 shrink-0" strokeWidth={1.15} />
                        )}
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]/80 block mb-0.5">
                            {item.category}
                          </span>
                          <span
                            className={`text-sm ${
                              done ? 'line-through text-[#BFB49C]/60' : 'text-[#EDE3CE]'
                            }`}
                          >
                            {displayLabel}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

          <section className="archival-folio p-6 sm:p-8">
            <h2 className="text-2xl font-display font-semibold text-[#F2E4C4] mb-4">
              Host Narration &amp; Table Instructions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {HOST_NARRATIONS.map((block) => (
                <div key={block.id} className="archival-card p-5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#C9A86A]/80 mb-1.5">
                    <span>{block.timing}</span>
                    <span>{block.cue}</span>
                  </div>
                  <h3 className="text-lg font-display font-semibold text-[#F2E4C4] mb-2">
                    {block.phase}
                  </h3>
                  <p className="text-sm italic leading-relaxed text-[#EDE3CE]/90">
                    “{block.script}”
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
          );
        })()}

      {/* TAB: HOST-ONLY FULL SOLUTION */}
      {activeTab === 'solution' && (
        <section className="archival-folio p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#C9A86A]/20">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#C9A86A] mt-1 shrink-0" strokeWidth={1.15} />
              <div>
                <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                  Confidential Full Solution
                </h2>
                <p className="text-xs text-[#BFB49C]">
                  Keep concealed whenever guests might glance at the screen.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSolutionText((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] self-start sm:self-auto"
            >
              {showSolutionText ? (
                <EyeOff className="w-4 h-4" strokeWidth={1.15} />
              ) : (
                <Eye className="w-4 h-4" strokeWidth={1.15} />
              )}
              <span>{showSolutionText ? 'Hide Solution' : 'Reveal Full Solution'}</span>
            </button>
          </div>

          {!showSolutionText ? (
            <p className="py-8 text-center text-sm text-[#BFB49C]">
              Solution hidden for table safety. Press “Reveal Full Solution” above when you are in
              private.
            </p>
          ) : resolved.isClassicPreset ? (
            <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#EDE3CE]/90">
              {/* QUICK REFERENCE: WHAT REALLY HAPPENED? + STORY BIBLE NAV */}
              <div className="border border-[#C9A86A]/55 bg-[#0A1A13] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#C9A86A]/25">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
                      Strict Host-Only Reference · {ARCHIVIST_TRUE_ACCOUNT.title}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-display font-semibold text-[#F2E4C4]">
                      WHAT REALLY HAPPENED? — Complete Definitive Solution
                    </h3>
                    <p className="text-xs text-[#BFB49C] mt-0.5">
                      {ARCHIVIST_TRUE_ACCOUNT.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const text = [
                        'THE ARCHIVIST’S TRUE ACCOUNT — WHAT REALLY HAPPENED?',
                        '',
                        ...ARCHIVIST_TRUE_ACCOUNT.whatReallyHappenedSummary,
                        '',
                        'THE 10 DEFINITIVE TRUTHS:',
                        ...ARCHIVIST_TRUE_ACCOUNT.tenDefinitiveTruths.map(
                          (item) => `${item.number}. ${item.question}\n   ${item.answer}`
                        ),
                        '',
                        'CHRONOLOGICAL RECONSTRUCTION:',
                        ...ARCHIVIST_TRUE_ACCOUNT.chronologicalPhases.map(
                          (p) =>
                            `[${p.timeWindow}] ${p.phaseTitle} (${p.location})\n- Actual: ${p.whatActuallyHappened}\n- Witnesses believed: ${p.whatWitnessesBelieved}\n- Guests suspect: ${p.whatGuestsInitiallySuspect}\n- Eventual discovery: ${p.whatGuestsEventuallyDiscover}`
                        ),
                      ].join('\n');
                      navigator.clipboard?.writeText(text).then(() => {
                        setStoryBibleCopied(true);
                        window.setTimeout(() => setStoryBibleCopied(false), 2200);
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#142B20] self-start md:self-auto shrink-0"
                  >
                    {storyBibleCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300" strokeWidth={1.4} />
                    ) : (
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.3} />
                    )}
                    <span>{storyBibleCopied ? 'Copied Summary' : 'Copy Story Bible'}</span>
                  </button>
                </div>

                {/* Plain-language Host quick brief */}
                <div className="space-y-2.5 text-sm text-[#EDE3CE]/95">
                  {ARCHIVIST_TRUE_ACCOUNT.whatReallyHappenedSummary.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                {/* Story Bible Section Switcher */}
                <div className="flex flex-wrap gap-2 pt-3 border-t border-[#C9A86A]/20">
                  {(
                    [
                      { id: 'overview', label: '10 Definitive Answers & Suspects' },
                      { id: 'timeline', label: 'Chronological Reconstruction' },
                      { id: 'witnesses', label: '6 Private Witness Dossiers' },
                      { id: 'evidence', label: '6 Evidence Chain Dossiers' },
                      { id: 'links', label: '4 Books, Cipher & Red Herrings' },
                      { id: 'chapters', label: 'Chapter-by-Chapter Host Guide' },
                    ] as const
                  ).map((tabBtn) => (
                    <button
                      key={tabBtn.id}
                      type="button"
                      onClick={() => setStoryBibleSection(tabBtn.id)}
                      className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                        storyBibleSection === tabBtn.id
                          ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                          : 'border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#13291E]'
                      }`}
                    >
                      {tabBtn.label}
                    </button>
                  ))}
                </div>
              </div>

              {storyBibleSection === 'overview' && (
                <>
                  <div className="archival-card p-5 space-y-4">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      The Ten Core Truths of the Mystery
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                      {ARCHIVIST_TRUE_ACCOUNT.tenDefinitiveTruths.map((item) => (
                        <div
                          key={item.number}
                          className="border border-[#C9A86A]/20 bg-[#07130E] p-3.5 space-y-1"
                        >
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                            0{item.number === 10 ? '10' : item.number} · {item.question}
                          </p>
                          <p className="text-[#EDE3CE]/90">{item.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="archival-card p-5">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B] mb-2">
                      Definitive Case Summary
                    </h3>
                    <p className="mb-3">{HOST_FULL_SOLUTION.summary}</p>
                    <p className="mb-3">
                      <strong className="text-[#F2E4C4]">Roles Across the Mystery:</strong>{' '}
                      {HOST_FULL_SOLUTION.accomplices}
                    </p>
                    <p className="mb-3">
                      <strong className="text-[#F2E4C4]">Method &amp; Sequence:</strong>{' '}
                      {HOST_FULL_SOLUTION.method}
                    </p>
                    <p>
                      <strong className="text-[#F2E4C4]">Key Distinctions &amp; Misdirection:</strong>{' '}
                      {HOST_FULL_SOLUTION.redHerrings}
                    </p>
                  </div>

                  <div className="archival-card p-5">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B] mb-3">
                      Key Figures: Culprit, Rescuer &amp; Primary Misdirection
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                      {HOST_FULL_SOLUTION.suspects.map((suspect) => (
                        <div
                          key={suspect.name}
                          className="border border-[#C9A86A]/25 bg-[#07130E] p-4 space-y-2"
                        >
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                            {suspect.role}
                          </p>
                          <p className="font-display text-lg font-semibold text-[#F2E4C4]">
                            {suspect.name}
                          </p>
                          <p className="text-[#BFB49C]">
                            <strong className="text-[#EDE3CE]">Suspected Motive:</strong>{' '}
                            {suspect.motive}
                          </p>
                          <p className="text-[#BFB49C]">
                            <strong className="text-[#EDE3CE]">Guest Theory:</strong>{' '}
                            {suspect.guestInterpretation}
                          </p>
                          <p className="text-[#DFCA9B]">
                            <strong className="text-[#F2E4C4]">Host Truth:</strong>{' '}
                            {suspect.hostTruth}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {storyBibleSection === 'timeline' && (
                <div className="archival-card p-5 space-y-4">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Complete Chronological Reconstruction
                    </h3>
                    <p className="text-xs text-[#BFB49C]">
                      Separates what actually occurred from what witnesses believed, what guests
                      initially suspect, and what they eventually discover.
                    </p>
                  </div>
                  <div className="space-y-4">
                    {ARCHIVIST_TRUE_ACCOUNT.chronologicalPhases.map((phase) => (
                      <div
                        key={phase.stepNumber}
                        className="border border-[#C9A86A]/25 bg-[#07130E] p-4 space-y-2.5 text-xs sm:text-sm"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#C9A86A]/15 pb-2">
                          <h4 className="font-display text-base sm:text-lg font-semibold text-[#F2E4C4]">
                            {phase.stepNumber}. {phase.phaseTitle}
                          </h4>
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                            {phase.timeWindow} · {phase.location}
                          </span>
                        </div>
                        <p className="text-[#F2E4C4]">
                          <strong className="text-[#C9A86A]">What Actually Happened:</strong>{' '}
                          {phase.whatActuallyHappened}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                          <div className="border border-[#C9A86A]/15 bg-[#0A1812] p-2.5">
                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#DFCA9B] mb-1">
                              Witnesses Believed
                            </p>
                            <p className="text-[#BFB49C]">{phase.whatWitnessesBelieved}</p>
                          </div>
                          <div className="border border-[#C9A86A]/15 bg-[#0A1812] p-2.5">
                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#DFCA9B] mb-1">
                              Guests Initially Suspect
                            </p>
                            <p className="text-[#BFB49C]">{phase.whatGuestsInitiallySuspect}</p>
                          </div>
                          <div className="border border-[#C9A86A]/15 bg-[#0A1812] p-2.5">
                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-300/90 mb-1">
                              Guests Eventually Discover
                            </p>
                            <p className="text-[#EDE3CE]/90">{phase.whatGuestsEventuallyDiscover}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {storyBibleSection === 'witnesses' && (
                <div className="archival-card p-5 space-y-4">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Private Host Dossiers — All Six Witnesses
                    </h3>
                    <p className="text-xs text-[#BFB49C]">
                      Every character holds a distinct link in the actual night’s events, colored by
                      their literary blind spots.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs sm:text-sm">
                    {ARCHIVIST_TRUE_ACCOUNT.witnessDossiers.map((wd) => (
                      <div
                        key={wd.witnessId}
                        className="border border-[#C9A86A]/25 bg-[#07130E] p-4 space-y-2"
                      >
                        <div className="border-b border-[#C9A86A]/15 pb-2">
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                            {wd.bookTitle}
                          </p>
                          <h4 className="font-display text-lg font-semibold text-[#F2E4C4]">
                            {wd.name}
                          </h4>
                        </div>
                        <p>
                          <strong className="text-[#DFCA9B]">Actual Involvement:</strong>{' '}
                          {wd.actualInvolvement}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Personally Witnessed:</strong>{' '}
                          {wd.personallyWitnessed}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Known &amp; Concealed:</strong>{' '}
                          {wd.knownButConcealed}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Incorrectly Believed:</strong>{' '}
                          {wd.incorrectlyBelieved}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Motive for Withholding:</strong>{' '}
                          {wd.motiveForWithholding}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Relationship to Alice:</strong>{' '}
                          {wd.relationshipToAlice}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Link to Queen &amp; Rabbit:</strong>{' '}
                          {wd.connectionToCulpritAndRescuer}
                        </p>
                        <p className="text-emerald-200/90">
                          <strong className="text-emerald-300">Why They Matter:</strong>{' '}
                          {wd.importanceToMystery}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {storyBibleSection === 'evidence' && (
                <div className="archival-card p-5 space-y-4">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Complete Evidence Chain — All Six Physical Exhibits
                    </h3>
                    <p className="text-xs text-[#BFB49C]">
                      Origin, chain of custody, real role, why suspicious, and when guests grasp its
                      true significance.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs sm:text-sm">
                    {ARCHIVIST_TRUE_ACCOUNT.evidenceChain.map((ev) => (
                      <div
                        key={ev.evidenceId}
                        className="border border-[#C9A86A]/25 bg-[#07130E] p-4 space-y-2"
                      >
                        <h4 className="font-display text-base sm:text-lg font-semibold text-[#F2E4C4] border-b border-[#C9A86A]/15 pb-1.5">
                          {ev.title}
                        </h4>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Origin:</strong> {ev.origin}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Handled / Discovered By:</strong>{' '}
                          {ev.handledOrDiscoveredBy}
                        </p>
                        <p className="text-[#F2E4C4]">
                          <strong className="text-[#C9A86A]">What Actually Happened:</strong>{' '}
                          {ev.whatActuallyHappened}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Why Initially Suspicious:</strong>{' '}
                          {ev.whyInitiallySuspicious}
                        </p>
                        <p className="text-[#DFCA9B]">
                          <strong className="text-[#F2E4C4]">What It Really Reveals:</strong>{' '}
                          {ev.whatItReallyReveals}
                        </p>
                        <p className="text-emerald-200/90">
                          <strong className="text-emerald-300">When Guests Understand:</strong>{' '}
                          {ev.whenAndHowGuestsUnderstand}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {storyBibleSection === 'links' && (
                <>
                  <div className="archival-card p-5 space-y-4">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Misdirections &amp; Red Herrings Debunked
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                      {ARCHIVIST_TRUE_ACCOUNT.redHerringsExplained.map((rh) => (
                        <div
                          key={rh.title}
                          className="border border-[#C9A86A]/20 bg-[#07130E] p-3.5 space-y-1.5"
                        >
                          <p className="font-display text-base font-semibold text-[#F2E4C4]">
                            {rh.title}
                          </p>
                          <p className="text-[#BFB49C]">
                            <strong className="text-[#EDE3CE]">Surface Suspicion:</strong>{' '}
                            {rh.surfaceSuspicion}
                          </p>
                          <p className="text-[#DFCA9B]">
                            <strong className="text-[#F2E4C4]">True Explanation:</strong>{' '}
                            {rh.actualTruth}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="archival-card p-5 space-y-4">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Why These Four Books Belong Together (+ Six-Word &amp; Clock Cipher)
                    </h3>
                    <p className="text-xs sm:text-sm text-[#EDE3CE]/90 border-l-2 border-[#C9A86A] pl-3">
                      {ARCHIVIST_TRUE_ACCOUNT.sixWordAndClockBridge}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                      {ARCHIVIST_TRUE_ACCOUNT.fourBooksAndCipherConnections.map((b) => (
                        <div
                          key={b.bookTitle}
                          className="border border-[#C9A86A]/20 bg-[#07130E] p-3.5 space-y-1.5"
                        >
                          <p className="font-display text-base font-semibold text-[#F2E4C4]">
                            {b.bookTitle} ({b.year})
                          </p>
                          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                            Witnesses: {b.witnesses}
                          </p>
                          <p className="text-[#BFB49C]">{b.narrativeRoleInMystery}</p>
                          <p className="text-[#DFCA9B]">
                            <strong className="text-[#F2E4C4]">TIME Thread:</strong>{' '}
                            {b.timeConnection}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="archival-card p-5">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B] mb-3">
                      All Puzzle Solutions
                    </h3>
                    <ul className="space-y-2 text-sm">
                      <li>
                        <strong className="text-[#F2E4C4]">Chapter I — Four Stories:</strong>{' '}
                        {HOST_FULL_SOLUTION.puzzleAnswers.fourStoriesBooks.join(' · ')}
                      </li>
                      <li>
                        <strong className="text-[#F2E4C4]">Hidden Shared Theme:</strong>{' '}
                        <span className="font-mono text-[#DFCA9B]">
                          {HOST_FULL_SOLUTION.puzzleAnswers.fourStoriesTheme}
                        </span>
                      </li>
                      <li>
                        <strong className="text-[#F2E4C4]">Chapter III — Six-Word Story:</strong>{' '}
                        <span className="font-mono text-[#DFCA9B]">
                          {state.chapter3.hostTargetSentence.trim() ||
                            HOST_FULL_SOLUTION.puzzleAnswers.sixWordStory}
                        </span>
                      </li>
                      <li>
                        <strong className="text-[#F2E4C4]">Final Cipher Chronology:</strong>{' '}
                        {HOST_FULL_SOLUTION.puzzleAnswers.finalCipherOrder}
                      </li>
                      <li>
                        <strong className="text-[#F2E4C4]">Final Cipher Words:</strong>{' '}
                        <span className="font-mono text-[#DFCA9B]">
                          {HOST_FULL_SOLUTION.puzzleAnswers.finalCipherAnswer}
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="archival-card p-5">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B] mb-1">
                      Second Ending Key — The Secret of TIME (Post-Epilogue Only)
                    </h3>
                    <p className="text-xs text-[#BFB49C] mb-3">
                      Unlock via Chapter IV Host Controls only after the guests complete the Alice
                      Epilogue.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                      {HOST_FULL_SOLUTION.timeRetrospective.map((entry) => (
                        <div
                          key={entry.bookTitle}
                          className="border border-[#C9A86A]/20 bg-[#07130E] p-3.5"
                        >
                          <p className="font-display text-base font-semibold text-[#F2E4C4] mb-1">
                            {entry.bookTitle} — <span className="text-[#DFCA9B]">TIME</span>
                          </p>
                          <p className="text-[#BFB49C]">{entry.themeNote}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {storyBibleSection === 'chapters' && (
                <div className="archival-card p-5 space-y-4">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Chapter-by-Chapter Host Pacing Guide
                    </h3>
                    <p className="text-xs text-[#BFB49C]">
                      What you know privately vs. what guests experience, learn, and must wait to
                      discover at each stage.
                    </p>
                  </div>
                  <div className="space-y-3 text-xs sm:text-sm">
                    {ARCHIVIST_TRUE_ACCOUNT.chapterHostFlow.map((step) => (
                      <div
                        key={step.chapterId}
                        className="border border-[#C9A86A]/25 bg-[#07130E] p-4 space-y-2"
                      >
                        <h4 className="font-display text-base sm:text-lg font-semibold text-[#F2E4C4]">
                          {step.chapterTitle}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <p className="text-[#BFB49C]">
                            <strong className="text-[#DFCA9B]">What Host Knows:</strong>{' '}
                            {step.whatHostKnows}
                          </p>
                          <p className="text-[#BFB49C]">
                            <strong className="text-[#EDE3CE]">What Guests Do:</strong>{' '}
                            {step.whatGuestsExperience}
                          </p>
                          <p className="text-emerald-200/90">
                            <strong className="text-emerald-300">What Guests Learn Here:</strong>{' '}
                            {step.whatGuestsLearnHere}
                          </p>
                          <p className="text-[#BFB49C]">
                            <strong className="text-[#C9A86A]">What Remains Sealed:</strong>{' '}
                            {step.whatRemainsOpen}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : resolved.eightStoryBible ? (
            <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#EDE3CE]/90">
              {/* QUICK REFERENCE: CUSTOM 8-STORY HOST STORY BIBLE */}
              <div className="border border-[#C9A86A]/55 bg-[#0A1A13] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#C9A86A]/25">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
                      Strict Host-Only Reference · {resolved.eightStoryBible.title}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-display font-semibold text-[#F2E4C4]">
                      WHAT REALLY HAPPENED? — Complete Case Solution ({resolved.victimName})
                    </h3>
                    <p className="text-xs text-[#BFB49C] mt-0.5">
                      {resolved.eightStoryBible.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const sb = resolved.eightStoryBible!;
                      const text = [
                        `${sb.title} — WHAT REALLY HAPPENED?`,
                        '',
                        ...sb.whatReallyHappenedSummary,
                        '',
                        'THE 10 DEFINITIVE TRUTHS:',
                        ...sb.tenDefinitiveTruths.map(
                          (item) => `${item.number}. ${item.question}\n   ${item.answer}`
                        ),
                        '',
                        'CHRONOLOGICAL RECONSTRUCTION:',
                        ...sb.chronologicalPhases.map(
                          (p) =>
                            `[${p.timeWindow}] ${p.phaseTitle} (${p.location})\n- Actual: ${p.whatActuallyHappened}\n- Witnesses believed: ${p.whatWitnessesBelieved}\n- Guests suspect: ${p.whatGuestsInitiallySuspect}\n- Eventual discovery: ${p.whatGuestsEventuallyDiscover}`
                        ),
                      ].join('\n');
                      navigator.clipboard?.writeText(text).then(() => {
                        setStoryBibleCopied(true);
                        window.setTimeout(() => setStoryBibleCopied(false), 2200);
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#142B20] self-start md:self-auto shrink-0"
                  >
                    {storyBibleCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300" strokeWidth={1.4} />
                    ) : (
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.3} />
                    )}
                    <span>{storyBibleCopied ? 'Copied Summary' : 'Copy Story Bible'}</span>
                  </button>
                </div>

                <div className="space-y-2.5 text-sm text-[#EDE3CE]/95">
                  {resolved.eightStoryBible.whatReallyHappenedSummary.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-[#C9A86A]/20">
                  {(
                    [
                      { id: 'overview', label: '10 Definitive Answers & Suspects' },
                      { id: 'timeline', label: 'Chronological Reconstruction' },
                      { id: 'witnesses', label: '6 Private Witness Dossiers' },
                      { id: 'evidence', label: '6 Evidence Chain Dossiers' },
                      { id: 'links', label: '4 Books, Cipher & Red Herrings' },
                      { id: 'chapters', label: 'Chapter-by-Chapter Host Guide' },
                    ] as const
                  ).map((tabBtn) => (
                    <button
                      key={tabBtn.id}
                      type="button"
                      onClick={() => setStoryBibleSection(tabBtn.id)}
                      className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                        storyBibleSection === tabBtn.id
                          ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                          : 'border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#13291E]'
                      }`}
                    >
                      {tabBtn.label}
                    </button>
                  ))}
                </div>
              </div>

              {storyBibleSection === 'overview' && (
                <>
                  <div className="archival-card p-5 space-y-4">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      The Ten Core Truths of {resolved.victimName}’s Case
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                      {resolved.eightStoryBible.tenDefinitiveTruths.map((item) => (
                        <div
                          key={item.number}
                          className="border border-[#C9A86A]/20 bg-[#07130E] p-3.5 space-y-1"
                        >
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                            {item.number < 10 ? `0${item.number}` : item.number} · {item.question}
                          </p>
                          <p className="text-[#EDE3CE]/90">{item.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="archival-card p-5 space-y-3">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Guest-Facing Reveal Preview ({resolved.mysteryExplanationTitle})
                    </h3>
                    <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#C9A86A]">
                      Central Victim: {resolved.victimName}
                      {resolved.victimRoleNote ? ` — ${resolved.victimRoleNote}` : ''}
                    </p>
                    {resolved.mysteryExplanationParagraphs.map((para, idx) => (
                      <p key={idx} className="text-xs sm:text-sm text-[#EDE3CE]/90">
                        {para}
                      </p>
                    ))}
                  </div>
                </>
              )}

              {storyBibleSection === 'timeline' && (
                <div className="archival-card p-5 space-y-4">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Chronological Reconstruction (What Happened vs. What Guests Think)
                    </h3>
                    <p className="text-xs text-[#BFB49C]">
                      Tracks actual events alongside witness misunderstandings and guest discoveries across all 4 selected books.
                    </p>
                  </div>
                  <div className="space-y-3 text-xs sm:text-sm">
                    {resolved.eightStoryBible.chronologicalPhases.map((phase) => (
                      <div
                        key={phase.stepNumber}
                        className="border border-[#C9A86A]/25 bg-[#07130E] p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-display text-base sm:text-lg font-semibold text-[#F2E4C4]">
                            {phase.phaseTitle}
                          </h4>
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                            {phase.timeWindow} · {phase.location}
                          </span>
                        </div>
                        <p className="text-[#EDE3CE]/95">
                          <strong className="text-[#DFCA9B]">What Actually Happened:</strong>{' '}
                          {phase.whatActuallyHappened}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 text-xs">
                          <p className="border border-[#C9A86A]/15 bg-[#0A1A13] p-2.5 text-[#BFB49C]">
                            <strong className="text-[#F2E4C4] block mb-0.5">Witnesses Believed:</strong>
                            {phase.whatWitnessesBelieved}
                          </p>
                          <p className="border border-[#C9A86A]/15 bg-[#0A1A13] p-2.5 text-[#BFB49C]">
                            <strong className="text-[#F2E4C4] block mb-0.5">Guests Initially Suspect:</strong>
                            {phase.whatGuestsInitiallySuspect}
                          </p>
                          <p className="border border-emerald-500/20 bg-emerald-950/20 p-2.5 text-emerald-100/90">
                            <strong className="text-emerald-300 block mb-0.5">Guests Eventually Discover:</strong>
                            {phase.whatGuestsEventuallyDiscover}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {storyBibleSection === 'witnesses' && (
                <div className="archival-card p-5 space-y-4">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Six Private Witness Dossiers (Roles, Secrets &amp; False Beliefs)
                    </h3>
                    <p className="text-xs text-[#BFB49C]">
                      How each active witness connects to {resolved.victimName}, the culprit, and the exhibits.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                    {resolved.eightStoryBible.witnessDossiers.map((wd) => (
                      <div
                        key={wd.witnessId}
                        className="border border-[#C9A86A]/25 bg-[#07130E] p-4 space-y-2"
                      >
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                            {wd.bookTitle}
                          </p>
                          <h4 className="font-display text-lg font-semibold text-[#F2E4C4]">
                            {wd.name}
                          </h4>
                        </div>
                        <p className="text-[#EDE3CE]/95">
                          <strong className="text-[#DFCA9B]">Actual Role:</strong> {wd.actualInvolvement}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Concealed Truth:</strong> {wd.knownButConcealed}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Blind Spot:</strong> {wd.incorrectlyBelieved}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Cross-Link:</strong> {wd.connectionToCulpritAndRescuer}
                        </p>
                        <p className="text-emerald-200/90">
                          <strong className="text-emerald-300">Why They Matter:</strong> {wd.importanceToMystery}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {storyBibleSection === 'evidence' && (
                <div className="archival-card p-5 space-y-4">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Six Physical Exhibits — Coherent Chain of Proof
                    </h3>
                    <p className="text-xs text-[#BFB49C]">
                      Every exhibit’s literary origin, who handled it, surface suspicion vs. true meaning.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                    {resolved.eightStoryBible.evidenceChain.map((ev) => (
                      <div
                        key={ev.evidenceId}
                        className="border border-[#C9A86A]/25 bg-[#07130E] p-4 space-y-2"
                      >
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                          Origin: {ev.origin}
                        </p>
                        <h4 className="font-display text-lg font-semibold text-[#F2E4C4]">
                          {ev.title}
                        </h4>
                        <p className="text-[#BFB49C]">
                          <strong className="text-[#EDE3CE]">Handled By:</strong> {ev.handledOrDiscoveredBy}
                        </p>
                        <p className="text-[#EDE3CE]/90">
                          <strong className="text-[#DFCA9B]">What Happened:</strong> {ev.whatActuallyHappened}
                        </p>
                        <p className="text-[#BFB49C]">
                          <strong className="text-amber-300/90">Surface Red Herring:</strong> {ev.whyInitiallySuspicious}
                        </p>
                        <p className="text-emerald-200/90">
                          <strong className="text-emerald-300">What It Truly Proves:</strong> {ev.whatItReallyReveals}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {storyBibleSection === 'links' && (
                <>
                  <div className="archival-card p-5 space-y-4">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Red Herrings &amp; False Theories Explained
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
                      {resolved.eightStoryBible.redHerringsExplained.map((rh) => (
                        <div
                          key={rh.title}
                          className="border border-[#C9A86A]/20 bg-[#07130E] p-3.5 space-y-1.5"
                        >
                          <p className="font-display text-base font-semibold text-[#F2E4C4]">
                            {rh.title}
                          </p>
                          <p className="text-[#BFB49C]">
                            <strong className="text-[#EDE3CE]">Surface Suspicion:</strong> {rh.surfaceSuspicion}
                          </p>
                          <p className="text-[#DFCA9B]">
                            <strong className="text-[#F2E4C4]">True Explanation:</strong> {rh.actualTruth}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="archival-card p-5 space-y-4">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      How All Four Selected Books Interlock
                    </h3>
                    <p className="text-xs sm:text-sm text-[#EDE3CE]/90 border-l-2 border-[#C9A86A] pl-3">
                      {resolved.eightStoryBible.sixWordAndClockBridge}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                      {resolved.eightStoryBible.fourBooksAndCipherConnections.map((b) => (
                        <div
                          key={b.bookTitle}
                          className="border border-[#C9A86A]/20 bg-[#07130E] p-3.5 space-y-1.5"
                        >
                          <p className="font-display text-base font-semibold text-[#F2E4C4]">
                            {b.bookTitle}
                          </p>
                          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                            {b.symbolLabel} · Cipher Word: {b.cipherWord}
                          </p>
                          <p className="text-[#BFB49C]">{b.roleInCrime}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="archival-card p-5">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B] mb-3">
                      All Active Puzzle Solutions
                    </h3>
                    <ul className="space-y-2 text-sm">
                      <li>
                        <strong className="text-[#F2E4C4]">Chapter I — Four Stories:</strong>{' '}
                        {resolved.revealVolumes.map((v) => `${v.title} (${v.year})`).join(' · ')}
                      </li>
                      <li>
                        <strong className="text-[#F2E4C4]">Chapter III — Six-Word Story:</strong>{' '}
                        <span className="font-mono text-[#DFCA9B]">
                          {state.chapter3.hostTargetSentence.trim() || resolved.sixWordDefaultSentence}
                        </span>
                      </li>
                      <li>
                        <strong className="text-[#F2E4C4]">Final Cipher Chronology:</strong>{' '}
                        {resolved.chapter4ChronologyOrderBookIds
                          .map((id) => {
                            const vol = resolved.revealVolumes.find((v) => v.id === id);
                            return vol ? `${vol.year} (${vol.title})` : id;
                          })
                          .join(' → ')}
                      </li>
                      <li>
                        <strong className="text-[#F2E4C4]">Final Cipher Message:</strong>{' '}
                        <span className="font-mono text-[#DFCA9B]">
                          {resolved.chapter4FinalMessageTarget}
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="archival-card p-5">
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B] mb-2">
                      Second Ending Key — TIME Across the Active Quartet
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                      {resolved.timeRetrospective.map((entry) => (
                        <div
                          key={entry.bookTitle}
                          className="border border-[#C9A86A]/20 bg-[#07130E] p-3.5"
                        >
                          <p className="font-display text-base font-semibold text-[#F2E4C4] mb-1">
                            {entry.bookTitle} — <span className="text-[#DFCA9B]">TIME</span>
                          </p>
                          <p className="text-[#BFB49C]">{entry.themeNote}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {storyBibleSection === 'chapters' && (
                <div className="archival-card p-5 space-y-4">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                      Chapter-by-Chapter Host Pacing Guide ({resolved.victimName})
                    </h3>
                    <p className="text-xs text-[#BFB49C]">
                      What you hold privately vs. what the table experiences and discovers at each beat.
                    </p>
                  </div>
                  <div className="space-y-3 text-xs sm:text-sm">
                    {resolved.eightStoryBible.chapterHostFlow.map((step) => (
                      <div
                        key={step.chapterId}
                        className="border border-[#C9A86A]/25 bg-[#07130E] p-4 space-y-2"
                      >
                        <h4 className="font-display text-base sm:text-lg font-semibold text-[#F2E4C4]">
                          {step.chapterTitle}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <p className="text-[#BFB49C]">
                            <strong className="text-[#DFCA9B]">What Host Knows:</strong> {step.whatHostKnows}
                          </p>
                          <p className="text-[#BFB49C]">
                            <strong className="text-[#EDE3CE]">What Guests Do:</strong> {step.whatGuestsExperience}
                          </p>
                          <p className="text-emerald-200/90">
                            <strong className="text-emerald-300">What Guests Learn Here:</strong>{' '}
                            {step.whatGuestsLearnHere}
                          </p>
                          <p className="text-[#BFB49C]">
                            <strong className="text-[#C9A86A]">What Remains Sealed:</strong>{' '}
                            {step.whatRemainsOpen}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </section>
      )}

      {/* TAB: EDIT ARCHIVE TEXTS */}
      {activeTab === 'texts' && (
        <section className="archival-folio p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#C9A86A]/20">
            <div className="flex items-start gap-3">
              <Edit3 className="w-5 h-5 text-[#C9A86A] mt-1 shrink-0" strokeWidth={1.15} />
              <div>
                <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                  Edit Archive Texts &amp; Cipher Coordinates
                </h2>
                <p className="text-xs text-[#BFB49C]">
                  Customize letters, witness statements, and page-line-word coordinates. Saves
                  automatically to this device.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setPendingAction({
                  title: 'Restore Default Archive Texts?',
                  description:
                    'This will revert all edited letters, witness statements, and coordinates back to the built-in defaults.',
                  confirmLabel: 'Restore Defaults',
                  isDanger: true,
                  run: restoreDefaultTexts,
                })
              }
              className="px-4 py-2 text-xs uppercase tracking-[0.16em] border border-[#C9A86A]/35 text-[#DFCA9B] hover:bg-[#11281E] self-start sm:self-auto"
            >
              Restore Defaults
            </button>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
              Prologue — Archivist’s Opening Letter
            </h3>
            <textarea
              rows={9}
              value={state.customTexts.archivistLetterBody}
              onChange={(e) =>
                updateCustomTexts((prev) => ({ ...prev, archivistLetterBody: e.target.value }))
              }
              className="w-full bg-[#07130E] border border-[#C9A86A]/30 p-3.5 text-sm leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
            />
          </div>

          <ArchivalDivider />

          <div className="space-y-4">
            <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
              Chapter II — Witness Statements
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resolved.witnesses.map((w) => (
                <div key={w.id} className="archival-card p-4">
                  <label
                    htmlFor={`edit-wit-${w.id}`}
                    className="block text-xs uppercase tracking-[0.16em] text-[#C9A86A] mb-2"
                  >
                    {w.name} ({w.origin})
                  </label>
                  <textarea
                    id={`edit-wit-${w.id}`}
                    rows={5}
                    value={state.customTexts.witnessStatements[w.id] ?? w.statement}
                    onChange={(e) =>
                      updateCustomTexts((prev) => ({
                        ...prev,
                        witnessStatements: {
                          ...prev.witnessStatements,
                          [w.id]: e.target.value,
                        },
                      }))
                    }
                    className="w-full bg-[#07130E] border border-[#C9A86A]/25 p-3 text-xs leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              ))}
            </div>
          </div>

          <ArchivalDivider />

          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                Chapter IV — Quick Coordinate Reference (Legacy Backup)
              </h3>
              <p className="text-xs text-[#BFB49C] mt-0.5">
                Note: To edit active Page–Line–Word code cards and printable Archival Inserts shown in Chapter IV, use the <strong className="text-[#DFCA9B]">Chapter IV: Final Cipher</strong> tab above.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {resolved.fourStoryBooksReference.map((b) => (
                <div key={b.id} className="archival-card p-4">
                  <label
                    htmlFor={`edit-coord-${b.id}`}
                    className="block text-xs uppercase tracking-[0.15em] text-[#C9A86A] mb-1.5"
                  >
                    {b.year} · {b.title} (Word: {b.decodedWord})
                  </label>
                  <input
                    id={`edit-coord-${b.id}`}
                    type="text"
                    value={state.customTexts.cipherCoordinates[b.id] ?? b.cipherReference}
                    onChange={(e) =>
                      updateCustomTexts((prev) => ({
                        ...prev,
                        cipherCoordinates: {
                          ...prev.cipherCoordinates,
                          [b.id]: e.target.value,
                        },
                      }))
                    }
                    className="w-full bg-[#07130E] border border-[#C9A86A]/25 px-3 py-2 font-mono text-xs text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              ))}
            </div>
          </div>

          <ArchivalDivider />

          <div className="space-y-4">
            <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
              Chapter II — Physical Exhibits
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resolved.evidence.map((item) => (
                <div key={item.id} className="archival-card p-4">
                  <label
                    htmlFor={`edit-ev-${item.id}`}
                    className="block text-xs uppercase tracking-[0.16em] text-[#C9A86A] mb-2"
                  >
                    {item.numberLabel} · {item.title}
                  </label>
                  <textarea
                    id={`edit-ev-${item.id}`}
                    rows={3}
                    value={state.customTexts.evidenceDescriptions[item.id] ?? item.description}
                    onChange={(e) =>
                      updateCustomTexts((prev) => ({
                        ...prev,
                        evidenceDescriptions: {
                          ...prev.evidenceDescriptions,
                          [item.id]: e.target.value,
                        },
                      }))
                    }
                    className="w-full bg-[#07130E] border border-[#C9A86A]/25 p-3 text-xs leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              ))}
            </div>
          </div>

          <ArchivalDivider />

          {resolved.isClassicPreset ? (
            <div className="space-y-3">
              <div>
                <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                  Epilogue — A Letter From Alice
                </h3>
                <p className="text-xs text-[#BFB49C] mt-0.5">
                  Alice confirms her genuine death and mysterious resurrection without prematurely naming unconfirmed culprits. Customize if you wish to weave in your table’s finalized explanation.
                </p>
              </div>
              <textarea
                rows={8}
                value={state.customTexts.aliceLetterBody}
                onChange={(e) =>
                  updateCustomTexts((prev) => ({ ...prev, aliceLetterBody: e.target.value }))
                }
                className="w-full bg-[#07130E] border border-[#C9A86A]/30 p-3.5 text-sm leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          ) : (
            <div className="space-y-2 archival-card p-4">
              <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                Epilogue — Final Dispatch Concerning {resolved.victimName}
              </h3>
              <p className="text-xs text-[#BFB49C]">
                This custom quartet uses the victim letter and resolution drafted in the 8-Story Setup tab.
              </p>
              <p className="text-xs text-[#EDE3CE]/90 whitespace-pre-line border-t border-[#C9A86A]/20 pt-3">
                {resolved.victimLetterBody}
              </p>
            </div>
          )}

          <ArchivalDivider />

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-display font-semibold text-[#DFCA9B]">
                  Epilogue — Confirmed Resurrection Details (Host-Editable &amp; Optional)
                </h3>
                <p className="text-xs text-[#BFB49C] mt-0.5">
                  Remains hidden from guests until you edit these details and enable guest visibility below (who brought Alice back, whether they caused her death, the potion’s nature, and the Queen/Rabbit’s roles).
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateCustomTexts((prev) => ({
                    ...prev,
                    epilogueResurrectionPublished: !prev.epilogueResurrectionPublished,
                  }))
                }
                className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] border shrink-0 transition-colors ${
                  state.customTexts.epilogueResurrectionPublished
                    ? 'border-[#C9A86A] bg-[#143326] text-[#F2E4C4]'
                    : 'border-[#C9A86A]/35 bg-[#07130E] text-[#BFB49C] hover:text-[#DFCA9B]'
                }`}
              >
                {state.customTexts.epilogueResurrectionPublished
                  ? 'Visible to Guests in Ch IV & Epilogue'
                  : 'Hidden From Guests (Draft Only)'}
              </button>
            </div>
            <textarea
              rows={5}
              value={state.customTexts.epilogueResurrectionDetails ?? ''}
              onChange={(e) =>
                updateCustomTexts((prev) => ({
                  ...prev,
                  epilogueResurrectionDetails: e.target.value,
                }))
              }
              className="w-full bg-[#07130E] border border-[#C9A86A]/30 p-3.5 text-sm leading-relaxed text-[#EDE3CE] focus:outline-none focus:border-[#C9A86A]"
            />
          </div>
        </section>
      )}

      {/* Table Codes Manager Modal (Accessible from any Host Desk tab) */}
      {tableManagerOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="table-codes-modal-title"
        >
          <div className="archival-folio w-full max-w-4xl p-5 sm:p-8 relative max-h-[90dvh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setTableManagerOpen(false)}
              aria-label="Close table codes manager"
              className="absolute top-4 right-4 p-2 text-[#BFB49C] hover:text-[#DFCA9B]"
            >
              <X className="w-4 h-4" strokeWidth={1.3} />
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 pr-8 border-b border-[#C9A86A]/25">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
                  Server &amp; Archive Table Registry
                </p>
                <h2
                  id="table-codes-modal-title"
                  className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]"
                >
                  Saved Table Codes ({savedRooms.length})
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(() => {
                  const unusedRooms = savedRooms.filter(
                    (r) =>
                      r.connectedCount === 0 &&
                      (r.roomId !== roomId || isCurrentRoomDeleted)
                  );
                  if (unusedRooms.length === 0) return null;
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAction({
                          title: `Delete ${unusedRooms.length} Unused Table ${unusedRooms.length === 1 ? 'Code' : 'Codes'}?`,
                          description: `Permanently deletes ${unusedRooms.map((r) => r.roomId).join(', ')} (0 online devices) from the server and local archive storage.`,
                          confirmLabel: `Delete ${unusedRooms.length} Unused`,
                          isDanger: true,
                          run: () => {
                            const ids = unusedRooms.map((r) => r.roomId);
                            const idSet = new Set(ids);
                            setSavedRooms((prev) => prev.filter((r) => !idSet.has(r.roomId)));
                            void deleteUnusedRooms(ids).then(() => void refreshSavedRooms());
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-red-400/45 text-xs uppercase tracking-[0.14em] text-red-200 hover:bg-[#5C1A1A] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.3} />
                      <span>Delete Unused ({unusedRooms.length})</span>
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => void refreshSavedRooms()}
                  disabled={loadingRooms}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/40 text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loadingRooms ? 'animate-spin' : ''}`}
                    strokeWidth={1.3}
                  />
                  <span>{loadingRooms ? 'Refreshing...' : 'Refresh'}</span>
                </button>
              </div>
            </div>

            {savedRooms.length === 0 ? (
              <p className="text-sm italic text-[#BFB49C]/80 py-6 text-center">
                No saved game codes currently exist on the server.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {savedRooms.map((room) => {
                  const isCurrent = room.roomId === roomId && !isCurrentRoomDeleted;
                  const isUnused = room.connectedCount === 0;
                  return (
                    <div
                      key={room.roomId}
                      className={`archival-card p-4 flex flex-col justify-between gap-3 ${
                        isCurrent ? 'border-[#C9A86A]' : ''
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-semibold text-[#F2E4C4] truncate">
                            {room.roomId}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isUnused && !isCurrent && (
                              <span className="px-2 py-0.5 text-[9px] font-mono uppercase tracking-[0.12em] bg-[#07130E] border border-[#C9A86A]/30 text-[#BFB49C]">
                                Unused
                              </span>
                            )}
                            {isCurrent && (
                              <span className="px-2 py-0.5 text-[9px] font-mono uppercase tracking-[0.14em] bg-[#163326] border border-[#C9A86A]/60 text-[#DFCA9B]">
                                Active
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-[11px] font-mono text-[#BFB49C]">
                          {room.playerCount} {room.playerCount === 1 ? 'player' : 'players'} ·{' '}
                          {room.connectedCount} online ·{' '}
                          {room.playMode === 'digital-hostless' ? 'App-Only' : 'Game Master'}
                        </p>
                        {room.playerNames.length > 0 && (
                          <p className="text-xs text-[#DFCA9B]/90 truncate">
                            {room.playerNames.join(', ')}
                          </p>
                        )}
                        <p className="text-[10px] font-mono text-[#BFB49C]/70">
                          Updated{' '}
                          {new Date(room.updatedAt).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-[#C9A86A]/15">
                        <button
                          type="button"
                          disabled={isCurrent}
                          onClick={() => {
                            applyLockedTableSwitch(room.roomId);
                            setTableManagerOpen(false);
                          }}
                          className="flex-1 px-3 py-1.5 border border-[#C9A86A]/40 text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-40"
                        >
                          {isCurrent ? 'Current Table' : 'Switch Table'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingAction({
                              title: `Delete Game Code "${room.roomId}"?`,
                              description: `Permanently deletes table ${room.roomId} (${room.playerCount} players) from the server, disconnects any devices on that code, and removes its saved progress.`,
                              confirmLabel: 'Delete Game Code',
                              isDanger: true,
                              run: () => {
                                setSavedRooms((prev) =>
                                  prev.filter((r) => r.roomId !== room.roomId)
                                );
                                void deleteSavedRoom(room.roomId).then((ok) => {
                                  if (ok) void refreshSavedRooms();
                                });
                              },
                            })
                          }
                          aria-label={`Delete table code ${room.roomId}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-red-400/40 text-[10px] uppercase tracking-[0.14em] text-red-200 hover:bg-[#5C1A1A] transition-colors"
                        >
                          <Trash2 className="w-3 h-3" strokeWidth={1.3} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmActionModal
        isOpen={Boolean(pendingAction)}
        title={pendingAction?.title || ''}
        description={pendingAction?.description || ''}
        confirmLabel={pendingAction?.confirmLabel || 'Confirm'}
        isDanger={pendingAction?.isDanger}
        onConfirm={() => {
          pendingAction?.run();
          setPendingAction(null);
        }}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
