import { describe, expect, it } from 'vitest';
import {
  highlightSearchMatches,
  processAlerts,
  processCustomIcons,
  renderMarkdown,
  resolveAssetPath,
} from './markdown';

const options = { basePath: '', docPath: 'getting-started/home.md' };

describe('renderMarkdown', () => {
  it('adds a slug id and anchor link to headings', () => {
    const html = renderMarkdown('# Getting Started', options);

    expect(html).toContain('<h1 id="getting-started">');
    expect(html).toContain('class="heading-anchor"');
  });

  it('keeps duplicate heading ids unique', () => {
    const html = renderMarkdown('# Setup\n\n# Setup', options);

    expect(html).toContain('id="setup"');
    expect(html).toContain('id="setup-1"');
  });

  it('rewrites relative image paths against the deployment base path', () => {
    const html = renderMarkdown('![Alt](../assets/image.png)', {
      basePath: '/site',
      docPath: 'user-guide/page.md',
    });

    expect(html).toContain('src="/site/docs/assets/image.png"');
  });

  it('rewrites internal markdown links to docs routes', () => {
    const html = renderMarkdown('[Mounting](user-guide/mounting.md)', {
      basePath: '/site',
      docPath: 'getting-started/home.md',
    });

    expect(html).toContain('href="/site/docs/mounting"');
  });

  it('keeps external links safe with target and rel attributes', () => {
    const html = renderMarkdown('[Site](https://example.com)', options);

    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('renders custom icons as Material Icons', () => {
    const html = renderMarkdown('[[icon:sync.primary]]', options);

    expect(html).toContain('<span class="material-icons md-icon primary">sync</span>');
  });

  it('converts GitHub alerts into styled alert boxes', () => {
    const html = renderMarkdown('> [!NOTE]\n> Read this first', options);

    expect(html).toContain('markdown-alert markdown-alert-note');
    expect(html).toContain('markdown-alert-title');
    expect(html).toContain('Read this first');
  });

  it('highlights a search term in text but not in attributes', () => {
    const html = renderMarkdown('[keyword](https://example.com/keyword)', {
      ...options,
      searchTerm: 'keyword',
    });

    expect(html).toContain('<mark class="content-highlight">keyword</mark>');
    expect(html).toContain('href="https://example.com/keyword"');
  });

  it('removes scripts from the rendered output', () => {
    const html = renderMarkdown('<script>alert(1)</script>\n\nSafe', options);

    expect(html).not.toContain('<script');
    expect(html).toContain('Safe');
  });
});

describe('highlightSearchMatches', () => {
  it('returns the input unchanged for short terms', () => {
    expect(highlightSearchMatches('<b>x</b>', 'x')).toBe('<b>x</b>');
  });

  it('escapes regex characters in the search term', () => {
    const html = highlightSearchMatches('a.b', 'a.b');

    expect(html).toBe('<mark class="content-highlight">a.b</mark>');
  });
});

describe('processCustomIcons', () => {
  it('supports the optional color suffix', () => {
    expect(processCustomIcons('[[icon:check_circle.success]]')).toBe(
      '<span class="material-icons md-icon success">check_circle</span>',
    );
  });
});

describe('processAlerts', () => {
  it('leaves regular blockquotes untouched', () => {
    expect(processAlerts('<blockquote><p>Hello</p></blockquote>')).toBe(
      '<blockquote><p>Hello</p></blockquote>',
    );
  });
});

describe('resolveAssetPath', () => {
  it('resolves parent directories', () => {
    expect(resolveAssetPath('user-guide', '../assets/a.png', '/site')).toBe(
      '/site/docs/assets/a.png',
    );
  });

  it('leaves absolute, external and data URLs untouched', () => {
    expect(resolveAssetPath('user-guide', '/img/a.png', '/site')).toBe('/img/a.png');
    expect(resolveAssetPath('user-guide', 'https://example.com/a.png', '/site')).toBe(
      'https://example.com/a.png',
    );
    expect(resolveAssetPath('user-guide', 'data:image/png;base64,abc', '/site')).toBe(
      'data:image/png;base64,abc',
    );
  });
});
