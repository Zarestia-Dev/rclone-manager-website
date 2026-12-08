import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';

const EXIT_DURATION_MS = 700;

@Component({
  selector: 'app-animated-logo',
  templateUrl: './animated-logo.html',
  styleUrl: './animated-logo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnimatedLogo {
  protected readonly isLeaving = signal(false);
  private replayTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.replayTimer));
  }

  protected replayIntro(event?: Event): void {
    event?.preventDefault();
    if (this.isLeaving() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.isLeaving.set(true);
    this.replayTimer = setTimeout(() => this.isLeaving.set(false), EXIT_DURATION_MS);
  }
}
