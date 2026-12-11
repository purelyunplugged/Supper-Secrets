import React, { useMemo } from 'react';
import { ArchiveProgressState, GazetteEditionRecord } from '../types/archive';
import { collectRevealedGazetteFacts } from '../data/dailyGazette';

function PressEngravingIllustration({ isFinal }: { isFinal?: boolean }) {
  return (
    <svg
      viewBox="0 0 260 118"
      className="w-full h-28 text-[#2C2016]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="8"
        y="8"
        width="244"
        height="102"
        stroke="#7D6232"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <rect
        x="13"
        y="13"
        width="234"
        height="92"
        stroke="#7D6232"
        strokeWidth="0.6"
        strokeDasharray="3 3"
        strokeOpacity="0.6"
      />
      {/* Ornamental side flourishes */}
      <path d="M26 42H78M26 59H70M26 76H78" stroke="#6E5327" strokeWidth="1" strokeOpacity="0.7" />
      <path d="M182 42H234M190 59H234M182 76H234" stroke="#6E5327" strokeWidth="1" strokeOpacity="0.7" />

      {/* Central press / archive seal */}
      <circle cx="130" cy="59" r="32" stroke="#6B1B21" strokeWidth="1.25" />
      <circle cx="130" cy="59" r="25" stroke="#7D6232" strokeWidth="0.85" strokeDasharray="2 2" />
      {isFinal ? (
        <>
          <path
            d="M115 68V47L130 39L145 47V68L130 76L115 68Z"
            stroke="#2C2016"
            strokeWidth="1.2"
            fill="#C9A86A"
            fillOpacity="0.16"
          />
          <path d="M122 57H138M130 49V67" stroke="#6B1B21" strokeWidth="1.2" />
        </>
      ) : (
        <>
          <path
            d="M114 67C119 63 125 63 130 67C135 63 141 63 146 67V48C141 44 135 44 130 48C125 44 119 44 114 48V67Z"
            stroke="#2C2016"
            strokeWidth="1.2"
            fill="#C9A86A"
            fillOpacity="0.15"
          />
          <line x1="130" y1="48" x2="130" y2="67" stroke="#6B1B21" strokeWidth="1.1" />
          <circle cx="130" cy="36" r="2.2" fill="#6B1B21" />
        </>
      )}
    </svg>
  );
}

