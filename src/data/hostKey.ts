import { Chapter2ReportStepKey, QuizOptionLetter } from '../types/archive';

// HOST-ONLY CONFIDENTIAL DATA
// Keep strictly separated from guest-facing chapter components.

export interface Chapter1AnswerEntry {
  workId: string;
  heading: string;
  symbolLabel: string;
  correctTitle: string;
  author: string;
}

export const CHAPTER1_HOST_ANSWER_KEY: Chapter1AnswerEntry[] = [
  {
    workId: 'unknown-1',
    heading: 'Unknown Work I',
    symbolLabel: 'Red rose',
    correctTitle: 'Romeo and Juliet',
    author: 'William Shakespeare',
  },
  {
    workId: 'unknown-2',
    heading: 'Unknown Work II',
    symbolLabel: 'Green light',
    correctTitle: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
  },
  {
    workId: 'unknown-3',
    heading: 'Unknown Work III',
    symbolLabel: "Creature's silhouette",
    correctTitle: 'Frankenstein',
    author: 'Mary Shelley',
  },
  {
    workId: 'unknown-4',
    heading: 'Unknown Work IV',
    symbolLabel: 'White rabbit',
    correctTitle: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
  },
];

export function matchChapter1BookTitle(rawInput: string): string | null {
  const normalized = rawInput
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/\bby\s+.+$/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return null;

  if (
    normalized === 'alices adventures in wonderland' ||
    normalized === 'alice s adventures in wonderland' ||
    normalized === 'alice in wonderland' ||
    normalized === 'alice adventures in wonderland' ||
    normalized === 'alice s adventures' ||
    normalized === 'alices adventures'
  ) {
    return "Alice's Adventures in Wonderland";
  }

  if (normalized === 'the great gatsby' || normalized === 'great gatsby') {
    return 'The Great Gatsby';
  }

  if (normalized === 'romeo and juliet' || normalized === 'romeo juliet') {
    return 'Romeo and Juliet';
  }

  if (
    normalized === 'frankenstein' ||
    normalized === 'frankenstein or the modern prometheus'
  ) {
    return 'Frankenstein';
  }

  return null;
}

export interface Chapter2HostWitnessData {
  witnessId: string;
  name: string;
  origin: string;
  answerA: string;
  answerB: string;
  secret: string;
  investigativeSignificance: string;
  characterGuide: string[];
  fallbackLine: string;
}

