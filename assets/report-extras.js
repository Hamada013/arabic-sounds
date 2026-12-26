/* Report extras (2026-12-01, same as كلمة): goals achieved, a day-by-day chart of comprehension and expression
 * (80% goal line) and the day log with who ran each day (session.by: therapist / parents).
 *   ReportExtras.sections({ sessions, names, goals, progress, domains }) → [section, …]
 *   domains (optional): { key: { label, color } } — the skills each app measures (default: comprehension, expression).
 *   Identical copies in every app that uses it. */
((root) => {
    'use strict';
    const DEFAULT = { receptive: { label: 'الفهم', color: '#0ea5e9' }, expressive: { label: 'التعبير', color: '#f97316' } };
    const pct = s => s.total ? Math.round(s.correct / s.total * 100) : null;
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const dmy = d => new Date(d).toLocaleDateString('en-GB');
    function days(sessions) {
        const map = new Map();
        for (const session of sessions || []) {
            const when = new Date(session.date || session.started); if (isNaN(when)) continue;
            const key = `${when.getFullYear()}-${String(when.getMonth() + 1).padStart(2, '0')}-${String(when.getDate()).padStart(2, '0')}`;
            const day = map.get(key) || { date: key, games: new Set(), by: new Set(), score: {}, items: new Set() };
            day.games.add(session.source); if (session.by) day.by.add(session.by);
            for (const record of session.records || []) {
                day.items.add(record.key); const domain = record.domain || session.domain;
                if (session.kind === 'assessment' && !session.partial && domain && record.total > 0) { const sc = day.score[domain] ||= { correct: 0, total: 0 }; sc.correct += Math.min(record.total, Math.max(0, Number(record.correct) || 0)); sc.total += record.total; }
            }
            map.set(key, day);
        }
        return [...map.values()].sort((a, b) => b.date.localeCompare(a.date));
    }
    function chart(list, D) {
        const keys = Object.keys(D), points = list.filter(d => keys.some(k => d.score[k]?.total)).slice(0, 14).reverse();
        if (points.length < 2) return '<p class="rx-note">يظهر الرسم بعد يومين من الاختبارات.</p>';
        const W = 320, H = 150, pad = 26, x = i => pad + i * (W - pad * 2) / (points.length - 1), y = v => H - 18 - v * (H - 36) / 100;
        const line = d => { const pts = points.map((day, i) => [x(i), day.score[d]?.total ? y(pct(day.score[d])) : null]).filter(p => p[1] != null); if (!pts.length) return '';
            return `<path class="rx-line" pathLength="1" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')}" stroke="${D[d].color}"/>${pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="#fff" stroke="${D[d].color}" stroke-width="3"/>`).join('')}`; };
        const grid = [0, 50, 100].map(v => `<line x1="${pad}" x2="${W - pad}" y1="${y(v)}" y2="${y(v)}"/><text x="${pad - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('') + `<line class="rx-goal" x1="${pad}" x2="${W - pad}" y1="${y(80)}" y2="${y(80)}"/>`;
        const labels = points.map((d, i) => i === 0 || i === points.length - 1 ? `<text x="${x(i)}" y="${H - 2}" text-anchor="middle">${d.date.slice(5).split('-').reverse().join('/')}</text>` : '').join('');
        return `<svg class="rx-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${keys.map(k => D[k].label).join(' و')} يوماً بيوم">${grid}${labels}${keys.map(line).join('')}</svg>
            <p class="rx-legend">${keys.map(k => `<span style="--c:${D[k].color}">${esc(D[k].label)}</span>`).join('')}<span class="rx-legend-goal">خط الهدف 80%</span></p>`;
    }
    function achieved(goals, progress) {
        if (!goals || !progress?.active?.()) return [];
        let est = {}; try { est = goals.estimate(progress.active()) || {}; } catch {}
        const saved = progress.intervention?.(), ids = new Set([...(saved?.goals || []).map(g => g.id), ...Object.keys(est)]), out = [];
        for (const id of ids) {
            const goal = saved?.goals?.find(g => g.id === id), short = goals.short(id); if (!short) continue;
            const when = goal?.achieved || est[id]?.achieved || (goal?.rating >= goals.ACHIEVED ? goal.history?.at(-1)?.date : null);
            if (when) out.push({ text: short.text, long: short.long.title, when });
        }
        return out.sort((a, b) => String(b.when).localeCompare(String(a.when)));
    }
    function section(title, html, cls) { const box = document.createElement('section'); box.className = `rx-section ${cls}`; box.innerHTML = `<h3>${title}</h3>${html}`; return box; }
    function sections({ sessions, names = {}, goals = null, progress = null, domains = DEFAULT, unit = ['جملة', 'جمل'] }) {
        const out = [], done = achieved(goals, progress), list = days(sessions), D = domains;
        if (done.length) out.push(section(`الأهداف المتحققة <b>${done.length}</b>`, `<ul class="rx-achieved">${done.map(g => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg><span>${esc(g.text)}<small>${esc(g.long)} · <bdi>${dmy(g.when)}</bdi></small></span></li>`).join('')}</ul>`, 'rx-goals'));
        out.push(section('التقدم يوماً بيوم', chart(list, D), 'rx-trend'));
        out.push(section('سجل الأيام', list.length ? `<ol class="rx-days">${list.slice(0, 30).map(d => `<li><time><bdi>${d.date.split('-').reverse().join('/')}</bdi></time>
            <span class="rx-day-games">${[...d.games].map(g => esc(names[g] || g)).join(' · ')}</span>
            <span class="rx-day-score">${Object.keys(D).filter(k => d.score[k]?.total).map(k => `<b style="color:${D[k].color}">${esc(D[k].label)} ${pct(d.score[k])}%</b>`).join('')}<em>${d.items.size} ${d.items.size === 1 ? unit[0] : unit[1]}</em></span>
            ${d.by.size ? `<span class="rx-day-by">${[...d.by].map(b => b === 'parents' ? 'الأهل' : 'المعالج').join(' + ')}</span>` : ''}</li>`).join('')}</ol>` : '<p class="rx-note">لا توجد أيام تدريب في هذه الفترة.</p>', 'rx-daylog'));
        return out;
    }
    root.ReportExtras = { sections, days };
})(globalThis);
