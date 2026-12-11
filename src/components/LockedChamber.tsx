import React from 'react';
import { Lock } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ArchivalDivider } from './ArchivalIcons';

interface LockedChamberProps {
  chapterTitle: string;
  message?: string;
}

export function LockedChamber({
  chapterTitle,
  message = 'This section of The Chaptered Archive remains sealed by the Archivist until the investigation reaches the appointed stage.',
}: LockedChamberProps) {
  const { state } = useArchive();
  const isAppOnly = state.playMode === 'digital-hostless';

  return (
    <section className="max-w-3xl mx-auto py-8 sm:py-12 px-3 sm:px-4">
      <div className="archival-folio p-5 sm:p-14 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-[#C9A86A]/35 bg-[#091711]/80 mb-5 sm:mb-6">
          <Lock className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.15} />
        </div>

        <p className="text-xs uppercase tracking-[0.25em] text-[#C9A86A]/80 mb-3">
          Sealed Chamber
        </p>

        <h2 className="text-2xl sm:text-4xl font-display font-semibold tracking-wide text-[#F2E4C4] mb-4">
          {chapterTitle}
        </h2>

        <ArchivalDivider className="max-w-xs mx-auto" />

        <p className="text-base leading-relaxed text-[#EDE3CE]/80 max-w-lg mx-auto mb-6">
          {message}
        </p>

        <p className="text-xs uppercase tracking-[0.2em] text-[#BFB49C]/70">
          {isAppOnly
            ? 'Complete the preceding chapter to unseal this chamber.'
            : 'Await the Host to unseal this chapter.'}
        </p>
      </div>
    </section>
  );
}
