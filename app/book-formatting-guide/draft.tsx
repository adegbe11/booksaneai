import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import './guide.css';

export const metadata = {
  title: 'How to format a book for free (print and ebook) | BookSane',
  description: 'Prepare a Word manuscript, compare chapter styles, check paperback margins and preview your ebook before exporting PDF and EPUB files.',
  alternates: {canonical: '/book-formatting-guide'},
};

export default function Guide(){
 return <><main className="bookGuide">
  <Link href="/">BookSane</Link>
  <h1>How to format a book for free in BookSane</h1>
  <p>Start with one manuscript and make two files. A PDF keeps each printed page in place. An EPUB lets readers change the text size without losing their place in a sentence.</p>
  <p>Writing from scratch? Open <Link href="/format">BookSane</Link>, create a book and write each chapter in its own section. You can skip the import step. If you prefer to stay in Word, follow the <Link href="/guides/format-a-book-in-word">Word paperback guide</Link>.</p>
  <h2>Prepare your Word file</h2>
  <p>Save a copy as a DOCX file. Give every chapter title its own line. Remove empty paragraphs used to push text onto the next page. If you typed page numbers into the manuscript, remove those too.</p>
  <p>Open <Link href="/format">Format my book</Link> and choose your Word or text file. Check the chapter list against your original, especially the first and last chapters.</p>
  <h2>Check the order of your pages</h2>
  <p>For a short novel, try a title page, copyright page, dedication, chapters and an author bio. Look for a second title page if you imported one and added another in the editor. For a nonfiction book, check that the contents list uses the same headings as the chapters.</p>
  <h2>Choose a layout with a real chapter</h2>
  <p>Compare a chapter with dialogue and a chapter with long paragraphs. Check that scene breaks stand out and that long titles fit. Adjust the font size and line spacing before fine-tuning individual pages.</p>
  <img src="/site/design.webp" width="2000" height="1250" alt="The BookSane design view with a two-page spread and controls for fonts and line spacing"/>
  <p>Try the same passage in <Link href="/guides/best-fonts-for-books">three book fonts</Link>. Print one page at actual size. If your eyes keep losing the next line, increase the line spacing slightly and compare both sheets.</p>
  <h2>Prepare the paperback PDF</h2>
  <p>Choose the same trim size you plan to order. For example, if your paperback will measure 6 by 9 inches, use that size in the editor and in the print settings. Check the inside margins where the pages meet the spine.</p>
  <p>Export the interior PDF. If your browser opens a print window, choose Save as PDF and turn off browser headers and footers. Open the saved file and check its page dimensions, chapter openings and page numbers before uploading it.</p>
  <h2>Check the EPUB on a small screen</h2>
  <p>Switch to the ebook preview and enlarge the text. If a sentence breaks halfway across the screen at every size, look for manual line breaks in the original paragraph. Export the EPUB and test its chapter links. For Kindle, open it in <a href="https://kdp.amazon.com/en_US/help/topic/G202131170">Kindle Previewer</a>.</p>
  <h2>Keep a copy you can edit</h2>
  <p>Your library is stored in this browser. Download an editable backup before changing devices. For a series, use <Link href="/press">batch export</Link> to save several books together. You can also <Link href="/production">review your manuscript for accessibility issues</Link>.</p>
  <h2>More formatting help</h2><Link href="/guides">Browse all guides</Link><ul><li><Link href="/5x8-vs-6x9-book-size">Compare 5 × 8 and 6 × 9 paperback sizes</Link></li><li><Link href="/word-to-epub">Word to EPUB</Link></li><li><Link href="/kdp-paperback-formatting">KDP paperbacks</Link></li><li><Link href="/book-formatting-templates">Book templates</Link></li><li><Link href="/book-formatting-software">Software comparison</Link></li></ul>
  <Link className="guideStart" href="/format">Format my book for free →</Link>
 </main><SiteFooter/></>
}
