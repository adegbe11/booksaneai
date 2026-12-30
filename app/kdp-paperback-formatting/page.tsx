import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import '../book-formatting-guide/guide.css';
export const metadata = {
 title: 'Format a paperback for Amazon KDP | BookSane',
 description: 'Prepare a paperback interior PDF for Amazon KDP. Choose a trim size, check the inside margins and review page breaks before you upload.',
 alternates: {canonical:'/kdp-paperback-formatting'},
 openGraph: {title:'Format a paperback for Amazon KDP',description:'Prepare a paperback interior PDF for Amazon KDP. Choose a trim size, check the inside margins and review page breaks before you upload.',url:'/kdp-paperback-formatting',images:['/site/print.webp']}
};
export default function Page(){
 return <><main className="bookGuide">
 <Link href="/">BookSane</Link>
 <h1>Format a paperback for Amazon KDP</h1>
 <p>Prepare a paperback interior PDF for Amazon KDP. Choose a trim size, check the inside margins and review page breaks before you upload.</p>
 <Link className="guideStart" href="/compare">Start formatting my paperback →</Link>
 <img src="/site/print.webp" width="2000" height="1250" alt="BookSane print view"/>
 <h2>Match your paperback size</h2>
<p>The trim size is the size of the finished page. If you choose 6 × 9 inches in KDP, choose the same size in BookSane. Switching to a smaller page later can change the page count and the space you need for binding.</p>
<h2>Check a pair of facing pages</h2>
<p>Look at a left page and a right page together. The inside margin switches sides. Check that the text stays clear of the binding and that the page numbers sit where you expect. Review the first and last lines of each chapter for awkward breaks.</p>
<h2>Review the interior separately from the cover</h2>
<p>Need the spine width? Use the free <Link href="/kdp-cover-calculator">KDP cover calculator</Link>.</p>
<p>Export a PDF and check its page dimensions. For a text-only book without artwork reaching the edge, compare the PDF size with your chosen trim size. If artwork runs to the edge, check the <a href="https://kdp.amazon.com/en_US/help/topic/G201834230">KDP manuscript templates and bleed guidance</a> before uploading.</p>
<p>Use KDP’s previewer to check the uploaded interior and resolve any warnings. BookSane does not submit your book or guarantee acceptance.</p>
 <Link href="/book-formatting-guide">Read the complete book formatting guide →</Link>
 </main><SiteFooter/></>
}
