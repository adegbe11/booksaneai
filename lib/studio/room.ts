import {readProject,type StudioProject} from './model';
import {mergeComments} from './comments';
export function secret(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')}
export async function connect(token:string,endpoint='/api/room'){
 if(!/^[a-f0-9]{64}$/.test(token))throw Error('Invalid invitation.');
 const raw=Uint8Array.from(token.match(/../g)!,x=>parseInt(x,16));
 const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('');
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
 async function send(version:string,body?:Uint8Array<ArrayBuffer>){
  const r=await fetch(endpoint,{method:body?'PUT':'GET',body,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000),headers:{'X-Book-Room':id,'If-Match':version}});
  if(r.status===413)throw Error('This book exceeds the shared workspace limit of 1.8 MB.');
  if(r.status===404)throw Error('Room unavailable or expired.');
  if(r.status!==409&&(!r.ok||!r.headers.get('etag')))throw Error('Cloud unavailable. Check your connection.');
  return r;
 }
 return {
  async save(book:StudioProject,version:string){
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(readProject(book))));
   const bytes=new Uint8Array(12+data.byteLength);bytes.set(iv);bytes.set(new Uint8Array(data),12);
   const r=await send(version,bytes);
   return r.status===409?null:r.headers.get('etag')!;
  },
  async load(version='none'){
   const r=await send(version);
   if(r.status===204)return null;
   const bytes=new Uint8Array(await r.arrayBuffer());
   const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12));
   return {book:readProject(JSON.parse(new TextDecoder().decode(plain))),version:r.headers.get('etag')!};
  }
 };
}
export function mergeSections(base:StudioProject,mine:StudioProject,theirs:StudioProject){
 const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
 if(base.sections.length!==theirs.sections.length||base.sections.length!==mine.sections.length)return null;
 const sections=[];
 for(const [i,s] of base.sections.entries()){
  const a=mine.sections[i],b=theirs.sections[i];
  if(a.id!==s.id||b.id!==s.id)return null;
  if(!same(a,s)&&!same(b,s)&&!same(a,b))return null;
  sections.push(same(a,s)?b:a);
 }
 const comments=mergeComments(base.comments,mine.comments,theirs.comments);
 return {...theirs,sections,...(comments.length||theirs.comments?{comments}:{})};
}

