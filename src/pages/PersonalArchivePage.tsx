import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Download,
  Lock,
  Printer,
  ScrollText,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  buildPersonalArchiveDossierFromState,
  buildPrintablePersonalArchiveHtml,
  createDefaultPersonalArchiveState,
  isPersonalArchiveReady,
} from '../data/personalArchive';
import { triggerDownloadHtml } from '../utils/archivistPrintKit';
import { ArchivalDivider, KeyFiligreeDivider } from '../components/ArchivalIcons';
import { PersonalArchiveDossierDocument } from '../components/PersonalArchiveDossierDocument';

type FolioSectionView =
  | 'all'
  | 'cover'
  | 'books-victim'
  | 'witnesses-evidence'
  | 'theory-solution';

export function PersonalArchivePage() {
  const { state, roomId, navigateTo } = useArchive();
  const [sectionView, setSectionView] = useState<FolioSectionView>('all');
  const [selectedSavedId, setSelectedSavedId] = useState<string | null>(null);

  const personalArchive = state.personalArchive || createDefaultPersonalArchiveState();
  const ready = isPersonalArchiveReady(state);
  const isAppOnly = state.playMode === 'digital-hostless';
  const currentReleased = ready && (personalArchive.releasedToGuests || isAppOnly);

  const currentDossier = useMemo(() => {
    if (!currentReleased) return null;
    return (
      personalArchive.currentDossier ||
      buildPersonalArchiveDossierFromState(state, roomId, null)
    );
  }, [currentReleased, personalArchive.currentDossier, state, roomId]);

  const savedList = useMemo(() => {
    const allSaved = personalArchive.savedDossiers || [];
    if (!ready || personalArchive.releasedToGuests || isAppOnly) {
      return allSaved;
    }
    const pendingArchivalNumber = personalArchive.currentDossier?.archivalNumber;
    if (!pendingArchivalNumber) {
      return allSaved;
    }
    return allSaved.filter((d) => d.archivalNumber !== pendingArchivalNumber);
  }, [
    personalArchive.savedDossiers,
    personalArchive.releasedToGuests,
    personalArchive.currentDossier?.archivalNumber,
    ready,
    isAppOnly,
  ]);

  const activeDossier = useMemo(() => {
    if (selectedSavedId) {
      const found = savedList.find((d) => d.id === selectedSavedId);
      if (found) return found;
    }
    return currentDossier || (!ready ? savedList[0] : null) || null;
  }, [selectedSavedId, savedList, currentDossier, ready]);

  if (!activeDossier) {
    return (
      <section className="max-w-3xl mx-auto py-8 sm:py-14 px-3 sm:px-6">
        <div className="archival-folio p-6 sm:p-14 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-[#C9A86A]/40 bg-[#07130E] mb-6">
            <Lock className="w-6 h-6 text-[#C9A86A]" strokeWidth={1.15} />
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#C9A86A]/85 mb-2">
            Personal Archive · Sealed Vault
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4] mb-4">
            THE PERSONAL ARCHIVE AWAITS COMPLETION
          </h1>
          <ArchivalDivider className="max-w-xs mx-auto mb-5" />
          <p className="text-sm text-[#BFB49C] max-w-md mx-auto leading-relaxed mb-7">
            {ready
              ? 'The Presiding Archivist is reviewing the final dossier before releasing it to the table.'
              : 'Your bespoke archival dossier—complete with individual cover, archival number, books, witnesses, exhibits, group theory, and final record—will be generated automatically once the investigation reaches Epilogue.'}
          </p>
          <button
            type="button"
            onClick={() => navigateTo(state.unlockedChapters.epilogue ? 'epilogue' : 'prologue')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Investigation</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-12 space-y-8">
      {/* Screen Header & Controls */}
      <header className="no-print space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigateTo(state.unlockedChapters.epilogue ? 'epilogue' : 'prologue')}
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#DFCA9B] hover:text-[#F2E4C4] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{state.unlockedChapters.epilogue ? 'Back to Epilogue' : 'Back to Archive'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                const { filename, html } = buildPrintablePersonalArchiveHtml(activeDossier);
                triggerDownloadHtml(filename, html);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#0C1D16] text-[#DFCA9B] hover:border-[#C9A86A] hover:text-[#F2E4C4] text-xs uppercase tracking-[0.15em] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save Dossier (.html)</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Print Complete Dossier</span>
            </button>
          </div>
        </div>

        <div className="text-center">
          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#C9A86A] mb-2">
            Archival No. {activeDossier.archivalNumber} · {activeDossier.investigationDate}
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4]">
            THE INVESTIGATORS’ PERSONAL ARCHIVE
          </h1>
        </div>

        <KeyFiligreeDivider className="max-w-sm mx-auto" />

        {/* Folio Filter Bar + Saved Dossiers Switcher */}
        <div className="archival-folio p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Complete Dossier' },
                { id: 'cover', label: 'Cover Folio' },
                { id: 'books-victim', label: 'Books & Victim' },
                { id: 'witnesses-evidence', label: 'Witnesses & Evidence' },
                { id: 'theory-solution', label: 'Theory & Solution' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSectionView(tab.id)}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap ${
                  sectionView === tab.id
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/55'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {savedList.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.15em] text-[#C9A86A] mr-1">
                <Archive className="w-3.5 h-3.5" />
                <span>Saved:</span>
              </span>
              {currentDossier && (
                <button
                  type="button"
                  onClick={() => setSelectedSavedId(null)}
                  className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.13em] border ${
                    !selectedSavedId
                      ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4]'
                      : 'border-[#C9A86A]/25 text-[#BFB49C]'
                  }`}
                >
                  Current Game
                </button>
              )}
              {savedList.map((saved) => (
                <button
                  key={saved.id}
                  type="button"
                  onClick={() => setSelectedSavedId(saved.id)}
                  className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.13em] border ${
                    activeDossier.id === saved.id && selectedSavedId
                      ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4]'
                      : 'border-[#C9A86A]/25 text-[#BFB49C]'
                  }`}
                >
                  {saved.archivalNumber}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Printable Multi-Folio Antique Document */}
      <PersonalArchiveDossierDocument dossier={activeDossier} viewSection={sectionView} />

      <div className="no-print text-center pt-2">
        <p className="inline-flex items-center gap-1.5 text-xs text-[#BFB49C]">
          <ScrollText className="w-3.5 h-3.5 text-[#C9A86A]" />
          <span>Prepared by Professor Hootsworth for permanent keeping at table {roomId}.</span>
        </p>
      </div>
    </div>
  );
}
