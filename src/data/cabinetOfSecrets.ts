import {
  ArchiveProgressState,
  CabinetOfSecretsDrawer,
  CabinetOfSecretsState,
  OwlMood,
} from '../types/archive';
import { resolveActiveMystery } from './customMysteryResolver';

const ROMAN_DRAWERS = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const;

interface CuratedSecretTemplate {
  artifactTitle: string;
  sealedSecretTitle: string;
  sealedSecretBody: (victimName: string, themeTitle: string) => string;
  archivalContextNote: string;
  hootsworthReaction: string;
  hootsworthMood: OwlMood;
}

const CURATED_SECRET_BY_WITNESS: Record<string, CuratedSecretTemplate> = {
  'romeo-montague': {
    artifactTitle: 'Wax-Stained Courier Chit',
    sealedSecretTitle: 'The Unopened Yew-Gate Errand',
    sealedSecretBody: (victimName, themeTitle) =>
      `Tucked behind the brass latch lies a folded Verona delivery slip mentioning a hurried midnight courier beneath the yew trees. Though Romeo feared another tragedy of mistaken poison, he never learned whether the small vessel passed near ${victimName} carried poison or restoration—leaving the shadow of "${themeTitle}" unbroken.`,
    archivalContextNote:
      'Cross-reference with the stone-bench message and accounts of a slender glass phial carried in darkness.',
    hootsworthReaction:
      'Hoo! Romeo mistook secrecy for doom at Mantua, and he may well have misread a vessel of mercy as a vial of poison.',
    hootsworthMood: 'thinking',
  },
  'jay-gatsby': {
    artifactTitle: 'Blood-Flecked Calling Card',
    sealedSecretTitle: 'The Folded Corner Behind the Lamp',
    sealedSecretBody: (victimName) =>
      `Inside the velvet drawer rests the damp, torn corner Gatsby pocketed beside his brass reading lamp. Blinded by his own belief that every caller sought him to undo the past, he failed to notice that the crimson speck along its edge came from genuine distress surrounding ${victimName}—not idle West Egg philosophy.`,
    archivalContextNote:
      'Notice how Gatsby’s recollection of a calm philosophical visit clashes with signs of a startled flight past the curtains.',
    hootsworthReaction:
      'Ah, Mr. Gatsby—forever mistaking a storm at the door for an admirer of his green light! Look closely at the smudge he brushed aside.',
    hootsworthMood: 'surprise',
  },
  'the-creature': {
    artifactTitle: 'Charcoal Archway Observation Sheet',
    sealedSecretTitle: 'What Moonlight Revealed Beneath the Arch',
    sealedSecretBody: (victimName) =>
      `An unsigned sketch from the Ingolstadt folio records two vital truths seen through the stone arch: the warmth and unmistakable weight of genuine blood beneath ${victimName}, and a kneeling silhouette tilting a slender glass phial. The Creature withdrew before seeing whether the final drops harmed or revived the fallen figure.`,
    archivalContextNote:
      'Establishes real blood at the scene while keeping the identity and motive of the kneeling figure strictly veiled.',
    hootsworthReaction:
      'One who knows both abandonment and unnatural revival seldom misreads the threshold between true death and an unfinished act.',
    hootsworthMood: 'thinking',
  },
  'daisy-buchanan': {
    artifactTitle: 'Monogrammed Blotter Slip',
    sealedSecretTitle: 'The Crooked Silver Letter Opener',
    sealedSecretBody: (victimName) =>
      `Sealed beneath a pale ribbon is a quiet note from East Egg observing what Jay Gatsby omitted: the silver letter opener beside the blotter had been knocked askew, an inkwell overturned, and the fleeing figure outside ${victimName}’s corridor wore sheer terror—not party manners.`,
    archivalContextNote:
      'Directly undercuts Gatsby’s smooth narrative and anchors physical disturbance in the study.',
    hootsworthReaction:
      'Beneath velvet boredom, Mrs. Buchanan misses very little—especially when a brass paperweight and a crooked blade contradict her host.',
    hootsworthMood: 'speaking',
  },
  'white-rabbit': {
    artifactTitle: 'Duplicate Parchment Bottle Tag',
    sealedSecretTitle: 'The Two Distinct Vessels',
    sealedSecretBody: (victimName) =>
      `Locked away in panic is an extra inventory label from Wonderland’s corridor: every true "DRINK ME" bottle bears thick black lettering and a checkered ribbon. The second slender phial glimpsed near ${victimName} carried no Wonderland label at all—only an unfamiliar scent of bitter herbs and ozone the Rabbit dared not confess within earshot of the Queen.`,
    archivalContextNote:
      'Crucial separation between the Wonderland shrinking draught and the mysterious second phial.',
    hootsworthReaction:
      'Bless my spectacles—two bottles, not one! Fear of the Queen’s axe kept that nervous herald quiet until this very drawer slid open.',
    hootsworthMood: 'surprise',
  },
  'mad-hatter': {
    artifactTitle: 'Stopped Six-O’Clock Pocket Watch Docket',
    sealedSecretTitle: 'When the Stopped Clock Ticks Again',
    sealedSecretBody: (victimName, themeTitle) =>
      `Pinned to a tea-stained saucer card is a jagged riddle scribbled at six o’clock: shrinking potions alter height and hat-brims, never a stopped pulse. The Hatter intuited that the slender phial around ${victimName}’s fate belonged to "${themeTitle}"—a draught meant for crossing back after a timepiece stops.`,
    archivalContextNote:
      'Compare the Hatter’s stopped-clock imagery with medical, laboratory, and apothecary clues across the volumes.',
    hootsworthReaction:
      'Madness often sees straight through polite alibis! A teacup never shrinks a stopped heartbeat—what was that second draught brewed to do?',
    hootsworthMood: 'thinking',
  },
};

