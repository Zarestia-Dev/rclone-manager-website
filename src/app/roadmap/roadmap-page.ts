import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GithubService } from '../shared/github/github.service';
import { RCLONE_MANAGER_REPO } from '../shared/github/repos';
import { ChangelogService } from '../downloads/changelog.service';
import { RoadmapBoard } from './roadmap-board';

@Component({
  selector: 'app-roadmap-page',
  imports: [MatIconModule, MatChipsModule, MatProgressSpinnerModule, RoadmapBoard],
  templateUrl: './roadmap-page.html',
  styleUrl: './roadmap-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoadmapPage {
  protected readonly changelog = inject(ChangelogService);
  private readonly github = inject(GithubService);

  private readonly changesResource = rxResource({
    stream: () => this.changelog.fetchUnreleasedChanges(),
  });

  private readonly issuesResource = rxResource({
    stream: () => this.github.getIssues(RCLONE_MANAGER_REPO),
  });

  protected readonly incomingChanges = computed(() => this.changesResource.value() ?? []);
  protected readonly developmentIssues = computed(() => this.issuesResource.value() ?? []);
  protected readonly isLoading = computed(
    () => this.changesResource.isLoading() || this.issuesResource.isLoading(),
  );
}
