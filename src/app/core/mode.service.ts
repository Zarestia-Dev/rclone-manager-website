import { PLATFORM_ID, Service, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { readStorage, writeStorage } from './storage';

export type AppMode = 'desktop' | 'server';

const MODE_STORAGE_KEY = 'appMode';
const MODES: readonly AppMode[] = ['desktop', 'server'];

@Service()
export class ModeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly currentMode = signal<AppMode>(this.readInitialMode());

  readonly modeLabel = computed(() => (this.currentMode() === 'desktop' ? 'Desktop' : 'Server'));
  readonly modeIcon = computed(() => (this.currentMode() === 'desktop' ? 'monitor' : 'dns'));

  constructor() {
    if (!this.isBrowser) return;

    effect(() => {
      const mode = this.currentMode();
      writeStorage(MODE_STORAGE_KEY, mode);
      document.body.classList.toggle('mode-server', mode === 'server');
    });
  }

  toggleMode(): void {
    this.currentMode.update((mode) => (mode === 'desktop' ? 'server' : 'desktop'));
  }

  setMode(mode: AppMode): void {
    this.currentMode.set(mode);
  }

  private readInitialMode(): AppMode {
    const stored = readStorage(MODE_STORAGE_KEY);
    return MODES.find((mode) => mode === stored) ?? 'desktop';
  }
}
