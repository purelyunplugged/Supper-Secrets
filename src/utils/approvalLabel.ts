import { ApprovalSource, ArchiveProgressState } from '../types/archive';

export function formatApprovalLabel(
  state: Pick<ArchiveProgressState, 'playMode' | 'hostName'>,
  approvedBy?: ApprovalSource
): string {
  const trimmedHost = state.hostName?.trim();
  if (state.playMode !== 'digital-hostless' && approvedBy === 'host' && trimmedHost) {
    return `Approved by HOST ${trimmedHost}`;
  }
  return 'Approved by the Archive';
}

export function getHostDisplayTitle(
  state: Pick<ArchiveProgressState, 'playMode' | 'hostName'>
): string {
  const trimmedHost = state.hostName?.trim();
  if (state.playMode !== 'digital-hostless' && trimmedHost) {
    return `HOST ${trimmedHost}`;
  }
  return 'HOST';
}
