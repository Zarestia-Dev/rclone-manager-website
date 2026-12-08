import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { ModeService } from '../../core/mode.service';
import { HOME_FEATURES } from '../home-content';

@Component({
  selector: 'app-features',
  imports: [MatIconModule, RouterLink],
  templateUrl: './features.html',
  styleUrl: './features.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Features {
  private readonly mode = inject(ModeService).currentMode;
  protected readonly features = computed(() => HOME_FEATURES[this.mode()]);
}
