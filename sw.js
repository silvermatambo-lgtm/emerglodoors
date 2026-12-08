/* Ultra Max 7 Pro Premium — change CACHE_VERSION when deploying a new client version.
   Same-origin static assets are cached; enquiries and external sites are NOT cached. */
const CACHE_VERSION = 'ultramax7pro-emergi-doors-v3';
const APP_CACHE = `${CACHE_VERSION}-static`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;
const ASSETS = [
  './', './index.html', './about.html', './services.html', './gallery.html',
  './faq.html', './testimonials.html', './contact.html', './offline.html',
  './styles.css', './premium.css', './homepage-visuals.css', './site-config.js', './script.js',
  './premium.js', './chatbot.js', './pwa.js', './manifest.webmanifest',
  './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable.png',
  './assets/icon-180.png', './assets/client-logo.webp',
  './assets/charcoal-door.webp',
  './assets/brown-door.webp',
  './assets/sectional-interior.webp',
  './assets/reinforced-door.webp',
  './assets/garage-door-interior.webp',
  './assets/door-in-motion.webp',
  './assets/glazed-door.webp',
  './assets/roller-installation.webp',
  './assets/roller-door.webp',
  './assets/garage-motor.webp',
  './assets/broken-spring.webp',
  './assets/spring-assembly.webp',
  './assets/track-detail.webp',
  './assets/service-garage-doors.webp',
  './assets/service-industrial-roller-doors.webp',
  './assets/service-gate-motors.webp',
  './assets/service-garage-motors.webp',
  './assets/service-door-repairs.webp',
  './assets/service-building-maintenance.webp'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(APP_CACHE).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('ultramax7pro-') && ![APP_CACHE,PAGE_CACHE].includes(k)).map(k=>caches.delete(k)))),
    self.clients.claim()
  ]));
});
self.addEventListener('message', event => { if (event.data?.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(request.mode==='navigate') {
    event.respondWith(fetch(request).then(response => {
      if(response.ok && response.type==='basic') {
        const copy=response.clone();event.waitUntil(caches.open(PAGE_CACHE).then(cache=>cache.put(request,copy)));
      }
      return response;
    }).catch(async()=> (await caches.match(request)) || (await caches.match('./offline.html'))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response=>{
    if(response.ok && response.type==='basic' && !url.pathname.endsWith('sw.js')) {
      const copy=response.clone();event.waitUntil(caches.open(APP_CACHE).then(cache=>cache.put(request,copy)));
    }
    return response;
  })));
});
