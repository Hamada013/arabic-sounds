/* «أصواتي العربية» / My Sounds: the child learns to hear the difference between speech sounds.
 * One day is one pair of sounds: meet them, hit the drum when the sound changes, who is talking, a pair of words, and the parrot
 * who says a word right or wrong. The child always answers by ear: nothing on the screen gives the answer away, and all
 * recordings of a sound have the same length, loudness and melody. What was missed comes back once at the end of the same game,
 * without a mark. Course: course.js. Children, plan and road: store.js, intervention-goals.js, road.js. Report: report.js. */
(() => {
    'use strict';
    const L = window.L, EN = window.AppLang.lang === 'en', C = window.COURSES[window.AppLang.lang], F = C.friends, W = C.words, P = window.SoundProgress, G = window.InterventionGoals, Road = window.SoundRoad, S = window.Sound, I = window.ICON, STAR = window.STAR;
    const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], app = $('#app'), tools = $('#tools'), ask = $('#ask'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const family = () => !!window.SuiteChild?.family, therapist = () => !family() && !!window.InterventionPlan?.isActive(), gender = () => window.SuiteChild?.active?.()?.gender || '', girl = () => gender() === 'female', WELL = () => L(girl() ? 'أحسنتِ!' : 'أحسنت!', 'Well done!');
    const NAME = Object.fromEntries(C.stations.map(s => [s[0], s[1]])), img = p => `assets/img/${p}.webp`, face = (p, c = '') => `<span class="face ${c}"><img src="${img(p)}" alt=""></span>`, dayOf = id => Road.day(id), HEAR = EN ? ['m', 'ah', 'oo', 'ee', 'sh', 's'] : ['m', 'aa', 'uu', 'ii', 'sh', 's'];
    const title = d => d.sounds ? NAME.hear : d.a && d.b ? `${F[d.a][0]} ${L('و', 'and')} ${F[d.b][0]}` : d.words ? `${W[d.words[0]][0]} ${L('و', 'and')} ${W[d.words[1]][0]}` : d.a === 'whole' ? L('كلمة كاملة', 'Whole words') : `${L('صوت', 'The sound')} ${F[d.a][0]}`;
    const facesOf = d => d.sounds ? [F[d.sounds[0]][1], F[d.sounds[1]][1]] : d.b ? [F[d.a][1], F[d.b][1]] : d.words ? d.words.map(w => W[w][1]) : [F[d.a]?.[1] || W[d.right[0]][1], C.pics.parrot];

    // ---- Flow: a new screen or a new tap stops what was playing (every step checks that it is still its turn) ----
    let turn = 0; const STOP = Symbol('stop'), quick = () => window.SOUND_TEST ? 40 : 1, src = id => 'assets/snd/' + (EN ? 'en/' : 'ar/') + id + '.m4a', live = r => { if (r !== turn) throw STOP; };
    const wait = (r, ms) => new Promise((ok, no) => setTimeout(() => r === turn ? ok() : no(STOP), ms / quick())), say = async (r, ...list) => { if (window.SOUND_TEST) (window.SOUND_LOG ||= []).push(...list); else await S.play(...list.filter(Boolean).map(src)); live(r); };
    const lit = async (r, el, ...list) => { el?.classList.add('on'); try { await say(r, ...list); if (window.SOUND_TEST) await wait(r, 1500); } finally { el?.classList.remove('on'); } }, line = (r, id) => say(r, 'line-' + id), quiet = p => p.catch(e => { if (e !== STOP) throw e; });
    const tapOf = (r, map) => new Promise(ok => { for (const [el, v] of map) el.onclick = () => { if (r !== turn) return; for (const [e] of map) e.onclick = null; ok(v); }; });
    const rnd = n => Math.floor(Math.random() * n), shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }, pick = a => a[rnd(a.length)];
    let last = ''; const praise = () => { const list = (EN ? [1, 2, 3, 4, 5, 6, 7].map(i => 'line-praise-' + i) : ['praise-1', 'praise-4', 'praise-5', 'praise-7', 'praise-8', ...(gender() ? ['praise-2', 'praise-6', 'praise-10'].map(x => `${x}-${girl() ? 'girl' : 'boy'}`) : [])]).filter(x => x !== last); return last = pick(list); };
    const RETRY = EN ? 'line-retry' : 'retry-4', TEST = EN ? 'line-test' : 'test', ARRIVE = EN ? 'line-station' : 'station';

    // ---- Pages ----
    let view = 'home', R = null;
    const bar = (t, back = 'home', end = '') => `<header class="bar"><button class="round" data-go="${back}" aria-label="${back === 'home' ? L('الرئيسية', 'Home') : L('رجوع', 'Back')}">${I(back === 'home' ? 'home' : 'next')}</button><h1>${t}</h1>${end || '<span class="gap"></span>'}</header>`;
    function go(next, more) {
        if (['tools', 'report', 'tests', 'test', 'result', 'pair'].includes(next) && !therapist()) next = 'home';
        turn++; S.hush(); if (ask.open) ask.close(); view = next; document.body.dataset.view = next; if (location.hash.slice(1) !== next) history.replaceState(null, '', '#' + next);
        tools.hidden = next !== 'tools'; app.hidden = next === 'tools'; if (next === 'tools') { app.replaceChildren(); paintTools(); } else (PAGES[next] || PAGES.home)(more); scrollTo(0, 0);
    }
    const PAGES = {
        home() {
            const list = Road.stations(), now = list.find(s => s.now), d = dayOf(now.next), on = therapist(), kin = family(), kid = P.active(), two = facesOf(d); R = null;
            const tab = (attr, icon, name, more = '') => `<button ${attr} ${more}>${I(icon)}<span>${name}</span></button>`;
            app.innerHTML = `<div class="page home"><header class="bar"><div class="brand"><img src="assets/icons/logo.webp" alt="" width="48" height="48">${L('أصواتي العربية', 'My Sounds')}</div><p class="contact"><span>${L('اختصاصي الكلام واللغة أحمد\u00a0غانم', 'SLP. Ahmad Ghanem')}</span><a href="https://wa.me/963988451245" target="_blank" rel="noopener" aria-label="WhatsApp +963 988 451 245">${I('chat')}</a><a href="https://ahmadghanem-slp.pages.dev" target="_blank" rel="noopener" aria-label="ahmadghanem-slp.pages.dev">${I('globe')}</a></p>${window.AppLang.offered ? '<span id="lang"></span>' : ''}${kin ? '' : `<button class="round" data-family-hide data-lock aria-pressed="${on}" aria-label="${L('المعالج', 'Therapist')}">${I(on ? 'open' : 'lock')}</button>`}</header>
                <main><button class="today" data-today><span class="two">${face(two[0], 'A')}${face(two[1], 'B')}</span><span class="txt">${kid ? `<small><bdi>${esc(kid.name)}</bdi></small>` : ''}<strong>${now.today ? L('تدرّبنا اليوم', 'Done for today') : L('تدريب اليوم', 'Today')}</strong><span>${title(d)}</span></span><span class="start">${I('play')}</span></button><div id="note-home"></div>
                <div class="road"><svg aria-hidden="true"></svg>${list.map((s, i) => `<button class="stop${s.star ? ' done' : s.now ? ' now' : ''}${s.open || on || !kid ? '' : ' later'}" data-station="${s.id}" ${kin && !s.open ? 'disabled' : ''} aria-label="${i + 1}: ${s.name}${s.star ? L(' · نجمة', ' · star') : s.now ? L(' · تدريب اليوم', ' · today') : ''}"><span class="face"><img src="${img(C.stations[i][3])}" alt=""><span class="num">${i + 1}</span>${s.star ? `<span class="star">${STAR}</span>` : ''}</span><b>${s.name}</b><span class="pips" aria-hidden="true">${s.days.map(x => `<i class="${x.passed ? 'got' : ''}"></i>`).join('')}</span></button>`).join('')}</div></main>
                <nav class="foot" aria-label="${L('أقسام التطبيق', 'Parts of the app')}">${tab('aria-current="page"', 'home', L('الرئيسية', 'Home'))}${tab('data-today', 'today', L('تدريب اليوم', 'Today'), now.today ? 'class="ok"' : '')}${tab('data-go="games"', 'games', L('ألعاب', 'Games'))}${on ? tab('data-family-hide data-accounts', 'child', L('الطفل', 'Child')) : ''}${kin ? '' : tab('data-family-hide data-tools', on ? 'open' : 'lock', L('المعالج', 'Therapist'), `aria-pressed="${on}"`)}</nav></div>`;
            $('#lang')?.replaceWith(window.AppLang.button()); lay(); window.HomeMessage?.mount($('#note-home'));
        },
        games() {
            const tile = (g, name, ...pics) => `<button class="tile" data-game="${g}"><span class="art">${pics.map(p => `<img src="${img(p)}" alt="">`).join('')}${g === 'memory' ? I('sound') : ''}</span><b>${name}</b></button>`, d = near('who');
            app.innerHTML = `<div class="page">${bar(L('ألعاب', 'Games'))}<main class="wide"><div class="tiles">${tile('memory', L('ذاكرة السمع', 'Sound memory'), C.pics.memory)}${tile('change', L('تغيّر الصوت', 'The sound changed'), C.pics.drum)}${tile('who', L('من يحكي؟', 'Who is talking?'), ...facesOf(d))}${tile('parrot', L('الببغاء يتعلم', 'The parrot learns'), C.pics.parrot)}</div></main></div>`;
        },
        pair() { // the therapist chooses any two sounds
            const two = []; app.innerHTML = `<div class="page">${bar(L('أختار صوتين', 'Choose two sounds'), 'tools')}<main class="wide"><p class="lead">${L('اضغط على صوتين ثم ابدأ', 'Tap two sounds, then start')}</p><div class="letters">${Object.keys(F).map(k => `<button data-letter="${k}" aria-pressed="false"><img src="${img(F[k][1])}" alt=""><b>${F[k][0]}</b></button>`).join('')}</div></main><div class="dock"><button class="main" data-own disabled>${L('ابدأ', 'Start')}</button></div></div>`;
            $$('[data-letter]').forEach(b => { b.onclick = () => { const k = b.dataset.letter, at = two.indexOf(k); at < 0 ? two.push(k) : two.splice(at, 1); if (two.length > 2) two.shift(); $$('[data-letter]').forEach(q => { const i = two.indexOf(q.dataset.letter); q.setAttribute('aria-pressed', i >= 0); q.className = 'AB'[i] || ''; }); S.play(src(F[k][3][0][0])); $('[data-own]').disabled = two.length < 2; }; });
            $('[data-own]').onclick = () => run({ id: '', station: 'own', a: two[0], b: two[1], wrong: [], right: [] }, null, 'practice');
        },
        play() { go('home'); },
        tests() { app.innerHTML = `<div class="page">${bar(L('اختبار', 'Test'), 'tools')}<main class="wide"><p class="lead">${L('أي محطة نختبر؟ لا مساعدة ولا تصحيح أثناء الاختبار.', 'Which stop do we test? No help and no correction during the test.')}</p><div class="cats">${C.stations.map(([id, name, , p], i) => `<button class="cat" data-test="${id}">${face(p)}<b>${i + 1}. ${name}</b></button>`).join('')}</div></main><div class="dock"><button class="quiet" data-test="all">${L('كل المحطات', 'All the stops')}</button></div></div>`; },
        test() { go('tests'); },
        result() { if (!R?.test || !R.session.records.length) { go('tests'); return; } S.win(); app.innerHTML = `<div class="page">${bar(L('نتيجة الاختبار', 'Test result'), 'tools')}<main class="wide" id="result"></main><div class="dock"><button class="quiet" data-go="report">${L('التقرير', 'Report')}</button></div></div>`; window.SoundReport.result($('#result'), R.session, info); },
        report() { app.innerHTML = `<div class="page">${bar(L('تقرير الطفل', 'Child report'), 'tools', `<button class="round" data-pdf aria-label="${L('تنزيل التقرير PDF', 'Download the report as PDF')}">${I('pdf')}</button>`)}<main class="wide" id="report"></main></div>`; window.SoundReport.render($('#report'), info); }
    };
    const info = { letter: k => F[k]?.[0] || k, hear: HEAR, girl, name: id => NAME[id] || (id === 'own' ? L('صوتان من اختيار المعالج', 'Two chosen sounds') : L('ألعاب قديمة', 'Earlier games')), day: id => dayOf(id) ? title(dayOf(id)) : '' };
    function lay() { // the road: rows of 4 (tablet) or 2 (phone), turning at the ends, starting where the reading starts
        const box = $('.road'); if (!box) return; const w = box.clientWidth, h = box.clientHeight, per = w > 640 ? 4 : 2, rows = 8 / per, stops = $$('.stop', box), X = x => EN ? w - x : x;
        const p = stops.map((_, i) => { const row = Math.floor(i / per), k = i % per, c = row % 2 ? per - 1 - k : k; return [X(w * (1 - (c + .5) / per)), h * (row + .46) / rows - 6 + (k % 2 ? 14 : -8)]; }); stops.forEach((b, i) => { b.style.left = p[i][0] + 'px'; b.style.top = p[i][1] + 'px'; });
        let d = `M${p[0]}`; for (let i = 1; i < 8; i++) { const [x, y] = p[i], [a, b] = p[i - 1]; if (Math.floor(i / per) === Math.floor((i - 1) / per)) d += `C${(a + x) / 2} ${b} ${(a + x) / 2} ${y} ${x} ${y}`; else { const q = (x < w / 2 ? -1 : 1) * Math.min(130, w * .24); d += `C${x + q} ${b} ${x + q} ${y} ${x} ${y}`; } }
        const sv = $('svg', box); sv.setAttribute('viewBox', `0 0 ${w} ${h}`); sv.innerHTML = `<path d="${d}" fill="none" stroke="#dbe8f1" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 18" stroke-linecap="round"/>`;
    }

    // ---- What a day plays with: two sounds, or two words where the sounds cannot be said alone ----
    const N = () => P.plan().items, sayRight = w => W[w][2], sayWord = w => W[w][3] || W[w][2], same = (a, b) => { const n = Math.min(a.length, b.length, P.plan().vowels), ends = F_END(a, b); return n > 3 && !ends ? 3 : n; };
    const F_END = (a, b) => a.length === 4 && b.length === 4; // the end of a syllable only when both sounds have it
    const sides = d => d.a && d.b && F[d.a] ? [d.a, d.b].map(k => ({ k, name: F[k][0], pic: F[k][1], forms: F[k][3] })) : d.words ? d.words.map(w => ({ k: w, name: W[w][0], pic: W[w][1], forms: [[sayWord(w)]] })) : null;
    const gamesOf = d => d.sounds ? ['detect', 'hold'] : [...(sides(d) ? ['meet', 'change'] : []), ...(d.a && d.b ? ['who'] : []), ...(d.words ? ['words'] : []), ...(d.wrong.length ? ['parrot'] : [])];
    /** The day of the road, or the nearest one that has this game. */
    function near(game) { const now = dayOf(Road.now().next), i = C.days.indexOf(now), ok = d => game === 'memory' || gamesOf(d).includes(game); return ok(now) ? now : [...C.days].sort((a, b) => Math.abs(C.days.indexOf(a) - i) - Math.abs(C.days.indexOf(b) - i)).find(ok); }

    // ---- A round of games, one after the other. Every first answer is saved at once ----
    const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, keep = () => { if (R?.session.records.length && P.active()) P.saveSession(R.session); };
    const session = (mode, d) => ({ id: uid(), date: new Date().toISOString(), mode, level: P.level(), by: family() ? 'parents' : 'therapist', ...(EN ? { lang: 'en' } : {}), ...(d?.id ? { day: d.id } : {}), records: [] });
    const note = (d, g, t, r, ok, n = 2) => { R.session.records.push({ s: d.station, ...(d.id ? { d: d.id } : {}), g, ...(d.a && F[d.a] ? { a: d.a, ...(d.b ? { b: d.b } : {}) } : {}), t, r, ok: ok ? 1 : 0, n }); keep(); };
    const play = (n, inner, t = '') => { app.innerHTML = `<div class="page play"><header class="bar"><button class="round" data-go="home" aria-label="${L('الرئيسية', 'Home')}">${I('home')}</button><div class="dots" role="img" aria-label="${n} ${L('أسئلة', 'questions')}">${'<i></i>'.repeat(n)}</div>${R?.test ? '<span class="gap"></span>' : `<button class="round" data-skip aria-label="${L('اللعبة التالية', 'Next game')}">${I('skip')}</button>`}</header><h1 class="says">${t}</h1><main><div class="work">${inner}</div></main></div>`; };
    const dot = (i, ok) => { const d = $$('.dots i'); d.forEach((x, k) => x.classList.toggle('on', k === i)); if (ok && d[i]) { d[i].className = 'got'; d[i].innerHTML = STAR; } };
    const card = (p, name, c, more = '') => `<button class="friend ${c} ${more}" aria-label="${name}"><span class="waves"></span><img src="${img(p)}" alt="" draggable="false"></button>`, EAR = () => `<button class="ear" aria-label="${L('اسمع مرة ثانية', 'Listen again')}"><span class="waves"></span>${I('sound')}</button>`;
    async function run(d, only, mode = 'road') {
        if (!d) return; const list = only || gamesOf(d), before = Road.stations().find(s => s.id === d.station)?.star; R = { d, only, mode, session: session(mode, only ? null : d), stars: 0, before };
        turn++; S.hush(); view = 'play'; document.body.dataset.view = 'play'; tools.hidden = true; app.hidden = false; if (ask.open) ask.close(); history.replaceState(null, '', '#play'); const mine = R; let whole = true;
        for (let i = 0; i < list.length; i++) {
            const r = ++turn; let skipped = false, how; R.game = list[i]; R.skip = () => { skipped = true; whole = false; turn++; S.hush(); };
            const game = (async () => { if (!i && !only) { play(0, `<div class="two big">${facesOf(d).map((p, k) => face(p, 'AB'[k])).join('')}</div>`); await say(r, d.id && Road.stations().find(s => s.id === d.station)?.days.find(x => x.id === d.id)?.passed ? 'line-review' : 'line-hello'); } await GAMES[list[i]](d, r); })().then(() => 'done', e => { if (e !== STOP) throw e; return 'stop'; });
            do how = await Promise.race([game, new Promise(ok => setTimeout(ok, window.SOUND_TEST ? 10 : 80, ''))]); while (!how && !skipped && r === turn);
            if (R !== mine || view !== 'play' || !skipped && how !== 'done') return; if (!skipped) R.stars++;
        }
        if (whole && !only && d.id) { R.session.done = true; keep(); window.PlanAuto?.run(); } end(d);
    }
    async function round(r, trials, one) { // one(trial, i, again): true when right the first time
        const missed = []; for (let i = 0; i < trials.length; i++) { dot(i); const ok = await one(trials[i], i, false); live(r); if (ok) dot(i, 1); else missed.push(trials[i]); await wait(r, 420); }
        if (!missed.length) return; await line(r, 'repeat'); $('.dots').innerHTML = missed.map(() => '<i></i>').join(''); for (let i = 0; i < missed.length; i++) { dot(i); await one(missed[i], i, true); live(r); dot(i, 1); await wait(r, 340); }
    }
    /** Two or more pictures, one sound. A miss: the picked one says its own sound, then the question again; a second miss shows the answer. Gives back the first answer. */
    async function choose(r, cards, right, clip, own) {
        const ear = $('.ear'), hear = () => lit(r, ear, clip); let first = null; R.right = cards[right]; await hear();
        for (let k = 0; ; k++) {
            const got = await tapOf(r, [...cards.map((c, i) => [c, i]), [ear, 'ear']]); live(r); if (got === 'ear') { k--; await hear(); continue; } first ??= got; const c = cards[got];
            if (got === right) { c.classList.add('yes'); S.good(); await wait(r, 240); await lit(r, c, clip); if (first === right) await say(r, praise()); await wait(r, 160); c.classList.remove('yes'); return first; }
            c.classList.add('no'); S.soft(); await lit(r, c, own[got]); c.classList.remove('no'); await wait(r, 220);
            if (k) { c.classList.add('off'); cards[right].classList.add('yes'); await lit(r, cards[right], clip); await wait(r, 420); c.classList.remove('off'); cards[right].classList.remove('yes'); return first; } if (k === 0) await say(r, RETRY); await hear();
        }
    }
    const mixed = n => { const l = shuffle(Array.from({ length: n }, (_, i) => i % 2)); for (let i = 3; i < n; i++) if (l[i] === l[i - 1] && l[i] === l[i - 2] && l[i] === l[i - 3]) return mixed(n); return l; };
    const heldTrials = (d, n) => shuffle(Array.from({ length: n }, (_, i) => i % d.sounds.length)), hold = k => F[k][4];
    /** Questions of two sounds: the vowel changes with the level, the take by chance, so one recording is never the answer. */
    function soundTrials(two, n) { const v = same(two[0].forms, two[1].forms); return mixed(n).map((s, i) => { const f = v < 2 || i < 2 ? 0 : i % v; return { s, clip: pick(two[s].forms[f]), own: two.map(x => pick(x.forms[f])) }; }); }
    function parrotTrials(d, n) { const pool = (a, more) => [...shuffle(a), ...shuffle(more)], bad = pool(d.wrong, (d.words || []).map((w, i) => [w, sayWord(d.words[1 - i])])), good = pool(d.right, d.words || []), half = Math.floor(n / 2), g = good.slice(0, n - half), b = bad.slice(0, half); if (d.words && b.length && !b.some(x => d.words.includes(x[0]))) b[b.length - 1] = bad.find(x => d.words.includes(x[0])) || b.at(-1); return shuffle([...b.map(([w, clip]) => ({ w, clip, good: false })), ...g.map(w => ({ w, clip: sayRight(w), good: true }))]); }
    const TITLE = { detect: L('متى نسمع الصوت؟', 'When do you hear it?'), hold: L('من يحكي؟', 'Who is talking?'), who: L('من يحكي؟', 'Who is talking?'), change: L('متى تغيّر الصوت؟', 'When did the sound change?'), words: L('أين الكلمة؟', 'Where is the word?'), parrot: L('هل قالها صحيحة؟', 'Did he say it right?'), memory: L('أين صورة الصوت؟', 'Which picture goes with the sound?') };
    const GAMES = {
        async detect(d, r) { // feed the rabbit a carrot at the sound, wait in the quiet
            const n = N(), silent = new Set(shuffle([...Array(n).keys()].slice(1)).slice(0, Math.max(1, Math.floor(n / 3)))), order = shuffle(d.sounds); let at = 0; const trials = Array.from({ length: n }, (_, i) => silent.has(i) ? '' : order[at++ % order.length]);
            play(n, `<div class="field"><button class="ball" aria-label="${L('جزرة', 'carrot')}"><img src="${img(C.pics.carrot)}" alt="" draggable="false"></button><div class="basket"><img src="${img(C.pics.rabbit)}" alt=""></div></div>`, TITLE.detect); const ball = $('.ball'), basket = $('.basket');
            const jump = async () => { const a = ball.getBoundingClientRect(), b = basket.getBoundingClientRect(); ball.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height * .42 - a.top - a.height / 2}px) scale(.4)`; await wait(r, 560); ball.style.opacity = 0; basket.classList.remove('eat'); basket.offsetWidth; basket.classList.add('eat'); S.tap(); await wait(r, 250); ball.style.transition = 'none'; ball.style.transform = ''; ball.offsetWidth; ball.style.transition = ''; ball.style.opacity = 1; };
            const heard = async ms => { let hit = false; ball.onclick = () => { hit = true; }; for (let t = 0; t < ms && !hit; t += 100) await wait(r, 100); ball.onclick = null; return hit; };
            await line(r, 'detect'); await say(r, hold(d.sounds[0])); await jump(); await line(r, 'quiet'); await wait(r, 500);
            await round(r, trials, async (s, i, again) => {
                R.right = null; if (await heard(900 + Math.random() * 1500)) { S.soft(); await line(r, 'quiet'); await heard(500); } // tapped before anything was heard: not an answer
                if (!s) { const hit = await heard(2800); if (!again) note(d, 'detect', '', hit ? 1 : 0, !hit); if (hit) { S.soft(); await line(r, 'quiet'); } return !hit; }
                R.right = ball; if (window.SOUND_TEST) say(r, hold(s)); else S.play(src(hold(s))); let hit = await heard(3600); if (!again) note(d, 'detect', s, hit ? 1 : 0, hit); if (hit) { await jump(); return true; }
                ball.classList.add('call'); await say(r, hold(s)); await heard(3000); ball.classList.remove('call'); await jump(); return false;
            }); await say(r, praise());
        },
        async hold(d, r) { const ks = d.sounds; play(N(), `<div class="friends n3">${ks.map((k, i) => card(F[k][1], F[k][0], 'ABA'[i])).join('')}</div>${EAR()}`, TITLE.hold); const cards = $$('.friend'); await line(r, 'meet'); for (let i = 0; i < ks.length; i++) { await lit(r, cards[i], hold(ks[i])); await wait(r, 320); } await line(r, 'who'); await round(r, heldTrials(d, N()), async (t, i, again) => { const got = await choose(r, cards, t, hold(ks[t]), ks.map(hold)); if (!again) note(d, 'hold', ks[t], ks[got], got === t, ks.length); return got === t; }); },
        async meet(d, r) {
            const two = sides(d), v = x => x.forms.slice(0, 3); for (let i = 0; i < 2; i++) { play(0, card(two[i].pic, two[i].name, 'AB'[i], 'solo'), two[i].name); if (!i && d.a) await line(r, 'meet'); for (let k = 0; k < (d.a ? 3 : 2); k++) { await lit(r, $('.friend'), pick(v(two[i])[k % v(two[i]).length])); await wait(r, 480); } }
            play(0, `<div class="friends">${card(two[0].pic, two[0].name, 'A')}${card(two[1].pic, two[1].name, 'B')}</div>`); await line(r, 'two'); const c = $$('.friend'); for (let k = 0; k < 4; k++) { await lit(r, c[k % 2], pick(two[k % 2].forms[0])); await wait(r, 360); } await wait(r, 400);
        },
        async change(d, r) { // the same syllable again and again, then another one: the drum
            const two = sides(d), n = Math.max(4, N() - 2), len = P.level() === 'easy' ? 5 : 6, none = 1 + rnd(n - 1), v = same(two[0].forms, two[1].forms), trials = Array.from({ length: n }, (_, i) => ({ from: i % 2, cut: i === none ? 0 : 2 + rnd(len - 3), f: i < 2 ? 0 : i % v }));
            play(n, `<div class="beads"></div><button class="drum" aria-label="${L('الطبل', 'drum')}"><img src="${img(C.pics.drum)}" alt="" draggable="false"></button>`, TITLE.change); await line(r, 'drum'); const drum = $('.drum');
            await round(r, trials, async ({ from, cut, f }, i, again) => {
                const A = two[from], B = two[1 - from], box = $('.beads'); box.innerHTML = '<i></i>'.repeat(len); const beads = $$('i', box); let hit = -1, now = -1; drum.onclick = () => { if (hit < 0 && now >= 0) { hit = now; drum.classList.add('hit'); S.tap(); setTimeout(() => drum.classList.remove('hit'), 300); } }; R.cut = cut; R.right = drum;
                const shown = k => beads.forEach((b, j) => { if (j <= k) { const x = cut && j >= cut ? B : A; b.className = x === two[0] ? 'A' : 'B'; b.innerHTML = `<img src="${img(x.pic)}" alt="">`; } });
                await wait(r, 420); for (let k = 0; k < len; k++) { now = k; R.beat = k; const changed = cut && k >= cut; if (changed && again) drum.classList.add('call'); await lit(r, beads[k], pick((changed ? B : A).forms[f])); beads[k].classList.add('past'); await wait(r, 600); if (hit >= 0) break; }
                drum.onclick = null; R.beat = -1; drum.classList.remove('call'); const ok = cut ? hit >= cut : hit < 0; shown(hit >= 0 ? Math.max(hit, cut) : len - 1); if (!again) note(d, 'change', cut ? 1 : 0, hit < 0 ? 0 : 1, ok);
                if (ok) { drum.classList.add('yes'); S.good(); await wait(r, 240); await line(r, cut ? 'changed' : 'same'); if (cut) await say(r, praise()); drum.classList.remove('yes'); return true; }
                S.soft(); for (const [el, x] of cut ? [[beads[cut - 1], A], [beads[cut], B]] : [[beads[0], A], [beads[1], A]]) { await lit(r, el, pick(x.forms[f])); await wait(r, 280); } await line(r, cut ? 'changed' : 'same'); return false;
            });
        },
        async who(d, r) { const two = sides(d), n = N(); play(n, `<div class="friends">${card(two[0].pic, two[0].name, 'A')}${card(two[1].pic, two[1].name, 'B')}</div>${EAR()}`, TITLE.who); const cards = $$('.friend'); await line(r, 'who'); await round(r, soundTrials(two, n), async (q, i, again) => { const got = await choose(r, cards, q.s, q.clip, q.own); if (!again) note(d, 'who', two[q.s].k, two[got].k, got === q.s); return got === q.s; }); },
        async words(d, r) {
            const n = N(), ws = d.words; if (d.a) for (let i = 0; i < 2; i++) { play(0, card(W[ws[i]][1], W[ws[i]][0], 'AB'[i], 'solo'), W[ws[i]][0]); await wait(r, 350); await lit(r, $('.friend'), sayWord(ws[i])); await wait(r, 450); }
            play(n, `<div class="friends">${card(W[ws[0]][1], W[ws[0]][0], 'A')}${card(W[ws[1]][1], W[ws[1]][0], 'B')}</div>${EAR()}`, TITLE.words); await line(r, 'word'); await round(r, mixed(n), async (s, i, again) => { const got = await choose(r, $$('.friend'), s, sayWord(ws[s]), ws.map(sayWord)); if (!again) note(d, 'words', ws[s], ws[got], got === s); return got === s; });
        },
        async parrot(d, r) { // the parrot names the picture, right or wrong; the child decides, then hears it said well
            const trials = parrotTrials(d, N() + (sides(d) ? 0 : 2)); play(trials.length, `<div class="talk"><div class="parrot"><img src="${img(C.pics.parrot)}" alt=""></div><button class="bubble" aria-label="${L('اسمع مرة ثانية', 'Listen again')}"><img alt=""></button></div><div class="judge"><button aria-label="${L('صحيحة', 'Right')}">${I('up')}</button><button aria-label="${L('يعيدها', 'He says it again')}">${I('again')}</button></div>`, TITLE.parrot); await line(r, 'parrot'); const parrot = $('.parrot'), bubble = $('.bubble'), [yes, no] = $$('.judge button');
            await round(r, trials, async ({ w, clip, good }, i, again) => {
                $('img', bubble).src = img(W[w][1]); let clean; R.right = good ? yes : no; await wait(r, 420); await lit(r, parrot, clip);
                for (;;) { const got = await tapOf(r, [[yes, true], [no, false], [bubble, 'ear']]); live(r); if (got === 'ear') { await lit(r, parrot, clip); continue; } clean = got === good; if (!again) note(d, 'judge', w, got ? 1 : 0, clean); break; }
                if (clean) { S.good(); await wait(r, 200); } else { S.soft(); R.right.classList.add('call'); await line(r, good ? 'fixed' : 'oops'); await lit(r, parrot, clip); R.right.classList.remove('call'); }
                bubble.classList.add('yes'); if (!good) { await line(r, 'now'); await lit(r, parrot, sayRight(w)); } if (clean) await say(r, praise()); bubble.classList.remove('yes'); return clean;
            });
        },
        async memory(d, r) { // a speaker card and its picture; every pair is shown first, then the cards turn
            const near = C.days.filter(x => x.words && (x.station === d.station || d.sounds)), all0 = [...new Set([...(d.words || []), ...shuffle([...near, ...C.days].flatMap(x => x.words || []))])], set = []; for (const w of all0) if (set.length < P.plan().pairs && !set.some(x => W[x][1] === W[w][1])) set.push(w);
            const cards = shuffle(set.flatMap(w => [[w, 0], [w, 1]])), n = cards.length > 6 ? 4 : cards.length > 4 ? 3 : 2; play(set.length, `<div class="cards" style="--n:${n}">${cards.map(([w, s]) => `<button class="memo" data-w="${w}" data-s="${s}" aria-label="${s ? L('صوت', 'sound') : W[w][0]}">${s ? I('sound') : `<img src="${img(W[w][1])}" alt="" draggable="false">`}</button>`).join('')}</div>`, TITLE.memory); const all = $$('.memo');
            await line(r, 'memory'); for (const w of set) { const p = all.filter(c => c.dataset.w === w); p.forEach(c => c.classList.add('on')); await say(r, sayWord(w)); await wait(r, 450); p.forEach(c => c.classList.remove('on')); } all.forEach(c => { c.classList.add('back'); }); await line(r, 'turned'); let found = 0, open = [];
            while (found < set.length) {
                const c = await tapOf(r, all.filter(x => x.matches('.back')).map(x => [x, x])); live(r); c.classList.remove('back'); c.classList.add('on'); open.push(c); if (c.dataset.s === '1' || open.length === 2) await say(r, sayWord(c.dataset.w)); if (open.length < 2) continue;
                const [a, b] = open; open = []; a.classList.remove('on'); b.classList.remove('on'); if (a.dataset.w === b.dataset.w) { a.classList.add('yes'); b.classList.add('yes'); S.good(); dot(found, 1); found++; R.session.records.push({ s: 'memory', g: 'memory', t: a.dataset.w, ok: null }); keep(); await say(r, praise()); } else { S.soft(); await wait(r, 800); a.classList.add('back'); b.classList.add('back'); }
            }
        }
    };
    /** What the family can do without the app. */
    const HOME = d => { if (d.sounds) return L('قل «ممم» أو «آ» من خلف الطفل، ويرفع يده عندما يسمع. اسكت مرة أيضاً. خمس مرات تكفي.', 'Stand behind the child and say "mmm" or "ah". The child raises a hand when they hear it. Stay quiet once too. Five times is enough.'); if (d.words) { const [a, b] = d.words.map(w => W[w][0]); return L(`قل «${a}» أو «${b}» والصورتان أمام الطفل، ويشير إلى ما سمعه. خمس مرات تكفي.`, `Put both pictures in front of the child. Say "${a}" or "${b}", and the child points to the one they hear. Five times is enough.`); } if (d.b) return L(`قل «${F[d.a][0]}» أو «${F[d.b][0]}»، ويرفع الطفل يده عندما يتغير الصوت. خمس مرات تكفي.`, `Say "${F[d.a][0]}" a few times, then "${F[d.b][0]}". The child raises a hand when the sound changes. Five times is enough.`); return L(`سمِّ شيئاً أمام الطفل بخطأ مضحك في الكلمة، ودعه يصحح لك. خمس مرات تكفي.`, 'Name something with a funny mistake in the word, and let the child correct you. Five times is enough.'); };
    window.SoundHome = HOME;
    function end(d) {
        const r = ++turn, s = Road.stations().find(x => x.id === d.station), star = !R.only && s?.star && !R.before; view = 'end'; document.body.dataset.view = 'end'; S.win();
        app.innerHTML = `<div class="page"><header class="bar"><button class="round" data-go="home" aria-label="${L('الرئيسية', 'Home')}">${I('home')}</button></header><main class="end">${star ? `<span class="new-star" aria-hidden="true">${STAR}</span>` : ''}<h1>${star ? L('نجمة جديدة!', 'A new star!') : WELL()}</h1><div class="stars" aria-hidden="true">${Array.from({ length: Math.max(1, R.stars) }, (_, i) => `<i style="animation-delay:${.3 + i * .15}s">${STAR}</i>`).join('')}</div>${R.only || d.station === 'own' ? '' : `<section class="home-tip"><h2>${L('في البيت', 'At home')}</h2><p>${HOME(d)}</p></section>`}<div class="keys"><button class="round" data-again aria-label="${L('مرة أخرى', 'Again')}">${I('again')}</button><button class="main" data-go="${R.only ? 'games' : 'home'}">${R.only ? L('إلى الألعاب', 'Back to games') : L('إلى الطريق', 'Back to the road')}</button></div></main></div>`;
        quiet((async () => { await wait(r, 900); await say(r, star ? ARRIVE : R.only ? praise() : 'line-last'); })());
    }

    // ---- Test (therapist): one answer to each question, no help, no right or wrong ----
    function questions(id, n) {
        const days = C.days.filter(d => d.station === id); if (id === 'hear') { const d = { id: '', station: 'hear', sounds: HEAR }, ident = shuffle(HEAR.map((_, i) => ({ d, g: 'hold', t: i }))); return n < 6 ? ident.slice(0, n) : [...shuffle([...HEAR, '', '', '', '']).map(s => ({ d, g: 'detect', t: s })), ...ident]; }
        const out = []; for (let k = 0; out.length < n; k++) for (const d of shuffle(days)) { if (out.length >= n) break; const two = sides(d); if (k % 2 === 0 && two && d.a) { const v = same(two[0].forms, two[1].forms), f = rnd(v), s = rnd(2); out.push({ d, g: 'who', two, s, clip: pick(two[s].forms[f]) }); } else if (k % 4 === 1 && d.words) { const s = rnd(2); out.push({ d, g: 'words', s }); } else { const q = pick(parrotTrials(d, 6).filter(x => !out.some(o => o.w === x.w))) || pick(parrotTrials(d, 6)); out.push({ d, g: 'judge', ...q }); } } return out;
    }
    async function test(id) {
        const all = id === 'all' ? C.stations.flatMap(s => questions(s[0], 4)) : questions(id, 12); R = { test: true, session: { ...session('test'), station: id }, all }; const mine = R, r = ++turn; S.hush(); view = 'test'; document.body.dataset.view = 'test'; history.replaceState(null, '', '#test'); let kind = '';
        await quiet((async () => {
            for (let i = 0; i < all.length; i++) {
                const q = all[i], d = q.d, fresh = q.g !== kind; kind = q.g; const paint = inner => { play(all.length, inner, TITLE[q.g === 'judge' ? 'parrot' : q.g]); $('.dots').classList.toggle('long', all.length > 9); $$('.dots i').forEach((x, k) => { x.className = k < i ? 'past' : k === i ? 'on' : ''; }); };
                const one = async (cards, clip) => { const ear = $('.ear'); if (fresh) await line(r, q.g === 'words' ? 'word' : 'who'); await wait(r, 250); await lit(r, ear, clip); for (;;) { const got = await tapOf(r, [...cards.map((c, k) => [c, k]), [ear, 'ear']]); live(r); if (got === 'ear') { await lit(r, ear, clip); continue; } cards[got].classList.add('picked'); S.tap(); await wait(r, 380); return got; } };
                if (!i) { play(0, `<div class="ear big">${I('sound')}</div>`); await say(r, TEST); }
                if (q.g === 'detect') {
                    paint(`<div class="field"><button class="ball" aria-label="${L('جزرة', 'carrot')}"><img src="${img(C.pics.carrot)}" alt=""></button><div class="basket"><img src="${img(C.pics.rabbit)}" alt=""></div></div>`); if (fresh) { await line(r, 'detect'); await wait(r, 400); }
                    const ball = $('.ball'); let hit = false; await wait(r, 900 + Math.random() * 1800); ball.onclick = () => { hit = true; ball.classList.add('picked'); S.tap(); }; R.right = q.t ? ball : null; if (q.t) { if (window.SOUND_TEST) say(r, hold(q.t)); else S.play(src(hold(q.t))); } for (let t = 0; t < 3200 && !hit; t += 100) await wait(r, 100); ball.onclick = null; R.right = null; note(d, 'detect', q.t, hit ? 1 : 0, hit === !!q.t); await wait(r, 380);
                } else if (q.g === 'hold') { paint(`<div class="friends n6">${HEAR.map((k, j) => card(F[k][1], F[k][0], 'AB'[j % 2])).join('')}</div>${EAR()}`); R.right = $$('.friend')[q.t]; if (fresh) for (let j = 0; j < 6; j++) { await lit(r, $$('.friend')[j], hold(HEAR[j])); await wait(r, 200); } const got = await one($$('.friend'), hold(HEAR[q.t])); note(d, 'hold', HEAR[q.t], HEAR[got], got === q.t, 6); }
                else if (q.g === 'judge') {
                    paint(`<div class="talk"><div class="parrot"><img src="${img(C.pics.parrot)}" alt=""></div><button class="bubble" aria-label="${L('اسمع مرة ثانية', 'Listen again')}"><img src="${img(W[q.w][1])}" alt=""></button></div><div class="judge"><button aria-label="${L('صحيحة', 'Right')}">${I('up')}</button><button aria-label="${L('يعيدها', 'He says it again')}">${I('again')}</button></div>`); const [yes, no] = $$('.judge button'), parrot = $('.parrot'); R.right = q.good ? yes : no; if (fresh) await line(r, 'parrot'); await wait(r, 250); await lit(r, parrot, q.clip);
                    for (;;) { const got = await tapOf(r, [[yes, true], [no, false], [$('.bubble'), 'ear']]); live(r); if (got === 'ear') { await lit(r, parrot, q.clip); continue; } (got ? yes : no).classList.add('picked'); S.tap(); note(d, 'judge', q.w, got ? 1 : 0, got === q.good); await wait(r, 380); break; }
                } else { const two = q.g === 'words' ? d.words.map(w => ({ k: w, pic: W[w][1], name: W[w][0] })) : q.two; paint(`<div class="friends">${two.map((x, k) => card(x.pic, x.name, 'AB'[k])).join('')}</div>${EAR()}`); R.right = $$('.friend')[q.s]; const got = await one($$('.friend'), q.g === 'words' ? sayWord(d.words[q.s]) : q.clip); note(d, q.g, two[q.s].k, two[got].k, got === q.s); }
            }
            R.session.done = true; keep(); window.PlanAuto?.run(); if (R === mine) go('result');
        })());
    }

    // ---- The therapist's tools, the children, the days of a station ----
    function paintTools() { const kid = P.active(); $('#current').innerHTML = kid ? `${L('الحساب المفتوح', 'Open account')}: <bdi>${esc(kid.name)}</bdi>` : L('لا يوجد حساب مفتوح. افتح حساب طفل ليُحفظ تقدّمه.', 'No account is open. Open a child\u2019s account to keep the progress.'); $('#open-report').disabled = !kid; }
    async function accounts() {
        if (family()) return; if (!therapist() && P.children().length && !await window.ChildAccountGate.request()) return; const box = $('#accounts');
        const row = kid => { const open = document.createElement('button'); open.type = 'button'; open.onclick = () => { P.select(kid.id); box.close(); changed(); }; return window.SuiteAccounts.row(kid, open, [window.ChildLevel.menu(kid.level, level => { P.setLevel(kid.id, level); if (view === 'home') PAGES.home(); }, `مستوى ${kid.name}`)]); };
        window.SuiteAccounts.render($('#account-list'), P.children(), row); const empty = $('#account-list .suite-account-empty'); if (empty) empty.textContent = L('لا يوجد أطفال بعد. أضف الطفل من لوحة العيادة (+).', 'No children yet. Add the child on the clinic board (+).'); if (!box.open) box.showModal();
    }
    function changed() { window.PlanAuto?.run(); R = null; go(view === 'tools' ? 'tools' : 'home'); } // everything on the screen belongs to the child who is open now
    const switchLock = () => $('[data-therapist]').click();
    function station(id) { // the therapist chooses the day; a child starts where the road is
        const s = Road.stations().find(x => x.id === id); if (!therapist()) { run(dayOf(s.next)); return; } const [, name, goal, p] = C.stations.find(x => x[0] === id);
        ask.className = 'parts'; ask.innerHTML = `<header>${face(p)}<div><h2 id="ask-title">${name}</h2><p>${goal}</p></div><button class="round" data-closeask aria-label="${L('إغلاق', 'Close')}">${I('close')}</button></header><div class="rows">${s.days.map(x => { const d = dayOf(x.id), f = facesOf(d); return `<button class="day${x.id === s.next ? ' next' : ''}" data-day="${x.id}">${face(f[0], 'A')}${face(f[1], 'B')}<span class="txt"><b>${title(d)}</b><small>${d.sounds ? d.sounds.map(k => F[k][0]).join(L('، ', ', ')) : d.words && d.a ? d.words.map(w => W[w][0]).join(' / ') : d.right.map(w => W[w][0]).join(L('، ', ', '))}</small></span>${x.passed ? `<i class="star">${STAR}</i>` : ''}</button>`; }).join('')}</div>`; ask.showModal();
    }

    // ---- Taps ----
    document.addEventListener('click', event => {
        if (event.target === ask) { ask.close(); return; } const el = event.target.closest('#app button,#ask button,#tools button,#accounts [data-close]'); if (!el || el.disabled) return; const d = el.dataset;
        if (d.go) go(d.go); else if ('lock' in d) switchLock(); else if ('tools' in d) { therapist() ? go('tools') : switchLock(); } else if ('accounts' in d) accounts(); else if (el.id === 'open-report') go('report'); else if (el.id === 'open-tests') go('tests'); else if (el.id === 'open-pair') go('pair');
        else if ('close' in d) $('#accounts').close(); else if ('closeask' in d) ask.close(); else if ('pdf' in d) window.SoundReport.pdf(el); else if ('today' in d) run(dayOf(Road.now().next)); else if (d.station) station(d.station); else if (d.day) run(dayOf(d.day)); else if (d.test) test(d.test);
        else if (d.game) run(near(d.game), [d.game], 'practice'); else if ('again' in d) run(R.d, R.only, R.mode); else if ('skip' in d) R?.skip?.();
    });

    // ---- Start ----
    for (const [id, icon, name] of [['#open-accounts', 'child', L('حسابات الأطفال', 'Children\u2019s accounts')], ['#open-report', 'chart', L('تقرير الطفل', 'Child report')], ['#open-tests', 'test', L('اختبار', 'Test')], ['#open-pair', 'pair', L('أختار صوتين', 'Choose two sounds')], ['#tools [data-open-plan]', 'plan', L('خطة التدخل', 'Intervention plan')], ['#tools-lock', 'open', L('قفل وضع المعالج', 'Lock the therapist mode')], ['#tools-home', 'home', '']]) $(id).innerHTML = I(icon) + (name && `<span>${name}</span>`); $('#accounts [data-close]').innerHTML = I('close'); $('#tools h1').textContent = L('أدوات المعالج', 'Therapist tools');
    window.addEventListener('voc-therapist-change', event => { if (event.detail.active && view === 'home') PAGES.home(); else if (!event.detail.active && ['tools', 'report', 'home', 'result', 'tests', 'test', 'pair'].includes(view)) go('home'); });
    window.addEventListener('suite-child', () => view === 'home' && PAGES.home());
    let was = family(), kid = P.active()?.id; new MutationObserver(() => { if (family() === was) return; was = family(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); // a family signed in
    setInterval(() => { const id = P.active()?.id; if (id === kid) return; kid = id; if (['home', 'tools'].includes(view)) changed(); }, 2000); // an account opened by «عيادتي»
    let resized = 0; addEventListener('resize', () => { lay(); clearTimeout(resized); resized = setTimeout(() => view === 'report' && PAGES.report(), 300); }); document.fonts?.ready.then(lay);
    window.PlanAuto?.run(); const first = location.hash.slice(1); go(['games', 'tests', 'tools', 'report'].includes(first) ? first : 'home');
    addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h !== view && ['home', 'games', 'tests', 'tools', 'report', ''].includes(h)) go(h || 'home'); });
    window.SoundApp = { run, test, state: () => ({ view, game: R?.game, right: R?.right, cut: R?.cut, beat: R?.beat, records: R?.session.records, session: R?.session }), gamesOf };
})();
