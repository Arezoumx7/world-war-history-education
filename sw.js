/**
 * ============================================================================
 * JEJAK PERANG: DETEKTIF SUMBER WW2 - Service Worker
 * Progressive Web App (PWA) Implementation
 * Zero-dependency caching for offline access
 * ============================================================================
 */

const CACHE_NAME = 'jejak-perang-v1';
const CACHE_VERSION = 'v1.3.0';
const FULL_CACHE_NAME = `${CACHE_NAME}-${CACHE_VERSION}`;

// Assets to cache for offline functionality
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/assets/css/style.css',
  '/assets/css/map-improvements.css',
  '/assets/js/data.js',
  '/assets/js/audio.js',
  '/assets/js/app.js',
  '/assets/js/timeline-3d.js',
  '/assets/js/timeline-animation.js',
  '/assets/js/ar-module.js',
  '/assets/js/voice-narration.js',
  '/assets/js/timeline-comparison.js',
  '/assets/js/gamification.js',
  '/assets/js/collaborative-mode.js',
  '/assets/js/progress-dashboard.js',
  // Foto arsip domain publik untuk peristiwa timeline
  '/assets/images/events/e1-1.webp',
  '/assets/images/events/e1-2.webp',
  '/assets/images/events/e1-3.webp',
  '/assets/images/events/e1-4.webp',
  '/assets/images/events/e1-5.webp',
  '/assets/images/events/e2-1.webp',
  '/assets/images/events/e2-2.webp',
  '/assets/images/events/e2-3.webp',
  '/assets/images/events/e2-4.webp',
  '/assets/images/events/e2-5.webp',
  '/assets/images/events/e3-1.webp',
  '/assets/images/events/e3-2.webp',
  '/assets/images/events/e3-3.webp',
  '/assets/images/events/e3-4.webp',
  '/assets/images/events/e3-5.webp',
  '/assets/images/events/e4-1.webp',
  '/assets/images/events/e4-2.webp',
  '/assets/images/events/e4-3.webp',
  '/assets/images/events/e4-4.webp',
  '/assets/images/events/e4-5.webp',
  '/assets/images/events/e5-1.webp',
  '/assets/images/events/e5-2.webp',
  '/assets/images/events/e5-3.webp',
  '/assets/images/events/e5-4.webp',
  '/assets/images/events/e5-5.webp',
  // Foto arsip domain publik untuk kuis
  '/assets/images/quiz/q1.webp',
  '/assets/images/quiz/q2.webp',
  '/assets/images/quiz/q3.webp',
  '/assets/images/quiz/q4.webp',
  '/assets/images/quiz/q5.webp',
  '/assets/images/quiz/q6.webp',
  '/assets/images/quiz/q7.webp',
  '/assets/images/quiz/q8.webp',
  '/assets/images/quiz/q9.webp',
  '/assets/images/quiz/q10.webp',
  // Icons for PWA
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/assets/icons/maskable-512.png'
];

// External CDN resources to cache
const EXTERNAL_ASSETS = [
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,900;1,400;1,700&display=swap'
];

// Install event - cache assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(FULL_CACHE_NAME)
      .then((cache) => {
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => {
        // Pre-cache external assets
        return caches.open(FULL_CACHE_NAME).then((cache) => {
          return Promise.all(
            EXTERNAL_ASSETS.map((url) => {
              return fetch(url).then((response) => {
                if (response.ok) {
                  return cache.put(url, response.clone());
                }
              }).catch(() => {}); // Ignore network errors for external URLs
            })
          );
        });
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName.startsWith(CACHE_NAME) && cacheName !== FULL_CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache or network
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Handle HTML navigation requests
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // If we got a response, update the cache
          if (response && response.status === 200 && response.type === 'basic') {
            const responseToCache = response.clone();
            caches.open(FULL_CACHE_NAME)
              .then((cache) => cache.put(request, responseToCache));
          }
          return response;
        })
        .catch(() => {
          // Serve from cache if offline
          return caches.match(request)
            .then((cachedResponse) => {
              if (cachedResponse) return cachedResponse;
              // Fallback to index.html for SPA routing
              return caches.match('/index.html');
            });
        })
    );
    return;
  }

  // Handle external CDN resources (Leaflet, Google Fonts)
  if (EXTERNAL_ASSETS.some(assetUrl => request.url.includes(assetUrl) || request.url.startsWith('https://unpkg.com/leaflet') || request.url.startsWith('https://fonts.googleapis.com'))) {
    event.respondWith(
      caches.match(request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          return fetch(request).then((response) => {
            if (response && response.status === 200) {
              const responseToCache = response.clone();
              caches.open(FULL_CACHE_NAME)
                .then((cache) => cache.put(request, responseToCache));
            }
            return response;
          }).catch(() => cachedResponse || fetch(request));
        })
    );
    return;
  }

  // Handle other requests (CSS, JS, images)
  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        // Return cached response if available
        if (cachedResponse) {
          return cachedResponse;
        }
        // Otherwise fetch from network
        return fetch(request).then((response) => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const responseToCache = response.clone();
          caches.open(FULL_CACHE_NAME)
            .then((cache) => cache.put(request, responseToCache));
          return response;
        }).catch(() => {
          // Network fallback - return cached version
          return caches.match(request);
        });
      })
  );
});

// Handle messages from clients
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'CACHE_UPDATE') {
    caches.open(FULL_CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS_TO_CACHE));
  }
});