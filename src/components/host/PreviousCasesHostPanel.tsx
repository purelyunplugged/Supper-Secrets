import React, { useMemo, useState } from 'react';
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Printer,
  Search,
  ScrollText,
  Users,
  X,
} from 'lucide-react';
import { useArchive } from '../../context/ArchiveContext';
import { resolveActiveMystery } from '../../data/customMysteryResolver';
import {
  buildPrintablePersonalArchiveHtml,
  formatInvestigationDateDisplay,
} from '../../data/personalArchive';
import {
  buildPreviousCaseArchivalNumber,
  collectCompletedChaptersSnapshot,
  createDefaultPreviousCasesState,
} from '../../data/previousCases';
import { triggerDownloadHtml } from '../../utils/archivistPrintKit';
import { PreviousCaseRecord } from '../../types/archive';
import { PersonalArchiveDossierDocument } from '../PersonalArchiveDossierDocument';
import { PreviousCaseBookCover } from './PreviousCaseBookCover';

type ReopenTab = 'summary' | 'witnesses' | 'personal-archive';

function ArchivedWitnessPortrait({ url, name }: { url?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="w-12 h-14 shrink-0 border border-[#C9A86A]/45 bg-[#08150F] overflow-hidden flex items-center justify-center">
      {url && !failed ? (
        <img
          src={url}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <span className="font-display text-sm text-[#DFCA9B] tracking-[0.12em]">
          {initials || 'W'}
        </span>
      )}
    </div>
  );
}

