import app from './.open-next/worker.js';
export * from './.open-next/worker.js';
export {BookRoom} from './cloud.mjs';
import {route} from './cloud.mjs';
export default {...app,fetch(req,env,ctx){
 const url=new URL(req.url);
 if(url.hostname==='booksane.com' && ['GET','HEAD'].includes(req.method)){
  url.hostname='www.booksane.com';
  url.protocol='https:';
  return Response.redirect(url.href,301);
 }
 if(url.pathname==='/api/publish/pdf'){
  if(req.method==='GET')return Response.json({pdfx:false,localPrint:true});
  return Response.json({error:'Use Print or Save as PDF in the editor.'},{status:501});
 }
 return new URL(req.url).pathname==='/api/room'?route(req,env):fresh(app.fetch(req,env,ctx));
}};

// Next tells shared caches to keep a page and refresh it later. Browsers obey too: after an update they show the
// old copy first, which asks for code that no longer exists, and the page crashes. Make browsers check first.
async function fresh(pending){
 const res=await pending;
 if(!/s-maxage|stale-while-revalidate/.test(res.headers.get('cache-control')||''))return res;
 const headers=new Headers(res.headers);
 headers.set('cache-control','public, max-age=0, must-revalidate');
 return new Response(res.body,{status:res.status,statusText:res.statusText,headers});
}
