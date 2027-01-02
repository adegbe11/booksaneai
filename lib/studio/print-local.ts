import {fitMargins} from './proof';
import {printHtml} from './publication';
import type {StudioProject} from './model';

export async function localPrint(book:StudioProject){
 const frame=document.createElement('iframe');
 frame.title='Print interior';
 frame.style.cssText='position:fixed;left:-200vw;top:0;width:1024px;height:900px;border:0';
 frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-modals');
 frame.srcdoc=printHtml(book);
 try{
  await new Promise<void>((resolve,reject)=>{
   function done(ok:boolean){
    clearTimeout(timer);
    window.removeEventListener('message',onMessage);
    if(ok)resolve();else reject(Error('Could not lay out the book for printing.'));
   }
   function onMessage(e:MessageEvent){
    if(e.source!==frame.contentWindow)return;
    if(e.data?.type==='booksane-layout'){
      const adjusted=fitMargins(book,e.data.pages);
      if(adjusted!==book){book=adjusted;frame.srcdoc=printHtml(book);return}
      done(e.data.pages>0);
    }
    if(e.data?.type==='booksane-layout-error')done(false);
   }
   const timer=setTimeout(()=>done(false),90000);
   window.addEventListener('message',onMessage);
   document.body.append(frame);
  });
  const win=frame.contentWindow!;
  await win.document.fonts.ready;
  win.addEventListener('afterprint',()=>frame.remove(),{once:true});
  win.print();
  setTimeout(()=>frame.remove(),300000);
 }catch(e){frame.remove();throw e}
}
