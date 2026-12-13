import {
  ArchiveProgressState,
  Chapter4CodeConfig,
  Chapter4SymbolId,
  EvidenceItem,
  HostStorySetupState,
  LiteraryStoryId,
  ProposedCustomMystery,
  UnknownWorkSymbol,
  WitnessProfile,
} from '../types/archive';
import { ChapterInvestigationBrief, CHAPTER_BRIEFS } from './archiveContent';
import {
  ArchivistChapterHostStep,
  ArchivistChronologyPhase,
  ArchivistEvidenceDossier,
  ArchivistRedHerring,
  ArchivistWitnessDossier,
  Chapter2HostWitnessData,
} from './hostKey';
import { getStoryCatalogEntry } from './storyExpansionCatalog';
import { getTableInvestigatorRoster } from '../utils/investigatorImmersion';

export interface StoryWorldLore {
  storyId: LiteraryStoryId;
  title: string;
  chamberName: string;
  sensoryDetail: string;
  dangerSignature: string;
  clockTie: string;
  fallbackAntagonist: string;
}

export const STORY_WORLD_LORE: Record<LiteraryStoryId, StoryWorldLore> = {
  'alice-in-wonderland': {
    storyId: 'alice-in-wonderland',
    title: "Alice's Adventures in Wonderland",
    chamberName: 'the Six-O’Clock Tea Annex & Yew Passage',
    sensoryDetail: 'stopped pocket watches, clinking porcelain, and a painted rose arch beside a locked miniature corridor',
    dangerSignature: 'tyrannical royal wrath ("Off with her head!") and potions that change outward form without curing mortal wounds',
    clockTie: 'Time is perpetually out of joint—racing against a herald’s pocket-watch or frozen forever at tea-time.',
    fallbackAntagonist: 'The Queen of Hearts',
  },
  'the-great-gatsby': {
    storyId: 'the-great-gatsby',
    title: 'The Great Gatsby',
    chamberName: 'the Velvet-Curtained Private Library',
    sensoryDetail: 'brass reading lamps, spilled ink beside a leather blotter, and the distant green harbour glow beyond tall French doors',
    dangerSignature: 'reckless wealth, gilded self-deception, and a past someone tries to erase behind closed doors',
    clockTie: 'An old mantelpiece clock tilts and nearly shatters when someone reaches back into a moment already gone.',
    fallbackAntagonist: 'Tom Buchanan’s hired enforcer',
  },
  'romeo-and-juliet': {
    storyId: 'romeo-and-juliet',
    title: 'Romeo and Juliet',
    chamberName: 'the Moonlit Yew Gate & Stone Bench Courtyard',
    sensoryDetail: 'cooling wax seals, damp rosemary beside a stone garden bench, and hushed footsteps near an apothecary threshold',
    dangerSignature: 'ancestral feuds, delayed warnings, and slender phials mistaken between sleep and genuine death',
    clockTie: 'Forty-two measured hours and a courier detained by minutes decide whether help arrives before finality.',
    fallbackAntagonist: 'Tybalt’s surviving faction',
  },
  frankenstein: {
    storyId: 'frankenstein',
    title: 'Frankenstein',
    chamberName: 'the Cold Stone Archway & Laboratory Hearth',
    sensoryDetail: 'moonlit stone, scorched journal margins, and the sharp tang of bitter herbs and storm-charged ozone',
    dangerSignature: 'forbidden experiments, burned manuscripts, and the irreversible price of tampering with life and death',
    clockTie: 'A single midnight act leaves years of pursuit and unshakeable consequences across the cold.',
    fallbackAntagonist: 'Victor Frankenstein’s concealed double',
  },
  'sherlock-holmes': {
    storyId: 'sherlock-holmes',
    title: 'Sherlock Holmes',
    chamberName: 'the Fog-Bound Parlour & 221B Desk Study',
    sensoryDetail: 'damp gravel boot-impressions, violet typewritten ribbon marks, candle smoke, and a scratched pocket-watch keyhole',
    dangerSignature: 'false alibis engineered down to the minute, secret disguises, and blackmail buried beneath respectable appearances',
    clockTie: 'Every carriage arrival, train stub, and tampered watch hand anchors the case to an exact contested minute.',
    fallbackAntagonist: 'James Windibank & John Turner’s confederate',
  },
  'pride-and-prejudice': {
    storyId: 'pride-and-prejudice',
    title: 'Pride and Prejudice',
    chamberName: 'the Candlelit Regency Drawing Room & Writing Desk',
    sensoryDetail: 'gilt-edged ultimatums, folded Meryton debt ledgers, crossed-out dance cards, and misdirected Gracechurch Street seals',
    dangerSignature: 'crushing gambling debts, dynastic threats over inheritance, and polite drawing-room smiles hiding quiet coercion',
    clockTie: 'Hasty pride judges in a single evening, while delayed letters and shifting seasons slowly unearth the truth.',
    fallbackAntagonist: 'Caroline Bingley’s London agent',
  },
  'the-three-musketeers': {
    storyId: 'the-three-musketeers',
    title: 'The Three Musketeers',
    chamberName: 'the Cardinal’s Corridor, Red Dovecot Flue & Convent Parlour',
    sensoryDetail: 'scarlet wax sealing unsigned warrants, Anjou wine goblets, salt-stained Calais passes, and a missing pair of diamond studs',
    dangerSignature: 'cross-Channel espionage, double identities, poisoned wine offered in mourning silks, and silent betrayals for silver',
    clockTie: 'Royal bells at the Ballet of La Merlaison turn every mile between Paris, Calais, and Béthune into a desperate race.',
    fallbackAntagonist: 'Milady de Winter',
  },
  'peter-pan': {
    storyId: 'peter-pan',
    title: 'Peter Pan and Wendy',
    chamberName: 'the Unbarred Nursery Sash & Lagoon Mist Annex',
    sensoryDetail: 'skeleton autumn leaves on a London sill, luminous fairy dust, a whittled tree shaft, and a water-stopped 1:30 chronometer',
    dangerSignature: 'forged voices in dark fog, fierce jealousy behind a curtain, green cabin venom, and memories bent out of time',
    clockTie: 'One side of the window ages steadily while the other freezes until a swallowed alarm clock suddenly stops ticking.',
    fallbackAntagonist: 'Captain Hook',
  },
};

export interface VictimCanonBlueprint {
  storyId: LiteraryStoryId;
  victimId: string;
  victimName: string;
  culpritName: string;
  culpritTitle: string;
  alternateExternalCulprit: string;
  weaponOrMethod: string;
  whyTargeted: string;
  whatVictimWasDoing: string;
  accidentalOrIntentional: string;
  postCrimeTwist: string;
  crucialConfusion: string;
}

