'use client';

import { Snackbar } from '@mui/material';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { ToastAlert } from './styled';

type ToastSeverity = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  message: string;
  severity: ToastSeverity;
  key: number;
}

interface ToastContextValue {
  toast: (message: string, severity?: ToastSeverity) => void;
}

const ToastContext = createContext<ToastContextValue>({
  toast: () => {
    /* no-op default; replaced by SnackbarProvider */
  },
});

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}

export function SnackbarProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<Toast | null>(null);
  const [open, setOpen] = useState(false);

  const toast = useCallback((message: string, severity: ToastSeverity = 'info') => {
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
        <ToastAlert
          onClose={() => setOpen(false)}
          severity={current?.severity ?? 'info'}
          variant="filled"
        >
          {current?.message}
        </ToastAlert>
      </Snackbar>
    </ToastContext.Provider>
  );
}
