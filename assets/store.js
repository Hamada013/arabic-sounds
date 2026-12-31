/* Children, their level and sessions, saved in this browser under arabicsounds-children-v1 (the shape assets/accounts.js and
 * assets/speech-sync.js read). This app owns only child.soundApps.arabicsounds: { sessions, intervention, en: { intervention } }.
 * Sessions of both languages are in one list, the English ones carry lang: 'en'; each language has its own plan.
 * A session is saved after every answer, and only when a child's account is open. */
((root) => {
    'use strict';
    const KEY = 'arabicsounds-children-v1', APP = 'arabicsounds', LEVELS = ['easy', 'moderate', 'advanced'], EN = root.AppLang?.lang === 'en';
    // What the level sets: questions in a game, pairs in the memory game, how many vowels a sound is heard with (never the child's age).
    const PLAN = { easy: { items: 4, pairs: 2, vowels: 1 }, moderate: { items: 6, pairs: 3, vowels: 2 }, advanced: { items: 8, pairs: 4, vowels: 4 } };
    const normalize = name => String(name || '').normalize('NFKC').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
    function read() { try { const data = JSON.parse(localStorage.getItem(KEY)); if (data?.schema === 1 && Array.isArray(data.children)) return data; } catch { /* nothing saved */ } return { schema: 1, children: [], active: null, deletedChildren: {} }; }
    function write(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } }
    const active = () => { const data = read(); return data.children.find(child => child.id === data.active) || null; }, box = child => child?.soundApps?.[APP] || {};
    function change(fn, id) { const data = read(), child = data.children.find(entry => entry.id === (id || data.active)); if (!child) return false; fn(child, (child.soundApps ||= {})[APP] ||= {}); return write(data); }
    function select(id) { const data = read(); if (!data.children.some(child => child.id === id)) return false; data.active = id; return write(data); }
    function signIn(name) {
        name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (!name) return null;
        const data = read(); let child = data.children.find(entry => normalize(entry.name) === normalize(name));
        if (!child) { child = { id: crypto.randomUUID?.() || `c${Date.now()}${Math.random().toString(36).slice(2, 8)}`, name, created: new Date().toISOString(), level: 'easy', role: 'child', soundApps: { [APP]: { sessions: [], intervention: null } } }; data.children.push(child); }
        data.active = child.id; return write(data) ? child : null;
    }
    const saveSession = session => change((child, own) => { const list = own.sessions ||= [], at = list.findIndex(entry => entry.id === session.id); if (at < 0) list.push(session); else list[at] = session; while (list.length > 400 || JSON.stringify(list).length > 5e5) list.shift(); }); // the clinic takes up to a million letters a child
    const level = () => { const own = active()?.level; return LEVELS.includes(own) ? own : 'easy'; }, setLevel = (id, value) => LEVELS.includes(value) && change(child => { child.level = value; }, id);
    const intervention = () => (EN ? box(active()).en?.intervention : box(active()).intervention) || null, saveIntervention = plan => change((child, own) => { if (EN) (own.en ||= {}).intervention = plan; else own.intervention = plan; });
    root.SoundProgress = { KEY, PLAN, children: () => read().children, active, select, signIn, saveSession, level, setLevel, plan: () => PLAN[level()], intervention, saveIntervention };
})(globalThis);
