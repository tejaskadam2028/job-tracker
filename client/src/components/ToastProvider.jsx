import { createContext, useCallback, useContext, useState } from 'react';
import { CheckIcon, CrossIcon, WarnIcon } from './icons.jsx';

const ToastContext = createContext(() => {});

const KIND = {
  success: { icon: <CheckIcon />, cls: 'success' },
  error: { icon: <WarnIcon />, cls: 'error' },
};

/** useToast() -> show(message, 'success' | 'error'). Toasts auto-dismiss. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, kind = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${KIND[t.kind].cls}`} role="status">
            <span className="toast-icon">{KIND[t.kind].icon}</span>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