const ARTIFACT_TITLES_CYCLE = [
  'Sealed Linen Docket',
  'Gilt-Edged Marginalia Slip',
  'Brass-Bound Calling Card',
  'Folded Telegram Fragment',
  'Ribboned Inventory Chit',
  'Annotated Envelope Stub',
];

export function getCabinetMysterySummaryTitle(
  state: ArchiveProgressState,
  resolved = resolveActiveMystery(state)
): string {
  if (resolved.isClassicPreset) {
    return 'The Classic Literary Quartet';
  }
  return state.storyExpansionSetup?.proposedMystery?.title?.trim() || resolved.prologueTitle;
}

export function getCabinetMysteryThemeLabel(
  state: ArchiveProgressState,
  resolved = resolveActiveMystery(state)
): string {
  if (resolved.isClassicPreset) {
    return 'Apparent Finality & A Hidden Threshold';
  }
  return state.storyExpansionSetup?.proposedMystery?.themeTitle?.trim() || resolved.prologueTitle;
}

export function buildCabinetMysteryFingerprint(state: ArchiveProgressState): string {
  const resolved = resolveActiveMystery(state);
  const setup = state.storyExpansionSetup;
  const approvedStamp = setup?.activatedAt || setup?.approvedAt || setup?.status || 'classic';
  const themeLabel = getCabinetMysteryThemeLabel(state, resolved);
  return [
    resolved.isClassicPreset ? 'classic' : 'custom',
    approvedStamp,
    resolved.selectedStoryIds.join(','),
    resolved.victimStoryId,
    resolved.victimName,
    themeLabel,
    resolved.witnesses.map((w) => w.id).join(','),
  ].join('|');
}

function buildDrawerFromWitness(
  index: number,
  state: ArchiveProgressState,
  existing?: CabinetOfSecretsDrawer
): CabinetOfSecretsDrawer {
  const resolved = resolveActiveMystery(state);
  const witness = resolved.witnesses[index];
  const hostData = witness ? resolved.chapter2HostData?.[witness.id] : undefined;
  const roman = ROMAN_DRAWERS[index] || String(index + 1);

  if (!witness) {
    return {
      id: `drawer-slot-${index + 1}`,
      witnessId: `slot-${index + 1}`,
      drawerIndex: index,
      drawerNumberLabel: `DRAWER ${roman}`,
      witnessName: `Unassigned Witness ${roman}`,
      witnessOrigin: 'The Chaptered Archive',
      artifactTitle: ARTIFACT_TITLES_CYCLE[index % ARTIFACT_TITLES_CYCLE.length],
      sealedSecretTitle: 'Unclaimed Folio Note',
      sealedSecretBody:
        'Awaiting witness assignment from the approved Archive mystery configuration.',
      archivalContextNote: 'Sync the cabinet once six witnesses are assigned.',
      hootsworthReaction: 'An empty velvet tray awaits its sworn caller.',
      hootsworthMood: 'idle',
      isAvailable: existing?.isAvailable ?? false,
      isRevealed: existing?.isRevealed ?? false,
      openedByGuestIds: existing?.openedByGuestIds || {},
      madeAvailableAt: existing?.madeAvailableAt,
      revealedAt: existing?.revealedAt,
      editedByHost: false,
    };
  }

  const themeLabel = getCabinetMysteryThemeLabel(state, resolved);
  const curated = CURATED_SECRET_BY_WITNESS[witness.id];
  const fallbackArtifact = ARTIFACT_TITLES_CYCLE[index % ARTIFACT_TITLES_CYCLE.length];
  const hostSecret = hostData?.secret?.trim();
  const hostSignificance = hostData?.investigativeSignificance?.trim();
  const fallbackLine = hostData?.fallbackLine?.trim();

  const generatedTitle = curated
    ? curated.sealedSecretTitle
    : `${witness.name}’s Sealed Addendum`;

  const generatedBody = curated
    ? curated.sealedSecretBody(resolved.victimName, themeLabel)
    : hostSecret
      ? `${hostSecret} Set beside the case of ${resolved.victimName} ("${themeLabel}"), this private slip from ${witness.origin} clarifies what was withheld during initial questioning.`
      : `A sealed dossier note from ${witness.origin} belonging to ${witness.name}, preserving an unspoken detail linked to ${resolved.victimName} and the mystery of "${themeLabel}".`;

  const generatedContext = curated
    ? curated.archivalContextNote
    : hostSignificance ||
      fallbackLine ||
      `Cross-check this addendum against ${witness.name}’s sworn statement and Chapter II exhibits.`;

  const generatedReaction = curated
    ? curated.hootsworthReaction
    : `Hoo—pay sharp attention to ${witness.name} of ${witness.origin}! What a witness tucks inside a locked drawer often speaks louder than their first oath.`;

  const generatedMood: OwlMood = curated
    ? curated.hootsworthMood
    : index % 2 === 0
      ? 'thinking'
      : 'surprise';

  return {
    id: `drawer-${witness.id}`,
    witnessId: witness.id,
    drawerIndex: index,
    drawerNumberLabel: `DRAWER ${roman}`,
    witnessName: witness.name,
    witnessOrigin: witness.origin,
    witnessPortraitUrl: witness.portraitUrl,
    artifactTitle: curated ? curated.artifactTitle : fallbackArtifact,
    sealedSecretTitle: generatedTitle,
    sealedSecretBody: generatedBody,
    archivalContextNote: generatedContext,
    hootsworthReaction: generatedReaction,
    hootsworthMood: generatedMood,
    isAvailable: existing?.isAvailable ?? false,
    isRevealed: existing?.isRevealed ?? false,
    openedByGuestIds: existing?.openedByGuestIds || {},
    madeAvailableAt: existing?.madeAvailableAt,
    revealedAt: existing?.revealedAt,
    editedByHost: false,
  };
}

