import { describe, expect, it, beforeEach } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Navbar } from './navbar';
import { ViewportService } from '../../core/viewport.service';

describe('Navbar', () => {
  const isMobile = signal(false);

  beforeEach(async () => {
    localStorage.clear();
    isMobile.set(false);
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter([]),
        {
          provide: ViewportService,
          useValue: { isMobile, isWide: signal(false) },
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
    isMobile.set(true);
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;
    const toggle = element.querySelector<HTMLButtonElement>('.mobile-menu-btn');
    const menu = element.querySelector('.nav-links');

    expect(menu?.hasAttribute('inert')).toBe(true);
    expect(toggle?.getAttribute('aria-expanded')).toBe('false');

    toggle?.click();
    fixture.detectChanges();
    expect(menu?.classList.contains('open')).toBe(true);
    expect(menu?.hasAttribute('inert')).toBe(false);
    expect(toggle?.getAttribute('aria-expanded')).toBe('true');

    toggle?.click();
    fixture.detectChanges();
    expect(menu?.classList.contains('open')).toBe(false);
    expect(menu?.hasAttribute('inert')).toBe(true);
    expect(toggle?.getAttribute('aria-expanded')).toBe('false');
  });

  it('switches editions from one button and updates its accessible action', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;
    const buttons = element.querySelectorAll<HTMLButtonElement>('app-mode-switch button');
    expect(buttons).toHaveLength(1);
    const button = buttons[0];
    expect(button.getAttribute('aria-label')).toBe('Desktop mode. Switch to Server');

    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-label')).toBe('Server mode. Switch to Desktop');
    expect(document.body.classList.contains('mode-server')).toBe(true);
    expect(localStorage.getItem('appMode')).toBe('server');

    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Desktop mode. Switch to Server');
  });
});
