import {
  QuizOptionLetter,
  SherlockExpansionEditableContent,
  StoryVictimSlot,
} from '../types/archive';

export const SHERLOCK_VICTIM_SLOTS: StoryVictimSlot[] = [
  {
    id: 'irene-adler',
    label: 'Irene Adler',
    roleNote:
      'Independent, resourceful soprano who once outwitted Holmes; disappearance or staged demise triggers a battle over a concealed photograph.',
    ready: true,
  },
  {
    id: 'mary-sutherland',
    label: 'Mary Sutherland',
    roleNote:
      'Trusting London client whose vanished bridegroom and typewritten letters conceal calculated deception within her own household.',
    ready: true,
  },
  {
    id: 'helen-stoner',
    label: 'Helen Stoner',
    roleNote:
      'Distressed visitor from a shadowed country estate whose midnight alarm points to locked rooms and overlooked physical traces.',
    ready: true,
  },
  {
    id: 'dr-john-watson',
    label: 'Dr John Watson',
    roleNote:
      'The Archive’s trusted medical chronicler vanishes mid-note, leaving coded casebooks and a watch bearing crucial scratch marks.',
    ready: true,
  },
  {
    id: 'inspector-lestrade',
    label: 'Inspector Lestrade',
    roleNote:
      'Scotland Yard’s practical detective is silenced shortly after boasting that the most obvious suspect is already in custody.',
    ready: true,
  },
  {
    id: 'sherlock-holmes',
    label: 'Sherlock Holmes',
    roleNote:
      'The master reasoner himself goes missing from 221B Baker Street, forcing rival archives and witnesses to reconstruct his last deduction.',
    ready: true,
  },
];

