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
      'The cloaked White Rabbit paid Romeo beside the yew gate to leave the warning note ("Some doors are opened only once.") under the stone bench. Romeo sensed apothecary dread when he heard Alice’s dying gasp nearby, yet never learned who sent the errand or that the slender phial restored her life.',
    investigativeSignificance:
      'Links the bench warning directly to the stone arch where Alice collapsed, echoes Verona’s fatal-seeming potion, and leaves guests wondering whether the figure carrying glass in darkness brought poison or rescue.',
    characterGuide: [
      'Sincere and poetic.',
      'Speaks in moonlight, oaths, and apothecary shadows.',
      'Haunted by misdelivered letters and apparent finality.',
      'Knows only the courier errand and the choked gasp near the wall.',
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
      'Gatsby was the last person to speak calmly with Alice before the Queen of Hearts ambushed her at the velvet threshold. Blinded by vanity, he failed to heed her distress, missed the swift attack as he faced the shelves, and pocketed the torn blood-flecked corner of her paper assuming admiration.',
    investigativeSignificance:
      'Explains how Alice’s library stop connects to the Torn Manuscript quest and why Gatsby pocketed a piece of the bloodstained sheet—acting as a deliberate secondary suspect.',
    characterGuide: [
      'Polished and theatrical.',
      'Calls investigators "old sport".',
      'Self-mythologising.',
      'Mistakes mortal distress for an audience seeking his philosophy on repeating the past.',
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
      'The Creature observed Alice staggering to the stone arch after her fatal chest wound, proving her blood and death were real. The kneeling figure he saw holding the slender phial beside glinting metal (her dropped Golden Key) was the White Rabbit reviving her—though the Creature slipped away fearing he would be blamed for murder.',
    investigativeSignificance:
      'Crucial forensic anchor: proves genuine warm blood, real death, and the presence of a second figure tilting a slender glass phial beside a glinting key.',
    characterGuide: [
      'Measured, literary, and solemn.',
      'Knows well how mortals judge appearances.',
      'Attuned to the boundary between death and unnatural restoration.',
      'Testifies honestly to real blood and the kneeling shadow without guessing who it was.',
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
      'Daisy stepped to the doorway moments after the Queen of Hearts snatched the silver letter opener from the desk and struck Alice. Though Daisy missed the blow itself, she caught Alice fleeing terrified past the drapes and recorded the physical disorder—overturned inkwell, crooked blade, drying blood drop, and Gatsby pocketing the torn stained paper.',
    investigativeSignificance:
      'Undermines Gatsby’s self-flattering alibi, anchors the assault inside the library, and puts the silver letter opener squarely on record beside fresh blood.',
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
      'Under threat of execution, the White Rabbit betrayed which wing Alice had slipped into, then realized the Queen meant true murder. Cloaked, he paid Romeo to hide the warning note ("Some doors are opened only once."), arrived too late to stop the library blade, knelt beside Alice’s corpse at the arch to pour her unlabelled herbal-ozone phial between her lips, and fled down the eastern corridor screaming when she first whispered his name.',
    investigativeSignificance:
      'Separates Wonderland’s familiar "DRINK ME" shrinking bottle from the unlabelled herbal-ozone resurrection phial, reveals the Queen’s mortal fury, and exposes the Rabbit’s terror-stricken guilt and panic.',
    characterGuide: [
      'Nervous and breathless.',
      'Obsessed with his pocket-watch and lateness.',
      'Terrified of the Queen of Hearts.',
      'Simultaneously guilty of betraying Alice’s wing and secretly responsible for reviving her.',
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
      'The Mad Hatter was the first witness to see Alice at c. 5:50 PM, before the library ambush. She sat at his frozen six-o’clock tea table clutching the Torn Manuscript and studying the unlabelled herbal-ozone phial—already aware she was hunted and asking whether a stopped heart could beat again.',
    investigativeSignificance:
      'Establishes the earliest point on the timeline, links the Torn Manuscript directly to Alice’s quest, and proves the second phial existed before any attack occurred.',
    characterGuide: [
      'Eccentric and abrupt.',
      'Fixes on teacups and stopped time.',
      'Unexpectedly perceptive beneath the nonsense.',
      'Speaks in riddles that turn out to be literally accurate.',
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
    'The Queen of Hearts intentionally murdered Alice inside the Archive’s private library using the silver letter opener after Alice defied Wonderland’s court and sought a way to rewrite written endings. Alice suffered genuine, fatal bleeding, staggered to the garden stone arch, and truly died—before the remorseful, terrified White Rabbit revived her using a rare unlabelled herbal-and-ozone phial (strictly distinct from Wonderland’s "DRINK ME" shrinking bottle).',
  accomplices:
    'Culprit: The Queen of Hearts (intentional ambush at the library curtains). Coerced Informant Turned Rescuer: The White Rabbit (bullied into revealing Alice’s wing, tried to warn her by paying Romeo to hide the sealed bench letter, arrived too late to stop the strike, then revived Alice with the unlabelled phial before panicking and fleeing down the eastern corridor). Unwitting Witnesses: Mad Hatter (earliest tea-table encounter), Romeo Montague (courier of the bench warning), Jay Gatsby (vanity bystander who pocketed a blood-flecked tear), Daisy Buchanan (exposed the disturbed desk & blade), and The Creature (confirmed warm real blood and watched the Rabbit pour the phial).',
  method:
    'The Queen of Hearts snatched the silver letter opener from the library desk and stabbed Alice once in the chest, overturning the inkwell as Alice recoiled. Pressing a folded sheet against her real wound, Alice fled past Daisy out to the garden stone arch, dropped her rabbit-engraved Golden Key and familiar "DRINK ME" bottle, gasped a final breath heard by Romeo, and died. Kneeling beside her corpse, the White Rabbit retrieved Alice’s unlabelled herbal-and-ozone phial (discovered alongside the Torn Manuscript) and poured it between her lips to restart her stopped heart.',
  redHerrings:
    'Crucial clarifications for the Host: (1) The "DRINK ME" glass bottle is Wonderland’s shrinking potion—NEVER the resurrection potion and NOT poison. (2) Jay Gatsby did NOT kill Alice; his self-importance made him miss her distress and pocket a damp torn corner of her bloodstained sheet. (3) Romeo feared another Verona poison tragedy, yet the phial in the dark was restorative, not lethal. (4) The Creature only observed from the evergreens and did not touch the body.',
  suspects: [
    {
      name: 'The Queen of Hearts',
      role: 'True Culprit · Intentional Ambush',
      motive:
        'Enraged by Alice’s open defiance of Wonderland’s sentence ("Off with her head!") and terrified that Alice had found a way in the Torn Manuscript to challenge fixed literary authority.',
      guestInterpretation:
        'Guests notice her bellowing threats down the hedges and suspect she drove or ordered Alice’s death.',
      hostTruth:
        'Confirmed culprit: she cornered the White Rabbit into revealing Alice’s wing, tracked Alice to the library threshold, seized the Silver Letter Opener off the desk, and inflicted the fatal chest wound before slipping back into the conservatory.',
    },
    {
      name: 'Jay Gatsby',
      role: 'Red Herring · Library Bystander',
      motive:
        'Alice asked him urgently whether willpower could rewrite an ending once blood or ink spilled; Gatsby pocketed a damp, blood-flecked corner beside the crooked silver opener.',
      guestInterpretation:
        'Because Gatsby lies by omission and pockets stained paper, guests frequently suspect him of harming Alice or covering up murder.',
      hostTruth:
        'Innocent of the attack, though guilty of blinding vanity: he turned back toward the shelves as the Queen struck by the drapes, assumed Alice left the paper out of admiration, and hid it from Daisy.',
    },
    {
      name: 'The White Rabbit',
      role: 'Coerced Informant & Panicked Rescuer',
      motive:
        'Terrified of the Queen’s axe after betraying Alice’s wing; also terrified anyone would connect him to the Golden Key, the sealed warning note, or the unlabelled herbal-ozone phial.',
      guestInterpretation:
        'His trembling panic, link to the rabbit-engraved key, and insistence on two separate bottles make him look deeply complicit in the crime.',
      hostTruth:
        'Both accomplice-under-duress and Alice’s rescuer: sent Romeo to hide "Some doors are opened only once." as a warning, arrived moments too late to block the blade, revived Alice’s corpse at the stone arch with her second phial, then mistook her waking whisper for a pursuer and fled down the eastern corridor.',
    },
  ],
  evidenceTruths: [
    {
      id: 'golden-key',
      title: 'THE GOLDEN KEY',
      suspectedMeaning: 'Dropped during a struggle or a clue to a locked garden doorway.',
      hostTruth:
        'Carried by Alice from Wonderland and linked to the White Rabbit (whose crest is engraved on it). She dropped it beside the garden stone arch as she collapsed—seen glinting in moonlight by both The Creature and the returning Rabbit.',
    },
    {
      id: 'glass-bottle',
      title: 'THE GLASS BOTTLE ("DRINK ME")',
      suspectedMeaning: 'Mistaken for the murder poison or the mysterious resurrection potion.',
      hostTruth:
        'Deliberate red herring: Wonderland’s ordinary shrinking potion spilled from Alice’s pocket when she collapsed. Strictly NOT poison and NOT the unlabelled herbal-and-ozone resurrection phial.',
    },
    {
      id: 'sealed-letter',
      title: 'THE SEALED LETTER ("Some doors are opened only once.")',
      suspectedMeaning: 'A threat from the killer or a cryptic suicide note.',
      hostTruth:
        'An urgent warning sent by the cloaked White Rabbit via Romeo Montague under the courtyard stone bench—warning Alice not to confront the Queen past the threshold. It also prefigures Chapter III’s six-word truth: SOME DOORS OPEN ONLY FROM INSIDE.',
    },
    {
      id: 'stained-paper',
      title: 'THE STAINED PAPER',
      suspectedMeaning: 'Bloodstained evidence of violence—or suspected fake ink/wine.',
      hostTruth:
        'Genuine, warm human blood from Alice’s fatal chest wound. She grabbed the sheet from the library desk to staunch her bleeding (leaving one torn damp corner that Gatsby pocketed) and died upon it at the stone arch.',
    },
    {
      id: 'silver-letter-opener',
      title: 'THE SILVER LETTER OPENER',
      suspectedMeaning: 'Possibly displaced during an argument at Gatsby’s writing desk.',
      hostTruth:
        'The actual murder weapon: snatched from the library blotter by the Queen of Hearts to stab Alice as she reached the velvet curtains, then tossed back askew beside the overturned inkwell and a fresh drop of blood.',
    },
    {
      id: 'torn-manuscript',
      title: 'THE TORN MANUSCRIPT',
      suspectedMeaning: 'Random torn pages dropped during a corridor chase.',
      hostTruth:
        'The literary fragment Alice carried to the Mad Hatter’s tea table at 5:50 PM. It spoke of endings and a "second beginning"—leading Alice to seek out the unlabelled herbal-ozone phial that later saved her when death proved all too real.',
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
      'Host-configured six-word sentence (configured privately in the Chapter III Host Control Panel; default: SOME DOORS OPEN ONLY FROM INSIDE).',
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
        /\b(murder|murdered|kill|killed|uncertain|unknown|unclear|whether|poison|phial|stab|stabbed|blade|opener|attack|attacked|fatal)\b/.test(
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
        /\btorn manuscript\b/,
        /\bturn back time\b/,
        /\breverse time\b/,
        /\bstop(?:ped)? (?:the )?clock\b/,
        /\bdeliver(?:ing)? (?:a )?(?:secret )?message\b/,
        /\bsecret message\b/,
        /\bflee(?:ing)? (?:the )?queen\b/,
        /\bescap(?:e|ing) (?:the )?queen\b/,
        /\bdefy(?:ing)? (?:the )?queen\b/,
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
        /\bsurviv\w*\b/,
        /\bresurrect\w*\b/,
        /\bcame back\b/,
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
    'Tonight, you searched for a killer, a victim, and the hidden thread linking four distant shelves.',
    'You followed real blood from the velvet library curtains to the cold stones of the garden arch—and you found that the death was utterly real.',
    'The victim was Alice. After defying Wonderland’s court and uncovering a torn manuscript page on rewriting fixed endings, she was marked for death by the Queen of Hearts.',
    'Cornered by the Queen’s fury, the White Rabbit betrayed which wing Alice had slipped into—then realized too late that Her Grace meant murder. Cloaked beside the yew gate, he paid Romeo Montague to hide a sealed warning beneath the stone bench: "Some doors are opened only once."',
    'Moments later in the library, while Jay Gatsby faced the shelves lost in his own dreams of repeating the past, the Queen of Hearts snatched the silver letter opener from the blotter, struck Alice in the chest, and slipped away before Daisy stepped to the doorway.',
    'Pressing a folded sheet against genuine, fatal bleeding, Alice staggered past Daisy into the moonlight, dropped her rabbit-engraved Golden Key and ordinary "DRINK ME" bottle at the stone arch, uttered a final gasp heard by Romeo, and truly died before the eyes of the Creature.',
    'And yet, death was not her final chapter. Kneeling beside her cold body in the dark, the White Rabbit retrieved the unlabelled herbal-and-ozone phial Alice had studied with the Mad Hatter—a rare draught distinct from "DRINK ME"—and poured it between her lips, bringing her back from genuine death before fleeing in panic down the eastern corridor.',
  ],
  hostFinalSpeechParagraphs: [
    'We began tonight with four disturbed volumes, six contradictory witnesses, and a trail of genuine crimson blood.',
    'You uncovered why each witness stood near that single fatal hour: the Hatter before the ambush, Romeo carrying a desperate warning, Gatsby’s blind vanity in the library, Daisy’s eye for the crooked silver blade, and the Creature witnessing real death beside the stone arch.',
    'The Queen of Hearts struck in rage to enforce an ending—and Alice genuinely died upon the cold stones.',
    'Yet echoing old Verona while crossing an even deeper threshold, a terrified White Rabbit returned through the dark with a mysterious second phial—separate from Wonderland’s "DRINK ME" bottle—and turned finality back into breath.',
    'Death’s door opened once, and against every expectation, opened from inside.',
    'Alice’s story did not end when the clock seemed to stop.',
  ],
};

// HOST-ONLY STORY BIBLE: THE ARCHIVIST'S TRUE ACCOUNT (Classic Four-Story Mystery)
export interface ArchivistChronologyPhase {
  stepNumber: number;
  timeWindow: string;
  phaseTitle: string;
  location: string;
  whatActuallyHappened: string;
  whatWitnessesBelieved: string;
  whatGuestsInitiallySuspect: string;
  whatGuestsEventuallyDiscover: string;
}

export interface ArchivistWitnessDossier {
  witnessId: string;
  name: string;
  bookTitle: string;
  actualInvolvement: string;
  personallyWitnessed: string;
  knownButConcealed: string;
  incorrectlyBelieved: string;
  motiveForWithholding: string;
  relationshipToAlice: string;
  connectionToCulpritAndRescuer: string;
  importanceToMystery: string;
}

export interface ArchivistEvidenceDossier {
  evidenceId: string;
  title: string;
  origin: string;
  handledOrDiscoveredBy: string;
  whatActuallyHappened: string;
  whyInitiallySuspicious: string;
  whatItReallyReveals: string;
  whenAndHowGuestsUnderstand: string;
}

export interface ArchivistRedHerring {
  title: string;
  surfaceSuspicion: string;
  actualTruth: string;
}

export interface ArchivistBookBridge {
  bookTitle: string;
  year: number;
  witnesses: string;
  narrativeRoleInMystery: string;
  timeConnection: string;
}

export interface ArchivistChapterHostStep {
  chapterId: string;
  chapterTitle: string;
  whatHostKnows: string;
  whatGuestsExperience: string;
  whatGuestsLearnHere: string;
  whatRemainsOpen: string;
}

export const ARCHIVIST_TRUE_ACCOUNT = {
  title: "THE ARCHIVIST'S TRUE ACCOUNT",
  subtitle: 'Complete Host-Only Reconstruction of the Classic Four-Story Mystery',
  whatReallyHappenedSummary: [
    'Alice discovered a Torn Manuscript suggesting fixed literary endings might be rewritten, and obtained an unlabelled slender phial smelling of bitter herbs and ozone (completely separate from Wonderland’s "DRINK ME" shrinking bottle). Defying Wonderland’s court put a death sentence ("Off with her head!") on her head.',
    'The Queen of Hearts bullied the White Rabbit into revealing which wing Alice entered. Realizing the Queen meant real murder, the Rabbit cloaked himself, paid Romeo Montague by the yew gate to hide a sealed warning ("Some doors are opened only once.") under the courtyard bench, and hurried after her.',
    'At c. 5:50 PM, Alice paused at the Mad Hatter’s stopped tea table holding the Torn Manuscript and the slender phial. Around 6:30 PM, she entered the library and asked Jay Gatsby if willpower can undo spilled ink or blood. As Gatsby gazed toward the shelves in vanity, the Queen of Hearts appeared at the velvet curtains, snatched the Silver Letter Opener from the desk, stabbed Alice once in the chest (overturning the inkwell), and fled.',
    'Pressing a folded sheet against genuine, fatal bleeding, Alice staggered past Daisy Buchanan (leaving a torn damp corner that Gatsby pocketed) out to the garden stone arch. There she dropped her Golden Key and "DRINK ME" bottle, gasped once (heard by Romeo), and truly died in view of The Creature.',
    'Arriving minutes too late to stop the blow, the White Rabbit knelt beside Alice’s corpse at the stone arch (seen by The Creature as a shadowed figure with a slender phial beside the glinting key) and poured Alice’s unlabelled herbal-and-ozone phial between her lips—restarting her stopped heart. Terrified when she faintly whispered his name in the dark, he bolted down the eastern corridor, terrified of the Queen’s axe.',
  ],
  tenDefinitiveTruths: [
    {
      number: 1,
      question: 'What happened to Alice?',
      answer:
        'Alice was fatally stabbed in the chest inside the Archive library, bled genuinely onto a folded sheet while fleeing to the garden stone arch, and truly died on the stones before being revived.',
    },
    {
      number: 2,
      question: 'Why was Alice in danger?',
      answer:
        'She defied the Queen of Hearts’s tyrannical sentence and uncovered a Torn Manuscript hinting that literary endings—and death itself—might be challenged, drawing the Queen’s mortal fury.',
    },
    {
      number: 3,
      question: 'Who caused her death?',
      answer:
        'The Queen of Hearts, who tracked Alice down after coercing the White Rabbit and struck her inside the library using the Silver Letter Opener.',
    },
    {
      number: 4,
      question: 'Was her death intentional or accidental?',
      answer:
        'Intentional. The Queen entered the wing shouting for Alice’s head, seized a sharp blade from the writing desk, and deliberately inflicted a fatal wound.',
    },
    {
      number: 5,
      question: 'Who, if anyone, helped or assisted?',
      answer:
        'The White Rabbit unwillingly enabled the ambush by revealing Alice’s wing under threat of decapitation—then spent the rest of the night trying to undo his betrayal (via Romeo’s warning letter and the arch-side rescue).',
    },
    {
      number: 6,
      question: 'Who discovered what happened?',
      answer:
        'Partial fragments were witnessed by six characters across two rooms: Daisy saw the aftermath in the library; Romeo heard the dying gasp; The Creature saw genuine blood and death at the stone arch; the Rabbit found her dead body and the Queen’s trail.',
    },
    {
      number: 7,
      question: 'Who brought Alice back to life?',
      answer:
        'The White Rabbit—kneeling beside her corpse in moonlight at the stone arch and pouring the unlabelled phial between her lips before panicking when she stirred.',
    },
    {
      number: 8,
      question: 'How was the mysterious resurrection potion obtained and used?',
      answer:
        'Guided by the Torn Manuscript (and the cross-literary lore of Verona’s apothecary herbs and Ingolstadt’s galvanic spark), Alice carried an unlabelled slender phial smelling of bitter herbs and ozone—seen earlier by the Mad Hatter. When she died, the Rabbit retrieved it from her coat beside the dropped "DRINK ME" bottle and administered every drop.',
    },
    {
      number: 9,
      question: 'Why did the person responsible make those decisions?',
      answer:
        'The Queen of Hearts could not tolerate defiance or any force capable of overturning her decrees; the White Rabbit acted first out of cowardice under threat of execution, and then out of desperate remorse and loyalty to Alice.',
    },
    {
      number: 10,
      question: 'What did each witness know, suspect, conceal, or misunderstand?',
      answer:
        'Every witness holds one genuine link in the timeline (Hatter = 5:50 PM pre-attack phial; Romeo = Rabbit’s warning note + arch gasp; Gatsby = last calm conversation + blood-flecked tear; Daisy = crooked blade & fleeing panic; Creature = real blood & kneeling phial; Rabbit = two bottles & Queen’s pursuit), blinded by their own literary fears or vanity.',
    },
  ],
  chronologicalPhases: [
    {
      stepNumber: 1,
      timeWindow: 'c. 5:50 PM · Tea Table (Frozen 6:00)',
      phaseTitle: 'Pre-Incident: Alice Studies the Torn Manuscript & Second Phial',
      location: 'Mad Hatter’s Tea Table',
      whatActuallyHappened:
        'Knowing the Queen of Hearts is hunting her across the Archive, Alice pauses at the tea table clutching the Torn Manuscript leaf and examining an unlabelled slender phial smelling of bitter herbs and ozone (distinct from her "DRINK ME" bottle). She asks the Mad Hatter whether a stopped heart can beat again on the third tick, then slips away toward the private wing carrying her rabbit-engraved Golden Key.',
      whatWitnessesBelieved:
        'The Mad Hatter takes it for a philosophical tea-party riddle about broken watches and six o’clock.',
      whatGuestsInitiallySuspect:
        'Guests suspect Alice simply left tea hurriedly or wonder if the Hatter is speaking pure nonsense.',
      whatGuestsEventuallyDiscover:
        'The Hatter was the earliest eyewitness, proving the slender resurrection phial existed BEFORE any assault and belonged to Alice’s Torn Manuscript research.',
    },
    {
      stepNumber: 2,
      timeWindow: 'Dusk · Yew Trees & Courtyard Gate',
      phaseTitle: 'The Coerced Betrayal & The Sealed Warning Letter',
      location: 'Orchard Gate & Courtyard Stone Bench',
      whatActuallyHappened:
        'Cornered by the Queen of Hearts ("Off with her head!"), the White Rabbit confesses which wing Alice entered. Terrified she will be murdered, he pulls on a dark cloak, intercepts Romeo Montague beside the yew gate, pays him to slip a wax-sealed warning ("Some doors are opened only once.") beneath the stone bench, and runs to intercept Alice.',
      whatWitnessesBelieved:
        'Romeo assumes he is helping star-crossed lovers or a desperate fugitive at dusk.',
      whatGuestsInitiallySuspect:
        'Guests wonder whether Romeo delivered a murder trap, a poison note, or a farewell letter.',
      whatGuestsEventuallyDiscover:
        'The sealed note was a frantic warning sent by the White Rabbit—and its message foreshadowed the boundary Alice would cross.',
    },
    {
      stepNumber: 3,
      timeWindow: 'c. 6:30 PM · Private Library',
      phaseTitle: 'The Library Encounter & The Queen’s Ambush',
      location: 'Private Library & Velvet Curtains',
      whatActuallyHappened:
        'Alice enters the library pale and shaking, asking Jay Gatsby whether wealth or willpower can rewrite an ending once ink or blood has spilled. While Gatsby boasts and turns toward the shelves, the Queen of Hearts tracks Alice to the velvet curtains, snatches the Silver Letter Opener from the desk, and stabs Alice in the chest—overturning the inkwell as Alice recoils. The Queen vanishes back into the hall.',
      whatWitnessesBelieved:
        'Gatsby thinks Alice briefly sought his West Egg wisdom and left a damp note behind; Daisy enters moments later, sees Alice fleeing terrified past the drapes, and spots the crooked blade, overturned inkwell, drying blood drop, and Gatsby pocketing a torn paper corner.',
      whatGuestsInitiallySuspect:
        'Guests strongly suspect Jay Gatsby struck Alice in the library or is covering up a crime to protect himself.',
      whatGuestsEventuallyDiscover:
        'Gatsby is a vanity-blinded red herring whose pocketed tear matches Alice’s bloodstained sheet; Daisy’s testimony reveals the true weapon (Silver Letter Opener) and exact room of the assault.',
    },
    {
      stepNumber: 4,
      timeWindow: 'c. 6:55 PM · Garden Wall & Stone Arch',
      phaseTitle: 'Flight, Genuine Bleeding & Real Death',
      location: 'Garden Stone Arch',
      whatActuallyHappened:
        'Pressing a folded library sheet against her fatal chest wound, Alice staggers out beneath the stone arch, drops her Golden Key and ordinary "DRINK ME" bottle, lets out a choked gasp heard near the wall by Romeo, and genuinely dies on the cold stones in full view of The Creature.',
      whatWitnessesBelieved:
        'Romeo hears the gasp and flees in dread of another Verona tragedy; The Creature confirms warm, genuine human blood on the paper and retreats into the evergreens lest mortals blame him.',
      whatGuestsInitiallySuspect:
        'Early theories often wonder if Alice staged a disappearance with "DRINK ME" or if The Creature attacked her in the garden.',
      whatGuestsEventuallyDiscover:
        'No fake blood, no staged trick: The Creature’s testimony locks in Alice’s real death and proves "DRINK ME" was merely dropped beside her.',
    },
    {
      stepNumber: 5,
      timeWindow: 'c. 7:05–7:15 PM · Stone Arch & Eastern Corridor',
      phaseTitle: 'The Resurrection Intervention & The Rabbit’s Panic',
      location: 'Stone Arch → Eastern Corridor',
      whatActuallyHappened:
        'The White Rabbit reaches the arch minutes too late to prevent the strike. Under The Creature’s distant gaze, the Rabbit kneels beside Alice’s corpse next to the glinting Golden Key, recovers her unlabelled herbal-and-ozone phial, and pours it between her lips. As her heart restarts and she faintly whispers his name in the dark, the Rabbit mistakes her whisper for an onlooker/pursuer, leaves the empty phial beside the skirting, and bolts down the eastern corridor screaming about Her Grace.',
      whatWitnessesBelieved:
        'The Creature cannot tell whether the kneeling shadow delivered final poison or deliverance; Romeo sees someone slip away carrying small glass; the Rabbit lies about his role out of mortal terror of the Queen.',
      whatGuestsInitiallySuspect:
        'Guests suspect the Rabbit is either an accomplice to murder or poisoned Alice in the corridor.',
      whatGuestsEventuallyDiscover:
        'Two bottles explain everything: "DRINK ME" stayed harmlessly nearby while the unlabelled herbal-ozone phial restored Alice’s life—and the kneeling shadow was her desperate rescuer.',
    },
    {
      stepNumber: 6,
      timeWindow: 'Late Night → Epilogue · Behind the Clock',
      phaseTitle: 'Concealment, Cipher Trail & Secret of TIME',
      location: 'Reference Shelves & Standing Clock',
      whatActuallyHappened:
        'Recovered and still shaken, Alice left her final letter concealed behind the Archive clock and disappeared past midnight. The Archivist sealed the case inside four disrupted volumes (1597, 1818, 1865, 1925) all bound by TIME, summoning the table to piece together both her real death and her impossible return.',
      whatWitnessesBelieved:
        'Each witness remained trapped inside their own partial fragment until the Epilogue.',
      whatGuestsInitiallySuspect:
        'Guests think the cipher merely points to a physical killer’s confession or secret exit.',
      whatGuestsEventuallyDiscover:
        'LOOK BEHIND THE CLOCK yields Alice’s letter, confirming genuine death + true return—followed by THE ARCHIVIST’S LAST PAGE revealing TIME.',
    },
  ] as ArchivistChronologyPhase[],
  witnessDossiers: [
    {
      witnessId: 'mad-hatter',
      name: 'Mad Hatter',
      bookTitle: "Alice's Adventures in Wonderland",
      actualInvolvement:
        'Earliest witness chronologically (c. 5:50 PM). Never present at the attack or arch, yet overheard Alice’s secret purpose before she fled to the library.',
      personallyWitnessed:
        'Saw Alice pale and frightened at his frozen six-o’clock table, clutching the Torn Manuscript and staring at an unlabelled tiny glass phial that did not come from Wonderland’s tea tray.',
      knownButConcealed:
        'Holdback stems from his riddle-bound speech rather than malice; only under cross-examination does he confirm the phial was built for restarting a "stopped clock" rather than changing height.',
      incorrectlyBelieved:
        'Assumed Alice was speaking partly in tea-party paradoxes when she asked if a heart stopped between ticks could beat on the third.',
      motiveForWithholding:
        'Eccentric distraction and perpetual fixation on his own broken six-o’clock watch.',
      relationshipToAlice:
        'Familiar Wonderland companion whom Alice trusted enough to sit beside while gathering courage.',
      connectionToCulpritAndRescuer:
        'Knows the Queen of Hearts’s temper ("Time won’t stand for it") and recognizes the White Rabbit’s obsession with lateness.',
      importanceToMystery:
        'Proves the second phial existed BEFORE the crime and links the Torn Manuscript to the concept of reviving a stopped heart.',
    },
    {
      witnessId: 'romeo-montague',
      name: 'Romeo Montague',
      bookTitle: 'Romeo and Juliet',
      actualInvolvement:
        'Unwitting courier for the White Rabbit’s urgent warning note ("Some doors are opened only once."), and near-witness to Alice’s final gasp at the arch.',
      personallyWitnessed:
        'A cloaked figure pressing a coin into his palm beside the yew gate; an empty stone bench at dusk; a choked dying gasp beyond the ivy wall; a figure hurrying away carrying small glass.',
      knownButConcealed:
        'Concealed how frightened he was of triggering another tragedy like Verona’s misdelivered letters and tomb phial.',
      incorrectlyBelieved:
        'Wrongly feared the small glass phial in the dark contained lethal poison like the Mantua apothecary’s.',
      motiveForWithholding:
        'Grief-stricken shame and horror at possibly abetting another lover’s or fugitive’s doom.',
      relationshipToAlice:
        'Stranger bound only by a chivalric oath over the wax-sealed note.',
      connectionToCulpritAndRescuer:
        'Directly hired by the cloaked White Rabbit without ever seeing beneath his hood.',
      importanceToMystery:
        'Bridges the sealed letter exhibit to the garden wall gasp and introduces Verona’s motif of a phial mistaken between death and life.',
    },
    {
      witnessId: 'jay-gatsby',
      name: 'Jay Gatsby',
      bookTitle: 'The Great Gatsby',
      actualInvolvement:
        'Spoke with Alice in the library minutes before the Queen’s blade struck; accidentally pocketed a torn corner of the bloodstained sheet.',
      personallyWitnessed:
        'Alice pale and agitated beneath the brass lamp, asking whether willpower can undo spilled ink or blood—and a damp, folded corner of paper left near the blotter.',
      knownButConcealed:
        'Hid the stained paper corner in his waistcoat and omitted how distressed Alice looked and how chaotic the desk became behind him.',
      incorrectlyBelieved:
        'Believed Alice had sought him out out of admiration for his philosophy on repeating the past.',
      motiveForWithholding:
        'Piercing vanity and need to preserve his glamorous West Egg illusion in front of Daisy and the investigators.',
      relationshipToAlice:
        'Brief philosophical interlocutor; Alice turned to him because Gatsby is famously obsessed with turning back time.',
      connectionToCulpritAndRescuer:
        'Missed the Queen of Hearts slipping past the curtains by mere feet; unwittingly carried away part of the evidence of her crime.',
      importanceToMystery:
        'Provides the central secondary suspect/red herring while fixing Alice’s exact location inside the library right before she was wounded.',
    },
    {
      witnessId: 'daisy-buchanan',
      name: 'Daisy Buchanan',
      bookTitle: 'The Great Gatsby',
      actualInvolvement:
        'Arrived at the library doorway moments after the Queen stabbed Alice and fled, catching the physical aftermath Gatsby ignored.',
      personallyWitnessed:
        'A pale, terrified figure rushing past the velvet curtains; an overturned inkwell; the Silver Letter Opener knocked askew beside a drying drop of blood; and Gatsby pocketing a stained paper corner.',
      knownButConcealed:
        'Initially treats the whole scene lightly like messy party gossip until pressed under questioning.',
      incorrectlyBelieved:
        'Assumed the panic was merely personal drama or social embarrassment rather than a fatal stabbing.',
      motiveForWithholding:
        'Careless detachment and irritation with Gatsby’s theatrical boasting.',
      relationshipToAlice:
        'Only caught a fleeting glimpse of Alice’s fleeing pale coat through the drapes.',
      connectionToCulpritAndRescuer:
        'Indirectly exposes the Queen’s murder weapon (the crooked Silver Letter Opener) and catches Gatsby’s tampering.',
      importanceToMystery:
        'Breaks Gatsby’s alibi wide open, proves real violence happened at the writing desk, and pinpoints the Silver Letter Opener.',
    },
    {
      witnessId: 'the-creature',
      name: 'The Creature',
      bookTitle: 'Frankenstein',
      actualInvolvement:
        'Sole eyewitness to Alice’s final collapse, genuine death, and the White Rabbit’s arch-side resurrection act.',
      personallyWitnessed:
        'Alice staggering under the stone arch clutching a blood-soaked folded sheet; her genuine warm crimson blood; glinting metal on the ground; and a pale-gloved shadow kneeling to tilt a slender glass phial.',
      knownButConcealed:
        'Stayed silent about approaching the arch at first because he feared any mention of blood would see him accused on sight.',
      incorrectlyBelieved:
        'Could not be certain whether the kneeling shadow with the phial finished Alice off or tried to save her.',
      motiveForWithholding:
        'Lifelong trauma from mortal prejudice—knowing people judge his frame as a monster before hearing facts.',
      relationshipToAlice:
        'Silent protector from the shadows; recognized her vulnerability and genuine mortality.',
      connectionToCulpritAndRescuer:
        'Watched the White Rabbit’s gloved hand administer the resurrection phial right after the Queen’s fatal strike took effect.',
      importanceToMystery:
        'Unimpeachable forensic witness: guarantees the blood and death were genuine, while describing the exact rescue moment without prematurely naming the Rabbit.',
    },
    {
      witnessId: 'white-rabbit',
      name: 'White Rabbit',
      bookTitle: "Alice's Adventures in Wonderland",
      actualInvolvement:
        'Both coerced informer (gave away Alice’s wing to the Queen) and secret rescuer (sent Romeo’s bench warning, found Alice’s body, revived her with the second phial).',
      personallyWitnessed:
        'Heard the Queen bellowing down the hedges; found Alice dead by her Golden Key and "DRINK ME" bottle; poured her second unlabelled phial; heard a faint reviving whisper in the dark.',
      knownButConcealed:
        'Concealed both his coerced betrayal to the Queen and the fact that he himself knelt beside Alice to pour the second phial before bolting.',
      incorrectlyBelieved:
        'Thought Alice’s first faint reviving whisper of his name meant someone unseen was watching to report him to the Queen.',
      motiveForWithholding:
        'Overwhelming mortal terror of "Off with his head!" from the Queen of Hearts.',
      relationshipToAlice:
        'Longtime Wonderland herald torn between cowardly obedience to the Queen and genuine remorse toward Alice.',
      connectionToCulpritAndRescuer:
        'Bullied directly by the Queen of Hearts; personally served as Alice’s panicked rescuer.',
      importanceToMystery:
        'The structural keystone of Chapter II: distinguishes "DRINK ME" from the bitter-herb-and-ozone phial and explains why the corridor panicked.',
    },
  ] as ArchivistWitnessDossier[],
  evidenceChain: [
    {
      evidenceId: 'golden-key',
      title: '01 · THE GOLDEN KEY',
      origin: 'Alice’s possession from Wonderland’s hall, engraved with the White Rabbit’s likeness.',
      handledOrDiscoveredBy: 'Carried by Alice; dropped beside the stone arch; later seen beside her motionless form by The Creature and the White Rabbit.',
      whatActuallyHappened:
        'Slipped from Alice’s hand as she collapsed under the stone arch—becoming the "glinting metal among the leaves" noted by The Creature.',
      whyInitiallySuspicious:
        'Looks like a getaway key or evidence of a locked-room break-in.',
      whatItReallyReveals:
        'Proves the victim’s Wonderland identity early on and ties the Rabbit directly to the stone arch scene.',
      whenAndHowGuestsUnderstand:
        'In Chapter II when matched against the White Rabbit’s statement and The Creature’s moonlight account, then sealed in the Epilogue.',
    },
    {
      evidenceId: 'glass-bottle',
      title: '02 · THE GLASS BOTTLE ("DRINK ME")',
      origin: 'Alice’s pocket from Wonderland’s corridor table.',
      handledOrDiscoveredBy: 'Dropped by Alice beside the arch; recognized by the White Rabbit.',
      whatActuallyHappened:
        'Fell out of Alice’s pocket alongside the Golden Key as she fell; played NO part in poisoning or reviving her.',
      whyInitiallySuspicious:
        'Guests immediately assume "DRINK ME" is either murder poison or the magic resurrection potion.',
      whatItReallyReveals:
        'An intentional red herring proving Wonderland lore alone cannot explain what saved Alice—pointing guests toward the second, unlabelled herbal-ozone phial.',
      whenAndHowGuestsUnderstand:
        'Through interrogating the White Rabbit (Question A) and the Mad Hatter (Question A), and explicitly confirmed in the Epilogue.',
    },
    {
      evidenceId: 'sealed-letter',
      title: '03 · THE SEALED LETTER ("Some doors are opened only once.")',
      origin: 'Written hastily by the White Rabbit after betraying Alice’s wing under duress.',
      handledOrDiscoveredBy: 'Handed cloaked to Romeo Montague beside the yew gate; left beneath the courtyard stone bench.',
      whatActuallyHappened:
        'Intended as an urgent warning to keep Alice away from the library ambush—delivered too late.',
      whyInitiallySuspicious:
        'Sounds like an assassin’s calling card or a planned staged-disappearance note.',
      whatItReallyReveals:
        'Connects the White Rabbit’s remorse to Romeo’s testimony and sets up Chapter III’s restored sentence ("SOME DOORS OPEN ONLY FROM INSIDE").',
      whenAndHowGuestsUnderstand:
        'Cross-referencing Romeo’s interrogation in Chapter II, then echoing strongly when Chapter III’s six-word line unlocks.',
    },
    {
      evidenceId: 'stained-paper',
      title: '04 · THE STAINED PAPER',
      origin: 'Taken from the library writing desk blotter by Alice to press against her chest wound.',
      handledOrDiscoveredBy: 'Pressed by Alice; torn corner pocketed by Jay Gatsby; full blood-soaked sheet observed by The Creature at the arch.',
      whatActuallyHappened:
        'Caught real, warm crimson blood as Alice fled past Daisy from the library curtains to the garden stone arch.',
      whyInitiallySuspicious:
        'Because Gatsby dismisses a "damp smudge" and the Archive leans theatrical, guests often guess ink, wax, or staged paint.',
      whatItReallyReveals:
        'Absolute proof of real physical violence and genuine death—never a hoax or escape.',
      whenAndHowGuestsUnderstand:
        'Proven in Chapter II via The Creature’s Question B ("warmth no ink or wax can mimic") and Daisy’s Question A.',
    },
    {
      evidenceId: 'silver-letter-opener',
      title: '05 · THE SILVER LETTER OPENER',
      origin: 'Standard writing-desk implement on the Private Library blotter.',
      handledOrDiscoveredBy: 'Seized by the Queen of Hearts; tossed back askew; spotted by Daisy Buchanan beside an overturned inkwell and drying blood drop.',
      whatActuallyHappened:
        'The actual weapon used to inflict Alice’s fatal chest wound beside the library’s velvet curtains.',
      whyInitiallySuspicious:
        'Because it sits in Gatsby’s library and Gatsby hides the stained paper corner, it makes Gatsby look like the killer.',
      whatItReallyReveals:
        'Pins down the exact room and instant of the assault (library desk, right after Alice spoke with Gatsby) and proves the wound came from a sharp blade.',
      whenAndHowGuestsUnderstand:
        'Unlocked when Daisy’s Question A is revealed in Chapter II, and confirmed definitively in the Host Solution & Epilogue.',
    },
    {
      evidenceId: 'torn-manuscript',
      title: '06 · THE TORN MANUSCRIPT',
      origin: 'Rare unattributed archival leaf studied by Alice across the collection.',
      handledOrDiscoveredBy: 'Carried by Alice at the Mad Hatter’s tea table; left fluttering when she hurried toward the library.',
      whatActuallyHappened:
        'Contemplated endings and the slim possibility of a "second beginning"—prompting Alice to seek the unlabelled herbal-ozone phial.',
      whyInitiallySuspicious:
        'Looks like pages ripped during a violent library scuffle.',
      whatItReallyReveals:
        'Explains Alice’s motive BEFORE she died (seeking a safeguard against fixed endings) and why she had the second phial on her person.',
      whenAndHowGuestsUnderstand:
        'Connected through the Mad Hatter’s statement in Chapter II and fully illuminated in Chapter IV & Epilogue.',
    },
  ] as ArchivistEvidenceDossier[],
  redHerringsExplained: [
    {
      title: 'The "DRINK ME" Glass Bottle',
      surfaceSuspicion: 'Suspected as either the murder weapon (poison) or the resurrection potion.',
      actualTruth:
        'Merely Wonderland’s shrinking bottle dropped beside Alice. Both the Mad Hatter and White Rabbit prove a second, unlabelled phial smelling of bitter herbs and ozone existed separately.',
    },
    {
      title: 'Jay Gatsby & The Damp Paper Corner',
      surfaceSuspicion: 'Looks like the library murderer covering his tracks by hiding bloody paper.',
      actualTruth:
        'Gatsby is innocent of violence; blinded by vanity, he ignored Alice’s distress and pocketed the blood-flecked corner believing she admired him.',
    },
    {
      title: 'Romeo’s Fear of Poison',
      surfaceSuspicion: 'Makes the small glass vessel heard near the wall sound like a lethal Mantua poison.',
      actualTruth:
        'The glass carried near the wall was the White Rabbit’s slender restorative phial—echoing Romeo and Juliet’s misread appearances in reverse.',
    },
    {
      title: 'The Creature at the Stone Arch',
      surfaceSuspicion: 'Stealthy looming figure found right beside warm blood and a dead girl.',
      actualTruth:
        'Pure eyewitness who kept back solely because mortals always blame his appearance; he proves both the real death and the Rabbit’s kneeling rescue.',
    },
  ] as ArchivistRedHerring[],
  fourBooksAndCipherConnections: [
    {
      bookTitle: 'Romeo and Juliet',
      year: 1597,
      witnesses: 'Romeo Montague',
      narrativeRoleInMystery:
        'Supplies the motif of a clapped wax courier note arriving too late, a misjudged glass phial in darkness, and razor-thin margins between apparent sleep and true death.',
      timeConnection: 'Mistiming & haste—minutes between a courier’s errand and an irreversible hour.',
    },
    {
      bookTitle: 'Frankenstein',
      year: 1818,
      witnesses: 'The Creature',
      narrativeRoleInMystery:
        'Anchors physical reality (warm blood, true mortality) and the terrifying science/mystery of crossing back from death into living breath.',
      timeConnection: 'Irreversible consequence—living out the years after crossing life’s boundary.',
    },
    {
      bookTitle: "Alice's Adventures in Wonderland",
      year: 1865,
      witnesses: 'White Rabbit · Mad Hatter (plus Victim Alice & Culprit Queen of Hearts)',
      narrativeRoleInMystery:
        'Houses the victim, the culprit, the panicked rescuer, the stopped 6 o’clock tea table, the Golden Key, and the false "DRINK ME" trail.',
      timeConnection: 'Running out of time—frozen 6 o’clock tea, frantic watches, and a second hour granted.',
    },
    {
      bookTitle: 'The Great Gatsby',
      year: 1925,
      witnesses: 'Jay Gatsby · Daisy Buchanan',
      narrativeRoleInMystery:
        'Provides the library ambush setting, the Silver Letter Opener on the desk, the blood-flecked tear Gatsby hid, and the question of whether the past can ever be undone.',
      timeConnection: 'Refusal to let the past go—reaching backward against moving time.',
    },
  ] as ArchivistBookBridge[],
  sixWordAndClockBridge:
    'Chapter III’s six-word restoration (default: SOME DOORS OPEN ONLY FROM INSIDE) directly answers the White Rabbit’s sealed warning ("Some doors are opened only once.")—death usually locks from outside, yet Alice’s second chance restarted from within. Chapter IV then orders the four volumes by year (1597 → 1818 → 1865 → 1925) to decode LOOK BEHIND THE CLOCK, uniting all four time-haunted books under THE ARCHIVIST’S LAST PAGE: TIME.',
  chapterHostFlow: [
    {
      chapterId: 'prologue',
      chapterTitle: 'Prologue · The Incident',
      whatHostKnows: 'The entire timeline of Alice’s library murder and arch-side revival.',
      whatGuestsExperience: 'Six shredded fragments of the Archivist’s opening Incident Report.',
      whatGuestsLearnHere: 'A real crime occurred, 4 books were disturbed, 6 witnesses gave conflicting statements.',
      whatRemainsOpen: 'Who the victim is, which 4 books are involved, and what happened.',
    },
    {
      chapterId: 'chapter-1',
      chapterTitle: 'Chapter I · The Four Stories',
      whatHostKnows: 'Which 4 volumes hold the victim, culprit, witnesses, and secret TIME link.',
      whatGuestsExperience: '24 clues across 6 envelopes leading to 4 sealed covers.',
      whatGuestsLearnHere: 'The four volumes are Romeo & Juliet, Great Gatsby, Frankenstein, and Alice in Wonderland.',
      whatRemainsOpen: 'Why these four specific books share one real crime inside the Archive.',
    },
    {
      chapterId: 'chapter-2',
      chapterTitle: 'Chapter II · The Witnesses',
      whatHostKnows: 'Queen struck in library; Rabbit sent Romeo and revived Alice at the arch; Gatsby is a vain red herring.',
      whatGuestsExperience: '6 sworn statements, 6 exhibits, 1 chosen question per witness, 1 Extraordinary Question, and the 8-step Report.',
      whatGuestsLearnHere: 'The victim is Alice, the blood and death are genuine, there were TWO rooms (library & stone arch) and TWO distinct bottles.',
      whatRemainsOpen: 'Exactly who struck with the silver opener, what the second phial did, and how Alice survived.',
    },
    {
      chapterId: 'chapter-3',
      chapterTitle: 'Chapter III · The Six-Word Story',
      whatHostKnows: 'The restored phrase ties directly to Romeo’s sealed bench warning and Alice’s return from death.',
      whatGuestsExperience: '36 mixed literary questions unlocking 6 word envelopes.',
      whatGuestsLearnHere: 'The hidden line ("SOME DOORS OPEN ONLY FROM INSIDE") reframes death’s door.',
      whatRemainsOpen: 'Where the final explanation and Alice’s own words are concealed.',
    },
    {
      chapterId: 'chapter-4',
      chapterTitle: 'Chapter IV · The Final Cipher',
      whatHostKnows: '1597 → 1818 → 1865 → 1925 unlocks LOOK BEHIND THE CLOCK and the full solution.',
      whatGuestsExperience: 'Dossier matching, chronological ordering, Codex coordinates, physical search, and THE MYSTERY OF ALICE.',
      whatGuestsLearnHere: 'Full definitive truth: Queen of Hearts attacked with the Silver Letter Opener, Alice truly died at the arch, White Rabbit revived her with the second phial.',
      whatRemainsOpen: 'Alice’s personal letter and the overarching secret uniting all four books.',
    },
    {
      chapterId: 'epilogue',
      chapterTitle: 'Epilogue & The Secret of TIME',
      whatHostKnows: 'Both endings: the physical resolution (First Ending) and TIME (Second Ending).',
      whatGuestsExperience: 'A Letter From Alice, The Final Record, and Host-unsealed Last Page (TIME).',
      whatGuestsLearnHere: 'Everything clicks—every clue, witness, exhibit, and all four books converge on TIME.',
      whatRemainsOpen: 'Case closed and saved to The Investigators’ Personal Archive & Previous Cases.',
    },
  ] as ArchivistChapterHostStep[],
};

