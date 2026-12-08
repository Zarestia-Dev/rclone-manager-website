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

    expect(geometry.pathD).toBe('M 8 4 L 8 16 L 8 34 L 8 46');
    expect(geometry.segments).toEqual([
      { start: 0, length: 18 },
      { start: 24, length: 18 },
    ]);
    expect(geometry.totalLength).toBe(42);
  });

  it('extends the active segment into the connectors on both sides', () => {
    const geometry = buildTocMarkerPath([
      { offsetTop: 0, offsetHeight: 20, relLevel: 0 },
      { offsetTop: 30, offsetHeight: 20, relLevel: 1 },
      { offsetTop: 60, offsetHeight: 20, relLevel: 0 },
    ]);

    expect(geometry.pathD).toBe('M 8 4 L 8 16 L 24 34 L 24 46 L 8 64 L 8 76');
    expect(geometry.segments[1].start).toBeCloseTo(12 + Math.hypot(16, 18) - 6, 5);
    expect(geometry.segments[1].length).toBe(24);
  });

  it('uses the third indent level for deeply nested headings', () => {
    const geometry = buildTocMarkerPath([{ offsetTop: 5, offsetHeight: 10, relLevel: 2 }]);

    expect(geometry.pathD).toBe('M 40 7.5 L 40 12.5');
  });
});

describe('relativeTocLevel', () => {
  it('clamps levels to the three visual indents', () => {
    expect(relativeTocLevel(2, 2)).toBe(0);
    expect(relativeTocLevel(4, 2)).toBe(2);
    expect(relativeTocLevel(6, 2)).toBe(2);
  });
});
