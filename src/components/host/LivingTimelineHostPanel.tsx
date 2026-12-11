import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useArchive } from '../../context/ArchiveContext';
import {
  buildLivingTimelineSnapshot,
  HostMasterEvent,
} from '../../data/livingTimeline';

type VisibilityFilter = 'all' | 'hidden' | 'partial' | 'discovered';

function getVisibilityDisplay(status: HostMasterEvent['guestVisibility']) {
  switch (status) {
    case 'discovered':
      return {
        label: 'Discovered by Guests',
        badgeClass: 'border-[#5FA67A]/60 bg-[#122D1F] text-[#B7E3C6]',
        Icon: CheckCircle2,
      };
    case 'partial':
      return {
        label: 'Partially Uncovered',
        badgeClass: 'border-[#C9A86A]/65 bg-[#2A2212] text-[#F2E4C4]',
        Icon: Sparkles,
      };
    default:
      return {
        label: 'Hidden from Guests',
        badgeClass: 'border-[#8D806A]/50 bg-[#141716] text-[#BFB49C]',
        Icon: EyeOff,
      };
  }
}

export function LivingTimelineHostPanel() {
  const { state, navigateTo } = useArchive();
  const snapshot = useMemo(() => buildLivingTimelineSnapshot(state), [state]);
  const [visibilityFilter, setVisibilityFilter] = useState<VisibilityFilter>('all');

  const counts = useMemo(() => {
    const next = { hidden: 0, partial: 0, discovered: 0 };
    snapshot.hostMasterChronology.forEach((ev) => {
      next[ev.guestVisibility] += 1;
    });
    return next;
  }, [snapshot.hostMasterChronology]);

  const filteredEvents = useMemo(() => {
    if (visibilityFilter === 'all') return snapshot.hostMasterChronology;
    return snapshot.hostMasterChronology.filter((ev) => ev.guestVisibility === visibilityFilter);
  }, [snapshot.hostMasterChronology, visibilityFilter]);

  return (
    <div className="space-y-8">
      {/* Host Header & Live Table Sync Overview */}
      <section className="archival-folio p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[#C9A86A]/20">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
              Host-Only Master Reconstruction · Confidential Chronology
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]">
              Actual Chronology of the Mystery
            </h2>
            <p className="text-xs sm:text-sm text-[#BFB49C] max-w-2xl leading-relaxed">
              This Host-only ledger presents the genuine sequence of what happened behind closed
              doors, contrasted against what guests currently see on their live zero-spoiler
              timeline.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('living-timeline')}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9A86A]/55 bg-[#091711] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] text-xs uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Eye className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.35} />
            <span>Open Guest Timeline</span>
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-[#091711] border border-[#C9A86A]/25">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A8E76] mb-1">
              Guest Timeline Surfaced
            </p>
            <p className="text-xl font-display font-semibold text-[#F2E4C4] tabular-nums">
              {snapshot.revealedCount} / {snapshot.totalTrackableCount} Records
            </p>
            <p className="text-xs text-[#C9A86A] font-mono mt-1 tabular-nums">
              {snapshot.progressPercentage}% assembled by table
            </p>
          </div>

          <div className="p-4 bg-[#091711] border border-[#C9A86A]/25">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A8E76] mb-1">
              Contradictions Surfacing
            </p>
            <p className="text-xl font-display font-semibold text-[#F2E4C4] tabular-nums">
              {snapshot.revealedContradictions.length} / {snapshot.totalContradictionsCount} Active
            </p>
            <p className="text-xs text-[#BFB49C] mt-1">
              Pairs unlock once both sides are uncovered
            </p>
          </div>

          <div className="p-4 bg-[#091711] border border-[#C9A86A]/25">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A8E76] mb-1">
              Master Phases Sync
            </p>
            <p className="text-xl font-display font-semibold text-[#F2E4C4] tabular-nums">
              {counts.discovered} Discovered · {counts.partial} Partial
            </p>
            <p className="text-xs text-[#BFB49C] mt-1 tabular-nums">
              {counts.hidden} still fully hidden from guests
            </p>
          </div>
        </div>

        {/* Visibility Filter Strip */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          {(
            [
              { id: 'all', label: `All Phases (${snapshot.hostMasterChronology.length})` },
              { id: 'hidden', label: `Hidden (${counts.hidden})` },
              { id: 'partial', label: `Partial (${counts.partial})` },
              { id: 'discovered', label: `Discovered (${counts.discovered})` },
            ] as { id: VisibilityFilter; label: string }[]
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setVisibilityFilter(btn.id)}
              className={`px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                visibilityFilter === btn.id
                  ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                  : 'bg-[#091711] text-[#D6CCB4] border-[#C9A86A]/25 hover:border-[#C9A86A]/55'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </section>

      {/* Master Chronology Cards */}
      <section className="space-y-4">
        {filteredEvents.map((ev) => {
          const vis = getVisibilityDisplay(ev.guestVisibility);
          const VisIcon = vis.Icon;

          return (
            <article
              key={ev.id}
              className="archival-folio p-5 sm:p-6 space-y-4 border-[#C9A86A]/30"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-[#C9A86A]/15">
                <div className="space-y-1">
                  <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] flex flex-wrap items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.4} />
                    <span>{ev.timeWindow}</span>
                    <span className="text-[#C9A86A]/45">·</span>
                    <span className="text-[#D6CCB4]">{ev.location}</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-display font-semibold text-[#F2E4C4]">
                    {ev.phaseTitle}
                  </h3>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[10px] uppercase tracking-[0.14em] whitespace-nowrap shrink-0 ${vis.badgeClass}`}
                >
                  <VisIcon className="w-3 h-3 shrink-0" />
                  <span>{vis.label}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#091711] border border-[#C9A86A]/35 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                    What Actually Happened (Host Key)
                  </p>
                  <p className="text-sm text-[#F2E4C4] leading-relaxed">{ev.actualTruth}</p>
                </div>

                <div className="p-4 bg-[#0D1E17] border border-[#C9A86A]/20 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A8E76]">
                    Surface Appearance to Guests
                  </p>
                  <p className="text-sm text-[#D6CCB4] leading-relaxed">{ev.surfaceAppearance}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-xs">
                <p className="font-mono text-[11px] text-[#BFB49C]">
                  <span className="uppercase tracking-[0.15em] text-[#9A8E76] mr-2">
                    Live Table Status:
                  </span>
                  {ev.guestVisibilityNote}
                </p>
              </div>

              {ev.hostNote && (
                <div className="p-3 bg-[#1A160E] border border-[#C9A86A]/30 text-xs text-[#DFCA9B] leading-relaxed">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mr-2">
                    Host Discretion:
                  </span>
                  {ev.hostNote}
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Active Guest Contradictions Snapshot */}
      <section className="archival-folio p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/20">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#E39D95]" strokeWidth={1.4} />
            <h3 className="text-lg font-display font-semibold text-[#F2E4C4]">
              Contradictions Currently Visible to Guests
            </h3>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#C9A86A] tabular-nums">
            {snapshot.revealedContradictions.length} / {snapshot.totalContradictionsCount} Unlocked
          </span>
        </div>

        {snapshot.revealedContradictions.length === 0 ? (
          <div className="p-4 bg-[#091711] border border-[#C9A86A]/20 flex items-center gap-3 text-xs sm:text-sm text-[#BFB49C]">
            <Lock className="w-4 h-4 text-[#C9A86A] shrink-0" />
            <span>
              No contradiction pairs have surfaced on the guest timeline yet. They appear once
              guests uncover both conflicting testimonies or exhibits.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {snapshot.revealedContradictions.map((c) => (
              <div key={c.id} className="p-4 bg-[#091711] border border-[#8E353D]/55 space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#E39D95]">
                  {c.severityLabel}
                </p>
                <h4 className="text-base font-display font-semibold text-[#F2E4C4]">{c.title}</h4>
                <p className="text-xs text-[#D6CCB4] leading-relaxed">{c.summary}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
