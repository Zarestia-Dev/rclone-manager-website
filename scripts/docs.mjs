import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { imageSizeFromFile } from 'image-size/fromFile';
import { marked } from 'marked';
import { registerHeadingId } from '../src/app/docs/heading-id.mts';

const docsDir = fileURLToPath(new URL('../public/docs/', import.meta.url));
const indexFile = fileURLToPath(new URL('../public/docs/search-index.json', import.meta.url));
const assetsFile = fileURLToPath(new URL('../src/app/docs/docs-assets.json', import.meta.url));
const isExternal = (href) => /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href);
const readDoc = (path) => readFileSync(docsDir + path, 'utf8');
const documents = readdirSync(docsDir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'sidebar.md')
  .map((entry) => posix.join(relative(docsDir, entry.parentPath).replaceAll('\\', '/'), entry.name))
  .sort();

const sidebar = readDoc('sidebar.md');
const listedPages = new Set(
  Array.from(sidebar.matchAll(/^- \[[^\]]+\]\(([^)]+\.md)\)/gm), ([, path]) => path).filter(
    (path) => !isExternal(path),
  ),
);
const knownPages = new Set(documents);
const seenSlugs = new Set();
const problems = [];
const docHeadings = new Map();
const linksWithFragments = [];
const imagePaths = new Set();

for (const path of listedPages) {
  if (!knownPages.has(path)) problems.push(`sidebar.md: missing page ${path}`);
}

const index = {};
for (const path of documents) {
  const markdown = readDoc(path);
  const slug = posix.basename(path, '.md');
  if (!listedPages.has(path)) problems.push(`${path}: missing from sidebar.md`);
  if (seenSlugs.has(slug)) problems.push(`${path}: duplicate URL slug ${slug}`);
  seenSlugs.add(slug);

  const tokens = marked.lexer(markdown);
  const ids = new Set();
  docHeadings.set(path, ids);
  const primaryHeading = tokens.filter((token) => token.type === 'heading' && token.depth === 1);
  if (primaryHeading.length !== 1) problems.push(`${path}: expected a single level-one heading`);

  marked.walkTokens(tokens, (token) => {
    if (token.type === 'heading') registerHeadingId(marked.Parser.parseInline(token.tokens), ids);
    if (token.type === 'link') checkLocalPath(path, token.href);
    if (token.type === 'image') checkImage(path, token.href);
    if (token.type === 'image' && !token.text.trim())
      problems.push(`${path}: image has no alt text (${token.href})`);
    if (token.type === 'html') {
      for (const [, , href] of token.text.matchAll(/<img\b[^>]*?\bsrc=(["'])(.*?)\1/gis)) {
        checkImage(path, href);
      }
    }
  });
  index[path] = markdown.toLowerCase();
}

for (const { source, target, fragment } of linksWithFragments) {
  if (docHeadings.has(target) && !docHeadings.get(target).has(fragment)) {
    problems.push(`${source}: missing heading #${fragment} in ${target}`);
  }
}

const requestedMode = process.argv[2];
if (!['--write', '--check'].includes(requestedMode)) {
  throw new Error('Use --write to generate the search index or --check to verify it.');
}

const images = {};
for (const path of [...imagePaths].sort()) {
  try {
    const { width, height } = await imageSizeFromFile(docsDir + path);
    images[path] = [width, height];
  } catch {
    problems.push(`Could not read image dimensions: ${path}`);
  }
}

const outputs = [
  [indexFile, JSON.stringify(index)],
  [assetsFile, JSON.stringify({ sidebar, images }, null, 2)],
];
if (requestedMode === '--check') {
  for (const [file, contents] of outputs) {
    if (
      !statSync(file, { throwIfNoEntry: false }) ||
      readFileSync(file, 'utf8') !== contents + '\n'
    ) {
      problems.push(`${relative(process.cwd(), file)} is out of date. Run npm run docs:index.`);
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  if (requestedMode === '--write') {
    for (const [file, contents] of outputs) writeFileSync(file, contents + '\n');
  }
  console.log(
    `Validated ${documents.length} documentation pages and ${imagePaths.size} local images.`,
  );
}

function checkImage(source, href) {
  const target = checkLocalPath(source, href);
  if (target) imagePaths.add(target);
}

function checkLocalPath(source, href) {
  if (!href || isExternal(href)) return;
  const [url, hash] = href.split('#', 2);
  const path = decodeURIComponent(url.split('?', 1)[0]);
  const fragment = hash && decodeURIComponent(hash);
  if (!path) {
    if (fragment) linksWithFragments.push({ source, target: source, fragment });
    return;
  }
  if (path.startsWith('/')) {
    if (/^\/(?:downloads|community|roadmap)\/?$/.test(path)) return;
    problems.push(`${source}: unsupported site route ${href}`);
    return;
  }

  const target = posix.normalize(posix.join(posix.dirname(source), path));
  if (target.startsWith('../')) {
    problems.push(`${source}: link leaves the documentation directory (${href})`);
  } else if (extname(target).toLowerCase() === '.md') {
    if (!listedPages.has(target))
      problems.push(`${source}: link points to an unpublished page (${href})`);
    if (fragment) linksWithFragments.push({ source, target, fragment });
  } else {
    const file = statSync(docsDir + target, { throwIfNoEntry: false });
    if (file?.isFile()) return target;
    problems.push(`${source}: missing linked asset (${href})`);
  }
}
