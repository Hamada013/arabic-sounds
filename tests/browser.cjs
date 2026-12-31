/* Plays the whole app in a real browser in both languages: every day of the course to the end, a missed answer, the games, the
 * tests, the report with its PDF, what a family sees, and phone and tablet sizes.
 * node tests/browser.cjs [chromium|webkit] [ar|en] [part of a test name] (sounds are listed, not played: window.SOUND_TEST) */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), { playwright, serve } = require('./serve.cjs'), engine = process.argv[2] || 'chromium', only = process.argv[3], part = process.argv[4], KEY = 'arabicsounds-children-v1', shots = process.env.SHOTS;
const waiting = /READY = false/.test(fs.readFileSync(path.join(__dirname, '../assets/lang.js'), 'utf8')); // English recordings not delivered yet
const DRIVER = () => { window.SOUND_TEST = 1; window.PLAN_WRONG = 0; setInterval(() => { // answers like a child: right, or wrong the first time while PLAN_WRONG > 0
    const s = window.SoundApp?.state(); if (!s || !['play', 'test'].includes(s.view)) return; const right = s.right;
    if (document.querySelector('.drum')) { if (s.beat >= 0 && s.cut && s.beat >= s.cut) document.querySelector('.drum').click(); return; } if (document.querySelector('.ball')) { right?.click(); return; }
    const memo = [...document.querySelectorAll('.memo.back')], on = document.querySelector('.memo.on:not(.back)'); if (memo.length) { (on && memo.find(m => m.dataset.w === on.dataset.w) || memo[0]).click(); return; }
    if (!right) return; const all = [...document.querySelectorAll('.friends .friend,.judge button')], no = all.find(b => b !== right); if (window.PLAN_WRONG > 0 && no?.onclick) { window.PLAN_WRONG--; no.click(); } else right.click(); }, 12); };
