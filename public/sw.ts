/// <reference lib="webworker" />

// Properly type the service worker global scope
const sw = self as unknown as ServiceWorkerGlobalScope

const CACHE_NAME = 'rubix-docs-v1'
const STATIC_CACHE_URLS = [
    '/',
    '/manifest.json',
    '/favicon.ico',
]

// Install event - cache static resources
sw.addEventListener('install', (event) => {
    console.log('[Service Worker] Installing...')
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[Service Worker] Caching static resources')
            return cache.addAll(STATIC_CACHE_URLS)
        })
    )
    sw.skipWaiting()
})

// Activate event - clean up old caches
sw.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activating...')
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('[Service Worker] Deleting old cache:', cacheName)
                        return caches.delete(cacheName)
                    }
                })
            )
        })
    )
    sw.clients.claim()
})

// Fetch event - Network First strategy
sw.addEventListener('fetch', (event) => {
    // Skip cross-origin requests
    if (!event.request.url.startsWith(sw.location.origin)) {
        return
    }

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // Clone the response before caching
                const responseToCache = response.clone()

                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseToCache)
                })

                return response
            })
            .catch(() => {
                // If network fails, try to serve from cache
                return caches.match(event.request).then((cachedResponse) => {
                    if (cachedResponse) {
                        return cachedResponse
                    }

                    // If not in cache, return a basic offline page
                    return new Response('Offline - Content not available', {
                        status: 503,
                        statusText: 'Service Unavailable',
                        headers: new Headers({
                            'Content-Type': 'text/plain',
                        }),
                    })
                })
            })
    )
})

    // Wrap in IIFE to avoid ES Module compilation
    ; (function () {
        // Service worker code is already executed above
    })()
