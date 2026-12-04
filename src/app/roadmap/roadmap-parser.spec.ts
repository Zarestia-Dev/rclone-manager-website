import { describe, expect, it } from 'vitest';
import {
  cleanDescription,
  parseRoadmapResponse,
  type GraphQLResponse,
} from './roadmap-parser';

const response: GraphQLResponse = {
  data: {
    organization: {
      projectV2: {
        items: {
          nodes: [
            {
              fieldValues: {
                nodes: [
                  { name: 'Yes', field: { name: 'Show on Web' } },
                  { name: 'In Progress', field: { name: 'Status' } },
                  { name: 'High', field: { name: 'Priority' } },
                  { name: 'Feature', field: { name: 'Category' } },
                  { name: 'Short-Term', field: { name: 'Timeline' } },
                  { text: '## Heading\n- item\n', field: { name: 'Description' } },
                ],
              },
              content: { title: 'Remote Management', body: 'Body', url: 'https://example.com/1' },
            },
            {
              fieldValues: {
                nodes: [
                  { name: 'No', field: { name: 'Show on Web' } },
                  { name: 'Done', field: { name: 'Status' } },
                ],
              },
              content: { title: 'Hidden Item' },
            },
            {
              fieldValues: {
                nodes: [{ name: 'Done', field: { name: 'Status' } }],
              },
              content: { title: 'Untitled fallback' },
            },
          ],
        },
      },
    },
  },
};

describe('parseRoadmapResponse', () => {
  it('only includes items marked "Show on Web"', () => {
    const result = parseRoadmapResponse(response);

    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe('Remote Management');
  });

  it('maps status, priority, category and timeline', () => {
    const [item] = parseRoadmapResponse(response).items;

    expect(item).toMatchObject({
      status: 'in-progress',
      priority: 'high',
      category: 'Feature',
      timeline: 'Short-Term',
      link: 'https://example.com/1',
    });
  });

  it('cleans markdown from descriptions', () => {
    const [item] = parseRoadmapResponse(response).items;

    expect(item.description).toBe('item');
  });

  it('handles an empty or malformed response', () => {
    expect(parseRoadmapResponse({} as GraphQLResponse).items).toEqual([]);
  });
});

describe('cleanDescription', () => {
  it('strips headings, bullets, checkboxes and links', () => {
    const text = '# Title\n\n- [ ] task\n- item\n1. numbered\nSee [docs](https://example.com).';

    expect(cleanDescription(text)).toBe('task item numbered See docs.');
  });

  it('truncates long descriptions', () => {
    expect(cleanDescription('a'.repeat(300))).toHaveLength(200);
  });

  it('returns an empty string for empty input', () => {
    expect(cleanDescription('')).toBe('');
  });
});