export const VICTIM_CANON_MAP: Record<string, VictimCanonBlueprint> = {
  // SHERLOCK HOLMES
  'irene-adler': {
    storyId: 'sherlock-holmes',
    victimId: 'irene-adler',
    victimName: 'Irene Adler',
    culpritName: 'The King of Bohemia’s Hired Enforcer',
    culpritTitle: 'Masked Royal Agent of Prague',
    alternateExternalCulprit: 'A silenced blackmail courier from Prague',
    weaponOrMethod: 'struck swiftly with a weighted steel cane after forcing the gallery cabinet to seize the original photograph',
    whyTargeted:
      'She held the genuine cabinet portrait proving the royal scandal and had already swapped a blank decoy into the velvet frame to outwit both Baker Street and Prague.',
    whatVictimWasDoing:
      'Preparing to lock away the true photograph and leave a farewell counter-letter exposing her pursuers’ break-in.',
    accidentalOrIntentional: 'Intentional ambush designed to recover the portrait and silence her permanently.',
    postCrimeTwist:
      'Real crimson stains by the wainscot proved genuine injury and death, though the pursuer panicked upon prising open the frame and finding only her decoy blank.',
    crucialConfusion:
      'Guests initially suspect Sherlock Holmes or disguise-staging because Irene swapped the photograph earlier, masking a very real lethal attack.',
  },
  'mary-sutherland': {
    storyId: 'sherlock-holmes',
    victimId: 'mary-sutherland',
    victimName: 'Mary Sutherland',
    culpritName: 'James Windibank',
    culpritTitle: 'Mary’s Calculating Stepfather ("Hosmer Angel")',
    alternateExternalCulprit: 'Her household annuity guardian',
    weaponOrMethod: 'a silent sedative-laced draught disguised beside a typewritten farewell note with the signature slurred "e" and bent "r"',
    whyTargeted:
      'Mary had finally caught sight of the hesitant gait beneath tinted spectacles and confronted the man impersonating her vanished bridegroom to keep her annuity inside his house.',
    whatVictimWasDoing:
      'Tracing the fluttering typewritten sheet dropped on the Archive landing back to its matching mechanical defects.',
    accidentalOrIntentional: 'Premeditated silencing to bury the Hosmer Angel impersonation before Baker Street saw the letters.',
    postCrimeTwist:
      'She collapsed clutching the ribboned correspondence—leaving the slurred typewriter impression and stopped watch as silent witnesses to domestic fraud.',
    crucialConfusion:
      'Because Hosmer Angel supposedly vanished from a hansom cab, witnesses first treat it as a romantic runaway mystery instead of calculated family greed.',
  },
  'helen-stoner': {
    storyId: 'sherlock-holmes',
    victimId: 'helen-stoner',
    victimName: 'Helen Stoner',
    culpritName: 'Dr Grimesby Roylott’s Estate Confederate',
    culpritTitle: 'Keeper of the Bolted Adjoining Room',
    alternateExternalCulprit: 'Her ruthless estate guardian’s agent',
    weaponOrMethod: 'a concealed lethal mechanism introduced through the ventilator shaft beside the dummy bell-cord while the oak door stayed bolted inside',
    whyTargeted:
      'Helen discovered the hidden ventilator aperture and bolted bedstead tying her sister’s fatal night directly to the inheritance stipulations in the estate will.',
    whatVictimWasDoing:
      'Warning the Archive about the low metallic clang and faint whistle above the wainscot before the corridor latch clicked shut.',
    accidentalOrIntentional: 'Calculated locked-room murder engineered to mimic fever or nightmare behind a bolted door.',
    postCrimeTwist:
      'Though the room seemed sealed from within, architectural evidence—dummy cord, bolted bed, and ventilator path—shattered the locked-room alibi.',
    crucialConfusion:
      'Investigators waste time testing the main latch while missing the ventilator and dummy fixture connecting the rooms above eye level.',
  },
  'dr-john-watson': {
    storyId: 'sherlock-holmes',
    victimId: 'dr-john-watson',
    victimName: 'Dr John Watson',
    culpritName: 'John Turner’s Accomplice',
    culpritTitle: 'Guardian of the Ballarat Blackmail Secret',
    alternateExternalCulprit: 'A desperate colonial conspirator',
    weaponOrMethod: 'struck from behind beside the hearth while examining a tampered pocket-watch, with the culprit resetting the hands backward to fabricate a false timeline',
    whyTargeted:
      'As a former army surgeon, Watson had just realized the hearth cinder, ink drying rate, and body warmth disproved the 10:14 alibi written into the police ledger.',
    whatVictimWasDoing:
      'Recording rapid medical shorthand in his pocketbook naming who lingered near the sideboard and who held the limping heel-print.',
    accidentalOrIntentional: 'Intentional strike triggered the instant Watson spotted the medical discrepancy in the staged timeline.',
    postCrimeTwist:
      'Even in death, Watson’s untouched shorthand notes and the cool cinder proved someone wound the pocket-watch back to frame an innocent caller.',
    crucialConfusion:
      'Everyone reads the stopped 10:14 watch as proof of when the crime occurred, forgetting Watson’s rule that metal hands can be moved while body warmth cannot.',
  },
  'inspector-lestrade': {
    storyId: 'sherlock-holmes',
    victimId: 'inspector-lestrade',
    victimName: 'Inspector Lestrade',
    culpritName: 'John Turner',
    culpritTitle: 'Frail Estate Owner with the Limping Right Heel',
    alternateExternalCulprit: 'The true estate blackmailer',
    weaponOrMethod: 'silenced near the garden gate after confronting the rehearsed alibi witness, struck down by the true owner of the longer, right-limping boot cast',
    whyTargeted:
      'Lestrade finally realized his "convenient" arrest of the wrong man didn’t match the plaster boot measurement or the stopped 9:50 fog-bell.',
    whatVictimWasDoing:
      'Comparing the longer plaster cast tucked quietly in his Scotland Yard file against the rehearsed alibi’s exact clock timings.',
    accidentalOrIntentional: 'Deliberate silencing to stop Lestrade from reopening the warrant before the night steamer sailed.',
    postCrimeTwist:
      'The missing sergeant’s measurement slip and muddy heel trace proved Lestrade died only because he chose truth over saving face at the last hour.',
    crucialConfusion:
      'Because Lestrade mocked Holmes earlier, witnesses dismiss the case as sloppy police pride rather than spotting the forged alibi.',
  },
  'sherlock-holmes': {
    storyId: 'sherlock-holmes',
    victimId: 'sherlock-holmes',
    victimName: 'Sherlock Holmes',
    culpritName: 'The Shadow Syndicate Led by the King’s & Windibank’s Allies',
    culpritTitle: 'Coalition of Exposed Conspirators',
    alternateExternalCulprit: 'An adversary caught by the bent "r" and slurred "e" cipher',
    weaponOrMethod: 'ambushed beside the smeared desk blotter after tearing free a typewritten slip bearing the slurred "e" defect and five-symbol chalk warning',
    whyTargeted:
      'Holmes had isolated the bent crossbar defect matching three separate blackmail notes and refused to lock away the wrong decoy suspect.',
    whatVictimWasDoing:
      'Cross-referencing ink-drying times, watch keyhole scratches, and the boot heel cuts across tonight’s four shelves.',
    accidentalOrIntentional: 'Calculated strike designed to recover the torn typewritten slip before morning.',
    postCrimeTwist:
      'His wiped desk blotter, tacky ink, and chalk marks forced the six witnesses themselves to finish the chain of deduction he had already begun.',
    crucialConfusion:
      'Because Holmes was notoriously secretive, half the room insists he staged a disappearing ruse even as physical forensic traces confirm true tragedy.',
  },

  // PRIDE AND PREJUDICE
  'george-wickham': {
    storyId: 'pride-and-prejudice',
    victimId: 'george-wickham',
    victimName: 'George Wickham',
    culpritName: 'Mr Collins’s Patronage Enforcer & Unpaid Meryton Creditors’ Agent',
    culpritTitle: 'Secret Enforcer of Concealed Household Debts',
    alternateExternalCulprit: 'An enraged Brighton & London creditor',
    weaponOrMethod: 'cornered after midnight beside a packet of unpaid Meryton promissory notes and silenced with a fatal thrust disguised as a duel gone wrong',
    whyTargeted:
      'Cornered by gambling losses in Brighton and Meryton, Wickham threatened to drag both Ramsgate secrets and a fresh London blackmail demand into the open before dawn.',
    whatVictimWasDoing:
      'Trying to barter sealed IOUs and half-burnt family correspondence for one final hush-money payout.',
    accidentalOrIntentional: 'Intentional silencing triggered when blackmail collided with aristocratic pride and ruined credit.',
    postCrimeTwist:
      'Though Darcy had privately settled earlier bills in London, fresh Brighton IOUs proved someone far more ruthless decided Wickham’s silence was cheaper than another buyout.',
    crucialConfusion:
      'Because everyone knows Wickham’s charm was false and Darcy despised him, surface suspicion points squarely at Darcy’s silent movements in London.',
  },
  'lady-catherine-de-bourgh': {
    storyId: 'pride-and-prejudice',
    victimId: 'lady-catherine-de-bourgh',
    victimName: 'Lady Catherine de Bourgh',
    culpritName: 'George Wickham (acting alongside a disgruntled family dependent)',
    culpritTitle: 'Desperate Fortune-Hunter',
    alternateExternalCulprit: 'Someone ruined by Rosings Park’s ruthless ultimatums',
    weaponOrMethod: 'struck beside the writing desk immediately after sealing a gilt-edged ultimatum threatening disinheritance and social ruin',
    whyTargeted:
      'Her late-night unannounced journey threatened to expose a forged marriage ledger and strip away every penny of hush-money keeping Wickham’s debts afloat.',
    whatVictimWasDoing:
      'Drafting blistering demands to force compliance across two estates before returning to Rosings before daylight.',
    accidentalOrIntentional: 'Intentional attack born of desperation after her ultimatum backed a cornered debtor against a wall.',
    postCrimeTwist:
      'Her own threatening correspondence remained crisp on the desk, proving her late-night trip sparked a fatal retaliation she never saw coming.',
    crucialConfusion:
      'Because Elizabeth and Darcy openly defied her pride, everyone suspects insulted dignity in the drawing room rather than raw financial panic.',
  },
  'caroline-bingley': {
    storyId: 'pride-and-prejudice',
    victimId: 'caroline-bingley',
    victimName: 'Caroline Bingley',
    culpritName: 'George Wickham’s Desperate Accomplice',
    culpritTitle: 'Conspirator Fearful of Exposed Intercepted Post',
    alternateExternalCulprit: 'Someone whose social intrigue Caroline threatened to betray',
    weaponOrMethod: 'silenced behind a closed London study door while clutching an intercepted Gracechurch Street letter whose damaging postscript had been torn off',
    whyTargeted:
      'Caroline held both misdirected London correspondence and damning knowledge of who profited from the Brighton scandal—and tried to bargain for Darcy’s favour using them.',
    whatVictimWasDoing:
      'Sorting stolen letters from Netherfield and Grosvenor Street while preparing to blackmail a rival out of society.',
    accidentalOrIntentional: 'Intentional strike to prevent the torn second half of her correspondence from reaching Elizabeth or Darcy.',
    postCrimeTwist:
      'The missing torn postscript and delayed postal stamps proved letters—not polite insults—held the real lethal motive.',
    crucialConfusion:
      'Everyone writes off her disappearance as romantic jealousy over Mr Darcy, overlooking the intercepted postal evidence in her writing desk.',
  },
  'mr-darcy': {
    storyId: 'pride-and-prejudice',
    victimId: 'mr-darcy',
    victimName: 'Mr Darcy',
    culpritName: 'George Wickham',
    culpritTitle: 'Embittered Adversary from Derbyshire & Brighton',
    alternateExternalCulprit: 'George Wickham’s hired accomplice',
    weaponOrMethod: 'ambushed in the quiet gallery right after uncovering the forged Brighton commission ledger and Ramsgate blackmail demand',
    whyTargeted:
      'Darcy possessed the only surviving proof of Wickham’s attempted elopement with fifteen-year-old Georgiana Darcy and refused one last secret payment.',
    whatVictimWasDoing:
      'Drafting a candid two-part letter of truth so innocent households would no longer be deceived by charming falsehoods.',
    accidentalOrIntentional: 'Premeditated murder driven by old resentment, gambling ruin, and fear of total exposure.',
    postCrimeTwist:
      'Lydia’s unguarded slip about Darcy’s secret presence in London turned polite society upside down—revealing that the proudest man in the room had actually been defending everyone else in silence.',
    crucialConfusion:
      'Darcy’s icy reserve and secret London trips make witnesses assume he guarded guilty schemes rather than silent generosity.',
  },
  'elizabeth-bennet': {
    storyId: 'pride-and-prejudice',
    victimId: 'elizabeth-bennet',
    victimName: 'Elizabeth Bennet',
    culpritName: 'Caroline Bingley & George Wickham’s Collusion',
    culpritTitle: 'Allied Saboteurs of Letters & Reputation',
    alternateExternalCulprit: 'A threatened schemer exposed by Elizabeth’s sharp eye',
    weaponOrMethod: 'struck beside the drawing-room screen moments after spotting the matching postmark and altered ink tying two conflicting letters together',
    whyTargeted:
      'Elizabeth compared Jane’s cold Grosvenor Street replies with Lydia’s indiscreet London boast and uncovered both suppressed correspondence and Wickham’s hidden payoff.',
    whatVictimWasDoing:
      'Piecing together torn postscripts, dance-card margins, and Gracechurch Street dispatch dates before waking the household.',
    accidentalOrIntentional: 'Intentional ambush meant to silence the one observer sharp enough to read past polite bows.',
    postCrimeTwist:
      'Her own annotated correspondence slip survived behind the blotting pad—guiding the table to the very contradictions she died trying to expose.',
    crucialConfusion:
      'Overheard drawing-room irony makes witnesses misread who Elizabeth argued with last, hiding the cold postal conspiracy.',
  },
  'lydia-bennet': {
    storyId: 'pride-and-prejudice',
    victimId: 'lydia-bennet',
    victimName: 'Lydia Bennet',
    culpritName: 'George Wickham',
    culpritTitle: 'Her Debt-Ridden & Ruthless Husband',
    alternateExternalCulprit: 'A blackmailer silencing Lydia’s dangerous loose tongue',
    weaponOrMethod: 'silenced quickly after returning from the supper table when she blurted out the secret of Darcy’s London payments and the unpaid Brighton IOUs',
    whyTargeted:
      'Lydia’s cheerful, reckless inability to keep a single secret threatened to destroy Wickham’s last credit lines and expose every name on the London settlement.',
    whatVictimWasDoing:
      'Laughing over an unguarded postscript and boasting about wedding arrangements she had been sworn never to mention.',
    accidentalOrIntentional: 'Sudden intentional silencing by the very scoundrel she trusted when her gossip proved fatal to his survival.',
    postCrimeTwist:
      'Half-finished wedding receipts and tradesmen’s notes proved her run from Brighton was bought to bury scandal—not romance.',
    crucialConfusion:
      'Guests first assume Lydia simply slipped away in another reckless escapade until real blood and torn settlement notes refute the excuse.',
  },

  // THE THREE MUSKETEERS
  'constance-bonacieux': {
    storyId: 'the-three-musketeers',
    victimId: 'constance-bonacieux',
    victimName: 'Constance Bonacieux',
    culpritName: 'Milady de Winter',
    culpritTitle: 'Agent of the Palais-Cardinal Wearing Mourning Silks',
    alternateExternalCulprit: 'A double agent inside the convent parlour',
    weaponOrMethod: 'poured swift poison into Constance’s goblet of Anjou wine at the convent parlour in Béthune while posing as a gentle, grieving ally',
    whyTargeted:
      'Constance carried the secret timetable of Queen Anne’s diamond casket and knew which royal couriers linked Paris, the Louvre side stairs, and Dover.',
    whatVictimWasDoing:
      'Waiting in supposed safety at Béthune for D’Artagnan and his comrades while guarding the last coded slip from Rue des Fossoyeurs.',
    accidentalOrIntentional: 'Coldly calculated assassination disguised as tender sympathy minutes before rescue arrived.',
    postCrimeTwist:
      'Two goblets on the parlour table and her own betrayed landlord-husband’s drawer-key proved loyalty inside the Louvre was sold for Cardinal silver.',
    crucialConfusion:
      'Because Milady arrived in pious mourning silks claiming to shield Constance from spies, witnesses initially suspect a Cardinal’s guard abduction rather than poison from a "friend".',
  },
  'duke-of-buckingham': {
    storyId: 'the-three-musketeers',
    victimId: 'duke-of-buckingham',
    victimName: 'Duke of Buckingham',
    culpritName: 'Milady de Winter (via John Felton’s hand)',
    culpritTitle: 'Cross-Channel Saboteur & Manipulator',
    alternateExternalCulprit: 'An assassin manipulated under a blank state warrant',
    weaponOrMethod: 'struck fatally with a concealed dagger before fleet embarkation after Milady whispered fanatic zeal into a guard’s ear and clipped two diamond studs',
    whyTargeted:
      'Killing Buckingham severed England’s naval relief before La Rochelle and buried proof of Queen Anne’s secret rosewood diamond gift.',
    whatVictimWasDoing:
      'Inspecting the velvet diamond casket and signed harbour passes moments before boarding.',
    accidentalOrIntentional: 'Premeditated political assassination executed through psychological manipulation and stolen passes.',
    postCrimeTwist:
      'The missing pair of diamond studs beside clipped silver wire and a crimson-sealed carte blanche proved the blow served Paris statecraft.',
    crucialConfusion:
      'A personal English guard strikes the physical blow, distracting guests from the branded double-agent who armed his resolve and escaped across the sea.',
  },
  'milady-de-winter': {
    storyId: 'the-three-musketeers',
    victimId: 'milady-de-winter',
    victimName: 'Milady de Winter',
    culpritName: 'Athos (Comte de la Fere) & Sworn Companions',
    culpritTitle: 'Judge of the Erased Berry Past',
    alternateExternalCulprit: 'An executioner summoned under Richelieu’s reclaimed warrant',
    weaponOrMethod: 'confronted by lantern-light beside a river crossing and executed under the very blank carte blanche warrant ("for the good of the State") wrested back from her cloak',
    whyTargeted:
      'She had poisoned Constance, engineered Buckingham’s murder, and carried forged names (Anne de Breuil, Lady Clarick) across both kingdoms untouched by ordinary law.',
    whatVictimWasDoing:
      'Fleeing toward port with false passports and a stolen sapphire ring bearing the arms of La Fere.',
    accidentalOrIntentional: 'Deliberate, solemn execution—no hot-blooded brawl—turning Richelieu’s own unsigned pardon against her.',
    postCrimeTwist:
      'Only when the left shoulder brand (the seared fleur-de-lis) and Athos’s sapphire ring matched did witnesses see why even a blank minister’s warrant became a death sentence.',
    crucialConfusion:
      'Guests debate whether Cardinal agents turned on their own spy or jealous lovers sought revenge, until the three forged surnames align.',
  },
  'comte-de-rochefort': {
    storyId: 'the-three-musketeers',
    victimId: 'comte-de-rochefort',
    victimName: 'Comte de Rochefort',
    culpritName: 'A Double-Crossing Palais-Cardinal Courier & Milady’s Shadow',
    culpritTitle: 'Rival Operative Silencing the Meung Trail',
    alternateExternalCulprit: 'An adversary claiming Rochefort’s stolen travel pass',
    weaponOrMethod: 'cut down in a shadowed roadside clash with a steel blade whose aristocratic hilt crest was filed smooth, stripped of his salt-stained Calais port warrant',
    whyTargeted:
      'Rochefort personally knew who ordered the Meung letter theft, who paid Bonacieux, and which sealed dispatches carried forged crimson wax.',
    whatVictimWasDoing:
      'Checking inn ledgers along the Calais road to intercept a courier carrying royal replacement studs.',
    accidentalOrIntentional: 'Intentional ambush designed to take both Rochefort’s safe-conduct pass and his silence.',
    postCrimeTwist:
      'The filed sword hilt and altered ink on the Calais safe-conduct pass proved an inside hand knew every courier route.',
    crucialConfusion:
      'Because Rochefort had scarred quarrels with D’Artagnan since Meung, everyone pins the steel on Musketeer vengeance.',
  },
  'cardinal-richelieu': {
    storyId: 'the-three-musketeers',
    victimId: 'cardinal-richelieu',
    victimName: 'Cardinal Richelieu',
    culpritName: 'Milady de Winter (acting to erase the carte blanche witness)',
    culpritTitle: 'Unchecked Agent Turning Against Her Patron',
    alternateExternalCulprit: 'A court conspirator armed with his own blank warrant',
    weaponOrMethod: 'silenced behind closed study doors at the Palais-Cardinal with spiced wine tainted identically to the Béthune parlour glass, while his unsigned warrant vanished from the blotter',
    whyTargeted:
      'Only Richelieu could revoke the carte blanche immunity or confirm which three aliases his deadliest envoy used across the Channel.',
    whatVictimWasDoing:
      'Drafting coded orders beside the stove-pipe flue while preparing to disavow an embarrassing secret bargain.',
    accidentalOrIntentional: 'Calculated betrayal by an instrument that grew too dangerous for its architect to control.',
    postCrimeTwist:
      'Charred wax drippings beside the flue and his own unsigned wording ("by my order...") remained as haunting irony.',
    crucialConfusion:
      'Half the court blames Queen Anne’s allies or the Duchesse de Chevreuse’s coded handkerchiefs, missing the betrayer from within the Cardinal’s own chambers.',
  },
  athos: {
    storyId: 'the-three-musketeers',
    victimId: 'athos',
    victimName: 'Athos',
    culpritName: 'Milady de Winter',
    culpritTitle: 'His Concealed Wife Returned Under Three Names',
    alternateExternalCulprit: 'The branded spy erasing her only surviving judge',
    weaponOrMethod: 'struck silently behind closed tavern curtains after lacing his cup with poison and reclaiming the La Fere sapphire ring from his finger',
    whyTargeted:
      'Athos alone knew her original criminal brand from Berry as the Comtesse de la Fere—and had already overheard her Red Dovecot bargain through the broken stove-pipe.',
    whatVictimWasDoing:
      'Locking away the captured blank warrant and drafting proof uniting Anne de Breuil, Lady Clarick, and Milady de Winter.',
    accidentalOrIntentional: 'Vengeful, premeditated murder to destroy the last nobleman who knew her true name.',
    postCrimeTwist:
      'The nicked Toledo blade, empty wine goblet, and stove-pipe ash preserved every link between his secret past and her desperate flight.',
    crucialConfusion:
      'Athos’s lifelong silence about his noble past leaves comrades blaming drunken tavern quarrels until the La Fere ring resurfaces.',
  },

  // PETER PAN AND WENDY
  'captain-hook': {
    storyId: 'peter-pan',
    victimId: 'captain-hook',
    victimName: 'Captain Hook',
    culpritName: 'Peter Pan & The Silenced Chronometer Trap (aided by Smee’s altered cabin logs)',
    culpritTitle: 'Architect of "Bad Form" & Silenced Time',
    alternateExternalCulprit: 'A mutinous hand aboard the Jolly Roger',
    weaponOrMethod: 'driven overboard off Kidd’s Creek during a sudden silent ambush after the crocodile’s swallowed alarm clock finally wound down and stopped warning him',
    whyTargeted:
      'Hook had crept down Slightly’s widened hollow-tree trunk to poison Peter’s night medicine, forcing a final midnight reckoning aboard the Jolly Roger where "good form" gave way to ruthless survival.',
    whatVictimWasDoing:
      'Staring at his own pocket-watch frozen at half-past one beside five remaining drops of green cabin venom.',
    accidentalOrIntentional: 'Intentional confrontation engineered without gentlemanly rules ("bad form"), turning Hook’s dread of silent time fatal.',
    postCrimeTwist:
      'The water-stopped brass clock and Hook’s frozen watch explained why not one sailor heard death climb the side of the brig.',
    crucialConfusion:
      'Pirates blame superstition and the sea while Smee’s inconsistent deck logs hide who altered the ship’s tide chart and clock.',
  },
  'wendy-darling': {
    storyId: 'peter-pan',
    victimId: 'wendy-darling',
    victimName: 'Wendy Darling',
    culpritName: 'Tinker Bell (using Tootles’s unwitting arrow) & Hook’s Cabin Pursuit',
    culpritTitle: 'Jealous Companion Behind the Curtain',
    alternateExternalCulprit: 'An enemy exploiting a forged order in flight',
    weaponOrMethod: 'shot down through the mist by a Lost Boy’s feathered arrow after a jealous lantern-voice forged Peter’s command, though an acorn button caught part of the first blow before danger closed in',
    whyTargeted:
      'Wendy had sewn Peter’s severed shadow back on, anchored the children’s fading London memories, and threatened to lead everyone back through the unbarred nursery window.',
    whatVictimWasDoing:
      'Keeping an exact count of nights elapsed and warning the underground boys about the freshly whittled tree trunk.',
    accidentalOrIntentional: 'An intentionally provoked "accident" fuelled by fierce possessiveness and forged authority.',
    postCrimeTwist:
      'The acorn-button chain, feather arrow, and unbarred nursery leaf note proved Wendy died defending memory itself against timeless illusion.',
    crucialConfusion:
      'Tootles cries that he obeyed Peter’s own voice—tricking guests into suspecting Peter rather than the jealous light whispering behind the curtain.',
  },
  'tinker-bell': {
    storyId: 'peter-pan',
    victimId: 'tinker-bell',
    victimName: 'Tinker Bell',
    culpritName: 'Captain Hook',
    culpritTitle: 'Stealth Intruder in the Hollow-Tree Home',
    alternateExternalCulprit: 'The pirate who poured green venom down the night-cup',
    weaponOrMethod: 'consumed five lethal drops of Captain Hook’s bright green poison after Hook crept down Slightly’s widened hollow-tree shaft to taint Peter’s bedtime cup',
    whyTargeted:
      'Hook meant the green draught for Peter Pan; Tinker Bell realized the cup beside Peter’s bed smelled of pirate steel and drank it first to save him.',
    whatVictimWasDoing:
      'Guarding Peter’s curtained boudoir while the Lost Boys snored below the smoking mushroom chimney.',
    accidentalOrIntentional: 'Premeditated poison murder intended for Peter that claimed his fiercest protector instead.',
    postCrimeTwist:
      'Fresh pale wood shavings beside Slightly’s trunk and the pocket-knife proved a full-grown pirate had squeezed straight into the hidden shelter.',
    crucialConfusion:
      'Because Tinker Bell pulled hair and played tricks earlier, onlookers half-suspect her own jealousy backfired rather than tracing Hook’s intrusion.',
  },
  'peter-pan': {
    storyId: 'peter-pan',
    victimId: 'peter-pan',
    victimName: 'Peter Pan',
    culpritName: 'Captain Hook',
    culpritTitle: 'Vengeful Commander of the Jolly Roger',
    alternateExternalCulprit: 'The enemy who traced his widened hollow tree',
    weaponOrMethod: 'struck through a combination of stolen detached shadow and five green poison drops poured silently beside the underground curtain while Peter trusted his own forgetfulness',
    whyTargeted:
      'Hook never forgave Peter for tossing his right hand to the crocodile—nor for humiliating "good form" by mimicking Hook’s own voice off Marooners’ Rock.',
    whatVictimWasDoing:
      'Returning toward the open Bloomsbury nursery sash without realizing years had shifted and his own past enemies remembered everything.',
    accidentalOrIntentional: 'Coldly premeditated revenge carried out while Peter assumed yesterday’s enemies were gone and forgotten.',
    postCrimeTwist:
      'His detached soap-stained shadow and the contradictory erased slate proved that forgetting the past left him completely defenceless against those who kept time.',
    crucialConfusion:
      'Peter’s own unreliable memory and playful bravado convince half the table he merely flew off to another adventure.',
  },
  'tiger-lily': {
    storyId: 'peter-pan',
    victimId: 'tiger-lily',
    victimName: 'Tiger Lily',
    culpritName: 'Captain Hook (with Smee’s falsified tide orders)',
    culpritTitle: 'Pirate Ambush on Marooners’ Rock',
    alternateExternalCulprit: 'A treacherous hand off Kidd’s Creek',
    weaponOrMethod: 'bound to Marooners’ Rock as the night tide climbed after forged voices and altered boat orders turned a lagoon ambush deadly',
    whyTargeted:
      'Her scouts above ground had spotted Captain Hook’s heavy iron bootprints around the mushroom chimney and discovered the whittled hollow-tree entrance.',
    whatVictimWasDoing:
      'Tracking pirate boots and fairy-light trails across the forest floor to warn the underground home before midnight.',
    accidentalOrIntentional: 'Intentional execution disguised as cruel pirate routine on rising lagoon waters.',
    postCrimeTwist:
      'Wood shavings around the trunk and two conflicting echoes on the rock proved she was silenced because she saw the physical trail Hook wanted buried.',
    crucialConfusion:
      'Because a voice once cut her cords in the mist, witnesses argue whether she escaped alive or fell victim to a second lagoon trap.',
  },
  smee: {
    storyId: 'peter-pan',
    victimId: 'smee',
    victimName: 'Smee',
    culpritName: 'Captain Hook (suspecting betrayal over Marooners’ Rock)',
    culpritTitle: 'Suspicious Captain of the Jolly Roger',
    alternateExternalCulprit: 'A ruthless shipmate reclaiming the chartroom log',
    weaponOrMethod: 'silenced near the fo’c’sle ditty-bag beside his cutlass "Johnny Corkscrew" after Hook discovered altered Marooners’ Rock orders and charcoal marks on the Neverland chart',
    whyTargeted:
      'Smee routinely softened or rewrote orders behind Hook’s spectacles and accidentally allowed Marooners’ Rock and underground coordinates to leak from his ditty-bag.',
    whatVictimWasDoing:
      'Polishing his spectacles and trying to erase a fresh charcoal ring over the hollow trees on the pirate chart.',
    accidentalOrIntentional: 'Swift pirate reprisal for double-dealing and forged lagoon compliance.',
    postCrimeTwist:
      'His harmless genial appearance fooled everyone until the altered ship chart and half-past one watch exposed just how deeply he had meddled.',
    crucialConfusion:
      'Everyone insists "harmless poor Smee" had no enemies—ignoring the deadly secret folded beneath his sewing needles.',
  },

  // CLASSIC FOUR CUSTOM VICTIM SLOTS (When played outside classic preset or with custom setup)
  alice: {
    storyId: 'alice-in-wonderland',
    victimId: 'alice',
    victimName: 'Alice',
    culpritName: 'The Queen of Hearts',
    culpritTitle: 'Sovereign of Wonderland’s Court',
    alternateExternalCulprit: 'An enraged royal pursuer',
    weaponOrMethod: 'stabbed once in the chest inside the velvet-curtained library with the silver letter opener snatched off the desk',
    whyTargeted:
      'Alice defied the Queen’s sentence and sought out a torn manuscript leaf explaining how fixed endings could be challenged.',
    whatVictimWasDoing:
      'Carrying an unlabelled herbal-and-ozone phial apart from "DRINK ME" and asking whether a cut-off story could rewrite its end.',
    accidentalOrIntentional: 'Intentional attack driven by royal rage at defiance.',
    postCrimeTwist:
      'Alice genuinely died beside the stone arch before the remorseful White Rabbit revived her with the second slender phial.',
    crucialConfusion:
      'Witnesses mistake Wonderland’s ordinary "DRINK ME" shrinking bottle for poison or the revival draught.',
  },
  'white-rabbit': {
    storyId: 'alice-in-wonderland',
    victimId: 'white-rabbit',
    victimName: 'The White Rabbit',
    culpritName: 'The Queen of Hearts',
    culpritTitle: 'Enraged Sovereign Silencing Her Herald',
    alternateExternalCulprit: 'A frightened master hiding a leaked dispatch',
    weaponOrMethod: 'silenced beside the locked corridor door before his pocket-watch struck the next hour, dropping his engraved brass key beside a spilled bottle',
    whyTargeted:
      'Terrified of the Queen’s fury, the Rabbit had slipped out to warn a prisoner and nearly exposed which wing the Queen’s sentence had targeted.',
    whatVictimWasDoing:
      'Clutching duplicate bottle labels and rushing down the corridor to clear a hidden path before midnight.',
    accidentalOrIntentional: 'Intentional silencing to stop a panicked insider from warning the wrong person.',
    postCrimeTwist:
      'His dropped golden key and mislabelled bottle tag showed he ran not out of guilt, but out of dread of the Queen’s court.',
    crucialConfusion:
      'His frantic flight makes him look like the perpetrator instead of a terrified courier who knew too much.',
  },
  'mad-hatter': {
    storyId: 'alice-in-wonderland',
    victimId: 'mad-hatter',
    victimName: 'The Mad Hatter',
    culpritName: 'The Queen of Hearts’s Executioner',
    culpritTitle: 'Agent of Quarrelsome Time',
    alternateExternalCulprit: 'Someone enraged by his impossible riddle',
    weaponOrMethod: 'struck beside the frozen six-o’clock tea service, shattering his cracked pocket-watch two days slow beside an unlabelled phial',
    whyTargeted:
      'The Hatter knew the crucial secret distinguishing ordinary shrinking potions from the rare draught kept for stopped hearts.',
    whatVictimWasDoing:
      'Recording jagged clock riddles on tea cards to warn an ally what time the ambush would fall.',
    accidentalOrIntentional: 'Deliberate silencing to destroy the one witness who understood the riddle of stopped time.',
    postCrimeTwist:
      'What looked like eccentric tea-table nonsense turned out to be the exact timeline key breaking an alibi.',
    crucialConfusion:
      'Guests dismiss his riddles as mad distraction rather than testing them against the broken watch hands.',
  },
  'jay-gatsby': {
    storyId: 'the-great-gatsby',
    victimId: 'jay-gatsby',
    victimName: 'Jay Gatsby',
    culpritName: 'George Wilson (misdirected by Tom Buchanan)',
    culpritTitle: 'Manipulated Instrument of West Egg Revenge',
    alternateExternalCulprit: 'A jealous rival hiding behind old wealth',
    weaponOrMethod: 'struck down beside the lamp and harbour view over a yellow automobile misunderstanding and a blood-flecked torn page',
    whyTargeted:
      'Blindly clinging to a vanished dream, Gatsby absorbed blame for another’s reckless night—while guarding a folded corner of paper tying the real driver to the scene.',
    whatVictimWasDoing:
      'Waiting by the brass lamp believing the green light across dark water meant someone would walk back into the past.',
    accidentalOrIntentional: 'Intentional attack misdirected through cold social manipulation.',
    postCrimeTwist:
      'The torn blood-flecked corner in his pocket and Daisy’s quiet admission proved his proud version of the evening was pure illusion.',
    crucialConfusion:
      'Gatsby’s theatrical mystery makes guests suspect him of blackmail until his hopeless devotion reveals he took a fatal fall.',
  },
  'daisy-buchanan': {
    storyId: 'the-great-gatsby',
    victimId: 'daisy-buchanan',
    victimName: 'Daisy Buchanan',
    culpritName: 'Tom Buchanan’s Reckless Secret Ally',
    culpritTitle: 'Protector of East Egg Carelessness',
    alternateExternalCulprit: 'Someone buying silence behind old money',
    weaponOrMethod: 'silenced inside the velvet-draped study beside an overturned inkwell and crooked silver letter opener',
    whyTargeted:
      'Daisy spotted the crooked blade and overturned inkwell—and threatened to name whose yellow automobile and careless lie had caused the crash.',
    whatVictimWasDoing:
      'Stepping softly into the study to confront the person concealing the real driver’s glove and torn letter.',
    accidentalOrIntentional: 'Intentional silencing disguised behind refined East Egg detachment.',
    postCrimeTwist:
      'Behind bored elegance, her own monogrammed blotter note proved she tried to expose the disturbance before she fell.',
    crucialConfusion:
      'Careless gossip makes witnesses assume she fled back to East Egg with Tom rather than meeting foul play.',
  },
  'myrtle-wilson': {
    storyId: 'the-great-gatsby',
    victimId: 'myrtle-wilson',
    victimName: 'Myrtle Wilson',
    culpritName: 'Daisy Buchanan (at the wheel) & Tom’s Cover-Up',
    culpritTitle: 'Careless Retreat of Old Wealth',
    alternateExternalCulprit: 'A yellow automobile driver fleeing into the dark',
    weaponOrMethod: 'struck down in the road outside the quiet wing by a fast yellow motor-car that never slowed after impact',
    whyTargeted:
      'Trapped between East Egg privilege and garage despair, Myrtle ran toward what she thought was Tom’s rescue and paid for someone else’s reckless flight.',
    whatVictimWasDoing:
      'Rushing into the dark lane clutching a torn calling card hoping to escape the Valley of Ashes.',
    accidentalOrIntentional: 'Reckless fatal impact followed by deliberate concealment to protect social standing.',
    postCrimeTwist:
      'Wealthy alibis closed ranks overnight, leaving only grease, torn lace, and a witness who saw the yellow bonnet.',
    crucialConfusion:
      'East Egg carelessness twists the victim’s own despair into an excuse while hiding who actually held the wheel.',
  },
  'juliet-capulet': {
    storyId: 'romeo-and-juliet',
    victimId: 'juliet-capulet',
    victimName: 'Juliet Capulet',
    culpritName: 'Intercepted Courier Sabotage & Rival House Dagger',
    culpritTitle: 'Architect of the Delayed Mantua Letter',
    alternateExternalCulprit: 'Someone who paid to detain Brother John’s warning',
    weaponOrMethod: 'found breathless beside an apothecary phial after someone deliberately detained the warning dispatch until morning',
    whyTargeted:
      'Only by turning a temporary forty-two-hour sleeping draught into fatal confusion could rival hands end a forbidden alliance.',
    whatVictimWasDoing:
      'Trusting that a sealed warning note had already reached her husband across the threshold before dawn.',
    accidentalOrIntentional: 'Intentional sabotage of correspondence designed to make sleep end in genuine death.',
    postCrimeTwist:
      'A soot-stained delayed envelope proved the tragedy was no twist of fate—someone paid to stall the messenger.',
    crucialConfusion:
      'Witnesses mistake a real murder cover-up for Romeo and Juliet’s familiar misadventure with sleep.',
  },
  'romeo-montague': {
    storyId: 'romeo-and-juliet',
    victimId: 'romeo-montague',
    victimName: 'Romeo Montague',
    culpritName: 'Tybalt’s Avenging Faction & Mantua Apothecary Trail',
    culpritTitle: 'Vengeful Rival of the Feud',
    alternateExternalCulprit: 'An enemy intercepting him at the stone bench',
    weaponOrMethod: 'silenced near the yew trees and stone bench before his sealed warning letter could be read aloud, beside an empty apothecary bottle',
    whyTargeted:
      'Romeo held a courier packet capable of ending the hidden feud and exposing who bribed the watch at the gate.',
    whatVictimWasDoing:
      'Hiding a wax-sealed note beneath the stone bench and racing to warn an innocent ally before midnight.',
    accidentalOrIntentional: 'Premeditated ambush veiled as apothecary despair.',
    postCrimeTwist:
      'Real crimson blood beside his dagger proved poison was not the only hand at work beneath the yew trees.',
    crucialConfusion:
      'Everyone assumes tragic self-poisoning because of Mantua’s rumours, ignoring the bloody trail leading away.',
  },
  mercutio: {
    storyId: 'romeo-and-juliet',
    victimId: 'mercutio',
    victimName: 'Mercutio',
    culpritName: 'Tybalt Capulet',
    culpritTitle: 'Hot-Tempered Enforcer of House Pride',
    alternateExternalCulprit: 'A duellist who struck beneath a peacemaker’s arm',
    weaponOrMethod: 'skewered beneath an outstretched peacemaking arm by a sudden crooked thrust in the courtyard dust',
    whyTargeted:
      'Mercutio’s sharp wit mocked house pride in public and refused to back down before armed rivalry.',
    whatVictimWasDoing:
      'Challenging empty boasting in the square while trying to keep friends clear of disgrace.',
    accidentalOrIntentional: 'Foul thrust dealt under cover of an interrupted duel ("A plague o’ both your houses!").',
    postCrimeTwist:
      'Even his dying jest hid a genuine mortal wound that turned petty words into permanent bloodshed.',
    crucialConfusion:
      'Witnesses laugh off his last words as another theatrical jest until the red stain spreads across the stone.',
  },
  'victor-frankenstein': {
    storyId: 'frankenstein',
    victimId: 'victor-frankenstein',
    victimName: 'Victor Frankenstein',
    culpritName: 'A Rival Obsessed with the Missing Laboratory Leaf',
    culpritTitle: 'Thief of the Burned Ingolstadt Notes',
    alternateExternalCulprit: 'Someone who pulled his half-burned notes from the hearth',
    weaponOrMethod: 'ambushed beside the hearth while burning the final page of his animating formula, leaving a single torn manuscript corner',
    whyTargeted:
      'Someone wanted the unburned secret of restoring stopped hearts—and struck the creator the moment he tried to destroy his work.',
    whatVictimWasDoing:
      'Feeding his laboratory journal into the fire to ensure no one repeated his fatal midnight experiment.',
    accidentalOrIntentional: 'Intentional strike over stolen scientific pages.',
    postCrimeTwist:
      'His half-burned manuscript margin and storm-charged ozone phial tied every witness’s testimony back to the laboratory.',
    crucialConfusion:
      'Everyone blames his towering Creature on sight, overlooking the human thief who raided the hearth before dawn.',
  },
  'elizabeth-lavenza': {
    storyId: 'frankenstein',
    victimId: 'elizabeth-lavenza',
    victimName: 'Elizabeth Lavenza',
    culpritName: 'The Vengeance Driven by a Broken Companion Promise',
    culpritTitle: 'Shadow Answering Victor’s Destroyed Promise',
    alternateExternalCulprit: 'A desperate pursuer exacting a bridal-night reckoning',
    weaponOrMethod: 'silenced inside the bolted chamber on a quiet night while Victor paced the outer corridor expecting an attack on himself',
    whyTargeted:
      'Targeted not for personal malice, but to strike at Victor’s shattered pride after he tore apart the promised companion’s notes.',
    whatVictimWasDoing:
      'Waiting indoors beside a warm lamp, trusting Victor’s assurances that the corridor was safely barred.',
    accidentalOrIntentional: 'Premeditated reprisal aimed through an unguarded window to break the creator.',
    postCrimeTwist:
      'Torn laboratory notes beside the door proved Victor’s own broken bargain—not random terror—led danger directly to her sill.',
    crucialConfusion:
      'Victor’s frantic vagueness convinces onlookers he himself fears arrest rather than realizing his vow sealed her fate.',
  },
  'henry-clerval': {
    storyId: 'frankenstein',
    victimId: 'henry-clerval',
    victimName: 'Henry Clerval',
    culpritName: 'A Pursuer Tracing Victor Across Foreign Borders',
    culpritTitle: 'Silent Hunter Watching Victor’s Friend',
    alternateExternalCulprit: 'Someone intercepting Victor’s closest confidant',
    weaponOrMethod: 'found beside torn scholar’s notebooks along a dark corridor after stepping between Victor and his ruthless shadow',
    whyTargeted:
      'Henry carried Victor’s correspondence and knew where the unburned Ingolstadt formula pages had been hidden.',
    whatVictimWasDoing:
      'Searching quiet shelves to safeguard his friend’s sanity and conceal the remaining manuscript fragments.',
    accidentalOrIntentional: 'Intentional strike to isolate Victor and seize the missing scholarly portfolio.',
    postCrimeTwist:
      'The ink-stained scholar’s leaf and coastal timetable showed Henry died trying to shield a secret that wasn’t even his own.',
    crucialConfusion:
      'Travel fatigue and strange accents distract witnesses from the torn manuscript link connecting Henry straight to Victor’s hearth.',
  },
};

