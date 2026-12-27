import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export interface SuccessToastProps {
  title?: string;
  message: string | null;
  onClose: () => void;
  durationMs?: number;
}

/**
 * Notifikasi toast mengambang untuk umpan balik aksi yang berhasil (mis. reset soal).
 * Kontainer aria-live tetap ter-mount agar screen reader selalu mengumumkan pesan baru.
 */
export const SuccessToast: React.FC<SuccessToastProps> = ({
  title = 'Berhasil',
  message,
  onClose,
  durationMs = 5500,
}) => {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [isPaused, setIsPaused] = useState(false);
  const remainingRef = useRef(durationMs);
  const startedAtRef = useRef<number | null>(null);

  useEffect(() => {
    remainingRef.current = durationMs;
    setIsPaused(false);
  }, [message, durationMs]);

  useEffect(() => {
    if (!message || isPaused) return;
    startedAtRef.current = Date.now();
    const timer = window.setTimeout(() => {
      onCloseRef.current();
    }, Math.max(0, remainingRef.current));

    return () => {
      window.clearTimeout(timer);
      if (startedAtRef.current !== null) {
        const elapsed = Date.now() - startedAtRef.current;
        remainingRef.current = Math.max(0, remainingRef.current - elapsed);
        startedAtRef.current = null;
      }
    };
  }, [message, isPaused, durationMs]);

  useEffect(() => {
    if (!message) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [message]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-[60] max-w-sm w-[calc(100%-2rem)] pointer-events-none"
    >
      {message && (
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsPaused(false);
            }
          }}
          className="pointer-events-auto bg-[#065F46] text-white rounded-xl shadow-lg border border-[#064E3B] px-4 py-3 flex items-start gap-3"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#A7F3D0]" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold">{title}</div>
            <p className="text-xs text-[#ECFDF5] mt-0.5 leading-relaxed">{message}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup notifikasi"
            className="min-w-[44px] min-h-[44px] -mr-2 -my-2 flex items-center justify-center rounded-lg text-[#A7F3D0] hover:text-white hover:bg-[#064E3B] shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
