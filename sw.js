const files=["battle.html", "index.html", "play.html", "bell.css", "bell.webmanifest", "art/bay.webp", "art/bell.png", "art/combat.webp", "art/flare.webp", "art/folk.webp", "art/grove.webp", "art/items.webp", "art/lumi.webp", "art/oath.webp", "art/palace.webp", "art/portrait.webp", "art/village.webp", "js/audio.js", "js/bell.js", "js/combat.js", "js/engine.js", "js/fishing.js", "js/story.js", "js/vfx.js", "js/view.js", "js/world.js"]
const tag="bf5f7f7f597973"

const scope=self.registration.scope,prefix='bellvale:'+scope+':',name=prefix+tag
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.addAll(files.map(p=>new Request('./'+p,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==name&&(k.startsWith(prefix)||k.startsWith('astral-dragon-'+scope+'-')))await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(scope))return
 const p=e.request.url.slice(scope.length).split('?')[0]||'index.html'
 if(files.includes(p))e.respondWith((async()=>{
 const cache=await caches.open(name)
 return await cache.match('./'+p)||fetch(e.request)
 })())
})
