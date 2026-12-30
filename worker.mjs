import app from './.open-next/worker.js';
export * from './.open-next/worker.js';
export {BookRoom} from './cloud.mjs';
import {route} from './cloud.mjs';
export default {...app,fetch(req,env,ctx){
 if(new URL(req.url).pathname==='/api/publish/pdf'){
  if(req.method==='GET')return Response.json({pdfx:false,localPrint:true});
  return Response.json({error:'Use Print or Save as PDF in the editor.'},{status:501});
 }
 return new URL(req.url).pathname==='/api/room'?route(req,env):app.fetch(req,env,ctx);
}};