export const CHAPTER2_HOST_DATA: Record<string, Chapter2HostWitnessData> = {
  'romeo-montague': {
    witnessId: 'romeo-montague',
    name: 'Romeo Montague',
    origin: 'Romeo and Juliet',
    answerA:
      'A cloaked figure met me beside the dark yew trees near the archive gate. They pressed a coin into my hand and vanished before moonlight touched their face.',
    answerB:
      'Fear and honour held me still—and I know too well from Verona what happens when a courier’s errand crosses paths with a phial in the dark. I dared not become witness to another tragedy.',
    secret:
      'Romeo sensed the dread of death and apothecary-like secrecy around that message, yet never learned who sent it or whether the phial in the dark harmed or revived someone.',
    investigativeSignificance:
      'Connects the sealed errand beneath the stone bench to a choked gasp and a mysterious small vessel carried away in darkness—echoing Verona without explaining who wielded it.',
    characterGuide: [
      'Sincere and poetic.',
      'Speaks in moonlight, oaths, and apothecary shadows.',
      'Haunted by misdelivered letters and apparent finality.',
      'Knows only the fragment entrusted to him.',
    ],
    fallbackLine:
      'I swore to lay the seal beneath the stone, and pray that cold phial carried mercy, not doom.',
  },
  'jay-gatsby': {
    witnessId: 'jay-gatsby',
    name: 'Jay Gatsby',
    origin: 'The Great Gatsby',
    answerA:
      'They asked—quite urgently, old sport—whether money or devotion can ever undo an ending once blood or ink has already spilled across the page.',
    answerB:
      'Just a folded corner of paper with a dark smear along the edge—I scarcely glanced at it under the brass lamp. I thought my visitor merely wanted to talk about turning back time.',
    secret:
      'Gatsby’s vanity blinds him to how grave the moment truly was; he pocketed a damp, blood-flecked scrap assuming the visitor had come to admire his philosophy.',
    investigativeSignificance:
      'Keeps secondary suspicion on Gatsby due to his library presence and the damp folded sheet he pocketed from the desk.',
    characterGuide: [
      'Polished and theatrical.',
      'Calls investigators "old sport".',
      'Self-mythologising.',
      'Mistakes mortal distress for an audience seeking his counsel.',
    ],
    fallbackLine:
      'People come to my rooms when they want to undo the past, old sport—nothing more sinister than that.',
  },
  'the-creature': {
    witnessId: 'the-creature',
    name: 'The Creature',
    origin: 'Frankenstein',
    answerA:
      'That I cannot swear. When I peered through the stone arch, the figure was already fallen, and the kneeling shadow held the phial as though pouring—or concealing—its final drops.',
    answerB:
      'Even in pale moonlight, blood has a weight and warmth no ink or wax can mimic. The folded sheet beneath their hand drank crimson upon the cold stone.',
    secret:
      'The Creature witnessed genuine blood and real death—plus an ambiguous figure kneeling beside the body with a slender phial, leaving open whether that phial brought harm or restoration.',
    investigativeSignificance:
      'Confirms genuine blood and a real fatal scene near the arch, while introducing the kneeling figure and slender glass phial without naming who it was.',
    characterGuide: [
      'Measured, literary, and solemn.',
      'Knows well how mortals judge appearances.',
      'Attuned to the boundary between death and restoration.',
      'Testifies honestly to real blood without inventing who struck.',
    ],
    fallbackLine:
      'I looked upon genuine blood in the moonlight, and stepped back lest my hands be blamed for another’s work.',
  },
  'daisy-buchanan': {
    witnessId: 'daisy-buchanan',
    name: 'Daisy Buchanan',
    origin: 'The Great Gatsby',
    answerA:
      'An inkwell overturned, the silver letter opener lying askew beside the blotter, and a dark drop drying near the brass paperweight. Most unpleasant.',
    answerB:
      'Because nobody trembling that violently comes to ask about parties, darling. Whoever rushed past those velvet curtains looked as though they had seen death—or knew it was waiting.',
    secret:
      'Daisy cuts straight through Gatsby’s bragging, exposing the disturbed silver letter opener on the desk and confirming her caller’s genuine terror.',
    investigativeSignificance:
      'Corroborates the disturbed desk and silver letter opener while showing Gatsby’s account cannot be trusted at face value.',
    characterGuide: [
      'Airy East Egg wit.',
      'Sharp-eyed beneath a bored drawl.',
      'Impatient with Gatsby’s vanity.',
      'Notices physical disorder others brush past.',
    ],
    fallbackLine:
      'Jay pretends every visitor comes for champagne, even when the blotter is knocked crooked.',
  },
  'white-rabbit': {
    witnessId: 'white-rabbit',
    name: 'White Rabbit',
    origin: "Alice's Adventures in Wonderland",
    answerA:
      'Because I know every bottle of "DRINK ME" on our shelf—the lettering, the ribbon, everything! This other phial had no paper tag at all, and smelled faintly of bitter herbs and ozone!',
    answerB:
      'Because Her Grace has been bellowing "Off with her head!" down every hedge since dusk! If anyone thinks I knew about the blood—or that second bottle—I’ll lose mine next!',
    secret:
      'The White Rabbit knows the corridor holds both Wonderland’s familiar "DRINK ME" bottle and a completely separate, unfamiliar phial—and keeps quiet out of sheer terror of the Queen and his own involvement.',
    investigativeSignificance:
      'Establishes that two distinct bottles existed—Wonderland’s "DRINK ME" and an unfamiliar second phial—while keeping the Queen a prime suspect and the Rabbit deeply suspicious.',
    characterGuide: [
      'Nervous and breathless.',
      'Obsessed with his pocket-watch and lateness.',
      'Terrified of the Queen of Hearts.',
      'Clearly knows more about the bottles and key than he admits.',
    ],
    fallbackLine: 'Two bottles are quite different things! Please don’t tell Her Grace I saw either one!',
  },
  'mad-hatter': {
    witnessId: 'mad-hatter',
    name: 'Mad Hatter',
    origin: "Alice's Adventures in Wonderland",
    answerA:
      '"DRINK ME" makes you tall as a chimney or small as a thimble, nothing more. That slender phial looked as though it was brewed for someone trying to wake up after the clock had already stopped!',
    answerB:
      'Because endings aren’t always as tidy as people suppose. A watch breaks, six o’clock stays six o’clock—and yet someone always turns up carrying a spare key or a strange draught!',
    secret:
      'The Mad Hatter intuited in his eccentric way that the second phial was never a shrinking potion—it was tied to crossing back past a stopped heartbeat.',
    investigativeSignificance:
      'Separates the Wonderland shrinking bottle from the mysterious second phial and plants the haunting question of whether death’s stopped clock can restart.',
    characterGuide: [
      'Eccentric and abrupt.',
      'Fixes on teacups and stopped time.',
      'Unexpectedly perceptive beneath the nonsense.',
      'Leaves clues tangled in riddles.',
    ],
    fallbackLine: 'A shrinking bottle changes your hat size; it never brings back a stopped tick.',
  },
};

export interface Chapter3AnswerEntry {
  correctOption: QuizOptionLetter;
  correctText: string;
}

