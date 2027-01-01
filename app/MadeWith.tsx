'use client';
import {useEffect,useRef} from 'react';
import {MADE_WITH} from './made-with';
import './made-with.css';

type Open = (root: HTMLElement) => () => void;
declare global { interface Window { openBookshelf?: Open } }

let script: Promise<void> | undefined;
const load = () => script ??= new Promise((done, fail) => {
 const tag = document.createElement('script');
 tag.src = '/shelf/shelf3d.js?v=3'; tag.onload = () => done();
 tag.onerror = () => { script = undefined; tag.remove(); fail(new Error('The shelf did not load')); };
 document.head.append(tag);
});

/** A 3D shelf of finished books. Without WebGL or JavaScript it is a plain list of links. */
export default function MadeWith(){
 const root = useRef<HTMLElement>(null);
 useEffect(() => {
  const section = root.current!;
  let close: (() => void) | undefined, left = false;
  load().then(() => { if (!left) close = window.openBookshelf!(section); }, () => section.classList.add('bs-plain'));
  return () => { left = true; close?.(); };
 }, []);
 return <section ref={root} id="made-with-booksane" className="bs" aria-labelledby="madeTitle">
 <noscript><style>{'.bs .bs-stage{display:none}.bs .bs-links{position:static;width:auto;height:auto;clip-path:none;columns:260px}'}</style></noscript>
 <div className="binding">
 <h2 id="madeTitle">Books made with BookSane</h2>
 <div className="bs-stage">
 <picture><source media="(max-width:700px)" srcSet="/shelf/shelf-phone.webp"/><img className="bs-poster" loading="lazy" src="/shelf/shelf.webp" alt="" width="1600" height="1043"/></picture>
 <canvas className="bs-canvas" tabIndex={0} role="application" aria-label="Bookshelf. Arrow keys move between books, Enter takes one out."/>
 <canvas className="bs-haze" aria-hidden="true"/>
 <canvas className="bs-book" aria-hidden="true"/>
 <div className="bs-card"><h3 className="bs-title"> </h3><p className="bs-by"/>
 <div className="bs-acts"><a className="bs-read" href="https://collinsasein.com/books">About this book</a><a className="bs-buy" href="https://www.amazon.com/stores/author/B0DMF8PVCC/allbooks" target="_blank" rel="noopener">View on Amazon</a><button type="button" className="bs-back">Put it back</button></div>
 </div></div>
 <p className="bs-say" aria-live="polite"/>
 <ul className="bs-links">{MADE_WITH.map(([asin,title,page,author]) => <li key={asin}><a href={page ? 'https://collinsasein.com/books/'+page : 'https://www.amazon.com/dp/'+asin} data-asin={asin} data-by={author} tabIndex={-1}>{title}</a></li>)}</ul>
 </div></section>;
}
