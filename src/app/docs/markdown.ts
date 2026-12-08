import DOMPurify from 'dompurify';
import { marked, Renderer } from 'marked';
import assets from './docs-assets.json';
import { ICON_PATTERN, registerHeadingId } from './heading-id.mjs';

export interface MarkdownHeading {
  id: string;
  text: string;
  level: number;
}

interface MarkdownPage {
  html: string;
  headings: MarkdownHeading[];
}

const imageSizes: Readonly<Record<string, readonly number[]>> = assets.images;

export interface RenderMarkdownOptions {
  /** Deployment prefix without trailing slash (e.g. `/zarestia/rclone-manager`). */
  basePath: string;
  /** Path relative to public/docs (e.g. `getting-started/home.md`). */
  docPath: string;
  searchTerm?: string;
}

const ALERTS = {
  note: ['info', 'Note', 'accent'],
  info: ['info', 'Info', 'accent'],
  tip: ['lightbulb', 'Tip', 'primary'],
  important: ['report_problem', 'Important', 'purple'],
  warning: ['warning', 'Warning', 'orange'],
  caution: ['dangerous', 'Caution', 'warn'],
} as const;

export function renderMarkdown(
  markdown: string,
  { basePath, docPath, searchTerm }: RenderMarkdownOptions,
): MarkdownPage {
  const renderer = createRenderer(basePath, docPath);
  const html = marked.parse(markdown, { renderer, gfm: true, async: false });
  const fragment = DOMPurify.sanitize(html, {
    ADD_ATTR: ['target'],
    RETURN_DOM_FRAGMENT: true,
  });
  const container = document.createElement('div');
  if (fragment) container.append(fragment);

  const assetPrefix = `${basePath}/docs/`;
  for (const image of container.querySelectorAll<HTMLImageElement>('img[src]')) {
    const src = resolveAssetPath(docDirOf(docPath), image.getAttribute('src') ?? '', basePath);
    if (src.startsWith(assetPrefix)) {
      const path = decodeURIComponent(src.slice(assetPrefix.length).split(/[?#]/, 1)[0]);
      const size = Object.hasOwn(imageSizes, path) ? imageSizes[path] : undefined;
      if (size) {
        const [naturalWidth, naturalHeight] = size;
        const authorWidth = Number(image.getAttribute('width'));
        const authorHeight = Number(image.getAttribute('height'));
        const width =
          authorWidth ||
          (authorHeight ? Math.round((authorHeight * naturalWidth) / naturalHeight) : naturalWidth);
        image.width = width;
        image.height = Math.round((width * naturalHeight) / naturalWidth);
      }
    }
    image.setAttribute('src', src);
    image.setAttribute('loading', 'lazy');
    image.setAttribute('decoding', 'async');
  }
  for (const link of container.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    if (/^(?:https?:)?\/\//i.test(link.getAttribute('href') ?? '')) link.target = '_blank';
    if (link.target === '_blank') link.rel = 'noopener noreferrer';
  }
  decorateAlerts(container);
  replaceIcons(container);
  const headings = readHeadings(container);
  if (searchTerm && searchTerm.trim().length >= 2) {
    highlightText(container, searchTerm.trim());
  }
  decorateCodeBlocks(container);
  for (const table of container.querySelectorAll('table')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'markdown-table';
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', 'Scrollable table');
    table.replaceWith(wrapper);
    wrapper.append(table);
  }

  return { html: container.innerHTML, headings };
}

function readHeadings(container: HTMLElement): MarkdownHeading[] {
  return [...container.querySelectorAll<HTMLElement>('h2[id], h3[id], h4[id]')].map((heading) => ({
    id: heading.id,
    text: [...textNodes(heading, '.material-icons, .heading-anchor')]
      .map((node) => node.data)
      .join('')
      .replace(/\s+/g, ' ')
      .trim(),
    level: Number(heading.tagName[1]),
  }));
}

function decorateCodeBlocks(container: HTMLElement): void {
  for (const pre of container.querySelectorAll('pre')) {
    const code = pre.querySelector('code');
    const language = [...(code?.classList ?? [])].find((name) => name.startsWith('language-'));
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block-wrapper';
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const label = document.createElement('span');
    label.textContent = language?.slice('language-'.length) || 'Code';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy-btn';
    button.innerHTML = '<span class="material-icons" aria-hidden="true">content_copy</span> Copy';
    button.setAttribute('aria-label', 'Copy code');
    toolbar.append(label, button);
    pre.tabIndex = 0;
    pre.replaceWith(wrapper);
    wrapper.append(toolbar, pre);
  }
}

function textNodes(container: HTMLElement, excluded: string): Text[] {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node instanceof Text && !node.parentElement?.closest(excluded)) nodes.push(node);
  }
  return nodes;
}

function replaceIcons(container: HTMLElement): void {
  for (const node of textNodes(container, 'code, pre')) {
    const matches = Array.from(node.data.matchAll(ICON_PATTERN));
    if (!matches.length) continue;
    let offset = 0;
    const replacement = document.createDocumentFragment();
    for (const match of matches) {
      const [token, name, color] = match;
      replacement.append(node.data.slice(offset, match.index));
      const icon = document.createElement('span');
      icon.className = color ? `material-icons md-icon ${color}` : 'material-icons md-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = name;
      replacement.append(icon);
      offset = match.index + token.length;
    }
    replacement.append(node.data.slice(offset));
    node.replaceWith(replacement);
  }
}

function highlightText(container: HTMLElement, term: string): void {
  const matcher = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  for (const node of textNodes(container, '.material-icons, .heading-anchor')) {
    if (!node.data.match(matcher)) continue;
    let offset = 0;
    const replacement = document.createDocumentFragment();
    for (const match of node.data.matchAll(matcher)) {
      replacement.append(node.data.slice(offset, match.index));
      const mark = document.createElement('mark');
      mark.className = 'content-highlight';
      mark.textContent = match[0];
      replacement.append(mark);
      offset = match.index + match[0].length;
    }
    replacement.append(node.data.slice(offset));
    node.replaceWith(replacement);
  }
}

function decorateAlerts(container: HTMLElement): void {
  for (const quote of container.querySelectorAll('blockquote')) {
    const paragraph = quote.firstElementChild;
    const first = paragraph?.firstChild;
    if (paragraph?.tagName !== 'P' || !(first instanceof Text)) continue;
    const marker = /^\[!(NOTE|INFO|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(first.data);
    if (!marker) continue;

    const kind = marker[1].toLowerCase() as keyof typeof ALERTS;
    const [icon, title, tone] = ALERTS[kind];
    first.data = first.data.slice(marker[0].length);
    if (!first.data) {
      first.remove();
      if (paragraph.firstElementChild?.tagName === 'BR') paragraph.firstElementChild.remove();
    }
    if (!paragraph.textContent?.trim() && !paragraph.children.length) paragraph.remove();

    const alert = document.createElement('div');
    alert.className = `markdown-alert markdown-alert-${kind}`;
    alert.dataset['tone'] = tone;
    const label = document.createElement('p');
    label.className = 'markdown-alert-title';
    label.innerHTML = `<span class="material-icons" aria-hidden="true">${icon}</span> ${title}`;
    alert.append(label, ...quote.childNodes);
    quote.replaceWith(alert);
  }
}

export function resolveAssetPath(docDir: string, href: string, basePath: string): string {
  if (!href || /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(href)) return href;

  const source = new URL(`${basePath}/docs/${docDir ? docDir + '/' : ''}`, 'https://docs.invalid');
  const asset = new URL(href, source);
  return asset.pathname + asset.search + asset.hash;
}

function createRenderer(basePath: string, docPath: string): Renderer {
  const renderer = new Renderer();
  const usedIds = new Set<string>();
  const docRoute = docHref(basePath, docPath);

  renderer.heading = function ({ tokens, depth }) {
    const { id, text } = registerHeadingId(this.parser.parseInline(tokens), usedIds);
    return `<h${depth} id="${id}">${text}<a class="heading-anchor" href="${docRoute}#${id}" aria-label="Link to section"><span class="material-icons" aria-hidden="true">link</span></a></h${depth}>`;
  };

  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const titleAttribute = title ? ` title="${escapeAttribute(title)}"` : '';
    if (/^(?:https?:)?\/\//i.test(href)) {
      return `<a href="${escapeAttribute(href)}" target="_blank" rel="noopener noreferrer"${titleAttribute}>${text}</a>`;
    }
    let url = href;
    if (href.startsWith('#')) {
      url = docRoute + href;
    } else if (href.startsWith('/')) {
      url = basePath + href;
    } else if (!/^[a-z][a-z0-9+.-]*:/i.test(href)) {
      const match = /^(.*?\.md)([?#].*)?$/i.exec(href);
      url = match
        ? docHref(basePath, match[1]) + (match[2] ?? '')
        : resolveAssetPath(docDirOf(docPath), href, basePath);
    }
    return `<a href="${escapeAttribute(url)}"${titleAttribute}>${text}</a>`;
  };

  return renderer;
}

function docHref(basePath: string, path: string): string {
  return `${basePath}/docs/${path.split('/').pop()?.replace(/\.md$/i, '').toLowerCase()}`;
}

function docDirOf(docPath: string): string {
  return docPath.split('/').slice(0, -1).join('/');
}

function escapeAttribute(value: string): string {
  return value.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
