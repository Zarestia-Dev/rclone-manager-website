import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { Downloads } from './downloads';
import { ViewportService } from '../core/viewport.service';
import { GitHubRelease } from '../shared/github/github.models';
import { RCLONE_MANAGER_REPO, RCLONE_MANAGER_REPO_ID } from '../shared/github/repos';

const RELEASES_URL = `https://api.github.com/repositories/${RCLONE_MANAGER_REPO_ID}/releases`;
const CHANGELOG_URL = `https://raw.githubusercontent.com/${RCLONE_MANAGER_REPO}/master/CHANGELOG.md`;

const RELEASE: GitHubRelease = {
  tag_name: 'v1.0.0',
  name: 'RClone Manager v1.0.0',
  published_at: '2026-01-01T00:00:00Z',
  assets: [
    {
      name: 'rclone-manager_1.0.0_x64-setup.exe',
      size: 1024 * 1024,
      browser_download_url: 'https://example.com/setup.exe',
    },
    {
      name: 'rclone-manager_1.0.0_amd64.deb',
      size: 1024 * 1024,
      browser_download_url: 'https://example.com/app.deb',
    },
  ],
  body: '## Highlights\n- Faster sync',
  prerelease: false,
  html_url: 'https://example.com/release',
};

const CHANGELOG = [
  '## [1.0.0] - 2026-01-01',
  '',
  '### Added',
  '- Initial release with [a guide](https://example.com/guide_(desktop)).',
  '- See https://example.com/path).',
  '- Keep `https://example.com/code` as code.',
].join('\n');

