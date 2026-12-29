#!/usr/bin/env python3
from pathlib import Path
import hashlib
import json
import shutil

root = Path(__file__).resolve().parent.parent
for entry in ('play.html', 'battle.html'):
  shutil.copyfile(root / 'index.html', root / entry)

files = ['battle.html', 'index.html', 'play.html', 'bell.css', 'bell.webmanifest']
for folder in ('art', 'js'):
  base = root / folder
  if base.exists():
    files += sorted(
      p.relative_to(root).as_posix()
      for p in base.rglob('*')
      if p.is_file() and not p.name.startswith('.')
    )

digest = hashlib.sha256()
for name in files:
  digest.update(name.encode())
  digest.update((root / name).read_bytes())
tag = digest.hexdigest()[:14]

listing = ',\n  '.join(json.dumps('./' + name) for name in files)
sw = f'''const name = 'bellvale:' + self.registration.scope + ':{tag}';
const files = [
  {listing}
];

// Install the playable game first. A missing film must not block an update.
const movies = files.filter(path => path.endsWith('.mp4'));
const core = files.filter(path => !path.endsWith('.mp4'));
self.addEventListener('install', event => {{
  event.waitUntil(caches.open(name).then(async cache => {{
    await cache.addAll(core.map(path => new Request(path, {{cache: 'reload'}})));
    // Revalidate complete files already downloaded by the active player.
    await Promise.allSettled(movies.map(path =>
      cache.add(new Request(path, {{cache: 'no-cache'}}))
    ));
    await self.skipWaiting();
  }}));
}});

self.addEventListener('activate', event => {{
  const own = 'bellvale:' + self.registration.scope + ':';
  const old = 'astral-dragon-' + self.registration.scope + '-';
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== name && (key.startsWith(own) || key.startsWith(old)))
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
}});

self.addEventListener('fetch', event => {{
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  event.respondWith(
    caches.open(name).then(cache =>
      cache.match(url.origin + url.pathname === self.registration.scope ? './index.html' : event.request, {{ignoreSearch: true}}).then(hit => hit || fetch(event.request))
    )
  );
}});
'''
(root / 'sw.js').write_text(sw, encoding='utf-8')
print('cache', tag, len(files), 'files')
