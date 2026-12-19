import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error caught by ErrorBoundary:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#0C0C0C] text-[#D7E2EA] flex flex-col items-center justify-center p-6 text-center gap-4">
          <h1 className="hero-heading font-black uppercase text-3xl sm:text-4xl tracking-tight">
            Something went wrong
          </h1>
          <p className="text-sm sm:text-base text-[#D7E2EA]/70 max-w-md leading-relaxed">
            An unexpected error occurred while displaying this page. Reloading usually resolves it.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="cursor-pointer mt-2 rounded-full border-2 border-[#D7E2EA] px-6 py-2.5 text-xs font-medium uppercase tracking-widest text-[#D7E2EA] hover:bg-[#D7E2EA]/10 transition-colors"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
