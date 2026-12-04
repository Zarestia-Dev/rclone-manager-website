import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { Service, inject } from '@angular/core';
import { GithubService } from '../shared/github/github.service';
import { WEBSITE_DEFAULT_BRANCH, WEBSITE_REPO } from '../shared/github/repos';
import { getBaseHref } from '../shared/base-path';

const DOCS_PATH = 'public/docs';

/**
 * Loads documentation markdown. Bundled assets are preferred (fast, works on
 * static hosting); GitHub Raw is the fallback when an asset is missing.
 */
@Service()
export class WikiService {
  private readonly http = inject(HttpClient);
  private readonly github = inject(GithubService);

  fetchSidebar(): Observable<string> {
    return this.http
      .get(`${getBaseHref()}docs/sidebar.md`, { responseType: 'text' })
      .pipe(
        catchError((error: unknown) => {
          console.error('Failed to fetch the local sidebar, falling back to GitHub:', error);
          return this.fetchFromGithub('sidebar.md').pipe(
            catchError((githubError: unknown) => {
              console.error('Failed to fetch the sidebar from GitHub:', githubError);
              return of('');
            }),
          );
        }),
      );
  }

  fetchPage(path: string): Observable<string> {
    if (path.startsWith('http')) return of('');

    return this.http
      .get(`${getBaseHref()}docs/${path}`, { responseType: 'text' })
      .pipe(
        catchError((error: unknown) => {
          console.error(`Failed to fetch local doc page "${path}", falling back to GitHub:`, error);
          return this.fetchFromGithub(path).pipe(
            catchError((githubError: unknown) => {
              console.error(`Failed to fetch doc page "${path}" from GitHub:`, githubError);
              return of('<p class="error-text">Error loading documentation content.</p>');
            }),
          );
        }),
      );
  }

  private fetchFromGithub(path: string): Observable<string> {
    return this.github.getRaw(WEBSITE_REPO, WEBSITE_DEFAULT_BRANCH, `${DOCS_PATH}/${path}`);
  }
}
