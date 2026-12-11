import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookMarked,
  BookOpen,
  Clock,
  Compass,
  DoorOpen,
  Feather,
  Flame,
  Frame,
  KeyRound,
  Library,
  Lock,
  Mail,
  MailOpen,
  Network,
  Newspaper,
  ScrollText,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { NAV_ITEMS } from '../data/archiveContent';
import { useArchive } from '../context/ArchiveContext';
import { getInvestigatorsArchiveEntries } from './InvestigatorsArchiveModal';
import { buildLivingTimelineSnapshot } from '../data/livingTimeline';
import { isPersonalArchiveReady } from '../data/personalArchive';
import {
  isAtmosphereAvailable,
  isCorrespondenceUnlocked,
  isFinalRegisterUnlocked,
  isSealedMessageUnlocked,
} from '../utils/archivistAvailability';
import { ChapterId, PageId } from '../types/archive';

export function Navbar({
  onOpenCaseArchive,
  onOpenTableRoster,
  onOpenNotebook,
  onOpenLibrary,
  onOpenCatalogue,
  onOpenSealedMessages,
  onOpenCorrespondence,
  onOpenAtmosphere,
  onOpenFinalRegister,
}: {
  onOpenCaseArchive?: () => void;
  onOpenTableRoster?: () => void;
  onOpenNotebook?: () => void;
  onOpenLibrary?: () => void;
  onOpenCatalogue?: () => void;
  onOpenSealedMessages?: () => void;
  onOpenCorrespondence?: () => void;
  onOpenAtmosphere?: () => void;
  onOpenFinalRegister?: () => void;
}) {
  const { state, roomId, localGuestId, localGuestName, leaveTable, navigateTo, toggleSound } =
    useArchive();
  const [archivistMenuOpen, setArchivistMenuOpen] = useState(false);
  const wingContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!archivistMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        wingContainerRef.current &&
        !wingContainerRef.current.contains(event.target as Node)
      ) {
        setArchivistMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [archivistMenuOpen]);

  const unlockedArchiveCount = getInvestigatorsArchiveEntries(state).filter(
    (entry) => entry.unlocked
  ).length;
  const rosterCount = Object.keys(state.guestProfiles || {}).length;
  const displayGuestName = state.guestProfiles?.[localGuestId]?.name || localGuestName;
  const volumesUnlocked = Boolean(
    state.chapter1BookRevealUnlocked || state.milestones.chapter1Completed || state.fourStoriesSolved
  );
  const timelineSnapshot = useMemo(() => buildLivingTimelineSnapshot(state), [state]);
  const publishedGazetteEditions = (state.dailyGazette?.editions || []).filter(
    (e) => e.status === 'published'
  );
  const unreadGazetteCount = publishedGazetteEditions.filter(
    (e) => !(state.dailyGazette?.readByGuestIds?.[localGuestId] || []).includes(e.id)
  ).length;

  const arch = state.archivistEnhancements;
  const unsealedPendingCount = arch?.features?.sealedMessages
    ? (arch.sealedMessages || []).filter(
        (m) => isSealedMessageUnlocked(m, state) && !m.dismissedByGuestIds?.[localGuestId]
      ).length
    : 0;
  const unlockedCorrespondenceCount = arch?.features?.correspondence
    ? (arch.correspondence || []).filter((c) => isCorrespondenceUnlocked(c, state)).length
    : 0;
  const unreadCorrespondenceCount = arch?.features?.correspondence
    ? (arch.correspondence || []).filter(
        (c) => isCorrespondenceUnlocked(c, state) && !c.dismissedByGuestIds?.[localGuestId]
      ).length
    : 0;
  const totalArchivistUnread = unsealedPendingCount + unreadCorrespondenceCount;
  const showCatalogueItem = Boolean(arch?.features?.catalogue && onOpenCatalogue);
  const showSealedItem = Boolean(arch?.features?.sealedMessages && onOpenSealedMessages);
  const showCorrItem = Boolean(arch?.features?.correspondence && onOpenCorrespondence);
  const showAtmosphereItem = Boolean(
    arch?.features?.atmosphereScreen && isAtmosphereAvailable(state) && onOpenAtmosphere
  );
  const showFinalRegisterItem = Boolean(
    arch?.features?.finalRegister && isFinalRegisterUnlocked(state) && onOpenFinalRegister
  );
  const hasAnyArchivistMenu =
    showCatalogueItem ||
    showSealedItem ||
    showCorrItem ||
    showAtmosphereItem ||
    showFinalRegisterItem;

  const handleSelect = (id: PageId) => {
    navigateTo(id);
    setArchivistMenuOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-[#091711]/95 backdrop-blur-md border-b border-[#C9A86A]/25 shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8">
        {/* Row 1: Brand Title & Evening Puzzles (Chapters) */}
        <div className="flex items-center justify-between gap-3 sm:gap-6 py-2">
          <button
            type="button"
            onClick={() => handleSelect('prologue')}
            className="text-left whitespace-nowrap shrink-0 group focus-visible:outline-2 focus-visible:outline-[#C9A86A]"
          >
            <span className="font-display text-xs sm:text-base lg:text-lg font-semibold tracking-[0.1em] sm:tracking-[0.14em] text-[#DFCA9B] group-hover:text-[#F2E4C4] transition-colors block">
              THE CHAPTERED ARCHIVE
            </span>
          </button>

          <nav
            aria-label="Evening Puzzles and Archive Chapters"
            className="flex items-center gap-3.5 sm:gap-5 lg:gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-w-0"
          >
            {NAV_ITEMS.map((item) => {
              const isUnlocked = item.isChapter
                ? state.unlockedChapters[item.id as ChapterId]
                : true;
              const isActive = state.activePage === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 py-1 text-[10.5px] sm:text-[11px] tracking-[0.14em] sm:tracking-[0.17em] uppercase whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A86A] ${
                    isActive
                      ? 'border-[#C9A86A] text-[#F2E4C4] font-medium'
                      : isUnlocked
                        ? 'border-transparent text-[#BFB49C] hover:text-[#DFCA9B] hover:border-[#C9A86A]/40'
                        : 'border-transparent text-[#BFB49C]/45 hover:text-[#BFB49C]/75'
                  }`}
                >
                  <span>{item.label}</span>
                  {!isUnlocked && (
                    <Lock
                      className="w-3 h-3 text-[#C9A86A]/55 shrink-0"
                      strokeWidth={1.25}
                      aria-label="Locked"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Row 2: Players, Table Code, Tools, Wing, Sound On/Off & Host Desk */}
        <div ref={wingContainerRef} className="relative border-t border-[#C9A86A]/18">
          <div className="flex items-center justify-between gap-2 py-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {onOpenTableRoster && (
                <button
                  type="button"
                  onClick={onOpenTableRoster}
                  aria-label="Open Table Investigators and My Pseudonym"
                  title={
                    displayGuestName
                      ? `Signed in as ${displayGuestName} — View all table players (${rosterCount})`
                      : `View table players (${rosterCount}) & enter your name`
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border border-[#C9A86A]/30 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] transition-colors whitespace-nowrap shrink-0"
                >
                  <Users className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" strokeWidth={1.25} />
                  <span className="max-w-[145px] truncate">
                    {displayGuestName ? `Players · ${displayGuestName}` : 'Players'}
                  </span>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#163326] border border-[#C9A86A]/35 text-[#F2E4C4] tabular-nums shrink-0">
                    {rosterCount}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={leaveTable}
                title={`Active Table: ${roomId} — Switch Table Code`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border border-[#C9A86A]/25 text-[#DFCA9B] hover:border-[#C9A86A]/65 hover:bg-[#11281E] transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeftRight className="w-3 h-3 text-[#C9A86A] shrink-0" strokeWidth={1.25} />
                <span className="font-mono text-[10px] text-[#F2E4C4]">{roomId}</span>
              </button>

              {onOpenNotebook && (
                <button
                  type="button"
                  onClick={onOpenNotebook}
                  aria-label="Open Personal Leather Notebook"
                  title="Open your personal engraved leather investigator notebook"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border border-[#C9A86A]/35 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] transition-colors whitespace-nowrap shrink-0"
                >
                  <Feather className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" strokeWidth={1.25} />
                  <span>Notebook</span>
                </button>
              )}

              {onOpenLibrary && volumesUnlocked && (
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  aria-label="Read Restored Digital Volumes"
                  title="Read the restored four literary volumes"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border border-[#C9A86A]/35 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" strokeWidth={1.25} />
                  <span>Volumes</span>
                </button>
              )}

              {onOpenCaseArchive && (
                <button
                  type="button"
                  onClick={onOpenCaseArchive}
                  aria-label="Open The Investigators' Archive"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border border-[#C9A86A]/35 text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] transition-colors whitespace-nowrap shrink-0"
                >
                  <BookMarked className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" strokeWidth={1.25} />
                  <span>Archive</span>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#163326] border border-[#C9A86A]/40 text-[#F2E4C4] tabular-nums shrink-0">
                    {unlockedArchiveCount}/6
                  </span>
                </button>
              )}

              {hasAnyArchivistMenu && (
                <button
                  type="button"
                  onClick={() => setArchivistMenuOpen((prev) => !prev)}
                  aria-expanded={archivistMenuOpen}
                  aria-label="Open Archivist Wing Menu"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                    archivistMenuOpen
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/35 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E]'
                  }`}
                >
                  <Library className="w-3.5 h-3.5 shrink-0" strokeWidth={1.25} />
                  <span>Wing</span>
                  {totalArchivistUnread > 0 && (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#6B1B21] text-[#F7EFE0] border border-[#C9A86A]/50 tabular-nums shrink-0">
                      {totalArchivistUnread}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => handleSelect('living-timeline')}
                aria-label="Open The Archive's Living Timeline"
                title="Open The Archive's Living Timeline"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                  state.activePage === 'living-timeline'
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/35 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E]'
                }`}
              >
                <Clock
                  className={`w-3.5 h-3.5 shrink-0 ${
                    state.activePage === 'living-timeline' ? 'text-[#091711]' : 'text-[#C9A86A]'
                  }`}
                  strokeWidth={1.25}
                />
                <span>Timeline</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 border tabular-nums shrink-0 ${
                    state.activePage === 'living-timeline'
                      ? 'bg-[#091711]/15 border-[#091711]/30 text-[#091711]'
                      : 'bg-[#163326] border-[#C9A86A]/40 text-[#F2E4C4]'
                  }`}
                >
                  {timelineSnapshot.revealedCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelect('portrait-gallery')}
                aria-label="Open The Portrait Gallery"
                title="Open The Portrait Gallery (All 36 Witnesses)"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                  state.activePage === 'portrait-gallery'
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/35 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E]'
                }`}
              >
                <Frame
                  className={`w-3.5 h-3.5 shrink-0 ${
                    state.activePage === 'portrait-gallery' ? 'text-[#091711]' : 'text-[#C9A86A]'
                  }`}
                  strokeWidth={1.25}
                />
                <span>Portraits</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelect('connections-wall')}
                aria-label="Open The Connections Wall"
                title="Open The Connections Wall (Shared Detective Board)"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                  state.activePage === 'connections-wall'
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/35 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E]'
                }`}
              >
                <Network
                  className={`w-3.5 h-3.5 shrink-0 ${
                    state.activePage === 'connections-wall' ? 'text-[#091711]' : 'text-[#C9A86A]'
                  }`}
                  strokeWidth={1.25}
                />
                <span>Connections</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 border tabular-nums shrink-0 ${
                    state.activePage === 'connections-wall'
                      ? 'bg-[#091711]/15 border-[#091711]/30 text-[#091711]'
                      : 'bg-[#163326] border-[#C9A86A]/40 text-[#F2E4C4]'
                  }`}
                >
                  {state.connectionsWall?.nodes?.length || 0}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelect('literary-atlas')}
                aria-label="Open The Atlas of Literary Worlds"
                title="Open The Atlas of Literary Worlds"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                  state.activePage === 'literary-atlas'
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/35 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E]'
                }`}
              >
                <Compass
                  className={`w-3.5 h-3.5 shrink-0 ${
                    state.activePage === 'literary-atlas' ? 'text-[#091711]' : 'text-[#C9A86A]'
                  }`}
                  strokeWidth={1.25}
                />
                <span>Atlas</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelect('daily-gazette')}
                aria-label="Open The Daily Archive Gazette"
                title="Open The Daily Archive Gazette"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                  state.activePage === 'daily-gazette'
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/35 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E]'
                }`}
              >
                <Newspaper
                  className={`w-3.5 h-3.5 shrink-0 ${
                    state.activePage === 'daily-gazette' ? 'text-[#091711]' : 'text-[#C9A86A]'
                  }`}
                  strokeWidth={1.25}
                />
                <span>Gazette</span>
                {unreadGazetteCount > 0 ? (
                  <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#6B1B21] text-[#F7EFE0] border border-[#C9A86A]/50 tabular-nums shrink-0">
                    {unreadGazetteCount}
                  </span>
                ) : publishedGazetteEditions.length > 0 ? (
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 border tabular-nums shrink-0 ${
                      state.activePage === 'daily-gazette'
                        ? 'bg-[#091711]/15 border-[#091711]/30 text-[#091711]'
                        : 'bg-[#163326] border-[#C9A86A]/40 text-[#F2E4C4]'
                    }`}
                  >
                    {publishedGazetteEditions.length}
                  </span>
                ) : null}
              </button>

              {(state.secretReadingRoom?.isOpen || state.activePage === 'secret-reading-room') && (
                <button
                  type="button"
                  onClick={() => handleSelect('secret-reading-room')}
                  aria-label="Enter The Secret Reading Room"
                  title="Enter The Secret Reading Room"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                    state.activePage === 'secret-reading-room'
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/45 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E]'
                  }`}
                >
                  <DoorOpen className="w-3.5 h-3.5 shrink-0" strokeWidth={1.25} />
                  <span>Reading Room</span>
                </button>
              )}

              {((state.cabinetOfSecrets?.drawers || []).some((d) => d.isAvailable) ||
                state.activePage === 'unclaimed-secrets') && (
                <button
                  type="button"
                  onClick={() => handleSelect('unclaimed-secrets')}
                  aria-label="Open The Cabinet of Unclaimed Secrets"
                  title="Open The Cabinet of Unclaimed Secrets"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                    state.activePage === 'unclaimed-secrets'
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/45 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E]'
                  }`}
                >
                  <KeyRound
                    className={`w-3.5 h-3.5 shrink-0 ${
                      state.activePage === 'unclaimed-secrets' ? 'text-[#091711]' : 'text-[#C9A86A]'
                    }`}
                    strokeWidth={1.25}
                  />
                  <span>Cabinet</span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 border tabular-nums shrink-0 ${
                      state.activePage === 'unclaimed-secrets'
                        ? 'bg-[#091711]/15 border-[#091711]/30 text-[#091711]'
                        : 'bg-[#163326] border-[#C9A86A]/40 text-[#F2E4C4]'
                    }`}
                  >
                    {(state.cabinetOfSecrets?.drawers || []).filter((d) => d.isAvailable).length}/6
                  </span>
                </button>
              )}

              {((isPersonalArchiveReady(state) &&
                ((state.personalArchive?.releasedToGuests ?? true) ||
                  state.playMode === 'digital-hostless')) ||
                ((state.personalArchive?.savedDossiers?.length ?? 0) > 0 &&
                  (!isPersonalArchiveReady(state) ||
                    (state.personalArchive?.releasedToGuests ?? true) ||
                    state.playMode === 'digital-hostless')) ||
                state.activePage === 'personal-archive') && (
                <button
                  type="button"
                  onClick={() => handleSelect('personal-archive')}
                  aria-label="Open The Investigators' Personal Archive"
                  title="Open The Investigators' Personal Archive"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                    state.activePage === 'personal-archive'
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/45 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E]'
                  }`}
                >
                  <ScrollText
                    className={`w-3.5 h-3.5 shrink-0 ${
                      state.activePage === 'personal-archive' ? 'text-[#091711]' : 'text-[#C9A86A]'
                    }`}
                    strokeWidth={1.25}
                  />
                  <span>Personal Archive</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={state.soundEnabled}
                aria-label={state.soundEnabled ? 'Sound On — Click to turn off' : 'Sound Off — Click to turn on'}
                title={
                  state.soundEnabled
                    ? 'Sound is On — Click to mute archive audio'
                    : 'Sound is Off — Click to enable archive audio'
                }
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                  state.soundEnabled
                    ? 'border-[#C9A86A]/55 bg-[#122A20] text-[#F2E4C4] hover:border-[#C9A86A] hover:bg-[#173629]'
                    : 'border-[#C9A86A]/25 bg-[#0A1812] text-[#BFB49C] hover:border-[#C9A86A]/60 hover:text-[#DFCA9B] hover:bg-[#11281E]'
                }`}
              >
                {state.soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#DFCA9B] shrink-0" strokeWidth={1.25} />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#BFB49C]/80 shrink-0" strokeWidth={1.25} />
                )}
                <span>{state.soundEnabled ? 'Sound On' : 'Sound Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelect('archivist-private-desk')}
                aria-current={state.activePage === 'archivist-private-desk' ? 'page' : undefined}
                title="Open The Archivist's Private Desk (Host Only)"
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                  state.activePage === 'archivist-private-desk'
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-medium'
                    : 'border-[#C9A86A]/40 bg-[#0D2118]/85 text-[#DFCA9B] hover:bg-[#183629] hover:border-[#C9A86A]/75'
                }`}
              >
                <Feather className="w-3.5 h-3.5 shrink-0" strokeWidth={1.25} />
                <span>Private Desk</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelect('host-desk')}
                aria-current={state.activePage === 'host-desk' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                  state.activePage === 'host-desk'
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-medium'
                    : 'border-[#C9A86A]/45 bg-[#11281E]/75 text-[#DFCA9B] hover:bg-[#183629] hover:border-[#C9A86A]/75'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 shrink-0" strokeWidth={1.25} />
                <span>Host Desk</span>
              </button>
            </div>
          </div>

          {archivistMenuOpen && hasAnyArchivistMenu && (
            <div className="absolute right-0 sm:right-48 top-full mt-1.5 w-64 bg-[#0B1D15] border border-[#C9A86A]/65 shadow-[0_18px_45px_rgba(0,0,0,0.85)] p-2 z-50 space-y-1">
              {showCatalogueItem && (
                <button
                  type="button"
                  onClick={() => {
                    setArchivistMenuOpen(false);
                    onOpenCatalogue?.();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-left text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#163326] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Library className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                    <span>Archive Catalogue</span>
                  </span>
                </button>
              )}

              {showSealedItem && (
                <button
                  type="button"
                  onClick={() => {
                    setArchivistMenuOpen(false);
                    onOpenSealedMessages?.();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-left text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#163326] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <MailOpen className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                    <span>Sealed Dispatches</span>
                  </span>
                  {unsealedPendingCount > 0 && (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#6B1B21] text-[#F7EFE0]">
                      {unsealedPendingCount}
                    </span>
                  )}
                </button>
              )}

              {showCorrItem && (
                <button
                  type="button"
                  onClick={() => {
                    setArchivistMenuOpen(false);
                    onOpenCorrespondence?.();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-left text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#163326] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                    <span>Correspondence</span>
                  </span>
                  {unreadCorrespondenceCount > 0 ? (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#6B1B21] text-[#F7EFE0]">
                      {unreadCorrespondenceCount}
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] text-[#BFB49C] tabular-nums">
                      {unlockedCorrespondenceCount}
                    </span>
                  )}
                </button>
              )}

              {showAtmosphereItem && (
                <button
                  type="button"
                  onClick={() => {
                    setArchivistMenuOpen(false);
                    onOpenAtmosphere?.();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-left text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#163326] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Flame className="w-3.5 h-3.5 text-[#E89E3C]" strokeWidth={1.25} />
                    <span>Atmosphere Room</span>
                  </span>
                </button>
              )}

              {showFinalRegisterItem && (
                <button
                  type="button"
                  onClick={() => {
                    setArchivistMenuOpen(false);
                    onOpenFinalRegister?.();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-left text-[11px] uppercase tracking-[0.14em] text-[#F2E4C4] bg-[#163326]/70 border border-[#C9A86A]/40 hover:bg-[#1C4030] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <ScrollText className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                    <span>Final Register</span>
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
