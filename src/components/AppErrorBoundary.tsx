import { Component, type ErrorInfo, type ReactNode } from 'react';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo) {
    // Graceful UI recovery prevents white-screen crashes on unstable connections
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#070507] text-white flex items-center justify-center px-4 py-12"
        >
          <div className="glass-surface max-w-md w-full rounded-[28px] p-7 text-center space-y-4 border border-purple-400/30">
            <h1 className="text-xl font-extrabold text-white">
              خطا در بارگذاری صفحه
            </h1>
            <p className="text-sm text-white/75 leading-relaxed">
              در نمایش این بخش مشکلی پیش آمد. لطفاً اتصال اینترنت خود را بررسی کرده و صفحه را مجدداً بارگذاری کنید.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-purple-glow px-6 py-2.5 rounded-full text-sm font-semibold text-white cursor-pointer"
            >
              بارگذاری مجدد صفحه
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
