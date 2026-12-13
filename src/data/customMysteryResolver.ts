import {
  ArchiveProgressState,
  BookClue,
  Chapter2ReportStepKey,
  Chapter3Question,
  Chapter4CodeConfig,
  Chapter4SymbolId,
  EvidenceItem,
  HostStorySetupState,
  LiteraryStoryId,
  ProposedCustomMystery,
  QuizOptionLetter,
  SherlockEvidenceProp,
  SherlockQuizQuestion,
  SherlockWitnessPoolEntry,
  UnknownWorkCard,
  UnknownWorkSymbol,
  WitnessProfile,
} from '../types/archive';
import {
  CHAPTER1_3PLAYER_ENVELOPE_CLUES,
  CHAPTER1_CLUE_WORK_BY_TEXT,
  CHAPTER1_ENVELOPE_CLUES,
  CHAPTER1_REVEAL_VOLUMES,
  CHAPTER1_UNKNOWN_WORKS,
  CHAPTER3_QUESTIONS,
  CHAPTER3_QUESTIONS_IN_FLOW,
  ARCHIVIST_LAST_PAGE_TIME,
  CHAPTER4_BOOK_OPTIONS,
  CHAPTER4_CATALOGUE_RECORDS,
  CHAPTER4_BOOK_OPTIONS as CLASSIC_CH4_BOOK_OPTIONS,
  Chapter4BookOption,
  Chapter4CatalogueRecord,
  DEFAULT_EDITABLE_TEXTS,
  EPILOGUE_FINAL_RECORD,
  EVIDENCE_ITEMS,
  FOUR_STORY_BOOKS,
  WITNESS_PROFILES,
} from './archiveContent';
import {
  CHAPTER1_HOST_ANSWER_KEY,
  CHAPTER2_HOST_DATA,
  CHAPTER2_REPORT_STEPS,
  CHAPTER3_QUIZ_ANSWER_KEY,
  CHAPTER4_HOST_DATA,
  Chapter1AnswerEntry,
  Chapter2HostWitnessData,
  Chapter3AnswerEntry,
  evaluateChapter2ReportAnswer,
  HOST_FULL_SOLUTION,
  matchChapter1BookTitle,
} from './hostKey';
import { findArchiveVolumeById } from './booksLibrary';
import {
  CLASSIC_PRESET_STORY_IDS,
  getStoryCatalogEntry,
} from './storyExpansionCatalog';
import { createDefaultSherlockContent } from './sherlockExpansionData';
import { createDefaultPrideContent } from './prideExpansionData';
import { createDefaultMusketeersContent } from './musketeersExpansionData';
import { createDefaultPeterPanContent } from './peterPanExpansionData';
import { getExpansionWitnessPortraitUrl } from './witnessPortraits';
import {
  buildEightStoryBible,
  buildEightStoryGuestExplanation,
  EightStoryBible,
  getVictimBlueprint,
  STORY_WORLD_LORE,
} from './eightStoryNarrativeEngine';
import { getTableInvestigatorRoster } from '../utils/investigatorImmersion';

export const STORY_VISUAL_SYMBOLS: Record<LiteraryStoryId, UnknownWorkSymbol> = {
  'alice-in-wonderland': 'white-rabbit',
  'the-great-gatsby': 'green-light',
  'romeo-and-juliet': 'red-rose',
  frankenstein: 'creature',
  'sherlock-holmes': 'magnifying-lens',
  'pride-and-prejudice': 'wax-seal',
  'the-three-musketeers': 'fleur-de-lis',
  'peter-pan': 'second-star',
};

const SYMBOL_SLOT_IDS: Chapter4SymbolId[] = ['rose', 'green-light', 'creature', 'rabbit'];
const UNKNOWN_WORK_SLOTS = ['unknown-1', 'unknown-2', 'unknown-3', 'unknown-4'] as const;

const ENVELOPE_META = [
  { id: 'env-1', sheetId: 'sheet-1' as const, sheetImageUrl: '/assets/aistudio/1_a4bf23f8.png', sheetLabel: 'Clue Sheet I · Left Columns', accentColor: '#5F1824' },
  { id: 'env-2', sheetId: 'sheet-1' as const, sheetImageUrl: '/assets/aistudio/1_a4bf23f8.png', sheetLabel: 'Clue Sheet I · Right Columns', accentColor: '#B38A3F' },
  { id: 'env-3', sheetId: 'sheet-2' as const, sheetImageUrl: '/assets/aistudio/2_daf9f28c.png', sheetLabel: 'Clue Sheet II · Left Columns', accentColor: '#B37882' },
  { id: 'env-4', sheetId: 'sheet-2' as const, sheetImageUrl: '/assets/aistudio/2_daf9f28c.png', sheetLabel: 'Clue Sheet II · Right Columns', accentColor: '#C87878' },
  { id: 'env-5', sheetId: 'sheet-3' as const, sheetImageUrl: '/assets/aistudio/3_8a87c5f0.png', sheetLabel: 'Clue Sheet III · Left Columns', accentColor: '#233E30' },
  { id: 'env-6', sheetId: 'sheet-3' as const, sheetImageUrl: '/assets/aistudio/3_8a87c5f0.png', sheetLabel: 'Clue Sheet III · Right Columns', accentColor: '#7B5237' },
];

// Classic book clue lists (6 cards per book, extracted directly from CHAPTER1_ENVELOPE_CLUES)
const CLASSIC_CLUES_BY_STORY: Record<string, string[]> = {
  'alice-in-wonderland': [
    'Time is always running, but never quite where it should be',
    'A drink and a little cake can change size.',
    'A feline friend can disappear almost completely.',
    'A gathering around a table involves endless tea.',
    "A royal has a fondness for demanding people's heads.",
    'The entrance to a world begins with something ordinary.',
  ],
  'the-great-gatsby': [
    'Someone throws extravagant parties.',
    'A distant green light becomes a symbol of something out of reach.',
    'A yellow automobile causes a tragic turning point.',
    'Money and social status hide unhappiness.',
    'Jazz, excess and extravagant lifestyles.',
    'A man builds an entire life around a dream.',
  ],
  frankenstein: [
    'A man creates and then fears what he has made.',
    'A search for the one who gave him existence',
    'A demand for companionship becomes a threat for terrible consequences.',
    'An unusual being learns about humanity.',
    'Sometimes, mortality is the better deal.',
    'His greatest achievement becomes his greatest nightmare.',
  ],
  'romeo-and-juliet': [
    'Two families have a rivalry that has lasted for generations.',
    'A young woman speaks to someone below her window.',
    'Two people fall in love.',
    'A religious figure secretly helps a couple.',
    'A message fails to reach its intended recipient.',
    'A potion is mistaken for something much more final.',
  ],
};

interface StoryTimeProfile {
  bookTitle: string;
  emblem: string;
  introAction: string;
  outroAction: string;
  themeLine: string;
}

const STORY_TIME_PROFILES: Record<LiteraryStoryId, StoryTimeProfile> = {
  'alice-in-wonderland': {
    bookTitle: "Alice's Adventures in Wonderland",
    emblem: 'The White Rabbit',
    introAction:
      'You saw a nervous herald race his pocket-watch while an endless tea table stood frozen at six o’clock.',
    outroAction: 'The Rabbit runs from it.',
    themeLine:
      'Running out of time—a frantic pocket-watch, a tea table trapped at six o’clock, and a final hour overturned into a second beginning.',
  },
  'the-great-gatsby': {
    bookTitle: 'The Great Gatsby',
    emblem: 'The Green Light',
    introAction:
      'You saw a man reach across dark water to rebuild a vanished summer moment that had already passed.',
    outroAction: 'Gatsby reaches back into it.',
    themeLine:
      'Living in the past—knocking an old mantelpiece clock off its shelf while stretching toward a moment that has already gone.',
  },
  'romeo-and-juliet': {
    bookTitle: 'Romeo and Juliet',
    emblem: 'The Rose',
    introAction:
      'You saw lovers destroy themselves because a forty-two-hour potion and a delayed message missed each other by minutes.',
    outroAction: 'Romeo and Juliet are defeated by it.',
    themeLine:
      'Destroyed by haste and mistiming—when forty-two hours, an undelivered letter, and mere minutes at the tomb decide tragedy.',
  },
  frankenstein: {
    bookTitle: 'Frankenstein',
    emblem: 'The Creature',
    introAction:
      'You saw a creator spend the rest of his years chasing across the ice what a single midnight could never undo.',
    outroAction: 'Frankenstein lives inside its consequences.',
    themeLine:
      'Irreversible aftermath—years of memory, frozen pursuit, and the weight of a single fateful hour that cannot be unmade.',
  },
  'sherlock-holmes': {
    bookTitle: 'The Adventures of Sherlock Holmes',
    emblem: 'The Magnifying Lens',
    introAction:
      'You saw a detective measure every alibi to the minute, where bell-ropes, whistles, and ash betray what happened at midnight.',
    outroAction: 'Holmes reconstructs every stolen minute of it.',
    themeLine:
      'Forensic chronology—every carriage departure, candle-drip, and bell-rope dated to the exact instant an alibi breaks.',
  },
  'pride-and-prejudice': {
    bookTitle: 'Pride and Prejudice',
    emblem: 'The Wax Seal',
    introAction:
      'You saw hasty judgments harden in a single evening while true understanding arrived only across delayed letters and changing seasons.',
    outroAction: 'Elizabeth and Darcy learn the patience of it.',
    themeLine:
      'Slowly ripening judgment—first impressions undone only by delayed post, quiet reflection, and the passage of seasons.',
  },
  'the-three-musketeers': {
    bookTitle: 'The Three Musketeers',
    emblem: 'The Fleur-de-Lis',
    introAction:
      'You saw couriers gallop day and night between Paris and London before palace bells could toll betrayal at the royal ball.',
    outroAction: 'The Musketeers outride every hour set against them.',
    themeLine:
      'A race against royal bells—desperate rides across Channel tides to return hidden diamonds before the court clock strikes.',
  },
  'peter-pan': {
    bookTitle: 'Peter Pan and Wendy',
    emblem: 'The Second Star',
    introAction:
      'You saw a boy refuse to grow old while a ticking clock inside a crocodile stalked the shores of Neverland.',
    outroAction: 'Neverland hides inside a ticking shadow of it.',
    themeLine:
      'Suspended childhood versus the ticking crocodile—stopping the nursery clock while open windows wait across the years.',
  },
};

function mixQuizQuestionsWithoutAdjacentStory<
  T extends { bookTitle: string; tier: 'original' | 'level-1' }
>(pool: T[], storyTitlesOrder: string[]): T[] {
  // Keep up to 9 balanced questions per active story (3 level-1 + 6 original) to reach 36 total
  const perBookCap = new Map<string, { level1: T[]; original: T[] }>();
  storyTitlesOrder.forEach((title) => {
    perBookCap.set(title, { level1: [], original: [] });
  });

  pool.forEach((q) => {
    if (!perBookCap.has(q.bookTitle)) {
      perBookCap.set(q.bookTitle, { level1: [], original: [] });
    }
    const bucket = perBookCap.get(q.bookTitle)!;
    if (q.tier === 'level-1') {
      if (bucket.level1.length < 3) bucket.level1.push(q);
    } else if (bucket.original.length < 6) {
      bucket.original.push(q);
    }
  });

  // Top up any bucket below 9 if one book had uneven tier counts
  const selectedPool: T[] = [];
  perBookCap.forEach((bucket) => {
    selectedPool.push(...bucket.level1, ...bucket.original);
  });

  // Build mutable queues per story, separated by tier so we sprinkle ~2 level-1 per round of 6
  const queues = new Map<string, { level1: T[]; original: T[] }>();
  storyTitlesOrder.forEach((title) => {
    const b = perBookCap.get(title) || { level1: [], original: [] };
    queues.set(title, {
      level1: [...b.level1],
      original: [...b.original],
    });
  });

  const totalRemainingFor = (title: string) => {
    const q = queues.get(title);
    return q ? q.level1.length + q.original.length : 0;
  };

  const result: T[] = [];
  const lastSeenAt = new Map<string, number>();
  storyTitlesOrder.forEach((t, idx) => lastSeenAt.set(t, -10 - idx));

  const targetTotal = Math.min(36, selectedPool.length);

  for (let i = 0; i < targetTotal; i++) {
    const prevBook = i > 0 ? result[i - 1].bookTitle : '';
    const preferLevel1 = i % 3 === 0; // Matches Classic pacing: ~2 Level-1 clues in every round of 6

    const candidates = Array.from(queues.keys()).filter((t) => totalRemainingFor(t) > 0);
    if (candidates.length === 0) break;

    const nonAdjacent = candidates.filter((t) => t !== prevBook);
    const eligible = nonAdjacent.length > 0 ? nonAdjacent : candidates;

    // Sort by:
    // 1. Whether the book still has a question of the preferred tier (when any book does)
    // 2. Highest remaining count so no single book gets stranded at the end
    // 3. Least-recently-used book so order stays mixed and unpredictable across rounds
    eligible.sort((a, b) => {
      const qa = queues.get(a)!;
      const qb = queues.get(b)!;
      const aHasPref = preferLevel1 ? qa.level1.length > 0 : qa.original.length > 0;
      const bHasPref = preferLevel1 ? qb.level1.length > 0 : qb.original.length > 0;
      if (aHasPref !== bHasPref) return aHasPref ? -1 : 1;

      const remDiff = totalRemainingFor(b) - totalRemainingFor(a);
      if (remDiff !== 0) return remDiff;

      return (lastSeenAt.get(a) ?? -99) - (lastSeenAt.get(b) ?? -99);
    });

    const chosenTitle = eligible[0];
    const bucket = queues.get(chosenTitle)!;
    const picked =
      preferLevel1 && bucket.level1.length > 0
        ? bucket.level1.shift()!
        : bucket.original.length > 0
          ? bucket.original.shift()!
          : bucket.level1.shift()!;

    result.push(picked);
    lastSeenAt.set(chosenTitle, i);
  }

  return result;
}

