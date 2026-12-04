/**
 * Deployment base path helpers. The site is built with a `<base href>` that
 * points at the production sub-path (e.g. `/zarestia/rclone-manager/`), so any
 * URL built at runtime must be prefixed with it.
 */
export function getBaseHref(): string {
  return document.querySelector('base')?.getAttribute('href') ?? '/';
}

/** Same as `getBaseHref()` without a trailing slash (empty string in dev). */
export function getBasePath(): string {
  const href = getBaseHref();
  return href === '/' ? '' : href.replace(/\/$/, '');
}
