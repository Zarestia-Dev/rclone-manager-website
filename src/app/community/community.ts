import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { RCLONE_MANAGER_DEFAULT_BRANCH, RCLONE_MANAGER_REPO } from '../shared/github/repos';
import { CommunityContributors } from './community-contributors.service';

const PROJECT = `https://github.com/${RCLONE_MANAGER_REPO}`;
const CONTRIBUTING = `${PROJECT}/blob/${RCLONE_MANAGER_DEFAULT_BRANCH}/CONTRIBUTING.md`;

@Component({
  selector: 'app-community-page',
  imports: [MatIconModule, MatButtonModule, NgTemplateOutlet, RouterLink],
  templateUrl: './community.html',
  styleUrl: './community.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Community {
  protected readonly directory = inject(CommunityContributors);
  protected readonly revealContributors = signal(false);
  protected readonly placeholders = [1, 2, 3, 4, 5, 6];
  protected readonly project = PROJECT;
  protected readonly contributorHistory = `${PROJECT}/graphs/contributors`;

  protected readonly sections = [
    {
      title: 'Get help',
      links: [
        {
          title: 'Troubleshoot a problem',
          description: 'Find fixes for common setup and runtime problems.',
          icon: 'build',
          tone: 'primary',
          route: '/docs/troubleshooting',
        },
        {
          title: 'Ask a question',
          description: 'Get help with setup or share how you use RClone Manager.',
          icon: 'forum',
          tone: 'accent',
          href: `${PROJECT}/discussions`,
        },
        {
          title: 'Report an issue',
          description: 'Report a reproducible problem or suggest an improvement.',
          icon: 'bug_report',
          tone: 'orange',
          href: `${PROJECT}/issues/new/choose`,
        },
      ],
    },
    {
      title: 'Contribute',
      links: [
        {
          title: 'Code and documentation',
          description: 'Read the project’s contribution guide before opening a pull request.',
          icon: 'code',
          tone: 'primary',
          href: CONTRIBUTING,
        },
        {
          title: 'Find an issue to work on',
          description: 'Browse open issues and discuss a fix with the maintainers.',
          icon: 'assignment',
          tone: 'accent',
          href: `${PROJECT}/issues?q=is%3Aissue%20is%3Aopen`,
        },
        {
          title: 'Translate on Crowdin',
          description: 'Add or review translations for your language.',
          icon: 'translate',
          tone: 'purple',
          href: 'https://crowdin.com/project/rclone-manger',
        },
        {
          title: 'Translation guide',
          description: 'See how to contribute and verify translations.',
          icon: 'menu_book',
          tone: 'accent',
          href: `${CONTRIBUTING}#adding-translations`,
        },
      ],
    },
  ] as const;

  constructor() {
    effect(() => {
      if (this.directory.contributors().length && this.directory.claimReveal()) {
        this.revealContributors.set(true);
      }
    });
  }
}
