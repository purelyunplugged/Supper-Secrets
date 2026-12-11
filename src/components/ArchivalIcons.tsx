import React from 'react';
import { UnknownWorkSymbol } from '../types/archive';

// Fine-line Victorian literary divider (zero clock imagery)
export function ArchivalDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 my-6 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C9A86A]/35 to-[#C9A86A]/60" />
      <svg
        width="26"
        height="18"
        viewBox="0 0 28 20"
        fill="none"
        className="text-[#C9A86A]/85 shrink-0"
      >
        <path
          d="M14 2L18 10L14 18L10 10L14 2Z"
          fill="#C9A86A"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="0.75"
        />
        <path d="M2 10H9M19 10H26" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" />
        <circle cx="14" cy="10" r="1.2" fill="currentColor" />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C9A86A]/35 to-[#C9A86A]/60" />
    </div>
  );
}

export function FleuronDivider({ className = '' }: { className?: string }) {
  return <ArchivalDivider className={className} />;
}

export function ArchivalCrest({ className = 'w-12 h-12 text-[#C9A86A]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="32" cy="32" r="29" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="32" cy="32" r="24.5" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.7" />
      {/* Open folio & key emblem */}
      <path
        d="M17 41V21.5C21.5 19.8 27.5 20.5 32 23.2C36.5 20.5 42.5 19.8 47 21.5V41C42.2 39.2 36.5 40 32 42.8C27.5 40 21.8 39.2 17 41Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M32 23.2V42.8" stroke="currentColor" strokeWidth="0.9" />
      <path
        d="M21 26.5H28M21 30.5H27.5M36 26.5H43M36.5 30.5H43"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <circle cx="32" cy="14" r="2.6" stroke="currentColor" strokeWidth="0.9" />
      <path d="M29.4 14H24M34.6 14H40" stroke="currentColor" strokeOpacity="0.55" strokeWidth="0.75" strokeLinecap="round" />
      <path d="M26 48.5L32 51.5L38 48.5" stroke="currentColor" strokeOpacity="0.65" strokeWidth="0.85" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Photo-inspired gold filigree & antique skeleton key divider (used in Chapter IV & Epilogue)
export function KeyFiligreeDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-6 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C9A86A]/35 to-[#C9A86A]/65" />
      <svg
        width="108"
        height="22"
        viewBox="0 0 108 22"
        fill="none"
        className="text-[#C9A86A]/90 shrink-0"
      >
        {/* Left scrollwork */}
        <path
          d="M2 11H24C28 11 30 7 34 7C37 7 39 9.5 39 11C39 12.5 37 15 34 15C31 15 30 13 30 11"
          stroke="currentColor"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
        {/* Central antique brass key */}
        <circle cx="48" cy="11" r="4.2" stroke="currentColor" strokeWidth="0.85" />
        <circle cx="48" cy="11" r="1.5" stroke="currentColor" strokeWidth="0.65" />
        <path
          d="M52.2 11H66M61 11V14.5M64.5 11V15"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeLinecap="round"
        />
        {/* Right scrollwork */}
        <path
          d="M106 11H84C80 11 78 7 74 7C71 7 69 9.5 69 11C69 12.5 71 15 74 15C77 15 78 13 78 11"
          stroke="currentColor"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C9A86A]/35 to-[#C9A86A]/65" />
    </div>
  );
}