export function PreviousCasesHostPanel() {
  const { state, roomId, archiveCurrentInvestigation } = useArchive();
  const resolved = useMemo(() => resolveActiveMystery(state), [state]);
  const previousCasesState = state.previousCases || createDefaultPreviousCasesState();
  const chaptersNow = useMemo(() => collectCompletedChaptersSnapshot(state), [state]);
  const completedNowCount = chaptersNow.filter((c) => c.completed).length;

  const [customTitle, setCustomTitle] = useState('');
  const [customNotes, setCustomNotes] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [reopenTab, setReopenTab] = useState<ReopenTab>('summary');
  const [archivedToast, setArchivedToast] = useState<string | null>(null);

  const nextCaseNumber = buildPreviousCaseArchivalNumber(
    previousCasesState.nextSequenceNumber,
    new Date()
  );

  const defaultTitle = resolved.isClassicPreset
    ? `The Case of ${resolved.victimName}`
    : state.storyExpansionSetup?.proposedMystery?.title?.trim() ||
      `The Case of ${resolved.victimName}`;

  const selectedCase: PreviousCaseRecord | null = useMemo(
    () => previousCasesState.cases.find((c) => c.id === selectedCaseId) || null,
    [previousCasesState.cases, selectedCaseId]
  );

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return previousCasesState.cases;
    return previousCasesState.cases.filter((c) => {
      const hay = [
        c.archivalCaseNumber,
        c.caseTitle,
        c.victim.name,
        c.investigationDate,
        ...c.selectedBooks.map((b) => b.title),
        ...c.witnesses.map((w) => w.name),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [previousCasesState.cases, searchQuery]);

  const handleArchiveNow = () => {
    const record = archiveCurrentInvestigation(
      customTitle.trim() || undefined,
      customNotes.trim() || undefined
    );
    setCustomTitle('');
    setCustomNotes('');
    setSelectedCaseId(record.id);
    setReopenTab('summary');
    setArchivedToast(
      `Archived "${record.caseTitle}" as ${record.archivalCaseNumber}. Current live game remains separate and untouched.`
    );
    window.setTimeout(() => setArchivedToast(null), 5000);
  };

  const handleDownloadSavedPersonalArchive = (record: PreviousCaseRecord) => {
    const { filename, html } = buildPrintablePersonalArchiveHtml(record.savedPersonalArchive);
    triggerDownloadHtml(
      `${record.archivalCaseNumber.toLowerCase()}-${filename}`,
      html
    );
  };

  return (
    <div className="space-y-8">
      {/* Section 1: Record Current Investigation (Immutable Snapshot) */}
      <section className="no-print archival-folio p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#C9A86A]/25">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#C9A86A] mb-1">
              Permanent Host-Only Vault · Current vs. Archived Kept Separate
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#F2E4C4]">
              The Archive of Previous Cases
            </h2>
            <p className="text-xs text-[#BFB49C] mt-1 max-w-2xl leading-relaxed">
              Preserve completed investigations as permanent, read-only case portfolios. Recording
              a case saves an immutable snapshot—never overwriting or deleting live game data or
              prior records.
            </p>
          </div>

          <div className="border border-[#C9A86A]/35 bg-[#091811] px-4 py-2.5 shrink-0">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
              Next Case Number
            </p>
            <p className="font-mono text-sm text-[#F2E4C4] tabular-nums mt-0.5">
              {nextCaseNumber}
            </p>
          </div>
        </div>

        {/* Live Game Snapshot Readiness Preview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="border border-[#C9A86A]/20 bg-[#0A1812] p-3.5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]/85">
              Active Subject
            </p>
            <p className="font-display text-base text-[#F2E4C4] mt-0.5 truncate">
              {resolved.victimName}
            </p>
          </div>
          <div className="border border-[#C9A86A]/20 bg-[#0A1812] p-3.5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]/85">
              Investigation Date
            </p>
            <p className="text-sm text-[#F2E4C4] mt-0.5 truncate">
              {formatInvestigationDateDisplay(new Date())}
            </p>
          </div>
          <div className="border border-[#C9A86A]/20 bg-[#0A1812] p-3.5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]/85">
              Completed Chapters
            </p>
            <p className="font-mono text-sm text-[#DFCA9B] tabular-nums mt-0.5">
              {completedNowCount} / {chaptersNow.length} Chapters
            </p>
          </div>
          <div className="border border-[#C9A86A]/20 bg-[#0A1812] p-3.5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]/85">
              Personal Archive Included
            </p>
            <p className="text-sm text-[#DFCA9B] mt-0.5 truncate">
              {state.personalArchive?.currentDossier
                ? state.personalArchive.currentDossier.archivalNumber
                : 'Auto-Assembled on Save'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
              Case Cover Title (Optional Override)
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={defaultTitle}
              className="w-full px-3.5 py-2.5 bg-[#07110D] border border-[#C9A86A]/35 text-xs text-[#F2E4C4] placeholder:text-[#BFB49C]/45 focus:outline-none focus:border-[#C9A86A]"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
              Host Archivist Note for This Case Record (Optional)
            </label>
            <input
              type="text"
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="e.g., Autumn supper table · Memorable cross-examination of the White Rabbit"
              className="w-full px-3.5 py-2.5 bg-[#07110D] border border-[#C9A86A]/35 text-xs text-[#F2E4C4] placeholder:text-[#BFB49C]/45 focus:outline-none focus:border-[#C9A86A]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#C9A86A]/20">
          <p className="text-xs text-[#BFB49C]">
            Active Room: <span className="font-mono text-[#DFCA9B]">{roomId}</span> ·{' '}
            {resolved.witnesses.length} Witnesses · {resolved.revealVolumes.length} Books
          </p>

          <button
            type="button"
            onClick={handleArchiveNow}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Archive className="w-4 h-4" strokeWidth={1.3} />
            <span>Archive Current Investigation</span>
          </button>
        </div>

        {archivedToast && (
          <p className="text-xs text-[#DFCA9B] border border-[#C9A86A]/40 bg-[#12291E] px-4 py-2.5">
            {archivedToast}
          </p>
        )}
      </section>

      {/* Section 2: Reopened Case Record (Read-Only Host Inspection) */}
      {selectedCase && (
        <section
          aria-label={`Read-only case record ${selectedCase.archivalCaseNumber}`}
          className="archival-folio p-5 sm:p-8 space-y-6 border-2 border-[#C9A86A]/65"
        >
          {/* Read-only Header Banner */}
          <div className="no-print flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-[#C9A86A]/30">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] uppercase tracking-[0.2em] text-[#C9A86A] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3 h-3" strokeWidth={1.3} />
                  <span>Read-Only Archived Record</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedCase.archivalCaseNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedCase.investigationDate}</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl text-[#F2E4C4] text-balance">
                {selectedCase.caseTitle}
              </h3>
              <p className="text-xs text-[#BFB49C]">
                Subject: <strong className="text-[#DFCA9B]">{selectedCase.victim.name}</strong> (
                {selectedCase.victim.bookTitle}) · Host:{' '}
                <span className="text-[#EDE3CE]">{selectedCase.hostArchivistName}</span> · Active
                game untouched
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedCaseId(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A86A]/40 text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] text-xs uppercase tracking-[0.15em] whitespace-nowrap shrink-0 self-start"
            >
              <X className="w-3.5 h-3.5" />
              <span>Close Case Record</span>
            </button>
          </div>

          {/* Read-Only Inspection Sub-Tabs */}
          <div className="no-print flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'summary', label: 'Case Summary & Solution' },
                { id: 'witnesses', label: `Witnesses (${selectedCase.witnesses.length})` },
                { id: 'personal-archive', label: "Saved Personal Archive" },
              ] as Array<{ id: ReopenTab; label: string }>
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setReopenTab(t.id)}
                className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                  reopenTab === t.id
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/55'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Reopen Sub-Tab 1: Complete Case Record */}
          {reopenTab === 'summary' && (
            <div className="space-y-6">
              {selectedCase.hostNotes && (
                <div className="border border-[#C9A86A]/35 bg-[#0D2118] p-4 text-xs text-[#DFCA9B]">
                  <span className="uppercase tracking-[0.18em] text-[10px] text-[#C9A86A] block mb-1">
                    Host Archivist Note
                  </span>
                  {selectedCase.hostNotes}
                </div>
              )}

              {/* Victim & Investigators */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="border border-[#C9A86A]/25 bg-[#0A1812] p-5 space-y-2">
                  <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#C9A86A]">
                    Subject / Victim Record
                  </p>
                  <h4 className="font-display text-xl text-[#F2E4C4]">
                    {selectedCase.victim.name}
                  </h4>
                  <p className="text-xs italic text-[#DFCA9B]/90">
                    From {selectedCase.victim.bookTitle}
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#EDE3CE]/90 pt-1">
                    {selectedCase.victim.summary}
                  </p>
                </div>

                <div className="border border-[#C9A86A]/25 bg-[#0A1812] p-5 space-y-3">
                  <div className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[#C9A86A]">
                    <Users className="w-3.5 h-3.5" />
                    <span>Investigating Circle</span>
                  </div>
                  {selectedCase.investigatorNames.length > 0 ? (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#EDE3CE]">
                      {selectedCase.investigatorNames.map((name, i) => (
                        <li
                          key={`${name}-${i}`}
                          className="border border-[#C9A86A]/20 bg-[#0D1E17] px-3 py-1.5 truncate"
                        >
                          {name}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#BFB49C]">No named roster recorded.</p>
                  )}
                </div>
              </div>

              {/* Selected Books */}
              <div className="border border-[#C9A86A]/25 bg-[#0A1812] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[#C9A86A]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Selected Four Volumes</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {selectedCase.selectedBooks.map((book) => (
                    <div
                      key={book.id}
                      className="border border-[#C9A86A]/20 bg-[#0D1F17] p-4 space-y-1"
                    >
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                        {book.symbolTitle} · {book.year}
                      </p>
                      <h5 className="font-display text-base text-[#F2E4C4]">{book.title}</h5>
                      <p className="text-xs text-[#DFCA9B]/85">{book.author}</p>
                      {book.summary && (
                        <p className="text-xs text-[#BFB49C] leading-relaxed pt-1">
                          {book.summary}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Completed Chapters Ledger */}
              <div className="border border-[#C9A86A]/25 bg-[#0A1812] p-5 space-y-3">
                <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#C9A86A]">
                  Completed Chapters at Time of Archiving
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {selectedCase.completedChapters.map((ch) => (
                    <div
                      key={ch.id}
                      className={`border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs ${
                        ch.completed
                          ? 'border-[#C9A86A]/45 bg-[#11281E] text-[#F2E4C4]'
                          : 'border-[#C9A86A]/15 bg-[#07130E] text-[#BFB49C]/70'
                      }`}
                    >
                      <span className="truncate">{ch.title}</span>
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] shrink-0">
                        {ch.completed ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" />
                            <span>Done</span>
                          </>
                        ) : (
                          <span>Open</span>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Final Solution */}
              <div className="border border-[#C9A86A]/35 bg-[#0D2118] p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-[#C9A86A]">
                  <ScrollText className="w-3.5 h-3.5" />
                  <span>Final Solution</span>
                </div>
                <h4 className="font-display text-xl sm:text-2xl text-[#F2E4C4]">
                  {selectedCase.finalSolution.headline}
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed text-[#EDE3CE]/92 max-w-prose">
                  {selectedCase.finalSolution.summary}
                </p>

                {selectedCase.finalSolution.facts.length > 0 && (
                  <ul className="space-y-1.5 pt-2 border-t border-[#C9A86A]/20 text-xs text-[#DFCA9B]/90">
                    {selectedCase.finalSolution.facts.map((fact, idx) => (
                      <li key={idx}>• {fact}</li>
                    ))}
                  </ul>
                )}

                {(selectedCase.finalSolution.sixWordFragment ||
                  selectedCase.finalSolution.finalCipherMessage) && (
                  <div className="pt-3 border-t border-[#C9A86A]/20 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#BFB49C]">
                    {selectedCase.finalSolution.sixWordFragment && (
                      <span>
                        Six-Word Story:{' '}
                        <strong className="text-[#F2E4C4] italic">
                          “{selectedCase.finalSolution.sixWordFragment}”
                        </strong>
                      </span>
                    )}
                    {selectedCase.finalSolution.finalCipherMessage && (
                      <span>
                        Final Cipher:{' '}
                        <strong className="font-mono text-[#DFCA9B]">
                          {selectedCase.finalSolution.finalCipherMessage}
                        </strong>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Reopen Sub-Tab 2: Six Witnesses Snapshot */}
          {reopenTab === 'witnesses' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedCase.witnesses.map((w) => (
                <article
                  key={w.id}
                  className="border border-[#C9A86A]/25 bg-[#0A1812] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <ArchivedWitnessPortrait url={w.portraitUrl} name={w.name} />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] tracking-[0.18em] text-[#C9A86A]">
                        {w.numberLabel} · {w.origin}
                      </p>
                      <h4 className="font-display text-lg text-[#F2E4C4] truncate">{w.name}</h4>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#EDE3CE]/90">{w.statementExcerpt}</p>
                  {w.revealedQuestion && w.revealedAnswer && (
                    <div className="pt-2.5 border-t border-[#C9A86A]/20 text-xs space-y-1">
                      <p className="text-[#C9A86A] italic">Q: {w.revealedQuestion}</p>
                      <p className="text-[#DFCA9B]">A: “{w.revealedAnswer}”</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {/* Reopen Sub-Tab 3: Saved Investigators' Personal Archive */}
          {reopenTab === 'personal-archive' && (
            <div className="space-y-4">
              <div className="no-print flex flex-wrap items-center justify-between gap-3 border border-[#C9A86A]/25 bg-[#0A1812] p-4">
                <div className="text-xs text-[#BFB49C]">
                  <span className="uppercase tracking-[0.16em] text-[#C9A86A] mr-2">
                    Saved Personal Archive
                  </span>
                  <span className="font-mono text-[#DFCA9B]">
                    {selectedCase.savedPersonalArchive.archivalNumber}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadSavedPersonalArchive(selectedCase)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/40 text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] text-xs uppercase tracking-[0.14em] whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-[#C9A86A]" />
                    <span>Download Dossier</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-xs uppercase tracking-[0.14em] font-semibold whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Dossier</span>
                  </button>
                </div>
              </div>

              <PersonalArchiveDossierDocument
                dossier={selectedCase.savedPersonalArchive}
                viewSection="all"
              />
            </div>
          )}
        </section>
      )}

      {/* Section 3: Permanent Shelf of Archived Case Covers */}
      <section className="no-print space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#C9A86A]">
              Permanent Host Repository · {previousCasesState.cases.length} Recorded
            </p>
            <h3 className="font-display text-2xl text-[#F2E4C4]">
              Saved Investigation Covers
            </h3>
          </div>

          {previousCasesState.cases.length > 0 && (
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-[#C9A86A]/80 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by case no., book, victim..."
                className="w-full pl-9 pr-3 py-2 bg-[#07110D] border border-[#C9A86A]/35 text-xs text-[#F2E4C4] placeholder:text-[#BFB49C]/45 focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          )}
        </div>

        {previousCasesState.cases.length === 0 ? (
          <div className="archival-card p-8 text-center space-y-2.5">
            <FileText className="w-7 h-7 text-[#C9A86A]/70 mx-auto" strokeWidth={1.2} />
            <h4 className="font-display text-xl text-[#F2E4C4]">No Archived Cases Yet</h4>
            <p className="text-xs text-[#BFB49C] max-w-md mx-auto leading-relaxed">
              When an evening’s investigation concludes, click{' '}
              <strong className="text-[#DFCA9B]">Archive Current Investigation</strong> above to
              bind its date, selected books, victim, witnesses, final solution, completed chapters,
              and Personal Archive into an immutable permanent volume.
            </p>
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="archival-card p-6 text-center text-xs text-[#BFB49C]">
            No archived case covers match “{searchQuery}”.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredCases.map((record) => (
              <PreviousCaseBookCover
                key={record.id}
                record={record}
                isSelected={selectedCase?.id === record.id}
                onInspect={(rec) => {
                  setSelectedCaseId(rec.id);
                  setReopenTab('summary');
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
