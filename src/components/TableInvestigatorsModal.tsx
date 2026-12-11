import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, KeyRound, UserCheck, Users, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { archiveAudio } from '../utils/sound';
import { ArchivalDivider } from './ArchivalIcons';
import { WifiShareBlock } from './WifiShareBlock';

export function TableInvestigatorsModal({
  isOpen,
  required = false,
  onClose,
}: {
  isOpen: boolean;
  required?: boolean;
  onClose: () => void;
}) {
  const {
    state,
    roomId,
    localGuestId,
    localGuestName,
    guestPresence,
    registerGuestPseudonym,
    navigateTo,
    leaveTable,
  } = useArchive();

  const currentRegisteredName = state.guestProfiles?.[localGuestId]?.name || localGuestName || '';
  const [nameInput, setNameInput] = useState(currentRegisteredName);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNameInput(currentRegisteredName);
      setError('');
      setSavedNotice(false);
    }
  }, [isOpen, currentRegisteredName]);

  if (!isOpen) return null;

  const roster = Object.values(state.guestProfiles || {}).sort((a, b) =>
    a.joinedAt.localeCompare(b.joinedAt)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 32);
    if (!cleaned) {
      archiveAudio.playLockClick();
      setError('Please enter your name or investigator pseudonym.');
      return;
    }
    const duplicateOwnedByOther = Object.values(state.guestProfiles || {}).some(
      (p) =>
        p.guestId !== localGuestId &&
        p.name.trim().toLowerCase() === cleaned.toLowerCase()
    );
    if (duplicateOwnedByOther && !currentRegisteredName) {
      archiveAudio.playLockClick();
      setError('That pseudonym is already seated at this table. Choose a distinct name.');
      return;
    }
    archiveAudio.playChime();
    setError('');
    registerGuestPseudonym(cleaned);
    if (required) {
      onClose();
    } else {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#050E0A]/85 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-investigators-modal-title"
    >
      <div className="w-full max-w-lg archival-folio p-5 sm:p-8 my-auto relative max-h-[92dvh] overflow-y-auto">
        {!required && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close table investigators ledger"
            className="absolute right-4 top-4 p-1.5 border border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/60 transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.3} />
          </button>
        )}

        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#C9A86A] mb-1.5">
          <Users className="w-3.5 h-3.5" strokeWidth={1.3} />
          <span>Table {roomId} · Investigator Ledger</span>
        </div>

        <h2
          id="table-investigators-modal-title"
          className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]"
        >
          {required ? 'Enter Your Name or Pseudonym' : 'Investigators at This Table'}
        </h2>
        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#BFB49C]">
          {required
            ? 'Sign the table ledger once with your name or pseudonym so fellow players and the Host can see who has joined.'
            : 'Every investigator seated at this table appears below. Updating your name renames your existing seat without creating a duplicate.'}
        </p>

        <ArchivalDivider className="my-5" />

        {/* Your Name / Pseudonym Form */}
        <form onSubmit={handleSubmit} className="space-y-3 mb-6">
          <label
            htmlFor="modal-pseudonym-input"
            className="block text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]"
          >
            {currentRegisteredName ? 'Your Seated Pseudonym' : 'Sign the Ledger'}
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="modal-pseudonym-input"
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value.slice(0, 32));
                if (error) setError('');
                if (savedNotice) setSavedNotice(false);
              }}
              autoFocus={required}
              autoComplete="off"
              placeholder="e.g. Inspector Moreau"
              className="flex-1 bg-[#07130E] border border-[#C9A86A]/45 px-3.5 py-2.5 text-sm font-display tracking-[0.04em] text-[#F2E4C4] placeholder:text-[#BFB49C]/35 focus:outline-none focus:border-[#C9A86A]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#DFCA9B] transition-colors whitespace-nowrap shrink-0"
            >
              {savedNotice ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{required ? 'Enter Investigation' : 'Update Seat Name'}</span>
                </>
              )}
            </button>
          </div>
          {error && (
            <p className="text-xs text-red-300" role="alert">
              {error}
            </p>
          )}
        </form>

        {/* Fellow Investigators Roster */}
        <div className="archival-card p-4 mb-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#C9A86A]/15">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
              Joined Players ({roster.length} / 3–8 Seated)
            </p>
            <span className="font-mono text-[10px] text-[#BFB49C]/75">Live Table Sync</span>
          </div>

          {roster.length === 0 ? (
            <p className="text-xs italic text-[#BFB49C]/75 py-2">
              No investigators have signed this round’s ledger yet (supports 3 to 8 investigators).
              Enter your name above to claim the first seat.
            </p>
          ) : (
            <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {roster.map((profile, idx) => {
                const isSelf = profile.guestId === localGuestId;
                const live = guestPresence?.[profile.guestId];
                return (
                  <li
                    key={profile.guestId}
                    className={`flex items-center justify-between gap-3 px-3 py-2 border ${
                      isSelf
                        ? 'border-[#C9A86A]/55 bg-[#11281E]'
                        : 'border-[#C9A86A]/20 bg-[#07130E]/75'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        title={live?.online || isSelf ? 'Connected now' : 'Recently active'}
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          live?.online || isSelf ? 'bg-emerald-400' : 'bg-[#C9A86A]/35'
                        }`}
                      />
                      <span className="font-mono text-[10px] text-[#C9A86A]/85 shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="text-sm font-display text-[#F2E4C4] truncate">
                        {profile.name}
                      </span>
                      {isSelf && (
                        <span className="px-1.5 py-0.5 text-[9px] uppercase tracking-[0.14em] bg-[#C9A86A]/20 border border-[#C9A86A]/45 text-[#DFCA9B] shrink-0">
                          You
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-[#BFB49C]/65 shrink-0">
                      {live?.activePage
                        ? live.activePage.replace(/-/g, ' ')
                        : new Date(profile.joinedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <WifiShareBlock compact />

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-[#C9A86A]/15 flex flex-wrap items-center justify-between gap-3">
          {required ? (
            <>
              <button
                type="button"
                onClick={() => navigateTo('host-desk')}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#BFB49C] hover:text-[#DFCA9B] transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                <span>Open Host Desk</span>
              </button>
              <button
                type="button"
                onClick={leaveTable}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#BFB49C] hover:text-[#DFCA9B] transition-colors"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.25} />
                <span>Switch Table Code</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="ml-auto px-5 py-2 border border-[#C9A86A]/35 text-xs uppercase tracking-[0.16em] text-[#DFCA9B] hover:bg-[#11281E] transition-colors"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
