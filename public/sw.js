const CACHE_NAME = 'apex-utility-static-v2';
const RUNTIME_CACHE_NAME = 'apex-utility-runtime-v2';

// Assets to cache immediately on SW install
const PRECACHE_ASSETS = [
  '/',
  '/index.html'
];

// Paths that should always bypass service worker caching (crawlers, AI docs & ads compliance)
const BYPASS_PATHS = ['/sitemap.xml', '/robots.txt', '/ads.txt', '/llms.txt', '/llms-full.txt'];

// Helper to check if a request can be cached by inspecting its URL and protocol
function isCacheable(request) {
  const url = new URL(request.url);
  return request.method === 'GET' && (url.protocol === 'http:' || url.protocol === 'https:');
}

// Helper to determine if the request is an API call
function isApiRequest(request) {
  const url = new URL(request.url);
  return url.pathname.startsWith('/api/');
}

function isBypassRequest(request) {
  const url = new URL(request.url);
  return BYPASS_PATHS.includes(url.pathname);
}

function isHtmlNavigation(request) {
  const acceptHeader = request.headers.get('accept') || '';
  return request.mode === 'navigate' || acceptHeader.includes('text/html');
}

// Install Event
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch(() => {});
    })
  );
});

// Activate Event - clean up obsolete caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((allCacheKeys) => {
      return Promise.all(
        allCacheKeys.map((key) => {
          if (key !== CACHE_NAME && key !== RUNTIME_CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event Interceptor
self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (!isCacheable(request) || isBypassRequest(request)) {
    return; // Pass through straight to network
  }

  // Handle server API request exceptions gracefully
  if (isApiRequest(request)) {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(
          JSON.stringify({
            error: 'You are currently offline or this endpoint is unavailable.',
            offline: true
          }),
          {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
          }
        );
      })
    );
    return;
  }

  // Network-First for HTML / navigation requests so bots and users never receive stale HTML
  if (isHtmlNavigation(request)) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, networkResponse.clone());
            });
          }
          return networkResponse;
        })
        .catch(() => {
          return caches.match(request).then((cached) => cached || caches.match('/index.html') || caches.match('/'));
        })
    );
    return;
  }

  // Stale-While-Revalidate for versioned static assets
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const networkFetch = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(RUNTIME_CACHE_NAME).then((cache) => {
              cache.put(request, networkResponse.clone());
            });
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || networkFetch;
    })
  );
});
