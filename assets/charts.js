/* The report's graphs. Each one is a list of simple shapes, drawn as SVG on the screen and on canvas in the PDF, so both
 * show exactly the same graph. Text keeps its size: the graph is laid out for the width it is given. */
(() => {
    'use strict';
    const INK = '#1f3f56', SOFT = '#516b7f', GRID = '#dbe7ef', GOAL = '#516b7f', BACK = '#e8f0f5', arabic = s => /[\u0600-\u06FF]/.test(s), L = window.L || (a => a), EN = window.AppLang?.lang === 'en';
    // English reads from the left: bars and names are drawn mirrored (dates always run from left to right).
    const flip = s => !EN ? s : { ...s, items: s.items.map(o => o.t === 'line' ? { ...o, x1: s.w - o.x1, x2: s.w - o.x2 } : o.t === 'rect' ? { ...o, x: s.w - o.x - o.w } : o.t === 'text' ? { ...o, x: s.w - o.x, align: { left: 'right', right: 'left', center: 'center' }[o.align] } : { ...o, x: s.w - o.x }) };
    const text = (x, y, s, o = {}) => ({ t: 'text', x, y, s: String(s), size: 14, weight: 600, c: SOFT, align: 'left', ...o }), line = (x1, y1, x2, y2, c, w = 1.5, dash) => ({ t: 'line', x1, y1, x2, y2, c, w, dash }), rect = (x, y, w, h, c, r = 0) => ({ t: 'rect', x, y, w, h, c, r }), dot = (x, y, r, c) => ({ t: 'dot', x, y, r, c });
    let pen; const width = (s, size, weight) => { pen ||= document.createElement('canvas').getContext('2d'); pen.font = `${weight} ${size}px "Baloo Bhaijaan 2",system-ui`; return pen.measureText(s).width; };
    // Colour keys, right to left, on as many rows as they need.
    function legend(items, list, W, y) { let x = W; for (const [name, color, dash] of list) { const w = width(name, 14, 600) + 30; if (x - w < 0 && x < W) { x = W; y += 26; } items.push(dash ? line(x - 18, y, x, y, color, 2.5, [6, 4]) : rect(x - 16, y - 8, 16, 16, color, 5), text(x - 24, y, name, { align: 'right', c: INK })); x -= w + 14; } return y + 18; }

    /** One line per series over the dates. values: number or null. goal: a dashed line. */
    function lines(W, { series, dates, max = 100, unit = '%', goal = null, step = 20, goalName = L('هدف 80%', 'Goal 80%'), height = 190, keys = true }) {
        const items = [], L = 46, many = series.length > 1, R = many ? 66 : keys ? 26 : 58, TOP = 24, H = height, n = dates.length, x = i => n < 2 ? (L + W - R) / 2 : L + 12 + i * (W - L - R - 24) / (n - 1), y = v => TOP + H - v / max * H;
        for (let v = 0; v <= max; v += step) if (v !== goal) items.push(line(L, y(v), W - R, y(v), GRID), text(L - 8, y(v), v + unit, { align: 'right', size: 13 }));
        if (goal != null) items.push(line(L, y(goal), W - R, y(goal), GOAL, 2, [7, 6]), text(L - 8, y(goal), goal + unit, { align: 'right', size: 13, weight: 800, c: INK }));
        const every = Math.max(1, Math.ceil(n * 58 / (W - L - R))); dates.forEach((d, i) => { if ((n - 1 - i) % every === 0) items.push(text(x(i), TOP + H + 20, d, { align: 'center', size: 13 })); });
        const last = []; for (const s of series) { const pts = s.values.map((v, i) => v == null ? null : [x(i), y(v), v]).filter(Boolean); if (!pts.length) continue; items.push({ t: 'poly', pts, c: s.color, w: 3 }, ...pts.map(p => dot(p[0], p[1], 5, s.color))); last.push([pts.at(-1), s]); }
        // The newest value: above the point of a single line; for several lines beside the graph, each with its colour, never on top of each other.
        last.sort((a, b) => a[0][1] - b[0][1]); if (!keys) for (const [p] of last) items.push(text(p[0] + 12, p[1], p[2] + unit, { size: 15, weight: 800, c: INK }));
        else if (!many) for (const [p] of last) items.push(text(p[0], p[1] - 17 < 9 ? p[1] + 19 : p[1] - 17, p[2] + unit, { align: 'center', size: 14, weight: 800, c: INK }));
        else { const at = []; for (const [p] of last) at.push(Math.max(p[1], (at.at(-1) ?? -99) + 20)); const over = Math.max(0, (at.at(-1) ?? 0) - (TOP + H)); last.forEach(([p, s], i) => items.push(dot(W - R + 14, at[i] - over, 5, s.color), text(W - R + 24, at[i] - over, p[2] + unit, { size: 14, weight: 800, c: INK }))); }
        const h = !keys ? TOP + H + 34 : legend(items, [...series.map(s => [`${s.name}${s.values.some(v => v != null) ? `: ${s.values.filter(v => v != null).at(-1)}${unit}` : ''}`, s.color]), ...(goal != null ? [[goalName, GOAL, true]] : [])], W, TOP + H + 52); return { w: W, h, items };
    }
    /** One bar per row, right to left: value now, the time before under it, a dashed goal and the chance mark. */
    function bars(W, { rows, goal = null, color = '#0b6fae', before = '#a9c6da', names = [L('الآن', 'Now'), L('قبل', 'Before')], chance = L('نسبة التخمين', 'By chance') }) {
        const items = [], label = Math.min(176, Math.max(...rows.map(r => width(r.name, 15, 600))) + 14), note = Math.max(52, ...rows.map(r => width(r.note || '', 13, 600) + 10)), A = W - label, B = note, span = A - B, x = v => A - v / 100 * span, prev = rows.some(r => r.prev != null), STEP = prev ? 46 : 38; let y = 8;
        for (const r of rows) {
            items.push(text(W, y + 11, r.name, { align: 'right', size: 15, c: INK }), rect(B, y, span, 20, BACK, 6)); if (r.value) items.push(rect(x(r.value), y, A - x(r.value), 20, color, 6)); if (r.prev != null) items.push(rect(x(Math.max(1, r.prev)), y + 23, A - x(Math.max(1, r.prev)), 8, before, 4));
            if (r.chance) items.push(line(x(r.chance), y - 3, x(r.chance), y + 23, '#c23a6c', 2.5)); items.push(text(B - 8, y + 11, r.note ?? r.value + '%', { align: 'right', size: 13, weight: 800, c: INK })); y += STEP;
        }
        if (goal != null) items.push(line(x(goal), 0, x(goal), y - 8, GOAL, 2, [6, 5]));
        const h = legend(items, [[names[0], color], ...(prev ? [[names[1], before]] : []), ...(goal != null ? [[L(`هدف ${goal}%`, `Goal ${goal}%`), GOAL, true]] : []), ...(rows.some(r => r.chance) ? [[chance, '#c23a6c']] : [])], W, y + 14); return flip({ w: W, h, items });
    }
    /** Several small graphs beside each other, the first where the reading starts. cells: [{ name, scene: width => scene }] */
    function grid(W, cells) {
        const cols = W > 560 ? 2 : 1, gap = 30, w = (W - gap * (cols - 1)) / cols, items = []; let y = 0;
        for (let i = 0; i < cells.length; i += cols) {
            const row = cells.slice(i, i + cols).map(c => ({ ...c, s: c.scene(w) }));
            row.forEach((c, k) => { const dx = EN ? k * (w + gap) : W - w - k * (w + gap), dy = y + 34; items.push(text(EN ? dx : dx + w, y + 12, c.name, { align: EN ? 'left' : 'right', size: 16, weight: 800, c: INK }), ...c.s.items.map(o => o.t === 'line' ? { ...o, x1: o.x1 + dx, x2: o.x2 + dx, y1: o.y1 + dy, y2: o.y2 + dy } : o.t === 'poly' ? { ...o, pts: o.pts.map(p => [p[0] + dx, p[1] + dy, p[2]]) } : { ...o, x: o.x + dx, y: o.y + dy })); });
            y += 34 + Math.max(...row.map(c => c.s.h)) + 16;
        }
        return { w: W, h: y - 16, items };
    }
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), n = v => Math.round(v * 10) / 10;
    function svg(scene) {
        const draw = { line: o => `<line x1="${n(o.x1)}" y1="${n(o.y1)}" x2="${n(o.x2)}" y2="${n(o.y2)}" stroke="${o.c}" stroke-width="${o.w}"${o.dash ? ` stroke-dasharray="${o.dash.join(' ')}"` : ''}/>`, rect: o => `<rect x="${n(o.x)}" y="${n(o.y)}" width="${n(Math.max(0, o.w))}" height="${n(o.h)}" rx="${n(Math.min(o.r, Math.max(0, o.w) / 2))}" fill="${o.c}"/>`,
            poly: o => `<polyline points="${o.pts.map(p => n(p[0]) + ',' + n(p[1])).join(' ')}" fill="none" stroke="${o.c}" stroke-width="${o.w}" stroke-linejoin="round" stroke-linecap="round"/>`, dot: o => `<circle cx="${n(o.x)}" cy="${n(o.y)}" r="${o.r}" fill="${o.c}" stroke="#fff" stroke-width="2"/>`,
            text: o => { const rtl = arabic(o.s), a = o.align === 'center' ? 'middle' : (o.align === 'right') === rtl ? 'start' : 'end'; return `<text x="${n(o.x)}" y="${n(o.y + o.size * .36)}" font-size="${o.size}" font-weight="${o.weight}" fill="${o.c}" text-anchor="${a}" direction="${rtl ? 'rtl' : 'ltr'}">${esc(o.s)}</text>`; } };
        return `<svg class="graph" viewBox="0 0 ${n(scene.w)} ${n(scene.h)}" width="${n(scene.w)}" height="${n(scene.h)}" aria-hidden="true">${scene.items.map(o => draw[o.t](o)).join('')}</svg>`;
    }
    function paint(c, scene, ox, oy, k) {
        c.save(); c.translate(ox, oy); c.scale(k, k);
        for (const o of scene.items) {
            c.setLineDash(o.dash || []); c.strokeStyle = c.fillStyle = o.c; c.lineWidth = o.w || 1; c.lineJoin = c.lineCap = o.t === 'poly' ? 'round' : 'butt'; c.beginPath();
            if (o.t === 'line') { c.moveTo(o.x1, o.y1); c.lineTo(o.x2, o.y2); c.stroke(); } else if (o.t === 'rect') { c.roundRect(o.x, o.y, Math.max(0, o.w), o.h, Math.min(o.r, Math.max(0, o.w) / 2)); c.fill(); } else if (o.t === 'poly') { o.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
            else if (o.t === 'dot') { c.arc(o.x, o.y, o.r, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); } else { c.font = `${o.weight} ${o.size}px "Baloo Bhaijaan 2",system-ui`; c.textAlign = o.align; c.direction = arabic(o.s) ? 'rtl' : 'ltr'; c.textBaseline = 'alphabetic'; c.fillText(o.s, o.x, o.y + o.size * .36); }
        }
        c.restore();
    }
    window.Charts = { lines, bars, grid, svg, paint, width };
})();