const CLASSIC_WITNESS_STORY_MAP: Record<string, LiteraryStoryId> = {
  'romeo-montague': 'romeo-and-juliet',
  'jay-gatsby': 'the-great-gatsby',
  'the-creature': 'frankenstein',
  'daisy-buchanan': 'the-great-gatsby',
  'white-rabbit': 'alice-in-wonderland',
  'mad-hatter': 'alice-in-wonderland',
};

const CLASSIC_EVIDENCE_STORY_MAP: Record<string, LiteraryStoryId> = {
  'golden-key': 'alice-in-wonderland',
  'glass-bottle': 'alice-in-wonderland',
  'sealed-letter': 'romeo-and-juliet',
  'stained-paper': 'romeo-and-juliet',
  'silver-letter-opener': 'the-great-gatsby',
  'torn-manuscript': 'frankenstein',
};

const CLASSIC_BOOK_TITLE_FOR_QUIZ: Record<string, string> = {
  'alice-in-wonderland': "Alice's Adventures in Wonderland",
  'the-great-gatsby': 'The Great Gatsby',
  'romeo-and-juliet': 'Romeo and Juliet',
  frankenstein: 'Frankenstein',
};

type FinalCipherWord = 'LOOK' | 'BEHIND' | 'THE' | 'CLOCK';

const FINAL_CIPHER_WORDS: readonly FinalCipherWord[] = ['LOOK', 'BEHIND', 'THE', 'CLOCK'];

const RULE_FRAGMENTS = {
  every:
    'EVERY COORDINATE PRESERVED IN THE ARCHIVE CONSISTS OF THREE NUMBERS RECOVERED FROM ITS DOSSIER.',
  first:
    'THE FIRST NUMBER DETERMINES THE ARCHIVE PAGE BEARING THE DESIGNATED LEAF.',
  second:
    'THE SECOND NUMBER COUNTS DOWNWARD TO THE NUMBERED LINE UPON THAT PAGE.',
  third:
    'THE THIRD NUMBER NAMES THE WORD POSITION ALONG THAT LINE — LINE NUMBERS DO NOT COUNT.',
} as const;

type RuleFragmentRole = keyof typeof RULE_FRAGMENTS;

const CLASSIC_RULE_ROLE_BY_BOOK: Partial<Record<LiteraryStoryId, RuleFragmentRole>> = {
  'romeo-and-juliet': 'first',
  'the-great-gatsby': 'every',
  frankenstein: 'third',
  'alice-in-wonderland': 'second',
};

const CLASSIC_CIPHER_WORD_BY_BOOK: Partial<Record<LiteraryStoryId, FinalCipherWord>> = {
  'romeo-and-juliet': 'LOOK',
  'the-great-gatsby': 'BEHIND',
  frankenstein: 'THE',
  'alice-in-wonderland': 'CLOCK',
};

interface ExpansionCodexCoordinateBlueprint {
  archivePage: number;
  line: number;
  word: number;
  digitalPage: number;
  digitalLine: number;
  digitalWord: number;
  codexHeading: string;
  locationHint: string;
  insertLines: string[];
  riddles: [
    { prompt: string; expectedAnswer: number; sourceHint: string },
    { prompt: string; expectedAnswer: number; sourceHint: string },
    { prompt: string; expectedAnswer: number; sourceHint: string },
  ];
}

// Verified deterministic coordinates inside BookReaderModal's Reference Codex (62 chars/line, 24 lines/page)
// Each entry also verifies resolveInsertWord(insertLines, line, word) === expectedWord.
const GATSBY_CLOCK_FALLBACK_BLUEPRINT: ExpansionCodexCoordinateBlueprint = {
  archivePage: 104,
  line: 2,
  word: 7,
  digitalPage: 104,
  digitalLine: 3,
  digitalWord: 7,
  codexHeading: 'CHAPTER V — GATSBY & DAISY AT NICK’S COTTAGE',
  locationHint:
    'Open The Great Gatsby in Chapter V where Nick’s old mantelpiece timepiece tilts dangerously as Gatsby leans against it.',
  insertLines: [
    'momentarily at me, and his lips parted with an abortive',
    'attempt at a laugh. Luckily the clock took this moment to tilt',
    'dangerously at the pressure of his head, whereupon he turned',
  ],
  riddles: [
    {
      prompt:
        'Open The Great Gatsby in the Reference Codex at Chapter V, where Gatsby’s nervous elbow knocks against Nick’s mantelpiece timepiece (“Luckily the ... took this moment to tilt”). Which Codex Page holds that moment?',
      expectedAnswer: 104,
      sourceHint: 'Reference Codex Page 104.',
    },
    {
      prompt:
        'Scan the very top lines of Reference Codex Page 104: on which numbered line does “attempt at a laugh. Luckily the ... took this moment to tilt” appear?',
      expectedAnswer: 3,
      sourceHint: 'Reference Codex Page 104, Line 3.',
    },
    {
      prompt:
        'Count across Line 3 on Codex Page 104 from left to right: which word position names the timepiece in the room?',
      expectedAnswer: 7,
      sourceHint: 'Codex Page 104, Line 3, Word 7 → CLOCK.',
    },
  ],
};

const EXPANSION_WORD_CODEX_BLUEPRINTS: Record<
  'sherlock-holmes' | 'pride-and-prejudice' | 'the-three-musketeers' | 'peter-pan',
  Partial<Record<FinalCipherWord, ExpansionCodexCoordinateBlueprint>>
