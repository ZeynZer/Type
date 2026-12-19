const cacheName='type-game-v1'
const root=self.registration.scope
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(['./','index.html','app.js','style.css','manifest.webmanifest','icon.png','small.png'])))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('type-game-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(root))return
 e.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
}