export interface EightStoryBible {
  title: string;
  subtitle: string;
  whatReallyHappenedSummary: string[];
  tenDefinitiveTruths: Array<{ number: number; question: string; answer: string }>;
  chronologicalPhases: ArchivistChronologyPhase[];
  witnessDossiers: ArchivistWitnessDossier[];
  evidenceChain: ArchivistEvidenceDossier[];
  redHerringsExplained: ArchivistRedHerring[];
  fourBooksAndCipherConnections: Array<{
    bookTitle: string;
    symbolLabel: string;
    cipherWord: string;
    roleInCrime: string;
  }>;
  sixWordAndClockBridge: string;
  chapterHostFlow: ArchivistChapterHostStep[];
}

export function getVictimBlueprint(
  victimStoryId: LiteraryStoryId,
  victimId: string | undefined,
  victimName: string,
  themeTitle: string
): VictimCanonBlueprint {
  const byId = victimId ? VICTIM_CANON_MAP[victimId] : undefined;
  if (byId) return byId;

  const matchedByName = Object.values(VICTIM_CANON_MAP).find(
    (entry) => entry.victimName.toLowerCase() === victimName.trim().toLowerCase()
  );
  if (matchedByName) return matchedByName;

  const lore = STORY_WORLD_LORE[victimStoryId];
  return {
    storyId: victimStoryId,
    victimId: victimId || 'custom-victim',
    victimName,
    culpritName: lore.fallbackAntagonist,
    culpritTitle: `Shadow Adversary within ${lore.title}`,
    alternateExternalCulprit: `An adversary linked to ${lore.title}`,
    weaponOrMethod: `ambushed quietly inside ${lore.chamberName} amidst tampered correspondence and physical evidence`,
    whyTargeted: `${victimName} stood directly across the path of "${themeTitle}" and threatened to expose concealed guilt before morning.`,
    whatVictimWasDoing: `Attempting to verify conflicting evidence and safeguard the true record of the evening.`,
    accidentalOrIntentional: `Intentional strike disguised behind surface confusion and unreliable testimonies.`,
    postCrimeTwist: `Genuine physical traces on the six exhibits shattered every tidy alibi offered at the table.`,
    crucialConfusion: `Each witness guarded a smaller private secret, making sincere pride or cowardice look just like murder.`,
  };
}

