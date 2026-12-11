import {
  ArchiveProgressState,
  ArchivistPrivateDeskState,
  PrivateDeskDrawerId,
  PrivateDeskItem,
  PrivateDeskObjectId,
  PrivateDeskSoundCueId,
} from '../types/archive';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import { archiveAudio } from '../utils/sound';

export interface PrivateDeskDrawerMeta {
  id: PrivateDeskDrawerId;
  roman: string;
  escutcheon: string;
  title: string;
  shortLabel: string;
  description: string;
  compartmentHint: string;
}

export const PRIVATE_DESK_DRAWERS: PrivateDeskDrawerMeta[] = [
  {
    id: 'announcements',
    roman: 'I',
    escutcheon: 'I · NOTICES',
    title: 'Prepared Announcements',
    shortLabel: 'Announcements',
    description: 'Table salutations, supper pauses, pacing reminders, and formal notices.',
    compartmentHint: 'Upper Left Mahogany Drawer · Cream Laid Stationery',
  },
  {
    id: 'witness-intros',
    roman: 'II',
    escutcheon: 'II · WITNESSES',
    title: 'Witness Introductions',
    shortLabel: 'Witness Intros',
    description: 'Dramatic host introductions for summoned literary witnesses.',
    compartmentHint: 'Center-Left Folio Drawer · Ribbon-Tied Dossiers',
  },
  {
    id: 'sound-cues',
    roman: 'III',
    escutcheon: 'III · ACOUSTICS',
    title: 'Acoustic & Sound Cues',
    shortLabel: 'Sound Cues',
    description: 'Practical acoustic cues, desk bell strikes, chimes, and hearth atmosphere.',
    compartmentHint: 'Center Brass Drawer · Resonance & Chime Ledger',
  },
  {
    id: 'chapter-transitions',
    roman: 'IV',
    escutcheon: 'IV · ACTS',
    title: 'Chapter Transitions',
    shortLabel: 'Transitions',
    description: 'Theatrical narrative bridges guiding the table from one chapter to the next.',
    compartmentHint: 'Center-Right Act Drawer · Wax-Ribboned Scripts',
  },
  {
    id: 'final-reveals',
    roman: 'V',
    escutcheon: 'V · REVEALS',
    title: 'Final Reveals & Closures',
    shortLabel: 'Final Reveals',
    description: 'Climax confessions, true chronologies, and Professor Hootsworth’s closing words.',
    compartmentHint: 'Locked Lower-Right Drawer · Crimson Seal Archive',
  },
];

export interface PrivateDeskSoundCueMeta {
  id: PrivateDeskSoundCueId;
  label: string;
  durationHint: string;
  description: string;
}

export const PRIVATE_DESK_SOUND_CUES: PrivateDeskSoundCueMeta[] = [
  {
    id: 'none',
    label: 'Silent / Paper Only',
    durationHint: 'Quiet',
    description: 'Deliver or read without accompanying audio.',
  },
  {
    id: 'brass-bell',
    label: 'Brass Desk Bell',
    durationHint: '2.0s Resonance',
    description: 'Crisp antique brass chime to draw all eyes to the head of the table.',
  },
  {
    id: 'archival-chime',
    label: 'Archival Sanctuary Chime',
    durationHint: '1.5s Warm Chord',
    description: 'Ascending G-major chord marking a restored volume or opened chamber.',
  },
  {
    id: 'key-lock',
    label: 'Heavy Iron Lock Turn',
    durationHint: '1.2s Brass/Iron',
    description: 'Turn of an antique tumbler lock when sealing or unsealing a secret.',
  },
  {
    id: 'book-flip',
    label: 'Leather Folio Page Turn',
    durationHint: '0.8s Parchment',
    description: 'Crisp rustle of thick archival vellum leaves turning.',
  },
  {
    id: 'page-turn',
    label: 'Soft Envelope Unfold',
    durationHint: '0.3s Paper',
    description: 'Delicate paper crease sound for breaking wax seals and unfolding notes.',
  },
  {
    id: 'pocket-tick',
    label: 'Brass Pocket Watch Strike',
    durationHint: '0.1s Chronometer',
    description: 'Precise mechanical escapement tick before a timed transition.',
  },
  {
    id: 'lock-click',
    label: 'Cabinet Latch Click',
    durationHint: '0.2s Clasp',
    description: 'Subtle brass clasp release for quiet moments.',
  },
  {
    id: 'hearth-crackling',
    label: 'Hearth Firelight Ambience',
    durationHint: 'Continuous',
    description: 'Switches the archive soundscape to warm crackling library hearth embers.',
  },
  {
    id: 'midnight-ambient',
    label: 'Midnight Archive Score',
    durationHint: 'Continuous',
    description: 'Restores the candlelit evening chamber underscore.',
  },
];

