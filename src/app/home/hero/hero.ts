import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { ModeService } from '../../core/mode.service';
import { HERO_CONTENT } from '../home-content';
import { AnimatedLogo } from '../animated-logo/animated-logo';

@Component({
  selector: 'app-hero',
  imports: [MatButtonModule, MatIconModule, AnimatedLogo, RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  protected readonly modeService = inject(ModeService);
  protected readonly heroContent = HERO_CONTENT;
  protected readonly modes = ['desktop', 'server'] as const;

  /** Forwarded from Home; increments to replay the logo intro animation. */
  readonly homeNavTrigger = input(0);

  protected scrollToFeatures(): void {
    document.querySelector('app-features')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
