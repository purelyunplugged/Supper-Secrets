import {
  ArchiveProgressState,
  ArchiveReliabilityStatus,
  UnreliableArchiveItemKind,
  UnreliableArchiveMark,
} from '../types/archive';
import { resolveActiveMystery } from './customMysteryResolver';

export interface ReliabilityStatusConfig {
  id: ArchiveReliabilityStatus;
  label: string;
  shortLabel: string;
  description: string;
  darkBadgeClass: string;
  darkButtonActiveClass: string;
  parchmentBadgeClass: string;
  parchmentButtonActiveClass: string;
}

export const ARCHIVE_RELIABILITY_STATUSES: ReliabilityStatusConfig[] = [
  {
    id: 'verified',
    label: 'Verified',
    shortLabel: 'Verified',
    description: 'Corroborated by physical exhibits or consistent records in your notes.',
    darkBadgeClass: 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200',
    darkButtonActiveClass: 'border-emerald-400 bg-emerald-900/75 text-emerald-100 font-semibold',
    parchmentBadgeClass: 'border-[#1E5631]/50 bg-[#E1EFE4] text-[#144023]',
    parchmentButtonActiveClass: 'border-[#1E5631] bg-[#1E5631] text-[#FBF6EA] font-semibold',
  },
  {
    id: 'questionable',
    label: 'Questionable',
    shortLabel: 'Questionable',
    description: 'Uncertain, incomplete, or warranting closer scrutiny before acceptance.',
    darkBadgeClass: 'border-amber-400/50 bg-amber-950/55 text-amber-200',
    darkButtonActiveClass: 'border-amber-400 bg-amber-900/70 text-amber-100 font-semibold',
    parchmentBadgeClass: 'border-[#9A6315]/50 bg-[#F8ECD4] text-[#754809]',
    parchmentButtonActiveClass: 'border-[#8D580D] bg-[#9A6315] text-[#FFF9EE] font-semibold',
  },
  {
    id: 'contradicted',
    label: 'Contradicted',
    shortLabel: 'Contradicted',
    description: 'Conflicts directly with another statement, time, or physical clue.',
    darkBadgeClass: 'border-rose-400/55 bg-[#361116] text-rose-200',
    darkButtonActiveClass: 'border-[#D9777F] bg-[#6B1B21] text-[#FBF4E4] font-semibold',
    parchmentBadgeClass: 'border-[#7A2027]/55 bg-[#F5DFE1] text-[#6B1B21]',
    parchmentButtonActiveClass: 'border-[#6B1B21] bg-[#6B1B21] text-[#FBF4E4] font-semibold',
  },
  {
    id: 'unresolved',
    label: 'Unresolved',
    shortLabel: 'Unresolved',
    description: 'Open question awaiting further cross-examination or missing context.',
    darkBadgeClass: 'border-[#C9A86A]/45 bg-[#12241C] text-[#DFCA9B]',
    darkButtonActiveClass: 'border-[#C9A86A] bg-[#223B2F] text-[#F7EFE0] font-semibold',
    parchmentBadgeClass: 'border-[#78654C]/45 bg-[#EAE0CD] text-[#4A3B2B]',
    parchmentButtonActiveClass: 'border-[#5C4932] bg-[#4A3B2B] text-[#FAF5EB] font-semibold',
  },
];

export const RELIABILITY_STATUS_MAP: Record<
  ArchiveReliabilityStatus,
  ReliabilityStatusConfig
> = {
  verified: ARCHIVE_RELIABILITY_STATUSES[0],
  questionable: ARCHIVE_RELIABILITY_STATUSES[1],
  contradicted: ARCHIVE_RELIABILITY_STATUSES[2],
  unresolved: ARCHIVE_RELIABILITY_STATUSES[3],
};

export interface DiscoveredReliabilityRecord {
  itemId: string;
  kind: UnreliableArchiveItemKind;
  sourceLabel: string;
  title: string;
  subtitle: string;
  excerpt: string;
}