export interface PrivateDeskObjectMeta {
  id: PrivateDeskObjectId;
  name: string;
  subtitle: string;
  description: string;
  curatorTip: string;
}

export const PRIVATE_DESK_OBJECTS: PrivateDeskObjectMeta[] = [
  {
    id: 'brass-bell',
    name: 'Antique Brass Desk Bell',
    subtitle: 'Table Summons · Striker Live',
    description: 'Forged in Sheffield around 1884. One press carries across candlelight and dinner conversation alike.',
    curatorTip: 'Click to strike the bell cleanly and alert Professor Hootsworth.',
  },
  {
    id: 'wax-seal',
    name: 'Crimson Archive Signet',
    subtitle: 'Seal Stamp · Burgundy Beeswax',
    description: 'Carved brass crest bearing the owl-and-folio sigil. Nothing leaves this desk officially until stamped.',
    curatorTip: 'Click to press an archival wax impression or prepare a letter for deliberate reveal.',
  },
  {
    id: 'pocket-watch',
    name: 'No. 14 Hunter Pocket Watch',
    subtitle: 'Chronometer · Evening Pacing',
    description: 'Stops stubbornly at eleven minutes past the hour whenever an inconsistency goes unnoticed.',
    curatorTip: 'Click to chime the escapement tick and check how many chapters remain sealed.',
  },
  {
    id: 'quill-inkwell',
    name: 'Swan-Quill & Verdigris Inkwell',
    subtitle: 'Drafting Instrument · Host Notes',
    description: 'Cut fine enough to annotate the tiniest contradiction between two witnesses without smudging parchment.',
    curatorTip: 'Click to dip ink and compose a fresh private letter or host cue.',
  },
  {
    id: 'candle-taper',
    name: 'Beeswax Study Taper',
    subtitle: 'Brass Candlestick · Illumination',
    description: 'Scented faintly with clove and old binding glue. Illuminates only the blotter while shadows guard the rest.',
    curatorTip: 'Click to trim the wick and shift between warm golden study light and deep midnight shadow.',
  },
];

export function playPrivateDeskCue(cueId: PrivateDeskSoundCueId, force = true): void {
  switch (cueId) {
    case 'brass-bell':
      archiveAudio.playBrassBell(force);
      break;
    case 'archival-chime':
      archiveAudio.playChime(force);
      break;
    case 'key-lock':
      archiveAudio.playKeyLock(force);
      break;
    case 'book-flip':
      archiveAudio.playBookFlip(force);
      break;
    case 'page-turn':
      archiveAudio.playPageTurn(force);
      break;
    case 'pocket-tick':
      archiveAudio.playTick(force);
      break;
    case 'lock-click':
      archiveAudio.playLockClick(force);
      break;
    case 'hearth-crackling':
      archiveAudio.setEnabled(true);
      archiveAudio.setAtmosphereScene('hearth-fire');
      break;
    case 'midnight-ambient':
      archiveAudio.setEnabled(true);
      archiveAudio.setAtmosphereScene(null);
      break;
    case 'none':
    default:
      break;
  }
}

