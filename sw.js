// TicketTrack service worker: dosyaları önbellekte tutar, internetsiz açılışı sağlar.
// Yeni sürüm yayınlarken CACHE sonundaki sayıyı artır: telefon "Yeni sürüm hazır" der.
const PRE = "tickettrack-", CACHE = PRE + "v2";
const SHELL = ["./", "index.html", "erdo-ui.css", "film.css", "erdo-ui.js", "icons.js", "app.js", "films.json", "manifest.webmanifest",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
  ...["kagit", "baski", "zemin", "damga", "nokta", "nokta-ak", "yan", "bulut", "bulut-ak", "sprey", "sprey-ak"].map(t => `tex/${t}.webp`)];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); });
self.addEventListener("activate", e => { // yalnızca kendi eski önbelleğini sil: aynı adresteki diğer Track uygulamalarına dokunma
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", e => { if (e.data === "skip") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  // Önce ağ, internet yoksa önbellek
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const c2 = r.clone(); caches.open(CACHE).then(c => c.put(e.request, c2)); } return r; })
    .catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }))));
});
