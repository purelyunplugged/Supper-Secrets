import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  GitCompare,
  Lock,
  Search,
  X,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  buildLivingTimelineSnapshot,
  TimelineCategory,
  TimelineContradiction,
  TimelineEntry,
} from '../data/livingTimeline';
import {
  getGuestReliabilityMark,
  mapTimelineEntryToReliabilityTarget,
} from '../data/unreliableArchive';
import { PageId } from '../types/archive';
import { ArchivalDivider, CornerFiligree, FleuronDivider } from '../components/ArchivalIcons';
import {
  ReliabilityStatusBadge,
  ReliabilityStatusControl,
} from '../components/ReliabilityStatusControl';

type CategoryFilter = 'all' | TimelineCategory;

const CATEGORY_LABELS: Record<TimelineCategory, string> = {
  event: 'Event',
  witness: 'Witness Account',
  evidence: 'Physical Exhibit',
  breakthrough: 'Breakthrough',
};

function getLatestChapterPage(unlockedChapters?: Record<string, boolean>): PageId {
  if (!unlockedChapters) return 'prologue';
  if (unlockedChapters['epilogue']) return 'epilogue';
  if (unlockedChapters['final-cipher']) return 'final-cipher';
  if (unlockedChapters['six-word-story']) return 'six-word-story';
  if (unlockedChapters['witnesses']) return 'witnesses';
  if (unlockedChapters['four-stories']) return 'four-stories';
  return 'prologue';
}

function getCategoryTagStyle(category: TimelineCategory): string {
  switch (category) {
    case 'witness':
      return 'border-[#C9A86A]/45 bg-[#11271D] text-[#DFCA9B]';
    case 'evidence':
      return 'border-[#9B7A43]/55 bg-[#1B1710] text-[#E6CE9A]';
    case 'breakthrough':
      return 'border-[#C9A86A]/70 bg-[#233925] text-[#F2E4C4]';
    default:
      return 'border-[#8D806A]/45 bg-[#0D1E17] text-[#CFC4AE]';
  }
}

