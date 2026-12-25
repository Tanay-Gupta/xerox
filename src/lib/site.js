/** Used for share previews and the sitemap. On Vercel it falls back to the project's own domain. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'http://localhost:3000'
).replace(/\/+$/, '');

export const OWNER = {
  name: 'Tanay Gupta',
  portfolio: 'https://tanaygupta.com',
  instagram: 'https://www.instagram.com/tanx4builds',
  instagramHandle: '@tanx4builds'
};

/** Text typed into the home page printer is handed to the studio through sessionStorage. */
export const DRAFT_KEY = 'pawprint_draft_words';
