// This game moved to the Vault. Clear the old offline copy and step aside.
self.oninstall=()=>self.skipWaiting();
self.onactivate=e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('vg-breakwater-')&&k.includes('/hustler-1-0-the-breakwater/')&&!k.includes('game-vault'))await caches.delete(k);await self.registration.unregister();for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url)})());
