export const ICON_PATTERN = /\[\[icon:([a-z0-9_]+)(?:\.([a-z]+))?\]\]/g;

export function registerHeadingId(
  html: string,
  usedIds: Set<string>,
): { id: string; text: string } {
  const explicitId = html.match(/\s*\{#([\w-]+)\}\s*$/);
  const text = explicitId ? html.slice(0, explicitId.index) : html;
  const base =
    explicitId?.[1] ||
    text
      .replace(ICON_PATTERN, '')
      .replace(/<[^>]+>/g, '')
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-') ||
    'section';

  let id = base;
  let suffix = 1;
  while (usedIds.has(id)) id = `${base}-${suffix++}`;
  usedIds.add(id);
  return { id, text };
}
