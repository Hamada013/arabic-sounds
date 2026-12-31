/* «نسخة جديدة»: a small card at the top when a newer version of this page is ready; one tap updates (2026-12-26).
 * One file, identical copies wherever it is used, no style sheet. Two ways to notice a new version:
 *
 *   <script defer src="assets/update-note.js"></script>
 *       Pages that always load from the web (the boards): their own files are compared with the web's, on coming back to
 *       the page and every ten minutes. Only a real change in a file counts, not every publishing of the site.
 *   <script defer src="assets/update-note.js" data-worker data-home="body[data-view=home]"></script>
 *       Apps with an offline worker that takes over by itself: the card shows when the new worker is in charge.
 *
 * data-home: the card waits until this selector matches, so it never lands in the middle of a game; it waits for open windows too.
 * UpdateNote.offer(accept): any app can show the card itself; accept() runs instead of a plain reload. */
((root) => {
    'use strict';
    const doc = root.document, me = doc.currentScript, home = me?.dataset.home || '', EVERY = 6e5, SOON = 6e4;
    const words = () => (doc.documentElement.lang || 'ar').startsWith('en') ? ['A new version is ready', 'Update', 'Later'] : ['نسخة جديدة جاهزة', 'تحديث', 'لاحقاً'];
    let box, timer = 0, later = 0, wanted = null;
    // An open window covers the page: the card waits for it, or goes inside the start screen (the only window that may stay).
    const start = () => doc.querySelector('dialog.speech-entry[open]'), ready = () => (!home || !!doc.querySelector(home)) && [...doc.querySelectorAll('dialog[open]')].every(d => d === start());
    function show(accept) {
        if (box?.isConnected || Date.now() < later) return; const [title, go, no] = words();
        box = doc.createElement('div'); box.setAttribute('role', 'region'); box.setAttribute('aria-label', title);
        box.innerHTML = `<style>.un-card{position:fixed;z-index:2147483000;inset:calc(env(safe-area-inset-top,0px) + 12px) 12px auto;width:fit-content;max-width:min(440px,calc(100vw - 24px));margin-inline:auto;display:flex;align-items:center;gap:8px;padding:8px 18px 8px 8px;padding-inline:20px 8px;border-radius:20px;background:#17323c;color:#fff;font:700 16px/1.5 Cairo,"Geeza Pro","Segoe UI",system-ui,sans-serif;letter-spacing:normal;box-shadow:0 12px 34px #0f2a3a4d}
            .un-card p{margin:0;flex:1;min-width:0}.un-card button{flex:none;min-height:46px;border:0;border-radius:14px;font:inherit;cursor:pointer;touch-action:manipulation}.un-go{padding:0 20px;background:#fff;color:#17323c}.un-no{width:46px;padding:0;background:none;color:#fff}.un-no svg{display:block;width:22px;height:22px;margin:auto}.un-card button:focus-visible{outline:3px solid #7fc4d3;outline-offset:2px}.un-go:disabled{opacity:.6}
            @media (prefers-reduced-motion:no-preference){.un-card{animation:un-in .34s cubic-bezier(.22,1,.36,1)}@keyframes un-in{from{opacity:0;transform:translateY(-24px)}}}@media print{.un-card{display:none}}</style>
            <div class="un-card"><p role="status"></p><button type="button" class="un-go">${go}</button><button type="button" class="un-no" aria-label="${no}" title="${no}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`;
        (start() || doc.body).append(box); setTimeout(() => { box.querySelector('p').textContent = title; }, 60);
        box.querySelector('.un-go').onclick = event => { event.currentTarget.disabled = true; if (accept) accept(); else root.location.reload(); };
        box.querySelector('.un-no').onclick = () => { box.remove(); later = Date.now() + 36e5; };
    }
    function offer(accept) {
        wanted = { accept }; const look = () => { if (wanted && !box?.isConnected && ready()) show(wanted.accept); };
        look(); clearInterval(timer); timer = setInterval(look, 1500);
    }
    root.UpdateNote = { offer };
    if (!me || me.dataset.manual !== undefined || !/^https?:$/.test(root.location.protocol)) return;
    if (me.dataset.worker !== undefined) {
        const workers = root.navigator.serviceWorker; if (!workers) return; let had = !!workers.controller; // the very first worker is not a new version
        workers.addEventListener('controllerchange', () => { if (had) offer(); had = true; });
        doc.addEventListener('visibilitychange', () => { if (!doc.hidden) workers.getRegistration().then(r => r?.update()).catch(() => {}); });
        return;
    }
    const mine = () => [root.location.origin + root.location.pathname, ...[...doc.querySelectorAll('script[src],link[rel=stylesheet][href]')].map(el => el.src || el.href)].filter((url, i, all) => url.startsWith(root.location.origin) && all.indexOf(url) === i);
    const hash = text => { let h = 5381; for (let i = 0; i < text.length; i++) h = (h * 33 ^ text.charCodeAt(i)) >>> 0; return h + ':' + text.length; };
    const text = async (url, cache) => { const r = await fetch(url, { cache }); if (!r.ok) throw Error(r.status); return hash(await r.text()); };
    const stamp = async url => { const r = await fetch(url, { method: 'HEAD', cache: 'no-store' }); return r.ok ? r.headers.get('etag') || r.headers.get('last-modified') || '' : ''; };
    let old = null, last = Date.now(), found = false;
    async function begin() { const list = {}; await Promise.all(mine().map(async url => { try { list[url] = { text: await text(url, 'force-cache'), stamp: await stamp(url) }; } catch { /* not reachable: not watched */ } })); old = list; }
    async function check() {
        if (!old || found || doc.hidden || !root.navigator.onLine || Date.now() - last < SOON) return; last = Date.now();
        for (const [url, was] of Object.entries(old)) try {
            const now = await stamp(url); if (now && now === was.stamp) continue;
            if (await text(url, 'no-store') !== was.text) { found = true; offer(); return; } was.stamp = now;
        } catch { return; /* no connection: the next check */ }
    }
    root.UpdateNote.check = () => { last = 0; return check(); };
    const soon = () => setTimeout(() => begin().catch(() => {}), 2500);
    if (doc.readyState === 'complete') soon(); else root.addEventListener('load', soon);
    doc.addEventListener('visibilitychange', check); root.addEventListener('online', check); setInterval(check, EVERY);
})(globalThis);
