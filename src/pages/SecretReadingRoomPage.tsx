import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  DoorClosed,
  Eye,
  FileText,
  Flame,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  createDefaultSecretReadingRoomState,
  SECRET_ROOM_BOOKSHELF_VOLUMES,
  SECRET_ROOM_DECORATIVE_OBJECTS,
} from '../data/archiveContent';
import { SecretRoomDecorativeObjectId } from '../types/archive';
import { archiveAudio } from '../utils/sound';
import {
  ArchivalDivider,
  CornerFiligree,
  FleuronDivider,
  WaxSealEmblem,
} from '../components/ArchivalIcons';
import roomPanoramaImg from '../assets/images/secret_reading_room_1796810824925.jpg';
import cabinetDetailImg from '../assets/images/secret_room_cabinet_1796810827432.jpg';
import deskDetailImg from '../assets/images/secret_room_desk_1796810827136.jpg';
import portraitDetailImg from '../assets/images/secret_room_portrait_1796810826262.jpg';

type ReadingRoomFocus = 'desk' | 'bookshelves' | 'candlelight' | 'cabinet' | 'portrait';

const ROOM_HOTSPOTS: {
  id: ReadingRoomFocus;
  label: string;
  subtitle: string;
  xPercent: string;
  yPercent: string;
}[] = [
  {
    id: 'cabinet',
    label: 'Locked Cabinet',
    subtitle: 'Beveled glass curio case',
    xPercent: '15%',
    yPercent: '52%',
  },
  {
    id: 'bookshelves',
    label: 'Bookshelves',
    subtitle: 'Floor-to-ceiling mahogany volumes',
    xPercent: '31%',
    yPercent: '34%',
  },
  {
    id: 'candlelight',
    label: 'Candlelight & Hearth',
    subtitle: 'Beeswax tapers & oak embers',
    xPercent: '48%',
    yPercent: '24%',
  },
  {
    id: 'desk',
    label: 'Antique Desk',
    subtitle: 'Leather blotter & quill',
    xPercent: '53%',
    yPercent: '68%',
  },
  {
    id: 'portrait',
    label: 'Mysterious Portrait',
    subtitle: 'Unattributed oil study in gilt frame',
    xPercent: '89%',
    yPercent: '44%',
  },
];

function isHostVerifiedInSession(roomId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(`chaptered_archive_host_verified_${roomId}`) === '1';
  } catch {
    return false;
  }
}

