import { EMPTY, Observable, expand, map, of, reduce } from 'rxjs';
import { Service, inject } from '@angular/core';
import { GithubService } from '../shared/github/github.service';
import { RCLONE_MANAGER_ROADMAP_PROJECT_ID } from '../shared/github/repos';
import { RoadmapData, RoadmapItem } from './roadmap.models';
import { parseRoadmapResponse } from './roadmap-parser';

const FALLBACK_ITEMS: RoadmapItem[] = [
  {
    title: 'Enhanced Remote Management',
    description: 'Improving the interface for creating, editing, and organizing remotes.',
    status: 'in-progress',
    priority: 'medium',
    category: 'Feature',
    timeline: 'Short-Term',
  },
  {
    title: 'Performance Optimization',
    description: 'Streamlining backend communication and reducing resource usage.',
    status: 'in-progress',
    priority: 'high',
    category: 'Backend',
    timeline: 'Long-Term',
  },
  {
    title: 'UI Enhancements',
    description: 'Refining layout, icons, and theming for a smoother experience.',
    status: 'in-progress',
    priority: 'medium',
    category: 'Design',
    timeline: 'Short-Term',
  },
  {
    title: 'Advanced Rclone Features',
    description: 'Implementing filters, Bisync, bandwidth limits, and scheduling.',
    status: 'in-progress',
    priority: 'high',
    category: 'Feature',
    timeline: 'Long-Term',
  },
  {
    title: 'Localization',
    description: 'Added multi-language support (Internationalization #70).',
    status: 'done',
    priority: 'high',
    category: 'Feature',
  },
  {
    title: 'Docker & Web UI',
    description: 'Support for RClone Manager Web UI and Docker environments (#10).',
    status: 'done',
    priority: 'high',
    category: 'Feature',
  },
];

const PROJECT_QUERY = `
  query($id: ID!, $after: String) {
    node(id: $id) {
      ... on ProjectV2 {
        items(first: 100, after: $after) {
          pageInfo { hasNextPage endCursor }
          nodes {
            showOnWeb: fieldValueByName(name: "Show on Web") {
              ... on ProjectV2ItemFieldSingleSelectValue { name }
            }
            status: fieldValueByName(name: "Status") {
              ... on ProjectV2ItemFieldSingleSelectValue { name }
            }
            priority: fieldValueByName(name: "Priority") {
              ... on ProjectV2ItemFieldSingleSelectValue { name }
            }
            category: fieldValueByName(name: "Category") {
              ... on ProjectV2ItemFieldSingleSelectValue { name }
            }
            timeline: fieldValueByName(name: "Timeline") {
              ... on ProjectV2ItemFieldSingleSelectValue { name }
            }
            description: fieldValueByName(name: "Description") {
              ... on ProjectV2ItemFieldTextValue { text }
            }
            content {
              ... on Issue {
                title
                body
                url
              }
              ... on PullRequest {
                title
                body
                url
              }
              ... on DraftIssue {
                title
                body
              }
            }
          }
        }
      }
    }
  }
`;

@Service()
export class RoadmapService {
  private readonly github = inject(GithubService);

  fetchRoadmap(): Observable<RoadmapData> {
    if (!this.github.hasGraphqlAccess()) {
      return of({ items: FALLBACK_ITEMS, preview: true });
    }

    const load = (after: string | null) =>
      this.github
        .graphql(PROJECT_QUERY, { id: RCLONE_MANAGER_ROADMAP_PROJECT_ID, after })
        .pipe(map(parseRoadmapResponse));

    return load(null).pipe(
      expand(({ nextCursor }) => (nextCursor ? load(nextCursor) : EMPTY), 1),
      reduce((items: RoadmapItem[], page) => items.concat(page.items), []),
      map((items) => ({ items })),
    );
  }
}
