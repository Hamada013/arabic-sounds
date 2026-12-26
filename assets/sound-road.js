// Road map for the sound apps (2026-12-01, same model as كلمة; identical copy in أصواتي العربية and أصوات من حولي).
// The app's own route stays as it is (its pairs / sets): the road only chooses each day's set from the plan's goals.
// - Learn day: the app's route on the next set of the current station (one short-term goal of the plan, or of the
//   ready plan for the account level). A station gets its star at 80%.
// - After every 4 learn days: a review day — the app's identification test on all sounds of those days.
// - Sounds missed in a review come back as the next day («نعيد»).
// Saved with the child (SoundProgress detail 'road'). Parents see the path and stars only.
const REVIEW_EVERY = 4, LEVEL_TO_PLAN = { easy: 'P1', moderate: 'P2', advanced: 'P3' };
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  learn: svg('<path d="M7 10a5 5 0 0 1 10 0c0 3-3 3.5-3 6.5a2.5 2.5 0 0 1-5 0"/><path d="M10 10a2 2 0 0 1 4 0"/>'),
  review: svg('<path d="M9 4h6v3H9zM8 5H6v15h12V5h-2"/><path d="m9 13 2 2 4-4"/>'),
  repeat: svg('<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  check: svg('<path d="m5 12 4 4L19 6"/>'),
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="#facc15" stroke="#d97706" stroke-width="1.2" stroke-linejoin="round"/></svg>'
};
const COLORS = ['#0ea5e9', '#22c55e', '#a855f7', '#f97316', '#ec4899'];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// sets(goalId) → the list of sets (arrays of sound ids) that goal uses, or null when the goal is not on the road.
// friendly: { L1: 'نكتشف الأصوات', … } — what parents see for each long-term goal.
export function createRoad({ sets, friendly = {}, image }) {
  const P = () => window.SoundProgress, G = () => window.InterventionGoals;
  const load = () => { const m = P()?.detail?.('road'); return { plays: { ...(m?.plays || {}) }, list: (m?.list || []).map(d => ({ ...d })) }; };
  const save = map => P()?.saveDetail?.('road', { ...map, owner: P()?.active?.()?.id });
  const parent = () => { try { return JSON.parse(localStorage.getItem('speech-entry-v1'))?.mode === 'parent'; } catch { return false; } };
  const therapist = () => !parent() && !!window.InterventionPlan?.isActive?.();
  function stations() {
    const g = G(); if (!g) return [];
    const saved = P()?.intervention?.(), level = P()?.active?.()?.level || 'easy';
    let ids = (saved?.goals || []).map(x => x.id);
    if (!ids.some(id => sets(id))) ids = g.PLANS.find(p => p.id === LEVEL_TO_PLAN[level])?.goals || g.PLANS[0]?.goals || [];
    const order = g.GOALS.flatMap(x => x.short.map(s => s.id));
    let est = {}; try { est = g.estimate(P().active()) || {}; } catch {}
    return ids.filter(id => sets(id)?.length).sort((a, b) => order.indexOf(a) - order.indexOf(b)).map(id => {
      const short = g.short(id), goal = saved?.goals?.find(x => x.id === id), e = est[id];
      const manualAt = goal?.history?.length ? goal.history.at(-1).date : null;
      const manualFirst = goal?.rating != null && (!e?.last || (manualAt && manualAt >= e.last));
      const percent = manualFirst ? goal.rating : e?.percent ?? goal?.rating ?? null;
      return { id, long: short.long.id, text: short.text, title: short.long.title, percent, achieved: !!(goal?.achieved || e?.achieved) || (percent != null && percent >= g.ACHIEVED) };
    });
  }
  const current = list => list.find(s => !s.achieved) || list.at(-1) || null;
  function nextDay(map = load(), list = stations()) {
    const last = map.list.at(-1);
    if (last && !last.done) return last;
    const station = current(list), n = map.list.filter(d => d.type !== 'review').length + 1;
    if (last?.type === 'review' && last.wrong?.length) {
      const keys = [...last.wrong]; for (const k of last.keys) { if (keys.length >= 2) break; if (!keys.includes(k)) keys.push(k); }
      return { type: 'repeat', n, station: station?.id || null, keys };
    }
    const since = []; for (let i = map.list.length - 1; i >= 0 && map.list[i].type !== 'review'; i--) since.unshift(map.list[i]);
    if (since.filter(d => d.type === 'learn').length >= REVIEW_EVERY) return { type: 'review', n: null, station: station?.id || null, keys: [...new Set(since.flatMap(d => d.keys))].slice(0, 10) };
    if (!station) return null;
    const pool = sets(station.id), plays = map.plays[station.id] || 0;
    return { type: 'learn', n, station: station.id, keys: [...pool[plays % pool.length]] };
  }
  // The day the app's route should run now (set by start()), or null.
  function pending() { const d = load().list.at(-1); return d && !d.done && d.started ? d : null; }
  function start(next) {
    const map = load(), day = { ...next, id: next.id || `day-${Date.now()}`, started: new Date().toISOString() };
    if (map.list.at(-1) && !map.list.at(-1).done) map.list[map.list.length - 1] = day; else map.list.push(day);
    save(map); return day;
  }
  // The route finished the day: keep the missed sounds (review → «نعيد»), count the station's set as played.
  function finish(missed = []) {
    const map = load(), day = map.list.at(-1); if (!day || day.done) return;
    day.done = new Date().toISOString(); day.wrong = day.keys.filter(k => missed.includes(k));
    if (day.type === 'learn' && day.station) map.plays[day.station] = (map.plays[day.station] || 0) + 1;
    save(map);
  }
  const title = d => d.type === 'review' ? 'مراجعة' : d.type === 'repeat' ? `اليوم ${d.n} · نعيد` : `اليوم ${d.n}`;
  // 2026-12-01: the parents' message after today's road day (share or copy), shown on top of the map.
  function parentsCard(map, before, text) {
    document.querySelector('.road-parents')?.remove();
    const day = map.list.filter(d => d.done).at(-1); if (!day || String(day.done).slice(0, 10) !== new Date().toISOString().slice(0, 10)) return;
    const message = text(day);
    const card = document.createElement('section'); card.className = 'road-parents'; card.setAttribute('aria-label', 'رسالة الأهل');
    card.innerHTML = '<h2>رسالة الأهل لليوم</h2><p></p><div><button type="button" data-share>مشاركة</button><button type="button" data-copy>نسخ</button></div>';
    card.querySelector('p').textContent = message;
    const sentHome = () => window.SuiteChild?.sentHome?.(document.querySelector('script[data-app]')?.dataset.app, P()?.active?.()?.id, message); // also on the parents' board
    card.querySelector('[data-share]').onclick = () => navigator.share ? navigator.share({ text: message }).then(sentHome).catch(() => {}) : sentHome() || window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    card.querySelector('[data-copy]').onclick = async event => { try { await navigator.clipboard.writeText(message); sentHome(); event.target.textContent = 'نُسخ'; } catch {} };
    before.before(card);
  }
  // Draws the path into host; onStart(day) runs the app's route.
  function render(host, onStart) {
    const map = load(), list = stations(), next = nextDay(map, list);
    parentsCard(map, host, () => { const name = P()?.active?.()?.name || ''; return `مرحباً! اليوم تدرّب ${name} على الاستماع لأصوات جديدة.\nبالبيت: انتبهوا معه للأصوات من حوله (الباب، الماء، الحيوانات) وقولوا اسم كل صوت، وشجّعوه كلما انتبه.`; });
    const colorOf = id => COLORS[Math.max(0, list.findIndex(s => s.id === id)) % COLORS.length];
    const future = []; let learns = 0, n = next?.n || map.list.filter(d => d.type !== 'review').length + 1;
    for (let i = map.list.length - 1; i >= 0 && map.list[i].type !== 'review'; i--) if (map.list[i].type === 'learn' && map.list[i].done) learns++;
    if (next?.type === 'learn') learns++;
    for (let i = 0; i < 3; i++) {
      if (next?.type === 'review' && i === 0) { future.push({ type: 'learn', n, future: true }); learns = 1; n++; continue; }
      if (learns >= REVIEW_EVERY) { future.push({ type: 'review', future: true }); learns = 0; } else { n++; future.push({ type: 'learn', n, future: true }); learns++; }
    }
    const days = [...map.list.filter(d => d.done), ...(next ? [{ ...next, now: true }] : []), ...future];
    host.innerHTML = '<div class="road-path"></div>'; const path = host.firstElementChild; let lastStation = null;
    days.forEach((d, i) => {
      const station = list.find(s => s.id === d.station);
      if (station && station.id !== lastStation && d.type === 'learn') {
        const sign = document.createElement('div'); sign.className = 'road-sign'; sign.style.setProperty('--c', colorOf(station.id));
        sign.innerHTML = `<span class="road-sign-icon">${ICON.learn}</span><span><strong>${esc(therapist() ? station.text : friendly[station.long] || station.title)}</strong>${therapist() && station.percent != null ? `<small dir="ltr">${station.percent}%</small>` : ''}</span>${station.achieved ? `<i class="road-star">${ICON.star}</i>` : ''}`;
        path.append(sign); lastStation = station.id;
      }
      const color = d.type === 'review' ? '#eab308' : d.type === 'repeat' ? '#ef4444' : colorOf(d.station || next?.station);
      const b = document.createElement('button'); b.type = 'button'; b.className = `road-day ${d.done ? 'done' : d.now ? 'now' : 'future'} side-${i % 2 ? 'b' : 'a'}`;
      b.style.setProperty('--c', color); b.style.setProperty('--i', i);
      b.innerHTML = `<span class="road-dot">${d.future ? ICON.lock : ICON[d.type] || ICON.learn}${d.done ? `<i class="road-check">${ICON.check}</i>` : ''}</span><span class="road-label">${esc(title(d))}${d.done ? `<small>${new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'short' }).format(new Date(d.done))}</small>` : d.now ? '<small>نحن هنا</small>' : ''}</span>`;
      b.setAttribute('aria-label', `${title(d)}${d.done ? '، تم' : d.now ? '، اليوم' : '، لاحقاً'}`);
      if (d.future) b.disabled = true;
      else if (d.now) b.onclick = () => onStart(start(next));
      else b.onclick = () => { const dlg = document.createElement('dialog'); dlg.className = 'road-sheet'; dlg.dir = 'rtl'; dlg.innerHTML = `<div class="road-sheet-body"><h2>${esc(title(d))}</h2><div class="road-cards">${d.keys.map(k => `<figure class="road-card"><img src="${esc(image(k))}" alt=""></figure>`).join('')}</div>${d.wrong?.length ? '<p class="road-note">بعض الأصوات رجعت على الطريق.</p>' : '<p class="road-note good">كل الأصوات تمام</p>'}</div><button type="button" class="road-sheet-close">تم</button>`; dlg.querySelector('button').onclick = () => dlg.close(); dlg.addEventListener('close', () => dlg.remove()); document.body.append(dlg); dlg.showModal(); };
      path.append(b);
    });
    requestAnimationFrame(() => document.querySelector('.road-parents') ? scrollTo(0, 0) : path.querySelector('.road-day.now')?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
    return next;
  }
  return { stations, nextDay, pending, start, finish, render, load };
}
