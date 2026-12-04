import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ModeService } from '../../core/mode.service';
import { ViewportService } from '../../core/viewport.service';
import { NAV_LINKS } from '../../shared/navigation';
import { ThemeToggle } from '../theme-toggle/theme-toggle';

@Component({
  selector: 'app-navbar',
  imports: [MatButtonModule, MatIconModule, ThemeToggle, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:scroll)': 'updateScrolledState()',
  },
})
export class Navbar {
  protected readonly modeService = inject(ModeService);
  protected readonly viewport = inject(ViewportService);
  protected readonly navLinks = NAV_LINKS;

  readonly isScrolled = signal(false);
  readonly isMobileMenuOpen = signal(false);

  constructor() {
    // Close the mobile menu as soon as the viewport grows back to desktop.
    effect(() => {
      if (!this.viewport.isMobile()) {
        this.isMobileMenuOpen.set(false);
      }
    });
  }

  updateScrolledState(): void {
    this.isScrolled.set(window.scrollY > 50);
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  toggleMode(): void {
    this.modeService.toggleMode();
  }
}
