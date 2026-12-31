/* Lets Bounty Drop open without internet. Tries the network first, so updates always show. */
const NAME='moonpenny-v7',FILES=['./','manifest.json','game.js','pile.js','three.js','rapier.js','desert.jpg','side-blue.jpg','side-red.jpg','burst.jpg','guard.webp','helm.webp','icon-180.png','icon-192.png','icon-512.png',...Array.from({length:9},(_,i)=>`c${i}.jpg`)];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('moonpenny-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(NAME).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
