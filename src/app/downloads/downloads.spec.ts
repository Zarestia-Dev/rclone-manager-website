import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Downloads } from './downloads';
import { GitHubRelease } from '../shared/github/github.models';
import { RCLONE_MANAGER_REPO } from '../shared/github/repos';

const RELEASES_URL = `https://api.github.com/repos/${RCLONE_MANAGER_REPO}/releases`;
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

const CHANGELOG = `## [1.0.0] - 2026-01-01\n\n### Added\n- Initial release\n`;

describe('Downloads', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.body.classList.remove('mode-server');
    await TestBed.configureTestingModule({ imports: [Downloads] }).compileComponents();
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
    expect(element.querySelectorAll('.platform-card')).toHaveLength(4);
    expect(element.textContent).toContain('Current Version: v1.0.0');
    expect(element.textContent).toContain('Windows Setup');
    expect(element.textContent).toContain('Initial release');
    http.verify();
  });

  it('ignores pre-releases even when they are the newest release', async () => {
    const fixture = TestBed.createComponent(Downloads);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    http
      .expectOne(RELEASES_URL)
      .flush([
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
    expect(text).toContain('Current Version: v1.0.0');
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
    expect(element.textContent).toContain('Unable to Load Latest Release');
    expect(element.querySelectorAll('.platform-card').length).toBeGreaterThan(0);
    http.verify();
  });

  it('filters releases by the current mode', async () => {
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
    expect(element.textContent).toContain('Choose a package for a desktop machine');
  });
});
