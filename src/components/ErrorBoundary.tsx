import React from 'react';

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
      return (
        <div className="min-h-screen bg-[#FAF8F4] text-[#0F172A] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-[#FECACA] rounded-xl p-6 text-center space-y-4 shadow-xs">
            <h1 className="font-display text-lg font-semibold text-[#0F172A]">Terjadi Kesalahan Tampilan</h1>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Halaman mengalami gangguan tak terduga. Data ujian yang sedang dikerjakan tetap aman di
              draf lokal perangkat Anda.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
              >
                Muat Ulang Halaman
              </button>
              <button
                type="button"
                onClick={() => window.location.assign('/')}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
              >
                Ke Halaman Utama
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