> = {
  'sherlock-holmes': {
    LOOK: {
      archivePage: 12,
      line: 2,
      word: 2,
      digitalPage: 12,
      digitalLine: 13,
      digitalWord: 2,
      codexHeading: 'A SCANDAL IN BOHEMIA — CHAPTER I',
      locationHint:
        'Turn to A Scandal in Bohemia — Chapter I in the Reference Codex where Holmes tells Watson to check his private biographical index.',
      insertLines: [
        'familiar to you.”',
        '“Kindly look her up in my index, Doctor,” murmured Holmes',
        'without opening his eyes. For many years he had adopted a',
      ],
      riddles: [
        {
          prompt:
            'Open Sherlock Holmes in the Reference Codex at “A Scandal in Bohemia — Chapter I”, where Holmes murmurs “Kindly ... her up in my index, Doctor”. Which Codex Page holds that line?',
          expectedAnswer: 12,
          sourceHint: 'Reference Codex Page 12.',
        },
        {
          prompt:
            'Scan down Reference Codex Page 12: on which numbered line does “Kindly ... her up in my index, Doctor, murmured Holmes” appear?',
          expectedAnswer: 13,
          sourceHint: 'Reference Codex Page 12, Line 13.',
        },
        {
          prompt:
            'Count across Line 13 on Codex Page 12: which word position gives the opening command verb?',
          expectedAnswer: 2,
          sourceHint: 'Codex Page 12, Line 13, Word 2 → LOOK.',
        },
      ],
    },
    BEHIND: {
      archivePage: 32,
      line: 2,
      word: 9,
      digitalPage: 32,
      digitalLine: 11,
      digitalWord: 9,
      codexHeading: 'A SCANDAL IN BOHEMIA — CHAPTER II',
      locationHint:
        'Turn to A Scandal in Bohemia — Chapter II in the Reference Codex where Holmes explains where Irene Adler hid the royal photograph.',
      insertLines: [
        'smoke and shouting were enough to shake nerves of steel. She',
        'responded beautifully. The photograph is in a recess behind a',
        'sliding panel just above the right bell-pull. She was there in',
      ],
      riddles: [
        {
          prompt:
            'Open Sherlock Holmes in the Reference Codex at “A Scandal in Bohemia — Chapter II”, where Holmes reveals the photograph is in a recess ... a sliding panel. Which Codex Page holds that confession?',
          expectedAnswer: 32,
          sourceHint: 'Reference Codex Page 32.',
        },
        {
          prompt:
            'Scan down Reference Codex Page 32: on which numbered line does “The photograph is in a recess ... a” appear?',
          expectedAnswer: 11,
          sourceHint: 'Reference Codex Page 32, Line 11.',
        },
        {
          prompt:
            'Count across Line 11 on Codex Page 32: which word position gives the spatial preposition telling where it was concealed?',
          expectedAnswer: 9,
          sourceHint: 'Codex Page 32, Line 11, Word 9 → BEHIND.',
        },
      ],
    },
    THE: {
      archivePage: 1,
      line: 3,
      word: 7,
      digitalPage: 1,
      digitalLine: 3,
      digitalWord: 7,
      codexHeading: 'A SCANDAL IN BOHEMIA — CHAPTER I',
      locationHint:
        'Turn to the very first page of Sherlock Holmes in the Reference Codex where Watson introduces Irene Adler.',
      insertLines: [
        'A Scandal in Bohemia — Chapter I',
        '',
        'To Sherlock Holmes she is always the woman. I have seldom',
        'heard him mention her under any other name. In his eyes',
      ],
      riddles: [
        {
          prompt:
            'Open Sherlock Holmes in the Reference Codex at the famous opening sentence (“To Sherlock Holmes she is always ... woman.”). Which Codex Page begins the casebook?',
          expectedAnswer: 1,
          sourceHint: 'Reference Codex Page 1.',
        },
        {
          prompt:
            'Count down from the heading on Reference Codex Page 1: on which numbered line does “To Sherlock Holmes she is always ... woman.” appear?',
          expectedAnswer: 3,
          sourceHint: 'Reference Codex Page 1, Line 3.',
        },
        {
          prompt:
            'Count across Line 3 on Codex Page 1: which word position holds the definite article right before “woman”?',
          expectedAnswer: 7,
          sourceHint: 'Codex Page 1, Line 3, Word 7 → THE.',
        },
      ],
    },
    CLOCK: {
      archivePage: 180,
      line: 2,
      word: 2,
      digitalPage: 180,
      digitalLine: 18,
      digitalWord: 2,
      codexHeading: 'THE MAN WITH THE TWISTED LIP',
      locationHint:
        'Turn to The Man with the Twisted Lip in the Reference Codex where Watson glances up at the timepiece in his study late at night.',
      insertLines: [
        'about the hour when a man gives his first yawn and glances at',
        'the clock. I sat up in my chair, and my wife laid her',
        'needle-work down in her lap and made a little face of',
      ],
      riddles: [
        {
          prompt:
            'Open Sherlock Holmes in the Reference Codex at “The Man with the Twisted Lip”, where Watson gives his first yawn and glances at the timepiece. Which Codex Page holds that moment?',
          expectedAnswer: 180,
          sourceHint: 'Reference Codex Page 180.',
        },
        {
          prompt:
            'Scan down Reference Codex Page 180: on which numbered line does “the ... I sat up in my chair” begin?',
          expectedAnswer: 18,
          sourceHint: 'Reference Codex Page 180, Line 18.',
        },
        {
          prompt:
            'Count across Line 18 on Codex Page 180: which word position names the object somewhere in this room you must search?',
          expectedAnswer: 2,
          sourceHint: 'Codex Page 180, Line 18, Word 2 → CLOCK.',
        },
      ],
    },
  },
  'pride-and-prejudice': {
    LOOK: {
      archivePage: 23,
      line: 2,
      word: 3,
      digitalPage: 23,
      digitalLine: 4,
      digitalWord: 3,
      codexHeading: 'CHAPTER THREE — JANE GAINS AN ADMIRER',
      locationHint:
        'Turn to Chapter Three — Jane Gains an Admirer in the Reference Codex where Elizabeth notices Darcy watching her across the room.',
      insertLines: [
        'admiration to so great a man, but it seemed even stranger that',
        'he should look at her so, because she knew he disliked her.',
        'She could only suppose that she drew his attention because',
      ],
      riddles: [
        {
          prompt:
            'Open Pride and Prejudice in the Reference Codex at “Chapter Three — Jane Gains an Admirer”, where Elizabeth wonders why Darcy should ... at her so. Which Codex Page holds that passage?',
          expectedAnswer: 23,
          sourceHint: 'Reference Codex Page 23.',
        },
        {
          prompt:
            'Look near the top of Reference Codex Page 23: on which numbered line does “he should ... at her so, because she knew he disliked her.” appear?',
          expectedAnswer: 4,
          sourceHint: 'Reference Codex Page 23, Line 4.',
        },
        {
          prompt:
            'Count across Line 4 on Codex Page 23: which word position gives the opening command verb?',
          expectedAnswer: 3,
          sourceHint: 'Codex Page 23, Line 4, Word 3 → LOOK.',
        },
      ],
    },
    BEHIND: {
      archivePage: 139,
      line: 2,
      word: 5,
      digitalPage: 139,
      digitalLine: 4,
      digitalWord: 5,
      codexHeading: 'CHAPTER TWENTY-THREE — LYDIA AND WICKHAM ARE FOUND',
      locationHint:
        'Turn to Chapter Twenty-Three in the Reference Codex where Jane and Elizabeth walk in the garden at the rear of Longbourn.',
      insertLines: [
        "Two days after Mr Bennet's return, as Jane and Elizabeth were",
        'walking in the garden behind the house, they saw the',
        'housekeeper coming towards them.',
      ],
      riddles: [
        {
          prompt:
            'Open Pride and Prejudice in the Reference Codex at “Chapter Twenty-Three — Lydia and Wickham Are Found”, where Jane and Elizabeth walk in the garden ... the house. Which Codex Page holds that scene?',
          expectedAnswer: 139,
          sourceHint: 'Reference Codex Page 139.',
        },
        {
          prompt:
            'Look near the top of Reference Codex Page 139: on which numbered line does “walking in the garden ... the house, they saw the” appear?',
          expectedAnswer: 4,
          sourceHint: 'Reference Codex Page 139, Line 4.',
        },
        {
          prompt:
            'Count across Line 4 on Codex Page 139: which word position names the spatial preposition?',
          expectedAnswer: 5,
          sourceHint: 'Codex Page 139, Line 4, Word 5 → BEHIND.',
        },
      ],
    },
    THE: {
      archivePage: 1,
      line: 2,
      word: 5,
      digitalPage: 1,
      digitalLine: 5,
      digitalWord: 5,
      codexHeading: 'CHAPTER ONE — THE BENNETS',
      locationHint:
        'Turn to the very first page of Pride and Prejudice in the Reference Codex where Austen introduces the arrival of a single wealthy neighbour.',
      insertLines: [
        'must be in search of a wife. As soon as such a man moves into',
        'a neighbourhood, each of the families that live there will,',
        'without any inquiry as to his own feelings on the subject,',
      ],
      riddles: [
        {
          prompt:
            'Open Pride and Prejudice in the Reference Codex at “Chapter One — The Bennets”, where a single man moves into a neighbourhood. Which Codex Page opens the novel?',
          expectedAnswer: 1,
          sourceHint: 'Reference Codex Page 1.',
        },
        {
          prompt:
            'Scan down Reference Codex Page 1: on which numbered line does “a neighbourhood, each of ... families that live there will,” appear?',
          expectedAnswer: 5,
          sourceHint: 'Reference Codex Page 1, Line 5.',
        },
        {
          prompt:
            'Count across Line 5 on Codex Page 1: which word position holds the definite article right before “families”?',
          expectedAnswer: 5,
          sourceHint: 'Codex Page 1, Line 5, Word 5 → THE.',
        },
      ],
    },
  },
  'the-three-musketeers': {
    LOOK: {
      archivePage: 11,
      line: 2,
      word: 8,
      digitalPage: 11,
      digitalLine: 2,
      digitalWord: 8,
      codexHeading: 'CHAPTER 1 — THE THREE PRESENTS OF D’ARTAGNAN THE ELDER',
      locationHint:
        'Turn to Chapter 1 in the Reference Codex where young D’Artagnan rides from Tarbes toward Meung taking every glance as a challenge.',
      insertLines: [
        'windmills for giants, and sheep for armies; d’Artagnan took',
        'every smile for an insult, and every look as a',
        'provocation—whence it resulted that from Tarbes to Meung his',
      ],
      riddles: [
        {
          prompt:
            'Open The Three Musketeers in the Reference Codex at Chapter 1, where D’Artagnan “took every smile for an insult, and every ... as a provocation”. Which Codex Page holds that line?',
          expectedAnswer: 11,
          sourceHint: 'Reference Codex Page 11.',
        },
        {
          prompt:
            'Look near the top of Reference Codex Page 11: on which numbered line does “every smile for an insult, and every ... as a” appear?',
          expectedAnswer: 2,
          sourceHint: 'Reference Codex Page 11, Line 2.',
        },
        {
          prompt:
            'Count across Line 2 on Codex Page 11: which word position gives the opening command word?',
          expectedAnswer: 8,
          sourceHint: 'Codex Page 11, Line 2, Word 8 → LOOK.',
        },
      ],
    },
    BEHIND: {
      archivePage: 13,
      line: 2,
      word: 10,
      digitalPage: 13,
      digitalLine: 16,
      digitalWord: 10,
      codexHeading: 'CHAPTER 1 — THE THREE PRESENTS OF D’ARTAGNAN THE ELDER',
      locationHint:
        'Turn to Chapter 1 in the Reference Codex where D’Artagnan confronts the stranger laughing from a shutter at Meung.',
      insertLines: [
        'gesture.',
        '‘I say, sir, you sir, who are hiding yourself behind that',
        'shutter—yes, you, sir, tell me what you are laughing at, and',
      ],
      riddles: [
        {
          prompt:
            'Open The Three Musketeers in the Reference Codex at Chapter 1, where D’Artagnan shouts at the man “hiding yourself ... that shutter”. Which Codex Page holds that challenge?',
          expectedAnswer: 13,
          sourceHint: 'Reference Codex Page 13.',
        },
        {
          prompt:
            'Scan down Reference Codex Page 13: on which numbered line does “‘I say, sir, you sir, who are hiding yourself ... that” appear?',
          expectedAnswer: 16,
          sourceHint: 'Reference Codex Page 13, Line 16.',
        },
        {
          prompt:
            'Count across Line 16 on Codex Page 13: which word position gives the spatial preposition?',
          expectedAnswer: 10,
          sourceHint: 'Codex Page 13, Line 16, Word 10 → BEHIND.',
        },
      ],
    },
    THE: {
      archivePage: 1,
      line: 2,
      word: 9,
      digitalPage: 1,
      digitalLine: 4,
      digitalWord: 9,
      codexHeading: 'AUTHOR’S PREFACE',
      locationHint:
        'Turn to the very first page of The Three Musketeers in the Reference Codex where Dumas introduces the heroes of his chronicle.',
      insertLines: [
        'In which it is proved that, notwithstanding their names’',
        'ending in OS and IS, the heroes of the story which we are',
        'about to have the honor to relate to our readers have nothing',
      ],
      riddles: [
        {
          prompt:
            'Open The Three Musketeers in the Reference Codex at the “Author’s Preface” (“the heroes of ... story which we are”). Which Codex Page opens the volume?',
          expectedAnswer: 1,
          sourceHint: 'Reference Codex Page 1.',
        },
        {
          prompt:
            'Look near the top of Reference Codex Page 1: on which numbered line does “ending in OS and IS, the heroes of ... story which we are” appear?',
          expectedAnswer: 4,
          sourceHint: 'Reference Codex Page 1, Line 4.',
        },
        {
          prompt:
            'Count across Line 4 on Codex Page 1: which word position holds the definite article right before “story”?',
          expectedAnswer: 9,
          sourceHint: 'Codex Page 1, Line 4, Word 9 → THE.',
        },
      ],
    },
    CLOCK: {
      archivePage: 182,
      line: 2,
      word: 3,
      digitalPage: 182,
      digitalLine: 9,
      digitalWord: 3,
      codexHeading: 'CHAPTER 10 — A MOUSETRAP IN THE SEVENTEENTH CENTURY',
      locationHint:
        'Turn to Chapter 10 in the Reference Codex where D’Artagnan secretly turns back M. de Treville’s timepiece.',
      insertLines: [
        '‘Twenty-five minutes past nine!’ cried M. de Treville, looking',
        'at the clock; ‘why, that’s impossible!’',
        '‘Look, rather, monsieur,’ said d’Artagnan, ‘the clock shows',
      ],
      riddles: [
        {
          prompt:
            'Open The Three Musketeers in the Reference Codex at “Chapter 10 — A Mousetrap In The Seventeenth Century”, where M. de Treville cries “Twenty-five minutes past nine!”. Which Codex Page holds that trick?',
          expectedAnswer: 182,
          sourceHint: 'Reference Codex Page 182.',
        },
        {
          prompt:
            'Scan down Reference Codex Page 182: on which numbered line does “at the ...; ‘why, that’s impossible!’” appear?',
          expectedAnswer: 9,
          sourceHint: 'Reference Codex Page 182, Line 9.',
        },
        {
          prompt:
            'Count across Line 9 on Codex Page 182: which word position names the object somewhere in this room you must search?',
          expectedAnswer: 3,
          sourceHint: 'Codex Page 182, Line 9, Word 3 → CLOCK.',
        },
      ],
    },
  },
  'peter-pan': {
    LOOK: {
      archivePage: 12,
      line: 2,
      word: 4,
      digitalPage: 12,
      digitalLine: 2,
      digitalWord: 4,
      codexHeading: 'CHAPTER I — PETER BREAKS THROUGH',
      locationHint:
        'Turn to Chapter I in the Reference Codex where Mrs. Darling sleeps by the nursery fire with the children scattered around the room.',
      insertLines: [
        "Mrs. Darling's lap. Then her head nodded, oh, so gracefully.",
        'She was asleep. Look at the four of them, Wendy and Michael',
        'over there, John here, and Mrs. Darling by the fire. There',
      ],
      riddles: [
        {
          prompt:
            'Open Peter Pan and Wendy in the Reference Codex at “Chapter I — Peter Breaks Through”, where Mrs. Darling nods off and the narrator bids you view the four in the nursery. Which Codex Page holds that moment?',
          expectedAnswer: 12,
          sourceHint: 'Reference Codex Page 12.',
        },
        {
          prompt:
            'Look at the top of Reference Codex Page 12: on which numbered line does “She was asleep. ... at the four of them” appear?',
          expectedAnswer: 2,
          sourceHint: 'Reference Codex Page 12, Line 2.',
        },
        {
          prompt:
            'Count across Line 2 on Codex Page 12: which word position gives the opening command verb?',
          expectedAnswer: 4,
          sourceHint: 'Codex Page 12, Line 2, Word 4 → LOOK.',
        },
      ],
    },
    BEHIND: {
      archivePage: 37,
      line: 2,
      word: 8,
      digitalPage: 37,
      digitalLine: 14,
      digitalWord: 8,
      codexHeading: 'CHAPTER III — COME AWAY, COME AWAY!',
      locationHint:
        'Turn to Chapter III in the Reference Codex where the Darling children watch artfully from concealment by the nursery window.',
      insertLines: [
        'its three wicked inmates breathing angelically as they slept.',
        'They were really doing it artfully from behind the window',
        'curtains.',
      ],
      riddles: [
        {
          prompt:
            'Open Peter Pan and Wendy in the Reference Codex at “Chapter III — Come Away, Come Away!”, where the children hide “artfully from ... the window curtains”. Which Codex Page holds that scene?',
          expectedAnswer: 37,
          sourceHint: 'Reference Codex Page 37.',
        },
        {
          prompt:
            'Scan down Reference Codex Page 37: on which numbered line does “They were really doing it artfully from ... the window” appear?',
          expectedAnswer: 14,
          sourceHint: 'Reference Codex Page 37, Line 14.',
        },
        {
          prompt:
            'Count across Line 14 on Codex Page 37: which word position gives the spatial preposition?',
          expectedAnswer: 8,
          sourceHint: 'Codex Page 37, Line 14, Word 8 → BEHIND.',
        },
      ],
    },
    THE: {
      archivePage: 1,
      line: 2,
      word: 3,
      digitalPage: 1,
      digitalLine: 12,
      digitalWord: 3,
      codexHeading: 'CHAPTER I — PETER BREAKS THROUGH',
      locationHint:
        'Turn to the very first page of Peter Pan and Wendy in the Reference Codex where Barrie writes that two is the beginning of the end.',
      insertLines: [
        'she must grow up. You always know after you are two.',
        'Two is the beginning of the end. Of course they lived at 14,',
        'and until Wendy came her mother was the chief one. She was a',
      ],
      riddles: [
        {
          prompt:
            'Open Peter Pan and Wendy in the Reference Codex at “Chapter I — Peter Breaks Through”, where “Two is ... beginning of the end”. Which Codex Page opens the novel?',
          expectedAnswer: 1,
          sourceHint: 'Reference Codex Page 1.',
        },
        {
          prompt:
            'Scan down Reference Codex Page 1: on which numbered line does “Two is ... beginning of the end. Of course they lived at 14,” appear?',
          expectedAnswer: 12,
          sourceHint: 'Reference Codex Page 1, Line 12.',
        },
        {
          prompt:
            'Count across Line 12 on Codex Page 1: which word position holds the definite article right before “beginning”?',
          expectedAnswer: 3,
          sourceHint: 'Codex Page 1, Line 12, Word 3 → THE.',
        },
      ],
    },
    CLOCK: {
      archivePage: 112,
      line: 2,
      word: 10,
      digitalPage: 112,
      digitalLine: 16,
      digitalWord: 10,
      codexHeading: 'CHAPTER X — THE HAPPY HOME',
      locationHint:
        'Turn to Chapter X in the Reference Codex where the Lost Boys tell time on Neverland by listening for the crocodile.',
      insertLines: [
        'the time. The way you got the time on the island was to find',
        'the crocodile, and then stay near him till the clock struck.',
        'This meal happened to be a make-believe tea, and they sat',
      ],
      riddles: [
        {
          prompt:
            'Open Peter Pan and Wendy in the Reference Codex at “Chapter X — The Happy Home”, where you stay near the crocodile until its swallowed timepiece strikes. Which Codex Page holds that passage?',
          expectedAnswer: 112,
          sourceHint: 'Reference Codex Page 112.',
        },
        {
          prompt:
            'Scan down Reference Codex Page 112: on which numbered line does “the crocodile, and then stay near him till the ... struck.” appear?',
          expectedAnswer: 16,
          sourceHint: 'Reference Codex Page 112, Line 16.',
        },
        {
          prompt:
            'Count across Line 16 on Codex Page 112: which word position names the object somewhere in this room you must search?',
          expectedAnswer: 10,
          sourceHint: 'Codex Page 112, Line 16, Word 10 → CLOCK.',
        },
      ],
    },
  },
};

