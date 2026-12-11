import {
  ArchiveProgressState,
  ConnectionsWallNode,
  ConnectionsWallNodeCategory,
  ConnectionsWallPinColor,
  ConnectionsWallState,
} from '../types/archive';
import { resolveActiveMystery } from './customMysteryResolver';
import { buildLivingTimelineSnapshot } from './livingTimeline';

export interface ConnectionsWallCatalogItem {
  sourceKey: string;
  category: Exclude<ConnectionsWallNodeCategory, 'note' | 'theory'>;
  title: string;
  subtitle: string;
  excerpt: string;
  discovered: boolean;
  defaultPinColor: ConnectionsWallPinColor;
  sortOrder: number;
}

export interface ConnectionsWallCatalogSummary {
  items: ConnectionsWallCatalogItem[];
  discoveredItems: ConnectionsWallCatalogItem[];
  byCategory: Record<
    Exclude<ConnectionsWallNodeCategory, 'note' | 'theory'>,
    {
      discovered: ConnectionsWallCatalogItem[];
      totalCount: number;
    }
  >;
  totalDiscoverable: number;
  totalDiscovered: number;
}

export const WALL_CATEGORY_META: Record<
  ConnectionsWallNodeCategory,
  { label: string; pluralLabel: string; defaultPin: ConnectionsWallPinColor }
> = {
  witness: { label: 'Witness', pluralLabel: 'Witnesses', defaultPin: 'brass' },
  evidence: { label: 'Evidence', pluralLabel: 'Evidence', defaultPin: 'crimson' },
  location: { label: 'Location', pluralLabel: 'Locations', defaultPin: 'emerald' },
  book: { label: 'Book', pluralLabel: 'Books', defaultPin: 'ivory' },
  event: { label: 'Event', pluralLabel: 'Events', defaultPin: 'brass' },
  note: { label: 'Field Note', pluralLabel: 'Field Notes', defaultPin: 'ivory' },
  theory: { label: 'Group Theory', pluralLabel: 'Theories', defaultPin: 'crimson' },
};

export const WALL_PIN_COLOR_META: Record<
  ConnectionsWallPinColor,
  {
    label: string;
    threadName: string;
    stroke: string;
    pinFill: string;
    pinRim: string;
    tagBg: string;
    tagText: string;
  }
> = {
  crimson: {
    label: 'Crimson Silk',
    threadName: 'Crimson Silk',
    stroke: '#A62C38',
    pinFill: '#8E232E',
    pinRim: '#DFCA9B',
    tagBg: 'bg-[#5A1820]/90',
    tagText: 'text-[#F7EFE0]',
  },
  brass: {
    label: 'Gilded Brass',
    threadName: 'Gilded Thread',
    stroke: '#C9A86A',
    pinFill: '#C9A86A',
    pinRim: '#F2E4C4',
    tagBg: 'bg-[#2C2415]/95',
    tagText: 'text-[#F2E4C4]',
  },
  emerald: {
    label: 'Verdigris Cord',
    threadName: 'Emerald Cord',
    stroke: '#3D8C66',
    pinFill: '#245840',
    pinRim: '#C9A86A',
    tagBg: 'bg-[#123325]/95',
    tagText: 'text-[#DFCA9B]',
  },
  ivory: {
    label: 'Archival Twine',
    threadName: 'Linen Twine',
    stroke: '#E3D4B4',
    pinFill: '#DFCA9B',
    pinRim: '#6B5232',
    tagBg: 'bg-[#251E16]/95',
    tagText: 'text-[#F2E4C4]',
  },
};

export function createDefaultConnectionsWallState(): ConnectionsWallState {
  return {
    nodes: [],
    edges: [],
    preserved: false,
    boardNotice: '',
    snapshots: [],
  };
}

function getEffectiveWitnessStatement(
  state: ArchiveProgressState,
  witnessId: string,
  fallbackStatement: string
): string {
  const override = state.customTexts?.witnessStatements?.[witnessId];
  return override && override.trim() ? override.trim() : fallbackStatement;
}

