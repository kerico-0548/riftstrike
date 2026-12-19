// Cache only this game's public assets, never a user profile or URL fragment.
const key='riftstrike-static-v1';
const files=['./','index.html','lobby.webp','canyon.webp','port.webp','mark.svg','icon-192.png','icon-512.png',
'manifest.webmanifest','style.css','rubik.woff2','audio.js','arsenal.js','cpu.js','renderer.js','game.js','menu.js',
'canyon.js','port.js','sim.js','soldier.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const item of await caches.keys())if(item.startsWith('riftstrike-static-')&&item!==key)await caches.delete(item);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const href=e.request.url.split(/[?#]/)[0];
 if(e.request.method!=='GET'||!files.some(f=>new URL(f,self.registration.scope).href===href))return;
 e.respondWith((async()=>{
   const cache=await caches.open(key);
   try{
     const response=await fetch(e.request);
     if(response.ok)await cache.put(href,response.clone());
     return response;
   }catch{return (await cache.match(href))||Response.error()}
 })());
});
