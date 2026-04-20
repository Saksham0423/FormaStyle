/**
 * Toast Notification System
 * 
 * WHY: Provides non-intrusive feedback for async operations (save success,
 * delete confirmation, errors). Uses a context + custom hook pattern so
 * any component can trigger a toast without prop drilling.
 * 
 * Auto-dismisses after a timeout with a smooth slide-down animation.
 */
import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

// ─── Toast Context ───
const ToastContext = createContext(null);

/**
 * Custom hook to trigger toast notifications.
 * WHY custom hook: Provides a clean API (addToast({ type, message }))
 * that any component can call without knowing the context internals.
 */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

/**
 * ToastProvider — Wraps the app and manages toast state.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  // WHY useCallback: addToast is passed to context value.
  // Without memoization, every consumer would re-render on any state change.
  const addToast = useCallback(({ type = 'info', message, duration = 4000 }) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);

    // Auto-dismiss after duration
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}

      {/* Toast container — fixed to bottom-right */}
      <div
        className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none"
        aria-live="polite"
        aria-label="Notifications"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// ─── Individual Toast Item ───
const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertCircle,
};

const colorMap = {
  success: 'border-emerald-500/30 text-emerald-400',
  error: 'border-red-500/30 text-red-400',
  info: 'border-blue-500/30 text-blue-400',
  warning: 'border-amber-500/30 text-amber-400',
};

function ToastItem({ toast, onDismiss }) {
  const Icon = iconMap[toast.type] || Info;

  return (
    <div
      className={`
        pointer-events-auto glass rounded-xl p-4
        flex items-start gap-3 animate-slide-up
        border ${colorMap[toast.type] || colorMap.info}
      `}
      role="alert"
    >
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
      <p className="text-sm text-surface-200 flex-1">{toast.message}</p>
      <button
        onClick={() => onDismiss(toast.id)}
        className="p-0.5 rounded text-surface-500 hover:text-surface-300 transition-colors"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