export const CHAPTER3_QUIZ_ANSWER_KEY: Record<number, Chapter3AnswerEntry> = {
  1: { correctOption: 'C', correctText: 'The Cheshire Cat' },
  2: { correctOption: 'B', correctText: 'Tybalt' },
  3: { correctOption: 'A', correctText: 'Daisy Buchanan' },
  4: { correctOption: 'D', correctText: 'Robert Walton' },
  5: { correctOption: 'C', correctText: 'The Knave of Hearts' },
  6: { correctOption: 'B', correctText: 'West Egg' },
  7: { correctOption: 'B', correctText: 'A rose by any other word would smell as sweet' },
  8: { correctOption: 'A', correctText: 'Milton’s Paradise Lost' },
  9: { correctOption: 'C', correctText: 'The bond business' },
  10: { correctOption: 'D', correctText: 'Painting white roses red' },
  11: { correctOption: 'C', correctText: 'Friar Laurence' },
  12: { correctOption: 'B', correctText: 'William Frankenstein' },
  13: { correctOption: 'B', correctText: 'The Valley of Ashes' },
  14: { correctOption: 'D', correctText: 'Verona' },
  15: { correctOption: 'B', correctText: 'Down a rabbit-hole beneath a hedge' },
  16: { correctOption: 'B', correctText: 'The De Lacey family' },
  17: { correctOption: 'C', correctText: 'Forty-two hours (two and forty hours)' },
  18: { correctOption: 'C', correctText: 'Nick Carraway' },
  19: { correctOption: 'B', correctText: 'Live flamingos and hedgehogs' },
  20: { correctOption: 'B', correctText: 'The University of Ingolstadt' },
  21: { correctOption: 'C', correctText: 'Mantua' },
  22: { correctOption: 'C', correctText: 'Who are you?' },
  23: { correctOption: 'B', correctText: 'A green light at the end of a dock' },
  24: { correctOption: 'A', correctText: 'The Arctic ice near the North Pole' },
  25: { correctOption: 'A', correctText: 'A white rabbit' },
  26: { correctOption: 'B', correctText: 'The Cheshire Cat' },
  27: { correctOption: 'C', correctText: 'Execution' },
  28: { correctOption: 'A', correctText: 'Lavish parties' },
  29: { correctOption: 'D', correctText: 'Daisy' },
  30: { correctOption: 'B', correctText: 'The 1920s' },
  31: { correctOption: 'C', correctText: 'Verona' },
  32: { correctOption: 'A', correctText: 'The Montagues and the Capulets' },
  33: { correctOption: 'D', correctText: "The Capulets'" },
  34: { correctOption: 'B', correctText: 'Victor' },
  35: { correctOption: 'C', correctText: 'A companion' },
  36: { correctOption: 'C', correctText: 'Switzerland' },
};

export const HOST_FULL_SOLUTION = {
  summary:
    'Alice genuinely died inside the Archive—her death and the blood evidence were real, not staged or faked. Yet death was not her final chapter: someone managed to bring her back to life using a mysterious potion.',
  accomplices:
    '[Host Editable — Unresolved by Design] Who administered the resurrection potion, whether that same figure also caused Alice’s death, and whether the White Rabbit assisted in her return remain intentionally open for you to customize in Host Mode (Edit Archive Texts → Epilogue & Resurrection Details).',
  method:
    'Echoes of Romeo and Juliet run through the mystery—a potion, apparent finality, and the boundary between life and death—yet Juliet only slept, whereas Alice truly died and was restored. Keep Wonderland’s "DRINK ME" shrinking bottle strictly distinct from the mysterious resurrection potion.',
  redHerrings:
    'Do NOT invent unconfirmed details on the table unless you publish them yourself: the "DRINK ME" bottle is NOT the resurrection potion, the silver letter opener is potential evidence rather than automatically the murder weapon, and the Queen of Hearts’s threats or Gatsby’s self-importance raise suspicion without confirming guilt.',
  suspects: [
    {
      name: 'The Queen of Hearts',
      role: 'Major Suspect · Authority Threat',
      motive:
        'Alice defied her authority; her notorious threats ("Off with her head!") and the genuine blood on the folded paper point toward violent retaliation.',
      guestInterpretation:
        'Investigators frequently suspect the Queen ordered or carried out Alice’s death in the garden or corridor.',
      hostTruth:
        '[Host Editable] She remains a prime suspect due to her threats and hostility, yet whether she actually caused Alice’s death is left unconfirmed unless customized by the Host.',
    },
    {
      name: 'Jay Gatsby',
      role: 'Secondary Suspect · Library Vanity',
      motive:
        'Alice asked him whether an ending can ever be undone; Gatsby pocketed a damp, blood-flecked sheet beside the disturbed silver letter opener.',
      guestInterpretation:
        'Guests may wonder whether Gatsby tampered with evidence or was involved in what occurred inside the library.',
      hostTruth:
        'His vanity and self-importance cast suspicion on him—he pocketed the stained paper out of oblivious pride—yet his true involvement remains secondary unless expanded by the Host.',
    },
    {
      name: 'The White Rabbit',
      role: 'Suspicious Insider · Unconfirmed Role',
      motive:
        'Visibly terrified in the eastern corridor, linked directly to the rabbit-engraved golden key, and adamant that two different bottles existed.',
      guestInterpretation:
        'His panic and refusal to explain the second phial make him look complicit in either Alice’s death or what happened afterward.',
      hostTruth:
        '[Host Editable] He clearly knew more about Alice’s fate and the strange phial than he confessed, though whether he helped with the resurrection or merely fled in terror remains open for Host customization.',
    },
  ],
  evidenceTruths: [
    {
      id: 'golden-key',
      title: 'THE GOLDEN KEY',
      suspectedMeaning: 'Dropped during a struggle or a clue to a locked doorway.',
      hostTruth:
        'Retains its direct connection to Alice and the White Rabbit from Wonderland, recovered near the corridor threshold without relying on the obsolete "escape farewell" explanation.',
    },
    {
      id: 'glass-bottle',
      title: 'THE GLASS BOTTLE ("DRINK ME")',
      suspectedMeaning: 'Suspected poison or the strange potion mentioned by witnesses.',
      hostTruth:
        'Wonderland’s familiar shrinking potion—distinct from the mysterious resurrection potion that brought Alice back to life (whose exact nature/origin remains Host-editable).',
    },
    {
      id: 'sealed-letter',
      title: 'THE SEALED LETTER ("Some doors are opened only once.")',
      suspectedMeaning: 'A cryptic threat or final farewell before death.',
      hostTruth:
        'Points toward death’s seemingly final threshold—where most doors open only once—foreshadowing both Alice’s real death and the extraordinary intervention that reversed it.',
    },
    {
      id: 'stained-paper',
      title: 'THE STAINED PAPER',
      suspectedMeaning: 'Bloodstained evidence left at a violent scene.',
      hostTruth:
        'Genuine blood—never ink, wine, or wax. Confirms something grave, violent, and potentially fatal truly happened to Alice.',
    },
    {
      id: 'silver-letter-opener',
      title: 'THE SILVER LETTER OPENER',
      suspectedMeaning: 'Suspected weapon recovered near the disturbed desk.',
      hostTruth:
        'Potential physical evidence consistent with the final reconstruction—yet not automatically declared the murder weapon unless specified by the Host.',
    },
    {
      id: 'torn-manuscript',
      title: 'THE TORN MANUSCRIPT',
      suspectedMeaning: 'Damaged pages torn during a confrontation.',
      hostTruth:
        'A literary clue linking death, apparent endings, and the faint possibility of a second beginning—echoing both Romeo and Juliet and Frankenstein.',
    },
  ],
  timeRetrospective: [
    {
      bookTitle: "Alice's Adventures in Wonderland",
      themeNote:
        'The Rabbit perpetually runs out of time, the Mad Hatter sits trapped at six o’clock, and Alice faces a genuine final hour before returning into time that moves forward.',
    },
    {
      bookTitle: 'The Great Gatsby',
      themeNote:
        'Gatsby reaches back across the water trying to repeat the past, defeated by the refusal to let time move forward.',
    },
    {
      bookTitle: 'Romeo and Juliet',
      themeNote:
        'Lovers undone by haste, a potion, and apparent finality—showing how razor-thin the margin of time between sleep, death, and survival can be.',
    },
    {
      bookTitle: 'Frankenstein',
      themeNote:
        'A creator haunted by crossing the boundary between death and life, living out the irreversible years of consequence.',
    },
  ],
  puzzleAnswers: {
    fourStoriesBooks: [
      "Alice's Adventures in Wonderland (1865) — White Rabbit",
      'The Great Gatsby (1925) — Green Light',
      'Romeo and Juliet (1597) — Red Rose',
      'Frankenstein (1818) — Creature',
    ],
    fourStoriesTheme:
      'TIME — The hidden thread connecting all four volumes (kept strictly secret until THE ARCHIVIST’S LAST PAGE after the Epilogue)',
    sixWordStory:
      'Host-configured six-word sentence (configured privately in the Chapter III Host Control Panel).',
    finalCipherOrder:
      '1597 Romeo and Juliet → 1818 Frankenstein → 1865 Alice’s Adventures in Wonderland → 1925 The Great Gatsby',
    finalCipherAnswer: 'LOOK BEHIND THE CLOCK.',
  },
};

