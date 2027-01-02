import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import '../book-formatting-guide/guide.css';
export const metadata = {
 title: 'How to format a paperback for Amazon KDP | BookSane',
 description: 'Prepare a paperback interior PDF for Amazon KDP. Choose a trim size, check the inside margins and review page breaks before you upload.',
 alternates: {canonical:'/kdp-paperback-formatting'},
 openGraph: {title:'How to format a paperback for Amazon KDP',description:'Prepare a paperback interior PDF for Amazon KDP. Choose a trim size, check the inside margins and review page breaks before you upload.',url:'/kdp-paperback-formatting',images:['/site/print.webp']}
};
export default function Page(){
 return <><main className="bookGuide">
 <Link href="/">BookSane</Link>
 <h1>How to format a paperback for Amazon KDP</h1>
 <p>Prepare a paperback interior PDF for Amazon KDP. Choose a trim size, check the inside margins and review page breaks before you upload.</p>
 <Link className="guideStart" href="/format">Start formatting my paperback →</Link>
 <img src="/site/print.webp" width="2000" height="1250" alt="BookSane print view"/>
 <h2>Match your paperback size</h2>
<p>Compare a sample chapter at both 5 × 8 and 6 × 9 inches in the <Link href="/format">formatter</Link>.</p>
<p>The trim size is the size of the finished page. If you choose 6 × 9 inches in KDP, choose the same size in BookSane. Switching to a smaller page later can change the page count and the space you need for binding.</p>
<h2>Does your book need bleed?</h2>
<p>Look at the photo on the left. The edge of the paper stays white. On the right, the printer cuts through the photo so the colour reaches the edge.</p>
<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'5%',fontSize:'clamp(13px,3vw,17px)'}}>
{[false,true].map(bleed=><figure style={{margin:0}} key={String(bleed)}>
<div style={{padding:bleed?0:'10%',boxSizing:'border-box',aspectRatio:'6 / 9',boxShadow:'0 4px 20px #163a3426',overflow:'hidden'}}>
<img src="/site/author.webp" alt={bleed?'Photo extending to the edges of the sheet':'Photo surrounded by white margins'} style={{margin:0,border:0,borderRadius:0,objectFit:'cover',height:'65%'}}/>
<div style={{textAlign:'center',marginTop:'12%',fontFamily:'Georgia,serif'}}>About the author</div></div>
<figcaption style={{paddingTop:14}}><strong>{bleed?'With bleed':'No bleed'}</strong><br/>{bleed?'6.125 × 9.25 in':'6 × 9 in'}</figcaption></figure>)}</div>
<p>Both books finish at 6 × 9 inches. The dimensions above are for each page of the interior PDF. In your PDF viewer, open document properties and check the page size before uploading. Check the first photo page and a text page as well.</p>
<p>For a 6 × 9 inch novel with white edges, choose no bleed and export pages at 6 × 9 inches. If even one illustration reaches the edge, prepare the entire interior for bleed. For that same trim size, every PDF page should measure 6.125 × 9.25 inches.</p>
<p>Extend the artwork 0.125 inch beyond the top, bottom and outside edges. Leave the binding edge alone. Check <a href="https://kdp.amazon.com/en_US/help/topic/GVBQ3CMEQW3W2VL6">Amazon’s trim and bleed diagrams</a> before exporting.</p>
<h2>Check a pair of facing pages</h2>
<p>Look at a left page and a right page together. The inside margin switches sides. Check that the text stays clear of the binding and that the page numbers sit where you expect. Review the first and last lines of each chapter for awkward breaks.</p>
<p>For example, a 148-page book needs at least 0.375 inch on the inside. If revisions bring it to 152 pages, the minimum rises to 0.5 inch. Check the <a href="https://kdp.amazon.com/en_US/help/topic/GVBQ3CMEQW3W2VL6">KDP margin table</a> again after the text moves.</p>
<h2>Review the interior separately from the cover</h2>
<p>Need the spine width? Use the free <Link href="/kdp-cover-calculator">KDP cover calculator</Link>.</p>
<p>Export a PDF and check its page dimensions. For a text-only book without artwork reaching the edge, compare the PDF size with your chosen trim size. If artwork runs to the edge, check the <a href="https://kdp.amazon.com/en_US/help/topic/G201834230">KDP manuscript templates and bleed guidance</a> before uploading.</p>
<h2>Upload and check a proof</h2>
<p>In Paperback Content, match the ink, paper, trim and bleed settings to your files. Upload the interior as single pages in reading order. Upload your <Link href="/guides/templates">full cover</Link> separately or use Cover Creator.</p>
<p>If the spine looks off-centre, compare the page count KDP reports with the one used for your cover template. A change of paper can also change the spine width. Regenerate the template before moving the lettering.</p>
<p>Use KDP’s previewer to check the uploaded interior and resolve any warnings. BookSane does not submit your book or guarantee acceptance.</p>
 <p>Order a proof before publishing. Open it near the middle and read a paragraph beside the binding. Check the spine, image contrast and page numbers under ordinary reading light.</p>
 <p><Link href="/learn#Format">All formatting guides</Link></p>
 <Link href="/book-formatting-software">Compare book formatting software →</Link>
 </main><SiteFooter/></>
}
