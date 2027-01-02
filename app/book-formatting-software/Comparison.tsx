'use client';
import {useState} from 'react';
const tools=[
 ['BookSane','Free','Browser','PDF, EPUB','/format'],
 ['Reedsy Studio','Free','Browser','PDF, EPUB','https://reedsy.com/studio/format-a-book/'],
 ['Kindle Create','Free','Windows, Mac','KPF, reflowable EPUB','https://kdp.amazon.com/en_US/help/topic/GUGQ4WDZ92F733GC'],
 ['Atticus','$147','Windows, Mac, Linux, Chromebook','PDF, EPUB, DOCX','https://www.atticus.io/'],
 ['Vellum Press','$249.99','Mac','PDF, EPUB','https://vellum.pub/']
];
export default function Comparison(){
 const [filter,set]=useState('All tools');
 const matches=tools.filter(([,price,device,files])=>filter==='Free only'?price==='Free':filter==='Windows'?device==='Browser'||device.includes('Windows'):filter==='PDF + EPUB'?files.includes('PDF'):true);
 return <section className="toolChoice">
 <div role="group" aria-label="Filter formatting software">{['All tools','Free only','Windows','PDF + EPUB'].map(x=><button type="button" aria-pressed={filter===x} key={x} onClick={()=>set(x)}>{x}</button>)}</div>
 <table><caption aria-live="polite">{matches.length} options · US software prices for print and ebook editions</caption>
 <thead><tr>{['Software','Price','Works on','Exports'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
 <tbody>{matches.map(([name,price,platform,files,url])=><tr key={name}><th scope="row"><a href={url}>{name}</a></th><td>{price}</td><td>{platform}</td><td>{files}</td></tr>)}</tbody></table>
 </section>
}
