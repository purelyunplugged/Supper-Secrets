import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Newspaper,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useArchive } from '../../context/ArchiveContext';
import {
  buildPrintableGazetteHtml,
  collectRevealedGazetteFacts,
  createDefaultDailyGazetteState,
} from '../../data/dailyGazette';
import { triggerDownloadHtml } from '../../utils/archivistPrintKit';
import { GazetteBroadsheetSheet } from '../GazetteBroadsheetSheet';
import { GazetteDispatchColumn } from '../../types/archive';

export function DailyGazetteHostPanel() {
  const {
    state,
    selectHostGazetteEdition,
    updateGazetteEdition,
    refreshGazetteEditionFromState,
    publishGazetteEdition,
    unpublishGazetteEdition,
    restoreDefaultGazette,
    navigateTo,
  } = useArchive();

  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('preview');
  const [confirmOverwriteRefresh, setConfirmOverwriteRefresh] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const gazette = useMemo(
    () => state.dailyGazette || createDefaultDailyGazetteState(state),
    [state]
  );

  const selectedEdition = useMemo(() => {
    return (
      gazette.editions.find((e) => e.id === gazette.selectedHostEditionId) ||
      gazette.editions[0]
    );
  }, [gazette.editions, gazette.selectedHostEditionId]);

  const revealedFacts = useMemo(() => collectRevealedGazetteFacts(state), [state]);

  const publishedCount = useMemo(
    () => gazette.editions.filter((e) => e.status === 'published').length,
    [gazette.editions]
  );

  const handleRefreshFromState = () => {
    if (selectedEdition.editedByHost && !confirmOverwriteRefresh) {
      setConfirmOverwriteRefresh(true);
      return;
    }
    refreshGazetteEditionFromState(selectedEdition.id);
    setConfirmOverwriteRefresh(false);
  };

  const handleDispatchChange = (
    idx: number,
    patch: Partial<GazetteDispatchColumn>
  ) => {
    const next = selectedEdition.dispatches.map((col, i) =>
      i === idx ? { ...col, ...patch } : col
    );
    updateGazetteEdition(selectedEdition.id, { dispatches: next });
  };

  const handleNoticeChange = (idx: number, value: string) => {
    const next = selectedEdition.notices.map((n, i) => (i === idx ? value : n));
    updateGazetteEdition(selectedEdition.id, { notices: next });
  };

  const handleAddNotice = () => {
    updateGazetteEdition(selectedEdition.id, {
      notices: [
        ...selectedEdition.notices,
        'ARCHIVE NOTICE: Further updates await verified table filings.',
      ],
    });
  };

  const handleRemoveNotice = (idx: number) => {
    updateGazetteEdition(selectedEdition.id, {
      notices: selectedEdition.notices.filter((_, i) => i !== idx),
    });
  };

  const handleDownloadHtml = () => {
    const { filename, html } = buildPrintableGazetteHtml(selectedEdition, state);
    triggerDownloadHtml(filename, html);
  };

  const handlePrintEdition = () => {
    window.print();
  };

  return (
    <div className="space-y-7">
      {/* Pressroom Control Header (hidden on print) */}
      <section className="no-print archival-folio p-5 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-5 mb-6 border-b border-[#C9A86A]/20">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <Newspaper className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.25} />
              <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                The Daily Archive Gazette · Pressroom &amp; Editions
              </h2>
            </div>
            <p className="text-xs text-[#BFB49C] max-w-2xl leading-relaxed">
              Generate Victorian newspaper issues solely from information guests have already uncovered, preview and edit every headline or dispatch before release, and publish editions at chosen moments during the evening.
            </p>
            <p className="text-[11px] text-[#DFCA9B] mt-2 tabular-nums">
              Published Issues: {publishedCount}/{gazette.editions.length} · Revealed State:{' '}
              {revealedFacts.chapter1BooksRevealed ? 'Four Volumes Named' : 'Volumes Unrevealed'} ·{' '}
              {revealedFacts.reviewedWitnesses.length}/{revealedFacts.totalWitnessesInCase} Witnesses ·{' '}
              {revealedFacts.examinedEvidence.length}/{revealedFacts.totalEvidenceInCase} Exhibits
              {revealedFacts.chapter3Solved ? ' · Six-Word Verified' : ''}
              {revealedFacts.ch4MessageDeciphered ? ' · Cipher Decoded' : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('daily-gazette')}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/40 bg-[#0D2118] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] text-xs uppercase tracking-[0.13em] transition-colors"
            >
              <Eye className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Open Guest Gazette</span>
            </button>

            {confirmResetAll ? (
              <div className="inline-flex items-center gap-1.5 border border-rose-500/50 bg-rose-950/40 px-2.5 py-1.5">
                <span className="text-[11px] text-rose-200">Reset all 5 editions to draft?</span>
                <button
                  type="button"
                  onClick={() => {
                    restoreDefaultGazette();
                    setConfirmResetAll(false);
                    setConfirmOverwriteRefresh(false);
                  }}
                  className="px-2 py-0.5 bg-rose-700 text-white text-[10px] uppercase tracking-[0.12em]"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="px-2 py-0.5 border border-[#C9A86A]/30 text-[#BFB49C] text-[10px] uppercase tracking-[0.12em]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/60 hover:text-[#F2E4C4] text-xs uppercase tracking-[0.13em] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Reset Gazette</span>
              </button>
            )}
          </div>
        </div>

        {/* 5 Curated Edition Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mb-6">
          {gazette.editions.map((ed) => {
            const isSelected = ed.id === selectedEdition.id;
            const isPublished = ed.status === 'published';
            return (
              <button
                key={ed.id}
                type="button"
                onClick={() => {
                  selectHostGazetteEdition(ed.id);
                  setConfirmOverwriteRefresh(false);
                }}
                className={`text-left p-3.5 border transition-colors ${
                  isSelected
                    ? 'border-[#C9A86A] bg-[#163326]'
                    : 'border-[#C9A86A]/25 bg-[#091711]/70 hover:border-[#C9A86A]/55'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                    {ed.issueNumber}
                  </span>
                  <span
                    className={`text-[9px] uppercase tracking-[0.14em] px-1.5 py-0.5 border ${
                      isPublished
                        ? 'border-emerald-500/45 bg-emerald-950/50 text-emerald-300'
                        : 'border-[#C9A86A]/30 bg-[#0D1E17] text-[#BFB49C]'
                    }`}
                  >
                    {isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="font-display text-base font-semibold text-[#F2E4C4] leading-snug">
                  {ed.editionLabel}
                </p>
                {ed.editedByHost && (
                  <p className="text-[10px] text-[#DFCA9B]/80 mt-1 italic">Edited by host</p>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Edition Action Bar */}
        <div className="archival-card p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] font-semibold">
                {selectedEdition.issueNumber} · {selectedEdition.editionLabel}
              </span>
              {selectedEdition.status === 'published' ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                  <span>Live to Guests</span>
                </span>
              ) : (
                <span className="text-[11px] text-[#BFB49C]">
                  Hidden from guests until published
                </span>
              )}
            </div>
            <p className="text-xs text-[#BFB49C]">{selectedEdition.momentHint}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Refresh from revealed state */}
            {confirmOverwriteRefresh ? (
              <div className="inline-flex items-center gap-1.5 border border-amber-400/50 bg-amber-950/35 px-2.5 py-1.5">
                <span className="text-[11px] text-amber-200">
                  Replace manual edits with fresh revealed state?
                </span>
                <button
                  type="button"
                  onClick={handleRefreshFromState}
                  className="px-2 py-0.5 bg-[#C9A86A] text-[#091711] text-[10px] uppercase tracking-[0.12em] font-semibold"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmOverwriteRefresh(false)}
                  className="px-2 py-0.5 border border-[#C9A86A]/30 text-[#BFB49C] text-[10px] uppercase tracking-[0.12em]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleRefreshFromState}
                title="Re-generate headlines and dispatches strictly from what guests have discovered so far"
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/45 bg-[#10241A] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] text-xs uppercase tracking-[0.13em] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Sync from Revealed State</span>
              </button>
            )}

            {/* Toggle Preview vs Edit */}
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'preview' ? 'edit' : 'preview')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 border text-xs uppercase tracking-[0.13em] transition-colors ${
                viewMode === 'edit'
                  ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                  : 'border-[#C9A86A]/45 bg-[#10241A] text-[#DFCA9B] hover:border-[#C9A86A]'
              }`}
            >
              {viewMode === 'edit' ? (
                <>
                  <Eye className="w-3.5 h-3.5" strokeWidth={1.3} />
                  <span>Preview Broadsheet</span>
                </>
              ) : (
                <>
                  <Edit3 className="w-3.5 h-3.5" strokeWidth={1.3} />
                  <span>Edit Edition Copy</span>
                </>
              )}
            </button>

            {/* Print & Download */}
            <button
              type="button"
              onClick={handlePrintEdition}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/45 bg-[#10241A] text-[#DFCA9B] hover:border-[#C9A86A] text-xs uppercase tracking-[0.13em] transition-colors"
            >
              <Printer className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A86A]/45 bg-[#10241A] text-[#DFCA9B] hover:border-[#C9A86A] text-xs uppercase tracking-[0.13em] transition-colors"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Export HTML</span>
            </button>

            {/* Publish / Unpublish */}
            {selectedEdition.status === 'published' ? (
              <button
                type="button"
                onClick={() => unpublishGazetteEdition(selectedEdition.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-rose-500/45 bg-rose-950/35 text-rose-200 hover:bg-rose-900/45 text-xs uppercase tracking-[0.13em] transition-colors"
              >
                <EyeOff className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Recall to Draft</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => publishGazetteEdition(selectedEdition.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.14em] font-semibold transition-colors"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={1.35} />
                <span>Publish Edition</span>
              </button>
            )}
          </div>
        </div>

        {/* Spoiler Guarantee Notice */}
        <div className="mt-4 flex items-start gap-2.5 border border-[#C9A86A]/25 bg-[#0A1812]/80 px-4 py-3 text-xs text-[#BFB49C]">
          <ShieldCheck className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" strokeWidth={1.3} />
          <p>
            <strong className="text-[#DFCA9B]">Zero-Spoiler Protection:</strong> Using{' '}
            <span className="text-[#F2E4C4]">Sync from Revealed State</span> generates headlines and articles exclusively from chapters, witnesses, exhibits, and words guests have already unlocked. Hidden culprits, sealed motives, and unfinished puzzles remain omitted.
          </p>
        </div>
      </section>

      {/* Host Typesetting Editor (shown when viewMode === 'edit', hidden on print) */}
      {viewMode === 'edit' && (
        <section className="no-print archival-folio p-5 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#C9A86A]/20">
            <div>
              <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
                Editing: {selectedEdition.issueNumber} — {selectedEdition.editionLabel}
              </h3>
              <p className="text-xs text-[#BFB49C] mt-0.5">
                Every field saves live to the draft. Switch to Preview Broadsheet before publishing to inspect the final layout.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.14em] font-semibold"
            >
              <Eye className="w-3.5 h-3.5" strokeWidth={1.35} />
              <span>Preview Broadsheet</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]">
                Masthead Motto
              </span>
              <input
                type="text"
                value={selectedEdition.mastheadMotto}
                onChange={(e) =>
                  updateGazetteEdition(selectedEdition.id, {
                    mastheadMotto: e.target.value,
                  })
                }
                className="w-full bg-[#091711] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]">
                Dateline Strip
              </span>
              <input
                type="text"
                value={selectedEdition.dateline}
                onChange={(e) =>
                  updateGazetteEdition(selectedEdition.id, { dateline: e.target.value })
                }
                className="w-full bg-[#091711] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]">
              Front-Page Banner Headline
            </span>
            <input
              type="text"
              value={selectedEdition.bannerHeadline}
              onChange={(e) =>
                updateGazetteEdition(selectedEdition.id, {
                  bannerHeadline: e.target.value,
                })
              }
              className="w-full bg-[#091711] border border-[#C9A86A]/35 px-3 py-2.5 font-display text-lg text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]">
                Subhead / Deck
              </span>
              <textarea
                rows={2}
                value={selectedEdition.deck}
                onChange={(e) =>
                  updateGazetteEdition(selectedEdition.id, { deck: e.target.value })
                }
                className="w-full bg-[#091711] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]">
                Byline
              </span>
              <input
                type="text"
                value={selectedEdition.byline}
                onChange={(e) =>
                  updateGazetteEdition(selectedEdition.id, { byline: e.target.value })
                }
                className="w-full bg-[#091711] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-4">
              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]">
                  Lead Story Heading
                </span>
                <input
                  type="text"
                  value={selectedEdition.leadTitle}
                  onChange={(e) =>
                    updateGazetteEdition(selectedEdition.id, {
                      leadTitle: e.target.value,
                    })
                  }
                  className="w-full bg-[#091711] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]">
                  Lead Article Copy (Separate Paragraphs with Blank Line)
                </span>
                <textarea
                  rows={7}
                  value={selectedEdition.leadBody}
                  onChange={(e) =>
                    updateGazetteEdition(selectedEdition.id, {
                      leadBody: e.target.value,
                    })
                  }
                  className="w-full bg-[#091711] border border-[#C9A86A]/35 px-3 py-2.5 text-sm leading-relaxed text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </label>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]">
                  Pull Quote
                </span>
                <textarea
                  rows={3}
                  value={selectedEdition.pullQuote}
                  onChange={(e) =>
                    updateGazetteEdition(selectedEdition.id, {
                      pullQuote: e.target.value,
                    })
                  }
                  className="w-full bg-[#091711] border border-[#C9A86A]/35 px-3 py-2 text-sm italic text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]">
                  Engraving Figure Caption
                </span>
                <input
                  type="text"
                  value={selectedEdition.caption}
                  onChange={(e) =>
                    updateGazetteEdition(selectedEdition.id, {
                      caption: e.target.value,
                    })
                  }
                  className="w-full bg-[#091711] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </label>
            </div>
          </div>

          {/* 3 Columns Editor */}
          <div className="pt-4 border-t border-[#C9A86A]/20">
            <h4 className="text-xs uppercase tracking-[0.18em] text-[#C9A86A] font-semibold mb-4">
              Three-Column Dispatches
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {selectedEdition.dispatches.map((col, idx) => (
                <div
                  key={col.id || idx}
                  className="archival-card p-4 space-y-3"
                >
                  <label className="block space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.15em] text-[#C9A86A]">
                      Column {idx + 1} Rubric
                    </span>
                    <input
                      type="text"
                      value={col.rubric}
                      onChange={(e) =>
                        handleDispatchChange(idx, { rubric: e.target.value })
                      }
                      className="w-full bg-[#091711] border border-[#C9A86A]/35 px-2.5 py-1.5 text-xs text-[#DFCA9B] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.15em] text-[#C9A86A]">
                      Headline
                    </span>
                    <input
                      type="text"
                      value={col.headline}
                      onChange={(e) =>
                        handleDispatchChange(idx, { headline: e.target.value })
                      }
                      className="w-full bg-[#091711] border border-[#C9A86A]/35 px-2.5 py-1.5 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.15em] text-[#C9A86A]">
                      Dispatch Copy
                    </span>
                    <textarea
                      rows={5}
                      value={col.body}
                      onChange={(e) =>
                        handleDispatchChange(idx, { body: e.target.value })
                      }
                      className="w-full bg-[#091711] border border-[#C9A86A]/35 px-2.5 py-2 text-xs leading-relaxed text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Public Notices Editor */}
          <div className="pt-4 border-t border-[#C9A86A]/20 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs uppercase tracking-[0.18em] text-[#C9A86A] font-semibold">
                Archive Notices &amp; Table Bulletins
              </h4>
              <button
                type="button"
                onClick={handleAddNotice}
                className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#C9A86A]/40 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A]"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Add Notice</span>
              </button>
            </div>
            <div className="space-y-2">
              {selectedEdition.notices.map((notice, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={notice}
                    onChange={(e) => handleNoticeChange(idx, e.target.value)}
                    className="flex-1 bg-[#091711] border border-[#C9A86A]/35 px-3 py-2 text-xs text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveNotice(idx)}
                    aria-label="Remove notice"
                    className="p-2 border border-[#C9A86A]/25 text-[#BFB49C] hover:text-rose-300 hover:border-rose-500/45"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.3} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Live Broadsheet Preview (also remains printable when window.print() is triggered) */}
      <div className={viewMode === 'preview' ? 'block' : 'hidden print:block'}>
        <GazetteBroadsheetSheet
          edition={selectedEdition}
          state={state}
          isPreview
        />
      </div>
    </div>
  );
}
