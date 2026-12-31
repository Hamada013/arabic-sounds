/* One player for every recording. iPhones and iPads only let a page play by itself a player that already played after a tap,
 * so there is one player for the whole app: the first tap opens it, and each clip is loaded into it. */
(() => {
    'use strict';
    const QUIET = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
    const player = new Audio(); player.preload = 'auto'; let turn = 0, end = null, opened = false, ctx = null;
    function open() { if (opened) return; opened = true; if (player.src) return; player.src = QUIET; player.play().catch(() => { opened = false; }); }
    const clip = src => new Promise(done => {
        const finish = end = () => { if (end === finish) end = null; clearTimeout(limit); player.onended = player.onerror = null; done(); }, limit = setTimeout(finish, 9000);
        player.onended = player.onerror = finish; player.src = src; player.play().catch(error => { if (error?.name !== 'AbortError' && end === finish) finish(); });
    });
    /** Plays the clips one after the other; a number is a pause in milliseconds. A new call or hush() stops the last one. */
    async function play(...list) { const mine = ++turn; stop(); for (const item of list.filter(Boolean)) { if (mine !== turn) return; if (typeof item === 'number') await new Promise(r => setTimeout(r, item)); else await clip(item); } }
    function stop() { player.pause(); end?.(); }
    const hush = () => { turn++; stop(); };
    function tone(list) { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); for (const [f, at, len = .16] of list) { const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + at; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.13, s + .015); g.gain.exponentialRampToValueAtTime(.001, s + len); o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + len + .02); } } catch { /* no sound on this device */ } }
    document.addEventListener('click', open, true); document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); }); // a hidden page stays silent
    window.Sound = { play, hush, tap: () => tone([[520, 0, .08]]), good: () => tone([[660, 0], [880, .1, .22]]), soft: () => tone([[300, 0, .14]]), win: () => tone([[523, 0], [659, .11], [784, .22], [1047, .33, .35]]), step: n => tone([[330 * 2 ** (n * 2 / 12), 0, .11]]) }; // step: one note higher for every wagon
})();
