export function route(req,env){
 const key=req.headers.get('X-Book-Room');
 if(!/^[a-f0-9]{64}$/.test(key||''))return new Response(null,{status:403});
 return env.ROOMS.get(env.ROOMS.idFromName(key)).fetch(req);
}
export class BookRoom {
 constructor(ctx){this.store=ctx.storage}
 async alarm(){await this.store.deleteAll()}
 async fetch(req){
  const headers={'Cache-Control':'private, no-store','Content-Type':'application/octet-stream'};
  const reply=(status,data=null)=>new Response(data,{status,headers});
  const match=req.headers.get('If-Match');
  if(req.method==='GET'){
   const item=await this.store.get('book');
   if(!item)return reply(404);
   headers.ETag=item.version;
   return reply(match===item.version?204:200,match===item.version?null:item.bytes);
  }
  if(req.method!=='PUT')return reply(405);
  if(!req.body||!req.headers.has('content-length')||Number(req.headers.get('content-length'))>1800000)return reply(413);
  const bytes=await req.arrayBuffer();
  if(bytes.byteLength>1800000||bytes.byteLength<29)return reply(413);
  const version=crypto.randomUUID();
  const ok=await this.store.transaction(async tx=>{
   const old=await tx.get('book');
   if(match!==(old?.version||'new'))return false;
   await tx.put('book',{version,bytes});
   await tx.setAlarm(Date.now()+30*86400000);
   return true;
  });
  if(!ok)return reply(409);
  headers.ETag=version;
  return reply(201);
 }
}
export default {fetch:route};
