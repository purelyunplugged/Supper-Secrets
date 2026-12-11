import {
  ArchiveProgressState,
  ArchivistCorrespondenceItem,
  SealedArchivistMessage,
} from '../types/archive';

export function isDigitalHostlessMode(state: ArchiveProgressState): boolean {
  return state.playMode === 'digital-hostless';
}

export function isSealedMessageUnlocked(
  msg: SealedArchivistMessage,
  state: ArchiveProgressState
): boolean {
  if (msg.revealedByHost) return true;
  if (!isDigitalHostlessMode(state)) return false;

  switch (msg.id) {
    case 'dispatch-opening':
      return true;
    case 'dispatch-before-ch2':
      return Boolean(state.unlockedChapters.witnesses || state.milestones.chapter1Completed);
    case 'dispatch-before-ch3':
      return Boolean(
        state.unlockedChapters['six-word-story'] ||
          state.milestones.chapter2Completed ||
          state.chapter2.completed
      );
    case 'dispatch-before-ch4':
      return Boolean(
        state.unlockedChapters['final-cipher'] ||
          state.milestones.chapter3Completed ||
          state.chapter3.completed
      );
    default:
      return Boolean(state.investigationConfirmed);
  }
}

export function isCorrespondenceUnlocked(
  item: ArchivistCorrespondenceItem,
  state: ArchiveProgressState
): boolean {
  if (item.unlockedByHost) return true;
  if (!isDigitalHostlessMode(state)) return false;

  switch (item.id) {
    case 'corr-keeper-welcome':
      return true;
    case 'corr-archive-history':
      return Boolean(state.unlockedChapters['four-stories'] || state.investigationConfirmed);
    case 'corr-six-statements':
      return Boolean(state.unlockedChapters.witnesses || state.milestones.chapter1Completed);
    case 'corr-commendation':
      return Boolean(
        state.unlockedChapters['six-word-story'] ||
          state.milestones.chapter2Completed ||
          state.chapter2.completed
      );
    case 'corr-closing-farewell':
      return Boolean(
        state.unlockedChapters.epilogue ||
          state.milestones.chapter4Completed ||
          state.chapter4.completed
      );
    default:
      return Boolean(state.unlockedChapters['final-cipher']);
  }
}

export function isAtmosphereAvailable(state: ArchiveProgressState): boolean {
  return Boolean(state.archivistEnhancements?.atmosphereActive) || isDigitalHostlessMode(state);
}

export function isFinalRegisterUnlocked(state: ArchiveProgressState): boolean {
  if (state.archivistEnhancements?.finalRegister?.unlockedByHost) return true;
  if (!isDigitalHostlessMode(state)) return false;
  return Boolean(
    state.unlockedChapters.epilogue || state.milestones.chapter4Completed || state.chapter4.completed
  );
}
