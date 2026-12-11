import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Feather, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';

export function NotebookEntryToast() {
  const {
    notebookEntryToast,
    dismissNotebookEntryToast,
    requestOpenNotebook,
  } = useArchive();

  return (
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed bottom-4 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 z-[70] flex justify-end"
    >
      <AnimatePresence>
        {notebookEntryToast && (
          <motion.div
            key={notebookEntryToast.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            className="pointer-events-auto w-full sm:w-[360px] bg-[#10241B] border border-[#C9A86A]/75 shadow-[0_18px_48px_rgba(0,0,0,0.65)] px-4 py-3 text-[#F2E4C4]"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 w-7 h-7 border border-[#C9A86A]/55 bg-[#08150F] flex items-center justify-center shrink-0">
                <Feather className="w-3.5 h-3.5 text-[#DFCA9B]" strokeWidth={1.4} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-serif text-sm font-semibold text-[#F2E4C4] leading-snug">
                  Entered in your notebook
                </p>
                <p className="text-[11px] text-[#DFCA9B]/85 truncate mt-0.5">
                  {notebookEntryToast.chapterLabel} · {notebookEntryToast.sourceLabel}
                </p>
                <p className="text-xs italic text-[#EDE3CE]/80 truncate mt-1">
                  “{notebookEntryToast.excerpt}”
                </p>

                <div className="mt-2.5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      dismissNotebookEntryToast();
                      requestOpenNotebook('field-notes');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#C9A86A] text-[#091711] text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-[#DFCA9B] transition-colors whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="w-3 h-3" strokeWidth={1.5} />
                    <span>Open Field Notes</span>
                  </button>
                  <button
                    type="button"
                    onClick={dismissNotebookEntryToast}
                    className="text-[11px] uppercase tracking-[0.12em] text-[#BFB49C] hover:text-[#F2E4C4] transition-colors whitespace-nowrap shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={dismissNotebookEntryToast}
                aria-label="Close notebook entry notice"
                className="p-1 text-[#BFB49C]/80 hover:text-[#F2E4C4] transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
