// Offline support: keeps a copy of the app so the scorer can open it with no signal.
// Same-site files: network first (so updates arrive), saved copy when offline.
// Firebase SDK and fonts: saved copy first (they never change for a given version).
const CACHE="tbl-v1";
const SHELL=["./","index.html","league.js","report.js","sound.js","overlay.html","assets/favicon.svg","assets/bitdev-logo-light.svg","assets/bitdev-logo-dark.svg","assets/sandline-logo-light.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=="GET")return;
 const cdn=u.host==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/")||u.host==="fonts.googleapis.com"||u.host==="fonts.gstatic.com";
 if(cdn){e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res})));return}
 if(u.origin!==location.origin)return; // Firestore / Auth traffic handles itself
 e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(hit=>hit||caches.match("index.html"))));
});