function assignQuartetCipherWords(
  selectedIds: LiteraryStoryId[]
): Record<LiteraryStoryId, FinalCipherWord> {
  const assigned = {} as Record<LiteraryStoryId, FinalCipherWord>;
  const hasAllThreeNonClockClassics =
    selectedIds.includes('romeo-and-juliet') &&
    selectedIds.includes('the-great-gatsby') &&
    selectedIds.includes('frankenstein') &&
    selectedIds.includes('pride-and-prejudice');

  if (hasAllThreeNonClockClassics) {
    assigned['romeo-and-juliet'] = 'LOOK';
    assigned['pride-and-prejudice'] = 'BEHIND';
    assigned.frankenstein = 'THE';
    assigned['the-great-gatsby'] = 'CLOCK';
    return assigned;
  }

  const usedWords = new Set<FinalCipherWord>();
  selectedIds.forEach((id) => {
    const native = CLASSIC_CIPHER_WORD_BY_BOOK[id];
    if (native) {
      assigned[id] = native;
      usedWords.add(native);
    }
  });

  const remainingWords = FINAL_CIPHER_WORDS.filter((w) => !usedWords.has(w));
  const remainingStories = selectedIds
    .filter((id) => !assigned[id])
    .sort((a, b) => {
      // Pride and Prejudice does not contain standalone "CLOCK", so assign it first from non-CLOCK words
      if (a === 'pride-and-prejudice') return -1;
      if (b === 'pride-and-prejudice') return 1;
      return 0;
    });

  remainingStories.forEach((id) => {
    const preferredIdx =
      id === 'pride-and-prejudice'
        ? remainingWords.findIndex((w) => w !== 'CLOCK')
        : 0;
    const pickIdx = preferredIdx >= 0 ? preferredIdx : 0;
    const [word] = remainingWords.splice(pickIdx, 1);
    assigned[id] = word || 'LOOK';
  });

  return assigned;
}

export function isClassicPresetActive(setup?: HostStorySetupState): boolean {
  if (!setup) return true;
  if (setup.mode === 'classic-preset' || setup.status === 'preset-active') return true;
  if (setup.status !== 'activated') return true;
  if (setup.classicCustomCourse) return false;
  const ids = setup.selectedStoryIds || [];
  const isExactClassicIds =
    ids.length === 4 && CLASSIC_PRESET_STORY_IDS.every((id) => ids.includes(id));
  if (
    isExactClassicIds &&
    setup.selectedVictimStoryId === 'alice-in-wonderland' &&
    setup.selectedVictimId === 'alice' &&
    !setup.selectedMysteryThemeId &&
    !setup.proposedMystery &&
    (!setup.selectedWitnessIds ||
      setup.selectedWitnessIds.length === 0 ||
      setup.selectedWitnessIds.every((id) => WITNESS_PROFILES.some((w) => w.id === id)))
  ) {
    return true;
  }
  return false;
}

export function matchEightStoryTitle(
  rawInput: string,
  allowedBookIds?: LiteraryStoryId[]
): string | null {
  const normalized = rawInput
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/\bby\s+.+$/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return null;

  const aliases: Array<{ id: LiteraryStoryId; canonical: string; patterns: string[] }> = [
    {
      id: 'alice-in-wonderland',
      canonical: "Alice's Adventures in Wonderland",
      patterns: [
        'alices adventures in wonderland',
        'alice s adventures in wonderland',
        'alice in wonderland',
        'alice adventures in wonderland',
        'alice s adventures',
        'alices adventures',
        'alice',
      ],
    },
    {
      id: 'the-great-gatsby',
      canonical: 'The Great Gatsby',
      patterns: ['the great gatsby', 'great gatsby', 'gatsby'],
    },
    {
      id: 'romeo-and-juliet',
      canonical: 'Romeo and Juliet',
      patterns: ['romeo and juliet', 'romeo juliet'],
    },
    {
      id: 'frankenstein',
      canonical: 'Frankenstein',
      patterns: ['frankenstein', 'frankenstein or the modern prometheus', 'modern prometheus'],
    },
    {
      id: 'sherlock-holmes',
      canonical: 'Sherlock Holmes',
      patterns: [
        'sherlock holmes',
        'the adventures of sherlock holmes',
        'adventures of sherlock holmes',
        'sherlock',
      ],
    },
    {
      id: 'pride-and-prejudice',
      canonical: 'Pride and Prejudice',
      patterns: ['pride and prejudice', 'pride prejudice'],
    },
    {
      id: 'the-three-musketeers',
      canonical: 'The Three Musketeers',
      patterns: ['the three musketeers', 'three musketeers', 'musketeers'],
    },
    {
      id: 'peter-pan',
      canonical: 'Peter Pan and Wendy',
      patterns: ['peter pan and wendy', 'peter pan', 'peter and wendy'],
    },
  ];

  for (const entry of aliases) {
    if (allowedBookIds && !allowedBookIds.includes(entry.id)) continue;
    if (entry.patterns.includes(normalized)) {
      return entry.canonical;
    }
  }
  return null;
}

function getExpansionStoryData(setup: HostStorySetupState | undefined, storyId: LiteraryStoryId) {
  switch (storyId) {
    case 'sherlock-holmes':
      return setup?.sherlockContent || createDefaultSherlockContent();
    case 'pride-and-prejudice':
      return setup?.prideContent || createDefaultPrideContent();
    case 'the-three-musketeers':
      return setup?.musketeersContent || createDefaultMusketeersContent();
    case 'peter-pan':
      return setup?.peterPanContent || createDefaultPeterPanContent();
    default:
      return null;
  }
}

const CLASSIC_EXTRA_WITNESSES: Array<{
  storyId: LiteraryStoryId;
  entry: SherlockWitnessPoolEntry;
}> = [
  {
    storyId: 'alice-in-wonderland',
    entry: {
      id: 'alice-liddell',
      name: 'Alice Liddell',
      origin: "Alice's Adventures in Wonderland",
      traits: 'curious, observant, sharp-tongued when contradictions arise',
      loyaltyPerspective: 'Notices size changes, mislabeled bottles & broken clocks',
      statement:
        'Everything in this room seemed ordinary until someone stopped the mantelpiece clock and swapped the labels on the table.',
      secret:
        'I tasted only a drop from the bottle labeled DRINK ME before someone snatched it out of sight.',
      questionA: 'Did you notice anyone handling the golden key or bottle before the lights dimmed?',
      answerA:
        'Someone hurried toward the small corridor door with a tiny key glinting against their cuff, muttering that we were already too late.',
      questionB: 'Why did you refuse to sit beside the tea service?',
      answerB:
        'Because the hands on their watch never moved—yet someone swore they heard a bell strike midnight.',
      investigativeSignificance:
        'Establishes the difference between Wonderland logic and deliberate stagecraft inside the Archive.',
      characterGuide: [
        'Polite, sharp-eyed, and unimpressed by theatrical excuses.',
        'Points guests toward physical labels and time discrepancies.',
      ],
    },
  },
  {
    storyId: 'alice-in-wonderland',
    entry: {
      id: 'queen-of-hearts',
      name: 'The Queen of Hearts',
      origin: "Alice's Adventures in Wonderland",
      traits: 'imperious, theatrical, quick to accuse others of treason',
      loyaltyPerspective: 'Demands order while hiding painted-over evidence',
      statement:
        'Every person at this table owes an explanation, and none of them should dare pretend a painted rose was my doing.',
      secret:
        'I ordered the cards inspected precisely because someone forged my seal onto the Archive letter.',
      questionA: 'Why were you examining the roses and correspondence so angrily?',
      answerA:
        'White roses painted crimson are clumsy enough—but someone used the very same red wax to silence a witness.',
      questionB: 'Who stood closest to the victim before the Archive sealed?',
      answerB:
        'Half the court was bowing and the other half was watching the pocket watch—perfect cover for a coward.',
      investigativeSignificance:
        'Connects colour-alteration, royal authority, and misdirected suspicion across volumes.',
      characterGuide: [
        'Commanding, dramatic, and dismissive of hesitation.',
        'Blames underlings quickly, which betrays her awareness of a forged seal.',
      ],
    },
  },
  {
    storyId: 'the-great-gatsby',
    entry: {
      id: 'nick-carraway',
      name: 'Nick Carraway',
      origin: 'The Great Gatsby',
      traits: 'quiet observer, reserved, reluctant chronicler of West Egg',
      loyaltyPerspective: 'Remembers the exact guests, green light & tilted clock',
      statement:
        'I stood near the edge of the lawn watching the green light across the bay; everyone inside claimed not to notice who slipped out by the study window.',
      secret:
        'I saw the silver letter opener resting beside the mantelpiece clock before anyone admitted the seal had been cut.',
      questionA: 'Who arrived unannounced during the gathering?',
      answerA:
        'Someone who insisted on speaking privately behind closed doors—and left before the music stopped.',
      questionB: 'What seemed out of place near the clock?',
      answerB:
        'The mantelpiece clock tilted when someone leaned hurriedly against it, as if checking what was tucked behind the casing.',
      investigativeSignificance:
        'Provides reliable timeline anchors and links the West Egg gathering to the hidden clock message.',
      characterGuide: [
        'Calm, understated, and careful with phrasing.',
        'Answers factually while withholding his personal judgment until pressed.',
      ],
    },
  },
  {
    storyId: 'romeo-and-juliet',
    entry: {
      id: 'juliet-capulet',
      name: 'Juliet Capulet',
      origin: 'Romeo and Juliet',
      traits: 'resolute, perceptive, caught between secrecy and loyalty',
      loyaltyPerspective: 'Understands sleeping draughts vs fatal poison & delayed letters',
      statement:
        'A phial that mimics death looks identical to poison to anyone who reads only the surface of the scene.',
      secret:
        'I never trusted the messenger sent to Verona; someone paid to delay the warning until morning.',
      questionA: 'How can anyone tell a sleeping draught from real poison?',
      answerA:
        'By who brought the phial, what note accompanied it, and whether the bloodstain belonged to the scene at all.',
      questionB: 'Why did the letter never reach its intended reader?',
      answerB:
        'Because someone intercepted the courier before dawn and substituted their own instructions.',
      investigativeSignificance:
        'Clarifies the theme of apparent death versus genuine harm and missing correspondence.',
      characterGuide: [
        'Earnest, composed, and quietly fierce when defending truth.',
        'Draws guests to examine letters and apothecary phials carefully.',
      ],
    },
  },
  {
    storyId: 'romeo-and-juliet',
    entry: {
      id: 'friar-laurence',
      name: 'Friar Laurence',
      origin: 'Romeo and Juliet',
      traits: 'learned herbalist, cautious, burdened by unintended consequences',
      loyaltyPerspective: 'Knows botanical mixtures, sealed letters & vault timelines',
      statement:
        'Herbs and distilled draughts can suspend breath for two-and-forty hours, yet I swear no mixture of mine was meant to end a life.',
      secret:
        'One bottle was taken from my cell without my blessing—and replaced with a different seal.',
      questionA: 'Could someone else have used your preparation?',
      answerA:
        'Yes. A person who knew the cell door was unbolted could carry away a phial and leave an ordinary glass bottle in its stead.',
      questionB: 'What happened to your dispatched warning letter?',
      answerB:
        'Brother John was detained, and the packet was returned with its corner darkened by soot and spilled ink.',
      investigativeSignificance:
        'Links botanical phials, delayed dispatches, and tampered seals.',
      characterGuide: [
        'Measured, apologetic, and deeply worried about secret plots.',
        'Never denies making a draught, but insists another hand altered the plan.',
      ],
    },
  },
  {
    storyId: 'frankenstein',
    entry: {
      id: 'victor-frankenstein',
      name: 'Victor Frankenstein',
      origin: 'Frankenstein',
      traits: 'haunted, brilliant, evasive about his laboratory notes',
      loyaltyPerspective: 'Guards torn manuscript pages & fears his own creation',
      statement:
        'If pages from my laboratory journal were found torn beside the body, someone dragged my work out of Geneva to stage a distraction.',
      secret:
        'I burned half of my notes in the hearth; whoever possesses the remaining leaf stole it before the fire caught.',
      questionA: 'What was written on the missing manuscript leaf?',
      answerA:
        'Observations on animating lifeless clay—and a warning never to repeat the experiment.',
      questionB: 'Who had access to your study after midnight?',
      answerB:
        'Only someone bold enough to cross the threshold while everyone else was occupied by the storm.',
      investigativeSignificance:
        'Ties scientific hubris, torn manuscripts, and unnatural revival directly to the crime.',
      characterGuide: [
        'High-strung, defensive, and haunted by guilt.',
        'Speaks in urgent warnings about unchecked ambition.',
      ],
    },
  },
];

