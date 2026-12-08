import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ChangelogService } from '../downloads/changelog.service';
import { GithubService } from '../shared/github/github.service';
import {
  RCLONE_MANAGER_DEFAULT_BRANCH,
  RCLONE_MANAGER_DEVELOPMENT_BRANCH,
  RCLONE_MANAGER_REPO,
  RCLONE_MANAGER_REPO_ID,
  RCLONE_MANAGER_ROADMAP_URL,
} from '../shared/github/repos';
import { RoadmapBoard } from './roadmap-board';

const REPO_URL = `https://github.com/${RCLONE_MANAGER_REPO}`;
const ISSUE_PREVIEW_COUNT = 4;

@Component({
  selector: 'app-roadmap-page',
  imports: [DatePipe, MatButtonModule, MatIconModule, RoadmapBoard],
  templateUrl: './roadmap-page.html',
  styleUrl: './roadmap-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoadmapPage {
  private readonly changelog = inject(ChangelogService);
  private readonly github = inject(GithubService);
  protected readonly allIssuesVisible = signal(false);

  protected readonly roadmapUrl = RCLONE_MANAGER_ROADMAP_URL;
  protected readonly issuesUrl = `${REPO_URL}/issues?q=is%3Aissue%20is%3Aopen`;
  protected readonly branches = [
    { name: RCLONE_MANAGER_DEFAULT_BRANCH, label: 'Main' },
    { name: RCLONE_MANAGER_DEVELOPMENT_BRANCH, label: 'Development' },
  ];
  protected readonly selectedBranch = signal(RCLONE_MANAGER_DEFAULT_BRANCH);
  protected readonly changelogUrl = computed(
    () => `${REPO_URL}/blob/${this.selectedBranch()}/CHANGELOG.md`,
  );

  protected readonly changes = rxResource({
    params: () => this.selectedBranch(),
    stream: ({ params }) => this.changelog.fetchUnreleasedChanges(params),
  });
  protected readonly changeSections = computed(() =>
    this.changes.hasValue() ? this.changes.value() : [],
  );

  protected readonly changelogMissing = computed(() => {
    const error = this.changes.error();
    return error instanceof HttpErrorResponse && error.status === 404;
  });

  protected readonly issues = rxResource({
    stream: () => this.github.getIssues(RCLONE_MANAGER_REPO_ID),
  });

  private readonly openIssues = computed(() =>
    this.issues.hasValue() ? this.issues.value().filter((issue) => !issue.pull_request) : [],
  );
  protected readonly visibleIssues = computed(() =>
    this.allIssuesVisible() ? this.openIssues() : this.openIssues().slice(0, ISSUE_PREVIEW_COUNT),
  );
  protected readonly canExpandIssues = computed(
    () => this.openIssues().length > ISSUE_PREVIEW_COUNT,
  );
}
