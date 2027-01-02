import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import '../book-formatting-guide/guide.css';
export const metadata = {
 title: 'Free book formatting templates | BookSane',
 description: 'Compare chapter layouts for novels, memoirs and nonfiction. Try your own text in two styles and customize the type, spacing and chapter headings.',
 alternates: {canonical:'/book-formatting-templates'},
 openGraph: {title:'Free book formatting templates',description:'Compare chapter layouts for novels, memoirs and nonfiction. Try your own text in two styles and customize the type, spacing and chapter headings.',url:'/book-formatting-templates',images:['/site/design.webp']}
};
export default function Page(){
 return <><main className="bookGuide">
 <Link href="/">BookSane</Link>
 <h1>Free book formatting templates</h1>
 <Link href="/guides/templates">Browse templates by genre or paperback size →</Link>
 <p>Compare chapter layouts for novels, memoirs and nonfiction. Try your own text in two styles and customize the type, spacing and chapter headings.</p>
 <Link className="guideStart" href="/compare">Compare two templates →</Link>
 <img src="/site/design.webp" width="2000" height="1250" alt="BookSane design view"/>
 <h2>Choose a style with your own words</h2>
<p>Try a sample chapter first or import a manuscript. Pick the same chapter in the design room and change Style A and Style B. Look at a long heading as well as a page full of text.</p>
<h2>Which layout suits your book?</h2>
<p><strong>Novels.</strong> Try Literary for a quiet opening or Romance for a more decorative heading. Check a conversation with several short lines so you can judge paragraph spacing.</p>
<p><strong>Memoirs.</strong> Test Memoir with a chapter that begins with a date or place. Make sure readers can tell the heading from the first line of the story.</p>
<p><strong>Nonfiction.</strong> Compare Modern with Business using a chapter that includes subheadings. Look for a clear difference between the section titles and the body text.</p>
<h2>Make the layout your own</h2><p>After you choose a template, adjust the font, line spacing and first letter in Design. Review a paperback spread and an ebook screen before exporting.</p>
 <Link href="/book-formatting-guide">Read the complete book formatting guide →</Link>
 </main><SiteFooter/></>
}
