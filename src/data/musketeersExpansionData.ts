import {
  MusketeersExpansionEditableContent,
  StoryVictimSlot,
} from '../types/archive';

export const MUSKETEERS_VICTIM_SLOTS: StoryVictimSlot[] = [
  {
    id: 'constance-bonacieux',
    label: 'Constance Bonacieux',
    roleNote:
      'Confidential seamstress to Queen Anne who handled royal diamond dispatches and vanished between palace corridors and the convent of Béthune.',
    ready: true,
  },
  {
    id: 'duke-of-buckingham',
    label: 'Duke of Buckingham',
    roleNote:
      'English statesman bound to Queen Anne by a secret rosewood casket of diamond studs—targeted by cross-Channel espionage before fleet embarkation.',
    ready: true,
  },
  {
    id: 'milady-de-winter',
    label: 'Milady de Winter',
    roleNote:
      'Titled spy bearing a concealed fleur-de-lis brand and three conflicting identities, holding deadly leverage over Cardinal and Crown alike.',
    ready: true,
  },
  {
    id: 'comte-de-rochefort',
    label: 'Comte de Rochefort',
    roleNote:
      'Cardinal Richelieu’s scarred courier who intercepted D’Artagnan’s letter at Meung and carried sealed orders along every road from Paris to La Rochelle.',
    ready: true,
  },
  {
    id: 'cardinal-richelieu',
    label: 'Cardinal Richelieu',
    roleNote:
      'Master architect of French statecraft whose spy network, midnight dispatches, and unsigned carte blanche warrants created enemies in both courts.',
    ready: true,
  },
  {
    id: 'athos',
    label: 'Athos',
    roleNote:
      'Nobleman-turned-Musketeer guarding an erased aristocratic title and a bitter secret marriage from Berry behind quiet reserve.',
    ready: true,
  },
];

