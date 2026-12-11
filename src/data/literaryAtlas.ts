import {
  ArchiveProgressState,
  EvidenceItem,
  LiteraryStoryId,
  WitnessProfile,
} from '../types/archive';
import { WITNESS_GALLERY_CATALOG } from './portraitGallery';
import { getStoryCatalogEntry } from './storyExpansionCatalog';
import { resolveActiveMystery } from './customMysteryResolver';
import { DEFAULT_SHERLOCK_EXPANSION_CONTENT } from './sherlockExpansionData';
import { DEFAULT_PRIDE_EXPANSION_CONTENT } from './prideExpansionData';
import { DEFAULT_MUSKETEERS_EXPANSION_CONTENT } from './musketeersExpansionData';
import { DEFAULT_PETER_PAN_EXPANSION_CONTENT } from './peterPanExpansionData';

export type AtlasRegionKey =
  | 'americas'
  | 'neverland-sea'
  | 'wonderland-isle'
  | 'britannia-north'
  | 'britannia-london'
  | 'gallia-paris'
  | 'bavaria-alpine'
  | 'italia-verona';

export interface AtlasLocationDefinition {
  id: string;
  storyId: LiteraryStoryId;
  locationName: string;
  cartographicTitle: string;
  regionLabel: string;
  coordinatesLabel: string;
  eraLabel: string;
  atmosphereQuote: string;
  literaryBackground: string;
  geographicalNotes: string;
  notableLandmarks: string[];
  bookTitle: string;
  author: string;
  year: number;
  spineColor: string;
  mapX: number; // 0-1200 SVG coordinate space
  mapY: number; // 0-680 SVG coordinate space
  labelPlacement: 'top' | 'bottom' | 'left' | 'right';
  emblemType: AtlasRegionKey;
}

export interface DiscoveredLocationEvidence {
  id: string;
  numberLabel: string;
  title: string;
  description: string;
  sharedNote?: string;
  guestNotes: Array<{ guestName: string; note: string }>;
}

export interface DiscoveredLocationWitness {
  id: string;
  name: string;
  statement: string;
  revealedQuestion?: string;
  revealedReply?: string;
}

export interface LiteraryAtlasLocationEntry extends AtlasLocationDefinition {
  isInActiveQuartet: boolean;
  discoveredEvidence: DiscoveredLocationEvidence[];
  discoveredWitnesses: DiscoveredLocationWitness[];
  chapter1VolumeRevealed: boolean;
  chapter1VolumeNote?: string;
  discoveredCount: number;
}

export interface LiteraryAtlasSnapshot {
  locations: LiteraryAtlasLocationEntry[];
  activeStoryIds: LiteraryStoryId[];
  activeStoryTitles: string[];
  isClassicPreset: boolean;
  totalDiscoveredEvidence: number;
  totalDiscoveredWitnesses: number;
  chapter1BooksRevealed: boolean;
  chapter2Unlocked: boolean;
}