export function getAllAvailableWitnessesForStories(
  setup: HostStorySetupState | undefined,
  selectedStoryIds: LiteraryStoryId[]
): Array<{
  witness: WitnessProfile;
  hostData: Chapter2HostWitnessData;
  storyId: LiteraryStoryId;
  loyaltyPerspective: string;
}> {
  const results: Array<{
    witness: WitnessProfile;
    hostData: Chapter2HostWitnessData;
    storyId: LiteraryStoryId;
    loyaltyPerspective: string;
  }> = [];

  for (const w of WITNESS_PROFILES) {
    const src = CLASSIC_WITNESS_STORY_MAP[w.id];
    if (src && selectedStoryIds.includes(src)) {
      const hostInfo = CHAPTER2_HOST_DATA[w.id];
      results.push({
        witness: w,
        hostData: hostInfo,
        storyId: src,
        loyaltyPerspective: 'Classic Quartet Witness',
      });
    }
  }

  for (const extra of CLASSIC_EXTRA_WITNESSES) {
    if (!selectedStoryIds.includes(extra.storyId)) continue;
    const cat = getStoryCatalogEntry(extra.storyId);
    const w = extra.entry;
    results.push({
      witness: {
        id: w.id,
        numberLabel: 'WITNESS',
        name: w.name,
        origin: cat.title,
        portraitUrl: getExpansionWitnessPortraitUrl(w.id, w.name),
        statement: w.statement,
        questionA: w.questionA,
        questionB: w.questionB,
      },
      hostData: {
        witnessId: w.id,
        name: w.name,
        origin: cat.title,
        answerA: w.answerA,
        answerB: w.answerB,
        secret: w.secret,
        investigativeSignificance: w.investigativeSignificance,
        characterGuide: w.characterGuide,
        fallbackLine: w.answerA,
      },
      storyId: extra.storyId,
      loyaltyPerspective: w.loyaltyPerspective,
    });
  }

  for (const sid of selectedStoryIds) {
    const exp = getExpansionStoryData(setup, sid);
    if (!exp) continue;
    const cat = getStoryCatalogEntry(sid);
    exp.witnesses.forEach((w: SherlockWitnessPoolEntry) => {
      results.push({
        witness: {
          id: w.id,
          numberLabel: 'WITNESS',
          name: w.name,
          origin: cat.title,
          portraitUrl: getExpansionWitnessPortraitUrl(w.id, w.name),
          statement: w.statement,
          questionA: w.questionA,
          questionB: w.questionB,
        },
        hostData: {
          witnessId: w.id,
          name: w.name,
          origin: cat.title,
          answerA: w.answerA,
          answerB: w.answerB,
          secret: w.secret,
          investigativeSignificance: w.investigativeSignificance,
          characterGuide: w.characterGuide,
          fallbackLine: w.answerA,
        },
        storyId: sid,
        loyaltyPerspective: w.loyaltyPerspective,
      });
    });
  }

  return results;
}

const CLASSIC_MYSTERY_THEMES: Array<{
  id: string;
  title: string;
  description: string;
  sourceLabel: string;
}> = [
  {
    id: 'classic-crossed-threshold',
    title: 'Apparent Finality & A Hidden Threshold',
    description:
      'Conflicting testimonies, forged or delayed messages, and a strange vessel leave open who struck first and how the threshold between appearance and truth was crossed.',
    sourceLabel: 'Classic Literary Quartet',
  },
  {
    id: 'classic-hubris-creation',
    title: 'Hubris, Creation & Concealed Ambition',
    description:
      'From torn laboratory notebooks to impossible West Egg dreams, reckless ambition turns deadly when a buried secret threatens a witness’s reputation.',
    sourceLabel: 'Classic Literary Quartet',
  },
  {
    id: 'classic-feud-courier',
    title: 'Feud, Intercepted Letters & Delayed Warning',
    description:
      'A missing courier, a misdirected dispatch, and rival loyalties turn an archival gathering into a calculated trap.',
    sourceLabel: 'Classic Literary Quartet',
  },
  {
    id: 'classic-time-deception',
    title: 'Suspended Time & Unreliable Alibis',
    description:
      'When stopped pocket watches, perpetual tea-time, and dark dock lights collide across four literary shelves, only physical clues reveal who lied.',
    sourceLabel: 'Classic Literary Quartet',
  },
];

export function getAllAvailableThemesForStories(
  setup: HostStorySetupState | undefined,
  selectedStoryIds: LiteraryStoryId[]
): Array<{ id: string; title: string; description: string; sourceLabel: string }> {
  const themes: Array<{ id: string; title: string; description: string; sourceLabel: string }> = [];

  for (const sid of selectedStoryIds) {
    const exp = getExpansionStoryData(setup, sid);
    const cat = getStoryCatalogEntry(sid);
    if (exp) {
      exp.mysteryThemes.forEach((t) => {
        themes.push({
          id: t.id,
          title: t.title,
          description: t.description,
          sourceLabel: cat.title,
        });
      });
    }
  }

  const hasClassicStory = selectedStoryIds.some((sid) =>
    CLASSIC_PRESET_STORY_IDS.includes(sid as (typeof CLASSIC_PRESET_STORY_IDS)[number])
  );
  if (hasClassicStory || themes.length === 0) {
    CLASSIC_MYSTERY_THEMES.forEach((t) => {
      themes.push(t);
    });
  }

  return themes;
}

