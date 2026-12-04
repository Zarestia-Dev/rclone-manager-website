import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { rxResource } from '@angular/core/rxjs-interop';
import { GithubService } from '../shared/github/github.service';
import { RCLONE_MANAGER_REPO } from '../shared/github/repos';

interface TranslationOption {
  name: string;
  url: string;
  icon: string;
  description: string;
}

const TRANSLATION_OPTIONS: TranslationOption[] = [
  {
    name: 'Crowdin',
    url: 'https://crowdin.com/project/rclone-manger',
    icon: 'translate',
    description: 'Help us translate the application into your language on Crowdin.',
  },
  {
    name: 'Translation Guide',
    url: 'https://github.com/Zarestia-Dev/rclone-manager/blob/master/CONTRIBUTING.md#adding-translations',
    icon: 'menu_book',
    description: 'Read our guide on how to contribute new translations via GitHub.',
  },
];

@Component({
  selector: 'app-community-page',
  imports: [MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './community.html',
  styleUrl: './community.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Community {
  private readonly github = inject(GithubService);

  private readonly contributorsResource = rxResource({
    stream: () => this.github.getContributors(RCLONE_MANAGER_REPO),
  });

  protected readonly contributors = computed(() => this.contributorsResource.value() ?? []);
  protected readonly isLoading = computed(() => this.contributorsResource.isLoading());
  protected readonly contributorsCount = computed(() => this.contributors().length);
  protected readonly translationOptions = TRANSLATION_OPTIONS;
}
