import Link from 'next/link';
import {Royalties,Dedication,Proof,Tracker} from './Workshop';
const kdp='https://kdp.amazon.com/en_US/help/topic/';
function Reads(){return <>
 <p>There’s no fixed price per page. If you earned $42 from 10,000 eligible pages last month, your effective rate was $0.0042 per page. That’s $4.20 for every thousand pages in this example. Your next statement could look different.</p>
 <p>If you searched for Kindle Unlimited, you’ll see <strong>Kindle+</strong> in Amazon’s current US <a href={kdp+'G201541130'}>royalty guide</a>. KDP Select is the programme authors use to enrol eligible titles.</p>
 <h2>Which numbers do you need?</h2>
 <ol><li>Open <a href="https://kdpreports.amazon.com/">KDP Reports</a> and choose a completed month with final royalties. Open the prior months’ royalty report and find the earnings from eligible pages for one title and marketplace.</li>
 <li>Open the <a href={kdp+'GNRKU6NDYY2AGTTK'}>KENP report</a>. Select that same title, month and marketplace. Copy the pages read. KENP is Amazon’s standardised page measure.</li>
 <li>Divide the page royalties by those pages. Leave out regular ebook sales, print royalties and bonuses.</li></ol>
 <Royalties/>
 <h2>Why your paperback page count won’t work</h2>
 <p>A 200-page paperback can have a different Kindle page count. Even if 100 subscribers borrow it, you can’t assume 20,000 eligible pages. Some readers stop early. Amazon counts the first eligible read of a page by each subscriber, so rereading the same page doesn’t double your earnings.</p>
 <p>If you sell in several countries, run the calculation separately for each. A change in the mix of countries can change your average even when the number of readers stays the same.</p>
 <Link href="/learn/kindle-ebook-pricing">Compare that with a paid Kindle sale</Link></>}
function ISBN(){return <>
 <p>If you plan to publish a standard paperback only through KDP and you’re happy with the imprint “Independently published”, the free ISBN is usually enough. If you want another printer to produce that same edition under your imprint, arrange your own ISBN before you publish.</p>
 <h2>One novel, three formats</h2>
 <p>Imagine you’re publishing <em>The Crossing</em>. The text is identical in each file. The shop still needs to know which edition to send the reader.</p>
 <table><thead><tr><th>Edition</th><th>What to do on KDP</th></tr></thead><tbody><tr><td>Kindle ebook</td><td>You can publish without an ISBN. Amazon assigns an ASIN.</td></tr><tr><td>Paperback</td><td>Use a free KDP ISBN or one registered to this paperback.</td></tr><tr><td>Hardcover</td><td>Give this edition a separate ISBN, even if the page count matches.</td></tr></tbody></table>
 <h2>What happens if a bookshop asks for copies?</h2>
 <p>You can order <Link href="/learn/proof-vs-author-copy">author copies</Link> of the KDP paperback and supply them yourself. Using another publishing service to print the same edition is a different decision. The free KDP identifier cannot travel with the file to that service.</p>
 <p>With your own ISBN, check that the title, author, format and imprint match the record held by your ISBN agency. Check distribution agreements separately before using more than one distributor.</p>
 <h2>Before you approve the cover</h2>
 <p>Compare the paperback number on the copyright page with the number in KDP and any barcode you supply. A copied hardcover barcode can survive several rounds of proofreading.</p>
 <p>Journals and other low-content books follow different rules. See <a href={kdp+'GTJ8LBXL6Z4WV5QX'}>KDP’s free ISBN eligibility</a> and <a href={kdp+'G201834170'}>imprint requirements</a>.</p></>}
function Price(){return <>
 <p>For a 2 MB ebook at $4.99, an eligible US sale earns about $3.28 under the 70% option or $1.75 under the 35% option. A photo-heavy cookbook can reverse that result.</p>
 <h2>Compare three prices for the same file</h2>
 <p>These examples assume an eligible Amazon.com sale, no tax or price matching, and a delivered file of 2 MB. At $0.15 per MB the delivery charge is $0.30 under the 70% option. Subtract it before multiplying. The 35% calculation has no delivery deduction.</p>
 <table><thead><tr><th>Price</th><th>35% option</th><th>70% option</th></tr></thead><tbody><tr><td>$2.99</td><td>$1.05</td><td>$1.88</td></tr><tr><td>$4.99</td><td>$1.75</td><td>$3.28</td></tr><tr><td>$7.99</td><td>$2.80</td><td>$5.38</td></tr></tbody></table>
 <Royalties pricing/>
 <h2>Try a 20 MB cookbook</h2>
 <p>Leave the price at $4.99 and change the size to 20 MB. The delivery fee becomes $3. The 70% option leaves about $1.39, less than the $1.75 from the 35% option. Use the converted size KDP reports. Your original Word file can be a very different size.</p>
 <h2>Is the sale eligible?</h2>
 <p>The US price range for the 70% option is $2.99 to $12.99. Price alone doesn’t qualify every sale. Check the buyer’s territory and your print price. For Brazil, India, Japan and Mexico, Amazon also requires KDP Select for the higher rate.</p>
 <p>Check <a href={kdp+'G200634560'}>current price bands</a> and <a href={kdp+'G200634500'}>delivery and royalty rules</a>. Subtract your advertising cost per sale from the estimated payout to see how much each sale contributes to production costs.</p></>}
