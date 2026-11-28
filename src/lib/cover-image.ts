export function getCoverImageSrc(cover: string | null | undefined): string | null {
  if (!cover) return null;
  if (cover.startsWith("/") || /^https?:\/\//i.test(cover)) return cover;
  return `/img/${encodeURIComponent(cover)}`;
}
