import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { formatDownloadSize } from './download-options';
import { DOWNLOADS_MESSAGES, SNACKBAR_DURATION_MS } from './downloads.data';
import { DownloadOption, DownloadPlatform } from './downloads.models';

@Component({
  selector: 'app-download-packages',
  imports: [MatIconModule, MatSnackBarModule, RouterLink],
  templateUrl: './download-packages.html',
  styleUrl: './download-packages.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DownloadPackages {
  private readonly snackBar = inject(MatSnackBar);

  readonly platform = input.required<DownloadPlatform>();
  readonly loading = input.required<boolean>();
  readonly failed = input.required<boolean>();

  protected readonly formatDownloadSize = formatDownloadSize;
  protected readonly downloadSize = computed(() => {
    const sizes = this.platform()
      .downloads.map((option) => option.sizeBytes ?? 0)
      .filter((size) => size > 0);
    if (!sizes.length) return null;

    const smallest = formatDownloadSize(Math.min(...sizes));
    const largest = formatDownloadSize(Math.max(...sizes));
    return smallest === largest ? smallest : `${smallest}–${largest}`;
  });

  protected readonly downloadGroups = computed(() => {
    const groups = new Map<string, DownloadOption[]>();
    for (const option of this.platform().downloads) {
      const label = (option.displayName || option.name)
        .replace(` (${option.architecture}, `, ' (')
        .replace(` (${option.architecture})`, '');
      const group = groups.get(label);
      if (group) group.push(option);
      else groups.set(label, [option]);
    }
    return Array.from(groups, ([label, options]) => ({ label, options }));
  });

  protected async copyCommand(command: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(command);
      this.showSnackBar(DOWNLOADS_MESSAGES.COPY_SUCCESS);
    } catch {
      this.showSnackBar(DOWNLOADS_MESSAGES.COPY_FAILURE, true);
    }
  }

  private showSnackBar(message: string, isError = false): void {
    this.snackBar.open(message, DOWNLOADS_MESSAGES.CLOSE_ACTION, {
      duration: SNACKBAR_DURATION_MS,
      panelClass: isError ? ['error-snackbar'] : [],
    });
  }
}
