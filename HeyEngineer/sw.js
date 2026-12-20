// Hey Engineer offline cache. Bump V whenever the app changes so phones pick up the new files.
var V='hey-engineer-v24';
var FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png',
  'charts/A5-31-step-climb-mach077.jpg','charts/A5-32-step-climb-mach079.jpg','charts/A4-13-perf-ceiling-4eng.jpg','charts/A4-14-perf-ceiling-3eng.jpg','charts/A1-2-us-standard-atmosphere.jpg'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(hit){
    var net=fetch(r).then(function(resp){if(resp&&resp.ok){var cp=resp.clone();caches.open(V).then(function(c){c.put(r,cp);});}return resp;}).catch(function(){return null;});
    if(hit)return hit;
    return net.then(function(resp){return resp||caches.match('index.html');});
  }));
});
