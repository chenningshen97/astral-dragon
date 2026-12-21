const name = 'bellvale:' + self.registration.scope + ':1747bf2e0182e9';
const files = [
  "./battle.html",
  "./index.html",
  "./play.html",
  "./bell.css",
  "./bell.webmanifest",
  "./art/astral.webp",
  "./art/awaken.webp",
  "./art/bay.webp",
  "./art/bell.png",
  "./art/bg_evolve.webp",
  "./art/bg_hero.webp",
  "./art/blades.webp",
  "./art/boss_mirror.webp",
  "./art/cleave.webp",
  "./art/combat.webp",
  "./art/combo_icons.webp",
  "./art/duanye.mp4",
  "./art/eq_body.webp",
  "./art/eq_boots.webp",
  "./art/eq_head.webp",
  "./art/eq_necklace.webp",
  "./art/eq_ring.webp",
  "./art/eq_soul.webp",
  "./art/eq_weapon.webp",
  "./art/eq_wings.webp",
  "./art/flare.webp",
  "./art/folk.webp",
  "./art/follow.webp",
  "./art/grove.webp",
  "./art/icon_avatar.webp",
  "./art/icon_breath.webp",
  "./art/icon_combo.webp",
  "./art/icon_fly.webp",
  "./art/icon_frost.webp",
  "./art/icon_guard.webp",
  "./art/icon_pierce.webp",
  "./art/impacts.wav",
  "./art/impacts.webp",
  "./art/items.webp",
  "./art/lumi.webp",
  "./art/lumi_aura_stage3.webp",
  "./art/lumi_aura_stage4.webp",
  "./art/lumi_aura_stage5.webp",
  "./art/lumi_dragon.webp",
  "./art/lumi_face3.webp",
  "./art/lumi_face4.webp",
  "./art/lumi_face5.webp",
  "./art/lumi_stage2.webp",
  "./art/lumi_stage3.webp",
  "./art/lumi_stage4.webp",
  "./art/lumi_stage5.webp",
  "./art/magic_circle.webp",
  "./art/mat_moonscale.webp",
  "./art/mat_soulcore.webp",
  "./art/mat_starlight.webp",
  "./art/oath.webp",
  "./art/palace.webp",
  "./art/portrait.webp",
  "./art/talent_dragon.webp",
  "./art/talent_guard.webp",
  "./art/talent_sword.webp",
  "./art/thrust.webp",
  "./art/village.webp",
  "./js/assets150.js",
  "./js/audio.js",
  "./js/awakening.js",
  "./js/bell.js",
  "./js/bounty.js",
  "./js/combat.js",
  "./js/companions.js",
  "./js/dragon.js",
  "./js/engine.js",
  "./js/fishing.js",
  "./js/gear.js",
  "./js/impact.js",
  "./js/input.js",
  "./js/motion.js",
  "./js/nightfall.js",
  "./js/nightfallFilm.js",
  "./js/perf.js",
  "./js/rig.js",
  "./js/settings.js",
  "./js/soundscape.js",
  "./js/starDragon.js",
  "./js/story.js",
  "./js/swordMotion.js",
  "./js/talents.js",
  "./js/ui150.js",
  "./js/vfx.js",
  "./js/view.js",
  "./js/wings.js",
  "./js/world.js"
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(name).then(cache => cache.addAll(files.map(path => new Request(path, {
      // Revalidate a clip already downloaded by the page instead of downloading it twice.
      cache: path.endsWith('.mp4') ? 'no-cache' : 'reload'
    })))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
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
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  event.respondWith(
    caches.open(name).then(cache =>
      cache.match(url.href === self.registration.scope ? './index.html' : event.request, {ignoreSearch: true}).then(hit => hit || fetch(event.request))
    )
  );
});