export function GazetteBroadsheetSheet({
  edition,
  state,
  isPreview = false,
}: {
  edition: GazetteEditionRecord;
  state: ArchiveProgressState;
  isPreview?: boolean;
}) {
  const revealedFacts = useMemo(() => collectRevealedGazetteFacts(state), [state]);

  const leadParagraphs = useMemo(
    () =>
      edition.leadBody
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    [edition.leadBody]
  );

  return (
    <article
      className="print-gazette-sheet archival-parchment-sheet relative px-5 py-7 sm:px-10 sm:py-10 max-w-5xl mx-auto text-[#1F1711]"
      aria-label={`The Daily Archive Gazette — ${edition.editionLabel}`}
    >
      {/* Top Preview Notice (only inside Host Preview before release, never printed) */}
      {isPreview && edition.status !== 'published' && (
        <div className="no-print mb-5 border border-[#6B1B21]/40 bg-[#6B1B21]/8 px-3.5 py-2 text-center text-[11px] uppercase tracking-[0.18em] text-[#6B1B21] font-semibold">
          Pressroom Proof · Unpublished Draft Preview
        </div>
      )}

      {/* Masthead */}
      <header className="text-center border-b-4 border-double border-[#2D2116] pb-4 mb-3">
        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#6B1B21] font-medium mb-1.5">
          {edition.mastheadMotto}
        </p>
        <h2 className="font-display text-3xl sm:text-5xl md:text-[3.25rem] font-bold tracking-[0.06em] text-[#1B140E] leading-[1.05]">
          THE DAILY ARCHIVE GAZETTE
        </h2>
      </header>

      {/* Dateline Rule */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#6E5327]/55 py-2 mb-6 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#4C3B2B] tabular-nums">
        <span>
          {edition.issueNumber} · {edition.editionLabel}
        </span>
        <span className="text-center">{edition.dateline}</span>
        <span>Archive Press · Folio Copy</span>
      </div>

      {/* Main Banner Headline & Deck */}
      <div className="text-center mb-6">
        <h3 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-[0.03em] text-[#1B140E] leading-[1.12] max-w-4xl mx-auto mb-3">
          {edition.bannerHeadline}
        </h3>
        <p className="font-serif italic text-sm sm:text-base text-[#463628] max-w-3xl mx-auto leading-relaxed">
          {edition.deck}
        </p>
      </div>

      {/* Byline Hairline Strip */}
      <div className="border-y border-[#6E5327]/40 py-2 mb-7 text-center text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#6B1B21] font-medium">
        {edition.byline}
      </div>

      {/* Lead Story + Pull Quote / Press Engraving */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 pb-7 mb-7 border-b border-[#6E5327]/40">
        <div className="lg:col-span-7">
          <h4 className="font-display text-xl sm:text-2xl font-semibold text-[#1B140E] mb-3.5 leading-snug">
            {edition.leadTitle}
          </h4>
          <div className="space-y-3.5 text-[14px] sm:text-[14.5px] leading-[1.72] text-[#291F16] text-justify">
            {leadParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className={idx === 0 ? 'archival-dropcap-dark' : undefined}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-5 flex flex-col justify-between gap-5 lg:border-l lg:border-[#6E5327]/30 lg:pl-7">
          <blockquote className="border-y border-[#6E5327]/50 py-4 px-2 text-center font-serif italic text-[15px] leading-relaxed text-[#38291C]">
            {edition.pullQuote}
          </blockquote>

          <figure className="border border-[#6E5327]/45 bg-[#EFE4CC]/65 p-3.5">
            <PressEngravingIllustration isFinal={edition.isFinalEdition} />
            <figcaption className="mt-2.5 text-center font-serif italic text-[11px] text-[#5B4938]">
              {edition.caption}
            </figcaption>
          </figure>
        </aside>
      </section>

      {/* Three-Column Dispatch Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-7 mb-7 border-b border-[#6E5327]/40">
        {edition.dispatches.map((col, idx) => (
          <div
            key={col.id || idx}
            className={
              idx < edition.dispatches.length - 1
                ? 'md:border-r md:border-[#6E5327]/30 md:pr-5'
                : ''
            }
          >
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B1B21] font-semibold mb-1.5">
              {col.rubric}
            </p>
            <h4 className="font-display text-lg font-semibold text-[#1B140E] leading-snug mb-2">
              {col.headline}
            </h4>
            <p className="text-[13px] leading-[1.65] text-[#2D2218]">
              {col.body}
            </p>
          </div>
        ))}
      </section>

      {/* Commemorative Ledger (Final Edition Only · Strictly Revealed Facts Only) */}
      {edition.isFinalEdition && (
        <section className="border border-[#6E5327]/50 bg-[#FBF6EA]/75 p-5 sm:p-6 mb-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#6E5327]/35 pb-2.5 mb-4">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#6B1B21] font-semibold">
              Commemorative Investigation Ledger · Verified Discoveries
            </p>
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#5B4938] tabular-nums">
              {revealedFacts.reviewedWitnesses.length}/{revealedFacts.totalWitnessesInCase} Witnesses ·{' '}
              {revealedFacts.examinedEvidence.length}/{revealedFacts.totalEvidenceInCase} Exhibits
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px] text-[#281E15]">
            <div className="space-y-4">
              <div>
                <h5 className="text-[11px] uppercase tracking-[0.16em] text-[#4C3B2B] font-semibold mb-1.5">
                  Identified Literary Volumes
                </h5>
                {revealedFacts.chapter1BooksRevealed ? (
                  <ul className="space-y-1 pl-4 list-disc">
                    {revealedFacts.revealedVolumes.map((vol) => (
                      <li key={vol.title}>
                        <span className="font-semibold">{vol.title}</span> — {vol.author} ({vol.year})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="italic text-[#5B4938]">
                    Volume identifications remain withheld pending Chapter I consensus.
                  </p>
                )}
              </div>

              <div>
                <h5 className="text-[11px] uppercase tracking-[0.16em] text-[#4C3B2B] font-semibold mb-1.5">
                  Sitting Investigators &amp; Bench
                </h5>
                <p>
                  {revealedFacts.investigatorNames.length > 0
                    ? revealedFacts.investigatorNames.join(' · ')
                    : 'No investigator signatures entered in the roster.'}
                </p>
                <p className="text-xs text-[#5B4938] mt-1">
                  Presiding: {revealedFacts.hostArchivistLabel}
                </p>
              </div>

              {(revealedFacts.chapter3Solved || revealedFacts.ch4MessageDeciphered) && (
                <div>
                  <h5 className="text-[11px] uppercase tracking-[0.16em] text-[#4C3B2B] font-semibold mb-1.5">
                    Verified Inscriptions &amp; Cipher Directives
                  </h5>
                  {revealedFacts.chapter3Solved && (
                    <p className="mb-1">
                      Six-Word Line:{' '}
                      <span className="font-semibold italic">
                        “{revealedFacts.revealedSixWordSentence}”
                      </span>
                    </p>
                  )}
                  {revealedFacts.ch4MessageDeciphered && (
                    <p>
                      Final Cipher:{' '}
                      <span className="font-semibold uppercase tracking-[0.06em]">
                        {revealedFacts.revealedFinalMessage}
                      </span>
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <h5 className="text-[11px] uppercase tracking-[0.16em] text-[#4C3B2B] font-semibold mb-1.5">
                  Witness Accounts Placed on Record
                </h5>
                {revealedFacts.reviewedWitnesses.length > 0 ? (
                  <ul className="space-y-1 pl-4 list-disc">
                    {revealedFacts.reviewedWitnesses.map((w) => (
                      <li key={w.name}>
                        <span className="font-semibold">{w.name}</span> ({w.bookTitle})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="italic text-[#5B4938]">
                    No witness statements reviewed yet.
                  </p>
                )}
              </div>

              <div>
                <h5 className="text-[11px] uppercase tracking-[0.16em] text-[#4C3B2B] font-semibold mb-1.5">
                  Catalogued Physical Exhibits
                </h5>
                {revealedFacts.examinedEvidence.length > 0 ? (
                  <ul className="space-y-1 pl-4 list-disc">
                    {revealedFacts.examinedEvidence.map((ev) => (
                      <li key={ev.title}>
                        <span className="font-semibold">{ev.title}</span> — {ev.category}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="italic text-[#5B4938]">
                    No physical exhibits examined yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Archive Public Notices */}
      <section className="mb-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B1B21] font-semibold mb-2">
          Archive Notices &amp; Table Bulletins
        </p>
        <ul className="space-y-1.5 text-[12.5px] leading-relaxed text-[#38291C]">
          {edition.notices.map((notice, idx) => (
            <li key={idx}>▪ {notice}</li>
          ))}
        </ul>
      </section>

      {/* Footnote Colophon */}
      <footer className="border-t-2 border-[#2D2116] pt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#4C3B2B]">
        <span>The Chaptered Archive Press</span>
        <span>{edition.issueNumber}</span>
        <span>
          {edition.publishedAt
            ? `Released ${new Date(edition.publishedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}`
            : 'Pressroom Proof'}
        </span>
      </footer>
    </article>
  );
}