function conciseExcerpt(text: string, maxLen = 180): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > 80 ? slice.slice(0, lastSpace) : slice).trim()}…`;
}

/**
 * Gathers ONLY already-discovered documents, witness statements, and physical evidence.
 * Never reads host explanations, culprit keys, witness secrets, or locked chapters,
 * and never verifies or corrects the player's deduction.
 */
export function getDiscoveredReliabilityRecords(
  state: ArchiveProgressState,
  guestId: string
): DiscoveredReliabilityRecord[] {
  const resolved = resolveActiveMystery(state);
  const records: DiscoveredReliabilityRecord[] = [];

  // 1. Discovered Documents (strictly unlocked milestones/envelopes)
  const prologueUnlocked = Boolean(
    state.investigationConfirmed ||
      state.prologueUnfolded ||
      state.prologueUnfoldedByGuest?.[guestId] ||
      state.unlockedChapters?.['four-stories']
  );

  if (prologueUnlocked) {
    records.push({
      itemId: 'doc:prologue-report',
      kind: 'document',
      sourceLabel: 'Prologue · Confidential Filing',
      title: resolved.prologueTitle || 'Confidential Incident Report',
      subtitle: 'Opening Archivist Memorandum',
      excerpt: conciseExcerpt(resolved.prologueBody, 175),
    });
  }

  const ch1Envelopes = Object.values(state.chapter1Envelopes || {}).filter(
    (env) => env.status !== 'not-opened' || Boolean(state.chapter1EnvelopeShared?.[env.id])
  );
  ch1Envelopes.forEach((env) => {
    records.push({
      itemId: `doc:ch1-env-${env.id}`,
      kind: 'document',
      sourceLabel: 'Chapter I · Clue Envelope',
      title: env.label || `Envelope ${env.romanNumeral}`,
      subtitle: 'Unsealed Literary Clue Packet',
      excerpt: 'Clue slips and epigraphs recovered from this envelope for table sorting.',
    });
  });

  const ch1BooksRevealed = Boolean(
    state.chapter1BookRevealUnlocked ||
      state.milestones?.chapter1Completed ||
      state.fourStoriesSolved ||
      state.chapter1Stage === 'reveal' ||
      state.chapter1Stage === 'completed'
  );
  if (ch1BooksRevealed) {
    records.push({
      itemId: 'doc:ch1-quartet',
      kind: 'document',
      sourceLabel: 'Chapter I · Identified Volumes',
      title: 'The Four Disturbed Works',
      subtitle: 'Ratified Shelf Catalogue',
      excerpt: resolved.revealVolumes
        .map((v) => `${v.title} (${v.author})`)
        .join(' · '),
    });
  }

  const ch2Entered = Boolean(
    state.unlockedChapters?.witnesses && state.chapter2?.stage !== 'intro'
  );

  // 2. Discovered Witness Statements (only once Chapter II is entered, or already reviewed)
  const reviewedSet = new Set([
    ...(state.chapter2?.reviewedWitnessIds || []),
    ...(state.chapter2?.reviewedWitnessIdsByGuest?.[guestId] || []),
  ]);

  resolved.witnesses.forEach((w) => {
    if (!ch2Entered && !reviewedSet.has(w.id)) return;
    const rawStatement =
      state.customTexts?.witnessStatements?.[w.id]?.trim() || w.statement;
    const interrogation = state.chapter2?.interrogations?.[w.id];
    const followUp =
      interrogation?.answerRevealed && interrogation?.revealedAnswerText?.trim()
        ? ` Follow-up reply: “${conciseExcerpt(interrogation.revealedAnswerText.trim(), 110)}”`
        : '';

    records.push({
      itemId: `stmt:${w.id}`,
      kind: 'statement',
      sourceLabel: `${w.numberLabel} · Witness Deposition`,
      title: w.name,
      subtitle: w.origin,
      excerpt: `${conciseExcerpt(rawStatement, 150)}${followUp}`,
    });
  });

  // 3. Discovered Physical Evidence
  const examinedSet = new Set([
    ...(state.chapter2?.examinedEvidenceIds || []),
    ...(state.chapter2?.examinedEvidenceIdsByGuest?.[guestId] || []),
  ]);

  resolved.evidence.forEach((ev) => {
    if (!ch2Entered && !examinedSet.has(ev.id)) return;
    const rawDescription =
      state.customTexts?.evidenceDescriptions?.[ev.id]?.trim() || ev.description;
    records.push({
      itemId: `ev:${ev.id}`,
      kind: 'evidence',
      sourceLabel: `${ev.numberLabel} · Physical Exhibit`,
      title: ev.title,
      subtitle: examinedSet.has(ev.id) ? 'Examined on Record' : 'Placed on Evidence Table',
      excerpt: conciseExcerpt(rawDescription, 175),
    });
  });

  // 4. Later Unlocked Documents (Chapter III restored line & Chapter IV recovered letter)
  const ch3Solved = Boolean(
    state.chapter3?.completed ||
      state.milestones?.chapter3Completed ||
      state.sixWordSolved
  );
  if (ch3Solved) {
    records.push({
      itemId: 'doc:ch3-fragment',
      kind: 'document',
      sourceLabel: 'Chapter III · Restored Fragment',
      title: 'The Six-Word Literary Line',
      subtitle: 'Reconstructed Manuscript Phrase',
      excerpt: `“${state.chapter3?.restoredSentence?.trim() || resolved.sixWordDefaultSentence}”`,
    });
  }

  const ch4Stage = state.chapter4?.stage || 'intro';
  const ch4LetterUnlocked = Boolean(
    state.chapter4?.letterUnlockedByHost ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );
  if (ch4LetterUnlocked) {
    records.push({
      itemId: 'doc:ch4-letter',
      kind: 'document',
      sourceLabel: 'Chapter IV · Recovered Correspondence',
      title:
        state.customTexts?.aliceLetterTitle?.trim() ||
        resolved.victimLetterTitle ||
        'Recovered Letter Behind the Clock',
      subtitle: 'Unsealed Private Correspondence',
      excerpt: conciseExcerpt(
        state.customTexts?.aliceLetterBody?.trim() || resolved.victimLetterBody,
        175
      ),
    });
  }

  return records;
}

/**
 * Maps a Living Timeline entry ID (or InvestigatorsArchive entry ID) to its canonical
 * reliability item ID & kind so markings sync identically everywhere.
 */
export function mapTimelineEntryToReliabilityTarget(entryId: string): {
  itemId: string;
  kind: UnreliableArchiveItemKind;
} | null {
  if (entryId === 'prologue-incident') {
    return { itemId: 'doc:prologue-report', kind: 'document' };
  }
  if (entryId === 'ch1-volumes-identified') {
    return { itemId: 'doc:ch1-quartet', kind: 'document' };
  }
  if (entryId === 'ch3-six-word-restored') {
    return { itemId: 'doc:ch3-fragment', kind: 'document' };
  }
  if (entryId === 'ch4-letter-recovered') {
    return { itemId: 'doc:ch4-letter', kind: 'document' };
  }
  if (entryId.startsWith('ch2-wit-')) {
    return { itemId: `stmt:${entryId.replace('ch2-wit-', '')}`, kind: 'statement' };
  }
  if (entryId.startsWith('ch2-ev-')) {
    return { itemId: `ev:${entryId.replace('ch2-ev-', '')}`, kind: 'evidence' };
  }
  // Fall back to direct timeline entry tracking for remaining timeline breakthroughs/events
  return { itemId: `tl:${entryId}`, kind: 'document' };
}

export function getGuestReliabilityMark(
  state: ArchiveProgressState,
  guestId: string,
  itemId: string
): UnreliableArchiveMark | undefined {
  return state.unreliableArchive?.marksByGuest?.[guestId]?.[itemId];
}
