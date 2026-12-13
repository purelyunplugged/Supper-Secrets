import { ArchiveProgressState } from '../types/archive';
import { CHAPTER1_3PLAYER_ENVELOPE_CLUES, CHAPTER1_ENVELOPE_CLUES } from './archiveContent';
import { resolveActiveMystery, ResolvedArchiveMystery } from './customMysteryResolver';

export type TimelineCategory = 'event' | 'witness' | 'evidence' | 'breakthrough';

export interface TimelineEntry {
  id: string;
  chronologyOrder: number;
  timeWindow: string;
  eraTag: string;
  location: string;
  category: TimelineCategory;
  sourceChapter: string;
  title: string;
  summary: string;
  fullText: string;
  followUpLabel?: string;
  followUpText?: string;
  involvedEntities: string[];
  tags: string[];
  /** Zero-spoiler check: only visible to guests when true */
  revealed: boolean;
}

export interface TimelineContradiction {
  id: string;
  entryAId: string;
  entryBId: string;
  title: string;
  severityLabel: string;
  summary: string;
  guestPrompt: string;
  sharedFocus: string[];
  revealed: boolean;
}

export interface HostMasterEvent {
  id: string;
  chronologyOrder: number;
  timeWindow: string;
  phaseTitle: string;
  location: string;
  actualTruth: string;
  surfaceAppearance: string;
  linkedWitnessIds: string[];
  linkedEvidenceIds: string[];
  /** Guest visibility status derived live from current session state */
  guestVisibility: 'hidden' | 'partial' | 'discovered';
  guestVisibilityNote: string;
  hostNote?: string;
}

export interface LivingTimelineSnapshot {
  isCustomMystery: boolean;
  revealedEntries: TimelineEntry[];
  totalTrackableCount: number;
  revealedCount: number;
  revealedContradictions: TimelineContradiction[];
  totalContradictionsCount: number;
  hostMasterChronology: HostMasterEvent[];
  progressPercentage: number;
}

function getEffectiveWitnessStatement(
  state: ArchiveProgressState,
  witnessId: string,
  fallbackStatement: string
): string {
  const override = state.customTexts?.witnessStatements?.[witnessId];
  return override && override.trim() ? override.trim() : fallbackStatement;
}

function getEffectiveEvidenceDescription(
  state: ArchiveProgressState,
  evidenceId: string,
  fallbackDesc: string
): string {
  const override = state.customTexts?.evidenceDescriptions?.[evidenceId];
  return override && override.trim() ? override.trim() : fallbackDesc;
}

