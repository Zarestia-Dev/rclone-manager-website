import { ChangeDetectionStrategy, Component, effect, input, signal } from '@angular/core';

const EXIT_DURATION_MS = 700;

/**
 * Animated RClone logo. Re-runs its intro animation whenever the bound
 * `trigger` input increments; Home uses this to replay the animation each
 * time the user navigates back to the home route.
 */
@Component({
  selector: 'app-animated-logo',
  templateUrl: './animated-logo.html',
  styleUrl: './animated-logo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnimatedLogo {
  /** Monotonically increasing trigger; each increment replays the intro. */
  readonly trigger = input(0);

  protected readonly isAnimating = signal(true);
  protected readonly isLeaving = signal(false);

  constructor() {
    let lastSeen = this.trigger();
    effect(() => {
      const current = this.trigger();
      if (current > lastSeen) {
        lastSeen = current;
        this.replayIntro();
      }
    });
  }

  protected replayIntro(): void {
    if (this.isLeaving()) return;

    this.isLeaving.set(true);

    setTimeout(() => {
      this.isAnimating.set(false);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          this.isAnimating.set(true);
          this.isLeaving.set(false);
        });
      });
    }, EXIT_DURATION_MS);
  }
}
