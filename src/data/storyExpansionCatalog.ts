import {
  ClassicStoryId,
  HostStorySetupState,
  LiteraryStoryId,
  PageId,
  StoryExpansionEntry,
} from '../types/archive';
import { SHERLOCK_VICTIM_SLOTS } from './sherlockExpansionData';
import { PRIDE_VICTIM_SLOTS } from './prideExpansionData';
import { MUSKETEERS_VICTIM_SLOTS } from './musketeersExpansionData';
import { PETER_PAN_VICTIM_SLOTS } from './peterPanExpansionData';

export const CLASSIC_PRESET_STORY_IDS: ClassicStoryId[] = [
  'alice-in-wonderland',
  'the-great-gatsby',
  'romeo-and-juliet',
  'frankenstein',
];

export const STORY_EXPANSION_CATALOG: StoryExpansionEntry[] = [
  // ORIGINAL FOUR STORIES (CLASSIC PRESET — COMPLETE & UNCHANGED)
  {
    id: 'alice-in-wonderland',
    pageId: 'story:alice-in-wonderland',
    title: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    year: 1865,
    isClassicPreset: true,
    additionNumber: 1,
    status: 'classic-preset',
    editionNote: 'Deep Burgundy Cloth · Gilt-Stamped Spine',
    symbolLabel: 'White Rabbit',
    spineColor: '#253852',
    readerBookId: 'alice-in-wonderland',
    archivalSummary:
      'Original preset volume. Features the White Rabbit, the golden key, and the "DRINK ME" bottle across the classic four-story investigation.',
    victimSlots: [
      {
        id: 'alice',
        label: 'Alice',
        roleNote: 'Canonical victim in the Classic Four-Story Preset.',
        isCanonicalClassic: true,
        ready: true,
      },
      {
        id: 'white-rabbit',
        label: 'The White Rabbit',
        roleNote: 'Custom-quartet victim option: anxious keeper of the corridor pocket watch and golden key.',
        ready: true,
      },
      {
        id: 'mad-hatter',
        label: 'The Mad Hatter',
        roleNote: 'Custom-quartet victim option: eccentric host trapped forever at six o’clock tea.',
        ready: true,
      },
    ],
    mechanicReadiness: {
      storyPageReady: true,
      chapter1CluesReady: true,
      chapter2WitnessesReady: true,
      chapter3WordsReady: true,
      chapter4CipherReady: true,
    },
  },
  {
    id: 'the-great-gatsby',
    pageId: 'story:the-great-gatsby',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    year: 1925,
    isClassicPreset: true,
    additionNumber: 2,
    status: 'classic-preset',
    editionNote: 'Walnut Mahogany Leather · Embossed Gold Crest',
    symbolLabel: 'Green Light',
    spineColor: '#3E331A',
    readerBookId: 'the-great-gatsby',
    archivalSummary:
      'Original preset volume. Features the distant green light across dark water and the West Egg chronicle.',
    victimSlots: [
      {
        id: 'jay-gatsby',
        label: 'Jay Gatsby',
        roleNote: 'Custom-quartet victim option: millionaire host of West Egg shot or silenced beside his green light.',
        ready: true,
      },
      {
        id: 'daisy-buchanan',
        label: 'Daisy Buchanan',
        roleNote: 'Custom-quartet victim option: East Egg socialite caught between old wealth, yellow cars, and vanished promises.',
        ready: true,
      },
      {
        id: 'myrtle-wilson',
        label: 'Myrtle Wilson',
        roleNote: 'Custom-quartet victim option: trapped in the Valley of Ashes at the intersection of wealth and ruin.',
        ready: true,
      },
    ],
    mechanicReadiness: {
      storyPageReady: true,
      chapter1CluesReady: true,
      chapter2WitnessesReady: true,
      chapter3WordsReady: true,
      chapter4CipherReady: true,
    },
  },
  {
    id: 'romeo-and-juliet',
    pageId: 'story:romeo-and-juliet',
    title: 'Romeo and Juliet',
    author: 'William Shakespeare',
    year: 1597,
    isClassicPreset: true,
    additionNumber: 3,
    status: 'classic-preset',
    editionNote: 'Oxblood Morocco Leather · Raised Bands',
    symbolLabel: 'Red Rose',
    spineColor: '#5B1F24',
    readerBookId: 'romeo-and-juliet',
    archivalSummary:
      'Original preset volume. Features the Veronese rose, Friar Laurence’s sleeping draught, and the churchyard vault.',
    victimSlots: [
      {
        id: 'juliet-capulet',
        label: 'Juliet Capulet',
        roleNote: 'Custom-quartet victim option: found motionless beside a sleeping phial before the delayed courier arrived.',
        ready: true,
      },
      {
        id: 'romeo-montague',
        label: 'Romeo Montague',
        roleNote: 'Custom-quartet victim option: exiled courier of Verona struck down near the apothecary’s threshold.',
        ready: true,
      },
      {
        id: 'mercutio',
        label: 'Mercutio',
        roleNote: 'Custom-quartet victim option: kinsman slain under the shadow of a family feud and misread peace.',
        ready: true,
      },
    ],
    mechanicReadiness: {
      storyPageReady: true,
      chapter1CluesReady: true,
      chapter2WitnessesReady: true,
      chapter3WordsReady: true,
      chapter4CipherReady: true,
    },
  },
  {
    id: 'frankenstein',
    pageId: 'story:frankenstein',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    year: 1818,
    isClassicPreset: true,
    additionNumber: 4,
    status: 'classic-preset',
    editionNote: 'Dark Umber Calfskin · Blind-Tooled Border',
    symbolLabel: 'Creature',
    spineColor: '#1E3A2F',
    readerBookId: 'frankenstein',
    archivalSummary:
      'Original preset volume. Features Ingolstadt, the laboratory creation, and the Arctic pursuit.',
    victimSlots: [
      {
        id: 'victor-frankenstein',
        label: 'Victor Frankenstein',
        roleNote: 'Custom-quartet victim option: haunted creator overtaken by the consequences of his laboratory work.',
        ready: true,
      },
      {
        id: 'elizabeth-lavenza',
        label: 'Elizabeth Lavenza',
        roleNote: 'Custom-quartet victim option: bride silenced on the night a promised companion was destroyed.',
        ready: true,
      },
      {
        id: 'henry-clerval',
        label: 'Henry Clerval',
        roleNote: 'Custom-quartet victim option: loyal scholar found dead far from home amid torn notebooks.',
        ready: true,
      },
    ],
    mechanicReadiness: {
      storyPageReady: true,
      chapter1CluesReady: true,
      chapter2WitnessesReady: true,
      chapter3WordsReady: true,
      chapter4CipherReady: true,
    },
  },

  // FOUR ADDITIONS (ADDED ONE AT A TIME — SHERLOCK HOLMES NOW READY)
  {
    id: 'sherlock-holmes',
    pageId: 'story:sherlock-holmes',
    title: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: 1892,
    isClassicPreset: false,
    additionNumber: 5,
    status: 'ready',
    editionNote: 'Smoke Slate Cloth · Gold-Foil Magnifying Emblem',
    symbolLabel: 'Magnifying Lens',
    spineColor: '#263238',
    readerBookId: 'sherlock-holmes',
    archivalSummary:
      'Victorian London, Baker Street, misty country estates, mysterious clients, forensic traces, and analytical deduction. Complete twelve-story codex, six-character witness pool, four secondary suspects, eight optional evidence props, clue cards, quiz bank, and mystery themes.',
    victimSlots: SHERLOCK_VICTIM_SLOTS,
    mechanicReadiness: {
      storyPageReady: true,
      chapter1CluesReady: true,
      chapter2WitnessesReady: true,
      chapter3WordsReady: true,
      chapter4CipherReady: true,
    },
  },
  {
    id: 'pride-and-prejudice',
    pageId: 'story:pride-and-prejudice',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    isClassicPreset: false,
    additionNumber: 6,
    status: 'ready',
    editionNote: 'Regency Sage Linen · Gold-Foil Wax Seal Emblem',
    symbolLabel: 'Regency Wax Seal',
    spineColor: '#2C4234',
    readerBookId: 'pride-and-prejudice',
    archivalSummary:
      'Regency England country estates, drawing rooms, assembly balls, handwritten letters, reputation, inheritance, and concealed relationships. Complete twenty-eight-chapter codex, six-character witness pool, six secondary suspects, eight optional evidence props, eight clue cards, quiz bank, and six mystery themes.',
    victimSlots: PRIDE_VICTIM_SLOTS,
    mechanicReadiness: {
      storyPageReady: true,
      chapter1CluesReady: true,
      chapter2WitnessesReady: true,
      chapter3WordsReady: true,
      chapter4CipherReady: true,
    },
  },
  {
    id: 'the-three-musketeers',
    pageId: 'story:the-three-musketeers',
    title: 'The Three Musketeers',
    author: 'Alexandre Dumas',
    year: 1844,
    isClassicPreset: false,
    additionNumber: 7,
    status: 'ready',
    editionNote: 'Royal Cobalt Morocco · Gold-Foil Fleur-de-Lis Crest',
    symbolLabel: 'Fleur-de-Lis Seal',
    spineColor: '#1E2D4A',
    readerBookId: 'the-three-musketeers',
    archivalSummary:
      'Seventeenth-century France—Paris, royal courts, military lodgings, taverns, secret meetings, espionage, concealed identities, and coded correspondence. Complete unabridged codex, six-character witness pool, six secondary suspects, eight optional evidence props, eight clue cards, quiz bank, and six mystery themes.',
    victimSlots: MUSKETEERS_VICTIM_SLOTS,
    mechanicReadiness: {
      storyPageReady: true,
      chapter1CluesReady: true,
      chapter2WitnessesReady: true,
      chapter3WordsReady: true,
      chapter4CipherReady: true,
    },
  },
  {
    id: 'peter-pan',
    pageId: 'story:peter-pan',
    title: 'Peter Pan and Wendy',
    author: 'J. M. Barrie',
    year: 1911,
    isClassicPreset: false,
    additionNumber: 8,
    status: 'ready',
    editionNote: 'Midnight Pine Leather · Starlight & Shadow Gilt Crest',
    symbolLabel: 'Second Star & Shadow',
    spineColor: '#1A3B36',
    readerBookId: 'peter-pan',
    archivalSummary:
      'Neverland and the Bloomsbury nursery—the open window, the Home Under the Ground, the Mermaids’ Lagoon, Marooners’ Rock, and the Jolly Roger. Complete seventeen-chapter codex, six-character witness pool, seven secondary suspects, nine optional evidence props, nine clue cards, quiz bank, and six mystery themes.',
    victimSlots: PETER_PAN_VICTIM_SLOTS,
    mechanicReadiness: {
      storyPageReady: true,
      chapter1CluesReady: true,
      chapter2WitnessesReady: true,
      chapter3WordsReady: true,
      chapter4CipherReady: true,
    },
  },
];

export function getStoryCatalogEntry(id: LiteraryStoryId): StoryExpansionEntry {
  return (
    STORY_EXPANSION_CATALOG.find((entry) => entry.id === id) ||
    STORY_EXPANSION_CATALOG[0]
  );
}

export function parseStoryPageId(pageId: PageId | string): LiteraryStoryId | null {
  if (typeof pageId !== 'string' || !pageId.startsWith('story:')) return null;
  const candidate = pageId.slice('story:'.length) as LiteraryStoryId;
  return STORY_EXPANSION_CATALOG.some((entry) => entry.id === candidate)
    ? candidate
    : null;
}

export function createClassicPresetSetupState(): HostStorySetupState {
  return {
    mode: 'classic-preset',
    selectedStoryIds: [...CLASSIC_PRESET_STORY_IDS],
    selectedVictimStoryId: 'alice-in-wonderland',
    selectedVictimId: 'alice',
    selectedVictimName: 'Alice',
    status: 'preset-active',
    hostReviewApproved: true,
    hostReviewNotes:
      'Classic Four-Story Preset active. Original chapters, clues, witnesses, and final cipher are preserved unchanged.',
  };
}
