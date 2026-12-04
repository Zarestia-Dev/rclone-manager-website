import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ModeService } from './mode.service';

describe('ModeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.classList.remove('mode-server');
    TestBed.configureTestingModule({});
  });

  it('defaults to desktop mode', () => {
    expect(TestBed.inject(ModeService).currentMode()).toBe('desktop');
  });

  it('toggles between desktop and server and reflects it on the body', () => {
    const service = TestBed.inject(ModeService);

    service.toggleMode();
    TestBed.tick();

    expect(service.currentMode()).toBe('server');
    expect(service.modeLabel()).toBe('Server');
    expect(service.modeIcon()).toBe('dns');
    expect(document.body.classList.contains('mode-server')).toBe(true);
    expect(localStorage.getItem('appMode')).toBe('server');

    service.toggleMode();
    TestBed.tick();

    expect(service.currentMode()).toBe('desktop');
    expect(document.body.classList.contains('mode-server')).toBe(false);
  });

  it('restores a stored mode', () => {
    localStorage.setItem('appMode', 'server');

    expect(TestBed.inject(ModeService).currentMode()).toBe('server');
  });

  it('ignores invalid stored modes', () => {
    localStorage.setItem('appMode', 'tablet');

    expect(TestBed.inject(ModeService).currentMode()).toBe('desktop');
  });
});