export interface EightStoryResolutionInput {
  selectedStoryIds: LiteraryStoryId[];
  victimStoryId: LiteraryStoryId;
  victimId?: string;
  victimName: string;
  victimRoleNote?: string;
  themeTitle: string;
  themeDescription: string;
  witnesses: WitnessProfile[];
  chapter2HostData: Record<string, Chapter2HostWitnessData>;
  evidence: EvidenceItem[];
  chapter4DefaultCodeCards: Record<
    Chapter4SymbolId,
    Chapter4CodeConfig & { symbolOverride?: UnknownWorkSymbol }
  >;
  chapter4FinalMessageTarget: string;
  sixWordSentence: string;
}

export function buildEightStoryBible(
  input: EightStoryResolutionInput,
  roster?: ReturnType<typeof getTableInvestigatorRoster>
): EightStoryBible {
  const {
    selectedStoryIds,
    victimStoryId,
    victimId,
    victimName,
    themeTitle,
    themeDescription,
    witnesses,
    chapter2HostData,
    evidence,
    chapter4DefaultCodeCards,
    chapter4FinalMessageTarget,
    sixWordSentence,
  } = input;

  const loreList = selectedStoryIds.map((id) => STORY_WORLD_LORE[id]);
  const victimLore = STORY_WORLD_LORE[victimStoryId];
  const bp = getVictimBlueprint(victimStoryId, victimId, victimName, themeTitle);

  // Pick a distinct culprit name (never the victim themselves)
  const culpritSameAsVictim = bp.culpritName.toLowerCase().includes(victimName.toLowerCase());
  const effectiveCulpritName = culpritSameAsVictim ? bp.alternateExternalCulprit : bp.culpritName;
  const culpritWitnessMatch = witnesses.find(
    (w) =>
      effectiveCulpritName.toLowerCase().includes(w.name.toLowerCase()) ||
      w.name.toLowerCase().includes(effectiveCulpritName.toLowerCase())
  );

  // Assign concrete investigative roles to every one of the 6 active witnesses
  const roleTemplates = [
    'Key Insider & Reluctant Informant',
    'Delayed Messenger / Alibi Breaker',
    'Direct Threshold Eyewitness',
    'Prideful or Self-Interested Misdirection',
    'Keeper of the Missing Correspondence',
    'Physical Trace & Chronology Anchor',
  ];

  // Prioritize making the first non-culprit witness the key insider who tried too late or holds the turning truth
  const nonCulpritWitnesses = witnesses.filter((w) => w.id !== culpritWitnessMatch?.id);
  const intermediary = nonCulpritWitnesses[0] || witnesses[0];
  const discoverer = nonCulpritWitnesses[1] || witnesses[1] || witnesses[0];
  const misdirectionWitness = nonCulpritWitnesses[2] || witnesses[2] || witnesses[0];

  const bookTitles = loreList.map((l) => l.title);
  const joinedChambers = loreList.map((l) => l.chamberName).join(' → ');
  const tableLabel = roster?.hasNamedPlayers
    ? roster.addressedList
    : 'the investigators seated at this table';

  const ev0 = evidence[0];
  const ev1 = evidence[1] || ev0;
  const ev2 = evidence[2] || ev1 || ev0;
  const ev3 = evidence[3] || ev2 || ev0;
  const ev4 = evidence[4] || ev3 || ev0;
  const ev5 = evidence[5] || ev4 || ev0;

  const whatReallyHappenedSummary = [
    `Across four disturbed volumes (${bookTitles.join(', ')}), an unbroken chain of events converged inside ${victimLore.chamberName}. Earlier that evening, ${victimName} was ${bp.whatVictimWasDoing.charAt(0).toLowerCase() + bp.whatVictimWasDoing.slice(1)} Because of "${themeTitle}", ${effectiveCulpritName} feared total exposure if ${victimName} spoke before morning.`,
    `At the decisive hour inside ${victimLore.chamberName}, ${effectiveCulpritName} acted: ${victimName} was ${bp.weaponOrMethod}. ${bp.accidentalOrIntentional} Meanwhile, ${intermediary?.name || 'a silent confidant'} (${intermediary?.origin || victimLore.title}) tried too late to redirect events while concealing a private secret of their own, leaving ${discoverer?.name || 'another witness'} to confront the physical aftermath.`,
    `${bp.postCrimeTwist} Every one of the six physical exhibits—beginning with ${ev0?.title || 'the primary exhibit'} and ${ev1?.title || 'the correspondence trail'}—crossed from one chamber to another (${joinedChambers}), proving that superficial rumours and ${misdirectionWitness?.name || 'misleading witnesses'}’s distractions concealed real foul play.`,
    `In the closing stages, ${tableLabel} traced the four-word rule behind the stopped timepiece—decoding "${chapter4FinalMessageTarget}"—to recover the final sealed dispatch confirming ${victimName}’s fate and naming ${effectiveCulpritName}.`,
  ];

  const tenDefinitiveTruths = [
    {
      number: 1,
      question: `What actually happened to ${victimName}?`,
      answer: `${victimName} suffered genuine foul play inside ${victimLore.chamberName}: ${bp.weaponOrMethod}. It was neither a harmless prank nor idle literary invention.`,
    },
    {
      number: 2,
      question: `Why was ${victimName} in danger tonight?`,
      answer: `${bp.whyTargeted} Under "${themeTitle}", ${victimName} stood right across ${effectiveCulpritName}’s concealed interests.`,
    },
    {
      number: 3,
      question: `Who caused ${victimName}’s downfall?`,
      answer: culpritWitnessMatch
        ? `${effectiveCulpritName}—sitting right among the six witnesses from ${culpritWitnessMatch.origin}, masking ruthless intent behind composed testimony.`
        : `${effectiveCulpritName} (${bp.culpritTitle}), operating across ${victimLore.chamberName} while active witnesses blurred the trail.`,
    },
    {
      number: 4,
      question: 'Was the act intentional or accidental?',
      answer: bp.accidentalOrIntentional,
    },
    {
      number: 5,
      question: 'Who helped, covered up, or reacted too late?',
      answer: `${intermediary?.name || 'A panicked confidant'} (${chapter2HostData[intermediary?.id]?.secret || 'guarded a private secret'}) inadvertently left crucial clues unguarded, while others withheld truth to save pride, debts, or alibis.`,
    },
    {
      number: 6,
      question: 'Who discovered the decisive aftermath?',
      answer: `${discoverer?.name || 'A keen scene witness'} observed the lingering physical anomaly (${chapter2HostData[discoverer?.id]?.investigativeSignificance || 'timeline and physical evidence'}) contradicting the neatest alibi at the table.`,
    },
    {
      number: 7,
      question: 'What did the crime scene actually prove beneath appearances?',
      answer: bp.postCrimeTwist,
    },
    {
      number: 8,
      question: `How do the six physical exhibits (especially ${ev0?.title || 'Exhibit 01'} & ${ev1?.title || 'Exhibit 02'}) connect?`,
      answer: `${ev0?.title} establishes the immediate physical breach inside ${victimLore.chamberName}; ${ev1?.title} and ${ev2?.title} expose tampered correspondence or false timing; ${ev3?.title}, ${ev4?.title}, and ${ev5?.title} lock the culprit’s route across the other three shelves.`,
    },
    {
      number: 9,
      question: 'What was the single greatest source of confusion for guests?',
      answer: bp.crucialConfusion,
    },
    {
      number: 10,
      question: 'How does every witness at the table connect to the whole truth?',
      answer: witnesses
        .map((w) => `${w.name} (${w.origin}): ${chapter2HostData[w.id]?.investigativeSignificance || w.statement.slice(0, 90)}`)
        .join(' | '),
    },
  ];

  const chronologicalPhases: ArchivistChronologyPhase[] = [
    {
      stepNumber: 1,
      timeWindow: 'Earlier Evening · Gathering Tension',
      phaseTitle: `1. ${victimName} Uncovers a Dangerous Thread`,
      location: loreList[0]?.chamberName || victimLore.chamberName,
      whatActuallyHappened: `${victimName} (${victimLore.title}) ${bp.whatVictimWasDoing.charAt(0).toLowerCase() + bp.whatVictimWasDoing.slice(1)} Meanwhile, ${ev0?.title || 'the opening exhibit'} moved into play across the quiet wing.`,
      whatWitnessesBelieved: `${witnesses[0]?.name || 'The first witness'} treated the unease as routine tension over "${themeTitle}" rather than imminent violence.`,
      whatGuestsInitiallySuspect: `Guests read the Chapter I clue cards as four separate stories before spotting how ${bookTitles.join(' and ')} share the same night.`,
      whatGuestsEventuallyDiscover: `That ${victimName}’s inquiry threatened ${effectiveCulpritName} long before the corridor bell rang.`,
    },
    {
      stepNumber: 2,
      timeWindow: 'Dusk · Intercepted Warnings & Concealed Motives',
      phaseTitle: `2. ${intermediary?.name || 'Confidential Witness'}’s Entanglement & ${ev1?.title || 'Documentary Clue'}`,
      location: loreList[1]?.chamberName || 'Connecting Corridor',
      whatActuallyHappened: `${intermediary?.name || 'One witness'} guarded a private compromise (${chapter2HostData[intermediary?.id]?.secret || 'a withheld truth'}), leaving ${ev1?.title || 'written proof'} distorted or delayed right as ${effectiveCulpritName} closed in.`,
      whatWitnessesBelieved: `Each witness worried first about exposing their own private fault—debts, forbidden letters, stolen passes, or shaken pride.`,
      whatGuestsInitiallySuspect: `Witness evasiveness tricks the table into treating ${misdirectionWitness?.name || 'an evasive speaker'} or ${intermediary?.name || 'a nervous witness'} as the sole suspect.`,
      whatGuestsEventuallyDiscover: `Why private secrets caused distorted alibis without always equating to the fatal blow itself.`,
    },
    {
      stepNumber: 3,
      timeWindow: 'Critical Hour · Inside ' + victimLore.chamberName,
      phaseTitle: `3. The Strike Against ${victimName}`,
      location: victimLore.chamberName,
      whatActuallyHappened: `${effectiveCulpritName} confronted ${victimName} over ${bp.whyTargeted.charAt(0).toLowerCase() + bp.whyTargeted.slice(1)} ${victimName} was ${bp.weaponOrMethod}.`,
      whatWitnessesBelieved: `${misdirectionWitness?.name || 'Onlookers'} misread muffled sounds or hurried steps in the corridor as an ordinary departure or quarrel.`,
      whatGuestsInitiallySuspect: `Early Chapter II reading suggests either an accidental mishap or the loudest suspect in ${victimLore.title}.`,
      whatGuestsEventuallyDiscover: `${bp.postCrimeTwist}`,
    },
    {
      stepNumber: 4,
      timeWindow: 'Minutes Later · Physical Traces & Contradictions',
      phaseTitle: `4. ${discoverer?.name || 'Scene Witness'} Spots the Contradiction`,
      location: loreList[2]?.chamberName || victimLore.chamberName,
      whatActuallyHappened: `${discoverer?.name || 'A sharp-eyed witness'} reached the scene and noticed physical evidence (${ev2?.title || 'key exhibit'} and ${ev3?.title || 'timeline clue'}) refuting the staged narrative.`,
      whatWitnessesBelieved: `Conflicting parties clung to rehearsed clock times, locked doors, or polite alibis.`,
      whatGuestsInitiallySuspect: `Six exhibits appear scattered across four unrelated books until Chapter II’s interrogation unlocks their hidden forensic notes.`,
      whatGuestsEventuallyDiscover: `Every exhibit aligns into one timeline—separating deliberate staging by ${effectiveCulpritName} from genuine witness panic.`,
    },
    {
      stepNumber: 5,
      timeWindow: 'Late Evening · Six-Word Fragment & Coded Books',
      phaseTitle: '5. Silencing the Trail & The Secret Behind the Clock',
      location: loreList[3]?.chamberName || 'Reference Shelves & Clock',
      whatActuallyHappened: `To preserve the truth against altered alibis, the full account of ${victimName} and ${effectiveCulpritName} was indexed across ${bookTitles.join(', ')} under the rule "${chapter4FinalMessageTarget}".`,
      whatWitnessesBelieved: `None of the six witnesses held all four book coordinates; each knew only their fragment of the night.`,
      whatGuestsInitiallySuspect: `Guests solve the mixed quiz and six-word clue ("${sixWordSentence}") before realizing all four books chronicle the same fatal hour.`,
      whatGuestsEventuallyDiscover: `Decoding the Codex coordinates leads straight behind the clock to ${victimName}’s final dispatch.`,
    },
    {
      stepNumber: 6,
      timeWindow: 'Closing Seal · Epilogue & Secret of Time',
      phaseTitle: `6. ${victimName}’s Record Restored & Unified by TIME`,
      location: 'Epilogue & Personal Archive',
      whatActuallyHappened: `${tableLabel} unseals the complete record: ${effectiveCulpritName}’s guilt is established, every red herring dissolved, and all four books reveal their shared bond in TIME.`,
      whatWitnessesBelieved: `What once looked like scattered literary echoes becomes one watertight verdict.`,
      whatGuestsInitiallySuspect: `Even at the end of Chapter IV, the deeper bond uniting the four chosen shelves remains hidden until the Last Page.`,
      whatGuestsEventuallyDiscover: `Across all four shelves, every delay, stopped watch, raced journey, or memory gap turned upon TIME.`,
    },
  ];

  const witnessDossiers: ArchivistWitnessDossier[] = witnesses.map((w, idx) => {
    const hd = chapter2HostData[w.id];
    const isCulpritMatch = culpritWitnessMatch?.id === w.id;
    const assignedRole = isCulpritMatch
      ? `The True Culprit Concealed Among the Witnesses (${effectiveCulpritName})`
      : roleTemplates[idx % roleTemplates.length];

    return {
      witnessId: w.id,
      name: w.name,
      bookTitle: w.origin,
      actualInvolvement: isCulpritMatch
        ? `Directly responsible: ${effectiveCulpritName} ${bp.weaponOrMethod}, then offered composed explanations to steer suspicion elsewhere.`
        : `${assignedRole}. Present across ${STORY_WORLD_LORE[selectedStoryIds.find((sid) => getStoryCatalogEntry(sid).title === w.origin) || victimStoryId]?.chamberName || 'the evening chambers'}; ${hd?.secret || 'held crucial personal context.'}`,
      personallyWitnessed: w.statement,
      knownButConcealed: hd?.secret || `Held back private complications linking them to ${victimName}.`,
      incorrectlyBelieved: isCulpritMatch
        ? `Believed no table of investigators would connect physical traces (${ev0?.title}, ${ev1?.title}) across four different literary shelves.`
        : `Assumed their own private secret or limited viewpoint was the central crisis, missing how ${effectiveCulpritName} exploited the confusion.`,
      motiveForWithholding: hd?.investigativeSignificance || `Protected pride, reputation, loyalty, or fear of exposure under "${themeTitle}".`,
      relationshipToAlice: `Connected to ${victimName} (${victimLore.title}) through shared corridors, intercepted correspondence, or competing interests around "${themeTitle}".`,
      connectionToCulpritAndRescuer: `Cross-referenced against ${effectiveCulpritName} and ${intermediary?.name || 'the circle of witnesses'}: ${hd?.answerA || w.questionA}`,
      importanceToMystery: hd?.investigativeSignificance || `Supplies a vital piece of the evening’s timeline and forces tests against physical exhibits.`,
    };
  });

  const evidenceChain: ArchivistEvidenceDossier[] = evidence.map((ev, idx) => {
    const linkedWitness = witnesses[idx % Math.max(1, witnesses.length)];
    return {
      evidenceId: ev.id,
      title: `${ev.numberLabel} · ${ev.title}`,
      origin: `${linkedWitness?.origin || victimLore.title} shelf`,
      handledOrDiscoveredBy: linkedWitness
        ? `Examined around ${linkedWitness.name}’s testimony and movements`
        : `Recovered inside ${victimLore.chamberName}`,
      whatActuallyHappened: ev.description,
      whyInitiallySuspicious: `At first glance, ${ev.title.toLowerCase()} invites an easy surface accusation against an innocent caller near ${victimLore.chamberName}.`,
      whatItReallyReveals: `When tested beside ${linkedWitness?.name || 'the witnesses'}’s secret (${chapter2HostData[linkedWitness?.id]?.secret || themeTitle}), it dismantles false alibis and points straight toward ${effectiveCulpritName}’s method (${bp.weaponOrMethod}).`,
      whenAndHowGuestsUnderstand: `Chapter II evidence scrutiny + interrogation unlocks its real meaning; Chapter IV confirms how it locks ${victimName}’s final record.`,
    };
  });

  const redHerringsExplained: ArchivistRedHerring[] = [
    {
      title: `Surface Blame Placed on ${misdirectionWitness?.name || 'an Evasive Witness'}`,
      surfaceSuspicion: `${misdirectionWitness?.name || 'One vocal witness'} seems defensive, evasive, or emotionally compromised—inviting quick suspicion.`,
      actualTruth: `Their evasion conceals a personal embarrassment (${chapter2HostData[misdirectionWitness?.id]?.secret || 'a private secret'}) rather than the strike against ${victimName} by ${effectiveCulpritName}.`,
    },
    {
      title: `Theme Illusion: "${themeTitle}" Misread at Face Value`,
      surfaceSuspicion: themeDescription,
      actualTruth: `${bp.crucialConfusion}`,
    },
    {
      title: 'Separated Chambers & Clocks',
      surfaceSuspicion: `Witnesses quote four different worlds and conflicting times, making the evening look fragmented.`,
      actualTruth: `Every room connected along one route (${joinedChambers}), and tampering with time, letters, or keys served to mask when ${effectiveCulpritName} struck.`,
    },
  ];

  const slotEntries = Object.values(chapter4DefaultCodeCards);
  const fourBooksAndCipherConnections = selectedStoryIds.map((sid) => {
    const cat = getStoryCatalogEntry(sid);
    const lore = STORY_WORLD_LORE[sid];
    const card = slotEntries.find((c) => c.bookId === sid);
    return {
      bookTitle: cat.title,
      symbolLabel: card?.symbolLabel || cat.symbolLabel,
      cipherWord: card?.expectedWord || 'CIPHER',
      roleInCrime: `Sets ${lore.chamberName}: contributes its distinct exhibits, witnesses, and ${lore.dangerSignature}. (${lore.clockTie})`,
    };
  });

  const chapterHostFlow: ArchivistChapterHostStep[] = [
    {
      chapterId: 'prologue',
      chapterTitle: 'Prologue · The Incident',
      whatHostKnows: `${victimName} of ${victimLore.title} was felled inside ${victimLore.chamberName} by ${effectiveCulpritName}.`,
      whatGuestsExperience: `${tableLabel} unseals the Confidential Incident Report and notes four disturbed volumes.`,
      whatGuestsLearnHere: 'Genuine foul play occurred tonight; four shelves and six witnesses hold scattered pieces.',
      whatRemainsOpen: `Victim identity (${victimName}), culprit (${effectiveCulpritName}), and the connection among the four books.`,
    },
    {
      chapterId: 'four-stories',
      chapterTitle: 'Chapter I · The Four Stories',
      whatHostKnows: `Tonight’s four books (${bookTitles.join(', ')}) form the exact literary geography of the crime.`,
      whatGuestsExperience: 'Discuss 24 clue fragments across six envelopes, match symbols to titles, and read the four restored covers.',
      whatGuestsLearnHere: `Which four literary worlds intersect tonight (${bookTitles.join(', ')}).`,
      whatRemainsOpen: `Who fell victim, why, and what the six figures from these books witnessed.`,
    },
    {
      chapterId: 'witnesses',
      chapterTitle: 'Chapter II · The Witnesses & Exhibits',
      whatHostKnows: `Each witness guards a real secret; only matching their answers to ${evidence.map((e) => e.title).slice(0, 3).join(', ')} breaks the red herrings.`,
      whatGuestsExperience: 'Read six depositions, mark Unreliable Archive reliability, examine six exhibits, ask one question each, pose the Extraordinary Question, and file the Report.',
      whatGuestsLearnHere: `${victimName}’s identity/harm is genuine, who hid private secrets, and which timelines contradict.`,
      whatRemainsOpen: `Confirmation of ${effectiveCulpritName}’s full scheme and the concealed dispatch behind the clock.`,
    },
    {
      chapterId: 'six-word-story',
      chapterTitle: 'Chapter III · The Six-Word Story',
      whatHostKnows: `The mixed quiz tests knowledge of all four selected books; the restored phrase ("${sixWordSentence}") crystallizes the central tension.`,
      whatGuestsExperience: 'Complete mixed examination turns to earn six word envelopes and arrange the six-word sentence.',
      whatGuestsLearnHere: 'The distilled thematic sentence pointing straight toward the hidden motive behind closed doors.',
      whatRemainsOpen: 'Where the final written dispatch is hidden and the complete chronological solution.',
    },
    {
      chapterId: 'final-cipher',
      chapterTitle: 'Chapter IV · The Final Cipher',
      whatHostKnows: `Ordering the four selected books by publication year and decoding the Reference Codex yields "${chapter4FinalMessageTarget}".`,
      whatGuestsExperience: 'Match four dossiers, align chronology, solve twelve page/line/word riddles, recover the hidden letter, and read the Mystery Reveal.',
      whatGuestsLearnHere: `The exact dispatch concerning ${victimName}, why ${effectiveCulpritName} acted, and how every witness fit.`,
      whatRemainsOpen: 'Only the Archivist’s Last Page uniting all four books under TIME.',
    },
    {
      chapterId: 'epilogue',
      chapterTitle: 'Epilogue · The Truth & TIME',
      whatHostKnows: 'Now every factual thread, witness motive, and red herring can be discussed openly alongside the Personal Archive Keepsake.',
      whatGuestsExperience: 'Review the Official Reconstruction, Closing Words, personalized Certificates, Personal Archive, and the secret of TIME.',
      whatGuestsLearnHere: `Complete closure on ${victimName} and why ${bookTitles.join(', ')} all belonged to TIME.`,
      whatRemainsOpen: 'None — the Archive is restored and recorded.',
    },
  ];

  return {
    title: `THE ARCHIVIST’S TRUE ACCOUNT · ${victimName.toUpperCase()}`,
    subtitle: `Strict Host-Only Story Bible · ${bookTitles.join(' · ')}`,
    whatReallyHappenedSummary,
    tenDefinitiveTruths,
    chronologicalPhases,
    witnessDossiers,
    evidenceChain,
    redHerringsExplained,
    fourBooksAndCipherConnections,
    sixWordAndClockBridge: `The six-word truth ("${sixWordSentence}") pins down the core paradox of "${themeTitle}", while decoding ${bookTitles.join(', ')} in chronological publication order reveals "${chapter4FinalMessageTarget}"—leading straight to ${victimName}’s final dispatch.`,
    chapterHostFlow,
  };
}

