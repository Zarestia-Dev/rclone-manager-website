import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { ModeService } from '../core/mode.service';
import { GithubService } from '../shared/github/github.service';
import { RCLONE_MANAGER_REPO } from '../shared/github/repos';
import { GitHubRelease } from '../shared/github/github.models';
import { ChangelogService } from './changelog.service';
import { buildDownloadPlatforms, createDownloadOption } from './download-options';
import { isServerRelease } from './server-release';
import {
  DOWNLOADS_MESSAGES,
  FALLBACK_CHANGELOG,
  FALLBACK_PLATFORMS,
  FALLBACK_RELEASE,
  FALLBACK_RELEASE_BODY_HTML,
  SERVER_PLATFORMS_CONFIG,
  SNACKBAR_DURATION_MS,
  SYSTEM_REQUIREMENTS,
} from './downloads.data';

@Component({
  selector: 'app-downloads',
  imports: [
    MatExpansionModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    DatePipe,
  ],
  templateUrl: './downloads.html',
  styleUrl: './downloads.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Downloads {
  private readonly github = inject(GithubService);
  private readonly modeService = inject(ModeService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly changelog = inject(ChangelogService);
  protected readonly systemRequirements = SYSTEM_REQUIREMENTS;

  private readonly releasesResource = rxResource({
    stream: () => this.github.get<GitHubRelease[]>(`/repos/${RCLONE_MANAGER_REPO}/releases`),
  });

  private readonly changelogResource = rxResource({
    stream: () => this.changelog.fetchFullChangelog(),
  });

  protected readonly isLoading = computed(() => this.releasesResource.isLoading());
  protected readonly changelogLoading = computed(() => this.changelogResource.isLoading());

  protected readonly error = computed(() =>
    this.releasesResource.error() ? DOWNLOADS_MESSAGES.ERROR_LOADING : null,
  );

  protected readonly mode = computed(() => this.modeService.currentMode());
  protected readonly changelogVersions = computed(
    () =>
      this.changelogResource.value() ?? (this.changelogResource.error() ? FALLBACK_CHANGELOG : []),
  );

  private readonly filteredReleases = computed(() => {
    const releases = (this.releasesResource.value() ?? []).filter((release) => !release.prerelease);
    const filtered =
      this.mode() === 'server'
        ? releases.filter((release) => isServerRelease(release))
        : releases.filter((release) => !isServerRelease(release));

    return [...filtered].sort(
      (a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime(),
    );
  });

  protected readonly latestRelease = computed(() => {
    const releases = this.filteredReleases();
    return releases.length > 0 ? releases[0] : this.error() ? FALLBACK_RELEASE : null;
  });

  protected readonly latestReleaseBodyHtml = computed(() => {
    if (this.error()) return FALLBACK_RELEASE_BODY_HTML;

    const release = this.latestRelease();
    if (!release) return '';
    // Sanitize before binding to innerHTML; the body comes from the GitHub API.
    return DOMPurify.sanitize(marked.parse(release.body || '') as string);
  });

  protected readonly platforms = computed(() => {
    if (this.releasesResource.error()) {
      return this.mode() === 'server'
        ? structuredClone(SERVER_PLATFORMS_CONFIG).filter(
            (platform) => platform.packageManagers?.length,
          )
        : FALLBACK_PLATFORMS;
    }
    return buildDownloadPlatforms(this.filteredReleases(), this.mode());
  });

  protected readonly assetCount = computed(() => {
    const assets = this.latestRelease()?.assets;
    if (!assets) return 0;
    return assets.filter((asset) => createDownloadOption(asset) !== null).length;
  });

  reloadData(): void {
    this.releasesResource.reload();
    this.changelogResource.reload();
  }

  copyCommand(command: string): void {
    navigator.clipboard.writeText(command).then(
      () => this.showSnackBar(DOWNLOADS_MESSAGES.COPY_SUCCESS),
      () => this.showSnackBar(DOWNLOADS_MESSAGES.COPY_FAILURE, true),
    );
  }

  openExternalLink(url: string): void {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  private showSnackBar(message: string, isError = false): void {
    this.snackBar.open(message, DOWNLOADS_MESSAGES.CLOSE_ACTION, {
      duration: SNACKBAR_DURATION_MS,
      panelClass: isError ? ['error-snackbar'] : [],
    });
  }
}
