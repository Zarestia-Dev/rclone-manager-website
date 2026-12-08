import { describe, expect, it, vi } from 'vitest';
import { findItemBySlug, itemSlug, parseSidebar, titleToSlug } from './docs-sidebar';

const SIDEBAR = `# RClone Manager

## Getting Started {icon=home, description="Start here"}
- [Home](getting-started/home.md) {icon=home, description="Welcome"}
- [External Guide](https://example.com/guide) {icon=open_in_new}

## Quick Links
- [GitHub](https://github.com/Zarestia-Dev/rclone-manager)

## User Guide
- [Mounting](user-guide/mounting.md)
`;

describe('parseSidebar', () => {
  it('parses sections with their metadata', () => {
    const { sections } = parseSidebar(SIDEBAR);

    expect(sections).toHaveLength(2);
    expect(sections[0]).toMatchObject({
      title: 'Getting Started',
      icon: 'home',
      description: 'Start here',
    });
    expect(sections[0].items).toHaveLength(2);
  });

  it('separates quick links from regular sections', () => {
    const { sections, quickLinks } = parseSidebar(SIDEBAR);

    expect(quickLinks).toHaveLength(1);
    expect(quickLinks[0].title).toBe('GitHub');
    expect(
      sections.flatMap((section) => section.items).some((item) => item.title === 'GitHub'),
    ).toBe(false);
  });

  it('marks external links and keeps their URL', () => {
    const { sections } = parseSidebar(SIDEBAR);
    const external = sections[0].items[1];

    expect(external).toMatchObject({
      title: 'External Guide',
      isExternal: true,
      url: 'https://example.com/guide',
      assetPath: undefined,
    });
  });

  it('keeps commas and equals signs inside a quoted description', () => {
    const { sections } = parseSidebar(
      '## Section\n- [Page](page.md) {description="Use copy, sync and speed=fast", icon=sync}',
    );

    expect(sections[0].items[0]).toMatchObject({
      description: 'Use copy, sync and speed=fast',
      icon: 'sync',
    });
  });

  it('warns about malformed list items and skips them', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { sections } = parseSidebar('## Section\n- not a link\n- [Valid](a.md)');

    expect(warn).toHaveBeenCalledOnce();
    expect(sections[0].items).toHaveLength(1);
    warn.mockRestore();
  });
});

describe('itemSlug', () => {
  it('derives the slug from the asset path', () => {
    expect(itemSlug({ title: 'Mounting', assetPath: 'user-guide/mounting.md' })).toBe('mounting');
  });

  it('falls back to the title for external links', () => {
    expect(itemSlug({ title: 'Some Page!', url: 'https://example.com', isExternal: true })).toBe(
      'some-page',
    );
  });
});

describe('titleToSlug', () => {
  it('lowercases, hyphenates and strips unsupported characters', () => {
    expect(titleToSlug('Sync & Transfer Jobs!')).toBe('sync--transfer-jobs');
  });
});

describe('findItemBySlug', () => {
  it('finds an item in any section', () => {
    const { sections } = parseSidebar(SIDEBAR);

    expect(findItemBySlug(sections, 'mounting')?.title).toBe('Mounting');
    expect(findItemBySlug(sections, 'missing')).toBeNull();
  });
});