export function buildDefaultProposedMystery(setup: HostStorySetupState): ProposedCustomMystery {
  const selectedIds = (
    setup.selectedStoryIds?.length === 4 ? setup.selectedStoryIds : CLASSIC_PRESET_STORY_IDS
  ) as LiteraryStoryId[];

  const victimEntry = setup.selectedVictimStoryId
    ? getStoryCatalogEntry(setup.selectedVictimStoryId)
    : getStoryCatalogEntry(selectedIds[0]);
  const victimSlot =
    victimEntry.victimSlots.find((v) => v.id === setup.selectedVictimId) ||
    victimEntry.victimSlots[0];
  const victimName = setup.selectedVictimName || victimSlot?.label || 'The Victim';

  const availableThemes = getAllAvailableThemesForStories(setup, selectedIds);
  const chosenTheme =
    availableThemes.find((t) => t.id === setup.selectedMysteryThemeId) || availableThemes[0];

  const pool = getAllAvailableWitnessesForStories(setup, selectedIds);
  const chosenWitnessIds =
    setup.selectedWitnessIds && setup.selectedWitnessIds.length === 6
      ? setup.selectedWitnessIds
      : pool.slice(0, 6).map((p) => p.witness.id);
  const chosenWitnessNames = chosenWitnessIds
    .map((id) => pool.find((p) => p.witness.id === id)?.witness.name)
    .filter((n): n is string => Boolean(n));

  const finalCipherSentence = 'LOOK BEHIND THE CLOCK.';
  const victimFirstUpper =
    victimName.split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '') || 'SILENT';
  const sixWordSentence = `WHO SILENCED ${victimFirstUpper} BEHIND CLOSED DOORS`;

  const bookTitlesList = selectedIds.map((id) => getStoryCatalogEntry(id).title).join(', ');
  const chosenWitnessEntries = chosenWitnessIds
    .map((id) => pool.find((p) => p.witness.id === id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  const witnessListText =
    chosenWitnessEntries.length > 0
      ? chosenWitnessEntries.map((w) => w.witness.name).join(', ')
      : 'six key witnesses from the selected volumes';
  const chamberListText = selectedIds
    .map((id) => STORY_WORLD_LORE[id].chamberName)
    .join(', ');
  const victimLore = STORY_WORLD_LORE[victimEntry.id];
  const victimBp = getVictimBlueprint(victimEntry.id, victimSlot?.id, victimName, chosenTheme.title);
  const culpritSame = victimBp.culpritName.toLowerCase().includes(victimName.toLowerCase());
  const effectiveCulprit = culpritSame ? victimBp.alternateExternalCulprit : victimBp.culpritName;

  const pickedExhibits: EvidenceItem[] = [];
  selectedIds.forEach((sid) => {
    const exp = getExpansionStoryData(setup, sid);
    if (exp) {
      exp.evidenceProps
        .filter((p) => p.includedAsOptionalProp)
        .slice(0, 2)
        .forEach((p) => {
          if (pickedExhibits.length < 6) {
            pickedExhibits.push({
              id: p.id,
              numberLabel: `EXHIBIT 0${pickedExhibits.length + 1}`,
              title: p.title,
              description: `${p.description} (${p.forensicNote})`,
            });
          }
        });
    } else {
      EVIDENCE_ITEMS.filter((ev) => CLASSIC_EVIDENCE_STORY_MAP[ev.id] === sid)
        .slice(0, 2)
        .forEach((ev) => {
          if (pickedExhibits.length < 6) {
            pickedExhibits.push({
              ...ev,
              numberLabel: `EXHIBIT 0${pickedExhibits.length + 1}`,
            });
          }
        });
    }
  });

  const synthesized = buildEightStoryGuestExplanation({
    selectedStoryIds: selectedIds,
    victimStoryId: victimEntry.id,
    victimId: victimSlot?.id,
    victimName,
    victimRoleNote: victimSlot?.roleNote,
    themeTitle: chosenTheme.title,
    themeDescription: chosenTheme.description,
    witnesses: chosenWitnessEntries.map((e, i) => ({
      ...e.witness,
      numberLabel: `WITNESS 0${i + 1}`,
    })),
    chapter2HostData: Object.fromEntries(
      chosenWitnessEntries.map((e) => [e.witness.id, e.hostData])
    ),
    evidence: pickedExhibits,
    chapter4DefaultCodeCards: CHAPTER4_HOST_DATA.defaultCodeCards as Record<
      Chapter4SymbolId,
      Chapter4CodeConfig & { symbolOverride?: UnknownWorkSymbol }
    >,
    chapter4FinalMessageTarget: finalCipherSentence,
    sixWordSentence,
  });

  return {
    title: `THE CASE OF ${victimName.toUpperCase()}`,
    themeTitle: chosenTheme.title,
    themeDescription: chosenTheme.description,
    prologueTitle: 'CONFIDENTIAL INCIDENT REPORT',
    prologueBody: `To those seated for the investigation,

A grave incident has occurred inside the private literary archive tonight.

Somewhere between ${chamberListText}, evidence of genuine foul play has been discovered. One figure tied to these shelves has been struck down—victim of ${effectiveCulprit.includes('agent') ? 'a calculated ambush' : 'deliberate foul play'}—yet both the victim’s name and the culprit’s identity remain strictly withheld while contradictory rumours circulate.

Four literary works were found disturbed upon the shelves (${bookTitlesList}).

Six physical exhibits connected to those chambers have been recovered for your inspection, and six witnesses (${witnessListText}) have signed sworn depositions—each protecting pride, loyalty, debts, or alibis behind partial truth.

You have been summoned—not as spectators, but as investigators. Examine every exhibit, challenge every alibi, and reconstruct what unfolded in ${victimLore.chamberName} before the Archive closes.

Yours faithfully,

THE ARCHIVIST
Keeper of the Private Collection`,
    sixWordSentence,
    finalCipherSentence,
    victimLetterTitle: synthesized.victimLetterTitle,
    victimLetterBody: synthesized.victimLetterBody,
    mysteryExplanationTitle: synthesized.title,
    mysteryExplanationParagraphs: synthesized.paragraphs,
    hostClosingSpeechParagraphs: synthesized.hostClosingSpeechParagraphs,
  };
}

export interface ResolvedReportStepMeta {
  key: Chapter2ReportStepKey;
  number: number;
  question: string;
  placeholder: string;
  preparedHint: string;
}

export interface ResolvedTimeLastPage {
  eyebrow: string;
  title: string;
  introLines: readonly string[];
  secretWord: string;
  outroLines: readonly string[];
  closingPrompt: string;
  closingReveal: string;
  brandTitle: string;
  brandTagline: string;
  fourBooksReflection: ReadonlyArray<{
    bookTitle: string;
    emblem: string;
    themeLine: string;
  }>;
}

export interface ResolvedArchiveMystery {
  isClassicPreset: boolean;
  selectedStoryIds: LiteraryStoryId[];
  victimStoryId: LiteraryStoryId;
  victimName: string;
  victimRoleNote: string;
  prologueTitle: string;
  prologueBody: string;
  unknownWorks: UnknownWorkCard[];
  revealVolumes: Array<{
    id: string;
    title: string;
    author: string;
    year: string;
    symbol: UnknownWorkSymbol;
    symbolTitle: string;
    bindingColor: string;
    editionNote: string;
    coverUrl: string;
  }>;
  chapter1AnswerKey: Chapter1AnswerEntry[];
  chapter1EnvelopeClues: typeof CHAPTER1_ENVELOPE_CLUES;
  chapter1ThreePlayerEnvelopes: typeof CHAPTER1_3PLAYER_ENVELOPE_CLUES;
  chapter1ClueWorkByText: Record<string, 'alice' | 'gatsby' | 'frankenstein' | 'romeo'>;
  matchChapter1Title: (rawInput: string) => string | null;
  witnesses: WitnessProfile[];
  chapter2HostData: Record<string, Chapter2HostWitnessData>;
  evidence: EvidenceItem[];
  reportStepMeta: ResolvedReportStepMeta[];
  evaluateChapter2Report: (
    stepKey: Chapter2ReportStepKey,
    rawText: string,
    selectedEvidenceIds: string[]
  ) => boolean;
  quizQuestions: Chapter3Question[];
  quizAnswerKey: Record<number, Chapter3AnswerEntry>;
  sixWordDefaultWords: string[];
  sixWordDefaultSentence: string;
  chapter4CatalogueRecords: Array<Chapter4CatalogueRecord & { symbolOverride?: UnknownWorkSymbol }>;
  chapter4BookOptions: Chapter4BookOption[];
  chapter4CatalogueKey: Record<Chapter4SymbolId, string>;
  chapter4ChronologyOrderBookIds: string[];
  chapter4RuleOrderSymbols: Chapter4SymbolId[];
  chapter4FinalTargetSymbolOrder: Chapter4SymbolId[];
  chapter4FinalMessageTarget: string;
  chapter4DefaultCodeCards: Record<Chapter4SymbolId, Chapter4CodeConfig & { symbolOverride?: UnknownWorkSymbol }>;
  symbolOverrideBySlot: Partial<Record<Chapter4SymbolId, UnknownWorkSymbol>>;
  victimLetterTitle: string;
  victimLetterBody: string;
  mysteryExplanationTitle: string;
  mysteryExplanationParagraphs: string[];
  epilogueFinalRecord: {
    eyebrow: string;
    title: string;
    openingLines: readonly string[];
    pivotLine: string;
    revealLines: readonly string[];
    factualExplanations: readonly string[];
  };
  timeRetrospective: Array<{ bookTitle: string; themeNote: string }>;
  timeLastPage: ResolvedTimeLastPage;
  hostFinalSpeechParagraphs: string[];
  finalRegisterSummary: string;
  fourStoryBooksReference: BookClue[];
  eightStoryBible?: EightStoryBible;
}

export function resolveActiveMystery(state: ArchiveProgressState): ResolvedArchiveMystery {
  const setup = state.storyExpansionSetup;

  if (isClassicPresetActive(setup)) {
    return {
      isClassicPreset: true,
      selectedStoryIds: [...CLASSIC_PRESET_STORY_IDS],
      victimStoryId: 'alice-in-wonderland',
      victimName: 'Alice',
      victimRoleNote: 'Canonical victim in the Classic Four-Story Preset.',
      prologueTitle: state.customTexts.archivistLetterTitle || DEFAULT_EDITABLE_TEXTS.archivistLetterTitle,
      prologueBody: state.customTexts.archivistLetterBody || DEFAULT_EDITABLE_TEXTS.archivistLetterBody,
      unknownWorks: CHAPTER1_UNKNOWN_WORKS,
      revealVolumes: CHAPTER1_REVEAL_VOLUMES,
      chapter1AnswerKey: CHAPTER1_HOST_ANSWER_KEY,
      chapter1EnvelopeClues: CHAPTER1_ENVELOPE_CLUES,
      chapter1ThreePlayerEnvelopes: CHAPTER1_3PLAYER_ENVELOPE_CLUES,
      chapter1ClueWorkByText: CHAPTER1_CLUE_WORK_BY_TEXT,
      matchChapter1Title: matchChapter1BookTitle,
      witnesses: WITNESS_PROFILES,
      chapter2HostData: CHAPTER2_HOST_DATA,
      evidence: EVIDENCE_ITEMS,
      reportStepMeta: CHAPTER2_REPORT_STEPS.map((s) => ({
        ...s,
        placeholder: '',
      })),
      evaluateChapter2Report: evaluateChapter2ReportAnswer,
      quizQuestions: CHAPTER3_QUESTIONS_IN_FLOW,
      quizAnswerKey: CHAPTER3_QUIZ_ANSWER_KEY,
      sixWordDefaultWords: [],
      sixWordDefaultSentence: '',
      chapter4CatalogueRecords: CHAPTER4_CATALOGUE_RECORDS,
      chapter4BookOptions: CLASSIC_CH4_BOOK_OPTIONS,
      chapter4CatalogueKey: CHAPTER4_HOST_DATA.catalogueKey,
      chapter4ChronologyOrderBookIds: CHAPTER4_HOST_DATA.chronologyOrderBookIds,
      chapter4RuleOrderSymbols: CHAPTER4_HOST_DATA.ruleOrderSymbols,
      chapter4FinalTargetSymbolOrder: CHAPTER4_HOST_DATA.finalTargetSymbolOrder,
      chapter4FinalMessageTarget: CHAPTER4_HOST_DATA.finalMessageTarget,
      chapter4DefaultCodeCards: CHAPTER4_HOST_DATA.defaultCodeCards as Record<
        Chapter4SymbolId,
        Chapter4CodeConfig & { symbolOverride?: UnknownWorkSymbol }
      >,
      symbolOverrideBySlot: {},
      victimLetterTitle: state.customTexts.aliceLetterTitle || DEFAULT_EDITABLE_TEXTS.aliceLetterTitle,
      victimLetterBody: state.customTexts.aliceLetterBody || DEFAULT_EDITABLE_TEXTS.aliceLetterBody,
      mysteryExplanationTitle: CHAPTER4_HOST_DATA.mysteryOfAliceTitle,
      mysteryExplanationParagraphs: CHAPTER4_HOST_DATA.mysteryOfAliceParagraphs,
      epilogueFinalRecord: EPILOGUE_FINAL_RECORD,
      timeRetrospective: HOST_FULL_SOLUTION.timeRetrospective,
      timeLastPage: ARCHIVIST_LAST_PAGE_TIME,
      hostFinalSpeechParagraphs: CHAPTER4_HOST_DATA.hostFinalSpeechParagraphs,
      finalRegisterSummary:
        state.archivistEnhancements?.finalRegister?.resolutionSummary?.trim() ||
        'Alice was fatally struck by the Queen of Hearts with a silver letter opener in the library, died beside the garden stone arch, and was brought back from genuine death by the White Rabbit using a mysterious herbal-and-ozone second phial distinct from "DRINK ME".',
      fourStoryBooksReference: FOUR_STORY_BOOKS,
    };
  }

  // CUSTOM 8-STORY ACTIVATED RESOLUTION
  const activeSetup = setup!;
  const selectedIds = (
    activeSetup.selectedStoryIds?.length === 4
      ? activeSetup.selectedStoryIds
      : CLASSIC_PRESET_STORY_IDS
  ) as LiteraryStoryId[];

  const proposed = activeSetup.proposedMystery || buildDefaultProposedMystery(activeSetup);
  const victimStoryId =
    activeSetup.selectedVictimStoryId && selectedIds.includes(activeSetup.selectedVictimStoryId)
      ? activeSetup.selectedVictimStoryId
      : selectedIds[0];
  const victimEntry = getStoryCatalogEntry(victimStoryId);
  const victimSlot =
    victimEntry.victimSlots.find((v) => v.id === activeSetup.selectedVictimId) ||
    victimEntry.victimSlots[0];
  const victimName = activeSetup.selectedVictimName || victimSlot?.label || 'The Victim';

  // 1. Build the 4 books in Unknown Work slots I..IV
  const storySlots = selectedIds.map((storyId, idx) => {
    const cat = getStoryCatalogEntry(storyId);
    const lib = findArchiveVolumeById(cat.readerBookId || storyId);
    const exp = getExpansionStoryData(activeSetup, storyId);
    const visualSymbol = STORY_VISUAL_SYMBOLS[storyId];
    const ch4Slot = SYMBOL_SLOT_IDS[idx];
    const workId = UNKNOWN_WORK_SLOTS[idx];
    const heading = `Unknown Work ${['I', 'II', 'III', 'IV'][idx]}`;
    const symbolTitle = exp?.symbolLabel || cat.symbolLabel;
    return {
      idx,
      workId,
      heading,
      ch4Slot,
      storyId,
      cat,
      lib,
      exp,
      visualSymbol,
      symbolTitle,
    };
  });

  const unknownWorks: UnknownWorkCard[] = storySlots.map((s) => ({
    id: s.workId,
    heading: s.heading,
    symbol: s.visualSymbol,
    symbolTitle: s.symbolTitle,
  }));

  const revealVolumes = storySlots.map((s) => ({
    id: s.storyId,
    title: s.cat.title,
    author: s.cat.author,
    year: String(s.cat.year),
    symbol: s.visualSymbol,
    symbolTitle: s.symbolTitle,
    bindingColor: s.cat.spineColor,
    editionNote: s.cat.editionNote,
    coverUrl: s.lib?.coverUrl || '',
  }));

  const chapter1AnswerKey: Chapter1AnswerEntry[] = storySlots.map((s) => ({
    workId: s.workId,
    heading: s.heading,
    symbolLabel: s.symbolTitle,
    correctTitle: s.cat.title,
    author: s.cat.author,
  }));

  // 2. Chapter I Clue Cards: 6 cards per selected story (24 total) distributed 1-per-story in each of the 6 envelopes
  const cluesPerBook: string[][] = storySlots.map((s) => {
    if (CLASSIC_CLUES_BY_STORY[s.storyId]) {
      return CLASSIC_CLUES_BY_STORY[s.storyId];
    }
    if (s.exp) {
      return s.exp.clueCards.slice(0, 6).map((c) => c.solvableHint || c.text);
    }
    return Array.from({ length: 6 }, (_, i) => `Clue ${i + 1} from ${s.cat.title}.`);
  });

  const chapter1EnvelopeClues = Object.fromEntries(
    ENVELOPE_META.map((env, envIdx) => [
      env.id,
      {
        sheetId: env.sheetId,
        sheetImageUrl: env.sheetImageUrl,
        sheetLabel: env.sheetLabel,
        accentColor: env.accentColor,
        cards: storySlots.map((_, bookIdx) => cluesPerBook[bookIdx][envIdx]),
      },
    ])
  ) as typeof CHAPTER1_ENVELOPE_CLUES;

  const chapter1ThreePlayerEnvelopes = {
    'env-1': {
      ...ENVELOPE_META[0],
      sheetLabel: 'Clue Sheet I · Extended Packet (8 Clues)',
      cards: [...chapter1EnvelopeClues['env-1'].cards, ...chapter1EnvelopeClues['env-2'].cards],
    },
    'env-2': {
      ...ENVELOPE_META[2],
      sheetLabel: 'Clue Sheet II · Extended Packet (8 Clues)',
      cards: [...chapter1EnvelopeClues['env-3'].cards, ...chapter1EnvelopeClues['env-4'].cards],
    },
    'env-3': {
      ...ENVELOPE_META[4],
      sheetLabel: 'Clue Sheet III · Extended Packet (8 Clues)',
      cards: [...chapter1EnvelopeClues['env-5'].cards, ...chapter1EnvelopeClues['env-6'].cards],
    },
  } as typeof CHAPTER1_3PLAYER_ENVELOPE_CLUES;

  const groupKeys: Array<'alice' | 'gatsby' | 'frankenstein' | 'romeo'> = [
    'alice',
    'gatsby',
    'frankenstein',
    'romeo',
  ];
  const chapter1ClueWorkByText: Record<string, 'alice' | 'gatsby' | 'frankenstein' | 'romeo'> = {};
  cluesPerBook.forEach((cards, bookIdx) => {
    cards.forEach((card) => {
      chapter1ClueWorkByText[card] = groupKeys[bookIdx];
    });
  });

  // 3. Chapter II Witnesses (exactly the 6 chosen witnesses from the 4 selected stories)
  const availableWitnessEntries = getAllAvailableWitnessesForStories(activeSetup, selectedIds);
  const chosenWitnessIds =
    activeSetup.selectedWitnessIds && activeSetup.selectedWitnessIds.length === 6
      ? activeSetup.selectedWitnessIds.filter((id) =>
          availableWitnessEntries.some((w) => w.witness.id === id)
        )
      : [];

  const finalWitnessEntries =
    chosenWitnessIds.length === 6
      ? chosenWitnessIds
          .map((id) => availableWitnessEntries.find((w) => w.witness.id === id)!)
          .filter(Boolean)
      : availableWitnessEntries.slice(0, 6);

  const witnesses: WitnessProfile[] = finalWitnessEntries.map((entry, idx) => ({
    ...entry.witness,
    numberLabel: `WITNESS 0${idx + 1}`,
  }));

  const chapter2HostData: Record<string, Chapter2HostWitnessData> = Object.fromEntries(
    finalWitnessEntries.map((entry) => [entry.witness.id, entry.hostData])
  );

  // 4. Chapter II Evidence (6 exhibits pulled across selected stories)
  const evidenceCandidates: Array<EvidenceItem & { storyId: LiteraryStoryId }> = [];
  selectedIds.forEach((sid) => {
    EVIDENCE_ITEMS.forEach((ev) => {
      if (CLASSIC_EVIDENCE_STORY_MAP[ev.id] === sid) {
        evidenceCandidates.push({ ...ev, storyId: sid });
      }
    });
    const exp = getExpansionStoryData(activeSetup, sid);
    if (exp) {
      exp.evidenceProps
        .filter((p: SherlockEvidenceProp) => p.includedAsOptionalProp)
        .forEach((p) => {
          evidenceCandidates.push({
            id: p.id,
            numberLabel: 'EXHIBIT',
            title: p.title,
            description: `${p.description} (${p.forensicNote})`,
            storyId: sid,
          });
        });
    }
  });

  // Interleave round-robin across the 4 stories so every selected story contributes exhibits
  const pickedEvidence: EvidenceItem[] = [];
  let evRound = 0;
  while (pickedEvidence.length < 6 && evRound < 12) {
    for (const sid of selectedIds) {
      const storyEvs = evidenceCandidates.filter((c) => c.storyId === sid);
      const item = storyEvs[evRound];
      if (item && !pickedEvidence.some((p) => p.id === item.id)) {
        pickedEvidence.push({
          id: item.id,
          numberLabel: `EXHIBIT 0${pickedEvidence.length + 1}`,
          title: item.title,
          description: item.description,
        });
        if (pickedEvidence.length >= 6) break;
      }
    }
    evRound += 1;
  }

  // 5. Chapter II Report Evaluator & Prepared Step Metadata tailored to active victim, 4 stories, 6 witnesses, 6 exhibits, and theme
  const victimLower = victimName.toLowerCase().trim();
  const victimTokens = victimLower
    .replace(/\b(mr|mrs|miss|ms|dr|lord|lady|captain|friar|inspector|the|of|de)\b/g, ' ')
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3);
  const witnessLowerTokens = witnesses.flatMap((w) => {
    const clean = w.name.toLowerCase();
    const parts = clean
      .replace(/\b(mr|mrs|miss|ms|dr|lord|lady|captain|friar|inspector|the|of|de)\b/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 3);
    return [clean, ...parts];
  });
  const evidenceLowerTokens = pickedEvidence.flatMap((ev) =>
    `${ev.title} ${ev.description}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 3)
  );
  const themeTokens = `${proposed.themeTitle} ${proposed.themeDescription}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 3);

  const witnessNamesList = witnesses.map((w) => w.name).join(', ');
  const exhibitTitlesList = pickedEvidence.map((e) => e.title).join(', ');
  const activeBookTitlesList = storySlots.map((s) => s.cat.title).join(', ');

  const reportStepMeta: ResolvedReportStepMeta[] = [
    {
      key: 'q1WhoMurdered',
      number: 1,
      question: 'Who is murdered?',
      placeholder: `Name the victim from tonight’s four books (${victimEntry.title}) or identify the unknown victim...`,
      preparedHint: `Prepared match accepts naming "${victimName}" (${victimEntry.title}) or identifying the unknown victim ("Unknown victim", "Unidentified victim", "Stranger").`,
    },
    {
      key: 'q2ReallyMurdered',
      number: 2,
      question: `Did ${victimName} genuinely die—and was it really murder?`,
      placeholder: `Weigh physical exhibits (${pickedEvidence[0]?.title || 'evidence'}) and sworn accounts regarding ${victimName}...`,
      preparedHint: `Prepared match accepts confirming ${victimName}’s genuine death or foul play ("Yes", "Real death", "True blood", "Murdered", "Foul play"). Denials of real death route to Host review.`,
    },
    {
      key: 'q3TryingToDo',
      number: 3,
      question: `What was unfolding—or what was ${victimName} seeking—before the incident?`,
      placeholder: `Explain what ${victimName} was pursuing in light of "${proposed.themeTitle}"...`,
      preparedHint: `Prepared match looks for "${proposed.themeTitle}", ${victimName}’s role in ${victimEntry.title}, concealed secrets, or intercepted dispatches across ${activeBookTitlesList}.`,
    },
    {
      key: 'q4PossibleRoute',
      number: 4,
      question: 'Which weapon, poison, document, or passage might have been involved?',
      placeholder: `Reference tonight’s exhibits (${exhibitTitlesList})...`,
      preparedHint: `Prepared match looks for tonight’s six active exhibits (${exhibitTitlesList}) or related passages, keys, blades, letters, seals, or phials.`,
    },
    {
      key: 'q5SignificantEvidence',
      number: 5,
      question: 'Which pieces of evidence seem most significant, and why?',
      placeholder: `Explain what ${exhibitTitlesList} reveal about ${victimName}...`,
      preparedHint: `Prepared match requires selecting at least one active exhibit (${exhibitTitlesList}) plus written reasoning.`,
    },
    {
      key: 'q6AssistingWitnesses',
      number: 6,
      question: 'Which suspects or witnesses may have been involved, intentionally or unknowingly?',
      placeholder: `Consider tonight’s six witnesses: ${witnessNamesList}...`,
      preparedHint: `Prepared match looks for any of tonight’s six witnesses (${witnessNamesList}) with brief reasoning.`,
    },
    {
      key: 'q7LeastReliable',
      number: 7,
      question: 'Which witness appears least reliable?',
      placeholder: `Identify who contradicted themselves or concealed facts (${witnessNamesList})...`,
      preparedHint: `Prepared match looks for any of tonight’s six witnesses (${witnessNamesList}) noted for evasion, pride, concealment, or bias.`,
    },
    {
      key: 'q8Unexplained',
      number: 8,
      question: 'What still remains unexplained before closing this chapter?',
      placeholder: `Note unanswered questions about ${victimName}, the exhibits, and the hidden truth...`,
      preparedHint: `Prepared match accepts a thoughtful note asking what happened to ${victimName}, who used the key exhibit (${pickedEvidence[0]?.title || 'evidence'}), or what hidden motive remains.`,
    },
  ];

  const customEvaluateChapter2Report = (
    stepKey: Chapter2ReportStepKey,
    rawText: string,
    selectedEvidenceIds: string[] = []
  ): boolean => {
    const norm = rawText
      .toLowerCase()
      .replace(/['’`]/g, "'")
      .replace(/[^a-z0-9\s'-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!norm && stepKey !== 'q5SignificantEvidence') return false;

    switch (stepKey) {
      case 'q1WhoMurdered': {
        return (
          norm === victimLower ||
          victimTokens.some((tok) => norm.includes(tok)) ||
          ['unknown victim', 'unidentified victim', 'the victim', 'stranger', 'visitor'].includes(
            norm
          )
        );
      }
      case 'q2ReallyMurdered': {
        if (/\b(no|not dead|not real|fake|staged|hoax|did not die|never died)\b/.test(norm)) {
          return false;
        }
        return /\b(yes|real|genuine|genuinely|true|truly|died|dead|death|murdered|murder|foul play|fatal|blood)\b/.test(
          norm
        );
      }
      case 'q3TryingToDo':
        return (
          norm.length >= 8 &&
          (themeTokens.some((tok) => norm.includes(tok)) ||
            victimTokens.some((tok) => norm.includes(tok)) ||
            evidenceLowerTokens.some((tok) => norm.includes(tok)) ||
            norm.length >= 14)
        );
      case 'q4PossibleRoute':
        return (
          norm.length >= 5 &&
          (evidenceLowerTokens.some((tok) => norm.includes(tok)) ||
            /\b(poison|phial|potion|weapon|letter|dispatch|note|key|blade|sword|dagger|knife|rapier|clock|watch|shadow|window|door|carriage|train|pass|seal|wax|locket|diamond|lantern|notebook|ledger|glove)\b/.test(
              norm
            ))
        );
      case 'q5SignificantEvidence':
        return selectedEvidenceIds.length > 0 && norm.length >= 6;
      case 'q6AssistingWitnesses':
        return witnessLowerTokens.some((tok) => norm.includes(tok)) || /\ball\b/.test(norm);
      case 'q7LeastReliable':
        return witnessLowerTokens.some((tok) => norm.includes(tok));
      case 'q8Unexplained':
        return norm.length >= 12;
      default:
        return false;
    }
  };

  // 6. Chapter III Quiz Questions (pulled across the 4 selected stories and mixed so no two consecutive questions share a story)
  const rawQuizPool: Array<{
    bookTitle: string;
    prompt: string;
    options: Record<QuizOptionLetter, string>;
    correctOption: QuizOptionLetter;
    tier: 'original' | 'level-1';
  }> = [];

  const storyTitlesInPlay: string[] = [];

  selectedIds.forEach((sid) => {
    const classicTitle = CLASSIC_BOOK_TITLE_FOR_QUIZ[sid];
    const cat = getStoryCatalogEntry(sid);
    storyTitlesInPlay.push(classicTitle || cat.title);

    if (classicTitle) {
      CHAPTER3_QUESTIONS.filter((q) => q.bookTitle === classicTitle).forEach((q) => {
        const key = CHAPTER3_QUIZ_ANSWER_KEY[q.id];
        if (key) {
          rawQuizPool.push({
            bookTitle: q.bookTitle,
            prompt: q.prompt,
            options: q.options,
            correctOption: key.correctOption,
            tier: q.tier || 'original',
          });
        }
      });
    } else {
      const exp = getExpansionStoryData(activeSetup, sid);
      if (exp) {
        exp.quizQuestions.forEach((q: SherlockQuizQuestion) => {
          rawQuizPool.push({
            bookTitle: cat.title,
            prompt: q.prompt,
            options: q.options,
            correctOption: q.correctOption,
            tier: q.tier,
          });
        });
      }
    }
  });

  const orderedRawQuiz = mixQuizQuestionsWithoutAdjacentStory(rawQuizPool, storyTitlesInPlay);

  const quizQuestions: Chapter3Question[] = orderedRawQuiz.map((q, idx) => ({
    id: idx + 1,
    numberLabel: `Question ${idx + 1}`,
    bookTitle: q.bookTitle,
    prompt: q.prompt,
    options: q.options,
    tier: q.tier,
    tierLabel: q.tier === 'level-1' ? 'Level 1 – The Easier Clues' : 'Deep Investigation Clue',
  }));

  const quizAnswerKey: Record<number, Chapter3AnswerEntry> = Object.fromEntries(
    orderedRawQuiz.map((q, idx) => [
      idx + 1,
      {
        correctOption: q.correctOption,
        correctText: q.options[q.correctOption],
      },
    ])
  );

  // 7. Chapter IV — Dossiers, Publication Order, Code Cards & Final Cipher
  const chapter4CatalogueRecords: Array<Chapter4CatalogueRecord & { symbolOverride?: UnknownWorkSymbol }> =
    storySlots.map((s, i) => ({
      id: `record-${['a', 'b', 'c', 'd'][i]}`,
      recordLabel: `DOSSIER ${['I', 'II', 'III', 'IV'][i]} — ${s.symbolTitle.toUpperCase()}`,
      symbolId: s.ch4Slot,
      symbolTitle: s.symbolTitle,
      symbolOverride: s.visualSymbol,
      clues: [
        s.cat.archivalSummary.split('.')[0] + '.',
        `Written by ${s.cat.author}.`,
        `First published in ${s.cat.year}.`,
      ],
    }));

  const chapter4BookOptions: Chapter4BookOption[] = storySlots.map((s) => ({
    id: s.storyId,
    title: s.cat.title,
    author: s.cat.author,
  }));

  const chapter4CatalogueKey = Object.fromEntries(
    storySlots.map((s) => [s.ch4Slot, s.cat.title])
  ) as Record<Chapter4SymbolId, string>;

  const sortedByYear = [...storySlots].sort((a, b) => a.cat.year - b.cat.year);
  const chapter4ChronologyOrderBookIds = sortedByYear.map((s) => s.storyId);

  const assignedCipherWords = assignQuartetCipherWords(selectedIds);

  // Assign the 4 distinct Indexing Rule roles cleanly (preserving any classic book's native role)
  const usedRuleRoles = new Set<RuleFragmentRole>();
  const ruleRoleBySlot: Partial<Record<Chapter4SymbolId, RuleFragmentRole>> = {};
  storySlots.forEach((s) => {
    const nativeRole = CLASSIC_RULE_ROLE_BY_BOOK[s.storyId];
    if (nativeRole) {
      ruleRoleBySlot[s.ch4Slot] = nativeRole;
      usedRuleRoles.add(nativeRole);
    }
  });
  const remainingRuleRoles: RuleFragmentRole[] = (
    ['every', 'first', 'second', 'third'] as RuleFragmentRole[]
  ).filter((r) => !usedRuleRoles.has(r));
  storySlots.forEach((s) => {
    if (!ruleRoleBySlot[s.ch4Slot]) {
      ruleRoleBySlot[s.ch4Slot] = remainingRuleRoles.shift() || 'every';
    }
  });

  const chapter4RuleOrderSymbols = (
    ['every', 'first', 'second', 'third'] as RuleFragmentRole[]
  ).map(
    (role) =>
      storySlots.find((s) => ruleRoleBySlot[s.ch4Slot] === role)?.ch4Slot || storySlots[0].ch4Slot
  );

  const chapter4FinalTargetSymbolOrder = FINAL_CIPHER_WORDS.map(
    (targetWord) =>
      storySlots.find((s) => assignedCipherWords[s.storyId] === targetWord)?.ch4Slot ||
      storySlots[0].ch4Slot
  );

  const classicCodeByBookId: Record<string, Chapter4CodeConfig> = {
    'romeo-and-juliet': CHAPTER4_HOST_DATA.defaultCodeCards.rose,
    'the-great-gatsby': CHAPTER4_HOST_DATA.defaultCodeCards['green-light'],
    frankenstein: CHAPTER4_HOST_DATA.defaultCodeCards.creature,
    'alice-in-wonderland': CHAPTER4_HOST_DATA.defaultCodeCards.rabbit,
  };

  const chapter4DefaultCodeCards = Object.fromEntries(
    storySlots.map((s) => {
      const assignedWord = assignedCipherWords[s.storyId];
      const override = proposed.cipherOverrides?.[s.ch4Slot];
      const assignedRuleRole = ruleRoleBySlot[s.ch4Slot] || 'every';
      const ruleFragmentText = RULE_FRAGMENTS[assignedRuleRole];

      // Handle Gatsby fallback only for the single {Romeo, Gatsby, Frankenstein, Pride} quartet
      if (s.storyId === 'the-great-gatsby' && assignedWord === 'CLOCK') {
        const bp = GATSBY_CLOCK_FALLBACK_BLUEPRINT;
        const cfg: Chapter4CodeConfig & { symbolOverride?: UnknownWorkSymbol } = {
          symbolId: s.ch4Slot,
          symbolLabel: s.symbolTitle,
          symbolOverride: s.visualSymbol,
          dossierTitle: s.symbolTitle.toUpperCase(),
          bookId: s.storyId,
          bookTitle: s.cat.title,
          editionLabel: s.cat.editionNote,
          archivePage: bp.archivePage,
          line: bp.line,
          word: bp.word,
          digitalPage: override?.digitalPage ?? bp.digitalPage,
          digitalLine: override?.digitalLine ?? bp.digitalLine,
          digitalWord: override?.digitalWord ?? bp.digitalWord,
          locationHint: override?.locationHint || bp.locationHint,
          codexHeading: bp.codexHeading,
          expectedWord: 'CLOCK',
          insertLines: bp.insertLines,
          ruleFragmentText,
          riddles: [
            {
              id: `${s.ch4Slot}-1`,
              positionIndex: 1,
              prompt: bp.riddles[0].prompt,
              expectedAnswer: override?.digitalPage ?? bp.riddles[0].expectedAnswer,
              sourceHint: bp.riddles[0].sourceHint,
            },
            {
              id: `${s.ch4Slot}-2`,
              positionIndex: 2,
              prompt: bp.riddles[1].prompt,
              expectedAnswer: override?.digitalLine ?? bp.riddles[1].expectedAnswer,
              sourceHint: bp.riddles[1].sourceHint,
            },
            {
              id: `${s.ch4Slot}-3`,
              positionIndex: 3,
              prompt: bp.riddles[2].prompt,
              expectedAnswer: override?.digitalWord ?? bp.riddles[2].expectedAnswer,
              sourceHint: bp.riddles[2].sourceHint,
            },
          ],
        };
        return [s.ch4Slot, cfg];
      }

      const classicCfg = classicCodeByBookId[s.storyId];
      if (classicCfg) {
        return [
          s.ch4Slot,
          {
            ...classicCfg,
            symbolId: s.ch4Slot,
            dossierTitle: s.symbolTitle.toUpperCase(),
            symbolLabel: s.symbolTitle,
            symbolOverride: s.visualSymbol,
            ruleFragmentText,
          },
        ];
      }

      const storyBlueprints =
        EXPANSION_WORD_CODEX_BLUEPRINTS[
          s.storyId as 'sherlock-holmes' | 'pride-and-prejudice' | 'the-three-musketeers' | 'peter-pan'
        ];
      const bp =
        storyBlueprints[assignedWord] ||
        storyBlueprints.LOOK ||
        storyBlueprints.BEHIND ||
        storyBlueprints.THE!;
      const expectedWord = assignedWord;
      const digPage = override?.digitalPage ?? bp.digitalPage;
      const digLine = override?.digitalLine ?? bp.digitalLine;
      const digWord = override?.digitalWord ?? bp.digitalWord;

      const cfg: Chapter4CodeConfig & { symbolOverride?: UnknownWorkSymbol } = {
        symbolId: s.ch4Slot,
        symbolLabel: s.symbolTitle,
        symbolOverride: s.visualSymbol,
        dossierTitle: s.symbolTitle.toUpperCase(),
        bookId: s.storyId,
        bookTitle: s.cat.title,
        editionLabel: s.cat.editionNote,
        archivePage: bp.archivePage,
        line: bp.line,
        word: bp.word,
        digitalPage: digPage,
        digitalLine: digLine,
        digitalWord: digWord,
        locationHint: override?.locationHint || bp.locationHint,
        codexHeading: bp.codexHeading,
        expectedWord,
        insertLines: bp.insertLines,
        ruleFragmentText,
        riddles: [
          {
            id: `${s.ch4Slot}-1`,
            positionIndex: 1,
            prompt: bp.riddles[0].prompt,
            expectedAnswer: digPage,
            sourceHint: bp.riddles[0].sourceHint,
          },
          {
            id: `${s.ch4Slot}-2`,
            positionIndex: 2,
            prompt: bp.riddles[1].prompt,
            expectedAnswer: digLine,
            sourceHint: bp.riddles[1].sourceHint,
          },
          {
            id: `${s.ch4Slot}-3`,
            positionIndex: 3,
            prompt: bp.riddles[2].prompt,
            expectedAnswer: digWord,
            sourceHint: bp.riddles[2].sourceHint,
          },
        ],
      };

      return [s.ch4Slot, cfg];
    })
  ) as Record<Chapter4SymbolId, Chapter4CodeConfig & { symbolOverride?: UnknownWorkSymbol }>;

  const symbolOverrideBySlot = Object.fromEntries(
    storySlots.map((s) => [s.ch4Slot, s.visualSymbol])
  ) as Partial<Record<Chapter4SymbolId, UnknownWorkSymbol>>;

  const finalWordsInTargetOrder = chapter4FinalTargetSymbolOrder.map(
    (sym) => chapter4DefaultCodeCards[sym].expectedWord
  );
  const chapter4FinalMessageTarget = `${finalWordsInTargetOrder.join(' ')}.`;

  const sixWordTokens = proposed.sixWordSentence
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6);
  const paddedSixWords =
    sixWordTokens.length === 6
      ? sixWordTokens
      : ['TRUTH', 'HIDES', 'BEHIND', 'THESE', 'FOUR', 'VOLUMES'];

  const roster = getTableInvestigatorRoster(state);
  const sixWordSentenceResolved = paddedSixWords.join(' ');
  const availableThemes = getAllAvailableThemesForStories(activeSetup, selectedIds);
  const chosenThemeObj =
    availableThemes.find((t) => t.id === activeSetup.selectedMysteryThemeId) || availableThemes[0];
  const resolvedThemeTitle = proposed.themeTitle || chosenThemeObj?.title || 'Hidden Secrets';
  const resolvedThemeDescription =
    proposed.themeDescription || chosenThemeObj?.description || '';

  const resolutionEngineInput = {
    selectedStoryIds: selectedIds,
    victimStoryId,
    victimId: victimSlot?.id,
    victimName,
    victimRoleNote: victimSlot?.roleNote || '',
    themeTitle: resolvedThemeTitle,
    themeDescription: resolvedThemeDescription,
    witnesses,
    chapter2HostData,
    evidence: pickedEvidence,
    chapter4DefaultCodeCards,
    chapter4FinalMessageTarget,
    sixWordSentence: sixWordSentenceResolved,
  };

  const eightStoryBible = buildEightStoryBible(resolutionEngineInput, roster);
  const guestSynthesis = buildEightStoryGuestExplanation(resolutionEngineInput, roster);

  const isLegacyGenericProposal =
    !activeSetup.proposedMystery ||
    proposed.mysteryExplanationParagraphs[0]?.startsWith(
      'Tonight, your table investigated the disturbance across four distinct literary shelves:'
    );

  const customEpilogueRecord: ResolvedArchiveMystery['epilogueFinalRecord'] =
    guestSynthesis.epilogueFinalRecord;

  const timeRetrospective = sortedByYear.map((s) => {
    const tp = STORY_TIME_PROFILES[s.storyId];
    return {
      bookTitle: s.cat.title,
      themeNote: tp?.themeLine || s.exp?.mysteryStyle || s.cat.archivalSummary,
    };
  });

  const timeLastPage: ResolvedTimeLastPage = {
    eyebrow: 'Final Postscript · Unsealed by the Archivist',
    title: "THE ARCHIVIST'S LAST PAGE",
    introLines: [
      'One final record remains.',
      `Throughout this evening, you followed four stories: ${activeBookTitlesList}.`,
      ...storySlots.map((s) => STORY_TIME_PROFILES[s.storyId].introAction),
      `And at the centre of ${victimName}’s fate in ${victimEntry.title}, every alibi, warning, and discovery turned upon the exact hour it occurred.`,
      'Every book in this Archive belongs to the same secret.',
    ],
    secretWord: 'TIME.',
    outroLines: [
      ...storySlots.map((s) => STORY_TIME_PROFILES[s.storyId].outroAction),
      `And ${victimName}’s mystery proved that not one figure in these four books stands outside its measure.`,
    ],
    closingPrompt: `You thought the Archive was hiding only what befell ${victimName}. In truth, the deeper secret binding ${activeBookTitlesList} was always hidden in plain sight.`,
    closingReveal: 'You simply did not know what to look for.',
    brandTitle: 'THE CHAPTERED ARCHIVE',
    brandTagline: 'Some stories are about what happens. Others are about when.',
    fourBooksReflection: storySlots.map((s) => {
      const tp = STORY_TIME_PROFILES[s.storyId];
      return {
        bookTitle: s.cat.title,
        emblem: s.symbolTitle || tp.emblem,
        themeLine: tp.themeLine,
      };
    }),
  };

  const fourStoryBooksReference: BookClue[] = storySlots.map((s) => ({
    id: s.storyId,
    title: s.cat.title,
    author: s.cat.author,
    year: s.cat.year,
    acceptedAliases: [s.cat.title.toLowerCase()],
    interpretation: s.cat.archivalSummary,
    spineColor: s.cat.spineColor,
    symbolName: s.ch4Slot,
    symbolLabel: s.symbolTitle,
    cipherReference: `CODEX: P.${chapter4DefaultCodeCards[s.ch4Slot].digitalPage} L.${chapter4DefaultCodeCards[s.ch4Slot].digitalLine} W.${chapter4DefaultCodeCards[s.ch4Slot].digitalWord}`,
    decodedWord: chapter4DefaultCodeCards[s.ch4Slot].expectedWord,
  }));

  return {
    isClassicPreset: false,
    selectedStoryIds: selectedIds,
    victimStoryId,
    victimName,
    victimRoleNote: victimSlot?.roleNote || '',
    prologueTitle: proposed.prologueTitle,
    prologueBody: proposed.prologueBody,
    unknownWorks,
    revealVolumes,
    chapter1AnswerKey,
    chapter1EnvelopeClues,
    chapter1ThreePlayerEnvelopes,
    chapter1ClueWorkByText,
    matchChapter1Title: (rawInput: string) => matchEightStoryTitle(rawInput, selectedIds),
    witnesses,
    chapter2HostData,
    evidence: pickedEvidence,
    reportStepMeta,
    evaluateChapter2Report: customEvaluateChapter2Report,
    quizQuestions,
    quizAnswerKey,
    sixWordDefaultWords: paddedSixWords,
    sixWordDefaultSentence: paddedSixWords.join(' '),
    chapter4CatalogueRecords,
    chapter4BookOptions,
    chapter4CatalogueKey,
    chapter4ChronologyOrderBookIds,
    chapter4RuleOrderSymbols,
    chapter4FinalTargetSymbolOrder,
    chapter4FinalMessageTarget,
    chapter4DefaultCodeCards,
    symbolOverrideBySlot,
    victimLetterTitle: isLegacyGenericProposal
      ? guestSynthesis.victimLetterTitle
      : proposed.victimLetterTitle,
    victimLetterBody: isLegacyGenericProposal
      ? guestSynthesis.victimLetterBody
      : proposed.victimLetterBody,
    mysteryExplanationTitle: isLegacyGenericProposal
      ? guestSynthesis.title
      : proposed.mysteryExplanationTitle,
    mysteryExplanationParagraphs: isLegacyGenericProposal
      ? guestSynthesis.paragraphs
      : proposed.mysteryExplanationParagraphs,
    epilogueFinalRecord: customEpilogueRecord,
    timeRetrospective,
    timeLastPage,
    hostFinalSpeechParagraphs: isLegacyGenericProposal
      ? guestSynthesis.hostClosingSpeechParagraphs
      : proposed.hostClosingSpeechParagraphs,
    finalRegisterSummary: guestSynthesis.finalRegisterSummary,
    fourStoryBooksReference,
    eightStoryBible,
  };
}
