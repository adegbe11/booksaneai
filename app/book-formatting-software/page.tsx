import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import '../book-formatting-guide/guide.css';
export const metadata = {
 title: 'A free alternative to Atticus and Vellum | BookSane',
 description: 'Compare BookSane, Atticus and Vellum for book formatting. Check prices, computer requirements and export options before choosing a tool.',
 alternates: {canonical:'/book-formatting-software'},
 openGraph: {title:'A free alternative to Atticus and Vellum',description:'Compare BookSane, Atticus and Vellum for book formatting. Check prices, computer requirements and export options before choosing a tool.',url:'/book-formatting-software',images:['/site/home/editor.webp']}
};
export default function Page(){
 return <><main className="bookGuide">
 <Link href="/">BookSane</Link>
 <h1>A free alternative to Atticus and Vellum</h1>
 <p>Compare BookSane, Atticus and Vellum for book formatting. Check prices, computer requirements and export options before choosing a tool.</p>
 <Link className="guideStart" href="/compare">Try BookSane for free →</Link>
 <img src="/site/home/editor.webp" width="1800" height="1125" alt="BookSane write view"/>
 <h2>What do you need to publish?</h2>
<p>If your goal is to take a Word manuscript to a paperback PDF and an EPUB, you can try that workflow in BookSane without a subscription or an account.</p>
<h2>Compare the cost of print and ebook editions</h2>
<p><strong>BookSane</strong> runs in your browser and includes PDF and EPUB exports for free. Your library stays in that browser. Download an editable backup before you switch computers.</p>
<p><strong><a href="https://www.atticus.io/">Atticus</a></strong> lists its writing and formatting software at $147. It includes a Word export, useful if an editor needs a DOCX copy. BookSane’s editable backup is for reopening your project in BookSane.</p>
<p><strong><a href="https://vellum.pub/">Vellum</a></strong> is a Mac app. Vellum Ebooks lists at $199.99 and Vellum Press at $249.99 for both print and ebooks. Check each vendor’s site for current prices in US dollars.</p>
<h2>Try one chapter before moving your book</h2>
<p>Keep your original project. Use a Word copy to compare chapter headings, italics and scene breaks. Check an exported file in your preferred reader before committing to a new workflow.</p>
 <Link href="/book-formatting-guide">Read the complete book formatting guide →</Link>
 </main><SiteFooter/></>
}
