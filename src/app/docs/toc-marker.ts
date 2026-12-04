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
const JOG_HEIGHT = 8;

function xOf(level: number): number {
  return LEVEL_OFFSET + level * LEVEL_INDENT;
}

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
  const segments: TocMarkerSegment[] = [];

  for (let index = 0; index < links.length; index++) {
    const link = links[index];
    const x = xOf(link.relLevel);
    let segmentLength: number;

    if (index === 0) {
      pathD = `M ${x} ${link.offsetTop} L ${x} ${link.offsetTop + link.offsetHeight}`;
      segmentLength = link.offsetHeight;
    } else {
      const previous = links[index - 1];
      const previousX = xOf(previous.relLevel);

      if (link.relLevel !== previous.relLevel) {
        const jogLength = Math.hypot(x - previousX, JOG_HEIGHT);
        pathD += ` L ${previousX} ${link.offsetTop} L ${x} ${link.offsetTop + JOG_HEIGHT} L ${x} ${link.offsetTop + link.offsetHeight}`;
        segmentLength =
          link.offsetTop -
          (previous.offsetTop + previous.offsetHeight) +
          jogLength +
          (link.offsetHeight - JOG_HEIGHT);
      } else {
        pathD += ` L ${x} ${link.offsetTop + link.offsetHeight}`;
        segmentLength =
          link.offsetHeight +
          (link.offsetTop - (previous.offsetTop + previous.offsetHeight));
      }
    }

    segments.push({ start: cumulative, length: segmentLength });
    cumulative += segmentLength;
  }

  return { pathD, segments, totalLength: cumulative };
}

/** Clamps a heading's indentation to the three visual levels of the TOC. */
export function relativeTocLevel(level: number, minLevel: number): number {
  return Math.max(0, Math.min(2, level - minLevel));
}
