import {
  AfterRenderRef,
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
import { NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink, Scroll } from '@angular/router';
import { Subscription, map } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  MatBottomSheet,
  MatBottomSheetModule,
  MatBottomSheetRef,
} from '@angular/material/bottom-sheet';
import { DomSanitizer, SafeHtml, Title } from '@angular/platform-browser';
import { ViewportService } from '../core/viewport.service';
import { getBasePath } from '../shared/base-path';
import { WEBSITE_DEFAULT_BRANCH, WEBSITE_REPO } from '../shared/github/repos';
import { DocsService } from './docs.service';
import { DocsSearch } from './docs-search';
import { DocsSearchService } from './docs-search.service';
import { HighlightService } from './highlight.service';
import { DocItem } from './docs.models';
import { docItemHref, findItemBySlug, itemSlug } from './docs-sidebar';
import { MarkdownHeading, renderMarkdown } from './markdown';
import { relativeTocLevel } from './toc-marker';
import { DocsToc } from './docs-toc';
import { DocsNavSheet, NavSheetData } from './docs-nav-sheet/docs-nav-sheet';

@Component({
  selector: 'app-docs',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    MatIconModule,
    MatButtonModule,
    DocsSearch,
    DocsToc,
    MatBottomSheetModule,
  ],
  templateUrl: './docs.html',
  styleUrls: ['./docs.scss', './docs-markdown.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:scroll)': 'updateActiveHeading()',
    '(click)': 'onContentClick($event)',
  },
})
export class Docs {
  protected readonly docService = inject(DocsService);
  private readonly searchService = inject(DocsSearchService);
  protected readonly itemHref = docItemHref;

