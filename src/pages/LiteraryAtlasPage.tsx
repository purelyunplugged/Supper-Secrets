import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Eye,
  Feather,
  Layers,
  Lock,
  MapPin,
  Network,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  AtlasRegionKey,
  buildLiteraryAtlasSnapshot,
  LiteraryAtlasLocationEntry,
} from '../data/literaryAtlas';
import { CornerFiligree } from '../components/ArchivalIcons';

type AtlasFilterMode = 'all' | 'active-quartet' | 'with-evidence';

function LandmarkEmblem({
  emblem,
  highlighted,
}: {
  emblem: AtlasRegionKey;
  highlighted: boolean;
}) {
  const stroke = highlighted ? '#2D1D0D' : '#5B4830';
  const accent = highlighted ? '#9A3412' : '#7A6447';
  const roof = highlighted ? '#7C2D12' : '#6A563C';

  switch (emblem) {
    case 'britannia-london':
      // Baker Street Georgian townhouse & gaslamp
      return (
        <g>
          <rect x="-15" y="-14" width="22" height="20" fill="#EAE0C8" stroke={stroke} strokeWidth="1.2" />
          <polygon points="-17,-14 -4,-23 9,-14" fill={roof} stroke={stroke} strokeWidth="1.1" />
          <rect x="-11" y="-10" width="4" height="5" fill={stroke} opacity="0.7" />
          <rect x="-2" y="-10" width="4" height="5" fill={stroke} opacity="0.7" />
          <rect x="-6" y="-2" width="5" height="8" fill={accent} />
          <line x1="13" y1="6" x2="13" y2="-11" stroke={stroke} strokeWidth="1.3" />
          <circle cx="13" cy="-13" r="3" fill={highlighted ? '#F59E0B' : '#C9A86A'} stroke={stroke} strokeWidth="0.9" />
        </g>
      );
    case 'britannia-north':
      // Pemberley Palladian manor & stone bridge
      return (
        <g>
          <rect x="-18" y="-11" width="36" height="14" fill="#EFE6D0" stroke={stroke} strokeWidth="1.2" />
          <polygon points="-9,-11 0,-21 9,-11" fill={roof} stroke={stroke} strokeWidth="1.1" />
          <line x1="-12" y1="-11" x2="-12" y2="3" stroke={stroke} strokeWidth="0.9" />
          <line x1="-5" y1="-11" x2="-5" y2="3" stroke={stroke} strokeWidth="0.9" />
          <line x1="5" y1="-11" x2="5" y2="3" stroke={stroke} strokeWidth="0.9" />
          <line x1="12" y1="-11" x2="12" y2="3" stroke={stroke} strokeWidth="0.9" />
          <path d="M -18 9 Q 0 2 18 9" fill="none" stroke={stroke} strokeWidth="1.3" />
        </g>
      );
    case 'neverland-sea':
      // Neverland tall ship & compass star
      return (
        <g>
          <path d="M -17 4 L 16 4 L 11 11 L -12 11 Z" fill={roof} stroke={stroke} strokeWidth="1.2" />
          <line x1="-2" y1="4" x2="-2" y2="-19" stroke={stroke} strokeWidth="1.3" />
          <path d="M -2 -17 L 11 -11 L -2 -3 Z" fill="#F5EEDB" stroke={stroke} strokeWidth="1" />
          <path d="M -2 -14 L -13 -8 L -2 -2 Z" fill="#EAE0C8" stroke={stroke} strokeWidth="1" />
          <path d="M 14 -16 L 15 -12 L 19 -11 L 15 -10 L 14 -6 L 13 -10 L 9 -11 L 13 -12 Z" fill={highlighted ? '#D97706' : '#9E7B42'} />
        </g>
      );
    case 'italia-verona':
      // Verona campanile & cypress arch
      return (
        <g>
          <rect x="-14" y="-12" width="12" height="19" fill="#EFE5CF" stroke={stroke} strokeWidth="1.2" />
          <polygon points="-15,-12 -8,-22 -1,-12" fill={accent} stroke={stroke} strokeWidth="1.1" />
          <path d="M 0 7 L 0 -5 Q 7 -11 14 -5 L 14 7 Z" fill="#E8DBC0" stroke={stroke} strokeWidth="1.2" />
          <path d="M 5 7 L 5 0 Q 7 -3 9 0 L 9 7 Z" fill={stroke} opacity="0.75" />
          <ellipse cx="16" cy="-7" rx="3" ry="9" fill="#3B5B3E" stroke={stroke} strokeWidth="0.9" />
        </g>
      );
    case 'americas':
      // Gatsby's Beaux-Arts manor & green dock light
      return (
        <g>
          <rect x="-17" y="-10" width="26" height="15" fill="#F3EAD5" stroke={stroke} strokeWidth="1.2" />
          <path d="M -18 -10 L -11 -18 L 2 -18 L 9 -10 Z" fill={roof} stroke={stroke} strokeWidth="1.1" />
          <rect x="-7" y="-22" width="6" height="5" fill="#EAE0C8" stroke={stroke} strokeWidth="1" />
          <line x1="10" y1="6" x2="21" y2="6" stroke={stroke} strokeWidth="1.4" />
          <circle cx="20" cy="-2" r="3.4" fill={highlighted ? '#10B981' : '#3F7D5B'} stroke={stroke} strokeWidth="0.9" />
        </g>
      );
    case 'wonderland-isle':
      // Rabbit-hole arched door & pocket watch / key crest
      return (
        <g>
          <path d="M -13 9 L -13 -7 Q 0 -22 13 -7 L 13 9 Z" fill="#E9DEC4" stroke={stroke} strokeWidth="1.25" />
          <path d="M -6 9 L -6 -2 Q 0 -10 6 -2 L 6 9 Z" fill={accent} stroke={stroke} strokeWidth="1" />
          <circle cx="0" cy="-11" r="4" fill="#F5EEDB" stroke={stroke} strokeWidth="1" />
          <line x1="0" y1="-11" x2="0" y2="-13.5" stroke={stroke} strokeWidth="1" />
          <line x1="0" y1="-11" x2="2" y2="-10" stroke={stroke} strokeWidth="1" />
        </g>
      );
    case 'bavaria-alpine':
      // Ingolstadt laboratory tower & Alpine peak
      return (
        <g>
          <polygon points="-19,8 -6,-19 4,8" fill="#D5CCB7" stroke={stroke} strokeWidth="1.1" />
          <rect x="-1" y="-14" width="14" height="22" fill="#EAE0C8" stroke={stroke} strokeWidth="1.2" />
          <polygon points="-3,-14 6,-24 15,-14" fill={roof} stroke={stroke} strokeWidth="1.1" />
          <rect x="4" y="-9" width="4" height="6" fill={highlighted ? '#F59E0B' : '#9E7B42'} stroke={stroke} strokeWidth="0.8" />
          <polyline points="-13,-17 -9,-12 -12,-11 -8,-6" fill="none" stroke={highlighted ? '#B45309' : stroke} strokeWidth="1.2" />
        </g>
      );
    case 'gallia-paris':
      // Louvre mansard dome & crossed rapiers
      return (
        <g>
          <rect x="-16" y="-8" width="32" height="14" fill="#EFE5CF" stroke={stroke} strokeWidth="1.2" />
          <path d="M -9 -8 Q 0 -23 9 -8 Z" fill={roof} stroke={stroke} strokeWidth="1.1" />
          <line x1="0" y1="-20" x2="0" y2="-25" stroke={stroke} strokeWidth="1.2" />
          <line x1="-11" y1="11" x2="11" y2="-1" stroke={accent} strokeWidth="1.3" />
          <line x1="11" y1="11" x2="-11" y2="-1" stroke={accent} strokeWidth="1.3" />
        </g>
      );
  }
}

