import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, KeyRound, Smartphone, UserCheck, Users } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ArchivePlayMode } from '../types/archive';
import { archiveAudio } from '../utils/sound';
import { ArchivalCrest, ArchivalDivider } from './ArchivalIcons';

function getUrlRoomParam(): string {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 32);
  } catch {
    return '';
  }
}

export function TableCodeGate() {
  const { enterTable, localGuestName } = useArchive();
  const [tableCode, setTableCode] = useState<string>(() => getUrlRoomParam());
  const [guestName, setGuestName] = useState<string>(() => localGuestName || '');
  const [selectedPlayMode, setSelectedPlayMode] = useState<ArchivePlayMode>('host-analogue');
  const [step, setStep] = useState<'code' | 'pseudonym'>('code');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    setGuestName(localGuestName || '');
  }, [localGuestName]);

  const sanitizeInput = (val: string) =>
    val
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 32);

  const handleProceedToPseudonym = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeInput(tableCode.trim());
    if (!cleaned) {
      archiveAudio.playLockClick();
      setError('Please enter your Table Code before opening the archive.');
      return;
    }
    archiveAudio.playPageTurn();
    setError('');
    setStep('pseudonym');
  };

  const handleJoinAsGuest = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = sanitizeInput(tableCode.trim());
    const cleanedName = guestName.trim().slice(0, 32);
    if (!cleanedCode) {
      setStep('code');
      setError('Please enter your Table Code first.');
      return;
    }
    if (!cleanedName) {
      archiveAudio.playLockClick();
      setError('Please enter your name or investigator pseudonym.');
      return;
    }
    archiveAudio.playPageTurn();
    setError('');
    enterTable(cleanedCode, 'prologue', cleanedName, selectedPlayMode);
  };

  const handleOpenHostDesk = () => {
    const cleaned = sanitizeInput(tableCode.trim());
    if (!cleaned) {
      archiveAudio.playLockClick();
      setError('Please enter the Table Code you wish to manage.');
      return;
    }
    archiveAudio.playPageTurn();
    setError('');
    enterTable(cleaned, 'host-desk', undefined, selectedPlayMode);
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-3 sm:px-4 py-4 sm:py-10">
      <div className="w-full max-w-md archival-folio p-5 sm:p-10 text-center">
        <div className="flex justify-center mb-4">
          <ArchivalCrest className="w-14 h-14 text-[#C9A86A]" />
        </div>

        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A86A]/85 mb-2">
          Supper &amp; Secrets · The Chaptered Archive
        </p>
        <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-[0.06em] text-[#F2E4C4]">
          {step === 'code' ? 'ENTER TABLE CODE' : 'INVESTIGATOR PSEUDONYM'}
        </h1>
        <p className="mt-3 text-sm leading-snug text-[#BFB49C]">
          {step === 'code'
            ? 'Enter the code for your dinner table so all investigators and the Host share the same case file.'
            : `Table ${sanitizeInput(tableCode)} selected. Sign the ledger with your name or pseudonym for this evening’s investigation.`}
        </p>

        <ArchivalDivider className="my-6" />

        {step === 'code' ? (
          <form onSubmit={handleProceedToPseudonym} className="space-y-4 text-left">
            <div>
              <label
                htmlFor="table-code-gate-input"
                className="block text-[11px] uppercase tracking-[0.2em] text-[#C9A86A] mb-2 text-center"
              >
                Table Code
              </label>
              <input
                id="table-code-gate-input"
                type="text"
                value={tableCode}
                onChange={(e) => {
                  setTableCode(sanitizeInput(e.target.value));
                  if (error) setError('');
                }}
                autoComplete="off"
                autoFocus
                placeholder="e.g. TABLE-1"
                className="w-full bg-[#07130E] border border-[#C9A86A]/45 px-4 py-3 text-center font-mono text-base sm:text-lg tracking-[0.22em] uppercase text-[#F2E4C4] placeholder:text-[#BFB49C]/35 focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <p className="block text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] mb-2 text-center">
                Investigation Format
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    archiveAudio.playTick();
                    setSelectedPlayMode('host-analogue');
                  }}
                  aria-pressed={selectedPlayMode === 'host-analogue'}
                  className={`p-3 border text-left transition-colors ${
                    selectedPlayMode === 'host-analogue'
                      ? 'bg-[#163326] border-[#C9A86A] text-[#F2E4C4]'
                      : 'bg-[#07130E]/80 border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/55'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <Users className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" strokeWidth={1.3} />
                    <span className="text-[11px] uppercase tracking-[0.14em] font-semibold">
                      With Game Master
                    </span>
                  </div>
                  <p className="text-[11px] leading-snug text-[#BFB49C]">
                    Host unlocks chapters, roleplays witnesses &amp; table uses physical props.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    archiveAudio.playTick();
                    setSelectedPlayMode('digital-hostless');
                  }}
                  aria-pressed={selectedPlayMode === 'digital-hostless'}
                  className={`p-3 border text-left transition-colors ${
                    selectedPlayMode === 'digital-hostless'
                      ? 'bg-[#163326] border-[#C9A86A] text-[#F2E4C4]'
                      : 'bg-[#07130E]/80 border-[#C9A86A]/25 text-[#BFB49C] hover:border-[#C9A86A]/55'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <Smartphone className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" strokeWidth={1.3} />
                    <span className="text-[11px] uppercase tracking-[0.14em] font-semibold">
                      App-Only (No Host)
                    </span>
                  </div>
                  <p className="text-[11px] leading-snug text-[#BFB49C]">
                    Self-guided 3–8 player mode — every clue, witness &amp; reveal runs in-app.
                  </p>
                </button>
              </div>
              <p className="mt-1.5 text-[10px] text-[#BFB49C]/70 text-center leading-snug">
                Sets the mode for a new table; joining an active table keeps its current Host setting.
              </p>
            </div>

            {error && (
              <p className="text-xs text-center text-red-300" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#DFCA9B] transition-colors"
            >
              <span>Open Table Archive</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoinAsGuest} className="space-y-4 text-left">
            <div>
              <label
                htmlFor="guest-pseudonym-input"
                className="block text-[11px] uppercase tracking-[0.2em] text-[#C9A86A] mb-2 text-center"
              >
                Your Name or Pseudonym
              </label>
              <input
                id="guest-pseudonym-input"
                type="text"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value.slice(0, 32));
                  if (error) setError('');
                }}
                autoComplete="off"
                autoFocus
                placeholder="e.g. Inspector Moreau"
                className="w-full bg-[#07130E] border border-[#C9A86A]/45 px-4 py-3 text-center font-display text-base sm:text-lg tracking-[0.06em] text-[#F2E4C4] placeholder:text-[#BFB49C]/35 focus:outline-none focus:border-[#C9A86A]"
              />
              <p className="mt-2 text-[11px] text-[#BFB49C]/80 text-center">
                Your name appears on your answers, dish grades, and Detective Certificate.
              </p>
            </div>

            {error && (
              <p className="text-xs text-center text-red-300" role="alert">
                {error}
              </p>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setStep('code');
                  setError('');
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-3.5 border border-[#C9A86A]/35 text-xs uppercase tracking-[0.16em] text-[#DFCA9B] hover:border-[#C9A86A] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Back</span>
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#C9A86A] text-[#091711] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#DFCA9B] transition-colors"
              >
                <UserCheck className="w-4 h-4" strokeWidth={1.5} />
                <span>Enter Investigation</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 pt-5 border-t border-[#C9A86A]/15">
          <button
            type="button"
            onClick={handleOpenHostDesk}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.18em] text-[#DFCA9B] hover:border-[#C9A86A] hover:bg-[#11281E] transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
            <span>Open Host Desk for This Table</span>
          </button>
        </div>
      </div>
    </div>
  );
}
