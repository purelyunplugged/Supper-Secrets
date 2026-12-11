import {
  PrideExpansionEditableContent,
  QuizOptionLetter,
  StoryVictimSlot,
} from '../types/archive';

export const PRIDE_VICTIM_SLOTS: StoryVictimSlot[] = [
  {
    id: 'george-wickham',
    label: 'George Wickham',
    roleNote:
      'Charming militia officer buried under gambling debts, broken promises, and forged grievances—found silenced beside unpaid promissory notes.',
    ready: true,
  },
  {
    id: 'lady-catherine-de-bourgh',
    label: 'Lady Catherine de Bourgh',
    roleNote:
      'Formidable patroness of Rosings Park who made bitter enemies across family lines while enforcing dynastic marriages and inheritances.',
    ready: true,
  },
  {
    id: 'caroline-bingley',
    label: 'Caroline Bingley',
    roleNote:
      'Fashionable society schemer who intercepted letters and guarded access to Netherfield Park before disappearing after an evening gathering.',
    ready: true,
  },
  {
    id: 'mr-darcy',
    label: 'Mr Darcy',
    roleNote:
      'Master of Pemberley whose secret financial settlements and sealed letters turn every offended guest and anxious heir into a suspect.',
    ready: true,
  },
  {
    id: 'elizabeth-bennet',
    label: 'Elizabeth Bennet',
    roleNote:
      'Sharp-eyed observer who uncovered too many private letters and contradicted the proudest guests in the drawing room.',
    ready: true,
  },
  {
    id: 'lydia-bennet',
    label: 'Lydia Bennet',
    roleNote:
      'Reckless youngest Bennet sister whose runaway scandal and unguarded boasts threaten multiple reputations across Hertfordshire and London.',
    ready: true,
  },
];

