const C='om-20',CDN=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];
const FILES=['./','index.html','manifest.webmanifest','icon-v3-180.png','icon-v3-192.png','icon-v3-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){ // réseau d'abord (avec délai), sinon cache ; le cache est mis à jour à chaque visite
    e.respondWith(new Promise(res=>{
      const t=setTimeout(()=>caches.match(r).then(m=>m&&res(m)),3500);
      fetch(r).then(n=>{clearTimeout(t);if(n&&n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(r,cp))}res(n)})
        .catch(()=>{clearTimeout(t);caches.match(r).then(m=>res(m||Response.error()))})}));
    return}
  if(CDN.includes(u.hostname)){ // bibliothèque de carte et police : cache d'abord, mis à jour en arrière-plan
    e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{
      const n=fetch(r).then(x=>{if(x&&(x.ok||x.type==='opaque'))c.put(r,x.clone());return x}).catch(()=>m);
      return m||n})))}
});
