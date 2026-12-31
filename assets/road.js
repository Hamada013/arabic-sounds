/* The road: the stations of the child's plan and the day of today.
 * A day is passed at 80% right the first time; a station gets its star when all its days are passed (or the therapist rates its
 * goal at 80%). A day that stays hard is tried on three days, then the road goes on and comes back to it later, so a child is
 * never stuck. Age is never used, only the plan and the level. */
((root) => {
    'use strict';
    const P = root.SoundProgress, G = root.InterventionGoals, C = root.COURSES[root.AppLang.lang], STAY = 3, PRE = root.AppLang.lang === 'en' ? 'en-' : '', dayOf = iso => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
    const planned = () => { const plan = P.intervention()?.goals; return (plan?.length ? G.migrate(plan).goals.map(g => g.id) : G.PLANS[{ easy: 0, moderate: 1, advanced: 2 }[P.level()]].goals).map(id => id.slice(PRE.length)).filter(id => C.stations.some(s => s[0] === id)); };
    /** The eight stations: days with passed / dates tried, star, open (in the plan), now, and next: the day to do there. */
    function stations() {
        const list = G.sessions(P.active()), pass = G.passed(list), marks = Object.fromEntries(G.migrate(P.intervention()?.goals).goals.map(g => [g.id, g])), plan = planned(), today = dayOf(Date.now());
        const all = C.stations.map(([id, name]) => {
            const days = C.days.filter(d => d.station === id).map(d => { const dates = new Set(list.filter(s => s.day === d.id && s.done && s.mode !== 'test').map(s => dayOf(s.date))); return { id: d.id, passed: !!pass[PRE + d.id], tries: dates.size, today: dates.has(today) }; }), mark = marks[PRE + id];
            const left = days.filter(d => !d.passed), turn = d => Math.floor((d.tries - (d.today ? 1 : 0)) / STAY), least = Math.min(...left.map(turn)), next = left.find(d => turn(d) === least) || days.reduce((a, b) => b.tries < a.tries ? b : a);
            return { id, name, days, next: next.id, star: !left.length || !!mark?.achieved || mark?.rating >= G.ACHIEVED, open: plan.includes(id), today: days.some(d => d.today) };
        });
        const mine = all.filter(s => s.open), now = mine.find(s => !s.star) || mine.reduce((a, b) => !a || b.days.reduce((n, d) => n + d.tries, 0) < a.days.reduce((n, d) => n + d.tries, 0) ? b : a, null) || all[0];
        return all.map(s => ({ ...s, now: s === now }));
    }
    const now = () => stations().find(s => s.now);
    root.SoundRoad = { stations, now, day: id => C.days.find(d => d.id === id) };
})(globalThis);
