import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Service, computed, inject, signal } from '@angular/core';
import { Observable, Subject, concatMap, delay, from, map, shareReplay, takeUntil } from 'rxjs';
import { getBaseHref } from '../shared/base-path';
import { DocsService } from './docs.service';
import { DocSection, SearchHit } from './docs.models';
import { WikiService } from './wiki.service';

const MIN_QUERY_LENGTH = 2;
const SNIPPET_BEFORE = 40;
const SNIPPET_AFTER = 60;

@Service()
export class DocsSearchService {
  private readonly http = inject(HttpClient);
  private readonly wiki = inject(WikiService);
  private readonly docs = inject(DocsService);
  private readonly sanitizer = inject(DomSanitizer);

  readonly searchQuery = signal('');
  readonly isIndexing = signal(false);

  private readonly searchIndex = signal<ReadonlyMap<string, string>>(new Map());
  private readonly indexingCancel$ = new Subject<void>();
  private searchIndexCache$?: Observable<Record<string, string>>;

  readonly searchHits = computed(() => this.search(this.searchQuery(), this.docs.docSections()));

  /** Loads the prebuilt index, falling back to indexing pages one by one. */
  startIndexing(sections: readonly DocSection[]): void {
    if (this.isIndexing()) return;
    this.isIndexing.set(true);

    this.loadSearchIndex().subscribe({
      next: (index) => {
        this.searchIndex.set(new Map(Object.entries(index)));
        this.isIndexing.set(false);
      },
      error: (error: unknown) => {
        console.error('[DocsSearch] Failed to load the prebuilt search index:', error);
        this.manualIndexing(sections);
      },
    });
  }

  clearMemoryCache(): void {
    this.searchIndexCache$ = undefined;
    this.searchIndex.set(new Map());
  }

  private search(query: string, sections: readonly DocSection[]): SearchHit[] {
    const normalizedQuery = query.toLowerCase().trim();
    if (normalizedQuery.length < MIN_QUERY_LENGTH) return [];

    const index = this.searchIndex();
    const hits: SearchHit[] = [];

    for (const section of sections) {
      for (const item of section.items) {
        const content = item.assetPath ? index.get(item.assetPath) : undefined;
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
          snippet: this.highlightMatch(snippetText, query),
          matchType: titleMatch ? 'title' : descriptionMatch ? 'description' : 'content',
        });
      }
    }

    return hits;
  }

  private loadSearchIndex(): Observable<Record<string, string>> {
    this.searchIndexCache$ ??= this.http
      .get<Record<string, string>>(`${getBaseHref()}docs/search-index.json`)
      .pipe(shareReplay(1));
    return this.searchIndexCache$;
  }

  private manualIndexing(sections: readonly DocSection[]): void {
    const items = sections.flatMap((section) => section.items).filter((item) => item.assetPath);
    if (items.length === 0) {
      this.isIndexing.set(false);
      return;
    }

    this.indexingCancel$.next();
    let indexed = 0;

    from(items)
      .pipe(
        concatMap((item) =>
          this.wiki.fetchPage(item.assetPath ?? '').pipe(
            map((content) => ({ assetPath: item.assetPath ?? '', content })),
            delay(100),
          ),
        ),
        takeUntil(this.indexingCancel$),
      )
      .subscribe({
        next: ({ assetPath, content }) => {
          this.searchIndex.update((currentIndex) =>
            new Map(currentIndex).set(assetPath, content.toLowerCase()),
          );
          indexed++;
          if (indexed === items.length) this.isIndexing.set(false);
        },
        error: () => this.isIndexing.set(false),
      });
  }

  private highlightMatch(text: string, query: string): SafeHtml {
    const escaped = escapeHtml(text);
    if (!query) return this.sanitizer.bypassSecurityTrustHtml(escaped);

    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matcher = new RegExp(`(${escapedQuery})`, 'gi');
    return this.sanitizer.bypassSecurityTrustHtml(
      escaped.replace(matcher, '<mark class="search-highlight">$1</mark>'),
    );
  }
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

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character] ?? character,
  );
}
