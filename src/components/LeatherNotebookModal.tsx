import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Feather,
  GripHorizontal,
  KeyRound,
  Lock,
  Maximize2,
  Minimize2,
  NotebookPen,
  Palette,
  Pin,
  Plus,
  RotateCw,
  Sparkles,
  StickyNote,
  Tag,
  Trash2,
  Unlock,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { resolveActiveMystery } from '../data/customMysteryResolver';
import {
  ArchiveReliabilityStatus,
  ChapterId,
  LedgerCoverColorId,
  LedgerLeafTabMeta,
  LedgerStickerId,
  LedgerTabColorId,
  PlacedLedgerNote,
  PlacedLedgerSticker,
  UnreliableArchiveItemKind,
} from '../types/archive';
import {
  ARCHIVE_RELIABILITY_STATUSES,
  getDiscoveredReliabilityRecords,
  getGuestReliabilityMark,
} from '../data/unreliableArchive';
import { ReliabilityStatusBadge, ReliabilityStatusControl } from './ReliabilityStatusControl';
import { archiveAudio } from '../utils/sound';
import {
  LEDGER_COLOR_LIST,
  LEDGER_COLOR_THEMES,
  LEDGER_STICKER_CATALOG,
  LedgerStickerGraphic,
} from './LedgerStickers';

interface LeatherNotebookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_STICKER_SIZE_PX = 44;
const MIN_STICKER_SCALE = 0.6;
const MAX_STICKER_SCALE = 2.2;

const TAB_COLOR_SWATCHES: Record<
  LedgerTabColorId,
  {
    label: string;
    swatchHex: string;
    activeBg: string;
    activeText: string;
    inactiveBg: string;
    inactiveText: string;
    borderHex: string;
  }
> = {
  parchment: {
    label: 'Parchment',
    swatchHex: '#E7DAC2',
    activeBg: '#F4ECE0',
    activeText: '#2A1D12',
    inactiveBg: '#DFD2BC',
    inactiveText: '#4A3520',
    borderHex: '#BFA87E',
  },
  crimson: {
    label: 'Oxblood',
    swatchHex: '#7A2027',
    activeBg: '#6B1B21',
    activeText: '#FBF4E4',
    inactiveBg: '#511419',
    inactiveText: '#DFCA9B',
    borderHex: '#C9A86A',
  },
  forest: {
    label: 'Archive Green',
    swatchHex: '#184230',
    activeBg: '#163829',
    activeText: '#F2E4C4',
    inactiveBg: '#0E261B',
    inactiveText: '#C9A86A',
    borderHex: '#8E7342',
  },
  ochre: {
    label: 'Antique Gold',
    swatchHex: '#A67F38',
    activeBg: '#9B742E',
    activeText: '#FFF8EB',
    inactiveBg: '#7A5B23',
    inactiveText: '#EFE2C6',
    borderHex: '#DFCA9B',
  },
  navy: {
    label: 'Midnight Slate',
    swatchHex: '#243554',
    activeBg: '#1E2D47',
    activeText: '#EEF3FA',
    inactiveBg: '#152033',
    inactiveText: '#C8D3E6',
    borderHex: '#7D92B8',
  },
};

const TAB_COLOR_ORDER: LedgerTabColorId[] = [
  'parchment',
  'crimson',
  'forest',
  'ochre',
  'navy',
];

interface CompiledFieldNoteItem {
  id: string;
  section: 'chapter1' | 'evidence' | 'witness' | 'extraordinary';
  title: string;
  sublabel?: string;
  text: string;
  chapterId: ChapterId;
  reliabilityItemId?: string;
  reliabilityKind?: UnreliableArchiveItemKind;
}

