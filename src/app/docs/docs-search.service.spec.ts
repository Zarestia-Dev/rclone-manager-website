import { describe, expect, it, beforeEach } from 'vitest';
import { SecurityContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { DomSanitizer } from '@angular/platform-browser';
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

    service.startIndexing(SECTIONS);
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

  it('escapes HTML in snippets', () => {
    docs.docSections.set([
      {
        title: 'Security',
        icon: 'security',
        description: '',
        items: [{ title: 'Tokens', description: 'Use <tokens>', assetPath: 'security.md' }],
      },
    ]);
    service.searchQuery.set('tokens');

    const snippet = TestBed.inject(DomSanitizer).sanitize(
      SecurityContext.HTML,
      service.searchHits()[0].snippet,
    );
    expect(snippet).toContain('&lt;');
    expect(snippet).toContain('&gt;');
    expect(snippet).toContain('<mark class="search-highlight">tokens</mark>');
  });

  it('clears the index cache', () => {
    service.startIndexing(SECTIONS);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/docs/search-index.json').flush({ 'user-guide/scheduler.md': 'cron' });
    http.verify();

    service.searchQuery.set('cron');
    expect(service.searchHits()).toHaveLength(1);

    service.clearMemoryCache();
    expect(service.searchHits()).toEqual([]);
  });
});
