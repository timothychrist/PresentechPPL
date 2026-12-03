import { createContext, useCallback, useContext, useRef, useState } from 'react';

// Padanan showAppMessage() / SnackBar floating.
const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const show = useCallback((message) => {
    clearTimeout(timer.current);
    setToast({ message, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <div key={toast.key} className="toast" role="status">
          {toast.message}
        </div>
      )}
    </ToastContext.Provider>
  );
}
