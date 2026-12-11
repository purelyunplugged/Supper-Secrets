import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { PersonalArchiveDossier } from '../types/archive';
import { CornerFiligree, KeyFiligreeDivider, WaxSealEmblem } from './ArchivalIcons';
import { ProfessorHootsworthSvg } from './ProfessorHootsworth';

export function ProfessorHootsworthSignature({
  signatory,
  attestation,
  archivalNumber,
  investigationDate,
}: {
  signatory: string;
  attestation: string;
  archivalNumber: string;
  investigationDate: string;
}) {
  return (
    <div className="border-t border-[#7D6232]/45 pt-5 mt-7 flex flex-col sm:flex-row sm:items-end justify-between gap-5 text-left">
      <div className="space-y-1">
        <div className="flex items-end gap-3">
          {/* Miniature Owl & Quill Press Chop */}
          <svg
            viewBox="0 0 48 48"
            className="w-10 h-10 shrink-0 text-[#6B1B21]"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.7" />
            <circle
              cx="24"
              cy="24"
              r="17.5"
              stroke="#7D6232"
              strokeWidth="0.75"
              strokeDasharray="2 2"
            />
            <path
              d="M17 20C19 16.5 29 16.5 31 20C32.5 23 31 29.5 24 31.5C17 29.5 15.5 23 17 20Z"
              stroke="currentColor"
              strokeWidth="1.2"
              fill="#C9A86A"
              fillOpacity="0.16"
            />
            <circle cx="21" cy="22" r="2.2" stroke="currentColor" strokeWidth="1" />
            <circle cx="27" cy="22" r="2.2" stroke="currentColor" strokeWidth="1" />
            <path d="M23.2 22H24.8M24 25L23 27.5H25L24 25Z" stroke="currentColor" strokeWidth="0.9" />
            <path d="M12 34L35 12" stroke="#7D6232" strokeWidth="1.15" strokeLinecap="round" />
          </svg>

          <div>
            <p className="font-script text-3xl sm:text-[2.1rem] leading-none text-[#6B1B21] pr-2">
              {signatory}
            </p>
            {/* Calligraphic Quill Underscore Flourish */}
            <svg
              viewBox="0 0 260 16"
              className="w-56 sm:w-64 h-3.5 text-[#7D6232]"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 8C54 12 128 3 192 8C222 10.5 244 7 258 4"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
              <path
                d="M18 12C68 14 114 9 156 11"
                stroke="#6B1B21"
                strokeOpacity="0.55"
                strokeWidth="0.7"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#4C3B2B]">
          {attestation}
        </p>
      </div>

      <div className="text-left sm:text-right font-mono text-[10px] uppercase tracking-[0.16em] text-[#5B4938] tabular-nums shrink-0">
        <p>{investigationDate}</p>
        <p className="text-[#6B1B21] font-semibold mt-0.5">{archivalNumber}</p>
      </div>
    </div>
  );
}

