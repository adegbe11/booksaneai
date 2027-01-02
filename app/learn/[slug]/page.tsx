import Link from 'next/link';
import {notFound} from 'next/navigation';
import SiteFooter from '@/components/site/SiteFooter';
import {published as topics} from '../../published';
import Worksheet from '../Worksheet';
import MoneyGuide from '../MoneyGuide';
import Practical from '../Practical';
import {practical} from '../articles';
import {checks} from '../checks';
import {resources,Extra} from '../SeriesGuide';
import '../learn.css';
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return topics.map(({slug})=>({slug}))}
async function topic({params}:Props){const {slug}=await params;return topics.find(t=>t.slug===slug)??notFound()}
export async function generateMetadata(p:Props){
 const t=await topic(p),url='/learn/'+t.slug;
 return {title:t.title+' | BookSane',description:t.summary,alternates:{canonical:url},openGraph:{title:t.title,description:t.summary,url,type:'article'}}
}
export default async function Page(p:Props){
 const t=await topic(p),group=topics.filter(x=>x.group===t.group).length>=3?topics.filter(x=>x.group===t.group):topics,i=group.indexOf(t);
 const schema={'@context':'https://schema.org','@type':'Article',headline:t.title,description:t.summary,mainEntityOfPage:'https://www.booksane.com/learn/'+t.slug,author:{'@type':'Organization',name:'BookSane',url:'https://www.booksane.com/'}};
 return <><main className="bookGuide fieldGuide authorLab"><nav><Link href="/">BookSane</Link><Link href={'/learn#'+t.group}>{t.group}</Link></nav>
 <article><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
 <h1>{t.title}</h1>{resources[t.slug]??(practical.some(([slug])=>slug===t.slug)?<Practical slug={t.slug}/>:t.group==='Earn'?<MoneyGuide slug={t.slug}/>:<><p>{t.summary}</p><a href="#worksheet">Open worksheet ↓</a>
 <Extra slug={t.slug}/>
 <p>{t.steps}</p><aside><p>{t.example}</p></aside><h2>{checks[t.slug]}</h2><p>{t.check}</p>
 <div id="worksheet"><Worksheet key={t.slug} slug={t.slug} fields={t.fields} title={t.title}/></div></>)}</article>
 <h2>Keep going</h2>{[1,2].map(n=>{const x=group[(i+n)%group.length];return <Link key={x.slug} className="guideRow" href={'/learn/'+x.slug}>{x.title}</Link>})}
 <Link className="guideRow" href="/learn">All author guides</Link><Link className="guideStart" href="/format">Open BookSane</Link></main><SiteFooter/></>
}