serve().then(async ({ server, port }) => {
    const browser = await playwright[engine].launch(), T = Date.now(); let bad = false;
    const run = async (lang, name, fn, size = { width: 1024, height: 768 }) => {
        if (part && !name.includes(part)) return;
        const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce', acceptDownloads: true }), page = await context.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() > 399 && !(waiting && /img\/en-|snd\/en\//.test(r.url()))) errors.push(r.status() + ' ' + r.url()); }); page.setDefaultTimeout(20000);
        await page.addInitScript(DRIVER); await page.addInitScript(([key, lang]) => { if (localStorage.ready) return; localStorage.ready = 1; localStorage.setItem('speech-entry-v1', '{"mode":"therapist"}'); localStorage.setItem('arabicsounds-therapist', 'on'); localStorage.setItem('arabicsounds-lang-v1', lang); localStorage.setItem(key, JSON.stringify({ schema: 1, active: 'k1', deletedChildren: {}, children: [{ id: 'k1', name: 'تالا', created: '2026-12-01', level: 'moderate', role: 'child', soundApps: { arabicsounds: { sessions: [] } } }] })); }, [KEY, lang]);
        await page.goto(`http://localhost:${port}/`); await page.waitForFunction(() => window.SoundApp);
        try { await fn(page, k => page.evaluate(k => JSON.parse(localStorage.getItem(k)), k), n => shots && page.screenshot({ path: `${shots}/${lang}-${n}.png` })); assert.deepEqual(errors, []); console.log('ok', lang, name); } catch (error) { bad = true; console.error('FAIL', lang, name, error.message.slice(0, 700), errors.slice(0, 4)); if (shots) await page.screenshot({ path: `${shots}/fail-${lang}-${name.split(' ')[0]}.png` }); } await context.close();
    };
    const box = d => d.children[0].soundApps.arabicsounds, ended = page => page.waitForFunction(() => SoundApp.state().view === 'end', null, { timeout: 60000 });
    for (const lang of only ? [only] : ['ar', 'en']) {
        await Promise.all([0, 1, 2].map(k => run(lang, `every day, part ${k + 1}`, async (page, read) => {
            const days = (await page.evaluate(l => COURSES[l].days.map(d => d.id), lang)).filter((_, i) => i % 3 === k), heard = new Set();
            for (const id of days) { await page.evaluate(id => { window.SOUND_LOG = []; SoundApp.run(COURSES[AppLang.lang].days.find(d => d.id === id)); }, id); await ended(page).catch(() => { throw Error('stuck in ' + id); }); (await page.evaluate(() => SOUND_LOG)).forEach(x => heard.add(x)); }
            if (lang === 'ar') for (const x of heard) assert.ok(fs.existsSync(path.join(__dirname, '../assets/snd/ar', x + '.m4a')), 'no recording ' + x); const own = box(await read(KEY)); assert.equal(own.sessions.length, days.length); assert.ok(own.sessions.every(s => s.done && s.records.every(r => r.ok === 1))); assert.equal(own.sessions.every(s => s.lang === 'en'), lang === 'en');
            await page.click('.end [data-go=home]'); assert.equal(await page.locator('.pips .got').count(), days.length);
        })));
        await run(lang, 'a missed answer comes back', async page => {
            await page.evaluate(() => { PLAN_WRONG = 2; SoundApp.run(COURSES[AppLang.lang].days.find(d => d.id === 'far-1')); }); await ended(page); const records = await page.evaluate(() => SoundApp.state().records), n = g => records.filter(r => r.g === g);
            assert.deepEqual(['change', 'who', 'words', 'judge'].map(g => n(g).length), [4, 6, 6, 6]); assert.ok(records.some(r => r.ok === 0)); assert.ok(records.every(r => r.a === records[0].a));
        });
        await run(lang, 'games and own pair', async (page, read, shot) => {
            await page.click('.foot [data-go=games]'); await shot('games'); for (const g of ['memory', 'change', 'who', 'parrot']) { await page.click(`[data-game=${g}]`); await ended(page); await page.click('.end [data-go=games]'); }
            await page.click('[data-go=home]'); await page.click('.foot [data-tools]'); await shot('tools'); await page.click('#open-pair'); await page.locator('[data-letter]').nth(4).click(); await page.locator('[data-letter]').nth(9).click(); await shot('pair'); await page.click('[data-own]'); await ended(page); const own = box(await read(KEY)); assert.equal(own.sessions.length, 5); assert.ok(own.sessions.every(s => !s.done && !s.day));
        });
        await run(lang, 'tests, report and PDF', async (page, read, shot) => {
            for (const [id, n] of [['hear', 16], ['place', 12], ['judge', 12], ['all', 32]]) { await page.click('.foot [data-tools]'); await page.click('#open-tests'); if (id === 'hear') await shot('tests'); await page.evaluate(() => { PLAN_WRONG = 3; }); await page.click(`[data-test=${id}]`); await page.waitForFunction(() => SoundApp.state().view === 'result', null, { timeout: 60000 }); assert.equal(await page.evaluate(() => SoundApp.state().records.length), n, id); await page.waitForTimeout(200); await shot('result-' + id); await page.click('[data-go=tools]'); await page.click('#tools-home'); }
            assert.ok(box(await read(KEY)).sessions.every(s => s.mode === 'test')); assert.equal(await page.locator('.stop .star').count(), 0); await page.evaluate(() => { location.hash = 'report'; }); await page.waitForSelector('#report .graph'); await page.waitForTimeout(300);
            const [file] = await Promise.all([page.waitForEvent('download'), page.click('[data-pdf]')]); assert.match(file.suggestedFilename(), /\.pdf$/); if (shots) await file.saveAs(`${shots}/${lang}-report.pdf`);
        });
        await run(lang, 'family', async page => {
            await page.evaluate(() => { SuiteChild.family = true; document.documentElement.classList.add('suite-family'); }); await page.waitForTimeout(150);
            assert.equal(await page.locator('.foot button').count(), 3); for (const v of ['report', 'tests', 'tools']) { await page.evaluate(v => { location.hash = v; }, v); await page.waitForTimeout(60); assert.equal(await page.evaluate(() => document.body.dataset.view), 'home', v); } assert.ok(!/%|013/.test(await page.locator('#app').innerText()));
        });
        for (const [w, h] of [[360, 640], [390, 844], [820, 1180], [844, 390], [1280, 800]]) await run(lang, `fits ${w}x${h}`, async (page, read, shot) => {
            const fits = async what => { const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(over <= 1, `${what} is ${over}px too wide`); }; await fits('home'); await shot(`home-${w}`);
            for (const v of ['games', 'tools', 'tests', 'report']) { await page.evaluate(v => { location.hash = v; }, v); await page.waitForTimeout(80); await fits(v); } await page.evaluate(() => { location.hash = 'home'; });
            for (const [g, day] of [['who', 'far-1'], ['change', 'far-1'], ['parrot', 'far-1'], ['memory', 'far-1'], ['detect', 'hear-1'], ['hold', 'hear-1']]) { await page.evaluate(([g, day]) => { SOUND_TEST = 0; Sound.play = () => new Promise(r => setTimeout(r, 250)); SoundApp.run(COURSES[AppLang.lang].days.find(d => d.id === day), [g], 'practice'); }, [g, day]); await page.waitForTimeout(500); await fits(g); const low = await page.evaluate(() => document.querySelector('.work').getBoundingClientRect().bottom - innerHeight); assert.ok(low <= 2, `${g} is ${Math.round(low)}px below the screen`); await shot(`${g}-${w}`); }
        }, { width: w, height: h });
    }
    await browser.close(); server.close(); console.log(engine, Math.round((Date.now() - T) / 1000) + ' s'); process.exit(bad ? 1 : 0);
});
