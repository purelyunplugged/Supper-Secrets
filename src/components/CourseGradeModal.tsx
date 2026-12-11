import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, ImagePlus, Trash2, Utensils, X } from 'lucide-react';

export const VALID_COURSE_GRADE_WORDS = [
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
] as const;

export function normalizeCourseGradeWord(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase();
  if ((VALID_COURSE_GRADE_WORDS as readonly string[]).includes(cleaned)) {
    return cleaned;
  }
  return null;
}

export function formatCourseGradeDisplay(word: string): string {
  const normalized = normalizeCourseGradeWord(word);
  if (!normalized) return '';
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

async function compressPhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the uploaded image.'));
      img.onload = () => {
        const maxWidth = 480;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.62);
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

interface CourseGradeModalProps {
  isOpen: boolean;
  courseTitle: string;
  courseSubtitle: string;
  description: string;
  confirmLabel?: string;
  skipLabel?: string;
  onSkip?: () => void;
  onConfirm: (gradeWord: string, photoDataUrl: string) => void;
  onCancel: () => void;
}

export function CourseGradeModal({
  isOpen,
  courseTitle,
  courseSubtitle,
  description,
  confirmLabel = 'Submit Grade, Photo & Check Off Course',
  skipLabel = 'Skip Course',
  onSkip,
  onConfirm,
  onCancel,
}: CourseGradeModalProps) {
  const [gradeInput, setGradeInput] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setGradeInput('');
      setPhotoDataUrl('');
      setProcessingPhoto(false);
      setErrorMsg('');
    }
  }, [isOpen]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingPhoto(true);
    setErrorMsg('');
    try {
      const compressed = await compressPhotoFile(file);
      setPhotoDataUrl(compressed);
    } catch {
      setErrorMsg('Unable to process that photo. Please try another photograph.');
    } finally {
      setProcessingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = gradeInput.trim();
    if (!trimmed) {
      setErrorMsg('Please write out your grade in full words from one to ten.');
      return;
    }
    if (/^\d+$/.test(trimmed)) {
      setErrorMsg(
        'Digits are not accepted by the Archive — please write out the whole word (for example: one, seven, or ten).'
      );
      return;
    }
    const valid = normalizeCourseGradeWord(trimmed);
    if (!valid) {
      setErrorMsg(
        'Enter a single whole number word between one and ten (one, two, three, four, five, six, seven, eight, nine, or ten).'
      );
      return;
    }
    if (!photoDataUrl) {
      setErrorMsg(
        'Please attach a photograph of your dish or dinner table before checking off this course.'
      );
      return;
    }
    onConfirm(valid, photoDataUrl);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-grade-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25 }}
            className="archival-folio w-full max-w-md p-5 sm:p-8 relative my-auto max-h-[92dvh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onCancel}
              aria-label="Close"
              className="absolute top-4 right-4 p-1.5 text-[#BFB49C] hover:text-[#DFCA9B] transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={1.25} />
            </button>

            <div className="flex items-center gap-2 text-[#C9A86A] text-[11px] tracking-[0.22em] uppercase mb-2">
              <Utensils className="w-4 h-4" strokeWidth={1.25} />
              <span>{courseSubtitle}</span>
            </div>

            <h3
              id="course-grade-modal-title"
              className="text-2xl font-display font-semibold text-[#F2E4C4] mb-2"
            >
              {courseTitle}
            </h3>

            <p className="text-sm leading-relaxed text-[#EDE3CE]/85 mb-5">{description}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="course-grade-word-input"
                  className="block text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5"
                >
                  1. Course Grade (Whole Word: One to Ten)
                </label>
                <input
                  id="course-grade-word-input"
                  type="text"
                  value={gradeInput}
                  onChange={(e) => {
                    setGradeInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  autoComplete="off"
                  autoFocus
                  placeholder="e.g. eight"
                  className="w-full bg-[#07130E] border border-[#C9A86A]/45 px-3.5 py-2.5 text-sm text-[#F2E4C4] placeholder:text-[#BFB49C]/45 focus:outline-none focus:border-[#C9A86A]"
                />
                <p className="mt-1.5 text-[11px] text-[#BFB49C]/80">
                  Write out the full English word from <span className="text-[#DFCA9B]">one</span>{' '}
                  to <span className="text-[#DFCA9B]">ten</span> (not digits).
                </p>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] mb-1.5">
                  2. Photograph of the Food or Table (Required)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                  id="course-photo-upload-input"
                />

                {!photoDataUrl ? (
                  <button
                    type="button"
                    disabled={processingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border border-dashed border-[#C9A86A]/45 bg-[#07130E]/90 hover:border-[#C9A86A] hover:bg-[#0D2118] transition-colors p-4 flex flex-col items-center justify-center gap-2 text-center"
                  >
                    <div className="flex items-center gap-2 text-[#DFCA9B] text-xs uppercase tracking-[0.15em]">
                      <Camera className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.3} />
                      <span>
                        {processingPhoto ? 'Preparing Photograph…' : 'Take or Upload Course Photo'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#BFB49C]/75">
                      Capture your plate or the table setting so the Host can preserve the evening.
                    </p>
                  </button>
                ) : (
                  <div className="border border-[#C9A86A]/45 bg-[#07130E] p-2.5 space-y-2">
                    <div className="relative overflow-hidden bg-black/40 border border-[#C9A86A]/20">
                      <img
                        src={photoDataUrl}
                        alt="Course table photograph preview"
                        className="w-full max-h-44 object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#C9A86A]/35 text-[10px] uppercase tracking-[0.14em] text-[#DFCA9B] hover:border-[#C9A86A]"
                      >
                        <ImagePlus className="w-3.5 h-3.5" strokeWidth={1.3} />
                        <span>Replace Photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhotoDataUrl('')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#8B1E24]/50 text-[10px] uppercase tracking-[0.14em] text-red-200 hover:bg-[#8B1E24]/25"
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={1.3} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {errorMsg && <p className="text-xs text-red-300 leading-snug">{errorMsg}</p>}

              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 sm:gap-3 pt-2">
                {onSkip && (
                  <button
                    type="button"
                    onClick={onSkip}
                    className="w-full sm:w-auto sm:mr-auto min-h-[42px] px-4 py-2 text-xs uppercase tracking-[0.15em] text-[#DFCA9B] border border-[#C9A86A]/35 hover:bg-[#11281E] transition-colors"
                  >
                    {skipLabel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onCancel}
                  className="w-full sm:w-auto min-h-[42px] px-4 py-2 text-xs uppercase tracking-[0.15em] text-[#BFB49C] border border-[#C9A86A]/25 hover:border-[#C9A86A]/55 hover:text-[#F2E4C4] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processingPhoto}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-xs uppercase tracking-[0.16em] font-semibold bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B] disabled:opacity-50 transition-colors"
                >
                  {confirmLabel}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