export function LiteraryAtlasPage() {
  const { state, navigateTo } = useArchive();
  const snapshot = useMemo(() => buildLiteraryAtlasSnapshot(state), [state]);

  const [filterMode, setFilterMode] = useState<AtlasFilterMode>('all');
  const [zoomedOnSelected, setZoomedOnSelected] = useState(false);

  // Default to first active story location (e.g. Wonderland or Baker Street depending on host quartet)
  const [selectedLocationId, setSelectedLocationId] = useState<string>(() => {
    const firstActive = snapshot.locations.find((l) => l.isInActiveQuartet);
    return firstActive?.id || snapshot.locations[0].id;
  });

  const selectedLocation: LiteraryAtlasLocationEntry = useMemo(() => {
    return (
      snapshot.locations.find((l) => l.id === selectedLocationId) ||
      snapshot.locations[0]
    );
  }, [snapshot.locations, selectedLocationId]);

  const visibleLocations = useMemo(() => {
    if (filterMode === 'active-quartet') {
      return snapshot.locations.filter((l) => l.isInActiveQuartet);
    }
    if (filterMode === 'with-evidence') {
      return snapshot.locations.filter(
        (l) => l.discoveredEvidence.length > 0 || l.discoveredWitnesses.length > 0
      );
    }
    return snapshot.locations;
  }, [snapshot.locations, filterMode]);

  // Compute clean SVG viewBox centered around the selected marker when zoomed
  const mapViewBox = useMemo(() => {
    if (!zoomedOnSelected) return '0 0 1200 680';
    const zoomW = 640;
    const zoomH = 363;
    const x = Math.max(0, Math.min(1200 - zoomW, selectedLocation.mapX - zoomW / 2));
    const y = Math.max(0, Math.min(680 - zoomH, selectedLocation.mapY - zoomH / 2));
    return `${x} ${y} ${zoomW} ${zoomH}`;
  }, [zoomedOnSelected, selectedLocation.mapX, selectedLocation.mapY]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Institutional Curatorial Header */}
      <header className="relative bg-[#0B1B14] border border-[#C9A86A]/35 p-5 sm:p-7 shadow-[0_18px_48px_rgba(0,0,0,0.45)]">
        <CornerFiligree position="top-left" className="absolute top-2.5 left-2.5" />
        <CornerFiligree position="top-right" className="absolute top-2.5 right-2.5" />
        <CornerFiligree position="bottom-left" className="absolute bottom-2.5 left-2.5" />
        <CornerFiligree position="bottom-right" className="absolute bottom-2.5 right-2.5" />

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] font-sans">
              Cartographic Collection · Eight Literary Realms
            </p>
            <h1 className="font-display text-2xl sm:text-4xl text-[#F2E4C4] tracking-wide">
              The Atlas of Literary Worlds
            </h1>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#D8CEB8]/90 font-serif">
              Examine the geographies behind all eight volumes of the Archive—from foggy Baker Street and Pemberley’s green valleys to Neverland’s tides, Gatsby’s bay, and Ingolstadt’s garret. Locations belonging to tonight’s four selected stories gleam in gilded relief while the complete eight-world chart remains open for comparison.
            </p>
          </div>

          <div className="border-t lg:border-t-0 lg:border-l border-[#C9A86A]/25 pt-4 lg:pt-0 lg:pl-6 space-y-1.5 shrink-0 text-xs text-[#C8BCA4]">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
              Survey Ledger · Live Investigation
            </p>
            <p className="font-mono text-[11px] text-[#F2E4C4] tabular-nums">
              8 Mapped Worlds · 4 Active Quartet Highlighted
            </p>
            <p className="font-mono text-[11px] text-[#D8CEB8] tabular-nums">
              {snapshot.totalDiscoveredEvidence} Exhibits Uncovered · {snapshot.totalDiscoveredWitnesses} Witnesses Examined
            </p>
          </div>
        </div>

        {/* Interactive Filter & Cartographic Key Strip */}
        <div className="mt-5 pt-4 border-t border-[#C9A86A]/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Atlas Location Filters">
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'all'}
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                filterMode === 'all'
                  ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                  : 'bg-[#0E231A] text-[#DFCA9B] border-[#C9A86A]/30 hover:border-[#C9A86A]/70'
              }`}
            >
              All 8 Worlds ({snapshot.locations.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'active-quartet'}
              onClick={() => setFilterMode('active-quartet')}
              className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                filterMode === 'active-quartet'
                  ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                  : 'bg-[#0E231A] text-[#DFCA9B] border-[#C9A86A]/30 hover:border-[#C9A86A]/70'
              }`}
            >
              Tonight’s 4 Selected Stories (4)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'with-evidence'}
              onClick={() => setFilterMode('with-evidence')}
              className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                filterMode === 'with-evidence'
                  ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                  : 'bg-[#0E231A] text-[#DFCA9B] border-[#C9A86A]/30 hover:border-[#C9A86A]/70'
              }`}
            >
              Worlds With Uncovered Evidence (
              {
                snapshot.locations.filter(
                  (l) => l.discoveredEvidence.length > 0 || l.discoveredWitnesses.length > 0
                ).length
              }
              )
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-[11px] text-[#BFB49C]">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 bg-[#C9A86A] border border-[#F2E4C4] inline-block" />
              <span>Highlighted: Selected Four-Story Case</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 bg-[#6F5A3E]/80 border border-[#C9A86A]/45 inline-block" />
              <span>Archive Canon: Retained Full Atlas</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Split Workspace: Antique Illustrated Chart + Location Dossier */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.45fr_1fr] gap-6 items-start">
        {/* LEFT COLUMN: Antique Illustrated Map Plate & Quick Index */}
        <section className="space-y-4">
          <div className="relative bg-[#13231C] border border-[#C9A86A]/45 p-2.5 sm:p-3.5 shadow-[0_22px_60px_rgba(0,0,0,0.55)]">
            {/* Map Toolbar Overlay */}
            <div className="flex items-center justify-between gap-2 pb-2.5 px-1 text-[11px] text-[#DFCA9B]">
              <div className="flex items-center gap-2 min-w-0">
                <Compass className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.3} />
                <span className="uppercase tracking-[0.16em] truncate">
                  Tabula Mundi Litteraria ·{' '}
                  {snapshot.isClassicPreset ? 'Classic Quartet Highlighted' : 'Custom Quartet Highlighted'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setZoomedOnSelected((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#C9A86A]/40 bg-[#0B1B14] text-[#F2E4C4] hover:border-[#C9A86A] transition-colors uppercase tracking-[0.12em] text-[10px] shrink-0"
              >
                {zoomedOnSelected ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
                    <span>Full Atlas</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
                    <span>Inspect Region</span>
                  </>
                )}
              </button>
            </div>

            {/* Illustrated Antique Parchment Map SVG */}
            <div className="relative w-full aspect-[16/9] overflow-hidden border border-[#5B4528] bg-[#D9C7A3]">
              <svg
                viewBox={mapViewBox}
                role="img"
                aria-label="Illustrated antique map of the eight literary worlds in The Chaptered Archive"
                className="w-full h-full select-none transition-all duration-500 ease-out"
              >
                <defs>
                  {/* Warm parchment sea gradient */}
                  <radialGradient id="atlasParchmentSea" cx="50%" cy="48%" r="70%">
                    <stop offset="0%" stopColor="#ECE0C2" />
                    <stop offset="65%" stopColor="#DDD0AE" />
                    <stop offset="100%" stopColor="#C3B088" />
                  </radialGradient>

                  {/* Warm landmass fill */}
                  <linearGradient id="atlasContinent" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F5ECD4" />
                    <stop offset="100%" stopColor="#E1D1AC" />
                  </linearGradient>

                  {/* Subtle coastline water hatching */}
                  <pattern
                    id="coastalHatch"
                    width="8"
                    height="8"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(35)"
                  >
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#8C7450" strokeWidth="0.6" opacity="0.28" />
                  </pattern>

                  {/* Fine paper grain texture */}
                  <filter id="antiqueShadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#2C1F0E" floodOpacity="0.32" />
                  </filter>

                  {/* Gold glow for active quartet markers */}
                  <filter id="quartetGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#D4A84F" floodOpacity="0.7" />
                  </filter>
                </defs>

                {/* Base Parchment Sea */}
                <rect x="0" y="0" width="1200" height="680" fill="url(#atlasParchmentSea)" />

                {/* Subtle Longitude & Latitude Graticule Lines */}
                <g stroke="#7C6543" strokeWidth="0.6" opacity="0.28">
                  {[120, 240, 360, 480, 600, 720, 840, 960, 1080].map((x) => (
                    <line key={`lon-${x}`} x1={x} y1="22" x2={x} y2="658" strokeDasharray="3 5" />
                  ))}
                  {[110, 220, 340, 450, 560].map((y) => (
                    <line key={`lat-${y}`} x1="22" y1={y} x2="1178" y2={y} strokeDasharray="3 5" />
                  ))}
                  {/* Equator / Central Meridian double line */}
                  <line x1="22" y1="340" x2="1178" y2="340" strokeWidth="1" opacity="0.45" />
                  <line x1="600" y1="22" x2="600" y2="658" strokeWidth="1" opacity="0.45" />
                </g>

                {/* Rhumb Lines radiating from Rose Center (112, 112) & Ocean Center (315, 340) */}
                <g stroke="#6C5535" strokeWidth="0.55" opacity="0.22">
                  {[0, 30, 60, 90, 120, 150].map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const x1 = 315 - Math.cos(rad) * 900;
                    const y1 = 340 - Math.sin(rad) * 900;
                    const x2 = 315 + Math.cos(rad) * 900;
                    const y2 = 340 + Math.sin(rad) * 900;
                    return <line key={`rhumb-${deg}`} x1={x1} y1={y1} x2={x2} y2={y2} />;
                  })}
                </g>

                {/* ILLUSTRATED CONTINENTS, ISLANDS & GEOGRAPHY */}
                {/* 1. Western Atlantic Shore — Long Island / West Egg (Gatsby's Mansion) */}
                <g>
                  <path
                    d="M 22,120 C 95,126 160,145 215,180 C 258,208 265,252 246,282 C 232,304 198,298 168,314 C 138,330 98,358 55,345 L 22,332 Z"
                    fill="url(#coastalHatch)"
                    stroke="none"
                    transform="translate(8,8)"
                  />
                  <path
                    d="M 22,120 C 95,126 160,145 215,180 C 258,208 265,252 246,282 C 232,304 198,298 168,314 C 138,330 98,358 55,345 L 22,332 Z"
                    fill="url(#atlasContinent)"
                    stroke="#6D5637"
                    strokeWidth="1.6"
                  />
                  {/* Long Island Sound bay indent & East/West Egg peninsulas */}
                  <path
                    d="M 155,218 Q 175,245 198,238 Q 214,264 238,258"
                    fill="none"
                    stroke="#7D6544"
                    strokeWidth="1"
                    opacity="0.7"
                  />
                  {/* Tiny stylized hills & bay stipple */}
                  <path d="M 78,186 Q 94,172 110,186 M 95,196 Q 112,182 128,196" fill="none" stroke="#856D4B" strokeWidth="1" />
                  <text
                    x="112"
                    y="156"
                    fontSize="11"
                    letterSpacing="3"
                    fill="#6E5738"
                    fontFamily="serif"
                    fontStyle="italic"
                    opacity="0.75"
                  >
                    LONG ISLAND SOUND
                  </text>
                </g>

                {/* 2. South-West — Insula Nunquam (Neverland) */}
                <g>
                  <path
                    d="M 105,478 C 122,442 178,426 226,445 C 266,462 288,498 272,535 C 255,574 198,588 152,570 C 110,554 90,515 105,478 Z"
                    fill="url(#coastalHatch)"
                    transform="translate(9,8)"
                  />
                  <path
                    d="M 105,478 C 122,442 178,426 226,445 C 266,462 288,498 272,535 C 255,574 198,588 152,570 C 110,554 90,515 105,478 Z"
                    fill="url(#atlasContinent)"
                    stroke="#6D5637"
                    strokeWidth="1.6"
                  />
                  {/* Mermaids' Lagoon cove */}
                  <path
                    d="M 225,535 Q 204,518 228,504 Q 252,508 258,524"
                    fill="#D4C7A8"
                    stroke="#7B6445"
                    strokeWidth="1.1"
                  />
                  {/* Kidd's Creek & tiny coral islets */}
                  <circle cx="294" cy="482" r="5" fill="url(#atlasContinent)" stroke="#6D5637" strokeWidth="1.1" />
                  <circle cx="102" cy="566" r="4" fill="url(#atlasContinent)" stroke="#6D5637" strokeWidth="1.1" />
                  <text
                    x="148"
                    y="606"
                    fontSize="10.5"
                    letterSpacing="2.8"
                    fill="#6E5738"
                    fontFamily="serif"
                    fontStyle="italic"
                    opacity="0.78"
                  >
                    OCEANUS INCOGNITUS
                  </text>
                </g>

                {/* 3. South-Center — Terra Mirabilis / Curiosities Isle (Wonderland) */}
                <g>
                  <path
                    d="M 332,492 C 350,452 406,442 454,460 C 498,476 516,520 494,554 C 468,592 396,598 352,570 C 322,550 318,520 332,492 Z"
                    fill="url(#coastalHatch)"
                    transform="translate(8,8)"
                  />
                  <path
                    d="M 332,492 C 350,452 406,442 454,460 C 498,476 516,520 494,554 C 468,592 396,598 352,570 C 322,550 318,520 332,492 Z"
                    fill="url(#atlasContinent)"
                    stroke="#6D5637"
                    strokeWidth="1.6"
                  />
                  {/* Winding Isis / Subterranean river */}
                  <path
                    d="M 345,514 Q 388,496 420,518 T 488,524"
                    fill="none"
                    stroke="#7B6445"
                    strokeWidth="1.1"
                    strokeDasharray="4 2"
                  />
                </g>

                {/* 4. Center — Terra Britannica (Pemberley & Baker Street) */}
                <g>
                  <path
                    d="M 412,92 C 446,72 498,84 522,126 C 542,162 528,208 544,252 C 562,298 574,344 544,368 C 512,392 436,386 410,356 C 388,332 414,292 406,246 C 398,196 384,128 412,92 Z"
                    fill="url(#coastalHatch)"
                    transform="translate(9,8)"
                  />
                  <path
                    d="M 412,92 C 446,72 498,84 522,126 C 542,162 528,208 544,252 C 562,298 574,344 544,368 C 512,392 436,386 410,356 C 388,332 414,292 406,246 C 398,196 384,128 412,92 Z"
                    fill="url(#atlasContinent)"
                    stroke="#6D5637"
                    strokeWidth="1.6"
                  />
                  {/* River Thames curve & Peak District hills */}
                  <path d="M 415,326 Q 465,308 552,324" fill="none" stroke="#6E5738" strokeWidth="1.4" opacity="0.7" />
                  <path d="M 426,184 Q 442,168 458,184 M 472,188 Q 488,172 504,188 M 446,198 Q 462,182 478,198" fill="none" stroke="#856D4B" strokeWidth="1.1" />
                  <text
                    x="412"
                    y="236"
                    fontSize="10.5"
                    letterSpacing="3"
                    fill="#6E5738"
                    fontFamily="serif"
                    fontStyle="italic"
                    opacity="0.75"
                  >
                    BRITANNIA
                  </text>
                </g>

                {/* 5. East — Continental Europe (Paris, Ingolstadt & Alpine Reach, Verona) */}
                <g>
                  <path
                    d="M 616,282 C 646,244 714,228 776,184 C 836,142 912,118 988,142 C 1068,168 1126,224 1118,312 C 1112,374 1034,398 994,442 C 958,484 982,554 942,584 C 902,614 844,588 830,538 C 818,496 842,462 794,448 C 742,434 686,448 634,424 C 594,404 590,318 616,282 Z"
                    fill="url(#coastalHatch)"
                    transform="translate(9,9)"
                  />
                  <path
                    d="M 616,282 C 646,244 714,228 776,184 C 836,142 912,118 988,142 C 1068,168 1126,224 1118,312 C 1112,374 1034,398 994,442 C 958,484 982,554 942,584 C 902,614 844,588 830,538 C 818,496 842,462 794,448 C 742,434 686,448 634,424 C 594,404 590,318 616,282 Z"
                    fill="url(#atlasContinent)"
                    stroke="#6D5637"
                    strokeWidth="1.6"
                  />
                  {/* Seine River curving through Paris */}
                  <path d="M 608,358 Q 668,382 732,356" fill="none" stroke="#6E5738" strokeWidth="1.3" opacity="0.65" />
                  {/* Alpine Mountain Chain dividing Bavaria from Verona */}
                  <g fill="none" stroke="#7A6242" strokeWidth="1.2" opacity="0.8">
                    <path d="M 768,365 L 788,336 L 808,365" />
                    <path d="M 798,370 L 822,332 L 844,370" />
                    <path d="M 835,368 L 860,328 L 886,368" />
                    <path d="M 874,372 L 898,334 L 922,372" />
                    <path d="M 910,366 L 932,338 L 952,366" />
                  </g>
                  <text
                    x="812"
                    y="386"
                    fontSize="10"
                    letterSpacing="3.5"
                    fill="#6E5738"
                    fontFamily="serif"
                    fontStyle="italic"
                    opacity="0.78"
                  >
                    ALPES ET GLACIES
                  </text>
                  {/* Danube / Northern Ice Hint */}
                  <path d="M 848,246 Q 920,236 992,256" fill="none" stroke="#6E5738" strokeWidth="1.2" opacity="0.6" />
                  <path d="M 862,516 Q 905,498 946,522" fill="none" stroke="#6E5738" strokeWidth="1.2" opacity="0.65" />
                </g>

                {/* Decorative Cartographic Sea Vignettes (Ships & Sea Tint) */}
                <g opacity="0.45" stroke="#5C482E" fill="none">
                  {/* Atlantic Packet Ship */}
                  <g transform="translate(310, 222)">
                    <path d="M -14,4 L 14,4 L 10,9 L -10,9 Z" fill="#6E5738" />
                    <line x1="0" y1="4" x2="0" y2="-13" strokeWidth="1.2" />
                    <path d="M 0,-11 L 9,-4 L 0,2 Z" fill="#F2E7CF" />
                    <path d="M -9,14 Q -3,11 3,14 Q 9,17 15,14" strokeWidth="0.9" />
                  </g>
                  {/* Mediterranean Galley */}
                  <g transform="translate(716, 526)">
                    <path d="M -13,4 L 13,4 L 9,9 L -9,9 Z" fill="#6E5738" />
                    <line x1="-2" y1="4" x2="-2" y2="-11" strokeWidth="1.1" />
                    <path d="M -2,-10 L 8,-3 L -2,2 Z" fill="#F2E7CF" />
                    <path d="M -11,14 Q -4,11 4,14 Q 10,17 16,14" strokeWidth="0.9" />
                  </g>
                </g>

                {/* Engraved Compass Rose (Top-Left Ocean) */}
                <g transform="translate(96, 86)">
                  <circle cx="0" cy="0" r="34" fill="#EFE4C7" fillOpacity="0.55" stroke="#6D5637" strokeWidth="1.1" />
                  <circle cx="0" cy="0" r="28" fill="none" stroke="#6D5637" strokeWidth="0.7" strokeDasharray="2 2" />
                  {/* Diagonal points */}
                  <polygon points="-18,-18 -4,-2 0,0 -2,-4" fill="#8C6D46" />
                  <polygon points="18,18 4,2 0,0 2,4" fill="#8C6D46" />
                  <polygon points="18,-18 2,-4 0,0 4,-2" fill="#5D472B" />
                  <polygon points="-18,18 -2,4 0,0 -4,2" fill="#5D472B" />
                  {/* Cardinal points */}
                  <polygon points="0,-32 5,-6 0,0 -5,-6" fill="#7C2D12" stroke="#3A2814" strokeWidth="0.6" />
                  <polygon points="0,32 5,6 0,0 -5,6" fill="#5D472B" stroke="#3A2814" strokeWidth="0.6" />
                  <polygon points="32,0 6,5 0,0 6,-5" fill="#5D472B" stroke="#3A2814" strokeWidth="0.6" />
                  <polygon points="-32,0 -6,5 0,0 -6,-5" fill="#7C2D12" stroke="#3A2814" strokeWidth="0.6" />
                  <circle cx="0" cy="0" r="3.5" fill="#C9A86A" stroke="#3A2814" strokeWidth="0.8" />
                  <text x="-3.5" y="-36" fontSize="9.5" fontWeight="bold" fill="#4B371F" fontFamily="serif">N</text>
                  <text x="-3" y="44" fontSize="8.5" fill="#4B371F" fontFamily="serif">S</text>
                  <text x="36" y="3" fontSize="8.5" fill="#4B371F" fontFamily="serif">E</text>
                  <text x="-44" y="3" fontSize="8.5" fill="#4B371F" fontFamily="serif">W</text>
                </g>

                {/* Engraved Map Title Cartouche (Top-Right Sea) */}
                <g transform="translate(888, 42)" filter="url(#antiqueShadow)">
                  <rect
                    x="0"
                    y="0"
                    width="270"
                    height="56"
                    fill="#F2E7CA"
                    stroke="#6D5637"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="4"
                    y="4"
                    width="262"
                    height="48"
                    fill="none"
                    stroke="#8E724A"
                    strokeWidth="0.8"
                  />
                  <text
                    x="135"
                    y="23"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="bold"
                    letterSpacing="2.4"
                    fill="#342412"
                    fontFamily="serif"
                  >
                    ATLAS MUNDI ARCHIVUM
                  </text>
                  <text
                    x="135"
                    y="40"
                    textAnchor="middle"
                    fontSize="9.5"
                    letterSpacing="1.6"
                    fill="#6E5434"
                    fontFamily="serif"
                    fontStyle="italic"
                  >
                    Eight Literary Realms · 4 Highlighted Active
                  </text>
                </g>

                {/* Subtle Dashed Maritime/Inquiry Route Connecting Active Quartet Stories */}
                {snapshot.locations.filter((l) => l.isInActiveQuartet).length > 1 && (
                  <g pointerEvents="none" opacity="0.55">
                    {(() => {
                      const activeLocs = snapshot.locations.filter((l) => l.isInActiveQuartet);
                      const d = activeLocs
                        .map((loc, idx) => `${idx === 0 ? 'M' : 'L'} ${loc.mapX} ${loc.mapY}`)
                        .join(' ');
                      return (
                        <path
                          d={d}
                          fill="none"
                          stroke="#8C242B"
                          strokeWidth="1.5"
                          strokeDasharray="6 6"
                        />
                      );
                    })()}
                  </g>
                )}

                {/* ALL EIGHT INTERACTIVE LOCATION PINS */}
                {visibleLocations.map((loc) => {
                  const isSelected = loc.id === selectedLocation.id;
                  const highlighted = loc.isInActiveQuartet;
                  const evidenceCount = loc.discoveredEvidence.length;
                  const labelOffsetY = loc.labelPlacement === 'top' ? -36 : 36;

                  return (
                    <g
                      key={loc.id}
                      transform={`translate(${loc.mapX}, ${loc.mapY})`}
                      onClick={() => setSelectedLocationId(loc.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedLocationId(loc.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${loc.locationName} (${loc.bookTitle}) — ${
                        highlighted ? 'Highlighted in tonight’s four-story mystery' : 'Archived literary world'
                      }${evidenceCount > 0 ? `, ${evidenceCount} discovered exhibits` : ''}`}
                      className="cursor-pointer group focus:outline-none"
                      opacity={highlighted || isSelected ? 1 : 0.72}
                    >
                      {/* Active Quartet Gilded Ring / Halo */}
                      {highlighted && (
                        <>
                          <circle
                            cx="0"
                            cy="0"
                            r={isSelected ? 34 : 29}
                            fill="#C9A86A"
                            fillOpacity={isSelected ? 0.24 : 0.14}
                            stroke="#C9A86A"
                            strokeWidth={isSelected ? 2.2 : 1.5}
                            strokeDasharray={isSelected ? undefined : '4 3'}
                            filter="url(#quartetGlow)"
                          />
                        </>
                      )}

                      {/* Selection indicator for non-quartet archived worlds */}
                      {isSelected && !highlighted && (
                        <circle
                          cx="0"
                          cy="0"
                          r="29"
                          fill="#6E5738"
                          fillOpacity="0.16"
                          stroke="#4B371F"
                          strokeWidth="1.8"
                        />
                      )}

                      {/* Medallion Backdrop */}
                      <circle
                        cx="0"
                        cy="0"
                        r="22"
                        fill={highlighted ? '#FDF7E7' : '#EFE5CE'}
                        stroke={highlighted ? '#7C2D12' : '#6D5637'}
                        strokeWidth={isSelected ? 2.4 : highlighted ? 1.8 : 1.2}
                        filter="url(#antiqueShadow)"
                      />

                      {/* Custom Miniature Landmark Illustration */}
                      <g transform="scale(0.84)">
                        <LandmarkEmblem emblem={loc.emblemType} highlighted={highlighted} />
                      </g>

                      {/* Discovered Evidence Count Wax Seal Marker (Strict Real Data) */}
                      {evidenceCount > 0 && (
                        <g transform="translate(17, -17)">
                          <circle cx="0" cy="0" r="8.5" fill="#7D1D24" stroke="#F4E7CA" strokeWidth="1.2" />
                          <text
                            x="0"
                            y="3.5"
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="bold"
                            fill="#F9F1DC"
                            fontFamily="monospace"
                          >
                            {evidenceCount}
                          </text>
                        </g>
                      )}

                      {/* Engraved Nameplate Banner */}
                      <g transform={`translate(0, ${labelOffsetY})`} filter="url(#antiqueShadow)">
                        <rect
                          x="-70"
                          y="-11"
                          width="140"
                          height="24"
                          fill={
                            isSelected
                              ? '#0D2018'
                              : highlighted
                                ? '#172E24'
                                : '#EADEC2'
                          }
                          stroke={highlighted || isSelected ? '#C9A86A' : '#6D5637'}
                          strokeWidth={isSelected ? 1.6 : 1.1}
                        />
                        <text
                          x="0"
                          y="0.5"
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="bold"
                          letterSpacing="0.7"
                          fill={highlighted || isSelected ? '#F5E7C6' : '#322312'}
                          fontFamily="serif"
                        >
                          {loc.locationName.toUpperCase()}
                        </text>
                        <text
                          x="0"
                          y="9.5"
                          textAnchor="middle"
                          fontSize="7.4"
                          letterSpacing="0.6"
                          fill={highlighted || isSelected ? '#C9A86A' : '#685134'}
                          fontFamily="sans-serif"
                        >
                          {loc.bookTitle.length > 25
                            ? `${loc.bookTitle.slice(0, 23)}…`
                            : loc.bookTitle}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Outer Double-Engraved Map Border */}
                <rect x="8" y="8" width="1184" height="664" fill="none" stroke="#4D3A21" strokeWidth="2.5" />
                <rect x="16" y="16" width="1168" height="648" fill="none" stroke="#7A613E" strokeWidth="1" />
                {/* Border degree tick marks */}
                <g stroke="#4D3A21" strokeWidth="1">
                  {[120, 240, 360, 480, 600, 720, 840, 960, 1080].map((x) => (
                    <React.Fragment key={`tick-x-${x}`}>
                      <line x1={x} y1="8" x2={x} y2="16" />
                      <line x1={x} y1="664" x2={x} y2="672" />
                    </React.Fragment>
                  ))}
                  {[110, 220, 340, 450, 560].map((y) => (
                    <React.Fragment key={`tick-y-${y}`}>
                      <line x1="8" y1={y} x2="16" y2={y} />
                      <line x1="1184" y1={y} x2="1192" y2={y} />
                    </React.Fragment>
                  ))}
                </g>
              </svg>
            </div>

            <p className="mt-2 px-1 text-[11px] font-serif italic text-[#B8AB90] flex flex-wrap items-center justify-between gap-2">
              <span>
                Fig. 1 — Survey plate of the eight Archive worlds. Crimson dashed lines trace tonight’s active four-story inquiry.
              </span>
              <span className="font-mono not-italic text-[10px] text-[#C9A86A]">
                Select any realm to open its dossier
              </span>
            </p>
          </div>

          {/* 8-Location Gazetteer Strip (Accessible Directory Under Map) */}
          <div className="bg-[#0B1B14] border border-[#C9A86A]/30 p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A] font-sans">
                Gazetteer Index · All Eight Realms
              </h2>
              <span className="text-[10px] font-mono text-[#B8AB90] tabular-nums">
                {visibleLocations.length} Shown
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              {snapshot.locations.map((loc) => {
                const isSelected = loc.id === selectedLocation.id;
                const dimmedByFilter = !visibleLocations.some((v) => v.id === loc.id);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => setSelectedLocationId(loc.id)}
                    className={`text-left p-2.5 border transition-colors ${
                      isSelected
                        ? 'bg-[#173327] border-[#C9A86A] shadow-[0_0_0_1px_rgba(201,168,106,0.4)]'
                        : loc.isInActiveQuartet
                          ? 'bg-[#0F241B] border-[#C9A86A]/45 hover:border-[#C9A86A]'
                          : 'bg-[#091610] border-[#C9A86A]/18 hover:border-[#C9A86A]/45'
                    } ${dimmedByFilter ? 'opacity-45' : 'opacity-100'}`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="font-serif text-xs font-medium text-[#F2E4C4] leading-snug">
                        {loc.locationName}
                      </span>
                      {loc.isInActiveQuartet && (
                        <span
                          title="Highlighted in tonight's selected four stories"
                          className="w-2 h-2 mt-1 bg-[#C9A86A] shrink-0"
                        />
                      )}
                    </div>
                    <p className="text-[10px] text-[#BFB49C] truncate mt-0.5">{loc.bookTitle}</p>
                    <p className="text-[10px] font-mono text-[#C9A86A]/85 mt-1 tabular-nums">
                      {loc.discoveredEvidence.length > 0
                        ? `${loc.discoveredEvidence.length} exhibit${
                            loc.discoveredEvidence.length === 1 ? '' : 's'
                          } uncovered`
                        : loc.isInActiveQuartet
                          ? 'Active Inquiry'
                          : 'Full Atlas'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Location Dossier & Strictly Discovered Evidence */}
        <aside className="relative bg-[#0B1B14] border border-[#C9A86A]/40 p-5 sm:p-6 shadow-[0_18px_48px_rgba(0,0,0,0.45)] space-y-5">
          <CornerFiligree position="top-left" className="absolute top-2.5 left-2.5" />
          <CornerFiligree position="top-right" className="absolute top-2.5 right-2.5" />

          {/* Dossier Heading */}
          <div className="!mt-0 space-y-2 border-b border-[#C9A86A]/25 pb-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
              {selectedLocation.cartographicTitle}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#F2E4C4]">
              {selectedLocation.locationName}
            </h2>
            <p className="text-[11px] font-mono text-[#BFB49C] tracking-wide">
              {selectedLocation.coordinatesLabel} · {selectedLocation.eraLabel}
            </p>
          </div>

          {/* Unboxed Editorial Case Status & Source Metadata */}
          <div className="border-b border-[#C9A86A]/20 pb-4 space-y-1.5 text-xs">
            <div className="flex items-center gap-2">
              <MapPin
                className={`w-3.5 h-3.5 shrink-0 ${
                  selectedLocation.isInActiveQuartet ? 'text-[#C9A86A]' : 'text-[#8D8169]'
                }`}
                strokeWidth={1.3}
              />
              <span
                className={`uppercase tracking-[0.14em] text-[10.5px] font-semibold ${
                  selectedLocation.isInActiveQuartet ? 'text-[#DFCA9B]' : 'text-[#A69A82]'
                }`}
              >
                {selectedLocation.isInActiveQuartet
                  ? 'Active Mystery Quartet · Highlighted on Atlas'
                  : 'Complete Atlas Volume · Outside Tonight’s 4-Story Inquiry'}
              </span>
            </div>
            <p className="text-[#D8CEB8] font-serif">
              <strong>Volume:</strong> <em>{selectedLocation.bookTitle}</em> ·{' '}
              {selectedLocation.author} ({selectedLocation.year})
            </p>
            {selectedLocation.chapter1VolumeNote && (
              <p className="text-[11px] text-[#C9A86A] font-serif">
                Chapter I Identification: {selectedLocation.chapter1VolumeNote}
              </p>
            )}
          </div>

          {/* Literary Background */}
          <div className="space-y-3 border-b border-[#C9A86A]/20 pb-5">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A] flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Literary Background &amp; Setting</span>
            </h3>

            <blockquote className="py-2.5 border-y border-[#C9A86A]/20 font-serif italic text-sm text-[#EDE2C9] leading-relaxed">
              “{selectedLocation.atmosphereQuote}”
            </blockquote>

            <p className="text-sm font-serif text-[#DDD3BD] leading-relaxed">
              {selectedLocation.literaryBackground}
            </p>

            <p className="text-xs font-serif text-[#B9AC91] leading-relaxed">
              {selectedLocation.geographicalNotes}
            </p>

            <div className="pt-1">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]/85 mb-2">
                Canonical Sites Within This Realm
              </p>
              <ul className="grid grid-cols-1 gap-1.5 text-xs font-serif text-[#D7CCB4]">
                {selectedLocation.notableLandmarks.map((site) => (
                  <li key={site} className="flex items-start gap-2">
                    <span className="text-[#C9A86A] mt-0.5 text-[10px]">◆</span>
                    <span>{site}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Strictly Discovered Evidence From Current Game */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C9A86A] flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Discovered Evidence in Current Game</span>
              </h3>
              <span className="text-[10px] font-mono text-[#BFB49C] tabular-nums">
                {selectedLocation.discoveredEvidence.length} Uncovered
              </span>
            </div>

            {!selectedLocation.isInActiveQuartet ? (
              <div className="p-3.5 bg-[#091610] border border-[#C9A86A]/20 text-xs font-serif text-[#B8AB90] leading-relaxed">
                This literary realm is preserved in the full eight-story atlas, but was not selected as one of the four active mystery stories for tonight’s table. No physical evidence originates from this world in the current session.
              </div>
            ) : selectedLocation.discoveredEvidence.length === 0 ? (
              <div className="p-3.5 bg-[#091610] border border-[#C9A86A]/25 text-xs font-serif text-[#C9BDA4] leading-relaxed flex items-start gap-2.5">
                {snapshot.chapter2Unlocked ? (
                  <Eye className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" strokeWidth={1.3} />
                ) : (
                  <Lock className="w-4 h-4 text-[#C9A86A]/75 shrink-0 mt-0.5" strokeWidth={1.3} />
                )}
                <span>
                  {snapshot.chapter2Unlocked
                    ? 'No physical exhibits from this realm have been examined yet in Chapter II. Once investigators inspect exhibits tied to this story, they will appear here automatically.'
                    : 'Evidence inspection in Chapter II is still sealed. Uncovered exhibits linked to this setting will appear here only after guests discover them during play.'}
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedLocation.discoveredEvidence.map((ev) => (
                  <article
                    key={ev.id}
                    className="p-3.5 bg-[#10241C] border border-[#C9A86A]/45 space-y-1.5"
                  >
                    <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#C9A86A]">
                      {ev.numberLabel} · Verified Physical Exhibit
                    </p>
                    <h4 className="font-serif text-sm font-semibold text-[#F4E7C9]">
                      {ev.title}
                    </h4>
                    <p className="text-xs font-serif text-[#DDD3BD] leading-relaxed">
                      {ev.description}
                    </p>

                    {ev.sharedNote && (
                      <p className="pt-1.5 mt-1.5 border-t border-[#C9A86A]/20 text-[11px] font-serif text-[#DFCA9B]">
                        <strong>Table Note:</strong> {ev.sharedNote}
                      </p>
                    )}

                    {ev.guestNotes.length > 0 && (
                      <div className="pt-1.5 mt-1.5 border-t border-[#C9A86A]/18 space-y-1">
                        {ev.guestNotes.map((gn, idx) => (
                          <p key={idx} className="text-[11px] font-serif text-[#C9BDA4]">
                            <strong>{gn.guestName}:</strong> {gn.note}
                          </p>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}

            {/* Strictly Discovered Witness Accounts (only already-reviewed witnesses & revealed replies) */}
            {selectedLocation.discoveredWitnesses.length > 0 && (
              <div className="pt-2 space-y-2.5">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] flex items-center gap-1.5">
                  <Feather className="w-3.5 h-3.5" strokeWidth={1.3} />
                  <span>Examined Witness Testimony From This Realm</span>
                </p>
                {selectedLocation.discoveredWitnesses.map((w) => (
                  <article
                    key={w.id}
                    className="p-3 bg-[#0D1E17] border border-[#C9A86A]/30 space-y-1.5"
                  >
                    <p className="text-xs font-serif font-semibold text-[#F2E4C4]">
                      {w.name}
                    </p>
                    <p className="text-xs font-serif italic text-[#D5CBB5] leading-relaxed">
                      “{w.statement}”
                    </p>
                    {w.revealedReply && (
                      <p className="pt-1 border-t border-[#C9A86A]/18 text-[11px] font-serif text-[#DFCA9B]">
                        <strong>
                          {w.revealedQuestion ? `${w.revealedQuestion} — ` : 'Questioned Reply: '}
                        </strong>
                        “{w.revealedReply}”
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Subtle Navigation Links to Existing Archive Features */}
          <div className="pt-3 border-t border-[#C9A86A]/20 flex flex-wrap items-center gap-2">
            {snapshot.chapter2Unlocked && (
              <button
                type="button"
                onClick={() => navigateTo('witnesses')}
                className="px-3 py-1.5 border border-[#C9A86A]/35 bg-[#0E231A] text-[#DFCA9B] hover:border-[#C9A86A] text-[10px] uppercase tracking-[0.14em] transition-colors"
              >
                Inspect Chapter II Evidence
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateTo('connections-wall')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/35 bg-[#0E231A] text-[#DFCA9B] hover:border-[#C9A86A] text-[10px] uppercase tracking-[0.14em] transition-colors"
            >
              <Network className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.3} />
              <span>Connections Wall</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo(`story:${selectedLocation.storyId}`)}
              className="px-3 py-1.5 border border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#DFCA9B] hover:border-[#C9A86A]/60 text-[10px] uppercase tracking-[0.14em] transition-colors"
            >
              Story Folio
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