export function buildLivingTimelineSnapshot(state: ArchiveProgressState): LivingTimelineSnapshot {
  const resolved = resolveActiveMystery(state);
  const isCustomMystery = !resolved.isClassicPreset;

  const reviewedIds = new Set(state.chapter2?.reviewedWitnessIds || []);
  const examinedEvIds = new Set(state.chapter2?.examinedEvidenceIds || []);
  const interrogations = state.chapter2?.interrogations || {};

  const prologueRevealed = Boolean(
    state.investigationConfirmed ||
      state.prologueUnfolded ||
      state.unlockedChapters?.['four-stories']
  );

  const openedChapter1Envelopes = Object.values(state.chapter1Envelopes || {}).filter(
    (env) => env.status !== 'not-opened' || state.chapter1EnvelopeShared?.[env.id]
  );

  const chapter1BooksRevealed = Boolean(
    state.chapter1BookRevealUnlocked ||
      state.milestones?.chapter1Completed ||
      state.chapter1Stage === 'reveal' ||
      state.chapter1Stage === 'completed'
  );

  const extraordinaryDone = Boolean(state.chapter2?.extraordinary?.completed);
  const chapter2Completed = Boolean(
    state.chapter2?.completed || state.milestones?.chapter2Completed
  );

  const ch3EnvelopesOpened = state.chapter3?.openedEnvelopeIndices || [];
  const chapter3Solved = Boolean(
    state.chapter3?.completed || state.milestones?.chapter3Completed || state.sixWordSolved
  );

  const ch4Stage = state.chapter4?.stage || 'intro';
  const ch4CatalogueDone = Boolean(
    state.chapter4?.catalogueStatus === 'correct' ||
      ch4Stage === 'catalogue-restored' ||
      ch4Stage === 'chronology-restored' ||
      ch4Stage === 'words-recovered' ||
      ch4Stage === 'message-deciphered' ||
      ch4Stage === 'searching-clock' ||
      ch4Stage === 'envelope-recovered' ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );
  const ch4ChronologyDone = Boolean(
    state.chapter4?.chronologyStatus === 'correct' ||
      ch4Stage === 'chronology-restored' ||
      ch4Stage === 'words-recovered' ||
      ch4Stage === 'message-deciphered' ||
      ch4Stage === 'searching-clock' ||
      ch4Stage === 'envelope-recovered' ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );
  const ch4MessageDeciphered = Boolean(
    state.chapter4?.finalMessageStatus === 'correct' ||
      ch4Stage === 'message-deciphered' ||
      ch4Stage === 'searching-clock' ||
      ch4Stage === 'envelope-recovered' ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );
  const ch4EnvelopeRecovered = Boolean(
    state.chapter4?.envelopeRecoveredByHost ||
      ch4Stage === 'envelope-recovered' ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );
  const ch4LetterUnlocked = Boolean(
    state.chapter4?.letterUnlockedByHost ||
      state.chapter4?.explanationUnlockedByHost ||
      state.milestones?.chapter4Completed
  );
  const epiloguePublished = Boolean(
    state.customTexts?.epilogueResurrectionPublished && ch4LetterUnlocked
  );

  const classicWitnessTiming: Record<
    string,
    {
      chronologyOrder: number;
      timeWindow: string;
      eraTag: string;
      location: string;
      entities: string[];
      tags: string[];
    }
  > = {
    'mad-hatter': {
      chronologyOrder: 10,
      timeWindow: 'c. 5:50 PM · Tea Table (Frozen 6:00)',
      eraTag: 'Before Dusk',
      location: 'Stopped Tea Table',
      entities: ['Mad Hatter', 'Pale Visitor', 'Torn Manuscript', 'Unfamiliar Phial'],
      tags: ['time', 'tea-table', 'phial', 'manuscript'],
    },
    'romeo-montague': {
      chronologyOrder: 20,
      timeWindow: 'Dusk · Before Moonrise',
      eraTag: 'Dusk',
      location: 'Courtyard & Orchard Stone Bench',
      entities: ['Romeo Montague', 'Cloaked Messenger', 'Sealed Letter', 'Small Glass Vessel'],
      tags: ['letter', 'phial', 'gasp', 'courtyard', 'runner'],
    },
    'jay-gatsby': {
      chronologyOrder: 30,
      timeWindow: 'Early Evening · Under the Brass Lamp',
      eraTag: 'Early Evening',
      location: 'Private Library Desk',
      entities: ['Jay Gatsby', 'Pale Caller', 'Stained Paper', 'Brass Lamp'],
      tags: ['library', 'blotter', 'stained-paper', 'time', 'admiration-claim'],
    },
    'daisy-buchanan': {
      chronologyOrder: 35,
      timeWindow: 'Moments Later · Library Threshold',
      eraTag: 'Early Evening',
      location: 'Library Curtains & Desk',
      entities: ['Daisy Buchanan', 'Jay Gatsby', 'Silver Letter Opener', 'Stained Paper'],
      tags: ['library', 'blotter', 'silver-opener', 'panic', 'gatsby-contradiction'],
    },
    'the-creature': {
      chronologyOrder: 50,
      timeWindow: 'Twilight · Cold Moonlight',
      eraTag: 'Twilight',
      location: 'Garden Wall & Stone Arch',
      entities: ['The Creature', 'Fallen Figure', 'Kneeling Shadow', 'Slender Phial', 'True Blood'],
      tags: ['blood', 'stone-arch', 'phial', 'kneeling-figure', 'collapse'],
    },
    'white-rabbit': {
      chronologyOrder: 60,
      timeWindow: 'c. 7:12 PM · Twelve Minutes Late',
      eraTag: 'After Seven',
      location: 'Eastern Corridor & Side-Gallery',
      entities: [
        'White Rabbit',
        'Queen of Hearts',
        'Motionless Figure',
        'Golden Key',
        'DRINK ME Bottle',
        'Second Phial',
      ],
      tags: ['corridor', 'key', 'drink-me', 'second-phial', 'queen', 'clock'],
    },
  };

  const classicEvidenceTiming: Record<
    string,
    {
      chronologyOrder: number;
      timeWindow: string;
      eraTag: string;
      location: string;
      entities: string[];
      tags: string[];
    }
  > = {
    'torn-manuscript': {
      chronologyOrder: 15,
      timeWindow: 'c. 5:55 PM · Left Beside Stopped Watch',
      eraTag: 'Before Dusk',
      location: 'Tea Table Edge',
      entities: ['Torn Manuscript', 'Mad Hatter'],
      tags: ['manuscript', 'second-beginning', 'tea-table'],
    },
    'sealed-letter': {
      chronologyOrder: 25,
      timeWindow: 'Dusk · Hidden Beneath Courtyard Bench',
      eraTag: 'Dusk',
      location: 'Orchard Gate Stone Bench',
      entities: ['Sealed Letter', 'Romeo Montague', 'Cloaked Messenger'],
      tags: ['letter', 'wax-seal', 'threshold'],
    },
    'silver-letter-opener': {
      chronologyOrder: 38,
      timeWindow: 'Early Evening · Askew on Library Blotter',
      eraTag: 'Early Evening',
      location: 'Library Writing Desk',
      entities: ['Silver Letter Opener', 'Jay Gatsby', 'Daisy Buchanan'],
      tags: ['library', 'blotter', 'silver-opener'],
    },
    'stained-paper': {
      chronologyOrder: 54,
      timeWindow: 'Twilight · Library Blotter & Archway',
      eraTag: 'Twilight',
      location: 'Stone Arch / Library Blotter',
      entities: ['Stained Paper', 'True Blood', 'The Creature', 'Jay Gatsby'],
      tags: ['blood', 'stained-paper', 'library', 'stone-arch'],
    },
    'golden-key': {
      chronologyOrder: 62,
      timeWindow: 'c. 7:12 PM · Beside Side-Gallery Threshold',
      eraTag: 'After Seven',
      location: 'Eastern Corridor Threshold',
      entities: ['Golden Key', 'White Rabbit'],
      tags: ['key', 'corridor', 'threshold'],
    },
    'glass-bottle': {
      chronologyOrder: 64,
      timeWindow: 'c. 7:12 PM · Near Corridor Alcove',
      eraTag: 'After Seven',
      location: 'Eastern Corridor',
      entities: ['GLASS BOTTLE ("DRINK ME")', 'White Rabbit'],
      tags: ['drink-me', 'bottle', 'phial', 'corridor'],
    },
  };

  const allEntries: TimelineEntry[] = [];

  // 1. Witness Accounts (Chapter II, revealed strictly as reviewed)
  resolved.witnesses.forEach((w, idx) => {
    const isReviewed = reviewedIds.has(w.id);
    const timing = !isCustomMystery ? classicWitnessTiming[w.id] : undefined;
    const interr = interrogations[w.id];
    const selectedQ =
      interr?.selectedQuestion === 'A'
        ? w.questionA
        : interr?.selectedQuestion === 'B'
          ? w.questionB
          : undefined;
    const hasAnswer = Boolean(interr?.answerRevealed && interr?.revealedAnswerText?.trim());
    const statementText = getEffectiveWitnessStatement(state, w.id, w.statement);

    allEntries.push({
      id: `witness-${w.id}`,
      chronologyOrder: timing?.chronologyOrder ?? 20 + idx * 8,
      timeWindow: timing?.timeWindow ?? `Deposition 0${idx + 1} · Evening Reconstruction`,
      eraTag: timing?.eraTag ?? 'Evening Sighting',
      location: timing?.location ?? w.origin,
      category: 'witness',
      sourceChapter: 'Chapter II · The Witnesses',
      title: `${w.name} — Sworn Account`,
      summary: statementText,
      fullText: `${statementText}${hasAnswer ? `\n\nInterrogation Reply (${interr?.selectedQuestion}): "${interr?.revealedAnswerText}"` : ''}`,
      followUpLabel:
        hasAnswer && selectedQ
          ? `Follow-Up Question ${interr?.selectedQuestion}: ${selectedQ}`
          : undefined,
      followUpText: hasAnswer ? (interr?.revealedAnswerText ?? undefined) : undefined,
      involvedEntities: timing?.entities ?? [w.name, w.origin],
      tags: timing?.tags ?? [w.id, w.origin.toLowerCase()],
      revealed: isReviewed,
    });
  });

  // 2. Physical Evidence (Chapter II, revealed strictly as examined)
  resolved.evidence.forEach((ev, idx) => {
    const isExamined = examinedEvIds.has(ev.id);
    const timing = !isCustomMystery ? classicEvidenceTiming[ev.id] : undefined;
    const desc = getEffectiveEvidenceDescription(state, ev.id, ev.description);

    allEntries.push({
      id: `evidence-${ev.id}`,
      chronologyOrder: timing?.chronologyOrder ?? 24 + idx * 8,
      timeWindow: timing?.timeWindow ?? `Exhibit 0${idx + 1} · Physical Recovery`,
      eraTag: timing?.eraTag ?? 'Physical Evidence',
      location: timing?.location ?? 'Archive Grounds',
      category: 'evidence',
      sourceChapter: 'Chapter II · Physical Exhibits',
      title: ev.title,
      summary: desc,
      fullText: desc,
      involvedEntities: timing?.entities ?? [ev.title],
      tags: timing?.tags ?? [ev.id],
      revealed: isExamined,
    });
  });

  // 3. Prologue / Archivist Discovery (Late Evening)
  allEntries.push({
    id: 'event-archivist-incident',
    chronologyOrder: 80,
    timeWindow: 'Late Evening · Discovery of the Scene',
    eraTag: 'Late Night',
    location: 'Private Archive Wing',
    category: 'event',
    sourceChapter: 'Prologue · Confidential Incident Report',
    title: 'Grave Disturbance Discovered in the Archive',
    summary:
      'The Archivist finds physical evidence of foul play, four disturbed literary shelves, and sealed witness accounts while withholding the victim’s identity.',
    fullText:
      'Investigators are summoned to the table after genuine blood traces and disturbed manuscripts are found across the private collection. Four volumes stand missing from their shelves, and six witnesses remain silent behind sealed testimony.',
    involvedEntities: ['The Archivist', 'Unknown Victim', 'Four Missing Volumes'],
    tags: ['prologue', 'blood', 'missing-books'],
    revealed: prologueRevealed,
  });

  // 4. Chapter I — Envelope Fragments Recovered
  const isThreePlayer = Object.keys(state.guestProfiles || {}).length === 3;
  const recoveredFragmentsCount = openedChapter1Envelopes.reduce((acc, env) => {
    const sheet = isThreePlayer
      ? CHAPTER1_3PLAYER_ENVELOPE_CLUES[
          env.id as keyof typeof CHAPTER1_3PLAYER_ENVELOPE_CLUES
        ]
      : CHAPTER1_ENVELOPE_CLUES[env.id as keyof typeof CHAPTER1_ENVELOPE_CLUES];
    return acc + (sheet?.cards?.length || 4);
  }, 0);

  allEntries.push({
    id: 'event-ch1-fragments',
    chronologyOrder: 85,
    timeWindow: 'Midnight Investigation · Fragment Gathering',
    eraTag: 'Investigation',
    location: 'Table Envelopes',
    category: 'event',
    sourceChapter: 'Chapter I · Four Stories',
    title: `Literary Fragments Unsealed (${openedChapter1Envelopes.length} Envelope${openedChapter1Envelopes.length === 1 ? '' : 's'})`,
    summary:
      openedChapter1Envelopes.length > 0
        ? `Investigators opened ${openedChapter1Envelopes.length} sealed packet${openedChapter1Envelopes.length === 1 ? '' : 's'}, recovering ${recoveredFragmentsCount} displaced story fragments torn from four unidentified works.`
        : 'Sealed envelopes await opening in Chapter I.',
    fullText: `Opened envelopes: ${openedChapter1Envelopes
      .map((e) => `Envelope ${e.romanNumeral || e.id.toUpperCase()}`)
      .join(', ')}. Each loose fragment traces back to one of the four missing Archive works.`,
    involvedEntities: ['Disturbed Fragments'],
    tags: ['chapter1', 'fragments'],
    revealed: openedChapter1Envelopes.length > 0,
  });

  // 5. Chapter I — Four Volumes Identified
  const identifiedTitles = resolved.revealVolumes
    .map((v) => `${v.title} (${v.year})`)
    .join(' · ');

  allEntries.push({
    id: 'breakthrough-ch1-books',
    chronologyOrder: 90,
    timeWindow: 'Midnight Investigation · Catalogue Match',
    eraTag: 'Breakthrough',
    location: 'Archive Reference Shelves',
    category: 'breakthrough',
    sourceChapter: 'Chapter I · Four Stories',
    title: 'The Four Disturbed Volumes Identified',
    summary: `All four missing Archive works were matched to their symbolic markers: ${identifiedTitles}.`,
    fullText: `Confirmed shelf roster across eras: ${identifiedTitles}. Each witness and exhibit originates directly from one of these four works.`,
    involvedEntities: resolved.revealVolumes.map((v) => v.title),
    tags: ['chapter1', 'books', 'symbols'],
    revealed: chapter1BooksRevealed,
  });

  // 6. Chapter II — Extraordinary Question & Formal Report
  if (extraordinaryDone) {
    const chosenExtraWitness = resolved.witnesses.find(
      (w) => w.id === state.chapter2?.extraordinary?.selectedWitnessId
    );
    const recordedExtraQuestion = state.chapter2?.extraordinary?.recordedQuestion?.trim();
    allEntries.push({
      id: 'breakthrough-ch2-extraordinary',
      chronologyOrder: 95,
      timeWindow: 'Midnight Interrogation · Extra Counsel',
      eraTag: 'Breakthrough',
      location: 'Witness Chamber',
      category: 'breakthrough',
      sourceChapter: 'Chapter II · The Extraordinary Question',
      title: 'The Extraordinary Interrogation Question Used',
      summary: `Investigators posed a decisive additional question to ${
        chosenExtraWitness?.name || 'a chosen witness'
      }, pressing past surface alibis.`,
      fullText: recordedExtraQuestion
        ? `Recorded question posed to ${chosenExtraWitness?.name || 'witness'}: "${recordedExtraQuestion}"`
        : 'The table secured an extraordinary testimony beyond standard questioning.',
      involvedEntities: [chosenExtraWitness?.name || 'Extraordinary Interrogation'],
      tags: ['chapter2', 'extraordinary'],
      revealed: true,
    });
  }

  allEntries.push({
    id: 'breakthrough-ch2-report',
    chronologyOrder: 100,
    timeWindow: 'After Midnight · Table Deposition Closed',
    eraTag: 'Breakthrough',
    location: 'Investigators’ Report Desk',
    category: 'breakthrough',
    sourceChapter: 'Chapter II · Formal Report',
    title: 'Investigators’ Witness & Evidence Report Filed',
    summary:
      'All eight sections of the Chapter II reconstruction report were submitted and approved—cementing real blood, conflicting testimonies, and suspicion around the second phial.',
    fullText:
      'Filed suspects/witnesses summary and physical exhibit deductions from the table’s Chapter II report.',
    involvedEntities: ['Investigators’ Report'],
    tags: ['chapter2', 'report'],
    revealed: chapter2Completed,
  });

  // 7. Chapter III — Six-Word Restoration
  if (ch3EnvelopesOpened.length > 0 && !chapter3Solved) {
    allEntries.push({
      id: 'event-ch3-words-partial',
      chronologyOrder: 105,
      timeWindow: 'Deep Night · Fragment Recovery',
      eraTag: 'Investigation',
      location: 'Trivia Seal Envelopes',
      category: 'event',
      sourceChapter: 'Chapter III · Six-Word Story',
      title: `${ch3EnvelopesOpened.length} Word Seal${ch3EnvelopesOpened.length === 1 ? '' : 's'} Recovered`,
      summary: `Guests earned and opened ${ch3EnvelopesOpened.length} of 6 sealed envelopes toward restoring the missing six-word sentence.`,
      fullText: `Envelope seals opened: ${ch3EnvelopesOpened.map((i) => `#${i + 1}`).join(', ')}.`,
      involvedEntities: ['Six-Word Envelopes'],
      tags: ['chapter3', 'partial'],
      revealed: true,
    });
  }

  allEntries.push({
    id: 'breakthrough-ch3-sixword',
    chronologyOrder: 110,
    timeWindow: 'Deep Night · Sentence Restored',
    eraTag: 'Breakthrough',
    location: 'Archival Slate',
    category: 'breakthrough',
    sourceChapter: 'Chapter III · Six-Word Story',
    title: 'Six-Word Archive Sentence Restored',
    summary: state.chapter3?.restoredSentence?.trim()
      ? `The table restored the missing sentence: "${state.chapter3.restoredSentence.trim()}".`
      : 'The missing six-word sentence linking the night’s tragedy was restored.',
    fullText: state.chapter3?.restoredSentence?.trim()
      ? `Restored Six-Word Record: "${state.chapter3.restoredSentence.trim()}".`
      : 'Six-word archival record verified.',
    involvedEntities: ['Six-Word Sentence'],
    tags: ['chapter3', 'six-word'],
    revealed: chapter3Solved,
  });

  // 8. Chapter IV — Chronology & Cipher Unsealing
  allEntries.push({
    id: 'breakthrough-ch4-chronology',
    chronologyOrder: 115,
    timeWindow: 'Late Watch · Publication Sequence',
    eraTag: 'Breakthrough',
    location: 'Index Ledger',
    category: 'breakthrough',
    sourceChapter: 'Chapter IV · Final Cipher',
    title: 'Catalogue & Publication Chronology Aligned',
    summary:
      'The four symbolic works were placed in strict historical sequence by publication year, unlocking the Archivist’s coordinate index.',
    fullText: `Chronological alignment verified: ${[...resolved.revealVolumes]
      .sort((a, b) => Number(a.year) - Number(b.year))
      .map((v) => `${v.year} ${v.title}`)
      .join(' → ')}.`,
    involvedEntities: ['Archivist Coordinate Index'],
    tags: ['chapter4', 'chronology', 'time'],
    revealed: ch4ChronologyDone || ch4CatalogueDone,
  });

  allEntries.push({
    id: 'breakthrough-ch4-cipher',
    chronologyOrder: 120,
    timeWindow: 'Before Dawn · Final Coordinates Solved',
    eraTag: 'Breakthrough',
    location: 'Archive Timepiece',
    category: 'breakthrough',
    sourceChapter: 'Chapter IV · Final Cipher',
    title: 'Final Cipher Unsealed — Location Revealed',
    summary: `Combining the page-line-word coordinates from all four dossiers revealed the hidden instruction: "${resolved.chapter4FinalMessageTarget}".`,
    fullText: `Deciphered message: "${resolved.chapter4FinalMessageTarget}" — directing the table toward the Archive clock where a final envelope had been concealed.`,
    involvedEntities: ['The Clock', 'Final Coordinates'],
    tags: ['chapter4', 'clock', 'cipher'],
    revealed: ch4MessageDeciphered,
  });

  if (ch4EnvelopeRecovered && !ch4LetterUnlocked) {
    allEntries.push({
      id: 'event-ch4-clock-envelope',
      chronologyOrder: 125,
      timeWindow: 'Before Dawn · Behind the Clock',
      eraTag: 'Investigation',
      location: 'Behind the Archive Clock',
      category: 'event',
      sourceChapter: 'Chapter IV · Final Seal',
      title: 'Sealed Envelope Recovered Behind the Clock',
      summary:
        'Acting on the deciphered instruction, a hidden final envelope was retrieved from behind the Archive clock—awaiting unsealing.',
      fullText:
        'A hidden wax-sealed dispatch tucked behind the timepiece has been recovered into Host custody for the Epilogue unsealing.',
      involvedEntities: ['Clock Envelope'],
      tags: ['clock', 'envelope'],
      revealed: true,
    });
  }

  // 9. Epilogue — Victim Identity & Resurrection Revealed (STRICTLY gated behind ch4LetterUnlocked)
  allEntries.push({
    id: 'breakthrough-epilogue-truth',
    chronologyOrder: 130,
    timeWindow: 'After Midnight · Beyond the Final Seal',
    eraTag: 'Truth Unsealed',
    location: 'Epilogue Chamber',
    category: 'breakthrough',
    sourceChapter: 'Epilogue · The Victim’s Letter',
    title: isCustomMystery
      ? `${resolved.victimLetterTitle} — Truth Unsealed`
      : 'Alice’s Real Death — And Her Return',
    summary: isCustomMystery
      ? resolved.mysteryExplanationParagraphs.slice(0, 2).join(' ')
      : 'Unsealing the final letter confirms the victim was Alice. Her death and blood were genuinely real—yet a mysterious second potion, distinct from "DRINK ME", brought her back to life.',
    fullText: [
      resolved.victimLetterBody,
      epiloguePublished && state.customTexts?.epilogueResurrectionDetails?.trim()
        ? `\n\nPublished Host Dispatch:\n${state.customTexts.epilogueResurrectionDetails.trim()}`
        : '',
    ]
      .filter(Boolean)
      .join(''),
    involvedEntities: isCustomMystery
      ? [resolved.victimName, resolved.victimLetterTitle]
      : ['Alice', 'Second Phial', 'True Blood', 'Resurrection'],
    tags: ['epilogue', 'alice', 'resurrection', 'second-phial'],
    revealed: ch4LetterUnlocked,
  });

  // Sort strictly chronologically by story timeline order
  const sortedEntries = [...allEntries].sort((a, b) => a.chronologyOrder - b.chronologyOrder);
  const revealedEntries = sortedEntries.filter((e) => e.revealed);
  const revealedIds = new Set(revealedEntries.map((e) => e.id));

  // Contradictions (ONLY revealed when BOTH entries are revealed to guests)
  const rawContradictions: TimelineContradiction[] = !isCustomMystery
    ? [
        {
          id: 'contra-gatsby-daisy',
          entryAId: 'witness-jay-gatsby',
          entryBId: 'witness-daisy-buchanan',
          title: 'Calm Philosophy vs. Panic in the Library',
          severityLabel: 'Direct Account Clash',
          summary:
            'Gatsby testifies that his pale caller came in quiet admiration to discuss turning back time, yet Daisy witnessed that same figure fleeing past the velvet curtains in stark terror while Gatsby pocketed damp stained paper near an overturned inkwell.',
          guestPrompt:
            'Why would Gatsby portray a terrified visitor as a flattering admirer—and why did he conceal the damp sheet from the desk?',
          sharedFocus: ['Library Desk', 'Stained Paper', 'Demeanour'],
          revealed:
            revealedIds.has('witness-jay-gatsby') && revealedIds.has('witness-daisy-buchanan'),
        },
        {
          id: 'contra-bottles-rabbit-hatter',
          entryAId: 'evidence-glass-bottle',
          entryBId: 'witness-white-rabbit',
          title: 'The "DRINK ME" Bottle vs. The Untagged Second Phial',
          severityLabel: 'Forensic Discrepancy',
          summary:
            'Exhibit 02 in the corridor is a familiar Wonderland "DRINK ME" shrinking bottle, yet the White Rabbit insists an entirely separate, narrow untagged phial smelling of bitter herbs and ozone was present beside the fallen figure.',
          guestPrompt:
            'If "DRINK ME" only alters stature, what purpose did the second narrow phial serve—and who brought it to the corridor?',
          sharedFocus: ['Eastern Corridor', 'Glass Vessels', 'Unfamiliar Smell'],
          revealed:
            revealedIds.has('evidence-glass-bottle') && revealedIds.has('witness-white-rabbit'),
        },
        {
          id: 'contra-romeo-creature',
          entryAId: 'witness-romeo-montague',
          entryBId: 'witness-the-creature',
          title: 'A Single Hurrying Figure vs. Two Figures at the Arch',
          severityLabel: 'Movement & Presence Tension',
          summary:
            'Romeo heard a choked gasp near the ivy wall and saw one shape hurry away carrying small glass without a torch; from the garden wall, The Creature saw someone already collapsed and a second figure kneeling deliberately with a slender phial.',
          guestPrompt:
            'Did one figure strike and flee before another knelt to administer the phial—or did the kneeling figure carry it away moments later?',
          sharedFocus: ['Orchard / Stone Arch', 'Slender Glass Phial', 'Choked Gasp'],
          revealed:
            revealedIds.has('witness-romeo-montague') && revealedIds.has('witness-the-creature'),
        },
        {
          id: 'contra-hatter-rabbit-time',
          entryAId: 'witness-mad-hatter',
          entryBId: 'witness-white-rabbit',
          title: 'Frozen Six O’Clock vs. Twelve Minutes Past the Hour',
          severityLabel: 'Chronology Puzzle',
          summary:
            'The Hatter recalls the pale visitor staring at a tiny unfamiliar phial while his watch stood frozen at six o’clock, wondering if a stopped heart can beat again on the third tick; the White Rabbit met the aftermath twelve to fifteen minutes late after hearing the Queen thunder.',
          guestPrompt:
            'Notice both accounts mention a stopped or racing timepiece—and the Hatter places the unfamiliar phial in the visitor’s own hands before the collapse.',
          sharedFocus: ['Timepieces', 'Unfamiliar Phial', 'Anticipation of Death'],
          revealed:
            revealedIds.has('witness-mad-hatter') && revealedIds.has('witness-white-rabbit'),
        },
        {
          id: 'contra-letter-blood',
          entryAId: 'evidence-sealed-letter',
          entryBId: 'evidence-stained-paper',
          title: 'Cryptic Threshold Warning vs. Genuine Blood',
          severityLabel: 'Motive & Reality Tension',
          summary:
            'The wax-sealed note ("Some doors are opened only once.") reads like a cryptic farewell or quiet warning, whereas the stained paper and The Creature’s testimony confirm warm, genuine blood rather than theatrical ink.',
          guestPrompt:
            'Does "one door" warn of mortality’s finality—or point to a secret attempt to cross back through a door meant never to reopen?',
          sharedFocus: ['Threshold', 'Real Blood', 'Written Clues'],
          revealed:
            revealedIds.has('evidence-sealed-letter') && revealedIds.has('evidence-stained-paper'),
        },
        {
          id: 'contra-opener-archway',
          entryAId: 'evidence-silver-letter-opener',
          entryBId: 'witness-the-creature',
          title: 'Disturbed Library Desk vs. Collapse Outside by the Arch',
          severityLabel: 'Scene Split',
          summary:
            'The silver letter opener lies askew beside an overturned inkwell and dried dark drop in the library, yet the fatal collapse and pooling blood occurred outside near the stone arch and eastern corridor.',
          guestPrompt:
            'Was the visitor first wounded or threatened inside Gatsby’s library before staggering into the garden corridor?',
          sharedFocus: ['Library Desk', 'Stone Arch', 'Blood Trail'],
          revealed:
            revealedIds.has('evidence-silver-letter-opener') &&
            revealedIds.has('witness-the-creature'),
        },
      ]
    : buildGenericCustomContradictions(resolved.witnesses, resolved.evidence, revealedIds);

  const revealedContradictions = rawContradictions.filter((c) => c.revealed);

  const hostMasterChronology = buildHostMasterChronology(
    state,
    resolved,
    isCustomMystery,
    reviewedIds,
    examinedEvIds,
    interrogations,
    prologueRevealed,
    chapter1BooksRevealed,
    chapter2Completed,
    chapter3Solved,
    ch4MessageDeciphered,
    ch4LetterUnlocked
  );

  const progressPercentage =
    allEntries.length > 0 ? Math.round((revealedEntries.length / allEntries.length) * 100) : 0;

  return {
    isCustomMystery,
    revealedEntries,
    totalTrackableCount: allEntries.length,
    revealedCount: revealedEntries.length,
    revealedContradictions,
    totalContradictionsCount: rawContradictions.length,
    hostMasterChronology,
    progressPercentage,
  };
}

