import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ThemeToggle } from './theme-toggle';

describe('ThemeToggle', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.className = '';
    await TestBed.configureTestingModule({ imports: [ThemeToggle] }).compileComponents();
  });

  async function render() {
    const fixture = TestBed.createComponent(ThemeToggle);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('reflects the active theme on the track', async () => {
    const fixture = await render();
    const track = fixture.nativeElement.querySelector('.theme-switch-track');

    expect(track.classList.contains('system')).toBe(true);
  });

  it('applies the theme chosen through the click targets', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;
    const buttons = element.querySelectorAll<HTMLButtonElement>('.click-areas button');

    buttons[0].click();
    fixture.detectChanges();

    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('light');
    expect(
      fixture.nativeElement.querySelector('.theme-switch-track').classList.contains('light'),
    ).toBe(true);
  });

  it('switches to dark mode from the last click target', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;
    const buttons = element.querySelectorAll<HTMLButtonElement>('.click-areas button');

    buttons[2].click();
    fixture.detectChanges();

    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
