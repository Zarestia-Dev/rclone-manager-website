import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { ModeService } from '../core/mode.service';
import { GitHubRelease } from '../shared/github/github.models';
import { RCLONE_MANAGER_DEFAULT_BRANCH, RCLONE_MANAGER_REPO } from '../shared/github/repos';
import { createExternalLinkRenderer } from '../shared/markdown-links';
import { ChangelogService } from './changelog.service';

const HISTORY_PREVIEW_COUNT = 4;

@Component({
  selector: 'app-download-release-notes',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './download-release-notes.html',
  styleUrl: './download-release-notes.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DownloadReleaseNotes {
  readonly release = input<GitHubRelease>();

  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('notesPanel');
  protected readonly mode = inject(ModeService).currentMode;
  private readonly changelog = inject(ChangelogService);
  protected readonly changelogUrl = `https://github.com/${RCLONE_MANAGER_REPO}/blob/${RCLONE_MANAGER_DEFAULT_BRANCH}/CHANGELOG.md`;
  protected readonly allVersionsVisible = signal(false);
  protected readonly openHistoryVersion = signal<string | null>(null);
  protected readonly notesOpen = signal(false);

  protected readonly history = rxResource({
    stream: () => this.changelog.fetchFullChangelog(),
  });

  protected readonly visibleVersions = computed(() => {
    const versions = this.history.hasValue() ? this.history.value() : [];
    return this.allVersionsVisible() ? versions : versions.slice(0, HISTORY_PREVIEW_COUNT);
  });

  protected readonly hasMoreVersions = computed(
    () => this.history.hasValue() && this.history.value().length > HISTORY_PREVIEW_COUNT,
  );

  protected readonly releaseBodyHtml = computed(() => {
    const body = this.release()?.body;
    if (!body) return '';

    const renderer = createExternalLinkRenderer();
    const html = marked.parse(body, { async: false, renderer });
    const fragment = DOMPurify.sanitize(html, { ADD_ATTR: ['target'], RETURN_DOM_FRAGMENT: true });
    if (!fragment) return '';
    const content = document.createElement('div');
    content.append(fragment);
    for (const link of content.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')) {
      link.rel = 'noopener noreferrer';
    }
    for (const image of content.querySelectorAll('img')) {
      image.loading = 'lazy';
      image.decoding = 'async';
    }
    return content.innerHTML;
  });

  openLatest(): void {
    this.notesOpen.set(true);
    const panel = this.panel().nativeElement;
    panel.focus({ preventScroll: true });
    panel.scrollIntoView();
  }

  protected historyVersionToggled(open: boolean, version: string): void {
    if (open) this.openHistoryVersion.set(version);
    else if (this.openHistoryVersion() === version) this.openHistoryVersion.set(null);
  }

  protected toggleHistory(): void {
    this.allVersionsVisible.update((visible) => !visible);
    if (!this.visibleVersions().some((version) => version.version === this.openHistoryVersion())) {
      this.openHistoryVersion.set(null);
    }
  }
}
