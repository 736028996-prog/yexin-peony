/* 手势模型离线缓存：MediaPipe 的手势组件约 5.5 MB，GitHub Pages 对静态资源只缓存 600 秒。
   这里改成 cache-first，首次访问后模型存在本机，后续打开直接命中，不再重复下载。 */
const VERSION = 'hands-v1';
const CACHE = 'yexinai-' + VERSION;
const MATCHES = [/^\/hands\//, /^\/assets\/bloom-gesture-hd-/, /^\/assets\/bloom-video\.webp$/];

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name !== CACHE && name.startsWith('yexinai-')).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!MATCHES.some(pattern => pattern.test(url.pathname))) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(request, { ignoreVary: true });
    if (hit) return hit;
    const response = await fetch(request);
    // 只存完整成功响应（200，非 partial）
    if (response.ok && response.status === 200) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  })());
});
