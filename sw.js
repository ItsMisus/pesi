// Tiene una copia dell'app sul telefono. Quando c'è rete la aggiorna: la versione nuova appare all'apertura dopo.
const CACHE="pesi-v1";
const FILES=["./","index.html","styles.css","data.js","store.js","app.js","backup.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png",
  "barlow-latin-500-normal.woff2","barlow-latin-600-normal.woff2","barlow-condensed-latin-500-normal.woff2","barlow-condensed-latin-600-normal.woff2","barlow-condensed-latin-700-normal.woff2"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("pesi-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE), hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  })());
});
