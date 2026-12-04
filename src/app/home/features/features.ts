import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ModeService } from '../../core/mode.service';
import { DESKTOP_FEATURES, SERVER_FEATURES } from '../home-content';

@Component({
  selector: 'app-features',
  imports: [MatCardModule, MatIconModule],
  templateUrl: './features.html',
  styleUrl: './features.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Features {
  private readonly modeService = inject(ModeService);

  protected readonly features = computed(() =>
    this.modeService.currentMode() === 'server' ? SERVER_FEATURES : DESKTOP_FEATURES,
  );
}
