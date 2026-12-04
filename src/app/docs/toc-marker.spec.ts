import { describe, expect, it } from 'vitest';
import { buildTocMarkerPath, relativeTocLevel } from './toc-marker';

describe('buildTocMarkerPath', () => {
  it('returns empty geometry for an empty table of contents', () => {
    expect(buildTocMarkerPath([])).toEqual({ pathD: '', segments: [], totalLength: 0 });
  });

  it('draws a straight line for same-level links', () => {
    const geometry = buildTocMarkerPath([
      { offsetTop: 0, offsetHeight: 20, relLevel: 0 },
      { offsetTop: 30, offsetHeight: 20, relLevel: 0 },
    ]);

    expect(geometry.pathD).toBe('M 8 0 L 8 20 L 8 50');
    expect(geometry.segments).toEqual([
      { start: 0, length: 20 },
      { start: 20, length: 30 },
    ]);
    expect(geometry.totalLength).toBe(50);
  });

  it('adds a diagonal jog when the nesting level changes', () => {
    const geometry = buildTocMarkerPath([
      { offsetTop: 0, offsetHeight: 20, relLevel: 0 },
      { offsetTop: 30, offsetHeight: 20, relLevel: 1 },
    ]);

    expect(geometry.pathD).toContain('L 8 30 L 24 38 L 24 50');
    expect(geometry.segments[1].length).toBeCloseTo(10 + Math.hypot(16, 8) + 12, 5);
    expect(geometry.totalLength).toBeCloseTo(20 + 10 + Math.hypot(16, 8) + 12, 5);
  });

  it('uses the third indent level for deeply nested headings', () => {
    const geometry = buildTocMarkerPath([{ offsetTop: 5, offsetHeight: 10, relLevel: 2 }]);

    expect(geometry.pathD).toBe('M 40 5 L 40 15');
  });
});

describe('relativeTocLevel', () => {
  it('clamps levels to the three visual indents', () => {
    expect(relativeTocLevel(2, 2)).toBe(0);
    expect(relativeTocLevel(4, 2)).toBe(2);
    expect(relativeTocLevel(6, 2)).toBe(2);
  });
});
