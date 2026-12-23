/* Lets Kitty Quest open without internet. Tries the network first, so updates always show. */
const NAME='kitty-v2b08',FILES=['./','manifest.json','k2_art.webp?v=8','k2_bg.webp?v=8','k2_ground.webp?v=8','k2_moss.webp?v=8','k2_cave.webp?v=8','k2_sky.webp?v=8','icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kitty-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(NAME).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
