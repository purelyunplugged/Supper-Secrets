import {
  ArchiveProgressState,
  LiteraryStoryId,
} from '../types/archive';
import { WITNESS_PROFILES } from './archiveContent';
import { STORY_EXPANSION_CATALOG } from './storyExpansionCatalog';
import {
  getExpansionWitnessPortraitUrl,
  hasGeneratedOilPortrait,
} from './witnessPortraits';
import { resolveActiveMystery } from './customMysteryResolver';

export type PortraitStatusKey =
  | 'reserve'
  | 'sealed'
  | 'summoned'
  | 'reviewed'
  | 'questioned'
  | 'extraordinary'
  | 'filed';

export type PortraitPlateKind = 'oil' | 'cameo-plate';

export interface PortraitCatalogBase {
  id: string;
  name: string;
  storyId: LiteraryStoryId;
  bookTitle: string;
  author: string;
  year: number;
  editionLabel: string;
  shortIntroduction: string;
  bearingNote: string;
  traits: string[];
}

export interface PortraitGalleryEntry extends PortraitCatalogBase {
  portraitUrl: string;
  plateKind: PortraitPlateKind;
  plateTypeLabel: string;
  isSelectedInActiveCase: boolean;
  activeSlotIndex: number | null;
  activeNumberLabel: string | null;
  statusKey: PortraitStatusKey;
  statusLabel: string;
  statusDetail: string;
  stampLabel: string;
  stampSubline: string;
  stampHistory: Array<{
    code: string;
    note: string;
  }>;
  progressStep: number;
}

export interface PortraitBookSummary {
  storyId: LiteraryStoryId;
  title: string;
  author: string;
  year: number;
  spineColor: string;
  isInActiveQuartet: boolean;
  totalCount: number;
  activeCount: number;
}

export interface PortraitGallerySnapshot {
  selectedEntries: PortraitGalleryEntry[];
  reserveEntries: PortraitGalleryEntry[];
  allEntries: PortraitGalleryEntry[];
  books: PortraitBookSummary[];
  activeCaseSummary: {
    isClassicPreset: boolean;
    activeStoryTitles: string[];
    progressedCount: number;
    reviewedCount: number;
    questionedCount: number;
    filedCount: number;
    extraordinaryWitnessName: string | null;
    canOpenChapter2: boolean;
  };
}

const CLASSIC_OIL_IDS = new Set([
  'romeo-montague',
  'jay-gatsby',
  'the-creature',
  'daisy-buchanan',
  'white-rabbit',
  'mad-hatter',
]);

