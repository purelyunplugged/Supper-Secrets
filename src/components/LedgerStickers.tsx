import React from 'react';
import { LedgerCoverColorId, LedgerStickerId } from '../types/archive';

export interface LedgerColorTheme {
  id: LedgerCoverColorId;
  label: string;
  swatchHex: string;
  coverGradient: string;
  spineGradient: string;
  openBoardBg: string;
  toolbarHoverBg: string;
  plateBg: string;
  sealBg: string;
  borderHex: string;
}

export const LEDGER_COLOR_THEMES: Record<LedgerCoverColorId, LedgerColorTheme> = {
  burgundy: {
    id: 'burgundy',
    label: 'Oxblood Burgundy',
    swatchHex: '#6B1B21',
    coverGradient: 'radial-gradient(circle at 30% 25%, #581B21 0%, #3D1216 54%, #24090B 100%)',
    spineGradient: 'linear-gradient(to right, #170607, #3E1519, transparent)',
    openBoardBg: '#2F1114',
    toolbarHoverBg: '#43181C',
    plateBg: 'linear-gradient(to bottom, #2D1013, #1D090B)',
    sealBg: '#2B0D10',
    borderHex: '#8C6239',
  },
  emerald: {
    id: 'emerald',
    label: 'Archival Emerald',
    swatchHex: '#123626',
    coverGradient: 'radial-gradient(circle at 30% 25%, #163C2B 0%, #0D261B 54%, #07150F 100%)',
    spineGradient: 'linear-gradient(to right, #040D09, #102B1F, transparent)',
    openBoardBg: '#0B2017',
    toolbarHoverBg: '#133224',
    plateBg: 'linear-gradient(to bottom, #0E281C, #07160F)',
    sealBg: '#091B13',
    borderHex: '#9E824C',
  },
  mahogany: {
    id: 'mahogany',
    label: 'Saddle Mahogany',
    swatchHex: '#4E2D1C',
    coverGradient: 'radial-gradient(circle at 30% 25%, #5C3522 0%, #3D2215 54%, #24130B 100%)',
    spineGradient: 'linear-gradient(to right, #160B06, #422517, transparent)',
    openBoardBg: '#2F1A10',
    toolbarHoverBg: '#442618',
    plateBg: 'linear-gradient(to bottom, #2E190F, #1E0F09)',
    sealBg: '#29160D',
    borderHex: '#8E6B3E',
  },
  umber: {
    id: 'umber',
    label: 'Antique Umber',
    swatchHex: '#473B23',
    coverGradient: 'radial-gradient(circle at 30% 25%, #4F4128 0%, #342B1A 54%, #1F190E 100%)',
    spineGradient: 'linear-gradient(to right, #141009, #382E1B, transparent)',
    openBoardBg: '#2A2214',
    toolbarHoverBg: '#3D311E',
    plateBg: 'linear-gradient(to bottom, #2B2314, #1C160C)',
    sealBg: '#241D11',
    borderHex: '#A68952',
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight Slate',
    swatchHex: '#182534',
    coverGradient: 'radial-gradient(circle at 30% 25%, #203144 0%, #141F2B 54%, #0B1219 100%)',
    spineGradient: 'linear-gradient(to right, #070B10, #172330, transparent)',
    openBoardBg: '#111B25',
    toolbarHoverBg: '#1A2837',
    plateBg: 'linear-gradient(to bottom, #131E2A, #0B1219)',
    sealBg: '#101924',
    borderHex: '#9C8354',
  },
};

export const LEDGER_COLOR_LIST: LedgerColorTheme[] = [
  LEDGER_COLOR_THEMES.burgundy,
  LEDGER_COLOR_THEMES.emerald,
  LEDGER_COLOR_THEMES.mahogany,
  LEDGER_COLOR_THEMES.umber,
  LEDGER_COLOR_THEMES.midnight,
];

export interface LedgerStickerDef {
  id: LedgerStickerId;
  label: string;
}

