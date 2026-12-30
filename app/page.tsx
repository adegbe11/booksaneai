import Offline from './Offline';
import Link from 'next/link';
import {ArrowRight,BookOpen,ChevronDown,Check} from 'lucide-react';
import {Exhibit,Sample} from './Showcase';
import './edition.css';

const faq=[
 ['Is BookSane free?', 'Yes. Write, format and export as many books as you like. You don’t need an account or a credit card.'],
 ['Can I import a Word document?', 'Choose Format my book, then import a DOCX or plain text file. Review the chapter breaks and compare two designs before choosing a style.'],
 ['Where is my work saved?', 'Your library lives in this browser on this device. Download an editable backup before clearing site data or changing computers. Shared rooms use a separate encrypted copy.'],
 ['Can I work with a coauthor?', 'Create a room from a saved book and share its private edit link. Anyone with the link can edit. Work in separate sections and save a local copy before the room expires after 30 days of inactivity.'],
 ['Can I publish on Amazon or IngramSpark?', 'BookSane helps you prepare your interior and check your layout. Review the final files in your publisher’s previewer before approving them.']
];
export default function Home(){
 return <main className="edition">
 <header><div className="binding"><Link href="/" className="imprint"><BookOpen strokeWidth={1.6} size={31}/>BookSane</Link>
 <nav><a href="#how">How it works</a><a href="#looks">Book styles</a><Link href="/room">Collaborate</Link><a href="#faq">FAQ</a></nav>
 <Link className="library" href="/editor">Open library <ArrowRight size={16}/></Link></div></header>
 <section className="opening"><div className="binding spread">
 <div className="pitch"><small>Free book formatting</small>
 <h1>Your words,<br/><em>beautifully</em><br/>bound.</h1>
 <p>Turn your manuscript into a beautifully typeset paperback and ebook, right in your browser.</p>
 <div className="choices"><Link className="start" href="/compare">Format my book — Free <ArrowRight size={18}/></Link><a href="#how">Try a sample <ChevronDown size={16}/></a></div>
 <div className="perks"><Check size={15}/>No sign-up <Check size={15}/>No credit card</div></div>
 <Exhibit/></div></section>
 <section className="binding workshop" id="how"><small>How it works</small><h2>From draft to <em>finished page.</em></h2>
 <Sample/></section>
 <section className="gallery" id="looks"><div className="binding"><small>Book styles</small><h2>Find your book’s <em>voice.</em></h2>
 <div className="proofGrid">{['literary','romance','thriller','memoir'].map(style=><figure key={style}><img loading="lazy" src={'/site/theme-'+style+'.webp'} alt={style+' chapter layout'}/><figcaption>{style}</figcaption></figure>)}</div>
 <Link className="start" href="/compare">Compare styles <ArrowRight size={17}/></Link></div></section>
 <section className="binding more"><Offline/><article><small>Collaboration</small><h2>Write together.</h2><p>Share an encrypted copy with your coauthor. Keep your original in your own library.</p><Link href="/room">Create a room <ArrowRight size={16}/></Link></article>
 <article><small>Batch export</small><h2>Bring your series.</h2><p>Package your ebooks, covers and editable backups together in one download.</p><Link href="/press">Choose books <ArrowRight size={16}/></Link></article><article><small>Production tools</small><h2>Prepare a series.</h2><p>Import structured chapters, create vector artwork and review the files before publishing.</p><Link href="/production">Open production tools <ArrowRight size={16}/></Link></article></section>
 <section className="binding answers" id="faq"><h2>Questions</h2>{faq.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={18}/></summary><p>{a}</p></details>)}</section>
 <footer className="binding"><Link href="/" className="imprint"><BookOpen/>BookSane</Link><Link href="/compare">Format my book <ArrowRight size={16}/></Link></footer>
 </main>
}
