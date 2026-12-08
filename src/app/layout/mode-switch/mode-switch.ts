import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ModeService } from '../../core/mode.service';

@Component({
  selector: 'app-mode-switch',
  imports: [MatIconModule],
  templateUrl: './mode-switch.html',
  styleUrl: './mode-switch.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.server]': "modeService.currentMode() === 'server'",
  },
})
export class ModeSwitch {
  protected readonly modeService = inject(ModeService);
  protected readonly nextModeLabel = computed(() =>
    this.modeService.currentMode() === 'desktop' ? 'Server' : 'Desktop',
  );
}
