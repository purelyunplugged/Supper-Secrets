import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Hash,
  List,
  Search,
  Type,
  X,
} from 'lucide-react';
import {
  ARCHIVE_BOOKS_LIBRARY,
  ArchiveVolume,
  BookSection,
  EXPANSION_BOOKS_LIBRARY,
  findArchiveVolumeById,
  loadFullBookSections,
} from '../data/booksLibrary';
import { archiveAudio } from '../utils/sound';
import { useArchive } from '../context/ArchiveContext';
import { resolveActiveMystery } from '../data/customMysteryResolver';

interface BookReaderModalProps {
  initialBookId: string | null;
  initialMode?: 'folio' | 'codex';
  initialPageNumber?: number;
  onClose: () => void;
}

interface MeasuredLine {
  kind: 'heading' | 'text';
  text: string;
  isFirstParagraphLine?: boolean;
  gapAfter?: number;
}

interface BookPage {
  pageNumber: number;
  sectionIndex: number;
  sectionHeading: string;
  lines: MeasuredLine[];
}

interface PaginationResult {
  pages: BookPage[];
  sectionStartPage: Record<number, number>;
}

interface CodexPage {
  pageNumber: number;
  sectionIndex: number;
  sectionHeading: string;
  lines: string[];
}

function renderFormattedLine(text: string): React.ReactNode {
  const parts = text.split(/(_[^_]+_)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function stripItalicsMarkers(text: string): string {
  return text.replace(/_([^_]+)_/g, '$1');
}

function wrapWordsFixed(text: string, maxChars = 62): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function paginateCodexSections(sections: BookSection[]): {
  pages: CodexPage[];
  sectionStartPage: Record<number, number>;
} {
  const pages: CodexPage[] = [];
  const sectionStartPage: Record<number, number> = {};

  sections.forEach((sec, sectionIndex) => {
    sectionStartPage[sectionIndex] = pages.length;
    const lines: string[] = [];
    if (sec.heading) {
      lines.push(...wrapWordsFixed(sec.heading, 62), '');
    }
    (sec.paragraphs || []).forEach((para) => {
      para.split('\n').forEach((sub) => {
        lines.push(...wrapWordsFixed(sub, 62));
      });
    });
    for (let i = 0; i < lines.length; i += 24) {
      pages.push({
        pageNumber: pages.length + 1,
        sectionIndex,
        sectionHeading: sec.heading,
        lines: lines.slice(i, i + 24),
      });
    }
  });

  return { pages, sectionStartPage };
}

function wrapTextToWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string
): string[] {
  ctx.font = font;
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];

  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    const width = ctx.measureText(stripItalicsMarkers(candidate)).width;
    if (width <= maxWidth || !currentLine) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

function paginateSections(
  sections: BookSection[],
  usableWidth: number,
  usableHeight: number,
  fontSize: number
): PaginationResult {
  if (usableWidth < 120 || usableHeight < 140 || sections.length === 0) {
    return { pages: [], sectionStartPage: {} };
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { pages: [], sectionStartPage: {} };
  }

  const bodyFont = `${fontSize}px "Libre Baskerville", "Cormorant Garamond", Georgia, serif`;
  const headingSize = Math.round(fontSize * 1.28);
  const headingFont = `600 ${headingSize}px "Cinzel", "Cormorant Garamond", Georgia, serif`;

  const bodyLineHeight = Math.ceil(fontSize * 1.56);
  const headingLineHeight = Math.ceil(headingSize * 1.32);
  const paragraphGap = Math.round(fontSize * 0.52);
  const headingBottomGap = Math.round(fontSize * 0.95);
  const safeMaxHeight = Math.max(120, usableHeight - 10);

  const pages: BookPage[] = [];
  const sectionStartPage: Record<number, number> = {};

  sections.forEach((section, sectionIndex) => {
    const startIdx = pages.length;
    sectionStartPage[sectionIndex] = startIdx;

    let currentLines: MeasuredLine[] = [];
    let currentY = 0;

    const pushCurrentPage = () => {
      pages.push({
        pageNumber: pages.length + 1,
        sectionIndex,
        sectionHeading: section.heading,
        lines: currentLines,
      });
      currentLines = [];
      currentY = 0;
    };

    const wrappedHeading = wrapTextToWidth(ctx, section.heading, usableWidth, headingFont);
    wrappedHeading.forEach((hLine, idx) => {
      const isLast = idx === wrappedHeading.length - 1;
      const needed = headingLineHeight + (isLast ? headingBottomGap : 0);
      if (currentY + needed > safeMaxHeight && currentLines.length > 0) {
        pushCurrentPage();
      }
      currentLines.push({
        kind: 'heading',
        text: hLine,
        gapAfter: isLast ? headingBottomGap : 0,
      });
      currentY += needed;
    });

    section.paragraphs.forEach((para, pIdx) => {
      const subLines = para.split('\n');
      subLines.forEach((subLine, subIdx) => {
        const isEndOfParagraph = subIdx === subLines.length - 1;
        const wrapped = wrapTextToWidth(ctx, subLine, usableWidth, bodyFont);

        wrapped.forEach((lineText, wIdx) => {
          const isVeryLastLineOfPara = isEndOfParagraph && wIdx === wrapped.length - 1;
          const gap = isVeryLastLineOfPara ? paragraphGap : 0;
          if (currentY + bodyLineHeight > safeMaxHeight && currentLines.length > 0) {
            pushCurrentPage();
          }
          currentLines.push({
            kind: 'text',
            text: lineText,
            isFirstParagraphLine: pIdx === 0 && subIdx === 0 && wIdx === 0,
            gapAfter: gap,
          });
          currentY += bodyLineHeight + gap;
        });
      });
    });

    if (currentLines.length > 0) {
      pushCurrentPage();
    }
  });

  return { pages, sectionStartPage };
}

export function BookReaderModal({
  initialBookId,
  initialMode = 'folio',
  initialPageNumber,
  onClose,
}: BookReaderModalProps) {
  const { state } = useArchive();
  const resolved = resolveActiveMystery(state);
  const [selectedBookId, setSelectedBookId] = useState<string>(
    initialBookId || ARCHIVE_BOOKS_LIBRARY[0].id
  );
  const [readerMode, setReaderMode] = useState<'folio' | 'codex'>(initialMode);
  const [fullSectionsMap, setFullSectionsMap] = useState<Record<string, BookSection[]>>({});
  const [loadingBookId, setLoadingBookId] = useState<string | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [codexPageIdx, setCodexPageIdx] = useState(
    initialPageNumber && initialPageNumber >= 1 ? initialPageNumber - 1 : 0
  );
  const [jumpInput, setJumpInput] = useState(
    initialPageNumber && initialPageNumber >= 1 ? String(initialPageNumber) : ''
  );
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);
  const [turnSequence, setTurnSequence] = useState<number>(0);
  const [fontSize, setFontSize] = useState<number>(15);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const spreadContainerRef = useRef<HTMLDivElement | null>(null);
  const [containerDims, setContainerDims] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (initialBookId) {
      setSelectedBookId(initialBookId);
      setReaderMode(initialMode);
      const targetIdx =
        initialPageNumber && initialPageNumber >= 1 ? initialPageNumber - 1 : 0;
      setPageIdx(initialMode === 'folio' ? targetIdx : 0);
      setCodexPageIdx(targetIdx);
      setJumpInput(initialPageNumber && initialPageNumber >= 1 ? String(initialPageNumber) : '');
      setContentsOpen(false);
      setSearchQuery('');
    }
  }, [initialBookId, initialMode, initialPageNumber]);

  useEffect(() => {
    if (!initialBookId) return;
    if (fullSectionsMap[selectedBookId]) return;

    let cancelled = false;
    setLoadingBookId(selectedBookId);
    loadFullBookSections(selectedBookId)
      .then((sections) => {
        if (!cancelled && sections.length > 0) {
          setFullSectionsMap((prev) => ({ ...prev, [selectedBookId]: sections }));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingBookId((curr) => (curr === selectedBookId ? null : curr));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [initialBookId, selectedBookId, fullSectionsMap]);

  useEffect(() => {
    if (!initialBookId || !spreadContainerRef.current) return;

    const updateDims = () => {
      if (!spreadContainerRef.current) return;
      const rect = spreadContainerRef.current.getBoundingClientRect();
      setContainerDims({
        width: Math.floor(rect.width),
        height: Math.floor(rect.height),
      });
    };

    updateDims();
    const observer = new ResizeObserver(updateDims);
    observer.observe(spreadContainerRef.current);
    return () => observer.disconnect();
  }, [initialBookId, readerMode]);

  const isCodex = readerMode === 'codex';
  const isTwoPageSpread = !isCodex && containerDims.width >= 860;
  const pageStep = isTwoPageSpread ? 2 : 1;

  const leafUsableWidth = isTwoPageSpread
    ? Math.max(220, Math.floor(containerDims.width / 2) - 88)
    : Math.max(200, containerDims.width - 56);
  const leafUsableHeight = Math.max(180, containerDims.height - 96);

  const switcherVolumes = useMemo(() => {
    const allVols = [...ARCHIVE_BOOKS_LIBRARY, ...EXPANSION_BOOKS_LIBRARY];
    if (resolved.isClassicPreset) {
      const expansionVol = initialBookId
        ? EXPANSION_BOOKS_LIBRARY.find((b) => b.id === initialBookId)
        : undefined;
      return expansionVol ? [expansionVol, ...ARCHIVE_BOOKS_LIBRARY] : ARCHIVE_BOOKS_LIBRARY;
    }
    const activeVols = resolved.selectedStoryIds
      .map((id) => allVols.find((v) => v.id === id))
      .filter((v): v is ArchiveVolume => Boolean(v));
    if (initialBookId && !activeVols.some((v) => v.id === initialBookId)) {
      const extra = allVols.find((v) => v.id === initialBookId);
      if (extra) return [extra, ...activeVols];
    }
    return activeVols.length > 0 ? activeVols : ARCHIVE_BOOKS_LIBRARY;
  }, [initialBookId, resolved.isClassicPreset, resolved.selectedStoryIds]);

  const book: ArchiveVolume =
    findArchiveVolumeById(selectedBookId) || ARCHIVE_BOOKS_LIBRARY[0];
  const activeSections = fullSectionsMap[book.id] || book.sections;

  const { pages: folioPages, sectionStartPage: folioSectionStartPage } = useMemo(
    () =>
      isCodex
        ? { pages: [], sectionStartPage: {} }
        : paginateSections(activeSections, leafUsableWidth, leafUsableHeight, fontSize),
    [isCodex, activeSections, leafUsableWidth, leafUsableHeight, fontSize]
  );

  const { pages: codexPages, sectionStartPage: codexSectionStartPage } = useMemo(
    () => paginateCodexSections(activeSections),
    [activeSections]
  );

  const totalPages = isCodex
    ? Math.max(1, codexPages.length)
    : Math.max(1, folioPages.length);

  const safePageIdx = useMemo(() => {
    const raw = isCodex ? codexPageIdx : pageIdx;
    const clamped = Math.min(raw, Math.max(0, totalPages - 1));
    if (isTwoPageSpread && clamped % 2 === 1) {
      return Math.max(0, clamped - 1);
    }
    return clamped;
  }, [isCodex, codexPageIdx, pageIdx, totalPages, isTwoPageSpread]);

  const leftPage = !isCodex ? folioPages[safePageIdx] || null : null;
  const rightPage = !isCodex && isTwoPageSpread ? folioPages[safePageIdx + 1] || null : null;
  const activeCodexPage = isCodex ? codexPages[safePageIdx] || null : null;

  const goNext = useCallback(() => {
    if (isCodex) {
      setCodexPageIdx((curr) => {
        const next = curr + 1;
        if (next >= totalPages) return curr;
        archiveAudio.playBookFlip(true);
        setFlipDirection(1);
        setTurnSequence((n) => n + 1);
        return next;
      });
      return;
    }
    setPageIdx((curr) => {
      const normalized = isTwoPageSpread && curr % 2 === 1 ? curr - 1 : curr;
      const next = normalized + pageStep;
      if (next >= totalPages) return curr;
      archiveAudio.playBookFlip(true);
      setFlipDirection(1);
      setTurnSequence((n) => n + 1);
      return next;
    });
  }, [isCodex, isTwoPageSpread, pageStep, totalPages]);

  const goPrev = useCallback(() => {
    if (isCodex) {
      setCodexPageIdx((curr) => {
        const prev = Math.max(0, curr - 1);
        if (prev === curr) return curr;
        archiveAudio.playBookFlip(true);
        setFlipDirection(-1);
        setTurnSequence((n) => n + 1);
        return prev;
      });
      return;
    }
    setPageIdx((curr) => {
      const normalized = isTwoPageSpread && curr % 2 === 1 ? curr - 1 : curr;
      const prev = Math.max(0, normalized - pageStep);
      if (prev === normalized) return curr;
      archiveAudio.playBookFlip(true);
      setFlipDirection(-1);
      setTurnSequence((n) => n + 1);
      return prev;
    });
  }, [isCodex, isTwoPageSpread, pageStep]);

  useEffect(() => {
    if (!initialBookId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') {
          setContentsOpen(false);
        }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Escape') {
        if (contentsOpen) {
          setContentsOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [initialBookId, goNext, goPrev, contentsOpen, onClose]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchingSectionIndices = useMemo(() => {
    if (!normalizedQuery) return null;
    const matches = new Set<number>();
    activeSections.forEach((sec, idx) => {
      if (
        sec.heading.toLowerCase().includes(normalizedQuery) ||
        sec.paragraphs.some((p) => p.toLowerCase().includes(normalizedQuery))
      ) {
        matches.add(idx);
      }
    });
    return matches;
  }, [activeSections, normalizedQuery]);

  if (!initialBookId) return null;

  const handleSelectBook = (id: string) => {
    archiveAudio.playBookFlip(true);
    setSelectedBookId(id);
    setPageIdx(0);
    setCodexPageIdx(0);
    setJumpInput('');
    setFlipDirection(1);
    setTurnSequence((n) => n + 1);
    setSearchQuery('');
  };

  const jumpToPage = (targetPageIdx: number) => {
    archiveAudio.playBookFlip(true);
    if (isCodex) {
      const clamped = Math.max(0, Math.min(totalPages - 1, targetPageIdx));
      setFlipDirection(clamped >= safePageIdx ? 1 : -1);
      setTurnSequence((n) => n + 1);
      setCodexPageIdx(clamped);
      setContentsOpen(false);
      return;
    }
    const aligned = isTwoPageSpread && targetPageIdx % 2 === 1 ? targetPageIdx - 1 : targetPageIdx;
    setFlipDirection(aligned >= safePageIdx ? 1 : -1);
    setTurnSequence((n) => n + 1);
    setPageIdx(Math.max(0, Math.min(totalPages - 1, aligned)));
    setContentsOpen(false);
  };

  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(jumpInput.trim());
    if (!Number.isFinite(num) || num < 1) return;
    jumpToPage(Math.min(totalPages - 1, Math.floor(num) - 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    if (e.button !== 0) return;
    touchStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' || !touchStartRef.current) return;
    const dx = e.clientX - touchStartRef.current.x;
    const dy = e.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const renderPageLeaf = (page: BookPage | null, side: 'single' | 'left' | 'right') => {
    const borderSide =
      side === 'left'
        ? 'border-r border-[#8C6D38]/25 shadow-[inset_-14px_0_24px_-16px_rgba(38,24,10,0.28)]'
        : side === 'right'
          ? 'shadow-[inset_14px_0_24px_-16px_rgba(38,24,10,0.28)]'
          : '';

    return (
      <div
        className={`relative flex-1 h-full bg-[#F4EDE0] text-[#1C1917] px-6 sm:px-10 py-5 flex flex-col justify-between overflow-hidden select-none ${borderSide}`}
      >
        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#785B2A]/85 pb-2 border-b border-[#8C6D38]/20 shrink-0">
          <span className="truncate font-display">{book.title}</span>
          <span className="truncate font-mono text-[9px] text-[#6B542E]">
            {page ? page.sectionHeading : ''}
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden py-3">
          {page ? (
            <div style={{ fontSize: `${fontSize}px`, lineHeight: 1.56 }}>
              {page.lines.map((line, i) =>
                line.kind === 'heading' ? (
                  <h3
                    key={i}
                    style={{
                      fontSize: `${Math.round(fontSize * 1.28)}px`,
                      lineHeight: 1.32,
                      marginBottom: line.gapAfter ? `${line.gapAfter}px` : 0,
                    }}
                    className="font-display font-semibold text-[#1C1917] tracking-[0.02em]"
                  >
                    {line.text}
                  </h3>
                ) : (
                  <p
                    key={i}
                    style={{
                      marginBottom: line.gapAfter ? `${line.gapAfter}px` : 0,
                    }}
                    className="font-serif text-[#29231B] whitespace-pre-wrap"
                  >
                    {renderFormattedLine(line.text)}
                  </p>
                )
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-xs italic text-[#785B2A]/60 font-display">
              End of Volume
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-[#8C6D38]/15 flex items-center justify-between text-[10px] font-mono text-[#6B542E] shrink-0">
          <span>{book.author}</span>
          <span className="tabular-nums">{page ? page.pageNumber : ''}</span>
        </div>
      </div>
    );
  };

  const renderCodexLeaf = (page: CodexPage | null) => {
    return (
      <div className="w-full max-w-3xl mx-auto h-full bg-[#F4EDE0] text-[#1C1917] px-3 sm:px-7 py-3 sm:py-4 flex flex-col justify-between border-x border-[#8C6D38]/25 shadow-[0_12px_32px_rgba(0,0,0,0.28)] overflow-hidden select-none">
        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#785B2A]/90 pb-1.5 border-b border-[#8C6D38]/25 shrink-0">
          <span className="truncate font-display">
            Reference Codex · {book.title}
          </span>
          <span className="font-mono text-[10px] text-[#6B1B21] font-semibold shrink-0">
            PAGE {page ? page.pageNumber : 1}
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden py-1.5 flex flex-col justify-center">
          {page ? (
            <div className="space-y-[2px] sm:space-y-[3px] font-mono text-[clamp(8.5px,2.15vw,12.5px)] leading-[1.32] sm:leading-[1.42] text-[#211913]">
              {page.lines.map((lineText, idx) => (
                <div key={idx} className="flex items-baseline gap-2 sm:gap-3 min-w-0">
                  <span className="w-4 sm:w-6 text-right text-[9px] sm:text-[10px] text-[#785B2A]/75 select-none shrink-0 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="whitespace-pre-wrap break-words flex-1 min-w-0">
                    {lineText.trim().length > 0 ? renderFormattedLine(lineText) : ' '}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-xs italic text-[#785B2A]/60 font-display">
              Loading Reference Codex…
            </div>
          )}
        </div>

        <div className="pt-1.5 border-t border-[#8C6D38]/20 flex items-center justify-between gap-2 text-[9px] sm:text-[10px] font-mono text-[#6B542E] shrink-0">
          <span className="truncate">{page?.sectionHeading || book.author}</span>
          <span className="shrink-0">24 Lines / Leaf · Swipe or click edges to flip</span>
        </div>
      </div>
    );
  };

  const canGoPrev = safePageIdx > 0;
  const canGoNext = safePageIdx + pageStep < totalPages;
  const activeSectionStartMap = isCodex ? codexSectionStartPage : folioSectionStartPage;
  const currentSectionIndex = isCodex
    ? activeCodexPage?.sectionIndex
    : leftPage?.sectionIndex;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-reader-title"
    >
      <div className="archival-folio w-full max-w-6xl h-[94dvh] sm:h-[92vh] flex flex-col overflow-hidden relative">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-5 py-3 border-b border-[#C9A86A]/25 bg-[#091711] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-4 h-4 text-[#C9A86A] shrink-0" strokeWidth={1.25} />
            <div className="min-w-0">
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]/85 truncate">
                Restored Archive · {isCodex ? 'Reference Codex (Numbered Lines)' : 'Folio Reader'}
              </p>
              <h2
                id="book-reader-title"
                className="font-display text-sm sm:text-lg font-semibold text-[#F2E4C4] truncate"
              >
                {book.title} ({book.year})
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap justify-end">
            {/* Mode Switcher */}
            <div className="inline-flex border border-[#C9A86A]/35 bg-[#07130E]">
              <button
                type="button"
                onClick={() => setReaderMode('folio')}
                className={`px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  !isCodex
                    ? 'bg-[#C9A86A] text-[#091711] font-semibold'
                    : 'text-[#DFCA9B] hover:bg-[#11281E]'
                }`}
              >
                Folio
              </button>
              <button
                type="button"
                onClick={() => setReaderMode('codex')}
                className={`px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  isCodex
                    ? 'bg-[#C9A86A] text-[#091711] font-semibold'
                    : 'text-[#DFCA9B] hover:bg-[#11281E]'
                }`}
              >
                Codex
              </button>
            </div>

            {!isCodex && (
              <>
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.max(12, s - 1))}
                  title="Smaller text"
                  className="px-2 py-1.5 border border-[#C9A86A]/30 text-[11px] text-[#DFCA9B] hover:border-[#C9A86A] transition-colors"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.min(20, s + 1))}
                  title="Larger text"
                  className="px-2 py-1.5 border border-[#C9A86A]/30 text-[11px] text-[#DFCA9B] hover:border-[#C9A86A] transition-colors"
                >
                  <span className="inline-flex items-center gap-0.5">
                    <Type className="w-3 h-3" strokeWidth={1.2} />+
                  </span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setContentsOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                contentsOpen
                  ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                  : 'border-[#C9A86A]/35 text-[#DFCA9B] hover:border-[#C9A86A]'
              }`}
            >
              <List className="w-3.5 h-3.5" strokeWidth={1.2} />
              <span className="hidden sm:inline">Contents</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close volume reader"
              className="p-1.5 sm:p-2 text-[#BFB49C] hover:text-[#DFCA9B] border border-[#C9A86A]/25 hover:border-[#C9A86A]/60 transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={1.25} />
            </button>
          </div>
        </div>

        {/* Volume Switcher Strip + Page Jump */}
        <div className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 border-b border-[#C9A86A]/15 bg-[#07130E] overflow-x-auto shrink-0">
          {switcherVolumes.map((vol) => {
            const active = vol.id === book.id;
            return (
              <button
                key={vol.id}
                type="button"
                onClick={() => handleSelectBook(vol.id)}
                className={`px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#C9A86A] text-[#091711] border-[#C9A86A] font-semibold'
                    : 'border-[#C9A86A]/25 text-[#BFB49C] hover:text-[#F2E4C4] hover:border-[#C9A86A]/55'
                }`}
              >
                {vol.title}
              </button>
            );
          })}

          <form
            onSubmit={handlePageJumpSubmit}
            className="ml-auto flex items-center gap-1.5 shrink-0 pl-2"
          >
            <Hash className="w-3 h-3 text-[#C9A86A]" strokeWidth={1.3} />
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder="Page"
              aria-label="Jump to page number"
              className="w-16 bg-[#091711] border border-[#C9A86A]/35 px-2 py-1 text-[11px] font-mono text-[#F2E4C4] placeholder:text-[#BFB49C]/45 focus:outline-none focus:border-[#C9A86A]"
            />
            <button
              type="submit"
              className="px-2 py-1 border border-[#C9A86A]/40 text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A]"
            >
              Go
            </button>
          </form>

          {loadingBookId === book.id && (
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#C9A86A] whitespace-nowrap shrink-0">
              Loading full text…
            </span>
          )}
        </div>

        {/* Book Viewport */}
        <div
          ref={spreadContainerRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="flex-1 min-h-0 relative overflow-hidden bg-[#06110C] p-1.5 sm:p-4 flex items-stretch justify-center touch-pan-y"
        >
          <div
            className="w-full h-full border-2 border-[#7A5E31]/65 shadow-[0_20px_50px_rgba(0,0,0,0.75)] relative overflow-hidden bg-[#F4EDE0]"
            style={{ perspective: 2000 }}
          >
            {isCodex ? (
              <>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`codex-${book.id}-${safePageIdx}`}
                    initial={{
                      opacity: 0.45,
                      rotateY: flipDirection > 0 ? 52 : -52,
                      scale: 0.985,
                    }}
                    animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                    exit={{
                      opacity: 0.35,
                      rotateY: flipDirection > 0 ? -58 : 58,
                      scale: 0.985,
                    }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      transformOrigin: flipDirection > 0 ? 'left center' : 'right center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="w-full h-full bg-[#EAE0CE]"
                  >
                    {renderCodexLeaf(activeCodexPage)}
                  </motion.div>
                </AnimatePresence>

                {canGoPrev && (
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous codex page"
                    className="hidden sm:flex absolute inset-y-0 left-0 w-[10%] z-10 cursor-w-resize focus:outline-none group items-center justify-start pl-2"
                  >
                    <span className="opacity-0 group-hover:opacity-75 transition-opacity bg-[#1C1917]/15 text-[#3F372C] p-1.5 rounded-full">
                      <ChevronLeft className="w-4 h-4" />
                    </span>
                  </button>
                )}
                {canGoNext && (
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next codex page"
                    className="hidden sm:flex absolute inset-y-0 right-0 w-[10%] z-10 cursor-e-resize focus:outline-none group items-center justify-end pr-2"
                  >
                    <span className="opacity-0 group-hover:opacity-75 transition-opacity bg-[#1C1917]/15 text-[#3F372C] p-1.5 rounded-full">
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </button>
                )}
              </>
            ) : (
              <>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${book.id}-${safePageIdx}-${isTwoPageSpread ? '2p' : '1p'}-${fontSize}`}
                    initial={{
                      opacity: 0.45,
                      rotateY: isTwoPageSpread
                        ? flipDirection > 0
                          ? 22
                          : -22
                        : flipDirection > 0
                          ? 58
                          : -58,
                    }}
                    animate={{
                      opacity: 1,
                      rotateY: 0,
                    }}
                    exit={{
                      opacity: 0.35,
                      rotateY: isTwoPageSpread
                        ? flipDirection > 0
                          ? -22
                          : 22
                        : flipDirection > 0
                          ? -58
                          : 58,
                    }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      transformOrigin: isTwoPageSpread
                        ? 'center center'
                        : flipDirection > 0
                          ? 'left center'
                          : 'right center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="w-full h-full flex overflow-hidden"
                  >
                    {isTwoPageSpread ? (
                      <>
                        {renderPageLeaf(leftPage, 'left')}
                        {renderPageLeaf(rightPage, 'right')}
                      </>
                    ) : (
                      renderPageLeaf(leftPage, 'single')
                    )}
                  </motion.div>
                </AnimatePresence>

                {canGoPrev && (
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous page"
                    className="absolute inset-y-0 left-0 w-[16%] sm:w-[10%] z-10 cursor-w-resize focus:outline-none group flex items-center justify-start pl-1 sm:pl-2"
                  >
                    <span className="opacity-0 group-hover:opacity-75 transition-opacity bg-[#1C1917]/15 text-[#3F372C] p-1.5 rounded-full">
                      <ChevronLeft className="w-4 h-4" />
                    </span>
                  </button>
                )}
                {canGoNext && (
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next page"
                    className="absolute inset-y-0 right-0 w-[16%] sm:w-[10%] z-10 cursor-e-resize focus:outline-none group flex items-center justify-end pr-1 sm:pr-2"
                  >
                    <span className="opacity-0 group-hover:opacity-75 transition-opacity bg-[#1C1917]/15 text-[#3F372C] p-1.5 rounded-full">
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </button>
                )}
              </>
            )}

            {/* Transient 3D Spine-Hinged Turning Ivory Leaf Sweep */}
            <AnimatePresence>
              {turnSequence > 0 && (
                <motion.div
                  key={`turn-sheet-${turnSequence}`}
                  initial={{
                    rotateY: flipDirection > 0 ? 0 : -172,
                    opacity: 0.92,
                  }}
                  animate={{
                    rotateY: flipDirection > 0 ? -172 : 0,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.44, ease: [0.33, 0.02, 0.25, 1] }}
                  style={{
                    transformOrigin: isTwoPageSpread ? 'left center' : 'left center',
                    transformStyle: 'preserve-3d',
                    left: isTwoPageSpread ? '50%' : '0%',
                    width: isTwoPageSpread ? '50%' : '100%',
                    background:
                      'linear-gradient(90deg, rgba(214,196,162,0.92) 0%, rgba(244,237,224,0.96) 28%, rgba(251,246,236,0.98) 84%, rgba(196,174,136,0.85) 100%)',
                    boxShadow: '-12px 0 32px rgba(24, 15, 7, 0.36)',
                  }}
                  className="pointer-events-none absolute inset-y-0 z-15 border-l border-[#8C6D38]/40"
                />
              )}
            </AnimatePresence>
          </div>

          {/* Slide-Over Table of Contents & Search Drawer */}
          <AnimatePresence>
            {contentsOpen && (
              <motion.aside
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-y-0 left-0 z-20 w-80 max-w-[88vw] bg-[#091711] border-r border-[#C9A86A]/45 shadow-[12px_0_36px_rgba(0,0,0,0.7)] flex flex-col overflow-hidden"
              >
                <div className="p-4 border-b border-[#C9A86A]/20 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
                      Table of Contents {isCodex ? '(Codex)' : ''}
                    </p>
                    <p className="font-display text-sm font-semibold text-[#F2E4C4]">
                      {activeSections.length} Chapters · {totalPages} Pages
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setContentsOpen(false)}
                    className="p-1.5 text-[#BFB49C] hover:text-[#DFCA9B]"
                    aria-label="Close contents"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 border-b border-[#C9A86A]/15">
                  <div className="relative">
                    <Search
                      className="w-3.5 h-3.5 text-[#BFB49C]/65 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.2}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search chapter or passage…"
                      className="w-full bg-[#07130E] border border-[#C9A86A]/30 pl-8 pr-3 py-1.5 text-xs text-[#EDE3CE] placeholder:text-[#BFB49C]/50 focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                  {activeSections.map((sec, idx) => {
                    if (matchingSectionIndices && !matchingSectionIndices.has(idx)) {
                      return null;
                    }
                    const startPage = activeSectionStartMap[idx] ?? 0;
                    const isCurrentSection = currentSectionIndex === idx;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => jumpToPage(startPage)}
                        className={`w-full text-left px-3 py-2 text-xs border transition-colors flex items-center justify-between gap-2 ${
                          isCurrentSection
                            ? 'border-[#C9A86A] bg-[#163326] text-[#F2E4C4] font-medium'
                            : 'border-[#C9A86A]/15 text-[#BFB49C] hover:border-[#C9A86A]/45 hover:text-[#EDE3CE]'
                        }`}
                      >
                        <span className="truncate">{sec.heading}</span>
                        <span className="font-mono text-[10px] text-[#C9A86A] shrink-0 tabular-nums">
                          p. {startPage + 1}
                        </span>
                      </button>
                    );
                  })}
                  {matchingSectionIndices && matchingSectionIndices.size === 0 && (
                    <p className="text-xs text-[#BFB49C]/70 py-4 text-center">
                      No matching chapters or passages found.
                    </p>
                  )}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Book Flip Controls + Page Scrubber */}
        <div className="px-3.5 sm:px-5 py-2.5 border-t border-[#C9A86A]/25 bg-[#091711] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={goPrev}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-30 transition-colors shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.3} />
            <span className="hidden sm:inline">Prev Page</span>
          </button>

          <div className="flex-1 flex flex-col items-center gap-1 max-w-md mx-auto">
            <input
              type="range"
              aria-label="Turn to page"
              min={0}
              max={Math.max(0, totalPages - 1)}
              step={pageStep}
              value={safePageIdx}
              onChange={(e) => jumpToPage(Number(e.target.value))}
              className="w-full accent-[#C9A86A] cursor-pointer h-1.5"
            />
            <p className="font-mono text-[10px] text-[#DFCA9B]/90 tabular-nums text-center truncate max-w-full">
              {isCodex
                ? `Codex Page ${safePageIdx + 1} of ${totalPages}${activeCodexPage ? ` · ${activeCodexPage.sectionHeading}` : ''}`
                : isTwoPageSpread && rightPage
                  ? `Pages ${safePageIdx + 1}–${safePageIdx + 2} of ${totalPages}${leftPage ? ` · ${leftPage.sectionHeading}` : ''}`
                  : `Page ${safePageIdx + 1} of ${totalPages}${leftPage ? ` · ${leftPage.sectionHeading}` : ''}`}
            </p>
          </div>

          <button
            type="button"
            disabled={!canGoNext}
            onClick={goNext}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#C9A86A]/35 text-[11px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:bg-[#11281E] disabled:opacity-30 transition-colors shrink-0"
          >
            <span className="hidden sm:inline">Next Page</span>
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.3} />
          </button>
        </div>
      </div>
    </div>
  );
}
