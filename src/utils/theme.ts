export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'zawaya_theme';

export function resolveInitialTheme(storedValue?: string | null): ThemeMode {
  return storedValue === 'light' ? 'light' : 'dark';
}

export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === 'light' ? 'dark' : 'light';
}

export function getThemeMetaColor(mode: ThemeMode): string {
  return mode === 'dark' ? '#0B0B0D' : '#FAFAFA';
}

export function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    return resolveInitialTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'dark';
  }
}

export function applyThemeToDocument(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', getThemeMetaColor(mode));
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Storage unavailable
  }
}
