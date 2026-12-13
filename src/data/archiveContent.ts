import coverAliceImg from '../assets/images/cover_alice_burgundy_1796152748458.jpg';
import coverGatsbyImg from '../assets/images/cover_gatsby_mahogany_1796152749833.jpg';
import coverRomeoImg from '../assets/images/cover_romeo_oxblood_1796152749968.jpg';
import coverFrankensteinImg from '../assets/images/cover_frankenstein_umber_1796152750994.jpg';
import witnessWhiteRabbitImg from '../assets/images/witness_white_rabbit_1796148411905.jpg';
import witnessRomeoImg from '../assets/images/witness_romeo_montague_1796148413437.jpg';
import witnessGatsbyImg from '../assets/images/witness_jay_gatsby_1796148412719.jpg';
import witnessMadHatterImg from '../assets/images/witness_mad_hatter_1796148411813.jpg';
import witnessCreatureImg from '../assets/images/witness_the_creature_1796148414068.jpg';
import witnessDaisyImg from '../assets/images/witness_daisy_buchanan_1796148412332.jpg';
import {
  BookClue,
  Chapter3Question,
  Chapter4SymbolId,
  ChecklistItem,
  EditableTexts,
  EnvelopeState,
  EvidenceItem,
  HostNarrationBlock,
  NavItem,
  ScheduleItem,
  UnknownWorkCard,
  WitnessProfile,
} from '../types/archive';

export const NAV_ITEMS: NavItem[] = [
  { id: 'prologue', label: 'PROLOGUE', shortLabel: 'Prologue', isChapter: true },
  { id: 'four-stories', label: 'FOUR STORIES', shortLabel: 'Four Stories', isChapter: true },
  { id: 'witnesses', label: 'THE WITNESSES', shortLabel: 'The Witnesses', isChapter: true },
  { id: 'six-word-story', label: 'SIX-WORD STORY', shortLabel: 'Six-Word Story', isChapter: true },
  { id: 'final-cipher', label: 'FINAL CIPHER', shortLabel: 'Final Cipher', isChapter: true },
  { id: 'epilogue', label: 'EPILOGUE', shortLabel: 'Epilogue', isChapter: true },
];

export const CHAPTER1_CLUE_CARD_SHEETS = [
  {
    id: 'sheet-1',
    label: 'Clue Sheet I (Envelopes I & II)',
    imageUrl: '/assets/aistudio/1_a4bf23f8.png',
  },
  {
    id: 'sheet-2',
    label: 'Clue Sheet II (Envelopes III & IV)',
    imageUrl: '/assets/aistudio/2_daf9f28c.png',
  },
  {
    id: 'sheet-3',
    label: 'Clue Sheet III (Envelopes V & VI)',
    imageUrl: '/assets/aistudio/3_8a87c5f0.png',
  },
] as const;

export const CHAPTER1_ENVELOPE_CLUES: Record<
  string,
  {
    sheetId: 'sheet-1' | 'sheet-2' | 'sheet-3';
    sheetImageUrl: string;
    sheetLabel: string;
    accentColor: string;
    cards: string[];
  }
> = {
  'env-1': {
    sheetId: 'sheet-1',
    sheetImageUrl: '/assets/aistudio/1_a4bf23f8.png',
    sheetLabel: 'Clue Sheet I · Left Columns',
    accentColor: '#5F1824',
    cards: [
      'Time is always running, but never quite where it should be',
      'Someone throws extravagant parties.',
      'A man creates and then fears what he has made.',
      'Two families have a rivalry that has lasted for generations.',
    ],
  },
  'env-2': {
    sheetId: 'sheet-1',
    sheetImageUrl: '/assets/aistudio/1_a4bf23f8.png',
    sheetLabel: 'Clue Sheet I · Right Columns',
    accentColor: '#B38A3F',
    cards: [
      'A drink and a little cake can change size.',
      'A distant green light becomes a symbol of something out of reach.',
      'A search for the one who gave him existence',
      'A young woman speaks to someone below her window.',
    ],
  },
  'env-3': {
    sheetId: 'sheet-2',
    sheetImageUrl: '/assets/aistudio/2_daf9f28c.png',
    sheetLabel: 'Clue Sheet II · Left Columns',
    accentColor: '#B37882',
    cards: [
      'A feline friend can disappear almost completely.',
      'A yellow automobile causes a tragic turning point.',
      'A demand for companionship becomes a threat for terrible consequences.',
      'Two people fall in love.',
    ],
  },
  'env-4': {
    sheetId: 'sheet-2',
    sheetImageUrl: '/assets/aistudio/2_daf9f28c.png',
    sheetLabel: 'Clue Sheet II · Right Columns',
    accentColor: '#C87878',
    cards: [
      'A gathering around a table involves endless tea.',
      'Money and social status hide unhappiness.',
      'An unusual being learns about humanity.',
      'A religious figure secretly helps a couple.',
    ],
  },
  'env-5': {
    sheetId: 'sheet-3',
    sheetImageUrl: '/assets/aistudio/3_8a87c5f0.png',
    sheetLabel: 'Clue Sheet III · Left Columns',
    accentColor: '#233E30',
    cards: [
      "A royal has a fondness for demanding people's heads.",
      'Jazz, excess and extravagant lifestyles.',
      'Sometimes, mortality is the better deal.',
      'A message fails to reach its intended recipient.',
    ],
  },
  'env-6': {
    sheetId: 'sheet-3',
    sheetImageUrl: '/assets/aistudio/3_8a87c5f0.png',
    sheetLabel: 'Clue Sheet III · Right Columns',
    accentColor: '#7B5237',
    cards: [
      'The entrance to a world begins with something ordinary.',
      'A man builds an entire life around a dream.',
      'His greatest achievement becomes his greatest nightmare.',
      'A potion is mistaken for something much more final.',
    ],
  },
};

export type Chapter1ClueStoryKey = 'alice' | 'gatsby' | 'frankenstein' | 'romeo';

const CLUE_STORY_CYCLE: Chapter1ClueStoryKey[] = ['alice', 'gatsby', 'frankenstein', 'romeo'];

export const CHAPTER1_CLUE_WORK_BY_TEXT: Record<string, Chapter1ClueStoryKey> = Object.fromEntries(
  Object.values(CHAPTER1_ENVELOPE_CLUES).flatMap((env) =>
    env.cards.map((cardText, idx) => [cardText, CLUE_STORY_CYCLE[idx % 4]])
  )
);

// Adaptive 3-Player Mode: all 24 clue cards redistributed evenly into 3 envelopes (8 cards each)
export const CHAPTER1_3PLAYER_ENVELOPE_CLUES: Record<
  string,
  {
    sheetId: 'sheet-1' | 'sheet-2' | 'sheet-3';
    sheetImageUrl: string;
    sheetLabel: string;
    accentColor: string;
    cards: string[];
  }
> = {
  'env-1': {
    sheetId: 'sheet-1',
    sheetImageUrl: '/assets/aistudio/1_a4bf23f8.png',
    sheetLabel: 'Clue Sheet I · Extended Packet (8 Clues)',
    accentColor: '#5F1824',
    cards: [
      'Time is always running, but never quite where it should be',
      'Someone throws extravagant parties.',
      'A man creates and then fears what he has made.',
      'Two families have a rivalry that has lasted for generations.',
      'A drink and a little cake can change size.',
      'A distant green light becomes a symbol of something out of reach.',
      'A search for the one who gave him existence',
      'A young woman speaks to someone below her window.',
    ],
  },
  'env-2': {
    sheetId: 'sheet-2',
    sheetImageUrl: '/assets/aistudio/2_daf9f28c.png',
    sheetLabel: 'Clue Sheet II · Extended Packet (8 Clues)',
    accentColor: '#B38A3F',
    cards: [
      'A feline friend can disappear almost completely.',
      'A yellow automobile causes a tragic turning point.',
      'A demand for companionship becomes a threat for terrible consequences.',
      'Two people fall in love.',
      'A gathering around a table involves endless tea.',
      'Money and social status hide unhappiness.',
      'An unusual being learns about humanity.',
      'A religious figure secretly helps a couple.',
    ],
  },
  'env-3': {
    sheetId: 'sheet-3',
    sheetImageUrl: '/assets/aistudio/3_8a87c5f0.png',
    sheetLabel: 'Clue Sheet III · Extended Packet (8 Clues)',
    accentColor: '#233E30',
    cards: [
      "A royal has a fondness for demanding people's heads.",
      'Jazz, excess and extravagant lifestyles.',
      'Sometimes, mortality is the better deal.',
      'A message fails to reach its intended recipient.',
      'The entrance to a world begins with something ordinary.',
      'A man builds an entire life around a dream.',
      'His greatest achievement becomes his greatest nightmare.',
      'A potion is mistaken for something much more final.',
    ],
  },
};

// Chapter I — Six Physical Envelopes (Guest-facing, zero spoilers)
export const INITIAL_CHAPTER1_ENVELOPES: EnvelopeState[] = [
  { id: 'env-1', romanNumeral: 'I', label: 'Envelope I', status: 'not-opened', hostNote: '' },
  { id: 'env-2', romanNumeral: 'II', label: 'Envelope II', status: 'not-opened', hostNote: '' },
  { id: 'env-3', romanNumeral: 'III', label: 'Envelope III', status: 'not-opened', hostNote: '' },
  { id: 'env-4', romanNumeral: 'IV', label: 'Envelope IV', status: 'not-opened', hostNote: '' },
  { id: 'env-5', romanNumeral: 'V', label: 'Envelope V', status: 'not-opened', hostNote: '' },
  { id: 'env-6', romanNumeral: 'VI', label: 'Envelope VI', status: 'not-opened', hostNote: '' },
];

