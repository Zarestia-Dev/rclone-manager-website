import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBottomSheet, MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ViewportService } from '../core/viewport.service';
import { getBasePath } from '../shared/base-path';
import { DocsService } from './docs.service';
import { DocsSearchService } from './docs-search.service';
import { HighlightService } from './highlight.service';
import { DocItem } from './docs.models';
import { findItemBySlug, itemSlug } from './docs-sidebar';
import { renderMarkdown } from './markdown';
import { buildTocMarkerPath, relativeTocLevel } from './toc-marker';
import { DocsNavSheet, NavSheetData } from './docs-nav-sheet/docs-nav-sheet';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface TocLink extends TocItem {
  relLevel: number;
}

@Component({
  selector: 'app-docs',
  imports: [
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatBottomSheetModule,
  ],
  templateUrl: './docs.html',
  styleUrl: './docs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:scroll)': 'updateActiveHeading()',
    '(window:resize)': 'updateActiveMarker()',
  },
})
export class Docs {
  protected readonly docService = inject(DocsService);
  protected readonly searchService = inject(DocsSearchService);
  protected readonly viewport = inject(ViewportService);

  private readonly sanitizer = inject(DomSanitizer);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly highlight = inject(HighlightService);

  private bottomSheetRef: MatBottomSheetRef<DocsNavSheet> | null = null;
  private pendingScrollTerm: string | undefined;
  private renderCleanup?: AbortController;
  private headingElements: HTMLElement[] = [];
  private scrollSpyRafId = 0;
  private currentSlug = '';

  readonly selectedItem = signal<DocItem | null>(null);
  readonly toc = signal<TocItem[]>([]);
  readonly renderedContent = signal<SafeHtml>('');
  readonly loading = signal(false);
  readonly activeTocId = signal('');
  readonly isSearchFocused = signal(false);
  readonly searchFocusIndex = signal(-1);

  readonly bgPathD = signal('');
  readonly activeDashArray = signal('0, 0');
  readonly activeDashOffset = signal(0);
  readonly markerVisible = signal(false);

  private readonly minTocLevel = computed(() => {
    const levels = this.toc().map((item) => item.level);
    return levels.length > 0 ? Math.min(...levels) : 2;
  });

  readonly tocLinks = computed<TocLink[]>(() => {
    const minLevel = this.minTocLevel();
    return this.toc().map((item) => ({
      ...item,
      relLevel: relativeTocLevel(item.level, minLevel),
    }));
  });

  readonly contentArea = viewChild<ElementRef<HTMLElement>>('contentArea');
  private readonly tocNav = viewChild<ElementRef<HTMLElement>>('tocNav');

