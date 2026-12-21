import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ARZO ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] px-6 py-16">
          <div className="max-w-md w-full bg-white border border-[#E5E9F0] p-8 text-center">
            <p className="font-display text-2xl font-extrabold tracking-[0.2em] text-[#080808]">
              ARZO
            </p>
            <h1 className="mt-4 text-lg font-semibold text-[#080808]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#4B5563]">
              We hit an unexpected issue loading this view. Please refresh to continue shopping.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-6 py-3 bg-[#173B63] text-white text-sm font-medium hover:bg-[#285681] transition-colors cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
