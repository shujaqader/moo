/* Network first, saved copy as the fallback: online she always gets the newest page;
   in a dead spot the page, fonts, icons and photos still open. Videos always come from the network. */
const VERSION = "hunt-46984df400";
const SHELL = ["./", "fonts/bricolage-grotesque-744f1255.woff2", "fonts/dm-mono-61f4626a.woff2", "fonts/dm-mono-fa92f840.woff2", "fonts/fonts.css", "fonts/instrument-sans-11aa495c.woff2", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "manifest.webmanifest", "media/cast-cow-big.webp", "media/cast-cow.webp", "media/cast-girl-big.webp", "media/cast-girl.webp", "media/cast-mashal-big.webp", "media/cast-mashal.webp", "media/cast-shuja-big.webp", "media/cast-shuja.webp", "media/cinema-ticket.png", "media/pottery.jpg", "media/spot-1.jpg", "media/spot-2.jpg", "media/spot-3.jpg", "media/test-clip.jpg", "media/video-1.jpg", "media/video-2.jpg", "media/video-3.jpg", "media/video-4.jpg", "media/video-5.jpg", "media/video-6.jpg", "media/video-7.jpg"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin || req.headers.has("range") || /\.(mp4|mov|m4v|webm)$/i.test(url.pathname)) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const net = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
    net.catch(() => {});
    try {
      const first = await Promise.race([net, new Promise((done) => setTimeout(done, 4000, null))]);
      if (first) return first;
    } catch (err) { /* offline: fall through to the saved copy */ }
    const saved = (await cache.match(req, { ignoreSearch: req.mode === "navigate" })) || (req.mode === "navigate" ? await cache.match("./") : undefined);
    return saved || net;
  })());
});
