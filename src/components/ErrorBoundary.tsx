import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kesalahan yang tidak terduga.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Unhandled React render error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      const isExamPage =
        typeof window !== 'undefined' &&
        window.location.pathname.toLowerCase().includes('ujian.html');

      return (
        <main
          role="alert"
          className="min-h-screen bg-[#FAF8F4] text-[#0F172A] flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full bg-white border border-[#FECACA] rounded-xl p-6 text-center space-y-4 shadow-xs">
            <div className="w-11 h-11 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-display text-lg font-semibold text-[#0F172A]">
              Terjadi Kesalahan Tampilan
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {isExamPage
                ? 'Halaman ujian mengalami gangguan tak terduga. Data jawaban yang sedang dikerjakan tetap aman di draf lokal perangkat Anda.'
                : 'Halaman mengalami gangguan tak terduga. Silakan muat ulang halaman atau kembali ke halaman utama.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] px-4 py-2.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
              >
                Muat Ulang Halaman
              </button>
              <button
                type="button"
                onClick={() => window.location.assign('/')}
                className="min-h-[44px] px-4 py-2.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
              >
                Ke Halaman Utama
              </button>
            </div>
            {this.state.message && (
              <details className="text-left rounded-lg border border-[#D6D3CD] bg-[#F4F0EA] px-3.5 py-2.5 text-xs text-[#475569]">
                <summary className="cursor-pointer font-semibold text-[#0F172A] select-none">
                  Rincian teknis kesalahan
                </summary>
                <p className="mt-2 font-mono text-[11px] leading-relaxed break-words text-[#475569]">
                  {this.state.message}
                </p>
              </details>
            )}
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
