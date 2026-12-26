const id='vg-breakwater-dac8183233f9-'+self.registration.scope
self.oninstall=e=>e.waitUntil(caches.open(id).then(c=>c.addAll(['./index.html','./manifest.webmanifest','./icon.png'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{let url=new URL(e.request.url);if(url.origin!==self.location.origin||e.request.method!=='GET')return
 const key=url.pathname.endsWith('/')?'./index.html':e.request
 e.respondWith(caches.open(id).then(cache=>cache.match(key,{ignoreSearch:true})).then(r=>r||fetch(e.request)))}
