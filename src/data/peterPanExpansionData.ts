import {
  PeterPanExpansionEditableContent,
  StoryVictimSlot,
} from '../types/archive';

export const PETER_PAN_VICTIM_SLOTS: StoryVictimSlot[] = [
  {
    id: 'captain-hook',
    label: 'Captain Hook',
    roleNote:
      'Commander of the Jolly Roger haunted by a ticking predator whose clock suddenly stopped—vanishing amid poison phials, forged voices, and "good form."',
    ready: true,
  },
  {
    id: 'wendy-darling',
    label: 'Wendy Darling',
    roleNote:
      'Keeper of the nursery window and underground tales who struck a bargain with time, targeted first by a falling arrow and later by jealousy on the island.',
    ready: true,
  },
  {
    id: 'tinker-bell',
    label: 'Tinker Bell',
    roleNote:
      'Fiercely possessive fairy guarding Peter’s medicine and boudoir behind a secret curtain—nearly extinguished when poison replaced a night-cup.',
    ready: true,
  },
  {
    id: 'peter-pan',
    label: 'Peter Pan',
    roleNote:
      'The boy who refused to grow up and forgot everyone he left behind—caught between his severed shadow, forged orders, and enemies on the lagoon.',
    ready: true,
  },
  {
    id: 'tiger-lily',
    label: 'Tiger Lily',
    roleNote:
      'Proud Piccaninny chieftainess bound to Marooners’ Rock at rising tide before a phantom voice mimicked Hook’s command in the mist.',
    ready: true,
  },
  {
    id: 'smee',
    label: 'Smee',
    roleNote:
      'Seemingly genial boatswain of the Jolly Roger with an innocent pair of spectacles and a darker memory of who changed the orders on Marooners’ Rock.',
    ready: true,
  },
];

