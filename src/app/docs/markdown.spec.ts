import { describe, expect, it } from 'vitest';
import { renderMarkdown as renderPage, RenderMarkdownOptions, resolveAssetPath } from './markdown';

const options = { basePath: '', docPath: 'getting-started/home.md' };
const renderMarkdown = (source: string, options: RenderMarkdownOptions) =>
  renderPage(source, options).html;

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

  it('reserves intrinsic image space while respecting an authored width', () => {
    const html = renderMarkdown(
      '<img src="../assets/server-dashboard.webp" alt="Dashboard" width="300">',
      { ...options, basePath: '/site' },
    );
    const image = new DOMParser().parseFromString(html, 'text/html').querySelector('img')!;
    expect(image.getAttribute('width')).toBe('300');
    expect(Number(image.getAttribute('height'))).toBeGreaterThan(0);
    expect(image.getAttribute('loading')).toBe('lazy');
  });

  it('builds the TOC from sanitized headings before adding search highlights', () => {
    const page = renderPage('# Overview\n\n## [[icon:sync]] Install `rclone`\n\n### Setup', {
      ...options,
      searchTerm: 'rclone',
    });

    expect(page.headings.map(({ text, level }) => [text, level])).toEqual([
      ['Install rclone', 2],
      ['Setup', 3],
    ]);
  });

  it('keeps a wide table semantic and inserts copy controls before rendering code', () => {
    const html = renderMarkdown(
      '| Setting | Value |\n| --- | --- |\n| port | 8080 |\n\n```bash\necho hello\n```',
      options,
    );
    const rendered = new DOMParser().parseFromString(html, 'text/html');

    expect(rendered.querySelector('.markdown-table > table thead')).not.toBeNull();
    expect(rendered.querySelector('.code-block-wrapper button')?.getAttribute('aria-label')).toBe(
      'Copy code',
    );
    expect(rendered.querySelector('.code-block-wrapper pre code')?.textContent).toBe(
      'echo hello\n',
    );
  });

  it('preserves paragraphs when an author wraps the Markdown source', () => {
    expect(renderMarkdown('First line\ncontinues here.', options)).not.toContain('<br>');
  });

  it('rewrites internal markdown links to docs routes', () => {
    const html = renderMarkdown('[Mounting](user-guide/mounting.md)', {
      basePath: '/site',
      docPath: 'getting-started/home.md',
    });

    expect(html).toContain('href="/site/docs/mounting"');
  });

  it('preserves cross-page fragments and base-prefixed site links', () => {
    const html = renderMarkdown(
      '[Mount](../user-guide/mounting.md#options) [Download](/downloads?edition=server)',
      {
        ...options,
        basePath: '/site',
      },
    );

    expect(html).toContain('href="/site/docs/mounting#options"');
    expect(html).toContain('href="/site/downloads?edition=server"');
  });

  it('leaves literal icon tokens in code and highlights terms outside icon ligatures', () => {
    const html = renderMarkdown('[[icon:sync]] Sync `[[icon:sync]]`', {
      ...options,
      searchTerm: 'sync',
    });

    expect(html).toContain('<span class="material-icons md-icon" aria-hidden="true">sync</span>');
    expect(html).toContain('<mark class="content-highlight">Sync</mark>');
    expect(html).toContain('<code>[[icon:<mark class="content-highlight">sync</mark>]]</code>');
  });

  it('keeps external links safe with target and rel attributes', () => {
    const html = renderMarkdown('[Site](https://example.com)', options);

    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('renders custom icons as Material Icons', () => {
    const html = renderMarkdown('[[icon:sync.primary]]', options);

    expect(html).toContain(
      '<span class="material-icons md-icon primary" aria-hidden="true">sync</span>',
    );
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

describe('blockquote rendering', () => {
  it('leaves regular blockquotes untouched', () => {
    expect(renderMarkdown('> Hello', options)).toMatch(
      /<blockquote>\s*<p>Hello<\/p>\s*<\/blockquote>/,
    );
  });

  it('preserves nested quotes inside alerts', () => {
    const html = renderMarkdown('> [!NOTE]\n> Main tip\n>\n> > A nested quote', options);
    const rendered = new DOMParser().parseFromString(html, 'text/html');
    expect(rendered.querySelector('.markdown-alert blockquote')?.textContent).toContain(
      'A nested quote',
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
