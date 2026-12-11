import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  SearchCheck,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  ARCHIVE_RELIABILITY_STATUSES,
  RELIABILITY_STATUS_MAP,
  getGuestReliabilityMark,
} from '../data/unreliableArchive';
import {
  ArchiveReliabilityStatus,
  UnreliableArchiveItemKind,
} from '../types/archive';

function StatusIcon({
  status,
  className = 'w-3 h-3',
}: {
  status: ArchiveReliabilityStatus;
  className?: string;
}) {
  switch (status) {
    case 'verified':
      return <CheckCircle2 className={className} strokeWidth={1.5} />;
    case 'questionable':
      return <HelpCircle className={className} strokeWidth={1.5} />;
    case 'contradicted':
      return <AlertTriangle className={className} strokeWidth={1.5} />;
    case 'unresolved':
    default:
      return <SearchCheck className={className} strokeWidth={1.5} />;
  }
}

export function ReliabilityStatusBadge({
  status,
  variant = 'dark',
  className = '',
}: {
  status?: ArchiveReliabilityStatus | null;
  variant?: 'dark' | 'parchment';
  className?: string;
}) {
  if (!status) return null;
  const meta = RELIABILITY_STATUS_MAP[status];
  if (!meta) return null;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 border font-mono text-[9px] uppercase tracking-[0.14em] whitespace-nowrap shrink-0 ${
        variant === 'parchment' ? meta.parchmentBadgeClass : meta.darkBadgeClass
      } ${className}`}
      title={`Your assessment: ${meta.label} — ${meta.description}`}
    >
      <StatusIcon status={status} className="w-3 h-3 shrink-0" />
      <span>{meta.label}</span>
    </span>
  );
}

export function ReliabilityStatusControl({
  itemId,
  kind,
  variant = 'dark',
  compact = false,
  className = '',
}: {
  itemId: string;
  kind: UnreliableArchiveItemKind;
  variant?: 'dark' | 'parchment';
  compact?: boolean;
  className?: string;
}) {
  const { state, localGuestId, setUnreliableArchiveMark } = useArchive();
  const mark = getGuestReliabilityMark(state, localGuestId, itemId);
  const currentStatus = mark?.status;

  const isParchment = variant === 'parchment';

  return (
    <div className={className}>
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <span
            className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
              isParchment ? 'text-[#6B542E]' : 'text-[#C9A86A]'
            }`}
          >
            Your Reliability Assessment
          </span>
          <span
            className={`text-[10px] italic ${
              isParchment ? 'text-[#786D5B]' : 'text-[#BFB49C]/80'
            }`}
          >
            Personal deduction · Not validated by Archive
          </span>
        </div>
      )}

      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label="Mark reliability status"
      >
        {ARCHIVE_RELIABILITY_STATUSES.map((opt) => {
          const isActive = currentStatus === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isActive}
              title={
                isActive
                  ? `Clear "${opt.label}" mark`
                  : `Mark as ${opt.label}: ${opt.description}`
              }
              onClick={() =>
                setUnreliableArchiveMark(itemId, kind, isActive ? null : opt.id)
              }
              className={`inline-flex items-center gap-1 ${
                compact ? 'px-2 py-1 text-[9px]' : 'px-2.5 py-1.5 text-[10px]'
              } font-mono uppercase tracking-[0.13em] border transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? isParchment
                    ? opt.parchmentButtonActiveClass
                    : opt.darkButtonActiveClass
                  : isParchment
                  ? 'border-[#8C6D38]/40 bg-[#FAF6ED]/80 text-[#4A3520] hover:border-[#6B542E] hover:bg-[#EFE4CE]'
                  : 'border-[#C9A86A]/30 bg-[#091711]/75 text-[#BFB49C] hover:border-[#C9A86A]/70 hover:text-[#F2E4C4]'
              }`}
            >
              <StatusIcon status={opt.id} className="w-3 h-3 shrink-0" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
