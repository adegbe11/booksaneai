import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {chromium} from 'playwright';
import sharp from 'sharp';
import {newProject,newSection,textDocument} from '../lib/studio/model';
import {THEMES} from '../lib/studio/themes';
import {printHtml,ebookHtml} from '../lib/studio/publication';
const out=(process.argv[3]||'../final-proofs')+'/';
mkdirSync(out,{recursive:true});
const p=newProject();
p.title='Alice’s Adventures in Wonderland';p.author='Lewis Carroll';
p.sections=readFileSync(process.argv[2]||'../alice.txt','utf8').replace(/\r/g,'').split('*** END OF')[0].split(/^CHAPTER [IVX]+\.\n/gm).slice(1).map(s=>{
 const [title,...lines]=s.trim().split('\n');
 return {...newSection('chapter',title),document:textDocument(lines.join('\n').trim().replace(/([^\n])\n(?=[^\n])/g,'$1 ').replace(/_/g,''))};
});
if(p.sections.length!==12)throw Error('Expected 12 chapters');
const browser=await chromium.launch({channel:'chrome'});
let n=0;
const report:any[]=[];
try{
await Promise.all(Array.from({length:3},async()=>{
 const page=await browser.newPage();
 let html='';
 await page.route('**/*',route=>{
 const u=new URL(route.request().url());
 if(u.hostname!=='booksane.test')return route.abort();
 if(u.pathname==='/')return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
 try{return route.fulfill({body:readFileSync('public'+u.pathname)})}catch{return route.abort()}
 });
 while(n<THEMES.length){
 const i=n++,t=THEMES[i],book={...p,design:{...p.design,theme:t.id}};
 const row:any={i,name:t.name};report.push(row);
 for(const print of [true,false]){
 const key=print?'print':'ebook';
 await page.setViewportSize(print?{width:820,height:990}:{width:355,height:610});
 html=print?printHtml(book):ebookHtml(book);
 await page.goto('http://booksane.test/');
 if(print)await page.waitForFunction(()=>Reflect.get(window,"booksaneReady")||Reflect.get(window,"booksaneError"));
 await page.evaluate(()=>document.fonts.ready.then(()=>true));
 row[key]=await page.evaluate(print=>{
 const pages=[...document.querySelectorAll<HTMLElement>(print?'.pagedjs_page_content':'section[id^=book-section]')];
 const heads=[...document.querySelectorAll<HTMLElement>(print?'.pagedjs_page_content .chapter h1':'section h1')];
 const bad=pages.filter(e=>e.scrollWidth>e.clientWidth+2||print&&e.scrollHeight>e.clientHeight+3);
  const toc=[...document.querySelectorAll<HTMLElement>('.pagedjs_page_content .contents a')];
 const clipped=toc.filter(a=>{
   const r=a.getBoundingClientRect(),box=a.closest('.pagedjs_page_content')!.getBoundingClientRect();
   return r.right>box.right+1||r.left<box.left-1||r.bottom>box.bottom+1;
 });
 const broken=heads.filter(e=>e.scrollWidth>e.clientWidth+1||e.offsetHeight>290);
 return {toc:toc.length,clipped:clipped.length,pages:pages.length,heads:heads.length,bad:bad.filter(e=>!e.querySelector(".contents")).length,contents:bad.filter(e=>e.querySelector(".contents")).length,broken:broken.map(h=>h.innerText),last:document.body.innerText.replace(/[^a-z]/gi,'').includes('happysummerdays')};
 },print);
 const mark=page.locator(print?'.pagedjs_page:has(.chapter h1)':'section[id^=book-section]').first();
 if(print)await mark.screenshot({path:out+i+key+'.png'});
 else {await mark.evaluate(e=>e.scrollIntoView());await page.screenshot({path:out+i+key+'.png'})}
 }
 if(i%10===0)console.log(i,JSON.stringify(row));
 }
 await page.close()
}));
}finally{await browser.close();writeFileSync(out+'report.json',JSON.stringify(report.sort((a,b)=>a.i-b.i)))}
for(const key of ['print','ebook']){
 const tiles=await Promise.all(THEMES.map(async(t,i)=>({input:await sharp(out+i+key+'.png').resize(130,192,{fit:'contain',background:'#eee'}).png().toBuffer(),left:i%10*133,top:Math.floor(i/10)*195})));
 await sharp({create:{width:1330,height:1950,channels:3,background:'#999'}}).composite(tiles).jpeg({quality:90}).toFile(out+key+'.jpg')
}



