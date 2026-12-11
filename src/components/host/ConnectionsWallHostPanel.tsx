import React, { useMemo, useState } from 'react';
import {
  Archive,
  BookmarkCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Network,
  Pin,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  StickyNote,
  Trash2,
  Unlock,
} from 'lucide-react';
import { useArchive } from '../../context/ArchiveContext';
import {
  buildConnectionsWallCatalog,
  ConnectionsWallCatalogItem,
  createDefaultConnectionsWallState,
  WALL_CATEGORY_META,
  WALL_PIN_COLOR_META,
} from '../../data/connectionsWall';
import { ConnectionsWallPinColor } from '../../types/archive';

type DiscoveryFilter = 'all' | 'discovered' | 'hidden';

export function ConnectionsWallHostPanel() {
  const {
    state,
    navigateTo,
    pinCatalogItemToWall,
    addWallNoteOrTheory,
    removeWallNode,
    removeWallEdge,
    hostSetWallPreserved,
    hostSetWallNotice,
    hostClearConnectionsWall,
    hostSaveWallSnapshot,
    hostRestoreWallSnapshot,
    hostDeleteWallSnapshot,
  } = useArchive();

  const wall = useMemo(
    () => state.connectionsWall || createDefaultConnectionsWallState(),
    [state.connectionsWall]
  );

  const catalog = useMemo(() => buildConnectionsWallCatalog(state), [state]);

  const [noticeDraft, setNoticeDraft] = useState<string>(wall.boardNotice || '');
  const [noticeSavedFlash, setNoticeSavedFlash] = useState(false);

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const [hostNoteTitle, setHostNoteTitle] = useState('');
  const [hostNoteBody, setHostNoteBody] = useState('');
  const [hostNoteType, setHostNoteType] = useState<'note' | 'theory'>('note');
  const [hostNoteColor, setHostNoteColor] = useState<ConnectionsWallPinColor>('brass');

  const [clueFilter, setClueFilter] = useState<DiscoveryFilter>('all');

  const nodeMap = useMemo(() => {
    const map = new Map<string, (typeof wall.nodes)[number]>();
    wall.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [wall.nodes]);

  const pinnedSourceKeys = useMemo(() => {
    const set = new Set<string>();
    wall.nodes.forEach((n) => {
      if (n.sourceKey) set.add(n.sourceKey);
    });
    return set;
  }, [wall.nodes]);

  const notesAndTheories = useMemo(
    () => wall.nodes.filter((n) => n.category === 'note' || n.category === 'theory'),
    [wall.nodes]
  );

  const filteredCatalogItems = useMemo(() => {
    if (clueFilter === 'discovered') return catalog.items.filter((i) => i.discovered);
    if (clueFilter === 'hidden') return catalog.items.filter((i) => !i.discovered);
    return catalog.items;
  }, [catalog.items, clueFilter]);

  const hiddenCount = catalog.totalDiscoverable - catalog.totalDiscovered;

  const handleSaveNotice = (e: React.FormEvent) => {
    e.preventDefault();
    hostSetWallNotice(noticeDraft);
    setNoticeSavedFlash(true);
    window.setTimeout(() => setNoticeSavedFlash(false), 1800);
  };

  const handleSaveSnapshot = (e: React.FormEvent) => {
    e.preventDefault();
    hostSaveWallSnapshot(snapshotLabel.trim() || undefined);
    setSnapshotLabel('');
  };

  const handlePostHostNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostNoteTitle.trim() && !hostNoteBody.trim()) return;
    addWallNoteOrTheory(
      {
        category: hostNoteType,
        title: hostNoteTitle.trim() || 'Archivist Marginalia',
        excerpt: hostNoteBody.trim(),
        pinColor: hostNoteColor,
      },
      true
    );
    setHostNoteTitle('');
    setHostNoteBody('');
  };

  const handleHostPinCatalogItem = (item: ConnectionsWallCatalogItem) => {
    pinCatalogItemToWall(item, undefined, true);
  };

  return (
    <div className="space-y-8">
      {/* Host Header & Board Preservation Controls */}
      <section className="archival-folio p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[#C9A86A]/20">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A86A]">
              Host-Only Curatorial Oversight · Shared Detective Evidence Board
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#F2E4C4]">
              The Connections Wall
            </h2>
            <p className="text-xs sm:text-sm text-[#BFB49C] max-w-2xl leading-relaxed">
              Monitor the table&apos;s collaborative evidence board in real time. Guests only ever
              see clues they have uncovered; here you can inspect every pinned card and silk thread,
              preserve the board against accidental edits or game resets, or clear it cleanly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('connections-wall')}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9A86A]/45 bg-[#0C1D16] hover:border-[#C9A86A] text-[#F2E4C4] text-xs uppercase tracking-[0.16em] transition-colors whitespace-nowrap"
            >
              <Eye className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.35} />
              <span>Open Guest Wall</span>
            </button>

            <button
              type="button"
              onClick={() => hostSetWallPreserved(!wall.preserved)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 border text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap ${
                wall.preserved
                  ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] hover:bg-[#DFCA9B]'
                  : 'border-[#5FA67A]/55 bg-[#11291D] text-[#B7E3C6] hover:border-[#5FA67A]'
              }`}
            >
              {wall.preserved ? (
                <>
                  <Lock className="w-4 h-4" strokeWidth={1.4} />
                  <span>Board Preserved (Locked)</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4" strokeWidth={1.4} />
                  <span>Preserve Board</span>
                </>
              )}
            </button>

            {!confirmClearOpen ? (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                disabled={wall.nodes.length === 0 && wall.edges.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#A62C38]/55 bg-[#2A1014] hover:border-[#A62C38] text-[#F4C4C8] text-xs uppercase tracking-[0.16em] transition-colors disabled:opacity-40 whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.35} />
                <span>Clear Board</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 border border-[#A62C38] bg-[#2D1015] px-3 py-1.5">
                <span className="text-[11px] text-[#F4C4C8] font-medium">
                  Wipe {wall.nodes.length} pins &amp; {wall.edges.length} threads?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    hostClearConnectionsWall();
                    setConfirmClearOpen(false);
                  }}
                  className="px-2.5 py-1 bg-[#8E232E] hover:bg-[#A62C38] text-[#F7EFE0] text-[10px] uppercase tracking-[0.14em] font-semibold"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(false)}
                  className="px-2 py-1 border border-[#C9A86A]/30 text-[#BFB49C] hover:text-[#F2E4C4] text-[10px] uppercase tracking-[0.14em]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="border border-[#C9A86A]/20 bg-[#0A1812] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#BFB49C]">
              Pinned Cards
            </p>
            <p className="mt-1 font-display text-2xl text-[#F2E4C4]">{wall.nodes.length}</p>
          </div>
          <div className="border border-[#C9A86A]/20 bg-[#0A1812] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#BFB49C]">
              Silk Threads
            </p>
            <p className="mt-1 font-display text-2xl text-[#F2E4C4]">{wall.edges.length}</p>
          </div>
          <div className="border border-[#C9A86A]/20 bg-[#0A1812] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#BFB49C]">
              Notes &amp; Theories
            </p>
            <p className="mt-1 font-display text-2xl text-[#DFCA9B]">{notesAndTheories.length}</p>
          </div>
          <div className="border border-[#5FA67A]/30 bg-[#0D2117] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B7E3C6]">
              Uncovered Clues
            </p>
            <p className="mt-1 font-display text-2xl text-[#B7E3C6]">
              {catalog.totalDiscovered}
              <span className="text-xs font-mono text-[#B7E3C6]/70 ml-1">
                / {catalog.totalDiscoverable}
              </span>
            </p>
          </div>
          <div
            className={`border p-3.5 ${
              wall.preserved
                ? 'border-[#C9A86A]/60 bg-[#231D11]'
                : 'border-[#C9A86A]/20 bg-[#0A1812]'
            }`}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#BFB49C]">
              Board Status
            </p>
            <p className="mt-1 font-display text-lg text-[#F2E4C4] flex items-center gap-1.5">
              {wall.preserved ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#C9A86A] shrink-0" />
                  <span>Preserved</span>
                </>
              ) : (
                <>
                  <Network className="w-4 h-4 text-[#5FA67A] shrink-0" />
                  <span>Collaborative</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Preservation explanation */}
        <div
          className={`border p-4 text-xs leading-relaxed flex items-start gap-3 ${
            wall.preserved
              ? 'border-[#C9A86A]/45 bg-[#201A0F] text-[#F2E4C4]'
              : 'border-[#C9A86A]/20 bg-[#0B1A13] text-[#BFB49C]'
          }`}
        >
          <BookmarkCheck className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" />
          <div>
            {wall.preserved ? (
              <p>
                <strong className="text-[#F2E4C4]">Preservation Mode Active:</strong> Guests can
                inspect the Connections Wall freely, but cannot move, delete, add, or re-thread
                cards. Additionally, this board&apos;s layout will be preserved even if you trigger a
                New Mystery / Game Reset from the Host Desk.
              </p>
            ) : (
              <p>
                <strong className="text-[#F2E4C4]">Collaborative Mode Active:</strong> All joined
                guests at the table share and edit this single Connections Wall together. Toggle{' '}
                <em>Preserve Board</em> whenever you wish to freeze the layout for final
                deliberations or carry it across sessions.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Host Notice + Add Host Note + Snapshots */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Host Curatorial Notice & Host Marginalia */}
        <section className="archival-folio p-6 space-y-6">
          <form onSubmit={handleSaveNotice} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg text-[#F2E4C4]">Host Notice Banner</h3>
              {noticeSavedFlash && (
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B7E3C6]">
                  Updated
                </span>
              )}
            </div>
            <p className="text-xs text-[#BFB49C]">
              Optional brief curatorial prompt or reminder displayed along the top of the guests&apos;
              evidence board.
            </p>
            <textarea
              rows={2}
              value={noticeDraft}
              onChange={(e) => setNoticeDraft(e.target.value)}
              placeholder="e.g., Compare who was actually in the conservatory at 9:40 PM before locking Chapter II..."
              className="w-full bg-[#091510] border border-[#C9A86A]/30 focus:border-[#C9A86A] px-3 py-2 text-xs text-[#F2E4C4] placeholder:text-[#BFB49C]/40 outline-none"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-[11px] uppercase tracking-[0.15em] font-semibold transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Notice</span>
              </button>
              {wall.boardNotice && (
                <button
                  type="button"
                  onClick={() => {
                    setNoticeDraft('');
                    hostSetWallNotice('');
                  }}
                  className="px-3 py-2 border border-[#C9A86A]/25 text-[11px] uppercase tracking-[0.15em] text-[#BFB49C] hover:text-[#F2E4C4]"
                >
                  Clear Notice
                </button>
              )}
            </div>
          </form>

          <div className="pt-5 border-t border-[#C9A86A]/20">
            <form onSubmit={handlePostHostNote} className="space-y-3">
              <h3 className="font-display text-lg text-[#F2E4C4] flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-[#C9A86A]" />
                <span>Pin Host Note or Prompt (Bypasses Lock)</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setHostNoteType('note')}
                  className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border ${
                    hostNoteType === 'note'
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/25 text-[#BFB49C]'
                  }`}
                >
                  Field Note
                </button>
                <button
                  type="button"
                  onClick={() => setHostNoteType('theory')}
                  className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border ${
                    hostNoteType === 'theory'
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/25 text-[#BFB49C]'
                  }`}
                >
                  Curatorial Theory
                </button>
                <div className="ml-auto flex items-center gap-1.5">
                  {(['crimson', 'brass', 'emerald', 'ivory'] as ConnectionsWallPinColor[]).map(
                    (c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setHostNoteColor(c)}
                        title={WALL_PIN_COLOR_META[c].label}
                        className={`w-5 h-5 rounded-full border transition-transform ${
                          hostNoteColor === c ? 'scale-110 ring-2 ring-[#F2E4C4]' : 'opacity-70'
                        }`}
                        style={{
                          backgroundColor: WALL_PIN_COLOR_META[c].pinFill,
                          borderColor: WALL_PIN_COLOR_META[c].pinRim,
                        }}
                      />
                    )
                  )}
                </div>
              </div>
              <input
                type="text"
                value={hostNoteTitle}
                onChange={(e) => setHostNoteTitle(e.target.value)}
                placeholder="Heading (e.g., Check the Ledger Date)"
                maxLength={70}
                className="w-full bg-[#091510] border border-[#C9A86A]/30 focus:border-[#C9A86A] px-3 py-2 text-xs text-[#F2E4C4] placeholder:text-[#BFB49C]/40 outline-none"
              />
              <textarea
                rows={2}
                value={hostNoteBody}
                onChange={(e) => setHostNoteBody(e.target.value)}
                placeholder="Short host observation or guiding clue pinned directly onto the board..."
                maxLength={220}
                className="w-full bg-[#091510] border border-[#C9A86A]/30 focus:border-[#C9A86A] px-3 py-2 text-xs text-[#F2E4C4] placeholder:text-[#BFB49C]/40 outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/55 bg-[#132A1F] hover:bg-[#193829] text-[#F2E4C4] text-[11px] uppercase tracking-[0.15em] font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[#C9A86A]" />
                <span>Pin to Wall</span>
              </button>
            </form>
          </div>
        </section>

        {/* Archival Snapshots */}
        <section className="archival-folio p-6 space-y-5">
          <div>
            <h3 className="font-display text-lg text-[#F2E4C4] flex items-center gap-2">
              <Archive className="w-4 h-4 text-[#C9A86A]" />
              <span>Board Preservation Snapshots</span>
            </h3>
            <p className="text-xs text-[#BFB49C] mt-1 leading-relaxed">
              Save checkpoints of the current detective board before clearing, resetting, or
              branching into another theory. Restoring a snapshot brings back its exact pins and
              threads.
            </p>
          </div>

          <form onSubmit={handleSaveSnapshot} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={snapshotLabel}
              onChange={(e) => setSnapshotLabel(e.target.value)}
              placeholder="Snapshot label (e.g., End of Chapter II)"
              maxLength={60}
              className="flex-1 min-w-[180px] bg-[#091510] border border-[#C9A86A]/30 focus:border-[#C9A86A] px-3 py-2 text-xs text-[#F2E4C4] placeholder:text-[#BFB49C]/40 outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] text-[11px] uppercase tracking-[0.15em] font-semibold transition-colors whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Snapshot</span>
            </button>
          </form>

          {wall.snapshots.length === 0 ? (
            <div className="border border-dashed border-[#C9A86A]/25 bg-[#091610] p-5 text-center text-xs text-[#BFB49C]">
              No board snapshots saved yet.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
              {wall.snapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="border border-[#C9A86A]/25 bg-[#0A1812] p-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-display text-[#F2E4C4]">{snap.label}</p>
                    <p className="font-mono text-[10px] text-[#BFB49C] mt-0.5">
                      {snap.nodes.length} pins · {snap.edges.length} threads ·{' '}
                      {new Date(snap.savedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => hostRestoreWallSnapshot(snap.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#C9A86A]/45 bg-[#12291E] hover:bg-[#193829] text-[10px] uppercase tracking-[0.14em] text-[#F2E4C4]"
                    >
                      <RotateCcw className="w-3 h-3 text-[#C9A86A]" />
                      <span>Restore</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => hostDeleteWallSnapshot(snap.id)}
                      aria-label={`Delete snapshot ${snap.label}`}
                      className="p-1.5 border border-[#A62C38]/40 text-[#E5A3AA] hover:border-[#A62C38]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Live Group Notes, Theories, Pinned Cards & Active Threads */}
      <section className="archival-folio p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#C9A86A]/20">
          <div>
            <h3 className="font-display text-xl text-[#F2E4C4]">
              Current Board Contents ({wall.nodes.length} Cards · {wall.edges.length} Threads)
            </h3>
            <p className="text-xs text-[#BFB49C] mt-1">
              Review guest-authored theories, notes, pinned clues, and thread connections. You can
              remove any card or cut any thread at any time—even while the wall is preserved.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Pinned Nodes */}
          <div className="space-y-3">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
              Pinned Cards &amp; Group Notes ({wall.nodes.length})
            </h4>
            {wall.nodes.length === 0 ? (
              <div className="border border-dashed border-[#C9A86A]/25 bg-[#091610] p-5 text-xs text-[#BFB49C]">
                The board currently has no pinned cards. Guests can pin uncovered clues or notes
                directly from The Connections Wall.
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {wall.nodes.map((node) => (
                  <div
                    key={node.id}
                    className="border border-[#C9A86A]/25 bg-[#0A1812] p-3 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: WALL_PIN_COLOR_META[node.pinColor].pinFill }}
                        />
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                          {WALL_CATEGORY_META[node.category].label}
                        </span>
                        <span className="font-mono text-[10px] text-[#BFB49C]/75">
                          by {node.authorName}
                        </span>
                      </div>
                      <p className="font-display text-sm text-[#F2E4C4] break-words">
                        {node.title}
                      </p>
                      {node.excerpt && (
                        <p className="text-xs text-[#BFB49C] leading-relaxed break-words">
                          {node.excerpt}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeWallNode(node.id, true)}
                      title="Unpin card from board"
                      className="p-1.5 border border-[#A62C38]/40 text-[#E5A3AA] hover:border-[#A62C38] shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Silk Threads */}
          <div className="space-y-3">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
              Active Silk Threads ({wall.edges.length})
            </h4>
            {wall.edges.length === 0 ? (
              <div className="border border-dashed border-[#C9A86A]/25 bg-[#091610] p-5 text-xs text-[#BFB49C]">
                No silk threads have been tied between cards yet.
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {wall.edges.map((edge) => {
                  const fromNode = nodeMap.get(edge.fromNodeId);
                  const toNode = nodeMap.get(edge.toNodeId);
                  return (
                    <div
                      key={edge.id}
                      className="border border-[#C9A86A]/25 bg-[#0A1812] p-3 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="inline-block w-4 h-0.5 shrink-0"
                            style={{ backgroundColor: WALL_PIN_COLOR_META[edge.color].stroke }}
                          />
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                            {WALL_PIN_COLOR_META[edge.color].threadName}
                          </span>
                          {edge.label && (
                            <span className="text-xs italic text-[#F2E4C4]">
                              &ldquo;{edge.label}&rdquo;
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#DFCA9B] break-words">
                          <strong>{fromNode?.title || 'Unknown'}</strong> &rarr;{' '}
                          <strong>{toNode?.title || 'Unknown'}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeWallEdge(edge.id, true)}
                        title="Cut silk thread"
                        className="p-1.5 border border-[#A62C38]/40 text-[#E5A3AA] hover:border-[#A62C38] shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Host-Only Zero-Spoiler Visibility Matrix */}
      <section className="archival-folio p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#C9A86A]/20">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
              Host-Only Spoiler Audit · Discoverable Entities
            </p>
            <h3 className="font-display text-xl text-[#F2E4C4] mt-1">
              Discovered vs. Sealed Clues ({catalog.totalDiscovered} Open · {hiddenCount} Sealed)
            </h3>
            <p className="text-xs text-[#BFB49C] mt-1">
              Items marked Sealed are completely hidden from guests&apos; Connections Wall drawer
              until the group unlocks them in Chapters I–IV.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `All (${catalog.totalDiscoverable})` },
                { id: 'discovered', label: `Uncovered (${catalog.totalDiscovered})` },
                { id: 'hidden', label: `Sealed (${hiddenCount})` },
              ] as { id: DiscoveryFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setClueFilter(f.id)}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                  clueFilter === f.id
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#F2E4C4]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
          {filteredCatalogItems.map((item) => {
            const alreadyPinned = pinnedSourceKeys.has(item.sourceKey);
            return (
              <div
                key={item.sourceKey}
                className={`border p-3.5 flex flex-col justify-between gap-3 ${
                  item.discovered
                    ? 'border-[#5FA67A]/40 bg-[#0D2017]'
                    : 'border-[#8D806A]/35 bg-[#101312]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A86A]">
                      {WALL_CATEGORY_META[item.category].label}
                    </span>
                    {item.discovered ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#B7E3C6]">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Uncovered</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#BFB49C]">
                        <EyeOff className="w-3 h-3" />
                        <span>Sealed</span>
                      </span>
                    )}
                  </div>
                  <p className="font-display text-sm text-[#F2E4C4]">{item.title}</p>
                  <p className="text-[11px] text-[#BFB49C] leading-relaxed">{item.excerpt}</p>
                </div>

                <div className="pt-2 border-t border-[#C9A86A]/15 flex items-center justify-between gap-2">
                  {alreadyPinned ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B]">
                      <Sparkles className="w-3 h-3 text-[#C9A86A]" />
                      <span>On Board</span>
                    </span>
                  ) : item.discovered ? (
                    <button
                      type="button"
                      onClick={() => handleHostPinCatalogItem(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#C9A86A]/45 bg-[#12291E] hover:bg-[#193829] text-[10px] uppercase tracking-[0.14em] text-[#F2E4C4]"
                    >
                      <Pin className="w-3 h-3 text-[#C9A86A]" />
                      <span>Pin to Board</span>
                    </button>
                  ) : (
                    <span className="font-mono text-[10px] text-[#BFB49C]/65">
                      Locked until discovered
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
