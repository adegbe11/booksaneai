import Link from 'next/link';
import {BookOpen} from 'lucide-react';
import './site-footer.css';

/** Only pages that exist. Add a link here when its page is ready. */
const GROUPS: [string, [string, string][]][] = [
 ['Book software', [['Format a book', '/format'], ['Write a book', '/editor'], ['Write with a coauthor', '/room'], ['Books made with BookSane', '/#made-with-booksane'], ['Free Atticus and Vellum alternative', '/book-formatting-software']]],
 ['Book templates', [['Novel template', '/format?style=literary'], ['Romance template', '/format?style=romance'], ['Thriller template', '/format?style=thriller'], ['Fantasy template', '/format?style=fantasy'], ['Memoir template', '/format?style=memoir'], ['Poetry template', '/format?style=poetry'], ['Children’s book template', '/format?style=childrens'], ['All book templates', '/book-formatting-templates']]],
 ['Free tools', [['Word to EPUB converter', '/word-to-epub'], ['KDP cover calculator', '/kdp-cover-calculator'], ['Batch ebook export', '/press'], ['Book accessibility checker', '/production']]],
 ['Learn', [['How to format a book', '/book-formatting-guide'], ['Book formatting tutorial', '/tutorial'], ['KDP paperback formatting', '/kdp-paperback-formatting'], ['Book formatting FAQs', '/#faq'], ['Privacy', '/privacy']]],
];

export default function SiteFooter() {
 return <footer className="sf"><div className="sf-in">
 <nav className="sf-groups" aria-label="All of BookSane">{GROUPS.map(([name, links]) => <div key={name}><h2>{name}</h2><ul>{links.map(([label, href]) => <li key={href}><Link href={href} prefetch={false}>{label}</Link></li>)}</ul></div>)}</nav>
 <div className="sf-end"><Link href="/" className="sf-name"><BookOpen strokeWidth={1.5} size={34}/>BookSane</Link><p>Free book formatting software. No account needed.</p></div>
 </div></footer>;
}