export function buildEightStoryGuestExplanation(
  input: EightStoryResolutionInput,
  roster?: ReturnType<typeof getTableInvestigatorRoster>
): {
  title: string;
  paragraphs: string[];
  epilogueFinalRecord: {
    eyebrow: string;
    title: string;
    openingLines: string[];
    pivotLine: string;
    revealLines: string[];
    factualExplanations: string[];
  };
  victimLetterTitle: string;
  victimLetterBody: string;
  hostClosingSpeechParagraphs: string[];
  finalRegisterSummary: string;
} {
  const {
    selectedStoryIds,
    victimStoryId,
    victimId,
    victimName,
    themeTitle,
    themeDescription,
    witnesses,
    chapter2HostData,
    evidence,
    chapter4FinalMessageTarget,
  } = input;

  const loreList = selectedStoryIds.map((id) => STORY_WORLD_LORE[id]);
  const victimLore = STORY_WORLD_LORE[victimStoryId];
  const bp = getVictimBlueprint(victimStoryId, victimId, victimName, themeTitle);
  const culpritSameAsVictim = bp.culpritName.toLowerCase().includes(victimName.toLowerCase());
  const effectiveCulpritName = culpritSameAsVictim ? bp.alternateExternalCulprit : bp.culpritName;

  const nonVictimWitnesses = witnesses.filter(
    (w) => w.name.toLowerCase() !== victimName.toLowerCase()
  );
  const intermediary = nonVictimWitnesses[0] || witnesses[0];
  const discoverer = nonVictimWitnesses[1] || witnesses[1] || witnesses[0];
  const tableLabel = roster?.hasNamedPlayers ? roster.addressedList : 'the investigators at this table';
  const bookTitlesList = loreList.map((l) => l.title).join(', ');

  const paragraphs = [
    `Tonight, ${tableLabel} followed conflicting depositions across four distant literary rooms: ${loreList.map((l) => l.chamberName).join(', ')}.`,
    `The victim at the heart of the Archive was ${victimName} of ${victimLore.title}—and the harm struck was completely real.`,
    `Right before the silence fell, ${victimName} was ${bp.whatVictimWasDoing.charAt(0).toLowerCase() + bp.whatVictimWasDoing.slice(1)} Driven by "${themeTitle}", ${effectiveCulpritName} knew exposure meant ruin: inside ${victimLore.chamberName}, ${victimName} was ${bp.weaponOrMethod}.`,
    `While ${intermediary?.name || 'one frightened witness'} concealed a private compromise (${chapter2HostData[intermediary?.id]?.secret || 'withheld correspondence'}), physical anomalies noticed by ${discoverer?.name || 'the circle'} and six telltale exhibits—especially ${evidence[0]?.title || 'the primary exhibit'} and ${evidence[1]?.title || 'the paper trail'}—shattered every tidy alibi.`,
    `Only by matching the four books in chronological order and decoding "${chapter4FinalMessageTarget}" could the truth of ${victimName} and ${effectiveCulpritName} finally step out from behind appearances.`,
  ];

  const epilogueFinalRecord = {
    eyebrow: `First Ending · Complete Case Resolution · ${victimLore.title}`,
    title: `THE FINAL RECORD OF ${victimName.toUpperCase()}`,
    openingLines: [
      `The investigation across ${bookTitlesList} is closed.`,
      `${tableLabel.charAt(0).toUpperCase() + tableLabel.slice(1)} examined six witnesses: ${witnesses.map((w) => w.name).join(', ')}.`,
      `You tested all six physical exhibits against conflicting alibis.`,
      `And every trail led straight to ${victimLore.chamberName}.`,
    ],
    pivotLine: `${effectiveCulpritName} struck—yet the truth could not stay buried.`,
    revealLines: [
      `Victim: ${victimName} (${victimLore.title}).`,
      `Responsible Hand: ${effectiveCulpritName} — under "${themeTitle}".`,
    ],
    factualExplanations: [
      `Before the crime inside ${victimLore.chamberName}, ${victimName} was ${bp.whatVictimWasDoing.charAt(0).toLowerCase() + bp.whatVictimWasDoing.slice(1)}`,
      `Motive ("${themeTitle}"): ${bp.whyTargeted}`,
      `Fatal Act (${bp.accidentalOrIntentional}): ${victimName} was ${bp.weaponOrMethod} by ${effectiveCulpritName}.`,
      `Why witnesses sounded evasive: ${witnesses.slice(0, 3).map((w) => `${w.name} withheld "${chapter2HostData[w.id]?.secret || w.origin}"`).join('; ')}.`,
      `How the remaining witnesses broke the case: ${witnesses.slice(3).map((w) => `${w.name} exposed "${chapter2HostData[w.id]?.investigativeSignificance || themeTitle}"`).join('; ')}.`,
      `What the six exhibits (${evidence.map((e) => e.title).join(', ')}) proved: ${bp.postCrimeTwist}`,
      `What misled the room initially: ${bp.crucialConfusion}`,
    ],
  };

  const victimLetterTitle = `FINAL DISPATCH CONCERNING ${victimName.toUpperCase()}`;
  const victimLetterBody = `To ${tableLabel},

If you are reading these lines, then you carried the inquiry past every closed door between ${bookTitlesList} and decoded what remained tucked behind the clock.

Let there be no lingering doubt about ${victimName} inside ${victimLore.chamberName}. It was not rumour, and it was not an accident of ink: ${bp.whyTargeted} Under the shadow of "${themeTitle}", ${effectiveCulpritName} moved swiftly while others guarded their pride—and ${victimName} was ${bp.weaponOrMethod}.

Yet look how six figures—${witnesses.map((w) => w.name).join(', ')}—and six physical exhibits forced the truth back to the surface. ${bp.postCrimeTwist}

Keep this restored record with honour: patience at the table outlasted every disguise.

Faithfully recorded,

THE ARCHIVIST
In the matter of ${victimName}`;

  const hostClosingSpeechParagraphs = [
    `We began tonight around this table—with ${tableLabel} facing four silent books (${bookTitlesList}), six contradictory witnesses, and an unnamed crime.`,
    `Step by step, you refused to accept smooth manners, panicked excuses, or surface coincidences across ${loreList.map((l) => l.chamberName).join(', ')}.`,
    `At the centre stood ${victimName} of ${victimLore.title}, targeted by ${effectiveCulpritName} because "${themeTitle}" could not survive the daylight.`,
    `${bp.postCrimeTwist}`,
    `Every clue, exhibit, interrogation, and coded coordinate proved that patient scrutiny sees farther than haste.`,
    `May ${victimName}’s restored record stand as a lasting tribute to the sharpness of ${tableLabel}.`,
  ];

  const finalRegisterSummary = `${victimName} (${victimLore.title}) was struck by ${effectiveCulpritName} inside ${victimLore.chamberName} over "${themeTitle}" (${bp.weaponOrMethod}); ${intermediary?.name || 'six witnesses'} and ${evidence[0]?.title || 'six exhibits'} broke the alibi open.`;

  return {
    title: `THE MYSTERY OF ${victimName.toUpperCase()}`,
    paragraphs,
    epilogueFinalRecord,
    victimLetterTitle,
    victimLetterBody,
    hostClosingSpeechParagraphs,
    finalRegisterSummary,
  };
}

