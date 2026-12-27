import React, { useEffect, useRef, useState } from 'react';
import { X, KeyRound, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  accountTitle: string;
  accountSubtitle: string;
  minLength?: number;
  onChangePassword: (oldPassword: string, newPassword: string) => Promise<string | null>;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  accountTitle,
  accountSubtitle,
  minLength = 4,
  onChangePassword,
}) => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);
  const busyRef = useRef(busy);
  onCloseRef.current = onClose;
  busyRef.current = busy;

  useEffect(() => {
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswords(false);
    setError(null);
    setSuccess(false);
    setBusy(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstInputRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!busyRef.current) onCloseRef.current();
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
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!oldPassword) {
      setError('Masukkan password saat ini.');
      return;
    }
    if (newPassword.length < minLength) {
      setError(`Password baru minimal ${minLength} karakter.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password baru tidak cocok.');
      return;
    }

    setBusy(true);
    const err = await onChangePassword(oldPassword, newPassword);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }

    setSuccess(true);
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-[#D6D3CD] rounded-xl w-full max-w-md max-h-[90dvh] overflow-y-auto shadow-xl outline-none"
      >
        <div className="px-5 py-4 border-b border-[#D6D3CD] bg-[#F4F0EA] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <h2 id="account-modal-title" className="font-display text-base font-semibold text-[#0F172A] truncate">
              Ganti Password Akun
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (!busy) onClose();
            }}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#475569] hover:text-[#0F172A] hover:bg-white disabled:opacity-50 rounded-lg transition-colors shrink-0"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div className="p-3 rounded-lg bg-[#FAF8F4] border border-[#D6D3CD]">
            <div className="text-xs font-semibold text-[#0F172A]">{accountTitle}</div>
            <div className="text-[11px] text-[#475569] mt-0.5">{accountSubtitle}</div>
          </div>

          <div>
            <label
              htmlFor="account-old-password"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Password Saat Ini
            </label>
            <input
              ref={firstInputRef}
              id="account-old-password"
              type={showPasswords ? 'text' : 'password'}
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="Masukkan password lama..."
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus:border-[#065F46] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="account-new-password"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Password Baru
            </label>
            <input
              id="account-new-password"
              type={showPasswords ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              placeholder={`Minimal ${minLength} karakter...`}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus:border-[#065F46] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="account-confirm-password"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Ulangi Password Baru
            </label>
            <input
              id="account-confirm-password"
              type={showPasswords ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="Ketik ulang password baru..."
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus:border-[#065F46] transition-colors"
            />
          </div>

          <button
            type="button"
            aria-pressed={showPasswords}
            onClick={() => setShowPasswords((v) => !v)}
            className="min-h-[40px] px-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] rounded-lg transition-colors"
          >
            {showPasswords ? (
              <>
                <EyeOff className="w-4 h-4" /> Sembunyikan password
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" /> Tampilkan password
              </>
            )}
          </button>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#065F46] flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Password berhasil diperbarui!</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (!busy) onClose();
              }}
              className="min-h-[44px] px-4 py-2.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] disabled:opacity-50 rounded-lg transition-colors"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] px-4 py-2.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors"
            >
              {busy ? 'Menyimpan...' : 'Simpan Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