export const WITNESS_GALLERY_CATALOG: PortraitCatalogBase[] = [
  // 1. Alice's Adventures in Wonderland (1865) — 4 witnesses
  {
    id: 'white-rabbit',
    name: 'White Rabbit',
    storyId: 'alice-in-wonderland',
    bookTitle: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    year: 1865,
    editionLabel: 'Deep Burgundy Cloth · 1865',
    shortIntroduction:
      'Herald and anxious timekeeper of the royal court, seldom seen without his waistcoat pocket watch, white kid gloves, and an acute dread of keeping Her Grace waiting.',
    bearingNote: 'Restless, punctual to a fault, and forever glancing at his watch.',
    traits: ['Court Herald', 'Timekeeper', 'Punctual'],
  },
  {
    id: 'mad-hatter',
    name: 'Mad Hatter',
    storyId: 'alice-in-wonderland',
    bookTitle: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    year: 1865,
    editionLabel: 'Deep Burgundy Cloth · 1865',
    shortIntroduction:
      'Master of an endless six-o’clock tea table who speaks in riddles, measures absurdities with porcelain precision, and guards every seat around his long linen cloth.',
    bearingNote: 'Mercurial, riddle-minded, and fiercely attentive to stopped clocks.',
    traits: ['Tea Host', 'Riddler', 'Watch-Minded'],
  },
  {
    id: 'alice-liddell',
    name: 'Alice Liddell',
    storyId: 'alice-in-wonderland',
    bookTitle: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    year: 1865,
    editionLabel: 'Deep Burgundy Cloth · 1865',
    shortIntroduction:
      'A composed and fiercely curious young traveller through looking-glasses and rabbit-holes, schooled in polite Victorian manners yet quick to challenge nonsense when facts collide.',
    bearingNote: 'Observant, literal-minded, and unimpressed by theatrical excuses.',
    traits: ['Sharp Observer', 'Direct', 'Inquisitive'],
  },
  {
    id: 'queen-of-hearts',
    name: 'The Queen of Hearts',
    storyId: 'alice-in-wonderland',
    bookTitle: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    year: 1865,
    editionLabel: 'Deep Burgundy Cloth · 1865',
    shortIntroduction:
      'Sovereign ruler of the painted rose gardens and croquet lawns, presiding over court proceedings with imperious certainty, crimson robes, and a voice that tolerates no hesitation.',
    bearingNote: 'Commanding, dramatic, and intolerant of any breach of ceremony.',
    traits: ['Sovereign', 'Imperious', 'Court Authority'],
  },

  // 2. The Great Gatsby (1925) — 3 witnesses
  {
    id: 'jay-gatsby',
    name: 'Jay Gatsby',
    storyId: 'the-great-gatsby',
    bookTitle: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    year: 1925,
    editionLabel: 'Walnut Mahogany Leather · 1925',
    shortIntroduction:
      'Enigmatic proprietor of the West Egg mansion whose candlelit library and marble terraces welcome strangers every weekend while he watches the green light across the bay.',
    bearingNote: 'Gracious, impeccably tailored, and wedded to idealized memory.',
    traits: ['West Egg Host', 'Romantic', 'Secretive'],
  },
  {
    id: 'daisy-buchanan',
    name: 'Daisy Buchanan',
    storyId: 'the-great-gatsby',
    bookTitle: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    year: 1925,
    editionLabel: 'Walnut Mahogany Leather · 1925',
    shortIntroduction:
      'Luminous East Egg socialite whose low, murmuring voice draws rooms to stillness, moving effortlessly between gilded drawing rooms, pearl necklaces, and quiet private parlours.',
    bearingNote: 'Poised, perceptive of social undercurrents, and guarded.',
    traits: ['East Egg', 'Acute Listener', 'Poised'],
  },
  {
    id: 'nick-carraway',
    name: 'Nick Carraway',
    storyId: 'the-great-gatsby',
    bookTitle: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    year: 1925,
    editionLabel: 'Walnut Mahogany Leather · 1925',
    shortIntroduction:
      'The reserved neighbour from West Egg’s modest cottage—a patient listener and careful chronicler who keeps watch beside the bay long after the guests have gone inside.',
    bearingNote: 'Measured, understated, and scrupulous with chronology.',
    traits: ['Chronicler', 'Reserved', 'Reliable Eye'],
  },

  // 3. Romeo and Juliet (1597) — 3 witnesses
  {
    id: 'romeo-montague',
    name: 'Romeo Montague',
    storyId: 'romeo-and-juliet',
    bookTitle: 'Romeo and Juliet',
    author: 'William Shakespeare',
    year: 1597,
    editionLabel: 'Oxblood Morocco Leather · 1597',
    shortIntroduction:
      'Young nobleman of Verona accustomed to moonlit courtyards, sworn oaths, and urgent errands whispered beneath cypress hedges where family pride meets secret devotion.',
    bearingNote: 'Ardent, honourable in bearing, and haunted by missed messages.',
    traits: ['Verona Noble', 'Sworn Courier', 'Earliest Witness'],
  },
  {
    id: 'juliet-capulet',
    name: 'Juliet Capulet',
    storyId: 'romeo-and-juliet',
    bookTitle: 'Romeo and Juliet',
    author: 'William Shakespeare',
    year: 1597,
    editionLabel: 'Oxblood Morocco Leather · 1597',
    shortIntroduction:
      'Daughter of House Capulet whose quiet composure conceals fierce resolve; well acquainted with private dispatches, apothecary remedies, and the weight of family surveillance.',
    bearingNote: 'Composed, earnest, and resolute in defending truth.',
    traits: ['Capulet Heir', 'Resolute', 'Perceptive'],
  },
  {
    id: 'friar-laurence',
    name: 'Friar Laurence',
    storyId: 'romeo-and-juliet',
    bookTitle: 'Romeo and Juliet',
    author: 'William Shakespeare',
    year: 1597,
    editionLabel: 'Oxblood Morocco Leather · 1597',
    shortIntroduction:
      'Veronese Franciscan scholar and herbalist who gathers dawn simples in the abbey garden, weighing how soothing draughts and sealed counsel carry grave mortal risks.',
    bearingNote: 'Scholarly, cautious, and burdened by the fragility of plans.',
    traits: ['Herbalist', 'Confessor', 'Cautious'],
  },

  // 4. Frankenstein (1818) — 2 witnesses
  {
    id: 'the-creature',
    name: 'The Creature',
    storyId: 'frankenstein',
    bookTitle: 'Frankenstein',
    author: 'Mary Shelley',
    year: 1818,
    editionLabel: 'Dark Umber Calfskin · 1818',
    shortIntroduction:
      'Eloquent outcast shaped by solitude and candlelight, watching human affairs from shadowed hedges and mountain frost while well aware of how harshly strangers judge appearances.',
    bearingNote: 'Articulate, watchful from the shadows, and sorrowfully candid.',
    traits: ['Shadow Watcher', 'Eloquent', 'Misjudged'],
  },
  {
    id: 'victor-frankenstein',
    name: 'Victor Frankenstein',
    storyId: 'frankenstein',
    bookTitle: 'Frankenstein',
    author: 'Mary Shelley',
    year: 1818,
    editionLabel: 'Dark Umber Calfskin · 1818',
    shortIntroduction:
      'Genevan natural philosopher worn down by sleepless midnight study, laboratory notebooks, and the terrible price of tampering with the boundary between breath and stillness.',
    bearingNote: 'Intense, scholarly, and taut with unspoken remorse.',
    traits: ['Natural Philosopher', 'Guarded', 'Haunted'],
  },

  // 5. Sherlock Holmes (1892) — 6 witnesses
  {
    id: 'sherlock-holmes',
    name: 'Sherlock Holmes',
    storyId: 'sherlock-holmes',
    bookTitle: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: 1892,
    editionLabel: 'Smoke Slate Cloth · 1892',
    shortIntroduction:
      'Consulting detective of 221B Baker Street whose razor-sharp gaze inventories cigar ash, sleeve creases, and bell-ropes long before another soul perceives a crime.',
    bearingNote: 'Incisive, unsentimental, and dismissive of unsupported conjecture.',
    traits: ['Consulting Detective', 'Forensic Eye', 'Analytical'],
  },
  {
    id: 'dr-john-watson',
    name: 'Dr John Watson',
    storyId: 'sherlock-holmes',
    bookTitle: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: 1892,
    editionLabel: 'Smoke Slate Cloth · 1892',
    shortIntroduction:
      'Retired army surgeon, medical observer, and faithful chronicler of Baker Street—patient in recording times, pulse, weather, and the human cost beneath each puzzle.',
    bearingNote: 'Methodical, humane, and attentive to physical timing.',
    traits: ['Medical Surgeon', 'Chronicler', 'Steadfast'],
  },
  {
    id: 'irene-adler',
    name: 'Irene Adler',
    storyId: 'sherlock-holmes',
    bookTitle: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: 1892,
    editionLabel: 'Smoke Slate Cloth · 1892',
    shortIntroduction:
      'Celebrated prima donna of Warsaw and Briony Lodge whose poise, intellect, and mastery of disguise once outmanoeuvred Europe’s most celebrated reasoner.',
    bearingNote: 'Luminous, unruffled, and always two moves ahead.',
    traits: ['Briony Lodge', 'Tactician', 'Composed'],
  },
  {
    id: 'mary-sutherland',
    name: 'Mary Sutherland',
    storyId: 'sherlock-holmes',
    bookTitle: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: 1892,
    editionLabel: 'Smoke Slate Cloth · 1892',
    shortIntroduction:
      'London typist of quiet means and trusting heart who notices peculiar typewritten habits, vanishing fiancés, and locks that close behind hurried callers.',
    bearingNote: 'Sincere, observant of small domestic anomalies, and earnest.',
    traits: ['London Typist', 'Observant', 'Earnest'],
  },
  {
    id: 'helen-stoner',
    name: 'Helen Stoner',
    storyId: 'sherlock-holmes',
    bookTitle: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: 1892,
    editionLabel: 'Smoke Slate Cloth · 1892',
    shortIntroduction:
      'Young gentlewoman of Stoke Moran whose pale features bear witness to sleepless nights behind locked shutters, strange whistles at three in the morning, and family dread.',
    bearingNote: 'High-strung yet courageous when speaking of locked rooms.',
    traits: ['Stoke Moran', 'Courageous', 'Haunted'],
  },
  {
    id: 'inspector-lestrade',
    name: 'Inspector Lestrade',
    storyId: 'sherlock-holmes',
    bookTitle: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: 1892,
    editionLabel: 'Smoke Slate Cloth · 1892',
    shortIntroduction:
      'Tenacious Scotland Yard detective—shrewd, practical, and dogged in assembling official timetables even when theatrical evidence threatens to outrun police procedure.',
    bearingNote: 'Brisk, authoritative, and wedded to verifiable procedure.',
    traits: ['Scotland Yard', 'Tenacious', 'Official Record'],
  },

  // 6. Pride and Prejudice (1813) — 6 witnesses
  {
    id: 'elizabeth-bennet',
    name: 'Elizabeth Bennet',
    storyId: 'pride-and-prejudice',
    bookTitle: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    editionLabel: 'Regency Sage Linen · 1813',
    shortIntroduction:
      'Quick-witted second daughter of Longbourn whose arch humour and fearless candour cut swiftly through flattering manners, coded letters, and country-house pretence.',
    bearingNote: 'Vivacious, discerning, and unafraid to question social rank.',
    traits: ['Longbourn', 'Quick-Witted', 'Candid'],
  },
  {
    id: 'mr-darcy',
    name: 'Mr Darcy',
    storyId: 'pride-and-prejudice',
    bookTitle: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    editionLabel: 'Regency Sage Linen · 1813',
    shortIntroduction:
      'Master of Pemberley—reserved, formidable, and sparing with small talk, yet exacting in honour whenever an estate’s good name or private correspondence hangs in the balance.',
    bearingNote: 'Aloof, exacting, and deeply protective of honourable conduct.',
    traits: ['Pemberley', 'Formidable', 'Exacting'],
  },
  {
    id: 'jane-bennet',
    name: 'Jane Bennet',
    storyId: 'pride-and-prejudice',
    bookTitle: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    editionLabel: 'Regency Sage Linen · 1813',
    shortIntroduction:
      'Eldest of the Bennet sisters, revered across Hertfordshire for gentle grace and charitable judgement—even when folded letters and sudden departures trouble the household.',
    bearingNote: 'Gentle, attentive to tone, and reluctant to think ill.',
    traits: ['Hertfordshire', 'Gracious', 'Observant'],
  },
  {
    id: 'lydia-bennet',
    name: 'Lydia Bennet',
    storyId: 'pride-and-prejudice',
    bookTitle: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    editionLabel: 'Regency Sage Linen · 1813',
    shortIntroduction:
      'Headstrong youngest Bennet sister—vivacious, fond of militia gossip and ribboned bonnets, and often present near whispers she scarcely realises anyone else overheard.',
    bearingNote: 'Impulsive, exuberant, and endlessly tuned to assembly rumour.',
    traits: ['Meryton Assemblies', 'Impulsive', 'Talkative'],
  },
  {
    id: 'george-wickham',
    name: 'George Wickham',
    storyId: 'pride-and-prejudice',
    bookTitle: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    editionLabel: 'Regency Sage Linen · 1813',
    shortIntroduction:
      'Charming militia officer of easy polish and fluent persuasion, comfortable in every parlour and card-room where old debts and flattering tales cross paths.',
    bearingNote: 'Smooth-spoken, plausibly charming, and evasive under scrutiny.',
    traits: ['Militia Officer', 'Persuasive', 'Smooth-Spoken'],
  },
  {
    id: 'lady-catherine-de-bourgh',
    name: 'Lady Catherine de Bourgh',
    storyId: 'pride-and-prejudice',
    bookTitle: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    editionLabel: 'Regency Sage Linen · 1813',
    shortIntroduction:
      'Imperious mistress of Rosings Park who inspects estates, genealogies, and carriages with unblinking authority, expecting every parlour door to yield at her knock.',
    bearingNote: 'Formidable, inquisitive, and fiercely watchful of pedigree.',
    traits: ['Rosings Park', 'Patroness', 'Commanding'],
  },

  // 7. The Three Musketeers (1844) — 6 witnesses
  {
    id: 'dartagnan',
    name: "d'Artagnan",
    storyId: 'the-three-musketeers',
    bookTitle: 'The Three Musketeers',
    author: 'Alexandre Dumas',
    year: 1844,
    editionLabel: 'Royal Cobalt Morocco · 1844',
    shortIntroduction:
      'Gascon swordsman fresh to Paris whose fiery courage, quick eye for stolen commissions, and unbreakable loyalty thrust him straight into the Cardinal’s shadowed corridors.',
    bearingNote: 'Brave, impetuous, and unyielding once his honour is pledged.',
    traits: ['Gascon Cadets', 'Daring', 'Fiercely Loyal'],
  },
  {
    id: 'athos',
    name: 'Athos',
    storyId: 'the-three-musketeers',
    bookTitle: 'The Three Musketeers',
    author: 'Alexandre Dumas',
    year: 1844,
    editionLabel: 'Royal Cobalt Morocco · 1844',
    shortIntroduction:
      'Gravest and noblest of the King’s Musketeers—a man of aristocratic bearing, scarred silence, and unerring instinct for treachery veiled beneath courtly wine.',
    bearingNote: 'Stoic, noble in carriage, and watchful of old shadows.',
    traits: ['Senior Musketeer', 'Stoic', 'Honour-Bound'],
  },
  {
    id: 'porthos',
    name: 'Porthos',
    storyId: 'the-three-musketeers',
    bookTitle: 'The Three Musketeers',
    author: 'Alexandre Dumas',
    year: 1844,
    editionLabel: 'Royal Cobalt Morocco · 1844',
    shortIntroduction:
      'Boisterous, broad-shouldered Musketeer proud of his gilded baldric, Parisian duels, and tavern hospitality—rarely missing a midnight coach or scuffle in his street.',
    bearingNote: 'Jovial, formidable in stature, and blunt in recollection.',
    traits: ['King’s Guard', 'Stalwart', 'Outspoken'],
  },
  {
    id: 'aramis',
    name: 'Aramis',
    storyId: 'the-three-musketeers',
    bookTitle: 'The Three Musketeers',
    author: 'Alexandre Dumas',
    year: 1844,
    editionLabel: 'Royal Cobalt Morocco · 1844',
    shortIntroduction:
      'Refined Musketeer divided between theology and swordplay, fluent in coded billet-doux, delicate handkerchiefs, and whispered allegiances across Paris and the Louvre.',
    bearingNote: 'Elegant, diplomatic, and careful with every syllable.',
    traits: ['Soldier-Scholar', 'Diplomatic', 'Discreet'],
  },
  {
    id: 'milady-de-winter',
    name: 'Milady de Winter',
    storyId: 'the-three-musketeers',
    bookTitle: 'The Three Musketeers',
    author: 'Alexandre Dumas',
    year: 1844,
    editionLabel: 'Royal Cobalt Morocco · 1844',
    shortIntroduction:
      'Bewitching emissary of cool poise and silver-tongued charm, adept at crossing borders between English ports and French abbeys with sealed papers no guard thinks to question.',
    bearingNote: 'Magnetic, poised, and impenetrable beneath velvet.',
    traits: ['Court Emissary', 'Enigmatic', 'Poised'],
  },
  {
    id: 'constance-bonacieux',
    name: 'Constance Bonacieux',
    storyId: 'the-three-musketeers',
    bookTitle: 'The Three Musketeers',
    author: 'Alexandre Dumas',
    year: 1844,
    editionLabel: 'Royal Cobalt Morocco · 1844',
    shortIntroduction:
      'Faithful linen-maid and confidante to Queen Anne of Austria, entrusting covert passages and royal diamond studs only to the hands she believes pure.',
    bearingNote: 'Devoted, nimble-witted, and fiercely discreet for the Crown.',
    traits: ['Queen’s Confidante', 'Devoted', 'Courier'],
  },

  // 8. Peter Pan and Wendy (1911) — 6 witnesses
  {
    id: 'peter-pan',
    name: 'Peter Pan',
    storyId: 'peter-pan',
    bookTitle: 'Peter Pan and Wendy',
    author: 'J. M. Barrie',
    year: 1911,
    editionLabel: 'Midnight Pine Leather · 1911',
    shortIntroduction:
      'The ageless captain of Neverland clad in autumn skeleton leaves—blithe, fearless, and accompanied by reed pipes and a runaway shadow that defies ordinary locks.',
    bearingNote: 'Exuberant, forgetful of time, and fiercely proud of his band.',
    traits: ['Neverland Captain', 'Shadow-Runner', 'Timeless'],
  },
  {
    id: 'wendy-darling',
    name: 'Wendy Darling',
    storyId: 'peter-pan',
    bookTitle: 'Peter Pan and Wendy',
    author: 'J. M. Barrie',
    year: 1911,
    editionLabel: 'Midnight Pine Leather · 1911',
    shortIntroduction:
      'Thoughtful eldest child of the Bloomsbury nursery who mends torn shadows with needle and thimble and remembers every promise, window latch, and evening story.',
    bearingNote: 'Gentle, conscientious, and anchored in nursery memory.',
    traits: ['Bloomsbury', 'Storyteller', 'Detail-Minded'],
  },
  {
    id: 'tinker-bell',
    name: 'Tinker Bell',
    storyId: 'peter-pan',
    bookTitle: 'Peter Pan and Wendy',
    author: 'J. M. Barrie',
    year: 1911,
    editionLabel: 'Midnight Pine Leather · 1911',
    shortIntroduction:
      'Luminous fairy of the Neverland woods whose tiny golden bell rings fierce loyalty and jealous sparks in equal measure wherever lantern light falls.',
    bearingNote: 'Fierce, swift as starlight, and fiercely territorial.',
    traits: ['Neverland Fairy', 'Starlight Lantern', 'Fierce'],
  },
  {
    id: 'captain-hook',
    name: 'Captain Hook',
    storyId: 'peter-pan',
    bookTitle: 'Peter Pan and Wendy',
    author: 'J. M. Barrie',
    year: 1911,
    editionLabel: 'Midnight Pine Leather · 1911',
    shortIntroduction:
      'Terrible yet punctilious commander of the Jolly Roger, obsessed with public-school good form, velvet doublets, his iron right claw, and the dread of a ticking clock.',
    bearingNote: 'Sinister, aristocratic in diction, and haunted by ticking time.',
    traits: ['Jolly Roger Captain', 'Good Form', 'Clock-Haunted'],
  },
  {
    id: 'smee',
    name: 'Smee',
    storyId: 'peter-pan',
    bookTitle: 'Peter Pan and Wendy',
    author: 'J. M. Barrie',
    year: 1911,
    editionLabel: 'Midnight Pine Leather · 1911',
    shortIntroduction:
      'Deceptively mild-mannered Irish boatswain of the Jolly Roger who peers over wire spectacles while stitching canvas or keeping hesitant watch along Marooners’ Rock.',
    bearingNote: 'Genial, simple-spoken, and anxious around his captain’s temper.',
    traits: ['Boatswain', 'Spectacled', 'Deck Watch'],
  },
  {
    id: 'tiger-lily',
    name: 'Tiger Lily',
    storyId: 'peter-pan',
    bookTitle: 'Peter Pan and Wendy',
    author: 'J. M. Barrie',
    year: 1911,
    editionLabel: 'Midnight Pine Leather · 1911',
    shortIntroduction:
      'Proud princess and sentinel of the Piccaninny scouts, guarding every forest path and shoreline watchfire above the Home Under the Ground with silent composure.',
    bearingNote: 'Dignified, silent-footed, and unshaken by danger.',
    traits: ['Piccaninny Chief', 'Sentinel', 'Unflinching'],
  },
];

