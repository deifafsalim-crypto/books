/* يجعل المتجر تطبيقًا يفتح حتى مع ضعف الاتصال: البيانات من الشبكة أولًا، والصور من الذاكرة */
const C = 'store-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname) || u.pathname.endsWith('admin.html')) return;
  const key = u.origin + u.pathname, save = (r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then((x) => x.put(key, c))); } return r; };
  e.respondWith(/\/(images|fonts)\//.test(u.pathname) ? caches.match(key).then((h) => h || fetch(e.request).then(save)) : fetch(e.request).then(save).catch(() => caches.match(key).then((h) => h || Response.error())));
});
