/* The app's language: Arabic, or English. First script of the page; nothing else decides it.
 * The app's own texts are written in both languages: L('عربي', 'English'). Files shared with the other apps stay Arabic and are
 * translated on the page by lang-en.js. The choice stays on this device; ?lang=en or ?lang=ar in a link sets it too.
 * READY is written by the installer of the course: English is offered only when all its recordings and pictures are in the app. */
(root => {
    'use strict';
    const KEY = 'arabicsounds-lang-v1', doc = root.document, READY = false, offered = READY || /^(localhost|127\.)/.test(root.location.hostname);
    let lang = 'ar';
    try {
        const asked = new URLSearchParams(root.location.search).get('lang'); if (asked === 'ar' || asked === 'en') root.localStorage.setItem(KEY, asked);
        if (offered && root.localStorage.getItem(KEY) === 'en') lang = 'en';
    } catch { /* no storage: Arabic */ }
    const set = next => { try { root.localStorage.setItem(KEY, next); } catch { return; } root.location.replace(root.location.pathname); };
    root.L = (ar, en) => lang === 'en' ? en : ar; root.AppLang = { lang, offered, set, t: s => s, mirror() { } };
    if (lang === 'en') { doc.documentElement.lang = 'en'; doc.documentElement.dir = 'ltr'; doc.write('<script src="assets/lang-en-data.js"><\/script><script src="assets/lang-en.js"><\/script>'); }
    function button() { const b = doc.createElement('button'), to = lang === 'en' ? 'ar' : 'en'; b.type = 'button'; b.className = 'lang-switch'; b.lang = to; b.dir = to === 'en' ? 'ltr' : 'rtl'; b.dataset.noT = ''; b.textContent = to === 'en' ? 'English' : 'العربية'; b.onclick = () => set(to); return b; }
    root.AppLang.button = button; if (!offered) return;
    // The first screen (speech-entry.js) is built later, and again after a wrong number.
    doc.addEventListener('DOMContentLoaded', () => { const place = () => { const entry = doc.querySelector('dialog.speech-entry'); if (entry && !entry.querySelector('.lang-switch')) entry.append(button()); }; place(); new MutationObserver(place).observe(doc.body, { childList: true, subtree: true }); });
})(globalThis);