// Chapter I — Four Unidentified Literary Works
export const CHAPTER1_UNKNOWN_WORKS: UnknownWorkCard[] = [
  {
    id: 'unknown-1',
    heading: 'Unknown Work I',
    symbol: 'red-rose',
    symbolTitle: 'A Red Rose',
  },
  {
    id: 'unknown-2',
    heading: 'Unknown Work II',
    symbol: 'green-light',
    symbolTitle: 'A Green Light',
  },
  {
    id: 'unknown-3',
    heading: 'Unknown Work III',
    symbol: 'creature',
    symbolTitle: "A Creature's Silhouette",
  },
  {
    id: 'unknown-4',
    heading: 'Unknown Work IV',
    symbol: 'white-rabbit',
    symbolTitle: 'A White Rabbit',
  },
];

export const CHAPTER1_REVEAL_VOLUMES = [
  {
    id: 'romeo-and-juliet',
    title: 'Romeo and Juliet',
    author: 'William Shakespeare',
    year: '1597',
    symbol: 'red-rose' as const,
    symbolTitle: 'A Red Rose',
    bindingColor: '#561E23',
    editionNote: 'Oxblood Morocco Leather · Raised Bands',
    coverUrl: coverRomeoImg,
  },
  {
    id: 'the-great-gatsby',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    year: '1925',
    symbol: 'green-light' as const,
    symbolTitle: 'A Green Light',
    bindingColor: '#3D2418',
    editionNote: 'Walnut Mahogany Leather · Embossed Gold Crest',
    coverUrl: coverGatsbyImg,
  },
  {
    id: 'frankenstein',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    year: '1818',
    symbol: 'creature' as const,
    symbolTitle: "A Creature's Silhouette",
    bindingColor: '#362D1D',
    editionNote: 'Aged Umber Calfskin · Blind-Tooled Border',
    coverUrl: coverFrankensteinImg,
  },
  {
    id: 'alice-in-wonderland',
    title: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    year: '1865',
    symbol: 'white-rabbit' as const,
    symbolTitle: 'A White Rabbit',
    bindingColor: '#561A20',
    editionNote: 'Deep Burgundy Cloth · Gilt-Stamped Spine',
    coverUrl: coverAliceImg,
  },
];

// Chapter II — Witness Profiles Ordered Without Leading With Wonderland
export const WITNESS_PROFILES: WitnessProfile[] = [
  {
    id: 'romeo-montague',
    numberLabel: 'WITNESS 01',
    name: 'Romeo Montague',
    origin: 'Romeo and Juliet',
    portraitUrl: witnessRomeoImg,
    statement: `Dusk had scarcely settled upon the courtyard when a hooded messenger pressed a wax-sealed letter into my palm, swearing me by honour to lay it beneath the cold stone bench beside the laurel hedge.

Whether the errand served lovers divided by ancient blood or a desperate soul standing at death’s threshold, I was not told, and I scorn to break another’s seal.

When I reached the orchard gate, the stone bench stood deserted beneath a silver rind of moon, yet the air felt heavy with sudden stillness.

As I turned back toward the ivy wall near the garden stone arch, a faint stir troubled the leaves—followed by a sharp, choked gasp that made me think too bitterly of apothecaries, cold stone, and messages that come too late.

Someone hurried past the garden masonry bearing something small in glass, yet no torch answered them.

I left the letter untouched where my oath had bound me to place it, praying I had not carried doom in wax.`,
    questionA: 'Who entrusted you with that wax-sealed letter?',
    questionB: 'When you heard that choked gasp near the wall, why did you not look?',
  },
  {
    id: 'jay-gatsby',
    numberLabel: 'WITNESS 02',
    name: 'Jay Gatsby',
    origin: 'The Great Gatsby',
    portraitUrl: witnessGatsbyImg,
    statement: `I found a visitor lingering alone beside the tall mahogany shelves in the library—not one of the usual crowd who drift in for the music and the champagne, old sport.

Something in the visitor’s pale bearing struck me as strangely grave, like someone standing at the edge of an irrevocable hour.

We spoke briefly beneath the brass lamp. The stranger asked me whether any wealth or willpower could ever call a breath back—or rewrite an ending once the ink has already dried upon the page.

I told them a man can repeat anything if he reaches hard enough, yet even my guest seemed unconvinced that time ever surrenders what it has taken.

They stepped toward the velvet curtains before I could press my point, glancing nervously over one shoulder as though someone else were waiting there.

Afterward, I noticed a torn corner of folded paper beside the writing blotter and slipped it into my waistcoat, assuming it had been left for me—though my fingers came away faintly damp.`,
    questionA: 'What exactly did this visitor ask about calling a breath back or rewriting an ending?',
    questionB: 'What did you see on the folded sheet you pocketed from the desk?',
  },
  {
    id: 'the-creature',
    numberLabel: 'WITNESS 03',
    name: 'The Creature',
    origin: 'Frankenstein',
    portraitUrl: witnessCreatureImg,
    statement: `I kept within the damp shadow of the garden wall, where the evergreens shield me from the harsh stare of lamps.

Through a break in the masonry I beheld a slender human figure falter beneath the stone arch—small and delicate in the moonlight, pressing one hand against a dark stain spread across a folded sheet.

Before I could decide whether to step forward, a second shadowed shape knelt quickly beside them. In its pale, gloved hand it held a slender glass phial that caught the moon; nearby, cold golden metal glinted among the fallen leaves.

I heard no cry of pursuit, only the terrible quiet that follows a mortal blow—or a desperate vigil beside one already cold.

I retreated deeper into the laurel. Experience has taught me that mortals look upon my frame and read murder into my mere presence; had I approached, they would have blamed these hands for the blood upon the stones.

I cannot swear whether the figure bearing that phial brought ruin or a strange deliverance—only that what lay before me belonged truly to death.`,
    questionA: 'Did the shadow holding the slender phial strike the fallen figure, or tend to them?',
    questionB: 'How certain are you that the dark stain on the stone and paper was real blood?',
  },
  {
    id: 'daisy-buchanan',
    numberLabel: 'WITNESS 04',
    name: 'Daisy Buchanan',
    origin: 'The Great Gatsby',
    portraitUrl: witnessDaisyImg,
    statement: `I saw Jay sweep out of that dreary library looking positively radiant, as though he had just hosted half of West Egg and charmed every soul in the room.

Naturally he insisted our caller had come merely to ask his philosophy on turning back clocks—honestly, Jay has the most exhausting habit of mistaking panic for admiration.

From the doorway I caught only the briefest glimpse of a pale coat hurrying away past the heavy velvet drapes toward the garden wing, looking dreadfully shaken and clutching paper to their ribs.

Whoever it was did not stay to flatter him—not for a single second.

And before Jay came strolling out to boast to me, I noticed the silver letter opener pushed askew beside the blotter, and saw Jay hastily fold up a stained corner of paper and tuck it inside his waistcoat.

I do wish he wouldn’t pocket evidence as though it were a party favour.`,
    questionA: 'Was there anything else disturbed on the writing table besides the silver opener?',
    questionB: 'Why are you so sure Jay misread what frightened his visitor?',
  },
  {
    id: 'white-rabbit',
    numberLabel: 'WITNESS 05',
    name: 'White Rabbit',
    origin: "Alice's Adventures in Wonderland",
    portraitUrl: witnessWhiteRabbitImg,
    statement: `I was hurrying along the eastern corridor—already twelve minutes behind my pocket-watch, or possibly a whole quarter-hour—when I heard Her Grace’s voice thunder across the conservatory.

Something terrible had happened just outside the garden arch beside the side gallery. Someone lay motionless upon the stones, pale as winter parchment, with crimson soaked into a folded sheet beside a small golden key.

My heart nearly stopped upon the flagstones! I thought at once of the “DRINK ME” bottle from our own hall—yet a different phial glinted near the skirting, narrower and utterly unfamiliar to me.

Please understand, I dared not linger! If Her Grace found me standing beside blood and stopped clocks, she would have shouted for my head within three ticks of the chimes.

Someone whispered my name in the dark, or perhaps only the wind stirred the ivy beside the garden passage as footsteps drew near.

I cannot tell you who brought the strange bottle, nor whose hand struck first—I adjusted my collar and bolted down the eastern passage before the hour struck.`,
    questionA: 'How could you tell that narrow phial was different from the "DRINK ME" bottle?',
    questionB: 'Did you hear anyone return to that corridor after you fled?',
  },
  {
    id: 'mad-hatter',
    numberLabel: 'WITNESS 06',
    name: 'Mad Hatter',
    origin: "Alice's Adventures in Wonderland",
    portraitUrl: witnessMadHatterImg,
    statement: `Someone slid onto the bench at the far end of the long tea table earlier this evening, just before the second kettle went stone cold.

Pale as chalk they were—not the usual sort of pale after a bad riddle, mind you, though faces play awful tricks when time refuses to budge past six o’clock.

Most guests complain that the butter is crooked or the cups aren’t clean, yet this one kept clutching a torn page and staring at a tiny glass phial that certainly didn’t come from our tea tray.

Out of nowhere they asked whether a heart that truly stops between two ticks of a watch could ever start beating again on the third.

I said when Time himself stops speaking to you, endings look terribly permanent—until somebody unscrews the mainspring.

When I looked down to wind my watch again, the chair was empty, the torn page lay fluttering, and the strange little phial had vanished toward the house.`,
    questionA: 'You noticed that phial wasn’t from your tea tray—how did it differ from "DRINK ME"?',
    questionB: 'Why did someone ask you whether a stopped heart could beat again on the third tick?',
  },
];

