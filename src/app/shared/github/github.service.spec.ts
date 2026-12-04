import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { GithubService } from './github.service';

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
    service.get<{ id: number }>('/repos/org/repo/releases').subscribe(() => responses++);
    service.get<{ id: number }>('/repos/org/repo/releases').subscribe(() => responses++);

    http.expectOne('https://api.github.com/repos/org/repo/releases').flush({ id: 1 });

    expect(responses).toBe(2);
    http.verify();
  });

  it('refetches when forceRefresh is set', () => {
    service.get('/rate_limit').subscribe();
    http.expectOne('https://api.github.com/rate_limit').flush({});

    service.get('/rate_limit', true).subscribe();
    http.expectOne('https://api.github.com/rate_limit').flush({});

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
    service.getIssues('org/repo', ['bug', 'help wanted']).subscribe();

    http
      .expectOne(
        'https://api.github.com/repos/org/repo/issues?state=open&sort=updated&labels=bug,help wanted',
      )
      .flush([]);

    http.verify();
  });

  it('does not cache failed responses', () => {
    service.get('/fail').subscribe({ error: () => undefined });
    http
      .expectOne('https://api.github.com/fail')
      .flush('error', { status: 500, statusText: 'Server Error' });

    service.get('/fail').subscribe();
    http.expectOne('https://api.github.com/fail').flush({});

    http.verify();
  });

  it('clears the caches', () => {
    service.get('/rate_limit').subscribe();
    http.expectOne('https://api.github.com/rate_limit').flush({});

    service.clearMemoryCache();
    service.get('/rate_limit').subscribe();
    http.expectOne('https://api.github.com/rate_limit').flush({});

    http.verify();
  });
});