// Photo-inspired fine-line corner gold ornament
export function CornerFiligree({
  position,
  className = '',
}: {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}) {
  const rotation =
    position === 'top-left'
      ? ''
      : position === 'top-right'
        ? 'scale-x-[-1]'
        : position === 'bottom-left'
          ? 'scale-y-[-1]'
          : 'scale-[-1]';

  const hasCustomPlacement =
    /\b(absolute|fixed|relative|sticky)\b/.test(className) ||
    /\b(top|bottom|left|right)-/.test(className);

  const defaultPlacement = hasCustomPlacement
    ? ''
    : position === 'top-left'
      ? 'absolute top-2.5 left-2.5'
      : position === 'top-right'
        ? 'absolute top-2.5 right-2.5'
        : position === 'bottom-left'
          ? 'absolute bottom-2.5 left-2.5'
          : 'absolute bottom-2.5 right-2.5';

  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none text-[#C9A86A]/55 ${rotation} ${defaultPlacement} ${className}`}
    >
      <path d="M2 24V2H24" stroke="currentColor" strokeWidth="0.8" />
      <path d="M2 14C6 14 14 6 14 2" stroke="currentColor" strokeWidth="0.7" />
      <path
        d="M5 5C8 8 11 8 13 6C15 4 19 4 21 6"
        stroke="currentColor"
        strokeWidth="0.65"
        strokeLinecap="round"
      />
      <circle cx="5.5" cy="5.5" r="1" fill="currentColor" />
    </svg>
  );
}

// Deep crimson wax seal with botanical rose embossing inspired by the invitation photo
export function WaxSealEmblem({ label = 'AR', className = '' }: { label?: string; className?: string }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center w-14 h-14 rounded-full border border-[#C9A86A]/40 bg-[radial-gradient(circle_at_35%_30%,#8F282E_0%,#64181D_60%,#430E12_100%)] shadow-[0_8px_20px_rgba(0,0,0,0.6),inset_0_2px_6px_rgba(255,210,190,0.16),inset_0_-3px_8px_rgba(0,0,0,0.55)] shrink-0 ${className}`}
      aria-hidden="true"
    >
      <div className="w-10 h-10 rounded-full border border-[#DFCA9B]/40 flex items-center justify-center">
        <span className="font-display text-xs font-semibold tracking-widest text-[#F0DFB8]">
          {label}
        </span>
      </div>
    </div>
  );
}

