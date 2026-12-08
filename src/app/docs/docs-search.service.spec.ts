import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { DocsService } from './docs.service';
import { DocsSearchService } from './docs-search.service';
import { DocSection } from './docs.models';

const SECTIONS: DocSection[] = [
  {
    title: 'User Guide',
    icon: 'menu_book',
    description: '',
    items: [
      {
        title: 'Mounting Drives',
        description: 'Mount cloud storage as local drives',
        assetPath: 'user-guide/mounting.md',
      },
      {
        title: 'Scheduler',
        description: 'Automate jobs',
        assetPath: 'user-guide/scheduler.md',
      },
    ],
  },
];

describe('DocsSearchService', () => {
  let service: DocsSearchService;
  let docs: DocsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DocsSearchService);
    docs = TestBed.inject(DocsService);
    docs.docSections.set(SECTIONS);
  });

  it('ignores queries shorter than two characters', () => {
    service.searchQuery.set('m');

    expect(service.searchHits()).toEqual([]);
  });

  it('matches titles and descriptions', () => {
    service.searchQuery.set('mount');

    const hits = service.searchHits();
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({
      sectionTitle: 'User Guide',
      matchType: 'title',
    });
  });

  it('searches indexed content once the index has loaded', () => {
    service.searchQuery.set('cron');
    expect(service.searchHits()).toEqual([]);

    service.startIndexing();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/docs/search-index.json').flush({
      'user-guide/scheduler.md': 'Use cron expressions to schedule jobs.',
    });

    const hits = service.searchHits();
    expect(hits).toHaveLength(1);
    expect(hits[0].matchType).toBe('content');
    expect(hits[0].item.title).toBe('Scheduler');
    expect(service.isIndexing()).toBe(false);
    http.verify();
  });

  it('returns literal text and separate match spans for snippets', () => {
    docs.docSections.set([
      {
        title: 'Security',
        icon: 'security',
        description: '',
        items: [{ title: 'Tokens', description: 'Use <tokens>', assetPath: 'security.md' }],
      },
    ]);
    service.searchQuery.set('tokens');

    expect(service.searchHits()[0].snippet).toEqual([
      { text: 'Use <', match: false },
      { text: 'tokens', match: true },
      { text: '>', match: false },
    ]);
  });

  it('reuses the page index after an invalid or missing prebuilt index', () => {
    const http = TestBed.inject(HttpTestingController);
    service.searchQuery.set('cron');
    service.startIndexing();
    service.startIndexing();
    http.expectOne('/docs/search-index.json').flush(null, { status: 200, statusText: 'OK' });
    http.expectOne('/docs/user-guide/mounting.md').flush('Mounting');
    http.expectOne('/docs/user-guide/scheduler.md').flush('Use cron expressions.');

    expect(service.isIndexing()).toBe(false);
    expect(service.searchHits()[0]?.item.title).toBe('Scheduler');
    service.startIndexing();
    http.verify();
  });

  it('cancels index loading when the cache is cleared', () => {
    const http = TestBed.inject(HttpTestingController);
    service.startIndexing();
    const request = http.expectOne('/docs/search-index.json');
    service.clearMemoryCache();
    expect(request.cancelled).toBe(true);
    expect(service.isIndexing()).toBe(false);

    service.startIndexing();
    http.expectOne('/docs/search-index.json').flush({});
    http.verify();
  });

  it('clears the index cache', () => {
    service.startIndexing();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/docs/search-index.json').flush({ 'user-guide/scheduler.md': 'cron' });
    http.verify();

    service.searchQuery.set('cron');
    expect(service.searchHits()).toHaveLength(1);

    service.clearMemoryCache();
    expect(service.searchHits()).toEqual([]);
  });
});
