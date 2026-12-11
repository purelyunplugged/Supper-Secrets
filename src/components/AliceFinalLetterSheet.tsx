import React, { useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { CornerFiligree } from './ArchivalIcons';

interface AliceFinalLetterSheetProps {
  title: string;
  body: string;
  slowReveal?: boolean;
  allowReplay?: boolean;
  className?: string;
}

export function AliceFinalLetterSheet({
  title,
  body,
  slowReveal = false,
  allowReplay = false,
  className = '',
}: AliceFinalLetterSheetProps) {
  const [revealSeed, setRevealSeed] = useState(0);

  const letterParagraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div key={revealSeed} className={`relative ${className}`}>
      {/* Slow Unfolding Parchment Envelope Flap Overlay (only during slowReveal) */}
      {slowReveal && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.96, scaleY: 1, y: 0 }}
          animate={{ opacity: 0, scaleY: 0.08, y: -22 }}
          transition={{ duration: 1.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'top center' }}
          className="pointer-events-none absolute inset-x-0 top-0 h-36 z-20 bg-gradient-to-b from-[#EAD9BA] via-[#F2E5CB] to-[#EFE0C3]/0 border-b border-[#8A6C34]/45 shadow-[0_14px_30px_-10px_rgba(36,27,20,0.35)]"
        />
      )}

      <motion.article
        initial={
          slowReveal
            ? {
                opacity: 0,
                y: 28,
                scaleY: 0.86,
                clipPath: 'inset(0% 0% 82% 0%)',
              }
            : { opacity: 0, y: 14 }
        }
        animate={
          slowReveal
            ? {
                opacity: 1,
                y: 0,
                scaleY: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
              }
            : { opacity: 1, y: 0 }
        }
        transition={
          slowReveal
            ? { duration: 2.3, ease: [0.16, 1, 0.3, 1] }
            : { duration: 0.75, ease: [0.16, 1, 0.3, 1] }
        }
        style={{ transformOrigin: 'top center' }}
        className="archival-parchment-sheet relative overflow-hidden p-7 sm:p-12"
      >
        {/* Warm Candlelight Sheen Sweep During Slow Opening */}
        {slowReveal && (
          <motion.div
            aria-hidden="true"
            initial={{ x: '-110%', opacity: 0.75 }}
            animate={{ x: '130%', opacity: 0 }}
            transition={{ delay: 0.7, duration: 2.5, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#FFFDF7]/45 to-transparent skew-x-[-18deg] z-10"
          />
        )}

        <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-65" />
        <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-65" />
        <CornerFiligree position="bottom-left" className="absolute bottom-3 left-3 opacity-65" />
        <CornerFiligree position="bottom-right" className="absolute bottom-3 right-3 opacity-65" />

        {/* Clean Letter Header — No AL red seal circle */}
        <motion.div
          initial={slowReveal ? { opacity: 0, y: 10 } : { opacity: 1 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: slowReveal ? 1.15 : 0, duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
          className="relative pb-5 mb-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#6B1B21] mb-1">
                Unsealed Correspondence · Recovered Behind the Clock
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#241B14]">
                {title}
              </h2>
            </div>

            {allowReplay && (
              <button
                type="button"
                onClick={() => setRevealSeed((n) => n + 1)}
                className="no-print inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#8A6C34]/40 text-[10px] uppercase tracking-[0.14em] text-[#5A4A3A] hover:text-[#241B14] hover:border-[#8A6C34] transition-colors shrink-0"
                title="Replay the slow unsealing animation"
              >
                <RotateCcw className="w-3 h-3" strokeWidth={1.2} />
                <span>Replay</span>
              </button>
            )}
          </div>

          <motion.div
            initial={slowReveal ? { scaleX: 0 } : { scaleX: 1 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: slowReveal ? 1.35 : 0, duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'left center' }}
            className="mt-5 h-px bg-[#8A6C34]/38"
          />
        </motion.div>

        {/* Compact Line Spacing for Alice's Letter */}
        <div className="max-w-2xl mx-auto space-y-2.5 font-display italic text-xl sm:text-[22px] leading-[1.35] text-[#241B14]">
          {letterParagraphs.map((para, idx) => (
            <motion.p
              key={idx}
              initial={slowReveal ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                slowReveal
                  ? {
                      delay: 1.75 + idx * 0.24,
                      duration: 0.95,
                      ease: [0.16, 1, 0.3, 1],
                    }
                  : { duration: 0.45 }
              }
              className={idx === 1 ? 'archival-dropcap-dark' : ''}
            >
              {para}
            </motion.p>
          ))}
        </div>
      </motion.article>
    </div>
  );
}
