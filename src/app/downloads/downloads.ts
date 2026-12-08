import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { ModeService } from '../core/mode.service';
import { ViewportService } from '../core/viewport.service';
import { ModeSwitch } from '../layout/mode-switch/mode-switch';
import { GithubService } from '../shared/github/github.service';
import { RCLONE_MANAGER_REPO, RCLONE_MANAGER_REPO_ID } from '../shared/github/repos';
import { DownloadPackages } from './download-packages';
import { DownloadReleaseNotes } from './download-release-notes';
import { buildDownloadPlatforms } from './download-options';
import { DESKTOP_PLATFORMS_CONFIG, SERVER_PLATFORMS_CONFIG } from './downloads.data';
import { isServerRelease } from './server-release';

const REPO_URL = `https://github.com/${RCLONE_MANAGER_REPO}`;

@Component({
  selector: 'app-downloads',
  imports: [
    DatePipe,
    MatButtonModule,
    MatIconModule,
    ModeSwitch,
    RouterLink,
    DownloadPackages,
    DownloadReleaseNotes,
  ],
  templateUrl: './downloads.html',
  styleUrl: './downloads.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Downloads {
  private readonly github = inject(GithubService);
  private readonly selectedPlatformName = signal('');

  protected readonly mode = inject(ModeService).currentMode;
  protected readonly isMobile = inject(ViewportService).isMobile;
  protected readonly releasesUrl = `${REPO_URL}/releases`;

  protected readonly releases = rxResource({
    stream: () => this.github.getReleases(RCLONE_MANAGER_REPO_ID),
  });

  private readonly stableReleases = computed(() => {
    const releases = this.releases.hasValue() ? this.releases.value() : [];
    return releases
      .filter(
        (release) => !release.prerelease && !!release.published_at &&
          isServerRelease(release) === (this.mode() === 'server'),
      )
      .sort((a, b) => Date.parse(b.published_at ?? '') - Date.parse(a.published_at ?? ''));
  });

  protected readonly latestRelease = computed(() => this.stableReleases()[0]);

  protected readonly platforms = computed(() => {
    const releases = this.stableReleases();
    return releases.length
      ? buildDownloadPlatforms(releases, this.mode())
      : this.mode() === 'server'
        ? SERVER_PLATFORMS_CONFIG
        : DESKTOP_PLATFORMS_CONFIG;
  });

  protected readonly selectedPlatform = computed(() => {
    const platforms = this.platforms();
    const wanted = this.selectedPlatformName();
    return (
      platforms.find((platform) => this.platformLabel(platform.name) === wanted) ?? platforms[0]
    );
  });

  protected platformLabel(name: string): string {
    return name.replace(/ \(Server\)$/, '');
  }

  protected selectPlatform(name: string): void {
    this.selectedPlatformName.set(this.platformLabel(name));
  }
}
