import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { DocsService } from '../docs.service';
import { DocsSearchService } from '../docs-search.service';
import { DocItem } from '../docs.models';
import { DocsSearch } from '../docs-search';
import { docItemHref } from '../docs-sidebar';

export interface NavSheetData {
  selectedItem: Signal<DocItem | null>;
  onSelect: (item: DocItem, event: MouseEvent, searchTerm?: string) => void;
}

@Component({
  selector: 'app-docs-nav-sheet',
  imports: [MatIconModule, MatButtonModule, DocsSearch],
  templateUrl: './docs-nav-sheet.html',
  styleUrl: './docs-nav-sheet.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocsNavSheet {
  private readonly bottomSheetRef = inject(MatBottomSheetRef<DocsNavSheet>);

  protected readonly data = inject<NavSheetData>(MAT_BOTTOM_SHEET_DATA);
  protected readonly docs = inject(DocsService);
  protected readonly search = inject(DocsSearchService);
  protected readonly itemHref = docItemHref;

  protected selectItem(item: DocItem, event: MouseEvent, searchTerm?: string): void {
    this.data.onSelect(item, event, searchTerm);
    if (event.defaultPrevented) this.bottomSheetRef.dismiss();
  }

  protected close(): void {
    this.bottomSheetRef.dismiss();
  }
}
