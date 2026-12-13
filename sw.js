// Service worker لتطبيق التخييم: بيخلي الموقع ينزل كتطبيق، وبيشتغل حتى لو النت ضعيف.
// دايماً منجرّب النت أول (لحتى البيانات تكون آخر شي)، وإذا ما في نت منعرض آخر نسخة محفوظة.
const CACHE = 'camping-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // GitHub API وغيره: ما منلمسهم
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) {
        const copy = res.clone();
        // منحفظ النسخة بلا ?t=… لحتى نلاقيها وقت ما في نت
        caches.open(CACHE).then(c => c.put(url.origin + url.pathname, copy));
      }
      return res;
    }).catch(() => caches.match(url.origin + url.pathname).then(r => r || caches.match('./index.html')))
  );
});
