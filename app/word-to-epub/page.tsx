import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import '../book-formatting-guide/guide.css';
export const metadata = {
 title: 'Convert Word to EPUB for free | BookSane',
 description: 'Turn a DOCX manuscript into an EPUB ebook. Check chapter breaks, compare styles and preview the result before downloading.',
 alternates: {canonical:'/word-to-epub'},
 openGraph: {title:'Convert Word to EPUB for free',description:'Turn a DOCX manuscript into an EPUB ebook. Check chapter breaks, compare styles and preview the result before downloading.',url:'/word-to-epub',images:['/site/ebook.webp']}
};
export default function Page(){
 return <><main className="bookGuide">
 <Link href="/">BookSane</Link>
 <h1>Convert Word to EPUB for free</h1>
 <p>Turn a DOCX manuscript into an EPUB ebook. Check chapter breaks, compare styles and preview the result before downloading.</p>
 <Link className="guideStart" href="/compare">Import a Word document →</Link>
 <img src="/site/ebook.webp" width="2000" height="1250" alt="BookSane ebook view"/>
 <h2>Start with a DOCX file</h2>
<p>In Word, save a copy of your manuscript as a .docx file. Give each chapter title its own paragraph. Keep italics where they carry meaning, but remove tabs and spaces used to center titles.</p>
<h2>Check what came across</h2>
<p>Choose Import DOCX, TXT or XML in the design room. Open the chapter menu. If two chapters appear as one, check the headings in your source file before continuing. Compare the original with the suggested formatting and choose a style.</p>
<h2>Test the ebook before you share it</h2>
<p>Switch to Ebook and increase the reading size. Check the first paragraph, a scene break and the longest title. A short line that always breaks at the same word may have a manual return. Fix it in the manuscript so readers can choose their own text size.</p>
<p>Select Export book and download the EPUB. Open the file in a reading app and follow a link from the contents page to the last chapter.</p>
 <Link href="/book-formatting-guide">Read the complete book formatting guide →</Link>
 </main><SiteFooter/></>
}
