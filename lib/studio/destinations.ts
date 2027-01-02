import JSZip from 'jszip';
import {studioChecks,type StudioProject} from './model';
import {studioEpub,type EpubTarget} from './publication';
import {keywordIdeas,listingKit,descriptionText,draftDescription,checkKeyword,keywordDuplicates} from './listing';
import {shelves} from './publish';
import {inspectEdition} from './kit';
import {RULES} from './proof';
import {trimInches} from './themes';
import {coverImages,coverWords,ebookCoverBase64,wrapGeometry,wrapPdf} from './cover';

export type Edition='Ebook'|'Paperback'|'Hardcover';
export type Destination={name:string;tag:string;url:string;target:EpubTarget;print?:boolean;start:string;finish:string;template?:string};
export const destinations:Destination[]=[
 {name:'Amazon KDP',tag:'KDP',url:'https://kdp.amazon.com/en_US/bookshelf',target:'amazon',print:true,template:'https://kdp.amazon.com/cover-templates',start:'In Bookshelf, choose Create. Start a Kindle ebook, paperback or hardcover for each edition.',finish:'Run the Kindle or Print Previewer. Confirm rights, territories and pricing before publishing.'},
 {name:'Apple Books',tag:'AB',url:'https://authors.apple.com/epub-upload',target:'apple',start:'Sign in with your Apple Account. Choose a new book in the publishing portal.',finish:'Review validation messages. Set territories, availability and pricing in iTunes Connect.'},
 {name:'Kobo Writing Life',tag:'KW',url:'https://writinglife.kobo.com/',target:'kobo',start:'Sign in to Writing Life. Under eBooks, create a new ebook.',finish:'Preview the file, check distribution rights and choose prices and a release date.'},
 {name:'Google Play Books',tag:'GP',url:'https://play.google.com/books/publish/',target:'google',start:'Open Book Catalog in the Partner Center. Add a book for sale on Google Play.',finish:'Review content processing, territories, preview settings and prices before publishing.'},
 {name:'B&N Press',tag:'BN',url:'https://press.barnesandnoble.com/',target:'bn',print:true,start:'Sign in to Barnes & Noble Press and create a project for each format.',finish:'Check the digital proof or request a print proof. Review pricing and availability.'},
 {name:'IngramSpark',tag:'IS',url:'https://myaccount.ingramspark.com/',target:'universal',print:true,template:'https://myaccount.ingramspark.com/Portal/Tools/CoverTemplateGenerator',start:'Add a title in IngramSpark. Choose your formats, identifiers and distribution options.',finish:'Check the file report and review your eproof before approving distribution.'},
 {name:'Draft2Digital',tag:'D2D',url:'https://draft2digital.com/login/',target:'universal',start:'Start a new ebook project and choose your finished EPUB as the manuscript.',finish:'Check your preview and select only retailers where the same edition is not already distributed.'},
 {name:'Lulu',tag:'LU',url:'https://www.lulu.com/account/projects',target:'universal',print:true,start:'Start a new project in Lulu. Choose your product and distribution goal.',finish:'Review the print specifications and proof requirements before confirming distribution.'},
 {name:'PublishDrive',tag:'PD',url:'https://admin.publishdrive.com/',target:'universal',start:'Open the dashboard and add a new ebook. Choose the finished EPUB upload option.',finish:'Check metadata and pricing. Avoid selecting stores already receiving this edition.'}
];
export function instructions(d:Destination,formats:Edition[]){
 const print=formats.some(f=>f!=='Ebook');
 return [d.start,'Copy your title, author, description and keywords from Listing.txt. Confirm categories and ISBN requirements.',
 ...(formats.includes('Ebook')?['Upload the EPUB as the ebook manuscript and the JPEG as the front cover.']:[]),
 ...(print?['Upload Interior.pdf for each print edition. Check the trim, binding and paper. Use a matching full cover PDF for each binding.']:[]),d.finish];
}
export async function checkEbook(file:Blob){
 await inspectEdition(await file.arrayBuffer());
 if(process.env.NODE_ENV==='development'&&['localhost','127.0.0.1'].includes(location.hostname)){
   const result=await fetch('/api/publish/validate',{method:'POST',headers:{'Content-Type':'application/epub+zip'},body:file,signal:AbortSignal.timeout(55000)}).then(r=>r.ok?r.json():null).catch(()=>null);
   if(result?.status==='failed')throw Error('EPUBCheck found a problem. '+result.message);
   if(result?.status==='warning')return 'EPUBCheck warning. '+result.message;
   if(result?.status==='passed')return 'EPUBCheck passed. Review it in your reader before publishing.';
 }
 return 'File and navigation checks passed. Run EPUBCheck before publishing.';
}
export function checkPrint(p:StudioProject,d:Destination,formats:Edition[],count:number){
 const trim=p.design.trim,paper=p.publishing?.paper||'white';
 if(d.target==='amazon'&&formats.includes('Hardcover')){
   if(count<75||count>550||!['5.5x8.5','6x9','6.14x9.21','7x10','8.25x11'].includes(trim))
     throw Error('This PDF has '+count+' pages. KDP hardcover needs 75–550 pages and a supported trim such as 6 × 9 inches. Deselect Hardcover or adjust the design.');
 }
 const rules=d.target==='amazon'?RULES.kdp:d.tag==='IS'?RULES.ingram:null;
 if(!rules)return;
 if(count<rules.minPages||count>rules.maxPages(trim,paper))throw Error('This PDF has '+count+' pages. '+d.name+' needs '+rules.minPages+'–'+rules.maxPages(trim,paper)+' pages for this paper and size. Try Ebook alone or adjust Design.');
 if(!rules.trims.includes(trim)&&!rules.custom.includes(trim)&&!(d.target==='amazon'&&!formats.includes('Paperback')&&String(trim)==='8.25x11'))throw Error('Choose a supported print trim in Design.');
 if(rules.noCream?.includes(trim)&&paper==='cream')throw Error('Choose white paper for this trim.');
}
export async function buildPackage(p:StudioProject,d:Destination,formats:Edition[],progress:(text:string)=>void,prices=""){
 if(!formats.length||(!d.print&&formats.some(f=>f!=='Ebook')))throw Error('Choose an available edition.');
 const stop=studioChecks(p).find(f=>f.level==='error');
 if(stop)throw Error(stop.message);
 const zip=new JSZip(),notes:string[]=[];
 progress('Preparing your cover…');
 const jpeg=await ebookCoverBase64(p);
 if(!jpeg)notes.push('Create a front cover in Cover before uploading.');
 const ideas=p.listing?.genre?keywordIdeas(p,12,p.listing.genre):{genre:'',seeds:[],phrases:[]};
 if(prices)zip.file('Price plan.txt',prices+'\nConfirm these prices in your publisher account.');
 const keywords=[...(p.listing?.keywords||[]).filter(k=>k.trim())];
 const extra=[...new Set([...ideas.phrases,...ideas.seeds])].filter(k=>!checkKeyword(k,p)&&!keywordDuplicates([...keywords,k]).length).slice(0,7-keywords.length);
 const description=descriptionText(p.listing?.description);
 zip.file('Listing.txt',listingKit(p)+(!description?'\nDraft description — review before using\n'+descriptionText(draftDescription(p)):'')+'\n\nSuggested phrases — verify relevance\n'+extra.join('\n')+'\n\nCategory ideas\n'+(shelves[ideas.genre||'']||[]).join('\n'));
 if(!description)notes.push('Review the draft description in Listing.txt.');
 if(formats.includes('Ebook')){
   progress('Building and checking the EPUB…');
   const book=d.target==='universal'?{...p,publishing:{...p.publishing,storeLinks:{}}}:p;
   const file=await studioEpub(book,d.target,jpeg);
   notes.push(await checkEbook(file));
   zip.file('Ebook/Manuscript.epub',await file.arrayBuffer());
   if(jpeg)zip.file('Ebook/Front-cover.jpg',jpeg,{base64:true});
 }
 if(formats.some(f=>f!=='Ebook')){
   progress('Measuring the print interior…');
   const response=await fetch('/api/publish/pdf'+(d.tag==='IS'?'?format=pdfx':''),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...p,cover:undefined})});
   if(!response.ok)throw Error((await response.json().catch(()=>({}))).error||'PDF service unavailable. Choose Ebook alone or try again later.');
   const bytes=await response.arrayBuffer();
   const {PDFDocument}=await import('pdf-lib');
   const doc=await PDFDocument.load(bytes);
   const count=doc.getPageCount(),[w,h]=trimInches(p.design.trim);
   if(!count||doc.getPages().some(page=>Math.abs(page.getWidth()-72*w)>1||Math.abs(page.getHeight()-72*h)>1))throw Error('Interior dimensions differ from your selected trim. Review Design.');
   checkPrint(p,d,formats,count);
   zip.file('Print/Interior.pdf',bytes);
   notes.push(count+' pages · '+w+' × '+h+' inches · no bleed. Verify the publisher’s proof before approving.');
   if(d.target==='amazon'&&formats.includes('Paperback')&&jpeg&&p.cover){
     const paper=p.publishing?.paper||'white';
     const geometry=wrapGeometry(p.design.trim,count,paper,'kdp');
     const settings={...p.cover,printer:'kdp' as const};
     progress('Building the paperback cover…');
     const cover=await wrapPdf(geometry,{words:coverWords(p),settings,...await coverImages(settings)},p.title);
     zip.file('Print/Paperback-cover.pdf',await cover.arrayBuffer());
     notes.push('Paperback cover assumes black ink on '+paper+' paper. Compare with KDP’s template before uploading.');
   }
   for(const binding of formats.filter(f=>f!=='Ebook')){
     if(binding==='Paperback'&&d.target==='amazon'&&jpeg)continue;
     notes.push(binding+' cover still needed. Use the publisher’s template for the final page count, paper and binding.');
   }
   if(jpeg)zip.file('Reference/Front-only.jpg',jpeg,{base64:true});
 }
 zip.file('Start here.txt',[d.name,p.title,formats.join(' + '),d.url,'','Unzip this folder. Upload individual files only.',...notes,d.template||'','',...instructions(d,formats).map((s,i)=>(i+1)+'. '+s)].join('\n'));
 progress('Packing your files…');
 return {blob:await zip.generateAsync({type:'blob'}),notes};
}
