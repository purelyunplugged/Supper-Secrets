import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  KeyRound,
  Lock,
  Sparkles,
  Users,
} from 'lucide-react';
import { LiteraryStoryId } from '../types/archive';
import { getStoryCatalogEntry } from '../data/storyExpansionCatalog';
import { findArchiveVolumeById } from '../data/booksLibrary';
import { CHAPTER1_REVEAL_VOLUMES } from '../data/archiveContent';
import { STORY_VISUAL_SYMBOLS } from '../data/customMysteryResolver';
import { useArchive } from '../context/ArchiveContext';
import {
  ArchivalDivider,
  CornerFiligree,
  UnknownWorkSymbolIcon,
} from '../components/ArchivalIcons';
import { BookReaderModal } from '../components/BookReaderModal';
import { SherlockStoryFolioSection } from '../components/host/SherlockStoryFolioSection';
import { PrideStoryFolioSection } from '../components/host/PrideStoryFolioSection';
import { MusketeersStoryFolioSection } from '../components/host/MusketeersStoryFolioSection';
import { PeterPanStoryFolioSection } from '../components/host/PeterPanStoryFolioSection';
import { archiveAudio } from '../utils/sound';

export function StoryVolumePage({ storyId }: { storyId: LiteraryStoryId }) {
  const { navigateTo } = useArchive();
  const entry = getStoryCatalogEntry(storyId);
  const libraryVolume = entry.readerBookId
    ? findArchiveVolumeById(entry.readerBookId)
    : undefined;
  const classicVolume = entry.isClassicPreset
    ? CHAPTER1_REVEAL_VOLUMES.find((v) => v.id === entry.id)
    : undefined;

  const [readerMode, setReaderMode] = useState<'folio' | 'codex' | null>(null);
  const [coverError, setCoverError] = useState(false);

  const mechanicItems = [
    {
      label: 'Individual Story Page & Literary Folio',
      detail: 'Dedicated archival volume view and digital folio/codex reader slot.',
      ready: entry.mechanicReadiness.storyPageReady,
      icon: BookOpen,
    },
    {
      label: 'Chapter I — Clue Cards & Symbolic Identity',
      detail: 'Four physical/digital envelope clue cards and matching literary symbol.',
      ready: entry.mechanicReadiness.chapter1CluesReady,
      icon: FileText,
    },
    {
      label: 'Chapter II — Witnesses & Investigation Evidence',
      detail: 'Witness statements, interrogation options, and physical clue records.',
      ready: entry.mechanicReadiness.chapter2WitnessesReady,
      icon: Users,
    },
    {
      label: 'Chapter III & IV — Six-Word Story & Final Cipher',
      detail: 'Publication-order slot, cipher word, and reference codex coordinates.',
      ready:
        entry.mechanicReadiness.chapter3WordsReady &&
        entry.mechanicReadiness.chapter4CipherReady,
      icon: KeyRound,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-12">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateTo('host-desk')}
          className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#C9A86A]/40 bg-[#091711] text-xs uppercase tracking-[0.16em] text-[#DFCA9B] hover:bg-[#11281E] hover:border-[#C9A86A] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.3} />
          <span>Back to Host Control Desk</span>
        </button>

        <span className="px-3 py-1.5 border border-[#C9A86A]/35 bg-[#07130E] font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
          {entry.isClassicPreset
            ? `Archival Volume ${entry.additionNumber} of 8 · Classic Preset`
            : entry.status === 'ready'
              ? `Archival Addition ${entry.additionNumber} of 8 · Ready & Editable`
              : `Planned Addition ${entry.additionNumber} of 8 · Structural Slot`}
        </span>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="archival-folio relative p-6 sm:p-10"
      >
        <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-65" />
        <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-65" />
        <CornerFiligree position="bottom-left" className="absolute bottom-3 left-3 opacity-65" />
        <CornerFiligree position="bottom-right" className="absolute bottom-3 right-3 opacity-65" />

        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-7 items-start">
          {/* Volume Cover Plate */}
          <div className="mx-auto md:mx-0 w-full max-w-[240px]">
            <div className="w-full aspect-[2/3] border border-[#C9A86A]/55 bg-[#07130E] overflow-hidden shadow-[0_18px_36px_rgba(0,0,0,0.55)] relative">
              {libraryVolume && !coverError ? (
                <img
                  src={libraryVolume.coverUrl}
                  alt={`Archival edition cover of ${entry.title}`}
                  referrerPolicy="no-referrer"
                  onError={() => setCoverError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full p-5 flex flex-col items-center justify-between text-center border border-inset border-[#C9A86A]/25"
                  style={{
                    background: `linear-gradient(155deg, ${entry.spineColor} 0%, #091711 94%)`,
                  }}
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]/90 pt-2">
                    The Chaptered Archive
                  </p>
                  <div className="space-y-2.5 px-2">
                    <UnknownWorkSymbolIcon
                      symbol={classicVolume?.symbol || STORY_VISUAL_SYMBOLS[entry.id]}
                      variant="gold-on-forest"
                      className="w-14 h-14 mx-auto"
                    />
                    <h2 className="font-display text-xl font-semibold text-[#F2E4C4] leading-snug">
                      {entry.title}
                    </h2>
                    <p className="text-xs text-[#DFCA9B]/85">{entry.author}</p>
                  </div>
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#BFB49C]/85 pb-2">
                    {entry.year} · VOL. {String(entry.additionNumber).padStart(2, '0')}
                  </p>
                </div>
              )}
            </div>

            <p className="mt-2.5 text-center text-[10px] uppercase tracking-[0.16em] text-[#BFB49C]/80">
              {entry.editionNote}
            </p>
          </div>

          {/* Volume Details & Structural Slots */}
          <div className="space-y-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#C9A86A] mb-1.5">
                {entry.isClassicPreset
                  ? 'Original Four-Story Preset Volume'
                  : entry.status === 'ready'
                    ? 'Expansion Addition · Complete & Editable'
                    : 'Prepared Expansion Story Page'}
              </p>
              <h1 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.04em] text-[#F2E4C4] leading-tight">
                {entry.title}
              </h1>
              <p className="text-sm text-[#DFCA9B] mt-1">
                {entry.author} · {entry.year} · Symbol: {entry.symbolLabel}
              </p>
            </div>

            <ArchivalDivider />

            <p className="text-sm sm:text-base leading-relaxed text-[#EDE3CE]/90">
              {entry.archivalSummary}
            </p>

            {libraryVolume ? (
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    archiveAudio.playBookFlip(true);
                    setReaderMode('folio');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                >
                  <BookOpen className="w-4 h-4" strokeWidth={1.25} />
                  <span>Open Folio Reader</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    archiveAudio.playBookFlip(true);
                    setReaderMode('codex');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A86A]/55 bg-[#07130E] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                >
                  <FileText className="w-4 h-4" strokeWidth={1.25} />
                  <span>Open Reference Codex</span>
                </button>
              </div>
            ) : (
              <div className="border border-[#C9A86A]/35 bg-[#07130E]/85 p-4 text-xs sm:text-sm text-[#BFB49C] leading-relaxed flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" strokeWidth={1.25} />
                <div>
                  <p className="font-semibold text-[#F2E4C4] uppercase tracking-[0.14em] text-[11px] mb-1">
                    Awaiting Story Addition ({entry.additionNumber} of 8)
                  </p>
                  <p>
                    This individual story page is reserved in the existing archival design. No
                    narrative text, clues, witnesses, or cipher entries have been generated yet—they
                    will be added one volume at a time without altering the Classic Four-Story
                    game.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Structural Readiness Across Existing Mechanics */}
        <div className="mt-8 pt-6 border-t border-[#C9A86A]/25">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] mb-3.5">
            Archival Mechanics &amp; Slot Readiness
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {mechanicItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="archival-card p-4 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" strokeWidth={1.25} />
                    <div>
                      <p className="text-xs font-semibold text-[#F2E4C4]">{item.label}</p>
                      <p className="text-[11px] text-[#BFB49C] leading-relaxed mt-0.5">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 border text-[9px] uppercase tracking-[0.14em] shrink-0 ${
                      item.ready
                        ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                        : 'border-[#C9A86A]/35 bg-[#07130E] text-[#DFCA9B]'
                    }`}
                  >
                    {item.ready ? 'Ready' : 'Reserved'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Victim Slot Structure */}
        <div className="mt-6 pt-5 border-t border-[#C9A86A]/20">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] mb-2.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.25} />
            <span>Prepared Victim Selection Slots</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {entry.victimSlots.map((slot) => (
              <div
                key={slot.id}
                className="border border-[#C9A86A]/25 bg-[#07130E]/75 p-3.5 flex items-start justify-between gap-2.5"
              >
                <div>
                  <p className="text-xs font-semibold text-[#F2E4C4]">{slot.label}</p>
                  <p className="text-[11px] text-[#BFB49C] mt-0.5">{slot.roleNote}</p>
                </div>
                {slot.ready ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Clock className="w-4 h-4 text-[#C9A86A]/80 shrink-0 mt-0.5" />
                )}
              </div>
            ))}
          </div>
        </div>

        {storyId === 'sherlock-holmes' && <SherlockStoryFolioSection />}
        {storyId === 'pride-and-prejudice' && <PrideStoryFolioSection />}
        {storyId === 'the-three-musketeers' && <MusketeersStoryFolioSection />}
        {storyId === 'peter-pan' && <PeterPanStoryFolioSection />}
      </motion.section>

      {readerMode && libraryVolume && (
        <BookReaderModal
          initialBookId={libraryVolume.id}
          initialMode={readerMode}
          onClose={() => setReaderMode(null)}
        />
      )}
    </div>
  );
}
