/* Offline copy. The app's own files (shell) come in one piece with every version. Pictures and voices are kept apart, each
 * under its own fingerprint: a new version fetches only the ones that changed, a few at a time, while the app is in use. */
importScripts('./release.js');
const R = self.SOUNDS_RELEASE, SHELL = 'sounds-shell-' + R.version, MEDIA = 'sounds-media-1', at = file => new URL(file, self.registration.scope).href, print = new Map(R.media.map(([file, hash]) => [at(file), at(file) + '?v=' + hash]));
self.addEventListener('install', event => event.waitUntil(caches.open(SHELL).then(cache => cache.addAll(R.shell.map(file => new Request(file, { cache: 'reload' }))))));
self.addEventListener('activate', event => event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('sounds-shell-') && key !== SHELL || key.startsWith('arabic-sounds:')) await caches.delete(key); // the second: the app before 2027
    const media = await caches.open(MEDIA), wanted = new Set(print.values()); for (const request of await media.keys()) if (!wanted.has(request.url)) await media.delete(request);
    await self.clients.claim();
})()));
let filling = null;
async function fill() {
    const media = await caches.open(MEDIA), have = new Set((await media.keys()).map(r => r.url)), rest = [...print].filter(([, key]) => !have.has(key)), all = print.size; let done = all - rest.length;
    const tell = async () => { for (const client of await self.clients.matchAll({ includeUncontrolled: true })) client.postMessage({ offline: done, of: all }); }; await tell();
    const one = async () => { for (let next; (next = rest.shift());) { try { const answer = await fetch(next[0], { cache: 'no-cache' }); if (answer.ok) { await media.put(next[1], answer); if (++done % 20 === 0) await tell(); } } catch { rest.length = 0; /* no connection: the next start goes on from here */ } } };
    await Promise.all(Array.from({ length: 6 }, one)); await tell();
}
self.addEventListener('message', event => { if (event.data === 'ACTIVATE' || event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting(); /* the second comes from a page of the old app that is still open */ if (event.data === 'FILL') event.waitUntil(filling ||= fill().finally(() => { filling = null; })); });
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url); if (event.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
    event.respondWith((async () => {
        const page = event.request.mode === 'navigate' && (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')), file = url.origin + url.pathname, key = print.get(file); let hit = await (await caches.open(SHELL)).match(page ? at('index.html') : event.request, { ignoreSearch: true });
        if (!hit && key) { const media = await caches.open(MEDIA); hit = await media.match(key); if (!hit) { const answer = await fetch(file); if (answer.status !== 200) return answer; await media.put(key, answer.clone()).catch(() => {}); hit = answer; } }
        if (!hit) return fetch(event.request);
        // Safari plays a recording only when a range request gets a 206 answer.
        const range = /bytes=(\d+)-(\d*)/.exec(event.request.headers.get('range') || ''); if (!range) return hit;
        const body = await hit.arrayBuffer(), from = Number(range[1]), to = range[2] ? Math.min(Number(range[2]), body.byteLength - 1) : body.byteLength - 1;
        return new Response(body.slice(from, to + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${from}-${to}/${body.byteLength}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes' } });
    })());
});