export function createDefaultPrivateDeskItems(): PrivateDeskItem[] {
  return [
    // Drawer I — Prepared Announcements
    {
      id: 'desk-ann-opening',
      drawerId: 'announcements',
      folderLabel: 'Evening Opening',
      kind: 'announcement',
      title: 'Welcome by Candlelight',
      subtitle: 'Opening Salutation · Before Prologue Unfolds',
      body:
        'Good evening, my esteemed investigators.\n\nSet your spectacles straight and leave the ordinary hour at the threshold. Tonight the Archive has suffered an unnatural theft: someone among the bound volumes has severed a page, altered a witness’s memory, and tampered with Time itself.\n\nTake your places, pour your first glass, and listen closely—for every word upon this table matters.',
      hostStageNote:
        'Stand beside the head candle, strike the brass bell once, and wait two full beats of silence before reading.',
      soundCueId: 'brass-bell',
      linkedChapterId: 'prologue',
      sealCode: 'OPEN',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-ann-dinner-pause',
      drawerId: 'announcements',
      folderLabel: 'Supper Etiquette',
      kind: 'announcement',
      title: 'Pause for the Course & Ledger Ink',
      subtitle: 'Table Service · Mid-Evening Notice',
      body:
        'Investigators, lay down your fountain pens for a brief interlude while our table course is served.\n\nKeep your personal leather notebooks close at hand, speak freely of suspicions already uncovered, and do not unseal the next chapter folio until Professor Hootsworth rings again.',
      hostStageNote:
        'Ideal while serving starter or risotto; pairs warmly with crackling hearth ambience.',
      soundCueId: 'hearth-crackling',
      sealCode: 'SUPR',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-ann-time-warning',
      drawerId: 'announcements',
      folderLabel: 'Evening Pacing',
      kind: 'letter',
      title: 'The Ten-Minute Chronometer Notice',
      subtitle: 'Gentle Host Nudge · Final Deliberation',
      body:
        'The Archive’s long-case clock is nearing the final chime.\n\nIf a contradiction remains unresolved in your notes, examine the dates and alibis side by side now. No witness testimony should be left unweighed before we turn the final lock.',
      hostStageNote:
        'Read softly or reveal to table devices when guests linger more than ten minutes on a single deduction.',
      soundCueId: 'pocket-tick',
      sealCode: 'TIME',
      revealed: false,
      dismissedByGuestIds: {},
    },

    // Drawer II — Witness Introductions
    {
      id: 'desk-wit-white-rabbit',
      drawerId: 'witness-intros',
      folderLabel: 'Wonderland Dossier',
      kind: 'dossier',
      title: 'The White Rabbit',
      subtitle: 'Witness I · Alice’s Adventures in Wonderland',
      body:
        'First to step breathless beneath the study lamp is the White Rabbit—gloves pressed tight against a waistcoat pocket whose watch refuses to keep honest hours.\n\nHe swears he was merely passing the eastern corridor in desperate haste, yet why did his pocket watch stop at the exact minute our theft occurred?',
      hostStageNote:
        'Check your pocket watch prop while reading. Pause when asking the question.',
      soundCueId: 'pocket-tick',
      linkedChapterId: 'witnesses',
      linkedWitnessId: 'white-rabbit',
      sealCode: 'WRBT',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-wit-hatter',
      drawerId: 'witness-intros',
      folderLabel: 'Wonderland Dossier',
      kind: 'dossier',
      title: 'The Mad Hatter',
      subtitle: 'Witness II · Alice’s Adventures in Wonderland',
      body:
        'Observe next the Mad Hatter, smelling faintly of cold Darjeeling and beeswax. Time quarrelled with him long ago, leaving his tea-hour perpetually frozen at six o’clock.\n\nListen to his riddles carefully: beneath the nonsense sits a precise observation about who crossed the threshold.',
      hostStageNote:
        'Deliver briskly with theatrical eyebrows; reveal only when Chapter II opens.',
      soundCueId: 'page-turn',
      linkedChapterId: 'witnesses',
      linkedWitnessId: 'mad-hatter',
      sealCode: 'HATR',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-wit-gatsby',
      drawerId: 'witness-intros',
      folderLabel: 'West Egg Dossier',
      kind: 'dossier',
      title: 'Jay Gatsby',
      subtitle: 'Witness III · The Great Gatsby',
      body:
        'From across a candlelit lawn steps Jay Gatsby—impeccably tailored, calm as deep water, and haunted by a single green lantern gleaming across the bay.\n\nAsk him why an invitation went unanswered and why a torn corner of gilt stationery turned up beside his garden balustrade.',
      hostStageNote:
        'Lower your voice on “old sport” if doing an aside; keep calm and poised.',
      soundCueId: 'book-flip',
      linkedChapterId: 'witnesses',
      linkedWitnessId: 'jay-gatsby',
      sealCode: 'GTSB',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-wit-nurse',
      drawerId: 'witness-intros',
      folderLabel: 'Verona Dossier',
      kind: 'dossier',
      title: 'The Nurse',
      subtitle: 'Witness IV · Romeo & Juliet',
      body:
        'Here enters Juliet’s faithful Nurse, clutching a folded ribbon and speaking faster when anxious.\n\nShe guards every secret carried between two houses, yet even the sharpest memory bends under loyalty. Weigh what she volunteers against what she omits.',
      hostStageNote:
        'Emphasize her loyalty and hurry; invite guests to ask her only their sharpest question.',
      soundCueId: 'page-turn',
      linkedChapterId: 'witnesses',
      linkedWitnessId: 'the-nurse',
      sealCode: 'NURS',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-wit-creature',
      drawerId: 'witness-intros',
      folderLabel: 'Geneva Dossier',
      kind: 'dossier',
      title: 'The Creature',
      subtitle: 'Witness V · Frankenstein',
      body:
        'Do not recoil from the tall shadow standing beyond the hearth. The Creature speaks with austere precision, having studied every letter in the Archive’s shelves by winter candlelight.\n\nHe observes mortals without vanity—and noticed a figure carrying an unlit lantern when everyone else claimed to be asleep.',
      hostStageNote:
        'Slow your cadence; let a moment of hush settle before delivering the final sentence.',
      soundCueId: 'hearth-crackling',
      linkedChapterId: 'witnesses',
      linkedWitnessId: 'the-creature',
      sealCode: 'CRTR',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-wit-walton',
      drawerId: 'witness-intros',
      folderLabel: 'Geneva Dossier',
      kind: 'dossier',
      title: 'Captain Robert Walton',
      subtitle: 'Witness VI · Frankenstein',
      body:
        'Last before our desk stands Captain Robert Walton, frost still clinging to his logbook margin.\n\nA chronicler by discipline, he records exact bearings, candle hours, and footsteps heard above deck—yet even a captain’s log may hide an ink smudge made in haste.',
      hostStageNote:
        'Tap the open folio twice to imitate his shipboard log.',
      soundCueId: 'book-flip',
      linkedChapterId: 'witnesses',
      linkedWitnessId: 'robert-walton',
      sealCode: 'WLTN',
      revealed: false,
      dismissedByGuestIds: {},
    },

    // Drawer III — Acoustic & Sound Cues
    {
      id: 'desk-cue-bell',
      drawerId: 'sound-cues',
      folderLabel: 'Table Signals',
      kind: 'cue-card',
      title: 'Cue I · Brass Desk Bell Strike',
      subtitle: 'Attention Signal · Clear & Ceremonial',
      body:
        '“Gentlemen and ladies—the Archivist calls the room to order.”\n\nTrigger this bell whenever table chatter swells before a chapter reading, a witness summons, or an urgent sealed dispatch.',
      hostStageNote:
        'Host-only acoustic cue. Use the Play Sound button or click the physical Brass Bell on the desk blotter.',
      soundCueId: 'brass-bell',
      sealCode: 'BELL',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-cue-chime',
      drawerId: 'sound-cues',
      folderLabel: 'Discovery Signals',
      kind: 'cue-card',
      title: 'Cue II · Sanctuary Chime',
      subtitle: 'Deduction Confirmed · Warm Harmonic',
      body:
        'Play this gentle ascending chord when the investigators correctly match all four restored volumes or uncover a pivotal contradiction on the Living Timeline.',
      hostStageNote:
        'Best paired with Professor Hootsworth nodding approvingly from the rail.',
      soundCueId: 'archival-chime',
      sealCode: 'CHIM',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-cue-hearth',
      drawerId: 'sound-cues',
      folderLabel: 'Room Atmosphere',
      kind: 'cue-card',
      title: 'Cue III · Crackling Library Hearth',
      subtitle: 'Continuous Underscore · Victorian Drawing Room',
      body:
        'Shifts the room’s soundscape into warm library firelight—ideal during Chapter II witness interviews, quiet deliberation, or the Secret Reading Room interlude.',
      hostStageNote:
        'Leaves guests immersed without distracting melody during heavy reading.',
      soundCueId: 'hearth-crackling',
      sealCode: 'FIRE',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-cue-lock',
      drawerId: 'sound-cues',
      folderLabel: 'Chamber Seals',
      kind: 'cue-card',
      title: 'Cue IV · Turning the Brass Vault Lock',
      subtitle: 'Physical Transition · Suspense Accent',
      body:
        'Trigger this mechanical key turn as you unlock Chapter IV, close The Secret Reading Room for the night, or reveal a locked dossier.',
      hostStageNote:
        'Wait one beat after the lock sound before speaking your transition line.',
      soundCueId: 'key-lock',
      sealCode: 'LOCK',
      revealed: false,
      dismissedByGuestIds: {},
    },

    // Drawer IV — Chapter Transitions
    {
      id: 'desk-trans-1',
      drawerId: 'chapter-transitions',
      folderLabel: 'Prologue → Chapter I',
      kind: 'letter',
      title: 'Transition I · Opening the Four Portfolios',
      subtitle: 'Act I Bridge · Recovering the Stolen Spine',
      body:
        'The candle smoke settles, and the table grows quiet.\n\nBefore you lie four unmarked portfolios bearing fragments torn from classic literature’s most guarded shelves. Reconstruct which story belongs to each emblem—for until the titles are named, no witness can be summoned.',
      hostStageNote:
        'Trigger right as you unlock Chapter I in the Host Control Desk.',
      soundCueId: 'book-flip',
      linkedChapterId: 'four-stories',
      sealCode: 'ACT1',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-trans-2',
      drawerId: 'chapter-transitions',
      folderLabel: 'Chapter I → Chapter II',
      kind: 'letter',
      title: 'Transition II · Summoning the Six Witnesses',
      subtitle: 'Act II Bridge · Into the Testimony Chamber',
      body:
        'With the four volumes identified, dust lifts from the Archive’s witness bench.\n\nSix voices step forward from the margins, each insisting upon their innocence and each concealing a telltale detail. Compare their words carefully—their timelines will not both hold true.',
      hostStageNote:
        'Pair with hearth firelight ambience while guests inspect Chapter II witness cards.',
      soundCueId: 'archival-chime',
      linkedChapterId: 'witnesses',
      sealCode: 'ACT2',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-trans-3',
      drawerId: 'chapter-transitions',
      folderLabel: 'Chapter II → Chapter III',
      kind: 'letter',
      title: 'Transition III · Six Words Under the Lamp',
      subtitle: 'Act III Bridge · The Shortened Confession',
      body:
        'Your cross-examination has rattled the false alibis.\n\nYet one final shard remains hidden inside six sealed words. Answer the Archive’s examination accurately to claim each envelope, then assemble the confession in its true order.',
      hostStageNote:
        'Cue before starting the Chapter III table examination rounds.',
      soundCueId: 'brass-bell',
      linkedChapterId: 'six-word-story',
      sealCode: 'ACT3',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-trans-4',
      drawerId: 'chapter-transitions',
      folderLabel: 'Chapter III → Chapter IV',
      kind: 'letter',
      title: 'Transition IV · Unsealing the Final Cipher',
      subtitle: 'Act IV Bridge · Book, Chronology & Code',
      body:
        'Six words lie face-up upon the green baize, pointing straight toward a deeper Vault.\n\nOrder the volumes chronologically, crack the numerical references concealed inside each restored book, and assemble the final four-part sentence before midnight strikes.',
      hostStageNote:
        'Use Heavy Iron Lock Turn as guests switch into Chapter IV.',
      soundCueId: 'key-lock',
      linkedChapterId: 'final-cipher',
      sealCode: 'ACT4',
      revealed: false,
      dismissedByGuestIds: {},
    },

    // Drawer V — Final Reveals
    {
      id: 'desk-rev-victim',
      drawerId: 'final-reveals',
      folderLabel: 'Climax · Identity',
      kind: 'sealed-reveal',
      title: 'Final Reveal I · Who Vanished from the Margin',
      subtitle: 'Host Climax · Victim & Torn Page Disclosure',
      body:
        'At last the wax seal breaks.\n\nLook closely at the torn vellum retrieved from the fourth envelope: the vanished soul was never merely misplaced—she was excised deliberately from the ledger before the ink could dry, leaving only her initials pressed faintly into the blotting leather.',
      hostStageNote:
        'Do NOT reveal until Chapter IV Final Message is solved or the evening reaches the Epilogue.',
      soundCueId: 'archival-chime',
      linkedChapterId: 'epilogue',
      sealCode: 'VICT',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-rev-motive',
      drawerId: 'final-reveals',
      folderLabel: 'Climax · Motive',
      kind: 'sealed-reveal',
      title: 'Final Reveal II · The Secret Motive & Tampered Time',
      subtitle: 'Host Climax · Why the Clocks Were Altered',
      body:
        'Every contradiction on the Living Timeline converges upon one confession: the culprit altered the clock hands not to steal wealth, nor out of idle malice, but to erase the moment an unreturned letter would have changed two fates forever.\n\nWhen Time is bent in desperation, every witness remembers a slightly crooked hour.',
      hostStageNote:
        'Speak slowly; wait for gasps or recognition around the table before unlocking the Epilogue register.',
      soundCueId: 'key-lock',
      linkedChapterId: 'epilogue',
      sealCode: 'MOTV',
      revealed: false,
      dismissedByGuestIds: {},
    },
    {
      id: 'desk-rev-benediction',
      drawerId: 'final-reveals',
      folderLabel: 'Epilogue Closure',
      kind: 'sealed-reveal',
      title: 'Final Reveal III · Professor Hootsworth’s Benediction',
      subtitle: 'Closing Dispatch · Signing the Ledger',
      body:
        'The books are whole once more, their brass clasps shut against the night wind.\n\nProfessor Hootsworth dips his quill a final time beside the embers: “Stories survive not because their pages never tear, but because careful readers gather by candlelight to mend what was broken. Sign your names in the Final Register—the Archive remembers you.”',
      hostStageNote:
        'Strike the brass desk bell softly or let the hearth crackle out the final minute of the evening.',
      soundCueId: 'brass-bell',
      linkedChapterId: 'epilogue',
      sealCode: 'CLOS',
      revealed: false,
      dismissedByGuestIds: {},
    },
  ];
}

