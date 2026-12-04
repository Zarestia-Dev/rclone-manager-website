import { Observable, catchError, map, of } from 'rxjs';
import { Service, inject } from '@angular/core';
import { GithubService } from '../shared/github/github.service';
import { RoadmapData, RoadmapItem } from './roadmap.models';
import { GraphQLResponse, parseRoadmapResponse } from './roadmap-parser';

const ORG_NAME = 'Zarestia-Dev';
const PROJECT_NUMBER = 2;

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
  query($org: String!, $number: Int!) {
    organization(login: $org) {
      projectV2(number: $number) {
        items(first: 100) {
          nodes {
            fieldValues(first: 20) {
              nodes {
                ... on ProjectV2ItemFieldSingleSelectValue {
                  name
                  field { ... on ProjectV2FieldCommon { name } }
                }
                ... on ProjectV2ItemFieldTextValue {
                  text
                  field { ... on ProjectV2FieldCommon { name } }
                }
              }
            }
            content {
              ... on Issue {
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
      console.debug('No GitHub GraphQL access configured - using fallback roadmap data.');
      return of({ lastUpdated: new Date().toISOString(), items: FALLBACK_ITEMS });
    }

    return this.github
      .graphql<GraphQLResponse>(PROJECT_QUERY, { org: ORG_NAME, number: PROJECT_NUMBER })
      .pipe(
        map((response) => parseRoadmapResponse(response)),
        catchError((error: unknown) => {
          console.error('Failed to fetch roadmap from GitHub:', error);
          return of({ lastUpdated: new Date().toISOString(), items: FALLBACK_ITEMS });
        }),
      );
  }
}