export function getResolvedChapterBrief(
  briefId: ChapterInvestigationBrief['id'],
  state: ArchiveProgressState,
  resolved: {
    isClassicPreset: boolean;
    victimName: string;
    victimStoryId: LiteraryStoryId;
    revealVolumes: Array<{ id: string; title: string }>;
    witnesses: WitnessProfile[];
    evidence: EvidenceItem[];
    chapter4FinalMessageTarget: string;
  },
  localGuestId?: string,
  localGuestName?: string
): ChapterInvestigationBrief {
  const roster = getTableInvestigatorRoster(state, localGuestId, localGuestName);
  const tableAddress = roster.hasNamedPlayers ? `${roster.addressedList} — ` : '';

  if (resolved.isClassicPreset) {
    const base = CHAPTER_BRIEFS[briefId];
    if (!roster.hasNamedPlayers) return base;
    return {
      ...base,
      objective: `${tableAddress}${base.objective.charAt(0).toLowerCase() + base.objective.slice(1)}`,
    };
  }

  const bookTitles = resolved.revealVolumes.map((v) => v.title);
  const bookListText = bookTitles.join(', ');
  const victimLore = STORY_WORLD_LORE[resolved.victimStoryId];
  const witnessListText = resolved.witnesses.map((w) => w.name).join(', ');
  const exhibitListShort = resolved.evidence
    .slice(0, 3)
    .map((e) => e.title)
    .join(', ');
  const chamberList = Array.from(
    new Set(
      resolved.revealVolumes
        .map((v) => STORY_WORLD_LORE[v.id as LiteraryStoryId]?.chamberName)
        .filter(Boolean)
    )
  ).join(' · ');

  switch (briefId) {
    case 'prologue':
      return {
        id: 'prologue',
        phaseLabel: 'The Incident',
        centralQuestion: 'What grave event unfolded across the Private Archive tonight?',
        objective: `${tableAddress}Assemble the fragmented briefing to learn why four literary shelves and six witnesses were swept into one genuine crime.`,
        taskSteps: [
          'Unseal your personal copy of the Archivist’s Confidential Incident Report.',
          'Note what the report confirms: real foul play, four disturbed shelves, six exhibits, and six conflicting witnesses.',
        ],
        discoveryHeading: 'AN INCIDENT CONFIRMED INSIDE THE PRIVATE WING',
        discoverySummary: `${roster.hasNamedPlayers ? `${roster.addressedList} confirmed` : 'The table confirmed'} tonight’s incident briefing. Four distinct volumes wait stripped of their covers, and six figures inside them hold conflicting shards of the fatal hour.`,
      };
    case 'chapter1':
      return {
        id: 'chapter1',
        phaseLabel: 'Chapter I · The Four Stories',
        centralQuestion: 'Which four literary worlds intersect in tonight’s case?',
        objective: `${tableAddress}Match all 24 scattered clue fragments to their four missing books so you know which rooms, motives, and rules govern the crime.`,
        taskSteps: [
          'Open all six envelopes around the table—each packet carries fragments from different shelves.',
          'Compare notes aloud, match each unknown emblem to its volume, and restore all four titles.',
        ],
        discoveryHeading: 'THE FOUR VOLUMES RESTORED',
        discoverySummary: `${bookListText} now stand back upon the shelf. Their four rooms (${chamberList}) intersect tonight—and six figures drawn directly from these pages await questioning in Chapter II.`,
      };
    case 'chapter2':
      return {
        id: 'chapter2',
        phaseLabel: 'Chapter II · The Witnesses',
        centralQuestion: `Who fell inside ${victimLore?.chamberName || 'the Archive'}, was foul play genuine, and how do these exhibits break the alibis?`,
        objective: `${tableAddress}Weigh statements from ${witnessListText} against exhibits such as ${exhibitListShort} to uncover what was concealed and file your report.`,
        taskSteps: [
          `Read all six depositions carefully—mark contradictory or evasive accounts using the Unreliable Archive tags.`,
          `Inspect every physical exhibit (${exhibitListShort}, and three more) for tampering, false timing, or missing correspondence.`,
          'Question each witness once, pose your Extraordinary Question, and complete the 8-step Investigators’ Report.',
        ],
        discoveryHeading: 'DEPOSITIONS & EXHIBITS FILED — CULPRIT STILL VEILED',
        discoverySummary: `You weighed six conflicting voices (${witnessListText}) and traced physical anomalies across ${victimLore?.chamberName || 'the scene'}—yet whose hand ultimately struck ${resolved.victimName}, and why each witness concealed part of the night, remains sealed until Chapter IV.`,
      };
    case 'chapter3':
      return {
        id: 'chapter3',
        phaseLabel: 'Chapter III · The Six-Word Story',
        centralQuestion: `What hidden six-word truth binds ${bookListText} together?`,
        objective: `${tableAddress}Answer the mixed literary examination drawn from ${bookListText} to recover six withheld words and clarify the motive behind closed doors.`,
        taskSteps: [
          `Take turns answering the examination questions pulled across ${bookListText} to earn all six sealed word envelopes.`,
          'Arrange the six words into one sentence revealing what silenced the victim and verify it with the table.',
        ],
        discoveryHeading: 'THE SIX-WORD STORY RESTORED',
        discoverySummary: `The six-word statement cuts through every polite diversion across ${bookListText}. Next, four coded dossiers in Chapter IV hold the exact coordinates hiding ${resolved.victimName}’s final dispatch.`,
      };
    case 'chapter4':
      return {
        id: 'chapter4',
        phaseLabel: 'Chapter IV · The Final Cipher',
        centralQuestion: `Where is ${resolved.victimName}’s final record hidden—and who truly engineered the crime?`,
        objective: `${tableAddress}Restore the Lost Catalogue by publication year, decode the Reference Codex words across ${bookListText}, and unseal the full truth.`,
        taskSteps: [
          'Match all four emblem dossiers to their books and arrange them from earliest publication date to latest.',
          `Solve the numerical Codex coordinates to uncover "${resolved.chapter4FinalMessageTarget}" and open the complete truth of ${resolved.victimName}.`,
        ],
        discoveryHeading: `FINAL DISPATCH RECOVERED — ${resolved.victimName.toUpperCase()}’S TRUTH UNSEALED`,
        discoverySummary: `Decoding "${resolved.chapter4FinalMessageTarget}" recovered the final dispatch concerning ${resolved.victimName} (${victimLore?.title}) and revealed every culprit, accomplice, exhibit, and witness motive across ${bookListText}.`,
      };
    case 'epilogue':
      return {
        id: 'epilogue',
        phaseLabel: 'Epilogue · The Truth & Final Page',
        centralQuestion: `What happened to ${resolved.victimName}—and what single secret unites ${bookListText}?`,
        objective: `${tableAddress}Review the official reconstruction of ${resolved.victimName}’s case, claim your personalized Archive dossiers, and unseal the Archivist’s Last Page.`,
        taskSteps: [
          `Read the Final Record and Archivist’s Closing Words tailored to ${resolved.victimName}’s case.`,
          'Unseal the Archivist’s Last Page to uncover the universal secret linking all four shelves.',
        ],
        discoveryHeading: `CASE CLOSED — ${resolved.victimName.toUpperCase()}’S ARCHIVE RESTORED`,
        discoverySummary: `All six witnesses, six exhibits, and four volumes (${bookListText}) now stand reconciled around ${resolved.victimName}’s restored dossier—leaving only the Archivist’s Last Page on TIME.`,
      };
  }
}
