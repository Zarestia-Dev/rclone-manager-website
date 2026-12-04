import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';
import { initializeTheme, resolveTheme } from './theme';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    TestBed.configureTestingModule({});
  });

  it('defaults to the system theme and persists it', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.currentTheme()).toBe('system');

    TestBed.tick();

    expect(localStorage.getItem('theme')).toBe('system');
    expect(document.documentElement.classList.contains('light')).toBe(true);
  });

  it('applies and persists an explicit theme', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('dark');
    TestBed.tick();

    expect(service.currentTheme()).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('light')).toBe(false);
  });

  it('reads a previously stored theme', () => {
    localStorage.setItem('theme', 'dark');

    expect(TestBed.inject(ThemeService).currentTheme()).toBe('dark');
  });
});

describe('initializeTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  it('applies an explicitly stored theme before bootstrap', () => {
    localStorage.setItem('theme', 'dark');

    initializeTheme();

    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('falls back to the system theme', () => {
    initializeTheme();

    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(resolveTheme('system')).toBe('light');
  });
});
