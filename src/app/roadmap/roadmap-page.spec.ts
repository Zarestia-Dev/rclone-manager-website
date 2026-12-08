import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  RCLONE_MANAGER_DEFAULT_BRANCH,
  RCLONE_MANAGER_DEVELOPMENT_BRANCH,
  RCLONE_MANAGER_REPO,
  RCLONE_MANAGER_REPO_ID,
} from '../shared/github/repos';
import { RoadmapPage } from './roadmap-page';

const issuesUrl = `https://api.github.com/repositories/${RCLONE_MANAGER_REPO_ID}/issues?state=open&sort=updated`;
const changelogUrl = (branch: string) =>
  `https://raw.githubusercontent.com/${RCLONE_MANAGER_REPO}/${branch}/CHANGELOG.md`;

const master = [
  '## [Unreleased]',
  '',
  '### Added',
  '',
  '- A feature on **master** with a [GitHub issue](https://github.com/example/repo/issues/1) and [local docs](/docs).',
  '',
  '  A continuation paragraph.',
  '',
  '  - A nested entry',
  '',
  '## [1.0.0] - 2026-12-01',
  '',
  '### Added',
  '',
  '- A previously released feature',
].join('\n');

const dev = ['## Unreleased', '', '* An upcoming change on dev', '', '## 1.0.0'].join('\r\n');

describe('RoadmapPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [RoadmapPage] });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('renders bracketed changelog headings and switches to the dev changelog', async () => {
    const fixture = TestBed.createComponent(RoadmapPage);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(changelogUrl(RCLONE_MANAGER_DEFAULT_BRANCH)).flush(master);
    http.expectOne(issuesUrl).flush([]);
    await fixture.whenStable();
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    const panel = page.querySelector('#unreleased') as HTMLElement;
    expect(panel.querySelector('.change-entries strong')?.textContent).toBe('master');
    expect(panel.querySelector('.change-entries li ul')?.textContent).toContain('A nested entry');
    expect(panel.textContent).toContain('A continuation paragraph.');
    expect(panel.textContent).not.toContain('A previously released feature');
    const [external, internal] = panel.querySelectorAll<HTMLAnchorElement>('.change-entries a');
    expect(external.target).toBe('_blank');
    expect(external.rel).toBe('noopener noreferrer');
    expect(internal.getAttribute('target')).toBeNull();

    panel.querySelectorAll<HTMLButtonElement>('.branch-switch button')[1].click();
    fixture.detectChanges();
    http.expectOne(changelogUrl(RCLONE_MANAGER_DEVELOPMENT_BRANCH)).flush(dev);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(panel.querySelector('.change-entries')?.textContent).toContain(
      'An upcoming change on dev',
    );
    expect(panel.querySelector('.change-entries')?.textContent).not.toContain('master');
    expect(panel.querySelector('.panel-heading a')?.getAttribute('href')).toContain('/blob/dev/');
  });

  it('handles a missing dev changelog without hiding open issues', async () => {
    const fixture = TestBed.createComponent(RoadmapPage);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(changelogUrl(RCLONE_MANAGER_DEFAULT_BRANCH)).flush(master);
    http.expectOne(issuesUrl).flush([
      {
        number: 13,
        title: 'Open issue',
        html_url: 'https://github.com/example/repo/issues/13',
        labels: [],
        updated_at: '2026-12-06T00:00:00Z',
      },
      {
        number: 14,
        title: 'Open PR',
        html_url: 'https://github.com/example/repo/pull/14',
        labels: [],
        updated_at: '2026-12-06T00:00:00Z',
        pull_request: { url: 'https://api.github.com/repos/example/repo/pulls/14' },
      },
    ]);
    await fixture.whenStable();
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    const panel = page.querySelector('#unreleased') as HTMLElement;
    panel.querySelectorAll<HTMLButtonElement>('.branch-switch button')[1].click();
    fixture.detectChanges();
    const devUrl = changelogUrl(RCLONE_MANAGER_DEVELOPMENT_BRANCH);
    http.expectOne(devUrl).flush('', { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(panel.textContent).toContain('No public changelog is available for dev.');
    expect(page.querySelector('.issues-list')?.textContent).toContain('Open issue');
    expect(page.querySelector('.issues-list')?.textContent).not.toContain('Open PR');
    panel.querySelector<HTMLButtonElement>('.roadmap-state button')?.click();
    fixture.detectChanges();
    http.expectOne(devUrl).flush(dev);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(panel.textContent).toContain('An upcoming change on dev');
  });
});
