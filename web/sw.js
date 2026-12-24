/* Service Worker der installierten Web-App.
   Netzwerk zuerst: eine neue Version der Webseite kommt beim nächsten Start von selbst an.
   Ohne Internet (oder wenn es länger als 4 s dauert) startet das Spiel aus dem Zwischenspeicher. */
const CACHE='bg-holz-v1',PAGE='./index.html';
const ASSETS=[PAGE,'./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
const FONTS=['fonts.googleapis.com','fonts.gstatic.com'];

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})));
  await self.skipWaiting();
})()));

/* Andere Spiele liegen auf derselben Domain: nur die eigenen alten Speicher löschen. */
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('bg-holz-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));

async function networkFirst(e,key){
  const c=await caches.open(CACHE);
  const net=fetch(key,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r;});
  e.waitUntil(net.catch(()=>{}));
  const hit=await c.match(key);
  if(!hit)return net;
  const slow=new Promise(res=>setTimeout(res,4000,hit));
  return Promise.race([net.then(r=>r.ok?r:hit,()=>hit),slow]);
}
async function fonts(e){
  const c=await caches.open(CACHE),hit=await c.match(e.request);
  const net=fetch(e.request).then(async r=>{if(r.ok||r.type==='opaque')await c.put(e.request,r.clone());return r;});
  if(!hit)return net;
  e.waitUntil(net.catch(()=>{}));
  return hit;
}

self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(FONTS.includes(u.hostname)){e.respondWith(fonts(e));return;}
  if(u.origin!==location.origin)return;
  const rel=u.pathname.slice(new URL(self.registration.scope).pathname.length);
  if(r.mode==='navigate'){if(rel===''||rel==='index.html')e.respondWith(networkFirst(e,PAGE));return;}
  if(ASSETS.includes('./'+rel))e.respondWith(networkFirst(e,'./'+rel));
});
