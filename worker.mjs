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
 return new URL(req.url).pathname==='/api/room'?route(req,env):app.fetch(req,env,ctx);
}};
