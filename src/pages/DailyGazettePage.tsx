import React, { useEffect, useMemo } from 'react';
import { ArrowLeft, Download, Newspaper, Printer } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  buildPrintableGazetteHtml,
  createDefaultDailyGazetteState,
} from '../data/dailyGazette';
import { triggerDownloadHtml } from '../utils/archivistPrintKit';
import { ArchivalDivider, CornerFiligree } from '../components/ArchivalIcons';
import { GazetteBroadsheetSheet } from '../components/GazetteBroadsheetSheet';

export function DailyGazettePage() {
  const {
    state,
    localGuestId,
    selectGuestGazetteEdition,
    markGazetteEditionRead,
    navigateTo,
  } = useArchive();

  const gazetteState = useMemo(
    () => state.dailyGazette || createDefaultDailyGazetteState(state),
    [state]
  );

  const publishedEditions = useMemo(
    () => gazetteState.editions.filter((ed) => ed.status === 'published'),
    [gazetteState.editions]
  );

  const activeEdition = useMemo(() => {
    if (publishedEditions.length === 0) return null;
    if (gazetteState.selectedGuestEditionId) {
      const matched = publishedEditions.find(
        (ed) => ed.id === gazetteState.selectedGuestEditionId
      );
      if (matched) return matched;
    }
    return publishedEditions[publishedEditions.length - 1];
  }, [publishedEditions, gazetteState.selectedGuestEditionId]);

  const readIds = gazetteState.readByGuestIds?.[localGuestId] || [];

  useEffect(() => {
    if (activeEdition && !readIds.includes(activeEdition.id)) {
      markGazetteEditionRead(activeEdition.id);
    }
  }, [activeEdition, readIds, markGazetteEditionRead]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadBroadsheet = () => {
    if (!activeEdition) return;
    const { filename, html } = buildPrintableGazetteHtml(activeEdition, state);
    triggerDownloadHtml(filename, html);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Page Header (Hidden on Print) */}
      <div className="no-print flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-7 border-b border-[#C9A86A]/25">
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A]/85 mb-1.5">
            Archive Pressroom · Evening Broadsheet
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold text-[#F2E4C4]">
            THE DAILY ARCHIVE GAZETTE
          </h1>
          <p className="text-sm text-[#BFB49C] mt-1 max-w-2xl">
            Verified dispatches printed at chosen moments during the investigation. Only findings already placed on the Archive’s public record appear in print.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {activeEdition && (
            <>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.15em] font-semibold transition-colors"
              >
                <Printer className="w-3.5 h-3.5" strokeWidth={1.35} />
                <span>{activeEdition.isFinalEdition ? 'Print Final Edition' : 'Print Issue'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadBroadsheet}
                className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#10241A] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] text-xs uppercase tracking-[0.15em] transition-colors"
              >
                <Download className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Download Sheet</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              const u = state.unlockedChapters || {};
              const latest = u.epilogue
                ? 'epilogue'
                : u['final-cipher']
                  ? 'final-cipher'
                  : u['six-word-story']
                    ? 'six-word-story'
                    : u.witnesses
                      ? 'witnesses'
                      : u['four-stories']
                        ? 'four-stories'
                        : 'prologue';
              navigateTo(latest);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/30 text-[#BFB49C] hover:border-[#C9A86A]/70 hover:text-[#F2E4C4] text-xs uppercase tracking-[0.14em] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
            <span>Return to Investigation</span>
          </button>
        </div>
      </div>

      {/* Issue Selector Strip (only when 1+ editions are published; hidden when printing) */}
      {publishedEditions.length > 0 && (
        <div className="no-print mb-7">
          <div className="flex flex-wrap items-center gap-2">
            {publishedEditions.map((ed) => {
              const isSelected = activeEdition?.id === ed.id;
              const isUnread = !readIds.includes(ed.id);
              return (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => selectGuestGazetteEdition(ed.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 border text-xs uppercase tracking-[0.14em] transition-colors ${
                    isSelected
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/35 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E]'
                  }`}
                >
                  <span>
                    {ed.issueNumber} · {ed.editionLabel}
                  </span>
                  {isUnread && !isSelected && (
                    <span className="px-1.5 py-0.5 text-[9px] bg-[#6B1B21] text-[#F7EFE0] tracking-[0.12em]">
                      NEW
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content */}
      {!activeEdition ? (
        <section className="no-print archival-folio-ornate relative p-8 sm:p-14 text-center max-w-3xl mx-auto">
          <CornerFiligree position="top-left" className="absolute top-3 left-3 opacity-70" />
          <CornerFiligree position="top-right" className="absolute top-3 right-3 opacity-70" />
          <CornerFiligree position="bottom-left" className="absolute bottom-3 left-3 opacity-70" />
          <CornerFiligree position="bottom-right" className="absolute bottom-3 right-3 opacity-70" />

          <div className="w-14 h-14 mx-auto mb-5 border border-[#C9A86A]/45 bg-[#10241A] flex items-center justify-center">
            <Newspaper className="w-7 h-7 text-[#C9A86A]" strokeWidth={1.2} />
          </div>

          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
            Pressroom Quiet
          </p>
          <h2 className="font-display text-3xl text-[#F2E4C4] mb-3">
            The Evening Presses Stand Ready
          </h2>
          <p className="text-sm text-[#BFB49C] leading-relaxed max-w-xl mx-auto mb-6">
            No broadsheet edition has yet been released to the table by the Chief Archivist. As confirmed discoveries accumulate across the evening, printed issues of <span className="italic text-[#DFCA9B]">The Daily Archive Gazette</span> will appear here.
          </p>
          <ArchivalDivider className="max-w-xs mx-auto opacity-60" />
        </section>
      ) : (
        <div className="pb-6">
          <GazetteBroadsheetSheet edition={activeEdition} state={state} />
        </div>
      )}
    </div>
  );
}
