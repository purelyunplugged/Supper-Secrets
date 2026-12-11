import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  Check,
  Compass,
  Edit3,
  FileSearch,
  LayoutGrid,
  Lightbulb,
  Link2,
  Lock,
  MapPin,
  Network,
  Pin,
  Plus,
  Shield,
  StickyNote,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import {
  buildConnectionsWallCatalog,
  ConnectionsWallCatalogItem,
  createDefaultConnectionsWallState,
  WALL_CATEGORY_META,
  WALL_PIN_COLOR_META,
} from '../data/connectionsWall';
import {
  ConnectionsWallEdge,
  ConnectionsWallNode,
  ConnectionsWallNodeCategory,
  ConnectionsWallPinColor,
  PageId,
} from '../types/archive';
import { CornerFiligree } from '../components/ArchivalIcons';

type DiscoveryCategoryTab = 'witness' | 'evidence' | 'location' | 'book' | 'event';

const DISCOVERY_TABS: Array<{
  id: DiscoveryCategoryTab;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'witness', label: 'Witnesses', icon: UserCheck },
  { id: 'evidence', label: 'Evidence', icon: FileSearch },
  { id: 'location', label: 'Locations', icon: MapPin },
  { id: 'book', label: 'Books', icon: BookOpen },
  { id: 'event', label: 'Events', icon: CalendarClock },
];

const PIN_COLORS: ConnectionsWallPinColor[] = ['crimson', 'brass', 'emerald', 'ivory'];

function getCardPaperClasses(category: ConnectionsWallNodeCategory, isSelected: boolean): string {
  const ring = isSelected
    ? 'ring-2 ring-[#DFCA9B] shadow-[0_14px_30px_rgba(0,0,0,0.65)]'
    : 'shadow-[0_8px_18px_rgba(0,0,0,0.48)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.58)]';

  switch (category) {
    case 'witness':
      return `bg-[#F4EBDC] text-[#1D1610] border border-[#9E7E46]/70 border-t-[3px] border-t-[#9C7634] ${ring}`;
    case 'evidence':
      return `bg-[#EFE4CF] text-[#1D1510] border border-[#7D573A]/70 border-t-[3px] border-t-[#6B1B21] ${ring}`;
    case 'location':
      return `bg-[#E8ECE1] text-[#152019] border border-[#456854]/65 border-t-[3px] border-t-[#234733] ${ring}`;
    case 'book':
      return `bg-[#F0E2C8] text-[#1E160F] border border-[#8E6C3E]/70 border-t-[3px] border-t-[#513B22] ${ring}`;
    case 'event':
      return `bg-[#ECE1CB] text-[#1D1610] border border-[#8D6F3D]/70 border-t-[3px] border-t-[#8B5E2A] ${ring}`;
    case 'note':
      return `bg-[#F5E9BE] text-[#221A10] border border-[#B08D44]/75 border-t-[3px] border-t-[#A87D28] ${ring}`;
    case 'theory':
      return `bg-[#F6ECDA] text-[#1E1212] border-2 border-[#6B1B21]/75 ${ring}`;
  }
}

