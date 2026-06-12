'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

type ToastSeverity = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  message: string;
  severity: ToastSeverity;
  key: number;
}

interface ToastContextValue {
  toast: (message: string, severity?: ToastSeverity) => void;
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });

/** App-wide transient feedback: `const { toast } = useToast(); toast('Saved', 'success')`. */
export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}

export function SnackbarProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<Toast | null>(null);
  const [open, setOpen] = useState(false);

  const toast = useCallback((message: string, severity: ToastSeverity = 'info') => {
    // key forces remount so back-to-back toasts restart the auto-hide timer
    setCurrent({ message, severity, key: Date.now() });
    setOpen(true);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Snackbar
        key={current?.key}
        open={open}
        autoHideDuration={4000}
        onClose={(_, reason) => {
          if (reason === 'clickaway') return;
          setOpen(false);
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setOpen(false)}
          severity={current?.severity ?? 'info'}
          variant="filled"
          sx={{ borderRadius: 3, fontWeight: 600, boxShadow: 3 }}
        >
          {current?.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}
