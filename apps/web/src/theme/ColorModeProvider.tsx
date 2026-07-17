'use client';

import { CssBaseline, ThemeProvider } from '@mui/material';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { createAppTheme, type ThemeMode } from './theme';

export const THEME_STORAGE_KEY = 'medboard-theme';

interface ColorModeContextValue {
  mode: ThemeMode;
  toggleMode: () => void;
  setMode: (mode: ThemeMode) => void;
}

const ColorModeContext = createContext<ColorModeContextValue | null>(null);

export function useColorMode(): ColorModeContextValue {
  const ctx = useContext(ColorModeContext);
  if (!ctx) throw new Error('useColorMode must be used within ColorModeProvider');
  return ctx;
}

function readInitialMode(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'dark' || attr === 'light') return attr;
  }
  return 'light';
}

export function ColorModeProvider({ children }: { children: React.ReactNode }) {
  // The pre-hydration script (see layout.tsx) has already stamped
  // documentElement.dataset.theme, so reading it keeps SSR and client in sync.
  const [mode, setModeState] = useState<ThemeMode>('light');

  useEffect(() => {
    setModeState(readInitialMode());
  }, []);

  const persist = useCallback((next: ThemeMode) => {
    setModeState(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
    } catch {
      // Storage unavailable — the toggle still works for the session.
    }
  }, []);

  const value = useMemo<ColorModeContextValue>(
    () => ({
      mode,
      setMode: persist,
      toggleMode: () => persist(mode === 'dark' ? 'light' : 'dark'),
    }),
    [mode, persist],
  );

  const theme = useMemo(() => createAppTheme(mode), [mode]);

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

/**
 * Runs before hydration to stamp the stored (or system) theme on <html>, so the
 * first paint already matches the user's choice — no light→dark flash.
 */
export const themeInitScript = `(function(){try{var m=localStorage.getItem('${THEME_STORAGE_KEY}');if(m!=='dark'&&m!=='light'){m=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.dataset.theme=m;document.documentElement.style.colorScheme=m;}catch(e){}})();`;