describe('Downloads', () => {
  const isMobile = signal(false);

  beforeEach(async () => {
    isMobile.set(false);
    localStorage.clear();
    document.body.classList.remove('mode-server');
    await TestBed.configureTestingModule({
      imports: [Downloads],
      providers: [provideRouter([]), { provide: ViewportService, useValue: { isMobile } }],
    }).compileComponents();
  });

  it('renders platforms and the current version from GitHub data', async () => {
    const fixture = TestBed.createComponent(Downloads);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    http.expectOne(RELEASES_URL).flush([RELEASE]);
    http.expectOne(CHANGELOG_URL).flush(CHANGELOG);

    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('app-mode-switch')).toBeNull();
    expect(element.querySelectorAll('.platform-choice')).toHaveLength(4);
    expect(element.querySelector('.release-name')?.textContent).toContain('v1.0.0');
    expect(element.textContent).toContain('Windows Setup');
    const history = element.querySelector<HTMLDetailsElement>('.history-entry');
    expect(history).toBeTruthy();
    history!.open = true;
    history!.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    expect(history?.textContent).toContain('Initial release');
    const links = history?.querySelectorAll<HTMLAnchorElement>('li a');
    expect(Array.from(links ?? [], (link) => link.href)).toEqual([
      'https://example.com/guide_(desktop)',
      'https://example.com/path',
    ]);
    expect(history?.querySelector('li code')?.textContent).toBe('https://example.com/code');

    const linux = [...element.querySelectorAll<HTMLButtonElement>('.platform-choice')].find(
      (button) => button.textContent?.includes('Linux'),
    );
    linux?.click();
    fixture.detectChanges();
    expect(linux?.getAttribute('aria-pressed')).toBe('true');
    expect(element.querySelector('.package-list')?.textContent).toContain('Debian Package');
    expect(element.querySelector('.command-list')?.textContent).toContain('Flathub');

    const android = [...element.querySelectorAll<HTMLButtonElement>('.platform-choice')].find(
      (button) => button.textContent?.includes('Android'),
    );
    android?.click();
    fixture.detectChanges();
    expect(element.querySelector('.package-list')?.textContent).toContain('GitHub releases');
    expect(element.querySelector('.storage-notes')?.textContent).not.toContain('Download size');
    http.verify();
  });

  it('shows the actual APK size range separately from installation space', async () => {
    const fixture = TestBed.createComponent(Downloads);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(RELEASES_URL).flush([
      {
        ...RELEASE,
        assets: [170, 221].map((mib, index) => {
          const arch = index === 0 ? 'arm64' : 'x64';
          const name = `rclone-manager-1.0.0-android-${arch}.apk`;
          return {
            name,
            size: mib * 1024 ** 2,
            browser_download_url: `https://example.com/${name}`,
          };
        }),
      },
    ]);
    http.expectOne(CHANGELOG_URL).flush(CHANGELOG);
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const android = [...element.querySelectorAll<HTMLButtonElement>('.platform-choice')].find(
      (button) => button.textContent?.includes('Android'),
    );
    android?.click();
    fixture.detectChanges();

    const requirements = element.querySelector<HTMLDetailsElement>('.requirements');
    expect(requirements?.open).toBe(true);
    expect(requirements?.textContent).toContain('Android 7.0 or later (API 24)');
    expect(requirements?.querySelector('.storage-notes')?.textContent).toContain(
      '170.0 MiB–221.0 MiB per package',
    );
    expect(requirements?.querySelector('.storage-notes')?.textContent).toContain(
      'Allow extra space for installation',
    );
    expect(element.querySelector('.package-list')?.textContent).toContain('221.0 MiB');
    http.verify();
  });

  it('ignores pre-releases even when they are the newest release', async () => {
    const fixture = TestBed.createComponent(Downloads);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    http.expectOne(RELEASES_URL).flush([
      {
        ...RELEASE,
        tag_name: 'v1.1.0-beta.1',
        published_at: '2026-02-01T00:00:00Z',
        prerelease: true,
      },
      RELEASE,
    ]);
    http.expectOne(CHANGELOG_URL).flush(CHANGELOG);

    await fixture.whenStable();
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('v1.0.0');
    expect(text).not.toContain('v1.1.0-beta.1');
    http.verify();
  });

  it('shows fallback platforms when the release request fails', async () => {
    const fixture = TestBed.createComponent(Downloads);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    http.expectOne(RELEASES_URL).flush('nope', { status: 500, statusText: 'Server Error' });
    http.expectOne(CHANGELOG_URL).flush('');

    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Unable to load the latest release.');
    expect(element.querySelectorAll('.platform-choice').length).toBeGreaterThan(0);
    http.verify();
  });

  it('filters releases by the current mode', async () => {
    isMobile.set(true);
    document.body.classList.add('mode-server');
    localStorage.setItem('appMode', 'server');

    const fixture = TestBed.createComponent(Downloads);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    http.expectOne(RELEASES_URL).flush([RELEASE]);
    http.expectOne(CHANGELOG_URL).flush(CHANGELOG);

    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.platform-heading h3')?.textContent).toContain(
      'Windows (Server)',
    );
    expect(element.querySelector('app-mode-switch button')?.getAttribute('aria-label')).toBe(
      'Server mode. Switch to Desktop',
    );
    expect(element.querySelector('.release-status')?.textContent).toContain('No stable release');
  });
  it('keeps centered release images and opens external Markdown links separately', async () => {
    const fixture = TestBed.createComponent(Downloads);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    http.expectOne(RELEASES_URL).flush([
      {
        ...RELEASE,
        body: '<p align="center"><img src="/rclone.svg" alt="Preview"></p>\n\n[GitHub](https://github.com/example/project)',
      },
    ]);
    http.expectOne(CHANGELOG_URL).flush(CHANGELOG);
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const latest = element.querySelector<HTMLDetailsElement>('.latest-notes');
    expect(latest).toBeTruthy();
    latest!.open = true;
    latest!.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    expect(latest?.querySelector('p[align="center"] img')?.getAttribute('alt')).toBe('Preview');
    expect(latest?.querySelector('.version-highlights a')?.getAttribute('target')).toBe('_blank');
    expect(latest?.querySelector('.version-highlights a')?.getAttribute('rel')).toBe(
      'noopener noreferrer',
    );
    http.verify();
  });
});
