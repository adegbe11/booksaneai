import Link from 'next/link';
import SiteFooter from '@/components/site/SiteFooter';
import '../book-formatting-guide/guide.css';
const title = 'Privacy: Your Book Stays Yours | BookSane', description = 'How BookSane handles your manuscript. Your library stays in your browser, shared rooms are encrypted, and there are no ads or trackers.';
export const metadata = { title, description, alternates: {canonical: '/privacy'}, openGraph: {title, description, url: '/privacy'} };
export default function Page(){
 return <><main className="bookGuide">
 <Link href="/">BookSane</Link>
 <h1>Your book stays yours</h1>
 <p>You don’t need an account, so we don’t ask for your name, email or card.</p>
 <h2>Where your book is kept</h2>
 <p>Your library is saved in your own browser, on your own device. We don’t keep a copy. If you clear your browser data, the books go too, so download a backup of anything you care about.</p>
 <h2>When you share a room</h2>
 <p>A <Link href="/room">shared room</Link> is stored online so your coauthor can open it. It is encrypted in your browser before it is sent, and the key is in your private link. Anyone with that link can read and edit the book. A room expires after 30 days without activity.</p>
 <h2>Ads and tracking</h2>
 <p>BookSane has no ads, no analytics and no tracking cookies.</p>
 <h2>Other companies</h2>
 <p>Cloudflare runs our website. Like any web host, it handles technical details such as your IP address to deliver pages and block attacks. Links to Amazon, author websites and other tools take you to sites with their own rules.</p>
 </main><SiteFooter/></>;
}
