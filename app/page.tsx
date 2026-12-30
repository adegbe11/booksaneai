import BookStyles from './BookStyles';
import StudioTour from './StudioTour';
import Link from 'next/link';
import {ArrowRight,BookOpen,ChevronDown} from 'lucide-react';
import './edition.css';

const title = 'Free Online Book Formatting for Print and Ebooks | BookSane';
const description = 'Format your book online for free with BookSane. Import a Word document, choose a layout and download a PDF for print or an EPUB for ebook readers.';

export const metadata = {
 title, description,
 alternates: { canonical: "/" },
 openGraph: {title, description, url: 'https://www.booksane.com/', images: ['/site/design.webp'], siteName: 'BookSane', type: 'website'},
 twitter: {card: 'summary_large_image', title, description, images: ['/site/design.webp']}
};

const faq=[
 ['Can I format a book for free without an account?', 'Yes. Write, format and export as many books as you like. You don’t need an account or a credit card.'],
 ['How do I turn a Word document into an ebook?', 'Save your manuscript as a DOCX file. Choose Format my book and import the file. Check the chapter breaks, choose a design and preview the ebook. Then select Export book and download the EPUB.'],
 ['Should I use PDF or EPUB for my book?', 'Use PDF for a paperback because it keeps each page in place. Choose EPUB for an ebook so readers can change the text size and the lines can adjust to their screen.'],
 ['How can I check my ebook before publishing on Kindle?', 'Open the ebook preview in BookSane to review your chapter headings and spacing. Then open the exported EPUB in Kindle Previewer and check the table of contents, images and links at different screen sizes.'],
 ['Where is my work saved?', 'Your library lives in this browser on this device. Download an editable backup before clearing site data or changing computers. Shared rooms use a separate encrypted copy.'],
 ['Can I work with a coauthor?', 'Create a room from a saved book and share its private edit link. Anyone with the link can edit. Work in separate sections and save a local copy before the room expires after 30 days of inactivity.'],
 ['How do I prepare a paperback for Amazon KDP or IngramSpark?', 'Match the trim size in BookSane to the size you choose with your publisher. Export the interior PDF and check the margins, page breaks and page numbers in your publisher’s preview. Review any warnings before you approve the book.']
];
export default function Home(){
 return <main className="edition">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
  '@context':'https://schema.org','@type':'WebSite',name:'BookSane',url:'https://www.booksane.com/'
 })}}/>
 <header><div className="binding"><Link href="/" className="imprint"><BookOpen strokeWidth={1.6} size={31}/>BookSane</Link>
 <nav><a href="#features">Features</a><a href="#looks">Book styles</a><Link href="/room">Collaborate</Link><a href="#faq">FAQ</a></nav>
 <Link className="library" href="/editor">Open library <ArrowRight size={16}/></Link></div></header>
 <section className="authorHero">
 <img src="/site/author.webp" fetchPriority="high" width="1536" height="1024" alt="A novelist writing beside her laptop, books, tablet and phone"/>
 <div className="authorCopy">
 <h1>Format your book online for free</h1>
 <p>Import your manuscript or start writing in BookSane. Choose a layout, then download a PDF for print or an EPUB for ebook readers.</p>
 <div className="authorActions"><Link className="start" href="/compare">Format my book <ArrowRight size={17}/></Link><a className="seeEditor" href="#studio">See the editor</a></div>
 </div></section>
 <section className="overview" aria-labelledby="features">
 <div className="binding overviewGrid">
 <div>
 <h2 id="features">Turn your manuscript into an ebook</h2>
 <p><strong>Organize your manuscript.</strong> Import a Word document or a plain text file. Edit your chapters on your own or invite a coauthor to work on a shared copy.</p>
 <p><strong>Design your book.</strong> Pick a layout and adjust the font size, line spacing and chapter headings.</p>
 <p><strong>Preview your book.</strong> Check page numbers and chapter openings in print. See how the same chapter reads on a phone or tablet.</p>
 <p><strong>Export your book.</strong> Download a PDF for print or an EPUB for ebook readers. You can also save an editable backup or export several ebooks together.</p>
 <a href="#studio">Explore the editor <ArrowRight size={17}/></a>
 </div>
 <div className="readerPair" role="img" aria-label="The same sample chapter laid out for a tablet and a phone">
 {['tablet','phone'].map(device=><div key={device} className={'readerFrame '+device} aria-hidden="true"><div>
 <span>Chapter one</span><b>The Return</b>
 <svg viewBox="0 0 120 34" fill="none" stroke="currentColor"><path d="M2 17h42q16 0 16-14q0 14 16 14h42M44 17q16 0 16 14q0-14 16-14"/><circle cx="60" cy="17" r="3" fill="currentColor"/></svg>
 <div>The first light reached the lake before it reached the house. From the far shore, a single window shone like a coin held up to the sun.</div>
 <div>Clara stood at the water’s edge, turning the old brass key between her fingers. She had promised herself she would never come back.</div>
 <div>Across the lake, the light went out. Then she heard the sound of oars.</div>
 </div></div>)}
 </div></div></section>
 <section className="printFeature" id="print" aria-labelledby="printTitle">
 <div className="paperSpread" role="img" aria-label="Two facing paperback pages with a running title, chapter opening and drop cap">
 <div aria-hidden="true">
 <span>The Still Water</span>
 <div>Clara set the key on the kitchen table. In the morning she would take it down to the landing, where the boatman had promised to meet her. For tonight, the lake could keep its secrets.</div>
 <div>She walked through the house opening windows. The wooden frames had swollen in the rain, and each gave way with a sound like a small sigh. Somewhere across the water a dog barked twice.</div>
 <div>In the room at the end of the hall she found her father’s maps. They were folded along familiar lines, the corners soft from years of turning them over in his hands.</div>
 <div>One had been left open on the desk. A narrow line of blue ink ran from the old landing to a point on the opposite shore. Beside it, in her father’s careful hand, was tomorrow’s date.</div>
 </div>
 <div aria-hidden="true">
 <span>Chapter two</span><b>The Crossing</b>
 <div>By dawn the mist had lifted just enough for Clara to see the boat. It was smaller than she remembered, its green paint worn away along the sides.</div>
 <div>The boatman held out his hand. She gave him the key, but he shook his head and pointed to the empty seat beside him.</div>
 <div>“You’ll need that when we get there,” he said.</div>
 </div>
 </div>
 <div className="printCopy"><h2 id="printTitle">Format your paperback for print</h2>
 <p>Choose the size of your finished book, also called the trim size. Set the page numbers and choose a font that’s easy to read.</p>
 <p>Preview facing pages to check the margins and see where chapters begin. Then download your book’s interior as a PDF.</p>
 <Link href="/compare">Compare book styles <ArrowRight size={17}/></Link>
 </div></section>
 <BookStyles/>
 <StudioTour/>
 <section id="bookshelf" className="authorShelf" aria-labelledby="shelfTitle">
 <div className="binding shelfLayout">
 <div className="shelfCovers">
 {[
 ['B0F32K89M6','Sisu: The Finnish Mindset'],
 ['B0GQD1CJRR','Aliens'],
 ['B0GJN52YC4','What Grace Did']
 ].map(([asin,title])=><a key={asin} href={'https://www.amazon.com/dp/'+asin} aria-label={title+' on Amazon'}><img loading="lazy" src={'/site/'+asin+'.jpg'} alt={title+' by Collins Asein'}/></a>)}
 </div>
 <div className="shelfText">
 <h2 id="shelfTitle">What will you write?</h2>
 <p>Writing a romance novel, a science fiction story or a nonfiction guide? Try your first chapter in two layouts to see which fits.</p>
 <p>Explore books by Collins Asein, the founder of BookSane. Select a cover to read more about the book on Amazon.</p>
 <a href="https://collinsasein.com/books">Browse the full bookshelf <ArrowRight size={17}/></a>
 </div></div></section>
 <section className="whyBooksane" id="why-booksane" aria-labelledby="whyTitle">
 <h2 id="whyTitle">Why choose BookSane?</h2>
 <p>Write, format and download as many books as you like for free. No account or credit card required.</p>
 <table aria-labelledby="whyTitle">
 <thead><tr><th scope="col">Feature</th><th scope="col"><BookOpen size={22}/>BookSane</th><th scope="col">Atticus</th></tr></thead>
 <tbody>
 <tr><th scope="row">Price</th><td><strong>Free</strong></td><td>$147 USD</td></tr>
 <tr><th scope="row">Where it runs</th><td>In your browser</td><td>In your browser or as an app</td></tr>
 <tr><th scope="row">Manuscript imports</th><td>Word (DOCX), TXT and BookSane XML</td><td>Word (DOCX)</td></tr>
 <tr><th scope="row">Paperback and ebook files</th><td>PDF and EPUB</td><td>PDF and EPUB</td></tr>
 <tr><th scope="row">Editable files</th><td>BookSane backup</td><td>Word (DOCX)</td></tr>
 </tbody></table>
 <div className="whyLinks"><a href="https://www.atticus.io/">Check Atticus pricing and features</a>
 <Link className="start" href="/compare">Format my book for free <ArrowRight size={17}/></Link></div>
 </section>
 <section className="binding answers" id="faq"><h2>Book formatting FAQs</h2>{faq.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={18}/></summary><p>{a}</p></details>)}</section>
 <section className="closing"><small>BookSane Studio</small><h2>Ready to format <em>your book?</em></h2><Link className="start" href="/compare">Format my book — Free <ArrowRight size={18}/></Link></section>
 <nav className="guideLinks" aria-label="Book formatting resources"><Link href="/book-formatting-guide">Formatting guide</Link><Link href="/word-to-epub">Word to EPUB</Link><Link href="/kdp-paperback-formatting">KDP paperbacks</Link><Link href="/book-formatting-templates">Book templates</Link><Link href="/book-formatting-software">Software comparison</Link></nav>
 <footer className="binding"><Link href="/" className="imprint"><BookOpen/>BookSane</Link><Link href="/compare">Format my book <ArrowRight size={16}/></Link></footer>
 </main>
}
