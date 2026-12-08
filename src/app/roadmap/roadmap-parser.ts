import { isRecord } from '../shared/github/github.models';
import { RoadmapItem } from './roadmap.models';

/** Reads one GitHub Projects page and keeps the items marked for the website. */
export function parseRoadmapResponse(response: unknown): {
  items: RoadmapItem[];
  nextCursor: string | null;
} {
  if (!isRecord(response) || (Array.isArray(response['errors']) && response['errors'].length)) {
    throw new Error('GitHub Projects did not return the roadmap');
  }
  const data = response['data'];
  const node = isRecord(data) ? data['node'] : null;
  const connection = isRecord(node) ? node['items'] : null;
  const nodes = isRecord(connection) ? connection['nodes'] : null;
  const pageInfo = isRecord(connection) ? connection['pageInfo'] : null;
  if (!Array.isArray(nodes) || !isRecord(pageInfo) || typeof pageInfo['hasNextPage'] !== 'boolean') {
    throw new Error('GitHub Projects returned an invalid roadmap page');
  }

  const cursor = pageInfo['endCursor'];
  const nextCursor = pageInfo['hasNextPage'] && typeof cursor === 'string' ? cursor : null;
  if (pageInfo['hasNextPage'] && !nextCursor) {
    throw new Error('GitHub Projects did not specify the next roadmap page');
  }

  const items: RoadmapItem[] = [];
  const projectItems: readonly unknown[] = nodes;
  for (const item of projectItems) {
    if (!isRecord(item) || textProperty(item['showOnWeb'], 'name') !== 'Yes') continue;

    items.push({
      title: textProperty(item['content'], 'title') || 'Untitled',
      description: cleanDescription(
        textProperty(item['description'], 'text') || textProperty(item['content'], 'body') || '',
      ),
      status: parseStatus(textProperty(item['status'], 'name')),
      priority: parsePriority(textProperty(item['priority'], 'name')),
      category: textProperty(item['category'], 'name') || 'Feature',
      timeline: textProperty(item['timeline'], 'name'),
      link: textProperty(item['content'], 'url'),
    });
  }
  return { items, nextCursor };
}

function textProperty(value: unknown, property: string): string | undefined {
  const text = isRecord(value) ? value[property] : undefined;
  return typeof text === 'string' ? text : undefined;
}

/** Strips markdown structure from a project description for the card preview. */
export function cleanDescription(text: string): string {
  if (!text) return '';

  const description = text
    .replace(/^#{1,6}\s+.*/gm, '')
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/\[[ x]\]\s*/gi, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const limit = 200;
  if (description.length <= limit) return description;
  const preview = description.slice(0, limit - 1);
  const boundary = preview.lastIndexOf(' ');
  return `${boundary > 0 ? preview.slice(0, boundary) : preview}…`;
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