export const ATLAS_LOCATIONS: AtlasLocationDefinition[] = [
  {
    id: 'baker-street',
    storyId: 'sherlock-holmes',
    locationName: 'Baker Street',
    cartographicTitle: '221B BAKER STREET · METROPOLIS LONDINENSIS',
    regionLabel: 'Marylebone, Victorian London',
    coordinatesLabel: '51°31′25″ N · 0°09′31″ W',
    eraLabel: 'Late Victorian Era · 1892',
    atmosphereQuote:
      'Seventeen steps up from cobblestones wrapped in yellow coal-smoke, gaslight, and the clatter of hansom cabs.',
    literaryBackground:
      'In Arthur Conan Doyle’s canon, 221B Baker Street stands at the analytical centre of late-nineteenth-century London. Shared by Sherlock Holmes and Dr. John H. Watson inside Mrs. Hudson’s Georgian townhouse, its cluttered first-floor sitting room serves as a crucible of chemical stains, telegraph dispatches, scrapbooks of criminal cuttings, and midnight consultations before clients depart into fog-bound country estates or railway termini.',
    geographicalNotes:
      'Situated north of Oxford Street near Regent’s Park, Baker Street connects domestic London with the great railway spokes out to Dartmoor, Sussex, and Surrey.',
    notableLandmarks: [
      'The 17 Steps & First-Floor Sitting Room',
      'The Baker Street Dispatch Mantle & Knife-Pinned Letters',
      'St. Bartholomew’s Chemical Bench',
      'Diogenes Club & Charing Cross Terminus',
    ],
    bookTitle: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: 1892,
    spineColor: '#263238',
    mapX: 488,
    mapY: 312,
    labelPlacement: 'bottom',
    emblemType: 'britannia-london',
  },
  {
    id: 'pemberley',
    storyId: 'pride-and-prejudice',
    locationName: 'Pemberley',
    cartographicTitle: 'PEMBERLEY ESTATE · DERBYSHIRE HILLS',
    regionLabel: 'Lambton Parish, Derbyshire',
    coordinatesLabel: '53°13′40″ N · 1°37′18″ W',
    eraLabel: 'Regency England · 1813',
    atmosphereQuote:
      'Handsome stonework rising above terraced woodland, caught in crystal reflection across a winding Derbyshire stream.',
    literaryBackground:
      'In Jane Austen’s Pride and Prejudice, Pemberley is the ancestral Derbyshire seat of Fitzwilliam Darcy—a grand yet restrained stone house backed by wooded hills and watered by a natural stream widened without artificial ostentation. It embodies moral steadiness, good stewardship, and quiet discernment in contrast to the gossip of Meryton assemblies and the gilded stiffness of Rosings Park.',
    geographicalNotes:
      'Set among high Peak District valleys five miles from the town of Lambton, linked by post-chaise roads to Hertfordshire, Kent, and London’s Gracechurch Street.',
    notableLandmarks: [
      'The Large Handsome Stone Manor & East Front',
      'The Winding Stream & Single-Arch Stone Bridge',
      'The Upper Portrait Gallery',
      'Ten-Mile Parkland Circuit & Wooded Ridge',
    ],
    bookTitle: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    spineColor: '#2C4234',
    mapX: 458,
    mapY: 152,
    labelPlacement: 'top',
    emblemType: 'britannia-north',
  },
  {
    id: 'neverland',
    storyId: 'peter-pan',
    locationName: 'Neverland',
    cartographicTitle: 'INSULA NUNQUAM · SECOND STAR TO THE RIGHT',
    regionLabel: 'Oceanus Incognitus · Beyond Bloomsbury',
    coordinatesLabel: 'II★ → · Straight on Till Morning',
    eraLabel: 'Edwardian London & Timeless Isle · 1911',
    atmosphereQuote:
      'Coral reefs, painted coves, seven hollow-trunk doors in the pines, and one green light above Kidd’s Creek.',
    literaryBackground:
      'J. M. Barrie describes Neverland not as a sprawling continent, but as the snuggest, most compact island—shaped by the geography of a child’s dreaming mind where lagoons, pirate anchorages, wolves, and subterranean rooms sit a breathless flight apart. Connected by starlit night wind to the open window of the Darling nursery at No. 14 Bloomsbury, time there is measured only by suns, moons, and the ticking of a crocodile.',
    geographicalNotes:
      'Ringed by coral reefs and treacherous tides; accessible on the wind’s back when starlight opens the Bloomsbury nursery curtains.',
    notableLandmarks: [
      'The Home Under the Ground & Seven Hollow Trees',
      'The Mermaids’ Lagoon & Marooners’ Rock',
      'Kidd’s Creek Anchorage of the Jolly Roger',
      'The Darling Nursery Window, Bloomsbury',
    ],
    bookTitle: 'Peter Pan and Wendy',
    author: 'J. M. Barrie',
    year: 1911,
    spineColor: '#1A3B36',
    mapX: 192,
    mapY: 500,
    labelPlacement: 'bottom',
    emblemType: 'neverland-sea',
  },
  {
    id: 'verona',
    storyId: 'romeo-and-juliet',
    locationName: 'Verona',
    cartographicTitle: 'URBS VERONA · ADIGE VALLEY',
    regionLabel: 'Northern Italy · Principality of Verona',
    coordinatesLabel: '45°26′19″ N · 10°59′34″ E',
    eraLabel: 'Renaissance Italy · 1597',
    atmosphereQuote:
      'Two ancient houses, walled orchard stones washed in moonlight, and the silent hush of the Capulet monument.',
    literaryBackground:
      'In William Shakespeare’s tragedy, Verona is a sunlit yet perilous walled city divided along limestone piazzas between the rival houses of Montague and Capulet. Noon heat drives young swordsmen into the public square, while night transforms Friar Laurence’s cloistered cell, the high-walled Capulet orchard, and the ancestral tomb into stages of haste, misdelivered vows, and quiet mourning.',
    geographicalNotes:
      'Nestled along the sweeping bend of the River Adige south of the Alps, with post roads leading southwest toward Mantua where exiles lodge.',
    notableLandmarks: [
      'The High-Walled Capulet Orchard & Balcony',
      'Friar Laurence’s Herb Cell & Cloister',
      'The Piazza of the Noon Brawl',
      'The Capulet Family Vault & Tomb',
    ],
    bookTitle: 'Romeo and Juliet',
    author: 'William Shakespeare',
    year: 1597,
    spineColor: '#5B1F24',
    mapX: 902,
    mapY: 486,
    labelPlacement: 'bottom',
    emblemType: 'italia-verona',
  },
  {
    id: 'gatsbys-mansion',
    storyId: 'the-great-gatsby',
    locationName: "Gatsby's Mansion",
    cartographicTitle: 'WEST EGG MANOR · LONG ISLAND SOUND',
    regionLabel: 'West Egg, Long Island, New York',
    coordinatesLabel: '40°49′12″ N · 73°44′15″ W',
    eraLabel: 'The Jazz Age · 1925',
    atmosphereQuote:
      'Marble steps lit like a coastal carnival, champagne on bright lawns, and a solitary green light trembling across the bay.',
    literaryBackground:
      'F. Scott Fitzgerald sets Jay Gatsby’s colossal imitation of a Hôtel de Ville beside Manhasset Bay on the Long Island Sound—complete with a tower, forty acres of manicured turf, a marble swimming pool, and a private pier gazing east toward Daisy Buchanan’s dock at East Egg. Beneath its music and orchestral excess lies a quiet Gothic library of uncut pages and the long corridor back to the Valley of Ashes.',
    geographicalNotes:
      'Perched on the western peninsula facing East Egg across the dark Sound, linked to Manhattan via the Queensboro Bridge and the cinder fields of Flushing.',
    notableLandmarks: [
      'The Marble Pier & Beacon of the Green Light',
      'The Blue Gardens & Orchestral Lawn',
      'The Gothic Library of Uncut Volumes',
      'The Swimming Pool & Boathouse Steps',
    ],
    bookTitle: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    year: 1925,
    spineColor: '#3E331A',
    mapX: 168,
    mapY: 256,
    labelPlacement: 'bottom',
    emblemType: 'americas',
  },
  {
    id: 'wonderland',
    storyId: 'alice-in-wonderland',
    locationName: 'Wonderland',
    cartographicTitle: 'TERRA MIRABILIS · DOWN THE RABBIT-HOLE',
    regionLabel: 'Subterranean Meadow & The Queen’s Court',
    coordinatesLabel: '51°45′07″ N · River Thames & Below',
    eraLabel: 'Mid-Victorian Oxford · 1865',
    atmosphereQuote:
      'Low locked doors around a lamp-lit hall, an oak where tea is frozen at six, and a painted rose-garden ruled by cards.',
    literaryBackground:
      'Born on a golden Oxfordshire river afternoon in Lewis Carroll’s Alice’s Adventures in Wonderland, this subterranean realm begins at the base of a deep rabbit-hole opening onto a long, low-ceilinged hall lined with locked doors and a tiny three-legged glass table. Beyond the miniature garden gate unfold shifting logics: a Caucus-Race shore, a mushroom glade, an endless March tea-table, and the Queen of Hearts’ croquet ground.',
    geographicalNotes:
      'Entered beneath a bankside hedge along the Isis; its distances bend with appetite, proportion, and stopped horology rather than compass leagues.',
    notableLandmarks: [
      'The Long Hall of Locked Doors & Glass Table',
      'The March Hare’s Six-O’Clock Tea Lawn',
      'The Mushroom Glade & Duchess’s Kitchen',
      'The Painted-Rose Croquet Ground & Trial Hall',
    ],
    bookTitle: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    year: 1865,
    spineColor: '#253852',
    mapX: 416,
    mapY: 516,
    labelPlacement: 'bottom',
    emblemType: 'wonderland-isle',
  },
  {
    id: 'frankensteins-laboratory',
    storyId: 'frankenstein',
    locationName: "Frankenstein's Laboratory",
    cartographicTitle: 'INGOLSTADT WORKSHOP & ALPINE ICE',
    regionLabel: 'Ingolstadt, Bavaria · Lake Geneva · Arctic Reach',
    coordinatesLabel: '48°45′54″ N · 11°25′30″ E',
    eraLabel: 'Romantic Gothic · 1818',
    atmosphereQuote:
      'A solitary candle in an upper garret of Ingolstadt, rain drumming on panes, and the relentless glacier wind beyond.',
    literaryBackground:
      'In Mary Shelley’s Frankenstein, Victor Frankenstein retreats from his lectures at the University of Ingolstadt into a secluded workshop of filthy creation at the top of a quiet lodging house—a dimly lit chamber of galvanic instruments, anatomical notes, and sleepless dread. From that November night the narrative sweeps outward across Lake Geneva, the Mer de Glace above Chamonix, the Scottish Orkneys, and the vast Arctic pack ice.',
    geographicalNotes:
      'Anchored in the Bavarian university town on the Danube, casting a shadow north to Orkney and polar latitudes and south to Alpine Chamonix.',
    notableLandmarks: [
      'The High Garret Workshop, Ingolstadt',
      'Plainpalais & The Shores of Lake Geneva',
      'The Sea of Ice (Mer de Glace), Chamonix',
      'Walton’s Ice-Bound Vessel in the Northern Sea',
    ],
    bookTitle: 'Frankenstein',
    author: 'Mary Shelley',
    year: 1818,
    spineColor: '#1E3A2F',
    mapX: 882,
    mapY: 204,
    labelPlacement: 'top',
    emblemType: 'bavaria-alpine',
  },
  {
    id: 'paris-and-meung',
    storyId: 'the-three-musketeers',
    locationName: 'Paris & The Louvre',
    cartographicTitle: 'LUTETIA PARISIORUM · QUARTIER DES MOUSQUETAIRES',
    regionLabel: 'Seventeenth-Century Paris, Louvre & Meung',
    coordinatesLabel: '48°51′24″ N · 2°21′07″ E',
    eraLabel: 'Reign of Louis XIII · 1844 (set 1625–1628)',
    atmosphereQuote:
      'Gilded palace corridors, duelling meadows behind the Carmes-Deschaux, and cobbled streets of cloak-and-cipher intrigue.',
    literaryBackground:
      'Alexandre Dumas’s The Three Musketeers unfolds across the spirited crossroads of 1620s France—stretching from the tavern yard of Meung into Rue des Fossoyeurs, Captain de Tréville’s staircase, the silent convent grounds near the Luxembourg, and the torchlit apartments of the Louvre. Letters pass swiftly between Cardinal Richelieu’s cabinet, Queen Anne’s chambers, and Channel ports bound for London.',
    geographicalNotes:
      'Centred along the Left Bank alleys of Saint-Germain and across the Pont Neuf to the royal Louvre, with courier highways to Calais and La Rochelle.',
    notableLandmarks: [
      'Hôtel de Tréville & The Musketeers’ Antechamber',
      'Carmes-Deschaux Monastery Duelling Grounds',
      'Palace of the Louvre & Cardinal’s Cabinet',
      'The Jolly Miller Inn, Road to Meung & Calais Road',
    ],
    bookTitle: 'The Three Musketeers',
    author: 'Alexandre Dumas',
    year: 1844,
    spineColor: '#1E2D4A',
    mapX: 676,
    mapY: 374,
    labelPlacement: 'bottom',
    emblemType: 'gallia-paris',
  },
];

