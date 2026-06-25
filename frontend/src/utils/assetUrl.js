/**
 * Resolve static/upload paths when the app is hosted under a subpath (e.g. /tis-scan/).
 */
export function assetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;

  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (path.startsWith('/')) return `${base}${path}`;
  return `${base}/${path}`;
}