  constructor() {
    this.loadDocs();

    // The URL is the source of truth: render whichever slug it points at.
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      if (!slug) return;

      this.currentSlug = slug;
      const current = this.selectedItem();
      if (current && itemSlug(current) === slug) return;

      const item = findItemBySlug(this.docService.docSections(), slug);
      if (item?.assetPath) {
        this.selectedItem.set(item);
        this.loadContent(item.assetPath);
      }
    });

    // Fragment navigation (deep links, back/forward) must wait for content.
    this.route.fragment.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((fragment) => {
      if (!fragment) return;
      afterNextRender(() => this.scrollToAnchor(fragment), { injector: this.injector });
    });

    effect(() => {
      this.activeTocId();
      requestAnimationFrame(() => this.updateActiveMarker());
    });

    effect(() => {
      if (!this.viewport.isMobile() && this.bottomSheetRef) {
        this.bottomSheetRef.dismiss();
        this.bottomSheetRef = null;
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.scrollSpyRafId) cancelAnimationFrame(this.scrollSpyRafId);
      this.renderCleanup?.abort();
    });
  }

  // ─── Scroll spy ─────────────────────────────────────────────────────────────

  updateActiveHeading(): void {
    if (this.scrollSpyRafId) return;
    this.scrollSpyRafId = requestAnimationFrame(() => {
      this.scrollSpyRafId = 0;
      this.updateActiveFromScroll();
    });
  }

  private updateActiveFromScroll(): void {
    if (this.headingElements.length === 0) return;

    const triggerLine = 120;
    let active = this.headingElements[0];
    for (const heading of this.headingElements) {
      if (heading.getBoundingClientRect().top <= triggerLine) active = heading;
      else break;
    }

    if (active.id && this.activeTocId() !== active.id) {
      this.activeTocId.set(active.id);
    }
  }

  // ─── Data loading ───────────────────────────────────────────────────────────

  private loadDocs(): void {
    this.loading.set(true);
    this.docService
      .loadSummary()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.docService.docSections.set(data.sections);
          this.docService.quickLinks.set(data.quickLinks);

          const slug = this.route.snapshot.paramMap.get('slug') ?? '';
          this.currentSlug = slug;
          const restoredItem = slug ? findItemBySlug(data.sections, slug) : null;
          const itemToSelect = restoredItem ?? data.sections[0]?.items[0] ?? null;

          if (itemToSelect?.assetPath) {
            const current = this.selectedItem();
            const alreadySelected =
              current !== null && itemSlug(current) === itemSlug(itemToSelect);

            this.selectedItem.set(itemToSelect);
            // Normalize /docs to a deep link for the first page.
            if (!slug) {
              void this.router.navigate(['/docs', itemSlug(itemToSelect)], { replaceUrl: true });
            }
            if (!alreadySelected) {
              this.loadContent(itemToSelect.assetPath);
            }
          } else {
            this.loading.set(false);
          }

          this.searchService.startIndexing(data.sections);
        },
        error: () => this.loading.set(false),
      });
  }

  selectItem(item: DocItem, searchTerm?: string): void {
    if (item.isExternal) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (!item.assetPath) return;

    const slug = itemSlug(item);
    const query = searchTerm ?? this.searchService.searchQuery();
    this.selectedItem.set(item);
    this.searchService.searchQuery.set('');

    if (slug === this.currentSlug) {
      this.loadContent(item.assetPath, query);
      return;
    }

    this.currentSlug = slug;
    void this.router.navigate(['/docs', slug]);
    this.loadContent(item.assetPath, query);
  }

  openNavSheet(): void {
    const data: NavSheetData = {
      selectedItem: this.selectedItem,
      onSelect: (item, searchTerm) => this.selectItem(item, searchTerm),
    };

    this.bottomSheetRef = this.bottomSheet.open(DocsNavSheet, {
      data,
      panelClass: 'docs-nav-sheet-panel',
    });

    this.bottomSheetRef.afterDismissed().subscribe(() => {
      this.bottomSheetRef = null;
      if (this.pendingScrollTerm !== undefined) {
        this.scrollToMatchOrTop(this.pendingScrollTerm);
        this.pendingScrollTerm = undefined;
      }
    });
  }

  // ─── Search ─────────────────────────────────────────────────────────────────

  onSearchInput(event: Event): void {
    this.updateSearch((event.target as HTMLInputElement).value);
  }

  private updateSearch(query: string): void {
    this.searchService.searchQuery.set(query);
    this.searchFocusIndex.set(-1);
  }

  onSearchBlur(): void {
    // Delay hiding the overlay so result click events still fire.
    setTimeout(() => this.isSearchFocused.set(false), 200);
  }

  onSearchKeydown(event: KeyboardEvent): void {
    const hits = this.searchService.searchHits();
    if (hits.length === 0) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.searchFocusIndex.update((index) => (index + 1) % hits.length);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.searchFocusIndex.update((index) => (index - 1 + hits.length) % hits.length);
        break;
      case 'Enter':
        if (this.searchFocusIndex() >= 0) {
          event.preventDefault();
          const hit = hits[this.searchFocusIndex()];
          if (hit) this.selectItem(hit.item, this.searchService.searchQuery());
        }
        break;
    }

    requestAnimationFrame(() => {
      document.querySelector('.search-hit.focused')?.scrollIntoView({ block: 'nearest' });
    });
  }

  // ─── Content rendering ──────────────────────────────────────────────────────

  private loadContent(path: string, searchTerm?: string): void {
    this.renderCleanup?.abort();
    this.renderCleanup = new AbortController();
    this.loading.set(true);

    this.docService
      .fetchPage(path)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (markdown) => {
          const query = searchTerm ?? this.searchService.searchQuery();
          const html = renderMarkdown(markdown, {
            basePath: getBasePath(),
            docPath: path,
            searchTerm: query,
          });

          this.renderedContent.set(this.sanitizer.bypassSecurityTrustHtml(html));
          this.loading.set(false);

          // The DOM is ready in the next render: wire up everything that needs it.
          afterNextRender(
            () => {
              this.attachLinkListeners();
              this.attachCopyButtons();
              this.highlightCodeBlocks();
              this.extractAndSetToc();
              this.updateActiveFromScroll();

              if (this.bottomSheetRef) {
                this.pendingScrollTerm = query;
              } else {
                this.scrollToMatchOrTop(query);
              }
            },
            { injector: this.injector },
          );
        },
        error: () => {
          this.renderedContent.set(
            this.sanitizer.bypassSecurityTrustHtml('<p class="error-text">Error loading content.</p>'),
          );
          this.loading.set(false);
        },
      });
  }

  private extractAndSetToc(): void {
    const contentElement = this.contentArea()?.nativeElement;
    if (!contentElement) return;

    const tocItems: TocItem[] = [];
    const headings: HTMLElement[] = [];

    contentElement.querySelectorAll<HTMLElement>('h1, h2, h3, h4').forEach((heading) => {
      if (!heading.id) return;
      headings.push(heading);

      const clone = heading.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('.material-icons, .heading-anchor').forEach((element) => element.remove());

      tocItems.push({
        id: heading.id,
        text: clone.innerText.trim(),
        level: Number(heading.tagName[1]),
      });
    });

    this.headingElements = headings;
    this.toc.set(tocItems);
  }

  private scrollToMatchOrTop(searchTerm?: string): void {
    const contentElement = this.contentArea()?.nativeElement;
    if (searchTerm && contentElement) {
      const highlight = contentElement.querySelector<HTMLElement>('.content-highlight');
      if (highlight) {
        highlight.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }

    const fragment = this.route.snapshot.fragment;
    if (fragment && contentElement) {
      this.scrollToAnchor(fragment);
      return;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private scrollToAnchor(fragment: string): void {
    const contentElement = this.contentArea()?.nativeElement;
    if (!contentElement || !fragment) return;

    const target = contentElement.querySelector<HTMLElement>(`#${CSS.escape(fragment)}`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Smooth-scrolls to a heading and records the fragment as a history entry. */
  scrollToSection(id: string, event?: Event): void {
    event?.preventDefault();
    const target = this.contentArea()?.nativeElement.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (!target) return;

    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    void this.router.navigate(['/docs', this.currentSlug], { fragment: id });
  }

  // ─── DOM attachment ─────────────────────────────────────────────────────────

  private attachCopyButtons(): void {
    const contentElement = this.contentArea()?.nativeElement;
    if (!contentElement) return;

    contentElement.querySelectorAll<HTMLPreElement>('pre').forEach((pre) => {
      if (pre.parentElement?.classList.contains('code-block-wrapper')) return;

      const button = document.createElement('button');
      button.className = 'code-copy-btn';
      button.title = 'Copy code';
      button.type = 'button';
      button.innerHTML = '<span class="material-icons">content_copy</span>';
      button.addEventListener('click', () => void this.copyCodeToClipboard(pre, button), {
        signal: this.renderCleanup?.signal,
      });

      const wrapper = document.createElement('div');
      wrapper.className = 'code-block-wrapper';
      pre.replaceWith(wrapper);
      wrapper.append(pre, button);
    });
  }

  private async copyCodeToClipboard(pre: HTMLElement, button: HTMLButtonElement): Promise<void> {
    const text = pre.querySelector('code')?.innerText ?? pre.innerText;
    try {
      await navigator.clipboard.writeText(text);
      button.innerHTML = '<span class="material-icons">check</span>';
      button.classList.add('copied');
      setTimeout(() => {
        button.innerHTML = '<span class="material-icons">content_copy</span>';
        button.classList.remove('copied');
      }, 2000);
    } catch {
      console.error('Failed to copy code to clipboard');
    }
  }

  private attachLinkListeners(): void {
    const contentElement = this.contentArea()?.nativeElement;
    if (!contentElement) return;

    contentElement.querySelectorAll<HTMLAnchorElement>('a').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href) return;

      if (href.startsWith('#')) {
        link.addEventListener('click', (event) => this.scrollToSection(href.slice(1), event), {
          signal: this.renderCleanup?.signal,
        });
        return;
      }

      if (isExternalLink(href)) return;

      // Internal doc links were rewritten to `<basePath>/docs/<slug>`.
      const match = href.match(/\/docs\/([^/?#]+)/);
      if (!match) return;

      const slug = decodeURIComponent(match[1]);
      link.addEventListener(
        'click',
        (event) => {
          event.preventDefault();
          if (slug && slug !== this.currentSlug) {
            void this.router.navigate(['/docs', slug]);
          }
        },
        { signal: this.renderCleanup?.signal },
      );
    });
  }

  private highlightCodeBlocks(): void {
    const contentElement = this.contentArea()?.nativeElement;
    if (!contentElement) return;

    const blocks = Array.from(contentElement.querySelectorAll<HTMLElement>('pre code'));
    if (blocks.length === 0) return;
    void this.highlight.highlightAll(blocks);
  }

  openExternalLink(url: string | undefined): void {
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  }

  // ─── TOC marker ─────────────────────────────────────────────────────────────

  private updateActiveMarker(): void {
    const navElement = this.tocNav()?.nativeElement;
    if (!navElement) {
      this.markerVisible.set(false);
      return;
    }

    const linkElements = Array.from(navElement.querySelectorAll<HTMLElement>('.toc-link'));
    if (linkElements.length === 0) {
      this.markerVisible.set(false);
      return;
    }

    const relLevels = this.tocLinks().map((link) => link.relLevel);
    const geometry = buildTocMarkerPath(
      linkElements.map((element, index) => ({
        offsetTop: element.offsetTop,
        offsetHeight: element.offsetHeight,
        relLevel: relLevels[index] ?? 0,
      })),
    );
    this.bgPathD.set(geometry.pathD);

    const activeElement = navElement.querySelector<HTMLElement>('.toc-link.active');
    const activeIndex = activeElement ? linkElements.indexOf(activeElement) : -1;
    const segment = geometry.segments[activeIndex];

    if (!segment) {
      this.markerVisible.set(false);
      return;
    }

    this.activeDashArray.set(`${segment.length}, ${geometry.totalLength}`);
    this.activeDashOffset.set(-segment.start);
    this.markerVisible.set(true);
  }
}

function isExternalLink(href: string): boolean {
  return /^(https?:|mailto:|tel:)/i.test(href);
}
