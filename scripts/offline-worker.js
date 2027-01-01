const prefix='booksane-shell-',name=prefix+build;
const pages=['/','/editor','/format','/compare','/press','/production'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(name);
 await cache.addAll([...pages,...assets].map(u=>new Request(u,{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin)return;
 if(req.mode==='navigate'&&pages.includes(u.pathname)){
  event.respondWith(fetch(req).catch(async()=>await caches.match(u.pathname,{cacheName:name,ignoreVary:true})||Response.error()));
 }else if(assets.includes(u.pathname)){
  event.respondWith(caches.match(u.pathname,{cacheName:name,ignoreVary:true}).then(r=>r||fetch(req)));
 }
});
