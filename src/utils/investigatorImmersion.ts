import { ArchiveProgressState } from '../types/archive';

export interface TableInvestigatorRoster {
  names: string[];
  hasNamedPlayers: boolean;
  addressedList: string;
  possessiveTable: string;
  localName: string | null;
  playerCount: number;
}

const PLACEHOLDER_NAME_RE = /^(investigator\s+[ivx0-9]+|fellow investigator|guest\s*\d+)$/i;

export function formatOxfordNames(names: string[]): string {
  if (names.length === 0) return 'esteemed investigators';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function getTableInvestigatorRoster(
  state: ArchiveProgressState,
  localGuestId?: string,
  localGuestName?: string
): TableInvestigatorRoster {
  const fromProfiles = Object.values(state.guestProfiles || {})
    .sort((a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.guestId.localeCompare(b.guestId))
    .map((p) => p.name.trim())
    .filter((name) => name.length > 0 && !PLACEHOLDER_NAME_RE.test(name));

  const fromSlots = (state.investigatorNames || [])
    .map((n) => n.trim())
    .filter((name) => name.length > 0 && !PLACEHOLDER_NAME_RE.test(name));

  const uniqueNames: string[] = [];
  [...fromProfiles, ...fromSlots].forEach((n) => {
    if (!uniqueNames.some((existing) => existing.toLowerCase() === n.toLowerCase())) {
      uniqueNames.push(n);
    }
  });

  const localProfileName =
    localGuestId && state.guestProfiles?.[localGuestId]?.name?.trim()
      ? state.guestProfiles[localGuestId].name.trim()
      : localGuestName?.trim() || null;

  const cleanLocal =
    localProfileName && !PLACEHOLDER_NAME_RE.test(localProfileName) ? localProfileName : null;

  const hasNamedPlayers = uniqueNames.length > 0;
  const addressedList = hasNamedPlayers ? formatOxfordNames(uniqueNames) : 'your sitting circle';
  const possessiveTable = hasNamedPlayers
    ? `${addressedList}’s investigation`
    : 'your investigation';

  return {
    names: uniqueNames,
    hasNamedPlayers,
    addressedList,
    possessiveTable,
    localName: cleanLocal,
    playerCount: Math.max(uniqueNames.length, Object.keys(state.guestProfiles || {}).length, 1),
  };
}
