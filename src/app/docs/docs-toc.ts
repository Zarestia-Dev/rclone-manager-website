import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { getBasePath } from '../shared/base-path';
import { TocMarkerGeometry, buildTocMarkerPath } from './toc-marker';

interface TocLink {
  id: string;
  text: string;
  relLevel: number;
}

@Component({
  selector: 'app-docs-toc',
  imports: [MatIconModule, NgTemplateOutlet],
  templateUrl: './docs-toc.html',
  styleUrl: './docs-toc.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.inline]': 'inline()',
    '[attr.role]': "inline() ? null : 'complementary'",
    '(keydown.escape)': 'closeFromKeyboard($event)',
  },
})
export class DocsToc {
  readonly links = input.required<readonly TocLink[]>();
  readonly slug = input.required<string>();
  readonly activeId = input.required<string>();
  readonly inline = input(false);
  readonly sectionSelected = output<{ id: string; event: MouseEvent }>();

  private readonly details = viewChild<ElementRef<HTMLDetailsElement>>('details');
  private readonly summary = viewChild<ElementRef<HTMLElement>>('summary');
  private readonly nav = viewChild<ElementRef<HTMLElement>>('tocNav');
  private readonly linkElements = viewChildren<ElementRef<HTMLAnchorElement>>('tocLink');

  protected readonly routeHref = computed(() => `${getBasePath()}/docs/${this.slug()}`);
  protected readonly geometry = signal<TocMarkerGeometry | null>(null);
  private readonly activeIndex = computed(() =>
    this.links().findIndex((link) => link.id === this.activeId()),
  );
  protected readonly marker = computed(() => {
    const geometry = this.geometry();
    const segment = geometry?.segments[this.activeIndex()];
    return geometry && segment
      ? { dashArray: `${segment.length}, ${geometry.totalLength}`, dashOffset: -segment.start }
      : null;
  });

  constructor() {
    effect((onCleanup) => {
      const nav = this.nav()?.nativeElement;
      const links = this.links();
      const elements = this.linkElements();
      if (!nav) return;

      const observer = new ResizeObserver(() => {
        this.geometry.set(
          buildTocMarkerPath(
            elements.map(({ nativeElement }, index) => ({
              offsetTop: nativeElement.offsetTop,
              offsetHeight: nativeElement.offsetHeight,
              relLevel: links[index]?.relLevel ?? 0,
            })),
          ),
        );
        this.revealActiveLink(nav.parentElement);
      });
      observer.observe(nav);
      onCleanup(() => observer.disconnect());
    });

    effect((onCleanup) => {
      const nav = this.nav()?.nativeElement;
      this.activeIndex();
      if (!nav) return;
      const frame = requestAnimationFrame(() => this.revealActiveLink(nav.parentElement));
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }

  close(): void {
    const details = this.details()?.nativeElement;
    if (details) details.open = false;
  }

  closeIfOutside(target: Element): void {
    const details = this.details()?.nativeElement;
    if (details?.open && !details.contains(target)) this.close();
  }

  protected closeFromKeyboard(event: Event): void {
    if (!this.details()?.nativeElement.open) return;
    event.preventDefault();
    this.close();
    this.summary()?.nativeElement.focus();
  }

  protected sectionHref(id: string): string {
    return `${this.routeHref()}#${encodeURIComponent(id)}`;
  }

  protected revealActiveLink(viewport: HTMLElement | null): void {
    const link = this.linkElements()[this.activeIndex()]?.nativeElement;
    if (!viewport || !link) return;

    const active = link.getBoundingClientRect();
    const bounds = viewport.getBoundingClientRect();
    const padding = getComputedStyle(viewport);
    const top = bounds.top + parseFloat(padding.paddingTop);
    const bottom = bounds.bottom - parseFloat(padding.paddingBottom);
    if (active.top < top) viewport.scrollBy({ top: active.top - top });
    else if (active.bottom > bottom) viewport.scrollBy({ top: active.bottom - bottom });
  }
}
