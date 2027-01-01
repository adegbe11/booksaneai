import Link from 'next/link';
import {ArrowRight,BookOpen,Download,LibraryBig} from 'lucide-react';
import SiteFooter from '@/components/site/SiteFooter';
import {Film,Steps,StylePicker} from './Parts';
import '../edition.css';
import './tutorial.css';

const title = 'Book Formatting Tutorial: Word to Print and Kindle | BookSane';
const description = 'Learn how to format a book in seven short steps. Open a sample book, choose a style, add a cover, then download a print PDF and a Kindle EPUB. Free.';

export const metadata = {
 title, description,
 alternates: {canonical: '/tutorial'},
 openGraph: {title, description, url: '/tutorial', siteName: 'BookSane', images: ['/site/tutorial/poster.webp']}
};

const Shot = ({name,w,h,alt}:{name:string;w:number;h:number;alt:string}) => <img src={`/site/tutorial/${name}.webp`} width={w} height={h} alt={alt} loading="lazy"/>;

export default function Tutorial(){
 return <div className="edition tu">
 <header><div className="binding"><Link href="/" className="imprint"><BookOpen strokeWidth={1.6} size={31}/>BookSane</Link><Link className="library" href="/editor"><LibraryBig size={17}/> My library</Link></div></header>
 <main>
  <section className="tu-top">
   <h1>Book formatting tutorial</h1>
   <p>Turn a Word file into a finished book in seven short steps. We wrote a little story for you to practise on.</p>
   <div className="tu-act"><Link className="start" href="/format?sample=1" prefetch={false}>Open the sample book <ArrowRight size={18}/></Link>
   <a className="tu-file" href="/site/tutorial/the-crossing.docx" download="The Crossing.docx"><Download size={16}/>Download the Word file</a></div>
   <Film/>
  </section>
  <div className="tu-body">
   <Steps/>
   <div className="tu-steps">
    <section id="import"><h2>Import your Word file</h2>
     <p>Press <b>Open the sample book</b> above. For your own book, press <b>Import manuscript</b> and choose your Word file.</p>
     <p>BookSane finds the chapters and cleans up quotes, dashes and extra spaces. Your original text is one click away.</p>
     <Shot name="start" w={2560} h={1600} alt="The BookSane start page with a green cloth book and the Import manuscript button"/></section>
    <section id="chapters"><h2>Look through your chapters</h2>
     <p>Use the arrows under the pages, or press the chapter name to jump to any chapter.</p>
     <Shot name="chapters" w={1240} h={930} alt="The Crossing open at chapter one, with the chapter picker under the pages"/></section>
    <section id="style"><h2>Choose a book style</h2>
     <p>Pick a style and the whole book changes at once. Try it here.</p>
     <StylePicker/></section>
    <section id="preview"><h2>Preview your paperback and Kindle pages</h2>
     <p>Press <b>Finish my book</b>. Switch between <b>Paperback</b>, <b>Kindle</b> and <b>Tablet</b> to read your book the way your readers will.</p>
     <Shot name="kindle" w={1684} h={1134} alt="The Crossing shown on a Kindle screen"/></section>
    <section id="pages"><h2>Add a copyright page and author bio</h2>
     <p>Press <b>Write</b>. Press the plus next to Front matter and choose <b>Copyright</b>. The words are already written for you.</p>
     <p>Then press the plus next to Back matter and choose <b>About the author</b>. Write two or three lines about yourself. On a phone, one plus button holds all of these pages.</p>
     <Shot name="pages" w={1800} h={1200} alt="The front matter menu open in the editor, with Copyright in the list"/></section>
    <section id="cover"><h2>Make your book cover</h2>
     <p>Press <b>Cover</b>. Choose a design and a colour, then type your name. Already have a cover? Press <b>Upload</b>.</p>
     <Shot name="cover" w={2560} h={1600} alt="The cover designer with a purple arch cover for The Crossing"/></section>
    <section id="export"><h2>Download your PDF and EPUB</h2>
     <p>Press <b>Export book</b>. The PDF is for print. The EPUB is for Kindle, Apple Books and Kobo.</p>
     <p>Your book saves itself in this browser. Press <b>Download editable project</b> to keep a copy somewhere safe.</p>
     <Shot name="export" w={2560} h={1600} alt="The export window with the PDF and EPUB downloads"/></section>
   </div>
  </div>
  <section className="tu-end"><h2>Now format your own book</h2><Link className="start" href="/format">Import manuscript <ArrowRight size={18}/></Link></section>
 </main><SiteFooter/></div>;
}
