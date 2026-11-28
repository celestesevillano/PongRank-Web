import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';

type ToastKind = 'success' | 'error' | 'info';
type Toast = { id: number; kind: ToastKind; message: string; leaving: boolean };

type ToastContextValue = { show: (message: string, kind?: ToastKind) => void };

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

/* Cada aviso lleva su color en una barra lateral, no en todo el texto:
   el mensaje se lee igual de bien en los tres casos. */
const KIND_STYLES: Record<ToastKind, string> = {
  success: 'border-line before:bg-win',
  error: 'border-line before:bg-loss',
  info: 'border-line before:bg-accent',
};

export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  /* El aviso sale antes de desaparecer: se marca como saliente 300 ms
     antes de quitarlo del arbol, que es lo que dura su animacion de
     salida. Sin esto el nodo se va de golpe y no hay nada que animar. */
  const show = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, kind, message, leaving: false }]);
    setTimeout(
      () =>
        setToasts((current) =>
          current.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast)),
        ),
      3700,
    );
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4000);
  }, []);

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.kind === 'error' ? 'alert' : undefined}
            className={`relative overflow-hidden rounded-lg border bg-card py-3 pr-4 pl-4 text-[14px] font-medium text-ink shadow-overlay before:absolute before:inset-y-0 before:left-0 before:w-[3px] ${
              toast.leaving ? 'toast-out' : 'toast-in'
            } ${KIND_STYLES[toast.kind]}`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de un ToastProvider');
  return ctx;
}
