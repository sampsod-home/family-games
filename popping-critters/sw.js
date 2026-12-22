/* Lets Popping Critters open without internet. Tries the network first, so updates always show. */
const NAME='popping-critters-v3', FILES=['./','manifest.json','icon-180.png','icon-192.png','icon-512.png','a0.webp','a1.webp','p0.webp','p1.webp','b0.jpg','b1.jpg','k0.jpg','k1.jpg','n.jpg','d.jpg','m.jpg','z0.webp','o0.webp','peerjs.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('popping-critters-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(NAME).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