export const LEDGER_STICKER_CATALOG: LedgerStickerDef[] = [
  { id: 'red-rose', label: 'Crimson Rose' },
  { id: 'white-rabbit', label: 'White Rabbit' },
  { id: 'green-light', label: 'Green Light' },
  { id: 'pocket-watch', label: 'Pocket Watch' },
  { id: 'golden-key', label: 'Golden Key' },
  { id: 'drink-me', label: 'Drink Me Phial' },
  { id: 'wax-seal', label: 'Archival Seal' },
  { id: 'quill-ink', label: 'Quill & Ink' },
  { id: 'magnifying-glass', label: 'Search Lens' },
  { id: 'mask', label: 'Masquerade Mask' },
  { id: 'grandfather-clock', label: 'Grandfather Clock' },
  { id: 'hourglass', label: 'Hourglass' },
  { id: 'candlestick', label: 'Brass Candle' },
  { id: 'teacup', label: 'Mad Tea Cup' },
  { id: 'wax-envelope', label: 'Sealed Envelope' },
  { id: 'chalice', label: 'Supper Goblet' },
  { id: 'velvet-book', label: 'Velvet Volume' },
  { id: 'compass', label: 'Brass Compass' },
  { id: 'storm-lightning', label: 'Storm Spark' },
  { id: 'ribbon-bookmark', label: 'Crimson Ribbon' },
];