export interface Chapter2ReportStepMeta {
  key: Chapter2ReportStepKey;
  number: number;
  question: string;
  preparedHint: string;
}

export const CHAPTER2_REPORT_STEPS: Chapter2ReportStepMeta[] = [
  {
    key: 'q1WhoMurdered',
    number: 1,
    question: 'Who is murdered?',
    preparedHint:
      'Prepared match accepts naming "Alice" or identifying the unknown victim ("Young woman", "Unknown victim", "Stranger"). Unrecognized answers route to Host Desk review.',
  },
  {
    key: 'q2ReallyMurdered',
    number: 2,
    question: 'Did she genuinely die—and was it really murder?',
    preparedHint:
      'Prepared match accepts "Yes" / "Real death" / "True blood" / "Murdered" / "Died" / "Unknown whether murder or another hand". Anything else routes to Host Desk review.',
  },
  {
    key: 'q3TryingToDo',
    number: 3,
    question: 'What was unfolding—or what was she seeking—before she fell?',
    preparedHint:
      'Prepared match looks for references to undoing an ending, time, a secret message, a phial/potion, threats from the Queen, or crossing a threshold.',
  },
  {
    key: 'q4PossibleRoute',
    number: 4,
    question: 'Which weapon, potion, or passage might have been involved?',
    preparedHint:
      'Prepared match looks for the second phial/potion, silver opener, DRINK ME bottle, golden key, garden/stone arch, corridor, or library.',
  },
  {
    key: 'q5SignificantEvidence',
    number: 5,
    question: 'Which pieces of evidence seem most significant, and why?',
    preparedHint:
      'Prepared match requires at least one exhibit selected plus reasoning referencing blood, bottle/potion, letter, key, opener, or manuscript.',
  },
  {
    key: 'q6AssistingWitnesses',
    number: 6,
    question: 'Which suspects or witnesses may have been involved, intentionally or unknowingly?',
    preparedHint:
      'Prepared match looks for Queen of Hearts, White Rabbit, Gatsby, Romeo, Creature, Mad Hatter, or Daisy with brief reasoning.',
  },
  {
    key: 'q7LeastReliable',
    number: 7,
    question: 'Which witness appears least reliable?',
    preparedHint:
      'Prepared match looks for Gatsby, Mad Hatter, White Rabbit, or Daisy (e.g. vanity, riddles, nervous concealment).',
  },
  {
    key: 'q8Unexplained',
    number: 8,
    question: 'What still remains unexplained before closing this chapter?',
    preparedHint:
      'Prepared match accepts a thoughtful note asking who struck the blow, what the strange phial was, whether the Queen or Rabbit was involved, or how time fits in.',
  },
];