function DecorativeObjectArtwork({
  objectId,
  className = 'w-20 h-20',
}: {
  objectId: SecretRoomDecorativeObjectId;
  className?: string;
}) {
  switch (objectId) {
    case 'brass-hourglass':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="36" stroke="#C9A86A" strokeOpacity="0.28" strokeWidth="0.9" />
          <path d="M24 18H56M24 62H56" stroke="#DFCA9B" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M28 18V62M52 18V62" stroke="#C9A86A" strokeOpacity="0.6" strokeWidth="1.1" />
          <path
            d="M31 20C31 29 36 35 40 40C44 35 49 29 49 20H31Z"
            fill="#C9A86A"
            fillOpacity="0.14"
            stroke="#DFCA9B"
            strokeWidth="1.1"
          />
          <path
            d="M31 60C31 51 36 45 40 40C44 45 49 51 49 60H31Z"
            fill="#C9A86A"
            fillOpacity="0.22"
            stroke="#DFCA9B"
            strokeWidth="1.1"
          />
          <path d="M34 56H46L40 49L34 56Z" fill="#E8C988" fillOpacity="0.72" />
          <circle cx="40" cy="43" r="0.9" fill="#F2E4C4" />
        </svg>
      );

    case 'crimson-wax-seal':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="36" stroke="#C9A86A" strokeOpacity="0.28" strokeWidth="0.9" />
          <rect
            x="22"
            y="49"
            width="36"
            height="10"
            rx="1.5"
            fill="#7A2323"
            stroke="#B44B4F"
            strokeWidth="1"
          />
          <path
            d="M36 43H44L47 49H33L36 43Z"
            fill="#C9A86A"
            fillOpacity="0.35"
            stroke="#DFCA9B"
            strokeWidth="1.1"
          />
          <path
            d="M37 22C37 18.7 38.4 16 40 16C41.6 16 43 18.7 43 22L42 43H38L37 22Z"
            fill="#EDE3CE"
            fillOpacity="0.16"
            stroke="#DFCA9B"
            strokeWidth="1.1"
          />
          <circle cx="40" cy="34" r="2.2" fill="#DFCA9B" />
        </svg>
      );

    case 'pocket-astrolabe':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <circle cx="40" cy="42" r="22" stroke="#DFCA9B" strokeWidth="1.3" fill="#C9A86A" fillOpacity="0.09" />
          <circle cx="40" cy="42" r="16.5" stroke="#C9A86A" strokeWidth="0.9" strokeDasharray="2 2" />
          <circle cx="40" cy="42" r="9.5" stroke="#DFCA9B" strokeWidth="0.95" />
          <path d="M40 14V20M36.5 14A3.5 3.5 0 1 1 43.5 14" stroke="#DFCA9B" strokeWidth="1.1" />
          <path d="M22 42H58M40 24V60" stroke="#C9A86A" strokeOpacity="0.6" strokeWidth="0.85" />
          <path d="M27 29L53 55" stroke="#F2E4C4" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="40" cy="42" r="2.4" fill="#F2E4C4" />
        </svg>
      );

    case 'pressed-nightshade-folio':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="36" stroke="#C9A86A" strokeOpacity="0.28" strokeWidth="0.9" />
          <rect
            x="21"
            y="18"
            width="38"
            height="44"
            fill="#EDE3CE"
            fillOpacity="0.12"
            stroke="#DFCA9B"
            strokeWidth="1.1"
          />
          <path d="M40 53V26" stroke="#DFCA9B" strokeWidth="1.1" strokeLinecap="round" />
          <path
            d="M40 31C34 29 31 25 32 22C36 23 39 27 40 31ZM40 37C46 35 49 31 48 28C44 29 41 33 40 37ZM40 43C34 41 30 37 31 34C35 35 39 39 40 43ZM40 48C46 46 49 42 48 39C44 40 41 44 40 48Z"
            fill="#C9A86A"
            fillOpacity="0.28"
            stroke="#DFCA9B"
            strokeWidth="0.9"
          />
          <path d="M24 57H56" stroke="#7A2323" strokeWidth="1.8" />
        </svg>
      );

    case 'velvet-key-box':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="36" stroke="#C9A86A" strokeOpacity="0.28" strokeWidth="0.9" />
          <path
            d="M20 34L27 22H53L60 34H20Z"
            fill="#6B1B21"
            fillOpacity="0.55"
            stroke="#DFCA9B"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <rect
            x="20"
            y="34"
            width="40"
            height="24"
            fill="#430E12"
            fillOpacity="0.65"
            stroke="#DFCA9B"
            strokeWidth="1.2"
          />
          <rect x="36" y="34" width="8" height="6" fill="#C9A86A" />
          <circle cx="40" cy="47" r="4" stroke="#DFCA9B" strokeWidth="1" />
          <path d="M40 49V53" stroke="#DFCA9B" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );
  }
}

