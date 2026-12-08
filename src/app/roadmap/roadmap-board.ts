import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { marked } from 'marked';
import { createExternalLinkRenderer } from '../shared/markdown-links';
import { RoadmapService } from './roadmap.service';
import { RoadmapItem } from './roadmap.models';

const STATUSES = [
  { value: 'in-progress', label: 'In progress', icon: 'pending', tone: 'accent' },
  { value: 'todo', label: 'Planned', icon: 'event', tone: 'purple' },
  { value: 'done', label: 'Completed', icon: 'check_circle', tone: 'primary' },
] as const;

const INITIAL_ITEM_COUNT = 4;

@Component({
  selector: 'app-roadmap',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './roadmap-board.html',
  styleUrl: './roadmap-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoadmapBoard {
  private readonly roadmapService = inject(RoadmapService);

  protected readonly roadmap = rxResource({
    stream: () => this.roadmapService.fetchRoadmap(),
  });

  private readonly allItems = computed(() =>
    this.roadmap.hasValue() ? this.roadmap.value().items : [],
  );
  protected readonly selectedStatus = signal<RoadmapItem['status']>('in-progress');
  protected readonly expanded = signal(false);
  protected readonly filters = computed(() =>
    STATUSES.map((status) => ({
      ...status,
      count: this.allItems().filter((item) => item.status === status.value).length,
    })),
  );
  protected readonly selectedFilter = computed(() =>
    this.filters().find((filter) => filter.value === this.selectedStatus()),
  );
  protected readonly currentItems = computed(() =>
    this.allItems().filter((item) => item.status === this.selectedStatus()),
  );
  protected readonly visibleItems = computed(() => {
    const items = this.currentItems();
    const renderer = createExternalLinkRenderer();
    return (this.expanded() ? items : items.slice(0, INITIAL_ITEM_COUNT)).map((item) => ({
      ...item,
      preview: marked.parseInline(item.description, { async: false, renderer }),
    }));
  });
  protected readonly canExpand = computed(() => this.currentItems().length > INITIAL_ITEM_COUNT);

  protected selectStatus(status: RoadmapItem['status']): void {
    if (status === this.selectedStatus()) return;
    this.selectedStatus.set(status);
    this.expanded.set(false);
  }
}
