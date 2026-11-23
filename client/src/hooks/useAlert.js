import { useState, useCallback, useRef, useEffect } from 'react';

export function useAlert() {
  const [alert, setAlert] = useState(null);
  const timerRef = useRef(null);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setAlert(null);
  }, []);

  const show = useCallback((type, message, autoDismiss = 0) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setAlert({ type, message, autoDismiss });

    if (autoDismiss > 0) {
      timerRef.current = setTimeout(() => {
        setAlert(null);
        timerRef.current = null;
      }, autoDismiss);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return {
    alert,
    show,
    clear,
    // Aliases for developer convenience
    showAlert: show,
    clearAlert: clear
  };
}

export default useAlert;
