import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DocsService } from '../docs.service';
import { DocsSearchService } from '../docs-search.service';
import { DocItem } from '../docs.models';

export interface NavSheetData {
  selectedItem: Signal<DocItem | null>;
  onSelect: (item: DocItem, searchTerm?: string) => void;
}

@Component({
  selector: 'app-docs-nav-sheet',
  imports: [MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './docs-nav-sheet.html',
  styleUrl: './docs-nav-sheet.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocsNavSheet {
  private readonly bottomSheetRef = inject(MatBottomSheetRef<DocsNavSheet>);

  protected readonly data = inject<NavSheetData>(MAT_BOTTOM_SHEET_DATA);
  protected readonly docs = inject(DocsService);
  protected readonly searchService = inject(DocsSearchService);

  onSearchInput(event: Event): void {
    this.searchService.searchQuery.set((event.target as HTMLInputElement).value);
  }

  selectItem(item: DocItem, searchTerm?: string): void {
    this.data.onSelect(item, searchTerm);
    this.bottomSheetRef.dismiss(item);
  }
}
