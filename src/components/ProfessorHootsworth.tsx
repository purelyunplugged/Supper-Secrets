import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Feather, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { OwlMood } from '../types/archive';

interface ProfessorHootsworthSvgProps {
  mood?: OwlMood;
  reducedMotion?: boolean;
  closingLedger?: boolean;
  className?: string;
}

export function ProfessorHootsworthSvg({
  mood = 'idle',
  reducedMotion: reducedMotionProp,
  closingLedger = false,
  className = 'w-24 h-24',
}: ProfessorHootsworthSvgProps) {
  const { state } = useArchive();
  const osReduced = useReducedMotion();
  const reduced =
    Boolean(reducedMotionProp) ||
    Boolean(osReduced) ||
    Boolean(state.archivistEnhancements?.owlSettings?.reducedMotion);

  const headTilt =
    mood === 'thinking'
      ? -7
      : mood === 'greeting'
        ? 4
        : mood === 'surprise'
          ? 2
          : mood === 'achievement'
            ? -3
            : 0;

  const isGreeting = mood === 'greeting';
  const isSpeaking = mood === 'speaking';
  const isSurprise = mood === 'surprise';
  const isAchievement = mood === 'achievement';

  return (
    <motion.svg
      viewBox="0 0 180 190"
      fill="none"
      aria-hidden="true"
      className={className}
      animate={
        reduced
          ? undefined
          : mood === 'achievement'
            ? { y: [0, -3, 0] }
            : { y: [0, -1.5, 0] }
      }
      transition={
        reduced
          ? undefined
          : {
              duration: mood === 'achievement' ? 2.4 : 4.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }
      }
    >
      <defs>
        <radialGradient id="hootsworthGlow" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#C9A86A" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#091711" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hootsworthWaistcoat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A3B2C" />
          <stop offset="100%" stopColor="#0C1F17" />
        </linearGradient>
        <linearGradient id="hootsworthPlumage" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#745132" />
          <stop offset="100%" stopColor="#4A321D" />
        </linearGradient>
      </defs>

      {/* Ambient Library Halo */}
      <circle cx="90" cy="94" r="78" fill="url(#hootsworthGlow)" />
      <circle
        cx="90"
        cy="94"
        r="74"
        stroke="#C9A86A"
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeDasharray="3 5"
      />

      {/* Perch / Brass Desk Rail */}
      <path
        d="M32 170 H148"
        stroke="#C9A86A"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      <circle cx="32" cy="170" r="3" fill="#C9A86A" fillOpacity="0.75" />
      <circle cx="148" cy="170" r="3" fill="#C9A86A" fillOpacity="0.75" />

      {/* Tail feathers behind perch */}
      <path
        d="M74 156 L66 179 L82 174 L90 182 L98 174 L114 179 L106 156 Z"
        fill="#4A321D"
        stroke="#2B1C10"
        strokeWidth="1.2"
      />

      {/* Body & Layered Coat */}
      <ellipse
        cx="90"
        cy="124"
        rx="40"
        ry="42"
        fill="url(#hootsworthPlumage)"
        stroke="#2A1B0F"
        strokeWidth="1.4"
      />

      {/* Forest-Green Waistcoat */}
      <path
        d="M58 106 C60 135 68 159 90 163 C112 159 120 135 122 106 C112 99 68 99 58 106 Z"
        fill="url(#hootsworthWaistcoat)"
        stroke="#C9A86A"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      {/* Cream Shirt V-Front */}
      <path
        d="M78 96 L90 124 L102 96 Z"
        fill="#EDE0C6"
        stroke="#C9A86A"
        strokeWidth="0.8"
      />
      {/* Brass Waistcoat Buttons & Watch Chain */}
      <circle cx="90" cy="132" r="2.1" fill="#DFCA9B" />
      <circle cx="90" cy="143" r="2.1" fill="#DFCA9B" />
      <circle cx="90" cy="154" r="2.1" fill="#DFCA9B" />
      <path
        d="M68 136 Q79 147 90 143 Q101 147 112 136"
        stroke="#C9A86A"
        strokeWidth="1.1"
        strokeOpacity="0.8"
        fill="none"
      />

      {/* Crimson Archival Bow Tie */}
      <path d="M90 103 L78 97 L78 109 Z" fill="#6B1B21" stroke="#3E0F13" strokeWidth="0.9" />
      <path d="M90 103 L102 97 L102 109 Z" fill="#6B1B21" stroke="#3E0F13" strokeWidth="0.9" />
      <circle cx="90" cy="103" r="3" fill="#8E242D" stroke="#C9A86A" strokeWidth="0.8" />

      {/* Left Wing */}
      <motion.path
        d="M52 104 C37 115 37 142 52 154 C59 144 62 126 60 107 Z"
        fill="#5D4126"
        stroke="#2A1B0F"
        strokeWidth="1.3"
        style={{ transformOrigin: '56px 108px' }}
        animate={
          reduced
            ? undefined
            : isGreeting
              ? { rotate: [0, 14, 4, 14, 0] }
              : isAchievement
                ? { rotate: [0, 10, 0] }
                : undefined
        }
        transition={
          reduced
            ? undefined
            : { duration: 2.1, repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* Right Wing (Holds Ledger or Quill / Stamp) */}
      <motion.g
        style={{ transformOrigin: '124px 108px' }}
        animate={
          reduced
            ? undefined
            : isAchievement
              ? { rotate: [0, -14, -4, -14, 0] }
              : isGreeting
                ? { rotate: [0, -8, 0] }
                : undefined
        }
        transition={
          reduced
            ? undefined
            : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <path
          d="M128 104 C143 115 143 142 128 154 C121 144 118 126 120 107 Z"
          fill="#5D4126"
          stroke="#2A1B0F"
          strokeWidth="1.3"
        />
        {/* Miniature Leather Ledger & Gold Quill */}
        {closingLedger ? (
          <g transform="translate(115, 130)">
            <rect
              x="0"
              y="0"
              width="24"
              height="18"
              rx="1.5"
              fill="#6B1B21"
              stroke="#C9A86A"
              strokeWidth="1.1"
            />
            <line x1="5" y1="0" x2="5" y2="18" stroke="#C9A86A" strokeWidth="1" />
            <circle cx="15" cy="9" r="3" fill="#C9A86A" />
          </g>
        ) : (
          <g transform="translate(116, 126)">
            <rect
              x="0"
              y="2"
              width="22"
              height="17"
              rx="1"
              fill="#F4EDE0"
              stroke="#8A6C34"
              strokeWidth="1.1"
            />
            <line x1="11" y1="2" x2="11" y2="19" stroke="#8A6C34" strokeWidth="0.9" />
            <line x1="3" y1="7" x2="9" y2="7" stroke="#5A4A3A" strokeWidth="0.8" />
            <line x1="3" y1="11" x2="9" y2="11" stroke="#5A4A3A" strokeWidth="0.8" />
            <line x1="13" y1="7" x2="19" y2="7" stroke="#5A4A3A" strokeWidth="0.8" />
            <path d="M21 0 L15 15" stroke="#DFCA9B" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M21 0 L26 -4 L23 4 Z" fill="#EDE0C6" />
          </g>
        )}
      </motion.g>

      {/* Talons clasping perch */}
      <path
        d="M73 163 C72 169 75 172 78 172 M78 163 C78 169 80 172 82 172 M98 163 C98 169 100 172 102 172 M103 163 C103 169 106 172 108 172"
        stroke="#C9A86A"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Head Group (Tilts & Nods Gently) */}
      <motion.g
        style={{ transformOrigin: '90px 85px' }}
        animate={
          reduced
            ? { rotate: headTilt }
            : mood === 'speaking'
              ? { rotate: [headTilt - 2, headTilt + 3, headTilt - 1] }
              : closingLedger
                ? { rotate: [0, 3, 0], y: [0, 1.5, 0] }
                : { rotate: [headTilt, headTilt + 1.5, headTilt] }
        }
        transition={
          reduced
            ? undefined
            : { duration: mood === 'speaking' ? 1.8 : 4, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        {/* Ear Feather Tufts */}
        <path d="M56 50 L44 33 L67 42 Z" fill="#4A321D" stroke="#2A1B0F" strokeWidth="1.2" />
        <path d="M124 50 L136 33 L113 42 Z" fill="#4A321D" stroke="#2A1B0F" strokeWidth="1.2" />

        {/* Head Silhouette */}
        <ellipse
          cx="90"
          cy="68"
          rx="36"
          ry="31"
          fill="url(#hootsworthPlumage)"
          stroke="#2A1B0F"
          strokeWidth="1.4"
        />

        {/* Facial Cream Discs */}
        <circle cx="74" cy="68" r="17" fill="#EDE0C6" stroke="#B6996A" strokeWidth="0.9" />
        <circle cx="106" cy="68" r="17" fill="#EDE0C6" stroke="#B6996A" strokeWidth="0.9" />

        {/* Expressive Eyes with Periodic Blink */}
        <motion.g
          style={{ transformOrigin: '90px 67px' }}
          animate={
            reduced
              ? undefined
              : isSurprise
                ? { scaleY: [1, 1.12, 1] }
                : { scaleY: [1, 1, 0.08, 1, 1] }
          }
          transition={
            reduced
              ? undefined
              : isSurprise
                ? { duration: 1.5, repeat: Infinity }
                : { duration: 5.2, times: [0, 0.9, 0.94, 0.98, 1], repeat: Infinity }
          }
        >
          <circle cx="74" cy="67" r={isSurprise ? 8.2 : 7.2} fill="#17130E" />
          <circle cx="106" cy="67" r={isSurprise ? 8.2 : 7.2} fill="#17130E" />
          <circle cx="74" cy="67" r="4.6" fill="#C9A86A" />
          <circle cx="106" cy="67" r="4.6" fill="#C9A86A" />
          <circle cx="74" cy="67" r="2.6" fill="#091711" />
          <circle cx="106" cy="67" r="2.6" fill="#091711" />
          {/* Specular gleam */}
          <circle cx="71.8" cy="64.8" r="1.4" fill="#F9F4E8" />
          <circle cx="103.8" cy="64.8" r="1.4" fill="#F9F4E8" />
        </motion.g>

        {/* Expressive Brow Ridge */}
        <path
          d={
            mood === 'thinking'
              ? 'M60 55 Q74 58 84 61 M96 58 Q108 51 120 55'
              : mood === 'surprise'
                ? 'M60 52 Q74 47 85 53 M95 53 Q106 47 120 52'
                : 'M61 55 Q74 52 84 57 M96 57 Q106 52 119 55'
          }
          stroke="#4A321D"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Antique Brass Round Spectacles */}
        <circle cx="74" cy="67" r="12.5" stroke="#C9A86A" strokeWidth="2.1" fill="#F9F4E8" fillOpacity="0.06" />
        <circle cx="106" cy="67" r="12.5" stroke="#C9A86A" strokeWidth="2.1" fill="#F9F4E8" fillOpacity="0.06" />
        <path d="M86.5 66 Q90 63.5 93.5 66" stroke="#C9A86A" strokeWidth="2" />
        {/* Spectacle Chain */}
        <path
          d="M118.5 69 Q124 85 117 104"
          stroke="#C9A86A"
          strokeWidth="0.9"
          strokeDasharray="1.5 2"
          strokeOpacity="0.8"
        />

        {/* Beak */}
        <motion.path
          d={
            isSpeaking
              ? 'M86 73 L90 84 L94 73 Z'
              : 'M85.5 72 L90 81 L94.5 72 Z'
          }
          fill="#C9A86A"
          stroke="#6E5225"
          strokeWidth="0.9"
          animate={
            reduced || !isSpeaking
              ? undefined
              : { scaleY: [1, 1.18, 0.92, 1.15, 1] }
          }
          style={{ transformOrigin: '90px 73px' }}
          transition={reduced ? undefined : { duration: 0.7, repeat: Infinity }}
        />
      </motion.g>
    </motion.svg>
  );
}

interface HootsworthCompanionCardProps {
  mood?: OwlMood;
  title?: string;
  line: string;
  compact?: boolean;
  dismissible?: boolean;
  className?: string;
}

export function HootsworthCompanionCard({
  mood = 'speaking',
  title = 'Professor Hootsworth · Keeper of the Archive',
  line,
  compact = false,
  dismissible = true,
  className = '',
}: HootsworthCompanionCardProps) {
  const { state } = useArchive();
  const [dismissed, setDismissed] = useState(false);

  const owlEnabled = state.archivistEnhancements?.features?.owlGuide ?? true;
  if (!owlEnabled || dismissed || !line.trim()) {
    return null;
  }

  return (
    <aside
      aria-label="Note from Professor Hootsworth"
      className={`border border-[#C9A86A]/40 bg-[#0A1A13]/95 text-[#EDE3CE] shadow-[0_12px_28px_rgba(0,0,0,0.45)] ${
        compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
      } ${className}`}
    >
      <div className="flex items-start gap-3.5 sm:gap-4">
        <div className="shrink-0 bg-[#07130E] border border-[#C9A86A]/35 p-1.5">
          <ProfessorHootsworthSvg
            mood={mood}
            className={compact ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-16 h-16 sm:w-20 sm:h-20'}
          />
        </div>

        <div className="flex-1 min-w-0 text-left">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
              <Feather className="w-3 h-3 shrink-0" strokeWidth={1.25} />
              <span className="truncate">{title}</span>
            </p>
            {dismissible && (
              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Dismiss Archivist note"
                className="p-1 text-[#BFB49C]/75 hover:text-[#DFCA9B] transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.3} />
              </button>
            )}
          </div>
          <p
            className={`font-serif italic text-[#F2E4C4]/95 leading-snug ${
              compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}
          >
            “{line}”
          </p>
        </div>
      </div>
    </aside>
  );
}