export const DEFAULT_PRIDE_EXPANSION_CONTENT: PrideExpansionEditableContent = {
  literaryIdentity:
    'Set across Regency England’s country estates, candlelit drawing rooms, assembly balls, and family visits—Longbourn, Netherfield Park, Hunsford, Rosings, and Pemberley—Jane Austen’s Pride and Prejudice brings handwritten correspondence, strict social expectations, and the fierce protection of family reputation into The Chaptered Archive.',
  mysteryStyle:
    'Social deception behind impeccable manners, concealed relationships, competing family interests, romantic misunderstandings, disputed inheritance, jealousy, delayed or intercepted letters, and scandals hidden beneath polite conversation.',
  symbolLabel: 'Regency Wax Seal',
  cipherWord: 'REPUTE',
  cipherReference: 'Chapter XV — Elizabeth Receives a Letter ("Read this letter without prejudice.")',
  clueCards: [
    {
      id: 'pp-clue-1',
      title: 'Slighted at the Assembly',
      referenceTopic: 'The first meeting of Elizabeth and Darcy',
      text: 'At their very first public assembly in Hertfordshire, a wealthy newcomer with ten thousand pounds a year refused to dance and dismissed a nearby young woman as "fairly pretty, but not good-looking enough" within earshot of her chair.',
      solvableHint:
        'Look for a proud landowner whose unguarded remark behind a dancing partner’s shoulder sparked a lasting grudge on first meeting.',
    },
    {
      id: 'pp-clue-2',
      title: 'Crowded Floors of Meryton',
      referenceTopic: 'The ball at Meryton',
      text: 'Long before private estate balls, the local market-town assembly in Meryton brought Longbourn’s daughters face to face with Netherfield’s fashionable party—setting tongues wagging over who danced twice and who stood aloof all night.',
      solvableHint:
        'A public country ball near Longbourn where polite gossip first pitted open warmth against aristocratic stiffness.',
    },
    {
      id: 'pp-clue-3',
      title: 'Refusal in the Parsonage',
      referenceTopic: "Darcy's first proposal and Elizabeth's rejection",
      text: 'Behind closed parsonage doors in Kent, an ardent confession ruined itself by insulting the lady’s family connections—and drew a blistering refusal accusing the suitor of ruining a sister’s happiness and mistreating another man’s fortune.',
      solvableHint:
        'Pride met prejudice in a stormy proposal where rank was boasted of, love was admitted grudgingly, and the answer was an immediate no.',
    },
    {
      id: 'pp-clue-4',
      title: 'A Grievance Spoken in Whispered Charm',
      referenceTopic: "Wickham's misleading account of his past",
      text: 'Over tea and cards in Meryton, a handsome militia officer claimed his late godfather promised him a comfortable church living that was cruelly withheld out of spite—never mentioning the money he had already squandered.',
      solvableHint:
        'Beware an officer whose smooth story of an inheritance denied hides unpaid debts and a very different private history.',
    },
    {
      id: 'pp-clue-5',
      title: 'Pages Handed at Dawn',
      referenceTopic: "Darcy's explanatory letter",
      text: 'Delivered by hand the morning after an angry argument, a closely written two-part letter defended two separate charges: separating two hesitant lovers to spare a friend, and exposing an old companion’s financial greed and near-elopement with a fifteen-year-old sister.',
      solvableHint:
        'One private letter forced its reader to reconsider every assumption she held—especially concerning her charming informant.',
    },
    {
      id: 'pp-clue-6',
      title: 'The Midnight Carriage from Brighton',
      referenceTopic: "Lydia's elopement with Wickham",
      text: 'Leaving behind only a careless note to her officer’s wife, the youngest daughter vanished with a debt-ridden lieutenant toward London rather than Gretna Green—leaving no trace of a marriage license and threatening four sisters with social ruin.',
      solvableHint:
        'A reckless disappearance from a seaside garrison town transformed family embarrassment into an urgent secret negotiation.',
    },
    {
      id: 'pp-clue-7',
      title: 'Silent Payment Behind Closed Doors',
      referenceTopic: "Darcy's involvement in resolving the scandal",
      text: 'While everyone assumed an uncle in Gracechurch Street rescued the family honour alone, a richer hand quietly tracked the runaways in London, paid off crushing debts, secured a modest army commission, and swore the witnesses to silence.',
      solvableHint:
        'Follow who had both the fortune and the hidden motive to rescue a disgraced family without seeking public credit.',
    },
    {
      id: 'pp-clue-8',
      title: 'Portraits on the Derbyshire Gallery Wall',
      referenceTopic: 'Pemberley and the change in Elizabeth’s understanding of Darcy',
      text: 'Walking through a grand Derbyshire estate whose housekeeper praised its master as the kindest landlord and brother alive, a sceptical visitor saw past stiff drawing-room manners—right before the owner returned a day early.',
      solvableHint:
        'Think of a great country house in Derbyshire where household testimony and steady conduct overturned a harsh first impression.',
    },
  ],
  witnesses: [
    {
      id: 'elizabeth-bennet',
      name: 'Elizabeth Bennet',
      origin: 'Pride and Prejudice',
      traits: 'Intelligent, witty, independent, observant—yet capable of misjudging people when pride is stung.',
      loyaltyPerspective: 'Perceptive Outsider · Critical of Social Pretence',
      statement:
        'I confess I once trusted charming manners too quickly and judged stiff reserve too harshly—an error I learned to regret only after reading a letter that turned my own certainty upside down.\nIf you ask me who had reason to fear the truth coming out in this drawing room, do not look at the loud gossips first. Watch who slips out before the post arrives, who watches faces rather than dancing, and who keeps two contradictory versions of the same conversation.',
      secret:
        'Knows Mr Darcy secretly financed Lydia and Wickham’s London marriage settlement and had privately burned through Caroline Bingley’s patience long before Lady Catherine arrived.',
      questionA: 'How can polite manners deceive an entire drawing room in this case?',
      answerA:
        'A smile in Hertfordshire costs nothing, and a cold bow invites suspicion. Yet I have seen a smooth gentleman tell half a history so gracefully that even I believed him without proof—while a silent man bore the blame simply because he disdained to defend himself in public.',
      questionB: 'What detail in the correspondence caught your sharpest notice?',
      answerB:
        'Look not at the compliments on the top page, but at the postmark, the ink pressed too hastily, and what a writer conveniently leaves unmentioned. When someone insists upon silence "for the sake of the family," ask whose reputation is truly being sheltered.',
      investigativeSignificance:
        'Spots contradictions between spoken gossip and written letters, while illustrating how first impressions can mislead an investigator.',
      characterGuide: [
        'Voice: perceptive, witty, composed, quick with dry irony.',
        'Will openly admit her own early misjudgment of Wickham and Darcy when pressed.',
        'Alerts players to examine postmarks, omitted motives, and concealed patrons.',
      ],
    },
    {
      id: 'mr-darcy',
      name: 'Mr Darcy',
      origin: 'Pride and Prejudice',
      traits: 'Reserved, proud, deeply loyal, protective of his sister and family reputation.',
      loyaltyPerspective: 'Aristocratic Patron · Guarded Protector of Reputation',
      statement:
        'I have no taste for drawing-room speculation, nor do I care to perform innocence for people determined to think ill of me.\nI act by judgment, not rumour. Where family honour or a friend’s welfare was endangered, I intervened directly—and where I chose silence, I did so to spare innocent households from public disgrace.',
      secret:
        'Tracked Wickham and Lydia through London boarding-houses, paid off Wickham’s creditors, and suppressed a much older near-elopement involving Georgiana Darcy at Ramsgate.',
      questionA: 'Why did you keep your London movements and financial payments hidden?',
      answerA:
        'Because honour does not advertise its ledgers. Had the Bennets known what sums were laid out to settle Mr Wickham’s creditors and purchase peace, gratitude itself would have become an intolerable burden.',
      questionB: 'What makes a man like Wickham dangerous in polite society?',
      answerB:
        'He possesses every outward grace and zero scruple. He borrows credit on another family’s name, leaves tradesmen unpaid, and paints himself the injured party before his victims compare notes.',
      investigativeSignificance:
        'Holds the financial ledger truth behind Wickham’s debts and proves how silent intervention can look like suspicious secrecy.',
      characterGuide: [
        'Voice: restrained, measured, formal, sparing with words.',
        'Refuses to boast; answers direct questions with crisp precision.',
        'Connects London debt settlements and Ramsgate secrets to current motives.',
      ],
    },
    {
      id: 'jane-bennet',
      name: 'Jane Bennet',
      origin: 'Pride and Prejudice',
      traits: 'Kind, trusting, gentle-natured, inclined to believe the best of every acquaintance.',
      loyaltyPerspective: 'Charitable Confidante · Vulnerable to Misplaced Trust',
      statement:
        'Surely nobody in our circle would intentionally injure another out of malice—I always try to believe there has simply been an unfortunate misunderstanding, or a letter gone astray in town.\nYet when my friends in London wrote such chilly replies after seeming so warm at Netherfield, even I could not quite explain why a house once open to us suddenly closed its doors without word.',
      secret:
        'Never realized Caroline Bingley deliberately withheld news of Jane’s stay in London from Mr Bingley and softened every warning sign until Elizabeth showed her the truth.',
      questionA: 'Did you notice anything strange about the letters you received from Netherfield or London?',
      answerA:
        'Only that Caroline’s letters grew shorter once her brother went to town, assuring me they would not return all winter. I blamed the bustle of London—though Elizabeth always feared someone was keeping Mr Bingley in the dark.',
      questionB: 'Why do people speak so freely around you?',
      answerB:
        'Perhaps because I never wish to suspect anyone. Even when Lydia wrote from Brighton full of secrets and laughter, I hoped it was nothing worse than high spirits—until silence fell over London.',
      investigativeSignificance:
        'Demonstrates how a charitable witness misses deliberate deception and suppressed letters right under her nose.',
      characterGuide: [
        'Voice: warm, hesitant to accuse, polite, deeply protective of her sisters.',
        'Unintentionally reveals inconsistencies in Caroline Bingley’s London letters.',
        'Offers reliable timing for Netherfield departures and family arrivals.',
      ],
    },
    {
      id: 'lydia-bennet',
      name: 'Lydia Bennet',
      origin: 'Pride and Prejudice',
      traits: 'Impulsive, outspoken, thrill-seeking, prone to blurting out secrets she was told to keep.',
      loyaltyPerspective: 'Indiscreet Insider · Blabbing Every Hidden Secret',
      statement:
        'Goodness, everyone is being frightfully solemn about a bit of midnight excitement! Why should I sit quietly when Brighton was full of red coats and nobody at home ever noticed half of what went on?\nOh—was I not supposed to mention London, or who paid for the wedding breakfast, or Wickham’s debts in Meryton? Well, everyone knows how strict people get about secrets once the carriages have already rolled away!',
      secret:
        'Accidentally lets slip that Mr Darcy was at her wedding in London and that Wickham owed money to half the shopkeepers in Meryton and Brighton before fleeing.',
      questionA: 'Who actually arranged the terms and money while you were hiding in London?',
      answerA:
        'Uncle Gardiner came round, of course, looking dreadfully serious—oh! Wait—Wickham told me never to breathe a word about Mr Darcy being there or settling the bills, though he looked miserable the whole morning!',
      questionB: 'What did you overhear Wickham arguing about before you left Brighton?',
      answerB:
        'Only something about a regiment debt, a sealed packet of bills, and a tall gentleman who knew too much about his past in Derbyshire. Wickham laughed it off and promised we would outrun all of them!',
      investigativeSignificance:
        'Shreds carefully guarded alibis through sheer indiscretion, confirming Darcy’s secret presence and Wickham’s desperation.',
      characterGuide: [
        'Voice: breathless, impulsive, gossipy, careless with consequences.',
        'Constantly catches herself too late after spilling crucial facts.',
        'Corroborates Wickham’s financial motive and Darcy’s secret London presence.',
      ],
    },
    {
      id: 'george-wickham',
      name: 'George Wickham',
      origin: 'Pride and Prejudice',
      traits: 'Charming, persuasive, deceptive, financially driven and skilled at rewriting his own history.',
      loyaltyPerspective: 'Self-Serving Opportunist · Master of Plausible Lies',
      statement:
        'It wounds me deeply to find old private misunderstandings dragged into a murder inquiry. Every officer knows a gentleman’s honour can be blackened behind his back by men of great fortune who never faced him openly.\nIf there were debts, every young soldier incurs them; if I left Meryton in haste, it was to spare tender feelings—nothing more sinister, I assure you.',
      secret:
        'Gambling debts forced his flight from the militia; previously tried to elope with fifteen-year-old Georgiana Darcy solely for her thirty-thousand-pound inheritance.',
      questionA: 'Why did Mr Darcy refuse to acknowledge you in Meryton, and why did you tell Elizabeth a different tale?',
      answerA:
        'Ah, poor Miss Elizabeth—perhaps I spoke a shade warmly when I first met her, yet a man treated so coldly by his own godfather’s heir may surely be forgiven a little bitterness, may he not?',
      questionB: 'How do you explain the unpaid financial records bearing your signature?',
      answerB:
        'Paperwork in a marching regiment is notoriously muddled! Tradesmen exaggerate figures whenever an officer transfers north—ask anyone at cards, they will tell you I am the soul of good humour.',
      investigativeSignificance:
        'Exposes how charisma and fabricated grievance mask greed, debt, and betrayal.',
      characterGuide: [
        'Voice: smooth, flattering, evasive, quick to play the misunderstood victim.',
        'Never answers a direct financial question without deflecting to charm or Darcy’s pride.',
        'Prime motive suspect whenever debt, blackmail, or missing letters surface.',
      ],
    },
    {
      id: 'lady-catherine-de-bourgh',
      name: 'Lady Catherine de Bourgh',
      origin: 'Pride and Prejudice',
      traits: 'Powerful, controlling, proud, accustomed to issuing orders and expecting instant obedience.',
      loyaltyPerspective: 'Domineering Matriarch · Ruthless Defender of Rank & Inheritance',
      statement:
        'I came here without ceremony because I am not accustomed to being kept waiting—or contradicted in matters touching my own family’s bloodline and estates.\nHad people listened when I laid down the proper arrangements years ago, none of these shameful entanglements, runaway matches, or blackened reputations would ever have dared darken our doors.',
      secret:
        'Travelled unannounced to Longbourn to intimidate Elizabeth with threats of family ostracism—inadvertently alerting Darcy that Elizabeth had not promised to refuse him.',
      questionA: 'Why were you so determined to force a written or spoken promise at Longbourn?',
      answerA:
        'Because Miss Anne de Bourgh and Mr Darcy were destined for one another from their cradles! Do you imagine I would stand idly by while upstart relations and fortune-hunters threaten an alliance of two great properties?',
      questionB: 'What did you warn in your letter—and why conceal your late-night journey?',
      answerB:
        'I do not answer to inferiors for my carriage hours! When duty, property, and rank are insulted, I speak plainly—and those who defy my wishes rarely enjoy the consequences.',
      investigativeSignificance:
        'Provides high-stakes aristocratic intimidation, threatening correspondence, and dynastic inheritance motive.',
      characterGuide: [
        'Voice: authoritative, imperious, interrupting, obsessed with pedigree and propriety.',
        'Treats investigation questions as impertinence while revealing her rigid control.',
        'Explains threatening letters, surprise visits, and estate alliances.',
      ],
    },
  ],
  secondarySuspects: [
    {
      id: 'pp-sec-mr-bennet',
      name: 'Mr Bennet',
      storySource: 'Longbourn',
      roleSummary:
        'Sardonic head of Longbourn whose property is entailed away from his five daughters, hiding anxious affection behind dry wit and retreat to his library.',
      suspicionAngle:
        'Left his daughters financially vulnerable through lifelong carelessness and briefly vanished to London searching for Lydia.',
    },
    {
      id: 'pp-sec-mrs-bennet',
      name: 'Mrs Bennet',
      storySource: 'Longbourn',
      roleSummary:
        'Loud, nerve-ridden mother obsessed with marrying off her five daughters before the entail strips Longbourn from them.',
      suspicionAngle:
        'Manipulated carriages and weather to trap guests at Netherfield and loudly aired family secrets within earshot of strangers.',
    },
    {
      id: 'pp-sec-charlotte-lucas',
      name: 'Charlotte Lucas',
      storySource: 'Lucas Lodge & Hunsford',
      roleSummary:
        'Practical, observant twenty-seven-year-old confidante who accepted Mr Collins for security rather than romance.',
      suspicionAngle:
        'Witnessed every conversation at Netherfield, Lucas Lodge, and Rosings—yet quietly guarded her own household interests above sentiment.',
    },
    {
      id: 'pp-sec-mr-collins',
      name: 'Mr Collins',
      storySource: 'Hunsford Parsonage',
      roleSummary:
        'Pompous clergyman and legal heir to Longbourn, utterly devoted to Lady Catherine de Bourgh’s patronage.',
      suspicionAngle:
        'Wrote smug warnings of ruin after Lydia’s flight and acted as Lady Catherine’s loyal informant on Bennet family affairs.',
    },
    {
      id: 'pp-sec-caroline-bingley',
      name: 'Caroline Bingley',
      storySource: 'Netherfield & Grosvenor Street',
      roleSummary:
        'Sharp-tongued sister of Mr Bingley, fiercely determined to secure Mr Darcy for herself while scorning country families.',
      suspicionAngle:
        'Intercepted social access in London, penned misleading letters to Jane, and harboured bitter jealousy toward Elizabeth.',
    },
    {
      id: 'pp-sec-georgiana-darcy',
      name: 'Georgiana Darcy',
      storySource: 'Pemberley & Ramsgate',
      roleSummary:
        'Shy, accomplished sixteen-year-old heiress to thirty thousand pounds, fiercely protected by her brother.',
      suspicionAngle:
        'Nearly eloped with Wickham at Ramsgate the previous summer—making her past the deadliest secret Wickham could ever threaten to expose.',
    },
  ],
  evidenceProps: [
    {
      id: 'pp-ev-1',
      title: 'Private Letter Revealing a Concealed Relationship',
      categoryLabel: 'Sealed Correspondence',
      description:
        'A closely folded letter sealed without heraldic crest, admitting secret affection, an old broken engagement, or an unacknowledged London meeting.',
      forensicNote:
        'Establishes hidden ties between two figures who pretend mere polite acquaintance in public.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-2',
      title: 'Insulting or Threatening Letter from Lady Catherine',
      categoryLabel: 'Aristocratic Ultimatum',
      description:
        'Heavy gilt-edged stationery bearing stiff, imperious handwriting warning an inferior relation never to cross Rosings’ wishes or expect mercy.',
      forensicNote:
        'Demonstrates open intimidation over marriage alliances, rank, and estate inheritance.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-3',
      title: 'Letter with Misleading Address or Delayed Delivery',
      categoryLabel: 'Postal Anomaly',
      description:
        'An envelope misdirected through Gracechurch Street or delayed intentionally between Hertfordshire and London so crucial warnings arrived too late.',
      forensicNote:
        'Proves someone manipulated when key witnesses learned of an absence or departure.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-4',
      title: 'Dance Card or Assembly Invitation',
      categoryLabel: 'Ballroom Record',
      description:
        'An engraved Meryton or Netherfield dance card listing reserved quadrilles, crossed-out partners, and a hastily pencilled remark in the margin.',
      forensicNote:
        'Pins down exact pairing timelines, public snubs, and who stood together during the missing hour.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-5',
      title: 'Missing or Altered Piece of Correspondence',
      categoryLabel: 'Tampered Exhibit',
      description:
        'A torn postscript or missing sheet from a two-page letter—leaving half an apology visible while hiding the damaging second half.',
      forensicNote:
        'Reveals deliberate editing of testimony to shift blame onto an absent rival.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-6',
      title: 'Financial Record Connected to Wickham',
      categoryLabel: 'Debt Ledger',
      description:
        'Tradesmen’s IOUs from Meryton and Brighton alongside a quiet banker’s draft settling thousands of pounds on condition of immediate departure.',
      forensicNote:
        'Uncovers crushing debt motive and proves an unnamed wealthy patron bought someone’s compliance.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-7',
      title: 'Witness Who Misunderstood a Conversation',
      categoryLabel: 'Overheard Testimony',
      description:
        'A sworn statement recounting fragments of dialogue heard behind a drawing-room screen—accurately quoted words twisted by total misinterpretation of tone.',
      forensicNote:
        'Shows how sincere witnesses spread false suspicion when social irony or pride masks true intent.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-8',
      title: 'Secret of Lydia’s Elopement & Marriage',
      categoryLabel: 'Concealed Settlement',
      description:
        'A hastily witnessed London parish note and signed commission receipt exposing how the Brighton runaway match was quietly bought rather than chosen for love.',
      forensicNote:
        'Ties Wickham’s blackmail leverage, Darcy’s hidden payments, and family desperation into one motive.',
      includedAsOptionalProp: true,
    },
  ],
  mysteryThemes: [
    {
      id: 'pp-theme-scandal',
      title: 'A Scandal Someone Wants to Conceal',
      description:
        'An unguarded elopement, past disgrace at Ramsgate, or whispered indebtedness threatens to ruin an entire household if exposed before morning.',
    },
    {
      id: 'pp-theme-missing-letter',
      title: 'A Missing Letter',
      description:
        'A crucial sheet of correspondence never reached its rightful reader—intercepted in town or hidden inside a writing-desk to distort the truth.',
    },
    {
      id: 'pp-theme-inheritance',
      title: 'A Disputed Inheritance or Financial Interest',
      description:
        'Entailed estates, thirty-thousand-pound dowries, and mounting gambling debts turn polite relatives and charming suitors into desperate adversaries.',
    },
    {
      id: 'pp-theme-rivalry',
      title: 'A Romantic Rivalry',
      description:
        'Jealousy beneath icy civility drives one guest to sabotage another’s prospects through withheld invitations, cold rumours, and poisoned introductions.',
    },
    {
      id: 'pp-theme-questionable-witness',
      title: 'A Witness Whose Reputation Makes Testimony Questionable',
      description:
        'One persuasive speaker wins every drawing room yet leaves unpaid debts behind, while a reckless witness blurs truth and gossip alike.',
    },
    {
      id: 'pp-theme-social-appearance',
      title: 'Impeccable Social Appearance Hiding a Darker Truth',
      description:
        'Behind immaculate bows, formal dinners, and proud family titles lies ruthless coercion, forged grievance, and silent score-settling.',
    },
  ],
  quizQuestions: [
    {
      id: 1,
      tier: 'level-1',
      prompt:
        'At the Meryton assembly ball, what unguarded insult did Mr Darcy make within Elizabeth Bennet’s hearing that shaped her distrust of him?',
      options: {
        A: 'He accused Longbourn of forging its estate title.',
        B: 'He refused to dance with her, calling her "fairly pretty, but not good-looking enough."',
        C: 'He openly mocked Mr Bingley’s decision to rent Netherfield Park.',
        D: 'He challenged George Wickham to leave Hertfordshire before midnight.',
      },
      correctOption: 'B',
    },
    {
      id: 2,
      tier: 'level-1',
      prompt:
        'Why would Longbourn pass away from Mrs Bennet and her five daughters after Mr Bennet’s death?',
      options: {
        A: 'It was mortgaged to Lady Catherine de Bourgh.',
        B: 'It was promised to Mr Wickham under the late Mr Darcy’s will.',
        C: 'It was entailed by law on the nearest male heir, Mr Collins.',
        D: 'It belonged only on lease to Sir William Lucas.',
      },
      correctOption: 'C',
    },
    {
      id: 3,
      tier: 'level-1',
      prompt:
        'What fabricated or half-true grievance did George Wickham first tell Elizabeth in Meryton to turn her against Mr Darcy?',
      options: {
        A: 'That Mr Darcy withheld a church living left to him by Darcy’s late father.',
        B: 'That Mr Darcy stole his army commission in Brighton.',
        C: 'That Mr Darcy intercepted a letter addressed to Jane Bennet.',
        D: 'That Mr Darcy refused to pay for Lydia’s wedding carriage.',
      },
      correctOption: 'A',
    },
    {
      id: 4,
      tier: 'level-1',
      prompt:
        'Where did Mr Darcy make his first, angrily rejected proposal of marriage to Elizabeth?',
      options: {
        A: 'In the gallery of Pemberley House.',
        B: 'On the ballroom terrace at Netherfield Park.',
        C: 'At Hunsford Parsonage in Kent, where Charlotte and Mr Collins lived.',
        D: 'In the library at Longbourn.',
      },
      correctOption: 'C',
    },
    {
      id: 5,
      tier: 'level-1',
      prompt:
        'From which seaside town did Lydia Bennet flee with Wickham, sparking a desperate family search in London?',
      options: {
        A: 'Ramsgate',
        B: 'Brighton',
        C: 'Lambton',
        D: 'Meryton',
      },
      correctOption: 'B',
    },
    {
      id: 6,
      tier: 'level-1',
      prompt:
        'Who secretly traced Lydia and Wickham in London, paid off Wickham’s debts, and arranged the marriage settlement?',
      options: {
        A: 'Mr Collins',
        B: 'Sir William Lucas',
        C: 'Mr Darcy',
        D: 'Colonel Forster',
      },
      correctOption: 'C',
    },
    {
      id: 7,
      tier: 'original',
      prompt:
        'In Mr Darcy’s two-part explanatory letter handed to Elizabeth the morning after Hunsford, what concealed event at Ramsgate exposed Wickham’s true motive?',
      options: {
        A: 'Wickham forged Mr Bingley’s signature on a London banker’s draft.',
        B: 'Wickham persuaded fifteen-year-old Georgiana Darcy to agree to elope for her £30,000 fortune.',
        C: 'Wickham bribed Mrs Reynolds to hide Pemberley’s estate ledgers.',
        D: 'Wickham challenged Colonel Fitzwilliam over Rosings Park.',
      },
      correctOption: 'B',
    },
    {
      id: 8,
      tier: 'original',
      prompt:
        'Through whose indiscreet slip did Elizabeth first discover that Mr Darcy had actually attended Lydia’s London wedding?',
      options: {
        A: 'Mrs Gardiner’s housekeeper at Pemberley.',
        B: 'A boastful postscript in Mr Collins’s letter.',
        C: 'Lydia Bennet accidentally letting Darcy’s name slip at breakfast before trying to hush herself.',
        D: 'Caroline Bingley confessing during a card game.',
      },
      correctOption: 'C',
    },
    {
      id: 9,
      tier: 'original',
      prompt:
        'Which London street address linked Mr and Mrs Gardiner’s household—and became the relay point for urgent letters concerning Jane and Lydia’s disappearance?',
      options: {
        A: 'Grosvenor Street',
        B: 'Gracechurch Street',
        C: 'Baker Street',
        D: 'Bond Street',
      },
      correctOption: 'B',
    },
    {
      id: 10,
      tier: 'original',
      prompt:
        'How did Caroline Bingley attempt to conceal Jane Bennet’s presence in London and chill her brother’s attachment?',
      options: {
        A: 'She sent a cold, delayed reply claiming they would stay in London all winter and hid Jane’s address from Bingley.',
        B: 'She forged a marriage notice between Jane and Mr Collins.',
        C: 'She bribed Longbourn’s footman to burn Mrs Bennet’s invitations.',
        D: 'She persuaded Lady Catherine to banish Jane from Hertfordshire.',
      },
      correctOption: 'A',
    },
    {
      id: 11,
      tier: 'original',
      prompt:
        'How did Lady Catherine de Bourgh’s unannounced confrontation with Elizabeth at Longbourn backfire on her own scheme?',
      options: {
        A: 'It revealed that Anne de Bourgh was already secretly wed.',
        B: 'By reporting Elizabeth’s refusal to promise against marrying Darcy, she unintentionally gave Darcy renewed hope.',
        C: 'Mr Bennet threatened to disinherit Mr Collins on the spot.',
        D: 'It drove Wickham to confess his forged promissory notes.',
      },
      correctOption: 'B',
    },
    {
      id: 12,
      tier: 'original',
      prompt:
        'At Pemberley, whose quiet testimony—alongside Darcy’s unexpectedly warm welcome to the Gardiners—first proved Elizabeth had misread Darcy’s true character?',
      options: {
        A: 'Mrs Reynolds, the longtime housekeeper, praising Darcy as the best master and kindest brother.',
        B: 'Lady Catherine’s steward inspecting the Derbyshire boundary gates.',
        C: 'Wickham’s former tutor confessing in the portrait gallery.',
        D: 'Miss Bingley loudly apologizing for her manners at Netherfield.',
      },
      correctOption: 'A',
    },
  ],
  approvedByHost: false,
};

export function createDefaultPrideContent(): PrideExpansionEditableContent {
  return JSON.parse(JSON.stringify(DEFAULT_PRIDE_EXPANSION_CONTENT)) as PrideExpansionEditableContent;
}