// Chapter II — Exact Neutral Evidence Items
export const EVIDENCE_ITEMS: EvidenceItem[] = [
  {
    id: 'golden-key',
    numberLabel: 'EVIDENCE 01',
    title: 'THE GOLDEN KEY',
    description:
      'A small golden key bearing an engraved rabbit, recovered upon the stones beside the garden arch.',
  },
  {
    id: 'glass-bottle',
    numberLabel: 'EVIDENCE 02',
    title: 'THE GLASS BOTTLE',
    description:
      'A small glass bottle with a weathered paper label reading "DRINK ME", discovered beside the garden arch.',
  },
  {
    id: 'sealed-letter',
    numberLabel: 'EVIDENCE 03',
    title: 'THE SEALED LETTER',
    description:
      'A wax-sealed letter found tucked beneath the courtyard stone bench, reading: "Some doors are opened only once."',
  },
  {
    id: 'stained-paper',
    numberLabel: 'EVIDENCE 04',
    title: 'THE STAINED PAPER',
    description:
      'A folded piece of library stationery stained with genuine crimson blood—with one damp corner noticeably torn away.',
  },
  {
    id: 'silver-letter-opener',
    numberLabel: 'EVIDENCE 05',
    title: 'THE SILVER LETTER OPENER',
    description:
      'A silver letter opener found knocked askew beside an overturned inkwell on the private library desk.',
  },
  {
    id: 'torn-manuscript',
    numberLabel: 'EVIDENCE 06',
    title: 'THE TORN MANUSCRIPT',
    description:
      'A torn page from an unidentified manuscript left near the tea table, speaking of fixed endings and the faint possibility of a second beginning.',
  },
];

// Chapter III — 36-Question Literary Examination (24 Original + 12 Level 1 Easier Clues)
// Presentation & distribution order keeps all 4 books mixed with zero consecutive repeats
// and 2 Level 1 clues in every round of 6 so each of 6 guests encounters all 4 stories.
export const CHAPTER3_QUIZ_SEQUENCE: number[] = [
  // Round 1
  25, 2, 3, 34, 1, 7,
  // Round 2
  6, 35, 26, 11, 9, 4,
  // Round 3
  14, 10, 31, 13, 36, 22,
  // Round 4
  20, 28, 15, 29, 17, 8,
  // Round 5
  32, 18, 16, 19, 24, 33,
  // Round 6
  5, 12, 21, 23, 27, 30,
];

const ORIGINAL_CHAPTER3_QUESTIONS: Chapter3Question[] = [
  {
    id: 1,
    numberLabel: 'QUESTION 01',
    bookTitle: "Alice's Adventures in Wonderland",
    prompt: 'Which creature vanishes slowly, leaving only its grin behind in the branches?',
    options: {
      A: 'The March Hare',
      B: 'The Mock Turtle',
      C: 'The Cheshire Cat',
      D: 'The Dormouse',
    },
  },
  {
    id: 2,
    numberLabel: 'QUESTION 02',
    bookTitle: 'Romeo and Juliet',
    prompt: 'Which Capulet kinsman fatally wounds Mercutio in the street brawl?',
    options: {
      A: 'Count Paris',
      B: 'Tybalt',
      C: 'Sampson',
      D: 'Gregory',
    },
  },
  {
    id: 3,
    numberLabel: 'QUESTION 03',
    bookTitle: 'The Great Gatsby',
    prompt: 'Who was Jay Gatsby’s great lost love before the war, now living across the bay in East Egg?',
    options: {
      A: 'Daisy Buchanan',
      B: 'Jordan Baker',
      C: 'Myrtle Wilson',
      D: 'Catherine McKee',
    },
  },
  {
    id: 4,
    numberLabel: 'QUESTION 04',
    bookTitle: 'Frankenstein',
    prompt: 'To which Arctic explorer does Victor Frankenstein recount his tragic history aboard ship?',
    options: {
      A: 'Henry Clerval',
      B: 'Alphonse Frankenstein',
      C: 'M. Waldman',
      D: 'Robert Walton',
    },
  },
  {
    id: 5,
    numberLabel: 'QUESTION 05',
    bookTitle: "Alice's Adventures in Wonderland",
    prompt: 'Who is placed on trial in the final chapters for allegedly stealing the Queen’s tarts?',
    options: {
      A: 'The White Rabbit',
      B: 'The Gryphon',
      C: 'The Knave of Hearts',
      D: 'The King of Clubs',
    },
  },
  {
    id: 6,
    numberLabel: 'QUESTION 06',
    bookTitle: 'The Great Gatsby',
    prompt: 'In which Long Island village does Jay Gatsby’s grand mansion stand?',
    options: {
      A: 'East Egg',
      B: 'West Egg',
      C: 'Montauk Point',
      D: 'Oyster Bay',
    },
  },
  {
    id: 7,
    numberLabel: 'QUESTION 07',
    bookTitle: 'Romeo and Juliet',
    prompt: 'Which famous reflection does Juliet speak upon the balcony regarding names?',
    options: {
      A: 'A crown without a kingdom is still gold',
      B: 'A rose by any other word would smell as sweet',
      C: 'A promise spoken quietly carries furthest',
      D: 'A name carved in stone outlives its bearer',
    },
  },
  {
    id: 8,
    numberLabel: 'QUESTION 08',
    bookTitle: 'Frankenstein',
    prompt: 'Which epic poem discovered in a leathern portmanteau deeply shapes the Creature’s understanding of his own existence?',
    options: {
      A: 'Milton’s Paradise Lost',
      B: 'Homer’s Odyssey',
      C: 'Dante’s Inferno',
      D: 'Virgil’s Aeneid',
    },
  },
  {
    id: 9,
    numberLabel: 'QUESTION 09',
    bookTitle: 'The Great Gatsby',
    prompt: 'What profession brings the narrator East in the spring of 1922?',
    options: {
      A: 'Architecture',
      B: 'Newspaper editing',
      C: 'The bond business',
      D: 'Maritime law',
    },
  },
  {
    id: 10,
    numberLabel: 'QUESTION 10',
    bookTitle: "Alice's Adventures in Wonderland",
    prompt: 'What task are the playing-card gardeners frantically performing near the entrance of the Queen’s garden?',
    options: {
      A: 'Carving wooden chess pieces',
      B: 'Polishing golden doorknobs',
      C: 'Trimming thorn hedges into crowns',
      D: 'Painting white roses red',
    },
  },
  {
    id: 11,
    numberLabel: 'QUESTION 11',
    bookTitle: 'Romeo and Juliet',
    prompt: 'Who secretly marries Romeo and Juliet and later provides Juliet with the sleeping potion?',
    options: {
      A: 'Benvolio',
      B: 'Escalus, Prince of Verona',
      C: 'Friar Laurence',
      D: 'Count Paris',
    },
  },
  {
    id: 12,
    numberLabel: 'QUESTION 12',
    bookTitle: 'Frankenstein',
    prompt: 'Who is the youngest Frankenstein brother, tragically lost near Geneva?',
    options: {
      A: 'Ernest Frankenstein',
      B: 'William Frankenstein',
      C: 'Justine Moritz',
      D: 'Felix De Lacey',
    },
  },
  {
    id: 13,
    numberLabel: 'QUESTION 13',
    bookTitle: 'The Great Gatsby',
    prompt: 'What desolate industrial stretch lies halfway between West Egg and New York?',
    options: {
      A: 'The Queensboro Marsh',
      B: 'The Valley of Ashes',
      C: 'The Iron Docks',
      D: 'The Sound Flats',
    },
  },
  {
    id: 14,
    numberLabel: 'QUESTION 14',
    bookTitle: 'Romeo and Juliet',
    prompt: 'In which Italian city are the feuding houses of Montague and Capulet set?',
    options: {
      A: 'Venice',
      B: 'Florence',
      C: 'Padua',
      D: 'Verona',
    },
  },
  {
    id: 15,
    numberLabel: 'QUESTION 15',
    bookTitle: "Alice's Adventures in Wonderland",
    prompt: 'How does Alice first enter the subterranean world of Wonderland?',
    options: {
      A: 'Through a painted mirror above the drawing-room hearth',
      B: 'Down a rabbit-hole beneath a hedge',
      C: 'Inside an abandoned garden conservatory',
      D: 'Across a frozen pond behind the library',
    },
  },
  {
    id: 16,
    numberLabel: 'QUESTION 16',
    bookTitle: 'Frankenstein',
    prompt: 'Which cottager family does the Creature secretly observe and assist from his hovel?',
    options: {
      A: 'The Krempe household',
      B: 'The De Lacey family',
      C: 'The Beaufort family',
      D: 'The Kirwin household',
    },
  },
  {
    id: 17,
    numberLabel: 'QUESTION 17',
    bookTitle: 'Romeo and Juliet',
    prompt: 'According to Friar Laurence, how long will Juliet remain in a death-like sleep after drinking the vial?',
    options: {
      A: 'Twelve full nights',
      B: 'Three days and three nights',
      C: 'Forty-two hours (two and forty hours)',
      D: 'Seven sunset cycles',
    },
  },
  {
    id: 18,
    numberLabel: 'QUESTION 18',
    bookTitle: 'The Great Gatsby',
    prompt: 'Who narrates the events of The Great Gatsby?',
    options: {
      A: 'George Wilson',
      B: 'Jordan Baker',
      C: 'Nick Carraway',
      D: 'Meyer Wolfsheim',
    },
  },
  {
    id: 19,
    numberLabel: 'QUESTION 19',
    bookTitle: "Alice's Adventures in Wonderland",
    prompt: 'What are used as mallets and balls in the Queen of Hearts’ croquet match?',
    options: {
      A: 'Ivory canes and painted wooden spheres',
      B: 'Live flamingos and hedgehogs',
      C: 'Umbrella handles and croquet corks',
      D: 'Silver spoons and brass marbles',
    },
  },
  {
    id: 20,
    numberLabel: 'QUESTION 20',
    bookTitle: 'Frankenstein',
    prompt: 'At which university does Victor Frankenstein pursue his secret studies in natural philosophy?',
    options: {
      A: 'The University of Geneva',
      B: 'The University of Ingolstadt',
      C: 'The University of Edinburgh',
      D: 'The University of Oxford',
    },
  },
  {
    id: 21,
    numberLabel: 'QUESTION 21',
    bookTitle: 'Romeo and Juliet',
    prompt: 'To which city is Romeo banished after the duel?',
    options: {
      A: 'Milan',
      B: 'Naples',
      C: 'Mantua',
      D: 'Bologna',
    },
  },
  {
    id: 22,
    numberLabel: 'QUESTION 22',
    bookTitle: "Alice's Adventures in Wonderland",
    prompt: 'What question does the Caterpillar ask Alice when she first meets him upon the mushroom?',
    options: {
      A: 'Where are you going?',
      B: 'Have you seen the Queen?',
      C: 'Who are you?',
      D: 'Why have you come so far?',
    },
  },
  {
    id: 23,
    numberLabel: 'QUESTION 23',
    bookTitle: 'The Great Gatsby',
    prompt: 'Toward what distant object does Gatsby stretch out his arms across the dark water?',
    options: {
      A: 'A lantern on a passing ferry',
      B: 'A green light at the end of a dock',
      C: 'The spire of a stone lighthouse',
      D: 'A silver mooring buoy',
    },
  },
  {
    id: 24,
    numberLabel: 'QUESTION 24',
    bookTitle: 'Frankenstein',
    prompt: 'Where does the final pursuit between Victor Frankenstein and the Creature conclude?',
    options: {
      A: 'The Arctic ice near the North Pole',
      B: 'A monastery in the Swiss Alps',
      C: 'The ruins of Orkney Island',
      D: 'A harbour along the Rhine',
    },
  },
];