const CLASSIC_EVIDENCE_TO_STORY: Record<string, LiteraryStoryId> = {
  'golden-key': 'alice-in-wonderland',
  'glass-bottle': 'alice-in-wonderland',
  'sealed-letter': 'romeo-and-juliet',
  'stained-paper': 'romeo-and-juliet',
  'silver-letter-opener': 'the-great-gatsby',
  'torn-manuscript': 'frankenstein',
};

function buildEvidenceStoryLookup(state: ArchiveProgressState): Record<string, LiteraryStoryId> {
  const lookup: Record<string, LiteraryStoryId> = { ...CLASSIC_EVIDENCE_TO_STORY };

  DEFAULT_SHERLOCK_EXPANSION_CONTENT.evidenceProps.forEach((p) => {
    lookup[p.id] = 'sherlock-holmes';
  });
  DEFAULT_PRIDE_EXPANSION_CONTENT.evidenceProps.forEach((p) => {
    lookup[p.id] = 'pride-and-prejudice';
  });
  DEFAULT_MUSKETEERS_EXPANSION_CONTENT.evidenceProps.forEach((p) => {
    lookup[p.id] = 'the-three-musketeers';
  });
  DEFAULT_PETER_PAN_EXPANSION_CONTENT.evidenceProps.forEach((p) => {
    lookup[p.id] = 'peter-pan';
  });

  // Respect any host-customized expansion content props
  const setup = state.storyExpansionSetup;
  const customByStory: Array<{ sid: LiteraryStoryId; props?: Array<{ id: string }> }> = [
    { sid: 'sherlock-holmes', props: setup?.sherlockContent?.evidenceProps },
    { sid: 'pride-and-prejudice', props: setup?.prideContent?.evidenceProps },
    { sid: 'the-three-musketeers', props: setup?.musketeersContent?.evidenceProps },
    { sid: 'peter-pan', props: setup?.peterPanContent?.evidenceProps },
  ];
  customByStory.forEach(({ sid, props }) => {
    if (props) {
      props.forEach((p) => {
        lookup[p.id] = sid;
      });
    }
  });

  return lookup;
}

