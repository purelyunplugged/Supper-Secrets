import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Armchair, BookOpen, Flame, MonitorOff, Moon, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { AtmosphereSceneId } from '../types/archive';
import { archiveAudio } from '../utils/sound';
import { CornerFiligree, FleuronDivider } from './ArchivalIcons';
import { ProfessorHootsworthSvg } from './ProfessorHootsworth';

function getCurrentChapterDisplayTitle(unlocked: Record<string, boolean>): string {
  if (unlocked.epilogue) return 'Epilogue — The Truth';
  if (unlocked['final-cipher']) return 'Chapter IV — The Final Cipher';
  if (unlocked['six-word-story']) return 'Chapter III — The Six-Word Story';
  if (unlocked.witnesses) return 'Chapter II — The Witnesses';
  if (unlocked['four-stories']) return 'Chapter I — The Four Stories';
  return 'Prologue — An Incident in the Archive';
}

const DUST_MOTES = [
  { left: '14%', top: '24%', delay: 0, dur: 8.5 },
  { left: '28%', top: '42%', delay: 1.4, dur: 9.8 },
  { left: '44%', top: '18%', delay: 2.8, dur: 11 },
  { left: '62%', top: '34%', delay: 0.7, dur: 8.9 },
  { left: '78%', top: '22%', delay: 2.1, dur: 10.4 },
  { left: '86%', top: '52%', delay: 3.2, dur: 9.2 },
];

const RAIN_STREAKS = [
  { x: 185, delay: 0, dur: 1.8 },
  { x: 204, delay: 0.5, dur: 1.5 },
  { x: 223, delay: 1.1, dur: 1.9 },
  { x: 242, delay: 0.3, dur: 1.6 },
  { x: 260, delay: 0.9, dur: 1.75 },
  { x: 274, delay: 1.4, dur: 1.55 },
];

const SCENE_META: Record<
  AtmosphereSceneId,
  {
    roomSubtitle: string;
    footerLabel: string;
    backdropGradient: string;
    defaultLine: string;
  }
> = {
  'hearth-fire': {
    roomSubtitle: 'Calm Hearth & Emberlight · Ambient Display',
    footerLabel: 'Hearth & Reading Lamps Lit · Professor Hootsworth on Watch',
    backdropGradient:
      'radial-gradient(ellipse at 50% 62%, rgba(201,115,42,0.2) 0%, rgba(17,40,30,0.45) 45%, rgba(5,14,10,0.98) 85%)',
    defaultLine:
      'The hearth is lit, the brass lamps are trimmed, and the shelves await your next quiet deliberation.',
  },
  'library-armchairs': {
    roomSubtitle: 'Grand Library & Wingback Chairs · Ambient Display',
    footerLabel: 'Wingback Armchairs & Green Banker’s Lamp Lit · Shelves in Repose',
    backdropGradient:
      'radial-gradient(ellipse at 50% 56%, rgba(201,168,106,0.18) 0%, rgba(18,52,38,0.5) 48%, rgba(5,14,10,0.98) 86%)',
    defaultLine:
      'Two deep leather chairs stand beside the lamp-lit table while centuries of bindings keep silent company.',
  },
  'moonlit-study': {
    roomSubtitle: 'Moonlit Study & Turning Pages · Ambient Display',
    footerLabel: 'Silver Rain Beyond the Arch · Candlelight & Turning Pages',
    backdropGradient:
      'radial-gradient(ellipse at 50% 42%, rgba(114,149,191,0.16) 0%, rgba(14,34,32,0.52) 48%, rgba(4,10,12,0.98) 86%)',
    defaultLine:
      'Rain brushes the tall leaded panes as a lone candle turns the quiet pages of the night.',
  },
};

