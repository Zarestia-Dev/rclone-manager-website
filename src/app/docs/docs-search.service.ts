import { HttpClient } from '@angular/common/http';
import { DestroyRef, Service, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  EMPTY,
  Observable,
  Subject,
  catchError,
  finalize,
  from,
  map,
  mergeMap,
  reduce,
  takeUntil,
} from 'rxjs';
import { getBaseHref } from '../shared/base-path';
import { DocsService } from './docs.service';
import { DocSection, SearchHit } from './docs.models';

const MIN_QUERY_LENGTH = 2;
const SNIPPET_BEFORE = 40;
const SNIPPET_AFTER = 60;

@Service()
export class DocsSearchService {
  private readonly http = inject(HttpClient);
  private readonly docs = inject(DocsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly searchQuery = signal('');
  readonly isIndexing = signal(false);

  private readonly searchIndex = signal<ReadonlyMap<string, string> | null>(null);
  private readonly indexingCancel$ = new Subject<void>();

  readonly hasQuery = computed(() => this.searchQuery().trim().length >= MIN_QUERY_LENGTH);
  readonly searchHits = computed(() => this.search(this.searchQuery(), this.docs.docSections()));

  startIndexing(): void {
    if (this.searchIndex() || this.isIndexing()) return;
    this.isIndexing.set(true);

    this.http
      .get<unknown>(`${getBaseHref()}docs/search-index.json`)
      .pipe(
        map(readIndex),
        catchError(() => this.indexPages(this.docs.docSections())),
        takeUntil(this.indexingCancel$),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isIndexing.set(false)),
      )
      .subscribe((index) => this.searchIndex.set(index));
  }

  clearMemoryCache(): void {
    this.indexingCancel$.next();
    this.searchIndex.set(null);
  }

  private search(query: string, sections: readonly DocSection[]): SearchHit[] {
    const normalizedQuery = query.toLowerCase().trim();
    if (normalizedQuery.length < MIN_QUERY_LENGTH) return [];

    const index = this.searchIndex();
    const hits: SearchHit[] = [];

    for (const section of sections) {
      for (const item of section.items) {
        if (!item.assetPath) continue;
        const content = index?.get(item.assetPath);
        const titleMatch = item.title.toLowerCase().includes(normalizedQuery);
        const descriptionMatch = item.description?.toLowerCase().includes(normalizedQuery) ?? false;
        const contentMatch = content?.includes(normalizedQuery) ?? false;

        if (!titleMatch && !descriptionMatch && !contentMatch) continue;

        const snippetText = contentMatch
          ? extractSnippet(content ?? '', normalizedQuery)
          : (item.description ?? '');

        hits.push({
          item,
          sectionTitle: section.title,
          snippet: highlightMatch(snippetText, normalizedQuery),
          matchType: titleMatch ? 'title' : descriptionMatch ? 'description' : 'content',
        });
      }
    }

    const rank = { title: 0, description: 1, content: 2 } as const;
    return hits.sort((first, second) => rank[first.matchType] - rank[second.matchType]);
  }

  private indexPages(sections: readonly DocSection[]): Observable<ReadonlyMap<string, string>> {
    const paths = sections
      .flatMap((section) => section.items)
      .map((item) => item.assetPath)
      .filter((path): path is string => !!path);

    return from(new Set(paths)).pipe(
      mergeMap(
        (path) =>
          this.docs.fetchPage(path).pipe(
            map((content) => [path, content.toLowerCase()] as const),
            catchError(() => EMPTY),
          ),
        4,
      ),
      reduce((index, [path, content]) => index.set(path, content), new Map<string, string>()),
    );
  }
}

function readIndex(value: unknown): ReadonlyMap<string, string> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Invalid documentation search index');
  }

  const index = new Map<string, string>();
  for (const [path, content] of Object.entries(value)) {
    if (typeof content !== 'string') throw new Error('Invalid documentation search entry');
    index.set(path, content);
  }
  return index;
}

function highlightMatch(text: string, query: string): SearchHit['snippet'] {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text
    .split(new RegExp(`(${escapedQuery})`, 'gi'))
    .flatMap((part, index) => (part ? [{ text: part, match: index % 2 === 1 }] : []));
}

function extractSnippet(content: string, query: string): string {
  const index = content.indexOf(query);
  const start = Math.max(0, index - SNIPPET_BEFORE);
  const end = Math.min(content.length, index + query.length + SNIPPET_AFTER);

  return (
    (start > 0 ? '...' : '') +
    content
      .substring(start, end)
      .replace(/[#*`_]/g, '')
      .replace(/\s+/g, ' ') +
    (end < content.length ? '...' : '')
  );
}
