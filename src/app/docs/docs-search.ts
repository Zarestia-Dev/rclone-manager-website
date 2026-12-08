import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DocItem } from './docs.models';
import { DocsSearchService } from './docs-search.service';
import { docItemHref } from './docs-sidebar';

@Component({
  selector: 'app-docs-search',
  imports: [MatIconModule, MatProgressSpinnerModule],
  templateUrl: './docs-search.html',
  styleUrl: './docs-search.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.inline]': 'inline()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class DocsSearch {
  readonly inline = input(false);
  readonly resultSelected = output<{ item: DocItem; event: MouseEvent; term: string }>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly resultLinks = viewChildren<ElementRef<HTMLAnchorElement>>('resultLink');
  protected readonly search = inject(DocsSearchService);
  protected readonly itemHref = docItemHref;
  protected readonly focused = signal(false);

  protected onFocus(): void {
    this.focused.set(true);
    this.search.startIndexing();
  }

  protected onFocusOut(event: FocusEvent): void {
    if (
      !(event.relatedTarget instanceof Node) ||
      !this.host.nativeElement.contains(event.relatedTarget)
    ) {
      this.focused.set(false);
    }
  }

  protected onKeydown(event: KeyboardEvent, input: HTMLInputElement): void {
    if (event.key === 'Escape' && this.search.searchQuery()) {
      event.preventDefault();
      event.stopPropagation();
      this.search.searchQuery.set('');
      input.focus();
      return;
    }

    const links = this.resultLinks();
    if (!links.length) return;
    if (event.key === 'Enter' && event.target === input) {
      event.preventDefault();
      links[0]?.nativeElement.click();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    const index = links.findIndex((link) => link.nativeElement === event.target);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const start = index < 0 && step < 0 ? 0 : index;
    const next = (start + step + links.length) % links.length;
    event.preventDefault();
    links[next]?.nativeElement.focus();
  }

  protected select(item: DocItem, event: MouseEvent): void {
    this.resultSelected.emit({ item, event, term: this.search.searchQuery() });
  }
}
