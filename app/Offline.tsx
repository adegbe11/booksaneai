'use client';
import {useEffect,useState} from 'react';
export default function Offline(){
 const [msg,set]=useState(''),[busy,wait]=useState(false);
 useEffect(()=>{if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration('/').then(r=>{if(r?.active?.scriptURL.endsWith('/offline.js'))set('Offline reading and editing enabled on this device.')}).catch(()=>{})},[]);
 async function install(){
  if(!('serviceWorker' in navigator)){set('Use a browser with offline storage support over HTTPS.');return}
  wait(true);set('Downloading the editor and fonts…');
  try{
   const reg=await navigator.serviceWorker.register('/offline.js',{updateViaCache:'none'});
   const worker=reg.installing;
   if(worker)await new Promise<void>((resolve,reject)=>{
    const check=()=>{if(['activated','installed'].includes(worker.state))resolve();else if(worker.state==='redundant')reject()};
    worker.addEventListener('statechange',check);check()
   });
   await navigator.serviceWorker.ready;
   set('Ready. Open BookSane in this browser to write and export EPUBs offline.');
  }catch{set('Could not prepare offline mode. Check storage and retry on the published site.')}
  finally{wait(false)}
 }
 return <article><small>Offline studio</small><h2>Write anywhere.</h2><p>Save the editor and fonts in this browser. Shared rooms need an internet connection.</p>
 <button disabled={busy} onClick={install}>Enable offline editing ↓</button><p role="status">{msg}</p></article>
}