function computeActiveWitnessStatus(
  witnessId: string,
  state: ArchiveProgressState
): {
  statusKey: PortraitStatusKey;
  statusLabel: string;
  statusDetail: string;
  stampLabel: string;
  stampSubline: string;
  stampHistory: Array<{ code: string; note: string }>;
  progressStep: number;
} {
  const ch2Unlocked = Boolean(state.unlockedChapters?.witnesses);
  const ch2Completed = Boolean(state.chapter2?.completed || state.milestones?.chapter2Completed);
  const ch4Completed = Boolean(state.chapter4?.completed || state.milestones?.chapter4Completed);
  const caseClosed = Boolean(state.unlockedChapters?.epilogue || (ch2Completed && ch4Completed));

  const reviewed = Boolean(state.chapter2?.reviewedWitnessIds?.includes(witnessId));
  const interrogation = state.chapter2?.interrogations?.[witnessId];
  const answered = Boolean(interrogation?.answerRevealed);
  const selectedQ = interrogation?.selectedQuestion;
  const extraordinary = Boolean(
    state.chapter2?.extraordinary?.completed &&
      state.chapter2.extraordinary.selectedWitnessId === witnessId
  );

  const stampHistory: Array<{ code: string; note: string }> = [
    { code: 'SELECTED', note: 'Drawn into the active six-witness docket for this evening.' },
  ];

  if (ch2Unlocked) {
    stampHistory.push({
      code: 'UNSEALED',
      note: 'Witness chamber opened for table examination in Chapter II.',
    });
  }
  if (reviewed) {
    stampHistory.push({
      code: 'DEPOSITION READ',
      note: 'Initial sworn statement reviewed by the table.',
    });
  }
  if (answered) {
    stampHistory.push({
      code: selectedQ ? `EXAMINED · Q${selectedQ}` : 'EXAMINED',
      note: selectedQ
        ? `Table selected Question ${selectedQ} and entered the response on record.`
        : 'Formal cross-examination question answered on record.',
    });
  }
  if (extraordinary) {
    stampHistory.push({
      code: 'EXTRAORDINARY',
      note: 'Summoned for the evening’s special extraordinary counsel inquiry.',
    });
  }
  if (caseClosed) {
    stampHistory.push({
      code: 'FILED · CLOSED',
      note: 'Witness folio sealed into the completed archive record.',
    });
  }

  if (caseClosed) {
    return {
      statusKey: 'filed',
      statusLabel: 'Entered in Final Record',
      statusDetail: extraordinary
        ? 'Completed primary deposition and extraordinary counsel; folio permanently filed.'
        : answered
          ? `Deposition and Question ${selectedQ || ''} filed into the completed case archive.`
          : 'Included in the evening’s six-witness docket; case record now closed.',
      stampLabel: 'FILED · CASE CLOSED',
      stampSubline: extraordinary ? 'EXTRAORDINARY COUNSEL' : 'OFFICIAL RECORD',
      stampHistory,
      progressStep: 5,
    };
  }

  if (extraordinary) {
    return {
      statusKey: 'extraordinary',
      statusLabel: 'Extraordinary Counsel Heard',
      statusDetail:
        'Chosen by the table for the single extraordinary inquiry granted in Chapter II.',
      stampLabel: 'EXTRAORDINARY QUERY',
      stampSubline: selectedQ ? `FOLLOWING Q${selectedQ}` : 'SPECIAL SUMMONS',
      stampHistory,
      progressStep: 4,
    };
  }

  if (answered) {
    return {
      statusKey: 'questioned',
      statusLabel: selectedQ ? `Question ${selectedQ} Answered` : 'Cross-Examined',
      statusDetail: selectedQ
        ? `Formal Question ${selectedQ} posed and answered before the table.`
        : 'Formal witness question answered before the table.',
      stampLabel: selectedQ ? `EXAMINED · Q${selectedQ}` : 'EXAMINED',
      stampSubline: reviewed ? 'DEPOSITION & REPLY LOGGED' : 'REPLY LOGGED',
      stampHistory,
      progressStep: 3,
    };
  }

  if (reviewed) {
    return {
      statusKey: 'reviewed',
      statusLabel: 'Deposition Reviewed',
      statusDetail:
        'Sworn statement opened and studied; cross-examination question still open.',
      stampLabel: 'DEPOSITION READ',
      stampSubline: 'AWAITING QUESTION',
      stampHistory,
      progressStep: 2,
    };
  }

  if (ch2Unlocked) {
    return {
      statusKey: 'summoned',
      statusLabel: 'Summoned to Chamber',
      statusDetail:
        'Witness dossier is unsealed in Chapter II and awaiting full statement review.',
      stampLabel: 'DOSSIER UNSEALED',
      stampSubline: 'READY FOR INQUIRY',
      stampHistory,
      progressStep: 1,
    };
  }

  return {
    statusKey: 'sealed',
    statusLabel: 'Sealed in Dossier',
    statusDetail:
      'Assigned to this evening’s active six-witness roster; testimony unlocks in Chapter II.',
    stampLabel: 'SEALED SUMMONS',
    stampSubline: 'ACTIVE DOCKET',
    stampHistory,
    progressStep: 0,
  };
}

