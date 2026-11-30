'use client';

import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark';

type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const themeListeners = new Set<() => void>();

function notifyThemeListeners() {
  themeListeners.forEach(listener => listener());
}

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === 'theme') {
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    themeListeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function getClientTheme(): Theme {
  try {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
  if (document.documentElement.classList.contains('dark')) return 'dark';
  if (document.documentElement.classList.contains('light')) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getServerTheme(): Theme {
  return 'light';
}

function syncDomTheme(theme: Theme) {
  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(theme);
}

function applyTheme(next: Theme) {
  syncDomTheme(next);
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
  notifyThemeListeners();
}

export const ThemeProvider: React.FC<{ children: React.ReactNode; locale?: string }> = ({ children, locale }) => {
  const theme = useSyncExternalStore(subscribeTheme, getClientTheme, getServerTheme);

  // Keep <html> class synchronized on mount, theme changes, and [locale]
  // root layout transitions where Next.js may reset <html> attributes.
  useIsomorphicLayoutEffect(() => {
    syncDomTheme(theme);
  }, [theme, locale]);

  const toggleTheme = useCallback(() => {
    const current = getClientTheme();
    applyTheme(current === 'light' ? 'dark' : 'light');
  }, []);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