export function LivingTimelinePage() {
  const { state, localGuestId, navigateTo } = useArchive();
  const snapshot = useMemo(() => buildLivingTimelineSnapshot(state), [state]);

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedEntryIds, setExpandedEntryIds] = useState<Record<string, boolean>>({});
  const [compareAId, setCompareAId] = useState<string | null>(null);
  const [compareBId, setCompareBId] = useState<string | null>(null);

  const entryById = useMemo(() => {
    const map = new Map<string, TimelineEntry>();
    snapshot.revealedEntries.forEach((entry) => map.set(entry.id, entry));
    return map;
  }, [snapshot.revealedEntries]);

  const contradictionsByEntryId = useMemo(() => {
    const map = new Map<string, TimelineContradiction[]>();
    snapshot.revealedContradictions.forEach((contra) => {
      const listA = map.get(contra.entryAId) || [];
      listA.push(contra);
      map.set(contra.entryAId, listA);

      const listB = map.get(contra.entryBId) || [];
      listB.push(contra);
      map.set(contra.entryBId, listB);
    });
    return map;
  }, [snapshot.revealedContradictions]);

  const counts = useMemo(() => {
    const next: Record<TimelineCategory, number> = {
      event: 0,
      witness: 0,
      evidence: 0,
      breakthrough: 0,
    };
    snapshot.revealedEntries.forEach((entry) => {
      next[entry.category] += 1;
    });
    return next;
  }, [snapshot.revealedEntries]);

  const filteredEntries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return snapshot.revealedEntries.filter((entry) => {
      if (categoryFilter !== 'all' && entry.category !== categoryFilter) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        entry.title,
        entry.summary,
        entry.fullText,
        entry.location,
        entry.timeWindow,
        entry.sourceChapter,
        ...entry.involvedEntities,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [snapshot.revealedEntries, categoryFilter, searchQuery]);

  const compareEntryA = compareAId ? entryById.get(compareAId) || null : null;
  const compareEntryB = compareBId ? entryById.get(compareBId) || null : null;

  const matchedPairContradiction = useMemo(() => {
    if (!compareEntryA || !compareEntryB) return null;
    return (
      snapshot.revealedContradictions.find(
        (c) =>
          (c.entryAId === compareEntryA.id && c.entryBId === compareEntryB.id) ||
          (c.entryAId === compareEntryB.id && c.entryBId === compareEntryA.id)
      ) || null
    );
  }, [compareEntryA, compareEntryB, snapshot.revealedContradictions]);

  const sharedEntities = useMemo(() => {
    if (!compareEntryA || !compareEntryB) return [];
    const setB = new Set(compareEntryB.involvedEntities.map((e) => e.toLowerCase()));
    return compareEntryA.involvedEntities.filter((e) => setB.has(e.toLowerCase()));
  }, [compareEntryA, compareEntryB]);

  const sharedKeywords = useMemo(() => {
    if (!compareEntryA || !compareEntryB) return [];
    const setB = new Set(compareEntryB.tags.map((t) => t.toLowerCase()));
    return compareEntryA.tags.filter((t) => setB.has(t.toLowerCase()));
  }, [compareEntryA, compareEntryB]);

  const toggleExpand = (id: string) => {
    setExpandedEntryIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const assignCompareSlot = (slot: 'A' | 'B', id: string) => {
    if (slot === 'A') {
      if (compareAId === id) {
        setCompareAId(null);
      } else {
        setCompareAId(id);
        if (compareBId === id) setCompareBId(null);
      }
    } else {
      if (compareBId === id) {
        setCompareBId(null);
      } else {
        setCompareBId(id);
        if (compareAId === id) setCompareAId(null);
      }
    }
  };

  const loadContradictionPair = (contra: TimelineContradiction) => {
    setCompareAId(contra.entryAId);
    setCompareBId(contra.entryBId);
    setExpandedEntryIds((prev) => ({
      ...prev,
      [contra.entryAId]: true,
      [contra.entryBId]: true,
    }));
    const studioEl = document.getElementById('timeline-comparison-studio');
    if (studioEl) {
      studioEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const latestChapterPage = getLatestChapterPage(state.unlockedChapters);
  const sealedRemainingCount = Math.max(0, snapshot.totalTrackableCount - snapshot.revealedCount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Folio */}
      <header className="relative archival-folio p-6 sm:p-9 overflow-hidden">
        <CornerFiligree position="top-left" className="absolute top-2 left-2 w-8 h-8 text-[#C9A86A]/45" />
        <CornerFiligree position="top-right" className="absolute top-2 right-2 w-8 h-8 text-[#C9A86A]/45" />
        <CornerFiligree position="bottom-left" className="absolute bottom-2 left-2 w-8 h-8 text-[#C9A86A]/45" />
        <CornerFiligree position="bottom-right" className="absolute bottom-2 right-2 w-8 h-8 text-[#C9A86A]/45" />

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#C9A86A]">
              Chronicle of Discovered Testimony · Live Zero-Spoiler Ledger
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-display font-semibold text-[#F2E4C4] tracking-wide leading-tight">
              The Archive’s Living Timeline
            </h1>
            <p className="text-sm sm:text-base text-[#D6CCB4] leading-relaxed">
              Every event, sworn deposition, and exhibit below is arranged in chronological night
              order strictly as your table uncovers it. Select any two surfaced records to compare
              details side-by-side and examine contradictions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo(latestChapterPage)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#C9A86A]/55 bg-[#091711] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] text-xs uppercase tracking-[0.15em] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
              <span>Return to Investigation</span>
            </button>

            <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#BFB49C] tabular-nums text-left sm:text-right">
              <span>
                {snapshot.revealedCount} / {snapshot.totalTrackableCount} Records
              </span>
              <span className="mx-2 text-[#C9A86A]/50">·</span>
              <span>
                {snapshot.revealedContradictions.length} Contradiction
                {snapshot.revealedContradictions.length === 1 ? '' : 's'}
              </span>
              <span className="mx-2 text-[#C9A86A]/50">·</span>
              <span className="text-[#C9A86A]">{snapshot.progressPercentage}% Unsealed</span>
            </div>
          </div>
        </div>

        {/* Minimal archival progress rule */}
        <div className="mt-6 pt-5 border-t border-[#C9A86A]/20">
          <div className="h-1.5 w-full bg-[#091711] border border-[#C9A86A]/25 overflow-hidden">
            <div
              className="h-full bg-[#C9A86A] transition-all duration-500"
              style={{ width: `${snapshot.progressPercentage}%` }}
            />
          </div>
        </div>
      </header>

      {/* Filter & Search Bar */}
      <section className="archival-folio p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${snapshot.revealedEntries.length})` },
              { id: 'event', label: `Events (${counts.event})` },
              { id: 'witness', label: `Witnesses (${counts.witness})` },
              { id: 'evidence', label: `Exhibits (${counts.evidence})` },
              { id: 'breakthrough', label: `Breakthroughs (${counts.breakthrough})` },
            ] as { id: CategoryFilter; label: string }[]
          ).map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  active
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'bg-[#091711] text-[#D6CCB4] border-[#C9A86A]/25 hover:border-[#C9A86A]/60 hover:text-[#F2E4C4]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full xl:w-80 shrink-0">
          <Search
            className="w-4 h-4 text-[#C9A86A]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.35}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter surfaced names, places, clues..."
            aria-label="Filter surfaced timeline entries"
            className="w-full pl-9 pr-8 py-2 bg-[#091711] border border-[#C9A86A]/30 text-sm text-[#F2E4C4] placeholder:text-[#8D806A] focus:outline-none focus:border-[#C9A86A]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter text"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#BFB49C] hover:text-[#F2E4C4]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* Main Two-Column Timeline & Comparison Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Chronological Spine */}
        <section className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-display font-semibold text-[#F2E4C4] tracking-wide flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.4} />
              <span>Chronological Order of Night Events</span>
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A8E76] tabular-nums">
              Earliest → Latest
            </span>
          </div>

          {snapshot.revealedEntries.length === 0 ? (
            <div className="archival-folio p-8 text-center space-y-3">
              <Lock className="w-7 h-7 text-[#C9A86A]/70 mx-auto" strokeWidth={1.25} />
              <h3 className="text-xl font-display text-[#F2E4C4]">The Chronicle Awaits Its First Record</h3>
              <p className="text-sm text-[#BFB49C] max-w-md mx-auto leading-relaxed">
                Open the Prologue and begin investigating Chapters I and II. As your table inspects
                exhibits, interviews witnesses, and unlocks milestones, moments will appear here in
                chronological order.
              </p>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="archival-folio p-7 text-center space-y-2">
              <p className="text-sm text-[#D6CCB4]">
                No surfaced timeline records match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#C9A86A]/45 text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="relative pl-6 sm:pl-8 space-y-5 before:content-[''] before:absolute before:left-2.5 sm:before:left-3 before:top-3 before:bottom-3 before:w-px before:bg-[#C9A86A]/35">
              {filteredEntries.map((entry) => {
                const isExpanded = Boolean(expandedEntryIds[entry.id]);
                const isSlotA = compareAId === entry.id;
                const isSlotB = compareBId === entry.id;
                const entryContras = contradictionsByEntryId.get(entry.id) || [];
                const relTarget = mapTimelineEntryToReliabilityTarget(entry.id);
                const relMark = relTarget
                  ? getGuestReliabilityMark(state, localGuestId, relTarget.itemId)
                  : undefined;

                return (
                  <article
                    key={entry.id}
                    className={`relative archival-folio p-5 sm:p-6 transition-colors ${
                      isSlotA || isSlotB
                        ? 'border-[#C9A86A] bg-[#10251C]'
                        : 'border-[#C9A86A]/25 hover:border-[#C9A86A]/45'
                    }`}
                  >
                    {/* Crisp diamond timeline node on left spine */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[22px] sm:-left-[27px] top-6 w-3 h-3 rotate-45 border ${
                        isSlotA || isSlotB
                          ? 'bg-[#C9A86A] border-[#F2E4C4]'
                          : entry.category === 'breakthrough'
                            ? 'bg-[#233925] border-[#C9A86A]'
                            : 'bg-[#091711] border-[#C9A86A]/70'
                      }`}
                    />

                    {/* Metadata & Category Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#C9A86A] leading-relaxed">
                        <span>{entry.timeWindow}</span>
                        <span className="mx-2 text-[#C9A86A]/45">·</span>
                        <span className="text-[#D6CCB4]">{entry.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                        {relMark && (
                          <ReliabilityStatusBadge status={relMark.status} variant="dark" />
                        )}
                        <span
                          className={`font-mono text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 border whitespace-nowrap shrink-0 ${getCategoryTagStyle(
                            entry.category
                          )}`}
                        >
                          {CATEGORY_LABELS[entry.category]}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg sm:text-xl font-display font-semibold text-[#F2E4C4] leading-snug mb-2">
                      {entry.title}
                    </h3>

                    <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#9A8E76] mb-3">
                      {entry.sourceChapter}
                    </p>

                    <p className="text-sm text-[#D6CCB4] leading-relaxed">{entry.summary}</p>

                    {/* Expanded Testimony / Q&A / Entities */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-[#C9A86A]/20 space-y-3">
                        {entry.fullText !== entry.summary && (
                          <div className="p-3.5 bg-[#091711] border border-[#C9A86A]/20">
                            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                              Archival Detail
                            </p>
                            <p className="text-sm text-[#E5DAC2] leading-relaxed whitespace-pre-line">
                              {entry.fullText}
                            </p>
                          </div>
                        )}

                        {entry.followUpLabel && entry.followUpText && (
                          <div className="p-3.5 bg-[#12261C] border border-[#C9A86A]/35">
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DFCA9B] mb-1">
                              {entry.followUpLabel}
                            </p>
                            <p className="text-sm text-[#F2E4C4] italic leading-relaxed">
                              “{entry.followUpText}”
                            </p>
                          </div>
                        )}

                        {entry.involvedEntities.length > 0 && (
                          <p className="font-mono text-[11px] text-[#BFB49C] leading-relaxed">
                            <span className="uppercase tracking-[0.16em] text-[#9A8E76] mr-2">
                              Subjects:
                            </span>
                            {entry.involvedEntities.join(' · ')}
                          </p>
                        )}

                        {relTarget && (
                          <ReliabilityStatusControl
                            itemId={relTarget.itemId}
                            kind={relTarget.kind}
                            variant="dark"
                            className="pt-3 border-t border-[#C9A86A]/15"
                          />
                        )}
                      </div>
                    )}

                    {/* Contradiction Callout if surfaced */}
                    {entryContras.length > 0 && (
                      <div className="mt-4 p-3 bg-[#241315]/75 border border-[#8E353D]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-start gap-2">
                          <AlertTriangle
                            className="w-4 h-4 text-[#E39D95] shrink-0 mt-0.5"
                            strokeWidth={1.5}
                          />
                          <div className="text-xs text-[#F2DFDC] leading-snug">
                            <span className="font-semibold text-[#F7ECEB]">
                              {entryContras.length} Contradiction
                              {entryContras.length > 1 ? 's' : ''} Detected:
                            </span>{' '}
                            {entryContras.map((c) => c.title).join(' · ')}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => loadContradictionPair(entryContras[0])}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#091711] border border-[#E39D95]/45 text-[10px] font-mono uppercase tracking-[0.14em] text-[#F2DFDC] hover:border-[#E39D95] whitespace-nowrap shrink-0"
                        >
                          <GitCompare className="w-3 h-3" />
                          <span>Inspect Clash</span>
                        </button>
                      </div>
                    )}

                    {/* Card Controls */}
                    <div className="mt-4 pt-3.5 border-t border-[#C9A86A]/15 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleExpand(entry.id)}
                        className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#DFCA9B] hover:text-[#F2E4C4] transition-colors whitespace-nowrap shrink-0"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span>Collapse Detail</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>Inspect Full Record</span>
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => assignCompareSlot('A', entry.id)}
                          aria-pressed={isSlotA}
                          className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                            isSlotA
                              ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                              : 'bg-[#091711] text-[#D6CCB4] border-[#C9A86A]/30 hover:border-[#C9A86A]'
                          }`}
                        >
                          {isSlotA ? 'Selected A' : 'Compare A'}
                        </button>
                        <button
                          type="button"
                          onClick={() => assignCompareSlot('B', entry.id)}
                          aria-pressed={isSlotB}
                          className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                            isSlotB
                              ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                              : 'bg-[#091711] text-[#D6CCB4] border-[#C9A86A]/30 hover:border-[#C9A86A]'
                          }`}
                        >
                          {isSlotB ? 'Selected B' : 'Compare B'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Unspoilered Sealed Records Footer */}
          {sealedRemainingCount > 0 && (
            <div className="p-5 bg-[#091711]/90 border border-[#C9A86A]/25 flex items-start gap-3.5">
              <Lock className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" strokeWidth={1.35} />
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] tabular-nums">
                  {sealedRemainingCount} Further Record{sealedRemainingCount === 1 ? '' : 's'} Still Sealed
                </p>
                <p className="text-xs sm:text-sm text-[#BFB49C] leading-relaxed">
                  Unreviewed witness accounts, unexamined physical exhibits, and locked chapters
                  remain hidden from this timeline until your table uncovers them.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Right: Side-by-Side Comparison Studio & Contradictions Ledger */}
        <aside id="timeline-comparison-studio" className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          {/* Comparison Studio */}
          <div className="archival-folio p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#C9A86A]/20">
              <div className="flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.4} />
                <h2 className="text-lg font-display font-semibold text-[#F2E4C4]">
                  Side-by-Side Comparison
                </h2>
              </div>
              {(compareEntryA || compareEntryB) && (
                <div className="flex items-center gap-1.5">
                  {compareEntryA && compareEntryB && (
                    <button
                      type="button"
                      onClick={() => {
                        setCompareAId(compareEntryB.id);
                        setCompareBId(compareEntryA.id);
                      }}
                      title="Swap Slot A and Slot B"
                      className="p-1.5 border border-[#C9A86A]/30 text-[#DFCA9B] hover:border-[#C9A86A]"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setCompareAId(null);
                      setCompareBId(null);
                    }}
                    className="px-2 py-1 border border-[#C9A86A]/30 text-[10px] font-mono uppercase tracking-[0.14em] text-[#BFB49C] hover:text-[#F2E4C4]"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {!compareEntryA && !compareEntryB ? (
              <div className="p-4 bg-[#091711] border border-dashed border-[#C9A86A]/30 text-xs sm:text-sm text-[#BFB49C] leading-relaxed">
                Click <span className="text-[#F2E4C4] font-semibold">Compare A</span> and{' '}
                <span className="text-[#F2E4C4] font-semibold">Compare B</span> on any two timeline
                cards to place accounts, timestamps, and exhibits side-by-side.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
                  {/* Slot A */}
                  <div className="p-3.5 bg-[#091711] border border-[#C9A86A]/35 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        Record A
                      </span>
                      {compareEntryA && (
                        <button
                          type="button"
                          onClick={() => setCompareAId(null)}
                          aria-label="Remove Record A"
                          className="text-[#9A8E76] hover:text-[#F2E4C4]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    {compareEntryA ? (
                      <>
                        <p className="text-sm font-display font-semibold text-[#F2E4C4] leading-snug">
                          {compareEntryA.title}
                        </p>
                        <p className="font-mono text-[10px] text-[#BFB49C] leading-relaxed">
                          {compareEntryA.timeWindow} · {compareEntryA.location}
                        </p>
                        <p className="text-xs text-[#D6CCB4] leading-relaxed">
                          {compareEntryA.fullText}
                        </p>
                        {(() => {
                          const targetA = mapTimelineEntryToReliabilityTarget(compareEntryA.id);
                          return targetA ? (
                            <ReliabilityStatusControl
                              itemId={targetA.itemId}
                              kind={targetA.kind}
                              variant="dark"
                              compact
                              className="pt-2 border-t border-[#C9A86A]/20"
                            />
                          ) : null;
                        })()}
                      </>
                    ) : (
                      <p className="text-xs text-[#8D806A] italic">
                        Choose an entry marked “Compare A”.
                      </p>
                    )}
                  </div>

                  {/* Slot B */}
                  <div className="p-3.5 bg-[#091711] border border-[#C9A86A]/35 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        Record B
                      </span>
                      {compareEntryB && (
                        <button
                          type="button"
                          onClick={() => setCompareBId(null)}
                          aria-label="Remove Record B"
                          className="text-[#9A8E76] hover:text-[#F2E4C4]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    {compareEntryB ? (
                      <>
                        <p className="text-sm font-display font-semibold text-[#F2E4C4] leading-snug">
                          {compareEntryB.title}
                        </p>
                        <p className="font-mono text-[10px] text-[#BFB49C] leading-relaxed">
                          {compareEntryB.timeWindow} · {compareEntryB.location}
                        </p>
                        <p className="text-xs text-[#D6CCB4] leading-relaxed">
                          {compareEntryB.fullText}
                        </p>
                        {(() => {
                          const targetB = mapTimelineEntryToReliabilityTarget(compareEntryB.id);
                          return targetB ? (
                            <ReliabilityStatusControl
                              itemId={targetB.itemId}
                              kind={targetB.kind}
                              variant="dark"
                              compact
                              className="pt-2 border-t border-[#C9A86A]/20"
                            />
                          ) : null;
                        })()}
                      </>
                    ) : (
                      <p className="text-xs text-[#8D806A] italic">
                        Choose an entry marked “Compare B”.
                      </p>
                    )}
                  </div>
                </div>

                {/* Comparison Analysis */}
                {compareEntryA && compareEntryB && (
                  <div className="space-y-3">
                    {matchedPairContradiction ? (
                      <div className="p-4 bg-[#271316] border border-[#C66B63]/65 space-y-2">
                        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F1A79F]">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>{matchedPairContradiction.severityLabel}</span>
                        </div>
                        <p className="text-sm font-display font-semibold text-[#F7ECEB]">
                          {matchedPairContradiction.title}
                        </p>
                        <p className="text-xs text-[#E8D5D2] leading-relaxed">
                          {matchedPairContradiction.summary}
                        </p>
                        <p className="text-xs text-[#F2E4C4] italic pt-1 border-t border-[#C66B63]/30">
                          Question for the Table: {matchedPairContradiction.guestPrompt}
                        </p>
                      </div>
                    ) : (
                      <div className="p-3.5 bg-[#0E2219] border border-[#C9A86A]/30 space-y-1.5">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                          Cross-Reference Check
                        </p>
                        <p className="text-xs text-[#D6CCB4] leading-relaxed">
                          Chronological span:{' '}
                          <span className="text-[#F2E4C4]">{compareEntryA.eraTag}</span> vs.{' '}
                          <span className="text-[#F2E4C4]">{compareEntryB.eraTag}</span>.
                        </p>
                        {sharedEntities.length > 0 ? (
                          <p className="text-xs text-[#DFCA9B]">
                            Shared subjects: {sharedEntities.join(' · ')}
                          </p>
                        ) : sharedKeywords.length > 0 ? (
                          <p className="text-xs text-[#DFCA9B]">
                            Common threads: {sharedKeywords.join(' · ')}
                          </p>
                        ) : (
                          <p className="text-xs text-[#BFB49C]">
                            Compare timestamps, locations, and mentioned glass vessels or blood
                            details between these two moments.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Detected Contradictions & Cross-References Ledger */}
          <div className="archival-folio p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/20">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#E39D95]" strokeWidth={1.4} />
                <h2 className="text-lg font-display font-semibold text-[#F2E4C4]">
                  Detected Contradictions
                </h2>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C9A86A] tabular-nums">
                {snapshot.revealedContradictions.length} Uncovered
              </span>
            </div>

            {snapshot.revealedContradictions.length === 0 ? (
              <div className="p-4 bg-[#091711] border border-[#C9A86A]/20 space-y-2">
                <p className="text-xs sm:text-sm text-[#D6CCB4] leading-relaxed">
                  No conflicting depositions or exhibit discrepancies have paired yet.
                </p>
                <p className="text-xs text-[#9A8E76] leading-relaxed">
                  Contradictions unlock automatically once both sides of a conflicting account or
                  physical exhibit have been uncovered by your table.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {snapshot.revealedContradictions.map((contra) => {
                  const isLoaded =
                    (compareAId === contra.entryAId && compareBId === contra.entryBId) ||
                    (compareAId === contra.entryBId && compareBId === contra.entryAId);

                  return (
                    <div
                      key={contra.id}
                      className={`p-4 border transition-colors space-y-2.5 ${
                        isLoaded
                          ? 'bg-[#271316]/90 border-[#E39D95]'
                          : 'bg-[#091711] border-[#8E353D]/55 hover:border-[#C66B63]'
                      }`}
                    >
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#E39D95]">
                        <span>{contra.severityLabel}</span>
                        <span className="mx-1.5 text-[#E39D95]/45">·</span>
                        <span className="text-[#D6CCB4]">{contra.sharedFocus.join(' · ')}</span>
                      </div>

                      <h3 className="text-base font-display font-semibold text-[#F2E4C4] leading-snug">
                        {contra.title}
                      </h3>

                      <p className="text-xs text-[#D6CCB4] leading-relaxed">{contra.summary}</p>

                      <p className="text-xs text-[#DFCA9B] italic leading-relaxed">
                        {contra.guestPrompt}
                      </p>

                      <button
                        type="button"
                        onClick={() => loadContradictionPair(contra)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#12261C] border border-[#C9A86A]/45 text-[10px] font-mono uppercase tracking-[0.14em] text-[#F2E4C4] hover:border-[#C9A86A] whitespace-nowrap shrink-0"
                      >
                        <Eye className="w-3 h-3 text-[#C9A86A]" />
                        <span>{isLoaded ? 'Loaded in Compare Studio' : 'Compare Both Records'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      <ArchivalDivider />
      <FleuronDivider />
    </div>
  );
}
