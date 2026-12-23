import type { Plugin } from 'vite';

/**
 * Adds sw.js to the build: it keeps the app's files on the phone, so the app opens without a network (BB-001).
 * The records are not its concern; they live in IndexedDB.
 */
export function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const files = Object.keys(bundle);
        if (!files.includes('index.html')) this.error('index.html is missing from the offline files');
        // A new name for every build, so phones notice each release.
        const cache = `${PREFIX}${Date.now()}`;
        this.emitFile({ type: 'asset', fileName: 'sw.js', source: serviceWorker(cache, files) });
      },
    },
  };
}

// Other sites under the same github.io address share the cache storage, so only touch our own.
const PREFIX = 'baby-anvy-';

const serviceWorker = (cache: string, files: string[]) => `
const CACHE = ${JSON.stringify(cache)};
const FILES = ${JSON.stringify(files)};

self.addEventListener('install', (event) => {
  // All files or none: a half-finished download never replaces a working version.
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(
    names.filter((name) => name.startsWith(${JSON.stringify(PREFIX)}) && name !== CACHE).map((name) => caches.delete(name)),
  )));
});

// Saved files first, so the app also opens fast on a weak network. A new release shows at the next start.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const key = request.mode === 'navigate' ? 'index.html' : request;
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(key, { ignoreVary: true }))
    .then((saved) => saved ?? fetch(request)));
});
`;