function Copies(){return <>
 <p>Order a <strong>proof</strong> to check a draft. Order <strong>author copies</strong> when you need finished books to sell or give away. The difference matters most when you’ve just corrected a mistake.</p>
 <table><thead><tr><th>Situation</th><th>Which copy?</th></tr></thead><tbody><tr><td>Before publication</td><td>Proof. Expect a “Not for Resale” mark and a special barcode.</td></tr><tr><td>Launch or signing</td><td>Author copies of the live edition. Check delivery dates before committing to an event.</td></tr><tr><td>New interior uploaded</td><td>Check a proof of the revision where available. Author copies use the live version.</td></tr></tbody></table>
 <h2>You found a typo on page 43. Now what?</h2>
 <p>Correct your source, export a fresh PDF and check page 43 again. If the correction moved a line onto another page, check the page count and spine. Upload the revised file and review the preview. An upload sitting in Draft won’t change an author copy order.</p>
 <p>Wait for the update to go live. Before ordering a box, check one copy against the corrected sentence. Factor shipping and applicable taxes into your budget.</p>
 <Proof/>
 <p>Amazon explains <a href={kdp+'G7BBN68RYX5UMDZF'}>what’s printed on each copy</a> and <a href={kdp+'GVEG4YA9G2T7N6DR'}>how to order from your Bookshelf</a>.</p></>}
function Dedicate(){return <>
 <p>Start with the person’s name and one thing you remember them doing. “For Dad, who drove me to the library every Saturday” tells us more than “For Dad, for his endless support.”</p>
 <h2>Four ways to say it</h2>
 <ul><li><strong>For family</strong> — To my sisters, who knew which parts I made up.</li><li><strong>For a teacher</strong> — For Mrs Bell, who wrote “What happened next?” in the margin.</li><li><strong>In memory</strong> — For Daniel. I still save you the window seat.</li><li><strong>For a child</strong> — For Ella, who asked for one more chapter until there was a book.</li></ul>
 <h2>Try your words on a page</h2><Dedication/>
 <h2>Where does a dedication go?</h2>
 <p>Try a page of its own after the copyright page, before the opening chapter. A short dedication can sit comfortably in the upper third. If the last word falls on a line by itself, try breaking the sentence after the name.</p>
 <p>Use acknowledgments when you want to explain how people helped. “For Jo, who stayed” works as a dedication. A paragraph thanking Jo for checking dates and arranging interviews fits the acknowledgments.</p>
 <Link href="/kdp-paperback-formatting">Check your paperback layout</Link></>}
function ARC(){return <>
 <p>An advance reader gets an early copy of your book, often called an ARC. Start with readers who already enjoy your kind of story. If you’re still deciding whether the ending works, ask for beta feedback first.</p>
 <h2>Where should you look?</h2>
 <p>Invite newsletter subscribers who enjoyed a sample chapter. Ask a local book club organiser whether members take advance copies. In online genre groups, check that authors can post invitations before sharing yours.</p>
 <p>A good invitation helps readers opt out. Mention the genre, length, format and release date. A reader expecting a short romance probably won’t finish a long family history in a weekend.</p>
 <h2>An invitation you can adapt</h2>
 <aside>Hi Sam, you mentioned enjoying mysteries set in small towns. My new novel follows a ferry clerk who finds an extra passenger on every crossing. It’s 62,000 words and comes out on 18 June. Would you like a free EPUB to read early? There’s no obligation to post a review.</aside>
 <h2>Before sending the file</h2>
 <ol><li>Wait for a yes and confirm the preferred format.</li><li>Test the contents links on a phone. Mark the edition clearly so readers know it’s an advance copy.</li><li>Send the agreed file privately. Include a contact address for download problems.</li><li>If you plan to enrol in KDP Select, check the <a href={kdp+'GD9PMU58BV24QFZ7'}>digital exclusivity terms</a> before distributing copies.</li></ol>
 <p>Amazon allows free or discounted books under its <a href={kdp+'G202101910'}>review rules</a>. Don’t require a review, suggest a rating or offer a gift card. Someone who accepts a book is free to say nothing.</p></>}
