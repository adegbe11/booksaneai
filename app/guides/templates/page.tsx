import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import Search from './Search';
import {sizes,styles,wraps} from '../patterns';
import '../../book-formatting-guide/guide.css';
import '../reading.css';
export const metadata={title:'Free book interiors and paperback cover templates | BookSane',description:'Browse chapter designs by genre or download a full cover guide by trim size and final page count for a black ink paperback on white paper.',alternates:{canonical:'/guides/templates'}};
export default function Library(){
 return <><main className="bookGuide fieldGuide"><Link href="/learn">BookSane guides</Link>
 <h1>Book templates</h1>
 <Search options={[...styles.map(t=>[t.name+" · "+t.genre,t.slug]),...wraps.map(t=>[t.w+" × "+t.h+" · "+t.n+" pages",t.slug])]}/>
 <a href="#covers">Paperback covers ↓</a> · <a href="#interiors">Chapter styles ↓</a>
 <h2 id="covers">Find your cover size</h2>
 <p>Choose your trim size in inches, then your page count. These guides are for black ink on white paper. For another combination, use the <Link href="/kdp-cover-calculator">cover calculator</Link>.</p>
 {sizes.map(([w,h])=><details className="shelfGuide" key={w+'x'+h}><summary>{w} × {h} inches</summary><div>{wraps.filter(a=>a.w===w&&a.h===h).map(a=><Link key={a.slug} prefetch={false} href={'/guides/templates/'+a.slug}>{a.n} pages</Link>)}</div></details>)}
 <h2 id="interiors">Choose a chapter style</h2>
 <p>Compare the same scene in different typefaces and layouts.</p>
 {Array.from(new Set(styles.map(t=>t.genre))).map(g=><details className="shelfGuide" key={g}><summary>{g}</summary><div>{styles.filter(t=>t.genre===g).map(a=><Link key={a.slug} prefetch={false} href={'/guides/templates/'+a.slug}>{a.name}</Link>)}</div></details>)}
 </main><SiteFooter/></>
}
