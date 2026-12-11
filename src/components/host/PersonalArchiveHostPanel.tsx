import React, { useMemo, useState } from 'react';
import {
  Archive,
  BookOpenCheck,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  Printer,
  RefreshCw,
  Save,
  ScrollText,
  Trash2,
} from 'lucide-react';
import { useArchive } from '../../context/ArchiveContext';
import {
  buildPersonalArchiveDossierFromState,
  buildPrintablePersonalArchiveHtml,
  createDefaultPersonalArchiveState,
  isPersonalArchiveReady,
} from '../../data/personalArchive';
import { triggerDownloadHtml } from '../../utils/archivistPrintKit';
import { PersonalArchiveDossierDocument } from '../PersonalArchiveDossierDocument';

type DossierFolioTab = 'all' | 'cover' | 'books-victim' | 'witnesses-evidence' | 'theory-solution';

export function PersonalArchiveHostPanel() {
  const {
    state,
    roomId,
    generateOrRefreshPersonalArchive,
    updatePersonalArchiveDraft,
    saveCurrentDossierToPersonalArchive,
    loadSavedDossierAsCurrent,
    deleteSavedPersonalArchiveDossier,
    setPersonalArchiveReleasedToGuests,
    navigateTo,
  } = useArchive();

  const [mode, setMode] = useState<'preview' | 'edit'>('preview');
  const [folioTab, setFolioTab] = useState<DossierFolioTab>('all');
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const personalArchive = state.personalArchive || createDefaultPersonalArchiveState();
  const ready = isPersonalArchiveReady(state);

  const activeDossier = useMemo(() => {
    if (personalArchive.currentDossier) {
      return personalArchive.currentDossier;
    }
    return buildPersonalArchiveDossierFromState(state, roomId, null);
  }, [personalArchive.currentDossier, state, roomId]);

  const handleRegenerate = () => {
    if (activeDossier.editedByHost && !confirmRegen) {
      setConfirmRegen(true);
      return;
    }
    generateOrRefreshPersonalArchive();
    setConfirmRegen(false);
  };

  const handleSaveSnapshot = () => {
    saveCurrentDossierToPersonalArchive();
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2600);
  };

  const handleDownloadHtml = () => {
    const { filename, html } = buildPrintablePersonalArchiveHtml(activeDossier);
    triggerDownloadHtml(filename, html);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-7">
      {/* Host Review & Action Bar (hidden when printing) */}
      <section className="no-print archival-folio p-5 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-5 border-b border-[#C9A86A]/20">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <ScrollText className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.25} />
              <h2 className="text-2xl font-display font-semibold text-[#F2E4C4]">
                The Investigators’ Personal Archive
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#BFB49C] max-w-2xl leading-relaxed">
              Generates a bespoke, printable Victorian archival dossier at the close of each
              completed game with an individual cover, archival number, selected books, victim,
              six witnesses, discovered evidence, group theory, final solution, investigation
              date, and Professor Hootsworth’s signature.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('personal-archive')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] text-[11px] uppercase tracking-[0.15em] transition-colors whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" strokeWidth={1.25} />
              <span>Open Guest View</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] text-[11px] uppercase tracking-[0.15em] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.25} />
              <span>Save Dossier (.html)</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-[11px] uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" strokeWidth={1.3} />
              <span>Print Dossier</span>
            </button>
          </div>
        </div>

        {/* Completion Status & Guest Release Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="border border-[#C9A86A]/30 bg-[#08150F] p-4 flex items-start gap-3">
            {ready ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" strokeWidth={1.5} />
            ) : (
              <Lock className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" strokeWidth={1.35} />
            )}
            <div className="text-xs leading-relaxed">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-0.5">
                {ready ? 'Final Reveal Unlocked' : 'Inquiry In Progress'}
              </p>
              <p className="text-[#D6CCB4]">
                {ready
                  ? 'All Final Reveal sections are unlocked and compiled cleanly for saving or printing.'
                  : 'Final Solution details remain sealed until Epilogue is reached so no ending spoils early.'}
              </p>
            </div>
          </div>

          <div className="border border-[#C9A86A]/30 bg-[#08150F] p-4 flex items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-0.5">
                Guest Epilogue Access
              </p>
              <p className="text-[#D6CCB4]">
                {personalArchive.releasedToGuests
                  ? 'Released to guests at Epilogue'
                  : 'Held for Host review only'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setPersonalArchiveReleasedToGuests(!personalArchive.releasedToGuests)
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.15em] border transition-colors whitespace-nowrap shrink-0 ${
                personalArchive.releasedToGuests
                  ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/70'
                  : 'border-[#C9A86A]/45 bg-[#12261C] text-[#DFCA9B] hover:border-[#C9A86A]'
              }`}
            >
              {personalArchive.releasedToGuests ? (
                <>
                  <Eye className="w-3 h-3" />
                  <span>Released</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3 h-3" />
                  <span>Private Draft</span>
                </>
              )}
            </button>
          </div>

          <div className="border border-[#C9A86A]/30 bg-[#08150F] p-4 flex items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-0.5">
                Permanent Archive Shelf
              </p>
              <p className="text-[#D6CCB4] tabular-nums">
                {personalArchive.savedDossiers.length} Saved Evening Dossier
                {personalArchive.savedDossiers.length === 1 ? '' : 's'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveSnapshot}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#163326] border border-[#C9A86A]/55 text-[#F2E4C4] hover:bg-[#C9A86A] hover:text-[#091711] text-[10px] font-mono uppercase tracking-[0.15em] transition-colors whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savedFeedback ? 'Saved!' : 'Save Snapshot'}</span>
            </button>
          </div>
        </div>

        {/* Mode Controls + Regenerate */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex border border-[#C9A86A]/35 bg-[#07130E] p-1">
              <button
                type="button"
                onClick={() => setMode('preview')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                  mode === 'preview'
                    ? 'bg-[#C9A86A] text-[#091711] font-semibold'
                    : 'text-[#DFCA9B] hover:bg-[#11281E]'
                }`}
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                <span>Preview Document</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('edit')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                  mode === 'edit'
                    ? 'bg-[#C9A86A] text-[#091711] font-semibold'
                    : 'text-[#DFCA9B] hover:bg-[#11281E]'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Review &amp; Edit Fields</span>
              </button>
            </div>

            {mode === 'preview' && (
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All Folios' },
                    { id: 'cover', label: 'Cover' },
                    { id: 'books-victim', label: 'Books & Victim' },
                    { id: 'witnesses-evidence', label: 'Witnesses & Evidence' },
                    { id: 'theory-solution', label: 'Theory & Solution' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFolioTab(tab.id)}
                    className={`px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-[0.14em] border transition-colors whitespace-nowrap ${
                      folioTab === tab.id
                        ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4] font-semibold'
                        : 'border-[#C9A86A]/25 bg-[#091711] text-[#BFB49C] hover:border-[#C9A86A]/55'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {confirmRegen ? (
              <div className="inline-flex items-center gap-2 border border-amber-400/50 bg-[#1B160B] px-3 py-1.5 text-xs text-amber-100">
                <span>Overwrite host edits with latest state?</span>
                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="px-2 py-0.5 bg-amber-500 text-[#091711] font-semibold text-[10px] uppercase tracking-[0.14em]"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRegen(false)}
                  className="px-2 py-0.5 border border-[#C9A86A]/35 text-[10px] uppercase tracking-[0.14em]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleRegenerate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync From Case State</span>
              </button>
            )}
          </div>
        </div>

        {/* Host Review & Edit Form */}
        {mode === 'edit' && (
          <div className="pt-4 border-t border-[#C9A86A]/20 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                Archival Number
              </label>
              <input
                type="text"
                value={activeDossier.archivalNumber}
                onChange={(e) => updatePersonalArchiveDraft({ archivalNumber: e.target.value })}
                className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                Investigation Date
              </label>
              <input
                type="text"
                value={activeDossier.investigationDate}
                onChange={(e) =>
                  updatePersonalArchiveDraft({ investigationDate: e.target.value })
                }
                className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                Dossier Title
              </label>
              <input
                type="text"
                value={activeDossier.dossierTitle}
                onChange={(e) => updatePersonalArchiveDraft({ dossierTitle: e.target.value })}
                className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                Case Subtitle
              </label>
              <input
                type="text"
                value={activeDossier.caseSubtitle}
                onChange={(e) => updatePersonalArchiveDraft({ caseSubtitle: e.target.value })}
                className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                Cover Dedication / Inscription
              </label>
              <textarea
                rows={2}
                value={activeDossier.dedicationNote}
                onChange={(e) => updatePersonalArchiveDraft({ dedicationNote: e.target.value })}
                className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                Collective Group Theory
              </label>
              <textarea
                rows={4}
                value={activeDossier.groupTheory}
                onChange={(e) => updatePersonalArchiveDraft({ groupTheory: e.target.value })}
                className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            {activeDossier.isFinalRevealUnlocked && (
              <div className="md:col-span-2">
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                  Final Solution Summary (Final Reveal)
                </label>
                <textarea
                  rows={3}
                  value={activeDossier.finalSolutionSummary}
                  onChange={(e) =>
                    updatePersonalArchiveDraft({ finalSolutionSummary: e.target.value })
                  }
                  className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            )}

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                Sitting Investigators (comma-separated)
              </label>
              <input
                type="text"
                value={activeDossier.investigatorNames.join(', ')}
                onChange={(e) =>
                  updatePersonalArchiveDraft({
                    investigatorNames: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                Presiding Archivist Name
              </label>
              <input
                type="text"
                value={activeDossier.hostArchivistName}
                onChange={(e) =>
                  updatePersonalArchiveDraft({ hostArchivistName: e.target.value })
                }
                className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A86A] mb-1">
                Keeper’s Closing Note (Above Professor Hootsworth’s Signature)
              </label>
              <textarea
                rows={2}
                value={activeDossier.hostClosingNote}
                onChange={(e) => updatePersonalArchiveDraft({ hostClosingNote: e.target.value })}
                className="w-full bg-[#07130E] border border-[#C9A86A]/35 px-3 py-2 text-sm text-[#F2E4C4] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          </div>
        )}
      </section>

      {/* Rendered Antique Document Preview + Printable Dossier Sheet */}
      {(mode === 'preview' || true) && (
        <div className={mode === 'edit' ? 'hidden print:block' : 'block'}>
          <PersonalArchiveDossierDocument
            dossier={activeDossier}
            viewSection={mode === 'preview' ? folioTab : 'all'}
          />
        </div>
      )}

      {/* Saved Evening Dossiers Shelf (persists across game resets, hidden on print) */}
      {personalArchive.savedDossiers.length > 0 && (
        <section className="no-print archival-folio p-5 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#C9A86A]/20">
            <Archive className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.3} />
            <h3 className="text-xl font-display font-semibold text-[#F2E4C4]">
              Saved Personal Archive Dossiers ({personalArchive.savedDossiers.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {personalArchive.savedDossiers.map((saved) => {
              const isCurrent = saved.id === activeDossier.id;
              return (
                <article
                  key={saved.id}
                  className={`border p-4 space-y-2.5 ${
                    isCurrent
                      ? 'border-[#C9A86A] bg-[#10251C]'
                      : 'border-[#C9A86A]/25 bg-[#08150F]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] tabular-nums">
                      {saved.archivalNumber} · {saved.investigationDate}
                    </span>
                    {isCurrent && (
                      <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-emerald-300">
                        Loaded in Preview
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-display text-lg font-semibold text-[#F2E4C4]">
                      {saved.caseSubtitle}
                    </h4>
                    <p className="text-xs text-[#BFB49C]">
                      {saved.investigatorNames.join(' · ') || 'Investigators of the Table'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#C9A86A]/15">
                    <button
                      type="button"
                      onClick={() => {
                        loadSavedDossierAsCurrent(saved.id);
                        setMode('preview');
                      }}
                      className="px-3 py-1.5 border border-[#C9A86A]/45 text-[10px] font-mono uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4]"
                    >
                      Review / Print
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const { filename, html } = buildPrintablePersonalArchiveHtml(saved);
                        triggerDownloadHtml(filename, html);
                      }}
                      className="px-3 py-1.5 border border-[#C9A86A]/35 text-[10px] font-mono uppercase tracking-[0.14em] text-[#BFB49C] hover:text-[#F2E4C4]"
                    >
                      Download .html
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedPersonalArchiveDossier(saved.id)}
                      aria-label={`Delete saved dossier ${saved.archivalNumber}`}
                      className="ml-auto p-1.5 text-[#BFB49C]/70 hover:text-rose-300 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