// Crimson archival ink stamp for classified archive briefings and supervision notices
export function ArchivalStamp({
  label,
  className = '',
}: {
  label: string;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex items-center justify-center -rotate-6 select-none border-[1.5px] border-[#B43D43]/85 bg-[#64181D]/20 px-1 py-1 shadow-[0_4px_14px_rgba(0,0,0,0.35)] shrink-0 ${className}`}
      aria-label={label}
    >
      <div className="border border-[#B43D43]/50 px-3.5 py-1.5">
        <span className="block font-display text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#D86E73] whitespace-nowrap">
          {label}
        </span>
      </div>
    </div>
  );
}

export function ConfidentialStamp({ className = '' }: { className?: string }) {
  return <ArchivalStamp label="CONFIDENTIAL" className={className} />;
}

export function UnderSupervisionStamp({ className = '' }: { className?: string }) {
  return <ArchivalStamp label="UNDER SUPERVISION" className={className} />;
}

// Delicate copperplate-style hairline SVG symbols
export function UnknownWorkSymbolIcon({
  symbol,
  variant = 'dark-on-ivory',
  className = 'w-14 h-14',
}: {
  symbol: UnknownWorkSymbol;
  variant?: 'dark-on-ivory' | 'gold-on-forest';
  className?: string;
}) {
  const strokeMain = variant === 'dark-on-ivory' ? '#292119' : '#DFCA9B';
  const strokeSubtle = variant === 'dark-on-ivory' ? '#5A4A3A' : '#C9A86A';
  const strokeAccent =
    symbol === 'green-light'
      ? variant === 'dark-on-ivory'
        ? '#146C43'
        : '#6EE7B7'
      : symbol === 'red-rose' || symbol === 'wax-seal'
        ? variant === 'dark-on-ivory'
          ? '#8B1E24'
          : '#D96B70'
        : symbol === 'fleur-de-lis'
          ? variant === 'dark-on-ivory'
            ? '#1E3A6D'
            : '#93C5FD'
          : symbol === 'second-star'
            ? variant === 'dark-on-ivory'
              ? '#1A4B42'
              : '#A7F3D0'
            : strokeMain;

  switch (symbol) {
    case 'white-rabbit':
      // Elegant white rabbit illustration with a small antique brass key
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="29" stroke={strokeMain} strokeOpacity="0.24" strokeWidth="0.7" />
          {/* Ears */}
          <path
            d="M27.5 28C24.8 19.8 24.5 12 27.6 11C30.2 10.2 31.4 17.5 31.4 25.5"
            fill={variant === 'dark-on-ivory' ? '#FFFFFF' : '#EDE3CE'}
            fillOpacity={variant === 'dark-on-ivory' ? 0.9 : 0.14}
            stroke={strokeMain}
            strokeWidth="0.85"
            strokeLinecap="round"
          />
          <path
            d="M36.5 28C39.2 19.8 39.5 12 36.4 11C33.8 10.2 32.6 17.5 32.6 25.5"
            fill={variant === 'dark-on-ivory' ? '#FFFFFF' : '#EDE3CE'}
            fillOpacity={variant === 'dark-on-ivory' ? 0.9 : 0.14}
            stroke={strokeMain}
            strokeWidth="0.85"
            strokeLinecap="round"
          />
          {/* Head */}
          <ellipse
            cx="32"
            cy="34.5"
            rx="9.2"
            ry="8.5"
            fill={variant === 'dark-on-ivory' ? '#FFFFFF' : '#EDE3CE'}
            fillOpacity={variant === 'dark-on-ivory' ? 0.9 : 0.12}
            stroke={strokeMain}
            strokeWidth="0.85"
          />
          <circle cx="28.5" cy="33" r="0.9" fill={strokeMain} />
          <circle cx="35.5" cy="33" r="0.9" fill={strokeMain} />
          <path d="M30.8 37.2L32 38.4L33.2 37.2" stroke={strokeMain} strokeWidth="0.75" strokeLinecap="round" />
          <path
            d="M24 36.5H19.5M24.5 38.8H20.5M40 36.5H44.5M39.5 38.8H43.5"
            stroke={strokeMain}
            strokeOpacity="0.45"
            strokeWidth="0.65"
            strokeLinecap="round"
          />
          {/* Small brass skeleton key beneath */}
          <circle cx="23.5" cy="49" r="3" stroke={strokeSubtle} strokeWidth="0.85" />
          <path
            d="M26.5 49H42M37.5 49V52M40.5 49V52.5"
            stroke={strokeSubtle}
            strokeWidth="0.85"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'green-light':
      // Mysterious green beacon reflected across dark water
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="29" stroke={strokeMain} strokeOpacity="0.24" strokeWidth="0.7" />
          {/* Soft green halo */}
          <circle cx="32" cy="21" r="10.5" fill={strokeAccent} fillOpacity="0.14" />
          <circle cx="32" cy="21" r="5" stroke={strokeAccent} strokeWidth="0.85" />
          <circle cx="32" cy="21" r="1.9" fill={strokeAccent} />
          {/* Lantern rays & post */}
          <path
            d="M32 10V13M22 14L24.2 16M42 14L39.8 16M18 21H21M43 21H46"
            stroke={strokeAccent}
            strokeWidth="0.75"
            strokeLinecap="round"
          />
          <path d="M29 27.5L26.5 41H37.5L35 27.5" stroke={strokeMain} strokeWidth="0.8" strokeLinejoin="round" />
          {/* Horizon & dark water ripples */}
          <path d="M13 41H51" stroke={strokeMain} strokeWidth="0.8" strokeLinecap="round" />
          <path
            d="M23 45H41M26 48.5H38M29 52H35"
            stroke={strokeAccent}
            strokeOpacity="0.7"
            strokeWidth="0.85"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'red-rose':
      // Dark red antique botanical rose
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="29" stroke={strokeMain} strokeOpacity="0.24" strokeWidth="0.7" />
          <path
            d="M32 13C25.5 13 20.5 17.8 20.5 24C20.5 31.8 32 38 32 38C32 38 43.5 31.8 43.5 24C43.5 17.8 38.5 13 32 13Z"
            fill={strokeAccent}
            fillOpacity="0.16"
            stroke={strokeAccent}
            strokeWidth="0.85"
          />
          <path
            d="M25.5 22C25.5 18.8 28.4 16.5 32 16.5C35.6 16.5 38.5 18.8 38.5 22C38.5 26 32 30 32 30C32 30 25.5 26 25.5 22Z"
            stroke={strokeAccent}
            strokeWidth="0.8"
          />
          <path
            d="M29.5 21.5C29.5 20.2 30.6 19.3 32 19.3C33.4 19.3 34.5 20.2 34.5 21.5C34.5 23.2 32 25 32 25C32 25 29.5 23.2 29.5 21.5Z"
            stroke={strokeAccent}
            strokeWidth="0.7"
          />
          <path d="M32 38V52" stroke={strokeMain} strokeWidth="0.85" strokeLinecap="round" />
          <path d="M32 43.5C35.8 41 39.8 41.5 41.8 44C38.6 46.5 34.6 46 32 43.5Z" stroke={strokeMain} strokeWidth="0.75" />
          <path d="M32 46.2C28.2 44.2 24.8 44.6 23.2 47C26.2 49.2 29.8 48.6 32 46.2Z" stroke={strokeMain} strokeWidth="0.75" />
        </svg>
      );

    case 'creature':
      // Classical engraved silhouette / Victorian profile etching (non-cartoon)
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="29" stroke={strokeMain} strokeOpacity="0.24" strokeWidth="0.7" />
          {/* Inner cameo oval */}
          <ellipse cx="32" cy="32" rx="19" ry="23" stroke={strokeMain} strokeOpacity="0.22" strokeWidth="0.65" />
          {/* Classical silhouette profile facing right */}
          <path
            d="M24 51C24.5 46 25.5 42.5 25.5 39.5C23 38 21.8 34.8 22 30.8C21.5 26 23 20.5 26.8 17.5C30.2 14.8 35 15 37.8 18.2C39.2 19.8 39.5 22 39.3 24L41.8 28.5L39.6 29.8L40 32.5L38.6 33.4L39 35.8C38.5 37.8 36.2 38.8 34.2 39.2L34.5 42.5C36.8 44.2 39.2 47 40.5 51"
            fill={strokeMain}
            fillOpacity="0.12"
            stroke={strokeMain}
            strokeWidth="0.85"
            strokeLinejoin="round"
          />
          {/* Fine copperplate scar & collar etching lines */}
          <path d="M31.5 24.5L34.5 26M32 27.5L34 25.5" stroke={strokeSubtle} strokeWidth="0.65" strokeLinecap="round" />
          <path d="M24.2 45.5L32 48L39 45.5" stroke={strokeMain} strokeOpacity="0.55" strokeWidth="0.7" />
        </svg>
      );

    case 'magnifying-lens':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="29" stroke={strokeMain} strokeOpacity="0.24" strokeWidth="0.7" />
          <circle cx="28" cy="27" r="12" fill={strokeSubtle} fillOpacity="0.08" stroke={strokeMain} strokeWidth="0.95" />
          <circle cx="28" cy="27" r="9.2" stroke={strokeSubtle} strokeOpacity="0.6" strokeWidth="0.65" />
          <path d="M22.5 24.5C24 21.8 27 20.5 30 21" stroke={strokeSubtle} strokeWidth="0.75" strokeLinecap="round" />
          <path d="M36.5 35.5L47.5 46.5" stroke={strokeMain} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M36.5 35.5L47.5 46.5" stroke={strokeSubtle} strokeWidth="0.8" strokeLinecap="round" />
        </svg>
      );

    case 'wax-seal':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="29" stroke={strokeMain} strokeOpacity="0.24" strokeWidth="0.7" />
          <path
            d="M32 14C36 14 38 16.5 41.5 17C45 17.5 48 20.5 47.5 24C47 27.5 50 30 49.5 33.5C49 37 46 39 45.5 42.5C45 46 41 48 37.5 47.5C34 47 32 50 28.5 49.5C25 49 23 46 19.5 45.5C16 45 14 41 14.5 37.5C15 34 12.5 31.5 13 28C13.5 24.5 16.5 22.5 17 19C17.5 15.5 21 14.5 24.5 15C28 15.5 29.5 14 32 14Z"
            fill={strokeAccent}
            fillOpacity="0.16"
            stroke={strokeAccent}
            strokeWidth="0.85"
          />
          <circle cx="32" cy="32" r="10.5" stroke={strokeSubtle} strokeWidth="0.8" />
          <path d="M27 32L32 25L37 32L32 39L27 32Z" stroke={strokeSubtle} strokeWidth="0.75" />
        </svg>
      );

    case 'fleur-de-lis':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="29" stroke={strokeMain} strokeOpacity="0.24" strokeWidth="0.7" />
          <path
            d="M32 12C35.2 19 35.2 28 32 36C28.8 28 28.8 19 32 12Z"
            fill={strokeAccent}
            fillOpacity="0.18"
            stroke={strokeSubtle}
            strokeWidth="0.85"
          />
          <path
            d="M31.5 36C25 36 18.5 31 19.5 24C20.2 20.5 24.5 20.5 26 24.5C27.2 28 28.5 32.5 31.5 36Z"
            fill={strokeAccent}
            fillOpacity="0.14"
            stroke={strokeMain}
            strokeWidth="0.85"
          />
          <path
            d="M32.5 36C39 36 45.5 31 44.5 24C43.8 20.5 39.5 20.5 38 24.5C36.8 28 35.5 32.5 32.5 36Z"
            fill={strokeAccent}
            fillOpacity="0.14"
            stroke={strokeMain}
            strokeWidth="0.85"
          />
          <path d="M22 39H42" stroke={strokeSubtle} strokeWidth="1" strokeLinecap="round" />
          <path d="M27 39L24.5 49H39.5L37 39" stroke={strokeMain} strokeWidth="0.8" strokeLinejoin="round" />
        </svg>
      );

    case 'second-star':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="29" stroke={strokeMain} strokeOpacity="0.24" strokeWidth="0.7" />
          <path
            d="M32 13L35.2 25.8L48 29L35.2 32.2L32 45L28.8 32.2L16 29L28.8 25.8L32 13Z"
            fill={strokeAccent}
            fillOpacity="0.18"
            stroke={strokeSubtle}
            strokeWidth="0.85"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="18" r="2.2" fill={strokeSubtle} />
          <path d="M20 49C25 45 39 45 44 49" stroke={strokeMain} strokeOpacity="0.55" strokeWidth="0.8" strokeLinecap="round" />
        </svg>
      );
  }
}

export function CipherSymbolIcon({
  symbol,
  symbolOverride,
  variant = 'gold-on-forest',
  className = 'w-12 h-12',
}: {
  symbol: 'rose' | 'creature' | 'rabbit' | 'green-light';
  symbolOverride?: UnknownWorkSymbol;
  variant?: 'dark-on-ivory' | 'gold-on-forest';
  className?: string;
}) {
  const mapped: UnknownWorkSymbol =
    symbolOverride ||
    (symbol === 'rose'
      ? 'red-rose'
      : symbol === 'rabbit'
        ? 'white-rabbit'
        : symbol === 'green-light'
          ? 'green-light'
          : 'creature');
  return <UnknownWorkSymbolIcon symbol={mapped} variant={variant} className={className} />;
}
