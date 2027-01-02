import {notFound} from 'next/navigation';
import Link from 'next/link';
import {chapterLooks} from '@/lib/studio/looks';
import {FONTS} from '@/lib/studio/themes';
import {styles,wraps,drawing,num,type Wrap} from '../../patterns';
import '../../../book-formatting-guide/guide.css';
import '../../reading.css';
import SiteFooter from '@/components/site/SiteFooter';
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return [...styles,...wraps].map(({slug})=>({slug}))}
async function find({params}:Props){
 const {slug}=await params;
 return wraps.find(w=>w.slug===slug)??styles.find(s=>s.slug===slug)??notFound()
}
export async function generateMetadata(p:Props){
 const t=await find(p);
 return {robots:{index:false,follow:true},title:t.title+' | BookSane',description:'summary' in t?t.summary:t.description,alternates:{canonical:'/guides/templates/'+t.slug}}
}
function Cover({t}:{t:Wrap}){
 const svg=drawing(t),src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 return <>
 <p>{t.description}</p>
 <figure><img src={src} alt="Flat cover with the back on the left and front on the right"/><figcaption>Peach marks the bleed. Green marks the spine.</figcaption></figure>
 <a className="guideStart" download={t.slug+'.svg'} href={src}>Download SVG guide ↓</a>
 <h2>Set up your cover</h2>
 <p>Create a {t.width} × {t.height} inch canvas. Place the SVG at actual size on a locked layer. For a left-to-right book, measure from the left edge and put fold guides at {num(t.w+.125)} and {num(t.w+.125+t.spine)} inches.</p>
 <p>Extend artwork through the outer 0.125 inch. {t.n<80?'Leave this narrow spine blank.':'Keep spine lettering at least 0.0625 inch from each fold. That leaves '+num(t.spine-.125)+' inch across for the type.'}</p>
 <h2>Before exporting</h2>
 <p>Check that your interior has {t.n} pages, including blanks. Allow at least {t.gutter} inch at the binding. For a no-bleed interior use {t.w} × {t.h} inches per page.</p>
 <p>Switching to cream paper? The spine becomes {num(t.n*.0025)} inch and the cover width becomes {num(t.w*2+t.n*.0025+.25)} inches. Generate a fresh layout in the <Link href="/kdp-cover-calculator">cover calculator</Link>.</p>
 <p>Check the barcode area and safe zones against <a href="https://kdp.amazon.com/cover-calculator">Amazon’s official template</a>. Hide the guide layer and export your artwork as one PDF. This SVG is a positioning aid only.</p>
 <Link href="/kdp-paperback-formatting">Paperback setup</Link> · <Link href="/kdp-cover-calculator">Cover calculator</Link>
 </>
}
function Sample({t}:{t:typeof styles[number]}){
 const {looks:[look],css,fonts}=chapterLooks([t.id]);
 return <>
 <style>{fonts+css}</style>
 <p>{FONTS[t.body].label} for the text · {FONTS[t.heading].label} for the title</p>
 <div className={'folio look-'+t.id}><div className="section-head">{look.label&&<div>{look.label}</div>}<b>The Crossing</b></div><div dangerouslySetInnerHTML={{__html:look.text}}/></div>
 <h2>Try this layout</h2>
 <p>Open your manuscript in <Link href="/format">BookSane</Link>. In Design, choose <strong>{t.name}</strong>. Test a short passage of dialogue and the longest heading in your book.</p>
 <p>{t.paragraph==='indent'?'Look at the first line after each speaker change. A visible indent separates voices without adding a blank line.':'Check a page with several short exchanges. Extra space between paragraphs can push the last exchange onto another page.'} {t.dropCap!=='none'?'If a chapter begins with quotation marks, check how the first letter sits beside the opening lines.':'Check the distance from the title to the first line at a larger reading size.'}</p>
 <Link href="/compare">Compare two styles</Link> · <Link href="/guides/templates#interiors">Browse styles</Link>
 </>
}
export default async function Template(p:Props){
 const t=await find(p);
 const pool='n' in t?wraps.filter(a=>a.w===t.w&&a.h===t.h):styles;
 const i=pool.findIndex(a=>a.slug===t.slug);
 return <><main className="bookGuide fieldGuide"><Link href="/guides/templates">Template library</Link>
 <h1>{t.title}</h1>{'n' in t?<Cover t={t}/>:<Sample t={t}/>}
 <h2>Compare layouts</h2>{[-1,1].map(d=>{const a=pool[(i+d+pool.length)%pool.length];return <Link prefetch={false} key={a.slug} className="guideRow" href={'/guides/templates/'+a.slug}>{a.title}</Link>})}</main><SiteFooter/></>
}
