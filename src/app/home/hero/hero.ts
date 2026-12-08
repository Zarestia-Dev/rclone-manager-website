import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { ModeService } from '../../core/mode.service';
import { ViewportService } from '../../core/viewport.service';
import { ModeSwitch } from '../../layout/mode-switch/mode-switch';
import { HERO_CONTENT, pickHeroPreview } from '../home-content';
import { AnimatedLogo } from '../animated-logo/animated-logo';

@Component({
  selector: 'app-hero',
  imports: [MatIconModule, AnimatedLogo, ModeSwitch, RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  protected readonly mode = inject(ModeService).currentMode;
  protected readonly isMobile = inject(ViewportService).isMobile;
  protected readonly editions = HERO_CONTENT;
  protected readonly modes = ['desktop', 'server'] as const;
  protected readonly previews = {
    desktop: pickHeroPreview('desktop'),
    server: pickHeroPreview('server'),
  };
}
