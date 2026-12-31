/* The course, the goals and the road without a browser. node tests/model.cjs */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), A = path.join(__dirname, '../assets'), read = f => fs.readFileSync(`${A}/${f}`, 'utf8');
function app(lang, child) { // the files of the app in one language, with one child
    const saved = new Map([['arabicsounds-children-v1', JSON.stringify({ schema: 1, active: 'k', children: [{ id: 'k', name: 'x', level: 'easy', soundApps: { arabicsounds: {} }, ...child }] })]]), w = { AppLang: lang && { lang }, localStorage: { getItem: k => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) } }; w.window = w.globalThis = w;
    for (const f of ['course', 'store', 'intervention-goals', 'plan-auto', 'road']) if (lang || f === 'intervention-goals') new Function('globalThis', 'window', 'localStorage', 'module', read(f + '.js'))(w, w, w.localStorage, undefined); return w;
}
const ready = /READY = true/.test(read('lang.js')), ago = n => new Date(Date.now() - n * 864e5).toISOString();
for (const lang of ['ar', 'en']) {
    const w = app(lang), C = w.COURSES[lang], G = w.InterventionGoals; assert.equal(C.stations.length, 8);
    for (const [id, , , days] of G.ROWS.map(r => [r[0], 0, 0, r[lang === 'en' ? 4 : 3]])) assert.equal(C.days.filter(d => d.station === id).length, days, lang + id);
    const img = p => (lang === 'ar' || ready || !p.startsWith('en-')) && assert.ok(fs.existsSync(`${A}/img/${p}.webp`), 'no picture ' + p), snd = s => (lang === 'ar' || ready) && assert.ok(fs.existsSync(`${A}/snd/${lang}/${s}.m4a`), 'no recording ' + s);
    for (const f of Object.values(C.friends)) { img(f[1]); f[3].flat().forEach(snd); if (f[4]) snd(f[4]); assert.ok(f[3].length); } for (const x of Object.values(C.words)) { img(x[1]); x.slice(2).forEach(snd); }
    for (const d of C.days) { for (const w of [...(d.words || []), ...(d.right || []), ...(d.wrong || []).map(x => x[0])]) assert.ok(C.words[w], d.id + w); (d.wrong || []).forEach(x => snd(x[1])); if (d.words) assert.notEqual(C.words[d.words[0]][1], C.words[d.words[1]][1]); }
    // The road: a passed day opens the next one; a day tried on three days gives way to the next; a finished plan brings the next plan.
    const P = w.SoundProgress, R = w.SoundRoad, pre = lang === 'en' ? 'en-' : '', done = (day, n, ok) => P.saveSession({ id: day + n, date: ago(n), mode: 'road', by: 'therapist', ...(lang === 'en' ? { lang } : {}), day, done: true, records: Array.from({ length: 10 }, (_, i) => ({ s: day.replace(/-\d$/, ''), d: day, g: 'who', t: 'x', r: 'x', ok: i < ok ? 1 : 0, n: 2 })) });
    w.PlanAuto.run(); assert.deepEqual(P.intervention().goals.map(g => g.id), ['hear', 'vowel', 'far'].map(x => pre + x)); assert.equal(R.now().next, 'hear-1'); done('hear-1', 9, 9); assert.equal(R.now().next, 'hear-2'); for (const n of [8, 7, 6]) done('hear-2', n, 5); assert.equal(R.now().next, 'hear-2');
    done('hear-2', 5, 8); assert.equal(R.now().id, 'vowel'); for (const n of [4, 3, 2]) done('vowel-1', n, 4); assert.equal(R.now().next, 'vowel-2'); w.PlanAuto.run(); assert.ok(P.intervention().goals[0].achieved);
    for (const d of C.days.filter(d => ['vowel', 'far'].includes(d.station))) done(d.id, 1, 10); w.PlanAuto.run(); assert.ok(P.intervention().goals.some(g => g.id === pre + 'manner')); assert.equal(R.now().id, 'manner');
}
// Both languages of one child stay apart in the app and are both on the clinic board; the answers of the old app live on.
const child = { soundApps: { arabicsounds: { sessions: [{ id: 'o', date: ago(9), skill: 'ling-detection', kind: 'assessment', records: [1, 1, 1, 0].map(x => ({ target: 'م', correct: !!x, present: true })) }, { id: 'a', date: ago(2), mode: 'road', day: 'far-1', done: true, records: Array(5).fill({ s: 'far', ok: 1 }) }, { id: 'e', date: ago(1), lang: 'en', mode: 'road', day: 'far-1', done: true, records: Array(5).fill({ s: 'far', ok: 0 }) }], intervention: { goals: [{ id: 'S1.2', rating: 40 }, { id: 'S1.3', rating: null }] } } } };
const board = app(null).InterventionGoals, est = board.estimate(child); assert.deepEqual([est.hear.percent, est.far.percent, est['en-far'].percent], [75, 100, 0]); assert.deepEqual(board.migrate(child.soundApps.arabicsounds.intervention.goals).goals.map(g => g.id), ['manner']); assert.ok(board.short('en-judge') && board.short('judge')); assert.equal(app('ar').InterventionGoals.sessions(child).length, 2); assert.equal(app('en').InterventionGoals.sessions(child).length, 1);
for (const G of [board, app('ar').InterventionGoals, app('en').InterventionGoals]) { const ids = G.GOALS.flatMap(g => g.short.map(s => s.id)); assert.equal(new Set(ids).size, ids.length); for (const g of G.GOALS) for (const s of g.sources) assert.ok(G.SOURCES[s], s); for (const p of G.PLANS) for (const id of p.goals) assert.ok(G.short(id), id); }
// The shared English dictionary has no Arabic on its English side.
const en = {}; new Function('globalThis', read('lang-en-data.js'))(en); assert.ok(en.EN_DATA.ui.length > 100 && [...en.EN_DATA.ui, ...en.EN_DATA.patterns].every(x => !/[\u0600-\u06ff]/.test(x[1])));
// The app never links back to the website or the clinic boards.
for (const f of ['../index.html', '../matching.html', '../memory.html', ...fs.readdirSync(A).filter(f => /\.(js|css)$/.test(f))]) assert.ok(!/speech-website|hamada013\.github\.io\/tools|assets\/site\/|tools\.html|(?:^|["'`/])(?:forms|resources)\.html|href="\.\.\//.test(read(f)), f + ' links back');
console.log('ok model');
