import {execFile} from 'node:child_process';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {promisify} from 'node:util';
import type {NextRequest} from 'next/server';

export const runtime='nodejs';
let running=false;
export async function POST(request:NextRequest){
 const origin=request.headers.get('origin');
 const host=request.headers.get('host');
 const jar=process.env.BOOKSANE_EPUBCHECK;
 const java=process.env.BOOKSANE_JAVA||'java';
 if(!host||!/^((127\.0\.0\.1)|localhost)(:\d+)?$/.test(host)||origin!=='http://'+host||process.env.NODE_ENV!=='development'||!jar||!existsSync(jar))
   return Response.json({status:'unavailable'},{status:503});
 const size=Number(request.headers.get('content-length'));
 if(request.headers.get('content-type')!=='application/epub+zip'||!Number.isSafeInteger(size)||size<=0||size>32*1024*1024)return new Response(null,{status:413});
 if(running)return new Response(null,{status:429});
 running=true;
 let dir='';
 try{
   dir=await mkdtemp(path.join(tmpdir(),'booksane-'));
   const file=path.join(dir,'book.epub');
   await writeFile(file,new Uint8Array(await request.arrayBuffer()));
   const {stdout,stderr}=await promisify(execFile)(java,['-Xmx384m','-jar',jar,file],{timeout:45000,windowsHide:true,cwd:dir});
   const message=(stdout+' '+stderr).split(/\r?\n/).find(s=>/WARN\(/i.test(s));
   return Response.json(message?{status:'warning',message:message.replaceAll(file,'book.epub').slice(0,250)}:{status:'passed'});
 }catch(e){
   const err=e as {stdout?:string;stderr?:string};
   const message=[err.stdout,err.stderr].join('\n').split(/\r?\n/).find(s=>/ERROR\(|FATAL\(/i.test(s));
   return Response.json(message?{status:'failed',message:message.replaceAll(dir,'').slice(0,250)}:{status:'unavailable'});
 }finally{
   running=false;
   if(dir)await rm(dir,{recursive:true,force:true}).catch(()=>{});
 }
}