  protected readonly viewport = inject(ViewportService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly highlight = inject(HighlightService);
  private readonly title = inject(Title);

  private bottomSheetRef?: MatBottomSheetRef<DocsNavSheet>;
  private pendingSearch?: { slug: string; term: string };
  private pendingPosition: [number, number] | null = null;
  private pendingScroll?: () => void;
  private pageRequest?: Subscription;
  private pendingRender?: AfterRenderRef;
  private headingElements: HTMLElement[] = [];
  private scrollSpyRafId = 0;
  protected currentSlug = '';

  protected readonly selectedItem = signal<DocItem | null>(null);
  protected readonly currentSection = computed(() => {
    const item = this.selectedItem();
    return item && this.docService.docSections().find((section) => section.items.includes(item));
  });
  protected readonly renderedContent = signal<SafeHtml>('');
  protected readonly state = signal<'loading' | 'ready' | 'error' | 'missing'>('loading');
  protected readonly editHref = computed(() => {
    const path = this.selectedItem()?.assetPath;
    return path
      ? `https://github.com/${WEBSITE_REPO}/blob/${WEBSITE_DEFAULT_BRANCH}/public/docs/${path}`
      : '';
  });

  protected readonly activeTocId = signal('');
  protected readonly copyMessage = signal('');

  private readonly toc = signal<MarkdownHeading[]>([]);
  protected readonly tocLinks = computed(() => {
    const headings = this.toc();
    const minLevel = Math.min(...headings.map((heading) => heading.level));
    return headings.map((heading) => ({
      ...heading,
      relLevel: relativeTocLevel(heading.level, minLevel),
    }));
  });

  private readonly contentArea = viewChild<ElementRef<HTMLElement>>('contentArea');
  private readonly guide = viewChild<ElementRef<HTMLElement>>('guide');
  private readonly sidebarNav = viewChild<ElementRef<HTMLElement>>('sidebarNav');
  private readonly inlineContents = viewChild<DocsToc>('inlineContents');

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.currentSlug = params.get('slug') ?? '';
      const item = findItemBySlug(this.docService.docSections(), this.currentSlug);
      const search = this.pendingSearch;
      this.pendingSearch = undefined;
      this.pendingPosition = null;
      this.selectedItem.set(item);
      this.loadContent(search?.slug === this.currentSlug ? search.term : '');
    });

    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      if (!(event instanceof Scroll)) return;
      const pageTitle = this.selectedItem()?.title ?? 'Documentation page not found';
      this.title.setTitle(`${pageTitle} · RClone Manager Docs`);
      if (event.scrollBehavior === 'manual') return;
      if (this.state() === 'loading') {
        this.pendingPosition = event.position;
      } else if (event.anchor && !event.position) {
        this.scrollToAnchor(event.anchor);
      }
    });

    effect(() => {
      this.selectedItem();
      if (this.viewport.isMobile()) return;
      afterNextRender(
        () => {
          const sidebar = this.sidebarNav()?.nativeElement;
          const current = sidebar?.querySelector<HTMLElement>('[aria-current="page"]');
          if (!sidebar || !current) return;
          const bounds = sidebar.getBoundingClientRect();
          const item = current.getBoundingClientRect();
          if (item.top < bounds.top || item.bottom > bounds.bottom) {
            sidebar.scrollTop += item.top - bounds.top - bounds.height / 3;
          }
        },
        { injector: this.injector },
      );
    });

    effect(() => {
      if (!this.viewport.isMobile()) this.bottomSheetRef?.dismiss();
    });

    this.destroyRef.onDestroy(() => {
      if (this.scrollSpyRafId) cancelAnimationFrame(this.scrollSpyRafId);
      this.pendingRender?.destroy();
      this.bottomSheetRef?.dismiss();
      this.pageRequest?.unsubscribe();
    });
  }

  protected selectItem(item: DocItem, event: MouseEvent, searchTerm = ''): void {
    if (item.isExternal || !isPlainClick(event)) return;
    if (!item.assetPath) return;
    event.preventDefault();
    const slug = itemSlug(item);
    this.searchService.searchQuery.set('');

    if (slug === this.currentSlug) {
      if (this.route.snapshot.fragment) {
        void this.router.navigate(['/docs', slug], { scroll: 'manual' });
      }
      this.loadContent(searchTerm, false);
      return;
    }

    this.pendingSearch = { slug, term: searchTerm };
    void this.router.navigate(['/docs', slug]);
  }

  protected openNavSheet(): void {
    if (this.bottomSheetRef) return;
    const data: NavSheetData = {
      selectedItem: this.selectedItem,
      onSelect: (item, event, searchTerm) => this.selectItem(item, event, searchTerm),
    };
    const sheet = this.bottomSheet.open(DocsNavSheet, {
      data,
      panelClass: 'docs-nav-sheet-panel',
      ariaLabel: 'Browse documentation',
      autoFocus: 'dialog',
    });
    this.bottomSheetRef = sheet;
    sheet
      .afterDismissed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.bottomSheetRef = undefined;
        this.pendingScroll?.();
        this.pendingScroll = undefined;
      });
  }

  protected loadContent(searchTerm = '', restoreFragment = true): void {
    this.pageRequest?.unsubscribe();
    this.pendingRender?.destroy();
    this.pendingScroll = undefined;
    this.headingElements = [];
    this.toc.set([]);
    this.activeTocId.set('');
    this.copyMessage.set('');
    this.inlineContents()?.close();

    const path = this.selectedItem()?.assetPath;
    if (!path) {
      this.state.set('missing');
      return;
    }

    this.state.set('loading');
    const query = searchTerm.trim();
    this.pageRequest = this.docService
      .fetchPage(path)
      .pipe(
        map((markdown) =>
          renderMarkdown(markdown, {
            basePath: getBasePath(),
            docPath: path,
            searchTerm: query,
          }),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (page) => {
          this.renderedContent.set(this.sanitizer.bypassSecurityTrustHtml(page.html));
          this.toc.set(page.headings);
          this.activeTocId.set(page.headings[0]?.id ?? '');
          this.state.set('ready');

          this.pendingRender = afterNextRender(
            () => {
              this.pendingRender = undefined;
              const article = this.contentArea()?.nativeElement;
              if (!article) return;
              this.headingElements = page.headings.flatMap(({ id }) => {
                const heading = article.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
                return heading ? [heading] : [];
              });
              void this.highlight.highlightAll([
                ...article.querySelectorAll<HTMLElement>('pre code'),
              ]);
              const scroll = () => {
                const match = query
                  ? article.querySelector<HTMLElement>('.content-highlight')
                  : null;
                const position = this.pendingPosition;
                this.pendingPosition = null;
                const fragment = restoreFragment ? this.route.snapshot.fragment : null;
                if (match) {
                  openEnclosingDetails(match);
                  match.scrollIntoView({ behavior: 'instant', block: 'center' });
                } else if (position)
                  window.scrollTo({ left: position[0], top: position[1], behavior: 'instant' });
                else if (fragment) this.scrollToAnchor(fragment);
                else window.scrollTo({ top: 0, behavior: 'instant' });
                this.updateActiveHeading();
              };
              if (this.bottomSheetRef) this.pendingScroll = scroll;
              else scroll();
            },
            { injector: this.injector },
          );
        },
        error: () => this.state.set('error'),
      });
  }

  private scrollToAnchor(id: string, interactive = false): void {
    const heading = this.contentArea()?.nativeElement.querySelector<HTMLElement>(
      `#${CSS.escape(id)}`,
    );
    if (!heading) return;
    openEnclosingDetails(heading);
    const animate = interactive && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heading.scrollIntoView({ behavior: animate ? 'smooth' : 'instant', block: 'start' });
    if (interactive) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  protected skipToContent(event: MouseEvent): void {
    event.preventDefault();
    this.guide()?.nativeElement.focus();
  }

  protected scrollToSection(id: string, event: MouseEvent): void {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    this.inlineContents()?.close();
    this.scrollToAnchor(id, true);
    void this.router.navigate(['/docs', this.currentSlug], { fragment: id, scroll: 'manual' });
  }

  protected onContentClick(event: MouseEvent): void {
    const target = event.target;
    if (!isPlainClick(event) || !(target instanceof Element)) return;
    this.inlineContents()?.closeIfOutside(target);
    if (!this.contentArea()?.nativeElement.contains(target)) return;
    const copy = target.closest<HTMLButtonElement>('button.code-copy-btn');
    if (copy) {
      void this.copyCode(copy);
      return;
    }

    const link = target.closest<HTMLAnchorElement>('a[href]');
    const base = getBasePath();
    if (!link || link.origin !== location.origin || !link.pathname.startsWith(`${base}/`)) return;
    const path = link.pathname.slice(base.length);
    if (!/^\/(?:docs\/[^/]+|downloads|community|roadmap)\/?$/.test(path)) return;

    if (path === `/docs/${this.currentSlug}` && link.hash) {
      this.scrollToSection(decodeURIComponent(link.hash.slice(1)), event);
    } else {
      event.preventDefault();
      void this.router.navigateByUrl(path + link.search + link.hash);
    }
  }

  private async copyCode(button: HTMLButtonElement): Promise<void> {
    const code = button.closest('.code-block-wrapper')?.querySelector('pre code');
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      button.classList.add('copied');
      this.copyMessage.set('Code copied.');
      setTimeout(() => button.classList.remove('copied'), 1800);
    } catch {
      this.copyMessage.set('Could not copy code.');
    }
  }

  protected updateActiveHeading(): void {
    if (this.scrollSpyRafId) return;
    this.scrollSpyRafId = requestAnimationFrame(() => {
      this.scrollSpyRafId = 0;
      const article = this.contentArea()?.nativeElement;
      if (!article) return;
      const trigger = parseFloat(getComputedStyle(article).scrollMarginTop) + 4;
      let active = this.headingElements[0];
      for (const heading of this.headingElements) {
        if (!heading.getClientRects().length) continue;
        if (heading.getBoundingClientRect().top > trigger) break;
        active = heading;
      }
      this.activeTocId.set(active?.id ?? '');
    });
  }
}

function openEnclosingDetails(target: Element): void {
  for (
    let details = target.closest('details');
    details;
    details = details.parentElement?.closest('details') ?? null
  ) {
    details.open = true;
  }
}

function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}
