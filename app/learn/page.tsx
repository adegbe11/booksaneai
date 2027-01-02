import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import {published as topics} from '../published';
import './learn.css';
export const metadata={title:'Free writing tools and publishing worksheets | BookSane',description:'Plan your draft, prepare your paperback and estimate earnings with free calculators, generators, worked examples and downloadable worksheets.',alternates:{canonical:'/learn'}};
export default function Learn(){
 const groups=Array.from(new Set(topics.map(t=>t.group)));
 return <><main className="bookGuide fieldGuide authorLab"><Link href="/">BookSane</Link>
 <h1>Writing and publishing guides</h1><p>Choose a guide to plan your draft, format your book or estimate your royalties.</p>
 <nav aria-label="Stages">{groups.map(g=><a key={g} href={'#'+g}>{g}</a>)}<a href="#Format">Format</a></nav>
 {groups.map(g=><section key={g} id={g}><h2>{g}</h2>{topics.filter(t=>t.group===g).map(t=><Link className="guideRow" prefetch={false} key={t.slug} href={'/learn/'+t.slug}>{t.title}</Link>)}</section>)}
 <section id="Format"><h2>Format</h2><Link className="guideRow" href="/book-formatting-software">Compare book formatting software</Link><Link className="guideRow" href="/kdp-paperback-formatting">Format a paperback for Amazon KDP</Link></section>
 <Link className="guideStart" href="/guides/templates">Browse book templates</Link>
 </main><SiteFooter/></>
}
