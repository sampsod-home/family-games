/* Lets Kitty Quest open without internet. Tries the network first, so updates always show. */
const NAME='kitty-v14', FILES=['./','manifest.json','sprites.webp?v=9','scenery.webp?v=5','cave.webp','bg_f.webp','bg_s.webp','bg_m.webp','bg_d.webp','g_dirt.webp','g_snow.webp','g_basalt.webp','g_moss.webp','g_stone.webp','g_castle.webp','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kitty-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(NAME).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
