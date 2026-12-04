import DOMPurify from 'dompurify';
import { marked, Renderer, Token } from 'marked';

export interface RenderMarkdownOptions {
  /** Deployment prefix without trailing slash (e.g. `/zarestia/rclone-manager`). */
  basePath: string;
  /** Path of the document relative to `public/docs`, e.g. `getting-started/home.md`. */
  docPath: string;
  /** Optional term to wrap in `<mark>` elements. */
  searchTerm?: string;
}

interface AlertStyle {
  icon: string;
  title: string;
}

const ALERT_STYLES: Record<string, AlertStyle> = {
  NOTE: { icon: 'info', title: 'Note' },
  INFO: { icon: 'info', title: 'Info' },
  TIP: { icon: 'lightbulb', title: 'Tip' },
  IMPORTANT: { icon: 'report_problem', title: 'Important' },
  WARNING: { icon: 'warning', title: 'Warning' },
  CAUTION: { icon: 'dangerous', title: 'Caution' },
};

/**
 * Renders a documentation markdown file to sanitized HTML. All doc-specific
 * transforms (icons, alerts, search highlighting, asset paths) live here so the
 * page component only has to wire the resulting HTML into the DOM.
 */
export function renderMarkdown(markdown: string, options: RenderMarkdownOptions): string {
  const renderer = createRenderer(options.basePath, options.docPath);
  let html = marked.parse(markdown, { renderer, gfm: true, breaks: true }) as string;

  if (options.searchTerm && options.searchTerm.length >= 2) {
    html = highlightSearchMatches(html, options.searchTerm);
  }

  html = processCustomIcons(html);
  html = processAlerts(html);
  html = resolveImageSources(html, options.docPath, options.basePath);

  // DOMPurify drops `target` by default; it is safe here because every external
  // link also carries rel="noopener noreferrer".
  return DOMPurify.sanitize(html, { ADD_ATTR: ['target'] });
}

/** Replaces `[[icon:name.color]]` with a Material Icons span. */
export function processCustomIcons(html: string): string {
  return html.replace(/\[\[icon:([a-z0-9_]+)(?:\.([a-z]+))?\]\]/g, (_match, name: string, color?: string) => {
    const colorClass = color ? ` ${color}` : '';
    return `<span class="material-icons md-icon${colorClass}">${name}</span>`;
  });
}

/** Converts GitHub-style `> [!NOTE]` blockquotes into styled alert boxes. */
export function processAlerts(html: string): string {
  return html.replace(
    /<blockquote>\s*<p>\[!(NOTE|INFO|TIP|IMPORTANT|WARNING|CAUTION)\]([\s\S]*?)<\/blockquote>/gi,
    (_match, type: string, content: string) => {
      const style = ALERT_STYLES[type.toUpperCase()];
      return `
        <div class="markdown-alert markdown-alert-${type.toLowerCase()}">
          <p class="markdown-alert-title">
            <span class="material-icons">${style.icon}</span>
            ${style.title}
          </p>
          ${content}
        </div>
      `;
    },
  );
}

/** Highlights a search term in text nodes without touching HTML tags. */
export function highlightSearchMatches(html: string, term: string): string {
  if (!term || term.length < 2) return html;

  const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matcher = new RegExp(`(${escapedTerm})`, 'gi');

  return html
    .split(/(<[^>]*>)/)
    .map((part) =>
      part.startsWith('<')
        ? part
        : part.replace(matcher, '<mark class="content-highlight">$1</mark>'),
    )
    .join('');
}

/** Rewrites relative image sources so they resolve under the deployment base path. */
export function resolveImageSources(html: string, docPath: string, basePath: string): string {
  const docDir = docDirOf(docPath);
  return html.replace(
    /<img\s+([^>]*?)src=["']([^"']+)["']([^>]*?)>/gi,
    (_match, before: string, src: string, after: string) =>
      `<img ${before}src="${resolveAssetPath(docDir, src, basePath)}"${after}>`,
  );
}

/** Resolves a markdown-relative asset path against the docs directory. */
export function resolveAssetPath(docDir: string, href: string, basePath: string): string {
  if (!href || /^(https?:|\/|data:)/i.test(href)) return href;

  const parts = ['docs', ...docDir.split('/'), ...href.split('/')].filter(
    (part) => part && part !== '.',
  );
  const resolved: string[] = [];
  for (const part of parts) {
    if (part === '..') resolved.pop();
    else resolved.push(part);
  }
  return `${basePath}/${resolved.join('/')}`;
}

function createRenderer(basePath: string, docPath: string): Renderer {
  const renderer = new marked.Renderer();
  const usedIds = new Set<string>();
  const docDir = docDirOf(docPath);

  renderer.heading = ({ tokens, depth }: { tokens: Token[]; depth: number }): string => {
    let text = marked.Parser.parseInline(tokens);
    let id: string | null = null;

    const idMatch = text.match(/\{#(.*?)\}/);
    if (idMatch) {
      id = idMatch[1];
      text = text.replace(/\{#.*?\}/, '').trim();
    }
    if (!id) {
      id = text
        .replace(/\[\[icon:.*?\]\]/gi, '')
        .replace(/icon:[a-z0-9_.-]+/gi, '')
        .toLowerCase()
        .replace(/<[^>]+>/g, '')
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
    }

    let uniqueId = id;
    let counter = 1;
    while (usedIds.has(uniqueId)) uniqueId = `${id}-${counter++}`;
    usedIds.add(uniqueId);

    return `<h${depth} id="${uniqueId}">${text}<a class="heading-anchor" href="#${uniqueId}" aria-label="Link to section">§</a></h${depth}>`;
  };

  renderer.image = ({
    href,
    title,
    text,
  }: {
    href: string;
    title: string | null;
    text: string;
  }): string => {
    const resolvedHref = resolveAssetPath(docDir, href, basePath);
    return `<img src="${resolvedHref}" alt="${text}"${title ? ` title="${title}"` : ''}>`;
  };

  renderer.link = ({
    href,
    title,
    tokens,
  }: {
    href: string;
    title?: string | null;
    tokens: Token[];
  }): string => {
    const text = marked.Parser.parseInline(tokens);
    if (!href) return text;

    if (/^(https?:|mailto:|tel:)/i.test(href)) {
      return `<a href="${href}" target="_blank" rel="noopener noreferrer"${title ? ` title="${title}"` : ''}>${text}</a>`;
    }

    if (href.startsWith('#')) {
      return `<a href="${href}"${title ? ` title="${title}"` : ''}>${text}</a>`;
    }

    // Internal .md links become deep-linkable /docs/<slug> routes.
    const slug = href.split('/').pop()?.replace(/\.md$/i, '').toLowerCase() ?? '';
    return `<a href="${basePath}/docs/${slug}"${title ? ` title="${title}"` : ''}>${text}</a>`;
  };

  return renderer;
}

function docDirOf(docPath: string): string {
  return docPath.split('/').slice(0, -1).join('/');
}
