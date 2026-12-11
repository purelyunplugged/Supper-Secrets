import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  Frame,
  Search,
  Sparkles,
  Stamp,
  X,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  buildPortraitGallerySnapshot,
  PortraitGalleryEntry,
  PortraitStatusKey,
} from '../data/portraitGallery';
import { LiteraryStoryId, PageId } from '../types/archive';
import { ArchivalDivider, CornerFiligree, FleuronDivider } from '../components/ArchivalIcons';

type RosterFilter = 'all' | 'selected' | 'reserve';
type BookFilter = 'all' | LiteraryStoryId;

function getLatestChapterPage(unlockedChapters?: Record<string, boolean>): PageId {
  if (!unlockedChapters) return 'prologue';
  if (unlockedChapters['epilogue']) return 'epilogue';
  if (unlockedChapters['final-cipher']) return 'final-cipher';
  if (unlockedChapters['six-word-story']) return 'six-word-story';
  if (unlockedChapters['witnesses']) return 'witnesses';
  if (unlockedChapters['four-stories']) return 'four-stories';
  return 'prologue';
}

function getStampStyles(statusKey: PortraitStatusKey): string {
  switch (statusKey) {
    case 'filed':
      return 'border-[#B84A52]/85 bg-[#2A0D12]/92 text-[#F5D6D8]';
    case 'extraordinary':
      return 'border-[#E3BC70]/90 bg-[#261B0A]/92 text-[#F7E5B7]';
    case 'questioned':
      return 'border-[#C9A86A]/85 bg-[#0C2118]/92 text-[#F2E4C4]';
    case 'reviewed':
      return 'border-[#96B07B]/75 bg-[#0D1E16]/90 text-[#DCE7CA]';
    case 'summoned':
      return 'border-[#C9A86A]/65 bg-[#0A1812]/90 text-[#DFCA9B]';
    case 'sealed':
      return 'border-[#9B8C70]/60 bg-[#0A1611]/90 text-[#CFC4AE]';
    default:
      return 'border-[#7E735E]/45 bg-[#09140F]/88 text-[#BFB49C]/80';
  }
}

function getStatusAccentBar(statusKey: PortraitStatusKey): string {
  switch (statusKey) {
    case 'filed':
      return 'text-[#E7A6AB]';
    case 'extraordinary':
      return 'text-[#F0CF85]';
    case 'questioned':
      return 'text-[#E3C68A]';
    case 'reviewed':
      return 'text-[#C8D9B0]';
    case 'summoned':
      return 'text-[#DFCA9B]';
    case 'sealed':
      return 'text-[#BFB49C]';
    default:
      return 'text-[#9E937D]';
  }
}

interface PortraitCardProps {
  entry: PortraitGalleryEntry;
  featured?: boolean;
  onInspect: (entry: PortraitGalleryEntry) => void;
  failedImages: Record<string, boolean>;
  onImageError: (id: string) => void;
}