export const DEFAULT_MUSKETEERS_EXPANSION_CONTENT: MusketeersExpansionEditableContent = {
  literaryIdentity:
    'Set in seventeenth-century France—across Paris’s narrow streets, the royal galleries of the Louvre and Palais-Cardinal, military lodgings, candlelit taverns like the Pomme-de-Pin and Parpaillot, country estates, and coastal roads to Calais and La Rochelle—Alexandre Dumas’s The Three Musketeers brings royal court espionage, fierce brotherhood, and deadly political intrigue into The Chaptered Archive.',
  mysteryStyle:
    'Sworn loyalty versus sudden betrayal, secret alliances between hostile courts, espionage, concealed identities and scarred pasts, political ambition, coded or intercepted correspondence, forged travel passes, and dangerous personal rivalries.',
  symbolLabel: 'Fleur-de-Lis Seal',
  cipherWord: 'LOYALTY',
  cipherReference: 'Chapter XXII — The Ballet of La Merlaison ("Twelve diamond studs numbered beneath the royal seal.")',
  clueCards: [
    {
      id: 'ttm-clue-1',
      title: 'Ambushed at the Jolly Miller Inn',
      referenceTopic: "D'Artagnan's arrival in Paris",
      text: 'Riding into France with fifteen crowns, a yellow pony, and a single sealed letter of introduction to Captain de Treville, a fiery young Gascon was mocked by a scarred nobleman at Meung—and woke after a cudgel blow to find his introductory letter stolen.',
      solvableHint:
        'Look for a young provincial swordsman whose stolen letter marked the opening move of a duel and court conspiracy.',
    },
    {
      id: 'ttm-clue-2',
      title: 'Three Appointments Behind the Carmes-Deschaux',
      referenceTopic: 'The three famous duels and formation of the friendship',
      text: 'Through sheer haste on his very first morning in Paris, one newcomer scheduled three separate duels at noon, one, and two o’clock—only for the Cardinal’s Guards to interrupt the first bout, uniting four blades under the cry "All for one, one for all!"',
      solvableHint:
        'Four swordsmen became inseparable allies only after opposing guards tried to arrest them behind a Paris monastery.',
    },
    {
      id: 'ttm-clue-3',
      title: 'Twelve Studs and a Royal Ball',
      referenceTopic: "The Queen's diamond studs",
      text: 'King Louis XIII ordered his Queen to wear all twelve diamond studs he had gifted her at the Ballet of La Merlaison—ignorant that two had been secretly snipped away in London while the royal courier raced across the Channel to replace them in time.',
      solvableHint:
        'Count carefully: ten matched diamonds returned in a casket, and a master jeweller forged two replacements overnight to save a Queen.',
    },
    {
      id: 'ttm-clue-4',
      title: 'The Rosewood Casket in the Louvre',
      referenceTopic: 'The secret relationship involving Queen Anne and Buckingham',
      text: 'Led through hidden gallery doors by a trusted royal seamstress, an English Duke risked treason in Paris to kneel before the French Queen—carrying home a rosewood casket holding the very diamond studs Cardinal Richelieu’s spies were paid to count.',
      solvableHint:
        'Follow an imprudent nocturnal meeting between a foreign minister and a queen watched by hostile palace eyes.',
    },
    {
      id: 'ttm-clue-5',
      title: 'A Blank Warrant Under Scarlet Robes',
      referenceTopic: "Richelieu's political schemes",
      text: 'Working behind the throne from the Palais-Cardinal, France’s First Minister countered English diplomacy with spies in every inn and a signed carte blanche reading only: "It is by my order and for the good of the State that the bearer has done what has been done."',
      solvableHint:
        'Beware a statesman who never leaves ink on the blade himself, preferring unsigned pardons and secret couriers.',
    },
    {
      id: 'ttm-clue-6',
      title: 'A Brand Beneath Velvet Lace',
      referenceTopic: "Milady's concealed past",
      text: 'Known to London nobility as Lady Clarick, to French couriers as Milady de Winter, and to a quiet Musketeer only by a vanished marriage in Berry, one lethal agent hid a scarred fleur-de-lis beneath her left-shoulder gown—marking her earlier crimes under the name Anne de Breuil.',
      solvableHint:
        'Three names belong to one dangerous woman whose concealed shoulder scar links a country priest, a count, and an executioner.',
    },
    {
      id: 'ttm-clue-7',
      title: 'Blood-Stained Order on the Calais Road',
      referenceTopic: 'The mission to England',
      text: 'To reach Dover before the Queen’s secret was ruined, four companions galloped down the Calais highway fighting relays of ambushes—until only the Gascon reached the port, armed with a signed pass stripped from a wounded adversary.',
      solvableHint:
        'Track a desperate Channel crossing where forged or captured travel papers decided who boarded the packet boat first.',
    },
    {
      id: 'ttm-clue-8',
      title: 'Council Under Cannon Fire at Saint-Gervais',
      referenceTopic: 'The siege of La Rochelle',
      text: 'Holding a battered stone bastion before La Rochelle for an hour under enemy fire simply so nobody could eavesdrop, three Musketeers and their friend plotted to rescue a captive woman at Béthune—even as poisoned Anjou wine and masked plots closed around her cell.',
      solvableHint:
        'Where better to share a deadly secret than an open ruined bastion during a siege, far from Richelieu’s listening walls?',
    },
  ],
  witnesses: [
    {
      id: 'dartagnan',
      name: "D'Artagnan",
      origin: 'The Three Musketeers',
      traits: 'Ambitious, courageous, impulsive, fiercely loyal to his three comrades and bound by personal honour.',
      loyaltyPerspective: 'Sworn Sword · Loyal to Friends Above Factions',
      statement:
        'When I rode out of Gascony with an empty purse and a stolen letter, I knew Paris rewarded quick blades—not naive hearts. Since that morning behind the Carmes-Deschaux, Athos, Porthos, and Aramis have guarded my back through every ambush from the Louvre to Calais.\nTell me straight who betrayed our safe-conduct pass or poisoned the wine, and I will ride before dawn to settle the reckoning—for whoever strikes one of my friends or touches Constance Bonacieux answers to all four of us.',
      secret:
        'Once posed in a dark garden chamber as the Comte de Wardes using intercepted billets to outmanoeuvre Milady, discovering the fleur-de-lis brand on her shoulder before fleeing with her sapphire ring.',
      questionA: 'How did you cross the Channel blockade when every French port was sealed?',
      answerA:
        'Only one of four men needs to reach the quay if the other three hold the road behind him! When my final rival fell wounded on the sand, I took the signed pass from his pocket and boarded the boat before Richelieu’s couriers could wire Dover.',
      questionB: 'Why do you suspect foul play inside this circle rather than open duel challenge?',
      answerB:
        'Because honest soldiers settle quarrels steel to steel in daylight. Intercepted notes, forged seals, and bottles of spiced wine left outside a door belong to palace spiders—not gentlemen of the King’s company.',
      investigativeSignificance:
        'Connects Meung, the Calais courier trail, Constance’s disappearance, and Milady’s hidden scar into one unbroken timeline.',
      characterGuide: [
        'Voice: passionate, impatient, bold, fiercely protective of comrades.',
        'Will leap to defend Queen Anne’s circle and Constance while distrusting Richelieu’s agents.',
        'Offers exact road timings between Paris, Calais, London, and La Rochelle.',
      ],
    },
    {
      id: 'athos',
      name: 'Athos',
      origin: 'The Three Musketeers',
      traits: 'Intelligent, reserved, deeply experienced, haunted by a concealed aristocratic past.',
      loyaltyPerspective: 'Haunted Nobleman · Discerning Judge of Concealed Pasts',
      statement:
        'In Paris men brag of names they bought yesterday; wiser men bury the titles they bore before tragedy ruined their house. Speak carefully around wine, signatures, and old family crests—for I have seen how a fair face and a forged lineage can drag an entire household to ruin.\nWatch not who raises his voice loudest in the tavern, but who refuses to let a cloak slip from a left shoulder, and who reads a blank sheet of state paper twice before burning it.',
      secret:
        'He is the Comte de la Fere, who once hanged his young bride after discovering the fleur-de-lis criminal brand on her shoulder—the same woman who survived as Milady de Winter.',
      questionA: 'You noticed the fleur-de-lis seal and the sapphire ring before anyone else—why?',
      answerA:
        'Because a ring engraved with my own family arms is not easily forgotten, even years after I gave up both estate and name. When the dead walk under a fresh title in England and Paris, silent vigilance becomes a duty.',
      questionB: 'What happened at the Red Dovecot inn when the Cardinal met Milady alone?',
      answerB:
        'Through a broken stove-pipe above their table, I heard terms struck in hushed whispers—a warrant written without a name, and a price placed on lives on both sides of the Channel. That parchment was no rumour; I held it in my own hand.',
      investigativeSignificance:
        'Unmasks Milady’s true history as Comtesse de la Fere and proves the existence of Richelieu’s carte blanche warrant.',
      characterGuide: [
        'Voice: measured, grave, laconic, quietly authoritative.',
        'Never volunteers his true title unless confronted directly with Berry or the sapphire ring.',
        'Exposes false identities, forged passes, and secret tavern bargains.',
      ],
    },
    {
      id: 'porthos',
      name: 'Porthos',
      origin: 'The Three Musketeers',
      traits: 'Flamboyant, proud, confident, fond of fine appearances, embroidered baldrics, and wealthy patrons.',
      loyaltyPerspective: 'Ostentatious Duelist · Keeper of Society Appearance & Tavern Rumours',
      statement:
        'A Musketeer of standing judges a conspiracy by the cut of its cloak and the weight of its purse! Half the gentlemen whispering in Paris corridors wear gold embroidery on the front of their baldrics and plain buff leather behind—and I promise you I notice every borrowed carriage and pawned jewel in the Rue Ferou.\nIf someone slid a forged pass past the guards or slipped out of a tavern before the bill was settled, tell my lackey Mousqueton—nothing moves near the Saint-Honoré gates without reaching my ears.',
      secret:
        'Financed his grand equipment through quiet gifts from Madame Coquenard, the elderly procureur’s wife, while pretending to host duchesses and dukes.',
      questionA: 'What did you observe around Paris inns and royal parades that others overlooked?',
      answerA:
        'Carriages without livery waiting after curfew, a lady’s diamond clasp missing two stones beneath her cape, and a rider sporting two different swords in the same afternoon! A man of fashion spots mismatched steel at fifty paces.',
      questionB: 'Why were you so certain one of our enemies held a spare forged travel warrant?',
      answerB:
        'Because only high ministers or reckless spies carry parchment crisp from Palais-Cardinal presses while claiming to travel on private family business. Look at the wax, my friend—common clerks do not seal luggage with scarlet drops!',
      investigativeSignificance:
        'Spotting discrepancies in livery, swords, jewels, and forged credentials exposes impostors hiding behind rank.',
      characterGuide: [
        'Voice: theatrical, boastful, jovial, proud of lineage and dress.',
        'Occasionally exaggerates his own court conquests while accidentally noticing acute physical details.',
        'Tracks tavern arrivals, carriage liveries, and mismatched weapons.',
      ],
    },
    {
      id: 'aramis',
      name: 'Aramis',
      origin: 'The Three Musketeers',
      traits: 'Educated, charming, deeply secretive, perpetually torn between Musketeer blades and ecclesiastical ambition.',
      loyaltyPerspective: 'Clerical Schemer · Bridge Between Court Intrigues & Coded Letters',
      statement:
        'Pray do not confuse quiet devotion with ignorance of statecraft. One learns far more in a Parisian drawing room—or at the grate of a Carmelite convent—by listening with folded hands than by shouting at tavern doors.\nEvery handkerchief dropped near the Palais-Royal carries an initial, every coded verse hides a rendezvous, and half the letters passing from Tours or Madrid carry meanings entirely different from the Latin prose on top.',
      secret:
        'Maintains clandestine correspondence with the exiled Duchesse de Chevreuse—Queen Anne’s closest confidante—and arranged Constance Bonacieux’s secret shelter inside the convent at Béthune.',
      questionA: 'How did coded messages travel between Queen Anne’s allies and Paris?',
      answerA:
        'Never by a minister’s official post. Short unsigned notes passed beneath embroidered handkerchiefs, through convent grates, or via trusted servants who never knew both halves of the cipher they carried.',
      questionB: 'Why did you insist on speaking in riddles even among your closest comrades?',
      answerB:
        'Because a man who keeps one foot in the Musketeers and the other near the Church survives only by guarding names. Ask who owned the monogrammed linen in Rue de Vaugirard, and you will see why silence saves heads.',
      investigativeSignificance:
        'Decodes double-meaning correspondence, convent movements, and secret links to the Duchesse de Chevreuse.',
      characterGuide: [
        'Voice: polished, diplomatic, veiled, slightly scholarly and teasing.',
        'Speaks smoothly about theology and poetry while steering players toward coded letters and convent refuge.',
        'Knows how royal confidantes bypassed Richelieu’s postal censors.',
      ],
    },
    {
      id: 'milady-de-winter',
      name: 'Milady de Winter',
      origin: 'The Three Musketeers',
      traits: 'Manipulative, brilliant, coldly dangerous, unsurpassed at disguise, seduction, and political deception.',
      loyaltyPerspective: 'Double Agent · Master of Concealed Identities & Deadly Precision',
      statement:
        'How tiresome it is when clumsy swordsmen mistake statecraft for common banditry. I serve the interests that protect France’s stability—and if fools leave unguarded caskets on velvet tables or trust pious promises in locked rooms, they have only their vanity to blame.\nYou accuse me of stolen diamonds, forged passes, and poisoned cups? Produce one witness who saw my signature, not merely a tale whispered by bitter ex-husbands and nervous seamstresses.',
      secret:
        'Clipped two of Queen Anne’s diamond studs from Buckingham at a London ball, manipulated John Felton in Portsmouth, and slipped poison into Constance Bonacieux’s Anjou wine at Béthune.',
      questionA: 'Why did Cardinal Richelieu entrust you with an unsigned carte blanche warrant?',
      answerA:
        'Because unlike noisy guardsmen, I accomplish delicate missions swiftly across borders without leaving embarrassing debates in Parliament. A minister requires an instrument—not a chorus.',
      questionB: 'How many names and passports have you travelled under between France and England?',
      answerB:
        'A woman travelling alone through hostile ports uses whatever surname opens the harbour gate. Clarick, de Winter, or a humble widow seeking refuge—what matters is not the ink on a pass, but who fears what I know.',
      investigativeSignificance:
        'Central nexus of espionage, diamond theft, poisoned wine, forged identity, and cross-Channel assassination.',
      characterGuide: [
        'Voice: silk-smooth, calculating, poised, dangerously serene.',
        'Never admits guilt directly; turns accusations back onto accusers’ motives and indiscretions.',
        'Directly implicated whenever diamonds, Portsmouth, Anjou wine, or shoulder brands appear.',
      ],
    },
    {
      id: 'constance-bonacieux',
      name: 'Constance Bonacieux',
      origin: 'The Three Musketeers',
      traits: 'Loyal, brave, resourceful, trusted inside Queen Anne’s private chambers and correspondence.',
      loyaltyPerspective: 'Palace Confidante · Devoted Guardian of the Queen’s Secrets',
      statement:
        'My husband thinks only of his rent books and the Cardinal’s silver, never dreaming what dangers pass through the Louvre side gates after midnight. I serve Her Majesty Queen Anne because no one else in Paris dared carry her word when traitors watched every staircase.\nI know which courier waited in the shadow of the Pont-Neuf, which envelope carried a false seal from Brussels, and why a certain noblewoman pretending to be my friend at the convent asked too many questions about D’Artagnan.',
      secret:
        'Personally escorted the Duke of Buckingham into the Louvre in disguise and entrusted Queen Anne’s urgent diamond plea to D’Artagnan after her own husband informed against her.',
      questionA: 'Who beside the Queen knew the rosewood casket held all twelve diamond studs?',
      answerA:
        'Only Her Majesty, the Duke of Buckingham, and myself—until spies near the Palais-Cardinal began watching my doorstep and bribing my husband to unlock drawers while I was away at the palace.',
      questionB: 'Why did you trust a stranger arriving at the convent of Béthune?',
      answerB:
        'She wore mourning silks, spoke of mutual grief, and claimed to shield me from the Cardinal’s men. By the time I heard horses racing down the courtyard road, my wine glass was already half-drained on the table.',
      investigativeSignificance:
        'Explains how palace secrets leaked from the Bonacieux house and ties together Louvre dispatches and Béthune.',
      characterGuide: [
        'Voice: earnest, alert, guarded yet fiercely loyal to Queen Anne and D’Artagnan.',
        'Reveals palace timings, husband’s betrayal, and the deceptive visitor at Béthune.',
        'Key witness for stolen royal correspondence and domestic espionage.',
      ],
    },
  ],
  secondarySuspects: [
    {
      id: 'ttm-sec-richelieu',
      name: 'Cardinal Richelieu',
      storySource: 'Palais-Cardinal & La Rochelle',
      roleSummary:
        'Brilliant, ruthless First Minister of France whose scarlet robes command spies, guards, and unsigned state warrants.',
      suspicionAngle:
        'Signed a blank carte blanche pardoning any act "for the good of the State" and sought to expose Queen Anne’s secret alliance with Buckingham.',
    },
    {
      id: 'ttm-sec-louis-xiii',
      name: 'King Louis XIII',
      storySource: 'The Louvre',
      roleSummary:
        'Suspicious, proud monarch torn between jealousy over his Queen’s loyalties and reluctant dependence on his Cardinal.',
      suspicionAngle:
        'Set the fatal diamond-stud trap at the Ballet of La Merlaison on Richelieu’s whispering counsel, pushing desperate courtiers to extreme measures.',
    },
    {
      id: 'ttm-sec-queen-anne',
      name: 'Queen Anne of Austria',
      storySource: 'The Louvre & Saint-Germain',
      roleSummary:
        'Spanish-born Queen of France trapped in an unfriendly court, reliant on secret couriers and her loyal seamstress Constance.',
      suspicionAngle:
        'Maintained illicit diplomatic ties with Brussels and gifted royal diamond studs to an English minister—secrets worth silencing anyone to hide.',
    },
    {
      id: 'ttm-sec-buckingham',
      name: 'Duke of Buckingham',
      storySource: 'London, Amiens & Portsmouth',
      roleSummary:
        'Dashing English statesman and Admiral driven by romantic devotion to Queen Anne and naval war over La Rochelle.',
      suspicionAngle:
        'Crossed into France in disguise carrying state secrets and the royal diamond casket before falling victim to court intrigue.',
    },
    {
      id: 'ttm-sec-rochefort',
      name: 'Comte de Rochefort',
      storySource: 'Meung & Paris Roads',
      roleSummary:
        'Scarred, silent, ever-present agent of the Cardinal who first struck D’Artagnan at Meung and carried secret warrants across France.',
      suspicionAngle:
        'Stole D’Artagnan’s introductory letter, oversaw abductions of palace couriers, and haunted every crossroads before crimes struck.',
    },
    {
      id: 'ttm-sec-planchet',
      name: 'Planchet',
      storySource: 'Rue des Fossoyeurs & Calais Road',
      roleSummary:
        'Clever Picard valet hired by D’Artagnan on the Pont de la Tournelle—Resourceful, observant, and quick with bribes or disguises.',
      suspicionAngle:
        'Carried coded messages across checkpoints from Paris to London and overheard unguarded tavern boasts other masters missed.',
    },
  ],
  evidenceProps: [
    {
      id: 'ttm-ev-1',
      title: 'Diamond-Studded Jewel or Missing Diamond Studs',
      categoryLabel: 'Royal Treasure Exhibit',
      description:
        'A blue velvet case fitted for twelve rose-cut diamond aglets—holding ten original stones and two mismatched recent replacements beside clipped silver wire.',
      forensicNote:
        'Exposes both the secret gift across the Channel and the hurried overnight forgery by a royal jeweller.',
      includedAsOptionalProp: true,
    },
    {
      id: 'ttm-ev-2',
      title: 'Coded or Intercepted Letter',
      categoryLabel: 'Clandestine Dispatch',
      description:
        'An unsigned sheet written in ambiguous Latin phrases and disguised court nicknames ("Marie Michon") tucked inside an embroidered handkerchief.',
      forensicNote:
        'Proves illicit political intelligence passed outside official royal channels between Paris, Tours, and Madrid.',
      includedAsOptionalProp: true,
    },
    {
      id: 'ttm-ev-3',
      title: 'A Royal Seal',
      categoryLabel: 'Sovereign Wax Impression',
      description:
        'A cracked crimson wax seal bearing three royal fleurs-de-lis pressed beside an unsigned ministerial line granting full immunity "for the good of the State."',
      forensicNote:
        'Distinguishes genuine Louvre authorization from Palais-Cardinal carte blanche espionage orders.',
      includedAsOptionalProp: true,
    },
    {
      id: 'ttm-ev-4',
      title: 'Concealed Identity or False Name',
      categoryLabel: 'Alias Dossier',
      description:
        'Travel registers and inn ledgers listing three surnames—Anne de Breuil, Charlotte Backson, and Lady Clarick—alongside a sapphire ring bearing the arms of La Fere.',
      forensicNote:
        'Unmasks a suspect operating under fabricated titles while masking a hidden criminal brand.',
      includedAsOptionalProp: true,
    },
    {
      id: 'ttm-ev-5',
      title: 'Sword with a Distinctive Mark',
      categoryLabel: 'Engraved Weapon',
      description:
        'A Toledo rapier nicked cleanly near the forte from a monastery courtyard clash, bearing an aristocratic hilt crest deliberately filed smooth.',
      forensicNote:
        'Matches a scarred blade to a nocturnal duel or roadside ambush a suspect swore never occurred.',
      includedAsOptionalProp: true,
    },
    {
      id: 'ttm-ev-6',
      title: 'Travel Document or Forged Pass',
      categoryLabel: 'Harbour Safe-Conduct',
      description:
        'A salt-stained port pass signed by Cardinal Richelieu for the Comte de Wardes, altered with damp ink to clear a lone rider across Calais before curfew.',
      forensicNote:
        'Proves how an agent or counter-agent breached guarded coastal checkpoints ahead of official arrest orders.',
      includedAsOptionalProp: true,
    },
    {
      id: 'ttm-ev-7',
      title: 'Evidence of a Secret Meeting',
      categoryLabel: 'Tavern & Convent Trace',
      description:
        'Charred wax drippings beside a stove-pipe flue at the Red Dovecot inn—and two untouched goblets of Anjou wine left beside a convent parlour gate.',
      forensicNote:
        'Confirms two antagonists met privately before an assassination or abduction plot was set in motion.',
      includedAsOptionalProp: true,
    },
    {
      id: 'ttm-ev-8',
      title: 'Document Connecting Opposing Characters',
      categoryLabel: 'Cross-Faction Link',
      description:
        'A torn receipt showing gold paid by Cardinal’s agents into the household of a supposed Royalist—or a Musketeer’s torn pardon later stamped by the very minister he fought.',
      forensicNote:
        'Breaks open rigid party loyalties by proving apparent enemies negotiated secretly behind closed doors.',
      includedAsOptionalProp: true,
    },
  ],
  mysteryThemes: [
    {
      id: 'ttm-theme-stolen-jewel',
      title: 'A Stolen or Substituted Royal Object',
      description:
        'A missing pair of royal diamond studs—or forged replacements slipped into a velvet casket—turns vanity at a court ball into treason and blackmail.',
    },
    {
      id: 'ttm-theme-intercepted-letter',
      title: 'A Secret Message Intercepted by the Wrong Person',
      description:
        'A stolen letter of introduction at Meung or a coded handkerchief note falls into a rival’s hands, exposing every secret meeting before dawn.',
    },
    {
      id: 'ttm-theme-betrayal-loyalty',
      title: 'A Betrayal Disguised as Loyalty',
      description:
        'A husband informs on his own wife for silver, or a mourning guest enters a convent as a friend while hiding poison behind gentle words.',
    },
    {
      id: 'ttm-theme-false-accusation',
      title: 'A False Accusation',
      description:
        'A planted seal, altered dark-room tryst, or forged pass frames an honourable sword while the true conspirator rides untouched toward port.',
    },
    {
      id: 'ttm-theme-political-conspiracy',
      title: 'A Political Conspiracy',
      description:
        'Unsigned carte blanche warrants, English fleet plots at La Rochelle, and secret ministerial orders place crown security above every human life.',
    },
    {
      id: 'ttm-theme-hidden-identity',
      title: 'A Character Whose Identity Is Not What It Seems',
      description:
        'Beneath polite titles, clerical ambition, or a silent Musketeer’s cloak hides an erased noble name, an old marriage, or a branded past.',
    },
  ],
  quizQuestions: [
    {
      id: 1,
      tier: 'level-1',
      prompt:
        'At the inn in Meung on D’Artagnan’s journey to Paris, what vital item was stolen from him while he lay stunned after confronting a scarred stranger?',
      options: {
        A: 'A silver seal belonging to King Louis XIII.',
        B: 'His father’s letter of introduction addressed to M. de Treville, captain of the Musketeers.',
        C: 'A velvet casket holding two missing diamond studs.',
        D: 'A coded map of the siege works at La Rochelle.',
      },
      correctOption: 'B',
    },
    {
      id: 2,
      tier: 'level-1',
      prompt:
        'What interrupted D’Artagnan’s three scheduled duels behind the Carmes-Deschaux and forged his lifelong bond with Athos, Porthos, and Aramis?',
      options: {
        A: 'A royal courier bringing news of the Duke of Buckingham’s landing.',
        B: 'The arrival of Cardinal Richelieu’s Guards attempting to arrest them for forbidden duelling.',
        C: 'Constance Bonacieux begging them to rescue Queen Anne from the Louvre.',
        D: 'Planchet galloping in with forged passes for Calais.',
      },
      correctOption: 'B',
    },
    {
      id: 3,
      tier: 'level-1',
      prompt:
        'Why did Queen Anne desperately need D’Artagnan to race to England before the Ballet of La Merlaison?',
      options: {
        A: 'She had secretly gifted twelve diamond studs to the Duke of Buckingham, and the King commanded her to wear them at the ball.',
        B: 'Cardinal Richelieu had stolen her royal seal and locked it inside Portsmouth harbour.',
        C: 'Aramis needed permission from London to enter a Carmelite convent.',
        D: 'Porthos had pawned the King’s ceremonial sword to a London merchant.',
      },
      correctOption: 'A',
    },
    {
      id: 4,
      tier: 'level-1',
      prompt:
        'How did Cardinal Richelieu’s agent sabotage Buckingham’s casket in London before D’Artagnan arrived to retrieve the diamonds?',
      options: {
        A: 'She burned the rosewood casket in the Thames ferry house.',
        B: 'She danced close to Buckingham and secretly clipped away two of the twelve diamond studs.',
        C: 'She forged King Louis XIII’s signature on an English peace treaty.',
        D: 'She bribed Planchet to deliver wooden beads instead of jewels.',
      },
      correctOption: 'B',
    },
    {
      id: 5,
      tier: 'level-1',
      prompt:
        'What hidden mark beneath Milady de Winter’s gown proved to both D’Artagnan and Athos that her noble title concealed a criminal past?',
      options: {
        A: 'An engraved silver locket hiding Richelieu’s scarlet cipher.',
        B: 'A branded fleur-de-lis seared into her left shoulder.',
        C: 'A duel scar shaped like crossed rapiers above her wrist.',
        D: 'A convent tattoo bearing the date of La Rochelle’s fall.',
      },
      correctOption: 'B',
    },
    {
      id: 6,
      tier: 'level-1',
      prompt:
        'Who secretly informed on his own wife Constance Bonacieux and unlocked drawers for the Cardinal’s spies in Rue des Fossoyeurs?',
      options: {
        A: 'Monsieur Bonacieux, her greedy landlord husband.',
        B: 'M. de Treville, captain of the King’s Musketeers.',
        C: 'Planchet, D’Artagnan’s Picard valet.',
        D: 'O’Reilly, the royal jeweller in London.',
      },
      correctOption: 'A',
    },
    {
      id: 7,
      tier: 'original',
      prompt:
        'During the race to Calais to save Queen Anne, how did D’Artagnan legally clear the guarded English port blockade after three Musketeers fell behind holding off ambushes?',
      options: {
        A: 'He used a blank pardon stolen from Athos’s cloak.',
        B: 'He seized the Comte de Wardes’s signed safe-conduct pass after wounding him in a duel near Boulogne.',
        C: 'He rowed across the Channel disguised as a Carmelite priest.',
        D: 'Constance Bonacieux sent him King Louis XIII’s personal signet ring.',
      },
      correctOption: 'B',
    },
    {
      id: 8,
      tier: 'original',
      prompt:
        'At the Red Dovecot tavern near La Rochelle, how did Athos learn the exact wording of Richelieu’s secret bargain with Milady de Winter?',
      options: {
        A: 'He bribed Rochefort’s groom to copy the Cardinal’s ledger.',
        B: 'He listened through a broken stove-pipe directly above their private table, then forced Milady to yield the blank carte blanche warrant.',
        C: 'He read a coded verse sewn into Aramis’s embroidered handkerchief.',
        D: 'He intercepted Buckingham’s dispatches carried ashore by Planchet.',
      },
      correctOption: 'B',
    },
    {
      id: 9,
      tier: 'original',
      prompt:
        'Which deceptive stratagem in a darkened Paris chamber turned Milady from cautious plotter into D’Artagnan’s mortal enemy?',
      options: {
        A: 'D’Artagnan impersonated her lover the Comte de Wardes in the dark using forged replies, then accidentally exposed the deception with a sapphire ring.',
        B: 'Porthos challenged Milady’s brother-in-law Lord de Winter to an unscheduled duel.',
        C: 'Aramis sent her forged church vows from the convent at Béthune.',
        D: 'Buckingham mailed her two counterfeit diamonds instead of silver.',
      },
      correctOption: 'A',
    },
    {
      id: 10,
      tier: 'original',
      prompt:
        'Why did the four companions hold breakfast and a secret council inside the ruined Bastion Saint-Gervais while under enemy fire at La Rochelle?',
      options: {
        A: 'Because no spy could approach within earshot across open cannon-swept ground while they planned how to rescue Constance and stop Milady.',
        B: 'Because Richelieu ordered them to guard the diamond casket beside the ramparts.',
        C: 'Because Comte de Rochefort had promised to surrender Queen Anne’s letters there.',
        D: 'Because the King demanded a formal duel before lifting the siege.',
      },
      correctOption: 'A',
    },
    {
      id: 11,
      tier: 'original',
      prompt:
        'Why did the exact wording of the carte blanche warrant—"for the good of the State"—prove politically lethal if left in the wrong hands?',
      options: {
        A: 'It automatically transferred crown estates to English admirals.',
        B: 'Because it named neither victim nor crime above Cardinal Richelieu’s genuine signature, granting immunity for any assassination—until Athos turned it back upon Milady.',
        C: 'It revealed Queen Anne’s handwritten confession to marrying Buckingham.',
        D: 'It ordered the immediate dissolution of M. de Treville’s Musketeers.',
      },
      correctOption: 'B',
    },
    {
      id: 12,
      tier: 'original',
      prompt:
        'In the final confrontation at Béthune and Armentières, what revealed that Milady had poisoned Constance Bonacieux despite seeming to be her compassionate ally?',
      options: {
        A: 'The abbess found Richelieu’s crimson seal hidden inside Constance’s prayer book.',
        B: 'Having won Constance’s trust at the convent as a fellow victim, Milady slipped poison into her Anjou wine glass moments before fleeing D’Artagnan’s rescue party.',
        C: 'Porthos caught Rochefort carrying poisoned vials across the convent wall.',
        D: 'Planchet traced a courier receipt signed by John Felton in Calais.',
      },
      correctOption: 'B',
    },
  ],
  approvedByHost: false,
};

export function createDefaultMusketeersContent(): MusketeersExpansionEditableContent {
  return JSON.parse(
    JSON.stringify(DEFAULT_MUSKETEERS_EXPANSION_CONTENT)
  ) as MusketeersExpansionEditableContent;
}
