import type {MetadataRoute} from 'next';
import {articles} from './published';

export default function sitemap(): MetadataRoute.Sitemap {
 return ['/', '/format','/compare','/editor','/production','/press','/kdp-cover-calculator','/privacy','/guides/templates','/learn',...articles]
   .map(path=>({url:'https://www.booksane.com'+path}));
}
