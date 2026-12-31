/* Offline copy (sw.js). Off on a local preview, so edits show at once. */
(() => {
    'use strict';
    if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
    let reloading = false, had = !!navigator.serviceWorker.controller; // the very first worker is not a new version
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloading) { reloading = true; location.reload(); } had = true; });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(registration => {
        // A new version is offered on the home screen (assets/update-note.js), never in the middle of a word; «تحديث» lets it take over.
        const offer = () => { if (registration.waiting && navigator.serviceWorker.controller) UpdateNote.offer(() => registration.waiting ? registration.waiting.postMessage('ACTIVATE') : location.reload()); };
        const follow = worker => worker?.addEventListener('statechange', () => { if (worker.state === 'installed') offer(); });
        // Pictures and voices are fetched quietly after the app opened; the therapist's tools page says how far it is.
        const fill = () => navigator.serviceWorker.ready.then(r => { if (navigator.onLine) r.active?.postMessage('FILL'); }); setTimeout(fill, 4000); addEventListener('online', fill);
        navigator.serviceWorker.addEventListener('message', event => { const { offline, of } = event.data || {}, note = document.getElementById('offline'); if (note && of) note.textContent = offline >= of ? L('التطبيق كله محفوظ ويعمل بلا إنترنت.', 'The whole app is saved and works offline.') : L(`يُحفظ التطبيق للعمل بلا إنترنت: ${offline} من ${of}`, `Saving the app for use offline: ${offline} of ${of}`); });
        offer(); follow(registration.installing); registration.addEventListener('updatefound', () => follow(registration.installing));
        document.addEventListener('visibilitychange', () => { if (!document.hidden) registration.update().catch(() => {}); });
    }).catch(() => {});
})();
