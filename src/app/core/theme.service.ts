import { DestroyRef, PLATFORM_ID, Service, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  THEME_STORAGE_KEY,
  Theme,
  applyThemeClass,
  readStoredTheme,
  resolveTheme,
} from './theme';
import { writeStorage } from './storage';

@Service()
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly currentTheme = signal<Theme>(readStoredTheme() ?? 'system');

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;

    effect(() => {
      const theme = this.currentTheme();
      writeStorage(THEME_STORAGE_KEY, theme);
      applyThemeClass(resolveTheme(theme));
    });

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = (event: MediaQueryListEvent): void => {
      if (this.currentTheme() === 'system') {
        applyThemeClass(event.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', onSystemChange);
    this.destroyRef.onDestroy(() => mediaQuery.removeEventListener('change', onSystemChange));
  }

  setTheme(theme: Theme): void {
    this.currentTheme.set(theme);
  }
}
