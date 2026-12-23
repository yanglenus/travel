'use strict';
// Only the static shell of this GitHub Pages app. No user data, API, maps or query strings are cached.
const PREFIX='travel-companion-shell-', CACHE=PREFIX+'v5.0.0';
const ROOT=new URL('./',self.registration.scope).href, INDEX=new URL('index.html',ROOT).href;
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const res=await fetch(INDEX,{cache:'reload',credentials:'same-origin'});
    if(!res.ok||!String(res.headers.get('content-type')||'').includes('text/html'))throw Error('離線頁面無法儲存');
    await (await caches.open(CACHE)).put(INDEX,res);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());
});
self.addEventListener('fetch',event=>{
  const u=new URL(event.request.url);
  if(event.request.method!=='GET'||event.request.mode!=='navigate'||u.origin!==new URL(ROOT).origin||![new URL(ROOT).pathname,new URL(INDEX).pathname].includes(u.pathname))return;
  // URLs with a shared invitation are not stored. Offline fallback serves static application shell only.
  event.respondWith((async()=>{
    try {const res=await fetch(event.request);if(res.ok&&String(res.headers.get('content-type')||'').includes('text/html')&&!u.search){await (await caches.open(CACHE)).put(INDEX,res.clone());}return res;}
    catch(e){const cached=await (await caches.open(CACHE)).match(INDEX);if(cached)return cached;throw e;}
  })());
});