export function createDefaultArchivistPrivateDeskState(): ArchivistPrivateDeskState {
  const items = createDefaultPrivateDeskItems();
  return {
    openDrawerId: 'announcements',
    selectedItemId: items[0].id,
    candlelightBright: true,
    bellRingNonce: 0,
    waxSealPressNonce: 0,
    items,
  };
}

/**
 * Builds witness intro items synced from the active mystery's 6 selected witnesses
 * while preserving any edited custom or already-customized witness introductions.
 */
export function buildSyncedWitnessIntroItems(
  state: ArchiveProgressState,
  existingItems: PrivateDeskItem[]
): PrivateDeskItem[] {
  const resolved = resolveActiveMystery(state);
  const witnessItemsByWitnessId = new Map<string, PrivateDeskItem>();
  existingItems.forEach((item) => {
    if (item.drawerId === 'witness-intros' && item.linkedWitnessId) {
      witnessItemsByWitnessId.set(item.linkedWitnessId, item);
    }
  });

  const nonWitnessDrawerItems = existingItems.filter((item) => item.drawerId !== 'witness-intros');
  const customWitnessItems = existingItems.filter(
    (item) => item.drawerId === 'witness-intros' && (item.isCustom || !item.linkedWitnessId)
  );

  const activeWitnessEntries: PrivateDeskItem[] = resolved.witnesses.map((w, idx) => {
    const existing = witnessItemsByWitnessId.get(w.id);
    if (existing) {
      return existing;
    }
    const sealCode = w.name
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 4)
      .toUpperCase()
      .padEnd(4, 'W');
    return {
      id: `desk-wit-${w.id}`,
      drawerId: 'witness-intros',
      folderLabel: `${w.origin} Dossier`,
      kind: 'dossier',
      title: w.name,
      subtitle: `Witness ${idx + 1} · ${w.origin}`,
      body: `Step forward into the candlelight, ${w.name}.\n\n"${w.statement}"\n\nOrigin: ${w.origin}\nExamine what they volunteer—and listen closely for any detail that refuses to align with the rest of the evening.`,
      hostStageNote: `Active witness #${idx + 1} from ${w.origin}. Keep secret discrepancies in mind when guests question them.`,
      soundCueId: idx % 2 === 0 ? 'page-turn' : 'book-flip',
      linkedChapterId: 'witnesses',
      linkedWitnessId: w.id,
      sealCode,
      revealed: false,
      dismissedByGuestIds: {},
    };
  });

  return [...nonWitnessDrawerItems, ...activeWitnessEntries, ...customWitnessItems];
}
