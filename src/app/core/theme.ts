import { readStorage } from './storage';

export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

const THEMES: readonly Theme[] = ['light', 'dark', 'system'];

export function readStoredTheme(): Theme | null {
  const stored = readStorage(THEME_STORAGE_KEY);
  return THEMES.find((theme) => theme === stored) ?? null;
}

export function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return theme;
}

export function applyThemeClass(theme: ResolvedTheme): void {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
}

/**
 * Applies the persisted (or system) theme before Angular bootstraps so the
 * first paint uses the correct palette. ThemeService takes over afterwards and
 * reacts to runtime changes.
 */
export function initializeTheme(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const stored = readStoredTheme() ?? 'system';
  applyThemeClass(resolveTheme(stored));
}