export function LeatherNotebookModal({ isOpen, onClose }: LeatherNotebookModalProps) {
  const {
    state,
    localGuestId,
    localGuestName,
    saveNotebookState,
    navigateTo,
    notebookOpenRequest,
    clearNotebookOpenRequest,
  } = useArchive();
  const [coverOpen, setCoverOpen] = useState(false);
  const [lockPhase, setLockPhase] = useState<'locked' | 'unlocking' | 'unlocked'>('locked');
  const [activeView, setActiveView] = useState<'field-notes' | 'leaf'>('leaf');
  const [pageIndex, setPageIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);
  const [turnSequence, setTurnSequence] = useState(0);
  const [draftPages, setDraftPages] = useState<string[]>(['']);
  const [draftNotes, setDraftNotes] = useState<PlacedLedgerNote[]>([]);
  const [draftLeafTabs, setDraftLeafTabs] = useState<LedgerLeafTabMeta[]>([{}]);
  const [bookmarkedLeaf, setBookmarkedLeaf] = useState<number | null>(null);
  const [tabEditorOpen, setTabEditorOpen] = useState(false);
  const [stickerTrayOpen, setStickerTrayOpen] = useState(false);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [draggingItem, setDraggingItem] = useState<{ type: 'sticker' | 'note'; id: string } | null>(
    null
  );
  const [justSaved, setJustSaved] = useState(false);
  const [pinnedNoticeId, setPinnedNoticeId] = useState<string | null>(null);
  const [reliabilityKindFilter, setReliabilityKindFilter] = useState<'all' | UnreliableArchiveItemKind>('all');
  const [reliabilityStatusFilter, setReliabilityStatusFilter] = useState<
    'all' | ArchiveReliabilityStatus
  >('all');

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swipeStartXRef = useRef<number | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const coverOpenRef = useRef<boolean>(false);
  const dragMetaRef = useRef<{
    type: 'sticker' | 'note';
    id: string;
    startX: number;
    startY: number;
    origXPercent: number;
    origYPercent: number;
  } | null>(null);

  const displayOwner =
    localGuestName.trim() ||
    state.guestProfiles?.[localGuestId]?.name?.trim() ||
    'Investigator';

  const savedNotebook = state.notebookByGuest?.[localGuestId];
  const savedPages = savedNotebook?.pages;
  const activeColorId: LedgerCoverColorId = savedNotebook?.coverColor || 'burgundy';
  const activeTheme = LEDGER_COLOR_THEMES[activeColorId] || LEDGER_COLOR_THEMES.burgundy;
  const allStickers: PlacedLedgerSticker[] = Array.isArray(savedNotebook?.stickers)
    ? savedNotebook.stickers
    : [];
  const currentPageStickers =
    activeView === 'leaf' ? allStickers.filter((s) => s.pageIndex === pageIndex) : [];
  const currentPageNotes =
    activeView === 'leaf' ? draftNotes.filter((n) => n.pageIndex === pageIndex) : [];
  const selectedSticker =
    currentPageStickers.find((s) => s.id === selectedStickerId) || null;

  // Gather all notes entered by this player across the game
  const resolved = useMemo(() => resolveActiveMystery(state), [state]);
  const compiledFieldNotes = useMemo<CompiledFieldNoteItem[]>(() => {
    const items: CompiledFieldNoteItem[] = [];

    const ch1Notes = state.chapter1NotesByGuest?.[localGuestId] || {};
    const ch1Selections = state.chapter1SelectionsByGuest?.[localGuestId] || {};
    resolved.unknownWorks.forEach((work) => {
      const noteText = ch1Notes[work.id]?.trim();
      if (noteText) {
        const guess = ch1Selections[work.id]?.trim();
        items.push({
          id: `ch1-${work.id}`,
          section: 'chapter1',
          title: work.heading,
          sublabel: guess ? `Suspected work: ${guess}` : undefined,
          text: noteText,
          chapterId: 'four-stories',
        });
      }
    });

    const guestEvNotes = state.chapter2.evidenceNotesByGuest?.[localGuestId] || {};
    resolved.evidence.forEach((ev) => {
      const noteText = (guestEvNotes[ev.id] ?? '').trim();
      if (noteText) {
        items.push({
          id: `ch2-ev-${ev.id}`,
          section: 'evidence',
          title: `${ev.numberLabel} · ${ev.title}`,
          text: noteText,
          chapterId: 'witnesses',
          reliabilityItemId: `ev:${ev.id}`,
          reliabilityKind: 'evidence',
        });
      }
    });

    const guestWitNotes = state.chapter2.witnessNotesByGuest?.[localGuestId] || {};
    resolved.witnesses.forEach((w) => {
      const noteText = (guestWitNotes[w.id] ?? '').trim();
      if (noteText) {
        items.push({
          id: `ch2-wit-${w.id}`,
          section: 'witness',
          title: `${w.numberLabel} · ${w.name}`,
          sublabel: w.origin,
          text: noteText,
          chapterId: 'witnesses',
          reliabilityItemId: `stmt:${w.id}`,
          reliabilityKind: 'statement',
        });
      }
    });

    const extraQ = state.chapter2.extraordinary.recordedQuestion?.trim();
    if (extraQ) {
      items.push({
        id: 'ch2-extraordinary',
        section: 'extraordinary',
        title: 'Extraordinary Inquiry Question',
        text: extraQ,
        chapterId: 'witnesses',
      });
    }

    return items;
  }, [state, localGuestId, resolved]);

  const discoveredReliabilityRecords = useMemo(
    () => getDiscoveredReliabilityRecords(state, localGuestId),
    [state, localGuestId]
  );

  const reliabilityCounts = useMemo(() => {
    const counts: Record<ArchiveReliabilityStatus, number> = {
      verified: 0,
      questionable: 0,
      contradicted: 0,
      unresolved: 0,
    };
    discoveredReliabilityRecords.forEach((rec) => {
      const mark = getGuestReliabilityMark(state, localGuestId, rec.itemId);
      if (mark?.status) {
        counts[mark.status] += 1;
      }
    });
    return counts;
  }, [discoveredReliabilityRecords, state, localGuestId]);

  const filteredReliabilityRecords = useMemo(() => {
    return discoveredReliabilityRecords.filter((rec) => {
      if (reliabilityKindFilter !== 'all' && rec.kind !== reliabilityKindFilter) return false;
      if (reliabilityStatusFilter !== 'all') {
        const mark = getGuestReliabilityMark(state, localGuestId, rec.itemId);
        if (mark?.status !== reliabilityStatusFilter) return false;
      }
      return true;
    });
  }, [
    discoveredReliabilityRecords,
    reliabilityKindFilter,
    reliabilityStatusFilter,
    state,
    localGuestId,
  ]);

  const normalizedLeafTabs = useMemo<LedgerLeafTabMeta[]>(() => {
    return draftPages.map((_, idx) => draftLeafTabs[idx] || {});
  }, [draftPages, draftLeafTabs]);

  useEffect(() => {
    coverOpenRef.current = coverOpen;
  }, [coverOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const initialPages =
      Array.isArray(savedPages) && savedPages.length > 0 ? [...savedPages] : [''];
    const initialNotes = Array.isArray(savedNotebook?.noteBlocks)
      ? savedNotebook.noteBlocks.map((n) => ({ ...n }))
      : [];
    const initialTabs = Array.isArray(savedNotebook?.leafTabs)
      ? initialPages.map((_, idx) => ({ ...(savedNotebook.leafTabs?.[idx] || {}) }))
      : initialPages.map(() => ({}));
    const initialBookmark =
      typeof savedNotebook?.bookmarkedLeafIndex === 'number'
        ? savedNotebook.bookmarkedLeafIndex
        : null;

    setDraftPages(initialPages);
    setDraftNotes(initialNotes);
    setDraftLeafTabs(initialTabs);
    setBookmarkedLeaf(initialBookmark);
    setPageIndex((prev) => Math.min(prev, Math.max(0, initialPages.length - 1)));
    setTabEditorOpen(false);
    setStickerTrayOpen(false);
    setSelectedStickerId(null);

    if (notebookOpenRequest) {
      const target = notebookOpenRequest.target;
      clearNotebookOpenRequest();
      if (target === 'field-notes') {
        setActiveView('field-notes');
      } else {
        setActiveView('leaf');
        setPageIndex(Math.max(0, Math.min(target, initialPages.length - 1)));
      }
      setLockPhase('unlocked');
      setCoverOpen(true);
      archiveAudio.playBookFlip(true);
      saveNotebookState({ pages: initialPages, noteBlocks: initialNotes, isOpen: true });
      return;
    }

    setActiveView('leaf');
    setCoverOpen(false);
    setLockPhase('locked');
    // Ensure ledger reports closed/locked until player turns the clasp lock
    if (savedNotebook?.isOpen) {
      saveNotebookState({ isOpen: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // If notebook is already open and a new open request fires (e.g., from a toast click)
  useEffect(() => {
    if (!isOpen || !notebookOpenRequest) return;
    const target = notebookOpenRequest.target;
    clearNotebookOpenRequest();
    setLockPhase('unlocked');
    setCoverOpen(true);
    setSelectedStickerId(null);
    setTabEditorOpen(false);
    setFlipDirection(target === 'field-notes' ? -1 : 1);
    setTurnSequence((n) => n + 1);
    archiveAudio.playBookFlip(true);
    if (target === 'field-notes') {
      setActiveView('field-notes');
    } else {
      setActiveView('leaf');
      setPageIndex(Math.max(0, Math.min(target, draftPages.length - 1)));
    }
    saveNotebookState({ pages: draftPages, noteBlocks: draftNotes, isOpen: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notebookOpenRequest]);

  // Keep synced isOpen=false if the page unloads or modal unmounts while open
  useEffect(() => {
    if (!isOpen) return;
    const handlePageHide = () => {
      if (coverOpenRef.current) {
        saveNotebookState({
          pages: draftPages,
          noteBlocks: draftNotes,
          leafTabs: draftLeafTabs,
          bookmarkedLeafIndex: bookmarkedLeaf,
          isOpen: false,
        });
      }
    };
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      if (unlockTimerRef.current) {
        clearTimeout(unlockTimerRef.current);
        unlockTimerRef.current = null;
      }
      if (coverOpenRef.current) {
        saveNotebookState({ isOpen: false });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, draftPages, draftNotes, draftLeafTabs, bookmarkedLeaf, onClose]);

  const markSavedToast = () => {
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1200);
  };

  const flushSave = (
    pagesToSave: string[],
    notesToSave: PlacedLedgerNote[] = draftNotes,
    extraPatch: Partial<{
      isOpen: boolean;
      leafTabs: LedgerLeafTabMeta[];
      bookmarkedLeafIndex: number | null;
    }> = {}
  ) => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    saveNotebookState({
      pages: pagesToSave,
      noteBlocks: notesToSave,
      leafTabs: extraPatch.leafTabs ?? draftLeafTabs,
      bookmarkedLeafIndex:
        extraPatch.bookmarkedLeafIndex !== undefined
          ? extraPatch.bookmarkedLeafIndex
          : bookmarkedLeaf,
      ...(extraPatch.isOpen !== undefined ? { isOpen: extraPatch.isOpen } : {}),
    });
    markSavedToast();
  };

  const scheduleSave = (
    pagesToSave: string[],
    notesToSave: PlacedLedgerNote[],
    tabsToSave: LedgerLeafTabMeta[] = draftLeafTabs
  ) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveNotebookState({
        pages: pagesToSave,
        noteBlocks: notesToSave,
        leafTabs: tabsToSave,
        bookmarkedLeafIndex: bookmarkedLeaf,
      });
      markSavedToast();
    }, 320);
  };

  const handlePageTextChange = (val: string) => {
    const updated = draftPages.map((p, idx) => (idx === pageIndex ? val : p));
    setDraftPages(updated);
    scheduleSave(updated, draftNotes);
  };

  const handleSelectCoverColor = (colorId: LedgerCoverColorId) => {
    if (savedNotebook?.colorLocked) return;
    archiveAudio.playTick();
    saveNotebookState({
      pages: draftPages,
      noteBlocks: draftNotes,
      leafTabs: draftLeafTabs,
      bookmarkedLeafIndex: bookmarkedLeaf,
      coverColor: colorId,
      colorLocked: true,
    });
    markSavedToast();
  };

  const handleUpdateLeafTab = (idx: number, patch: Partial<LedgerLeafTabMeta>) => {
    const nextTabs = draftPages.map((_, i) =>
      i === idx ? { ...(draftLeafTabs[i] || {}), ...patch } : draftLeafTabs[i] || {}
    );
    setDraftLeafTabs(nextTabs);
    scheduleSave(draftPages, draftNotes, nextTabs);
  };

  const handleToggleBookmark = (targetIndex: number) => {
    archiveAudio.playTick();
    const nextBookmark = bookmarkedLeaf === targetIndex ? null : targetIndex;
    setBookmarkedLeaf(nextBookmark);
    flushSave(draftPages, draftNotes, { bookmarkedLeafIndex: nextBookmark });
  };

  const handlePinFieldNoteToLeaf = (item: CompiledFieldNoteItem) => {
    archiveAudio.playTick();
    const targetLeaf = pageIndex;
    const samePageCount = draftNotes.filter((n) => n.pageIndex === targetLeaf).length;
    const newNote: PlacedLedgerNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      pageIndex: targetLeaf,
      text: `${item.title}\n${item.text}`,
      xPercent: Math.min(62, 28 + (samePageCount % 3) * 14),
      yPercent: Math.min(72, 28 + ((samePageCount * 16) % 40)),
      widthMode: 'wide',
    };
    const nextNotes = [...draftNotes, newNote];
    setDraftNotes(nextNotes);
    setPinnedNoticeId(item.id);
    setTimeout(() => setPinnedNoticeId(null), 1600);
    flushSave(draftPages, nextNotes);
    setActiveView('leaf');
    setFlipDirection(1);
    setTurnSequence((n) => n + 1);
    archiveAudio.playBookFlip(true);
  };

  const handlePlaceSticker = (stickerId: LedgerStickerId) => {
    archiveAudio.playTick();
    const samePageCount = currentPageStickers.length;
    const xPercent = Math.min(86, 66 + (samePageCount % 3) * 9);
    const yPercent = Math.min(82, 24 + ((samePageCount * 14) % 52));
    const rotation = ((samePageCount % 5) - 2) * 5;

    const newSticker: PlacedLedgerSticker = {
      id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      stickerId,
      pageIndex,
      xPercent,
      yPercent,
      rotation,
      scale: 1,
    };
    setSelectedStickerId(newSticker.id);
    saveNotebookState({
      pages: draftPages,
      noteBlocks: draftNotes,
      stickers: [...allStickers, newSticker],
    });
    markSavedToast();
  };

  const handleAdjustStickerScale = (id: string, delta: number) => {
    archiveAudio.playTick();
    const updated = allStickers.map((s) => {
      if (s.id !== id) return s;
      const nextScale =
        Math.round(
          Math.max(MIN_STICKER_SCALE, Math.min(MAX_STICKER_SCALE, (s.scale ?? 1) + delta)) * 100
        ) / 100;
      return { ...s, scale: nextScale };
    });
    saveNotebookState({ pages: draftPages, noteBlocks: draftNotes, stickers: updated });
    markSavedToast();
  };

  const handleRotateSticker = (id: string) => {
    archiveAudio.playTick();
    const updated = allStickers.map((s) => {
      if (s.id !== id) return s;
      return { ...s, rotation: (((s.rotation ?? 0) + 15 + 180) % 360) - 180 };
    });
    saveNotebookState({ pages: draftPages, noteBlocks: draftNotes, stickers: updated });
    markSavedToast();
  };

  const handleRemoveSticker = (id: string) => {
    archiveAudio.playTick();
    if (selectedStickerId === id) setSelectedStickerId(null);
    saveNotebookState({
      pages: draftPages,
      noteBlocks: draftNotes,
      stickers: allStickers.filter((s) => s.id !== id),
    });
    markSavedToast();
  };

  const handleAddFloatingNote = () => {
    archiveAudio.playTick();
    const samePageCount = currentPageNotes.length;
    const newNote: PlacedLedgerNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      pageIndex,
      text: '',
      xPercent: Math.min(62, 26 + (samePageCount % 3) * 14),
      yPercent: Math.min(72, 28 + ((samePageCount * 16) % 40)),
      widthMode: 'compact',
    };
    const nextNotes = [...draftNotes, newNote];
    setDraftNotes(nextNotes);
    setSelectedStickerId(null);
    saveNotebookState({ pages: draftPages, noteBlocks: nextNotes });
    markSavedToast();
  };

  const handleFloatingNoteTextChange = (id: string, text: string) => {
    const nextNotes = draftNotes.map((n) => (n.id === id ? { ...n, text } : n));
    setDraftNotes(nextNotes);
    scheduleSave(draftPages, nextNotes);
  };

  const handleToggleFloatingNoteWidth = (id: string) => {
    archiveAudio.playTick();
    const nextNotes = draftNotes.map((n) =>
      n.id === id
        ? { ...n, widthMode: (n.widthMode === 'wide' ? 'compact' : 'wide') as 'compact' | 'wide' }
        : n
    );
    setDraftNotes(nextNotes);
    saveNotebookState({ pages: draftPages, noteBlocks: nextNotes });
    markSavedToast();
  };

  const handleRemoveFloatingNote = (id: string) => {
    archiveAudio.playTick();
    const nextNotes = draftNotes.filter((n) => n.id !== id);
    setDraftNotes(nextNotes);
    saveNotebookState({ pages: draftPages, noteBlocks: nextNotes });
    markSavedToast();
  };

  const handleStickerPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    sticker: PlacedLedgerSticker
  ) => {
    if ((e.target as HTMLElement).closest('button[data-remove-sticker="true"]')) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedStickerId(sticker.id);
    dragMetaRef.current = {
      type: 'sticker',
      id: sticker.id,
      startX: e.clientX,
      startY: e.clientY,
      origXPercent: sticker.xPercent,
      origYPercent: sticker.yPercent,
    };
    setDraggingItem({ type: 'sticker', id: sticker.id });
  };

  const handleNoteDragPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    note: PlacedLedgerNote
  ) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragMetaRef.current = {
      type: 'note',
      id: note.id,
      startX: e.clientX,
      startY: e.clientY,
      origXPercent: note.xPercent,
      origYPercent: note.yPercent,
    };
    setDraggingItem({ type: 'note', id: note.id });
  };

  const handleDragPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragMetaRef.current;
    const sheetEl = sheetRef.current;
    if (!drag || !sheetEl) return;
    const rect = sheetEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dxPercent = ((e.clientX - drag.startX) / rect.width) * 100;
    const dyPercent = ((e.clientY - drag.startY) / rect.height) * 100;

    if (drag.type === 'sticker') {
      const nextX = Math.max(8, Math.min(92, drag.origXPercent + dxPercent));
      const nextY = Math.max(14, Math.min(88, drag.origYPercent + dyPercent));
      saveNotebookState({
        pages: draftPages,
        noteBlocks: draftNotes,
        stickers: allStickers.map((s) =>
          s.id === drag.id ? { ...s, xPercent: nextX, yPercent: nextY } : s
        ),
      });
    } else {
      const nextX = Math.max(18, Math.min(82, drag.origXPercent + dxPercent));
      const nextY = Math.max(18, Math.min(84, drag.origYPercent + dyPercent));
      const updatedNotes = draftNotes.map((n) =>
        n.id === drag.id ? { ...n, xPercent: nextX, yPercent: nextY } : n
      );
      setDraftNotes(updatedNotes);
      scheduleSave(draftPages, updatedNotes);
    }
  };

  const handleDragPointerUp = () => {
    if (dragMetaRef.current) {
      const finishedType = dragMetaRef.current.type;
      dragMetaRef.current = null;
      setDraggingItem(null);
      if (finishedType === 'note') {
        flushSave(draftPages, draftNotes);
      } else {
        markSavedToast();
      }
    }
  };

  const unlockAndOpenLeatherCover = () => {
    if (lockPhase === 'unlocking' || coverOpen) return;
    setLockPhase('unlocking');
    archiveAudio.playKeyLock(true);
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
    unlockTimerRef.current = setTimeout(() => {
      setLockPhase('unlocked');
      archiveAudio.playBookFlip(true);
      setCoverOpen(true);
      if (bookmarkedLeaf === -1) {
        setActiveView('field-notes');
      } else if (
        typeof bookmarkedLeaf === 'number' &&
        bookmarkedLeaf >= 0 &&
        bookmarkedLeaf < draftPages.length
      ) {
        setActiveView('leaf');
        setPageIndex(bookmarkedLeaf);
      }
      saveNotebookState({
        pages: draftPages,
        noteBlocks: draftNotes,
        leafTabs: draftLeafTabs,
        bookmarkedLeafIndex: bookmarkedLeaf,
        isOpen: true,
      });
    }, 450);
  };

  const closeLeatherCover = () => {
    flushSave(draftPages, draftNotes, { isOpen: false });
    archiveAudio.playLockClick();
    setCoverOpen(false);
    setLockPhase('locked');
    setSelectedStickerId(null);
    setTabEditorOpen(false);
  };

  const openFieldNotesTab = () => {
    if (activeView === 'field-notes') return;
    flushSave(draftPages, draftNotes);
    setSelectedStickerId(null);
    setTabEditorOpen(false);
    setFlipDirection(-1);
    setTurnSequence((n) => n + 1);
    archiveAudio.playBookFlip(true);
    setActiveView('field-notes');
  };

  const goToPage = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= draftPages.length) return;
    if (activeView === 'leaf' && targetIdx === pageIndex) return;
    flushSave(draftPages, draftNotes);
    setSelectedStickerId(null);
    setTabEditorOpen(false);
    const dir = activeView === 'field-notes' ? 1 : targetIdx > pageIndex ? 1 : -1;
    setFlipDirection(dir);
    setTurnSequence((n) => n + 1);
    archiveAudio.playBookFlip(true);
    setActiveView('leaf');
    setPageIndex(targetIdx);
  };

  const addNewPage = () => {
    const nextPages = [...draftPages, ''];
    const nextTabs = [...normalizedLeafTabs, {}];
    setDraftPages(nextPages);
    setDraftLeafTabs(nextTabs);
    setSelectedStickerId(null);
    setTabEditorOpen(false);
    flushSave(nextPages, draftNotes, { leafTabs: nextTabs });
    setFlipDirection(1);
    setTurnSequence((n) => n + 1);
    archiveAudio.playBookFlip(true);
    setActiveView('leaf');
    setPageIndex(nextPages.length - 1);
  };

  const deleteCurrentPage = () => {
    if (draftPages.length <= 1) {
      const cleared = [''];
      const clearedTabs = [{}];
      const remainingStickers = allStickers.filter((s) => s.pageIndex !== 0);
      const remainingNotes = draftNotes.filter((n) => n.pageIndex !== 0);
      setDraftPages(cleared);
      setDraftNotes(remainingNotes);
      setDraftLeafTabs(clearedTabs);
      setSelectedStickerId(null);
      saveNotebookState({
        pages: cleared,
        stickers: remainingStickers,
        noteBlocks: remainingNotes,
        leafTabs: clearedTabs,
      });
      markSavedToast();
      return;
    }
    const nextPages = draftPages.filter((_, idx) => idx !== pageIndex);
    const nextTabs = normalizedLeafTabs.filter((_, idx) => idx !== pageIndex);
    const nextBookmark =
      bookmarkedLeaf === pageIndex
        ? null
        : typeof bookmarkedLeaf === 'number' && bookmarkedLeaf > pageIndex
          ? bookmarkedLeaf - 1
          : bookmarkedLeaf;
    const reindexedStickers = allStickers
      .filter((s) => s.pageIndex !== pageIndex)
      .map((s) => (s.pageIndex > pageIndex ? { ...s, pageIndex: s.pageIndex - 1 } : s));
    const reindexedNotes = draftNotes
      .filter((n) => n.pageIndex !== pageIndex)
      .map((n) => (n.pageIndex > pageIndex ? { ...n, pageIndex: n.pageIndex - 1 } : n));
    const nextIdx = Math.max(0, pageIndex - 1);
    setDraftPages(nextPages);
    setDraftNotes(reindexedNotes);
    setDraftLeafTabs(nextTabs);
    setBookmarkedLeaf(nextBookmark);
    setSelectedStickerId(null);
    setTabEditorOpen(false);
    saveNotebookState({
      pages: nextPages,
      stickers: reindexedStickers,
      noteBlocks: reindexedNotes,
      leafTabs: nextTabs,
      bookmarkedLeafIndex: nextBookmark,
    });
    setFlipDirection(-1);
    setTurnSequence((n) => n + 1);
    archiveAudio.playBookFlip(true);
    setPageIndex(nextIdx);
  };

  const handleCloseModal = () => {
    if (unlockTimerRef.current) {
      clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
    flushSave(draftPages, draftNotes, { isOpen: false });
    setCoverOpen(false);
    setLockPhase('locked');
    setTabEditorOpen(false);
    onClose();
  };

  const handleJumpToChapter = (chapterId: ChapterId) => {
    if (!state.unlockedChapters[chapterId]) return;
    handleCloseModal();
    navigateTo(chapterId);
  };

  if (!isOpen) return null;

  const activeLeafMeta = normalizedLeafTabs[pageIndex] || {};
  const activeLeafDisplayName =
    activeLeafMeta.label?.trim() || `Leaf ${String(pageIndex + 1).padStart(2, '0')}`;
  const isCurrentTabBookmarked =
    (activeView === 'field-notes' && bookmarkedLeaf === -1) ||
    (activeView === 'leaf' && bookmarkedLeaf === pageIndex);

  const rawSectionGroups: Array<{
    key: CompiledFieldNoteItem['section'];
    heading: string;
    items: CompiledFieldNoteItem[];
  }> = [
    {
      key: 'chapter1',
      heading: '01. Chapter I — The Four Unidentified Works',
      items: compiledFieldNotes.filter((n) => n.section === 'chapter1'),
    },
    {
      key: 'evidence',
      heading: '02. Chapter II — Archival Exhibits',
      items: compiledFieldNotes.filter((n) => n.section === 'evidence'),
    },
    {
      key: 'witness',
      heading: '03. Chapter II — Witness Depositions',
      items: compiledFieldNotes.filter((n) => n.section === 'witness'),
    },
    {
      key: 'extraordinary',
      heading: '04. Chapter II — Extraordinary Inquiry',
      items: compiledFieldNotes.filter((n) => n.section === 'extraordinary'),
    },
  ];
  const sectionGroups = rawSectionGroups.filter((g) => g.items.length > 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#040B08]/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`${displayOwner}'s Leather Investigator Notebook`}
    >
      <div className="relative w-full max-w-3xl my-auto max-h-[96dvh] flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {!coverOpen ? (
            <motion.div
              key="leather-cover"
              initial={{ opacity: 0, rotateY: -22, scale: 0.96 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: -88, scale: 0.97 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              style={{
                perspective: 1600,
                transformOrigin: 'left center',
                borderColor: activeTheme.borderHex,
              }}
              className="relative mx-auto w-full max-w-md rounded-r-xl rounded-l-sm border-2 shadow-[0_28px_70px_rgba(0,0,0,0.8)] overflow-visible"
            >
              {/* Mechanical Hinged Brass Clasp Lock on Right Fore-Edge */}
              <motion.button
                type="button"
                onClick={unlockAndOpenLeatherCover}
                aria-label="Turn brass keyhole lock to open ledger"
                animate={
                  lockPhase === 'unlocking'
                    ? { x: 26, rotateY: -45, opacity: 0.25 }
                    : { x: 0, rotateY: 0, opacity: 1 }
                }
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="group absolute -right-3 sm:-right-4 top-1/2 -translate-y-1/2 z-30 flex items-center focus:outline-none"
                style={{ transformOrigin: 'right center' }}
              >
                <div className="relative flex items-center gap-1.5 pl-3 pr-2.5 py-3 rounded-l-md rounded-r-sm bg-gradient-to-b from-[#E5D09D] via-[#C9A86A] to-[#8C6A2E] border-2 border-[#F5E7C4]/75 shadow-[-4px_6px_18px_rgba(0,0,0,0.75)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4A3214] shadow-inner" />
                  <div className="w-7 h-7 rounded-full bg-gradient-to-b from-[#2B1D0C] to-[#130C04] border border-[#F5E7C4]/60 flex items-center justify-center shadow-inner">
                    <motion.div
                      animate={lockPhase === 'unlocking' ? { rotate: 90, scale: 1.15 } : { rotate: 0 }}
                      transition={{ duration: 0.28 }}
                    >
                      <KeyRound className="w-3.5 h-3.5 text-[#F2E4C4]" strokeWidth={1.7} />
                    </motion.div>
                  </div>
                </div>
              </motion.button>

              {/* Leather surface */}
              <div
                className="relative p-5 sm:p-10 min-h-[430px] sm:min-h-[520px] flex flex-col justify-between transition-all duration-300 rounded-r-xl rounded-l-sm overflow-hidden"
                style={{
                  background: activeTheme.coverGradient,
                }}
              >
                <div className="pointer-events-none absolute inset-3 sm:inset-4 border border-dashed border-[#C9A86A]/45 rounded-r-lg rounded-l-xs" />

                <div
                  className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-7 border-r border-[#C9A86A]/20"
                  style={{ background: activeTheme.spineGradient }}
                />

                <div className="pointer-events-none absolute top-0 right-0 w-9 h-9 sm:w-10 sm:h-10 border-t-4 border-r-4 border-[#C9A86A]/75 rounded-tr-xl" />
                <div className="pointer-events-none absolute bottom-0 right-0 w-9 h-9 sm:w-10 sm:h-10 border-b-4 border-r-4 border-[#C9A86A]/75 rounded-br-xl" />

                <div className="relative z-10 flex items-center justify-between pl-4">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]/90">
                    <Lock className="w-3 h-3" strokeWidth={1.5} />
                    <span>{lockPhase === 'unlocking' ? 'Unclasping…' : 'Clasp Locked'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#DFCA9B]/80 hover:text-[#F2E4C4] transition-colors"
                    aria-label="Close notebook"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="relative z-10 pl-4 my-3 sm:my-6 text-center space-y-4 sm:space-y-5">
                  <div
                    className="mx-auto w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-[#C9A86A]/55 flex items-center justify-center shadow-[inset_0_2px_6px_rgba(0,0,0,0.6)]"
                    style={{ backgroundColor: activeTheme.sealBg }}
                  >
                    <Feather className="w-5 h-5 sm:w-6 sm:h-6 text-[#DFCA9B]" strokeWidth={1.3} />
                  </div>

                  <div>
                    <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-[#C9A86A]/80 mb-1.5">
                      The Chaptered Archive
                    </p>
                    <div className="h-px w-24 mx-auto bg-gradient-to-r from-transparent via-[#C9A86A]/65 to-transparent mb-3.5 sm:mb-5" />

                    <div
                      className="mx-auto px-4 py-3 sm:px-5 sm:py-4 border border-[#C9A86A]/65 shadow-[inset_0_2px_10px_rgba(0,0,0,0.75),0_1px_0_rgba(223,202,155,0.2)]"
                      style={{ background: activeTheme.plateBg }}
                    >
                      <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#C9A86A]/70 mb-1">
                        Property Of Investigator
                      </p>
                      <h2
                        className="font-display text-xl sm:text-3xl font-semibold tracking-wide text-[#E6CD96] break-words"
                        style={{
                          textShadow:
                            '0 -1px 1px rgba(0,0,0,0.85), 0 1px 0 rgba(255,235,185,0.35)',
                        }}
                      >
                        {displayOwner}
                      </h2>
                    </div>
                  </div>

                  <div className="pt-0.5">
                    {savedNotebook?.colorLocked ? (
                      <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 border border-[#C9A86A]/35 bg-black/25 font-mono text-[9px] uppercase tracking-[0.18em] text-[#DFCA9B]/85">
                        <Lock className="w-3 h-3 text-[#C9A86A]" />
                        <span>Bound in {activeTheme.label}</span>
                      </div>
                    ) : (
                      <>
                        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#DFCA9B]/75 mb-2 flex items-center justify-center gap-1.5">
                          <Palette className="w-3 h-3 text-[#C9A86A]" />
                          <span>Choose Once: {activeTheme.label}</span>
                        </p>
                        <div className="flex items-center justify-center gap-2.5">
                          {LEDGER_COLOR_LIST.map((theme) => {
                            const selected = theme.id === activeColorId;
                            return (
                              <button
                                key={theme.id}
                                type="button"
                                onClick={() => handleSelectCoverColor(theme.id)}
                                title={theme.label}
                                aria-label={`Choose ${theme.label} leather cover`}
                                aria-pressed={selected}
                                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform ${
                                  selected
                                    ? 'border-[#F5E7C4] scale-110 ring-2 ring-[#C9A86A]/65'
                                    : 'border-[#C9A86A]/45 opacity-80 hover:opacity-100 hover:scale-105'
                                }`}
                                style={{ backgroundColor: theme.swatchHex }}
                              >
                                {selected && <Check className="w-3.5 h-3.5 text-[#F5E7C4]" strokeWidth={2.2} />}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="relative z-10 pl-4 flex flex-col items-center gap-2.5">
                  <button
                    type="button"
                    disabled={lockPhase === 'unlocking'}
                    onClick={unlockAndOpenLeatherCover}
                    className="w-full min-h-[46px] py-3 px-5 bg-gradient-to-b from-[#DFCA9B] to-[#B89352] text-[#1A0C09] text-xs uppercase tracking-[0.18em] font-semibold border border-[#F5E7C4]/50 shadow-[0_8px_24px_rgba(0,0,0,0.5)] hover:from-[#EAD9AE] hover:to-[#C9A86A] transition-all inline-flex items-center justify-center gap-2"
                  >
                    <Unlock className="w-4 h-4" strokeWidth={1.5} />
                    <span>
                      {lockPhase === 'unlocking' ? 'Turning Brass Lock…' : 'Turn Lock & Open Ledger'}
                    </span>
                  </button>
                  <p className="text-[11px] text-[#DFCA9B]/70 italic text-center">
                    Sealed when closed · {compiledFieldNotes.length} field{' '}
                    {compiledFieldNotes.length === 1 ? 'note' : 'notes'} indexed inside
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="open-ledger"
              initial={{ opacity: 0, rotateY: 14, scale: 0.96 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: -22, scale: 0.96 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              style={{
                borderColor: activeTheme.borderHex,
                backgroundColor: activeTheme.openBoardBg,
                perspective: 1600,
              }}
              className="rounded-lg border-2 p-2 sm:p-3 shadow-[0_28px_80px_rgba(0,0,0,0.85)] transition-colors duration-300 flex flex-col max-h-[94dvh]"
            >
              {/* Top Toolbar on Leather Binding */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 sm:px-2 pb-2 text-[#DFCA9B]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={closeLeatherCover}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] border border-[#C9A86A]/55 bg-black/25 text-[10px] uppercase tracking-[0.14em] hover:bg-black/45 transition-colors text-[#F2E4C4] whitespace-nowrap shrink-0"
                  >
                    <Lock className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.5} />
                    <span>Close &amp; Lock</span>
                  </button>
                  <span className="font-display text-sm text-[#F2E4C4] truncate max-w-[140px] sm:max-w-none">
                    {displayOwner}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {!savedNotebook?.colorLocked && (
                    <div className="hidden sm:flex items-center gap-1 pr-2 border-r border-[#C9A86A]/25">
                      {LEDGER_COLOR_LIST.map((theme) => {
                        const selected = theme.id === activeColorId;
                        return (
                          <button
                            key={theme.id}
                            type="button"
                            onClick={() => handleSelectCoverColor(theme.id)}
                            title={theme.label}
                            aria-label={`Switch binding to ${theme.label}`}
                            className={`w-4 h-4 rounded-full border transition-transform ${
                              selected
                                ? 'border-[#F5E7C4] scale-115 ring-1 ring-[#C9A86A]'
                                : 'border-[#C9A86A]/40 opacity-75 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: theme.swatchHex }}
                          />
                        );
                      })}
                    </div>
                  )}

                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C9A86A] tabular-nums">
                    {justSaved
                      ? 'Saved'
                      : activeView === 'field-notes'
                        ? `Field Notes · ${compiledFieldNotes.length}`
                        : `Leaf ${pageIndex + 1}/${draftPages.length}`}
                  </span>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[#DFCA9B]/80 hover:text-[#F2E4C4]"
                    aria-label="Lock and exit notebook"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mobile Horizontal Index Tabs Rail */}
              <div className="sm:hidden flex items-center gap-1 overflow-x-auto pb-1.5 px-0.5 no-scrollbar">
                <button
                  type="button"
                  onClick={openFieldNotesTab}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-[10px] uppercase tracking-[0.12em] font-semibold border rounded-t-sm whitespace-nowrap shrink-0 transition-colors ${
                    activeView === 'field-notes'
                      ? 'bg-[#6B1B21] text-[#FBF4E4] border-[#C9A86A]'
                      : 'bg-[#4D1419]/90 text-[#DFCA9B] border-[#C9A86A]/45'
                  }`}
                >
                  <NotebookPen className="w-3 h-3" />
                  <span>Field Notes ({compiledFieldNotes.length})</span>
                  {bookmarkedLeaf === -1 && (
                    <Bookmark className="w-3 h-3 fill-[#DFCA9B] text-[#DFCA9B]" />
                  )}
                </button>

                {draftPages.map((_, idx) => {
                  const meta = normalizedLeafTabs[idx] || {};
                  const palette = TAB_COLOR_SWATCHES[meta.color || 'parchment'];
                  const isActive = activeView === 'leaf' && pageIndex === idx;
                  const label = meta.label?.trim() || `Leaf ${String(idx + 1).padStart(2, '0')}`;
                  return (
                    <button
                      key={`mob-tab-${idx}`}
                      type="button"
                      onClick={() => goToPage(idx)}
                      style={{
                        backgroundColor: isActive ? palette.activeBg : palette.inactiveBg,
                        color: isActive ? palette.activeText : palette.inactiveText,
                        borderColor: isActive ? '#C9A86A' : palette.borderHex,
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 min-h-[34px] text-[10px] uppercase tracking-[0.11em] font-medium border rounded-t-sm whitespace-nowrap shrink-0 transition-transform ${
                        isActive ? 'font-semibold shadow-sm' : 'opacity-85'
                      }`}
                    >
                      <span className="max-w-[90px] truncate">{label}</span>
                      {bookmarkedLeaf === idx && (
                        <Bookmark className="w-3 h-3 fill-current shrink-0" />
                      )}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={addNewPage}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-[10px] uppercase tracking-[0.1em] border border-dashed border-[#C9A86A]/55 text-[#DFCA9B] hover:bg-black/25 rounded-t-sm whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  <span>Tab</span>
                </button>
              </div>

              {/* Open Ledger Body: Cream Sheet + Stepped Right-Edge Physical Index Tabs */}
              <div className="flex flex-1 min-h-0 items-stretch">
                {/* Open Cream Ruled Sheet with 3D Flip Animation */}
                <div
                  className="relative flex-1 min-w-0 overflow-hidden rounded-sm border border-[#BFA87E] bg-[#F4ECE0] text-[#1F1A14] flex flex-col min-h-0 z-10 shadow-[4px_0_16px_rgba(0,0,0,0.28)]"
                  style={{ perspective: 1800 }}
                  onPointerDown={(e) => {
                    const target = e.target as HTMLElement;
                    if (
                      target.tagName === 'TEXTAREA' ||
                      target.tagName === 'INPUT' ||
                      target.closest('[data-sticker-node="true"]') ||
                      target.closest('[data-floating-note="true"]')
                    ) {
                      return;
                    }
                    swipeStartXRef.current = e.clientX;
                  }}
                  onPointerUp={(e) => {
                    if (swipeStartXRef.current === null) return;
                    const delta = e.clientX - swipeStartXRef.current;
                    swipeStartXRef.current = null;
                    if (Math.abs(delta) > 55) {
                      if (delta < 0) {
                        if (activeView === 'field-notes') {
                          goToPage(0);
                        } else if (pageIndex < draftPages.length - 1) {
                          goToPage(pageIndex + 1);
                        }
                      } else if (delta > 0) {
                        if (activeView === 'leaf' && pageIndex === 0) {
                          openFieldNotesTab();
                        } else if (activeView === 'leaf' && pageIndex > 0) {
                          goToPage(pageIndex - 1);
                        }
                      }
                    }
                  }}
                >
                  {/* Left spine shadow */}
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-5 sm:w-6 bg-gradient-to-r from-black/20 to-transparent z-10" />

                  <div className="overflow-y-auto flex-1 min-h-0">
                    <AnimatePresence mode="wait">
                      {activeView === 'field-notes' ? (
                        <motion.div
                          key={`field-notes-${turnSequence}`}
                          initial={{
                            rotateY: flipDirection > 0 ? 72 : -72,
                            opacity: 0.35,
                          }}
                          animate={{
                            rotateY: 0,
                            opacity: 1,
                          }}
                          exit={{
                            rotateY: flipDirection > 0 ? -72 : 72,
                            opacity: 0.25,
                          }}
                          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                          style={{
                            transformOrigin: 'left center',
                            transformStyle: 'preserve-3d',
                            backgroundImage:
                              'repeating-linear-gradient(transparent, transparent 31px, rgba(132, 108, 76, 0.16) 31px, rgba(132, 108, 76, 0.16) 32px)',
                            backgroundPositionY: '18px',
                          }}
                          className="relative pl-7 pr-4 sm:pl-11 sm:pr-8 py-4 sm:py-6 min-h-[340px] sm:min-h-[420px]"
                        >
                          {/* Margin red-sepia rule */}
                          <div className="pointer-events-none absolute inset-y-0 left-5 sm:left-8 w-px bg-[#8C3B34]/35" />

                          {/* Field Notes Header */}
                          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3 mb-5 border-b border-[#8C6D46]/35">
                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21]">
                                Compiled Investigation Ledger · Special Index Page
                              </p>
                              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#241B14] mt-0.5">
                                Field Notes &amp; Case Clues
                              </h3>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleToggleBookmark(-1)}
                              title={
                                isCurrentTabBookmarked
                                  ? 'Remove bookmark ribbon'
                                  : 'Pin silk bookmark ribbon to Field Notes'
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] border text-[10px] uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 ${
                                isCurrentTabBookmarked
                                  ? 'bg-[#6B1B21] border-[#6B1B21] text-[#FBF4E4]'
                                  : 'border-[#7A5930]/45 text-[#4A3520] hover:bg-[#E7DAC4]'
                              }`}
                            >
                              <Bookmark
                                className={`w-3 h-3 ${isCurrentTabBookmarked ? 'fill-current' : ''}`}
                              />
                              <span>{isCurrentTabBookmarked ? 'Bookmarked' : 'Bookmark Page'}</span>
                            </button>
                          </div>

                          {compiledFieldNotes.length === 0 ? (
                            <div className="relative z-10 bg-[#FAF5EB]/90 border border-[#8C6D46]/35 p-5 text-center space-y-2 mt-2">
                              <NotebookPen
                                className="w-6 h-6 text-[#6B1B21]/75 mx-auto"
                                strokeWidth={1.3}
                              />
                              <h4 className="font-display text-lg font-semibold text-[#241B14]">
                                No Custom Case Notes Written Yet
                              </h4>
                              <p className="text-xs sm:text-sm text-[#4E3E2E] max-w-md mx-auto leading-relaxed">
                                Whenever you enter notes during your investigation—such as Clue
                                Fragments in Chapter I or Exhibit &amp; Witness notes in Chapter
                                II—they gather here automatically.
                              </p>
                            </div>
                          ) : (
                            <div className="relative z-10 space-y-6">
                              {sectionGroups.map((group) => (
                                <div key={group.key} className="space-y-3">
                                  <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B1B21] pb-1 border-b border-[#8C6D46]/25">
                                    {group.heading}
                                  </h4>

                                  <div className="space-y-3">
                                    {group.items.map((item) => {
                                      const canJump = state.unlockedChapters[item.chapterId];
                                      const isJustPinned = pinnedNoticeId === item.id;
                                      const noteReliabilityMark = item.reliabilityItemId
                                        ? getGuestReliabilityMark(
                                            state,
                                            localGuestId,
                                            item.reliabilityItemId
                                          )
                                        : undefined;
                                      return (
                                        <div
                                          key={item.id}
                                          className="bg-[#FAF5EB]/92 border border-[#8C6D46]/35 p-3.5 sm:p-4 space-y-2.5"
                                        >
                                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                                            <div className="space-y-1">
                                              <div className="flex flex-wrap items-center gap-2">
                                                <p className="font-display text-base sm:text-lg font-semibold text-[#1F1A14]">
                                                  {item.title}
                                                </p>
                                                {noteReliabilityMark && (
                                                  <ReliabilityStatusBadge
                                                    status={noteReliabilityMark.status}
                                                    variant="parchment"
                                                  />
                                                )}
                                              </div>
                                              {item.sublabel && (
                                                <p className="text-xs italic text-[#6B5438]">
                                                  {item.sublabel}
                                                </p>
                                              )}
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                              <button
                                                type="button"
                                                onClick={() => handlePinFieldNoteToLeaf(item)}
                                                title={`Copy to ${activeLeafDisplayName} as a movable note slip`}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#7A5930]/45 text-[10px] uppercase tracking-[0.11em] text-[#4A3520] hover:bg-[#E7DAC4] transition-colors whitespace-nowrap shrink-0"
                                              >
                                                <Pin className="w-3 h-3" />
                                                <span>
                                                  {isJustPinned ? 'Pinned!' : 'Pin to Leaf'}
                                                </span>
                                              </button>
                                              {canJump && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    handleJumpToChapter(item.chapterId)
                                                  }
                                                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#6B1B21]/40 text-[10px] uppercase tracking-[0.11em] text-[#6B1B21] hover:bg-[#6B1B21] hover:text-[#FBF4E4] transition-colors whitespace-nowrap shrink-0"
                                                >
                                                  <ExternalLink className="w-3 h-3" />
                                                  <span>Edit</span>
                                                </button>
                                              )}
                                            </div>
                                          </div>

                                          <p className="text-sm font-serif text-[#2B2118] whitespace-pre-wrap leading-relaxed pt-1 border-t border-[#8C6D46]/15">
                                            {item.text}
                                          </p>

                                          {item.reliabilityItemId && item.reliabilityKind && (
                                            <div className="pt-2 border-t border-[#8C6D46]/15">
                                              <ReliabilityStatusControl
                                                itemId={item.reliabilityItemId}
                                                kind={item.reliabilityKind}
                                                variant="parchment"
                                                compact
                                              />
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* The Unreliable Archive — Personal Reliability Ledger Inside Existing Notebook */}
                          <section
                            aria-labelledby="unreliable-archive-notebook-heading"
                            className="relative z-10 mt-7 pt-6 border-t-2 border-[#8C6D46]/40 space-y-4"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div>
                                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B1B21]">
                                  The Unreliable Archive · Personal Deduction Ledger
                                </p>
                                <h4
                                  id="unreliable-archive-notebook-heading"
                                  className="font-display text-xl sm:text-2xl font-semibold text-[#241B14]"
                                >
                                  Record Reliability &amp; Contradictions
                                </h4>
                              </div>
                              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B4631] tabular-nums">
                                {reliabilityCounts.verified} Verified ·{' '}
                                {reliabilityCounts.questionable} Questionable ·{' '}
                                {reliabilityCounts.contradicted} Contradicted ·{' '}
                                {reliabilityCounts.unresolved} Unresolved
                              </p>
                            </div>

                            <p className="text-xs italic text-[#5B4631] leading-relaxed">
                              Classify discovered documents, witness statements, and physical exhibits according to your own reasoning. The Archive never confirms which accounts hold the truth.
                            </p>

                            {/* Kind & Status Filters */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#8C6D46]/25">
                              <div className="flex flex-wrap items-center gap-1">
                                {(
                                  [
                                    { id: 'all', label: 'All Records' },
                                    { id: 'document', label: 'Documents' },
                                    { id: 'statement', label: 'Statements' },
                                    { id: 'evidence', label: 'Evidence' },
                                  ] as const
                                ).map((tab) => (
                                  <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setReliabilityKindFilter(tab.id)}
                                    className={`px-2.5 py-1 border text-[10px] font-mono uppercase tracking-[0.12em] transition-colors ${
                                      reliabilityKindFilter === tab.id
                                        ? 'bg-[#241B14] border-[#241B14] text-[#FAF5EB]'
                                        : 'border-[#8C6D46]/40 bg-[#FAF5EB]/70 text-[#4A3520] hover:bg-[#E7DAC4]'
                                    }`}
                                  >
                                    {tab.label}
                                  </button>
                                ))}
                              </div>

                              <div className="flex flex-wrap items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setReliabilityStatusFilter('all')}
                                  className={`px-2 py-1 border text-[9px] font-mono uppercase tracking-[0.12em] transition-colors ${
                                    reliabilityStatusFilter === 'all'
                                      ? 'bg-[#6B1B21] border-[#6B1B21] text-[#FBF4E4]'
                                      : 'border-[#8C6D46]/35 bg-[#FAF5EB]/70 text-[#5B4631]'
                                  }`}
                                >
                                  Any Status
                                </button>
                                {ARCHIVE_RELIABILITY_STATUSES.map((st) => (
                                  <button
                                    key={st.id}
                                    type="button"
                                    onClick={() => setReliabilityStatusFilter(st.id)}
                                    className={`px-2 py-1 border text-[9px] font-mono uppercase tracking-[0.12em] transition-colors ${
                                      reliabilityStatusFilter === st.id
                                        ? st.parchmentButtonActiveClass
                                        : 'border-[#8C6D46]/35 bg-[#FAF5EB]/70 text-[#5B4631] hover:bg-[#E7DAC4]'
                                    }`}
                                  >
                                    {st.shortLabel}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {discoveredReliabilityRecords.length === 0 ? (
                              <div className="bg-[#FAF5EB]/85 border border-[#8C6D46]/30 p-4 text-xs italic text-[#5B4631]">
                                No documents, statements, or exhibits have been discovered yet. As your table unseals chapters, records will appear here for your assessment.
                              </div>
                            ) : filteredReliabilityRecords.length === 0 ? (
                              <div className="bg-[#FAF5EB]/85 border border-[#8C6D46]/30 p-4 text-xs italic text-[#5B4631]">
                                No discovered records match your current category or status filter.
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {filteredReliabilityRecords.map((rec) => {
                                  const mark = getGuestReliabilityMark(
                                    state,
                                    localGuestId,
                                    rec.itemId
                                  );
                                  const isPinned = pinnedNoticeId === rec.itemId;
                                  return (
                                    <div
                                      key={rec.itemId}
                                      className="bg-[#FAF5EB]/94 border border-[#8C6D46]/40 p-3.5 space-y-2.5"
                                    >
                                      <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                          <div className="flex flex-wrap items-center gap-2 mb-0.5">
                                            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6B1B21]">
                                              {rec.sourceLabel}
                                            </span>
                                            {mark && (
                                              <ReliabilityStatusBadge
                                                status={mark.status}
                                                variant="parchment"
                                              />
                                            )}
                                          </div>
                                          <h5 className="font-display text-base sm:text-lg font-semibold text-[#1F1A14]">
                                            {rec.title}
                                          </h5>
                                          <p className="text-[11px] italic text-[#6B5438]">
                                            {rec.subtitle}
                                          </p>
                                        </div>

                                        <button
                                          type="button"
                                          onClick={() =>
                                            handlePinFieldNoteToLeaf({
                                              id: rec.itemId,
                                              section:
                                                rec.kind === 'evidence'
                                                  ? 'evidence'
                                                  : rec.kind === 'statement'
                                                    ? 'witness'
                                                    : 'chapter1',
                                              title: `${rec.title}${
                                                mark ? ` [${mark.status.toUpperCase()}]` : ''
                                              }`,
                                              text: rec.excerpt,
                                              chapterId: 'witnesses',
                                            })
                                          }
                                          title={`Copy to ${activeLeafDisplayName} as a movable note slip`}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#7A5930]/45 text-[10px] uppercase tracking-[0.11em] text-[#4A3520] hover:bg-[#E7DAC4] transition-colors whitespace-nowrap shrink-0"
                                        >
                                          <Pin className="w-3 h-3" />
                                          <span>{isPinned ? 'Pinned!' : 'Pin to Leaf'}</span>
                                        </button>
                                      </div>

                                      <p className="text-xs font-serif text-[#2B2118] leading-relaxed">
                                        {rec.excerpt}
                                      </p>

                                      <div className="pt-2 border-t border-[#8C6D46]/20">
                                        <ReliabilityStatusControl
                                          itemId={rec.itemId}
                                          kind={rec.kind}
                                          variant="parchment"
                                          compact
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </section>
                        </motion.div>
                      ) : (
                        <motion.div
                          key={`sheet-${pageIndex}-${turnSequence}`}
                          ref={sheetRef}
                          initial={{
                            rotateY: flipDirection > 0 ? 72 : -72,
                            opacity: 0.35,
                          }}
                          animate={{
                            rotateY: 0,
                            opacity: 1,
                          }}
                          exit={{
                            rotateY: flipDirection > 0 ? -72 : 72,
                            opacity: 0.25,
                          }}
                          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                          onClick={(e) => {
                            if (!(e.target as HTMLElement).closest('[data-sticker-node="true"]')) {
                              setSelectedStickerId(null);
                            }
                          }}
                          style={{
                            transformOrigin: 'left center',
                            transformStyle: 'preserve-3d',
                            backgroundImage:
                              'repeating-linear-gradient(transparent, transparent 31px, rgba(132, 108, 76, 0.22) 31px, rgba(132, 108, 76, 0.22) 32px)',
                            backgroundPositionY: '18px',
                          }}
                          className="relative pl-7 pr-3.5 sm:pl-11 sm:pr-8 py-3.5 sm:py-5 min-h-[340px] sm:min-h-[420px]"
                        >
                          {/* Margin red-sepia rule */}
                          <div className="pointer-events-none absolute inset-y-0 left-5 sm:left-8 w-px bg-[#8C3B34]/30" />

                          {/* Top Sheet Controls */}
                          <div className="relative z-20 flex flex-wrap items-center justify-between gap-1.5 pb-2 mb-2 border-b border-[#8C6D46]/25">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B5438] truncate">
                                Sheet {String(pageIndex + 1).padStart(2, '0')}
                                {activeLeafMeta.label?.trim()
                                  ? ` · ${activeLeafMeta.label.trim()}`
                                  : ''}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  archiveAudio.playTick();
                                  setTabEditorOpen((p) => !p);
                                }}
                                title="Customize this leaf's index tab label and tint"
                                className={`inline-flex items-center gap-1 px-2 py-1 min-h-[28px] border text-[10px] uppercase tracking-[0.1em] transition-colors shrink-0 ${
                                  tabEditorOpen
                                    ? 'bg-[#6B1B21] border-[#6B1B21] text-[#F4EDE0]'
                                    : 'border-[#7A5930]/40 text-[#5B4631] hover:bg-[#E7DAC4]'
                                }`}
                              >
                                <Tag className="w-3 h-3" />
                                <span>Tab</span>
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleBookmark(pageIndex)}
                                title={
                                  isCurrentTabBookmarked
                                    ? 'Remove bookmark ribbon'
                                    : 'Pin bookmark ribbon to this tab'
                                }
                                className={`p-1.5 min-h-[32px] min-w-[32px] flex items-center justify-center border transition-colors ${
                                  isCurrentTabBookmarked
                                    ? 'bg-[#6B1B21] border-[#6B1B21] text-[#FBF4E4]'
                                    : 'border-[#7A5930]/40 text-[#5B4631] hover:bg-[#E7DAC4]'
                                }`}
                              >
                                <Bookmark
                                  className={`w-3.5 h-3.5 ${
                                    isCurrentTabBookmarked ? 'fill-current' : ''
                                  }`}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={handleAddFloatingNote}
                                className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] border border-[#7A5930]/45 text-[10px] uppercase tracking-[0.1em] text-[#4A3520] hover:bg-[#E7DAC4]"
                                title="Add a movable text note anywhere on this leaf"
                              >
                                <StickyNote className="w-3 h-3" />
                                <span>+ Text Note</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  archiveAudio.playTick();
                                  setStickerTrayOpen((p) => !p);
                                }}
                                className={`inline-flex items-center gap-1 px-2 py-1 min-h-[32px] border text-[10px] uppercase tracking-[0.1em] transition-colors ${
                                  stickerTrayOpen
                                    ? 'bg-[#6B1B21] border-[#6B1B21] text-[#F4EDE0]'
                                    : 'border-[#7A5930]/45 text-[#4A3520] hover:bg-[#E7DAC4]'
                                }`}
                              >
                                <Sparkles className="w-3 h-3" />
                                <span>Stickers ({currentPageStickers.length})</span>
                              </button>
                              <button
                                type="button"
                                onClick={addNewPage}
                                className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] border border-[#7A5930]/40 text-[10px] uppercase tracking-[0.1em] text-[#4A3520] hover:bg-[#E7DAC4]"
                              >
                                <Plus className="w-3 h-3" />
                                <span className="hidden xs:inline">Page</span>
                              </button>
                              <button
                                type="button"
                                onClick={deleteCurrentPage}
                                title={draftPages.length <= 1 ? 'Clear page' : 'Remove this page'}
                                className="p-1.5 min-h-[32px] min-w-[32px] flex items-center justify-center border border-[#7A5930]/35 text-[#6D2E2A] hover:bg-[#E7DAC4]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Index Tab Customizer Bar (Label + Vellum Tint) */}
                          {tabEditorOpen && (
                            <div className="relative z-30 mb-3 p-2.5 border border-[#8C6D46]/55 bg-[#EAE0CE] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <label
                                  htmlFor="leaf-tab-label-input"
                                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B4631] shrink-0"
                                >
                                  Tab Name:
                                </label>
                                <input
                                  id="leaf-tab-label-input"
                                  type="text"
                                  maxLength={16}
                                  value={activeLeafMeta.label || ''}
                                  onChange={(e) =>
                                    handleUpdateLeafTab(pageIndex, { label: e.target.value })
                                  }
                                  placeholder={`Leaf ${String(pageIndex + 1).padStart(2, '0')} (e.g. Suspects)`}
                                  className="flex-1 min-w-0 bg-[#FAF5EB] border border-[#8C6D46]/45 px-2.5 py-1 text-xs text-[#1F1A14] focus:outline-none focus:border-[#6B1B21]"
                                />
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B4631] mr-1">
                                  Tint:
                                </span>
                                {TAB_COLOR_ORDER.map((colorId) => {
                                  const sw = TAB_COLOR_SWATCHES[colorId];
                                  const active = (activeLeafMeta.color || 'parchment') === colorId;
                                  return (
                                    <button
                                      key={colorId}
                                      type="button"
                                      onClick={() => {
                                        archiveAudio.playTick();
                                        handleUpdateLeafTab(pageIndex, { color: colorId });
                                      }}
                                      title={sw.label}
                                      aria-label={`Set tab color ${sw.label}`}
                                      className={`w-5 h-5 rounded-full border transition-transform ${
                                        active
                                          ? 'border-[#1F1A14] scale-115 ring-1 ring-[#6B1B21]'
                                          : 'border-[#8C6D46]/60 opacity-80 hover:opacity-100'
                                      }`}
                                      style={{ backgroundColor: sw.swatchHex }}
                                    />
                                  );
                                })}
                                <button
                                  type="button"
                                  onClick={() => setTabEditorOpen(false)}
                                  className="ml-1.5 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-[#6B1B21] font-semibold hover:underline"
                                >
                                  Done
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Selected Sticker Resize / Rotate Toolbar */}
                          {selectedSticker && (
                            <div
                              data-sticker-node="true"
                              className="relative z-30 mb-2.5 px-2.5 py-1.5 border border-[#8C6D46]/60 bg-[#EFE3CE] flex flex-wrap items-center justify-between gap-2 shadow-sm"
                            >
                              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4A3520]">
                                {LEDGER_STICKER_CATALOG.find((c) => c.id === selectedSticker.stickerId)
                                  ?.label || 'Sticker'}{' '}
                                · {Math.round((selectedSticker.scale ?? 1) * 100)}%
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleAdjustStickerScale(selectedSticker.id, -0.2)}
                                  disabled={(selectedSticker.scale ?? 1) <= MIN_STICKER_SCALE + 0.01}
                                  title="Make sticker smaller"
                                  aria-label="Make sticker smaller"
                                  className="min-h-[32px] min-w-[34px] px-2 inline-flex items-center justify-center border border-[#8C6D46]/50 bg-[#FAF4E8] text-[#3F2E1E] disabled:opacity-35 hover:bg-[#E5D6BC]"
                                >
                                  <ZoomOut className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAdjustStickerScale(selectedSticker.id, 0.2)}
                                  disabled={(selectedSticker.scale ?? 1) >= MAX_STICKER_SCALE - 0.01}
                                  title="Make sticker bigger"
                                  aria-label="Make sticker bigger"
                                  className="min-h-[32px] min-w-[34px] px-2 inline-flex items-center justify-center border border-[#8C6D46]/50 bg-[#FAF4E8] text-[#3F2E1E] disabled:opacity-35 hover:bg-[#E5D6BC]"
                                >
                                  <ZoomIn className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRotateSticker(selectedSticker.id)}
                                  title="Tilt sticker"
                                  aria-label="Rotate sticker"
                                  className="min-h-[32px] min-w-[34px] px-2 inline-flex items-center justify-center border border-[#8C6D46]/50 bg-[#FAF4E8] text-[#3F2E1E] hover:bg-[#E5D6BC]"
                                >
                                  <RotateCw className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSticker(selectedSticker.id)}
                                  title="Remove sticker"
                                  aria-label="Remove selected sticker"
                                  className="min-h-[32px] min-w-[34px] px-2 inline-flex items-center justify-center border border-[#6B1B21]/60 bg-[#6B1B21] text-[#F4EDE0] hover:bg-[#822229]"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Collapsible Archival Sticker Tray */}
                          {stickerTrayOpen && (
                            <div className="relative z-30 mb-3 p-2.5 border border-[#8C6D46]/45 bg-[#EAE0CE] shadow-sm">
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B4631]">
                                  Tap to place · Drag &amp; tap sticker to resize
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setStickerTrayOpen(false)}
                                  className="px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-[#6B1B21] font-semibold hover:underline"
                                >
                                  Done
                                </button>
                              </div>
                              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-10 gap-1.5 max-h-40 overflow-y-auto pr-0.5">
                                {LEDGER_STICKER_CATALOG.map((stk) => (
                                  <button
                                    key={stk.id}
                                    type="button"
                                    onClick={() => handlePlaceSticker(stk.id)}
                                    title={`Place ${stk.label}`}
                                    className="flex flex-col items-center gap-1 p-1.5 rounded border border-[#8C6D46]/30 bg-[#F7F1E6] hover:bg-[#EFE4D0] hover:border-[#6B1B21]/60 transition-colors"
                                  >
                                    <LedgerStickerGraphic stickerId={stk.id} className="w-8 h-8" />
                                    <span className="text-[8px] leading-tight text-center text-[#3F2E1E] line-clamp-1">
                                      {stk.label.split(' ')[0]}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Primary Full-Page Ruled Writing Area */}
                          <textarea
                            value={draftPages[pageIndex] ?? ''}
                            onChange={(e) => handlePageTextChange(e.target.value)}
                            onBlur={() => flushSave(draftPages, draftNotes)}
                            rows={10}
                            placeholder="Write on the lines, tap 'Tab' to label this index tab, or tap '+ Text Note' to place movable notes..."
                            className="relative z-10 w-full bg-transparent text-[#1F1A14] placeholder:text-[#7B6952]/55 text-base leading-[32px] font-serif focus:outline-none resize-none"
                          />

                          {/* Draggable Floating Text Notes Layer */}
                          {currentPageNotes.length > 0 && (
                            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
                              {currentPageNotes.map((note) => {
                                const isWide = note.widthMode === 'wide';
                                return (
                                  <div
                                    key={note.id}
                                    data-floating-note="true"
                                    style={{
                                      left: `${note.xPercent}%`,
                                      top: `${note.yPercent}%`,
                                      transform: 'translate(-50%, -50%)',
                                    }}
                                    className={`pointer-events-auto absolute ${
                                      isWide ? 'w-48 sm:w-60' : 'w-36 sm:w-44'
                                    } bg-[#FBF4E4]/95 border border-[#8C6D46]/70 shadow-[0_8px_20px_rgba(32,20,8,0.22)] rounded-xs ${
                                      draggingItem?.id === note.id ? 'z-30 ring-2 ring-[#6B1B21]' : ''
                                    }`}
                                  >
                                    <div
                                      onPointerDown={(e) => handleNoteDragPointerDown(e, note)}
                                      onPointerMove={handleDragPointerMove}
                                      onPointerUp={handleDragPointerUp}
                                      onPointerCancel={handleDragPointerUp}
                                      style={{ touchAction: 'none' }}
                                      className="flex items-center justify-between gap-1 px-1.5 py-1 bg-[#E5D6B8] border-b border-[#8C6D46]/40 cursor-grab active:cursor-grabbing select-none"
                                    >
                                      <span className="inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-[0.1em] text-[#5B4631]">
                                        <GripHorizontal className="w-3 h-3" />
                                        <span>Move</span>
                                      </span>
                                      <div className="flex items-center gap-0.5">
                                        <button
                                          type="button"
                                          onClick={() => handleToggleFloatingNoteWidth(note.id)}
                                          title={isWide ? 'Narrow note' : 'Widen note'}
                                          aria-label="Toggle note width"
                                          className="p-0.5 text-[#5B4631] hover:text-[#1F1A14]"
                                        >
                                          {isWide ? (
                                            <Minimize2 className="w-3 h-3" />
                                          ) : (
                                            <Maximize2 className="w-3 h-3" />
                                          )}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveFloatingNote(note.id)}
                                          title="Delete note"
                                          aria-label="Delete floating note"
                                          className="p-0.5 text-[#6B1B21] hover:text-[#9A242D]"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </div>
                                    <textarea
                                      value={note.text}
                                      onChange={(e) =>
                                        handleFloatingNoteTextChange(note.id, e.target.value)
                                      }
                                      onBlur={() => flushSave(draftPages, draftNotes)}
                                      rows={3}
                                      placeholder="Note..."
                                      className="w-full bg-transparent px-2 py-1.5 text-xs sm:text-[13px] leading-snug font-serif text-[#1F1A14] placeholder:text-[#7B6952]/55 focus:outline-none resize-y min-h-[58px]"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Placed Stickers Overlay */}
                          {currentPageStickers.length > 0 && (
                            <div className="pointer-events-none absolute inset-0 z-[25] overflow-hidden">
                              {currentPageStickers.map((stk) => {
                                const scale = stk.scale ?? 1;
                                const sizePx = Math.round(DEFAULT_STICKER_SIZE_PX * scale);
                                const isSelected = selectedStickerId === stk.id;
                                return (
                                  <div
                                    key={stk.id}
                                    data-sticker-node="true"
                                    onPointerDown={(e) => handleStickerPointerDown(e, stk)}
                                    onPointerMove={handleDragPointerMove}
                                    onPointerUp={handleDragPointerUp}
                                    onPointerCancel={handleDragPointerUp}
                                    style={{
                                      left: `${stk.xPercent}%`,
                                      top: `${stk.yPercent}%`,
                                      transform: `translate(-50%, -50%) rotate(${stk.rotation ?? 0}deg)`,
                                      touchAction: 'none',
                                    }}
                                    className={`pointer-events-auto group absolute cursor-grab active:cursor-grabbing select-none rounded-full transition-shadow ${
                                      isSelected
                                        ? 'ring-2 ring-dashed ring-[#6B1B21] ring-offset-2 ring-offset-[#F4ECE0] z-30'
                                        : draggingItem?.id === stk.id
                                          ? 'scale-105 z-30'
                                          : ''
                                    }`}
                                  >
                                    <LedgerStickerGraphic stickerId={stk.stickerId} sizePx={sizePx} />
                                    <button
                                      type="button"
                                      data-remove-sticker="true"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveSticker(stk.id);
                                      }}
                                      aria-label="Remove sticker"
                                      className={`${
                                        isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                                      } focus:opacity-100 absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#6B1B21] text-[#F4EDE0] border border-[#C9A86A] flex items-center justify-center text-[10px] leading-none shadow transition-opacity`}
                                    >
                                      ×
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Bottom Leaf Navigation Bar */}
                  <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-[#EAE0CE] border-t border-[#C6B393] text-[#3F2E1E]">
                    <button
                      type="button"
                      disabled={activeView === 'field-notes'}
                      onClick={() => {
                        if (activeView === 'leaf' && pageIndex === 0) {
                          openFieldNotesTab();
                        } else if (activeView === 'leaf' && pageIndex > 0) {
                          goToPage(pageIndex - 1);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] border border-[#8C6D46]/45 text-[10px] uppercase tracking-[0.12em] disabled:opacity-35 hover:bg-[#DFD2BC] whitespace-nowrap shrink-0"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">
                        {activeView === 'leaf' && pageIndex === 0
                          ? 'Field Notes'
                          : 'Previous Leaf'}
                      </span>
                      <span className="sm:hidden">Prev</span>
                    </button>

                    <span className="font-mono text-[10px] text-[#5B4631] text-center tabular-nums truncate">
                      {activeView === 'field-notes'
                        ? `Field Notes (${compiledFieldNotes.length})`
                        : `${activeLeafDisplayName} · ${pageIndex + 1}/${draftPages.length}`}
                    </span>

                    <button
                      type="button"
                      disabled={activeView === 'leaf' && pageIndex >= draftPages.length - 1}
                      onClick={() => {
                        if (activeView === 'field-notes') {
                          goToPage(0);
                        } else {
                          goToPage(pageIndex + 1);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] border border-[#8C6D46]/45 text-[10px] uppercase tracking-[0.12em] disabled:opacity-35 hover:bg-[#DFD2BC] whitespace-nowrap shrink-0"
                    >
                      <span className="hidden sm:inline">
                        {activeView === 'field-notes' ? 'First Leaf' : 'Next Leaf'}
                      </span>
                      <span className="sm:hidden">Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Desktop Stepped Physical Right-Edge Die-Cut Index Tabs */}
                <aside
                  aria-label="Notebook Index Tabs"
                  className="hidden sm:flex flex-col justify-start gap-1.5 pt-3 pl-0 pr-0.5 w-32 shrink-0 overflow-y-auto max-h-[520px] z-20 -ml-px"
                >
                  {/* Special Field Notes Index Tab */}
                  <button
                    type="button"
                    onClick={openFieldNotesTab}
                    className={`group relative flex items-center justify-between gap-1.5 pl-3 pr-2.5 py-2.5 text-left border-y border-r rounded-r-md transition-transform duration-150 ${
                      activeView === 'field-notes'
                        ? 'bg-[#6B1B21] text-[#FBF4E4] border-[#C9A86A] translate-x-0 shadow-[3px_3px_10px_rgba(0,0,0,0.4)] font-semibold'
                        : 'bg-[#4E1318] text-[#DFCA9B] border-[#C9A86A]/45 -translate-x-1 hover:translate-x-0 opacity-90 hover:opacity-100'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <NotebookPen className="w-3.5 h-3.5 shrink-0 text-[#DFCA9B]" />
                      <span className="text-[10px] uppercase tracking-[0.11em] truncate">
                        Field Notes
                      </span>
                    </span>
                    <span className="font-mono text-[10px] tabular-nums opacity-85 shrink-0">
                      {compiledFieldNotes.length}
                    </span>
                    {bookmarkedLeaf === -1 && (
                      <span
                        aria-label="Bookmarked"
                        className="absolute -top-1 right-2 w-2.5 h-4 bg-[#C9A86A] shadow-sm"
                        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)' }}
                      />
                    )}
                  </button>

                  {/* Personal Leaf Index Tabs */}
                  {draftPages.map((_, idx) => {
                    const meta = normalizedLeafTabs[idx] || {};
                    const palette = TAB_COLOR_SWATCHES[meta.color || 'parchment'];
                    const isActive = activeView === 'leaf' && pageIndex === idx;
                    const label = meta.label?.trim() || `Leaf ${String(idx + 1).padStart(2, '0')}`;
                    const hasContent =
                      Boolean(draftPages[idx]?.trim()) ||
                      draftNotes.some((n) => n.pageIndex === idx) ||
                      allStickers.some((s) => s.pageIndex === idx);

                    return (
                      <button
                        key={`desk-tab-${idx}`}
                        type="button"
                        onClick={() => goToPage(idx)}
                        style={{
                          backgroundColor: isActive ? palette.activeBg : palette.inactiveBg,
                          color: isActive ? palette.activeText : palette.inactiveText,
                          borderColor: isActive ? '#C9A86A' : palette.borderHex,
                        }}
                        className={`relative flex items-center justify-between gap-1.5 pl-3 pr-2.5 py-2 text-left border-y border-r rounded-r-md transition-transform duration-150 ${
                          isActive
                            ? 'translate-x-0 shadow-[3px_3px_10px_rgba(0,0,0,0.38)] font-semibold'
                            : '-translate-x-1 hover:translate-x-0 opacity-90 hover:opacity-100'
                        }`}
                      >
                        <span className="text-[10px] uppercase tracking-[0.11em] truncate">
                          {label}
                        </span>
                        {hasContent && (
                          <span className="font-mono text-[9px] opacity-70 tabular-nums shrink-0">
                            •
                          </span>
                        )}
                        {bookmarkedLeaf === idx && (
                          <span
                            aria-label="Bookmarked"
                            className="absolute -top-1 right-2 w-2.5 h-4 bg-[#9B1D26] border border-[#DFCA9B]/60 shadow-sm"
                            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)' }}
                          />
                        )}
                      </button>
                    );
                  })}

                  {/* + Add Tab Index Button */}
                  <button
                    type="button"
                    onClick={addNewPage}
                    className="flex items-center gap-1.5 pl-3 pr-2.5 py-2 text-left border-y border-r border-dashed border-[#C9A86A]/55 bg-black/25 text-[#DFCA9B] hover:bg-black/45 rounded-r-md text-[10px] uppercase tracking-[0.12em] -translate-x-1 hover:translate-x-0 transition-transform duration-150"
                  >
                    <Plus className="w-3 h-3 shrink-0" />
                    <span>New Tab</span>
                  </button>
                </aside>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
