/* Lets Street Legends open without internet. Tries the network first, so updates always show. */
const NAME='street-legends-v6',FILES=['./','data.js?v=6','sim.js?v=6','fx.js?v=6','snd.js?v=6','game.js?v=6','train.js?v=6','peerjs.min.js','manifest.json','icon-180.png','art/racing.woff2','art/barlow600.woff2','art/barlow800.woff2','art/line9.jpg','art/bgm.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('street-legends-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.headers.has('range'))return;e.respondWith(fetch(e.request).then(r=>{if(r.status===200){const c=r.clone();caches.open(NAME).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
