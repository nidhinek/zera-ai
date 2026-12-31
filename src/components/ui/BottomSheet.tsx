import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-ink/45 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full lg:max-w-lg max-h-[90vh] flex flex-col bg-canvas rounded-t-3xl lg:rounded-2xl border border-hairline shadow-xl overflow-hidden animate-[sheetIn_200ms_cubic-bezier(0.16,1,0.3,1)]">
        <div className="lg:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-hairline" aria-hidden="true" />
        </div>
        <div className="flex items-start justify-between gap-4 px-5 pt-3 pb-4 border-b border-hairline bg-white">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold text-ink leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-ink-muted mt-1 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-ink-muted hover:text-ink hover:bg-canvas-muted transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 pb-safe">{children}</div>
      </div>
    </div>
  );
}
