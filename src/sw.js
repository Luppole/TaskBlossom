// Keeps a copy of the app, so it opens without internet. The build fills in FILES and VERSION.
const CACHE = `taskblossom-${__VERSION__}`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(__FILES__))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith('taskblossom-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // Pages come from the network first, so a new version shows up right away.
  // The other files have their content in their name and never change. Some servers mark them
  // as different for each origin, which would hide the copy from scripts and fonts.
  event.respondWith(
    request.mode === 'navigate'
      ? fetch(request).catch(() => caches.match('/'))
      : caches.match(request, { ignoreVary: true }).then((found) => found ?? fetch(request)),
  );
});
