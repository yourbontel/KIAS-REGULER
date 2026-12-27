import React, { useEffect, useRef } from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';

export interface ResetConfirmModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  targetLabel: string;
  detailText: string;
  warningText: string;
  confirmLabel?: string;
  confirmDisabled?: boolean;
  loading?: boolean;
  error?: string | null;
  children?: React.ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Modal konfirmasi reset pengerjaan soal untuk Superadmin sebelum data riwayat dihapus.
 */
export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  title,
  subtitle = 'Konfirmasi sebelum mereset pengerjaan soal siswa',
  targetLabel,
  detailText,
  warningText,
  confirmLabel = 'Ya, Reset Soal',
  confirmDisabled = false,
  loading = false,
  error = null,
  children,
  onCancel,
  onConfirm,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCancelRef = useRef(onCancel);
  const loadingRef = useRef(loading);
  onCancelRef.current = onCancel;
  loadingRef.current = loading;

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loadingRef.current) {
        onCancelRef.current();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={() => {
        if (!loading) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-confirm-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white border border-[#D6D3CD] rounded-xl shadow-xl text-left outline-none"
      >
        <div className="px-5 py-4 border-b border-[#D6D3CD] flex items-center justify-between gap-3 bg-[#FEF2F2]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="reset-confirm-modal-title"
                className="font-display text-sm sm:text-base font-semibold text-[#0F172A]"
              >
                {title}
              </h2>
              <p className="text-[11px] text-[#475569]">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Tutup popup konfirmasi reset"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#FECACA]/40 disabled:opacity-50 shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] space-y-1">
            <div className="text-[11px] font-semibold text-[#991B1B]">
              Target Reset
            </div>
            <div className="text-sm font-semibold text-[#0F172A]">{targetLabel}</div>
            <div className="text-xs text-[#475569]">{detailText}</div>
          </div>

          {children}

          <div className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5 leading-relaxed">
            <strong>Perhatian:</strong> {warningText}
          </div>

          {error && (
            <div
              role="alert"
              className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#991B1B]/40 rounded-lg px-3.5 py-2.5"
            >
              {error}
            </div>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 min-h-[44px] py-2.5 px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors disabled:opacity-50"
            >
              Tidak, Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading || confirmDisabled}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-semibold text-white bg-[#991B1B] hover:bg-[#7F1D1D] disabled:opacity-50 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {loading ? 'Mereset...' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
