import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { GithubService } from './github.service';
import { Contributor } from './github.models';

const contributorsUrl = 'https://api.github.com/repositories/123/contributors';
const contributor = { login: 'first', html_url: 'https://github.com/first', avatar_url: 'https://example.org/first.png', contributions: 2 };

describe('GithubService', () => {
  let service: GithubService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GithubService);
    http = TestBed.inject(HttpTestingController);
  });

  it('caches REST responses across subscribers', () => {
    let responses = 0;
    service.getReleases(123).subscribe(() => responses++);
    service.getReleases(123).subscribe(() => responses++);

    http.expectOne('https://api.github.com/repositories/123/releases').flush([]);

    expect(responses).toBe(2);
    http.verify();
  });

  it('refetches when forceRefresh is set', () => {
    service.getContributors(123).subscribe();
    http.expectOne(contributorsUrl).flush([]);

    service.getContributors(123, true).subscribe();
    http.expectOne(contributorsUrl).flush([]);

    http.verify();
  });

  it('joins the pages from the Link header and caches the complete list', () => {
    const second = { ...contributor, login: 'second' };
    let contributors: Contributor[] = [];
    service.getContributors(123).subscribe((value) => contributors = value);
    http.expectOne(contributorsUrl).flush([contributor], {
      headers: { Link: `<${contributorsUrl}?page=2>; rel="next"` },
    });
    expect(contributors).toEqual([]);
    http.expectOne(`${contributorsUrl}?page=2`).flush([second]);
    expect(contributors).toEqual([contributor, second]);

    service.getContributors(123).subscribe((value) => expect(value).toEqual([contributor, second]));
    http.verify();
  });

  it('keeps a refreshed request cached if the previous request fails', () => {
    service.getContributors(123).subscribe({ error: () => undefined });
    const earlier = http.expectOne(contributorsUrl);
    service.getContributors(123, true).subscribe();
    const refreshed = http.expectOne(contributorsUrl);
    earlier.flush('error', { status: 500, statusText: 'Server Error' });
    refreshed.flush([contributor]);

    service.getContributors(123).subscribe((value) => expect(value).toEqual([contributor]));
    http.verify();
  });

  it('caches raw file responses', () => {
    let responses = 0;
    service.getRaw('org/repo', 'main', 'README.md').subscribe(() => responses++);
    service.getRaw('org/repo', 'main', 'README.md').subscribe(() => responses++);

    http
      .expectOne('https://raw.githubusercontent.com/org/repo/main/README.md')
      .flush('# Readme', { headers: { 'Content-Type': 'text/plain' } });

    expect(responses).toBe(2);
    http.verify();
  });

  it('builds the issues endpoint with labels', () => {
    service.getIssues(123, ['bug', 'help wanted']).subscribe();

    http
      .expectOne(
        'https://api.github.com/repositories/123/issues?state=open&sort=updated&labels=bug,help%20wanted',
      )
      .flush([]);

    http.verify();
  });

  it('does not cache failed responses', () => {
    service.getContributors(123).subscribe({ error: () => undefined });
    http
      .expectOne(contributorsUrl)
      .flush('error', { status: 500, statusText: 'Server Error' });

    service.getContributors(123).subscribe();
    http.expectOne(contributorsUrl).flush([]);

    http.verify();
  });

  it('clears the caches', () => {
    service.getContributors(123).subscribe();
    http.expectOne(contributorsUrl).flush([]);

    service.clearMemoryCache();
    service.getContributors(123).subscribe();
    http.expectOne(contributorsUrl).flush([]);

    http.verify();
  });
});
