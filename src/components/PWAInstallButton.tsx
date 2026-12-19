import { useState } from 'react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { usePWAInstall } from '../usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'cover' | 'settings';
}

export function PWAInstallButton({ variant = 'cover' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);

  if (isInstalled) return null;

  const showButton = isInstallable || isIOS;
  if (!showButton && variant === 'cover') return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowIOSModal(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'cover'
            ? 'inline-flex items-center justify-center gap-2 min-h-[48px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-cream)] transition-colors whitespace-nowrap shrink-0'
            : 'flex w-full items-center justify-between min-h-[52px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-cream)] transition-colors'
        }
      >
        <span className="inline-flex items-center gap-2">
          {isIOS ? (
            <Share className="h-4 w-4 text-[var(--color-gold-deep)]" />
          ) : (
            <Download className="h-4 w-4 text-[var(--color-gold-deep)]" />
          )}
          <span>إضافة للشاشة الرئيسية</span>
        </span>
      </button>

      {showIOSModal ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#4A3F3D]/30 backdrop-blur-[2px] p-4 animate-fade-in no-print"
          onClick={() => setShowIOSModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[var(--color-surface)] border border-[var(--color-border-hairline)] p-6 shadow-xl animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-ar text-xl font-bold text-[var(--color-ink)]">
                إضافة للشاشة الرئيسية
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                aria-label="إغلاق"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-cream)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3 py-2.5 border-b border-[var(--color-border-soft)]">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-blush-soft)] text-[var(--color-blush-deep)]">
                  <Share className="h-5 w-5" />
                </div>
                <div className="text-sm font-semibold text-[var(--color-ink)]">
                  1. مشاركة (Safari)
                </div>
              </div>
              <div className="flex items-center gap-3 py-2.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-sage-soft)] text-[var(--color-sage-deep)]">
                  <PlusSquare className="h-5 w-5" />
                </div>
                <div className="text-sm font-semibold text-[var(--color-ink)]">
                  2. إضافة إلى الشاشة الرئيسية
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIOSModal(false)}
              className="mt-6 w-full min-h-[48px] rounded-2xl bg-[var(--color-sage)] text-sm font-semibold text-white hover:bg-[var(--color-sage-hover)] transition-colors"
            >
              تم
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
