import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GithubIssue, Contributor } from './github.models';

const GITHUB_API_BASE = 'https://api.github.com';
const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com';
const TOKEN_PLACEHOLDER = 'GITHUB_READ_TOKEN_PLACEHOLDER';

/**
 * Thin GitHub API client. REST responses and raw files are cached in memory so
 * multiple features can request the same data without duplicate network calls.
 */
@Service()
export class GithubService {
  private readonly http = inject(HttpClient);
  private readonly restCache = new Map<string, Observable<unknown>>();
  private readonly rawCache = new Map<string, Observable<string>>();

  private readonly proxyUrl = (environment.githubProxyUrl ?? '').replace(/\/$/, '');
  private readonly token = environment.githubReadToken ?? '';
  private readonly hasProxy = this.proxyUrl.length > 0;
  private readonly hasClientToken = !!this.token && this.token !== TOKEN_PLACEHOLDER;

  private readonly authHeaders = this.hasClientToken
    ? new HttpHeaders({
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      })
    : new HttpHeaders({ 'Content-Type': 'application/json' });

  hasGraphqlAccess(): boolean {
    return this.hasProxy || this.hasClientToken;
  }

  /** REST GET with in-memory caching. `forceRefresh` bypasses the cache. */
  get<T>(path: string, forceRefresh = false): Observable<T> {
    if (forceRefresh) {
      this.restCache.delete(path);
    }

    const cached = this.restCache.get(path);
    if (cached) {
      return cached as Observable<T>;
    }

    const request$ = this.hasProxy
      ? this.http.get<T>(`${this.proxyUrl}/api/github${path}`)
      : this.http.get<T>(`${GITHUB_API_BASE}${path}`, { headers: this.authHeaders });
    const shared$ = request$.pipe(
      shareReplay(1),
      catchError((error: unknown) => {
        // Do not cache failures: the next caller should get a fresh request.
        this.restCache.delete(path);
        return throwError(() => error);
      }),
    );
    this.restCache.set(path, shared$);
    return shared$;
  }

  /** GraphQL POST, routed through the proxy when one is configured. */
  graphql<T>(query: string, variables: Record<string, unknown> = {}): Observable<T> {
    if (this.hasProxy) {
      return this.http.post<T>(`${this.proxyUrl}/api/github/graphql`, { query, variables });
    }

    return this.http.post<T>(
      `${GITHUB_API_BASE}/graphql`,
      { query, variables },
      { headers: this.authHeaders },
    );
  }

  /** Raw file content from a public repository. */
  getRaw(repo: string, branch: string, filePath: string): Observable<string> {
    const url = `${GITHUB_RAW_BASE}/${repo}/${branch}/${filePath}`;
    let request$ = this.rawCache.get(url);
    if (!request$) {
      request$ = this.http.get(url, { responseType: 'text' }).pipe(
        shareReplay(1),
        catchError((error: unknown) => {
          this.rawCache.delete(url);
          return throwError(() => error);
        }),
      );
      this.rawCache.set(url, request$);
    }
    return request$;
  }

  getIssues(
    repo: string,
    labels: string[] = [],
    forceRefresh = false,
  ): Observable<GithubIssue[]> {
    let path = `/repos/${repo}/issues?state=open&sort=updated`;
    if (labels.length > 0) {
      path += `&labels=${labels.join(',')}`;
    }
    return this.get<GithubIssue[]>(path, forceRefresh);
  }

  getContributors(repo: string, forceRefresh = false): Observable<Contributor[]> {
    return this.get<Contributor[]>(`/repos/${repo}/contributors`, forceRefresh);
  }

  clearMemoryCache(): void {
    this.restCache.clear();
    this.rawCache.clear();
  }
}
