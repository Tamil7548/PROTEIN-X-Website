import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Something went wrong while loading this view.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ProteinX ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F4F1] px-6 text-center text-[#0D0D0F]">
          <h1 className="font-display text-3xl font-bold">ProteinX ran into a hiccup.</h1>
          <p className="mt-3 max-w-md text-sm text-[#55555C]">
            Please reload the page to restore your shopping bag and order tracking.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 min-h-[44px] rounded-lg bg-[#0D0D0F] px-6 py-2.5 text-sm font-semibold text-[#C8FF2E] cursor-pointer"
          >
            Reload page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
