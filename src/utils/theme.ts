import { useCallback, useEffect, useState } from 'react';

export const THEME_STORAGE_KEY = 'didban_ui_theme_v1';
export type UiTheme = 'light' | 'dark';

const THEME_CHANGE_EVENT = 'didban:theme-change';

export function getStoredTheme(storage?: Pick<Storage, 'getItem'>): UiTheme {
  try {
    const target =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return 'light';
    return target.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function applyThemeToDocument(theme: UiTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = theme === 'dark' ? '#1d2a2e' : '#0c1c21';
  }
}

export function saveTheme(theme: UiTheme, storage?: Pick<Storage, 'setItem'>): void {
  try {
    const target =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    target?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function useTheme(): {
  theme: UiTheme;
  isDark: boolean;
  setTheme: (next: UiTheme) => void;
  toggleTheme: () => void;
} {
  const [theme, setThemeState] = useState<UiTheme>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return getStoredTheme();
  });

  useEffect(() => {
    const stored = getStoredTheme();
    applyThemeToDocument(stored);
    setThemeState(stored);

    const handleSync = (event: Event) => {
      const next = (event as CustomEvent<UiTheme>).detail;
      if (next === 'light' || next === 'dark') {
        setThemeState(next);
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) {
        const next: UiTheme = event.newValue === 'dark' ? 'dark' : 'light';
        applyThemeToDocument(next);
        setThemeState(next);
      }
    };

    window.addEventListener(THEME_CHANGE_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setTheme = useCallback((next: UiTheme) => {
    saveTheme(next);
    applyThemeToDocument(next);
    setThemeState(next);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent<UiTheme>(THEME_CHANGE_EVENT, { detail: next }));
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: UiTheme = prev === 'dark' ? 'light' : 'dark';
      saveTheme(next);
      applyThemeToDocument(next);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent<UiTheme>(THEME_CHANGE_EVENT, { detail: next }));
      }
      return next;
    });
  }, []);

  return {
    theme,
    isDark: theme === 'dark',
    setTheme,
    toggleTheme,
  };
}
