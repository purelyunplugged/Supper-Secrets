import { Chapter3State, GuestProfile } from '../types/archive';

export const OLD_ORDERED_CH3_WORDS_6 = ['SOME', 'DOORS', 'OPEN', 'ONLY', 'FROM', 'INSIDE'];
export const DEFAULT_CH3_WORDS_6 = ['OPEN', 'INSIDE', 'SOME', 'FROM', 'DOORS', 'ONLY'];
export const DEFAULT_CH3_SENTENCE_6 = 'SOME DOORS OPEN ONLY FROM INSIDE';

export const OLD_ORDERED_CH3_WORDS_7 = ['SOME', 'LOCKED', 'DOORS', 'OPEN', 'ONLY', 'FROM', 'INSIDE'];
export const DEFAULT_CH3_WORDS_7 = ['ONLY', 'DOORS', 'INSIDE', 'SOME', 'FROM', 'LOCKED', 'OPEN'];
export const DEFAULT_CH3_SENTENCE_7 = 'SOME LOCKED DOORS OPEN ONLY FROM INSIDE';

export const OLD_ORDERED_CH3_WORDS_8 = [
  'SOME',
  'ARCHIVE',
  'DOORS',
  'CAN',
  'OPEN',
  'ONLY',
  'FROM',
  'INSIDE',
];
export const DEFAULT_CH3_WORDS_8 = [
  'CAN',
  'INSIDE',
  'SOME',
  'FROM',
  'ARCHIVE',
  'ONLY',
  'DOORS',
  'OPEN',
];
export const DEFAULT_CH3_SENTENCE_8 = 'SOME ARCHIVE DOORS CAN OPEN ONLY FROM INSIDE';

export function ensureScrambledChapter3Tiles(
  words: string[],
  targetSentence: string
): Array<{ envelopeIndex: number; word: string }> {
  const base = words.map((w, idx) => ({ envelopeIndex: idx, word: w }));
  if (base.length <= 1) return base;

  const normalizeSentence = (list: string[]) =>
    list
      .map((w) => w.trim().toUpperCase())
      .filter(Boolean)
      .join(' ');

  const targetNorm = targetSentence
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const targetTokens = targetNorm ? targetNorm.split(' ') : [];

  const currentJoined = normalizeSentence(base.map((t) => t.word));
  const sameOrderCount = base.filter(
    (t, i) => targetTokens[i] && t.word.trim().toUpperCase() === targetTokens[i]
  ).length;

  // Already scrambled relative to target sentence
  if (currentJoined !== targetNorm && sameOrderCount < Math.max(2, base.length - 2)) {
    return base;
  }

  // Deterministic permutation guaranteeing tiles do not start in target sentence order
  const permutations: Record<number, number[]> = {
    6: [2, 5, 0, 4, 1, 3],
    7: [3, 6, 1, 5, 0, 4, 2],
    8: [3, 7, 1, 5, 0, 6, 2, 4],
  };
  const customPerm = permutations[base.length];
  let scrambled = customPerm
    ? customPerm.map((origIdx) => base[origIdx])
    : [...base.filter((_, i) => i % 2 === 1), ...base.filter((_, i) => i % 2 === 0).reverse()];

  if (normalizeSentence(scrambled.map((t) => t.word)) === targetNorm) {
    scrambled = [...scrambled.slice(1), scrambled[0]];
  }
  return scrambled;
}

export interface Chapter3ConfigSummary {
  playerCount: number;
  totalEnvelopes: number;
  defaultWords: string[];
  effectiveWords: string[];
  targetSentence: string;
  targetEnvelopesPerPlayer: number[];
  requiredCorrectPerPlayer: number[];
  totalRequiredCorrect: number;
}

export function getTargetEnvelopesPerPlayer(
  playerCount: number,
  totalEnvelopes: number
): number[] {
  const safeCount = Math.max(1, playerCount);
  const base = Math.floor(totalEnvelopes / safeCount);
  const rem = totalEnvelopes % safeCount;
  return Array.from({ length: safeCount }, (_, i) => base + (i < rem ? 1 : 0));
}