function WitnessThumb({ name, portraitUrl }: { name: string; portraitUrl?: string }) {
  const [failed, setFailed] = useState(false);

  if (!portraitUrl || failed) {
    return (
      <div className="w-12 h-14 border border-[#8A6C34]/50 bg-[#EFE4CC] flex items-center justify-center shrink-0">
        <span className="font-display text-lg font-semibold text-[#6B1B21]">
          {name.charAt(0)}
        </span>
      </div>
    );
  }

  return (
    <img
      src={portraitUrl}
      alt={`Portrait of ${name}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-12 h-14 object-cover object-top border border-[#8A6C34]/55 shrink-0 sepia-[0.18]"
    />
  );
}

function CoverFolio({ dossier }: { dossier: PersonalArchiveDossier }) {
  return (
    <section
      className="print-dossier-page archival-parchment-sheet relative p-6 sm:p-12 text-[#221912]"
      aria-label="Personal Archive Cover Folio"
    >
      {/* Double Engraved Outer Frame */}
      <div className="pointer-events-none absolute inset-3 sm:inset-4 border border-[#8A6C34]/60" />
      <div className="pointer-events-none absolute inset-4 sm:inset-5 border border-[#8A6C34]/25" />

      <CornerFiligree position="top-left" className="absolute top-3.5 left-3.5 opacity-75" />
      <CornerFiligree position="top-right" className="absolute top-3.5 right-3.5 opacity-75" />
      <CornerFiligree position="bottom-left" className="absolute bottom-3.5 left-3.5 opacity-75" />
      <CornerFiligree position="bottom-right" className="absolute bottom-3.5 right-3.5 opacity-75" />

      <div className="relative z-10 max-w-2xl mx-auto text-center py-4 sm:py-6">
        <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#6B1B21] mb-4">
          The Chaptered Archive · Department of Literary Restorations
        </p>

        {/* Archival Number Plaque */}
        <div className="inline-block border border-[#8A6C34] bg-[#FBF6EA] px-5 py-2 mb-6 shadow-sm">
          <span className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.24em] text-[#4C3B2B] tabular-nums">
            Archival No.{' '}
            <strong className="text-[#6B1B21] font-semibold">{dossier.archivalNumber}</strong>
          </span>
        </div>

        {/* Engraved Crest */}
        <div className="flex justify-center mb-4">
          <div className="p-2 rounded-full border border-[#8A6C34]/45 bg-[#0B1D15] shadow-md">
            <ProfessorHootsworthSvg
              mood="achievement"
              closingLedger
              className="w-20 h-20 sm:w-24 sm:h-24"
            />
          </div>
        </div>

        <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[0.06em] text-[#1D150E] leading-[1.08] mb-3">
          {dossier.dossierTitle}
        </h2>

        <p className="font-display italic text-xl sm:text-2xl text-[#6B1B21] mb-4">
          {dossier.caseSubtitle}
        </p>

        <KeyFiligreeDivider className="max-w-xs mx-auto my-5" />

        <p className="text-sm sm:text-base leading-relaxed text-[#382A1E] max-w-xl mx-auto mb-7">
          {dossier.dedicationNote}
        </p>

        <div className="flex justify-center mb-7">
          <WaxSealEmblem label="CA" />
        </div>

        {/* Cover Accession Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left mb-3.5">
          <div className="border border-[#8A6C34]/45 bg-[#FBF6EA]/90 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21] mb-0.5">
              Investigation Date
            </p>
            <p className="font-display text-lg font-semibold text-[#1D150E]">
              {dossier.investigationDate}
            </p>
          </div>
          <div className="border border-[#8A6C34]/45 bg-[#FBF6EA]/90 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21] mb-0.5">
              Presiding Archivist
            </p>
            <p className="font-display text-lg font-semibold text-[#1D150E]">
              {dossier.hostArchivistName}
            </p>
          </div>
        </div>

        <div className="border border-[#8A6C34]/45 bg-[#FBF6EA]/90 px-4 py-3 text-left mb-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21] mb-1">
            Sitting Circle of Investigators
          </p>
          <p className="font-display text-base sm:text-lg font-medium text-[#241B14]">
            {dossier.investigatorNames.length > 0
              ? dossier.investigatorNames.join(' · ')
              : 'The Investigators of the Table'}
          </p>
        </div>

        <ProfessorHootsworthSignature
          signatory={dossier.hootsworthSignatory}
          attestation={dossier.hootsworthAttestation}
          archivalNumber={dossier.archivalNumber}
          investigationDate={dossier.investigationDate}
        />
      </div>
    </section>
  );
}

function BooksAndVictimFolio({ dossier }: { dossier: PersonalArchiveDossier }) {
  return (
    <section
      className="print-dossier-page archival-parchment-sheet relative p-6 sm:p-10 text-[#221912]"
      aria-label="Folio I — Selected Books and Victim Record"
    >
      <div className="relative z-10 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#7D6232]/45 pb-2.5 mb-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B1B21] font-semibold">
            Folio I · Literary Volumes &amp; Central Victim
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5B4938] tabular-nums">
            {dossier.archivalNumber}
          </span>
        </div>

        {/* Section I: Selected Books */}
        <div className="mb-8">
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D150E] mb-1">
            I. The Selected Volumes
          </h3>
          <p className="text-xs text-[#5B4938] mb-4">
            The four literary works removed from the shelves and restored to order during this
            inquiry.
          </p>

          {dossier.selectedBooks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dossier.selectedBooks.map((book, idx) => (
                <article
                  key={book.id}
                  className="border border-[#8A6C34]/45 bg-[#FBF6EA]/90 p-4 space-y-1.5"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B1B21]">
                    0{idx + 1} · {book.symbolTitle} · {book.year}
                  </p>
                  <h4 className="font-display text-xl font-semibold text-[#1D150E] leading-snug">
                    {book.title}
                  </h4>
                  <p className="text-xs font-medium text-[#4C3B2B]">
                    {book.author} · {book.editionNote}
                  </p>
                  <p className="text-xs leading-relaxed text-[#382A1E] pt-1">{book.summary}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-[#8A6C34]/45 bg-[#FBF6EA]/70 p-5 text-sm italic text-[#5B4938]">
              Selected literary volumes have not yet been formally unsealed in Chapter I.
            </div>
          )}
        </div>

        {/* Section II: Victim */}
        <div>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D150E] mb-1">
            II. The Victim
          </h3>
          <p className="text-xs text-[#5B4938] mb-4">
            Official biographical docket for the figure found within the locked chamber.
          </p>

          <div className="border border-[#8A6C34]/55 bg-[#FBF6EA] p-5 space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21]">
              Origin Volume · {dossier.victim.bookTitle}
            </p>
            <h4 className="font-display text-2xl font-semibold text-[#1D150E]">
              {dossier.victim.name}
            </h4>
            <p className="text-sm leading-relaxed text-[#2D2218]">{dossier.victim.summary}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function WitnessesAndEvidenceFolio({ dossier }: { dossier: PersonalArchiveDossier }) {
  return (
    <section
      className="print-dossier-page archival-parchment-sheet relative p-6 sm:p-10 text-[#221912]"
      aria-label="Folio II — Six Witnesses and Discovered Evidence"
    >
      <div className="relative z-10 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#7D6232]/45 pb-2.5 mb-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B1B21] font-semibold">
            Folio II · Sworn Depositions &amp; Physical Exhibits
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5B4938] tabular-nums">
            {dossier.archivalNumber}
          </span>
        </div>

        {/* Section III: Six Witnesses */}
        <div className="mb-8">
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D150E] mb-1">
            III. The Six Witnesses
          </h3>
          <p className="text-xs text-[#5B4938] mb-4">
            Callers summoned across the selected shelves whose public statements and revealed
            testimonies entered the case record.
          </p>

          {dossier.witnesses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dossier.witnesses.map((w) => (
                <article
                  key={w.id}
                  className="border border-[#8A6C34]/45 bg-[#FBF6EA]/90 p-4 space-y-2.5"
                >
                  <div className="flex items-start gap-3">
                    <WitnessThumb name={w.name} portraitUrl={w.portraitUrl} />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B1B21]">
                        {w.numberLabel}
                      </p>
                      <h4 className="font-display text-lg font-semibold text-[#1D150E] leading-snug">
                        {w.name}
                      </h4>
                      <p className="text-xs italic text-[#5B4938]">{w.origin}</p>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#2D2218]">“{w.statementExcerpt}”</p>
                  {w.revealedAnswer && (
                    <div className="pt-2 border-t border-dashed border-[#8A6C34]/40 text-xs text-[#382A1E]">
                      <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-[#6B1B21] mb-0.5">
                        Cross-Examination Record
                      </p>
                      {w.revealedQuestion && (
                        <p className="font-medium text-[#241B14] mb-0.5">{w.revealedQuestion}</p>
                      )}
                      <p className="italic">“{w.revealedAnswer}”</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-[#8A6C34]/45 bg-[#FBF6EA]/70 p-5 text-sm italic text-[#5B4938]">
              Witness Room depositions have not yet been entered onto the record.
            </div>
          )}
        </div>

        {/* Section IV: Discovered Evidence */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D150E]">
              IV. Discovered Physical Evidence
            </h3>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5B4938] tabular-nums">
              {dossier.discoveredEvidence.length} of {dossier.totalEvidenceInCase} Exhibits
              Catalogued
            </span>
          </div>
          <p className="text-xs text-[#5B4938] mb-4">
            Physical objects and fragments examined and placed into evidence during this game.
          </p>

          {dossier.discoveredEvidence.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {dossier.discoveredEvidence.map((ev) => (
                <article
                  key={ev.id}
                  className="border border-[#8A6C34]/45 bg-[#FBF6EA]/90 p-3.5 space-y-1"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B1B21]">
                    {ev.numberLabel}
                  </p>
                  <h4 className="font-display text-lg font-semibold text-[#1D150E]">{ev.title}</h4>
                  <p className="text-xs leading-relaxed text-[#382A1E]">{ev.description}</p>
                  {ev.discoveredByNote && (
                    <p className="text-[11px] italic text-[#5B4938] pt-1 border-t border-[#8A6C34]/25">
                      Table Note: {ev.discoveredByNote}
                    </p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-[#8A6C34]/45 bg-[#FBF6EA]/70 p-5 text-sm italic text-[#5B4938]">
              No physical exhibits were marked examined on the table ledger.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function TheoryAndSolutionFolio({ dossier }: { dossier: PersonalArchiveDossier }) {
  return (
    <section
      className="print-dossier-page archival-parchment-sheet relative p-6 sm:p-10 text-[#221912]"
      aria-label="Folio III — Group Theory and Final Solution"
    >
      <div className="relative z-10 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#7D6232]/45 pb-2.5 mb-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6B1B21] font-semibold">
            Folio III · Group Theory &amp; Official Resolution
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5B4938] tabular-nums">
            {dossier.archivalNumber}
          </span>
        </div>

        {/* Section V: Group Theory */}
        <div className="mb-8">
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D150E] mb-1">
            V. Collective Group Theory
          </h3>
          <p className="text-xs text-[#5B4938] mb-3.5">
            The sitting circle’s own working hypotheses recorded across the Connections Wall and
            Investigators’ Report.
          </p>
          <div className="border border-[#8A6C34]/50 bg-[#FBF6EA]/90 p-5">
            <p className="text-sm leading-relaxed text-[#2D2218] whitespace-pre-line">
              {dossier.groupTheory}
            </p>
          </div>
        </div>

        {/* Section VI: Final Solution (Strictly Final-Reveal Safe) */}
        <div className="mb-8">
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D150E] mb-1">
            VI. Final Solution &amp; Closing Record
          </h3>
          <p className="text-xs text-[#5B4938] mb-3.5">
            Authorized case findings confirmed at the conclusion of the evening.
          </p>

          {dossier.isFinalRevealUnlocked ? (
            <div className="border border-[#8A6C34]/65 bg-[#FBF6EA] p-5 space-y-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21] mb-1">
                  {dossier.finalSolutionHeadline}
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[#1D150E]">
                  {dossier.finalSolutionSummary}
                </p>
              </div>

              {(dossier.sixWordFragment || dossier.finalCipherMessage) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#8A6C34]/30">
                  {dossier.sixWordFragment && (
                    <div className="border border-[#8A6C34]/35 bg-[#F4EAD3]/75 px-3.5 py-2.5">
                      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#6B1B21]">
                        Restored Six-Word Line
                      </p>
                      <p className="font-display italic text-base font-semibold text-[#1D150E] mt-0.5">
                        “{dossier.sixWordFragment}”
                      </p>
                    </div>
                  )}
                  {dossier.finalCipherMessage && (
                    <div className="border border-[#8A6C34]/35 bg-[#F4EAD3]/75 px-3.5 py-2.5">
                      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#6B1B21]">
                        Decoded Cipher Directive
                      </p>
                      <p className="font-mono text-sm font-semibold tracking-[0.12em] text-[#11281E] mt-0.5">
                        {dossier.finalCipherMessage}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {dossier.finalSolutionFacts.length > 0 && (
                <ul className="space-y-1.5 pt-2 border-t border-[#8A6C34]/30 list-disc pl-5 text-xs sm:text-sm text-[#2D2218]">
                  {dossier.finalSolutionFacts.map((fact, idx) => (
                    <li key={idx}>{fact}</li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="border border-[#8A6C34]/45 bg-[#EFE4CC]/85 p-5 flex items-start gap-3">
              <Lock className="w-4 h-4 text-[#6B1B21] shrink-0 mt-0.5" strokeWidth={1.3} />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6B1B21] mb-1">
                  Final Reveal Still Sealed
                </p>
                <p className="text-sm text-[#382A1E] leading-relaxed">
                  {dossier.finalSolutionSummary}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Section VII: Archivist's Closing Note & Signature */}
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1D150E] mb-2">
            VII. Archivist’s Closing Docket
          </h3>
          <p className="font-serif italic text-sm sm:text-base text-[#382A1E] leading-relaxed">
            “{dossier.hostClosingNote}”
          </p>

          <ProfessorHootsworthSignature
            signatory={dossier.hootsworthSignatory}
            attestation={dossier.hootsworthAttestation}
            archivalNumber={dossier.archivalNumber}
            investigationDate={dossier.investigationDate}
          />
        </div>
      </div>
    </section>
  );
}

export function PersonalArchiveDossierDocument({
  dossier,
  viewSection = 'all',
}: {
  dossier: PersonalArchiveDossier;
  viewSection?: 'all' | 'cover' | 'books-victim' | 'witnesses-evidence' | 'theory-solution';
}) {
  return (
    <div className="print-dossier-sheet space-y-8">
      {/* Screen Interactive View (honors viewSection tab if selected) */}
      <div className="no-print space-y-8">
        {(viewSection === 'all' || viewSection === 'cover') && <CoverFolio dossier={dossier} />}
        {(viewSection === 'all' || viewSection === 'books-victim') && (
          <BooksAndVictimFolio dossier={dossier} />
        )}
        {(viewSection === 'all' || viewSection === 'witnesses-evidence') && (
          <WitnessesAndEvidenceFolio dossier={dossier} />
        )}
        {(viewSection === 'all' || viewSection === 'theory-solution') && (
          <TheoryAndSolutionFolio dossier={dossier} />
        )}
      </div>

      {/* Print-Only Complete Multi-Folio Output */}
      <div className="hidden print:block space-y-6">
        <CoverFolio dossier={dossier} />
        <BooksAndVictimFolio dossier={dossier} />
        <WitnessesAndEvidenceFolio dossier={dossier} />
        <TheoryAndSolutionFolio dossier={dossier} />
      </div>
    </div>
  );
}
