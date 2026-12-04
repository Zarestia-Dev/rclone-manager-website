import { Observable, map } from 'rxjs';
import { Service, inject } from '@angular/core';
import { GithubService } from '../shared/github/github.service';
import { RCLONE_MANAGER_DEFAULT_BRANCH, RCLONE_MANAGER_REPO } from '../shared/github/repos';
import { ChangelogVersion } from './downloads.models';
import { CHANGELOG_SECTION_ORDER, SECTION_ICONS } from './downloads.data';

export interface ChangelogSection {
  title: string;
  items: string[];
}

@Service()
export class ChangelogService {
  private readonly github = inject(GithubService);

  fetchUnreleasedChanges(): Observable<ChangelogSection[]> {
    return this.fetchChangelog().pipe(map((content) => parseUnreleased(content)));
  }

  fetchFullChangelog(): Observable<ChangelogVersion[]> {
    return this.fetchChangelog().pipe(map((content) => parseFullChangelog(content)));
  }

  getSections(version: ChangelogVersion): string[] {
    return Object.keys(version.changes).sort((a, b) => {
      const indexA = CHANGELOG_SECTION_ORDER.indexOf(a);
      const indexB = CHANGELOG_SECTION_ORDER.indexOf(b);

      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.localeCompare(b);
    });
  }

  getSectionIcon(section: string): string {
    return Object.hasOwn(SECTION_ICONS, section) ? SECTION_ICONS[section] : 'info';
  }

  getSectionTitle(section: string): string {
    return section
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  getRelativeTime(dateString: string): string {
    const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  private fetchChangelog(): Observable<string> {
    return this.github.getRaw(RCLONE_MANAGER_REPO, RCLONE_MANAGER_DEFAULT_BRANCH, 'CHANGELOG.md');
  }
}

function parseFullChangelog(changelogText: string): ChangelogVersion[] {
  const changelog: ChangelogVersion[] = [];
  let currentVersion: ChangelogVersion | null = null;
  let currentSection: string | null = null;

  for (const line of changelogText.split('\n')) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    const versionMatch = line.match(/^##\s+\[?([^\]]+)\]?\s*-\s*(.+)$/);
    if (versionMatch) {
      if (currentVersion) changelog.push(currentVersion);

      currentVersion = {
        version: versionMatch[1].trim(),
        date: versionMatch[2].trim(),
        changes: {},
        isLatest: changelog.length === 0,
      };
      currentSection = null;
      continue;
    }

    if (!currentVersion) continue;

    const sectionMatch = line.match(/^###\s+(.+)$/);
    if (sectionMatch) {
      currentSection = sectionMatch[1].trim().toLowerCase().replace(/\s+/g, '-');
      currentVersion.changes[currentSection] ??= [];
      continue;
    }

    if (!currentSection) continue;

    if (/^\s*[-*•]\s+/.test(line)) {
      const content = line.replace(/^\s*[-*•]\s*/, '').trim();
      if (content) {
        currentVersion.changes[currentSection].push(formatMarkdown(content));
      }
      continue;
    }

    const currentList = currentVersion.changes[currentSection];
    if (currentList?.length) {
      currentList[currentList.length - 1] += `<br>${formatMarkdown(trimmedLine)}`;
    }
  }

  if (currentVersion) changelog.push(currentVersion);
  return changelog;
}

function parseUnreleased(content: string): ChangelogSection[] {
  const unreleasedMatch = content.match(/## Unreleased\n\n([\s\S]*?)(?=\n## \[|$)/);
  if (!unreleasedMatch) return [];

  const sections: ChangelogSection[] = [];
  for (const rawSection of unreleasedMatch[1].split(/\n### /)) {
    if (!rawSection.trim()) continue;

    const [title = '', ...bodyLines] = rawSection.split('\n');
    const items = bodyLines
      .map((line) => line.trim())
      .filter((line) => line.startsWith('- '))
      .map((line) => line.substring(2));

    if (items.length > 0) {
      sections.push({ title: title.trim(), items });
    }
  }

  return sections;
}

function formatMarkdown(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
    )
    .replace(
      /(?<!href="|]\()https?:\/\/[^\s<]+/g,
      (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`,
    );
}
