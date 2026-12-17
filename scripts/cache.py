from pathlib import Path
import hashlib,json
root=Path(__file__).resolve().parent.parent
(root/'play.html').write_bytes((root/'index.html').read_bytes())
(root/'battle.html').write_bytes((root/'index.html').read_bytes())
paths=['battle.html','index.html','play.html','bell.css','bell.webmanifest']+sorted(str(p.relative_to(root)) for d in ('art','js') for p in (root/d).glob('*') if p.is_file())
digest=hashlib.sha256(b''.join((root/p).read_bytes() for p in paths)).hexdigest()[:14]
(root/'sw.js').write_text('const files='+json.dumps(paths)+'\nconst tag="'+digest+'"\n'+"""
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
""")
print('Bellvale',digest,len(paths),'files')
