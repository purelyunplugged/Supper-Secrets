import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Lock, Stamp } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ArchivistStampLabel } from '../types/archive';
import { WaxSealEmblem } from './ArchivalIcons';
import { ProfessorHootsworthSvg } from './ProfessorHootsworth';

export function ArchivistMilestoneStamp({
  label,
  sublabel = 'Certified by Professor Hootsworth',
  showOwlBadge = false,
  inline = false,
  className = '',
}: {
  label: ArchivistStampLabel;
  sublabel?: string;
  showOwlBadge?: boolean;
  inline?: boolean;
  className?: string;
}) {
  const { state } = useArchive();
  const osReduced = useReducedMotion();
  const stampsEnabled = state.archivistEnhancements?.features?.stamps ?? true;
  const owlEnabled = state.archivistEnhancements?.features?.owlGuide ?? true;
  const reduced =
    Boolean(osReduced) || Boolean(state.archivistEnhancements?.owlSettings?.reducedMotion);

  if (!stampsEnabled) return null;

  if (inline) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#7a2323]/65 bg-[#7a2323]/12 text-[#7a2323] font-mono text-[9px] uppercase tracking-[0.2em] ${className}`}
      >
        <Stamp className="w-3 h-3 shrink-0" strokeWidth={1.35} />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 1.08, rotate: -4 }}
      animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: -1.5 }}
      transition={{ duration: reduced ? 0 : 0.38, ease: [0.16, 1, 0.3, 1] }}
      className={`inline-flex items-center gap-3 px-4 py-2.5 border-2 border-[#7a2323]/80 bg-[#F4EDE0] text-[#6B1B21] shadow-[0_8px_22px_rgba(0,0,0,0.3)] ${className}`}
    >
      {showOwlBadge && owlEnabled && (
        <ProfessorHootsworthSvg mood="achievement" className="w-10 h-10 shrink-0" />
      )}
      <div className="border border-dashed border-[#7a2323]/55 px-3 py-1 text-left">
        <p className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6B1B21]">
          {label}
        </p>
        {sublabel && (
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5A4A3A] mt-0.5">
            {sublabel}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export function SealedRedactedPanel({
  title,
  note = 'Locked in the Vault until uncovered by the table.',
  waxLabel = 'SEALED',
  className = '',
}: {
  title: string;
  note?: string;
  waxLabel?: string;
  className?: string;
}) {
  const { state } = useArchive();
  const redactionsEnabled = state.archivistEnhancements?.features?.sealedRedactions ?? true;

  if (!redactionsEnabled) {
    return (
      <div className={`border border-[#C9A86A]/20 bg-[#08150F] p-4 text-xs text-[#BFB49C]/80 ${className}`}>
        <div className="flex items-center gap-2 mb-1">
          <Lock className="w-3.5 h-3.5 text-[#C9A86A]/70 shrink-0" strokeWidth={1.25} />
          <span className="font-display text-base text-[#DFCA9B]/85">{title}</span>
        </div>
        <p>{note}</p>
      </div>
    );
  }

  return (
    <div
      className={`relative border border-[#C9A86A]/30 bg-[#07130E] p-4 sm:p-5 overflow-hidden ${className}`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#C9A86A]/75 mb-1">
            [REDACTED BY ORDER OF THE ARCHIVIST]
          </p>
          <p className="font-display text-lg font-semibold text-[#DFCA9B]/90">{title}</p>
        </div>
        <WaxSealEmblem label={waxLabel} className="w-10 h-10 shrink-0 scale-90" />
      </div>

      {/* Decorative Redaction Bars */}
      <div className="space-y-2 my-3" aria-hidden="true">
        <div className="h-2.5 w-11/12 bg-[#030A07] border border-[#C9A86A]/15" />
        <div className="h-2.5 w-8/12 bg-[#030A07] border border-[#C9A86A]/15" />
      </div>

      <p className="text-xs italic text-[#BFB49C]/80 flex items-center gap-1.5">
        <Lock className="w-3 h-3 text-[#C9A86A]/75 shrink-0" strokeWidth={1.25} />
        <span>{note}</span>
      </p>
    </div>
  );
}
