import type {MetadataRoute} from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/book-formatting-guide', '/tutorial', '/format', '/compare', '/editor', '/production', '/press', '/word-to-epub', '/kdp-paperback-formatting', '/book-formatting-templates', '/book-formatting-software', '/kdp-cover-calculator', '/privacy']
    .map(path => ({url: 'https://www.booksane.com' + path}));
}
