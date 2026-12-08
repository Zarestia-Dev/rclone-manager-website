import { getBasePath } from '../shared/base-path';
import { DocItem, DocSection } from './docs.models';

export interface SidebarContent {
  sections: DocSection[];
  quickLinks: DocItem[];
}

interface SectionMetadata {
  icon?: string;
  description?: string;
}

/**
 * Parses `public/docs/sidebar.md` into navigation data. The format is:
 *
 * ```md
 * ## Section Title {icon=folder, description="Optional text"}
 * - [Page Title](user-guide/page.md) {icon=menu_book, description="..."}
 * ```
 */
export function parseSidebar(content: string): SidebarContent {
  const sections: DocSection[] = [];
  const quickLinks: DocItem[] = [];
  let currentSection: DocSection | null = null;
  let inQuickLinks = false;

  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('# ')) continue;

    if (trimmed.startsWith('## ')) {
      const [, title, metadata] = trimmed.match(/^## (.*?)(?:\s*\{(.*)\})?$/) ?? [];
      if (!title) continue;

      if (title.trim() === 'Quick Links') {
        inQuickLinks = true;
        currentSection = null;
        continue;
      }

      inQuickLinks = false;
      const meta = parseMetadata(metadata);
      currentSection = {
        title: title.trim(),
        icon: meta.icon ?? 'folder',
        description: meta.description ?? '',
        items: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (!trimmed.startsWith('- ')) continue;

    const match = trimmed.match(/^- \[(.*?)\]\((.*?)\)(?:\s*\{(.*)\})?$/);
    if (!match) {
      console.warn(`[Docs] Malformed sidebar line: "${trimmed}"`);
      continue;
    }

    const [, title, pathOrUrl, metadata] = match;
    const meta = parseMetadata(metadata);
    const isExternal = pathOrUrl.startsWith('http');
    const item: DocItem = {
      title: title.trim(),
      icon: meta.icon,
      description: meta.description,
      isExternal,
      url: isExternal ? pathOrUrl : undefined,
      assetPath: isExternal ? undefined : pathOrUrl,
    };

    if (inQuickLinks) quickLinks.push(item);
    else currentSection?.items.push(item);
  }

  return { sections, quickLinks };
}

export function docItemHref(item: DocItem): string {
  return item.url ?? `${getBasePath()}/docs/${itemSlug(item)}`;
}

export function itemSlug(item: DocItem): string {
  if (item.assetPath) {
    return item.assetPath.split('/').pop()?.replace(/\.md$/i, '') ?? titleToSlug(item.title);
  }
  return titleToSlug(item.title);
}

export function titleToSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

export function findItemBySlug(sections: readonly DocSection[], slug: string): DocItem | null {
  for (const section of sections) {
    for (const item of section.items) {
      if (itemSlug(item) === slug) return item;
    }
  }
  return null;
}

function parseMetadata(metadata?: string): SectionMetadata {
  const parsed: SectionMetadata = {};
  if (!metadata) return parsed;

  for (const [, key, doubleQuoted, singleQuoted, unquoted] of metadata.matchAll(
    /([a-z]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^,]+))/gi,
  )) {
    if (key === 'icon' || key === 'description') {
      parsed[key] = (doubleQuoted ?? singleQuoted ?? unquoted).trim();
    }
  }
  return parsed;
}
