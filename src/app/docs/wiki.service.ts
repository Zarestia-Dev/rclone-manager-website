import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map } from 'rxjs';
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

  fetchPage(path: string): Observable<string> {
    return this.http.get(`${getBaseHref()}docs/${path}`, { responseType: 'text' }).pipe(
      map((content) => {
        if (!content.trim() || /^\s*<!doctype html>/i.test(content)) {
          throw new Error(`The Markdown asset is unavailable: ${path}`);
        }
        return content;
      }),
      catchError(() => this.fetchFromGithub(path)),
    );
  }

  private fetchFromGithub(path: string): Observable<string> {
    return this.github.getRaw(WEBSITE_REPO, WEBSITE_DEFAULT_BRANCH, `${DOCS_PATH}/${path}`);
  }
}
