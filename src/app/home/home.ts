import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, pairwise } from 'rxjs';
import { Hero } from './hero/hero';
import { Features } from './features/features';

@Component({
  selector: 'app-home',
  imports: [Hero, Features],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Increments whenever the user navigates back to Home from another route. */
  protected readonly homeNavTrigger = signal(0);

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        pairwise(),
        filter(([previous, current]) => {
          const previousUrl = previous.urlAfterRedirects.split('#')[0];
          const currentUrl = current.urlAfterRedirects.split('#')[0];
          return previousUrl !== currentUrl && (currentUrl === '/' || currentUrl === '');
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.homeNavTrigger.update((count) => count + 1));
  }
}
