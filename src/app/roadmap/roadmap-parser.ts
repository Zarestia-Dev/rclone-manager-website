import { RoadmapData, RoadmapItem } from './roadmap.models';

export interface GraphQLFieldValue {
  name?: string;
  text?: string;
  field?: { name: string };
}

export interface GraphQLItemContent {
  title?: string;
  body?: string;
  url?: string;
}

export interface GraphQLProjectItem {
  fieldValues: { nodes: GraphQLFieldValue[] };
  content: GraphQLItemContent;
}

export interface GraphQLResponse {
  data: {
    organization: {
      projectV2: {
        items: { nodes: GraphQLProjectItem[] };
      };
    };
  };
}

/** Maps the GitHub Projects GraphQL response to the roadmap model. */
export function parseRoadmapResponse(response: GraphQLResponse): RoadmapData {
  const nodes = response?.data?.organization?.projectV2?.items?.nodes ?? [];
  const items: RoadmapItem[] = [];

  for (const node of nodes) {
    const fieldValues = node.fieldValues?.nodes ?? [];
    const field = (name: string): GraphQLFieldValue | undefined =>
      fieldValues.find((value) => value.field?.name === name);

    // Only include items explicitly marked for the website.
    if (field('Show on Web')?.name !== 'Yes') continue;

    items.push({
      title: node.content?.title || 'Untitled',
      description: cleanDescription(field('Description')?.text || node.content?.body || ''),
      status: parseStatus(field('Status')?.name),
      priority: parsePriority(field('Priority')?.name),
      category: field('Category')?.name || 'Feature',
      timeline: field('Timeline')?.name,
      link: node.content?.url,
    });
  }

  return { lastUpdated: new Date().toISOString(), items };
}

/** Strips markdown structure from a project description for the card preview. */
export function cleanDescription(text: string): string {
  if (!text) return '';

  return text
    .replace(/^#{1,6}\s+.*/gm, '')
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/\[[ x]\]\s*/gi, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 200);
}

function parseStatus(rawStatus?: string): RoadmapItem['status'] {
  const status = rawStatus?.toLowerCase() ?? '';
  if (status.includes('progress')) return 'in-progress';
  if (status.includes('done')) return 'done';
  return 'todo';
}

function parsePriority(rawPriority?: string): RoadmapItem['priority'] {
  const priority = rawPriority?.toLowerCase() ?? '';
  if (priority.includes('high')) return 'high';
  if (priority.includes('low')) return 'low';
  return 'medium';
}