function getEffectiveEvidenceDescription(
  state: ArchiveProgressState,
  evidenceId: string,
  fallbackDesc: string
): string {
  const override = state.customTexts?.evidenceDescriptions?.[evidenceId];
  return override && override.trim() ? override.trim() : fallbackDesc;
}

export function buildConnectionsWallCatalog(
  state: ArchiveProgressState
): ConnectionsWallCatalogSummary {
  const resolved = resolveActiveMystery(state);
  const isCustomMystery = !resolved.isClassicPreset;
  const timeline = buildLivingTimelineSnapshot(state);

  const reviewedIds = new Set(state.chapter2?.reviewedWitnessIds || []);
  const examinedEvIds = new Set(state.chapter2?.examinedEvidenceIds || []);
  const interrogations = state.chapter2?.interrogations || {};

  const prologueRevealed = Boolean(
    state.investigationConfirmed ||
      state.prologueUnfolded ||
      state.unlockedChapters?.['four-stories']
  );

  const chapter1BooksRevealed = Boolean(
    state.chapter1BookRevealUnlocked ||
      state.milestones?.chapter1Completed ||
      state.chapter1Stage === 'reveal' ||
      state.chapter1Stage === 'completed'
  );

  const ch4Stage = state.chapter4?.stage || 'intro';
  const ch4CatalogueDone = Boolean(
    state.chapter4?.catalogueStatus === 'correct' ||
      ch4Stage === 'catalogue-restored' ||
      ch4Stage === 'chronology-restored' ||
      ch4Stage === 'words-recovered' ||
      ch4Stage === 'message-deciphered' ||
      ch4Stage === 'searching-clock' ||
      ch4Stage === 'envelope-recovered' ||
      ch4Stage === 'letter' ||
      ch4Stage === 'explanation' ||
      ch4Stage === 'complete'
  );

  const items: ConnectionsWallCatalogItem[] = [];

  // 1. Discovered Witnesses (zero-spoiler: strictly gated by reviewedIds)
  resolved.witnesses.forEach((w, idx) => {
    const discovered = reviewedIds.has(w.id);
    const interr = interrogations[w.id];
    const hasReply = Boolean(interr?.answerRevealed && interr?.revealedAnswerText?.trim());
    const statement = getEffectiveWitnessStatement(state, w.id, w.statement);
    const excerpt = hasReply
      ? `${statement}\nReply (${interr?.selectedQuestion}): "${interr?.revealedAnswerText}"`
      : statement;

    items.push({
      sourceKey: `witness:${w.id}`,
      category: 'witness',
      title: w.name,
      subtitle: w.origin,
      excerpt,
      discovered,
      defaultPinColor: 'brass',
      sortOrder: 10 + idx,
    });
  });

  // 2. Discovered Evidence (zero-spoiler: strictly gated by examinedEvIds)
  resolved.evidence.forEach((ev, idx) => {
    const discovered = examinedEvIds.has(ev.id);
    const desc = getEffectiveEvidenceDescription(state, ev.id, ev.description);
    items.push({
      sourceKey: `evidence:${ev.id}`,
      category: 'evidence',
      title: ev.title,
      subtitle: 'Physical Exhibit · Chapter II',
      excerpt: desc,
      discovered,
      defaultPinColor: 'crimson',
      sortOrder: 30 + idx,
    });
  });

  // 3. Discovered Books (Identified Volumes after Chapter I solve, or Unattributed Folios once Chapter I opens)
  if (chapter1BooksRevealed) {
    resolved.revealVolumes.forEach((vol, idx) => {
      items.push({
        sourceKey: `book:${vol.id}`,
        category: 'book',
        title: vol.title,
        subtitle: `${vol.author} (${vol.year}) · ${vol.symbolTitle}`,
        excerpt: vol.editionNote,
        discovered: true,
        defaultPinColor: 'ivory',
        sortOrder: 50 + idx,
      });
    });
  } else {
    resolved.unknownWorks.forEach((work, idx) => {
      items.push({
        sourceKey: `book-unknown:${work.id}`,
        category: 'book',
        title: work.heading,
        subtitle: 'Unattributed Volume · Chapter I',
        excerpt: `${work.symbolTitle} — Attribute this folio in Chapter I to uncover its title and author.`,
        discovered: Boolean(state.unlockedChapters?.['four-stories']),
        defaultPinColor: 'ivory',
        sortOrder: 50 + idx,
      });
    });
  }

  // 4. Discovered Locations (strictly unlocked only when linked witnesses/evidence/chapters are uncovered)
  if (!isCustomMystery) {
    const classicLocations: Array<{
      id: string;
      title: string;
      subtitle: string;
      excerpt: string;
      discovered: boolean;
    }> = [
      {
        id: 'tea-table',
        title: 'Stopped Tea Table',
        subtitle: 'Tea Room · Frozen at Six',
        excerpt:
          'Pocket-watches rest beside untouched porcelain. The Mad Hatter recalls a pale caller near dusk.',
        discovered: reviewedIds.has('mad-hatter') || examinedEvIds.has('torn-manuscript'),
      },
      {
        id: 'courtyard-bench',
        title: 'Courtyard & Orchard Stone Bench',
        subtitle: 'Exterior Grounds · Dusk',
        excerpt:
          'A quiet stone bench by the orchard gate where a cloaked messenger lingered before moonrise.',
        discovered: reviewedIds.has('romeo-montague') || examinedEvIds.has('sealed-letter'),
      },
      {
        id: 'private-library',
        title: 'Private Library Desk & Blotter',
        subtitle: 'Main Library Wing',
        excerpt:
          'Warm brass lamp, scattered folios, and a writing blotter where accounts diverge.',
        discovered:
          reviewedIds.has('jay-gatsby') ||
          reviewedIds.has('daisy-buchanan') ||
          examinedEvIds.has('silver-letter-opener'),
      },
      {
        id: 'stone-arch',
        title: 'Garden Wall & Stone Arch',
        subtitle: 'Moonlit Grounds · Twilight',
        excerpt:
          'Cold moonlight over worn masonry where a trembling figure dropped before a dark threshold.',
        discovered: reviewedIds.has('the-creature') || examinedEvIds.has('stained-paper'),
      },
      {
        id: 'eastern-corridor',
        title: 'Eastern Corridor & Side-Gallery',
        subtitle: 'East Passage · c. 7:12 PM',
        excerpt:
          'A hurried passage behind the side-gallery where a brass key and glass bottle were recovered.',
        discovered:
          reviewedIds.has('white-rabbit') ||
          examinedEvIds.has('golden-key') ||
          examinedEvIds.has('glass-bottle'),
      },
      {
        id: 'archive-shelves',
        title: 'Archive Clock & Reference Shelves',
        subtitle: 'Central Reading Hall',
        excerpt:
          'The tall standing clock and upper folio shelves where four volumes vanished from the register.',
        discovered: prologueRevealed || ch4CatalogueDone,
      },
    ];

    classicLocations.forEach((loc, idx) => {
      items.push({
        sourceKey: `location:${loc.id}`,
        category: 'location',
        title: loc.title,
        subtitle: loc.subtitle,
        excerpt: loc.excerpt,
        discovered: loc.discovered,
        defaultPinColor: 'emerald',
        sortOrder: 70 + idx,
      });
    });
  } else {
    const locMap = new Map<string, ConnectionsWallCatalogItem>();
    timeline.hostMasterChronology.forEach((evt, idx) => {
      const key = `location:custom-${evt.location.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      if (!locMap.has(key)) {
        locMap.set(key, {
          sourceKey: key,
          category: 'location',
          title: evt.location,
          subtitle: `Archive Location · ${evt.phaseTitle}`,
          excerpt: `Connected to ${evt.surfaceAppearance}`,
          discovered: evt.guestVisibility !== 'hidden',
          defaultPinColor: 'emerald',
          sortOrder: 70 + idx,
        });
      }
    });
    resolved.witnesses.forEach((w, idx) => {
      const key = `location:origin-${w.origin.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      const isDiscovered = reviewedIds.has(w.id);
      const existing = locMap.get(key);
      if (existing) {
        if (isDiscovered) existing.discovered = true;
      } else {
        locMap.set(key, {
          sourceKey: key,
          category: 'location',
          title: w.origin,
          subtitle: 'Literary Wing / Provenance',
          excerpt: `Origin & testimony site linked to ${w.name}.`,
          discovered: isDiscovered,
          defaultPinColor: 'emerald',
          sortOrder: 75 + idx,
        });
      }
    });
    locMap.forEach((item) => items.push(item));
  }

  // 5. Discovered Events & Breakthroughs (exact mirror of revealed Living Timeline events)
  const timelineEvents = timeline.revealedEntries.filter(
    (entry) => entry.category === 'event' || entry.category === 'breakthrough'
  );
  timelineEvents.forEach((entry, idx) => {
    items.push({
      sourceKey: `event:${entry.id}`,
      category: 'event',
      title: entry.title,
      subtitle: `${entry.timeWindow} · ${entry.location}`,
      excerpt: entry.summary,
      discovered: true,
      defaultPinColor: 'brass',
      sortOrder: 90 + idx,
    });
  });

  // Add a hidden placeholder tally for unrevealed trackable events so the host/drawer counts stay accurate
  const unrevealedEventCount = Math.max(
    0,
    timeline.hostMasterChronology.filter((h) => h.guestVisibility === 'hidden').length
  );

  const byCategory: ConnectionsWallCatalogSummary['byCategory'] = {
    witness: { discovered: [], totalCount: 0 },
    evidence: { discovered: [], totalCount: 0 },
    location: { discovered: [], totalCount: 0 },
    book: { discovered: [], totalCount: 0 },
    event: { discovered: [], totalCount: timelineEvents.length + unrevealedEventCount },
  };

  items.forEach((item) => {
    if (item.category !== 'event') {
      byCategory[item.category].totalCount += 1;
    }
    if (item.discovered) {
      byCategory[item.category].discovered.push(item);
    }
  });

  const discoveredItems = items.filter((item) => item.discovered);

  return {
    items,
    discoveredItems,
    byCategory,
    totalDiscoverable: items.length + unrevealedEventCount,
    totalDiscovered: discoveredItems.length,
  };
}

export function computeAutoPinPosition(
  existingNodes: ConnectionsWallNode[],
  seedOffset = 0
): { x: number; y: number; rotation: number } {
  const cols = 4;
  const xSlots = [16, 38, 62, 84];
  const ySlots = [18, 42, 66, 82];

  for (let attempt = 0; attempt < 24; attempt += 1) {
    const idx = existingNodes.length + seedOffset + attempt;
    const col = idx % cols;
    const row = Math.floor(idx / cols) % ySlots.length;
    const jitterX = ((idx * 7) % 5) - 2;
    const jitterY = ((idx * 11) % 5) - 2;
    const candidateX = Math.max(10, Math.min(90, xSlots[col] + jitterX));
    const candidateY = Math.max(12, Math.min(88, ySlots[row] + jitterY));

    const tooClose = existingNodes.some(
      (n) => Math.abs(n.x - candidateX) < 12 && Math.abs(n.y - candidateY) < 12
    );
    if (!tooClose) {
      const rotation = (((idx * 13) % 7) - 3) * 0.65;
      return { x: candidateX, y: candidateY, rotation };
    }
  }

  const fallbackIdx = existingNodes.length + seedOffset;
  return {
    x: 18 + ((fallbackIdx * 17) % 64),
    y: 18 + ((fallbackIdx * 19) % 64),
    rotation: (((fallbackIdx * 7) % 5) - 2) * 0.6,
  };
}
