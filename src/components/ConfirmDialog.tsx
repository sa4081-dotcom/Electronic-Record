import { useEffect } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'إلغاء',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A3F3D]/30 backdrop-blur-[2px] p-4 animate-fade-in no-print"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-[var(--color-surface)] border border-[var(--color-border-hairline)] p-6 shadow-xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-serif-ar text-xl font-bold text-[var(--color-ink)]">{title}</h3>
        {message ? (
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)] leading-relaxed">{message}</p>
        ) : null}
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 min-h-[48px] rounded-2xl px-4 text-sm font-semibold text-white transition-colors whitespace-nowrap ${
              destructive
                ? 'bg-[var(--color-peach)] hover:bg-[var(--color-peach-hover)]'
                : 'bg-[var(--color-sage)] hover:bg-[var(--color-sage-hover)]'
            }`}
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[48px] rounded-2xl bg-[var(--color-surface-cream)] px-4 text-sm font-semibold text-[var(--color-ink-secondary)] hover:bg-[var(--color-beige)] transition-colors whitespace-nowrap"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
