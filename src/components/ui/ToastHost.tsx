import { Check, Info, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function ToastHost() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed left-4 right-4 bottom-20 lg:left-auto lg:right-6 lg:bottom-6 lg:w-96 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-brand text-canvas shadow-lg border border-accent/30"
        >
          <span className="shrink-0 text-accent">
            {toast.tone === 'info' ? (
              <Info className="w-4 h-4" />
            ) : (
              <Check className="w-4 h-4" />
            )}
          </span>
          <p className="text-sm font-medium flex-1 leading-snug">{toast.text}</p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-canvas/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
