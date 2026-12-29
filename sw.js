// Hoiab äpi telefonis alles, et see avaneks ka ilma levita.
// Vastab kohe mälust ja uuendab taustal: uus versioon tuleb nähtavale järgmisel avamisel.
const MALU = 'discgolf-v1';
const FAILID = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(MALU).then(c => c.addAll(FAILID.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x.startsWith('discgolf-') && x !== MALU).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; // Google Sheetsi päringud lähevad otse
  e.respondWith((async () => {
    const c = await caches.open(MALU);
    const vana = await c.match(r, { ignoreSearch: true });
    const uus = fetch(r.url, { cache: 'no-cache' }).then(async v => { if (v.ok) await c.put(r.url.split('?')[0], v.clone()); return v; });
    if (!vana) return uus;
    e.waitUntil(uus.catch(() => {}));
    return vana;
  })());
});
