import React from 'react';
import { BookOpen, Eye } from 'lucide-react';
import { PreviousCaseCoverTheme, PreviousCaseRecord } from '../../types/archive';

const COVER_STYLES: Record<
  PreviousCaseCoverTheme,
  {
    bg: string;
    spine: string;
    border: string;
    accent: string;
    sealBg: string;
    sealBorder: string;
  }
> = {
  'emerald-gilt': {
    bg: 'from-[#132E22] via-[#0E2219] to-[#08150F]',
    spine: 'bg-[#091811]',
    border: 'border-[#C9A86A]/55',
    accent: 'text-[#DFCA9B]',
    sealBg: 'bg-[#5A181F]',
    sealBorder: 'border-[#C9A86A]/70',
  },
  'burgundy-wax': {
    bg: 'from-[#361318] via-[#280D12] to-[#17070A]',
    spine: 'bg-[#1D090D]',
    border: 'border-[#C9A86A]/55',
    accent: 'text-[#EBD6AC]',
    sealBg: 'bg-[#123325]',
    sealBorder: 'border-[#C9A86A]/70',
  },
  'walnut-brass': {
    bg: 'from-[#2D1F13] via-[#22160D] to-[#150D07]',
    spine: 'bg-[#191009]',
    border: 'border-[#D4B478]/55',
    accent: 'text-[#F0DDB7]',
    sealBg: 'bg-[#631B22]',
    sealBorder: 'border-[#D4B478]/70',
  },
  'midnight-slate': {
    bg: 'from-[#142031] via-[#0F1826] to-[#090F18]',
    spine: 'bg-[#0A111B]',
    border: 'border-[#C9A86A]/55',
    accent: 'text-[#E6D4AD]',
    sealBg: 'bg-[#5A181F]',
    sealBorder: 'border-[#C9A86A]/70',
  },
};

export function PreviousCaseBookCover({
  record,
  isSelected = false,
  onInspect,
}: {
  record: PreviousCaseRecord;
  isSelected?: boolean;
  onInspect: (record: PreviousCaseRecord) => void;
}) {
  const palette = COVER_STYLES[record.coverTheme] || COVER_STYLES['emerald-gilt'];
  const completedCount = record.completedChapters.filter((c) => c.completed).length;

  return (
    <article
      className={`group relative flex overflow-hidden border transition-all duration-300 bg-gradient-to-br ${palette.bg} ${
        isSelected
          ? 'border-[#F2E4C4] shadow-[0_20px_48px_rgba(0,0,0,0.65)]'
          : `${palette.border} shadow-[0_14px_34px_rgba(0,0,0,0.48)] hover:border-[#DFCA9B]`
      }`}
    >
      {/* Left Ribbed Binding Spine */}
      <div
        aria-hidden="true"
        className={`w-7 sm:w-8 shrink-0 ${palette.spine} border-r border-[#C9A86A]/35 flex flex-col items-center justify-between py-4 px-1`}
      >
        <div className="w-full space-y-2">
          <div className="h-[1px] bg-[#C9A86A]/55" />
          <div className="h-[1px] bg-[#C9A86A]/30" />
        </div>
        <span className="font-mono text-[8.5px] tracking-[0.22em] text-[#C9A86A]/85 [writing-mode:vertical-rl] rotate-180 uppercase whitespace-nowrap">
          {record.archivalCaseNumber}
        </span>
        <div className="w-full space-y-2">
          <div className="h-[1px] bg-[#C9A86A]/30" />
          <div className="h-[1px] bg-[#C9A86A]/55" />
        </div>
      </div>

      {/* Main Embossed Front Portfolio Cover */}
      <div className="flex-1 p-5 sm:p-6 relative flex flex-col justify-between min-w-0">
        {/* Gilt Inner Rule & Brass Corner Brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 border border-[#C9A86A]/25"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 border-t-2 border-l-2 border-[#C9A86A]/70"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 border-t-2 border-r-2 border-[#C9A86A]/70"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 border-b-2 border-l-2 border-[#C9A86A]/70"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 border-b-2 border-r-2 border-[#C9A86A]/70"
        />

        <div className="relative space-y-4">
          {/* Top Engraved Case Number Plaque & Date */}
          <div className="flex items-start justify-between gap-3">
            <div className="border border-[#C9A86A]/45 bg-[#09120D]/65 px-2.5 py-1">
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#DFCA9B] tabular-nums">
                {record.archivalCaseNumber}
              </p>
            </div>
            <div
              className={`w-9 h-9 rounded-full ${palette.sealBg} border ${palette.sealBorder} flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(0,0,0,0.45)]`}
              title="Immutable Archival Case Seal"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#F2E4C4]" strokeWidth={1.3} />
            </div>
          </div>

          {/* Title & Metadata */}
          <div className="space-y-1.5">
            <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#C9A86A]/90">
              {record.investigationDate} · Subject: {record.victim.name}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F6EBD4] leading-snug text-balance">
              {record.caseTitle}
            </h3>
          </div>

          {/* Four Selected Books Spine List */}
          <div className="pt-2 border-t border-[#C9A86A]/20 space-y-1">
            <p className="text-[9.5px] uppercase tracking-[0.2em] text-[#C9A86A]/80">
              Selected Volumes ({record.selectedBooks.length})
            </p>
            <ul className="space-y-0.5 text-xs text-[#E4D8BF]/90">
              {record.selectedBooks.slice(0, 4).map((b) => (
                <li key={b.id} className="truncate">
                  {b.title}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Summary & Read-Only Reopen Action */}
        <div className="relative mt-5 pt-3.5 border-t border-[#C9A86A]/25 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-[#BFB49C] tabular-nums">
            <span>{record.witnesses.length} Witnesses</span>
            <span aria-hidden="true"> · </span>
            <span>
              {completedCount}/{record.completedChapters.length} Chapters
            </span>
          </div>

          <button
            type="button"
            onClick={() => onInspect(record)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-[11px] uppercase tracking-[0.15em] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" strokeWidth={1.3} />
            <span>Open Record</span>
          </button>
        </div>
      </div>
    </article>
  );
}