export function buildPortraitGallerySnapshot(
  state: ArchiveProgressState
): PortraitGallerySnapshot {
  const mystery = resolveActiveMystery(state);
  const selectedIds = mystery.witnesses.map((w) => w.id);
  const activeSlotById = new Map<string, { index: number; numberLabel: string }>();

  mystery.witnesses.forEach((w, idx) => {
    activeSlotById.set(w.id, {
      index: idx,
      numberLabel: w.numberLabel || `WITNESS 0${idx + 1}`,
    });
  });

  const classicPortraitById = new Map<string, string>();
  WITNESS_PROFILES.forEach((w) => {
    classicPortraitById.set(w.id, w.portraitUrl);
  });

  const activeStorySet = new Set<LiteraryStoryId>(mystery.selectedStoryIds);

  const allEntries: PortraitGalleryEntry[] = WITNESS_GALLERY_CATALOG.map((base) => {
    const slotInfo = activeSlotById.get(base.id);
    const isSelectedInActiveCase = Boolean(slotInfo);
    const isOilPortrait =
      CLASSIC_OIL_IDS.has(base.id) || hasGeneratedOilPortrait(base.id);

    const portraitUrl =
      classicPortraitById.get(base.id) ||
      getExpansionWitnessPortraitUrl(base.id, base.name);

    const statusInfo = isSelectedInActiveCase
      ? computeActiveWitnessStatus(base.id, state)
      : {
          statusKey: 'reserve' as const,
          statusLabel: 'Archive Reserve',
          statusDetail: activeStorySet.has(base.storyId)
            ? 'Catalogued in an active shelf volume, standing in reserve outside tonight’s six summons.'
            : 'Preserved in the Archive’s eight-volume portrait wing; not drawn into tonight’s quartet.',
          stampLabel: 'UNSUMMONED',
          stampSubline: activeStorySet.has(base.storyId) ? 'SHELF RESERVE' : 'FULL ARCHIVE',
          stampHistory: [
            {
              code: 'CATALOGUED',
              note: `Registered portrait plate under ${base.bookTitle} (${base.year}).`,
            },
          ],
          progressStep: -1,
        };

    return {
      ...base,
      portraitUrl,
      plateKind: isOilPortrait ? 'oil' : 'cameo-plate',
      plateTypeLabel: isOilPortrait ? 'Oil Portrait Study' : 'Engraved Cameo Plate',
      isSelectedInActiveCase,
      activeSlotIndex: slotInfo ? slotInfo.index : null,
      activeNumberLabel: slotInfo ? slotInfo.numberLabel : null,
      ...statusInfo,
    };
  });

  const selectedEntries = allEntries
    .filter((entry) => entry.isSelectedInActiveCase)
    .sort((a, b) => (a.activeSlotIndex ?? 99) - (b.activeSlotIndex ?? 99));

  const reserveEntries = allEntries.filter((entry) => !entry.isSelectedInActiveCase);

  const books: PortraitBookSummary[] = STORY_EXPANSION_CATALOG.map((story) => {
    const storyEntries = allEntries.filter((e) => e.storyId === story.id);
    return {
      storyId: story.id,
      title: story.title,
      author: story.author,
      year: story.year,
      spineColor: story.spineColor,
      isInActiveQuartet: activeStorySet.has(story.id),
      totalCount: storyEntries.length,
      activeCount: storyEntries.filter((e) => e.isSelectedInActiveCase).length,
    };
  });

  const activeStoryTitles = mystery.selectedStoryIds.map(
    (id) => STORY_EXPANSION_CATALOG.find((s) => s.id === id)?.title || id
  );

  const extraordinaryId = state.chapter2?.extraordinary?.completed
    ? state.chapter2.extraordinary.selectedWitnessId
    : '';
  const extraordinaryEntry = extraordinaryId
    ? allEntries.find((e) => e.id === extraordinaryId)
    : undefined;

  return {
    selectedEntries,
    reserveEntries,
    allEntries,
    books,
    activeCaseSummary: {
      isClassicPreset: mystery.isClassicPreset,
      activeStoryTitles,
      progressedCount: selectedEntries.filter((e) => e.progressStep >= 1).length,
      reviewedCount: selectedEntries.filter((e) => e.progressStep >= 2).length,
      questionedCount: selectedEntries.filter((e) => e.progressStep >= 3).length,
      filedCount: selectedEntries.filter((e) => e.statusKey === 'filed').length,
      extraordinaryWitnessName: extraordinaryEntry?.name || null,
      canOpenChapter2: Boolean(state.unlockedChapters?.witnesses),
    },
  };
}
