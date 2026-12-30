import Link from 'next/link';
import CoverCalculator from './CoverCalculator';
import SiteFooter from '@/components/site/SiteFooter';
import '../book-formatting-guide/guide.css';
const title = 'KDP Cover Calculator: Spine Width and Cover Size | BookSane';
const description = 'Free KDP cover size calculator. Enter your trim size, page count and paper to get the spine width and full paperback cover size in inches, millimetres and pixels.';
export const metadata = { title, description, alternates: {canonical: '/kdp-cover-calculator'}, openGraph: {title, description, url: '/kdp-cover-calculator', images: ['/site/home/editor.webp']} };
export default function Page(){
 return <><main className="bookGuide">
 <Link href="/">BookSane</Link>
 <h1>KDP cover calculator</h1>
 <p>Get the spine width and full cover size for your Amazon KDP paperback.</p>
 <CoverCalculator/>
 <h2>How is the spine width calculated?</h2>
 <p>Multiply your page count by the thickness of one page. For a black and white paperback, white paper is 0.002252 inches a page and cream paper is 0.0025 inches a page.</p>
 <h2>How big is a full paperback cover?</h2>
 <p>Add the back cover, the spine and the front cover, then add 0.125 inches of bleed on every outside edge. Bleed is the extra colour that gets trimmed away.</p>
 <h2>Can I put text on the spine?</h2>
 <p>Amazon KDP needs at least 79 pages before you can print text on the spine.</p>
 <p>Your page count comes from your finished interior, so <Link href="/compare">format your book</Link> first. Always check the final size against <a href="https://kdp.amazon.com/cover-calculator">Amazon’s own cover calculator</a> before you order.</p>
 <Link className="guideStart" href="/editor">Design my book cover →</Link>
 </main><SiteFooter/></>;
}