function buildGenericCustomContradictions(
  witnesses: Array<{ id: string; name: string; origin: string }>,
  evidence: Array<{ id: string; title: string }>,
  revealedIds: Set<string>
): TimelineContradiction[] {
  const pairs: TimelineContradiction[] = [];
  if (witnesses.length >= 2) {
    const aId = `witness-${witnesses[0].id}`;
    const bId = `witness-${witnesses[1].id}`;
    pairs.push({
      id: 'custom-contra-1',
      entryAId: aId,
      entryBId: bId,
      title: `${witnesses[0].name} vs. ${witnesses[1].name}`,
      severityLabel: 'Testimony Cross-Check',
      summary: `Compare ${witnesses[0].name}’s account (${witnesses[0].origin}) beside ${witnesses[1].name}’s testimony (${witnesses[1].origin}) for sequence gaps, concealed objects, or differing motives.`,
      guestPrompt: 'Which witness omits what happened immediately before or after the disturbance?',
      sharedFocus: ['Sequence of Sightings', 'Witness Reliability'],
      revealed: revealedIds.has(aId) && revealedIds.has(bId),
    });
  }
  if (witnesses.length >= 4 && evidence.length >= 2) {
    const aId = `evidence-${evidence[0].id}`;
    const bId = `witness-${witnesses[3].id}`;
    pairs.push({
      id: 'custom-contra-2',
      entryAId: aId,
      entryBId: bId,
      title: `${evidence[0].title} vs. ${witnesses[3].name}`,
      severityLabel: 'Physical vs. Spoken Claim',
      summary: `Measure ${evidence[0].title} directly against what ${witnesses[3].name} admits—and avoids explaining.`,
      guestPrompt: 'Does the physical exhibit support or undermine this witness’s explanation?',
      sharedFocus: [evidence[0].title, witnesses[3].name],
      revealed: revealedIds.has(aId) && revealedIds.has(bId),
    });
  }
  return pairs;
}

