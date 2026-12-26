// Cache-first so the app always opens instantly, offline or on bad in-flight wifi.
// A new version is fetched in the background and used the next time the app is launched.
const C='etold-v13',ASSETS=['./','index.html','manifest.webmanifest','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(ASSETS.map(a=>c.add(a).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    const hit=(await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?(await c.match('index.html'))||(await c.match('./')):null);
    const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    return (await net)||new Response('Offline and not yet cached. Open once with a connection.',{status:503});
  })());
});
