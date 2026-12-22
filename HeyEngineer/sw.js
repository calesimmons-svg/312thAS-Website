// Hey Engineer offline cache. Bump V whenever the app changes so phones pick up the new files.
// Offline-first: whatever is cached is served immediately; the network is only used to refresh it in the background.
// The page can never go blank: if nothing is cached and the network is dead, a small "reload" page is shown instead.
var V='hey-engineer-v54';
var CORE=['./','index.html'];
var FILES=['manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png',
  'charts/A5-31-step-climb-mach077.jpg','charts/A5-32-step-climb-mach079.jpg','charts/A4-13-perf-ceiling-4eng.jpg','charts/A4-14-perf-ceiling-3eng.jpg','charts/A1-2-us-standard-atmosphere.jpg'];
function put(c,u){return fetch(u,{cache:'reload'}).then(function(r){if(!r||r.status!==200)throw 0;return c.put(u,r);});}
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){
    // core files must succeed (otherwise this install fails and the old working version stays in charge); the rest is best-effort
    return Promise.all(CORE.map(function(u){return put(c,u);})).then(function(){
      return Promise.all(FILES.map(function(u){return put(c,u).catch(function(){});}));
    });
  }).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.open(V).then(function(c){return c.match('index.html');}).then(function(ok){
    // only throw the old caches away once the new one really holds the app
    return ok?caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}):0;
  }).then(function(){return self.clients.claim();}));
});
var OFFLINE='<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><body style="background:#0b1220;color:#dbe7f3;font:16px system-ui;padding:30px"><h2>Hey Engineer</h2><p>Not cached yet and no signal. Open this page once with a connection, then it works offline.</p><button onclick="location.reload()" style="font-size:16px;padding:10px 16px">Try again</button>';
function fallbackPage(){return new Response(OFFLINE,{status:200,headers:{'Content-Type':'text/html;charset=utf-8'}});}
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  var nav=r.mode==='navigate';
  e.respondWith((async function(){
    var hit=await caches.match(r,{ignoreSearch:true});
    if(!hit&&nav)hit=(await caches.match('index.html'))||(await caches.match('./'));
    // refresh in the background (never blocks, never throws); a slow or dead network cannot hang the page
    var refresh=fetch(r).then(function(resp){
      if(resp&&resp.status===200){var cp=resp.clone();caches.open(V).then(function(c){return c.put(nav?'index.html':r,cp);}).catch(function(){});}
      return resp;
    }).catch(function(){return null;});
    if(hit){e.waitUntil(refresh);return hit;}
    var timeout=new Promise(function(res){setTimeout(function(){res(null);},8000);});
    var resp=await Promise.race([refresh,timeout]);
    if(resp&&resp.status===200)return resp;
    return nav?fallbackPage():new Response('',{status:504});
  })());
});
