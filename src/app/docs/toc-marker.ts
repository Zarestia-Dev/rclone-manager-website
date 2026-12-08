export interface TocLinkGeometry {
  offsetTop: number;
  offsetHeight: number;
  /** Zero-based nesting level, clamped to 0..2. */
  relLevel: number;
}

export interface TocMarkerSegment {
  start: number;
  length: number;
}

export interface TocMarkerGeometry {
  /** SVG path for the connector line, in the TOC's local coordinate space. */
  pathD: string;
  /** Length and start offset of each link's segment along the path. */
  segments: TocMarkerSegment[];
  totalLength: number;
}

const LEVEL_INDENT = 16;
const LEVEL_OFFSET = 8;
const ROW_INSET = 4;
const MARKER_EXTENSION = 6;

/**
 * Builds the connector line drawn behind the table of contents, including the
 * length of each link's segment so the active marker can be revealed with a
 * dash-array animation. Pure function: the component measures the DOM and
 * passes the numbers in.
 */
export function buildTocMarkerPath(links: readonly TocLinkGeometry[]): TocMarkerGeometry {
  if (links.length === 0) {
    return { pathD: '', segments: [], totalLength: 0 };
  }

  let pathD = '';
  let cumulative = 0;
  let previousEnd: { x: number; y: number } | undefined;
  const segments: TocMarkerSegment[] = [];

  for (const link of links) {
    const x = LEVEL_OFFSET + link.relLevel * LEVEL_INDENT;
    const inset = Math.min(ROW_INSET, link.offsetHeight / 4);
    const startY = link.offsetTop + inset;
    const endY = link.offsetTop + link.offsetHeight - inset;

    if (previousEnd) {
      cumulative += Math.hypot(x - previousEnd.x, startY - previousEnd.y);
      pathD += ` L ${x} ${startY}`;
    } else {
      pathD = `M ${x} ${startY}`;
    }

    pathD += ` L ${x} ${endY}`;
    segments.push({ start: cumulative, length: endY - startY });
    cumulative += endY - startY;
    previousEnd = { x, y: endY };
  }

  const activeSegments = segments.map(({ start, length }) => {
    const markerStart = Math.max(0, start - MARKER_EXTENSION);
    const markerEnd = Math.min(cumulative, start + length + MARKER_EXTENSION);
    return { start: markerStart, length: markerEnd - markerStart };
  });

  return { pathD, segments: activeSegments, totalLength: cumulative };
}

/** Clamps a heading's indentation to the three visual levels of the TOC. */
export function relativeTocLevel(level: number, minLevel: number): number {
  return Math.max(0, Math.min(2, level - minLevel));
}