function buildWitnessStoryLookup(): Record<string, LiteraryStoryId> {
  const lookup: Record<string, LiteraryStoryId> = {};
  WITNESS_GALLERY_CATALOG.forEach((w) => {
    lookup[w.id] = w.storyId;
  });
  return lookup;
}

export function buildLiteraryAtlasSnapshot(state: ArchiveProgressState): LiteraryAtlasSnapshot {
  const resolved = resolveActiveMystery(state);
  const activeStoryIds = resolved.selectedStoryIds;
  const activeStorySet = new Set<LiteraryStoryId>(activeStoryIds);

  const chapter1BooksRevealed = Boolean(
    state.chapter1BookRevealUnlocked ||
      state.milestones?.chapter1Completed ||
      state.fourStoriesSolved ||
      state.chapter1Stage === 'reveal' ||
      state.chapter1Stage === 'completed'
  );

  const chapter2Unlocked = Boolean(state.unlockedChapters?.witnesses);

  const examinedEvidenceIds = new Set(state.chapter2?.examinedEvidenceIds || []);
  const reviewedWitnessIds = new Set(state.chapter2?.reviewedWitnessIds || []);
  const interrogations = state.chapter2?.interrogations || {};
  const evidenceStoryLookup = buildEvidenceStoryLookup(state);
  const witnessStoryLookup = buildWitnessStoryLookup();

  // Map guest notes strictly by evidence ID without touching unexamined items
  const guestProfiles = state.guestProfiles || {};
  const notesByGuest = state.chapter2?.evidenceNotesByGuest || {};
  const sharedNotes = state.chapter2?.evidenceNotes || {};

  const getDiscoveredEvidenceForStory = (storyId: LiteraryStoryId): DiscoveredLocationEvidence[] => {
    if (!activeStorySet.has(storyId)) return [];

    return resolved.evidence
      .filter((ev: EvidenceItem) => {
        if (!examinedEvidenceIds.has(ev.id)) return false;
        const mappedStory = evidenceStoryLookup[ev.id];
        return mappedStory === storyId;
      })
      .map((ev) => {
        const customDesc = state.customTexts?.evidenceDescriptions?.[ev.id];
        const description =
          customDesc && customDesc.trim() ? customDesc.trim() : ev.description;

        const sharedNoteRaw = sharedNotes[ev.id];
        const sharedNote =
          sharedNoteRaw && sharedNoteRaw.trim() ? sharedNoteRaw.trim() : undefined;

        const guestNotes: Array<{ guestName: string; note: string }> = [];
        Object.entries(notesByGuest).forEach(([guestId, map]) => {
          const val = map?.[ev.id];
          if (val && val.trim()) {
            guestNotes.push({
              guestName: guestProfiles[guestId]?.name || 'Investigator',
              note: val.trim(),
            });
          }
        });

        return {
          id: ev.id,
          numberLabel: ev.numberLabel,
          title: ev.title,
          description,
          sharedNote,
          guestNotes,
        };
      });
  };

  const getDiscoveredWitnessesForStory = (storyId: LiteraryStoryId): DiscoveredLocationWitness[] => {
    if (!activeStorySet.has(storyId)) return [];

    return resolved.witnesses
      .filter((w: WitnessProfile) => {
        if (!reviewedWitnessIds.has(w.id)) return false;
        const mappedStory = witnessStoryLookup[w.id];
        return mappedStory === storyId;
      })
      .map((w) => {
        const customStmt = state.customTexts?.witnessStatements?.[w.id];
        const statement =
          customStmt && customStmt.trim() ? customStmt.trim() : w.statement;
        const interr = interrogations[w.id];
        const hasRevealedReply = Boolean(
          interr?.answerRevealed && interr?.revealedAnswerText?.trim()
        );
        const questionText =
          interr?.selectedQuestion === 'A'
            ? w.questionA
            : interr?.selectedQuestion === 'B'
              ? w.questionB
              : undefined;

        return {
          id: w.id,
          name: w.name,
          statement,
          revealedQuestion: hasRevealedReply ? questionText : undefined,
          revealedReply: hasRevealedReply ? interr?.revealedAnswerText?.trim() : undefined,
        };
      });
  };

  let totalDiscoveredEvidence = 0;
  let totalDiscoveredWitnesses = 0;

  const locations: LiteraryAtlasLocationEntry[] = ATLAS_LOCATIONS.map((loc) => {
    const isInActiveQuartet = activeStorySet.has(loc.storyId);
    const discoveredEvidence = getDiscoveredEvidenceForStory(loc.storyId);
    const discoveredWitnesses = getDiscoveredWitnessesForStory(loc.storyId);

    totalDiscoveredEvidence += discoveredEvidence.length;
    totalDiscoveredWitnesses += discoveredWitnesses.length;

    const revealVol = isInActiveQuartet && chapter1BooksRevealed
      ? resolved.revealVolumes.find((v) => v.id === loc.storyId)
      : undefined;

    const discoveredCount =
      discoveredEvidence.length + discoveredWitnesses.length + (revealVol ? 1 : 0);

    return {
      ...loc,
      isInActiveQuartet,
      discoveredEvidence,
      discoveredWitnesses,
      chapter1VolumeRevealed: Boolean(revealVol),
      chapter1VolumeNote: revealVol
        ? `${revealVol.symbolTitle} · ${revealVol.editionNote}`
        : undefined,
      discoveredCount,
    };
  });

  const activeStoryTitles = activeStoryIds.map((id) => getStoryCatalogEntry(id).title);

  return {
    locations,
    activeStoryIds,
    activeStoryTitles,
    isClassicPreset: resolved.isClassicPreset,
    totalDiscoveredEvidence,
    totalDiscoveredWitnesses,
    chapter1BooksRevealed,
    chapter2Unlocked,
  };
}