const LEVEL1_CHAPTER3_QUESTIONS: Chapter3Question[] = [
  {
    id: 25,
    numberLabel: 'QUESTION 25',
    bookTitle: "Alice's Adventures in Wonderland",
    prompt: 'What animal does Alice follow down the rabbit hole?',
    options: {
      A: 'A white rabbit',
      B: 'A black cat',
      C: 'A talking mouse',
      D: 'A golden bird',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 26,
    numberLabel: 'QUESTION 26',
    bookTitle: "Alice's Adventures in Wonderland",
    prompt: 'What is the name of the grinning cat Alice meets?',
    options: {
      A: 'The Persian Cat',
      B: 'The Cheshire Cat',
      C: 'The Garden Cat',
      D: 'The Midnight Cat',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 27,
    numberLabel: 'QUESTION 27',
    bookTitle: "Alice's Adventures in Wonderland",
    prompt: 'What does the Queen of Hearts particularly enjoy threatening?',
    options: {
      A: 'Exile',
      B: 'Imprisonment',
      C: 'Execution',
      D: 'Banishment',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 28,
    numberLabel: 'QUESTION 28',
    bookTitle: 'The Great Gatsby',
    prompt: 'What is Gatsby famous for hosting?',
    options: {
      A: 'Lavish parties',
      B: 'Political meetings',
      C: 'Charity auctions',
      D: 'Garden competitions',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 29,
    numberLabel: 'QUESTION 29',
    bookTitle: 'The Great Gatsby',
    prompt: "What is the first name of Gatsby's great love?",
    options: {
      A: 'Myrtle',
      B: 'Jordan',
      C: 'Catherine',
      D: 'Daisy',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 30,
    numberLabel: 'QUESTION 30',
    bookTitle: 'The Great Gatsby',
    prompt: 'In which decade is The Great Gatsby set?',
    options: {
      A: 'The 1890s',
      B: 'The 1920s',
      C: 'The 1940s',
      D: 'The 1960s',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 31,
    numberLabel: 'QUESTION 31',
    bookTitle: 'Romeo and Juliet',
    prompt: 'In which Italian city does Romeo and Juliet take place?',
    options: {
      A: 'Venice',
      B: 'Florence',
      C: 'Verona',
      D: 'Rome',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 32,
    numberLabel: 'QUESTION 32',
    bookTitle: 'Romeo and Juliet',
    prompt: 'Which two families are enemies?',
    options: {
      A: 'The Montagues and the Capulets',
      B: 'The Montagues and the Medici',
      C: 'The Capulets and the Rossettis',
      D: 'The Medici and the Rossettis',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 33,
    numberLabel: 'QUESTION 33',
    bookTitle: 'Romeo and Juliet',
    prompt: 'At whose party do Romeo and Juliet first meet?',
    options: {
      A: "The Prince's",
      B: "The Montagues'",
      C: "Friar Laurence's",
      D: "The Capulets'",
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 34,
    numberLabel: 'QUESTION 34',
    bookTitle: 'Frankenstein',
    prompt: 'What is the first name of the scientist who creates the Creature?',
    options: {
      A: 'Henry',
      B: 'Victor',
      C: 'Robert',
      D: 'William',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 35,
    numberLabel: 'QUESTION 35',
    bookTitle: 'Frankenstein',
    prompt: 'What does the Creature ask Victor to create for him?',
    options: {
      A: 'A home',
      B: 'A new identity',
      C: 'A companion',
      D: 'A family name',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
  {
    id: 36,
    numberLabel: 'QUESTION 36',
    bookTitle: 'Frankenstein',
    prompt: 'In which country was Victor Frankenstein born and raised?',
    options: {
      A: 'Germany',
      B: 'France',
      C: 'Switzerland',
      D: 'England',
    },
    tier: 'level-1',
    tierLabel: 'Level 1 – The Easier Clues',
  },
];

export const CHAPTER3_QUESTIONS: Chapter3Question[] = [
  ...ORIGINAL_CHAPTER3_QUESTIONS.map((q) => ({
    ...q,
    tier: 'original' as const,
    tierLabel: 'Original Archive Clue',
  })),
  ...LEVEL1_CHAPTER3_QUESTIONS,
];

export const CHAPTER3_QUESTIONS_IN_FLOW: Chapter3Question[] = CHAPTER3_QUIZ_SEQUENCE.map(
  (id) => CHAPTER3_QUESTIONS.find((q) => q.id === id)!
);

// Chapter IV — Guest-safe Lost Catalogue Records (no answer key mappings exposed)
export interface Chapter4CatalogueRecord {
  id: string;
  recordLabel: string;
  symbolId: Chapter4SymbolId;
  symbolTitle: string;
  clues: string[];
}

export const CHAPTER4_CATALOGUE_RECORDS: Chapter4CatalogueRecord[] = [
  {
    id: 'record-a',
    recordLabel: 'DOSSIER I — THE ROSE',
    symbolId: 'rose',
    symbolTitle: 'The Rose',
    clues: [
      'A tragedy of two young lovers.',
      'Written by William Shakespeare.',
      'First published in 1597.',
    ],
  },
  {
    id: 'record-b',
    recordLabel: 'DOSSIER II — THE CREATURE',
    symbolId: 'creature',
    symbolTitle: 'The Creature',
    clues: [
      'A story of creation, rejection and responsibility.',
      'Written by Mary Shelley.',
      'First published in 1818.',
    ],
  },
  {
    id: 'record-c',
    recordLabel: 'DOSSIER III — THE WHITE RABBIT',
    symbolId: 'rabbit',
    symbolTitle: 'The White Rabbit',
    clues: [
      'A young girl follows a curious rabbit into another world.',
      'Written by Lewis Carroll.',
      'First published in 1865.',
    ],
  },
  {
    id: 'record-d',
    recordLabel: 'DOSSIER IV — THE GREEN LIGHT',
    symbolId: 'green-light',
    symbolTitle: 'The Green Light',
    clues: [
      'A story of longing, wealth and an imagined future.',
      'Written by F. Scott Fitzgerald.',
      'First published in 1925.',
    ],
  },
];

export interface Chapter4BookOption {
  id: string;
  title: string;
  author: string;
}

export const CHAPTER4_BOOK_OPTIONS: Chapter4BookOption[] = [
  { id: 'romeo-and-juliet', title: 'Romeo and Juliet', author: 'William Shakespeare' },
  { id: 'the-great-gatsby', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald' },
  { id: 'frankenstein', title: 'Frankenstein', author: 'Mary Shelley' },
  { id: 'alice-in-wonderland', title: "Alice's Adventures in Wonderland", author: 'Lewis Carroll' },
];

// Used in Legacy/Host Reference
export const FOUR_STORY_BOOKS: BookClue[] = [
  {
    id: 'romeo-and-juliet',
    title: 'Romeo and Juliet',
    author: 'William Shakespeare',
    year: 1597,
    acceptedAliases: ['romeo and juliet', 'romeo & juliet', 'the tragedy of romeo and juliet'],
    interpretation: 'A tragedy of fate and haste.',
    spineColor: '#5B1F24',
    symbolName: 'rose',
    symbolLabel: 'Rose',
    cipherReference: 'PHYSICAL: P.773 L.2 W.6 · CODEX: P.8 L.18 W.4',
    decodedWord: 'LOOK',
  },
  {
    id: 'frankenstein',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    year: 1818,
    acceptedAliases: ['frankenstein', 'frankenstein; or, the modern prometheus', 'the modern prometheus'],
    interpretation: 'A tale of creation and consequence.',
    spineColor: '#1E3A2F',
    symbolName: 'creature',
    symbolLabel: 'Creature',
    cipherReference: 'PHYSICAL: P.18 L.2 W.5 · CODEX: P.4 L.2 W.7',
    decodedWord: 'THE',
  },
  {
    id: 'alice-in-wonderland',
    title: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    year: 1865,
    acceptedAliases: [
      "alice's adventures in wonderland",
      'alices adventures in wonderland',
      'alice in wonderland',
    ],
    interpretation: 'A journey through an impossible threshold.',
    spineColor: '#253852',
    symbolName: 'rabbit',
    symbolLabel: 'White Rabbit',
    cipherReference: 'PHYSICAL: P.74 L.8 W.4 · CODEX: P.64 L.9 W.4',
    decodedWord: 'CLOCK',
  },
  {
    id: 'the-great-gatsby',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    year: 1925,
    acceptedAliases: ['the great gatsby', 'great gatsby'],
    interpretation: 'A longing cast across dark water.',
    spineColor: '#3E331A',
    symbolName: 'green-light',
    symbolLabel: 'Green Light',
    cipherReference: 'PHYSICAL: P.58 L.32 W.11 · CODEX: P.63 L.23 W.4',
    decodedWord: 'BEHIND',
  },
];

export const DEFAULT_EDITABLE_TEXTS: EditableTexts = {
  archivistLetterTitle: 'CONFIDENTIAL INCIDENT REPORT',
  archivistLetterBody: `To those seated for the investigation,

A grave incident has occurred within the private literary archive tonight.

Inside these quiet corridors—between a velvet-curtained library lamp and the cold stones of the garden arch—evidence of genuine foul play has been discovered.

One individual met a real and violent end beneath this roof. The victim’s name, the hand that struck, and the full sequence of what followed remain withheld from the record.

Four literary works were found disturbed upon the shelves, each bound to the hour this crime unfolded.

Six physical objects have been recovered from the scene—including a wax-sealed warning beneath a garden bench, a blood-stained sheet of paper, a silver letter opener, and two very different glass vessels.

Six witnesses stepped forward from these very corridors. Each offers sworn observations, yet their accounts fracture between fear, pride, vanity, and imperfect memory.

No reliable conclusion has yet been reached.

You have been summoned—not as spectators, but as the investigators entrusted with setting this Archive right. Examine every object, test every contradiction between rooms, and do not trust appearances.

This Archive keeps deep secrets—until its true readers step inside.

Yours faithfully,

THE ARCHIVIST
Keeper of the Private Collection`,
  witnessStatements: Object.fromEntries(WITNESS_PROFILES.map((w) => [w.id, w.statement])),
  evidenceDescriptions: Object.fromEntries(EVIDENCE_ITEMS.map((e) => [e.id, e.description])),
  cipherCoordinates: Object.fromEntries(FOUR_STORY_BOOKS.map((b) => [b.id, b.cipherReference])),
  aliceLetterTitle: 'A LETTER FROM ALICE',
  aliceLetterBody: `Dear whoever finds this,

If you are reading these lines, then you have followed the trail behind the clock and gathered what six frightened witnesses could only see in halves.

Let me set down what the dark stain on that library paper already told you. It was not ink, nor wax, nor a trick played upon your eyes.

What happened to me was real. I truly died.

All evening I had felt the Queen’s sentence closing in upon me, and carried a torn page that promised endings might yet be challenged—alongside a slim, unlabelled phial kept apart from my "DRINK ME" bottle. Inside the quiet library, while I was still speaking to Mr. Gatsby, I caught the sudden flash of the Queen’s fury and the silver blade from the desk before I could even cry out.

I pressed a folded sheet against my side, hurried past the velvet curtains and the garden bench, and reached the cold stone arch as my strength failed. The key and my ordinary bottle slipped from my hand, and the world went wholly dark.

And yet, death did not keep me.

Through the stillness, someone who had tried too late to warn me knelt beside my body on the stones, drew out that second slender phial of bitter herbs and lightning, and poured its last drops between my lips. When my breath tore back into me and I whispered the White Rabbit’s name, footsteps bolted down the eastern passage in terror—and I survived to leave these pages behind the clock.

Do not mourn me as though the book is shut.

Death was real—yet it was not my last chapter.

Yours,

Alice`,
  epilogueResurrectionDetails: '',
  epilogueResurrectionPublished: false,
};

export const EVENING_SCHEDULE: ScheduleItem[] = [
  { time: '17:00', event: 'Arrival and Prologue', notes: 'Guests arrive, drinks served, six letter fragments distributed.' },
  { time: '17:30', event: 'The Incident', notes: 'Atmospheric briefing; Host confirms Prologue to open Chapter I.' },
  { time: '18:15', event: 'Chapter I: The Four Stories', notes: 'Distribute 6 physical envelopes (4 clue cards each). Group matches 4 symbols to 4 books.' },
  {
    time: '19:00',
    event: 'First Course · Chapter One - A Garden of Secrets',
    notes: 'Roasted beetroot, pear, pomegranate, toasted hazelnuts and mozzarella di buffala with honey-balsamic dressing.',
  },
  { time: '20:00', event: 'Chapter II: The Witnesses', notes: 'Witness folders, physical evidence, 6 interrogations (1 question each), Extraordinary Question & Report.' },
  {
    time: '20:45',
    event: 'Second Course · Chapter Two - Autumn Whispers',
    notes: 'Pumpkin risotto, roasted cauliflower, sundried tomatoes and parmesan cheese.',
  },
  { time: '21:45', event: 'Chapter III: The Six-Word Story', notes: '36-question literary examination; each guest earns 1 sealed word envelope (2+ correct), then group arranges the 6-word sentence.' },
  {
    time: '22:15',
    event: 'Final Course · Chapter Three - Veiled Treasure',
    notes: 'Sweet dessert course served and graded before Chapter IV — The Final Cipher.',
  },
  { time: '22:45', event: 'Chapter IV: The Final Cipher', notes: 'Restore Lost Catalogue, order by publication year (1597, 1818, 1865, 1925), decode physical books & find LOOK BEHIND THE CLOCK.' },
  { time: '23:15', event: 'Epilogue', notes: 'Guests recover physical envelope behind the clock; Host reveals final explanation, certificates, and goodie bags.' },
];

export const HOST_PREPARATION_CHECKLIST: ChecklistItem[] = [
  { id: 'prep-1', category: 'Prologue', label: 'Print and cut the 6 physical fragments of the Archivist’s Opening Letter.' },
  { id: 'prep-2', category: 'Chapter I', label: 'Prepare 6 numbered envelopes (I–VI), each containing 4 clue cards (one per book).' },
  { id: 'prep-2b', category: 'Chapter I', label: 'Wrap the 4 physical books (Alice, Gatsby, Romeo & Juliet, Frankenstein) ready for the Volume Reveal.' },
  { id: 'prep-3', category: 'Chapter II', label: 'Print 6 witness statement folders, 6 witness name cards, 6 evidence items/labels, Extraordinary Question card, and Investigators’ Report.' },
  { id: 'prep-4', category: 'Chapter III', label: 'Prepare 6 sealed envelopes containing one word each from your finalized six-word sentence, and enter those 6 words in the Chapter III Host Desk.' },
  { id: 'prep-5', category: 'Chapter IV', label: 'Print 4 archival dossier covers, 12 numerical riddle cards, 4 indexing instruction fragments, and place the 4 printed Archival Inserts inside the physical books.' },
  { id: 'prep-6', category: 'Finale', label: 'Place a visible physical clock in the room and hide the sealed envelope containing Alice’s final letter behind it before guests arrive.' },
  { id: 'prep-7', category: 'Audio & Device', label: 'Test the shared tablet/laptop screen, sound toggle, and Host Desk confirmation lock.' },
];

export const HOST_NARRATIONS: HostNarrationBlock[] = [
  {
    id: 'nar-prologue',
    phase: 'Prologue — Arrival & The Incident',
    timing: '17:00 – 17:30',
    cue: 'Before pressing START INVESTIGATION',
    script:
      'Welcome to The Chaptered Archive. Tonight, an incident has disrupted our private collection, and six fragments of a confidential report lie before you. Piece the report together at the table before we open Chapter I.',
  },
  {
    id: 'nar-four-stories',
    phase: 'Chapter I — The Four Stories',
    timing: '18:15',
    cue: 'After unlocking FOUR STORIES',
    script:
      'Four literary worlds have been stripped from the shelves. Each of you holds an envelope with four fragments—no single envelope holds a full book. Share your findings aloud, match each symbol to its missing title, and submit the collection.',
  },
  {
    id: 'nar-witnesses',
    phase: 'Chapter II — The Witnesses',
    timing: '20:00',
    cue: 'After unlocking THE WITNESSES',
    script:
      'Six witnesses have left their accounts, and six pieces of physical evidence rest upon the table. You may ask each witness only ONE of their two prepared questions—so deliberate carefully before choosing. When all six are questioned, one Extraordinary Question remains.',
  },
  {
    id: 'nar-six-word',
    phase: 'Chapter III — The Six-Word Story',
    timing: '21:45',
    cue: 'After unlocking SIX-WORD STORY',
    script:
      'Before the final six envelopes are unsealed, the Archive tests your knowledge of its four restored volumes. Each investigator who answers two questions correctly earns a sealed word. Once all six fragments are recovered, arrange them to reveal the sentence hidden within the record.',
  },
  {
    id: 'nar-cipher',
    phase: 'Chapter IV — The Final Cipher',
    timing: '22:45',
    cue: 'After unlocking FINAL CIPHER',
    script:
      'Four symbols. Four books. Remember: the Archive honours beginnings, not the order in which symbols appear. Arrange the volumes by their earliest publication year, decode the four words, and heed the instruction.',
  },
  {
    id: 'nar-epilogue',
    phase: 'Epilogue — A Letter From Alice',
    timing: '23:15',
    cue: 'Only after guests retrieve the physical envelope behind the clock',
    script:
      'You uncovered a genuine death—and an ending few dared imagine. Let us break the final seal of the Archive and hear Alice in her own words.',
  },
];

export interface ChapterInvestigationBrief {
  id: 'prologue' | 'chapter1' | 'chapter2' | 'chapter3' | 'chapter4' | 'epilogue';
  phaseLabel: string;
  centralQuestion: string;
  objective: string;
  taskSteps: string[];
  discoveryHeading: string;
  discoverySummary: string;
}

export const CHAPTER_BRIEFS: Record<ChapterInvestigationBrief['id'], ChapterInvestigationBrief> = {
  prologue: {
    id: 'prologue',
    phaseLabel: 'The Incident',
    centralQuestion: 'What has happened inside the Archive tonight?',
    objective:
      'Piece together the shredded incident report to learn why four books and six witnesses are tied to one real crime.',
    taskSteps: [
      'Assemble the six physical fragments of the confidential incident report.',
      'Note what the report confirms: real foul play, four disturbed volumes, recovered exhibits, and six conflicting witness accounts.',
    ],
    discoveryHeading: 'AN INCIDENT REPORTED',
    discoverySummary:
      'A genuine crime has occurred inside the private wing. Four literary shelves were disturbed and six figures saw pieces of the same hour—yet the victim’s name and which volumes hold the trail remain locked.',
  },
  chapter1: {
    id: 'chapter1',
    phaseLabel: 'Chapter I · The Four Stories',
    centralQuestion: 'Which four literary worlds cross paths in tonight’s incident?',
    objective:
      'Identify all four missing volumes so you know whose corridors, rules, and witnesses enter the case.',
    taskSteps: [
      'Unseal all six envelopes—each carries four literary fragments (24 clues in total).',
      'Compare clues aloud around the table and restore all four book titles to the Archive shelf.',
    ],
    discoveryHeading: 'THE FOUR VOLUMES RESTORED',
    discoverySummary:
      'Romeo and Juliet, The Great Gatsby, Frankenstein, and Alice’s Adventures in Wonderland are back on the shelf. Next, six witnesses drawn from these very four worlds await questioning.',
  },
  chapter2: {
    id: 'chapter2',
    phaseLabel: 'Chapter II · The Witnesses',
    centralQuestion:
      'Who fell inside the Archive, did she truly die, and how do two locations and two bottles connect?',
    objective:
      'Establish the victim, verify whether the blood is genuine, trace the trail from the library desk to the garden stone arch, and file your report.',
    taskSteps: [
      'Read all six witness statements carefully—notice where the Library Desk (Gatsby & Daisy) and the Garden Stone Arch (Romeo, Creature & White Rabbit) connect.',
      'Examine all six physical exhibits and compare the "DRINK ME" bottle against talk of a narrower second phial.',
      'Interrogate each witness once, agree on one Extraordinary Question, and complete the 8-step Investigators’ Report.',
    ],
    discoveryHeading: 'A GENUINE DEATH CONFIRMED — MOTIVE & RESCUE STILL UNEXPLAINED',
    discoverySummary:
      'You established that Alice truly bled and died beside the stone arch after fleeing the disturbed library desk—yet who wielded the silver blade, why a sealed bench note warned her, and what the second phial did remain hidden.',
  },
  chapter3: {
    id: 'chapter3',
    phaseLabel: 'Chapter III · The Six-Word Story',
    centralQuestion: 'What does the hidden six-word truth reveal about that sealed bench warning?',
    objective:
      'Answer literary queries across the four restored volumes to recover six sealed words and unlock the truth about death’s threshold.',
    taskSteps: [
      'Answer the mixed examination questions drawn from all four books to unseal the six word envelopes.',
      'Arrange the six words into one sentence echoing the sealed letter ("Some doors are opened only once.") and verify it.',
    ],
    discoveryHeading: 'THE SIX-WORD STORY RESTORED',
    discoverySummary:
      'The hidden phrase reframes the entire case: death is meant to be a one-way threshold, yet something opened that door from within. Next, decode the four dossiers to find Alice’s hidden record.',
  },
  chapter4: {
    id: 'chapter4',
    phaseLabel: 'Chapter IV · The Final Cipher',
    centralQuestion: 'Where did Alice leave the truth—and who struck, warned, and revived her?',
    objective:
      'Match all four dossiers by publication year, trace the Codex coordinates to uncover where the last letter is hidden, and reveal the full reconstruction.',
    taskSteps: [
      'Restore each dossier to its matching book and lock their historical order (1597 → 1818 → 1865 → 1925).',
      'Decode each coordinate word in the Reference Codex, assemble the four-word directive, and recover the packet behind the clock.',
    ],
    discoveryHeading: 'THE FINAL MESSAGE & COMPLETE TRUTH REVEALED',
    discoverySummary:
      'LOOK BEHIND THE CLOCK leads straight to Alice’s final words and the complete solution: the Queen of Hearts struck in the library, Alice truly died at the stone arch, and the White Rabbit revived her with the second phial.',
  },
  epilogue: {
    id: 'epilogue',
    phaseLabel: 'Epilogue · The Truth & Final Page',
    centralQuestion: 'What happened to Alice—and why did these four books belong together all along?',
    objective:
      'Read Alice’s own letter recovered behind the clock, seal the complete case record, and uncover the hidden bond uniting all four stories.',
    taskSteps: [
      'Unseal and read A Letter From Alice alongside the verified Final Record.',
      'Wait for the Archivist to open the final postscript revealing the single word uniting all four volumes.',
    ],
    discoveryHeading: 'CASE CLOSED — DEATH REAL, RETURN TRUE',
    discoverySummary:
      'Alice truly died from the Queen of Hearts’s silver blade inside the library and was genuinely brought back to life by the White Rabbit’s unlabelled herbal-and-ozone phial—leaving only one overarching secret across the Archive.',
  },
};

// First Ending — Shown in Epilogue once the truth about Alice is revealed
export const EPILOGUE_FINAL_RECORD = {
  eyebrow: 'First Ending · Complete Case Resolution',
  title: 'THE FINAL RECORD',
  openingLines: [
    'The investigation is closed.',
    'The witnesses were real.',
    'The blood was real.',
    'And the death was real.',
  ],
  pivotLine: 'Yet death was not her final chapter.',
  revealLines: [
    'The victim was Alice—struck down by the Queen of Hearts, dead upon the cold stones, and brought back to life by a terrified White Rabbit.',
    'Every witness and every exhibit formed a single unbroken chain.',
  ],
  factualExplanations: [
    'Before the ambush, Alice sat at the Mad Hatter’s frozen tea table studying the Torn Manuscript—seeking a way to challenge fixed literary endings—and carrying a slender unlabelled phial smelling of bitter herbs and ozone.',
    'The Queen of Hearts, enraged by Alice’s defiance ("Off with her head!"), bullied the White Rabbit into betraying which wing Alice entered. Realizing Her Grace meant true murder, the Rabbit cloaked himself and paid Romeo Montague to hide the sealed warning ("Some doors are opened only once.") beneath the stone bench.',
    'Minutes later in the private library, as Jay Gatsby stood lost in vanity beneath the brass lamp, the Queen of Hearts snatched the silver letter opener from the desk, stabbed Alice once in the chest (overturning the inkwell), and slipped away before Daisy entered.',
    'Pressing a folded library sheet against genuine, fatal bleeding—leaving one torn corner that Gatsby obliviously pocketed—Alice fled past Daisy to the garden stone arch, dropped her rabbit-engraved Golden Key and ordinary "DRINK ME" bottle, let out a dying gasp heard by Romeo, and truly died in full view of The Creature.',
    'Arriving moments too late, the White Rabbit knelt beside Alice’s body (seen in moonlight by The Creature), retrieved her unlabelled herbal-and-ozone phial—strictly separate from Wonderland’s "DRINK ME" shrinking bottle—and poured every drop between her lips to restart her stopped heart.',
    'When Alice awakened and faintly whispered the Rabbit’s name in the dark, he mistook it for a watcher, left the empty phial by the skirting, and bolted down the eastern corridor in mortal dread of the Queen.',
    'Unlike Romeo and Juliet—where Juliet merely slept behind a harmless potion—Alice suffered genuine injury and genuine death before crossing back through a door meant to open only once.',
  ],
} as const;

// Second Ending — Host-gated postscript revealed ONLY after the Alice Epilogue
export const ARCHIVIST_LAST_PAGE_TIME = {
  eyebrow: 'Final Postscript · Unsealed by the Archivist',
  title: "THE ARCHIVIST'S LAST PAGE",
  introLines: [
    'One final record remains.',
    'Throughout this evening, you followed four stories.',
    'You saw lovers destroy themselves because a message arrived too late.',
    'You saw a man try to rebuild a moment that had already passed.',
    'You saw a creator spend the rest of his life chasing what he could never undo.',
    'And you saw a young woman whose final hour seemed already written—until a second moment was granted after the end.',
    'Every book in this Archive belongs to the same secret.',
  ],
  secretWord: 'TIME.',
  outroLines: [
    'The Rabbit runs from it.',
    'Gatsby reaches back into it.',
    'Romeo and Juliet are defeated by it.',
    'Frankenstein lives inside its consequences.',
    'And Alice crossed the boundary of an ending—returning into time that moves forward once more.',
  ],
  closingPrompt:
    'You thought the Archive was hiding an ordinary murder. In truth, the deeper secret of its four books was always hidden in plain sight.',
  closingReveal: 'You simply did not know what to look for.',
  brandTitle: 'THE CHAPTERED ARCHIVE',
  brandTagline: 'Some stories are about what happens. Others are about when.',
  fourBooksReflection: [
    {
      bookTitle: "Alice's Adventures in Wonderland",
      emblem: 'The White Rabbit',
      themeLine: 'Running out of time — facing a stopped clock and a final hour, before receiving a second beginning in moving time.',
    },
    {
      bookTitle: 'The Great Gatsby',
      emblem: 'The Green Light',
      themeLine: 'Living in the past — stretching toward a moment that has already gone.',
    },
    {
      bookTitle: 'Romeo and Juliet',
      emblem: 'The Rose',
      themeLine: 'Destroyed by haste and mistiming — when minutes decide tragedy.',
    },
    {
      bookTitle: 'Frankenstein',
      emblem: 'The Creature',
      themeLine: 'Years of memory, pursuit, and the irreversible weight of a single hour.',
    },
  ],
} as const;

export const DEFAULT_ARCHIVIST_ENHANCEMENTS: import('../types/archive').ArchivistEnhancementsState = {
  features: {
    owlGuide: true,
    archivistBell: true,
    stamps: true,
    casefile: true,
    sealedMessages: true,
    catalogue: true,
    correspondence: true,
    sealedRedactions: true,
    atmosphereScreen: true,
    finalRegister: true,
  },
  owlSettings: {
    reducedMotion: false,
    showIdleHints: true,
  },
  bell: {
    availableToGuests: true,
    activeMessageId: 'bell-welcome-chime',
    messages: [
      {
        id: 'bell-welcome-chime',
        category: 'announcement',
        label: 'Keeper’s Opening Greeting',
        mood: 'greeting',
        text: 'Good evening, investigators! Whenever this antique brass bell rings, I am close at hand—though your own ledgers and wits must guide every verdict.',
      },
      {
        id: 'bell-ch1-transition',
        category: 'chapter-transition',
        label: 'Chapter I · The Shelves Stir',
        mood: 'speaking',
        text: 'The reading room awaits your first deliberation. Compare each fragment patiently aloud before setting any title upon its shelf.',
      },
      {
        id: 'bell-ch2-transition',
        category: 'chapter-transition',
        label: 'Chapter II · Callers at the Door',
        mood: 'thinking',
        text: 'Six voices now await your questions behind the velvet curtain. Listen closely for what is hurried past—and what contradicts the hour.',
      },
      {
        id: 'bell-ch3-transition',
        category: 'chapter-transition',
        label: 'Chapter III · Words Between Covers',
        mood: 'speaking',
        text: 'You enter the hour of trial. Keep counsel evenly around the table, answer in turn, and mind every space between words.',
      },
      {
        id: 'bell-ch4-transition',
        category: 'chapter-transition',
        label: 'Chapter IV · By Candlelight & Folio',
        mood: 'thinking',
        text: 'Four emblems, four shelves, and an older chronology. Trace each leaf without haste—nothing inside these bindings rests by chance.',
      },
      {
        id: 'bell-discovery-recorded',
        category: 'discovery',
        label: 'Discovery · Notable Observation',
        mood: 'achievement',
        text: 'Splendidly noticed! I have marked your progress in the Keeper’s margin. Keep weighing every thread together before sealing your case.',
      },
      {
        id: 'bell-discovery-exhibit',
        category: 'discovery',
        label: 'Discovery · Curious Turn',
        mood: 'surprise',
        text: 'Aha—now there is a development worth turning twice in the candlelight! Watch carefully how each account echoes the next.',
      },
      {
        id: 'bell-announcement-intermission',
        category: 'announcement',
        label: 'Announcement · Supper Intermission',
        mood: 'greeting',
        text: 'Pray lay down your quills awhile and savour the course before you. A rested mind reads far more clearly by lamp-light!',
      },
      {
        id: 'bell-announcement-counsel',
        category: 'announcement',
        label: 'Announcement · Gather the Table',
        mood: 'speaking',
        text: 'A gentle word from the Keeper’s desk: gather every investigator’s voice at the table before locking in your next decision.',
      },
    ],
  },
  owlDialogue: {
    welcome:
      'Good evening, investigators. I am Professor Hootsworth, Keeper of this Archive. Read slowly, keep good ink, and let no whisper mislead your ledger.',
    prologueConfirmed:
      'The incident is now entered in our folio. Every chair at this table carries a share of the inquiry.',
    chapter1Intro:
      'Four volumes were lifted from the velvet shelf. Compare the clues quietly aloud until all four titles stand upright again.',
    chapter1Complete:
      'Splendid work! Four bound volumes sit returned upon their shelf, though their pages still hold more than ink.',
    chapter2Intro:
      'Six callers entered these halls before midnight. Listen closely to where their memories chime—and where a silence slips between them.',
    chapter2Complete:
      'Your testimonies are filed in crimson ribbon. Not every mystery settles with its first report, however.',
    witnessRoom:
      'Each deposition carries its own lantern. Notice what a speaker hurries past as closely as what they declare.',
    evidenceRoom:
      'Brass, ribbon, glass, and paper seldom tell falsehoods—though they rarely explain themselves without patience.',
    chapter3Intro:
      'Now the Archive tests how well you know its shelves. Earn the sealed words in turn, then set them in true order.',
    chapter3Complete:
      'Every word stands in its rightful slot. Hold that sentence close to your vest until the final hour strikes.',
    chapter4Intro:
      'Four emblems, four dates, and four hidden coordinates. Begin with the oldest shelf and trace each line by candlelight.',
    beforeFinalCipher:
      'When all four words stand side by side, read the instruction plainly—the Archive hides its final door right inside the room.',
    chapter4Complete:
      'The cipher is answered and the brass seal unbroken. May you read the final account with steady hearts.',
    epilogueFinal:
      'Every shelf is whole once more, Keepers. You followed real blood through dark corridors—and witnessed a story that refused to end where death declared it finished.',
    atmosphereLine:
      'The hearth is lit, the brass lamps are trimmed, and the shelves await your next quiet deliberation.',
  },
  sealedMessages: [
    {
      id: 'dispatch-opening',
      timingLabel: 'Opening Dispatch',
      title: 'A Quiet Caution Before You Begin',
      body:
        'Investigators—the dust in the Reading Room has barely settled. Do not trust the first impression a corridor offers; inspect every date, keep your own counsel until envelopes are shared, and mind the clock upon the mantle.',
      revealedByHost: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'dispatch-before-ch2',
      timingLabel: 'Before Chapter II',
      title: 'Concerning Spoken Accounts',
      body:
        'Those who visited the Archive tonight remember what suited their haste. Compare every hour they name against the objects resting beside you—paper keeps a colder memory than pride.',
      revealedByHost: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'dispatch-before-ch3',
      timingLabel: 'Before Chapter III',
      title: 'Between the Lines',
      body:
        'A single sentence was unthreaded from our four volumes and tucked into six envelopes. Take your turns evenly, speak no answer aloud until the seal lifts, and let the words settle together.',
      revealedByHost: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'dispatch-before-ch4',
      timingLabel: 'Before Chapter IV',
      title: 'The Oldest Shelf',
      body:
        'An Archivist honours beginnings before appearances. When brass emblems and numbered lines confront you, ask first which volume saw the printing press earliest.',
      revealedByHost: false,
      dismissedByGuestIds: {},
    },
  ],
  correspondence: [
    {
      id: 'corr-keeper-welcome',
      kind: 'letter',
      referenceCode: 'FOLIO-01',
      timingLabel: 'Opening Welcome',
      title: 'A Word from the Keeper of the Archive',
      salutation: 'To the Esteemed Table of Investigators,',
      body:
        'For three generations this private library has kept editions that belong neither wholly to fiction nor wholly to rumor. Tonight, our reading room has been disturbed, and I cannot sort the shelves alone.\n\nKeep your personal ledgers close, share only what the Archive invites you to unseal, and remember that every book on our oak desk was chosen for a reason.',
      signOff: 'With brass spectacles polished,\nProf. Alistair Hootsworth, Archivist',
      unlockedByHost: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'corr-archive-history',
      kind: 'letter',
      referenceCode: 'FOLIO-02',
      timingLabel: 'Archive History',
      title: 'On the Founding of the Chaptered Collection',
      salutation: 'Memorandum · Rare Bindings Wing',
      body:
        'The Chaptered Archive was built around a curious principle: stories outlive the rooms that house them, yet a careful reader can still trace the hour a bookmark fell.\n\nOur four corner volumes span centuries—from Verona’s hurried dusk and Geneva’s cold pursuit, to Long Island’s green harbour lamp and a certain white rabbit who could never quite catch the minute hand.',
      signOff: 'Entered by Lamp-light,\nOffice of the Keeper',
      unlockedByHost: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'corr-six-statements',
      kind: 'telegram',
      referenceCode: 'WIRE-03',
      timingLabel: 'Prior to Testimonies',
      title: 'Telegram Concerning Six Sworn Statements',
      salutation: 'URGENT DISPATCH · DELIVER TO READING TABLE',
      body:
        'SIX STATEMENTS NOW STAMPED AND FILED STOP DO NOT ASSUME CONTRADICTION EQUALS MALICE STOP NOTE TIME OF ENTRY AND EXIT WITH EXTREME CARE STOP RESERVE ONE QUESTION FOR LAST STOP',
      signOff: 'HOOTSWORTH · ARCHIVE WIRE',
      unlockedByHost: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'corr-commendation',
      kind: 'letter',
      referenceCode: 'FOLIO-04',
      timingLabel: 'Mid-Evening Progress',
      title: 'A Note of Commendation Upon Your Diligence',
      salutation: 'Dear Keepers in Training,',
      body:
        'Rarely have I seen a table gather scattered fragments with such composure. Even the ledger-ink seems steadier tonight.\n\nDo not hurry past the meal courses—a clear mind reads better beside warm plates, and the older ciphers have waited years for patient company.',
      signOff: 'Your attentive Keeper,\nProf. Hootsworth',
      unlockedByHost: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'corr-closing-farewell',
      kind: 'letter',
      referenceCode: 'FOLIO-05',
      timingLabel: 'Closing Farewell',
      title: 'Closing Dispatch Upon the Final Hour',
      salutation: 'To the Newly Named Keepers of the Archive,',
      body:
        'The shelves are straight, the brass clasps are fastened, and the clock chimes without haste at last.\n\nCarry tonight’s diligence back into your own seasons: some stories ask who struck a blow, while the wiser ones ask when an hour truly ends—and what waits beyond a door opened only once.',
      signOff: 'Ever your Archivist,\nProfessor Hootsworth',
      unlockedByHost: false,
      dismissedByGuestIds: {},
    },
  ],
  atmosphereActive: false,
  atmosphereScene: 'hearth-fire',
  finalRegister: {
    unlockedByHost: false,
    resolutionSummary:
      'Inside the private library, the Queen of Hearts fatally stabbed Alice with the silver letter opener while Jay Gatsby lingered in vanity. Alice bled genuinely onto a folded sheet, staggered to the garden stone arch, and truly died—before the White Rabbit, who had earlier sent Romeo Montague with a warning note, revived her using the unlabelled herbal-and-ozone second phial distinct from Wonderland’s "DRINK ME" bottle, leaving the secret of TIME inscribed across all four volumes.',
  },
};

export function createDefaultArchivistEnhancements(): import('../types/archive').ArchivistEnhancementsState {
  return structuredClone(DEFAULT_ARCHIVIST_ENHANCEMENTS);
}

export interface SecretRoomDecorativeObjectCatalogEntry {
  id: import('../types/archive').SecretRoomDecorativeObjectId;
  label: string;
  provenance: string;
  defaultNote: string;
}

export const SECRET_ROOM_DECORATIVE_OBJECTS: SecretRoomDecorativeObjectCatalogEntry[] = [
  {
    id: 'brass-hourglass',
    label: 'Turned Brass Sandglass',
    provenance: 'London Maker · c. 1874 · Silent White Sand',
    defaultNote:
      'Set quietly on the green leather blotter—not to measure a puzzle, but to mark the unhurried passage of the evening.',
  },
  {
    id: 'crimson-wax-seal',
    label: 'Engraved Seal & Vermilion Wax',
    provenance: 'Unstamped Brass Matrix · Ivory Handle',
    defaultNote:
      'An unbroken stick of vermilion sealing wax beside an ornate desk signet bearing a folded owl-wing crest.',
  },
  {
    id: 'pocket-astrolabe',
    label: 'Pocket Brass Astrolabe',
    provenance: 'Royal Observatory Pattern · Tarnished Gilt',
    defaultNote:
      'Thin engraved brass rings aligned to winter constellations, left gleaming gently beside the candlestick.',
  },
  {
    id: 'pressed-nightshade-folio',
    label: 'Pressed Botanical Specimen Folio',
    provenance: 'Rag-Paper Herbarium · Tied in Black Ribbon',
    defaultNote:
      'An opened rag-paper folio displaying dried pressed ferns, winter jasmine, and faded sepia ink margin script.',
  },
  {
    id: 'velvet-key-box',
    label: 'Burgundy Velvet Keepsake Case',
    provenance: 'Lined Velvet Tray · Hinged Brass Clasp',
    defaultNote:
      'A small lined presentation box left open on the mahogany corner, catching the amber reflection of the hearth.',
  },
];

export const SECRET_ROOM_BOOKSHELF_VOLUMES = [
  {
    id: 'shelf-night-catalog',
    callNumber: 'FOLIO VII · SHELF B',
    title: 'Notes on Candlelight & Silent Reading Rooms',
    binding: 'Deep emerald morocco leather, raised spine bands, gilt corner tooling.',
    excerpt:
      'Private chambers off an archive were built not for examination, but for pause—where voices soften to the crackle of oak embers and ink dries without haste.',
  },
  {
    id: 'shelf-bindings',
    callNumber: 'FOLIO XII · SHELF D',
    title: 'On Marbled Endpapers & Victorian Presswork',
    binding: 'Oxblood calfskin with faded gold leaf rules and silk ribbon marker.',
    excerpt:
      'Every shelf carries the scent of cedar, linen rag paper, and beeswax polished into seasoned mahogany across a hundred quiet winters.',
  },
  {
    id: 'shelf-portrait-register',
    callNumber: 'FOLIO XIX · SHELF F',
    title: 'Unattributed Portraits of the East Corridor',
    binding: 'Dark walnut board, brass clasp tarnished to warm bronze.',
    excerpt:
      'Several canvases entered the house without donor cards—remembered less for names than for the stillness they cast across the candlelight.',
  },
  {
    id: 'shelf-curios',
    callNumber: 'FOLIO XXIV · ALCOVE',
    title: 'Inventory of Locked Glass Cabinets',
    binding: 'Half-vellum binding with deckled edges and faded iron-gall numerals.',
    excerpt:
      'Instruments, vials, and keepsakes behind beveled glass remain fastened for preservation alone—glimpsed through reflection rather than handled.',
  },
] as const;

export const DEFAULT_SECRET_READING_ROOM: import('../types/archive').SecretReadingRoomState = {
  isOpen: false,
  candlelightLevel: 'warm',
  placementKind: 'none',
  messageTitle: 'A Quiet Note from Your Host',
  messageBody:
    'Step out of the main inquiry for a moment and linger awhile by the fire. There is nothing to solve in this chamber—only candlelight, old bindings, and good company.',
  messageSignature: 'With warm regards, Your Host',
  documentTitle: 'Memorandum of the East Alcove',
  documentReference: 'PRIVATE COLLECTION · FOLIO UNCATALOGUED',
  documentBody:
    'Recorded by candlelight after the third bell: the oak door behind the tall bookcase stands open for those who wish to admire the quiet shelves, the cabinet curiosities, and the unattributed portrait before returning to the supper table.',
  documentNote: 'Left upon the antique desk for guests to read at leisure.',
  decorativeObjectId: 'brass-hourglass',
  decorativeObjectLabel: 'Turned Brass Sandglass',
  decorativeObjectNote:
    'Set quietly on the green leather blotter—not to measure a puzzle, but to mark the unhurried passage of the evening.',
};

export function createDefaultSecretReadingRoomState(): import('../types/archive').SecretReadingRoomState {
  return structuredClone(DEFAULT_SECRET_READING_ROOM);
}
