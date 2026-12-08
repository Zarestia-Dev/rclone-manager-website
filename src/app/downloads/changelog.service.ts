import { Observable, map } from 'rxjs';
import { Service, inject } from '@angular/core';
import { marked, type Token, type Tokens } from 'marked';
import { GithubService } from '../shared/github/github.service';
import { RCLONE_MANAGER_DEFAULT_BRANCH, RCLONE_MANAGER_REPO } from '../shared/github/repos';
import { createExternalLinkRenderer } from '../shared/markdown-links';
import { ChangelogSection, ChangelogVersion } from './downloads.models';
import { CHANGELOG_SECTION_ORDER } from './downloads.data';

@Service()
export class ChangelogService {
  private readonly github = inject(GithubService);

  fetchUnreleasedChanges(branch = RCLONE_MANAGER_DEFAULT_BRANCH): Observable<ChangelogSection[]> {
    return this.fetchChangelog(branch).pipe(
      map((tokens) => {
        const start = tokens.findIndex(
          (token) =>
            token.type === 'heading' &&
            token.depth === 2 &&
            /^(?:unreleased|\[unreleased\](?:\([^)]*\))?)$/i.test(token.text.trim()),
        );
        return start === -1 ? [] : readSections(tokens, start + 1);
      }),
    );
  }

  fetchFullChangelog(): Observable<ChangelogVersion[]> {
    return this.fetchChangelog().pipe(
      map((tokens) =>
        tokens.flatMap((token, index) => {
          if (token.type !== 'heading' || token.depth !== 2) return [];
          const heading = /^\[?([^\]]+?)\]?\s+-\s+(.+)$/.exec(token.text.trim());
          const version = heading?.[1]?.trim();
          const date = heading?.[2]?.trim();
          if (!version || !date) return [];
          const sections = readSections(tokens, index + 1).sort(compareSections);
          return [{ version, date, sections }];
        }),
      ),
    );
  }

  private fetchChangelog(branch = RCLONE_MANAGER_DEFAULT_BRANCH) {
    return this.github.getRaw(RCLONE_MANAGER_REPO, branch, 'CHANGELOG.md').pipe(
      map((content) => marked.lexer(content)),
    );
  }
}

function readSections(tokens: readonly Token[], start: number): ChangelogSection[] {
  const renderer = createExternalLinkRenderer();
  const sections = new Map<string, ChangelogSection>();
  let title = 'Changes';

  for (let index = start; index < tokens.length; index++) {
    const token = tokens[index];
    if (token.type === 'heading' && token.depth <= 2) break;
    if (token.type === 'heading' && token.depth === 3) {
      title = token.text;
    } else if (token.type === 'list') {
      let section = sections.get(title);
      if (!section) {
        section = { title, entries: [] };
        sections.set(title, section);
      }
      section.entries.push(
        ...token.items.map((item: Tokens.ListItem) => marked.parser(item.tokens, { renderer })),
      );
    }
  }

  return Array.from(sections.values());
}

function compareSections(a: ChangelogSection, b: ChangelogSection): number {
  const order = (title: string) => {
    const index = CHANGELOG_SECTION_ORDER.indexOf(title.toLowerCase().replace(/\s+/g, '-'));
    return index === -1 ? CHANGELOG_SECTION_ORDER.length : index;
  };
  return order(a.title) - order(b.title) || a.title.localeCompare(b.title);
}
