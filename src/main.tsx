import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Kept quiet in production UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-[100dvh] flex flex-col items-center justify-center bg-[#FBF7F3] px-6 text-center text-[#4A3F3D]"
        >
          <div className="max-w-sm w-full rounded-3xl bg-white border border-[#E8DDD4] p-8 shadow-sm space-y-4">
            <h1 className="font-serif-ar text-2xl font-bold text-[#3E5F80]">سجل سلوك إلكتروني</h1>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[48px] rounded-2xl bg-[#6B94BA] px-5 text-sm font-bold text-white hover:bg-[#567FA6]"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    // Clear any stale dev service worker that could intercept preview navigation
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
  } else {
    try {
      registerSW({ immediate: true });
    } catch {
      // Never block app boot if service worker registration fails
    }
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
}