export function LedgerStickerGraphic({
  stickerId,
  className = 'w-9 h-9',
  sizePx,
}: {
  stickerId: LedgerStickerId;
  className?: string;
  sizePx?: number;
}) {
  const renderGlyph = () => {
    switch (stickerId) {
      case 'red-rose':
        return (
          <g>
            <path d="M24 30 V42" stroke="#1E4632" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M24 36 C19 35 16 32 18 29 C20 30 22 33 24 36 Z" fill="#1E4632" />
            <path d="M24 38 C29 37 32 34 30 31 C28 32 26 35 24 38 Z" fill="#1E4632" />
            <circle cx="24" cy="19" r="9.5" fill="#7B1D26" stroke="#4D0F15" strokeWidth="1.2" />
            <path
              d="M19 18 C20 13 28 13 29 18 C29 23 21 25 18 20"
              fill="none"
              stroke="#F4EDE0"
              strokeOpacity="0.65"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M21 18 C22 15.5 26 15.5 26 18.5 C26 20.5 22.5 21.5 22 19.5"
              fill="none"
              stroke="#F4EDE0"
              strokeOpacity="0.75"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>
        );
      case 'white-rabbit':
        return (
          <g>
            <ellipse cx="20" cy="14" rx="2.6" ry="7.5" transform="rotate(-12 20 14)" fill="#F9F4EA" stroke="#6B542E" strokeWidth="1.4" />
            <ellipse cx="27.5" cy="14" rx="2.6" ry="7.5" transform="rotate(14 27.5 14)" fill="#F9F4EA" stroke="#6B542E" strokeWidth="1.4" />
            <circle cx="24" cy="24" r="6.5" fill="#F9F4EA" stroke="#6B542E" strokeWidth="1.4" />
            <ellipse cx="24" cy="34" rx="7.5" ry="7" fill="#F9F4EA" stroke="#6B542E" strokeWidth="1.4" />
            <circle cx="21.8" cy="23" r="1" fill="#6B1B21" />
            <circle cx="26.2" cy="23" r="1" fill="#6B1B21" />
            <circle cx="24" cy="25.2" r="1.1" fill="#B35C63" />
            <path d="M19 32 L24 35 L29 32" fill="none" stroke="#C9A86A" strokeWidth="1.6" />
          </g>
        );
      case 'green-light':
        return (
          <g>
            <circle cx="24" cy="19" r="11" fill="#1A5C3D" fillOpacity="0.22" />
            <circle cx="24" cy="19" r="7" fill="#237A50" stroke="#0F3B26" strokeWidth="1.4" />
            <circle cx="24" cy="19" r="3" fill="#9BF0C0" />
            <path d="M18 26 H30 L28 32 H20 Z" fill="#8C6D38" stroke="#3E2D14" strokeWidth="1.2" />
            <path d="M22 32 V40 M26 32 V40 M15 40 H33" stroke="#3E2D14" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case 'pocket-watch':
        return (
          <g>
            <circle cx="24" cy="10" r="3.2" fill="none" stroke="#8C6D38" strokeWidth="1.8" />
            <rect x="22" y="12.5" width="4" height="3" fill="#C9A86A" stroke="#5C441D" strokeWidth="1" />
            <circle cx="24" cy="27" r="12" fill="#DFCA9B" stroke="#6B4F22" strokeWidth="2" />
            <circle cx="24" cy="27" r="9.2" fill="#FBF6EA" stroke="#8C6D38" strokeWidth="1" />
            <path d="M24 27 V20.5 M24 27 L28.5 29.5" stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="24" cy="27" r="1.4" fill="#6B1B21" />
          </g>
        );
      case 'golden-key':
        return (
          <g transform="rotate(-35 24 24)">
            <circle cx="14" cy="24" r="6" fill="none" stroke="#A67F3C" strokeWidth="2.8" />
            <circle cx="14" cy="24" r="2.2" fill="#C9A86A" />
            <path d="M20 24 H38" stroke="#A67F3C" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M31 24 V30 M35 24 V29" stroke="#A67F3C" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'drink-me':
        return (
          <g>
            <rect x="20.5" y="9" width="7" height="4.5" rx="1" fill="#8C6D38" />
            <path d="M20 14 H28 L27 18 L32 25 V37 C32 39 30 40 24 40 C18 40 16 39 16 37 V25 L21 18 Z" fill="#D5EAE2" stroke="#123D2B" strokeWidth="1.5" />
            <path d="M17.5 29 H30.5 V36.5 C30.5 38 28.5 38.8 24 38.8 C19.5 38.8 17.5 38 17.5 36.5 Z" fill="#1F6345" fillOpacity="0.6" />
            <rect x="17" y="23" width="14" height="7" fill="#FBF6EA" stroke="#8C6D38" strokeWidth="1" />
            <text x="24" y="28" textAnchor="middle" fontSize="4.6" fontWeight="bold" fill="#6B1B21" fontFamily="serif">
              DRINK
            </text>
          </g>
        );
      case 'wax-seal':
        return (
          <g>
            <path
              d="M24 10 C31 9 37 14 38 21 C39 28 34 36 26 38 C18 39 11 33 10 25 C9 17 16 11 24 10 Z"
              fill="#7A1C23"
              stroke="#470C11"
              strokeWidth="1.4"
            />
            <circle cx="24" cy="24" r="9" fill="none" stroke="#DFCA9B" strokeOpacity="0.7" strokeWidth="1.2" />
            <path d="M19 20 H29 M24 20 V29 M20 29 H28" stroke="#F4EDE0" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        );
      case 'quill-ink':
        return (
          <g>
            <path d="M14 32 H26 L27 40 H13 Z" fill="#1B2A38" stroke="#0D161F" strokeWidth="1.3" />
            <rect x="17" y="28.5" width="6" height="3.5" fill="#8C6D38" />
            <path d="M21 31 C24 20 31 12 37 9 C36 16 32 23 24 28 Z" fill="#F8F2E4" stroke="#6B542E" strokeWidth="1.4" />
            <path d="M20 32 L34 12" stroke="#8C6D38" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        );
      case 'magnifying-glass':
        return (
          <g>
            <circle cx="21" cy="20" r="9.5" fill="#DFEFE8" stroke="#8C6D38" strokeWidth="2.6" />
            <path d="M17 16 C18.5 14 21.5 13.5 23.5 14.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M28 27 L37 37" stroke="#593522" strokeWidth="4" strokeLinecap="round" />
            <path d="M28 27 L31 30" stroke="#C9A86A" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'mask':
        return (
          <g>
            <path
              d="M9 22 C11 16 18 16 24 20 C30 16 37 16 39 22 C39 28 34 32 28 30 C25.5 29 24.5 27 24 27 C23.5 27 22.5 29 20 30 C14 32 9 28 9 22 Z"
              fill="#11281E"
              stroke="#C9A86A"
              strokeWidth="1.8"
            />
            <ellipse cx="17.5" cy="23" rx="3.4" ry="2.2" fill="#F4EDE0" />
            <ellipse cx="30.5" cy="23" rx="3.4" ry="2.2" fill="#F4EDE0" />
            <circle cx="24" cy="18.5" r="1.4" fill="#C9A86A" />
          </g>
        );
      case 'grandfather-clock':
        return (
          <g>
            <path d="M17 14 C17 9 31 9 31 14 V39 H17 Z" fill="#4E2D1C" stroke="#2B160C" strokeWidth="1.4" />
            <rect x="15" y="38" width="18" height="3.5" rx="0.8" fill="#3A2013" />
            <circle cx="24" cy="17.5" r="4.8" fill="#FBF6EA" stroke="#C9A86A" strokeWidth="1.4" />
            <path d="M24 17.5 V14.2 M24 17.5 L26.5 19" stroke="#1C1917" strokeWidth="1.3" strokeLinecap="round" />
            <rect x="20.5" y="25" width="7" height="11" fill="#2A160B" stroke="#C9A86A" strokeOpacity="0.65" strokeWidth="1" />
            <line x1="24" y1="25.5" x2="24" y2="32.5" stroke="#C9A86A" strokeWidth="1.1" />
            <circle cx="24" cy="33.5" r="1.8" fill="#DFCA9B" />
          </g>
        );
      case 'hourglass':
        return (
          <g>
            <rect x="14" y="9" width="20" height="3" rx="1" fill="#8C6D38" />
            <rect x="14" y="36" width="20" height="3" rx="1" fill="#8C6D38" />
            <line x1="16.5" y1="12" x2="16.5" y2="36" stroke="#A67F3C" strokeWidth="1.4" />
            <line x1="31.5" y1="12" x2="31.5" y2="36" stroke="#A67F3C" strokeWidth="1.4" />
            <path
              d="M18 12 H30 L24 23 L30 36 H18 L24 23 Z"
              fill="#EAE4D7"
              fillOpacity="0.7"
              stroke="#6B542E"
              strokeWidth="1.3"
            />
            <path d="M20 35 H28 L24 29 Z" fill="#C9A86A" />
            <path d="M21.5 15 H26.5 L24 19.5 Z" fill="#C9A86A" />
          </g>
        );
      case 'candlestick':
        return (
          <g>
            <path d="M24 9 C26.5 12 26.5 15 24 16.5 C21.5 15 21.5 12 24 9 Z" fill="#E39D2E" />
            <path d="M24 11.5 C25 13 25 14.5 24 15.5 C23 14.5 23 13 24 11.5 Z" fill="#FFF4C2" />
            <rect x="21" y="17.5" width="6" height="12" rx="1" fill="#F6EFE1" stroke="#B69F77" strokeWidth="1.1" />
            <path d="M18 29.5 H30 L28 33 H20 Z" fill="#C9A86A" stroke="#785B2A" strokeWidth="1.1" />
            <rect x="22" y="33" width="4" height="5" fill="#A67F3C" />
            <path d="M15 39.5 H33 C32 37.5 28 37.5 24 37.5 C20 37.5 16 37.5 15 39.5 Z" fill="#C9A86A" stroke="#785B2A" strokeWidth="1.1" />
          </g>
        );
      case 'teacup':
        return (
          <g>
            <ellipse cx="23" cy="36.5" rx="12" ry="2.6" fill="#C9A86A" stroke="#6B542E" strokeWidth="1.1" />
            <path
              d="M14 21 H32 C32 29 29 34 23 34 C17 34 14 29 14 21 Z"
              fill="#FBF6EA"
              stroke="#123626"
              strokeWidth="1.5"
            />
            <path d="M32 23 C36 23 36 29 31.5 29" fill="none" stroke="#123626" strokeWidth="1.7" />
            <path d="M15.5 24.5 H30.5" stroke="#C9A86A" strokeWidth="1.4" />
            <path d="M20 17 C19.5 15 21 14 20.5 12" fill="none" stroke="#8C6D46" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M25.5 17 C25 15 26.5 14 26 12" fill="none" stroke="#8C6D46" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        );
      case 'wax-envelope':
        return (
          <g>
            <rect x="10" y="15" width="28" height="19" rx="1.5" fill="#EFE2C8" stroke="#785B2A" strokeWidth="1.5" />
            <path d="M10.5 15.5 L24 26 L37.5 15.5" fill="none" stroke="#785B2A" strokeWidth="1.4" />
            <circle cx="24" cy="25.5" r="4" fill="#7A1C23" stroke="#470C11" strokeWidth="1" />
            <circle cx="24" cy="25.5" r="1.4" fill="#DFCA9B" fillOpacity="0.7" />
          </g>
        );
      case 'chalice':
        return (
          <g>
            <path d="M16 12 H32 L30 22 C29.5 26 27 28 24 28 C21 28 18.5 26 18 22 Z" fill="#DFCA9B" stroke="#785B2A" strokeWidth="1.4" />
            <path d="M18 16 H30 L29.2 21.5 C28.8 24.5 26.6 26.2 24 26.2 C21.4 26.2 19.2 24.5 18.8 21.5 Z" fill="#6B1B21" />
            <line x1="24" y1="28" x2="24" y2="37" stroke="#8C6D38" strokeWidth="2.6" />
            <path d="M17 38.5 H31" stroke="#785B2A" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );
      case 'velvet-book':
        return (
          <g>
            <rect x="13" y="10" width="22" height="28" rx="2" fill="#123626" stroke="#081C13" strokeWidth="1.5" />
            <rect x="13" y="10" width="4.5" height="28" fill="#0B2217" />
            <rect x="19" y="14" width="13" height="20" fill="none" stroke="#C9A86A" strokeWidth="1.2" />
            <line x1="21.5" y1="19" x2="29.5" y2="19" stroke="#DFCA9B" strokeWidth="1.4" />
            <line x1="22.5" y1="22.5" x2="28.5" y2="22.5" stroke="#DFCA9B" strokeWidth="1.1" />
            <circle cx="25.5" cy="28" r="2" fill="#C9A86A" />
          </g>
        );
      case 'compass':
        return (
          <g>
            <circle cx="24" cy="25" r="12" fill="#DFCA9B" stroke="#6B4F22" strokeWidth="1.8" />
            <circle cx="24" cy="25" r="9" fill="#FBF6EA" stroke="#8C6D38" strokeWidth="1" />
            <circle cx="24" cy="11" r="2.2" fill="none" stroke="#8C6D38" strokeWidth="1.5" />
            <polygon points="24,17.5 26.5,25 24,23 21.5,25" fill="#7A1C23" />
            <polygon points="24,32.5 26.5,25 24,27 21.5,25" fill="#123626" />
            <circle cx="24" cy="25" r="1.4" fill="#C9A86A" />
          </g>
        );
      case 'storm-lightning':
        return (
          <g>
            <circle cx="24" cy="24" r="13" fill="#142230" stroke="#C9A86A" strokeWidth="1.4" />
            <polygon
              points="26,11 17,25 23.5,25 21,37 31,22 24.5,22"
              fill="#F5D77F"
              stroke="#9E7928"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </g>
        );
      case 'ribbon-bookmark':
        return (
          <g>
            <path
              d="M17 10 H31 V38 L24 31.5 L17 38 Z"
              fill="#7A1C23"
              stroke="#470C11"
              strokeWidth="1.4"
            />
            <path d="M19.5 13 H28.5" stroke="#DFCA9B" strokeWidth="1.2" strokeOpacity="0.8" />
            <circle cx="24" cy="21" r="3" fill="none" stroke="#DFCA9B" strokeWidth="1.3" />
          </g>
        );
    }
  };

  return (
    <div
      style={sizePx ? { width: `${sizePx}px`, height: `${sizePx}px` } : undefined}
      className={`inline-flex items-center justify-center rounded-full bg-[#FAF4E8] border-2 border-[#C9A86A] shadow-[0_4px_10px_rgba(0,0,0,0.28)] p-0.5 select-none ${
        sizePx ? '' : className
      }`}
    >
      <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
        {renderGlyph()}
      </svg>
    </div>
  );
}
