import { describe, expect, it, beforeEach } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Navbar } from './navbar';
import { ViewportService } from '../../core/viewport.service';

describe('Navbar', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter([]),
        {
          provide: ViewportService,
          useValue: { isMobile: signal(false), isWide: signal(false) },
        },
      ],
    }).compileComponents();
  });

  async function render() {
    const fixture = TestBed.createComponent(Navbar);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('renders the brand and all navigation links', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.logo-text')?.textContent).toContain('RClone Manager');
    expect(element.querySelectorAll('.nav-links a[mat-button]')).toHaveLength(5);
    expect(element.textContent).toContain('Downloads');
  });

  it('opens and closes the mobile menu', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;
    const toggle = element.querySelector<HTMLButtonElement>('.mobile-menu-btn');

    toggle?.click();
    fixture.detectChanges();
    expect(element.querySelector('.nav-links')?.classList.contains('open')).toBe(true);

    toggle?.click();
    fixture.detectChanges();
    expect(element.querySelector('.nav-links')?.classList.contains('open')).toBe(false);
  });

  it('toggles desktop/server mode', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('.mode-toggle')?.click();
    fixture.detectChanges();

    expect(element.querySelector('.toggle-label')?.textContent?.trim()).toBe('Server');
    expect(document.body.classList.contains('mode-server')).toBe(true);
  });
});
