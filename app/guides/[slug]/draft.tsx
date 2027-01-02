import Link from 'next/link';
import {notFound} from 'next/navigation';
import SiteFooter from '@/components/site/SiteFooter';
import {guides} from '../catalog';
import {notes} from '../field-notes';
import '../../book-formatting-guide/guide.css';
import '../reading.css';

type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return guides.map(([slug])=>({slug}))}
async function lookup({params}:Props){
 const {slug}=await params;
 return guides.find(g=>g[0]===slug)??notFound();
}
const author={name:'BookSane',url:'https://www.booksane.com/'};
export async function generateMetadata(props:Props){
 const [slug,title,description]=await lookup(props);
 const url='/guides/'+slug;
 return {title:title+' | BookSane',description,authors:[author],alternates:{canonical:url},openGraph:{type:'article',title,description,url}};
}
const margins='https://kdp.amazon.com/en_US/help/topic/GVBQ3CMEQW3W2VL6';
const pricing='https://kdp.amazon.com/en_US/help/topic/G201834340';
const word='https://support.microsoft.com/en-us/word/';
const articles:Record<string,React.ReactNode>={
 ...Object.fromEntries(notes.map(([slug,,,intro,a,b,c,d,e,f,next])=>[slug,<>
 <p>{intro}</p><h2>{a}</h2><p>{b}</p><h2>{c}</h2><p>{d}</p><h2>{e}</h2><p>{f}</p>
 {slug==='ebook-alt-text'&&<p><a href="https://www.w3.org/WAI/tutorials/images/decision-tree/">W3C guide to image descriptions</a></p>}
 {['print-image-size','fix-kdp-gutter','blank-pages-in-pdf'].includes(slug)&&<p><a href="https://kdp.amazon.com/en_US/help/topic/G201857950">Amazon paperback submission guidelines</a></p>}
 <Link href={'/guides/'+next}>{guides.find(g=>g[0]===next)?.[1]} →</Link></>])),
 'how-many-pages-is-50000-words':<>
 <p>Our 50,000-word test filled <strong>147 pages at 6 × 9 inches</strong> and <strong>204 pages at 5 × 8 inches</strong>. That’s a difference of 57 pages with the same words, type size and chapter breaks.</p>
 <figure>{[['6 × 9',147],['5.5 × 8.5',164],['5 × 8',204]].map(([size,count])=><div key={size}><strong>{size} in</strong> · {count} pages<div className="measure"><span style={{width:Number(count)/204*100+'%'}}/></div></div>)}
 <figcaption>Measured in BookSane’s print preview. Counts include opening pages and blanks.</figcaption></figure>
 <h2>What went into the test?</h2>
 <p>We took the text of <a href="https://www.gutenberg.org/ebooks/11">Alice’s Adventures in Wonderland</a>, repeated it and stopped at exactly 50,000 words. We divided the sample into 20 chapters of 2,500 words each, with 100 words per paragraph. We left out illustrations.</p>
 <p>We used the Literary style with 11-point EB Garamond, 1.5 line spacing and chapters starting on right-hand pages. We changed the trim size three times. When we returned to 6 × 9, the count returned to 147.</p>
 <p>Those even paragraphs make the test easy to repeat. A conversation where every reply starts a new line leaves more unused space. A novel with short exchanges could run longer than our sample.</p>
 <h2>Estimate your book from one chapter</h2>
 <p>Choose a chapter with a typical mix of scenes. If 2,500 words take 9 pages, then 50,000 ÷ 2,500 × 9 gives you about <strong>180 story pages</strong>. Add pages for the title, copyright, contents and any material after the story.</p>
 <p>Try the same calculation with a second chapter. If the estimates disagree by dozens of pages, format the whole draft before paying for cover artwork. The spine depends on the final count.</p>
 <p>For a second comparison using the original chapter lengths, see <Link href="/5x8-vs-6x9-book-size">our 12-chapter paperback test</Link>.</p>
 </>,
 'book-margins':<>
 <p>For a 200-page KDP paperback without bleed, allow at least <strong>0.5 inches on the binding side</strong> and <strong>0.25 inches at the top, bottom and outside edge</strong>. Those are production minimums. Print a sample before deciding how close the text should sit to the edge.</p>
 <table><caption>KDP paperback minimum margins, in inches</caption><thead><tr><th>Pages</th><th>Inside</th><th>Outside, no bleed</th><th>Outside, bleed</th></tr></thead><tbody>
 {['24–150','151–300','301–500','501–700','701–828'].map((range,i)=><tr key={range}><th scope="row">{range}</th><td>{.375+i*.125}</td><td>0.25</td><td>0.375</td></tr>)}</tbody></table>
 <p>The outside column covers the top, bottom and outer side. Check <a href={margins}>KDP’s trim and margin table</a> for the page limit on your particular paper and ink combination.</p>
 <h2>Which side gets the wider margin?</h2>
 <p>Open a paperback in the middle. On the left page, the binding is on your right. On the right page, it’s on your left. Mirrored margins follow that change automatically.</p>
 <p>In desktop Word, open Layout → Margins → Custom Margins and select <a href={word+'set-mirror-margins-for-facing-pages'}>Mirror margins</a>. If you put the full binding allowance into Inside, leave the separate Gutter field at zero. Entering 0.75 inches in both fields would reserve 1.5 inches at the binding.</p>
 <h2>What if one edit adds a page?</h2>
 <p>A 300-page book needs at least 0.5 inches inside. At 301 pages the minimum rises to 0.625. Widening that margin shortens each line and can add more pages. Check the count again before you size the cover.</p>
 <p>BookSane starts with 0.75 inches inside and 0.65 outside. When the measured print layout needs a wider gutter, the editor reflows the pages. Review a spread near the middle and check the <Link href="/kdp-paperback-formatting">final PDF</Link>.</p>
 </>,
 'best-fonts-for-books':<>
 <p>For a novel, start with <strong>EB Garamond at 11 points</strong>. If its fine strokes feel faint on paper, print the same page in Lora and Libre Baskerville. Keep the margins and point size fixed for the first comparison.</p>
 <h2>Read the same passage in three fonts</h2>
 <figure>{[['EB Garamond','var(--font-garamond)'],['Lora','GuideLora'],['Libre Baskerville','GuideBaskerville']].map(([label,font])=><div key={label}><small>{label}</small><p className="typeProof" style={{fontFamily:font+', serif'}}>At 11:15 the last light went out in the station. “Still here?” Iris asked, folding the map along its oldest crease.</p></div>)}<figcaption>All three samples use the same screen size. Printed size depends on the PDF and your printer settings.</figcaption></figure>
 <p>Look at the capital I in Iris beside the lowercase l in light. Then compare where the last word falls. A face that looks larger at the same point size can change how often lines wrap.</p>
 <h2>Choose with a printed page</h2>
 <ol><li>In Design, open Fonts and choose the body font. Leave chapter headings alone for now.</li><li>Find a page with quotation marks, italics, numbers and the longest name in your book. Include accented letters if you use them.</li><li>Export a PDF and print at 100%. Read the page in the light you normally use for reading. If the lines feel crowded, adjust spacing before changing the font again.</li></ol>
 <p>For a book with tables, try a page of figures too. If the numbers crowd each other, change the table layout before shrinking the type throughout the book. For an <Link href="/guides/epub-vs-pdf">ebook</Link>, check a reader-selected font as well.</p>
 </>,
 'format-a-book-in-word':<>
 <p>In desktop Word, start with a copy of the manuscript. Set the finished page size, give each chapter a heading style and use a single paragraph style for the body. That way, one change can fix every chapter at once.</p>
 <h2>Set up a paperback page</h2>
 <ol><li>Open Layout → Size and choose the finished dimensions. For a 6 × 9 paperback without bleed, set the width to 6 inches and height to 9 inches.</li><li>In Layout → Margins, choose Custom Margins and <a href={word+'set-mirror-margins-for-facing-pages'}>Mirror margins</a>. Check the <Link href="/guides/book-margins">inside allowance for your page count</Link>.</li><li>Turn on the ¶ marks in Home. A stack of empty paragraphs before a chapter is a clue that someone pressed Enter to reach a fresh page. Remove those empty lines and use a page break instead.</li></ol>
 <h2>Give chapter titles a job</h2>
 <p>Select the first chapter title and apply Heading 1 in Home → Styles. Repeat for the other chapters. Use Heading 2 for sections within a chapter. Check the Navigation Pane. If a whole paragraph appears there, it probably inherited the heading style.</p>
 <p>For ordinary paragraphs, modify the Normal style. Under paragraph settings, choose a first-line indent instead of typing spaces. If you already used tabs, remove them from those paragraphs so the two indents don’t add together.</p>
 <h2>Build the contents last</h2>
 <p>Choose References → Table of Contents and select an <a href={word+'training/insert-a-table-of-contents'}>automatic table</a>. After the final edit, update the entire table. Compare the last entry with the printed number on the chapter it points to.</p>
 <p>For print, save a PDF and inspect its page size. For an ebook, keep the DOCX with its heading styles and <Link href="/word-to-epub">convert that file to EPUB</Link>. A printed contents page with fixed page numbers won’t follow readers as they enlarge the text.</p>
 </>,
 'page-numbers-chapter-one':<>
 <p>In Word, insert a <strong>Next Page section break</strong> immediately before Chapter One. Unlink the chapter footer from the previous section and set its page numbering to start at 1.</p>
 <h2>Keep the title page unnumbered</h2>
 <ol><li>Turn on ¶ in Home. Find the end of the last page before the story. If there’s a manual page break there, replace it with Layout → Breaks → Next Page under Section Breaks.</li><li>Double-click the footer on the first chapter page. Turn off <a href="https://support.microsoft.com/en-gb/word/link-to-previous">Link to Previous</a>. If your numbers live in the header, unlink the header instead.</li><li>Insert a page number. Under Page Number → Format Page Numbers, choose Arabic numerals and set Start at to 1.</li><li>Return to the first section and remove unwanted numbers there. If you want Roman numerals in the introduction, set that format in the first section only.</li></ol>
 <h2>Why does the first number say 2?</h2>
 <p>Look at the second page of the story. If it says 2 and the first page shows nothing, check Different First Page. That option can hide the first footer while counting the page. A designer may do this deliberately on chapter openings.</p>
 <p>If every chapter begins at 1, check each later section and choose Continue from previous section. Microsoft’s <a href={word+'start-page-numbering-later-in-your-document'}>page numbering instructions</a> show the controls for different Word versions.</p>
 <h2>What you’ll see in BookSane</h2>
 <p>Place preliminaries under Front matter and the story under Chapters. In Design → Page numbers and headings, choose a number position. The PDF viewer might say “5 of 91” while the printed footer reads “1”. The viewer counts the title and other opening pages too. Check the number on the page itself.</p>
 </>,
 'paperback-cover':<>
 <p>A paperback cover is one wide PDF. Reading from left to right across the artwork, you need the back cover, the spine and the front. Start with the final interior PDF so the spine fits.</p>
 <figure><div className="jacket"><span>Back</span><b>Spine</b><span>Front</span></div><figcaption>Outside view of a left-to-right paperback. The narrow centre strip folds around the binding.</figcaption></figure>
 <h2>Example for a 200-page, 6 × 9 paperback</h2>
 <p>For black ink on white paper, <a href="https://kdp.amazon.com/en_US/help/topic/G201953020">KDP’s paperback cover instructions</a> give a spine factor of 0.002252 inches per page. Allow 0.125 inches of bleed on each outside edge.</p>
 <ul><li>Spine width = 200 × 0.002252 = <strong>0.4504 inches</strong>.</li><li>Total width = 6 + 6 + 0.4504 + 0.25 = <strong>12.7004 inches</strong>.</li><li>Total height = 9 + 0.25 = <strong>9.25 inches</strong>.</li></ul>
 <p>Switch to cream paper and the same book needs a 0.5-inch spine. That difference is enough to move a thin border off the fold. Use the <a href="https://kdp.amazon.com/cover-calculator">printer’s template</a> for your actual edition.</p>
 <h2>Add artwork and lettering</h2>
 <p>In BookSane, go to Cover → Full cover. If you already have a complete wrap, choose Upload full cover and select a JPG or PNG. A front-only illustration belongs in the front cover designer. Stretching it across the whole wrap would put part of the picture on the back.</p>
 <p>Use Custom text for an optional line or name. Check the side, position and ink colour. If the artwork already includes lettering, leave the corresponding fields empty. KDP requires more than 79 pages for spine lettering.</p>
 <h2>Check the folds</h2>
 <p>Download the print cover PDF. Compare its size with the template and inspect the barcode area, both spine folds and the outer edges. If you change the interior, recalculate the <Link href="/kdp-cover-calculator">spine width</Link> before ordering a proof.</p>
 </>,
 'epub-vs-pdf':<>
 <p>Use <strong>EPUB for a Kindle novel</strong> and <strong>PDF for a paperback interior</strong>. If you plan to release both, export both from the same manuscript.</p>
 <table><caption>Which file should you send?</caption><thead><tr><th>Who needs it?</th><th>File</th><th>What to check</th></tr></thead><tbody>
 <tr><td>Kindle reader</td><td>EPUB</td><td>Chapter links and text resizing</td></tr>
 <tr><td>Paperback printer</td><td>PDF</td><td>Page size, margins and blank pages</td></tr>
 <tr><td>Proofreader checking line breaks</td><td>PDF</td><td>Shared page numbers</td></tr>
 <tr><td>You, editing later</td><td>Project backup</td><td>Reopens with editable chapters</td></tr>
 </tbody></table>
 <h2>Try the same sentence on a phone</h2>
 <p>Open a chapter in a reflowable EPUB and enlarge the type. The sentence should wrap onto more lines. Open the paperback PDF and zoom in. The page keeps its shape, so you may have to pan sideways. That difference matters more than the file extension when you choose a reading copy.</p>
 <p>A fixed-layout picture book or a workbook with spaces to write in needs a separate design decision. Test whether the reader can still match each instruction to its illustration after resizing.</p>
 <h2>Check both exports</h2>
 <p>In BookSane, choose Export → EPUB. Open the result in <a href="https://kdp.amazon.com/en_US/help/topic/G202131170">Kindle Previewer</a>. Follow the first and last contents links, enlarge the text and inspect an image caption. Check <a href="https://kdp.amazon.com/en_US/help/topic/G200634390">KDP’s supported ebook files</a> for your edition.</p>
 <p>For print, choose Export → PDF. Check the page dimensions and two facing pages. Keep the <Link href="/guides/paperback-cover">full cover PDF</Link> separate from the interior.</p>
 </>,
 'reduce-kdp-printing-costs':<>
 <p>Check the trim category first. On Amazon.com, a 200-page black-ink paperback on white paper costs an estimated <strong>$3.40 at 6 × 9</strong> and <strong>$4.40 at 7 × 10</strong> if the page count stays the same.</p>
 <h2>Where the extra dollar comes from</h2>
 <p>In <a href={pricing}>KDP’s printing cost table</a>, a width over 6.12 inches or a height over 9 inches puts a paperback in the large-trim category. For this paper, ink, page count and marketplace, the fixed charge is $1.00 for either size.</p>
 <ul><li>Regular trim costs $1.00 + 200 × $0.012 = $3.40.</li><li>Large trim costs $1.00 + 200 × $0.017 = $4.40.</li></ul>
 <p>A wider page can fit more words. In this example the 7 × 10 layout would need to fall to about 141 pages to match the smaller book’s cost. Compare your two finished PDFs before choosing.</p>
 <h2>When cutting pages saves nothing</h2>
 <p>For this US black-ink example, regular paperbacks from 24 to 110 pages have the same fixed printing cost. In our <Link href="/5x8-vs-6x9-book-size">12-chapter test</Link>, going from 102 pages to 91 saved nothing. We’d keep the layout we found easier to read.</p>
 <h2>What to change before shrinking the font</h2>
 <ol><li>Look for accidental blank pages caused by a manual break next to a chapter break.</li><li>Check whether every short chapter needs to start on the right. Keep deliberate blanks where the facing page matters.</li><li>Print a sample of each layout. A diagram that becomes unreadable at the smaller size is a good reason to keep the larger page.</li></ol>
 <p>Run the final numbers through the <a href="https://kdp.amazon.com/royalty-calculator">KDP calculator</a> for your store, paper and ink. Then update the cover to match the new spine width.</p>
 </>,
};
export default async function Page(props:Props){
 const [slug,title,description]=await lookup(props);
 return <><main className="bookGuide fieldGuide">
 <nav><Link href="/">BookSane</Link> / <Link href="/guides">Formatting guides</Link></nav>
 <article><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:title,description,author:{'@type':'Organization',...author},mainEntityOfPage:author.url+'guides/'+slug})}}/>
 <h1>{title}</h1><small>By BookSane</small>{articles[slug]}</article>
 <Link className="guideStart" href="/format">Format my book →</Link>
 </main><SiteFooter/></>
}
