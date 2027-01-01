import Opening from './Opening';
import BeforeAfter from './BeforeAfter';
import Looks from './Looks';
import {THEMES} from '@/lib/studio/themes';
import {chapterLooks} from '@/lib/studio/looks';
import MadeWith from './MadeWith';
import Turntable from './Turntable';
import Finale from './Finale';
import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import {ArrowRight,BookOpen,ChevronDown} from 'lucide-react';
import './edition.css';

const title = 'Free Book Formatting Software for Print and Ebooks | BookSane';
const description = 'Format your book online with free book formatting software. Import a Word manuscript, pick a template and download a PDF for print or an EPUB ebook.';

export const metadata = {
 title, description,
 alternates: { canonical: "/" },
 openGraph: {title, description, url: 'https://www.booksane.com/', images: ['/site/home/editor.webp'], siteName: 'BookSane', type: 'website'},
 twitter: {card: 'summary_large_image', title, description, images: ['/site/home/editor.webp']}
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
const {looks,css,fonts}=chapterLooks(['literary','romance','thriller','fantasy','young-adult']);
export default function Home(){
 return <><main className="edition">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
  '@context':'https://schema.org','@graph':[{'@type':'WebSite',name:'BookSane',url:'https://www.booksane.com/'},{'@type':'WebApplication',name:'BookSane',url:'https://www.booksane.com/',description,applicationCategory:'BusinessApplication',operatingSystem:'Any, in a web browser',offers:{'@type':'Offer',price:0,priceCurrency:'USD'}}]
 })}}/>
 <header><div className="binding"><Link href="/" className="imprint"><BookOpen strokeWidth={1.6} size={31}/>BookSane</Link>
 <nav><a href="#features">Features</a><a href="#looks">Book templates</a><a href="#made-with-booksane">Made with BookSane</a><Link href="/room">Collaborate</Link><a href="#faq">FAQ</a></nav>
 <Link className="library" href="/editor">Open library <ArrowRight size={16}/></Link></div></header>
 <link rel="preload" as="image" href="/site/finale/cloth.webp" fetchPriority="high"/>
 <Opening/>
 <BeforeAfter/>
 <style dangerouslySetInnerHTML={{__html:css}}/>
 <Looks looks={looks} fonts={fonts} total={THEMES.length}/>
 <section className="ed" id="studio" aria-labelledby="studioTitle">
 <h2 id="studioTitle">Free online book writing software</h2>
 <Link href="/editor" className="ed-screen" aria-label="Open the book editor"><picture><source media="(max-width:700px)" srcSet="/site/home/editor-phone.webp" width="780" height="1560"/><img src="/site/home/editor.webp" width="1800" height="1125" loading="lazy" alt="The BookSane editor with chapters on the left, the text in the middle and the printed page on the right"/></picture></Link>
 </section>
 <MadeWith/>
 <Turntable/>
 <section className="whyBooksane" id="why-booksane" aria-labelledby="whyTitle">
 <h2 id="whyTitle">A free Atticus alternative</h2>
 <p>No account. No credit card. No limit on books.</p>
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
</div>
 </section>
 <section className="binding answers" id="faq"><h2>Book formatting FAQs</h2>{faq.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={18}/></summary><p>{a}</p></details>)}</section>
 <Finale/>
 </main><SiteFooter/></>
}
