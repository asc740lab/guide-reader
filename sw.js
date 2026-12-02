const CACHE='guide-reader-v1';
const CDN='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const LOCAL=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-512.png','maskable-512.png'];
const REMOTE=[CDN+'pdf.min.js',CDN+'pdf.worker.min.js','https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&display=swap'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(LOCAL);await Promise.all(REMOTE.map(u=>c.add(new Request(u,{mode:'cors'})).catch(()=>{})))}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(CACHE).then(k=>k.put('index.html',c));return x}).catch(()=>caches.match('index.html')));return}
  const remote=/^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  if(u.origin!==location.origin&&!remote)return;
  e.respondWith(caches.match(r,{ignoreSearch:!remote}).then(hit=>hit||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(CACHE).then(k=>k.put(r,c))}return x})));
});
