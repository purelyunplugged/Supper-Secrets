import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Compass, FileCheck2, ListChecks } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ChapterInvestigationBrief } from '../data/archiveContent';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { getResolvedChapterBrief } from '../data/eightStoryNarrativeEngine';

export function InvestigationBriefCard({
  briefId,
  collapsible = false,
  defaultOpen = true,
  className = '',
  briefOverride,
}: {
  briefId: ChapterInvestigationBrief['id'];
  collapsible?: boolean;
  defaultOpen?: boolean;
  className?: string;
  briefOverride?: Partial<ChapterInvestigationBrief>;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const { state, localGuestId, localGuestName } = useArchive();
  const resolved = resolveActiveMystery(state);
  const dynamicBrief = getResolvedChapterBrief(
    briefId,
    state,
    resolved,
    localGuestId,
    localGuestName
  );
  const brief: ChapterInvestigationBrief = {
    ...dynamicBrief,
    ...(briefOverride || {}),
  };

  return (
    <section
      aria-label={`${brief.phaseLabel} Case Objective`}
      className={`archival-card border-[#C9A86A]/40 p-5 sm:p-6 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Compass className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" strokeWidth={1.3} />
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
              Investigator’s Case Brief · {brief.phaseLabel}
            </span>
          </div>
          <p className="font-display italic text-lg sm:text-xl text-[#F2E4C4] leading-snug">
            Central Question: “{brief.centralQuestion}”
          </p>
        </div>

        {collapsible && (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#C9A86A]/35 text-[10px] uppercase tracking-[0.16em] text-[#DFCA9B] hover:bg-[#11281E] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{open ? 'Hide Brief' : 'Show Brief'}</span>
            {open ? (
              <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.25} />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.25} />
            )}
          </button>
        )}
      </div>

      {open && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-[#C9A86A]/20 text-left">
          <div className="bg-[#07130E]/75 border border-[#C9A86A]/20 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-1.5">
              The Objective
            </p>
            <p className="text-xs sm:text-sm text-[#EDE3CE]/90 leading-relaxed">
              {brief.objective}
            </p>
          </div>

          <div className="bg-[#07130E]/75 border border-[#C9A86A]/20 p-4">
            <div className="flex items-center gap-1.5 mb-1.5">
              <ListChecks className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
                The Task
              </p>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#EDE3CE]/90 leading-snug">
              {brief.taskSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#C9A86A] text-[10px] mt-1 shrink-0" aria-hidden="true">
                    ◆
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

export function DiscoveryRecordCard({
  briefId,
  headingOverride,
  summaryOverride,
  quoteLine,
  badgeLabel = 'The Discovery · Recorded in Archive',
  className = '',
}: {
  briefId: ChapterInvestigationBrief['id'];
  headingOverride?: string;
  summaryOverride?: string;
  quoteLine?: string;
  badgeLabel?: string;
  className?: string;
}) {
  const { state, localGuestId, localGuestName } = useArchive();
  const resolved = resolveActiveMystery(state);
  const brief = getResolvedChapterBrief(
    briefId,
    state,
    resolved,
    localGuestId,
    localGuestName
  );

  return (
    <section
      aria-label={headingOverride || brief.discoveryHeading}
      className={`border border-[#C9A86A]/60 bg-[#0A1D14] p-5 sm:p-7 text-left shadow-[0_14px_34px_rgba(0,0,0,0.45)] ${className}`}
    >
      <div className="flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-full border border-[#C9A86A]/55 bg-[#163326] flex items-center justify-center shrink-0 mt-0.5">
          <FileCheck2 className="w-4 h-4 text-[#DFCA9B]" strokeWidth={1.3} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
            {badgeLabel}
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[0.06em] text-[#F2E4C4] mb-2">
            {headingOverride || brief.discoveryHeading}
          </h3>
          <p className="text-sm sm:text-base text-[#EDE3CE]/92 leading-relaxed">
            {summaryOverride || brief.discoverySummary}
          </p>
          {quoteLine && (
            <p className="mt-3 pt-3 border-t border-[#C9A86A]/20 font-display italic text-lg sm:text-xl text-[#DFCA9B]">
              {quoteLine}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
