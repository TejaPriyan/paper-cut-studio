/** Resolves a public/ asset path safely for both localhost ("/") and GitHub Pages ("/<repo>/"). */
export const assetUrl = (p: string): string => {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  const clean = p.replace(/^\/+/, '');
  return `${base}${clean}`;
};
