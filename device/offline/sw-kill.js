/* Emergency switch (make.py --kill): this worker removes itself and the stored console pages and files, so every phone goes
   back to plain loading from the website on its next launch. Saved music, settings and progress are NOT touched: they live in
   the page's own storage (localStorage, the 'mindspin' database), which this never opens. Build '@@BUILD@@' '@@CHANNEL@@' '@@MANIFEST@@' */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('ms-')) await caches.delete(n);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
})()));
