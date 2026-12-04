import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { marked } from 'marked';
import { RoadmapService } from './roadmap.service';

@Component({
  selector: 'app-roadmap',
  imports: [MatIconModule, MatChipsModule, MatProgressSpinnerModule],
  templateUrl: './roadmap-board.html',
  styleUrl: './roadmap-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoadmapBoard {
  private readonly roadmapService = inject(RoadmapService);

  private readonly roadmapResource = rxResource({
    stream: () => this.roadmapService.fetchRoadmap(),
  });

  protected readonly allItems = computed(() => this.roadmapResource.value()?.items ?? []);
  protected readonly isLoading = computed(() => this.roadmapResource.isLoading());
  protected readonly error = computed(() =>
    this.roadmapResource.error() ? 'Could not load roadmap. Please try again later.' : null,
  );

  protected readonly doneItems = computed(() =>
    this.allItems().filter((item) => item.status === 'done'),
  );
  protected readonly inProgressItems = computed(() =>
    this.allItems().filter((item) => item.status === 'in-progress'),
  );
  protected readonly todoItems = computed(() =>
    this.allItems().filter((item) => item.status === 'todo'),
  );

  protected renderMarkdown(text: string): string {
    if (!text) return '';
    return marked.parseInline(text) as string;
  }
}