function Compare(){return <>
 <p>If you only need files for Amazon and already write in Word, start with Kindle Create. If your printer asks for a standalone interior PDF and you also need a Word export, Atticus is worth considering.</p>
 <small>BookSane makes competing software. This comparison uses published specifications. We haven’t run the same manuscript through both apps.</small>
 <table><thead><tr><th>Feature</th><th>Kindle Create</th><th>Atticus</th></tr></thead><tbody><tr><td>Price</td><td>Free</td><td>$147</td></tr><tr><td>Computers</td><td>Windows and Mac</td><td>Windows, Mac, Linux and Chromebook</td></tr><tr><td>Export</td><td>KPF for KDP and EPUB for reflowable projects</td><td>Print PDF, EPUB and DOCX</td></tr></tbody></table>
 <h2>Why the file type matters</h2>
 <p>A KPF can work for a paperback submitted to KDP. That doesn’t make it a PDF you can send to a local print shop. Ask the printer which file they need before laying out a whole book.</p>
 <h2>Try the same manuscript in both</h2>
 <p><a download href="/site/tutorial/the-crossing.docx">Download The Crossing (.docx)</a>. In a copy of the Word file, add a footnote to the first mention of the boat and a long heading. Use that copy in both apps.</p>
 <ol><li>Check whether the heading appears once in the contents and wraps neatly on the opening page.</li><li>Follow the footnote in the exported ebook. Can you return to the same sentence?</li><li>Compare the same spread in print preview at the same trim size. Check the gutter and scene breaks.</li><li>Save a screenshot of each opening. Reopen the editable project and correct a line before deciding which workflow fits.</li></ol>
 <p>Check <a href={kdp+'GUGQ4WDZ92F733GC'}>Kindle Create requirements</a>, <a href={kdp+'GRVZMSZ2THRTR5V9'}>Amazon’s export instructions</a> and <a href="https://www.atticus.io/">Atticus features and pricing</a>.</p>
 <Link href="/book-formatting-software">Compare free and paid formatting software</Link></>}
export const resources:Record<string,React.ReactNode>={
 'kindle-page-read-earnings':<Reads/>,'kdp-isbn':<ISBN/>,'kindle-ebook-pricing':<Price/>,'proof-vs-author-copy':<Copies/>,'book-dedication':<Dedicate/>,'advance-readers':<ARC/>,'kindle-create-vs-atticus':<Compare/>
}
export function Extra({slug}:{slug:string}){
 if(slug==='dialogue')return <>
 <h2>Where does the next speaker start?</h2>
 <p>Here’s the same exchange twice, using US fiction punctuation. In the first version you have to stop and work out who has the key.</p>
 <aside>“Did you lock it?” Mia asked. “Of course.” Ben held up the key. “Then why is the door open?”</aside>
 <p>Give each speaker a new paragraph. Keep Ben’s action with his answer. This is how the exchange can look on a phone.</p>
 <div className="phoneSample"><p>“Did you lock it?” Mia asked.</p><p>“Of course.” Ben held up the key.</p><p>“Then why is the door open?”</p></div>
 <p>Use a comma before a speech tag, as in <em>“I locked it,” Ben said.</em> Give a separate action its own sentence, as in <em>“I locked it.” Ben held up the key.</em> A question mark stays inside the quotation marks when the spoken words form a question.</p></>
 if(slug==='writing-schedule')return <>
 <h2>Can you draft a novel in 30 days?</h2><p>For a 30,000-word short novel, plan four blocks of six writing days. That gives you 24 sessions and six spare days. Write 1,250 words per session to reach the target. Leave editing for a separate pass.</p>
 <table><thead><tr><th>Days</th><th>Draft target</th><th>Days off</th></tr></thead><tbody>{['1–7','8–14','15–21','22–30'].map((v,i)=><tr key={v}><td>{v}</td><td>{((i+1)*7500).toLocaleString('en-US')} words</td><td>{i===3?3:1}</td></tr>)}</tbody></table>
 <p>Missed the entire second week? With 7,500 words written, you have 22,500 left over 16 calendar days. With 12 planned sessions, that’s 1,875 words each. Use three spare days and the target drops to 1,500 per session.</p><Tracker/></>
 return null
}
