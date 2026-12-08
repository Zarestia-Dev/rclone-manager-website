import { describe, expect, it } from 'vitest';
import { cleanDescription, parseRoadmapResponse } from './roadmap-parser';

const response = {
  data: {
    node: {
      items: {
        pageInfo: { hasNextPage: true, endCursor: 'next' },
        nodes: [
          {
            showOnWeb: { name: 'Yes' },
            status: { name: 'In Progress' },
            priority: { name: 'High' },
            category: { name: 'Feature' },
            timeline: { name: 'Short-Term' },
            description: { text: '## Heading\n- item\n' },
            content: { title: 'Remote Management', body: 'Body', url: 'https://example.com/1' },
          },
          { showOnWeb: { name: 'No' }, content: { title: 'Hidden Item' } },
          { content: { title: 'No visibility field' } },
          null,
        ],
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

  it('returns the cursor for the next page', () => {
    expect(parseRoadmapResponse(response).nextCursor).toBe('next');
  });

  it('rejects missing or malformed project data', () => {
    expect(() => parseRoadmapResponse({})).toThrow();
    expect(() => parseRoadmapResponse({ data: { node: null } })).toThrow();
  });
});

describe('cleanDescription', () => {
  it('strips headings, bullets, checkboxes and links', () => {
    const text = '# Title\n\n- [ ] task\n- item\n1. numbered\nSee [docs](https://example.com).';

    expect(cleanDescription(text)).toBe('task item numbered See docs.');
  });

  it('truncates long descriptions', () => {
    expect(cleanDescription('a'.repeat(300))).toHaveLength(200);
    expect(cleanDescription('word '.repeat(45))).toBe(`${'word '.repeat(38)}word…`);
  });

  it('returns an empty string for empty input', () => {
    expect(cleanDescription('')).toBe('');
  });
});
