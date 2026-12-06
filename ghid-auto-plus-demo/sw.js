const CACHE='ghid-auto-plus-mvp-3';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./checklist-auto.html','./confidentialitate.html','./termeni.html'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ghid-auto-plus-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin) return;
  e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(resp=>{
    if(resp.ok) caches.open(CACHE).then(c=>c.put(e.request,resp.clone()));
    return resp;
  }).catch(()=>{
    const isAppShell=url.pathname.endsWith('/ghid-auto-plus-demo/')||url.pathname.endsWith('/ghid-auto-plus-demo/index.html');
    return isAppShell?caches.match('./index.html'):Response.error();
  })));
});
