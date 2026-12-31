/* Goal bank for «أصواتي العربية» / My Sounds, in the same shape as the other apps. The clinic boards load this file on its own,
 * so it needs no other script. Eight stations of listening, from hearing that there is a sound to hearing a mistake in a word;
 * one short-term goal for each station. Arabic and English are two courses with their own goals (the English ids start with
 * «en-»): inside the app only the goals of the chosen language are in the bank, on the clinic boards both are.
 * Order of the contrasts. Arabic: far contrasts first, then manner, voicing, place, and the plain and emphatic pairs last.
 * English: the same path, with the late sounds (l, r, th) last (Crowe & McLeod, 2020). The research supports training with several
 * close contrasts and judging right and wrong words; no study gives one fixed order from easy to hard, so the order of the
 * stations is a clinical decision. 80% is the user's own criterion, not a published norm. */
((root) => {
    'use strict';
    const LANG = root.AppLang?.lang || null, both = !LANG, L = (ar, en) => LANG === 'en' ? en : ar;
    const APP = { id: 'arabicsounds', name: 'أصواتي العربية', therapistKey: 'arabicsounds-therapist', suggested: ['#f1f8fc', '#bcd8ea', '#0b6fae'], rule: 'كل أيام المحطة فوق 80%', progress: () => root.SoundProgress, font: '"Baloo Bhaijaan 2"', pdfLibrary: 'assets/vendor/jspdf.umd.min.js' };
    const SOURCES = {
        'sails': { label: 'Rvachew, S. SAILS: Speech Assessment and Interactive Learning System. McGill University (background document).', url: 'https://www.mcgill.ca/child-phonology/files/child-phonology/sails_backgrounder.pdf', note: 'Children listen to words said right and wrong and decide; used together with speech therapy.' },
        'holt-2012': { label: 'Holt, R. F., & Lalonde, K. (2012). Assessing toddlers\u2019 speech-sound discrimination. International Journal of Pediatric Otorhinolaryngology.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3335986', note: 'Listening for a change in a row of the same syllable.' },
        'acapt': { label: 'Arabic consonant perception test (A-CAPT).', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8167783/', note: 'Arabic word pairs that differ in one consonant.' },
        'owaida-2015': { label: 'Owaida, H. (2015). Speech sound acquisition and phonological error patterns in child speakers of Syrian Arabic. City University London.', url: 'https://openaccess.city.ac.uk/id/eprint/15182/', note: 'Error patterns of Syrian Arabic speaking children; used for the words said wrong.' },
        'crowe-2020': { label: 'Crowe, K., & McLeod, S. (2020). Children\u2019s English consonant acquisition in the United States: A review. American Journal of Speech-Language Pathology, 29(4), 2155-2169.', url: 'https://doi.org/10.1044/2020_AJSLP-19-00168', note: 'Used for the order of the English sounds.' },
        'ling-1976': { label: 'Ling, D. (1976). Speech and the Hearing-Impaired Child: Theory and Practice. Alexander Graham Bell Association.', url: 'https://www.agbell.org/', note: 'The six sounds cover low, middle and high speech frequencies.' },
        'asha-hl': { label: 'ASHA Practice Portal: Permanent Childhood Hearing Loss', url: 'https://www.asha.org/practice-portal/clinical-topics/permanent-childhood-hearing-loss/', note: 'Listening skills and speech perception are part of intervention.' },
        'asha-ssd': { label: 'ASHA Practice Portal: Speech Sound Disorders: Articulation and Phonology', url: 'https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/', note: 'Speech perception as a part of assessment and treatment.' }
    };
    // [id, Arabic name, English name, days in Arabic, days in English]
    const ROWS = [['hear', 'أسمع الصوت', 'I hear it', 2, 2], ['vowel', 'آ أو إي', 'ah, oo, ee', 3, 3], ['far', 'أصوات بعيدة', 'Far sounds', 6, 6], ['manner', 'أصوات قريبة', 'Near sounds', 5, 6], ['voice', 'صوت يهتز وصوت هامس', 'Buzzing and quiet', 5, 5], ['place', 'مكان الصوت في الفم', 'Where in the mouth', 6, 6], ['close', 'أصوات متشابهة جداً', 'Very close sounds', 5, 6], ['judge', 'صح أم غلط؟', 'Right or wrong?', 7, 7]];
    const STATIONS = ROWS.map(r => [r[0], L(r[1], r[2])]), daysOf = (id, lang) => ROWS.find(r => r[0] === id)[lang === 'en' ? 4 : 3];
    const TEXT = {
        ar: {
            hear: ['يسمع الصوت وينتظر في الهدوء، ويعرف أيّ صوت سمع (آ، أو، إي، م، ش، س).', 'محطة أسمع الصوت'], vowel: ['يميّز بين الأصوات الطويلة آ وأو وإي.', 'محطة آ أو إي'], far: ['يميّز بين صوتين مختلفين كثيراً، مثل ف ون.', 'محطة أصوات بعيدة'], manner: ['يميّز بين صوتين قريبين، مثل ب وم.', 'محطة أصوات قريبة'],
            voice: ['يميّز بين صوت يهتز وصوت هامس، مثل ز وس.', 'محطة صوت يهتز وصوت هامس'], place: ['يميّز بين صوتين من مكانين في الفم، مثل ت وك.', 'محطة مكان الصوت في الفم'], close: ['يميّز بين الأصوات الأكثر تشابهاً، مثل س وص.', 'محطة أصوات متشابهة جداً'], judge: ['يعرف إن كانت الكلمة صحيحة أو فيها خطأ.', 'محطة صح أم غلط؟']
        },
        en: {
            hear: ['Hears a sound, waits when it is quiet, and knows which sound it was (ah, oo, ee, m, sh, s).', 'Stop: I hear it'], vowel: ['Tells the long sounds ah, oo and ee apart.', 'Stop: ah, oo, ee'], far: ['Tells two very different sounds apart, like h and m.', 'Stop: Far sounds'], manner: ['Tells two near sounds apart, like b and m.', 'Stop: Near sounds'],
            voice: ['Tells a buzzing sound from a quiet one, like z and s.', 'Stop: Buzzing and quiet'], place: ['Tells apart two sounds from two places in the mouth, like t and k.', 'Stop: Where in the mouth'], close: ['Tells apart the sounds that are most alike, like l and r.', 'Stop: Very close sounds'], judge: ['Knows whether a word is said right or has a mistake.', 'Stop: Right or wrong?']
        }
    };
    const OUT = { ar: 'خارج التطبيق · يقيّمه المعالج', en: 'Outside the app · the therapist rates it' }, PAIR = { ar: ['holt-2012', 'acapt', 'owaida-2015'], en: ['holt-2012', 'crowe-2020', 'asha-ssd'] };
    const bank = lang => {
        const en = lang === 'en', pre = en ? 'en-' : '', w = (a, b) => en ? b : a, st = id => ({ id: pre + id, text: TEXT[lang][id][0], where: TEXT[lang][id][1] }), out = (id, a, b) => ({ id: pre + id, text: w(a, b), where: OUT[lang] }), tag = both && en ? 'English: ' : '';
        return [
            { id: pre + 'detect', title: tag + w('سماع الصوت', 'Hearing sounds'), text: w('ينتبه الطفل إلى الصوت ويعرفه.', 'The child notices sounds and knows them.'), sources: ['ling-1976', 'asha-hl'], short: [st('hear')] },
            { id: pre + 'different', title: tag + w('تمييز الأصوات المختلفة', 'Telling different sounds apart'), text: w('يعرف الطفل أيّ صوت سمع من صوتين مختلفين، وحده وفي كلمة.', 'The child knows which of two different sounds was said, alone and in a word.'), sources: PAIR[lang], short: ['vowel', 'far', 'manner'].map(st) },
            { id: pre + 'similar', title: tag + w('تمييز الأصوات المتشابهة', 'Telling similar sounds apart'), text: w('يعرف الطفل أيّ صوت سمع من صوتين متشابهين، وحده وفي كلمة.', 'The child knows which of two similar sounds was said, alone and in a word.'), sources: PAIR[lang], short: ['voice', 'place', 'close'].map(st) },
            { id: pre + 'mistake', title: tag + w('سماع الخطأ في الكلمة', 'Hearing a mistake in a word'), text: w('يسمع الطفل الكلمة ويقرّر إن كانت صحيحة.', 'The child listens to a word and decides whether it is right.'), sources: ['sails', en ? 'crowe-2020' : 'owaida-2015'], short: [st('judge')] },
            { id: pre + 'daily', title: tag + w('الاستعمال اليومي', 'Every day'), text: w('يستعمل الطفل أذنه في كلامه وفي البيت.', 'The child uses listening in speech and at home.'), sources: ['sails', 'asha-ssd'], short: [
                out('daily-own', 'ينتبه إلى خطئه في كلمة قالها، ويعيدها.', 'Notices a mistake in a word they said, and says it again.'), out('daily-noise', 'يميّز بين صوتين وحوله ضجيج خفيف.', 'Tells two sounds apart with a little noise around.'), out('daily-home', 'ينتبه إلى أصوات الكلام في البيت (حسب الأهل).', 'Notices speech sounds at home (reported by the family).'), out('daily-keep', 'يتذكّر المهارة بعد أسبوعين بدون تدريب.', 'Keeps the skill after two weeks without practice.')] }
        ];
    };
    const GOALS = both ? [...bank('ar'), ...bank('en')] : bank(LANG), P0 = LANG === 'en' ? 'en-' : '';
    const PLANS = [
        { id: 'P1', title: L('بداية', 'Beginning'), text: L('سماع الصوت، والأصوات الطويلة، والأصوات البعيدة', 'Hearing sounds, the long sounds, and far sounds'), goals: ['hear', 'vowel', 'far'] },
        { id: 'P2', title: L('متوسط', 'Intermediate'), text: L('الأصوات القريبة، والصوت المهتز والهامس', 'Near sounds, buzzing and quiet sounds'), goals: ['manner', 'voice'] },
        { id: 'P3', title: L('متقدم', 'Advanced'), text: L('مكان الصوت، والأصوات المتشابهة جداً، والكلمة الصحيحة', 'Place in the mouth, very close sounds, right or wrong words'), goals: ['place', 'close', 'judge'] }
    ].map(p => ({ ...p, goals: p.goals.map(id => P0 + id) }));
    const LEVELS = [20, 40, 60, 80], ACHIEVED = 80, byId = new Map(GOALS.flatMap(goal => goal.short.map(item => [item.id, { ...item, long: goal }])));

    // ---- Before 2027 the app had pairs in two levels, the six sounds, matching and memory: its goals and answers live on ----
    const OLD = { 'S1.1': 'far', 'S1.2': 'manner', 'S1.3': 'manner', 'S2.1': 'hear', 'S2.2': 'hear', 'S3.1': 'vowel', 'S3.2': 'vowel', 'S4.1': 'daily-home', 'S4.2': 'daily-keep' };
    /** Old goal ids become the new ones. Two old goals that are one now: it is achieved only when both were. */
    function migrate(goals) {
        if (!Array.isArray(goals)) return { goals: [], changed: false }; const out = []; let changed = false;
        for (const goal of goals) {
            if (!goal?.id) { out.push(goal); continue; } const id = OLD[goal.id] || goal.id, same = out.find(g => g?.id === id); if (id !== goal.id || same) changed = true; if (!same) { out.push(id === goal.id ? goal : { ...goal, id }); continue; }
            if (!goal.achieved || !same.achieved) delete same.achieved; else if (String(goal.achieved) > String(same.achieved)) same.achieved = goal.achieved;
            same.rating = same.rating == null || goal.rating == null ? null : Math.min(same.rating, goal.rating); same.history = [...(same.history || []), ...(goal.history || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)));
        }
        return { goals: out, changed };
    }
    /** Every session of the child, oldest first, in the new shape; inside the app only those of its language.
     *  Session: { id, date, mode: road | practice | test | old, by, lang, day, done, records }.
     *  Record: { s: station, d: day, g: game, a, b: the two sounds, t: said, r: answered, ok: 1 | 0 | null, n: choices }. */
    function sessions(child) {
        const list = (child?.soundApps?.arabicsounds?.sessions || []).filter(s => s?.date && s.records?.length).map(s => {
            if (!s.skill) return s; const ling = /^ling/.test(s.skill), pair = s.skill === 'pair'; // an old session
            return { id: s.id, date: s.date, mode: s.kind === 'assessment' ? 'test' : 'old', by: s.by, old: true, records: s.records.map(r => ({ s: ling ? 'hear' : 'old', g: s.skill === 'ling-detection' ? 'detect' : ling ? 'hold' : s.skill, t: r.target ?? r.label ?? '', r: r.response ?? '', ok: (ling || pair) && r.correct != null ? r.correct ? 1 : 0 : null, n: s.skill === 'ling-identification' ? 6 : 2 })) };
        });
        return list.filter(s => both || (s.lang === 'en') === (LANG === 'en')).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    }

    // ---- Estimates: one session gives each station it practised 0-100, or nothing with fewer than three answers ----
    const FEWEST = 3, rate = list => list.length >= FEWEST ? Math.round(list.filter(r => r.ok).length / list.length * 100) : null, marked = s => (s.records || []).filter(r => r.ok != null);
    const MEASURES = Object.fromEntries((both ? ['ar', 'en'] : [LANG]).flatMap(lang => ROWS.map(([id]) => [(lang === 'en' ? 'en-' : '') + id, s => (s.lang === 'en') === (lang === 'en') ? rate(marked(s).filter(r => r.s === id)) : null])));
    /** The days of the course the child passed: a finished day with 80% or more right the first time. day id -> date (English days: en-<id>). */
    function passed(list) { const out = {}; for (const s of list) if (s.day && s.done && s.mode !== 'test' && !s.old && rate(marked(s)) >= ACHIEVED) out[(s.lang === 'en' ? 'en-' : '') + s.day] ||= s.date; return out; }
    /** Each session moves the estimate halfway toward that session's score. A goal is achieved when every day of its station is passed. */
    function estimate(child) {
        const out = {}, list = sessions(child), days = passed(list);
        for (const session of list) for (const [id, measure] of Object.entries(MEASURES)) {
            const score = measure(session); if (score == null) continue; const goal = out[id] ||= { percent: null, sessions: 0, achieved: null, history: [] };
            goal.percent = goal.percent == null ? score : Math.round((goal.percent + score) / 2); goal.sessions++; goal.last = session.date; goal.history.push({ date: session.date, score, percent: goal.percent });
        }
        for (const id in out) { const en = id.startsWith('en-'), mine = Object.keys(days).filter(d => d.replace(/-\d+$/, '') === id); if (mine.length >= daysOf(en ? id.slice(3) : id, en ? 'en' : 'ar')) out[id].achieved = mine.map(d => days[d]).sort().at(-1); }
        return out;
    }
    /** After an achieved goal, the next one of the same long-term goal that is not in the plan yet. */
    function suggest(planIds, achievedIds, limit = 4) {
        const inPlan = new Set(planIds), done = new Set(achievedIds);
        return GOALS.flatMap(goal => { const ids = goal.short.map(item => item.id), next = ids.some(id => done.has(id)) && ids.find(id => !inPlan.has(id)); return next ? [next] : []; }).slice(0, limit);
    }
    const api = { APP, SOURCES, STATIONS, ROWS, GOALS, PLANS, FEWEST, LEVELS, ACHIEVED, MEASURES, migrate, sessions, passed, estimate, suggest, short: id => byId.get(id) || null };
    if (typeof module !== 'undefined') module.exports = api;
    root.InterventionGoals = api;
})(globalThis);
