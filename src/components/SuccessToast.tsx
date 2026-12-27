import React, { useEffect, useRef } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export interface SuccessToastProps {
  title?: string;
  message: string | null;
  onClose: () => void;
  durationMs?: number;
}

/**
 * Notifikasi toast mengambang untuk umpan balik aksi yang berhasil (mis. reset soal).
 */
export const SuccessToast: React.FC<SuccessToastProps> = ({
  title = 'Berhasil',
  message,
  onClose,
  durationMs = 5500,
}) => {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => onCloseRef.current(), durationMs);
    return () => window.clearTimeout(timer);
  }, [message, durationMs]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] bg-[#065F46] text-white rounded-xl shadow-lg border border-[#064E3B] px-4 py-3 flex items-start gap-3"
    >
      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#A7F3D0]" />
      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold">{title}</div>
        <p className="text-xs text-emerald-50 mt-0.5 leading-relaxed">{message}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="min-w-[40px] min-h-[40px] -mr-2 -my-1.5 flex items-center justify-center rounded-lg text-[#A7F3D0] hover:text-white hover:bg-[#064E3B] shrink-0 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
