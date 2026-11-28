import React from 'react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between rounded-xl border p-4 shadow-lg backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-bottom-5 ${isSuccess
                ? 'border-emerald-500/30 bg-emerald-50/90 text-emerald-900 dark:bg-emerald-950/90 dark:text-emerald-200'
                : isError
                  ? 'border-rose-500/30 bg-rose-50/90 text-rose-900 dark:bg-rose-950/90 dark:text-rose-200'
                  : 'border-slate-200 bg-white/90 text-slate-900 dark:border-slate-800 dark:bg-slate-900/90 dark:text-white'
              }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-xs opacity-60 hover:opacity-150 transition"
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
};