export function evaluateChapter2ReportAnswer(
  stepKey: Chapter2ReportStepKey,
  rawText: string,
  selectedEvidenceIds: string[] = []
): boolean {
  const norm = rawText
    .toLowerCase()
    .replace(/['’`]/g, "'")
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!norm && stepKey !== 'q5SignificantEvidence') return false;

  // Reject possessive / relative distractors such as "alice's sister", "gatsby's friend", etc.
  const hasRelativeDistractor =
    /\b(sister|brother|mother|father|parent|cousin|aunt|uncle|friend|maid|butler|driver|husband|wife|son|daughter|twin|ghost)\b/.test(
      norm
    ) || /'s\b/.test(norm);

  const stripLeadingArticle = (text: string) =>
    text.replace(/^(the|a|an)\s+/i, '').trim();

  switch (stepKey) {
    case 'q1WhoMurdered': {
      if (hasRelativeDistractor) return false;
      const clean = stripLeadingArticle(norm);
      const exactAnswers = new Set([
        'alice',
        'alice in wonderland',
        'young woman',
        'unknown woman',
        'unidentified woman',
        'unknown victim',
        'unidentified victim',
        'unknown young woman',
        'stranger',
        'visitor',
      ]);
      return exactAnswers.has(clean);
    }
    case 'q2ReallyMurdered': {
      if (hasRelativeDistractor) return false;
      if (
        /\b(no|not dead|not real|fake|staged|alive|hoax|didnt die|did not die|never died)\b/.test(
          norm
        )
      ) {
        return false;
      }
      const exactShort = new Set([
        'yes',
        'yes she died',
        'yes she really died',
        'yes real death',
        'yes genuine death',
        'yes murdered',
        'yes murder',
        'real death',
        'genuine death',
        'true death',
        'true blood',
        'real blood',
        'murdered',
        'murder',
        'she died',
        'she is dead',
      ]);
      if (exactShort.has(norm)) return true;

      const confirmsDeathOrBlood =
        /\b(yes|real|genuine|genuinely|true|truly|died|dead|death|murdered|blood|fatal)\b/.test(
          norm
        );
      const mentionsUncertaintyOrMurder =
        /\b(murder|murdered|kill|killed|uncertain|unknown|unclear|whether|poison|phial)\b/.test(
          norm
        );
      return confirmsDeathOrBlood && mentionsUncertaintyOrMurder && norm.length <= 160;
    }
    case 'q3TryingToDo': {
      if (hasRelativeDistractor) return false;
      const patterns = [
        /\bundo(?:ing)?\b/,
        /\brewrite\b/,
        /\bsecond beginning\b/,
        /\bturn back time\b/,
        /\breverse time\b/,
        /\bstop(?:ped)? (?:the )?clock\b/,
        /\bdeliver(?:ing)? (?:a )?(?:secret )?message\b/,
        /\bsecret message\b/,
        /\bflee(?:ing)? (?:the )?queen\b/,
        /\bescap(?:e|ing) (?:the )?queen\b/,
        /\bdrink me\b/,
        /\bsecond phial\b/,
        /\brevive\b/,
        /\bsave herself\b/,
      ];
      return patterns.some((re) => re.test(norm)) && norm.length >= 6;
    }
    case 'q4PossibleRoute': {
      if (hasRelativeDistractor) return false;
      const patterns = [
        /\bsecond phial\b/,
        /\bglass phial\b/,
        /\bphial\b/,
        /\bpotion\b/,
        /\bdrink me\b/,
        /\bpoison\b/,
        /\bsilver letter opener\b/,
        /\bletter opener\b/,
        /\bopener\b/,
        /\bgolden key\b/,
        /\bkey\b/,
        /\blocked door\b/,
        /\bstone arch\b/,
        /\barchway\b/,
        /\borchard\b/,
        /\bcorridor\b/,
        /\blibrary\b/,
      ];
      return patterns.some((re) => re.test(norm)) && norm.length >= 4;
    }
    case 'q5SignificantEvidence': {
      if (selectedEvidenceIds.length === 0 || hasRelativeDistractor) return false;
      const patterns = [
        /\bblood\b/,
        /\bstain/,
        /\bbottle\b/,
        /\bphial\b/,
        /\bpotion\b/,
        /\bdrink me\b/,
        /\bopener\b/,
        /\bkey\b/,
        /\bletter\b/,
        /\bdoor\b/,
        /\bmanuscript\b/,
        /\bsecond beginning\b/,
        /\bnotes\b/,
      ];
      return norm.length >= 6 && patterns.some((re) => re.test(norm));
    }
    case 'q6AssistingWitnesses': {
      if (hasRelativeDistractor) return false;
      const exactNames = new Set([
        'queen of hearts',
        'queen',
        'white rabbit',
        'rabbit',
        'jay gatsby',
        'gatsby',
        'romeo montague',
        'romeo',
        'creature',
        'mad hatter',
        'hatter',
        'daisy buchanan',
        'daisy',
        'cheshire cat',
        'kneeling figure',
        'cloaked figure',
        'all',
        'all of them',
      ]);
      const parts = norm
        .split(/\s*(?:,|&|\band\b|\/|;)\s*/)
        .map((p) => stripLeadingArticle(p))
        .filter(Boolean);
      if (parts.length > 0 && parts.every((p) => exactNames.has(p))) {
        return true;
      }
      const hasSuspect =
        /\b(queen of hearts|white rabbit|jay gatsby|gatsby|romeo montague|romeo|the creature|creature|mad hatter|daisy buchanan|daisy|cheshire cat)\b/.test(
          norm
        );
      const hasReasoning =
        /\b(because|since|helped|delivered|hid|concealed|lied|saw|involved|pocketed|feared|threatened)\b/.test(
          norm
        );
      return hasSuspect && hasReasoning;
    }
    case 'q7LeastReliable': {
      if (hasRelativeDistractor) return false;
      const exactWitnesses = new Set([
        'jay gatsby',
        'gatsby',
        'mad hatter',
        'hatter',
        'white rabbit',
        'rabbit',
        'daisy buchanan',
        'daisy',
        'romeo montague',
        'romeo',
        'creature',
      ]);
      const parts = norm
        .split(/\s*(?:,|&|\band\b|\/|;)\s*/)
        .map((p) => stripLeadingArticle(p))
        .filter(Boolean);
      return parts.length > 0 && parts.every((p) => exactWitnesses.has(p));
    }
    case 'q8Unexplained': {
      if (hasRelativeDistractor || norm.length < 12) return false;
      const mysteryPatterns = [
        /\bwho struck\b/,
        /\bwho killed\b/,
        /\bwho murdered\b/,
        /\bwho knelt\b/,
        /\bwho poisoned\b/,
        /\bwhat (?:the )?(?:second )?(?:phial|potion|bottle)\b/,
        /\bqueen\b/,
        /\bwhite rabbit\b/,
        /\bpotion\b/,
        /\bphial\b/,
        /\bblood\b/,
        /\bopener\b/,
        /\bgolden key\b/,
        /\bsecond beginning\b/,
        /\bmotive\b/,
        /\bclock\b/,
        /\btime\b/,
      ];
      return mysteryPatterns.some((re) => re.test(norm));
    }
    default:
      return false;
  }
}

// HOST-ONLY CHAPTER IV — THE FINAL CIPHER & THE ARCHIVIST'S INDEX
export interface Chapter4HostRiddleDefault {
  id: string;
  positionIndex: 1 | 2 | 3;
  prompt: string;
  expectedAnswer: number;
  sourceHint: string;
}

export interface Chapter4HostCodeDefault {
  symbolId: 'rose' | 'creature' | 'rabbit' | 'green-light';
  codeCardLabel: string;
  dossierTitle: string;
  symbolLabel: string;
  bookId: string;
  bookTitle: string;
  author: string;
  year: number;
  editionLabel: string;
  archivePage: number;
  line: number;
  word: number;
  digitalPage: number;
  digitalLine: number;
  digitalWord: number;
  locationHint: string;
  codexHeading?: string;
  expectedWord: string;
  insertLines: string[];
  ruleFragmentText: string;
  riddles: [
    Chapter4HostRiddleDefault,
    Chapter4HostRiddleDefault,
    Chapter4HostRiddleDefault,
  ];
}

export const CHAPTER4_HOST_DATA = {
  catalogueKey: {
    rose: 'Romeo and Juliet',
    creature: 'Frankenstein',
    rabbit: "Alice's Adventures in Wonderland",
    'green-light': 'The Great Gatsby',
  } as Record<'rose' | 'creature' | 'rabbit' | 'green-light', string>,
  chronologyOrderBookIds: [
    'romeo-and-juliet',
    'frankenstein',
    'alice-in-wonderland',
    'the-great-gatsby',
  ],
  chronologyOrderSymbols: ['rose', 'creature', 'rabbit', 'green-light'] as Array<
    'rose' | 'creature' | 'rabbit' | 'green-light'
  >,
  finalTargetSymbolOrder: ['rose', 'green-light', 'creature', 'rabbit'] as Array<
    'rose' | 'creature' | 'rabbit' | 'green-light'
  >,
  ruleOrderSymbols: ['green-light', 'rose', 'rabbit', 'creature'] as Array<
    'rose' | 'creature' | 'rabbit' | 'green-light'
  >,
  finalMessageTarget: 'LOOK BEHIND THE CLOCK.',
  defaultCodeCards: {
    rose: {
      symbolId: 'rose',
      codeCardLabel: 'DOSSIER I — THE ROSE',
      dossierTitle: 'THE ROSE',
      symbolLabel: 'The Rose',
      bookId: 'romeo-and-juliet',
      bookTitle: 'Romeo and Juliet',
      author: 'William Shakespeare',
      year: 1597,
      editionLabel: 'Oxblood Morocco Edition · Reference Codex & Physical Shelf',
      archivePage: 773,
      line: 2,
      word: 6,
      digitalPage: 8,
      digitalLine: 18,
      digitalWord: 4,
      locationHint:
        'Act I, Scene I — Street brawl in Verona (“What, art thou drawn among these heartless hinds?”). Turn to Codex Page 8 (or your physical copy P.773, L.2, W.6) where Tybalt challenges Benvolio.',
      codexHeading: 'ACT I · SCENE I — A PUBLIC PLACE',
      expectedWord: 'LOOK',
      insertLines: [
        'BENVOLIO. Part, fools! Put up your swords; you know not what you do.',
        'TYBALT. What, art thou drawn among these heartless hinds? Turn thee, Benvolio, look upon thy death.',
        'BENVOLIO. I do but keep the peace: put up thy sword, or manage it to part these men with me.',
        'TYBALT. What, drawn, and talk of peace! I hate the word, as I hate hell, all Montagues, and thee.',
      ],
      ruleFragmentText:
        'THE FIRST NUMBER DETERMINES THE ARCHIVE PAGE BEARING THE DESIGNATED LEAF.',
      riddles: [
        {
          id: 'rose-1',
          positionIndex: 1,
          prompt:
            'In the Reference Codex for Romeo and Juliet, turn to Act I, Scene I where Tybalt challenges Benvolio (“Turn thee Benvolio, look upon thy death.”). Which Codex Page number holds that confrontation?',
          expectedAnswer: 8,
          sourceHint: 'Reference Codex Page 8 (Physical Edition alternative: Page 773).',
        },
        {
          id: 'rose-2',
          positionIndex: 2,
          prompt:
            'Scan down Reference Codex Page 8: on which numbered line does Tybalt cry “Turn thee Benvolio, look upon thy death.”?',
          expectedAnswer: 18,
          sourceHint: 'Reference Codex Page 8, Line 18 (Physical Edition alternative: Line 2).',
        },
        {
          id: 'rose-3',
          positionIndex: 3,
          prompt:
            'Count across that numbered line in the Codex (ignoring the line number itself): what word position reveals the command to direct your eyes?',
          expectedAnswer: 4,
          sourceHint: 'Codex Page 8, Line 18, Word 4 → LOOK (Physical: P.773, L.2, W.6).',
        },
      ],
    },
    'green-light': {
      symbolId: 'green-light',
      codeCardLabel: 'DOSSIER II — THE GREEN LIGHT',
      dossierTitle: 'THE GREEN LIGHT',
      symbolLabel: 'The Green Light',
      bookId: 'the-great-gatsby',
      bookTitle: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      year: 1925,
      editionLabel: 'Walnut Mahogany Leather · Reference Codex & Physical Shelf',
      archivePage: 58,
      line: 32,
      word: 11,
      digitalPage: 63,
      digitalLine: 23,
      digitalWord: 4,
      locationHint:
        'Chapter III — Late at Gatsby’s glittering evening reception, Jordan and Gatsby converse when a butler steps up with an urgent telephone call from Philadelphia.',
      codexHeading: 'CHAPTER III — GATSBY’S SOIRÉE',
      expectedWord: 'BEHIND',
      insertLines: [
        'Luckily the clock took this moment to tilt dangerously at the pressure of his head.',
        'He turned and caught it with trembling fingers and set it back in place.',
        'Then he sat down rigidly, his elbow on the arm of the sofa and his chin in his hand.',
        '“I’m sorry about the clock,” he said, his face now taking a faint tinge of pink.',
      ],
      ruleFragmentText:
        'EVERY COORDINATE PRESERVED IN THE ARCHIVE CONSISTS OF THREE NUMBERS RECOVERED FROM ITS DOSSIER.',
      riddles: [
        {
          id: 'green-light-1',
          positionIndex: 1,
          prompt:
            'Open The Great Gatsby in the Reference Codex at Chapter III, near the close of Gatsby’s soirée where “the butler” interrupts with “Philadelphia wants you on the phone, sir.” Which Codex Page holds this line?',
          expectedAnswer: 63,
          sourceHint: 'Reference Codex Page 63 (Physical Edition alternative: Page 58).',
        },
        {
          id: 'green-light-2',
          positionIndex: 2,
          prompt:
            'Look down Reference Codex Page 63 near the bottom of the leaf: which numbered line begins “Then the butler, ... his shoulder:”?',
          expectedAnswer: 23,
          sourceHint: 'Reference Codex Page 63, Line 23 (Physical Edition alternative: Line 32).',
        },
        {
          id: 'green-light-3',
          positionIndex: 3,
          prompt:
            'Count along that numbered line in the Codex from left to right: which word number gives the spatial preposition naming where something may be hidden (Physical: P.58, L.32, W.11)?',
          expectedAnswer: 4,
          sourceHint: 'Codex Page 63, Line 23, Word 4 → BEHIND (Physical: P.58, L.32, W.11).',
        },
      ],
    },
    creature: {
      symbolId: 'creature',
      codeCardLabel: 'DOSSIER III — THE CREATURE',
      dossierTitle: 'THE CREATURE',
      symbolLabel: 'The Creature',
      bookId: 'frankenstein',
      bookTitle: 'Frankenstein',
      author: 'Mary Shelley',
      year: 1818,
      editionLabel: 'Aged Umber Calfskin · Reference Codex & Physical Shelf',
      archivePage: 18,
      line: 2,
      word: 5,
      digitalPage: 4,
      digitalLine: 2,
      digitalWord: 7,
      locationHint:
        'Letter I — Robert Walton writes from St. Petersburgh to his sister Mrs. Saville in England about resolving on his great northern enterprise.',
      codexHeading: 'LETTER I — ST. PETERSBURGH, DEC. 11TH',
      expectedWord: 'THE',
      insertLines: [
        'You will rejoice to hear that no disaster has accompanied the commencement of an enterprise.',
        'I arrived here yesterday, and my first task is to assure my dear sister of my welfare.',
        'I feel a cold northern breeze play upon my cheeks, which braces my nerves.',
        'These reflections have dispelled the agitation with which I began my letter.',
      ],
      ruleFragmentText:
        'THE THIRD NUMBER NAMES THE WORD POSITION ALONG THAT LINE — LINE NUMBERS DO NOT COUNT.',
      riddles: [
        {
          id: 'creature-1',
          positionIndex: 1,
          prompt:
            'Open Frankenstein in the Reference Codex during Robert Walton’s Letter I (“Six years have passed since I resolved on my present undertaking...”). Which early Codex Page holds that passage?',
          expectedAnswer: 4,
          sourceHint: 'Reference Codex Page 4 (Physical Edition alternative: Page 18).',
        },
        {
          id: 'creature-2',
          positionIndex: 2,
          prompt:
            'Scan near the top of Reference Codex Page 4: which numbered line begins “undertaking. I can, even now, remember...”?',
          expectedAnswer: 2,
          sourceHint: 'Reference Codex Page 4, Line 2 (Physical Edition alternative: Line 2).',
        },
        {
          id: 'creature-3',
          positionIndex: 3,
          prompt:
            'Read across Line 2 on Codex Page 4: which word number gives the definite article right before “hour from which I”?',
          expectedAnswer: 7,
          sourceHint: 'Codex Page 4, Line 2, Word 7 → THE (Physical: P.18, L.2, W.5).',
        },
      ],
    },
    rabbit: {
      symbolId: 'rabbit',
      codeCardLabel: 'DOSSIER IV — THE WHITE RABBIT',
      dossierTitle: 'THE WHITE RABBIT',
      symbolLabel: 'The White Rabbit',
      bookId: 'alice-in-wonderland',
      bookTitle: "Alice's Adventures in Wonderland",
      author: 'Lewis Carroll',
      year: 1865,
      editionLabel: 'Deep Burgundy Cloth · Reference Codex & Physical Shelf',
      archivePage: 74,
      line: 8,
      word: 4,
      digitalPage: 64,
      digitalLine: 9,
      digitalWord: 4,
      locationHint:
        'Chapter VII (“A Mad Tea-Party”) — Look where the Hatter explains that if you stayed on good terms with Time, he would do almost anything you liked with the timepiece.',
      codexHeading: 'CHAPTER VII — A MAD TEA-PARTY',
      expectedWord: 'CLOCK',
      insertLines: [
        '“What a funny watch!” she remarked. “It tells the day of the month, and doesn’t tell what o’clock it is!”',
        '“Why should it?” muttered the Hatter. “Does your watch tell you what year it is?”',
        '“Of course not,” Alice replied very readily: “but that’s because it stays the same year for such a long time together.”',
        '“Which is just the case with mine,” said the Hatter, gazing across the teacups.',
      ],
      ruleFragmentText:
        'THE SECOND NUMBER COUNTS DOWNWARD TO THE NUMBERED LINE UPON THAT PAGE.',
      riddles: [
        {
          id: 'rabbit-1',
          positionIndex: 1,
          prompt:
            'Open Alice’s Adventures in Wonderland in the Reference Codex at Chapter VII (“A Mad Tea-Party”), where “round goes the ... in a twinkling! Half-past one, time for dinner!”. Which Codex Page holds that moment?',
          expectedAnswer: 64,
          sourceHint: 'Reference Codex Page 64 (Physical Edition alternative: Page 74).',
        },
        {
          id: 'rabbit-2',
          positionIndex: 2,
          prompt:
            'Scan down Reference Codex Page 64 inside the tea-party conversation: which numbered line begins “round goes the ... in a twinkling!”?',
          expectedAnswer: 9,
          sourceHint: 'Reference Codex Page 64, Line 9 (Physical Edition alternative: Line 8).',
        },
        {
          id: 'rabbit-3',
          positionIndex: 3,
          prompt:
            'Count along Line 9 on Codex Page 64: which word number names the object somewhere in this room you must look behind?',
          expectedAnswer: 4,
          sourceHint: 'Codex Page 64, Line 9, Word 4 → CLOCK (Physical: P.74, L.8, W.4).',
        },
      ],
    },
  } as Record<'rose' | 'creature' | 'rabbit' | 'green-light', Chapter4HostCodeDefault>,
  mysteryOfAliceTitle: 'THE MYSTERY OF ALICE',
  mysteryOfAliceParagraphs: [
    'Tonight, you searched for a murderer.',
    'You searched for a victim.',
    'You followed real blood through silent corridors.',
    'And the death was real.',
    'The victim was Alice—she truly died.',
    'Like Romeo and Juliet, the story turned upon a potion, apparent finality, and mistaken conclusions at the boundary between life and death—yet Juliet only slept, whereas Alice genuinely died.',
    'And yet, death was not her final chapter. Someone intervened after her death with a mysterious potion—entirely separate from Wonderland’s "DRINK ME" shrinking bottle—and brought her back to life.',
    'The Archive records both truths: her death was real, and her return was just as real.',
    'How that hand found her—and what power lay inside that second phial—remains for the Host and your table to trace beyond the final seal.',
  ],
  hostFinalSpeechParagraphs: [
    'We began tonight with four books, six witnesses and a crime scene stained with genuine blood.',
    'We searched for a death—and found one that was heartbreakingly real.',
    'We thought death was the final period at the end of Alice’s sentence.',
    'Yet echoing old Verona while crossing an even deeper threshold, a mysterious potion turned an ending back into breath.',
    'Perhaps the greatest mystery was never whether Alice fell.',
    'It was how death itself was forced to open a door it only opens once.',
    'Alice’s story did not stop at midnight.',
  ],
};