export function ConnectionsWallPage() {
  const {
    state,
    navigateTo,
    pinCatalogItemToWall,
    addWallNoteOrTheory,
    updateWallNode,
    removeWallNode,
    connectWallNodes,
    updateWallEdge,
    removeWallEdge,
  } = useArchive();

  const wall = state.connectionsWall || createDefaultConnectionsWallState();
  const isPreserved = Boolean(wall.preserved);

  const catalog = useMemo(() => buildConnectionsWallCatalog(state), [state]);
  const [activeCatalogTab, setActiveCatalogTab] = useState<DiscoveryCategoryTab>('witness');
  const [boardViewMode, setBoardViewMode] = useState<'board' | 'index'>('board');

  // Interactive board states
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  // Thread linking mode
  const [linkMode, setLinkMode] = useState(false);
  const [linkFromNodeId, setLinkFromNodeId] = useState<string | null>(null);
  const [threadColor, setThreadColor] = useState<ConnectionsWallPinColor>('crimson');
  const [threadLabelDraft, setThreadLabelDraft] = useState('');

  // Quick Note / Theory Composer
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerKind, setComposerKind] = useState<'note' | 'theory'>('note');
  const [composerTitle, setComposerTitle] = useState('');
  const [composerExcerpt, setComposerExcerpt] = useState('');
  const [composerColor, setComposerColor] = useState<ConnectionsWallPinColor>('ivory');

  // Inline Node Editor (when editing selected note/theory or relabeling any card)
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editTitleDraft, setEditTitleDraft] = useState('');
  const [editExcerptDraft, setEditExcerptDraft] = useState('');

  // Edge label editor
  const [edgeLabelDraft, setEdgeLabelDraft] = useState('');

  // Optimistic smooth drag state
  const [dragState, setDragState] = useState<{
    nodeId: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    liveX: number;
    liveY: number;
    moved: boolean;
  } | null>(null);

  const returnChapterPage: PageId = useMemo(() => {
    const unlocked = state.unlockedChapters || {};
    if (unlocked.epilogue) return 'epilogue';
    if (unlocked['final-cipher']) return 'final-cipher';
    if (unlocked['six-word-story']) return 'six-word-story';
    if (unlocked.witnesses) return 'witnesses';
    if (unlocked['four-stories']) return 'four-stories';
    return 'prologue';
  }, [state.unlockedChapters]);

  const pinnedSourceKeys = useMemo(
    () => new Set(wall.nodes.map((n) => n.sourceKey).filter(Boolean) as string[]),
    [wall.nodes]
  );

  const effectiveNodes = useMemo(
    () =>
      wall.nodes.map((node) =>
        dragState && dragState.nodeId === node.id
          ? { ...node, x: dragState.liveX, y: dragState.liveY }
          : node
      ),
    [wall.nodes, dragState]
  );

  const nodeMap = useMemo(() => {
    const map = new Map<string, ConnectionsWallNode>();
    effectiveNodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [effectiveNodes]);

  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) || null : null;
  const selectedEdge = selectedEdgeId
    ? wall.edges.find((e) => e.id === selectedEdgeId) || null
    : null;

  const activeCategoryData = catalog.byCategory[activeCatalogTab];
  const unpinnedDiscoveredCount = catalog.discoveredItems.filter(
    (item) => !pinnedSourceKeys.has(item.sourceKey)
  ).length;

  const handlePinAllDiscovered = () => {
    if (isPreserved) return;
    catalog.discoveredItems.forEach((item) => {
      if (!pinnedSourceKeys.has(item.sourceKey)) {
        pinCatalogItemToWall(item);
      }
    });
  };

  const handleCreateNoteOrTheory = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreserved) return;
    if (!composerTitle.trim() && !composerExcerpt.trim()) return;
    const newId = addWallNoteOrTheory({
      category: composerKind,
      title: composerTitle,
      excerpt: composerExcerpt,
      pinColor: composerColor,
    });
    if (newId) {
      setSelectedNodeId(newId);
      setSelectedEdgeId(null);
      setComposerTitle('');
      setComposerExcerpt('');
      setComposerOpen(false);
    }
  };

  const handleCardClick = (node: ConnectionsWallNode) => {
    if (linkMode && !isPreserved) {
      if (!linkFromNodeId) {
        setLinkFromNodeId(node.id);
        setSelectedNodeId(node.id);
        setSelectedEdgeId(null);
        return;
      }
      if (linkFromNodeId === node.id) {
        setLinkFromNodeId(null);
        return;
      }
      const createdEdgeId = connectWallNodes(
        linkFromNodeId,
        node.id,
        threadColor,
        threadLabelDraft
      );
      setLinkFromNodeId(null);
      setThreadLabelDraft('');
      setLinkMode(false);
      if (createdEdgeId) {
        setSelectedEdgeId(createdEdgeId);
        setSelectedNodeId(null);
        setEdgeLabelDraft(threadLabelDraft.trim());
      }
      return;
    }

    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
    setEditingNodeId(null);
  };

  const handlePointerDownCard = (e: React.PointerEvent<HTMLDivElement>, node: ConnectionsWallNode) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button, input, textarea')) return;

    if (isPreserved || linkMode) {
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({
      nodeId: node.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: node.x,
      origY: node.y,
      liveX: node.x,
      liveY: node.y,
      moved: false,
    });
  };

  const handlePointerMoveBoard = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dxPx = e.clientX - dragState.startClientX;
    const dyPx = e.clientY - dragState.startClientY;
    const movedEnough = dragState.moved || Math.hypot(dxPx, dyPx) > 4;

    const dxPct = (dxPx / rect.width) * 100;
    const dyPct = (dyPx / rect.height) * 100;

    const nextX = Math.max(6, Math.min(94, dragState.origX + dxPct));
    const nextY = Math.max(8, Math.min(92, dragState.origY + dyPct));

    setDragState((prev) =>
      prev
        ? {
            ...prev,
            liveX: nextX,
            liveY: nextY,
            moved: movedEnough,
          }
        : null
    );
  };

  const handlePointerUpBoard = () => {
    if (!dragState) return;
    const finished = dragState;
    setDragState(null);
    if (finished.moved) {
      updateWallNode(finished.nodeId, {
        x: finished.liveX,
        y: finished.liveY,
      });
    }
  };

  const startEditingNode = (node: ConnectionsWallNode) => {
    setEditingNodeId(node.id);
    setEditTitleDraft(node.title);
    setEditExcerptDraft(node.excerpt);
  };

  const saveNodeEdits = (node: ConnectionsWallNode) => {
    updateWallNode(node.id, {
      title: editTitleDraft.trim() || node.title,
      excerpt: editExcerptDraft.trim(),
    });
    setEditingNodeId(null);
  };

  const noteAndTheoryCount = wall.nodes.filter(
    (n) => n.category === 'note' || n.category === 'theory'
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-5 sm:pt-8 pb-16 space-y-6">
      {/* Archival Header Banner */}
      <section className="relative archival-folio p-5 sm:p-7 overflow-hidden">
        <CornerFiligree position="top-left" className="absolute top-2.5 left-2.5" />
        <CornerFiligree position="top-right" className="absolute top-2.5 right-2.5" />
        <CornerFiligree position="bottom-left" className="absolute bottom-2.5 left-2.5" />
        <CornerFiligree position="bottom-right" className="absolute bottom-2.5 right-2.5" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#C9A86A]/20 pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]">
              <span>Shared Investigation Board</span>
              <span aria-hidden="true">·</span>
              <span>Whole Table Synchronized</span>
              {isPreserved && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#F2E4C4]">
                    <Lock className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.5} />
                    Preserved by Archivist
                  </span>
                </>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-[#F2E4C4] tracking-[0.04em]">
              The Connections Wall
            </h1>
            <p className="text-sm text-[#BFB49C] max-w-2xl leading-relaxed">
              Pin uncovered witnesses, physical exhibits, locations, books, and evening events onto
              the shared oak evidence board. Draw silk threads between clues and post collective
              notes or theories as your investigation unfolds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo(returnChapterPage)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/45 bg-[#10261D] text-[#DFCA9B] text-[11px] uppercase tracking-[0.14em] hover:border-[#C9A86A] hover:bg-[#173528] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
              <span>Return to Investigation</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('host-desk')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A86A]/30 bg-[#0A1A13] text-[#BFB49C] text-[11px] uppercase tracking-[0.14em] hover:border-[#C9A86A] hover:text-[#F2E4C4] transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.3} />
              <span>Host View</span>
            </button>
          </div>
        </div>

        {/* Metrics & Quick Board Toolbar */}
        <div className="pt-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#DFCA9B] font-mono tabular-nums">
            <span>
              Pinned Clues: <strong className="text-[#F2E4C4]">{wall.nodes.length}</strong>
            </span>
            <span className="text-[#C9A86A]/40" aria-hidden="true">
              ·
            </span>
            <span>
              Silk Threads: <strong className="text-[#F2E4C4]">{wall.edges.length}</strong>
            </span>
            <span className="text-[#C9A86A]/40" aria-hidden="true">
              ·
            </span>
            <span>
              Notes &amp; Theories: <strong className="text-[#F2E4C4]">{noteAndTheoryCount}</strong>
            </span>
            <span className="text-[#C9A86A]/40" aria-hidden="true">
              ·
            </span>
            <span>
              Uncovered Records:{' '}
              <strong className="text-[#F2E4C4]">
                {catalog.totalDiscovered}/{catalog.totalDiscoverable}
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex border border-[#C9A86A]/35 bg-[#0A1913]">
              <button
                type="button"
                onClick={() => setBoardViewMode('board')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  boardViewMode === 'board'
                    ? 'bg-[#C9A86A] text-[#091711] font-semibold'
                    : 'text-[#BFB49C] hover:text-[#F2E4C4]'
                }`}
              >
                <Compass className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Evidence Board</span>
              </button>
              <button
                type="button"
                onClick={() => setBoardViewMode('index')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  boardViewMode === 'index'
                    ? 'bg-[#C9A86A] text-[#091711] font-semibold'
                    : 'text-[#BFB49C] hover:text-[#F2E4C4]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.3} />
                <span>Index View</span>
              </button>
            </div>

            {!isPreserved && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setLinkMode((prev) => !prev);
                    setLinkFromNodeId(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                    linkMode
                      ? 'bg-[#7A1E28] border-[#DFCA9B] text-[#F7EFE0] font-semibold'
                      : 'border-[#C9A86A]/45 bg-[#12291E] text-[#DFCA9B] hover:border-[#C9A86A]'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                  <span>{linkMode ? 'Cancel Thread' : 'Tie Thread'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setComposerOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                    composerOpen
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/45 bg-[#12291E] text-[#DFCA9B] hover:border-[#C9A86A]'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.4} />
                  <span>Add Note / Theory</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Host Preserved Banner or Board Notice */}
        {(isPreserved || wall.boardNotice.trim()) && (
          <div className="mt-4 pt-3 border-t border-[#C9A86A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            {isPreserved && (
              <p className="inline-flex items-center gap-2 text-[#F2E4C4]">
                <Lock className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" strokeWidth={1.4} />
                <span>
                  This board is currently <strong>preserved</strong> by the Host. Guests may examine
                  all pinned evidence, threads, and theories in read-only mode.
                </span>
              </p>
            )}
            {wall.boardNotice.trim() && (
              <p className="font-serif italic text-[#DFCA9B]">
                Archivist’s Note: “{wall.boardNotice}”
              </p>
            )}
          </div>
        )}
      </section>

      {/* Thread Tool Strip (visible when Tie Thread is active) */}
      {linkMode && !isPreserved && (
        <div className="border border-[#A62C38]/70 bg-[#2A1014]/90 px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-[11px] uppercase tracking-[0.18em] text-[#DFCA9B] font-semibold">
              {linkFromNodeId
                ? `Step 2 — Select target card to tie thread from "${nodeMap.get(linkFromNodeId)?.title || 'Card'}"`
                : 'Step 1 — Click any starting card on the board to begin a silk thread'}
            </div>
            <p className="text-xs text-[#E4D5BC]/85">
              Pick a thread color and optional connection note below before selecting the second card.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              {PIN_COLORS.map((c) => {
                const meta = WALL_PIN_COLOR_META[c];
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setThreadColor(c)}
                    title={meta.threadName}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                      threadColor === c
                        ? 'border-[#F2E4C4] bg-[#091711] text-[#F2E4C4]'
                        : 'border-[#C9A86A]/30 bg-[#121D18] text-[#BFB49C]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 inline-block border border-white/40"
                      style={{ backgroundColor: meta.stroke }}
                    />
                    <span>{meta.threadName.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={threadLabelDraft}
              onChange={(e) => setThreadLabelDraft(e.target.value)}
              maxLength={44}
              placeholder="Optional thread label (e.g. Same phial)"
              className="px-2.5 py-1.5 bg-[#091711] border border-[#C9A86A]/45 text-xs text-[#F2E4C4] placeholder:text-[#BFB49C]/50 w-56 focus:outline-none focus:border-[#DFCA9B]"
            />
          </div>
        </div>
      )}

      {/* Group Note & Theory Composer Drawer */}
      {composerOpen && !isPreserved && (
        <form
          onSubmit={handleCreateNoteOrTheory}
          className="archival-folio p-4 sm:p-5 border border-[#C9A86A]/45 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A86A]/20 pb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setComposerKind('note');
                  setComposerColor('ivory');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border ${
                  composerKind === 'note'
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/35 text-[#BFB49C]'
                }`}
              >
                <StickyNote className="w-3.5 h-3.5" strokeWidth={1.4} />
                <span>Field Note</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setComposerKind('theory');
                  setComposerColor('crimson');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border ${
                  composerKind === 'theory'
                    ? 'bg-[#7A1E28] text-[#F7EFE0] border-[#DFCA9B] font-semibold'
                    : 'border-[#C9A86A]/35 text-[#BFB49C]'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" strokeWidth={1.4} />
                <span>Group Theory</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="text-xs text-[#BFB49C] hover:text-[#F2E4C4]"
              aria-label="Close composer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-4 space-y-2">
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A]">
                Heading
              </label>
              <input
                type="text"
                value={composerTitle}
                onChange={(e) => setComposerTitle(e.target.value)}
                maxLength={70}
                placeholder={
                  composerKind === 'theory'
                    ? 'e.g. Two bottles in the corridor'
                    : 'e.g. Check the tea table time'
                }
                className="w-full px-3 py-2 bg-[#091711] border border-[#C9A86A]/35 text-sm text-[#F2E4C4] placeholder:text-[#BFB49C]/45 focus:outline-none focus:border-[#C9A86A]"
              />

              <div className="pt-1">
                <span className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  Pin Enamel
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PIN_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setComposerColor(c)}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 text-[10px] uppercase tracking-[0.12em] border ${
                        composerColor === c
                          ? 'border-[#F2E4C4] bg-[#132920] text-[#F2E4C4]'
                          : 'border-[#C9A86A]/25 text-[#BFB49C]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 inline-block border border-white/40"
                        style={{ backgroundColor: WALL_PIN_COLOR_META[c].pinFill }}
                      />
                      <span>{c}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-8 flex flex-col justify-between gap-2">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  {composerKind === 'theory'
                    ? 'Collective Hypothesis or Contradiction Analysis'
                    : 'Short Observation for the Table'}
                </label>
                <textarea
                  value={composerExcerpt}
                  onChange={(e) => setComposerExcerpt(e.target.value)}
                  rows={3}
                  maxLength={320}
                  placeholder="Write what the group has noticed..."
                  className="w-full px-3 py-2 bg-[#091711] border border-[#C9A86A]/35 text-sm text-[#F2E4C4] placeholder:text-[#BFB49C]/45 focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.15em] font-semibold hover:bg-[#DFCA9B] transition-colors"
                >
                  <Pin className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Pin {composerKind === 'theory' ? 'Theory' : 'Note'} to Board</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Main Workspace: Left Discovery Drawer + Right Detective Evidence Board */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Tray: Zero-Spoiler Uncovered Clues */}
        <aside className="xl:col-span-3 archival-folio p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#C9A86A]/20 pb-3">
            <div>
              <h2 className="font-display text-lg text-[#F2E4C4]">Discovered Clues</h2>
              <p className="text-[11px] text-[#BFB49C]">
                Only uncovered items appear here.
              </p>
            </div>

            {!isPreserved && unpinnedDiscoveredCount > 0 && (
              <button
                type="button"
                onClick={handlePinAllDiscovered}
                className="px-2.5 py-1 border border-[#C9A86A]/45 bg-[#10261D] text-[#DFCA9B] text-[10px] uppercase tracking-[0.13em] hover:border-[#C9A86A] transition-colors shrink-0"
                title="Pin every uncovered clue not yet on the board"
              >
                Pin All ({unpinnedDiscoveredCount})
              </button>
            )}
          </div>

          {/* 5 Category Tabs */}
          <div className="grid grid-cols-5 xl:grid-cols-2 gap-1.5">
            {DISCOVERY_TABS.map((tab) => {
              const Icon = tab.icon;
              const tabInfo = catalog.byCategory[tab.id];
              const active = activeCatalogTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCatalogTab(tab.id)}
                  className={`flex items-center justify-between gap-1 px-2.5 py-2 text-[10px] uppercase tracking-[0.12em] border transition-colors ${
                    active
                      ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                      : 'border-[#C9A86A]/25 bg-[#0A1812] text-[#BFB49C] hover:border-[#C9A86A]/55 hover:text-[#F2E4C4]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.3} />
                    <span className="truncate">{tab.label}</span>
                  </span>
                  <span className="font-mono tabular-nums opacity-85 shrink-0">
                    {tabInfo.discovered.length}/{tabInfo.totalCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Uncovered Cards in Active Category */}
          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {activeCategoryData.discovered.length === 0 ? (
              <div className="border border-[#C9A86A]/20 bg-[#0A1812]/80 p-4 text-center space-y-1.5">
                <p className="text-xs text-[#DFCA9B] font-serif italic">
                  No {WALL_CATEGORY_META[activeCatalogTab].pluralLabel.toLowerCase()} uncovered yet.
                </p>
                <p className="text-[11px] text-[#BFB49C]/80 leading-relaxed">
                  Continue the chapters with your table—newly discovered clues unlock here
                  automatically.
                </p>
              </div>
            ) : (
              activeCategoryData.discovered.map((item: ConnectionsWallCatalogItem) => {
                const pinnedNode = wall.nodes.find((n) => n.sourceKey === item.sourceKey);
                return (
                  <div
                    key={item.sourceKey}
                    className="border border-[#C9A86A]/25 bg-[#0B1C15]/90 p-3 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-display text-[#F2E4C4] leading-snug">
                          {item.title}
                        </div>
                        <div className="text-[10px] uppercase tracking-[0.13em] text-[#C9A86A]/85">
                          {item.subtitle}
                        </div>
                      </div>
                      {pinnedNode ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedNodeId(pinnedNode.id);
                            setSelectedEdgeId(null);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 border border-[#C9A86A]/45 bg-[#153124] text-[#DFCA9B] text-[10px] uppercase tracking-[0.12em] shrink-0"
                        >
                          <Check className="w-3 h-3" strokeWidth={1.6} />
                          <span>Pinned</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isPreserved}
                          onClick={() => {
                            const id = pinCatalogItemToWall(item);
                            if (id) {
                              setSelectedNodeId(id);
                              setSelectedEdgeId(null);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 border border-[#C9A86A]/55 bg-[#C9A86A] text-[#091711] text-[10px] uppercase tracking-[0.12em] font-semibold hover:bg-[#DFCA9B] disabled:opacity-40 shrink-0"
                        >
                          <Pin className="w-3 h-3" strokeWidth={1.5} />
                          <span>Pin</span>
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#BFB49C] line-clamp-2 leading-relaxed">
                      {item.excerpt}
                    </p>
                  </div>
                );
              })
            )}

            {activeCategoryData.totalCount > activeCategoryData.discovered.length && (
              <div className="pt-1 border-t border-[#C9A86A]/15 text-[11px] text-[#BFB49C]/75 font-serif italic text-center">
                {activeCategoryData.totalCount - activeCategoryData.discovered.length} sealed record
                {activeCategoryData.totalCount - activeCategoryData.discovered.length === 1
                  ? ''
                  : 's'}{' '}
                remain hidden until discovered.
              </div>
            )}
          </div>
        </aside>

        {/* Right Area: Antique Detective Board Canvas OR Accessible Index View */}
        <div className="xl:col-span-9 space-y-4">
          {boardViewMode === 'board' ? (
            <div className="p-2.5 sm:p-3.5 bg-gradient-to-br from-[#2B1B12] via-[#1E120B] to-[#2B1B12] border-2 border-[#5D3F28] shadow-[0_22px_50px_rgba(0,0,0,0.65)] relative">
              {/* Four Antique Brass Frame Corner Brackets */}
              <span className="pointer-events-none absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#C9A86A]/70" />
              <span className="pointer-events-none absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#C9A86A]/70" />
              <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#C9A86A]/70" />
              <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#C9A86A]/70" />

              <div className="overflow-x-auto">
                <div
                  ref={boardRef}
                  onPointerMove={handlePointerMoveBoard}
                  onPointerUp={handlePointerUpBoard}
                  onPointerCancel={handlePointerUpBoard}
                  onClick={(e) => {
                    if (e.target === boardRef.current) {
                      setSelectedNodeId(null);
                      setSelectedEdgeId(null);
                    }
                  }}
                  className="relative min-w-[780px] h-[590px] sm:h-[640px] select-none overflow-hidden border border-[#C9A86A]/25"
                  style={{
                    backgroundColor: '#1E251D',
                    backgroundImage:
                      'radial-gradient(ellipse at 50% 45%, rgba(58, 70, 52, 0.42) 0%, rgba(25, 31, 24, 0.88) 72%, rgba(16, 20, 16, 0.98) 100%)',
                  }}
                >
                  {/* Subtle Woven Linen & Brass Survey Grid */}
                  <svg
                    className="pointer-events-none absolute inset-0 w-full h-full opacity-30"
                    aria-hidden="true"
                  >
                    <defs>
                      <pattern
                        id="detective-linen-weave"
                        width="28"
                        height="28"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 28 0 L 0 0 0 28"
                          fill="none"
                          stroke="#C9A86A"
                          strokeWidth="0.45"
                          strokeOpacity="0.35"
                        />
                        <circle cx="14" cy="14" r="0.6" fill="#C9A86A" fillOpacity="0.28" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#detective-linen-weave)" />
                  </svg>

                  {/* Engraved Brass Plaque Header Inside Top of Cork/Linen Board */}
                  <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-10 px-4 py-1 bg-[#17120D]/90 border border-[#C9A86A]/45 text-[10px] uppercase tracking-[0.26em] text-[#DFCA9B] shadow-md">
                    Case Dossier · Investigation Board
                  </div>

                  {/* Empty Board State */}
                  {effectiveNodes.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center p-6 z-10 pointer-events-none">
                      <div className="max-w-md border border-[#C9A86A]/35 bg-[#121D16]/90 p-6 text-center space-y-3 pointer-events-auto shadow-2xl">
                        <Network
                          className="w-7 h-7 text-[#C9A86A] mx-auto"
                          strokeWidth={1.2}
                        />
                        <h3 className="font-display text-xl text-[#F2E4C4]">
                          The Board Awaits Your First Thread
                        </h3>
                        <p className="text-xs text-[#BFB49C] leading-relaxed">
                          Pin discovered witnesses, exhibits, locations, books, or events from the
                          left index—or post a field note to begin mapping how the evening fits
                          together.
                        </p>
                        {!isPreserved && (
                          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                            {catalog.discoveredItems.length > 0 && (
                              <button
                                type="button"
                                onClick={handlePinAllDiscovered}
                                className="px-3.5 py-2 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B] transition-colors"
                              >
                                Pin Discovered Clues ({catalog.discoveredItems.length})
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setComposerOpen(true)}
                              className="px-3.5 py-2 border border-[#C9A86A]/50 bg-[#0A1812] text-[#DFCA9B] text-[11px] uppercase tracking-[0.14em] hover:border-[#C9A86A] transition-colors"
                            >
                              Post Note or Theory
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* SVG Layer: Catenary Silk Threads */}
                  <svg
                    viewBox="0 0 1000 640"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full z-10 pointer-events-none"
                  >
                    {wall.edges.map((edge) => {
                      const fromNode = nodeMap.get(edge.fromNodeId);
                      const toNode = nodeMap.get(edge.toNodeId);
                      if (!fromNode || !toNode) return null;

                      const x1 = (fromNode.x / 100) * 1000;
                      const y1 = (fromNode.y / 100) * 640 - 24;
                      const x2 = (toNode.x / 100) * 1000;
                      const y2 = (toNode.y / 100) * 640 - 24;

                      const dist = Math.hypot(x2 - x1, y2 - y1);
                      const sag = Math.min(52, Math.max(14, dist * 0.085));
                      const cx = (x1 + x2) / 2;
                      const cy = (y1 + y2) / 2 + sag;
                      const pathD = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
                      const colorMeta = WALL_PIN_COLOR_META[edge.color] || WALL_PIN_COLOR_META.crimson;
                      const isEdgeSelected = selectedEdgeId === edge.id;

                      return (
                        <g key={edge.id}>
                          {/* Invisible wide click hit-area */}
                          <path
                            d={pathD}
                            fill="none"
                            stroke="transparent"
                            strokeWidth="20"
                            className="pointer-events-auto cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEdgeId(edge.id);
                              setSelectedNodeId(null);
                              setEdgeLabelDraft(edge.label || '');
                            }}
                          />
                          {/* Soft drop shadow on board */}
                          <path
                            d={`M ${x1} ${y1 + 5} Q ${cx} ${cy + 7} ${x2} ${y2 + 5}`}
                            fill="none"
                            stroke="rgba(0,0,0,0.45)"
                            strokeWidth={isEdgeSelected ? 5 : 3.2}
                            strokeLinecap="round"
                          />
                          {/* Silk cord */}
                          <path
                            d={pathD}
                            fill="none"
                            stroke={isEdgeSelected ? '#F7EFE0' : colorMeta.stroke}
                            strokeWidth={isEdgeSelected ? 3.5 : 2.3}
                            strokeLinecap="round"
                          />
                        </g>
                      );
                    })}
                  </svg>

                  {/* Edge Midpoint Labels */}
                  {wall.edges.map((edge) => {
                    if (!edge.label.trim()) return null;
                    const fromNode = nodeMap.get(edge.fromNodeId);
                    const toNode = nodeMap.get(edge.toNodeId);
                    if (!fromNode || !toNode) return null;

                    const midX = (fromNode.x + toNode.x) / 2;
                    const midY = (fromNode.y + toNode.y) / 2;
                    const colorMeta = WALL_PIN_COLOR_META[edge.color] || WALL_PIN_COLOR_META.crimson;
                    const isEdgeSelected = selectedEdgeId === edge.id;

                    return (
                      <button
                        key={`label-${edge.id}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEdgeId(edge.id);
                          setSelectedNodeId(null);
                          setEdgeLabelDraft(edge.label || '');
                        }}
                        style={{ left: `${midX}%`, top: `${midY}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 px-2 py-0.5 text-[10px] font-serif italic border shadow-md whitespace-nowrap max-w-[160px] truncate transition-transform hover:scale-105 ${
                          isEdgeSelected
                            ? 'bg-[#F2E4C4] text-[#091711] border-[#091711]'
                            : `${colorMeta.tagBg} ${colorMeta.tagText} border-[#C9A86A]/55`
                        }`}
                      >
                        {edge.label}
                      </button>
                    );
                  })}

                  {/* Pinned Parchment Evidence Cards */}
                  {effectiveNodes.map((node) => {
                    const isSelected = selectedNodeId === node.id;
                    const isLinkOrigin = linkMode && linkFromNodeId === node.id;
                    const pinMeta = WALL_PIN_COLOR_META[node.pinColor] || WALL_PIN_COLOR_META.brass;
                    const catMeta = WALL_CATEGORY_META[node.category];

                    return (
                      <div
                        key={node.id}
                        onPointerDown={(e) => handlePointerDownCard(e, node)}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCardClick(node);
                        }}
                        style={{
                          left: `${node.x}%`,
                          top: `${node.y}%`,
                          transform: `translate(-50%, -50%) rotate(${node.rotation}deg)`,
                        }}
                        className={`absolute w-[184px] sm:w-[198px] p-3 pt-4 transition-shadow ${
                          isPreserved || linkMode ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
                        } ${isSelected || isLinkOrigin ? 'z-30' : 'z-20'} ${getCardPaperClasses(
                          node.category,
                          isSelected || isLinkOrigin
                        )} ${isLinkOrigin ? 'ring-2 ring-[#DFCA9B] outline outline-2 outline-dashed outline-[#DFCA9B] outline-offset-4' : ''}`}
                      >
                        {/* 3D Brass / Enamel Push-Pin */}
                        <span
                          aria-hidden="true"
                          className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 shadow-[0_3px_6px_rgba(0,0,0,0.65)] flex items-center justify-center"
                          style={{
                            backgroundColor: pinMeta.pinFill,
                            borderColor: pinMeta.pinRim,
                          }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-white/65 -translate-x-0.5 -translate-y-0.5" />
                        </span>

                        <div className="flex items-center justify-between gap-1 text-[9px] uppercase tracking-[0.16em] opacity-75 mb-1 font-mono">
                          <span>{catMeta.label}</span>
                          {node.pinnedByHost && <span>Archivist</span>}
                        </div>

                        <h3 className="font-display text-xs sm:text-[13px] font-semibold leading-snug mb-1 line-clamp-2">
                          {node.title}
                        </h3>

                        {node.subtitle && (
                          <div className="text-[10px] italic opacity-80 mb-1.5 truncate font-serif">
                            {node.subtitle}
                          </div>
                        )}

                        {node.excerpt && (
                          <p className="text-[11px] leading-snug opacity-90 line-clamp-3 font-serif">
                            {node.excerpt}
                          </p>
                        )}

                        <div className="mt-2 pt-1.5 border-t border-black/15 flex items-center justify-between text-[9px] opacity-70 font-mono">
                          <span className="truncate">{node.authorName}</span>
                          <span>
                            {
                              wall.edges.filter(
                                (edge) => edge.fromNodeId === node.id || edge.toNodeId === node.id
                              ).length
                            }{' '}
                            links
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* Accessible Index View (great for mobile or quick overview) */
            <div className="archival-folio p-4 sm:p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-[#C9A86A]/20 pb-3">
                <h2 className="font-display text-xl text-[#F2E4C4]">
                  Pinned Dossier Index ({wall.nodes.length})
                </h2>
                <span className="text-xs font-mono text-[#C9A86A] tabular-nums">
                  {wall.edges.length} silk thread{wall.edges.length === 1 ? '' : 's'}
                </span>
              </div>

              {wall.nodes.length === 0 ? (
                <p className="text-sm text-[#BFB49C] italic font-serif py-6 text-center">
                  No cards have been pinned to the board yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {wall.nodes.map((node) => {
                    const linksCount = wall.edges.filter(
                      (e) => e.fromNodeId === node.id || e.toNodeId === node.id
                    ).length;
                    return (
                      <div
                        key={node.id}
                        onClick={() => handleCardClick(node)}
                        className={`p-3.5 cursor-pointer transition-colors ${getCardPaperClasses(
                          node.category,
                          selectedNodeId === node.id
                        )}`}
                      >
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.15em] opacity-75 mb-1 font-mono">
                          <span>{WALL_CATEGORY_META[node.category].label}</span>
                          <span>
                            {linksCount} link{linksCount === 1 ? '' : 's'} · {node.authorName}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-semibold mb-1">{node.title}</h3>
                        {node.subtitle && (
                          <div className="text-xs italic font-serif opacity-80 mb-1.5">
                            {node.subtitle}
                          </div>
                        )}
                        <p className="text-xs font-serif opacity-90 leading-relaxed">
                          {node.excerpt}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {wall.edges.length > 0 && (
                <div className="pt-3 border-t border-[#C9A86A]/20 space-y-2">
                  <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A]">
                    Active Silk Threads
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {wall.edges.map((edge) => {
                      const a = nodeMap.get(edge.fromNodeId);
                      const b = nodeMap.get(edge.toNodeId);
                      if (!a || !b) return null;
                      return (
                        <button
                          key={edge.id}
                          type="button"
                          onClick={() => {
                            setSelectedEdgeId(edge.id);
                            setSelectedNodeId(null);
                            setEdgeLabelDraft(edge.label || '');
                          }}
                          className="text-left border border-[#C9A86A]/30 bg-[#0A1913] px-3 py-2 text-xs text-[#F2E4C4] hover:border-[#C9A86A] transition-colors flex items-center justify-between gap-2"
                        >
                          <span className="truncate">
                            <strong>{a.title}</strong> ↔ <strong>{b.title}</strong>
                            {edge.label ? ` — "${edge.label}"` : ''}
                          </span>
                          <span
                            className="w-2.5 h-2.5 shrink-0 border border-white/40"
                            style={{ backgroundColor: WALL_PIN_COLOR_META[edge.color].stroke }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Inspector Bar Below Board (Selected Card OR Selected Thread) */}
          {selectedNode && (
            <section className="archival-folio p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#C9A86A]/20 pb-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] font-mono">
                    <span>{WALL_CATEGORY_META[selectedNode.category].label}</span>
                    <span>·</span>
                    <span>Pinned by {selectedNode.authorName}</span>
                  </div>
                  {editingNodeId === selectedNode.id ? (
                    <input
                      type="text"
                      value={editTitleDraft}
                      onChange={(e) => setEditTitleDraft(e.target.value)}
                      className="w-full sm:w-96 px-2.5 py-1.5 bg-[#091711] border border-[#C9A86A]/45 text-base font-display text-[#F2E4C4]"
                    />
                  ) : (
                    <h2 className="font-display text-xl text-[#F2E4C4]">{selectedNode.title}</h2>
                  )}
                  {selectedNode.subtitle && (
                    <p className="text-xs font-serif italic text-[#DFCA9B]/85">
                      {selectedNode.subtitle}
                    </p>
                  )}
                </div>

                {!isPreserved && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setLinkMode(true);
                        setLinkFromNodeId(selectedNode.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#7A1E28] border border-[#DFCA9B]/60 text-[#F7EFE0] text-[10px] uppercase tracking-[0.14em] hover:bg-[#8E232E] transition-colors"
                    >
                      <Link2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                      <span>Tie Thread From Here</span>
                    </button>

                    {(selectedNode.category === 'note' || selectedNode.category === 'theory') &&
                      editingNodeId !== selectedNode.id && (
                        <button
                          type="button"
                          onClick={() => startEditingNode(selectedNode)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9A86A]/45 bg-[#10261D] text-[#DFCA9B] text-[10px] uppercase tracking-[0.14em] hover:border-[#C9A86A]"
                        >
                          <Edit3 className="w-3.5 h-3.5" strokeWidth={1.4} />
                          <span>Edit</span>
                        </button>
                      )}

                    <button
                      type="button"
                      onClick={() => {
                        removeWallNode(selectedNode.id);
                        setSelectedNodeId(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#8E232E]/60 bg-[#2A1014] text-[#F2E4C4] text-[10px] uppercase tracking-[0.14em] hover:bg-[#5E1A22]"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                      <span>Unpin</span>
                    </button>
                  </div>
                )}
              </div>

              {editingNodeId === selectedNode.id ? (
                <div className="space-y-3">
                  <textarea
                    value={editExcerptDraft}
                    onChange={(e) => setEditExcerptDraft(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 bg-[#091711] border border-[#C9A86A]/45 text-sm text-[#F2E4C4]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveNodeEdits(selectedNode)}
                      className="px-3.5 py-1.5 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.14em] font-semibold"
                    >
                      Save Note Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingNodeId(null)}
                      className="px-3 py-1.5 border border-[#C9A86A]/35 text-[#BFB49C] text-[11px] uppercase tracking-[0.14em]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#E5D8BF] font-serif leading-relaxed whitespace-pre-line">
                  {selectedNode.excerpt}
                </p>
              )}

              {/* Pin color & Fine Position Nudge Controls */}
              {!isPreserved && (
                <div className="pt-2 border-t border-[#C9A86A]/15 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#BFB49C]">
                      Pin Color:
                    </span>
                    {PIN_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateWallNode(selectedNode.id, { pinColor: c })}
                        aria-label={`Set pin color ${c}`}
                        className={`w-5 h-5 rounded-full border-2 transition-transform ${
                          selectedNode.pinColor === c
                            ? 'scale-110 ring-1 ring-[#F2E4C4]'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{
                          backgroundColor: WALL_PIN_COLOR_META[c].pinFill,
                          borderColor: WALL_PIN_COLOR_META[c].pinRim,
                        }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#BFB49C]">
                    <span>Nudge:</span>
                    <button
                      type="button"
                      onClick={() => updateWallNode(selectedNode.id, { x: selectedNode.x - 5 })}
                      className="px-2 py-0.5 border border-[#C9A86A]/30 hover:border-[#C9A86A]"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => updateWallNode(selectedNode.id, { y: selectedNode.y - 5 })}
                      className="px-2 py-0.5 border border-[#C9A86A]/30 hover:border-[#C9A86A]"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => updateWallNode(selectedNode.id, { y: selectedNode.y + 5 })}
                      className="px-2 py-0.5 border border-[#C9A86A]/30 hover:border-[#C9A86A]"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => updateWallNode(selectedNode.id, { x: selectedNode.x + 5 })}
                      className="px-2 py-0.5 border border-[#C9A86A]/30 hover:border-[#C9A86A]"
                    >
                      →
                    </button>
                  </div>
                </div>
              )}

              {/* Connected Threads List for Selected Node */}
              {(() => {
                const connectedEdges = wall.edges.filter(
                  (e) => e.fromNodeId === selectedNode.id || e.toNodeId === selectedNode.id
                );
                if (connectedEdges.length === 0) return null;
                return (
                  <div className="pt-2 border-t border-[#C9A86A]/15 space-y-2">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#C9A86A]">
                      Connected Threads ({connectedEdges.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {connectedEdges.map((edge) => {
                        const otherId =
                          edge.fromNodeId === selectedNode.id ? edge.toNodeId : edge.fromNodeId;
                        const otherNode = nodeMap.get(otherId);
                        if (!otherNode) return null;
                        return (
                          <button
                            key={edge.id}
                            type="button"
                            onClick={() => {
                              setSelectedEdgeId(edge.id);
                              setSelectedNodeId(null);
                              setEdgeLabelDraft(edge.label || '');
                            }}
                            className="inline-flex items-center gap-2 px-2.5 py-1.5 border border-[#C9A86A]/35 bg-[#0A1812] text-xs text-[#F2E4C4] hover:border-[#C9A86A]"
                          >
                            <span
                              className="w-2.5 h-2.5 border border-white/40"
                              style={{ backgroundColor: WALL_PIN_COLOR_META[edge.color].stroke }}
                            />
                            <span>
                              {otherNode.title}
                              {edge.label ? ` · "${edge.label}"` : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </section>
          )}

          {selectedEdge && (
            <section className="archival-folio p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] font-mono">
                    Silk Thread Connection · Tied by {selectedEdge.authorName}
                  </div>
                  <h2 className="font-display text-lg text-[#F2E4C4]">
                    {nodeMap.get(selectedEdge.fromNodeId)?.title || 'Card'} ↔{' '}
                    {nodeMap.get(selectedEdge.toNodeId)?.title || 'Card'}
                  </h2>
                </div>

                {!isPreserved && (
                  <button
                    type="button"
                    onClick={() => {
                      removeWallEdge(selectedEdge.id);
                      setSelectedEdgeId(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#8E232E]/60 bg-[#2A1014] text-[#F2E4C4] text-[10px] uppercase tracking-[0.14em] hover:bg-[#5E1A22] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                    <span>Cut Thread</span>
                  </button>
                )}
              </div>

              {!isPreserved && (
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[#C9A86A]/15">
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={edgeLabelDraft}
                      onChange={(e) => setEdgeLabelDraft(e.target.value)}
                      maxLength={44}
                      placeholder="Connection label (e.g. Contradicts alibi)"
                      className="flex-1 px-3 py-1.5 bg-[#091711] border border-[#C9A86A]/40 text-xs text-[#F2E4C4]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateWallEdge(selectedEdge.id, { label: edgeLabelDraft.trim() })
                      }
                      className="px-3 py-1.5 bg-[#C9A86A] text-[#091711] text-[10px] uppercase tracking-[0.14em] font-semibold"
                    >
                      Save Label
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.15em] text-[#BFB49C] mr-1">
                      Cord:
                    </span>
                    {PIN_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateWallEdge(selectedEdge.id, { color: c })}
                        className={`px-2 py-1 text-[10px] uppercase tracking-[0.12em] border ${
                          selectedEdge.color === c
                            ? 'border-[#F2E4C4] bg-[#10261D] text-[#F2E4C4]'
                            : 'border-[#C9A86A]/25 text-[#BFB49C]'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
