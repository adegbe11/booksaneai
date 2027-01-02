import {topics} from './learn/topics';
const approved=new Set<string>(['dialogue','writing-schedule','kindle-page-read-earnings','kdp-isbn','kindle-ebook-pricing','proof-vs-author-copy','book-dedication','advance-readers','kindle-create-vs-atticus']);
export const published=topics.filter(t=>approved.has(t.slug));
export const formatting=['/book-formatting-software','/kdp-paperback-formatting'];
export const articles=[...formatting,...published.map(t=>'/learn/'+t.slug)];