export function getChapter3Config(
  playerCountRaw: number,
  ch3: Chapter3State
): Chapter3ConfigSummary {
  const playerCount = Math.max(1, playerCountRaw);
  const totalEnvelopes = playerCount === 7 ? 7 : playerCount >= 8 ? 8 : 6;

  const defaultWords =
    totalEnvelopes === 7
      ? DEFAULT_CH3_WORDS_7
      : totalEnvelopes === 8
        ? DEFAULT_CH3_WORDS_8
        : DEFAULT_CH3_WORDS_6;

  const rawWords =
    totalEnvelopes === 7
      ? ch3.hostEnvelopeWords7
      : totalEnvelopes === 8
        ? ch3.hostEnvelopeWords8
        : ch3.hostEnvelopeWords;

  const effectiveWords = Array.from({ length: totalEnvelopes }, (_, idx) => {
    const custom = rawWords?.[idx]?.trim();
    return custom || defaultWords[idx];
  });

  const targetSentence =
    totalEnvelopes === 7
      ? ch3.hostTargetSentence7?.trim() || DEFAULT_CH3_SENTENCE_7
      : totalEnvelopes === 8
        ? ch3.hostTargetSentence8?.trim() || DEFAULT_CH3_SENTENCE_8
        : ch3.hostTargetSentence?.trim() || DEFAULT_CH3_SENTENCE_6;

  const targetEnvelopesPerPlayer = getTargetEnvelopesPerPlayer(playerCount, totalEnvelopes);
  const requiredCorrectPerPlayer = targetEnvelopesPerPlayer.map((envCount) => envCount * 2);
  const totalRequiredCorrect = requiredCorrectPerPlayer.reduce((sum, n) => sum + n, 0);

  return {
    playerCount,
    totalEnvelopes,
    defaultWords,
    effectiveWords,
    targetSentence,
    targetEnvelopesPerPlayer,
    requiredCorrectPerPlayer,
    totalRequiredCorrect,
  };
}

export function getChapter3EarnedEnvelopesCount(
  guests: Chapter3State['guests'],
  cfg: Chapter3ConfigSummary,
  activeCount: number
): number {
  return Array.from({ length: activeCount }, (_, idx) => {
    const g = guests[idx];
    const reqEnv = cfg.targetEnvelopesPerPlayer[idx] ?? 1;
    const fromQuiz = Math.min(reqEnv, Math.floor((g?.correctCount || 0) / 2));
    const fromHost = g?.hostGrantedEnvelope ? reqEnv : 0;
    return Math.max(fromQuiz, fromHost);
  }).reduce((sum, n) => sum + n, 0);
}

export interface Chapter3TurnSchedule {
  activeGuestIndex: number;
  activeGuestId: string | null;
  activeGuestName: string;
  currentRound: number;
  allRequiredComplete: boolean;
  round1Complete: boolean;
  requiredCorrectPerPlayer: number[];
}

export function computeChapter3ActiveTurn(
  ch3: Chapter3State,
  orderedProfiles: GuestProfile[],
  fallbackNames: string[]
): Chapter3TurnSchedule {
  const activeCount =
    orderedProfiles.length > 0
      ? Math.min(8, orderedProfiles.length)
      : Math.max(1, ch3.guests.length);
  const cfg = getChapter3Config(activeCount, ch3);

  const guests = Array.from({ length: activeCount }, (_, idx) => {
    const g = ch3.guests[idx];
    const profile = orderedProfiles[idx];
    return {
      idx,
      guestId: profile?.guestId || `slot-${idx}`,
      name:
        profile?.name?.trim() ||
        fallbackNames[idx]?.trim() ||
        g?.label ||
        `Investigator ${idx + 1}`,
      correctCount: g?.correctCount || 0,
      requiredCorrect: cfg.requiredCorrectPerPlayer[idx] ?? 2,
      hostGrantedEnvelope: Boolean(g?.hostGrantedEnvelope),
    };
  });

  const round1Incomplete = guests.filter(
    (g) => !g.hostGrantedEnvelope && g.correctCount < Math.min(2, g.requiredCorrect)
  );
  const round1Complete = round1Incomplete.length === 0;

  const maxEnvelopesForAnyPlayer = Math.max(...cfg.targetEnvelopesPerPlayer, 1);

  // Each round requires a player to answer 2 questions correctly (earning 1 envelope) before sealing their turn.
  for (let round = 1; round <= maxEnvelopesForAnyPlayer; round += 1) {
    const incomplete = guests.filter(
      (g) => !g.hostGrantedEnvelope && g.correctCount < Math.min(round * 2, g.requiredCorrect)
    );
    if (incomplete.length > 0) {
      // Keep the currently active player on their turn until they earn their envelope (2 correct answers in this round)
      const chosen =
        incomplete.find((g) => g.idx === ch3.selectedGuestIndex) ||
        incomplete.find((g) => g.idx > ch3.selectedGuestIndex) ||
        incomplete[0];

      return {
        activeGuestIndex: chosen.idx,
        activeGuestId: orderedProfiles[chosen.idx]?.guestId || null,
        activeGuestName: chosen.name,
        currentRound: round,
        allRequiredComplete: false,
        round1Complete,
        requiredCorrectPerPlayer: cfg.requiredCorrectPerPlayer,
      };
    }
  }

  const fallbackIdx = Math.min(
    Math.max(0, ch3.selectedGuestIndex),
    Math.max(0, guests.length - 1)
  );
  return {
    activeGuestIndex: fallbackIdx,
    activeGuestId: orderedProfiles[fallbackIdx]?.guestId || null,
    activeGuestName: guests[fallbackIdx]?.name || 'Investigator',
    currentRound: maxEnvelopesForAnyPlayer,
    allRequiredComplete: true,
    round1Complete: true,
    requiredCorrectPerPlayer: cfg.requiredCorrectPerPlayer,
  };
}
