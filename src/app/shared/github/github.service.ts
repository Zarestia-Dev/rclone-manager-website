import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { EMPTY, Observable, catchError, expand, map, reduce, shareReplay, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Contributor,
  GithubIssue,
  GitHubRelease,
  isContributor,
  isGithubIssue,
  isGitHubRelease,
} from './github.models';

const GITHUB_API_BASE = 'https://api.github.com';
const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com';
const TOKEN_PLACEHOLDER = 'GITHUB_READ_TOKEN_PLACEHOLDER';

@Service()
export class GithubService {
  private readonly http = inject(HttpClient);
  private readonly releases = new Map<string, Observable<GitHubRelease[]>>();
  private readonly issues = new Map<string, Observable<GithubIssue[]>>();
  private readonly contributors = new Map<string, Observable<Contributor[]>>();
  private readonly raw = new Map<string, Observable<string>>();

  private readonly proxyUrl = (environment.githubProxyUrl ?? '').replace(/\/$/, '');
  private readonly token = environment.githubReadToken ?? '';
  private readonly hasClientToken = !!this.token && this.token !== TOKEN_PLACEHOLDER;
  private readonly apiBase = this.proxyUrl ? `${this.proxyUrl}/api/github` : GITHUB_API_BASE;
  private readonly headers =
    this.proxyUrl || !this.hasClientToken
      ? undefined
      : new HttpHeaders({ Authorization: `Bearer ${this.token}` });

  hasGraphqlAccess(): boolean {
    return !!this.proxyUrl || this.hasClientToken;
  }

  graphql(query: string, variables: Record<string, unknown> = {}): Observable<unknown> {
    return this.http.post<unknown>(
      `${this.apiBase}/graphql`,
      { query, variables },
      { headers: this.headers },
    );
  }

  getRaw(repo: string, branch: string, filePath: string): Observable<string> {
    const url = `${GITHUB_RAW_BASE}/${repo}/${branch}/${filePath}`;
    return this.cached(this.raw, url, () => this.http.get(url, { responseType: 'text' }));
  }

  getReleases(repoId: number, forceRefresh = false): Observable<GitHubRelease[]> {
    const path = `/repositories/${repoId}/releases`;
    return this.cached(this.releases, path, () => this.getList(path, isGitHubRelease), forceRefresh);
  }

  getIssues(repoId: number, labels: string[] = [], forceRefresh = false): Observable<GithubIssue[]> {
    let path = `/repositories/${repoId}/issues?state=open&sort=updated`;
    if (labels.length) path += `&labels=${labels.map(encodeURIComponent).join(',')}`;
    return this.cached(this.issues, path, () => this.getList(path, isGithubIssue), forceRefresh);
  }

  getContributors(repoId: number, forceRefresh = false): Observable<Contributor[]> {
    const path = `/repositories/${repoId}/contributors`;
    return this.cached(this.contributors, path, () => this.getList(path, isContributor), forceRefresh);
  }

  clearMemoryCache(): void {
    this.releases.clear();
    this.issues.clear();
    this.contributors.clear();
    this.raw.clear();
  }

  private getList<T>(path: string, isItem: (value: unknown) => value is T): Observable<T[]> {
    const load = (page: number) =>
      this.http
        .get<unknown>(`${this.apiBase}${path}`, {
          headers: this.headers,
          observe: 'response',
          params: page === 1 ? undefined : { page },
        })
        .pipe(
          map(({ body, headers }) => {
            if (!Array.isArray(body) || !body.every(isItem)) {
              throw new Error(`GitHub returned an invalid list for ${path}`);
            }

            const link = headers.get('Link')?.match(/<([^>]+)>;\s*rel="next"/)?.[1];
            const next = link ? Number(new URL(link, GITHUB_API_BASE).searchParams.get('page')) : 0;
            return { items: body, nextPage: Number.isSafeInteger(next) && next > page ? next : 0 };
          }),
        );

    return load(1).pipe(
      expand(({ nextPage }) => (nextPage ? load(nextPage) : EMPTY), 1),
      reduce((items: T[], page) => items.concat(page.items), []),
    );
  }

  private cached<T>(
    cache: Map<string, Observable<T>>,
    key: string,
    load: () => Observable<T>,
    forceRefresh = false,
  ): Observable<T> {
    const existing = cache.get(key);
    if (existing && !forceRefresh) return existing;

    const shared$: Observable<T> = load().pipe(
      catchError((error: unknown) => {
        if (cache.get(key) === shared$) cache.delete(key);
        return throwError(() => error);
      }),
      shareReplay(1),
    );
    cache.set(key, shared$);
    return shared$;
  }
}
