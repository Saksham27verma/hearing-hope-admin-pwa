'use client';

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import type { AppColorMode } from './theme';
import { createAppTheme } from './theme';

/**
 * Appearance follows the system setting only (HIG › Dark Mode: "Avoid offering
 * an app-specific appearance setting"). Increase Contrast is honoured through
 * `prefers-contrast: more`.
 */

/** Earlier builds stored a manual light/dark choice under this key. */
const LEGACY_COLOR_MODE_STORAGE_KEY = 'hope-admin-color-mode';

type AdminThemeContextValue = {
  mode: AppColorMode;
  highContrast: boolean;
};

const AdminThemeContext = createContext<AdminThemeContextValue | null>(null);

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useLayoutEffect(() => {
    setMatches(window.matchMedia(query).matches);
  }, [query]);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export function AdminThemeProvider({ children }: { children: React.ReactNode }) {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const highContrast = useMediaQuery('(prefers-contrast: more)');
  const mode: AppColorMode = prefersDark ? 'dark' : 'light';

  // Global baseline styles are mounted client-side only: server-rendered global
  // rules can't know the system appearance and would otherwise outrank the
  // client ones. globals.css paints the canvas per appearance until then.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    localStorage.removeItem(LEGACY_COLOR_MODE_STORAGE_KEY);
  }, []);

  useEffect(() => {
    document.documentElement.style.colorScheme = mode;
  }, [mode]);

  const value = useMemo(() => ({ mode, highContrast }), [mode, highContrast]);
  const muiTheme = useMemo(() => createAppTheme(mode, highContrast), [mode, highContrast]);

  return (
    <AdminThemeContext.Provider value={value}>
      <MuiThemeProvider theme={muiTheme}>
        {mounted && <CssBaseline />}
        {children}
      </MuiThemeProvider>
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme(): AdminThemeContextValue {
  const ctx = useContext(AdminThemeContext);
  if (!ctx) {
    throw new Error('useAdminTheme must be used within AdminThemeProvider');
  }
  return ctx;
}
