// たすけて！弁護士くん（記事の確認）アプリ：通知の受け取りと、画面の部品の保存（電波が弱いときのため）
const CACHE = 'bk-shell-v18'; // 2026-12-13 修正依頼・SNSの承認も続けて押しても1回（v1.8.8）
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './img/logo.png', './sns-draw.js?v=1.8.5'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 画面の部品は「まずネット、だめなら保存分」
// ネットから取るときは、iPhone に残った古い写し（GitHub Pages は10分残す）を使わず、毎回新しいかを確かめる（2026-12-07）
function fresh(req) {
  try {
    if (req.mode === 'navigate') return fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' });
    return fetch(new Request(req, { cache: 'no-cache' }));
  } catch (_) { return fetch(req); }
}
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fresh(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});

// 通知：文面は送り手（毎日夕方の記事づくり・毎週土曜の検索対策のクラウド）が暗号化して同封してくるので、受け取ったらすぐに出す
self.addEventListener('push', (e) => {
  let msg = null;
  try { if (e.data) msg = e.data.json(); } catch (_) {}
  if (!msg) msg = { title: 'たすけて！弁護士くん', body: '記事の確認をお願いします', count: 0 };
  const show = self.registration.showNotification(msg.title || 'たすけて！弁護士くん', {
    body: msg.body || '',
    icon: 'icon-192.png',
    tag: msg.tag || 'bk-review',
    data: { url: msg.url || './' }
  });
  let badge = Promise.resolve();
  try { if (msg.count && self.navigator.setAppBadge) badge = self.navigator.setAppBadge(msg.count).catch(() => {}); } catch (_) {}
  e.waitUntil(Promise.all([show, badge]));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) { c.navigate && c.navigate(url); return c.focus(); } }
    return self.clients.openWindow(url);
  })());
});