function HearthFireScene({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 460 185" className="w-full h-auto mx-auto" aria-hidden="true">
      <defs>
        <radialGradient id="hearthWarmth" cx="50%" cy="75%" r="55%">
          <stop offset="0%" stopColor="#E68A3C" stopOpacity="0.48" />
          <stop offset="65%" stopColor="#9E4222" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#07130E" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="460" height="185" fill="#07130E" />
      <ellipse cx="230" cy="135" rx="195" ry="98" fill="url(#hearthWarmth)" />

      {/* Left & Right Tall Bookshelves */}
      {[16, 42, 68, 94, 344, 370, 396, 422].map((bx, idx) => (
        <g key={bx}>
          <rect
            x={bx}
            y={22 + (idx % 3) * 4}
            width="18"
            height={72 - (idx % 3) * 4}
            fill={idx % 2 === 0 ? '#3E1C1A' : '#183629'}
            stroke="#C9A86A"
            strokeOpacity="0.4"
            strokeWidth="0.8"
          />
          <line
            x1={bx + 3}
            y1={36}
            x2={bx + 15}
            y2={36}
            stroke="#C9A86A"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
        </g>
      ))}
      <line x1="10" y1="94" x2="124" y2="94" stroke="#785B2A" strokeWidth="3" />
      <line x1="336" y1="94" x2="450" y2="94" stroke="#785B2A" strokeWidth="3" />

      {/* Fireplace Mantel & Glowing Hearth */}
      <rect
        x="148"
        y="52"
        width="164"
        height="114"
        fill="#12211B"
        stroke="#8A6C34"
        strokeWidth="1.5"
      />
      <rect
        x="138"
        y="44"
        width="184"
        height="11"
        fill="#261C15"
        stroke="#C9A86A"
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      <path
        d="M174 166 V108 C174 84 286 84 286 108 V166 Z"
        fill="#1E100C"
        stroke="#C9A86A"
        strokeOpacity="0.4"
        strokeWidth="1.2"
      />

      {/* Glowing Logs */}
      <rect x="196" y="152" width="68" height="7" rx="3" fill="#3B2016" />
      <rect x="206" y="147" width="48" height="6" rx="3" fill="#4D2818" />

      {/* Hearth Fire Flames */}
      <motion.g
        style={{ transformOrigin: '230px 154px' }}
        animate={
          reduced
            ? undefined
            : { scaleY: [0.94, 1.09, 0.97, 1.06, 0.94], opacity: [0.85, 1, 0.9] }
        }
        transition={reduced ? undefined : { duration: 2.3, repeat: Infinity }}
      >
        <path
          d="M204 156 C203 128 220 114 230 100 C240 114 257 128 256 156 Z"
          fill="#B84B24"
        />
        <path
          d="M213 156 C213 137 224 125 230 116 C236 125 247 137 247 156 Z"
          fill="#E89E3C"
        />
        <path
          d="M222 156 C222 145 227 137 230 132 C233 137 238 145 238 156 Z"
          fill="#F7E4A6"
        />
      </motion.g>

      {/* Rising Embers */}
      {!reduced &&
        [216, 230, 243].map((ex, idx) => (
          <motion.circle
            key={ex}
            cx={ex}
            cy={132}
            r="1.4"
            fill="#F7C97E"
            animate={{ y: [0, -28], opacity: [0, 0.9, 0] }}
            transition={{
              duration: 2.4 + idx * 0.45,
              delay: idx * 0.65,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
        ))}

      {/* Left & Right Candlesticks */}
      {[158, 302].map((cx) => (
        <g key={cx}>
          <rect x={cx - 4} y="31" width="8" height="13" fill="#EDE0C6" />
          <motion.ellipse
            cx={cx}
            cy="26"
            rx="3.2"
            ry="5"
            fill="#F4C152"
            animate={
              reduced ? undefined : { scaleY: [0.9, 1.15, 0.95], opacity: [0.8, 1, 0.85] }
            }
            transition={reduced ? undefined : { duration: 1.6, repeat: Infinity }}
          />
        </g>
      ))}

      {/* Hearth Shelf Base */}
      <rect
        x="18"
        y="164"
        width="424"
        height="12"
        fill="#261B13"
        stroke="#C9A86A"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
    </svg>
  );
}

function LibraryArmchairsScene({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 460 185" className="w-full h-auto mx-auto" aria-hidden="true">
      <defs>
        <radialGradient id="libraryLampGlow" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#F2CE7E" stopOpacity="0.38" />
          <stop offset="55%" stopColor="#265A40" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#07130E" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="460" height="185" fill="#07130E" />
      <ellipse cx="230" cy="108" rx="195" ry="96" fill="url(#libraryLampGlow)" />

      {/* Tall Mahogany Bookcase Wall */}
      <rect
        x="22"
        y="14"
        width="416"
        height="128"
        fill="#102119"
        stroke="#785B2A"
        strokeWidth="1.5"
      />
      {[46, 86, 126].map((shelfY) => (
        <line
          key={shelfY}
          x1="22"
          y1={shelfY}
          x2="438"
          y2={shelfY}
          stroke="#8A6C34"
          strokeWidth="2.5"
        />
      ))}
      {/* Row of Bound Volumes */}
      {[34, 56, 78, 102, 126, 152, 294, 318, 342, 366, 392, 414].map((bx, i) => (
        <g key={bx}>
          <rect
            x={bx}
            y={20 + (i % 3) * 3}
            width="14"
            height={25 - (i % 3) * 3}
            fill={i % 3 === 0 ? '#5C1E22' : i % 3 === 1 ? '#1C4130' : '#4A3420'}
            stroke="#C9A86A"
            strokeOpacity="0.35"
            strokeWidth="0.7"
          />
          <rect
            x={bx + 2}
            y={54 + ((i + 1) % 3) * 3}
            width="13"
            height={31 - ((i + 1) % 3) * 3}
            fill={i % 2 === 0 ? '#3A2319' : '#183629'}
            stroke="#C9A86A"
            strokeOpacity="0.35"
            strokeWidth="0.7"
          />
        </g>
      ))}

      {/* Central Arched Alcove Frame */}
      <path
        d="M178 142 V44 C178 20 282 20 282 44 V142 Z"
        fill="#0B1913"
        stroke="#C9A86A"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />

      {/* Left Wingback Leather Armchair */}
      <g>
        <path
          d="M58 164 V108 C58 92 72 86 92 86 C112 86 124 92 124 108 V164 Z"
          fill="#4A1A1E"
          stroke="#C9A86A"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <rect
          x="52"
          y="124"
          width="14"
          height="36"
          rx="4"
          fill="#5C2227"
          stroke="#C9A86A"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <rect
          x="116"
          y="124"
          width="14"
          height="36"
          rx="4"
          fill="#5C2227"
          stroke="#C9A86A"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <rect x="64" y="138" width="54" height="16" rx="3" fill="#68272D" />
        <rect x="64" y="158" width="8" height="10" fill="#2A1A12" />
        <rect x="110" y="158" width="8" height="10" fill="#2A1A12" />
      </g>

      {/* Right Wingback Leather Armchair */}
      <g>
        <path
          d="M336 164 V108 C336 92 348 86 368 86 C388 86 402 92 402 108 V164 Z"
          fill="#1B3C2D"
          stroke="#C9A86A"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <rect
          x="330"
          y="124"
          width="14"
          height="36"
          rx="4"
          fill="#214937"
          stroke="#C9A86A"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <rect
          x="394"
          y="124"
          width="14"
          height="36"
          rx="4"
          fill="#214937"
          stroke="#C9A86A"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <rect x="342" y="138" width="54" height="16" rx="3" fill="#275540" />
        <rect x="342" y="158" width="8" height="10" fill="#2A1A12" />
        <rect x="388" y="158" width="8" height="10" fill="#2A1A12" />
      </g>

      {/* Center Reading Table & Banker's Lamp */}
      <rect x="176" y="128" width="108" height="9" rx="2" fill="#3B2719" stroke="#C9A86A" strokeOpacity="0.5" />
      <rect x="224" y="137" width="12" height="30" fill="#2A1B11" />
      <rect x="206" y="164" width="48" height="5" fill="#3B2719" />

      {/* Green Banker's Lamp */}
      <rect x="192" y="122" width="16" height="6" fill="#C9A86A" />
      <rect x="198" y="101" width="4" height="22" fill="#C9A86A" />
      <path d="M188 102 C188 94 212 94 212 102 Z" fill="#22684B" stroke="#DFCA9B" strokeWidth="1" />
      <motion.ellipse
        cx="200"
        cy="112"
        rx="22"
        ry="10"
        fill="#F4D588"
        animate={reduced ? undefined : { opacity: [0.16, 0.28, 0.16] }}
        transition={reduced ? undefined : { duration: 3.4, repeat: Infinity }}
      />

      {/* Open Reading Volume with Soft Turning Page */}
      <path d="M225 126 Q240 120 250 126 L250 128 Q238 124 225 128 Z" fill="#EFE3CC" />
      <path d="M250 126 Q262 120 274 126 L274 128 Q262 124 250 128 Z" fill="#E5D4B3" />
      {!reduced && (
        <motion.path
          d="M250 126 Q259 116 266 125"
          fill="none"
          stroke="#FAF4E6"
          strokeWidth="1.5"
          animate={{ opacity: [0, 0.9, 0], rotateY: [0, -140] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Parquet & Persian Runner Base */}
      <rect
        x="18"
        y="168"
        width="424"
        height="10"
        fill="#241912"
        stroke="#C9A86A"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
    </svg>
  );
}

function MoonlitStudyScene({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 460 185" className="w-full h-auto mx-auto" aria-hidden="true">
      <defs>
        <radialGradient id="moonGlow" cx="50%" cy="38%" r="52%">
          <stop offset="0%" stopColor="#9ABCE2" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#1B3A42" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#06100F" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="460" height="185" fill="#06100F" />
      <ellipse cx="230" cy="86" rx="185" ry="90" fill="url(#moonGlow)" />

      {/* Tall Arched Gothic Window */}
      <path
        d="M168 148 V64 C168 24 292 24 292 64 V148 Z"
        fill="#0B1926"
        stroke="#C9A86A"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      {/* Crescent Moon */}
      <circle cx="256" cy="56" r="13" fill="#EAE2C6" opacity="0.9" />
      <circle cx="261" cy="53" r="11" fill="#0B1926" />

      {/* Silver Rain Streaks inside Window */}
      {!reduced &&
        RAIN_STREAKS.map((r, idx) => (
          <motion.line
            key={idx}
            x1={r.x}
            y1={42}
            x2={r.x - 6}
            y2={60}
            stroke="#B6D0EB"
            strokeOpacity="0.42"
            strokeWidth="1"
            animate={{ y: [0, 74], opacity: [0, 0.55, 0] }}
            transition={{ duration: r.dur, delay: r.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}

      {/* Window Mullions */}
      <line x1="230" y1="30" x2="230" y2="148" stroke="#182C26" strokeWidth="3" />
      <line x1="168" y1="88" x2="292" y2="88" stroke="#182C26" strokeWidth="3" />
      <line x1="168" y1="120" x2="292" y2="120" stroke="#182C26" strokeWidth="2.5" />

      {/* Side Drapes / Shelves */}
      {[28, 52, 76, 368, 392, 416].map((bx, i) => (
        <rect
          key={bx}
          x={bx}
          y={28 + (i % 2) * 8}
          width="16"
          height={112 - (i % 2) * 8}
          fill={i % 2 === 0 ? '#142923' : '#2D1A1C'}
          stroke="#C9A86A"
          strokeOpacity="0.32"
          strokeWidth="0.8"
        />
      ))}

      {/* Writing Desk & Candle */}
      <rect
        x="110"
        y="148"
        width="240"
        height="16"
        fill="#241913"
        stroke="#C9A86A"
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      <rect x="148" y="132" width="10" height="16" fill="#F2E4C4" />
      <motion.ellipse
        cx="153"
        cy="126"
        rx="3.4"
        ry="5.5"
        fill="#F4C152"
        animate={reduced ? undefined : { scaleY: [0.9, 1.18, 0.94], opacity: [0.85, 1, 0.9] }}
        transition={reduced ? undefined : { duration: 1.8, repeat: Infinity }}
      />

      {/* Open Folio & Turning Page on Desk */}
      <path d="M210 146 Q230 137 248 146 L248 148 L210 148 Z" fill="#F2E8D0" />
      <path d="M248 146 Q266 137 286 146 L286 148 L248 148 Z" fill="#E3D4B4" />
      {!reduced && (
        <motion.path
          d="M248 146 Q260 132 272 145"
          fill="none"
          stroke="#FFF9EC"
          strokeWidth="1.6"
          animate={{ opacity: [0, 0.95, 0], rotateY: [0, -150] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Desk Shelf Base */}
      <rect
        x="18"
        y="164"
        width="424"
        height="12"
        fill="#1A1511"
        stroke="#C9A86A"
        strokeOpacity="0.4"
        strokeWidth="1"
      />
    </svg>
  );
}

export function ArchiveAtmosphereModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { state, toggleSound, setArchiveAtmosphereActive } = useArchive();
  const osReduced = useReducedMotion();
  const arch = state.archivistEnhancements;
  const reduced = Boolean(osReduced) || Boolean(arch?.owlSettings?.reducedMotion);
  const featureEnabled = Boolean(arch?.features?.atmosphereScreen);
  const activeScene: AtmosphereSceneId = arch?.atmosphereScene || 'hearth-fire';

  useEffect(() => {
    if (isOpen && featureEnabled) {
      archiveAudio.setAtmosphereScene(activeScene);
    } else {
      archiveAudio.setAtmosphereScene(null);
    }
    return () => {
      archiveAudio.setAtmosphereScene(null);
    };
  }, [isOpen, featureEnabled, activeScene]);

  if (!arch || !arch.features?.atmosphereScreen) {
    return null;
  }

  const sceneMeta = SCENE_META[activeScene];
  const currentChapterTitle = getCurrentChapterDisplayTitle(state.unlockedChapters);
  const atmosphericLine = arch.owlDialogue?.atmosphereLine?.trim() || sceneMeta.defaultLine;

  const SceneFooterIcon =
    activeScene === 'library-armchairs'
      ? Armchair
      : activeScene === 'moonlit-study'
        ? Moon
        : Flame;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.45 }}
          role="dialog"
          aria-modal="true"
          aria-label="The Archive Atmosphere Display"
          className="fixed inset-0 z-50 overflow-y-auto bg-[#06100C] text-[#EDE3CE] flex flex-col justify-between"
          style={{
            backgroundImage: sceneMeta.backdropGradient,
          }}
        >
          {/* Subtle Floating Dust Motes */}
          {!reduced && (
            <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
              {DUST_MOTES.map((mote, i) => (
                <motion.span
                  key={i}
                  style={{ left: mote.left, top: mote.top }}
                  animate={{ y: [-12, 14, -12], opacity: [0.15, 0.55, 0.15] }}
                  transition={{
                    duration: mote.dur,
                    delay: mote.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute w-1 h-1 rounded-full bg-[#DFCA9B]"
                />
              ))}
            </div>
          )}

          {/* Top Controls */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-8 pt-4 sm:pt-6">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#C9A86A]/85">
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.25} />
              <span>{sceneMeta.roomSubtitle}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={state.soundEnabled}
                aria-label={state.soundEnabled ? 'Mute Atmosphere Sound' : 'Play Atmosphere Sound'}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/45 bg-[#0A1A13]/85 text-[#DFCA9B] hover:bg-[#142D21] text-[11px] uppercase tracking-[0.14em] transition-colors"
              >
                {state.soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#BFB49C]/80" strokeWidth={1.35} />
                )}
                <span>{state.soundEnabled ? 'Sound On' : 'Sound Off'}</span>
              </button>
              {arch.atmosphereActive && state.activePage === 'host-desk' && (
                <button
                  type="button"
                  onClick={() => {
                    setArchiveAtmosphereActive(false);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#7a2323] bg-[#3B1316]/80 text-[#F7DFDF] hover:bg-[#521A1F] text-[11px] uppercase tracking-[0.14em] transition-colors"
                >
                  <MonitorOff className="w-3.5 h-3.5" strokeWidth={1.3} />
                  <span>End Display for Table</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#0A1A13]/85 text-[#DFCA9B] hover:bg-[#C9A86A] hover:text-[#091711] text-[11px] uppercase tracking-[0.15em] transition-colors"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.4} />
                <span>Close View</span>
              </button>
            </div>
          </div>

          {/* Center Library Illustration & Titles */}
          <div className="relative z-10 max-w-4xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 my-auto text-center">
            <div className="archival-folio-ornate relative p-6 sm:p-10 md:p-12 overflow-hidden">
              <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-80" />
              <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-80" />
              <CornerFiligree position="bottom-left" className="absolute bottom-3 left-3 opacity-80" />
              <CornerFiligree position="bottom-right" className="absolute bottom-3 right-3 opacity-80" />

              <div className="relative max-w-xl mx-auto mb-6 border border-[#C9A86A]/35 bg-[#07130E]/90 p-5 sm:p-7 overflow-hidden">
                {activeScene === 'library-armchairs' ? (
                  <LibraryArmchairsScene reduced={reduced} />
                ) : activeScene === 'moonlit-study' ? (
                  <MoonlitStudyScene reduced={reduced} />
                ) : (
                  <HearthFireScene reduced={reduced} />
                )}

                {arch.features.owlGuide && (
                  <div className="mt-[-76px] sm:mt-[-94px] relative z-10 flex justify-center">
                    <ProfessorHootsworthSvg
                      mood="idle"
                      className="w-28 h-28 sm:w-36 sm:h-36 drop-shadow-[0_12px_26px_rgba(0,0,0,0.8)]"
                    />
                  </div>
                )}
              </div>

              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#C9A86A] mb-2">
                {currentChapterTitle}
              </p>

              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[0.1em] text-[#F2E4C4] mb-4">
                THE CHAPTERED ARCHIVE
              </h2>

              <FleuronDivider className="max-w-xs mx-auto mb-5" />

              <p className="max-w-xl mx-auto font-serif italic text-base sm:text-xl text-[#DFCA9B] leading-relaxed">
                “{atmosphericLine}”
              </p>

              <div className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#BFB49C]/75">
                {activeScene === 'moonlit-study' ? (
                  <BookOpen className="w-3.5 h-3.5 text-[#9ABCE2]" strokeWidth={1.3} />
                ) : (
                  <SceneFooterIcon className="w-3.5 h-3.5 text-[#E89E3C]" strokeWidth={1.3} />
                )}
                <span>{sceneMeta.footerLabel}</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pb-5 text-center px-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#BFB49C]/60">
              Table Ambient Mode · Press Close View anytime to return to your inquiry
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