export const DEFAULT_SHERLOCK_EXPANSION_CONTENT: SherlockExpansionEditableContent = {
  literaryIdentity:
    'Set across fog-bound Victorian London, the lamplit parlour at 221B Baker Street, and misty country estates, Arthur Conan Doyle’s stories bring analytical deduction, discreet clients, hidden correspondence, and sharp forensic scrutiny into The Chaptered Archive.',
  mysteryStyle:
    'Observation of small physical anomalies, forensic details on everyday objects, misleading appearances, fractured alibis, witness contradictions, and seemingly impossible events.',
  symbolLabel: 'Magnifying Lens',
  cipherWord: 'DEDUCE',
  cipherReference: 'A Scandal in Bohemia · Ch. I, p. 5 ("I see it, I deduce it.")',
  clueCards: [
    {
      id: 'sh-clue-1',
      title: 'Observation Over Assumption',
      referenceTopic: "Holmes's extraordinary powers of observation",
      text: 'Six parallel knife-cuts beside a boot heel and the faint scent of iodoform reveal where a caller walked and what trade they follow before a single word is spoken.',
      solvableHint:
        'A celebrated London detective reads character and recent travel from mud, cuffs, and worn leather rather than hearsay.',
    },
    {
      id: 'sh-clue-2',
      title: 'The Chronicler’s Ledger',
      referenceTopic: "Watson's notes and medical knowledge",
      text: 'A former army surgeon keeps careful notebooks of dates, symptoms, and pulse checks—translating brilliant leaps of logic into human testimony and clinical fact.',
      solvableHint:
        'Think of the loyal physician who shares rooms on Baker Street and records both medical clues and impossible cases.',
    },
    {
      id: 'sh-clue-3',
      title: 'The Coveted Photograph',
      referenceTopic: 'Irene Adler and the famous photograph',
      text: 'A royal client fears ruin over a single cabinet portrait; yet the woman who outmanoeuvres a master of disguise leaves only her likeness and a farewell note behind.',
      solvableHint:
        'To the great detective of Baker Street, she remains simply "the woman"—resourceful enough to turn his own stratagem against him.',
    },
    {
      id: 'sh-clue-4',
      title: 'The Vanished Bridegroom',
      referenceTopic: 'The mystery of the disappearing bridegroom',
      text: 'An anxious bride waits at the church door while her fiancé steps out of a hansom cab and vanishes; every ardent letter he sent bears the exact same slurred lowercase key.',
      solvableHint:
        'When a suitor only writes in type and disappears before the vows, look closely at who profits by keeping the inheritance inside the house.',
    },
    {
      id: 'sh-clue-5',
      title: 'Echoes by the Pool',
      referenceTopic: 'The Boscombe Valley investigation',
      text: 'At a wooded pool in Herefordshire, an angry quarrel and a dying whisper about "a rat" convince local magistrates the son struck first—until footprints tell another tale.',
      solvableHint:
        'Near-identical boots, a limp, and an old Australian secret prove that the loudest argument is not always the fatal blow.',
    },
    {
      id: 'sh-clue-6',
      title: 'Challenging the Obvious Case',
      referenceTopic: 'Physical details challenging an obvious accusation',
      text: 'Official investigators seize upon motive and proximity, yet a stone’s angle of impact, a cigar ash, and a mismatched tread overturn what seemed an open-and-shut verdict.',
      solvableHint:
        'In this detective’s method, physical traces always outvote convenient appearances.',
    },
  ],
  witnesses: [
    {
      id: 'sherlock-holmes',
      name: 'Sherlock Holmes',
      origin: 'Sherlock Holmes',
      traits: 'Brilliant, observant, analytical, confident, sometimes secretive',
      loyaltyPerspective: 'Truth & Pure Deduction (Unattached to Polite Alibis)',
      statement:
        'I observed the corridor before a lantern was lit. Three people crossed that threshold, yet only one left the clean heel-print of a person moving with unhurried purpose.\n\nNotice the desk blotter: someone wiped away ink in haste, overlooking two tiny scratches around the keyhole of a pocket-watch lying beside the hearth.\n\nGentlemen at Scotland Yard already congratulate themselves on an easy arrest. They mistake proximity for proof—an error I never permit before every physical trifle has spoken.',
      secret:
        'Holmes pocketed a torn slip bearing a distinctive typewriter quirk and already suspects the official arrest is a staged distraction.',
      questionA: 'What made you certain the desk disturbance happened after the victim collapsed?',
      answerA:
        'Ink dries at a measurable pace in a draughty room. The smear across the blotter was still tacky when the hearth cinder cooled—proving someone arranged the papers minutes later to steer suspicion.',
      questionB: 'Why withhold the typewritten slip from the official police inspector?',
      answerB:
        'Because premature arrests harden false theories. Until I compare the slurred "e" and bent crossbar against every machine under this roof, certainty would be mere vanity.',
      investigativeSignificance:
        'Exposes forged staging around the crime scene and challenges the obvious suspect, though his secretiveness leaves investigators wondering what he is holding back.',
      characterGuide: [
        'Crisp, rapid, unsentimental.',
        'Points out tiny physical contradictions everyone else missed.',
        'Dismissive of hasty assumptions.',
      ],
    },
    {
      id: 'dr-john-watson',
      name: 'Dr John Watson',
      origin: 'Sherlock Holmes',
      traits: 'Loyal, perceptive, compassionate, narrator and recorder of events',
      loyaltyPerspective: 'Medical Accuracy & Loyal Witness Record',
      statement:
        'As a medical man, I examined the wrist and breathing before anyone disturbed the coat. Whatever people claim was heard in the hall, the body had cooled far less than the stopped timepiece beside it suggested.\n\nI kept rapid shorthand notes in my pocketbook—every caller’s tone, who trembled at the door, and who lingered too calmly near the sideboard.\n\nHolmes insists on treating emotions as dust in a lens, yet I saw genuine fear in one visitor’s eyes that no cold calculation can fake.',
      secret:
        'Watson noticed medical signs contradicting the stated time of the incident and recorded a quiet exchange near the doorway that implicates a concealed identity.',
      questionA: 'How could the victim’s pulse or warmth disagree with the stopped watch?',
      answerA:
        'A pocket-watch can be wound backwards or snapped at the balance wheel to manufacture an alibi. Body warmth and rigidness do not lie to a surgeon.',
      questionB: 'Who did you notice trembling in the corridor—and what were they hiding?',
      answerB:
        'Someone clutching a velvet-wrapped packet close to their ribs, terrified not of being accused of violence, but of having an old identity brought into candlelight.',
      investigativeSignificance:
        'Anchors the timeline with genuine medical observation and supplies the human perception Holmes sometimes overlooks.',
      characterGuide: [
        'Steady, warm, grounded.',
        'Speaks from clinical practice and careful journaling.',
        'Protective of vulnerable clients while fiercely loyal to truth.',
      ],
    },
    {
      id: 'irene-adler',
      name: 'Irene Adler',
      origin: 'Sherlock Holmes',
      traits: 'Intelligent, independent, resourceful, capable of outwitting Holmes',
      loyaltyPerspective: 'Self-Protection & Independent Counter-Strategy',
      statement:
        'People assume a locked drawer or a clever disguise guarantees control. They rarely consider that the person being watched may already know every step of the trap.\n\nI was in the upper gallery when the parcel changed hands. Yes, a photograph was sought—and yes, someone tried to force a confession with smoke and alarm.\n\nI owe neither the crown nor Baker Street my obedience. Ask why the pursuer panicked the moment they realized the real document was never in the frame.',
      secret:
        'Irene Adler substituted a decoy photograph earlier in the evening and used a disguise of her own to observe who truly wanted the original erased.',
      questionA: 'If you replaced the photograph, who reached the locked cabinet after you?',
      answerA:
        'Someone wearing dark gloves and far more urgency than nobility. When they prised open the backing and found only a blank card, they realized the blackmail leverage had vanished.',
      questionB: 'Why remain near the Archive instead of boarding the Continental boat-train?',
      answerB:
        'Because flight looks like guilt, and I prefer my adversaries to know I kept my word—provided no one attempts to frame an innocent guest in my name.',
      investigativeSignificance:
        'Reveals that key photographic evidence was swapped before the crime and introduces disguise and counter-deception as central forces.',
      characterGuide: [
        'Composed, sharp-witted, unapologetically independent.',
        'Never rattled by detectives or titles.',
        'Always two moves ahead of anyone trying to corner her.',
      ],
    },
    {
      id: 'mary-sutherland',
      name: 'Mary Sutherland',
      origin: 'Sherlock Holmes',
      traits: 'Sincere client whose vanishing bridegroom reveals manipulation and deceit',
      loyaltyPerspective: 'Deceived Client Uncovering Domestic Manipulation',
      statement:
        'Everyone smiles politely and tells me I simply imagined a grand romance, yet I know the letters I kept tied in ribbon were written in earnest—even if he would never let me see him in bright daylight.\n\nHe wore tinted spectacles, spoke in a hushed whisper, and vanished out of the far door of a hansom cab before we ever reached the altar.\n\nTonight I saw someone wearing that very same hesitant gait crossing the archive landing, and when I challenged them, a typewritten note fluttered from their sleeve.',
      secret:
        'Mary’s missing fiancé was never a stranger at all, and the matching typewriter defect on the threatening Archive note links the disappearance directly to someone safeguarding money.',
      questionA: 'Why did your bridegroom insist on writing all his promises on a typewriter?',
      answerA:
        'He claimed handwriting tired his wrist and preferred crisp print—yet even his signature was typed, and every letter "e" drops half a hair below the line.',
      questionB: 'Who stood to lose income if you actually married or claimed your inheritance?',
      answerB:
        'The very guardian who urged me to stay indoors, keep my annuity inside the household, and stop asking why no clerk in Leadenhall Street had ever met "Hosmer Angel".',
      investigativeSignificance:
        'Connects the missing-person mystery and distinctive typewriter defect directly to financial manipulation and a fabricated identity.',
      characterGuide: [
        'Earnest, short-sighted yet observant of small habits.',
        'Speaks with wounded dignity rather than hysteria.',
        'Holds crucial details about letters and household control.',
      ],
    },
    {
      id: 'helen-stoner',
      name: 'Helen Stoner',
      origin: 'Sherlock Holmes',
      traits: 'Courageous client seeking help after disturbing events at her family estate',
      loyaltyPerspective: 'Endangered Household Witnessing Locked-Room Dread',
      statement:
        'You will think me superstitious if I speak of locked shutters and sounds in the dark, yet my own family estate taught me what happens when no one believes a quiet warning.\n\nBefore midnight, I heard a low metallic clang and a faint whistle drift along the ventilator shaft above the wainscot—precisely where someone insisted the room was sealed tight from within.\n\nIf you find a bell-rope that pulls nothing, or a saucer placed where no pet belongs, do not dismiss them as harmless eccentricities.',
      secret:
        'Helen noticed a dummy fixture and concealed connecting passage near the locked room that explains how something entered—or vanished—without breaking a latch.',
      questionA: 'What was unusual about the locked chamber when you looked inside?',
      answerA:
        'A ventilator opening directly into the adjoining room, a bell-cord tied nowhere near a wire, and heavy furniture bolted fast to the floorboards.',
      questionB: 'Why did nobody believe your warning earlier in the evening?',
      answerB:
        'Because polite households prefer blaming fever or bad dreams rather than admitting a respected guardian could contrive a quiet murder behind bolted oak.',
      investigativeSignificance:
        'Breaks open apparently impossible "locked room" events and draws attention to concealed household motives and staged appearances.',
      characterGuide: [
        'Anxious yet resolute and brave.',
        'Attentive to architectural quirks, locks, and night sounds.',
        'Refuses to stay silent when danger repeats itself.',
      ],
    },
    {
      id: 'inspector-lestrade',
      name: 'Inspector Lestrade',
      origin: 'Sherlock Holmes',
      traits: 'Official investigator, practical, proud, sometimes sceptical of Holmes',
      loyaltyPerspective: 'Official Scotland Yard Procedure & Visible Motive',
      statement:
        'Give me plain facts over parlor theatrics any night of the week. We have a clear quarrel, a suspect seen near the scene with muddy boots, and a signed document placing him in debt.\n\nMr Holmes prefers staring through a pocket lens at candle-wax and boot-laces while real suspects catch the Southampton steamer.\n\nStill, I’ll grant one awkward detail: the suspect’s alibi places him three streets away at the chime of ten, and the witness backing that alibi looks far too rehearsed for my liking.',
      secret:
        'Lestrade quietly doubts his own prime suspect’s alibi—and concealed a footprint measurement that didn’t match the boots in custody.',
      questionA: 'If the muddy boots belong to your suspect, why haven’t you entered the measurements?',
      answerA:
        'Because the plaster cast by the garden gate was half an inch longer and showed a slight limp at the right heel—an inconvenience my sergeant told me to file under "bad soil".',
      questionB: 'What seemed rehearsed about the alibi witness you interviewed?',
      answerB:
        'Both the suspect and his alibi rattled off the exact clock chime to the second—without mentioning the fog-bell that stopped all traffic at nine-fifty.',
      investigativeSignificance:
        'Shows how official police pressure can trap the wrong person while inadvertently confirming a false alibi and mismatched physical trace.',
      characterGuide: [
        'Brisk, terrier-like, pragmatic.',
        'Defensive of Scotland Yard yet secretly bothered by loose ends.',
        'Respects hard evidence once forced to confront it.',
      ],
    },
  ],
  secondarySuspects: [
    {
      id: 'james-windibank',
      name: 'James Windibank',
      storySource: 'A Case of Identity',
      roleSummary:
        'Calculating stepfather who protects household income by impersonating a suitor and hiding behind typed correspondence.',
      suspicionAngle:
        'Access to tinted spectacles, travel alibis, and a typewriter with a telltale slurred key.',
    },
    {
      id: 'james-mccarthy',
      name: 'James McCarthy',
      storySource: 'The Boscombe Valley Mystery',
      roleSummary:
        'Young heir caught quarrelling near the scene shortly before a fatal blow, making him the official police’s easiest target.',
      suspicionAngle:
        'Quarrelled loudly and held the apparent weapon—yet physical footprints and fatal wound angles argue against his guilt.',
    },
    {
      id: 'john-turner',
      name: 'John Turner',
      storySource: 'The Boscombe Valley Mystery',
      roleSummary:
        'Wealthy, frail estate owner burdened by an old colonial past and blackmail, walking with a subtle limp.',
      suspicionAngle:
        'Quietly possesses motive, desperation, and the precise boot-tread stride overlooked by hasty investigators.',
    },
    {
      id: 'king-of-bohemia',
      name: 'The King of Bohemia',
      storySource: 'A Scandal in Bohemia',
      roleSummary:
        'Masked royal patron obsessed with recovering a compromising photograph before an impending dynastic marriage.',
      suspicionAngle:
        'Willing to fund break-ins, diversions, and discreet retainers to silence anyone holding photographic proof.',
    },
  ],
  evidenceProps: [
    {
      id: 'sh-ev-letter',
      title: 'THE TYPEWRITTEN LETTER',
      categoryLabel: 'Document',
      description:
        'A crisp sheet typed in violet ink, bearing no handwritten signature beyond a typed initial and a faint fold across the crest.',
      forensicNote:
        'Allows investigators to ask why an urgent personal message avoided handwriting altogether.',
      includedAsOptionalProp: true,
    },
    {
      id: 'sh-ev-typewriter-defect',
      title: 'TYPEWRITER KEY IMPRESSION',
      categoryLabel: 'Forensic Trace',
      description:
        'Enlarged inspection reveals a slurred lowercase "e" and a tiny nick on the tail of the "r" that matches three separate notes.',
      forensicNote:
        'Links anonymous correspondence directly to a specific machine rather than the claimed sender.',
      includedAsOptionalProp: true,
    },
    {
      id: 'sh-ev-watch',
      title: 'THE SCRATCHED POCKET-WATCH',
      categoryLabel: 'Personal Effect',
      description:
        'A heavy gold pocket-watch stopped at 10:14, its keyhole ringed by fine radial scratches and a dented bow from a hasty pocket.',
      forensicNote:
        'Reveals handling habits, possible tampering with the time of the crime, and recent possession.',
      includedAsOptionalProp: true,
    },
    {
      id: 'sh-ev-footprint',
      title: 'MUDDY HEEL & LIMP TRACE',
      categoryLabel: 'Physical Trace',
      description:
        'A sharp boot impression pressed into damp gravel near the gate—deeper along the right heel, pointing inward then abruptly turning back.',
      forensicNote:
        'Contradicts the stride and shoe size of the person initially accused.',
      includedAsOptionalProp: true,
    },
    {
      id: 'sh-ev-cipher',
      title: 'FIVE-SYMBOL CHALK CIPHER',
      categoryLabel: 'Coded Message',
      description:
        'Five small marks—three dots beside a crooked cross and a reversed numeral—scratched inside a leather pocketbook.',
      forensicNote:
        'Signals an arranged rendezvous or prior warning meant only for an initiated recipient.',
      includedAsOptionalProp: true,
    },
    {
      id: 'sh-ev-alibi',
      title: 'RAILWAY TIMETABLE & CAB STUB',
      categoryLabel: 'Misleading Alibi',
      description:
        'A punched 9:40 PM ticket stub from Paddington tucked beside a hansom receipt—impeccable on paper, except the night train ran twenty minutes late.',
      forensicNote:
        'Exposes a carefully staged alibi reliant on unverified schedules.',
      includedAsOptionalProp: true,
    },
    {
      id: 'sh-ev-disappearance',
      title: 'UNCLAIMED CLOAK & CAB LOG',
      categoryLabel: 'Disappearance',
      description:
        'A travelling cloak found folded on the seat of a two-door hansom cab whose driver swears his fare stepped in—yet no one emerged at the far kerb.',
      forensicNote:
        'Points toward a staged exit, double identity, or mid-journey switch.',
      includedAsOptionalProp: true,
    },
    {
      id: 'sh-ev-photograph',
      title: 'CONCEALED CABINET PHOTOGRAPH',
      categoryLabel: 'Hidden Record',
      description:
        'A stiff cabinet portrait slipped behind velvet backing, showing two figures in continental evening dress beside an unposted envelope.',
      forensicNote:
        'Provides quiet leverage over a prominent figure—explaining why someone risked breaking in.',
      includedAsOptionalProp: true,
    },
  ],
  mysteryThemes: [
    {
      id: 'impossible-disappearance',
      title: 'An Apparently Impossible Disappearance',
      description:
        'A person vanishes out of a sealed carriage, locked study, or fog-drenched street—only for physical mechanics and misdirection to reveal how they slipped away.',
    },
    {
      id: 'false-alibi',
      title: 'A False Alibi',
      description:
        'Clock chimes, railway stubs, and rehearsed witnesses align too neatly until a single overlooked contradiction breaks the timeline apart.',
    },
    {
      id: 'misleading-evidence',
      title: 'A Deliberately Misleading Piece of Evidence',
      description:
        'A weapon, watch, or stained document appears planted to invite a swift arrest while masking the true sequence of events.',
    },
    {
      id: 'secret-identity',
      title: 'A Secret Identity',
      description:
        'Tinted spectacles, disguises, and typed correspondence allow one household figure or caller to play two conflicting roles under everyone’s nose.',
    },
    {
      id: 'misunderstood-crime',
      title: 'A Crime That Appears Solved but Has Been Misunderstood',
      description:
        'Official investigators seize the loudest suspect and obvious motive, missing a deeper sacrifice, blackmail, or second hand behind the curtain.',
    },
  ],
  quizQuestions: [
    {
      id: 1,
      prompt: 'At which famous London street address do Sherlock Holmes and Dr John Watson share lodgings?',
      options: {
        A: '10 Downing Street',
        B: '221B Baker Street',
        C: '44 Fleet Street',
        D: '17 Savile Row',
      },
      correctOption: 'B' as QuizOptionLetter,
      tier: 'level-1',
    },
    {
      id: 2,
      prompt: 'Which woman does Watson write always eclipses and predominates the rest of her sex in Holmes’s memory?',
      options: {
        A: 'Mary Sutherland',
        B: 'Helen Stoner',
        C: 'Irene Adler',
        D: 'Violet Hunter',
      },
      correctOption: 'C' as QuizOptionLetter,
      tier: 'level-1',
    },
    {
      id: 3,
      prompt: 'What physical detail on Dr Watson’s left shoe tells Holmes he recently walked in mud with a careless servant girl?',
      options: {
        A: 'Six parallel knife-cuts scraping dried mud from the sole',
        B: 'A silver buckle stamped in Herefordshire',
        C: 'Red chalk dust from Baker Street stairs',
        D: 'A missing heel iron',
      },
      correctOption: 'A' as QuizOptionLetter,
      tier: 'original',
    },
    {
      id: 4,
      prompt: 'In "A Scandal in Bohemia", what tactic does Holmes use to make Irene Adler reveal where she hid the photograph?',
      options: {
        A: 'He bribes her coachman with sovereigns',
        B: 'He stages a street scuffle and throws a smoke-rocket crying "Fire!"',
        C: 'He sends Inspector Lestrade with a search warrant',
        D: 'He intercepts her luggage at Charing Cross Station',
      },
      correctOption: 'B' as QuizOptionLetter,
      tier: 'original',
    },
    {
      id: 5,
      prompt: 'How does Holmes expose the deception behind Mary Sutherland’s disappearing bridegroom in "A Case of Identity"?',
      options: {
        A: 'By tracing fingerprints on a wedding ring',
        B: 'By matching distinct mechanical defects on two typewritten letters',
        C: 'By discovering a pawn ticket in Leadenhall Street',
        D: 'By questioning the cabman’s horse-groom',
      },
      correctOption: 'B' as QuizOptionLetter,
      tier: 'original',
    },
    {
      id: 6,
      prompt: 'Who turns out to be posing as Mary Sutherland’s mysterious fiancé, Hosmer Angel?',
      options: {
        A: 'Her stepfather, James Windibank',
        B: 'Inspector Lestrade',
        C: 'John Turner of Boscombe Pool',
        D: 'A clerk from the Red-Headed League',
      },
      correctOption: 'A' as QuizOptionLetter,
      tier: 'level-1',
    },
    {
      id: 7,
      prompt: 'In "The Boscombe Valley Mystery", why do onlookers initially misread Charles McCarthy’s dying reference to "a rat"?',
      options: {
        A: 'It is actually the nickname of an old Australian comrade from Ballarat',
        B: 'He was describing a poisoned terrier in the stable',
        C: 'He was quoting a line from a London play',
        D: 'He meant Inspector Lestrade’s coat',
      },
      correctOption: 'A' as QuizOptionLetter,
      tier: 'original',
    },
    {
      id: 8,
      prompt: 'Which Scotland Yard detective frequently works alongside Holmes—often practical, brisk, and initially sceptical of Holmes’s methods?',
      options: {
        A: 'Inspector Gregson',
        B: 'Inspector Lestrade',
        C: 'Inspector Bradstreet',
        D: 'Inspector Morton',
      },
      correctOption: 'B' as QuizOptionLetter,
      tier: 'level-1',
    },
    {
      id: 9,
      prompt: 'In "The Adventure of the Speckled Band", what suspicious fixture alerts Helen Stoner and Holmes inside the supposedly sealed bedroom?',
      options: {
        A: 'A secret bookcase behind the hearth',
        B: 'A ventilator shaft and a dummy bell-rope hanging above a bolted bed',
        C: 'A trapdoor beneath the Persian rug',
        D: 'A false brick in the garden wall',
      },
      correctOption: 'B' as QuizOptionLetter,
      tier: 'original',
    },
    {
      id: 10,
      prompt: 'According to Holmes’s famous maxim in "A Scandal in Bohemia", what is a "capital mistake" before one has data?',
      options: {
        A: 'Questioning two witnesses together',
        B: 'Theorizing before one has facts, twisting facts to suit theories',
        C: 'Paying a cabman double fare in fog',
        D: 'Leaving a revolver unloaded at Baker Street',
      },
      correctOption: 'B' as QuizOptionLetter,
      tier: 'level-1',
    },
  ],
  approvedByHost: false,
};

export function createDefaultSherlockContent(): SherlockExpansionEditableContent {
  return JSON.parse(
    JSON.stringify(DEFAULT_SHERLOCK_EXPANSION_CONTENT)
  ) as SherlockExpansionEditableContent;
}