export function createDefaultCabinetOfSecretsState(
  state?: ArchiveProgressState
): CabinetOfSecretsState {
  if (!state) {
    return {
      drawers: [],
      hootsworthReactionsEnabled: true,
      cabinetNotice:
        'Six brass-numbered drawers hold unclaimed notes left behind by tonight’s witnesses. Each drawer stays bolted until the Host grants access and breaks its wax seal.',
      mysteryFingerprint: '',
      lastSyncedAt: new Date().toISOString(),
    };
  }

  const drawers = Array.from({ length: 6 }, (_, idx) => buildDrawerFromWitness(idx, state));
  return {
    drawers,
    hootsworthReactionsEnabled: true,
    cabinetNotice:
      'Six brass-numbered drawers hold unclaimed notes left behind by tonight’s witnesses. Each drawer stays bolted until the Host grants access and breaks its wax seal.',
    mysteryFingerprint: buildCabinetMysteryFingerprint(state),
    lastSyncedAt: new Date().toISOString(),
  };
}

export function syncCabinetDrawersToApprovedMystery(
  current: CabinetOfSecretsState | undefined,
  state: ArchiveProgressState,
  forceOverwriteEdited = false
): CabinetOfSecretsState {
  const base = current || createDefaultCabinetOfSecretsState(state);
  const resolved = resolveActiveMystery(state);
  const existingByWitnessId = new Map<string, CabinetOfSecretsDrawer>();
  (base.drawers || []).forEach((d) => {
    existingByWitnessId.set(d.witnessId, d);
  });

  const nextDrawers: CabinetOfSecretsDrawer[] = Array.from({ length: 6 }, (_, idx) => {
    const witness = resolved.witnesses[idx];
    const prevByWitness = witness ? existingByWitnessId.get(witness.id) : undefined;
    const prevByIndex = base.drawers?.[idx];
    const matchedPrev =
      prevByWitness || (prevByIndex && prevByIndex.witnessId === witness?.id ? prevByIndex : undefined);

    if (matchedPrev && matchedPrev.editedByHost && !forceOverwriteEdited && witness) {
      const roman = ROMAN_DRAWERS[idx] || String(idx + 1);
      return {
        ...matchedPrev,
        drawerIndex: idx,
        drawerNumberLabel: `DRAWER ${roman}`,
        witnessName: witness.name,
        witnessOrigin: witness.origin,
        witnessPortraitUrl: witness.portraitUrl,
      };
    }

    return buildDrawerFromWitness(idx, state, matchedPrev);
  });

  return {
    drawers: nextDrawers,
    hootsworthReactionsEnabled: base.hootsworthReactionsEnabled ?? true,
    cabinetNotice:
      base.cabinetNotice ??
      'Six brass-numbered drawers hold unclaimed notes left behind by tonight’s witnesses. Each drawer stays bolted until the Host grants access and breaks its wax seal.',
    mysteryFingerprint: buildCabinetMysteryFingerprint(state),
    lastSyncedAt: new Date().toISOString(),
  };
}

export function ensureCabinetMatchesApprovedMystery(state: ArchiveProgressState): CabinetOfSecretsState {
  const fingerprint = buildCabinetMysteryFingerprint(state);
  const curr = state.cabinetOfSecrets;
  if (!curr || !Array.isArray(curr.drawers) || curr.drawers.length !== 6) {
    return syncCabinetDrawersToApprovedMystery(curr, state, false);
  }
  if (curr.mysteryFingerprint !== fingerprint) {
    return syncCabinetDrawersToApprovedMystery(curr, state, false);
  }
  return curr;
}
