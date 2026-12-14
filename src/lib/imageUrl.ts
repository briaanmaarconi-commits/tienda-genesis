const PUBLIC_FILE = /^(.*)\/files\/public\/(banners|branding|products)\/([^/?#]+\.(?:jpe?g|png|webp|gif))$/i;

/**
 * Points public store photos at the backend's resized WebP copies
 * (/files/thumb/...) when a target width is known. Other URLs pass through.
 */
export function getImageUrl(
  url: string | null | undefined,
  opts: { width?: number; height?: number; quality?: number; resize?: "cover" | "contain" | "fill" } = {},
): string {
  if (!url) return "";
  const m = opts.width ? url.match(PUBLIC_FILE) : null;
  if (!m) return url;
  return `${m[1]}/files/thumb/${m[2]}/${m[3]}?w=${Math.round(opts.width!)}`;
}