export const DEFAULT_PETER_PAN_EXPANSION_CONTENT: PeterPanExpansionEditableContent = {
  literaryIdentity:
    'Spanning a Bloomsbury nursery whose high window refuses to stay latched, the subterranean hollow-tree rooms of the Lost Boys, the shimmering twilight of the Mermaids’ Lagoon, the dense Neverland forest, and the silent hull of the Jolly Roger anchored off Kidd’s Creek, J. M. Barrie’s Peter Pan and Wendy brings an enchanting yet deeply unsettling study of lost time and half-remembered truth into The Chaptered Archive.',
  mysteryStyle:
    'Unreliable and selective memories, severed or stolen identities, fierce jealousy disguised behind playfulness, stopped clocks and sliding years, forged voices in the fog, and the haunting boundary between what actually happened and what someone chose to believe.',
  symbolLabel: 'Second Star & Shadow',
  cipherWord: 'SHADOW',
  cipherReference:
    'Chapter II — The Shadow ("Mrs. Darling rolled up the shadow and put it carefully away in a drawer.")',
  clueCards: [
    {
      id: 'pp-clue-1',
      title: 'Skeleton Leaves Beneath the Nursery Window',
      referenceTopic: "Peter's arrival in the Darling nursery",
      text: 'Before Mrs Darling ever saw the strange boy face to face, she found crisp skeleton leaves scattered beside the nursery sill—leaves unlike any tree in England, left behind after a midnight visit when Nana barked and slammed the sash.',
      solvableHint:
        'Look for foreign autumn leaves inside a London bedroom that prove an intruder entered through an unbarred upper window.',
    },
    {
      id: 'pp-clue-2',
      title: 'Soap Cannot Mend What Thread Must Bind',
      referenceTopic: 'His missing shadow and Wendy sewing it back on',
      text: 'Trapped inside a nursery chest of drawers after Nana snapped the window shut, Peter’s severed shadow refused to stick with ordinary soap—until Wendy sewed it back to the soles of his feet and traded a kiss for an acorn button.',
      solvableHint:
        'A missing silhouette folded in a drawer links a clumsy attempted fix with soap to a careful needle and a thimble.',
    },
    {
      id: 'pp-clue-3',
      title: 'A Pinch Behind the Curtain & a Falling Bird',
      referenceTopic: "Tinker Bell's jealousy",
      text: 'No one else saw the darting ball of light pull Wendy’s hair or slip behind the curtain—yet when Wendy flew over the island, a tiny jealous voice convinced the Lost Boys that Peter himself had ordered the "great ugly Wendy bird" shot down.',
      solvableHint:
        'Beware a fiercely loyal companion who uses half-truths and jealousy to turn innocent followers into unwitting executioners.',
    },
    {
      id: 'pp-clue-4',
      title: 'Second to the Right, Straight On Till Morning',
      referenceTopic: 'The flight to Neverland',
      text: 'Carried aloft by happy thoughts and stolen pinches of fairy dust blown from Peter’s hand, the Darling children crossed a dark sea where days and nights blurred—so long in flight that Peter briefly forgot who they were mid-air.',
      solvableHint:
        'Examine how enchantment alters memory: even the guide who gave the star-coordinates could not hold every name in mind.',
    },
    {
      id: 'pp-clue-5',
      title: 'Seven Fitted Trees & a Mushroom Chimney',
      referenceTopic: 'The Lost Boys and their underground home',
      text: 'Beneath Neverland’s forest floor, six Lost Boys and their guests slipped down hollow tree trunks tailored tightly to their own girths—warming themselves beside a smoking mushroom chimney while Slightly secretly whittled his trunk to fit a growing waist.',
      solvableHint:
        'A concealed subterranean shelter whose entrances are measured to exact bodies betrays anyone who has grown or trespassed.',
    },
    {
      id: 'pp-clue-6',
      title: 'Two Voices in the Fog Off Marooners’ Rock',
      referenceTopic: "Tiger Lily's rescue",
      text: 'With the tide creeping up Marooners’ Rock to drown the captive Tiger Lily, a voice so indistinguishable from Captain Hook’s boomed through the dark lagoon that Smee and Starkey cut her cords—never guessing Peter stood unseen beside the boat.',
      solvableHint:
        'Verify every spoken order: on a mist-wrapped rock, an imitated voice reversed a pirate execution before dawn.',
    },
    {
      id: 'pp-clue-7',
      title: 'Good Form & Poison Aboard the Jolly Roger',
      referenceTopic: 'The pirate ship and Captain Hook',
      text: 'Anchored in silence off Kidd’s Creek, Captain Hook brooded over aristocratic etiquette and "good form" even while creeping down a hollow tree to pour a secret phial of green poison into Peter’s midnight medicine bowl.',
      solvableHint:
        'A theatrical villain obsessed with gentlemanly manners used stealth and five drops of poison instead of open steel.',
    },
    {
      id: 'pp-clue-8',
      title: 'Silence When the Tick Runs Down',
      referenceTopic: 'The Crocodile and its ticking',
      text: 'For years, Captain Hook fled whenever the swallowed alarm clock announced the crocodile’s approach across Neverland—until the evening its clockwork finally stopped ticking, letting the creature stalk him silently at last.',
      solvableHint:
        'A ticking warning kept danger predictable; the moment the clock stopped, no witness heard death coming.',
    },
    {
      id: 'pp-clue-9',
      title: 'An Unbarred Window & Forgotten Spring-Cleanings',
      referenceTopic: 'Wendy’s return home and the passage of years',
      text: 'Returning to find the nursery window still left open by Mrs Darling, Wendy slowly crossed into adulthood while Peter slipped back out of time—returning years later only to mistake her daughter Jane for the girl who had grown.',
      solvableHint:
        'Time moves steadily on one side of the window and freezes on the other, turning promises into faded, unreliable memories.',
    },
  ],
  witnesses: [
    {
      id: 'peter-pan',
      name: 'Peter Pan',
      origin: 'Peter Pan and Wendy',
      traits: 'Self-assured, adventurous, proud, fiercely forgetful, and startlingly careless with the hearts of others.',
      loyaltyPerspective: 'Timeless Runaway · Unreliable Chronicler of What He Forgot',
      statement:
        'Everyone in Neverland knows I never miss a fight, and I never look back once an adventure is finished. If a shadow got shut in a drawer, or if a clock stopped ticking off Kidd’s Creek, why ask me to remember every dull date on a calendar?\nI came back for spring-cleaning—only the faces in the nursery look strangely tall when the gaslight is turned up. If someone slipped poison into my bowl or tampered with my boys’ tree entrances, I’ll crow at dawn and settle it myself, provided I haven’t forgotten their name by morning.',
      secret:
        'Peter’s inability to remember past allies—even Tinker Bell and Captain Hook once their adventures pass—means his alibis blur years together, and he once impersonated Captain Hook’s own voice in the dark on Marooners’ Rock.',
      questionA: 'You mimicked Captain Hook’s voice on Marooners’ Rock—could someone have copied yours the same night?',
      answerA:
        'Nobody mimics me cleanly! Still, in the fog over the lagoon, Smee and Starkey cut Tiger Lily loose on my word alone. People hear whatever voice they fear most when the tide rises.',
      questionB: 'Why did you fail to recognize the nursery when you returned through the open window?',
      answerB:
        'Because I don’t keep clutter in my head like grown-ups do. One day looks much like another when you never grow old—though I swear someone barred or shifted those beds when I wasn’t looking.',
      investigativeSignificance:
        'Demonstrates how voice imitation, unrecorded nights, and total amnesia distort eyewitness timelines.',
      characterGuide: [
        'Voice: breezy, boastful, slightly detached, abrupt whenever emotion or age is mentioned.',
        'Sincere about daring deeds, yet genuinely forgets deaths, promises, and years elapsed.',
        'Exposes forged voices in the fog and missing nursery intervals.',
      ],
    },
    {
      id: 'wendy-darling',
      name: 'Wendy Darling',
      origin: 'Peter Pan and Wendy',
      traits: 'Thoughtful, observant, caring, practical, yet haunted by the real cost of Peter’s games.',
      loyaltyPerspective: 'Nursery Chronicler · Witness Caught Between Memory & Time',
      statement:
        'At first Neverland felt like a splendid bedtime story—until I saw how quickly make-believe bled into real knives, real poison, and children who could barely remember their own mothers’ names. I stitched Peter’s shadow back on with plain needle and thread in Bloomsbury, and I counted every night we stayed away.\nSomeone told me the nursery window would stay open forever, and someone else swore Tootles acted on Peter’s orders when the arrow fell. Watch who benefits when memories turn misty—for I remember exactly how the acorn button hung around my neck.',
      secret:
        'Wendy noticed Slightly secretly altering his hollow tree to hide that he was growing, and she kept the nursery truth even as Peter forgot her until she was an adult with a daughter named Jane.',
      questionA: 'What made you distrust the story told about the "Wendy bird" in the forest?',
      answerA:
        'Tootles would never have raised his bow unless a light darted ahead of him whispering Peter’s name. I felt Tink’s pinch behind the curtain back in London—her jealousy never stayed playful for long.',
      questionB: 'Did you notice anything altered around the underground trees or nursery clock before the crime?',
      answerB:
        'Yes. One clock stopped entirely after its spring ran down, and one of the hollow-tree trunks had been freshly whittled wider from inside—meaning someone expected to fit through who was no longer as small as before.',
      investigativeSignificance:
        'Anchors the real timeline between London and Neverland, tying physical clues (needlework, acorn button, whittled tree) to hidden motives.',
      characterGuide: [
        'Voice: composed, attentive, gently sorrowful, precise with domestic details.',
        'Notices discrepancies other witnesses gloss over as fairy-tale fancy.',
        'Connects nursery clues, Tinker Bell’s hostility, and the passage of years.',
      ],
    },
    {
      id: 'tinker-bell',
      name: 'Tinker Bell',
      origin: 'Peter Pan and Wendy',
      traits: 'Jealous, passionate, fiercely loyal to Peter, impulsive, and capable of lethal decisions.',
      loyaltyPerspective: 'Possessive Confidante · Protector Driven by Jealousy',
      statement:
        'You clumsy mortals buzz into our nursery, steal a boy’s shadow with needles and thimbles, and then act shocked when sparks fly! Everything I have ever done—behind the curtain, above the treetops, or beside the medicine bowl—was to keep Peter safe from outsiders who break his heart and grow old anyway.\nYes, I have a temper when an intruder tries to take my place. Yes, I know every hidden door in the Home Under the Ground. But ask yourselves who crawled down a hollow trunk with green poison in the dark—I nearly died drinking that cup myself!',
      secret:
        'Deliberately misled the Lost Boys into shooting Wendy out of the sky out of jealous rage, and hid Peter’s stolen nursery thimble-kiss inside her private curtained boudoir.',
      questionA: 'Why did you guide Tootles and the Lost Boys toward the sky when Wendy flew in?',
      answerA:
        'She was taking him away—stitching herself into his shadow as if she owned him! I told them Peter wanted the great ugly bird shot down, though I never meant the arrow to leave everyone blaming me forever.',
      questionB: 'How did you know the cup beside Peter’s bed held poison before anyone else tasted it?',
      answerB:
        'Because I guard Peter’s boudoir while the boys snore, and I heard the rustle of a pirate sleeve retreating up the fitted tree! If I hadn’t swallowed the draught first, Peter wouldn’t be crowing tonight.',
      investigativeSignificance:
        'Proves how passionate jealousy can trigger near-fatal "accidents" while also revealing who infiltrated the underground home.',
      characterGuide: [
        'Voice: sharp, defensive, fiery, unapologetically devoted to Peter.',
        'Admits jealousy only when pressed; insists every scheme was defensive.',
        'Knows nocturnal movements inside the underground trees and medicine-cup tampering.',
      ],
    },
    {
      id: 'captain-hook',
      name: 'Captain Hook',
      origin: 'Peter Pan and Wendy',
      traits: 'Theatrical, deeply intelligent, melancholic, vengeful, and obsessed with "good form."',
      loyaltyPerspective: 'Obsessed Adversary · Architect of Cold Etiquette & Poison',
      statement:
        'Do not demean me by comparing my quarterdeck to common cutthroats. I was bred at a great public school, and even off Kidd’s Creek I measure every adversary by one merciless standard: good form—or its detestable absence. What infuriates me about Pan is not merely this iron claw he fed to the lagoon; it is his effortless, insufferable cockiness.\nA gentleman knows when a pocket watch stops at half-past one and when a swallowed clock in the reeds falls silent. Tell me who altered the orders on Marooners’ Rock, and I will tell you why a silent crocodile is far more terrifying than one that ticks.',
      secret:
        'Tracked the Lost Boys’ underground home by dropping down Slightly’s widened tree trunk, and personally poured his secret five-drop green poison into Peter’s night medicine.',
      questionA: 'Why do you keep a watch beside your bunk when the sound of ticking fills you with dread?',
      answerA:
        'Because a man of discipline conquers his terror by staring at the dial. That watch stopped at half-past one—the exact hour my luck turned on the lagoon—yet someone wound or silenced the creature’s clock without warning me.',
      questionB: 'If you pride yourself on "good form," why stoop to sneaking poison into a sleeping boy’s bowl?',
      answerB:
        'Because Pan himself shattered every rule of fair combat when he imitated my own voice in the dark! When an enemy refuses to fight within time or honour, one leaves five green drops beside his pillow.',
      investigativeSignificance:
        'Links the stopped timepiece, Kidd’s Creek anchorages, and the poison phial to premeditated revenge.',
      characterGuide: [
        'Voice: aristocratic, brooding, theatrical, darkly ironic.',
        'Obsessed with manners, schoolboy honour, and the silence of the crocodile.',
        'Reveals exact pirate ship timings and poison preparation.',
      ],
    },
    {
      id: 'smee',
      name: 'Smee',
      origin: 'Peter Pan and Wendy',
      traits: 'Evasive yet affable, apparently harmless, devoted to Hook, yet suspiciously forgetful under questioning.',
      loyaltyPerspective: 'Genial Boatswain · Unreliable Messenger Behind Spectacles',
      statement:
        'Bless your hearts, I’m only poor Smee—sewing seams on my Singer machine down in the fo’c’sle and polishing my spectacles so I don’t trip over a rope. Folks like me because I don’t look like a pirate at all, though Captain Hook keeps me closer than any gentleman aboard the Jolly Roger.\nNow, about that night off Marooners’ Rock—I could have sworn I heard the Captain’s own voice shouting across the water to cut Tiger Lily’s ropes loose! If my memory’s a trifle foggy, well, a dark lagoon plays tricks on old eyes and ears alike.',
      secret:
        'Carries a notorious cutlass affectionately nicknamed "Johnny Corkscrew," and routinely alters or softens orders behind Hook’s back—including leaving children’s clues unlogged in the ship’s chartroom.',
      questionA: 'Who actually held the pirate chart of Kidd’s Creek and the Marooners’ Rock tide times?',
      answerA:
        'I keep the parchment folded inside my ditty-bag beside my needles, mostly so the crew doesn’t spill rum over the ink. If a red mark appeared beside the underground trees recently, someone borrowed it while I slept.',
      questionB: 'Why are your memories of the voices on Marooners’ Rock and the deck watch so inconsistent?',
      answerB:
        'When you serve a captain as fierce as Jas. Hook, you learn not to remember more than keeps your neck dry! One voice sounded just like his in the fog, and if I cut the prisoner free, well—nobody proved it wasn’t his own whim.',
      investigativeSignificance:
        'Exposes how a mild, friendly manner masks unreliable testimony, missing charts, and altered ship orders.',
      characterGuide: [
        'Voice: folksy, deferential, disarming, gently evasive.',
        'Downplays his own ruthlessness ("Johnny Corkscrew") while muddying alibis.',
        'Connects pirate charts, Marooners’ Rock orders, and deck timing gaps.',
      ],
    },
    {
      id: 'tiger-lily',
      name: 'Tiger Lily',
      origin: 'Peter Pan and Wendy',
      traits: 'Observant, proud, brave, resourceful, and fiercely loyal to those who proved their courage.',
      loyaltyPerspective: 'Lagoon Survivor · Keen Observer of Island Movements',
      statement:
        'At Marooners’ Rock I stared at the rising water without begging mercy from any pirate on the sea. When my bonds snapped in the dark, I did not mistake the trick: two different voices spoke across that rock, and one of them belonged to the boy who flew down from the mist.\nSince that night my braves have guarded the hollow trees above ground while others slept below. Do not tell me no stranger crossed the forest floor—we read broken twigs, fairy-light trails, and pirate boots long before your clocks stopped.',
      secret:
        'Watched Hook’s crew scout the underground tree entrances by lantern light and knows exactly which Lost Boy’s tree was carved wider from the inside.',
      questionA: 'What did your scouts observe around the underground home before the crime occurred?',
      answerA:
        'Bootprints heavy as iron near the mushroom chimney, and fresh wood shavings scattered around one hollow trunk—someone enlarged an entrance secretly, leaving the forest floor marked for anyone who bothered to look down.',
      questionB: 'How did you know the voice freeing you on Marooners’ Rock was not Captain Hook’s?',
      answerB:
        'A prisoner bound to wet stone listens closer than free sailors. Hook’s true voice carries iron bitterness; the voice in the boat carried glee—Peter’s glee, testing how easily enemies obey a mask.',
      investigativeSignificance:
        'Provides external forest surveillance confirming pirate trespass, whittled entrances, and voice deception on the lagoon.',
      characterGuide: [
        'Voice: calm, proud, concise, sharp-eyed.',
        'Distrusts both pirate trickery and Peter’s careless forgetfulness, yet honours debts.',
        'Verifies physical trails in the forest and the lagoon rescue.',
      ],
    },
  ],
  secondarySuspects: [
    {
      id: 'pp-sec-john',
      name: 'John Darling',
      storySource: 'Bloomsbury Nursery & The Jolly Roger',
      roleSummary:
        'Practical older brother in his top hat who insisted on keeping notes, strategy, and gentlemanly poise through Neverland.',
      suspicionAngle:
        'Fiercely protective of his sister and quick to challenge Hook’s crew—yet slowly began forgetting London’s faces until he doubted his own past.',
    },
    {
      id: 'pp-sec-michael',
      name: 'Michael Darling',
      storySource: 'Bloomsbury Nursery & Neverland',
      roleSummary:
        'Youngest Darling child who clung hardest to his nursery bed and first felt the terrifying drift of forgetting his real parents.',
      suspicionAngle:
        'Saw midnight visitors pass through the nursery window and carried fairy dust remnants long after returning home.',
    },
    {
      id: 'pp-sec-lost-boys',
      name: 'The Lost Boys',
      storySource: 'The Home Under the Ground',
      roleSummary:
        'Nibs, Slightly, Curly, and the Twins—boys who fell out of perambulators and lived beneath seven secret hollow trees.',
      suspicionAngle:
        'Obeyed Peter blindly without always knowing whose voice spoke to them, hiding secret slates, wooden weapons, and widened trunks underground.',
    },
    {
      id: 'pp-sec-nana',
      name: 'Nana',
      storySource: 'Number 14 Nursery',
      roleSummary:
        'Prim Newfoundland nursemaid who sensed danger before any human and snapped the window shut on Peter’s shadow.',
      suspicionAngle:
        'Chained in the yard on the night the children vanished—her barking and torn shadow-evidence proved Mr Darling locked away the wrong guardian.',
    },
    {
      id: 'pp-sec-mrs-darling',
      name: 'Mrs Darling',
      storySource: 'Number 14 Nursery',
      roleSummary:
        'Perceptive mother who tidied her children’s sleeping minds each night, discovered strange skeleton leaves, and kept the window unbarred.',
      suspicionAngle:
        'Rolled Peter’s severed shadow into a locked drawer and guarded the unspoken bargain that waited across years for a girl who grew up.',
    },
    {
      id: 'pp-sec-tootles',
      name: 'Tootles',
      storySource: 'Neverland Forest & Underground Home',
      roleSummary:
        'Unluckiest and most earnest of the Lost Boys, eternally arriving too late—except with his bow.',
      suspicionAngle:
        'Fired the arrow that struck Wendy straight out of the sky after trusting Tinker Bell’s forged "order" from Peter.',
    },
    {
      id: 'pp-sec-crocodile',
      name: 'The Crocodile',
      storySource: 'Neverland Waters & Kidd’s Creek',
      roleSummary:
        'Relentless beast that swallowed both Hook’s right hand and an alarm clock, stalking the Jolly Roger with quiet patience.',
      suspicionAngle:
        'When the clock inside it suddenly ran down and stopped ticking, silence itself became the deadliest trap on the island.',
    },
  ],
  evidenceProps: [
    {
      id: 'pp-ev-1',
      title: "Peter's Detached Shadow",
      categoryLabel: 'Nursery Silhouette Exhibit',
      description:
        'A crisp, cold silhouette folded neatly like dark silk inside a Bloomsbury drawer—showing faint soap stains where someone tried and failed to stick it back on.',
      forensicNote:
        'Proves Peter entered the nursery before the flight and links Wendy’s needlework directly to the intruder.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-2',
      title: 'Small Vial of Fairy Dust',
      categoryLabel: 'Luminous Trace Sample',
      description:
        'A stoppered crystal phial holding fine golden-silver powder scraped from a nursery curtain rail and a wooden bedpost.',
      forensicNote:
        'Traces who possessed flight-dust after midnight and reveals covert visits inside closed rooms.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-3',
      title: 'A Stopped Clock',
      categoryLabel: 'Silenced Timepiece',
      description:
        'A water-damaged brass alarm clock whose mainspring wound down completely—silent for the first time in years on Neverland.',
      forensicNote:
        'Marks the exact moment an approaching danger lost its warning tick, turning habit into ambush.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-4',
      title: 'Watch Associated with Captain Hook',
      categoryLabel: 'Cabin Chronometer',
      description:
        'An engraved gentleman’s pocket watch salvaged from the Jolly Roger cabin, frozen at half-past one beside a dried drop of green venom.',
      forensicNote:
        'Fixes Captain Hook’s cabin schedule and connects his obsession with "good form" to an exact hour.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-5',
      title: 'A Feather or Arrow',
      categoryLabel: 'Forest Projectile & Token',
      description:
        'A goose-feathered wooden arrow notched for a Lost Boy’s bow, recovered beside an acorn button threaded on a silver chain.',
      forensicNote:
        'Links Tootles’s misguided shot to Tinker Bell’s false command and explains why Wendy survived the fall.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-6',
      title: "A Pirate's Map",
      categoryLabel: 'Neverland Chart',
      description:
        'A salt-stained chart of Neverland marking Marooners’ Rock, the Mermaids’ Lagoon, Kidd’s Creek, and a fresh charcoal circle over the hollow trees.',
      forensicNote:
        'Shows how Hook’s crew navigated dark waterways and exposes who shared the underground coordinates.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-7',
      title: 'A Message from the Nursery',
      categoryLabel: 'Window & Leaf Fragment',
      description:
        'Three unfamiliar skeleton leaves pressed inside a brief nursery note left on the sill: "The window remains unbarred—do not forget your way home."',
      forensicNote:
        'Contrasts Mrs Darling’s open window promise against later claims that the nursery had been sealed.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-8',
      title: 'Object Hidden in the Underground Home',
      categoryLabel: 'Subterranean Relic',
      description:
        'A pocket-knife with fresh pale wood shavings from a hollowed tree trunk—found tucked behind a miniature curtain beside a medicine bowl.',
      forensicNote:
        'Proves someone secretly widened a fitted tree entrance to pass undetected into the Home Under the Ground.',
      includedAsOptionalProp: true,
    },
    {
      id: 'pp-ev-9',
      title: 'Evidence of Incomplete Memory',
      categoryLabel: 'Contradictory Ledger Note',
      description:
        'A half-erased school slate bearing two conflicting dates, crossed-out names of London parents, and a marginal note: "He swore he remembered yesterday."',
      forensicNote:
        'Demonstrates that one witness’s testimony cannot be trusted as fact because years and names were erased.',
      includedAsOptionalProp: true,
    },
  ],
  mysteryThemes: [
    {
      id: 'pp-theme-missing-shadow',
      title: 'A Missing Shadow',
      description:
        'An identity literally separated from its owner—locked inside a drawer or stitched onto the wrong shoes—leaves someone moving unseen at midnight.',
    },
    {
      id: 'pp-theme-disappearance-neverland',
      title: 'A Disappearance from Neverland',
      description:
        'Between the underground hollow trees, the lagoon, and the pirate brig off Kidd’s Creek, someone vanished without leaving footprints on the shore.',
    },
    {
      id: 'pp-theme-stopped-clock',
      title: 'A Stopped or Altered Clock',
      description:
        'Whether a pocket watch frozen at half-past one or a swallowed clock that ceased ticking, silence around time hides the true hour of the crime.',
    },
    {
      id: 'pp-theme-different-memory',
      title: 'A Witness Who Remembers Events Differently',
      description:
        'In a world where forgetting is effortless, conflicting accounts of a voice in the fog or an open window force investigators to test memory against physical evidence.',
    },
    {
      id: 'pp-theme-jealous-accident',
      title: 'A Jealous Act Disguised as an Accident',
      description:
        'A falling arrow or a misdirected warning looks like innocent play until fierce jealousy behind a curtain comes to light.',
    },
    {
      id: 'pp-theme-childhood-adulthood',
      title: 'A Secret Connected to Childhood vs Adulthood',
      description:
        'A whittled tree trunk, an unbarred nursery sash, or a girl who grew up too fast reveals a truth hidden across the divide between timelessness and age.',
    },
  ],
  quizQuestions: [
    {
      id: 1,
      tier: 'level-1',
      prompt:
        'What strange physical clue did Mrs Darling discover on the nursery floor before she ever caught sight of Peter Pan?',
      options: {
        A: 'A silver compass pointing toward Kidd’s Creek.',
        B: 'Crisp skeleton leaves unlike any tree growing in England, scattered near the window.',
        C: 'A torn pirate flag tucked behind Nana’s kennel.',
        D: 'A broken pocket watch frozen at half-past one.',
      },
      correctOption: 'B',
    },
    {
      id: 2,
      tier: 'level-1',
      prompt:
        'How did Peter Pan lose his shadow in the Darling nursery, and how was it finally restored to him?',
      options: {
        A: 'Nana snapped the window shut on it, Mrs Darling folded it in a drawer, and Wendy sewed it back on.',
        B: 'Captain Hook stole it off the roof and traded it for Wendy’s thimble.',
        C: 'Tinker Bell burned it inside the nursery fireplace to keep Wendy from flying.',
        D: 'Mr Darling locked it inside his office desk until spring-cleaning.',
      },
      correctOption: 'A',
    },
    {
      id: 3,
      tier: 'level-1',
      prompt:
        'What two things did the Darling children need before they could follow Peter Pan’s directions ("Second to the right, and straight on till morning")?',
      options: {
        A: 'A lantern from Nana and a pirate map from Kidd’s Creek.',
        B: 'Lovely wonderful thoughts and a pinch of fairy dust blown over them.',
        C: 'An acorn button and a promise never to speak of London again.',
        D: 'A cutlass from Smee and a key to the underground trees.',
      },
      correctOption: 'B',
    },
    {
      id: 4,
      tier: 'level-1',
      prompt:
        'Why did Tootles shoot an arrow at Wendy as she flew over Neverland?',
      options: {
        A: 'Captain Hook paid him in gold coins to guard the forest.',
        B: 'A jealous Tinker Bell tricked the Lost Boys into believing Peter ordered the "Wendy bird" shot down.',
        C: 'Wendy had stolen Peter’s dagger from the underground home.',
        D: 'The Lost Boys mistook her nightgown for the sail of the Jolly Roger.',
      },
      correctOption: 'B',
    },
    {
      id: 5,
      tier: 'level-1',
      prompt:
        'Why had Captain Hook lived in constant dread of the crocodile—and what happened when the clock it swallowed finally ran down?',
      options: {
        A: 'Its ticking had always warned Hook of its approach; once the clock stopped, it could stalk him silently.',
        B: 'The clock kept the crocodile trapped inside Marooners’ Rock until midnight.',
        C: 'Hook needed the clock’s hands to read the secret cipher of Neverland.',
        D: 'When the clock stopped, Hook believed Peter Pan had grown old and vanished.',
      },
      correctOption: 'A',
    },
    {
      id: 6,
      tier: 'level-1',
      prompt:
        'What saved Wendy’s life when Tootles’s arrow struck her over the island?',
      options: {
        A: 'Nana leaped from the rooftop to catch her.',
        B: 'The acorn button Peter had given her ("the kiss") hung over her heart and stopped the point.',
        C: 'Tiger Lily deflected the arrow with a paddle from the lagoon.',
        D: 'She woke up in the Darling nursery before the arrow landed.',
      },
      correctOption: 'B',
    },
    {
      id: 7,
      tier: 'original',
      prompt:
        'How did Peter Pan contrive to rescue Tiger Lily from Smee and Starkey on Marooners’ Rock without fighting them at first?',
      options: {
        A: 'He bribed Starkey with fairy dust from Tinker Bell’s boudoir.',
        B: 'Hiding in the mist beside their boat, he imitated Captain Hook’s voice so convincingly that the pirates cut her free themselves.',
        C: 'He wound up the crocodile’s clock to frighten the pirates into diving overboard.',
        D: 'He dug a tunnel beneath Marooners’ Rock from the Home Under the Ground.',
      },
      correctOption: 'B',
    },
    {
      id: 8,
      tier: 'original',
      prompt:
        'Why did Slightly secretly use a knife on his hollow tree trunk inside the Lost Boys’ underground home?',
      options: {
        A: 'To carve a map of Kidd’s Creek inside the bark.',
        B: 'Because each boy’s tree was fitted tightly to his body, and Slightly feared growing too big to pass through his own entrance.',
        C: 'To leave a secret doorway wide enough for Captain Hook’s iron claw.',
        D: 'To hide Tinker Bell’s medicine bowl behind the roots.',
      },
      correctOption: 'B',
    },
    {
      id: 9,
      tier: 'original',
      prompt:
        'When Captain Hook slipped down into the underground home to poison Peter’s medicine, who discovered the green draught and saved him?',
      options: {
        A: 'Wendy tasted the medicine before bedtime and threw it into the mushroom chimney.',
        B: 'Tinker Bell realized the cup was poisoned and drank it herself while Peter slept.',
        C: 'Smee knocked the bowl over while searching for his spectacles.',
        D: 'John Darling spotted Hook’s hook glinting in the tree shaft.',
      },
      correctOption: 'B',
    },
    {
      id: 10,
      tier: 'original',
      prompt:
        'What unsettled Wendy most about Peter’s memory during the flight back to London and in the years that followed?',
      options: {
        A: 'Peter remembered only Captain Hook’s birthday and forgot the crocodile.',
        B: 'Peter forgot people almost as soon as they left his sight—even forgetting Tinker Bell, Hook, and eventually Wendy herself until she had grown up.',
        C: 'Peter kept a detailed ledger of every nursery visit in Kensington Gardens.',
        D: 'Peter refused to cross water whenever the nursery clock chimed midnight.',
      },
      correctOption: 'B',
    },
    {
      id: 11,
      tier: 'original',
      prompt:
        'What final act of "bad form" drove Captain Hook over the edge aboard the Jolly Roger at the climax?',
      options: {
        A: 'Peter kicked him instead of using steel—forcing Hook to leap into the waiting jaws while horrified by the lack of "good form."',
        B: 'Smee handed Peter the key to the cabin watch.',
        C: 'Wendy barred the cabin porthole with a nursery curtain.',
        D: 'Tootles rang the ship’s bell twice before dawn.',
      },
      correctOption: 'A',
    },
    {
      id: 12,
      tier: 'original',
      prompt:
        'When Peter returned through the open nursery window years later expecting spring-cleaning, why did he step back in fear when Wendy turned up the light?',
      options: {
        A: 'He saw Captain Hook’s iron claw hanging above the hearth.',
        B: 'He saw that Wendy had grown into a married woman with a daughter named Jane sleeping in the bed—proving time had conquered the nursery.',
        C: 'Nana’s kennel had been bolted across the window frame.',
        D: 'The drawer holding his severed shadow had vanished.',
      },
      correctOption: 'B',
    },
  ],
  approvedByHost: false,
};

export function createDefaultPeterPanContent(): PeterPanExpansionEditableContent {
  return JSON.parse(
    JSON.stringify(DEFAULT_PETER_PAN_EXPANSION_CONTENT)
  ) as PeterPanExpansionEditableContent;
}
