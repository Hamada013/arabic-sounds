/* English for the files shared with the other apps (loaded only in English, by lang.js, before everything else).
 * Every Arabic text they write is replaced from the dictionary (lang-en-data.js) before it is painted. «§» in a dictionary line
 * stands for the changing part, which is translated by itself. AppLang.mirror(ctx, width) turns a PDF page left to right. */
(root => {
    'use strict';
    const D = root.EN_DATA, ARABIC = /[\u0600-\u06FF]/;

    // ---- dictionary ----
    const flat = s => s.replace(/\s+/g, ' ').trim(), exact = new Map(D.ui.map(([a, e]) => [flat(a), e])), cache = new Map();
    const patterns = D.patterns.map(([a, e]) => ({ size: a.replace(/§/g, '').length, out: e.split('§'), re: new RegExp('^' + flat(a).split('§').map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.*?)') + '$', 's') })).sort((a, b) => b.size - a.size);
    function translate(s, deep = 0) {
        if (exact.has(s)) return exact.get(s);
        if (deep > 4) return s;
        for (const p of patterns) { const m = p.re.exec(s); if (m) return p.out.map((part, i) => part + (i < p.out.length - 1 ? t(m[i + 1] ?? '', deep + 1) : '')).join(''); }
        for (const mark of ['، ', ' → ', ' · ', ' - ']) if (s.includes(mark)) return s.split(mark).map(part => t(part, deep + 1)).join(mark === '، ' ? ', ' : mark);
        return s;
    }
    const DIGITS = /[٠-٩]/g, latin = s => s.replace(DIGITS, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٪/g, '%');
    function t(s, deep = 0) {
        s = String(s ?? ''); if (!ARABIC.test(s)) return s;
        let out = cache.get(s); if (out === undefined) { const core = flat(s); out = latin(translate(core, deep)); out = out === core ? s : s.match(/^\s*/)[0] + out + s.match(/\s*$/)[0]; if (!deep) cache.set(s, out); }
        return out;
    }

    // ---- the page ----
    const ATTRS = ['aria-label', 'title', 'placeholder', 'alt', 'aria-valuetext'], SKIP = 'script,style,textarea,[data-no-t]';
    function attrs(el) {
        for (const a of ATTRS) { const v = el.getAttribute(a); if (v && ARABIC.test(v)) { const e = t(v); if (e !== v) el.setAttribute(a, e); } }
        if (el.getAttribute('dir') === 'rtl' && !('noT' in el.dataset || el.lang === 'ar')) el.setAttribute('dir', 'ltr');
    }
    const words = node => { if (ARABIC.test(node.data) && !node.parentElement?.closest(SKIP)) { const e = t(node.data); if (e !== node.data) node.data = e; } };
    function sweep(node) {
        if (node.nodeType === 3) return words(node);
        if (node.nodeType !== 1) return;
        attrs(node); const walk = document.createTreeWalker(node, 5); while (walk.nextNode()) { const n = walk.currentNode; n.nodeType === 3 ? words(n) : attrs(n); }
    }
    new MutationObserver(list => { for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach(sweep); else if (m.type === 'attributes') attrs(m.target); else words(m.target); } })
        .observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS, 'dir'] });

    // ---- dates and numbers ----
    const loc = l => typeof l === 'string' && l.startsWith('ar') ? 'en-GB' : l;
    for (const [proto, name] of [[Date.prototype, 'toLocaleDateString'], [Date.prototype, 'toLocaleTimeString'], [Date.prototype, 'toLocaleString'], [Number.prototype, 'toLocaleString']]) { const old = proto[name]; proto[name] = function (l, o) { return old.call(this, loc(l), o); }; }
    const Format = Intl.DateTimeFormat; Intl.DateTimeFormat = new Proxy(Format, { construct: (F, [l, o]) => new F(loc(l), o), apply: (F, _, [l, o]) => F(loc(l), o) });

    /** Draws a canvas page from left to right: same page, mirrored, with its text the right way round and in English. */
    function mirror(c, W, flip = true) { // flip false: only the words change (charts that already run from left to right)
        const X = (x, w = 0) => flip ? W - x - w : x;
        if (c.mirrored) return; c.mirrored = true;
        const own = {}; for (const n of ['fillText', 'strokeText', 'fillRect', 'strokeRect', 'clearRect', 'roundRect', 'rect', 'moveTo', 'lineTo', 'arc', 'drawImage', 'measureText']) own[n] = c[n].bind(c);
        const side = { left: 'right', right: 'left', start: 'left', end: 'right', center: 'center' };
        for (const n of ['fillText', 'strokeText']) c[n] = (s, x, y, ...rest) => { const a = c.textAlign, d = c.direction; s = t(s); if (flip) c.textAlign = side[a]; c.direction = ARABIC.test(s) ? 'rtl' : 'ltr'; own[n](s, X(x), y, ...rest); c.textAlign = a; c.direction = d; };
        c.measureText = s => own.measureText(t(s));
        for (const n of ['fillRect', 'strokeRect', 'clearRect', 'roundRect', 'rect']) c[n] = (x, y, w, h, ...rest) => own[n](X(x, w), y, w, h, ...rest);
        for (const n of ['moveTo', 'lineTo']) c[n] = (x, y) => own[n](X(x), y);
        c.arc = (x, y, r, a, b, ccw) => flip ? own.arc(W - x, y, r, Math.PI - a, Math.PI - b, !ccw) : own.arc(x, y, r, a, b, ccw);
        c.drawImage = (img, x, y, w, h) => own.drawImage(img, X(x, w), y, w, h);
    }
    Object.assign(root.AppLang, { t, mirror });
})(globalThis);