function buildHostMasterChronology(
  state: ArchiveProgressState,
  resolved: ResolvedArchiveMystery,
  isCustomMystery: boolean,
  reviewedIds: Set<string>,
  examinedEvIds: Set<string>,
  interrogations: ArchiveProgressState['chapter2']['interrogations'],
  prologueRevealed: boolean,
  chapter1BooksRevealed: boolean,
  chapter2Completed: boolean,
  chapter3Solved: boolean,
  ch4MessageDeciphered: boolean,
  ch4LetterUnlocked: boolean
): HostMasterEvent[] {
  if (isCustomMystery && resolved.eightStoryBible) {
    return resolved.eightStoryBible.chronologicalPhases.map((phase, idx) => {
      const isPrologueOrCh1 = idx === 0;
      const isWitnessPhase = idx === 1 || idx === 2 || idx === 3;
      const isCipherPhase = idx === 4;
      const isEpiloguePhase = idx >= 5;

      const linkedWitnessIds = isWitnessPhase
        ? resolved.witnesses.slice((idx - 1) * 2, (idx - 1) * 2 + 2).map((w) => w.id)
        : [];
      const linkedEvidenceIds = isWitnessPhase
        ? resolved.evidence.slice((idx - 1) * 2, (idx - 1) * 2 + 2).map((e) => e.id)
        : [];

      const guestVisibility: HostMasterEvent['guestVisibility'] = isPrologueOrCh1
        ? chapter1BooksRevealed
          ? 'discovered'
          : prologueRevealed
            ? 'partial'
            : 'hidden'
        : isWitnessPhase
          ? chapter2Completed
            ? 'discovered'
            : reviewedIds.size > 0 || examinedEvIds.size > 0
              ? 'partial'
              : 'hidden'
          : isCipherPhase
            ? ch4MessageDeciphered
              ? 'discovered'
              : chapter3Solved
                ? 'partial'
                : 'hidden'
            : isEpiloguePhase && ch4LetterUnlocked
              ? 'discovered'
              : 'hidden';

      const guestVisibilityNote = isPrologueOrCh1
        ? chapter1BooksRevealed
          ? 'Four books restored; initial scene tension revealed.'
          : prologueRevealed
            ? 'Prologue confirmed; guests restoring four shelves.'
            : 'Not yet opened by guests.'
        : isWitnessPhase
          ? `${reviewedIds.size}/6 witnesses · ${examinedEvIds.size}/6 exhibits examined.`
          : isCipherPhase
            ? ch4MessageDeciphered
              ? `Decoded "${resolved.chapter4FinalMessageTarget}".`
              : chapter3Solved
                ? 'Six-word phrase solved; cipher coordinates in progress.'
                : 'Still sealed behind Chapters III–IV.'
            : ch4LetterUnlocked
              ? 'Final dispatch & complete explanation revealed to guests.'
              : 'Strictly sealed until Epilogue unsealing.';

      return {
        id: `host-custom-phase-${phase.stepNumber}`,
        chronologyOrder: phase.stepNumber * 10,
        timeWindow: phase.timeWindow,
        phaseTitle: phase.phaseTitle,
        location: phase.location,
        actualTruth: `${phase.whatActuallyHappened} (${phase.whatGuestsEventuallyDiscover})`,
        surfaceAppearance: `${phase.whatWitnessesBelieved} · Initial Guest Suspect: ${phase.whatGuestsInitiallySuspect}`,
        linkedWitnessIds,
        linkedEvidenceIds,
        guestVisibility,
        guestVisibilityNote,
      };
    });
  }

  const rabbitAsked = Boolean(interrogations['white-rabbit']?.answerRevealed);
  const creatureAsked = Boolean(interrogations['the-creature']?.answerRevealed);
  const hatterAsked = Boolean(interrogations['mad-hatter']?.answerRevealed);
  const daisyAsked = Boolean(interrogations['daisy-buchanan']?.answerRevealed);

  return [
    {
      id: 'host-classic-1',
      chronologyOrder: 10,
      timeWindow: 'c. 5:50 PM · Tea Table (Frozen 6:00)',
      phaseTitle: '1. Alice Seeks a Way Past Finality',
      location: 'Stopped Tea Table',
      actualTruth:
        'Before her collapse, Alice sat with the Mad Hatter clutching a torn manuscript leaf and staring at an unfamiliar narrow glass phial (NOT Wonderland’s shrinking bottle), asking whether a heart stopped between ticks could beat again on the third.',
      surfaceAppearance:
        'To the Mad Hatter, it sounded like an eccentric riddle about broken watches and six o’clock tea.',
      linkedWitnessIds: ['mad-hatter'],
      linkedEvidenceIds: ['torn-manuscript'],
      guestVisibility:
        reviewedIds.has('mad-hatter') && hatterAsked && examinedEvIds.has('torn-manuscript')
          ? 'discovered'
          : reviewedIds.has('mad-hatter') || examinedEvIds.has('torn-manuscript')
            ? 'partial'
            : 'hidden',
      guestVisibilityNote:
        reviewedIds.has('mad-hatter') && hatterAsked
          ? 'Hatter’s statement & second-phial riddle uncovered by guests.'
          : reviewedIds.has('mad-hatter')
            ? 'Hatter read; follow-up interrogation not yet revealed.'
            : 'Guests have not yet uncovered Hatter’s account.',
    },
    {
      id: 'host-classic-2',
      chronologyOrder: 20,
      timeWindow: 'Dusk · Yew Trees & Courtyard Gate',
      phaseTitle: '2. The Coerced Betrayal & Sealed Warning Letter',
      location: 'Courtyard Stone Bench',
      actualTruth:
        'Cornered by the Queen of Hearts into revealing which wing Alice entered, the White Rabbit realized Her Grace meant real murder. Cloaked, he paid Romeo Montague beside the yew trees to leave the wax-sealed warning ("Some doors are opened only once.") beneath the stone bench—echoing Verona’s perilous threshold between death, potion, and return.',
      surfaceAppearance:
        'Romeo obeyed out of poetic honour and soon fled in dread when he heard a choked gasp nearby and saw someone slip away with small glass.',
      linkedWitnessIds: ['romeo-montague'],
      linkedEvidenceIds: ['sealed-letter'],
      guestVisibility:
        reviewedIds.has('romeo-montague') && examinedEvIds.has('sealed-letter')
          ? 'discovered'
          : reviewedIds.has('romeo-montague') || examinedEvIds.has('sealed-letter')
            ? 'partial'
            : 'hidden',
      guestVisibilityNote: `${reviewedIds.has('romeo-montague') ? 'Romeo heard' : 'Romeo unread'} · ${
        examinedEvIds.has('sealed-letter') ? 'Sealed Letter examined' : 'Sealed Letter unexamined'
      }.`,
    },
    {
      id: 'host-classic-3',
      chronologyOrder: 30,
      timeWindow: 'c. 6:30 PM · Private Library',
      phaseTitle: '3. Library Encounter, The Queen’s Ambush & Gatsby’s Vanity',
      location: 'Private Library & Velvet Curtains',
      actualTruth:
        'Alice entered trembling, asking Jay Gatsby whether willpower can rewrite an ending after blood or ink spills. While Gatsby turned toward the shelves in vanity, the Queen of Hearts tracked Alice to the velvet curtains, snatched the silver letter opener from the desk, stabbed Alice once in the chest (overturning the inkwell), and vanished. Alice grabbed a folded sheet against her bleeding wound—leaving a damp corner Gatsby obliviously pocketed—and fled past Daisy.',
      surfaceAppearance:
        'Gatsby paints a calm philosophical chat; Daisy exposes the panic, overturned inkwell, and crooked silver opener, keeping secondary suspicion hovering over Gatsby.',
      linkedWitnessIds: ['jay-gatsby', 'daisy-buchanan'],
      linkedEvidenceIds: ['silver-letter-opener', 'stained-paper'],
      guestVisibility:
        reviewedIds.has('jay-gatsby') &&
        reviewedIds.has('daisy-buchanan') &&
        examinedEvIds.has('silver-letter-opener')
          ? daisyAsked
            ? 'discovered'
            : 'partial'
          : reviewedIds.has('jay-gatsby') || reviewedIds.has('daisy-buchanan')
            ? 'partial'
            : 'hidden',
      guestVisibilityNote:
        reviewedIds.has('jay-gatsby') && reviewedIds.has('daisy-buchanan')
          ? 'Both Gatsby & Daisy heard (contradiction active).'
          : 'Waiting for both Gatsby & Daisy testimonies.',
    },
    {
      id: 'host-classic-4',
      chronologyOrder: 40,
      timeWindow: 'c. 6:55 PM · Garden Stone Arch',
      phaseTitle: '4. Alice’s Genuine Death & The Kneeling Rescuer',
      location: 'Garden Wall & Stone Arch',
      actualTruth:
        'Alice staggered out under the stone arch pressing the folded paper against genuine crimson blood, dropped her rabbit-engraved Golden Key and "DRINK ME" bottle, gasped a dying breath heard by Romeo, and truly died on the stones in full view of The Creature. Minutes too late to prevent the strike, the White Rabbit knelt beside her corpse holding the slender phial.',
      surfaceAppearance:
        'Guests prove the blood and death are genuine, while debating whether the kneeling shadow dealt the blow or tried to save her.',
      linkedWitnessIds: ['the-creature'],
      linkedEvidenceIds: ['stained-paper'],
      guestVisibility:
        reviewedIds.has('the-creature') && creatureAsked && examinedEvIds.has('stained-paper')
          ? 'discovered'
          : reviewedIds.has('the-creature') || examinedEvIds.has('stained-paper')
            ? 'partial'
            : 'hidden',
      guestVisibilityNote:
        reviewedIds.has('the-creature') && creatureAsked
          ? 'Creature confirmed genuine warm blood and kneeling phial figure.'
          : 'Full Creature blood & kneeling-figure detail not yet uncovered.',
      hostNote:
        'Confirmed Host Canon: The Queen of Hearts inflicted the fatal wound in the library; the kneeling figure was the White Rabbit reviving Alice.',
    },
    {
      id: 'host-classic-5',
      chronologyOrder: 50,
      timeWindow: 'c. 7:12 PM · Stone Arch → Eastern Corridor',
      phaseTitle: '5. Two Bottles & The Rabbit’s Panicked Flight',
      location: 'Eastern Corridor & Side-Gallery',
      actualTruth:
        'Beside the dropped Golden Key and Wonderland’s familiar "DRINK ME" shrinking bottle, the White Rabbit retrieved Alice’s unlabelled herbal-and-ozone phial and poured it between her lips, bringing her back to life. When Alice faintly whispered his name in the dark corridor, the Rabbit mistook it for a watcher, left the empty phial by the skirting, and bolted screaming about Her Grace.',
      surfaceAppearance:
        'The Rabbit’s terror and silence make him look suspiciously involved, while guests often mistake "DRINK ME" for poison until cross-examining him and the Hatter.',
      linkedWitnessIds: ['white-rabbit'],
      linkedEvidenceIds: ['golden-key', 'glass-bottle'],
      guestVisibility:
        reviewedIds.has('white-rabbit') &&
        rabbitAsked &&
        examinedEvIds.has('golden-key') &&
        examinedEvIds.has('glass-bottle')
          ? 'discovered'
          : reviewedIds.has('white-rabbit') || examinedEvIds.has('glass-bottle')
            ? 'partial'
            : 'hidden',
      guestVisibilityNote: rabbitAsked
        ? 'Guests uncovered the White Rabbit’s two-bottle distinction.'
        : 'Guests have not yet forced the Rabbit’s two-bottle admission.',
      hostNote:
        'Two-bottle rule: "DRINK ME" is strictly a red herring; the unlabelled bitter-herbs-and-ozone phial restored Alice.',
    },
    {
      id: 'host-classic-6',
      chronologyOrder: 60,
      timeWindow: 'Late Evening → Midnight · Archival Concealment',
      phaseTitle: '6. Four Books Hidden, Six-Word Cipher & Clock Envelope',
      location: 'Reference Shelves & Behind the Clock',
      actualTruth:
        'Recovered and shaken, Alice left her final letter concealed behind the Archive clock, indexed across four volumes unified by TIME (1597 Romeo & Juliet → 1818 Frankenstein → 1865 Alice → 1925 Gatsby). The Archivist opened the case leaving four books and six witnesses for the table to reconstruct.',
      surfaceAppearance:
        'Guests solve Chapters I–IV progressively until decoding LOOK BEHIND THE CLOCK.',
      linkedWitnessIds: [],
      linkedEvidenceIds: [],
      guestVisibility: ch4MessageDeciphered
        ? 'discovered'
        : chapter1BooksRevealed || chapter3Solved
          ? 'partial'
          : 'hidden',
      guestVisibilityNote: ch4MessageDeciphered
        ? 'Clock coordinates deciphered ("LOOK BEHIND THE CLOCK.").'
        : chapter1BooksRevealed
          ? 'Four books identified; cipher still in progress.'
          : 'Early investigation underway.',
    },
    {
      id: 'host-classic-7',
      chronologyOrder: 70,
      timeWindow: 'Post-Midnight · Final Unsealing',
      phaseTitle: '7. Epilogue: Death Real, Return True',
      location: 'Epilogue & Final Register',
      actualTruth:
        state.customTexts?.epilogueResurrectionPublished &&
        state.customTexts?.epilogueResurrectionDetails?.trim()
          ? `Queen of Hearts struck Alice with the silver letter opener; Alice genuinely died and was brought back by the White Rabbit via the herbal-ozone second phial. Custom Host Note Published: ${state.customTexts.epilogueResurrectionDetails.trim()}`
          : 'Alice genuinely died from the Queen of Hearts’s library strike and truly returned to life when the White Rabbit poured the unlabelled herbal-ozone phial. Death’s door opened once, yet opened again.',
      surfaceAppearance:
        'Strictly sealed from guests until Host unseals Alice’s Letter in Chapter IV.',
      linkedWitnessIds: [],
      linkedEvidenceIds: [],
      guestVisibility: ch4LetterUnlocked ? 'discovered' : 'hidden',
      guestVisibilityNote: ch4LetterUnlocked
        ? 'Alice’s Letter & full resurrection truth revealed to guests.'
        : 'Strictly hidden from guests until Epilogue unlock.',
    },
  ];
}
