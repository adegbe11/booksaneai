import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import '../book-formatting-guide/guide.css';
import './size.css';

const title='5 × 8 vs 6 × 9 book size: Which is best for your novel?';
const description='See how a 26,371-word novel changed at three paperback sizes. Compare page counts, Amazon KDP printing costs and a simple test you can do at home.';
const path='/5x8-vs-6x9-book-size';
const url='https://www.booksane.com'+path;
export const metadata={
  title:title+' | BookSane',description,alternates:{canonical:path},
  authors:[{name:'BookSane',url:'https://www.booksane.com/'}],
  openGraph:{type:'article',title,description,url},
};
const sizes=[
  {w:5,h:8,pages:115,cost:'$2.39',color:'#723247'},
  {w:5.5,h:8.5,pages:102,cost:'$2.30',color:'#174c40'},
  {w:6,h:9,pages:91,cost:'$2.30',color:'#263d58'},
];

export default function TrimGuide(){
  return <><main className="bookGuide trimStudy">
    <nav><Link href="/">BookSane</Link> / <Link href="/book-formatting-guide">Formatting guide</Link></nav>
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
        '@context':'https://schema.org','@type':'Article',headline:title,description,mainEntityOfPage:url,
        author:{'@type':'Organization',name:'BookSane',url:'https://www.booksane.com/'},
      })}}/>
      <h1>{title}</h1>
      <small>By BookSane · Paperback formatting</small>
      <p>For a short novel, try <strong>5 × 8 inches</strong> first if you like a compact paperback. Try <strong>6 × 9</strong> if you want more room for larger type. If the smaller page feels cramped and the larger book feels too thin, try <strong>5.5 × 8.5</strong>.</p>
      <p>That middle size is the one we’d pick for our test book. It kept the story above 100 pages and cost the same to print as the largest size in our estimate.</p>
      <figure>
        <div className="trimBooks">{sizes.map(s=><div key={s.w}>
          <div aria-hidden="true" style={{width:s.w/6*88+'%',aspectRatio:s.w+'/'+s.h,backgroundColor:s.color}}>Alice’s<br/>Adventures in<br/>Wonderland</div>
          <strong>{s.w} × {s.h} in</strong><span>{s.pages} pages</span>
        </div>)}</div>
        <figcaption>Same story, same type size. The covers show relative proportions.</figcaption>
      </figure>
      <h2>How many pages does a smaller book add?</h2>
      <p>We put all 12 chapters of Lewis Carroll’s <a href="https://www.gutenberg.org/ebooks/11">Alice’s Adventures in Wonderland</a> into BookSane without illustrations. The editor counted 26,371 words. We kept the Literary style, 11-point type, 1.5 line spacing and right-hand chapter openings.</p>
      <p>Changing only the finished page size, also called the trim size, took the book from 91 pages to 115. When we switched back to 6 × 9, it returned to 91 pages.</p>
      <table>
        <caption>One paperback, three layouts</caption>
        <thead><tr><th scope="col">Trim (in)</th><th scope="col">BookSane pages</th><th scope="col">Est. cost per copy</th></tr></thead>
        <tbody>{sizes.map(s=><tr key={s.w}><th scope="row">{s.w} × {s.h}</th><td>{s.pages}</td><td>{s.cost}</td></tr>)}</tbody>
      </table>
      <p>Dialogue leaves more lines partly empty than long paragraphs do. A chapter that opens on a right-hand page can leave a blank page before it. That’s why another novel with the same word count could give you a different result.</p>
      <h2>Will fewer pages save you money on KDP?</h2>
      <p>Sometimes. For regular-size paperbacks with black ink on white or cream paper, <a href="https://kdp.amazon.com/en_US/help/topic/G201834340">Amazon.com’s printing cost table</a> lists a flat $2.30 for 24 through 110 pages. Both larger layouts fell in that range.</p>
      <p>For the 115-page layout, we allowed one blank side for an even 116 pages. At $1.00 plus $0.012 per page, the estimate came to $2.39. That’s about nine cents more per copy. If the smaller book feels better in your hand, you might happily pay that difference.</p>
      <p>These are estimates for the US store. Check your final page count, paper and marketplace in the <a href="https://kdp.amazon.com/royalty-calculator">KDP calculator</a> before setting a price.</p>
      <h2>Try two pages before you format the cover</h2>
      <ol>
        <li><strong>Pick a busy spread.</strong> Look for a page of dialogue opposite a page of continuous prose. A chapter opening alone can make almost any size look spacious.</li>
        <li><strong>Change one setting.</strong> In BookSane, open Design → Trim size. Try each size with the same font and spacing. Wait for the page count to settle.</li>
        <li><strong>Print at actual size.</strong> Export a PDF for each version. Print the same passage at 100% on paper larger than the trim. Turn off “Fit to page” and cut each sheet to its finished dimensions.</li>
        <li><strong>Hold the pages like a book.</strong> Read a paragraph aloud. If your thumb covers the words near the binding, check the inside margin. If you keep losing your place across long lines, try the narrower page.</li>
      </ol>
      <p>Once you choose, match the size in <a href="https://kdp.amazon.com/en_US/help/topic/GVBQ3CMEQW3W2VL6">KDP’s print settings</a>. Use the final page count in the <Link href="/kdp-cover-calculator">cover calculator</Link>. An old full cover can put the spine lettering across a fold after the interior changes.</p>
      <Link className="guideStart" href="/format">Try my manuscript →</Link>
      <p><Link href="/kdp-paperback-formatting">Check your paperback PDF before uploading</Link></p>
    </article>
  </main><SiteFooter/></>;
}
