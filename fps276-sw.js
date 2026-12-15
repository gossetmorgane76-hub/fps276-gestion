
const VERSION = 'FPS276-V8.3';

self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);

    if (
        event.request.mode === 'navigate' &&
        url.origin === self.location.origin &&
        url.pathname.startsWith(
            new URL(self.registration.scope).pathname
        )
    ) {
        event.respondWith(
            fetch(event.request, { cache: 'no-store' })
                .catch(() => new Response(
                    'FPS 276 : connexion Internet requise.',
                    {
                        headers: {
                            'Content-Type': 'text/plain; charset=utf-8'
                        }
                    }
                ))
        );
    }
});