export function SecretReadingRoomPage() {
  const { state, roomId, navigateTo, toggleSound } = useArchive();
  const prefersReducedMotion = useReducedMotion();
  const room = state.secretReadingRoom || createDefaultSecretReadingRoomState();
  const hostVerified = isHostVerifiedInSession(roomId);

  const [activeFocus, setActiveFocus] = useState<ReadingRoomFocus>('desk');
  const [candleMode, setCandleMode] = useState<'warm' | 'dim'>(room.candlelightLevel);
  const [selectedBookId, setSelectedBookId] = useState<string>(SECRET_ROOM_BOOKSHELF_VOLUMES[0].id);
  const [cabinetTested, setCabinetTested] = useState(false);
  const [portraitIlluminated, setPortraitIlluminated] = useState(false);

  useEffect(() => {
    setCandleMode(room.candlelightLevel);
  }, [room.candlelightLevel]);

  const canEnter = room.isOpen || hostVerified;

  useEffect(() => {
    if (!canEnter) return;
    if (state.soundEnabled) {
      archiveAudio.setAtmosphereScene('hearth-fire');
    } else if (!state.archivistEnhancements?.atmosphereActive) {
      archiveAudio.setAtmosphereScene(null);
    }
    return () => {
      if (!state.archivistEnhancements?.atmosphereActive) {
        archiveAudio.setAtmosphereScene(null);
      }
    };
  }, [canEnter, state.soundEnabled, state.archivistEnhancements?.atmosphereActive]);

  if (!canEnter) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <div className="relative archival-folio-ornate p-8 sm:p-12 text-center">
          <CornerFiligree position="top-left" className="absolute top-2.5 left-2.5" />
          <CornerFiligree position="top-right" className="absolute top-2.5 right-2.5" />
          <CornerFiligree position="bottom-left" className="absolute bottom-2.5 left-2.5" />
          <CornerFiligree position="bottom-right" className="absolute bottom-2.5 right-2.5" />

          <div className="inline-flex items-center justify-center w-14 h-14 border border-[#C9A86A]/40 bg-[#091711] text-[#DFCA9B] mb-5">
            <DoorClosed className="w-6 h-6" strokeWidth={1.25} />
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
            Private Wing · East Corridor
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F2E4C4] mb-4">
            The Secret Reading Room Is Closed
          </h1>
          <p className="text-sm sm:text-base text-[#BFB49C] max-w-lg mx-auto leading-relaxed">
            Behind the dark oak paneling, the candles remain unlit for now. Return to the main
            Archive, and the host may open this chamber later during the evening.
          </p>

          <ArchivalDivider className="max-w-xs mx-auto my-7" />

          <button
            type="button"
            onClick={() => navigateTo('prologue')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.4} />
            <span>Return to The Archive</span>
          </button>
        </div>
      </div>
    );
  }

  const selectedBook =
    SECRET_ROOM_BOOKSHELF_VOLUMES.find((b) => b.id === selectedBookId) ||
    SECRET_ROOM_BOOKSHELF_VOLUMES[0];

  const selectedCatalogObject =
    SECRET_ROOM_DECORATIVE_OBJECTS.find((obj) => obj.id === room.decorativeObjectId) ||
    SECRET_ROOM_DECORATIVE_OBJECTS[0];

  const handleSelectFocus = (focus: ReadingRoomFocus) => {
    archiveAudio.playTick();
    setActiveFocus(focus);
  };

  const handleTryCabinetLock = () => {
    archiveAudio.playLockClick();
    setCabinetTested(true);
  };

  const handleTogglePortraitLight = () => {
    archiveAudio.playTick();
    setPortraitIlluminated((prev) => !prev);
  };

  const handleSelectBook = (bookId: string) => {
    archiveAudio.playPageTurn();
    setSelectedBookId(bookId);
  };

  const handleToggleCandleMode = () => {
    archiveAudio.playTick();
    setCandleMode((prev) => (prev === 'warm' ? 'dim' : 'warm'));
  };

  const hasHostPlacement = room.placementKind !== 'none';

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-7 sm:space-y-9">
      {!room.isOpen && hostVerified && (
        <div className="border border-[#C9A86A]/55 bg-[#163326]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#F2E4C4]">
            <strong className="font-mono uppercase tracking-[0.14em] text-[#DFCA9B]">
              Host Preview:
            </strong>{' '}
            The Secret Reading Room is currently closed to guests. Open it from the Host Desk when
            you wish them to enter.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('host-desk')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A] text-[#F2E4C4] hover:bg-[#091711] text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
            <span>Host Desk</span>
          </button>
        </div>
      )}

      {/* Architectural Room Header */}
      <header className="relative archival-folio p-5 sm:p-7">
        <CornerFiligree position="top-left" className="absolute top-2 left-2" />
        <CornerFiligree position="top-right" className="absolute top-2 right-2" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#C9A86A]">
              Private Wing · Beyond the Oak Bookcase
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F2E4C4] tracking-wide">
              The Secret Reading Room
            </h1>
            <p className="text-xs sm:text-sm text-[#BFB49C] max-w-2xl leading-relaxed">
              A quiet Victorian chamber kept off the main investigation floor—warmed by tall
              beeswax tapers, seasoned mahogany shelving, and an oak hearth. Pause here freely at
              any point in the evening.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleCandleMode}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/45 bg-[#0A1812] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0"
            >
              <Flame
                className={`w-3.5 h-3.5 ${
                  candleMode === 'warm' ? 'text-[#E8B15C]' : 'text-[#A88749]'
                }`}
                strokeWidth={1.35}
              />
              <span>{candleMode === 'warm' ? 'Warm Candlelight' : 'Low Ember Glow'}</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className={`inline-flex items-center gap-1.5 px-3 py-2 border text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 ${
                state.soundEnabled
                  ? 'border-[#C9A86A]/55 bg-[#122A20] text-[#F2E4C4] hover:border-[#C9A86A]'
                  : 'border-[#C9A86A]/30 bg-[#0A1812] text-[#BFB49C] hover:border-[#C9A86A]/65'
              }`}
            >
              {state.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#DFCA9B]" strokeWidth={1.35} />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#BFB49C]" strokeWidth={1.35} />
              )}
              <span>{state.soundEnabled ? 'Hearth Fire On' : 'Hearth Fire Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('prologue')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/55 bg-[#11281E] text-[#F2E4C4] hover:bg-[#183629] text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
              <span>Leave Room</span>
            </button>
          </div>
        </div>
      </header>

      {/* Panoramic Victorian Chamber Visual Stage */}
      <section aria-label="Interactive View of The Secret Reading Room" className="archival-folio-ornate p-2 sm:p-3">
        <div className="relative w-full aspect-[16/9] min-h-[260px] bg-[#07130E] overflow-hidden border border-[#C9A86A]/30">
          <img
            src={roomPanoramaImg}
            alt="A candlelit Victorian secret reading room with floor-to-ceiling mahogany bookshelves, a glass-fronted locked cabinet, an antique writing desk, a glowing hearth, and a gilt-framed portrait."
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-[filter] duration-700 ${
              candleMode === 'dim' ? 'brightness-[0.68] contrast-[1.08]' : 'brightness-95 contrast-[1.02]'
            }`}
          />

          {/* Dynamic atmospheric candlelight glow overlay */}
          {!prefersReducedMotion ? (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              animate={{
                opacity: candleMode === 'warm' ? [0.78, 0.96, 0.84, 0.94, 0.78] : [0.45, 0.56, 0.48],
              }}
              transition={{
                duration: 5.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                background:
                  candleMode === 'warm'
                    ? 'radial-gradient(circle at 48% 34%, rgba(232, 168, 72, 0.16) 0%, rgba(190, 118, 42, 0.08) 38%, rgba(6, 16, 12, 0.42) 85%)'
                    : 'radial-gradient(circle at 48% 36%, rgba(198, 120, 44, 0.14) 0%, rgba(6, 16, 12, 0.62) 72%)',
              }}
            />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  candleMode === 'warm'
                    ? 'radial-gradient(circle at 48% 34%, rgba(232, 168, 72, 0.14) 0%, rgba(6, 16, 12, 0.38) 82%)'
                    : 'radial-gradient(circle at 48% 36%, rgba(198, 120, 44, 0.12) 0%, rgba(6, 16, 12, 0.58) 72%)',
              }}
            />
          )}

          {/* Subtle vignette for readable caption & brass markers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06100C]/90 via-transparent to-[#06100C]/35"
          />

          {/* 5 Interactive Brass Reticle Hotspots */}
          {ROOM_HOTSPOTS.map((spot) => {
            const isFocused = activeFocus === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => handleSelectFocus(spot.id)}
                aria-label={`Inspect ${spot.label}: ${spot.subtitle}`}
                aria-pressed={isFocused}
                style={{ left: spot.xPercent, top: spot.yPercent }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 z-10 focus-visible:outline-2 focus-visible:outline-[#F2E4C4]"
              >
                <span
                  className={`flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rotate-45 border transition-all duration-300 ${
                    isFocused
                      ? 'bg-[#C9A86A] border-[#F2E4C4] text-[#091711] shadow-[0_0_22px_rgba(223,202,155,0.7)] scale-110'
                      : 'bg-[#091711]/80 border-[#C9A86A]/75 text-[#DFCA9B] hover:bg-[#163326] hover:border-[#F2E4C4]'
                  }`}
                >
                  <span
                    className={`-rotate-45 block w-2 h-2 border border-current ${
                      isFocused ? 'bg-[#091711]' : 'bg-[#DFCA9B]/75'
                    }`}
                  />
                </span>
                <span
                  className={`hidden sm:block pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-2 px-2.5 py-1 bg-[#06100C]/92 border border-[#C9A86A]/55 text-[10px] font-mono uppercase tracking-[0.14em] text-[#F2E4C4] whitespace-nowrap transition-opacity ${
                    isFocused ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {spot.label}
                </span>
              </button>
            );
          })}

          <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-5 sm:right-5 flex flex-wrap items-end justify-between gap-2 pointer-events-none">
            <div>
              <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                Select any brass diamond in the room
              </p>
              <p className="font-display text-lg sm:text-xl text-[#F2E4C4]">
                {ROOM_HOTSPOTS.find((s) => s.id === activeFocus)?.label} —{' '}
                <span className="italic text-[#DFCA9B] font-normal text-base sm:text-lg">
                  {ROOM_HOTSPOTS.find((s) => s.id === activeFocus)?.subtitle}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Host's Placement on the Antique Desk (Visible whenever Host placed something) */}
      {hasHostPlacement && (
        <section
          aria-label="Placed on the Antique Desk by Your Host"
          className="relative archival-folio p-5 sm:p-8"
        >
          <CornerFiligree position="top-left" className="absolute top-2 left-2" />
          <CornerFiligree position="top-right" className="absolute top-2 right-2" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-6 border-b border-[#C9A86A]/25">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.35} />
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2E4C4]">
                Resting on the Antique Desk Tonight
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
              {room.placementKind === 'message'
                ? 'Host Correspondence'
                : room.placementKind === 'document'
                  ? 'Placed Document'
                  : 'Curiosity on Display'}
            </span>
          </div>

          {room.placementKind === 'message' && (
            <div className="relative archival-parchment-sheet p-6 sm:p-9 max-w-3xl mx-auto">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7D6232] mb-1">
                    Note Left Upon the Blotter
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#241B14]">
                    {room.messageTitle || 'A Quiet Note from Your Host'}
                  </h3>
                </div>
                <WaxSealEmblem label="HOST" className="w-12 h-12 shrink-0" />
              </div>
              <div className="border-t border-[#8A6C34]/30 pt-4 space-y-3 text-sm sm:text-base text-[#2E2219] leading-relaxed whitespace-pre-line font-serif">
                {room.messageBody}
              </div>
              {room.messageSignature.trim() && (
                <p className="font-script text-2xl sm:text-3xl text-[#5A1E22] mt-6 text-right">
                  {room.messageSignature}
                </p>
              )}
            </div>
          )}

          {room.placementKind === 'document' && (
            <div className="relative archival-parchment-sheet p-6 sm:p-9 max-w-3xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#8A6C34]/35">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7D6232]">
                  {room.documentReference || 'PRIVATE COLLECTION · FOLIO'}
                </span>
                <FileText className="w-4 h-4 text-[#7D6232]" strokeWidth={1.3} />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#241B14] mb-4">
                {room.documentTitle || 'Archival Folio'}
              </h3>
              <p className="text-sm sm:text-base text-[#291F17] leading-relaxed whitespace-pre-line font-serif archival-dropcap-dark">
                {room.documentBody}
              </p>
              {room.documentNote.trim() && (
                <p className="mt-5 pt-3 border-t border-[#8A6C34]/25 text-xs italic text-[#5B4834]">
                  {room.documentNote}
                </p>
              )}
            </div>
          )}

          {room.placementKind === 'object' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center max-w-3xl mx-auto archival-card p-6 sm:p-8">
              <div className="md:col-span-4 flex flex-col items-center justify-center p-5 bg-[#06100C] border border-[#C9A86A]/35">
                <DecorativeObjectArtwork
                  objectId={room.decorativeObjectId}
                  className="w-24 h-24 sm:w-28 sm:h-28"
                />
                <span className="mt-3 font-mono text-[9px] uppercase tracking-[0.18em] text-[#C9A86A]/85 text-center">
                  Placed Keepsake
                </span>
              </div>
              <div className="md:col-span-8 space-y-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
                  {selectedCatalogObject.provenance}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2E4C4]">
                  {room.decorativeObjectLabel || selectedCatalogObject.label}
                </h3>
                <p className="text-sm text-[#EDE3CE]/90 leading-relaxed">
                  {room.decorativeObjectNote || selectedCatalogObject.defaultNote}
                </p>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Curatorial Inspection Deck: Five Room Features */}
      <section aria-label="Explore Features of the Room" className="archival-folio p-5 sm:p-8">
        <nav
          aria-label="Reading Room Corners"
          className="flex items-center gap-2 sm:gap-4 overflow-x-auto pb-3 mb-7 border-b border-[#C9A86A]/25 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {(
            [
              { id: 'desk', label: 'Antique Desk', icon: Mail },
              { id: 'bookshelves', label: 'Bookshelves', icon: BookOpen },
              { id: 'candlelight', label: 'Candlelight', icon: Flame },
              { id: 'cabinet', label: 'Locked Cabinet', icon: Lock },
              { id: 'portrait', label: 'Mysterious Portrait', icon: Eye },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeFocus === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectFocus(id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs uppercase tracking-[0.15em] border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/25 bg-[#0A1812] text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.35} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Feature 1: Antique Desk */}
        {activeFocus === 'desk' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-6 bg-[#07130E] border border-[#C9A86A]/35 overflow-hidden">
              <img
                src={deskDetailImg}
                alt="Close-up of the candlelit antique mahogany desk with forest-green leather blotter, brass candlestick, crystal inkwell, feather quill, and brass spectacles."
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="lg:col-span-6 space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                Alcove Feature I · Partner Desk
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#F2E4C4]">
                The Candlelit Antique Desk
              </h2>
              <p className="text-sm text-[#EDE3CE]/88 leading-relaxed">
                Polished walnut and forest-green leather absorb the amber light of the brass
                candelabra. An uncapped crystal inkwell, swan-feather quill, and wire-rimmed reading
                spectacles rest neatly at the upper corner as though someone stepped away only a
                moment ago.
              </p>
              <FleuronDivider className="my-4" />
              {hasHostPlacement ? (
                <div className="archival-card p-4 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#DFCA9B]">
                    Host Placement Active
                  </p>
                  <p className="text-xs sm:text-sm text-[#BFB49C] leading-relaxed">
                    Your host has placed{' '}
                    <span className="text-[#F2E4C4] font-medium">
                      {room.placementKind === 'message'
                        ? `a personal message (“${room.messageTitle}”)`
                        : room.placementKind === 'document'
                          ? `a document (“${room.documentTitle}”)`
                          : room.decorativeObjectLabel || selectedCatalogObject.label}
                    </span>{' '}
                    upon this blotter, displayed in full just above.
                  </p>
                </div>
              ) : (
                <p className="text-xs italic text-[#BFB49C]">
                  The leather blotter is brushed clean tonight, quiet except for the warm puddle of
                  candlelight and dry parchment at its margin.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Feature 2: Bookshelves */}
        {activeFocus === 'bookshelves' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            <div className="lg:col-span-5 space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                Alcove Feature II · Private Shelving
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#F2E4C4]">
                The Mahogany Bookshelves
              </h2>
              <p className="text-xs sm:text-sm text-[#BFB49C] leading-relaxed mb-4">
                Draw any volume lightly from the shelf to read its binding ledger and opening
                passage.
              </p>

              <div className="space-y-2.5">
                {SECRET_ROOM_BOOKSHELF_VOLUMES.map((vol) => {
                  const selected = vol.id === selectedBook.id;
                  return (
                    <button
                      key={vol.id}
                      type="button"
                      onClick={() => handleSelectBook(vol.id)}
                      className={`w-full text-left p-3.5 border transition-colors ${
                        selected
                          ? 'bg-[#163326] border-[#C9A86A] text-[#F2E4C4]'
                          : 'bg-[#091711]/85 border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/60 hover:text-[#DFCA9B]'
                      }`}
                    >
                      <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        {vol.callNumber}
                      </span>
                      <span className="block font-display text-lg font-semibold mt-0.5">
                        {vol.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 flex items-center">
              <div className="archival-parchment-sheet p-6 sm:p-9 w-full">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7D6232] mb-1">
                  {selectedBook.callNumber}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#241B14] mb-2">
                  {selectedBook.title}
                </h3>
                <p className="text-xs italic text-[#5B4834] pb-4 mb-5 border-b border-[#8A6C34]/30">
                  Binding: {selectedBook.binding}
                </p>
                <p className="font-serif text-base sm:text-lg text-[#291F17] leading-relaxed archival-dropcap-dark">
                  {selectedBook.excerpt}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Feature 3: Candlelight & Hearth */}
        {activeFocus === 'candlelight' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-6">
              <div className="relative bg-[#07130E] border border-[#C9A86A]/35 p-8 sm:p-12 overflow-hidden text-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      candleMode === 'warm'
                        ? 'radial-gradient(circle at 50% 48%, rgba(232, 165, 68, 0.32) 0%, rgba(122, 58, 22, 0.14) 48%, rgba(7, 19, 14, 0.96) 86%)'
                        : 'radial-gradient(circle at 50% 52%, rgba(196, 114, 42, 0.22) 0%, rgba(7, 19, 14, 0.96) 72%)',
                  }}
                />
                <div className="relative z-10 flex flex-col items-center space-y-4">
                  <div className="w-16 h-16 border border-[#C9A86A]/45 bg-[#091711]/85 flex items-center justify-center">
                    <Flame
                      className={`w-8 h-8 ${
                        candleMode === 'warm' ? 'text-[#F0C06E]' : 'text-[#C98A42]'
                      }`}
                      strokeWidth={1.2}
                    />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl text-[#F2E4C4]">
                    {candleMode === 'warm' ? 'Beeswax Tapers Lit High' : 'Quiet Hearth Embers'}
                  </p>
                  <p className="text-xs text-[#DFCA9B]/85 max-w-sm leading-relaxed">
                    Six wall sconces and the tall brass desk candelabra bathe the timber in molten
                    amber while oak logs settle across the hearthstones.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                Alcove Feature III · Candlelight &amp; Fireplace
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#F2E4C4]">
                Candlelight &amp; Hearth Atmosphere
              </h2>
              <p className="text-sm text-[#EDE3CE]/88 leading-relaxed">
                Adjust the warmth of the tapers or listen to the crackle of the library grate as
                conversations pause between chapters.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    archiveAudio.playTick();
                    setCandleMode('warm');
                  }}
                  className={`px-4 py-2 text-xs uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                    candleMode === 'warm'
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/35 text-[#DFCA9B] hover:border-[#C9A86A]'
                  }`}
                >
                  Warm Candlelight
                </button>
                <button
                  type="button"
                  onClick={() => {
                    archiveAudio.playTick();
                    setCandleMode('dim');
                  }}
                  className={`px-4 py-2 text-xs uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                    candleMode === 'dim'
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/35 text-[#DFCA9B] hover:border-[#C9A86A]'
                  }`}
                >
                  Low Ember Glow
                </button>
                <button
                  type="button"
                  onClick={toggleSound}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.14em] border border-[#C9A86A]/45 bg-[#0A1812] text-[#F2E4C4] hover:border-[#C9A86A] transition-colors whitespace-nowrap shrink-0"
                >
                  {state.soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-[#DFCA9B]" strokeWidth={1.35} />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-[#BFB49C]" strokeWidth={1.35} />
                  )}
                  <span>{state.soundEnabled ? 'Mute Crackling Hearth' : 'Hear Crackling Hearth'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Feature 4: Locked Cabinet */}
        {activeFocus === 'cabinet' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-5 bg-[#07130E] border border-[#C9A86A]/35 overflow-hidden">
              <img
                src={cabinetDetailImg}
                alt="Tall carved mahogany and beveled leaded-glass locked cabinet holding velvet shelves, brass astrolabe, antique scroll, and apothecary glass."
                referrerPolicy="no-referrer"
                className="w-full aspect-[3/4] object-cover"
              />
            </div>
            <div className="lg:col-span-7 space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                Alcove Feature IV · Beveled Glass Case
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#F2E4C4]">
                The Locked Curio Cabinet
              </h2>
              <p className="text-sm text-[#EDE3CE]/88 leading-relaxed">
                Behind leaded diamond glass and burgundy velvet sit a tarnished brass astrolabe,
                folded parchment rolls, and stoppered apothecary bottles. A small brass key rests
                half-turned inside the escutcheon.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleTryCabinetLock}
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9A86A]/65 bg-[#122A20] text-[#F2E4C4] hover:bg-[#173629] text-xs uppercase tracking-[0.15em] transition-colors whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
                  <span>Try the Brass Latch</span>
                </button>
              </div>

              {cabinetTested && (
                <div className="archival-card p-4 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#DFCA9B]">
                    Preservation Latch Fastened
                  </p>
                  <p className="text-xs sm:text-sm text-[#BFB49C] leading-relaxed">
                    The brass key shifts slightly with a dry metallic click and rests against the
                    warding plate. These keepsakes remain sealed behind glass solely for
                    safekeeping—no clue or cipher waits inside.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Feature 5: Mysterious Portrait */}
        {activeFocus === 'portrait' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-5 relative bg-[#07130E] border border-[#C9A86A]/35 overflow-hidden">
              <img
                src={portraitDetailImg}
                alt="Mysterious shadowed Victorian oil portrait in an ornate gilt frame against dark emerald library paneling."
                referrerPolicy="no-referrer"
                className={`w-full aspect-[3/4] object-cover transition-all duration-700 ${
                  portraitIlluminated
                    ? 'brightness-110 contrast-[1.04]'
                    : 'brightness-[0.82] contrast-[1.08]'
                }`}
              />
              {portraitIlluminated && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 46% 36%, rgba(242, 210, 142, 0.24) 0%, transparent 64%)',
                  }}
                />
              )}
            </div>

            <div className="lg:col-span-7 space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
                Alcove Feature V · East Wall Study
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#F2E4C4]">
                The Mysterious Portrait
              </h2>
              <p className="text-sm text-[#EDE3CE]/88 leading-relaxed">
                Mounted inside deeply carved acanthus gilt, the dark canvas offers no brass nameplate
                along its lower rail. When the sconces dip, the figure recedes almost wholly into
                lacquer and shadow; raised light catches fine impasto along the collar and eyes.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleTogglePortraitLight}
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9A86A]/65 bg-[#122A20] text-[#F2E4C4] hover:bg-[#173629] text-xs uppercase tracking-[0.15em] transition-colors whitespace-nowrap shrink-0"
                >
                  <Compass className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
                  <span>{portraitIlluminated ? 'Lower the Taper' : 'Hold Candlelight Closer'}</span>
                </button>
              </div>

              <div className="archival-card p-4 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                  Gallery Ledger · Unattributed Oil on Linen
                </p>
                <p className="text-xs sm:text-sm text-[#BFB49C] leading-relaxed italic">
                  {portraitIlluminated
                    ? 'Warm candlelight reveals subtle craquelure across the background and a faint crimson cuff partially obscured beneath dark varnish.'
                    : 'Provenance unrecorded in the main index; kept quietly above the oak dado since the room was first paneled.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
