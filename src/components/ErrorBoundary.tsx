import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Error inesperado en la aplicación.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught error:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#0B0714] text-purple-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-[#160D2B] border border-red-400/35 p-6 space-y-4 shadow-2xl">
          <div className="flex items-center gap-3 text-red-200">
            <AlertTriangle className="w-6 h-6 text-red-400 shrink-0" aria-hidden="true" />
            <h1 className="font-display text-lg font-semibold">
              Ocurrió un problema temporal
            </h1>
          </div>
          <p className="text-sm text-purple-200/85 leading-relaxed">
            Tu progreso guardado localmente está protegido. Puedes recargar la aplicación para continuar.
          </p>
          <p className="text-xs font-mono-tabular text-red-200/80 bg-black/30 rounded-xl p-3 break-words max-h-28 overflow-y-auto">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-semibold"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Recargar aplicación</span>
          </button>
        </div>
      </div>
    );
  }
}
