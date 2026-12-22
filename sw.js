// Cache only this game's public assets, never a user profile or URL fragment.
const key='riftstrike-static-v8';
const files=['./','index.html','tour.js','lobby.webp','canyon.webp','port.webp','mark.svg','icon-192.png','icon-512.png',
'manifest.webmanifest','style.css','rubik.woff2','audio.js','arsenal.js','cpu.js','zone-kit.js','zone.js','view8.js','renderer.js','game.js','menu.js',
'canyon.js','port.js','sim.js','objective.js','soldier.js','buy.css','buy.js','cases.css','cases.js','upgrade.css','upgrade.js','radio.js','newyork.webp','newyork.js','grenades.js','utility.css','utility.js','direct.js','party.js','party.css','duo.js','lan.js','relay.js','promo.css','promo.js','avatar.webp','collection.css','chernobyl.js','chernobyl.webp','goals.css','goals.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const item of await caches.keys())if(item.startsWith('riftstrike-static-')&&item!==key)await caches.delete(item);
 await self.clients.claim();
})()));
const sounds=["combo.mp3","defence.mp3","victory.mp3","disarm.mp3","rush.mp3","caucasus.mp3","aura.mp3","boom.mp3","tactical.mp3"];
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET' && !e.request.headers.has("range") && sounds.some(k=>new URL(k,self.registration.scope).href===e.request.url)){
    e.respondWith((async()=>{
      const cache=await caches.open(key),match=await cache.match(e.request);
      if(match)return match;
      const r=await fetch(e.request);
      if(r.status===200)await cache.put(e.request,r.clone()).catch(()=>{});
      return r;
    })());
    return;
 }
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
