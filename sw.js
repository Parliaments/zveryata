const CACHE='zveryata-3';
const FILES=['./','manifest.webmanifest','icons/180.png','icons/192.png','icons/512.png','icons/maskable.png'];
const FONTS=['https://fonts.googleapis.com','https://fonts.gstatic.com'];

self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('zveryata-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));

/* Отдаёт файл из кэша и обновляет его копию из сети. */
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!FONTS.includes(u.origin)))return;
  const key=e.request.mode==='navigate'?'./':e.request;
  const fresh=(e.request.mode==='navigate'?fetch(u.href,{cache:'no-cache'}):fetch(e.request)).then(async r=>{if(r.ok||r.type==='opaque')await (await caches.open(CACHE)).put(key,r.clone());return r});
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.match(key).then(hit=>hit||fresh))});
