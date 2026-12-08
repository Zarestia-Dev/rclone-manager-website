import { computed, inject, Service } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { GithubService } from '../shared/github/github.service';
import { RCLONE_MANAGER_REPO_ID } from '../shared/github/repos';

/** Keeps the directory and its first reveal alive across route visits in this tab. */
@Service()
export class CommunityContributors {
  private readonly github = inject(GithubService);
  private readonly directory = rxResource({
    stream: () => this.github.getContributors(RCLONE_MANAGER_REPO_ID),
  });
  private hasRevealed = false;

  readonly contributors = computed(() => (this.directory.hasValue() ? this.directory.value() : []));
  readonly loading = this.directory.isLoading;
  readonly failed = computed(() => !!this.directory.error());

  claimReveal(): boolean {
    if (this.hasRevealed) return false;
    this.hasRevealed = true;
    return true;
  }

  retry(): void {
    this.directory.reload();
  }
}