function PortraitCard({
  entry,
  featured = false,
  onInspect,
  failedImages,
  onImageError,
}: PortraitCardProps) {
  const imageBroken = Boolean(failedImages[entry.id]) || !entry.portraitUrl;

  return (
    <article
      className={`group relative flex flex-col border transition-colors ${
        featured
          ? 'bg-[#0C1F17] border-[#C9A86A]/55 shadow-[0_14px_38px_rgba(0,0,0,0.52)] hover:border-[#C9A86A]'
          : entry.isSelectedInActiveCase
            ? 'bg-[#0B1D15] border-[#C9A86A]/48 hover:border-[#C9A86A]/90'
            : 'bg-[#091711]/90 border-[#C9A86A]/22 hover:border-[#C9A86A]/55'
      }`}
    >
      <button
        type="button"
        onClick={() => onInspect(entry)}
        className="text-left flex flex-col h-full focus-visible:outline-2 focus-visible:outline-[#C9A86A]"
      >
        {/* Framed 3:4 Portrait Plate */}
        <div className="relative p-3 pb-0">
          <div
            className={`relative aspect-[3/4] w-full overflow-hidden border bg-[#07110D] ${
              featured || entry.isSelectedInActiveCase
                ? 'border-[#C9A86A]/50'
                : 'border-[#C9A86A]/25'
            }`}
          >
            {/* Subtle corner mounts */}
            <span className="pointer-events-none absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t border-l border-[#C9A86A]/70 z-10" />
            <span className="pointer-events-none absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t border-r border-[#C9A86A]/70 z-10" />
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b border-l border-[#C9A86A]/70 z-10" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b border-r border-[#C9A86A]/70 z-10" />

            {!imageBroken ? (
              <img
                src={entry.portraitUrl}
                alt={`Portrait of ${entry.name} from ${entry.bookTitle}`}
                referrerPolicy="no-referrer"
                onError={() => onImageError(entry.id)}
                className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                  entry.plateKind === 'oil'
                    ? 'object-cover object-top'
                    : 'object-cover object-center'
                }`}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#091611] px-4 text-center">
                <span className="font-display text-3xl text-[#DFCA9B] tracking-[0.12em]">
                  {entry.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#BFB49C]/70">
                  Archival Plate
                </span>
              </div>
            )}

            {/* Vignette overlay */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06100C]/85 via-transparent to-[#06100C]/35" />

            {/* Top Folio Number / Reserve Marker */}
            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2 z-10">
              <span
                className={`font-mono text-[9.5px] uppercase tracking-[0.16em] px-1.5 py-0.5 border ${
                  entry.isSelectedInActiveCase
                    ? 'bg-[#091711]/90 border-[#C9A86A]/70 text-[#F2E4C4]'
                    : 'bg-[#08130E]/85 border-[#C9A86A]/25 text-[#BFB49C]/85'
                }`}
              >
                {entry.activeNumberLabel || 'ARCHIVE PLATE'}
              </span>

              {/* Archival Stamp */}
              <span
                className={`font-mono text-[9px] uppercase tracking-[0.15em] px-1.5 py-0.5 border -rotate-2 shadow-[0_2px_8px_rgba(0,0,0,0.65)] ${getStampStyles(
                  entry.statusKey
                )}`}
              >
                {entry.stampLabel}
              </span>
            </div>

            {/* Bottom plate classification bar on hover/active */}
            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 z-10">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#DFCA9B]/80 bg-[#07110D]/80 px-1.5 py-0.5 border border-[#C9A86A]/25">
                {entry.plateTypeLabel}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#F2E4C4]/90 opacity-0 group-hover:opacity-100 transition-opacity bg-[#091711]/90 px-1.5 py-0.5 border border-[#C9A86A]/45">
                <Eye className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.25} />
                Inspect
              </span>
            </div>
          </div>
        </div>

        {/* Museum Nameplate & Summary */}
        <div className="p-4 pt-3.5 flex flex-col flex-1">
          <div className="mb-1.5">
            <h3
              className={`font-display font-semibold tracking-[0.04em] text-[#F2E4C4] group-hover:text-[#DFCA9B] transition-colors ${
                featured ? 'text-xl' : 'text-lg'
              }`}
            >
              {entry.name}
            </h3>
            <p className="text-[11.5px] font-serif italic text-[#C9A86A] leading-snug">
              {entry.bookTitle} ({entry.year})
            </p>
          </div>

          <p className="text-xs sm:text-[13px] text-[#BFB49C] leading-relaxed line-clamp-3 mt-1.5 mb-3.5 flex-1">
            {entry.shortIntroduction}
          </p>

          {/* Subtle Investigation Status Strip */}
          <div className="pt-2.5 border-t border-[#C9A86A]/18 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-[0.12em] ${getStatusAccentBar(
                entry.statusKey
              )}`}
            >
              <Stamp className="w-3 h-3 shrink-0" strokeWidth={1.25} />
              <span className="truncate">{entry.statusLabel}</span>
            </span>

            {entry.isSelectedInActiveCase && (
              <div
                className="flex items-center gap-0.5 shrink-0"
                aria-label={`Investigation stage ${entry.progressStep + 1} of 6`}
              >
                {[0, 1, 2, 3, 4, 5].map((step) => (
                  <span
                    key={step}
                    className={`w-2 h-1.5 border ${
                      step <= entry.progressStep
                        ? 'bg-[#C9A86A] border-[#DFCA9B]'
                        : 'bg-[#08120E] border-[#C9A86A]/30'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </button>
    </article>
  );
}

export function PortraitGalleryPage() {
  const { state, navigateTo } = useArchive();
  const snapshot = useMemo(() => buildPortraitGallerySnapshot(state), [state]);

  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('all');
  const [bookFilter, setBookFilter] = useState<BookFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<PortraitGalleryEntry | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleImageError = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const filteredGalleryEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return snapshot.allEntries.filter((entry) => {
      if (rosterFilter === 'selected' && !entry.isSelectedInActiveCase) return false;
      if (rosterFilter === 'reserve' && entry.isSelectedInActiveCase) return false;
      if (bookFilter !== 'all' && entry.storyId !== bookFilter) return false;
      if (!query) return true;
      return (
        entry.name.toLowerCase().includes(query) ||
        entry.bookTitle.toLowerCase().includes(query) ||
        entry.author.toLowerCase().includes(query) ||
        entry.shortIntroduction.toLowerCase().includes(query) ||
        entry.traits.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [snapshot.allEntries, rosterFilter, bookFilter, searchQuery]);

  const activeCase = snapshot.activeCaseSummary;
  const fallbackReturnPage = getLatestChapterPage(state.unlockedChapters);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10">
      {/* Header Wing Folio */}
      <section className="archival-folio p-6 sm:p-10 relative">
        <CornerFiligree position="top-left" className="absolute top-2.5 left-2.5" />
        <CornerFiligree position="top-right" className="absolute top-2.5 right-2.5" />
        <CornerFiligree position="bottom-left" className="absolute bottom-2.5 left-2.5" />
        <CornerFiligree position="bottom-right" className="absolute bottom-2.5 right-2.5" />

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-[#C9A86A]/20">
          <button
            type="button"
            onClick={() => navigateTo(fallbackReturnPage)}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#DFCA9B] hover:text-[#F2E4C4] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
            <span>Return to Investigation</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeCase.canOpenChapter2 && (
              <button
                type="button"
                onClick={() => navigateTo('witnesses')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border border-[#C9A86A]/45 bg-[#11281E] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] transition-colors whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                <span>Open Chapter II · The Witnesses</span>
              </button>
            )}
          </div>
        </div>

        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.26em] text-[#C9A86A]">
            <Frame className="w-3.5 h-3.5" strokeWidth={1.25} />
            <span>Eight-Story Archival Wing</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4]">
            The Portrait Gallery
          </h1>

          <p className="font-serif italic text-base sm:text-lg text-[#DFCA9B]/90 leading-relaxed">
            Illuminated likenesses and engraved archival plates for every catalogued figure across
            all eight literary volumes—marking tonight’s six summoned witnesses without betraying a
            single hidden motive.
          </p>

          {/* Compact unboxed telemetry row */}
          <div className="pt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-mono uppercase tracking-[0.14em] text-[#BFB49C] tabular-nums">
            <span>
              <strong className="text-[#F2E4C4]">36</strong> Catalogued Portraits
            </span>
            <span className="text-[#C9A86A]/50">·</span>
            <span>
              <strong className="text-[#F2E4C4]">8</strong> Literary Volumes
            </span>
            <span className="text-[#C9A86A]/50">·</span>
            <span>
              <strong className="text-[#DFCA9B]">6</strong> Summoned Tonight
            </span>
            <span className="text-[#C9A86A]/50">·</span>
            <span>
              <strong className="text-[#F2E4C4]">{activeCase.questionedCount}/6</strong> Cross-Examined
            </span>
          </div>
        </div>

        <FleuronDivider className="mt-7 mb-2" />
      </section>

      {/* Primary Wing: The 6 Selected Active Witnesses */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#C9A86A]/25 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.25} />
              <span>
                {activeCase.isClassicPreset
                  ? 'Classic Four-Story Quartet · Active Docket'
                  : 'Custom Configured Mystery · Active Docket'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4] tracking-[0.04em]">
              Tonight’s Six Selected Witnesses
            </h2>
            <p className="text-xs sm:text-sm text-[#BFB49C] mt-1">
              Active shelves: {activeCase.activeStoryTitles.join(' · ')}
            </p>
          </div>

          <div className="text-left sm:text-right font-mono text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B]/85 tabular-nums space-y-0.5">
            <div>Reviewed: {activeCase.reviewedCount}/6</div>
            {activeCase.extraordinaryWitnessName && (
              <div className="text-[#F0CF85]">
                Extraordinary Counsel: {activeCase.extraordinaryWitnessName}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {snapshot.selectedEntries.map((entry) => (
            <PortraitCard
              key={entry.id}
              entry={entry}
              featured
              onInspect={setSelectedEntry}
              failedImages={failedImages}
              onImageError={handleImageError}
            />
          ))}
        </div>
      </section>

      <ArchivalDivider />

      {/* Secondary Wing: Complete 8-Story Portrait Collection */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
              Complete Eight-Volume Index
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4] tracking-[0.04em]">
              Full Literary Portrait Collection
            </h2>
            <p className="text-xs sm:text-sm text-[#BFB49C] mt-1 max-w-2xl">
              Browse all thirty-six witnesses across the Archive. Figures standing outside
              tonight’s six-witness docket remain preserved here in the reserve wing.
            </p>
          </div>

          {/* Search box */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search
              className="w-3.5 h-3.5 text-[#C9A86A]/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.25}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search character, book, or trait..."
              aria-label="Search witness portraits"
              className="w-full pl-9 pr-8 py-2 text-xs bg-[#081510] border border-[#C9A86A]/35 text-[#F2E4C4] placeholder:text-[#BFB49C]/50 focus:outline-none focus:border-[#C9A86A]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#BFB49C] hover:text-[#F2E4C4]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Roster Scope + 8-Book Filter Controls */}
        <div className="archival-folio p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#C9A86A]/18">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `All Portraits (${snapshot.allEntries.length})` },
                  { id: 'selected', label: `Selected Tonight (${snapshot.selectedEntries.length})` },
                  { id: 'reserve', label: `Reserve Wing (${snapshot.reserveEntries.length})` },
                ] as Array<{ id: RosterFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRosterFilter(tab.id)}
                  className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                    rosterFilter === tab.id
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'bg-[#0A1812] text-[#DFCA9B] border-[#C9A86A]/30 hover:border-[#C9A86A]/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#BFB49C] tabular-nums">
              Showing {filteredGalleryEntries.length} of {snapshot.allEntries.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBookFilter('all')}
              className={`px-2.5 py-1.5 text-[11px] uppercase tracking-[0.12em] border transition-colors whitespace-nowrap shrink-0 ${
                bookFilter === 'all'
                  ? 'bg-[#173528] text-[#F2E4C4] border-[#C9A86A]'
                  : 'bg-[#091611] text-[#BFB49C] border-[#C9A86A]/22 hover:border-[#C9A86A]/55 hover:text-[#DFCA9B]'
              }`}
            >
              All 8 Stories
            </button>

            {snapshot.books.map((book) => {
              const isSelected = bookFilter === book.storyId;
              return (
                <button
                  key={book.storyId}
                  type="button"
                  onClick={() => setBookFilter(book.storyId)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.11em] border transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#173528] text-[#F2E4C4] border-[#C9A86A]'
                      : 'bg-[#091611] text-[#BFB49C] border-[#C9A86A]/22 hover:border-[#C9A86A]/55 hover:text-[#DFCA9B]'
                  }`}
                >
                  <span
                    className="w-2 h-2 border border-[#C9A86A]/60 shrink-0"
                    style={{ backgroundColor: book.spineColor }}
                  />
                  <span>{book.title}</span>
                  <span className="font-mono text-[10px] text-[#C9A86A]/85 tabular-nums">
                    ({book.totalCount})
                  </span>
                  {book.isInActiveQuartet && (
                    <span
                      title="Active in tonight's quartet"
                      className="text-[#E3BC70] text-[10px] leading-none"
                    >
                      ◆
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtered Grid */}
        {filteredGalleryEntries.length === 0 ? (
          <div className="archival-folio p-10 text-center space-y-3">
            <p className="font-serif italic text-lg text-[#DFCA9B]">
              No portrait plates match your present shelf filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setRosterFilter('all');
                setBookFilter('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-xs uppercase tracking-[0.16em] border border-[#C9A86A]/50 text-[#F2E4C4] hover:bg-[#132C21] transition-colors"
            >
              Reset Gallery Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredGalleryEntries.map((entry) => (
              <PortraitCard
                key={entry.id}
                entry={entry}
                onInspect={setSelectedEntry}
                failedImages={failedImages}
                onImageError={handleImageError}
              />
            ))}
          </div>
        )}
      </section>

      {/* Spoiler-Free Portrait Plate Inspection Modal */}
      {selectedEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Portrait dossier for ${selectedEntry.name}`}
          onClick={() => setSelectedEntry(null)}
        >
          <div
            className="archival-folio relative w-full max-w-3xl max-h-[90dvh] overflow-y-auto border border-[#C9A86A]/65 bg-[#0A1912] shadow-[0_24px_64px_rgba(0,0,0,0.88)] p-5 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <CornerFiligree position="top-left" className="absolute top-2.5 left-2.5" />
            <CornerFiligree position="top-right" className="absolute top-2.5 right-2.5" />
            <CornerFiligree position="bottom-left" className="absolute bottom-2.5 left-2.5" />
            <CornerFiligree position="bottom-right" className="absolute bottom-2.5 right-2.5" />

            <button
              type="button"
              onClick={() => setSelectedEntry(null)}
              aria-label="Close portrait plate"
              className="absolute top-4 right-4 z-20 p-2 border border-[#C9A86A]/40 bg-[#091711] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 sm:gap-8 items-start">
              {/* Large Framed Plate */}
              <div className="space-y-3">
                <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#C9A86A]/65 bg-[#07110D] shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
                  {!failedImages[selectedEntry.id] && selectedEntry.portraitUrl ? (
                    <img
                      src={selectedEntry.portraitUrl}
                      alt={`Archival portrait of ${selectedEntry.name}`}
                      referrerPolicy="no-referrer"
                      onError={() => handleImageError(selectedEntry.id)}
                      className={`w-full h-full ${
                        selectedEntry.plateKind === 'oil'
                          ? 'object-cover object-top'
                          : 'object-cover object-center'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="font-display text-4xl text-[#DFCA9B]">
                        {selectedEntry.name.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                  )}

                  <span
                    className={`absolute top-3 right-3 font-mono text-[9.5px] uppercase tracking-[0.16em] px-2 py-1 border -rotate-3 shadow-[0_4px_12px_rgba(0,0,0,0.75)] ${getStampStyles(
                      selectedEntry.statusKey
                    )}`}
                  >
                    {selectedEntry.stampLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[10.5px] font-mono uppercase tracking-[0.13em] text-[#BFB49C] border border-[#C9A86A]/25 bg-[#08140F] px-3 py-2">
                  <span>{selectedEntry.plateTypeLabel}</span>
                  <span className="text-[#C9A86A]">{selectedEntry.year}</span>
                </div>
              </div>

              {/* Character Metadata & Archival Stamp Record */}
              <div className="space-y-5 pr-2">
                <div className="space-y-1.5 border-b border-[#C9A86A]/20 pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] px-2 py-0.5 border border-[#C9A86A]/45 bg-[#12291E] text-[#DFCA9B]">
                      {selectedEntry.activeNumberLabel || 'ARCHIVE RESERVE'}
                    </span>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#BFB49C]">
                      {selectedEntry.editionLabel}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4] tracking-[0.04em] pt-1">
                    {selectedEntry.name}
                  </h2>
                  <p className="font-serif italic text-base text-[#C9A86A]">
                    {selectedEntry.bookTitle} · by {selectedEntry.author} ({selectedEntry.year})
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C9A86A]">
                    Literary Introduction
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#F2E4C4]/90 leading-relaxed">
                    {selectedEntry.shortIntroduction}
                  </p>
                  <p className="text-xs sm:text-sm font-serif italic text-[#DFCA9B]/80">
                    Bearing: {selectedEntry.bearingNote}
                  </p>
                </div>

                {/* Archival Character Markers (square, crisp border) */}
                <div className="flex flex-wrap gap-2">
                  {selectedEntry.traits.map((trait) => (
                    <span
                      key={trait}
                      className="px-2.5 py-1 text-[10.5px] font-mono uppercase tracking-[0.14em] border border-[#C9A86A]/35 bg-[#0D1E17] text-[#DFCA9B]"
                    >
                      {trait}
                    </span>
                  ))}
                </div>

                {/* Investigation Status & Archival Stamps */}
                <div className="border border-[#C9A86A]/30 bg-[#081510] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A86A]/18 pb-2.5">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F2E4C4]">
                      <Stamp className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                      <span>Status: {selectedEntry.statusLabel}</span>
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#C9A86A]">
                      {selectedEntry.stampSubline}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#BFB49C] leading-relaxed">
                    {selectedEntry.statusDetail}
                  </p>

                  <div className="space-y-2 pt-1">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]/85">
                      Archival Stamps Logged
                    </p>
                    <ul className="space-y-1.5">
                      {selectedEntry.stampHistory.map((stamp) => (
                        <li
                          key={stamp.code}
                          className="flex items-start gap-2.5 text-xs text-[#DFCA9B]/90"
                        >
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-[#C9A86A] shrink-0 mt-0.5"
                            strokeWidth={1.25}
                          />
                          <div>
                            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2E4C4] mr-2">
                              [{stamp.code}]
                            </span>
                            <span className="text-[#BFB49C]">{stamp.note}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {selectedEntry.isSelectedInActiveCase && activeCase.canOpenChapter2 && (
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEntry(null);
                        navigateTo('witnesses');
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.16em] bg-[#143023] border border-[#C9A86A] text-[#F2E4C4] hover:bg-[#1B3E2E] transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                      <span>Examine in Chapter II</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
