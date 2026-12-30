/* app.js — motor de sudo aprobar: ruta flexible (saltos, pruebas de nivel), repetición espaciada,
   tipos de pregunta, terminal con corrección automática, sesiones, retos, tarjetas, paleta Ctrl+K,
   microinteracciones (transiciones, sonido, confeti, XP animado) y ajustes. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const pick = a => a[Math.floor(Math.random() * a.length)];
const DAY = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
const dkey = d => new Date(d * 86400000).toISOString().slice(0, 10);
const fmt2 = n => n.toFixed(2).replace('.', ',');
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
// estado de una vista guardado aparte (filtros, pestañas, borradores): lo carga en obj y devuelve la función que lo guarda
function persist(key, obj) { try { Object.assign(obj, JSON.parse(localStorage.getItem(LS + key) || '{}')); } catch (e) { /* sin almacenamiento */ } return () => { try { localStorage.setItem(LS + key, JSON.stringify(obj)); } catch (e) { /* */ } }; }
const fmtDay = d => new Date(d * 86400000).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const REDUCED = () => { if (document.documentElement.dataset.motion === 'reduce') return true; try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ');
const nrm = s => strip(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/* ================= DATOS ================= */
const BANK = window.BANK;
const UNITS = (window.UNITS || []).slice().sort((a, b) => a.order - b.order);
const TOPIC = Object.assign({}, BANK.TOPIC);
const Q = {}; const LESSONS = []; const LBYID = {};
UNITS.forEach(u => {
  u.lessons.forEach((l, li) => { l.unit = u; l.idx = li; LESSONS.push(l); LBYID[l.id] = l; let qn = 0, tn = 0, pn = 0;
    l.steps.forEach(s => { if (s.k === 'q' || s.k === 'term') { s.id = s.id || l.id + (s.k === 'term' ? '-t' + (++tn) : '-q' + (++qn)); s.unit = u.id; s.ref = l.id; if (s.k === 'term') s.type = 'term'; Q[s.id] = s; }
      if (s.k === 'predict') { s.id = s.id || l.id + '-p' + (++pn); s.ref = l.id; s.unit = u.id; } }); });
  u.boss = (u.bossKey ? BANK.BOSS[u.bossKey] : u.bossQs || []).map((q, i) => { q.label = q.label || 'Boss ' + u.n + ' · ' + (i + 1); q.unit = u.id; q.src = 'boss'; q.type = q.type || (q.o ? 'mc' : 'fill'); Q[q.id] = q; return q; });
  (u.practice || []).forEach((q, i) => { q.unit = u.id; q.src = 'bank'; q.label = q.label || 'Práctica ' + u.n + ' · ' + (i + 1); q.type = q.type || (q.o ? 'mc' : 'fill'); Q[q.id] = q; });
});
BANK.SIM.forEach(q => { q.unit = 'u' + q.t; q.src = 'sim'; Q[q.id] = q; });
(window.SIMDEF || []).forEach((q, i) => { q.unit = 'u' + q.t; q.src = 'def'; q.label = 'Simulacro definitivo · ' + (i + 1); Q[q.id] = q; });
// preguntas del simulacro del 2.º parcial: las de desarrollo sólo se leen en la pestaña Resueltas
const CAPQ = (window.SIM2 || []).map(q => { q.id = 's2-' + String(q.n).padStart(2, '0'); q.unit = 'u' + q.t; q.src = 'cap'; q.label = 'Simulacro 2.º parcial · pregunta ' + q.n; if (q.type !== 'open') Q[q.id] = q; return q; });
function PN(t) { return 'P' + String(t).padStart(2, '0'); }
// 3.er parcial: cuestiones del roadmap (oficiales y nuevas) y scripts resueltos (p3data.js)
const P3 = window.P3 || { slots: [], tests: [], sims: [], selfcheck: [] }; const P3S = window.P3S || [];
P3.tests.forEach(q => { q.from = q.src; q.src = 'p3'; q.type = 'mc'; q.unit = 'u' + q.t; q.n = q.id.slice(3); q.label = '3.er parcial · ' + q.r; Q[q.id] = q; });
// 4.º parcial (P10 y P11, con arrastre de P07–P09): cuestiones del roadmap y scripts resueltos (p4data.js)
const P4 = window.P4 || { slots: [], tests: [], sims: [], selfcheck: [], templates: [] }; const P4S = window.P4S || [];
P4.tests.forEach(q => { q.from = q.src; q.src = 'p4'; q.type = 'mc'; q.unit = 'u' + q.t; q.n = q.id.slice(3); q.label = '4.º parcial · ' + q.r; Q[q.id] = q; });
const ALLFLASH = BANK.FLASH.map(f => ({ u: 'u' + f[0], f: f[1], b: f[2] })).concat(...UNITS.map(u => (u.flash || []).map(f => ({ u: u.id, f: f[0], b: f[1] }))));
const unitOf = id => UNITS.find(u => u.id === id);
const QUICK = ['mc', 'tf', 'multi', 'fill', 'order', 'match'];

/* ================= ESTADO ================= */
const LS = 'sudoaprobar-v2';
function blank() { return { xp: 0, xpDay: {}, goal: 50, lessons: {}, cards: {}, rq: {},retos: { perm: 0, umask: 0, glob: 0, fork: 0, dpkg: 0, acct: 0, vm: 0, cond: 0, vars: 0, arit: 0, vueltas: 0, cadenas: 0 }, badges: {}, flash: {}, examDate: '', unlockAll: false, feyn: {}, bestRun: 0, run: 0, exams: [], sound: true, vibe: true, onboarded: false, freezes: 1, frozen: {}, lastSeen: 0, openUnits: {},
  packs: { p1: { done: false, doneAt: 0, chests: {} }, p2: { done: false, doneAt: 0, chests: {} }, p3: { done: false, doneAt: 0, chests: {} }, p4: { done: false, doneAt: 0, chests: {} } }, pathMode: 'classic', activePack: '' }; }
let S = blank();
try { const r = localStorage.getItem(LS); if (r) S = Object.assign(blank(), JSON.parse(r)); } catch (e) { /* sin almacenamiento */ }
S.packs = Object.assign(blank().packs, S.packs); S.retos = Object.assign(blank().retos, S.retos);
let BOOTED = false;
function save() { if (BOOTED) S.savedAt = Math.max(Date.now(), (S.savedAt || 0) + 1); try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { /* sin almacenamiento */ } if (BOOTED) syncSoon(); }
const LEVELS = [['nobody', 0], ['invitado', 120], ['alumno', 350], ['grupo', 750], ['sudoer', 1300], ['root', 2000]];
const levelOf = xp => { let i = 0; LEVELS.forEach((l, k) => { if (xp >= l[1]) i = k; }); return i; };
const todayXP = () => S.xpDay[dkey(DAY())] || 0;
const dayOk = d => (S.xpDay[dkey(d)] || 0) >= S.goal || !!S.frozen[dkey(d)];
function streakDays() { const d = DAY(); let n = 0, k = d; if (!dayOk(k)) k--; while (dayOk(k) && n < 3650) { n++; k--; } return n; }
/* protector de racha: si ayer no llegaste a la meta pero venías con racha, se gasta uno automáticamente */
(function applyFreeze() {
  const d = DAY(); if (S.lastSeen && S.lastSeen < d) {
    for (let k = Math.max(S.lastSeen, d - 3); k < d; k++) { if (!dayOk(k) && dayOk(k - 1) && S.freezes > 0) { S.freezes--; S.frozen[dkey(k)] = 1; S._froze = true; } }
  }
  S.lastSeen = d; save();
})();

/* ================= MICROINTERACCIONES ================= */
let AC = null;
function tone(seq) {
  if (!S.sound) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t0 = AC.currentTime;
    seq.forEach(([f, d, start, type, vol]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0 + start);
      g.gain.setValueAtTime(0.0001, t0 + start); g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + start + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + d);
      o.connect(g); g.connect(AC.destination); o.start(t0 + start); o.stop(t0 + start + d + 0.02); }); } catch (e) { /* sin audio */ }
}
const SFX = {
  ok: c => { const b = 660 * Math.pow(1.06, Math.min(c || 0, 8)); tone([[b, .12, 0], [b * 1.5, .22, .08]]); },
  ko: () => tone([[330, .16, 0, 'triangle', .09], [247, .26, .12, 'triangle', .08]]),
  tap: () => tone([[880, .04, 0, 'sine', .03]]),
  done: () => tone([[523, .14, 0], [659, .14, .11], [784, .14, .22], [1047, .35, .33]]),
  level: () => tone([[392, .12, 0], [523, .12, .1], [659, .12, .2], [784, .12, .3], [1047, .5, .4]])
};
function buzz(p) { if (S.vibe && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* */ } } }
/* transición de vista nativa; si el navegador no llega a ejecutar la actualización (pestaña en segundo plano), se aplica igualmente */
let PUERTA = null; // origen de la transición al cambiar entre Prácticas y Teoría (Puertas): un círculo que se abre desde el botón
function vt(fn) { let ran = false; const once = () => { if (!ran) { ran = true; fn(); } }; const pu = PUERTA; PUERTA = null;
  if (document.startViewTransition && !REDUCED()) { try { const H = document.documentElement; if (pu) H.classList.add('nx-puerta'); const vt = document.startViewTransition(once);
      if (pu) { const quita = () => H.classList.remove('nx-puerta'); vt.ready.then(() => { const r = Math.hypot(Math.max(pu.x, innerWidth - pu.x), Math.max(pu.y, innerHeight - pu.y)) + 20, o = ' at ' + Math.round(pu.x) + 'px ' + Math.round(pu.y) + 'px)'; const a = H.animate({ clipPath: ['circle(0px' + o, 'circle(' + Math.round(r * .55) + 'px' + o, 'circle(' + Math.round(r) + 'px' + o] }, { duration: 720, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }); a.finished.then(quita, quita); }, quita); vt.finished.then(quita, quita); } [vt.ready, vt.finished, vt.updateCallbackDone].forEach(x => x && x.catch(() => {})); setTimeout(once, 350); return; } catch (e) { /* */ } } once(); }
function countTo(node, from, to, ms) { if (!node) return; if (REDUCED() || from === to) { node.textContent = to; return; } const t0 = performance.now(); ms = ms || 700;
  const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); node.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
function confetti(kind) {
  if (REDUCED()) return;
  if (typeof window.confetti === 'function') {
    const c = window.confetti, base = { disableForReducedMotion: true, zIndex: 120, colors: ['#e95420', '#8ae234', '#ff8a5c', '#8fb8ea', '#e8b551', '#d39cc5'] };
    if (kind === 'big') { c(Object.assign({}, base, { particleCount: 120, spread: 90, origin: { y: .6 } })); setTimeout(() => { c(Object.assign({}, base, { particleCount: 60, angle: 60, spread: 60, origin: { x: 0 } })); c(Object.assign({}, base, { particleCount: 60, angle: 120, spread: 60, origin: { x: 1 } })); }, 220); }
    else c(Object.assign({}, base, { particleCount: 70, spread: 70, origin: { y: .7 } }));
    return;
  }
  const cv = el('canvas', 'confetti'); document.body.appendChild(cv); const x = cv.getContext('2d'); if (!x) { cv.remove(); return; } cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#e95420', '#8ae234', '#5e2750', '#ff8a5c', '#8fb8ea', '#e8b551'];
  const ps = Array.from({ length: 110 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .4, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 4, s: 4 + Math.random() * 5, c: pick(cols), r: Math.random() * 6 }));
  let f = 0; (function tick() { x.clearRect(0, 0, cv.width, cv.height); ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); x.restore(); }); if (++f < 90) requestAnimationFrame(tick); else cv.remove(); })();
}
function flyXP(n) {
  const tgt = $('#xpTxt'); if (!tgt || REDUCED() || !document.body.animate) return;
  const r = tgt.getBoundingClientRect(); const chip = el('div', 'flyxp', '+' + n + ' XP'); document.body.appendChild(chip);
  const sx = innerWidth / 2 - 30, sy = innerHeight - 170;
  chip.animate([{ transform: `translate(${sx}px,${sy}px) scale(1)`, opacity: 0 }, { transform: `translate(${sx}px,${sy - 30}px) scale(1.15)`, opacity: 1, offset: .25 }, { transform: `translate(${r.left}px,${r.top}px) scale(.6)`, opacity: .2 }], { duration: 900, easing: 'cubic-bezier(.2,0,0,1)' }).onfinish = () => { chip.remove(); tgt.parentElement.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300 }); };
}
function notice(title, sub) {
  let z = $('#notices'); if (!z) { z = el('div', 'notices'); z.id = 'notices'; z.setAttribute('role', 'status'); document.body.appendChild(z); }
  const t = el('div', 'notice', '<b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '')); z.appendChild(t); while (z.children.length > 2) z.firstChild.remove();
  const bye = () => { t.classList.add('out'); setTimeout(() => t.remove(), 220); }; t.onclick = bye; setTimeout(bye, 4200);
}
function toast(msg, big) { const z = $('#toasts'); const t = el('div', 'toast' + (big ? ' big' : ''), msg); z.appendChild(t); while (z.children.length > 3) z.firstChild.remove(); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, big ? 3200 : 1700); }

let CALLA = 0, PEND = false; // fase C: dentro de una sesión el confeti espera al resultado y solo sale si la nota es buena
function fiesta(baja) { if (CALLA || baja) PEND = PEND || !baja && !!CALLA; else confetti('big'); }
function addXP(n, why, quiet, baja) {
  if (!n) return; const k = dkey(DAY()); const before = levelOf(S.xp); const wasGoal = todayXP() >= S.goal; const x0 = S.xp;
  S.xp += n; S.xpDay[k] = (S.xpDay[k] || 0) + n;
  if (!quiet) { if (!REDUCED() && document.body.animate) flyXP(n); else toast('+' + n + ' XP' + (why ? ' · ' + why : '')); }
  const after = levelOf(S.xp); if (after > before) { levelUp(after); SFX.level(); fiesta(baja); }
  if (!wasGoal && todayXP() >= S.goal) { const st = streakDays(); let extra = ''; if (st > 0 && st % 5 === 0 && S.freezes < 2) { S.freezes++; extra = ' Ganas un protector de racha.'; } toast('Meta diaria cumplida. Racha: ' + st + (st === 1 ? ' día.' : ' días.') + extra, true); fiesta(baja); }
  save(); header(x0); badges();
}
function header(xpFrom) {
  const li = levelOf(S.xp), name = LEVELS[li][0], root = li === LEVELS.length - 1;
  $('#prompt').innerHTML = '<span class="u">' + name + '@so-lab01</span>:<span class="p">~</span>' + (root ? '#' : '$') + ' sudo aprobar<span class="cursor" aria-hidden="true"></span>';
  if (xpFrom != null) setTimeout(() => countTo($('#xpTxt'), xpFrom, S.xp, 600), REDUCED() ? 0 : 800); else $('#xpTxt').textContent = S.xp;
  { const st = streakDays(), lb = $('#streakStat .lbl'); $('#streakTxt').textContent = st; if (lb) lb.textContent = st === 1 ? ' día' : ' días'; } $('#streakStat').title = 'Días seguidos cumpliendo la meta. Protectores de racha: ' + S.freezes;
  const t = todayXP(); $('#goalTxt').textContent = t + '/' + S.goal; $('#miniRing').setAttribute('stroke-dashoffset', 56.5 * (1 - Math.min(1, t / S.goal)));
  const nl = LEVELS[li + 1], fr = nl ? (S.xp - LEVELS[li][1]) / (nl[1] - LEVELS[li][1]) : 1; const lf = $('#lvlFill');
  if (lf) { lf.style.width = Math.round(fr * 100) + '%'; $('#lvlNow').textContent = 'nivel ' + (li + 1) + ' · ' + name; $('#lvlNext').textContent = nl ? (nl[1] - S.xp) + ' XP para ' + nl[0] : 'rango máximo'; }
  const due = dueIds().length; const p = $('#duePill'); p.hidden = !due; p.textContent = due;
}

/* ================= REPETICIÓN ESPACIADA Y DOMINIO ================= */
const IVL = [0, 1, 3, 7, 14, 30];
// quietFix: el motor de examen enseña el aviso de «corregida» en su propia pantalla
function grade(id, ok, conf, silent, quietFix) {
  const d = DAY(); const c = S.cards[id] || { b: 0, due: d, n: 0, w: 0, hc: 0 }; const fixed = ok && c.n > 0 && c.ok === false;
  const wasDue = c.n > 0 && c.due <= d; c.n++; c.last = d; let xp = 0;
  if (ok) { dly().ok++; xp = c.n === 1 ? 8 : wasDue ? 6 : 2; c.b = Math.min(5, c.b + 1); c.due = d + IVL[c.b]; S.run++; if (S.run > S.bestRun) S.bestRun = S.run; }
  else { c.w++; c.b = 1; c.due = d + 1; if (conf) c.hc++; S.run = 0; }
  c.ok = ok; if (fixed) c.fx = (c.fx || 0) + 1; S.cards[id] = c; save();
  if (fixed && !quietFix) toast(FIXMSG);
  if (xp && !silent) addXP(xp); else if (xp) addXP(xp, '', true); else header();
  return c;
}
function dueIds() { const d = DAY(); return Object.keys(S.cards).filter(id => Q[id] && S.cards[id].due <= d && S.cards[id].b < 5); }
function lessonQs(l) { return Object.keys(Q).filter(id => Q[id].ref === l.id); }
function strengthOfLesson(l) {
  const seen = lessonQs(l).filter(id => S.cards[id]); if (!seen.length) return null;
  return seen.reduce((s, id) => s + (S.cards[id].ok ? Math.min(1, S.cards[id].b / 3) : 0), 0) / seen.length;
}
/* niveles de dominio al estilo Khan Academy: sin empezar → visto → familiar → competente → dominado */
function mastery(l) {
  const s = strengthOfLesson(l), st = S.lessons[l.id];
  if (s == null) return st && st.skipped ? { k: 1, t: 'Saltada' } : st && st.done ? { k: 1, t: 'Vista' } : { k: 0, t: 'Sin empezar' };
  if (s >= .95) return { k: 4, t: 'Dominada' }; if (s >= .75) return { k: 3, t: 'Competente' }; if (s >= .45) return { k: 2, t: 'Familiar' }; return { k: 1, t: 'Vista' };
}
function unitProgress(u) { const ls = u.lessons; const done = ls.filter(l => S.lessons[l.id] && S.lessons[l.id].done).length; const b = u.boss.filter(q => S.cards[q.id] && S.cards[q.id].ok).length; return { done, n: ls.length, b, bn: u.boss.length, pct: Math.round((done + b / Math.max(1, u.boss.length) * 2) / (ls.length + 2) * 100) }; }
const isDone = l => !!(S.lessons[l.id] && S.lessons[l.id].done);
function isUnlocked(l) { if (S.unlockAll || l.idx === 0) return true; const i = LESSONS.indexOf(l); return isDone(LESSONS[i - 1]) || isDone(l); }
function nextLesson() { const c = LESSONS.filter(l => !isDone(l) && isUnlocked(l)); let k = -1; LESSONS.forEach((l, i) => { if (isDone(l) && !(S.lessons[l.id] || {}).skipped) k = i; }); return c.find(l => LESSONS.indexOf(l) > k) || c[0] || null; }
function currentUnit() { const nx = nextLesson(); return nx ? nx.unit : UNITS[UNITS.length - 1]; }

/* ================= LOGROS ================= */
const BADGES = [
  ['first', 'echo hola', 'Primera lección completada', () => Object.values(S.lessons).some(l => l.done && !l.skipped)],
  ['jump', 'goto', 'Saltar con una prueba superada', () => Object.values(S.lessons).some(l => l.skipped)],
  ['streak3', 'cron diario', '3 días seguidos de meta', () => streakDays() >= 3],
  ['streak7', 'uptime 7d', '7 días seguidos de meta', () => streakDays() >= 7],
  ['run10', 'racha x10', '10 aciertos seguidos', () => S.bestRun >= 10],
  ['run25', 'racha x25', '25 aciertos seguidos', () => S.bestRun >= 25],
  ['u1', 'P01 completa', 'Todas las lecciones de P01', () => unitDone('u1')], ['u2', 'P02 completa', 'Todas las lecciones de P02', () => unitDone('u2')], ['u3', 'P03 completa', 'Todas las lecciones de P03', () => unitDone('u3')],
  ['u4', 'P04 completa', 'Todas las lecciones de P04', () => unitDone('u4')], ['u5', 'P05 completa', 'Todas las lecciones de P05', () => unitDone('u5')], ['u6', 'P06 completa', 'Todas las lecciones de P06', () => unitDone('u6')],
  ['u7', 'P07 completa', 'Todas las lecciones de P07', () => unitDone('u7')], ['u8', 'P08 completa', 'Todas las lecciones de P08', () => unitDone('u8')], ['u9', 'P09 completa', 'Todas las lecciones de P09', () => unitDone('u9')], ['u10', 'P10 completa', 'Todas las lecciones de P10', () => unitDone('u10')], ['u11', 'P11 completa', 'Todas las lecciones de P11', () => unitDone('u11')],
  ['three', '★★★', '5 lecciones con tres estrellas', () => Object.values(S.lessons).filter(l => l.stars === 3).length >= 5],
  ['master', 'dominio', '5 lecciones en nivel «Dominada»', () => LESSONS.filter(l => mastery(l).k === 4).length >= 5],
  ['def', 'simulacro definitivo', 'Un 5 o más, con penalización, en el simulacro definitivo', () => S.exams.some(e => e.pk === 'def' && e.pen >= 5)],
  ['sim', 'simulacro 65/65', 'Todo el simulacro oficial acertado', () => BANK.SIM.every(q => S.cards[q.id] && S.cards[q.id].ok)],
  ['term', 'root shell', '15 ejercicios de terminal resueltos', () => Object.keys(S.cards).filter(id => Q[id] && Q[id].type === 'term' && S.cards[id].ok).length >= 15],
  ['retos', 'chmod 777', '40 retos generados acertados', () => Object.values(S.retos).reduce((a, b) => a + b, 0) >= 40],
  ['exam9', 'nota ≥ 9', 'Un 9 o más en un examen de 20+ preguntas', () => S.exams.some(e => e.n >= 20 && e.nota >= 9)],
  ['review', 'memoria larga', '50 preguntas en caja 3 o más', () => Object.values(S.cards).filter(c => c.b >= 3).length >= 50],
  ['pack1', '1.er parcial', 'Pack del 1.er parcial completado', () => S.packs.p1.done], ['pack2', '2.º parcial', 'Pack del 2.º parcial completado', () => S.packs.p2.done], ['pack3', '3.er parcial', 'Pack del 3.er parcial completado', () => S.packs.p3.done], ['pack4', '4.º parcial', 'Pack del 4.º parcial completado', () => S.packs.p4.done],
  ['root', 'root#', 'Llegar al nivel root', () => levelOf(S.xp) === LEVELS.length - 1]
];
function unitDone(id) { const u = unitOf(id); return u && u.lessons.every(l => isDone(l)); }
function badges() { BADGES.forEach(b => { if (!S.badges[b[0]] && b[3]()) { S.badges[b[0]] = DAY(); toast('Logro desbloqueado: ' + b[1], true); } }); save(); }

/* ================= PREGUNTAS ================= */
function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^\$\s*/, '').replace(/[“”«»]/g, '"').replace(/\s*([<>|&;])\s*/g, '$1').replace(/\s+/g, ' ').replace(/;$/, '').trim(); }
function shake(node) { if (node && node.animate && !REDUCED()) node.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 320, easing: 'ease-out' }); }
function pop(node) { if (node && node.animate && !REDUCED()) node.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2,0,0,1)' }); }
function renderQ(q, o) {
  o = o || {};
  const w = el('div', 'q' + (q.mono ? ' monoopts' : ''));
  if (q.q) w.appendChild(el('div', 'qtxt', q.q));
  if (q.code) { const pre = el('pre', 'code'); pre.textContent = q.code; w.appendChild(pre); }
  let conf = false;
  if (o.conf !== false && q.type !== 'term') {
    const cr = el('div', 'confrow'); const cb = el('button', 'conf', '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1l2 4.5 5 .5-3.8 3.3L12.4 15 8 12.3 3.6 15l1.2-5.7L1 6l5-.5z" fill="currentColor"/></svg> Estoy seguro'); cb.setAttribute('aria-pressed', 'false'); cb.title = 'Márcalo antes de responder si estás seguro: los errores seguros se repasan antes';
    cb.onclick = () => { conf = !conf; cb.setAttribute('aria-pressed', conf); SFX.tap(); }; cr.appendChild(cb); w.appendChild(cr); w._confBtn = cb;
  }
  const exp = el('div', 'exp', q.e || ''); exp.hidden = true;
  let done = false;
  const finish = (ok, extra, node) => {
    if (done) return; done = true;
    if (w._confBtn) w._confBtn.disabled = true;
    if (!o.exam) { exp.hidden = !q.e && !extra && !(!ok && conf); if (!ok && conf) exp.insertAdjacentHTML('afterbegin', '<div class="hyper"><b>Error con seguridad.</b> Son los errores que mejor se corrigen si te fijas ahora: lee la explicación con calma. Volverá mañana.</div>'); if (extra) exp.insertAdjacentHTML('afterbegin', extra);
      if (ok) { pop(node || w); } else { shake(node || w); buzz(60); } }
    o.onDone && o.onDone(ok, conf);
  };
  const T = q.type || (q.o ? 'mc' : q.blanks ? 'fill' : 'mc');
  if (T === 'mc' || T === 'tf') {
    const opts = T === 'tf' ? ['Verdadero', 'Falso'] : q.o; const ans = T === 'tf' ? (q.a ? 0 : 1) : q.a;
    // las opciones se barajan siempre: en el banco la correcta suele estar escrita la primera
    const order = o.shuffle !== false && T === 'mc' ? shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const box = el('div', T === 'tf' ? 'tf' : 'opts');
    order.forEach((i, pos) => { const b = el('button', 'opt', '<span class="k">' + 'ABCDEFGH'[pos] + '</span><span class="t"></span>'); if (q.html) b.lastChild.innerHTML = opts[i]; else b.lastChild.textContent = opts[i]; b.dataset.i = i;
      b.onclick = () => { if (done) return; const ok = i === ans; $$('.opt', box).forEach(x => { x.disabled = true; if (!o.exam) { if (+x.dataset.i === ans) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); } else if (x === b) x.setAttribute('aria-pressed', 'true'); }); finish(ok, '', b); };
      box.appendChild(b); });
    w.appendChild(box); w._keys = n => { const b = $$('.opt', box)[n]; if (b) b.click(); };
  } else if (T === 'multi') {
    const box = el('div', 'opts'); const sel = new Set();
    const order = o.shuffle !== false ? shuffle(q.o.map((_, i) => i)) : q.o.map((_, i) => i);
    order.forEach((i, pos) => { const t = q.o[i]; const b = el('button', 'opt', '<span class="k">' + 'ABCDEFGH'[pos] + '</span><span class="t"></span>'); if (q.html) b.lastChild.innerHTML = t; else b.lastChild.textContent = t; b.dataset.i = i; b.setAttribute('aria-pressed', 'false');
      b.onclick = () => { if (done) return; sel.has(i) ? sel.delete(i) : sel.add(i); b.setAttribute('aria-pressed', sel.has(i)); SFX.tap(); }; box.appendChild(b); });
    const hint = el('div', 'small muted', 'Marca todas las correctas y pulsa Comprobar.');
    const chk = el('button', 'btn', 'Comprobar'); chk.onclick = () => { if (done) return; const ok = q.a.length === sel.size && q.a.every(i => sel.has(i)); $$('.opt', box).forEach(x => { const i = +x.dataset.i; x.disabled = true; if (!o.exam) { if (q.a.includes(i)) x.classList.add('right'); else if (sel.has(i)) x.classList.add('wrong'); } }); chk.disabled = true; finish(ok, '', box); };
    w.append(hint, box, el('div', 'row')); w.lastChild.appendChild(chk); w._keys = n => { const b = $$('.opt', box)[n]; if (b) b.click(); }; w._enter = () => chk.click();
  } else if (T === 'fill') {
    const box = el('div', 'blanks');
    q.blanks.forEach(bl => { const bw = el('div', 'blank'); const idn = 'b' + Math.random().toString(36).slice(2);
      bw.innerHTML = '<label for="' + idn + '">' + bl.l + '</label><input class="inp" id="' + idn + '" autocomplete="off" spellcheck="false" autocapitalize="off"><div class="sol" hidden></div>'; box.appendChild(bw); });
    const row = el('div', 'row'); const chk = el('button', 'btn', 'Comprobar'); row.appendChild(chk);
    const self = el('div', 'row'); self.hidden = true;
    const okb = el('button', 'btn okb', 'Lo tenía bien'), kob = el('button', 'btn kob', 'Lo tenía mal');
    self.append(el('span', 'small muted', '¿Tu respuesta dice lo mismo que la solución?'), okb, kob);
    chk.onclick = () => { if (done) return; let all = true;
      $$('.blank', box).forEach((bw, k) => { const bl = q.blanks[k], v = $('input', bw).value, ok = v.trim() !== '' && bl.a.some(a => norm(a) === norm(v)); if (!ok) all = false;
        bw.classList.add(ok ? 'ok' : 'ko'); if (!o.exam) { const s = $('.sol', bw); s.hidden = false; s.innerHTML = (ok ? '✓ ' : 'Solución: ') + '<code></code>'; $('code', s).textContent = bl.s; } $('input', bw).readOnly = true; });
      chk.disabled = true; if (all || o.exam) finish(all, '', box); else self.hidden = false; };
    okb.onclick = () => { self.hidden = true; finish(true, '', box); }; kob.onclick = () => { self.hidden = true; finish(false, '', box); };
    box.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); const ins = $$('input', box); const i = ins.indexOf(e.target); if (i >= 0 && i < ins.length - 1) ins[i + 1].focus(); else chk.click(); } });
    w.append(box, row, self); w._enter = () => { if (!chk.disabled) chk.click(); };
    setTimeout(() => { const f = $('input', box); if (f && o.focus !== false) f.focus(); }, 30);
  } else if (T === 'cmd') {
    const bw = el('div', 'blank'); bw.innerHTML = '<label>' + (q.lbl || 'Escribe la orden') + '</label><input class="inp" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="' + (q.ph || '$ ') + '"><div class="sol" hidden></div>';
    const chk = el('button', 'btn', 'Comprobar'); const inp = $('input', bw);
    const run = () => { if (done) return; const v = inp.value.trim().replace(/^\$\s*/, '').replace(/\s+/g, ' '); const ok = q.a.some(r => new RegExp('^' + r + '$').test(v)); bw.classList.add(ok ? 'ok' : 'ko'); inp.readOnly = true; chk.disabled = true;
      if (!o.exam) { const s = $('.sol', bw); s.hidden = false; s.innerHTML = (ok ? '✓ Correcto. ' : 'Una solución válida: ') + '<code></code>'; $('code', s).textContent = q.s; } finish(ok, '', bw); };
    chk.onclick = run; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); run(); } };
    w.append(bw, el('div', 'row')); w.lastChild.appendChild(chk); setTimeout(() => { if (o.focus !== false) inp.focus(); }, 30);
  } else if (T === 'order') {
    const ans = el('div', 'tiles answer'); const bank = el('div', 'tiles'); const picked = [];
    const items = shuffle(q.items.map((t, i) => ({ t, i })));
    const draw = () => { ans.innerHTML = ''; picked.forEach((it, k) => { const b = el('button', 'tile'); b.textContent = it.t; b.onclick = () => { if (done) return; picked.splice(k, 1); SFX.tap(); draw(); }; ans.appendChild(b); });
      if (!picked.length) ans.appendChild(el('span', 'small muted', 'Pulsa las piezas en el orden correcto')); $$('.tile', bank).forEach(b => { b.disabled = picked.some(p => p.i === +b.dataset.i); }); };
    items.forEach(it => { const b = el('button', 'tile'); b.textContent = it.t; b.dataset.i = it.i; b.onclick = () => { if (done || b.disabled) return; picked.push(it); SFX.tap(); draw(); }; bank.appendChild(b); });
    const chk = el('button', 'btn', 'Comprobar');
    chk.onclick = () => { if (done) return; if (picked.length < q.items.length) { toast('Coloca todas las piezas'); shake(ans); return; } const got = picked.map(p => p.t).join('\n'); const ok = [q.items].concat(q.alt || []).some(v => v.join('\n') === got); ans.classList.add(ok ? 'ok' : 'ko'); chk.disabled = true;
      finish(ok, ok || o.exam ? '' : '<p><b>Orden correcto:</b> <code>' + esc(q.items.join(q.sep != null ? q.sep : '  →  ')) + '</code></p>', ans); };
    w.append(ans, bank, el('div', 'row')); w.lastChild.appendChild(chk); draw(); w._enter = () => chk.click();
  } else if (T === 'match') {
    const m = el('div', 'match'); const L = el('div', 'col'), R = el('div', 'col'); let selL = null, errors = 0, left = q.pairs.length;
    const rights = shuffle(q.pairs.map((p, i) => ({ t: p[1], i })));
    q.pairs.forEach((p, i) => { const b = el('button', 'mt'); b.innerHTML = p[0]; b.dataset.i = i; b.onclick = () => { if (done || b.classList.contains('done')) return; $$('.mt', L).forEach(x => x.setAttribute('aria-pressed', 'false')); selL = b; b.setAttribute('aria-pressed', 'true'); SFX.tap(); }; L.appendChild(b); });
    rights.forEach(r => { const b = el('button', 'mt'); b.innerHTML = r.t; b.onclick = () => { if (done || !selL || b.classList.contains('done')) return;
      if (q.pairs[+selL.dataset.i][1] === r.t) { selL.classList.add('done'); b.classList.add('done'); pop(b); selL.setAttribute('aria-pressed', 'false'); selL = null; if (--left === 0) finish(errors === 0, errors ? '<p>Has cometido ' + errors + ' emparejamiento(s) erróneo(s) por el camino.</p>' : '', m); else SFX.ok(0); }
      else { errors++; b.classList.add('bad'); shake(b); setTimeout(() => b.classList.remove('bad'), 450); } }; R.appendChild(b); });
    m.append(L, R); w.append(el('div', 'small muted', 'Pulsa un elemento de la izquierda y luego su pareja de la derecha.'), m);
  } else if (T === 'term') {
    w.appendChild(termTask(q, ok => finish(ok, '', w.querySelector('.task')), o));
  }
  w.appendChild(exp);
  w._done = () => done;
  return w;
}

/* ================= TERMINAL ================= */
const ERRRE = /^(bash: |E: |N: |dpkg: |dpkg-query: |\w[\w.-]*: (no se puede|fallo|falta|modo no|cambiando|el destino|-r no|no se permiten)|ls: |cat: |rm: no|mkdir: no|rmdir: |cp: |mv: |ln: |chmod: |touch: |find: |grep: |Error: |sh: |su: |No se ha encontrado la orden|sudo apt install|.*: orden no encontrada|\S+: línea \d+: |\S+: \d+: |cut: |sort: |awk: |du: |nano: |uniq: )/;
function promptHTML(sh) { if (sh.inputReq) return ''; if (sh.pending != null) return '<span class="pr">&gt;</span> '; const p = sh.prompt(); return '<span class="pr"><span class="u">' + esc(p.user) + '@' + p.host + '</span>:<span class="p">' + esc(p.path) + '</span>' + p.sym + '</span> '; }
const COMPL = ['nano', 'bash', 'sh', 'test', 'read', 'unset', 'export', 'cut', 'uniq', 'awk', 'du', 'sleep', 'which', 'basename', 'dirname', 'seq', 'expr', 'printf', 'source', 'ls', 'cd', 'pwd', 'mkdir', 'rmdir', 'touch', 'cat', 'echo', 'rm', 'cp', 'mv', 'ln', 'chmod', 'umask', 'stat', 'head', 'tail', 'wc', 'grep', 'sort', 'find', 'tree', 'whoami', 'id', 'su', 'sudo', 'exit', 'history', 'clear', 'apt', 'apt-get', 'dpkg', 'apt-mark', 'whereis', 'whatis', 'man', 'help', 'type', 'useradd', 'usermod', 'userdel', 'adduser', 'deluser', 'passwd', 'chage', 'groupadd', 'groupmod', 'groupdel', 'gpasswd', 'groups', 'newgrp', 'chown', 'chgrp', 'tar', 'who', 'bzip2', 'hostname', 'uname'];
function terminal(opts) {
  opts = opts || {};
  let sh = new LinuxShell({ setup: opts.setup });
  const box = el('div', 'termbox');
  const bar = el('div', 'termbar', '<i></i><i></i><i></i><span class="tt">' + esc(opts.title || 'alumno@so-lab01: ~') + '</span>');
  const reset = el('button', '', 'reiniciar'); reset.title = 'Vuelve al estado inicial'; bar.appendChild(reset);
  const out = el('div', 'termout'); out.setAttribute('aria-live', 'polite');
  const line = el('div', 'termline'); const pr = el('span'); const inp = el('input'); inp.setAttribute('aria-label', 'Orden'); inp.spellcheck = false; inp.autocapitalize = 'off'; inp.autocomplete = 'off';
  line.append(pr, inp); box.append(bar, out, line, el('div', 'termhint', 'Enter ejecuta · ↑ ↓ historial · Tab completa · Ctrl+C cancela · nano abre el editor'));
  let hi = -1, ed = null;
  const api = { el: box, get sh() { return sh; }, input: inp, print, run, reset: doReset, focus: () => (ed ? ed.ta : inp).focus(), get editor() { return ed; } };
  function print(html) { out.insertAdjacentHTML('beforeend', html); out.scrollTop = out.scrollHeight; }
  function setPr() { pr.innerHTML = promptHTML(sh); }
  function run(cmd, silentEcho) {
    if (!silentEcho) print('<div>' + promptHTML(sh) + esc(cmd) + '</div>');
    const res = sh.run(cmd);
    if (sh.clearReq) out.innerHTML = '';
    else if (res) print(res.split('\n').map(l => '<div' + (ERRRE.test(l) ? ' class="err"' : '') + '>' + (esc(l) || '&nbsp;') + '</div>').join(''));
    if (sh.editReq) { const r = sh.editReq; sh.editReq = null; openEditor(r); }
    setPr(); opts.onRun && opts.onRun(cmd, res, api); return res;
  }
  // editor integrado al estilo de nano: ^O guarda, ^X sale (pregunta si hay cambios sin guardar)
  function openEditor(r) {
    const box2 = el('div', 'nano');
    const head = el('div', 'nano-h', '<span>GNU nano 7.2</span><b>' + esc(r.name) + '</b><span class="nano-m"></span>');
    const ta = el('textarea', 'nano-t'); ta.value = r.data; ta.spellcheck = false; ta.setAttribute('aria-label', 'Editor de ' + r.name);
    const st = el('div', 'nano-s', r.isNew ? '[ Fichero nuevo ]' : '[ Leídas ' + (r.data ? r.data.replace(/\n$/, '').split('\n').length : 0) + ' líneas ]');
    const keys = el('div', 'nano-f');
    const kb = (k, t, fn) => { const b = el('button', '', '<kbd>' + k + '</kbd> ' + t); b.type = 'button'; b.onclick = () => { fn(); if (ed) ta.focus(); }; keys.appendChild(b); };
    let dirty = false, ask = false;
    const mark = () => { head.querySelector('.nano-m').textContent = dirty ? 'Modificado' : ''; };
    const save = () => { const err = sh.saveFile(r.path, ta.value); if (err) { st.textContent = '[ Error al escribir ' + r.name + ': ' + err + ' ]'; st.classList.add('bad'); return false; } const n = ta.value ? ta.value.replace(/\n$/, '').split('\n').length : 0; st.textContent = '[ ' + n + (n === 1 ? ' línea escrita' : ' líneas escritas') + ' ]'; st.classList.remove('bad'); dirty = false; mark(); opts.onRun && opts.onRun('nano ' + r.name, '', api); return true; };
    const close = () => { if (!ed) return; box2.remove(); ed = null; line.hidden = false; print('<div style="color:var(--term-dim)">(nano cerrado: ' + esc(r.name) + ')</div>'); setPr(); inp.focus(); opts.onRun && opts.onRun('nano ' + r.name, '', api); };
    const exit = () => { if (!dirty) { close(); return; } ask = true; st.textContent = '¿Guardar el búfer modificado? S = sí · N = no · Esc = cancelar'; st.classList.add('ask'); };
    kb('^O', 'Guardar', save); kb('^X', 'Salir', exit);
    ta.addEventListener('input', () => { if (!dirty) { dirty = true; mark(); } });
    ta.addEventListener('keydown', e => {
      e.stopPropagation();
      if (ask) { e.preventDefault(); const k = e.key.toLowerCase(); if (k === 's' || k === 'y') { ask = false; st.classList.remove('ask'); if (save()) close(); } else if (k === 'n') { ask = false; close(); } else if (k === 'escape' || (k === 'c' && e.ctrlKey)) { ask = false; st.classList.remove('ask'); st.textContent = '[ Cancelado ]'; } return; }
      if (e.ctrlKey && (e.key === 'o' || e.key === 'O' || e.key === 's')) { e.preventDefault(); save(); }
      else if (e.ctrlKey && (e.key === 'x' || e.key === 'X')) { e.preventDefault(); exit(); }
      else if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('\t', s, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
    });
    box2.append(head, ta, st, keys); line.hidden = true; box.insertBefore(box2, line);
    ed = { ta, save, exit, close, get dirty() { return dirty; } };
    setTimeout(() => ta.focus(), 20);
  }
  function doReset() { if (ed) { ed.close(); } sh = new LinuxShell({ setup: opts.setup }); out.innerHTML = ''; if (opts.intro) print('<div style="color:var(--term-dim)">' + opts.intro + '</div>'); setPr(); opts.onReset && opts.onReset(api); }
  reset.onclick = doReset;
  inp.addEventListener('keydown', e => {
    if (e.key === 'c' && e.ctrlKey && !inp.selectionEnd) { e.preventDefault(); const v = inp.value; inp.value = ''; print('<div>' + promptHTML(sh) + esc(v) + '^C</div>'); if (sh.cancel) sh.cancel(); setPr(); return; }
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); const v = inp.value; inp.value = ''; hi = -1; if (v.trim() || sh.pending != null || sh.inputReq) run(v); else print('<div>' + promptHTML(sh) + '</div>'); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); const h = sh.hist; if (!h.length) return; hi = hi < 0 ? h.length - 1 : Math.max(0, hi - 1); inp.value = h[hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); const h = sh.hist; if (hi < 0) return; hi++; if (hi >= h.length) { hi = -1; inp.value = ''; } else inp.value = h[hi]; }
    else if (e.key === 'Tab') { e.preventDefault(); const v = inp.value; const parts = v.split(' '); const last = parts[parts.length - 1];
      let cands = [];
      if (parts.length === 1) cands = COMPL.filter(c => c.startsWith(last));
      else { const dir = last.includes('/') ? last.slice(0, last.lastIndexOf('/') + 1) : ''; const base = last.slice(dir.length); const r = sh.resolve(sh.abs(dir || '.')); if (r.node && r.node.ent) cands = [...r.node.ent.keys()].filter(n => n.startsWith(base) && (base.startsWith('.') || !n.startsWith('.'))).map(n => dir + n + (sh.fs.ino[r.node.ent.get(n)].t === 'd' ? '/' : '')); }
      if (cands.length === 1) { parts[parts.length - 1] = cands[0] + (cands[0].endsWith('/') ? '' : ' '); inp.value = parts.join(' '); }
      else if (cands.length > 1) print('<div style="color:var(--term-dim)">' + cands.map(esc).join('  ') + '</div>'); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.innerHTML = ''; }
  });
  box.addEventListener('click', e => { if (e.target === out || e.target === box) inp.focus(); });
  if (opts.intro) print('<div style="color:var(--term-dim)">' + opts.intro + '</div>');
  setPr();
  return api;
}
function evalCheck(sh, c) {
  const qq = LinuxShell.prototype.q;
  try {
    switch (c.t) {
      case 'exists': return qq.exists(sh, c.p, c.k);
      case 'missing': return !qq.exists(sh, c.p);
      case 'mode': { const m = qq.mode(sh, c.p); return m != null && parseInt(m, 8) === parseInt(c.v, 8); }
      case 'cwd': return sh.cwd === sh.abs(c.p).replace(/\/$/, '') || (c.p === '/' && sh.cwd === '/');
      case 'data': { const d = qq.data(sh, c.p); return d != null && new RegExp(c.re, 'm').test(d); }
      case 'out': return new RegExp(c.re, 'm').test(sh.lastOut || '');
      case 'cmd': return sh.cmdLog.some(x => new RegExp(c.re).test(x));
      case 'pkg': return sh.pkgs[c.n] && (Array.isArray(c.st) ? c.st.includes(sh.pkgs[c.n].st) : sh.pkgs[c.n].st === c.st);
      case 'samei': { const a = qq.node(sh, c.a, false), b = qq.node(sh, c.b, false); return !!a && a === b; }
      case 'link': { const n = qq.node(sh, c.p, false); return !!n && n.t === 'l' && (!c.to || n.target === c.to || sh.abs(n.target) === sh.abs(c.to)); }
      case 'nlink': { const n = qq.node(sh, c.p, false); return !!n && sh.nlink(n) === c.v; }
      case 'umask': return sh.umask === parseInt(c.v, 8);
      case 'user': return sh.user === c.v;
      case 'order': { let last = -1; for (const r of c.res) { const i = sh.cmdLog.findIndex((x, k) => k > last && new RegExp(r).test(x)); if (i < 0) return false; last = i; } return true; }
      case 'deb': { const n = qq.node(sh, '/var/cache/apt/archives'); return !!n && [...n.ent.keys()].some(k => new RegExp(c.re).test(k)); }
      case 'owner': { const n = qq.node(sh, c.p); return !!n && n.uid === c.v; }
      case 'bits': { const n = qq.node(sh, c.p); if (!n) return false; const sh2 = { u: 6, g: 3, o: 0 }[c.who || 'u']; const b = (n.mode >> sh2) & 7; const v = s => [...(s || '')].reduce((a, ch) => a | ({ r: 4, w: 2, x: 1 })[ch], 0); return (b & v(c.has)) === v(c.has) && (b & v(c.not)) === 0; }
      case 'acct': { const u = sh.acct(c.n); if (!u) return false; return Object.keys(c.f || {}).every(k => { const v = c.f[k];
        if (k === 'group') return sh.GN[u.gid] === v; if (k === 'groups') return v.every(g => (sh.grp(g) || { members: [] }).members.includes(u.name)); if (k === 'notgroups') return v.every(g => !(sh.grp(g) || { members: [] }).members.includes(u.name));
        if (k === 'locked') return /^!/.test(u.pw) === v; if (k === 'sys') return (u.uid < 1000) === v; if (k === 'haspw') return (u.pw !== '' && !/^[!*]/.test(u.pw)) === v; if (k === 'exp' || k === 'last') return u[k] === (typeof v === 'string' ? Math.round(Date.parse(v + 'T00:00:00Z') / 86400000) : v);
        return u[k] === v; }); }
      case 'noacct': return !sh.acct(c.n);
      case 'grp': { const g = sh.grp(c.g); return !!g && (c.gid == null || g.gid === c.gid) && (!c.members || c.members.every(m => g.members.includes(m))) && (!c.admins || c.admins.every(m => g.admins.includes(m))); }
      case 'fgroup': { const n = qq.node(sh, c.p, false); return !!n && sh.GN[n.gid] === c.g; }
      case 'fuser': { const n = qq.node(sh, c.p, false); return !!n && sh.UN[n.uid] === c.u; }
      case 'nogrp': return !sh.grp(c.g);
      case 'nlines': { const d = qq.data(sh, c.p); return d != null && d.split('\n').filter(x => x !== '').length === c.v; }
      case 'nodata': { const d = qq.data(sh, c.p); return d != null && !new RegExp(c.re, 'm').test(d); }
      default: return false;
    }
  } catch (e) { return false; }
}
function termTask(q, onDone, o) {
  o = o || {};
  const wrap = el('div', 'q');
  const task = el('div', 'task'); task.innerHTML = '<div>' + (q.task || '') + '</div>';
  const ul = el('ul', 'checks'); (q.checks || []).forEach(c => { const li = el('li'); li.innerHTML = c.l || ''; ul.appendChild(li); }); task.appendChild(ul);
  const latched = new Set(); let solved = false, gaveUp = false;
  const check = (api) => {
    if (solved || gaveUp) return;
    let all = true;
    (q.checks || []).forEach((c, i) => { let ok = evalCheck(api.sh, c); if ((c.t === 'out' || c.t === 'cmd') && ok) latched.add(i); if (latched.has(i)) ok = true; const li = ul.children[i]; if (ok && !li.classList.contains('ok')) { pop(li); SFX.tap(); } li.classList.toggle('ok', ok); if (!ok) all = false; });
    if (all && (q.checks || []).length) { solved = true; task.classList.add('solved'); onDone(true); }
  };
  const t = terminal({ setup: q.setup, title: q.title, intro: q.intro, onRun: (c, r, api) => check(api), onReset: api => { latched.clear(); check(api); } });
  const row = el('div', 'row');
  if (q.hint) { const h = el('button', 'btn ghost', 'Pista'); h.onclick = () => { if (!$('.hintbox', wrap)) row.insertAdjacentElement('afterend', el('div', 'why hintbox', '<b>Pista</b>' + q.hint)); }; row.appendChild(h); }
  if (!o.exam) { const s = el('button', 'btn ghost', 'Ver solución'); s.onclick = () => { if (solved) return; if (!gaveUp) { gaveUp = true; onDone(false); } if (!$('.solbox', wrap)) row.insertAdjacentElement('afterend', el('div', 'why solbox', '<b>Solución</b><pre class="code">' + esc((q.sol || []).join('\n')) + '</pre><p class="small">Escríbela en la terminal para verla funcionar.</p>')); }; row.appendChild(s); }
  else { const s = el('button', 'btn ghost', 'No sé hacerlo'); s.onclick = () => { if (solved || gaveUp) return; gaveUp = true; onDone(false); }; row.appendChild(s); }
  wrap.append(task, t.el, row);
  setTimeout(() => { if (o.focus !== false) t.focus(); }, 40);
  return wrap;
}
function demo(step, onEnd) {
  const wrap = el('div', 'q');
  if (step.b) wrap.appendChild(el('div', 'learn', step.b));
  const t = terminal({ setup: step.setup, title: step.title });
  let i = 0; const btn = el('button', 'btn acc', '▶ Ejecutar: ' + esc(step.cmds[0]));
  const all = el('button', 'btn ghost', 'Ejecutar todo');
  const note = el('div', 'why'); note.hidden = true;
  const after = () => { const n = step.notes && step.notes[i]; if (n) { note.hidden = false; note.innerHTML = '<b>Fíjate</b>' + n; pop(note); } i++;
    if (i < step.cmds.length) { btn.disabled = false; btn.innerHTML = '▶ Ejecutar: ' + esc(step.cmds[i]); } else { btn.remove(); all.remove(); wrap.appendChild(el('p', 'small muted', 'Ejemplo terminado. La terminal sigue viva: prueba tus propias variaciones antes de continuar.')); onEnd && onEnd(); } };
  const typeRun = (fast) => {
    if (i >= step.cmds.length) return; const cmd = step.cmds[i]; btn.disabled = true; let k = 0; t.input.value = '';
    const tick = () => { if (fast || REDUCED() || k >= cmd.length) { t.input.value = ''; t.run(cmd); after(); return; } t.input.value = cmd.slice(0, ++k); setTimeout(tick, 18); };
    tick();
  };
  btn.onclick = () => typeRun(false);
  all.onclick = () => { while (i < step.cmds.length) typeRun(true); };
  wrap.append(t.el, note, el('div', 'row')); wrap.lastChild.append(btn, all);
  return wrap;
}

/* ================= HOJA INFERIOR Y DIÁLOGOS ================= */
function sheet(content, opts) {
  opts = opts || {};
  const back = el('div', 'scrim'); const sh = el('div', 'sheet' + (opts.center ? ' center' : '')); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
  const x = el('button', 'sheetx', '✕'); x.setAttribute('aria-label', 'Cerrar');
  sh.append(x); if (typeof content === 'string') sh.insertAdjacentHTML('beforeend', content); else sh.appendChild(content);
  back.appendChild(sh); document.body.appendChild(back);
  const close = () => { back.classList.add('out'); setTimeout(() => back.remove(), 200); document.removeEventListener('keydown', onKey); opts.onClose && opts.onClose(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  x.onclick = close; back.onclick = e => { if (e.target === back && !opts.modal) close(); }; document.addEventListener('keydown', onKey);
  setTimeout(() => { const f = sh.querySelector('button.btn, input'); if (f) f.focus(); }, 60);
  return { el: sh, close };
}
function lessonSheet(l) {
  const st = S.lessons[l.id], unl = isUnlocked(l), m = mastery(l), nq = l.steps.filter(s => s.k === 'q' || s.k === 'term').length;
  const recap = l.steps.find(s => s.k === 'recap');
  const c = el('div', 'lsheet');
  c.innerHTML = '<div class="eyebrow">' + l.unit.n + ' · lección ' + (l.idx + 1) + ' de ' + l.unit.lessons.length + '</div><h3 class="steph">' + esc(l.title) + '</h3>' +
    '<div class="row small muted"><span>' + (l.min || 6) + ' min</span><span>·</span><span>' + nq + ' ejercicios</span><span>·</span><span class="mchip m' + m.k + ' nx-est" data-k="' + m.k + '">' + m.t + '</span>' + (st && st.done && !st.skipped ? '<span class="stars">' + '★'.repeat(st.stars) + '☆'.repeat(3 - st.stars) + '</span>' : '') + '</div>' +
    (recap ? '<div class="why"><b>Aprenderás</b><ul>' + recap.points.slice(0, 4).map(p => '<li>' + p + '</li>').join('') + '</ul></div>' : '');
  const acts = el('div', 'sheetacts');
  const B = (label, cls, fn) => { const b = el('button', 'btn ' + cls, label); b.onclick = () => { s.close(); fn(); }; acts.appendChild(b); return b; };
  let s;
  if (unl) {
    B(st && st.done ? (st.skipped ? 'Hacer la lección' : 'Repasar la lección') : 'Empezar', 'acc big', () => openLesson(l.id));
    B('Solo los ejercicios', 'ghost', () => openLesson(l.id, { onlyPractice: true }));
  } else {
    const gap = l.unit.lessons.slice(0, l.idx).filter(x => !isDone(x));
    c.insertAdjacentHTML('beforeend', '<p class="small">Esta lección está más adelante en la ruta. Si ya dominas lo anterior, supera una prueba corta para saltar hasta aquí: ' + gap.length + ' lección(es) quedarán marcadas como saltadas y podrás hacerlas cuando quieras.</p>');
    B('Saltar aquí con una prueba', 'acc big', () => startTestOut(gap.concat([l]).filter((x, i, a) => a.indexOf(x) === i), 'Prueba para saltar a «' + l.title + '»', gap));
    B('Abrir igualmente', 'ghost', () => openLesson(l.id));
  }
  B('Solo el resumen', 'ghost', () => recapSheet(l));
  c.appendChild(acts);
  s = sheet(c);
}
function recapSheet(l) {
  const recap = l.steps.find(s => s.k === 'recap'); const traps = l.steps.filter(s => s.k === 'trap');
  sheet('<div class="eyebrow">' + l.unit.n + ' · resumen</div><h3 class="steph">' + esc(l.title) + '</h3><ul class="recap">' + (recap ? recap.points.map(p => '<li>' + p + '</li>').join('') : '') + '</ul>' + traps.map(t => '<div class="trap"><b>Trampa</b>' + t.b + '</div>').join(''));
}

/* ================= PALETA Ctrl+K ================= */
function paletteItems() {
  const it = [];
  it.push({ t: 'Simulacro definitivo', s: 'Entero, por parciales o por temas · cada fallo resta ⅓', g: 'Practicar', fn: openSimDef });
  it.push({ t: 'Simulacro definitivo · 1.er parcial', s: 'P02, P03 y P04 · 30 preguntas', g: 'Practicar', fn: () => { S.sdSel = SDP.p1.slice(); save(); openSimDef(); } });
  it.push({ t: 'Simulacro definitivo · 2.º parcial', s: 'P01, P05 y P06 · 30 preguntas', g: 'Practicar', fn: () => { S.sdSel = SDP.p2.slice(); save(); openSimDef(); } });
  it.push({ t: 'Simulacro definitivo · 3.er parcial', s: 'P07, P08 y P09 · 30 preguntas', g: 'Practicar', fn: () => { S.sdSel = SDP.p3.slice(); save(); openSimDef(); } });
  it.push({ t: 'Simulacro definitivo · 4.º parcial', s: 'P07 a P11 · 50 preguntas', g: 'Practicar', fn: () => { S.sdSel = SDP.p4.slice(); save(); openSimDef(); } });
  it.push({ t: '4.º parcial · roadmap del test', s: '10 bloques · ' + P4.tests.length + ' cuestiones', g: '4.º parcial', fn: () => p4Go('ruta') });
  it.push({ t: '4.º parcial · cuestiones', s: 'P10, P11 y arrastre de P07–P09, resueltas', g: '4.º parcial', fn: () => p4Go('test') });
  it.push({ t: '4.º parcial · scripts resueltos', s: P4S.length + ' por nivel de dificultad', g: '4.º parcial', fn: () => p4Go('scripts') });
  it.push({ t: '4.º parcial · simulacros', s: '10 cuestiones + 2 scripts con resolución', g: '4.º parcial', fn: () => p4Go('sims', { sim: 0 }) });
  it.push({ t: '3.er parcial · roadmap del test', s: '10 bloques · ' + P3.tests.length + ' cuestiones', g: '3.er parcial', fn: () => p3Go('ruta') });
  it.push({ t: '3.er parcial · cuestiones', s: 'oficiales y nuevas, resueltas', g: '3.er parcial', fn: () => p3Go('test') });
  it.push({ t: '3.er parcial · scripts resueltos', s: P3S.length + ' por nivel de dificultad', g: '3.er parcial', fn: () => p3Go('scripts') });
  it.push({ t: '3.er parcial · simulacros', s: '10 cuestiones + 2 scripts con resolución', g: '3.er parcial', fn: () => p3Go('sims', { sim: 0 }) });
  P3S.forEach(x => it.push({ t: 'Script ' + x.n, s: x.title + ' · nivel ' + x.lvl + ' · ' + x.src, g: '3.er parcial', fn: () => p3Open(x.id) }));
  P4S.forEach(x => it.push({ t: 'Script ' + x.n, s: x.title + ' · nivel ' + x.lvl + ' · ' + x.src, g: '4.º parcial', fn: () => p4Open(x.id) }));
  it.push({ t: 'Simulacro 2.º parcial · preguntas resueltas', s: '30 preguntas de P01, P05 y P06 · cada fallo resta ⅓', g: 'Practicar', fn: () => capSim() });
  it.push({ t: 'Repaso de hoy', s: dueIds().length + ' pendientes', g: 'Practicar', fn: startReview });
  it.push({ t: 'Práctica intercalada', s: '15 preguntas mezcladas', g: 'Practicar', fn: startMixed });
  it.push({ t: 'Guardado automático del progreso', s: 'dónde se guarda y archivo local', g: 'Ajustes', fn: () => go('ajustes') });
  it.push({ t: 'Descargar una copia del progreso', s: 'copia de seguridad .json', g: 'Ajustes', fn: exportProgress });
  it.push({ t: 'Cargar una copia del progreso', s: 'restaurar una copia .json', g: 'Ajustes', fn: importProgress });
  it.push({ t: 'Examen tipo test', s: 'configurable', g: 'Practicar', fn: () => { PSUB = 'exam'; go('practicar'); } });
  it.push({ t: 'Examen práctico de terminal', s: '6 ejercicios', g: 'Practicar', fn: () => { PSUB = 'termexam'; go('practicar'); } });
  it.push({ t: 'Simulacro oficial', s: '65 preguntas', g: 'Practicar', fn: () => { PSUB = 'sim'; go('practicar'); } });
  UNITS.filter(u => u.practice).forEach(u => it.push({ t: 'Banco de práctica ' + u.n, s: u.practice.length + ' preguntas · ' + u.title, g: 'Practicar', fn: () => { PSUB = 'bank:' + u.id; go('practicar'); } }));
  it.push({ t: 'Retos infinitos', s: 'permisos, umask, comodines, fork, dpkg, cuentas, VirtualBox, condiciones y variables de shell', g: 'Practicar', fn: () => { PSUB = 'retos'; go('practicar'); } });
  it.push({ t: 'Terminal libre', s: 'Ubuntu simulado', g: 'Practicar', fn: () => { PSUB = 'term'; go('practicar'); } });
  it.push({ t: 'Banco de falladas', s: 'las que fallaste · al acertarlas pasan a acertadas', g: 'Practicar', fn: () => bkGo('ko') });
  it.push({ t: 'Banco de acertadas', s: 'para repasar', g: 'Practicar', fn: () => bkGo('ok') });
  it.push({ t: 'Banco de no vistas', s: 'las que aún no has intentado', g: 'Practicar', fn: () => bkGo('new') });
  it.push({ t: 'Prueba de nivel', s: 'salta lo que ya sabes', g: 'Ruta', fn: startPlacement });
  it.push({ t: 'Ruta clásica', s: 'todas las prácticas en orden', g: 'Ruta', fn: () => { S.pathMode = 'classic'; save(); go('ruta'); } });
  PACKS.forEach(p => { const us = packUnits(p).map(u => u.n).join(' + '); it.push({ t: 'Pack del ' + p.n, s: us + (S.packs[p.id].done ? ' · completado' : ''), g: 'Packs de parcial', fn: () => { S.pathMode = 'packs'; PVIEW = p.id; save(); go('ruta'); } }); it.push({ t: 'Examen del ' + p.n, s: '20 preguntas de ' + us, g: 'Packs de parcial', fn: () => packExam(p) }); it.push({ t: 'Boss del ' + p.n, s: '15 preguntas de los boss de ' + us, g: 'Packs de parcial', fn: () => packBoss(p) }); it.push({ t: (S.packs[p.id].done ? 'Desmarcar ' : 'Marcar como completado el ') + p.n, s: 'a mano', g: 'Packs de parcial', fn: () => setPackDone(p.id, !S.packs[p.id].done) }); });
  UNITS.forEach(u => { it.push({ t: u.n + ' · ' + u.title, s: 'ir a la práctica en la ruta', g: 'Ruta', fn: () => gotoUnit(u.id) }); it.push({ t: 'Superar ' + u.n + ' con una prueba', s: 'prueba de 10 preguntas', g: 'Ruta', fn: () => unitTestOut(u) }); it.push({ t: 'Boss de ' + u.n, s: u.boss.length + ' preguntas', g: 'Ruta', fn: () => openSession('Boss ' + u.n, shuffle(u.boss.map(q => q.id)), 'mix') }); });
  LESSONS.forEach(l => it.push({ t: l.title, s: l.unit.n + ' · lección ' + (l.idx + 1) + ' · ' + mastery(l).t, g: 'Lecciones', fn: () => lessonSheet(l) }));
  BANK.SIM.forEach((q, i) => it.push({ t: 'Pregunta ' + (i + 1) + ' del simulacro', s: strip(q.q).slice(0, 70), g: 'Simulacro', fn: () => { PSUB = 'sim'; go('practicar'); setTimeout(() => { const c = document.getElementById('card-' + q.id); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1600); } }, 80); } }));
  [['inicio', 'Inicio'], ['ruta', 'Ruta'], ['practicar', 'Practicar'], ['tarjetas', 'Tarjetas'], ['repaso', 'Repaso rápido'], ['resueltas', 'Preguntas resueltas'], ['parcial3', '3.er parcial'], ['parcial4', '4.º parcial'], ['chuleta', 'Chuleta'], ['ajustes', 'Ajustes']].forEach(([v, t]) => it.push({ t: t, s: 'pestaña', g: 'Ir a', fn: () => { PSUB = 'hub'; go(v); } }));
  return it;
}
function openPalette() {
  if ($('.palette')) return;
  const items = paletteItems(); let sel = 0, list = [];
  const c = el('div', 'palette'); c.innerHTML = '<input class="inp" placeholder="Busca una lección, un modo o «pregunta 13»…" aria-label="Buscar"><div class="plist" role="listbox"></div><div class="small muted">↑ ↓ para moverte · Enter para abrir · Esc para cerrar</div>';
  const s = sheet(c, { center: true }); const inp = $('input', c), box = $('.plist', c);
  const draw = () => { const q = nrm(inp.value).split(/\s+/).filter(Boolean); list = items.filter(x => { const h = nrm(x.t + ' ' + x.s + ' ' + x.g); return q.every(w => h.includes(w)); }).slice(0, 40); sel = Math.min(sel, Math.max(0, list.length - 1));
    box.innerHTML = ''; let g = ''; list.forEach((x, i) => { if (x.g !== g) { g = x.g; box.appendChild(el('div', 'pgroup', g)); } const b = el('button', 'pitem' + (i === sel ? ' on' : ''), '<b></b><span></span>'); b.firstChild.textContent = x.t; b.lastChild.textContent = x.s; b.setAttribute('role', 'option'); b.onmouseenter = () => { sel = i; $$('.pitem', box).forEach((y, k) => y.classList.toggle('on', k === sel)); }; b.onclick = () => { s.close(); x.fn(); }; box.appendChild(b); });
    if (!list.length) box.appendChild(el('p', 'muted small', 'Nada coincide.')); const on = $('.pitem.on', box); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' }); };
  inp.oninput = () => { sel = 0; draw(); };
  inp.onkeydown = e => { if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(list.length - 1, sel + 1); draw(); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); } else if (e.key === 'Enter') { e.preventDefault(); const x = list[sel]; if (x) { s.close(); x.fn(); } } };
  draw(); setTimeout(() => inp.focus(), 40);
}
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); openPalette(); } else if (e.key === '/' && !PL && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); openPalette(); } });

/* ================= REPRODUCTOR (lecciones y sesiones) ================= */
let PL = null;
/* capa de diseño (dz-teo.js): solo lectura, para dibujar los pasos con puntos */
window.SA_PL = () => PL;
const player = $('#player'), pInner = $('#pInner'), pFoot = $('#pFoot'), pFb = $('#pFb'), pNext = $('#pNext'), pBar = $('#pBar'), pInfo = $('#pInfo'), pBack = $('#pBack');
function openPlayer(cfg) {
  CALLA = 1; PEND = false;
  PL = Object.assign({ i: 0, ok: 0, tot: 0, retried: {}, t0: Date.now(), xp0: S.xp, answers: [], combo: 0, seen: {} }, cfg);
  vt(() => { player.hidden = false; document.body.classList.add('noscroll'); renderStep(); });
}
function closePlayer() { if (PL && PL.timer) clearInterval(PL.timer); PL = null; CALLA = 0; PEND = false; vt(() => { player.hidden = true; document.body.classList.remove('noscroll'); refreshAll(); }); }
$('#pClose').onclick = closePlayer;
$('#pSound').onclick = () => { S.sound = !S.sound; save(); $('#pSound').setAttribute('aria-pressed', S.sound); toast(S.sound ? 'Sonido activado' : 'Sonido desactivado'); };
pBack.onclick = () => { if (!PL) return; for (let j = PL.i - 1; j >= 0; j--) { const k = PL.queue[j].k; if (k === 'learn' || k === 'trap' || k === 'demo') { PL.i = j; PL.back = true; renderStep(); return; } } };
function setFoot(state, msg, label, enabled) { pFoot.className = 'pfoot' + (state ? ' ' + state : ''); pFb.innerHTML = msg || ''; pNext.textContent = label || 'Continuar'; pNext.disabled = !enabled; if (state && !REDUCED() && pFoot.animate) pFoot.animate([{ transform: 'translateY(14px)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,0,0,1)' }); }
// en exámenes y pruebas no hay racha: delataría si la respuesta anterior era correcta
const noCombo = P => !!P && ['placement', 'testout'].includes(P.mode);
function comboHTML() { const c = PL && !noCombo(PL) ? PL.combo : 0; return c >= 2 ? '<span class="combo' + (c >= 5 ? ' hot' : '') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-.4-2-1-3 3 1 5 4 5 7a7 7 0 0 1-14 0c0-6 7-8 7-13z" fill="currentColor"/></svg>' + c + '</span>' : ''; }
function renderStep() {
  const P = PL; if (!P) return;
  pInner.innerHTML = ''; $('#pBody').scrollTop = 0; pInner.classList.remove('si'); void pInner.offsetWidth; pInner.classList.add('si');
  pBar.style.width = Math.round(P.i / P.queue.length * 100) + '%'; pBar.parentElement.classList.toggle('hot', P.combo >= 3);
  pInfo.innerHTML = comboHTML() + '<span>' + esc(noCombo(P) ? (Math.min(P.i + 1, P.queue.length)) + '/' + P.queue.length : P.title || '') + '</span>';
  const esLec = P.mode === 'lesson' || P.leccion; const hasBack = esLec && P.queue.slice(0, P.i).some(s => s.k === 'learn' || s.k === 'trap' || s.k === 'demo'); pBack.hidden = !hasBack;
  if (P.i >= P.queue.length) return finish();
  const s = P.queue[P.i];
  /* lo opcional de Teoría (teo/opcional.js) lleva su etiqueta y, en las lecciones, un atajo para saltarlo */
  const tag = (t) => { const x = pInner.appendChild(el('div', 'steptag', t + (s.opc ? ' <span class="t-opc">Opcional</span>' : '')));
    if (s.opc && esLec) { const j = P.queue.findIndex((y, k) => k > P.i && !y.opc), a = el('button', 'linkbtn skiplink', 'Es opcional: saltar lo opcional →'); a.type = 'button'; a.onclick = () => { P.i = j > 0 ? j : P.queue.length; renderStep(); }; pInner.appendChild(a); }
    return x; };
  const isQ = s.k === 'q' || s.k === 'term' || (!s.k && (s.o || s.blanks || s.type));
  const skipTheory = () => { const j = P.queue.findIndex((x, k) => k > P.i && (x.k === 'q' || x.k === 'term')); if (j > 0) { const a = el('button', 'linkbtn skiplink', 'Ya lo sé: ir al siguiente ejercicio →'); a.onclick = () => { P.i = j; renderStep(); }; pInner.appendChild(a); } };
  if (s.k === 'learn') { tag('Concepto' + (s.n ? ' · ' + s.n : '')); if (s.h) pInner.appendChild(el('h2', 'steph', s.h)); pInner.appendChild(el('div', 'learn', s.b)); if (esLec) skipTheory(); setFoot('', '', 'Continuar', true); return; }
  if (s.k === 'w' && window.TEO && TEO.w) { tag('Pruébalo'); if (s.h) pInner.appendChild(el('h2', 'steph', s.h)); if (s.b) pInner.appendChild(el('div', 'learn', s.b)); const x = TEO.w(s.w, s.p); if (x) pInner.appendChild(x); setFoot('', '', 'Continuar', true); return; }
  if (s.k === 'trap') { tag('Trampa de examen'); if (s.h) pInner.appendChild(el('h2', 'steph', s.h)); pInner.appendChild(el('div', 'learn', '<div class="trap"><b>Cuidado</b>' + s.b + '</div>')); setFoot('', '', 'Entendido', true); return; }
  if (s.k === 'recap') { tag('Lo que te llevas'); pInner.appendChild(el('h2', 'steph', s.h || 'Resumen')); const ul = el('ul', 'recap'); s.points.forEach(p => ul.appendChild(el('li', '', p))); pInner.appendChild(ul);
    if (s.feyn) { const lid = P.lesson ? P.lesson.id : ''; const d = el('details', 'feynbox'); d.innerHTML = '<summary>Explícalo con tus palabras (opcional, técnica Feynman)</summary><p class="small">' + s.feyn + '</p>'; const ta = el('textarea', 'feyn'); ta.value = S.feyn[lid] || ''; ta.placeholder = 'Escribe 2 o 3 frases como si se lo contaras a un compañero. Luego compáralo con el resumen.'; ta.oninput = () => { S.feyn[lid] = ta.value; save(); }; d.appendChild(ta); pInner.appendChild(d); }
    setFoot('', '', 'Terminar lección', true); return; }
  if (s.k === 'sim') { tag('Simulador'); if (s.h) pInner.appendChild(el('h2', 'steph', s.h)); if (s.b) pInner.appendChild(el('div', 'learn', s.b)); setFoot('', 'Prueba el simulador; puedes continuar cuando quieras', 'Continuar', true); pInner.appendChild(SIMS[s.sim](msg => setFoot('ok', msg, 'Continuar', true))); return; }
  if (s.k === 'demo') { tag('Ejemplo resuelto'); if (s.h) pInner.appendChild(el('h2', 'steph', s.h)); setFoot('', 'Ejecuta el ejemplo paso a paso', 'Continuar', P.back || false); pInner.appendChild(demo(s, () => setFoot('', '', 'Continuar', true))); if (P.mode === 'lesson') skipTheory(); P.back = false; return; }
  if (s.k === 'predict') { tag('Predice antes de estudiar'); pInner.appendChild(el('p', 'small muted', 'No cuenta para la nota: intentar adivinar antes de estudiar hace que la explicación se recuerde mejor.'));
    setFoot('', '', 'Continuar', false);
    pInner.appendChild(renderQ(s, { conf: false, onDone: ok => { (ok ? SFX.ok : SFX.ko)(0); setFoot(ok ? 'ok' : 'ko', ok ? 'Bien visto. Ahora veamos por qué.' : 'No pasa nada: ahora lo aprenderás y lo recordarás mejor.', 'Continuar', true); } })); return; }
  if (isQ) {
    const isExam = P.mode === 'placement';
    const retry = P.seen[s.id];
    tag(s.type === 'term' ? 'Practica en la terminal' : isExam || P.mode === 'testout' ? (s.label || 'Pregunta') : (retry ? 'Otra vez (antes la fallaste)' : s.label || 'Comprueba lo aprendido'));
    if (s.h) pInner.appendChild(el('h2', 'steph', s.h));
    setFoot('', isExam ? '' : 'Responde para continuar', 'Continuar', false);
    const first = !P.seen[s.id]; P.seen[s.id] = true;
    const skip = el('button', 'linkbtn skiplink', isExam ? 'Pasar sin responder' : 'Saltar esta pregunta'); skip.onclick = () => { if (first) { P.tot++; P.answers.push({ q: s, ok: false }); } P.combo = 0; P.i++; renderStep(); };
    const qel = renderQ(s, { exam: isExam, shuffle: s.noShuffle !== true, onDone: (ok, conf) => {
      skip.remove();
      if (first) { P.tot++; if (ok) P.ok++; P.answers.push({ q: s, ok }); }
      if (isExam) SFX.tap(); else if (ok) { P.combo++; SFX.ok(noCombo(P) ? 0 : P.combo); buzz(15); } else { P.combo = 0; SFX.ko(); }
      if (noCombo(P)) P.combo = 0;
      pInfo.innerHTML = comboHTML() + pInfo.lastChild.outerHTML; pBar.parentElement.classList.toggle('hot', P.combo >= 3);
      if (!isExam && P.mode !== 'testout') (P.grade || grade)(s.id, ok, conf, true);
      if (isExam) { setFoot('', 'Respuesta guardada', P.i === P.queue.length - 1 ? 'Ver resultado' : 'Siguiente', true); return; }
      if (!ok && !P.retried[s.id] && P.relearn !== false) { P.retried[s.id] = true; P.queue.push(s); }
      const praise = P.combo >= 5 ? '¡Imparable! ' + P.combo + ' seguidas.' : P.combo >= 3 ? '¡En racha! ' + P.combo + ' seguidas.' : pick(['¡Correcto!', '¡Bien!', 'Exacto.', '¡Eso es!']);
      setFoot(ok ? 'ok' : 'ko', ok ? praise + (s.type === 'term' ? ' Ejercicio resuelto.' : '') : 'No es correcto. ' + (P.relearn === false || P.mode === 'testout' ? '' : 'Volverá a salir al final de esta sesión.'), 'Continuar', true);
    } });
    pInner.appendChild(qel); pInner.appendChild(skip); P.cur = qel;
    return;
  }
  setFoot('', '', 'Continuar', true);
}
pNext.onclick = () => { if (!PL || pNext.disabled) return; if (PL.done) { const f = PL.after; closePlayer(); if (f) setTimeout(f, 60); return; } PL.i++; renderStep(); };
document.addEventListener('keydown', e => {
  if (!PL || player.hidden || $('.scrim')) return;
  const tg = (e.target.tagName || '').toLowerCase();
  if (e.key === 'Escape') { closePlayer(); return; }
  if (tg === 'input' || tg === 'textarea') return;
  if (e.key === 'Enter') { e.preventDefault(); if (!pNext.disabled) pNext.click(); else if (PL.cur && PL.cur._enter) PL.cur._enter(); return; }
  const n = e.ctrlKey || e.metaKey || e.altKey ? 0 : parseInt(e.key, 10) || 'abcdefgh'.indexOf((e.key || '').toLowerCase()) + 1; if (n >= 1 && n <= 8 && PL.cur && PL.cur._keys && !PL.cur._done()) { e.preventDefault(); PL.cur._keys(n - 1); }
});
function starsHTML(n) { return '<div class="bigstars">' + [0, 1, 2].map(i => '<span class="st' + (i < n ? ' on' : '') + '" style="animation-delay:' + (0.25 + i * 0.28) + 's">★</span>').join('') + '</div>'; }
function finish() {
  const P = PL; P.done = true; pBar.style.width = '100%'; pBack.hidden = true;
  const secs = Math.round((Date.now() - P.t0) / 1000), acc = P.tot ? P.ok / P.tot : 1;
  pInner.innerHTML = '';
  const r = el('div', 'result'); if (P.fin) P.fin(P);
  if (P.mode === 'lesson') {
    const l = P.lesson; const stars = acc >= .9 ? 3 : acc >= .7 ? 2 : 1; const prev = S.lessons[l.id] || {};
    const firstTime = !prev.done || prev.skipped;
    S.lessons[l.id] = { done: true, stars: Math.max(prev.skipped ? 0 : (prev.stars || 0), stars), last: DAY() }; { const D = dly(); D.les++; if (stars === 3) D.perf++; } save();
    addXP(firstTime ? 20 : 8, firstTime ? 'lección completada' : 'lección repasada', true);
    const gained = S.xp - P.xp0;
    r.innerHTML = '<div class="resemb">' + TROPHY + '</div><div class="eyebrow">exit 0</div><h2 class="steph">' + esc(l.title) + '</h2>' + starsHTML(stars) +
      '<div class="rkpis tiles"><div><b>' + Math.round(acc * 100) + '%</b>aciertos</div><div><b class="xpcount">0</b>XP ganados</div><div><b>' + mmss(secs) + '</b>tiempo</div></div>' +
      '<p class="muted">' + (stars === 3 ? 'Dominada. Las preguntas volverán en unos días para fijarlas.' : 'Lo que has fallado vuelve mañana en el repaso. Repetir la lección también da XP.') + '</p>';
    setTimeout(() => countTo($('.xpcount', r), 0, gained, 900), 300);
    SFX.done(); if (firstTime && l.unit.lessons.every(isDone)) confetti('big'); badges();
    const nx = nextLesson(); P.after = nx && nx !== l ? () => openLesson(nx.id) : () => go('ruta');
    setFoot('ok', '¡Lección completada!', nx && nx !== l ? 'Siguiente lección' : 'Volver a la ruta', true);
    const back = el('button', 'btn ghost', 'Volver a la ruta'); back.onclick = () => { closePlayer(); go('ruta'); }; r.appendChild(back);
  } else if (P.mode === 'testout') {
    const pass = acc >= .8;
    if (pass) { P.skip.forEach(l => { if (!isDone(l)) S.lessons[l.id] = { done: true, stars: 0, skipped: true, last: DAY() }; }); save(); addXP(15, 'prueba superada', true); SFX.done(); confetti('big'); badges(); }
    else SFX.ko();
    r.innerHTML = '<div class="eyebrow">' + (pass ? 'goto: superada' : 'goto: no superada') + '</div><div class="big">' + P.ok + '/' + P.tot + '</div><p>' + (pass ? 'Has demostrado que dominas lo anterior. Quedan marcadas como <b>saltadas</b>: ' + P.skip.map(l => esc(l.title)).join(', ') + '. Puedes hacerlas cuando quieras.' : 'Necesitas un 80 % para saltar. Te conviene hacer estas lecciones: ' + [...new Set(P.answers.filter(a => !a.ok).map(a => a.q.ref))].map(id => LBYID[id] ? esc(LBYID[id].title) : '').filter(Boolean).join(', ') + '.') + '</p>';
    P.after = () => go('ruta');
    setFoot(pass ? 'ok' : 'ko', pass ? 'Salto desbloqueado' : 'Sigue la ruta normal', 'Volver a la ruta', true);
  } else if (P.mode === 'placement') {
    const per = {}; P.answers.forEach(a => { const u = a.q.unit; per[u] = per[u] || [0, 0]; per[u][1]++; if (a.ok) per[u][0]++; });
    const passed = UNITS.filter(u => per[u.id] && per[u.id][0] / per[u.id][1] >= .75);
    passed.forEach(u => u.lessons.forEach(l => { if (!isDone(l)) S.lessons[l.id] = { done: true, stars: 0, skipped: true, last: DAY() }; }));
    S.onboarded = true; save(); if (passed.length) { confetti('big'); SFX.done(); } badges();
    r.innerHTML = '<div class="eyebrow">prueba de nivel</div><h2 class="steph">Tu punto de partida</h2><div class="tbl"><table><tr><th>Práctica</th><th>Aciertos</th><th>Resultado</th></tr>' + UNITS.map(u => { const p = per[u.id] || [0, 0]; return '<tr><td>' + u.n + ' · ' + esc(u.title) + '</td><td>' + p[0] + '/' + p[1] + '</td><td>' + (passed.includes(u) ? '<b style="color:var(--ok-ink)">Saltada</b>' : 'Empiezas aquí') + '</td></tr>'; }).join('') + '</table></div><p class="muted">Las prácticas saltadas siguen disponibles: su boss y sus lecciones cuentan para el repaso igual que las demás.</p>';
    P.after = () => go('ruta');
    setFoot('ok', 'Ruta ajustada a tu nivel', 'Ver mi ruta', true);
  } else {
    r.innerHTML = '<div class="eyebrow">sesión terminada</div><h2 class="steph">' + esc(P.title || 'Práctica') + '</h2><div class="rkpis tiles"><div><b>' + P.ok + '/' + P.tot + '</b>a la primera</div><div><b class="xpcount">0</b>XP</div><div><b>' + mmss(secs) + '</b>tiempo</div></div><p class="muted">Lo que fallaste vuelve mañana; lo que acertaste, dentro de unos días. Así se consolida en la memoria a largo plazo.</p>';
    setTimeout(() => countTo($('.xpcount', r), 0, S.xp - P.xp0, 800), 200);
    SFX.done(); badges(); setFoot('ok', P.leccion ? 'Lección completada' : 'Sesión completada', P.afterTxt || 'Cerrar', true);
    if (P.after) { const b = el('button', 'btn ghost', 'Cerrar'); b.onclick = closePlayer; r.appendChild(b); }
  }
  pInner.appendChild(r);
  CALLA = 0; if (PEND && acc >= .7) confetti('big'); PEND = false;
}
function openLesson(id, o) {
  const l = LBYID[id]; if (!l) return; o = o || {};
  let q = l.steps.slice();
  if (o.onlyPractice) q = q.filter(s => s.k === 'q' || s.k === 'term' || s.k === 'trap' || s.k === 'recap');
  openPlayer({ mode: 'lesson', lesson: l, title: l.unit.n + ' · ' + l.title, queue: q });
}
function openSession(title, ids, mode, extra) {
  if (mode === 'exam') return exStart({ kind: 'exam', title, pk: (extra && extra.pack) || 'exam', ids });
  const qs = ids.map(id => Q[id]).filter(Boolean);
  if (!qs.length) { toast('No hay preguntas para esta sesión todavía'); return; }
  openPlayer(Object.assign({ mode: mode || 'mix', title, queue: qs.map(q => Object.assign({ k: q.type === 'term' ? 'term' : 'q' }, q)), relearn: mode !== 'testout' && mode !== 'placement' }, extra || {}));
}
function sampleFrom(lessons, n) {
  const ids = shuffle(Object.keys(Q).filter(id => lessons.some(l => l.id === Q[id].ref) && QUICK.includes(Q[id].type) && Q[id].src !== 'def'));
  const per = {}; const outp = []; ids.forEach(id => { const r = Q[id].ref; if ((per[r] || 0) < Math.ceil(n / lessons.length) + 1) { per[r] = (per[r] || 0) + 1; outp.push(id); } });
  return outp.slice(0, n);
}
function startTestOut(target, title, skip) {
  const n = Math.min(10, Math.max(5, target.length * 2)); const ids = sampleFrom(target, n);
  openSession(title, ids, 'testout', { skip: skip.length ? skip : target.slice(0, -1) });
}
function unitTestOut(u) { const ids = sampleFrom(u.lessons, 10).concat(shuffle(u.boss.map(q => q.id)).slice(0, 2)); openSession('Prueba para superar ' + u.n, shuffle(ids), 'testout', { skip: u.lessons.slice() }); }
function startPlacement() { const ids = []; UNITS.forEach(u => sampleFrom(u.lessons, 4).forEach(id => ids.push(id))); openSession('Prueba de nivel', ids, 'placement'); }

/* ================= NAVEGACIÓN ================= */
let CUR = 'inicio';
function go(v) { vt(() => { CUR = v; $$('.view').forEach(x => x.hidden = x.id !== 'v-' + v); $$('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.view === v)); moveInd(); { const at = $('.tab[aria-selected="true"]'); if (at && at.scrollIntoView && innerWidth <= 640) at.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } try { localStorage.setItem(LS + '-tab', v); } catch (e) { /* */ } mundo(v); render(v); window.scrollTo({ top: 0 }); }); }
$$('.tab').forEach(t => t.onclick = () => { if (t.dataset.view === 'practicar') PSUB = 'hub'; go(t.dataset.view); });
/* Prácticas y Teoría comparten progreso; cada mundo recuerda su última pestaña */
let PRV = 'inicio';
function mundo(v) { const te = v === 'teoria'; if (!te) { PRV = v; if (window.TEOUI) window.TEOUI.fuera(); } $('.topbar').dataset.mundo = te ? 'te' : 'pr'; $$('.mundo button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.m === 'te') === te)); }
/* Primera vez: elegir qué estudiar. Después se abre en lo último que se usó. */
function entrada() {
  let visto = null; try { visto = localStorage.getItem(LS + '-mundo'); } catch (e) { return; } if (visto || !$('#v-teoria')) return;
  const c = el('div', '', '<div class="ent-in"><h1 id="entT" tabindex="-1">¿Qué quieres estudiar hoy?</h1><p>Puedes cambiar cuando quieras con el botón de la barra de arriba. El progreso es el mismo.</p><div class="ent-op"><button type="button" data-m="pr"><b>Prácticas</b><span>Linux y Bash: lecciones, terminal, tarjetas y simulacros de los parciales</span></button><button type="button" data-m="te"><b>Teoría</b><span>Los 10 temas: test, simulacros, preguntas cortas, ejercicios y repasos para el 21 de enero</span></button></div></div>');
  c.id = 'entrada'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-labelledby', 'entT'); document.body.appendChild(c); const resto = [$('.topbar'), $('#main')].filter(Boolean); resto.forEach(x => { x.inert = true; });
  $$('button', c).forEach(b => b.onclick = () => { const te = b.dataset.m === 'te'; try { localStorage.setItem(LS + '-mundo', b.dataset.m); } catch (e) { /* */ } resto.forEach(x => { x.inert = false; }); c.remove(); if (te !== (CUR === 'teoria')) go(te ? 'teoria' : 'inicio'); if (!te && !S.onboarded && !navigator.webdriver) setTimeout(onboarding, 250); });
  $('#entT').focus({ preventScroll: true });
}
$$('.mundo button').forEach(b => b.onclick = () => { const te = b.dataset.m === 'te'; if (te !== (CUR === 'teoria')) { const r = b.getBoundingClientRect(); PUERTA = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; go(te ? 'teoria' : PRV); } });
$('#palBtn').onclick = openPalette;
function render(v) { ({ inicio: renderHome, ruta: renderPath, practicar: renderPractice, tarjetas: renderFlash, repaso: renderRepaso, resueltas: renderResueltas, parcial3: renderP3, parcial4: renderP4, chuleta: renderCheat, ajustes: renderSettings, teoria: () => window.TEOUI && window.TEOUI.pinta() })[v](); enhance($('#v-' + v)); if (v === 'inicio') syBanner(); }
function refreshAll() { header(); render(CUR); }
function gotoUnit(id) { S.openUnits[id] = true; save(); go('ruta'); setTimeout(() => { const a = document.getElementById('unit-' + id); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); }

/* ================= INICIO ================= */
function planDays() {
  if (!S.examDate) return null;
  const ex = Math.floor(Date.parse(S.examDate + 'T00:00:00Z') / 86400000); const d = DAY(); const left = ex - d;
  const rem = LESSONS.filter(l => !isDone(l)); const days = []; if (left < 0) return { left, days };
  const studyDays = Math.max(1, left - 1); const per = Math.ceil(rem.length / studyDays);
  for (let k = 0; k <= left && k < 14; k++) {
    const day = d + k; let txt;
    if (k === left) txt = '<b>Examen.</b> Chuleta 10 minutos antes y repaso de fallos, sin material nuevo.';
    else if (k === left - 1 && left >= 1) txt = 'Examen completo de 40 preguntas + examen práctico + cuaderno de errores. Nada nuevo.';
    else { const chunk = rem.slice(k * per, k * per + per); txt = (chunk.length ? chunk.map(l => esc(l.unit.n + ' ' + l.title)).join(' · ') + ' + ' : 'Práctica intercalada y retos + ') + 'repaso del día'; }
    days.push({ day, txt, today: k === 0 });
  }
  return { left, days, per };
}
function renderHome() {
  const V = $('#v-inicio'); V.innerHTML = '';
  const nx = nextLesson(); const due = dueIds().length; const t = todayXP(); const done = LESSONS.filter(isDone).length;
  const mastered = LESSONS.filter(l => mastery(l).k === 4).length;
  const C = 2 * Math.PI * 34, frac = Math.min(1, t / S.goal);
  const greet = new Date().getHours() < 13 ? 'Buenos días' : new Date().getHours() < 21 ? 'Buenas tardes' : 'Buenas noches';
  /* portada a todo el ancho: horizonte (lo pinta la capa de diseño), el siguiente paso y la meta de hoy */
  const hero = el('section', 'nx-hero nx-hero-pr'); hero.dataset.hz = 'pr';
  const inn = el('div', 'nx-hero-in'), left = el('div', 'nx-hero-txt heroL');
  left.innerHTML = '<p class="nx-ojo">' + greet + ' · Linux y Bash</p><h1 class="nx-titulo">Prácticas</h1>' +
    (nx ? '<p class="nx-sig"><span>Tu siguiente paso</span><b class="nextname">' + esc(nx.unit.n + ' · ' + nx.title) + '</b><small>' + (nx.min || 6) + ' min · ' + nx.steps.filter(s => s.k === 'q' || s.k === 'term').length + ' ejercicios · ' + mastery(nx).t + '</small></p>'
      : '<p class="nx-sig"><span>Ruta completada</span><small>Ahora toca consolidar: repaso diario, exámenes y retos.</small></p>');
  const row = el('div', 'nx-acc'); const b1 = el('button', 'btn big acc heroCTA nx-cta', nx ? 'Empezar lección' : 'Hacer un examen'); b1.onclick = () => nx ? openLesson(nx.id) : (PSUB = 'exam', go('practicar')); row.appendChild(b1);
  if (due) { const b2 = el('button', 'btn ghost heroGhost', 'Repaso de hoy · ' + due); b2.onclick = startReview; row.appendChild(b2); }
  left.appendChild(row);
  const more = el('div', 'heroLinks nx-enlaces'); const m1 = el('button', 'linkbtn', 'Elegir otra lección'); m1.onclick = () => go('ruta'); const m2 = el('button', 'linkbtn', '¿Ya sabes algo? Prueba de nivel'); m2.onclick = startPlacement; const m3 = el('button', 'linkbtn', 'Buscar (Ctrl+K)'); m3.onclick = openPalette; more.append(m1, m2, m3); left.appendChild(more);
  const right = el('aside', 'nx-hoy htoday');
  right.innerHTML = '<p class="nx-hoy-t">Hoy</p><div class="ringwrap"><svg class="ring" viewBox="0 0 84 84" role="img" aria-label="Meta diaria: ' + Math.round(frac * 100) + ' %"><circle class="bgc" cx="42" cy="42" r="34"/><circle class="fgc" cx="42" cy="42" r="34" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '" data-to="' + (C * (1 - frac)) + '" transform="rotate(-90 42 42)"/><text x="42" y="48" text-anchor="middle">' + Math.round(frac * 100) + '%</text></svg>' +
    '<div><b>' + t + ' / ' + S.goal + ' XP</b><small>' + (frac >= 1 ? 'Meta cumplida. Lo que hagas ahora es extra.' : 'Faltan ' + (S.goal - t) + ' XP para la racha.') + '</small></div></div>' + weekHTML() +
    '<p class="nx-hoy-pie">Protectores de racha: <b>' + S.freezes + '</b> · uno cada 5 días de racha (máx. 2)</p>' +
    '<div class="ranks nx-rangos" aria-label="Rangos">' + LEVELS.map((L, i) => '<span class="rank' + (i < levelOf(S.xp) ? ' past' : i === levelOf(S.xp) ? ' now' : '') + '" title="desde ' + L[1] + ' XP">' + L[0] + '</span>').join('') + '</div>';
  inn.append(left, right); hero.appendChild(inn); hero.insertAdjacentHTML('beforeend', '<div class="nx-hz" aria-hidden="true"></div><div class="nx-hero-abajo"></div>'); V.appendChild(hero);
  /* el recorrido: las once prácticas como paradas de un camino; la capa de diseño lo coloca y lo dibuja */
  const cu = currentUnit(), rec = el('section', 'nx-sec nx-rec-sec');
  rec.innerHTML = '<header class="nx-sec-cab"><h2>Tu recorrido</h2><p>' + UNITS.length + ' prácticas · ' + done + ' de ' + LESSONS.length + ' lecciones hechas</p></header>';
  const ruta = el('div', 'nx-recorrido'); ruta.setAttribute('role', 'list');
  UNITS.forEach(u => { const p = unitProgress(u), C2 = 2 * Math.PI * 21;
    const b = el('button', 'nx-parada' + (u === cu ? ' actual' : '') + (p.pct >= 100 ? ' hecha' : ''), '<span class="nx-pa-an"><svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="21" class="bgc"/><circle cx="25" cy="25" r="21" class="fgc" stroke-dasharray="' + C2 + '" stroke-dashoffset="' + (C2 * (1 - p.pct / 100)) + '" transform="rotate(-90 25 25)"/></svg><b>' + u.n.replace(/^P/, '') + '</b></span><span class="nx-pa-tx"><b>' + u.n + (u === cu ? ' <em>estás aquí</em>' : '') + '</b><small>' + esc(u.title) + '</small><i>' + p.pct + ' %</i></span>');
    b.setAttribute('role', 'listitem'); b.setAttribute('aria-label', u.n + ' · ' + u.title + ' · ' + p.pct + ' %' + (u === cu ? ' · estás aquí' : '')); b.dataset.pct = p.pct; if (UC[u.id]) b.style.setProperty('--uc', UC[u.id]); b.onclick = () => gotoUnit(u.id); ruta.appendChild(b); });
  rec.appendChild(ruta); $('.nx-hero-abajo', hero).appendChild(rec);
  /* cifras y paneles en rejilla tipo bento */
  const st = streakDays(), lp = Math.round(done / LESSONS.length * 100);
  const tile = (cls, lbl, n, of, sub, bar) => el('div', 'panel stile nx-dato ' + cls, '<span class="lbl">' + lbl + '</span><b class="bign">' + n + (of != null ? '<small>/' + of + '</small>' : '') + '</b>' + (bar != null ? '<span class="track"><i style="width:' + bar + '%"></i></span>' : '') + '<span class="small muted">' + sub + '</span>');
  const bento = el('div', 'nx-bento homemos');
  bento.append(tile('b4 nx-racha', 'Racha', st, null, st === 1 ? 'día seguido llegando a la meta' : 'días seguidos llegando a la meta'), tile('b4', 'Lecciones', done, LESSONS.length, lp + ' % de la ruta', lp), tile('b4', 'Dominadas', mastered, null, 'lecciones con el dominio al máximo'));
  const tmp = el('div'); packHome(tmp); [...tmp.children].forEach(x => { x.classList.add('b12'); bento.appendChild(x); });
  const sd = sdCTA(), p4 = p4CTA(); sd.classList.add('b6'); p4.classList.add('b6'); bento.append(sd, p4);
  const qp = questsPanel(); qp.classList.add('b7'); bento.appendChild(qp);
  const wk = el('div', 'panel'); wk.innerHTML = '<h3>Tus puntos débiles</h3>';
  const ws = LESSONS.map(l => ({ l, s: strengthOfLesson(l) })).filter(x => x.s != null && x.s < .95).sort((a, b) => a.s - b.s).slice(0, 4);
  if (!ws.length) wk.innerHTML += '<div class="empty"><span>' + ICO('<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>') + '</span><p class="muted small">Aquí aparecerán las lecciones que más te cuestan, con un botón para repasarlas.</p></div>';
  else { const box = el('div', 'weak'); ws.forEach(x => { const b = el('button', 'weakrow', '<span>' + esc(x.l.unit.n + ' · ' + x.l.title) + '</span><span class="track"><i style="width:' + Math.round(x.s * 100) + '%;background:' + (x.s < .5 ? 'var(--bad)' : x.s < .8 ? 'var(--warn)' : 'var(--ok)') + '"></i></span><span class="v">' + Math.round(x.s * 100) + '%</span>'); b.onclick = () => lessonSheet(x.l); box.appendChild(b); }); wk.appendChild(box); }
  wk.classList.add('b5'); bento.appendChild(wk);
  const pp = el('div', 'panel'); pp.innerHTML = '<h3>Plan hasta el examen</h3>';
  const plan = planDays();
  if (!plan) { pp.innerHTML += '<p class="muted small">Indica la fecha y te reparto lo que queda por días.</p>'; const lab = el('div', 'row'); lab.innerHTML = '<input type="date" id="examDateH" class="dateinp" aria-label="Fecha del examen">'; const sv = el('button', 'btn', 'Guardar'); sv.onclick = () => { const v = $('#examDateH').value; if (v) { S.examDate = v; save(); renderHome(); } }; lab.appendChild(sv); pp.appendChild(lab); }
  else if (plan.left < 0) pp.innerHTML += '<p class="muted small">La fecha guardada ya pasó. Cámbiala en Ajustes.</p>';
  else { pp.innerHTML += '<p class="small muted">' + (plan.left === 0 ? 'El examen es hoy.' : 'Quedan <b>' + plan.left + '</b> ' + (plan.left === 1 ? 'día' : 'días') + ' · unas ' + plan.per + ' lecciones al día.') + '</p>'; const pl = el('div', 'plan'); plan.days.slice(0, 3).forEach(d => pl.appendChild(el('div', 'planday' + (d.today ? ' today' : ''), '<b>' + (d.today ? 'Hoy' : fmtDay(d.day)) + '</b><span>' + d.txt + '</span>'))); pp.appendChild(pl);
    if (plan.days.length > 3) { const d = el('details', 'more'); d.innerHTML = '<summary>Ver el plan completo</summary>'; const pl2 = el('div', 'plan'); plan.days.slice(3).forEach(x => pl2.appendChild(el('div', 'planday', '<b>' + fmtDay(x.day) + '</b><span>' + x.txt + '</span>'))); d.appendChild(pl2); pp.appendChild(d); } }
  pp.classList.add('b12'); bento.appendChild(pp); V.appendChild(bento);
  requestAnimationFrame(() => { const fg = $('.fgc', right); if (fg) fg.setAttribute('stroke-dashoffset', fg.dataset.to); });
  if (S._froze) { toast('Ayer no llegaste a la meta: se ha usado un protector y tu racha sigue viva.', true); delete S._froze; save(); }
  const bd = el('details', 'panel more'); const on = BADGES.filter(b => S.badges[b[0]]).length;
  bd.innerHTML = '<summary><b>Logros</b> <span class="muted small">' + on + ' de ' + BADGES.length + '</span></summary>'; const bb = el('div', 'badges'); BADGES.forEach(b => bb.appendChild(el('div', 'badge' + (S.badges[b[0]] ? ' on' : ''), '<b>' + b[1] + '</b>' + b[2]))); bd.appendChild(bb); V.appendChild(bd);
  const md = el('details', 'panel more'); md.innerHTML = '<summary><b>Por qué funciona este método</b> <span class="muted small">la ciencia detrás</span></summary><div class="method">' +
    '<div><b>Te pregunta mucho</b><span>Recuperar de memoria es una de las dos técnicas con mejor evidencia (Dunlosky et al., 2013). Releer o subrayar apenas ayuda.</span></div>' +
    '<div><b>Repite justo a tiempo</b><span>Lo acertado vuelve a 1, 3, 7, 14 y 30 días; lo fallado, mañana: práctica espaciada.</span></div>' +
    '<div><b>Mezcla temas</b><span>La práctica intercalada te obliga a elegir qué herramienta usar, como en el examen.</span></div>' +
    '<div><b>Primero ves, luego haces</b><span>Ejemplos resueltos en la terminal y después ejercicios tuyos: ideal cuando el tema es nuevo.</span></div>' +
    '<div><b>Predices antes</b><span>Equivocarse antes de estudiar y recibir corrección mejora el recuerdo.</span></div>' +
    '<div><b>Marca si estás seguro</b><span>Los errores cometidos con seguridad se corrigen mejor si se ven enseguida (hipercorrección).</span></div></div>';
  V.appendChild(md);
}

/* ================= RUTA ================= */
function renderPath() {
  const V = $('#v-ruta'); V.innerHTML = '';
  V.appendChild(pathSeg()); if (S.pathMode === 'packs') { renderPacks(V); enhance(V); return; }
  const head = el('div', 'pathhead', '<div><div class="eyebrow">$ ls ~/ruta</div><h2 class="title">Ruta de aprendizaje</h2><p class="lead">Toca un nodo para ver qué aprenderás. Puedes seguir el orden, saltar con una prueba corta o ir directamente a los ejercicios.</p></div>');
  const tools = el('div', 'row'); const pt = el('button', 'btn ghost', 'Prueba de nivel'); pt.onclick = startPlacement; const se = el('button', 'btn ghost', 'Buscar · Ctrl+K'); se.onclick = openPalette;
  const allOpen = UNITS.every(u => S.openUnits[u.id]); const tg = el('button', 'btn ghost', allOpen ? 'Plegar todo' : 'Desplegar todo'); tg.onclick = () => { UNITS.forEach(u => { S.openUnits[u.id] = !allOpen; }); save(); renderPath(); };
  tools.append(pt, se, tg); head.appendChild(tools); V.appendChild(head);
  const jump = el('div', 'jumpbar'); UNITS.forEach(u => { const p = unitProgress(u); const b = el('button', 'chip', u.n + ' <span class="muted">' + p.pct + '%</span>'); b.onclick = () => gotoUnit(u.id); jump.appendChild(b); }); V.appendChild(jump);
  const nx = nextLesson(); const cu = currentUnit();
  UNITS.forEach(u => {
    const p = unitProgress(u); const open = S.openUnits[u.id] != null ? S.openUnits[u.id] : u === cu;
    const box = el('section', 'unit' + (open ? ' open' : '')); box.id = 'unit-' + u.id;
    const ban = el('button', 'ubanner'); ban.setAttribute('aria-expanded', open); if (UC[u.id]) box.style.setProperty('--uc', UC[u.id]);
    ban.innerHTML = '<span class="nm">' + u.n + '</span><h3>' + esc(u.title) + '</h3><span class="pr">' + p.done + '/' + p.n + ' · boss ' + p.b + '/' + p.bn + '</span><span class="chev" aria-hidden="true">▾</span><span class="utrack"><i style="width:' + p.pct + '%"></i></span>';
    ban.onclick = () => { S.openUnits[u.id] = !open; save(); vt(renderPath); };
    box.appendChild(ban);
    if (open) {
      const sub = el('div', 'usub'); sub.appendChild(el('p', 'small muted', esc(u.desc || '')));
      const ta = el('div', 'row'); const t1 = el('button', 'btn ghost', 'Superar ' + u.n + ' con una prueba'); t1.title = '10 preguntas; con un 80 % todas sus lecciones quedan como saltadas'; t1.onclick = () => unitTestOut(u); const t2 = el('button', 'btn ghost', 'Repasar todo ' + u.n); t2.onclick = () => openSession('Repaso de ' + u.n, shuffle(Object.keys(Q).filter(id => Q[id].unit === u.id && QUICK.includes(Q[id].type))).slice(0, 15), 'mix'); ta.append(t1, t2); sub.appendChild(ta);
      box.appendChild(sub);
      const path = el('div', 'path');
      u.lessons.forEach((l, i) => {
        const st = S.lessons[l.id]; const unl = isUnlocked(l); const m = mastery(l); const node = el('div', 'node');
        const cls = st && st.done ? (st.skipped ? 'skipped' : 'done') : unl ? 'open' : 'locked';
        const b = el('button', 'nbtn ' + cls + (nx === l ? ' current' : '') + ' m' + m.k, st && st.done ? (st.skipped ? '↷' : '✓') : unl ? String(i + 1) : '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1v11H6V10zm2 0h6V7a3 3 0 0 0-6 0z" fill="currentColor"/></svg>');
        b.setAttribute('aria-label', l.title + ' · ' + m.t + (unl ? '' : ' · bloqueada: puedes saltar con una prueba'));
        b.onclick = () => { SFX.tap(); lessonSheet(l); };
        if (nx === l) node.appendChild(el('div', 'startbubble', 'EMPIEZA'));
        node.append(b, el('div', 'ninfo', '<b>' + esc(l.title) + '</b><span>' + (st && st.done && !st.skipped ? '<span class="stars">' + '★'.repeat(st.stars) + '☆'.repeat(3 - st.stars) + '</span> · ' : '') + '<span class="mchip m' + m.k + ' nx-est" data-k="' + m.k + '" data-l="' + l.id + '" data-hecha="' + (isDone(l) && !(S.lessons[l.id] || {}).skipped ? 1 : 0) + '">' + m.t + '</span> · ' + (l.min || 6) + ' min</span>'));
        path.appendChild(node);
      });
      const bnode = el('div', 'node');
      const bb = el('button', 'nbtn boss ' + (p.b === p.bn && p.bn ? 'done' : 'open'), 'B'); bb.setAttribute('aria-label', 'Boss de ' + u.n);
      bb.onclick = () => { const allDone = u.lessons.every(isDone); if (!allDone) { const s = sheet('<div class="eyebrow">' + u.n + ' · boss</div><h3 class="steph">Boss final de ' + u.n + '</h3><p>Mezcla ' + p.bn + ' preguntas de toda la práctica. Aún te quedan lecciones sin hacer: puedes intentarlo igualmente o superar antes la práctica con una prueba.</p>'); const r = el('div', 'sheetacts'); const a = el('button', 'btn acc big', 'Intentarlo igualmente'); a.onclick = () => { s.close(); openSession('Boss ' + u.n, shuffle(u.boss.map(q => q.id)), 'mix'); }; const c = el('button', 'btn ghost', 'Prueba para superar ' + u.n); c.onclick = () => { s.close(); unitTestOut(u); }; r.append(a, c); s.el.appendChild(r); return; } openSession('Boss ' + u.n, shuffle(u.boss.map(q => q.id)), 'mix'); };
      bnode.append(bb, el('div', 'ninfo', '<b>Boss final de ' + u.n + '</b><span>' + p.bn + ' preguntas mezcladas · ' + p.b + ' acertadas</span>'));
      path.appendChild(bnode); box.appendChild(path);
    }
    V.appendChild(box);
  });
  enhance(V);
}

/* ================= PRACTICAR ================= */
let PSUB = 'hub';
function startReview() { const ids = shuffle(dueIds()).slice(0, 30); if (!ids.length) { toast('No tienes repasos pendientes hoy'); return; } openSession('Repaso de hoy', ids, 'review'); }
function weightedPool(filterUnits) {
  const d = DAY();
  return Object.keys(Q).filter(id => { const q = Q[id]; if (filterUnits && !filterUnits.includes(q.unit)) return false; if (q.src === 'def') return false; if (q.src === 'sim' || q.src === 'boss' || q.src === 'bank') return true; return isDone(LBYID[q.ref] || {}) || S.unlockAll; })
    .map(id => { const c = S.cards[id]; const w = !c ? 1 : c.ok ? (c.due <= d ? 2 : .5) : 3; return { id, w: w * Math.random() }; }).sort((a, b) => b.w - a.w).map(x => x.id);
}
function startMixed() { const pool = weightedPool().filter(id => Q[id].type !== 'term'); openSession('Práctica intercalada', shuffle(pool.slice(0, 15)), 'mix'); }
function renderPractice() {
  const V = $('#v-practicar'); V.innerHTML = '';
  const head = el('div', '', '<div class="eyebrow">$ ./practicar</div><h2 class="title">Practicar</h2>');
  if (PSUB !== 'hub') { const back = el('button', 'linkbtn', '← Todos los modos'); back.onclick = () => { PSUB = 'hub'; vt(renderPractice); }; head.appendChild(back); }
  V.appendChild(head);
  if (PSUB === 'hub') {
    const R = exResumeCTA(); if (R) V.appendChild(R);
    const due = dueIds().length, C = bkCounts('test'), tot = s => Object.values(C).reduce((a, x) => a + x[s], 0);
    const M = (box, ic, h, p, cnt, fn, hot) => { const b = el('button', 'mode' + (hot ? ' hot' : ''), '<span class="ic">' + ic + '</span><h4>' + h + '</h4><p>' + p + '</p>' + (cnt != null ? '<span class="cnt">' + cnt + '</span>' : '')); b.onclick = () => { SFX.tap(); fn(); }; box.appendChild(b); };
    const sec = (t, sub) => { V.appendChild(el('h3', 'sectitle', t + (sub ? ' <small class="muted">' + sub + '</small>' : ''))); const b = el('div', 'modes'); V.appendChild(b); return b; };
    const s1 = sec('Hoy');
    M(s1, '$ repaso', 'Repaso de hoy', 'Lo que toca según la repetición espaciada. Hazlo primero cada día.', due + ' pendientes', startReview, due > 0);
    M(s1, '$ mezcla', 'Práctica intercalada', '15 preguntas mezcladas, con prioridad a tus fallos.', null, startMixed);
    const s0 = sec('Bancos de preguntas', 'tipo test · por parciales y prácticas');
    M(s0, '$ falladas', 'Falladas', 'Las que fallaste la última vez. Al acertarlas verás «Respuesta corregida» y pasan a acertadas.', tot('ko') + ' preguntas', () => bkGo('ko'), tot('ko') > 0);
    M(s0, '$ acertadas', 'Acertadas', 'Las que acertaste la última vez, para repasarlas.', tot('ok') + ' preguntas', () => bkGo('ok'));
    M(s0, '$ no-vistas', 'No vistas', 'Las que todavía no has intentado.', tot('new') + ' preguntas', () => bkGo('new'));
    const s2 = sec('Exámenes y simulacros', 'navegación libre: puedes cambiar respuestas hasta entregar');
    M(s2, '$ examen --test', 'Examen tipo test', 'Elige parciales o prácticas (combinables), la longitud y si se corrige al final o al momento.', null, () => { PSUB = 'exam'; vt(renderPractice); });
    M(s2, '$ simulacro --definitivo', 'Simulacro definitivo', SDEF.length + ' preguntas de P01 a P11, casi todas casos de terminal y árboles de ficheros. Entero, por parciales o por temas; cada fallo resta ⅓.', sdRunning() ? 'en curso · ' + exDoneN(sdRunning()) + '/' + sdRunning().ids.length : sdLastRun() ? 'última nota ' + fmt2(exScore(sdLastRun()).nota) : null, openSimDef, !!sdRunning());
    M(s2, '$ simulacro --parcial2', 'Simulacro 2.º parcial', '30 preguntas del simulacro: 10 de P01, 10 de P05 y 10 de P06, en todos los formatos. Cada fallo resta ⅓.', null, () => capSim());
    M(s2, '$ simulacro --parcial4', 'Simulacros del 4.º parcial', '10 cuestiones tipo test y 2 scripts, como el examen del viernes 4 de diciembre: P10 y P11 con arrastre de P07–P09.', P4.sims.length + ' simulacros', () => p4Go('sims'));
    M(s2, '$ simulacro --parcial3', 'Simulacros del 3.er parcial', '10 cuestiones tipo test y 2 scripts, como el examen.', P3.sims.length + ' simulacros', () => p3Go('sims'));
    M(s2, '$ examen --practico', 'Examen práctico', 'Ejercicios de terminal al azar, corregidos solos.', null, () => { PSUB = 'termexam'; vt(renderPractice); });
    const d = el('details', 'more'); d.innerHTML = '<summary><b>Más formas de entrenar</b> <span class="muted small">simulacro oficial, bancos por práctica, retos y terminal libre</span></summary>'; const s3 = el('div', 'modes'); d.appendChild(s3); V.appendChild(d);
    M(s3, '$ simulacro', 'Simulacro oficial', 'Las 65 preguntas reales, resueltas y explicadas.', BANK.SIM.filter(q => S.cards[q.id] && S.cards[q.id].ok).length + '/65 acertadas', () => { PSUB = 'sim'; vt(renderPractice); });
    UNITS.filter(u => u.practice).forEach(u => M(s3, '$ ' + u.n.toLowerCase(), 'Banco de práctica ' + u.n, u.practiceDesc || 'Todos los formatos de pregunta sobre ' + u.title.toLowerCase() + '.', u.practice.filter(q => S.cards[q.id] && S.cards[q.id].ok).length + '/' + u.practice.length + ' acertadas', () => { PSUB = 'bank:' + u.id; vt(renderPractice); }));
    M(s3, '$ ./retos', 'Retos infinitos', 'Permisos, umask, comodines, fork, estados de dpkg y líneas de /etc/passwd y /etc/shadow, y VirtualBox (discos, RAM y archivos); siempre nuevos.', null, () => { PSUB = 'retos'; vt(renderPractice); });
    M(s3, '$ bash', 'Terminal libre', 'Un Ubuntu simulado para probar lo que quieras.', null, () => { PSUB = 'term'; vt(renderPractice); });
    return;
  }
  if (PSUB === 'bancos' || PSUB === 'err') return renderBancos(V);
  if (PSUB === 'exam') return renderExamCfg(V);
  if (PSUB === 'termexam') return renderTermExamCfg(V);
  if (PSUB === 'sim') return renderList(V, 'Simulacro oficial', BANK.SIM, true);
  if (PSUB.startsWith('bank:')) { const u = unitOf(PSUB.slice(5)); return renderList(V, 'Banco de práctica ' + u.n, u.practice || [], false); }
  if (PSUB === 'retos') return renderRetos(V);
  if (PSUB === 'term') { V.appendChild(el('p', 'lead', 'Escribe <code>help</code> para ver las órdenes. Usuarios: alumno (del grupo sudo), alumno2 (<code>su alumno2</code>, no puede usar sudo) y root (bloqueado: usa <code>sudo</code>). Puedes crear cuentas con <code>sudo useradd</code>. ↑ recupera órdenes y Tab completa nombres.')); const t = terminal({ title: 'alumno@so-lab01: ~ (terminal libre)', intro: 'Ubuntu 24.04.5 LTS simulado. Prueba: ls -la, umask, sudo apt install tree, ln -s, sudo useradd -m pepe, id, groups…' }); V.appendChild(t.el); setTimeout(() => t.focus(), 50); return; }
}
function renderExamCfg(V) {
  const p = el('div', 'panel'); p.innerHTML = '<h3>Examen tipo test</h3><p class="small muted">Preguntas de una respuesta, de varias y de verdadero o falso. Puedes moverte entre ellas, saltar desde el panel y cambiar tus respuestas hasta entregar.</p>';
  let ts = (Array.isArray(S.exSel) ? S.exSel : SDP.all).slice(), N = 20, live = false;
  const pool = () => Object.keys(Q).filter(id => { const q = Q[id]; return ts.includes(qT(q)) && CHOICE.includes(qType(q)) && q.src !== 'def'; });
  const info = el('p', 'small muted'), upd = () => { const n = pool().length; info.textContent = n ? n + ' preguntas disponibles · ' + scopeLabel(ts) : 'Elige al menos un parcial o una práctica'; go2.disabled = !n; go2.textContent = n ? 'Empezar · ' + Math.min(N, n) + ' preguntas' : 'Elige qué entra'; };
  p.appendChild(scopePicker(ts, v => { ts = v; S.exSel = v; save(); upd(); }));
  const nr = el('div', 'filters'); nr.appendChild(el('span', 'sdlbl', 'Longitud')); [10, 20, 30, 40].forEach(n => { const c = el('button', 'chip', n + ' preguntas'); c.setAttribute('aria-pressed', n === N); c.onclick = () => { N = n; $$('.chip', nr).forEach(x => x.setAttribute('aria-pressed', x === c)); upd(); }; nr.appendChild(c); });
  const mr = el('div', 'filters'); mr.appendChild(el('span', 'sdlbl', 'Corrección'));
  [[false, 'Al entregar · fallo −⅓'], [true, 'Inmediata, pregunta a pregunta']].forEach(([v, l]) => { const c = el('button', 'chip', l); c.setAttribute('aria-pressed', v === live); c.onclick = () => { live = v; $$('.chip', mr).forEach(x => x.setAttribute('aria-pressed', x === c)); }; mr.appendChild(c); });
  const go2 = el('button', 'btn acc big', 'Empezar'); go2.style.marginTop = '.8rem';
  go2.onclick = () => exStart({ kind: 'exam', title: 'Examen tipo test', pk: 'exam', sc: scopeLabel(ts), ts: ts.slice(), live, ids: shuffle(pool()).slice(0, N) });
  p.append(nr, mr, info, go2); V.appendChild(p); upd();
  if (S.exams.length) { const h = el('div', 'panel'); h.innerHTML = '<h3>Tus últimos exámenes</h3>' + S.exams.slice(-8).reverse().map(e => '<div class="planday"><b>' + fmtDay(e.d) + '</b><span>' + esc(e.sc || 'Examen') + ' · ' + fmt2(e.pen) + ' con penalización (' + fmt2(e.nota) + ' sin) · ' + e.n + ' preguntas</span></div>').join(''); V.appendChild(h); }
}
function renderTermExamCfg(V) {
  const p = el('div', 'panel'); p.innerHTML = '<h3>Examen práctico de terminal</h3><p class="small muted">Ejercicios reales en la terminal simulada, elegidos al azar. Se corrigen solos según el estado final.</p>';
  let ts = SDP.all.slice(); const pool = () => Object.keys(Q).filter(id => Q[id].type === 'term' && ts.includes(qT(Q[id])));
  const b = el('button', 'btn acc big', 'Empezar (6 ejercicios)'); b.style.marginTop = '.8rem';
  const upd = () => { const n = pool().length; b.disabled = !n; b.textContent = n ? 'Empezar (' + Math.min(6, n) + ' ejercicios)' : 'No hay ejercicios con esta selección'; };
  p.appendChild(scopePicker(ts, v => { ts = v; upd(); }));
  b.onclick = () => openSession('Examen práctico', shuffle(pool()).slice(0, 6), 'mix');
  p.appendChild(b); V.appendChild(p); upd();
}
function renderList(V, title, qs, isSim) {
  const F = { t: '', st: '' };
  const filt = el('div', 'filters'); const list = el('div', 'qlist');
  const draw = () => {
    filt.innerHTML = ''; const mk = (l, on, fn) => { const c = el('button', 'chip', l); c.setAttribute('aria-pressed', on); c.onclick = fn; filt.appendChild(c); };
    if (isSim) { mk('Todas', !F.t, () => { F.t = ''; draw(); }); ['u2', 'u3', 'u4'].forEach(u => mk('Tema ' + u.slice(1).padStart(2, '0'), F.t === u, () => { F.t = u; draw(); })); filt.appendChild(el('span', 'sep')); }
    mk('Sin hacer', F.st === 'new', () => { F.st = F.st === 'new' ? '' : 'new'; draw(); }); mk('Falladas', F.st === 'ko', () => { F.st = F.st === 'ko' ? '' : 'ko'; draw(); });
    list.innerHTML = '';
    const L = qs.filter(q => (!F.t || q.unit === F.t) && (!F.st || (F.st === 'new' && !S.cards[q.id]) || (F.st === 'ko' && S.cards[q.id] && !S.cards[q.id].ok)));
    if (!L.length) list.appendChild(el('p', 'muted', 'No hay preguntas con este filtro.'));
    L.forEach(q => list.appendChild(listCard(q)));
  };
  if (title) { const top = el('div', 'row'); top.appendChild(el('h3', '', title)); const b = el('button', 'btn ghost', 'Hacerlas una a una'); b.onclick = () => exStart({ kind: 'list', title, live: true, keepOrder: isSim, ids: qs.map(q => q.id) }); top.appendChild(b); V.appendChild(top); }
  V.append(filt, list); draw();
}
function listCard(q) {
  const c = el('article', 'qcard'); c.id = 'card-' + q.id;
  const st = () => { const k = S.cards[q.id]; return k ? (k.ok ? '<span class="qstat ok">✓ acertada</span>' : '<span class="qstat ko">✗ fallada</span>') : '<span class="qstat"></span>'; };
  const head = el('div', 'qhead', '<span class="qnum">' + esc(q.label || q.id) + '</span>' + (q.topic && TOPIC[q.topic] ? '<span class="qtag">' + TOPIC[q.topic] + '</span>' : '') + st());
  c.appendChild(head);
  const foot = el('div', 'row'); foot.hidden = true;
  const body = renderQ(q, { focus: false, onDone: (ok, conf) => { (ok ? SFX.ok : SFX.ko)(0); grade(q.id, ok, conf); head.lastChild.outerHTML = st(); foot.hidden = false; } });
  if (q.ref && LBYID[q.ref]) { const r = el('button', 'linkbtn', 'Repasar la lección «' + esc(LBYID[q.ref].title) + '»'); r.onclick = () => openLesson(q.ref); foot.appendChild(r); }
  const again = el('button', 'btn ghost', 'Repetir'); again.onclick = () => c.replaceWith(listCard(q)); foot.appendChild(again);
  c.append(body, foot); return c;
}

/* ---------- retos ---------- */
const SYM = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
function toSym(sp, u, g, o) { const s = (SYM[u] + SYM[g] + SYM[o]).split(''); if (sp & 4) s[2] = s[2] === 'x' ? 's' : 'S'; if (sp & 2) s[5] = s[5] === 'x' ? 's' : 'S'; if (sp & 1) s[8] = s[8] === 'x' ? 't' : 'T'; return s.join(''); }
function uniq4(ans, cands) { const s = new Set([ans]); for (const c of shuffle(cands)) { if (s.size >= 4) break; if (c && !s.has(c)) s.add(c); } return [...s]; }
const GEN = {
  // P10: aritmética entera de bash, calculada con el simulador
  arit() { const sh = new LinuxShell({}); const a = pick([7, 9, 10, 13, 17, 20, 25]), b = pick([2, 3, 4, 5]), c = pick([1, 2, 3]), d = pick([1, 2, 3, 4, 5, 6, 7]);
    const T = ['echo $(( ' + a + ' / ' + b + ' ))', 'echo $(( ' + a + ' % ' + b + ' ))', 'echo $(( -' + a + ' / ' + b + ' ))', 'echo $(( ' + b + ' ** ' + (c + 1) + ' ))', 'echo $(( ' + a + ' / ' + b + ' * ' + b + ' ))', 'x=' + a + '; (( x += ' + b + ' )); echo $x',
      'x=' + a + '; echo $(( x++ )) $x', 'x=' + a + '; echo $(( ++x )) $x', 'echo $(( ' + a + ' > ' + b + ' ))', 'echo $(( ' + a + ' & ' + b + ' ))', 'echo $(( ' + a + ' | ' + b + ' ))', 'echo $(( ' + a + ' ^ ' + b + ' ))', 'echo $(( ~' + b + ' ))', 'echo $(( ' + b + ' << ' + c + ' ))',
      'echo $(( ' + a + ' >> ' + c + ' ))', 'r=' + a + '+' + b + '; echo $r', 'echo $(( 0' + c + d + ' ))', 'echo $(( 10#0' + c + d + ' ))', 'echo $(( ' + a + ' > ' + b + ' ? ' + a + ' : ' + b + ' ))', '(( ' + a + ' - ' + a + ' )); echo $?', '(( ' + a + ' % ' + b + ' )); echo $?', 'n=' + a + '; echo $(( n / ' + b + ' )) $(( n % ' + b + ' ))'];
    const cmd = pick(T); const out = sh.run(cmd).replace(/\n$/, ''); const ans = out;
    let c2; const nums = out.split(' ').map(Number);
    if (nums.length === 2 && nums.every(n => !isNaN(n))) c2 = [nums[1] + ' ' + nums[0], nums[0] + ' ' + nums[0], nums[1] + ' ' + nums[1], (nums[0] + 1) + ' ' + nums[1], nums[0] + ' ' + (nums[1] + 1), (nums[0] - 1) + ' ' + nums[1], nums[0] + ' ' + (nums[1] - 1)];
    else if (!isNaN(+out)) { const n = +out; c2 = [n + 1, n - 1, -n, n * 2, a + b, a * b, 0, 1, String((a / b).toFixed(2)).replace('.', ',')].map(String); }
    else c2 = [String(a + b), 'r', '$r', a + ' + ' + b];
    return { q: '¿Qué escribe <code>' + esc(cmd) + '</code>?', ans, opts: uniq4(ans, c2), e: '<p>Salida real: <code>' + esc(out) + '</code>. En bash la aritmética es entera: / trunca hacia cero, % es el resto (con el signo del dividendo), ** es la potencia, un 0 delante es octal (10# lo evita), x++ devuelve el valor de antes y ++x el de después, y (( )) da código 0 si el resultado no es 0.</p>' }; },
  // P10: ¿cuántas vueltas da el bucle?
  vueltas() { const sh = new LinuxShell({}); const s = pick([0, 1, 2, 3]), e = s + pick([3, 4, 5, 6, 8]), p = pick([1, 1, 2, 3]);
    const L = ['i=' + s + '; while [ $i -le ' + e + ' ]; do echo x; i=$(( i + ' + p + ' )); done', 'i=' + s + '; while [ $i -lt ' + e + ' ]; do echo x; i=$(( i + ' + p + ' )); done', 'i=' + s + '; until [ $i -gt ' + e + ' ]; do echo x; i=$(( i + ' + p + ' )); done',
      'i=' + s + '; until [ $i -ge ' + e + ' ]; do echo x; (( i += ' + p + ' )); done', 'i=' + e + '; while (( i > ' + s + ' )); do echo x; (( i -= ' + p + ' )); done', 'for (( i=' + s + '; i<=' + e + '; i+=' + p + ' )); do echo x; done', 'for i in $(seq ' + s + ' ' + p + ' ' + e + '); do echo x; done',
      'i=' + s + '; while true; do (( i++ )); [ $i -gt ' + e + ' ] && break; echo x; done', 'for i in $(seq ' + s + ' ' + e + '); do (( i % 2 == 0 )) && continue; echo x; done'];
    const loop = pick(L), askI = Math.random() < .35 && /^i=/.test(loop); const cmd = askI ? loop.replace(/echo x; /, '') + '; echo $i' : loop;
    const out = sh.run(cmd).replace(/\n$/, ''); const n = askI ? out : String(out ? out.split('\n').filter(x => x === 'x').length : 0);
    const c2 = [+n + 1, +n - 1, +n + 2, e - s, e, s, 0].map(String);
    return { q: askI ? '¿Qué valor escribe el <code>echo $i</code> final?<pre class="code">' + esc(cmd.replace(/; /g, '\n').replace(/\ndo\n/g, '\ndo\n    ')) + '</pre>' : '¿Cuántas veces escribe <code>x</code>?<pre class="code">' + esc(cmd) + '</pre>', ans: n, opts: uniq4(n, c2),
      e: '<p>Resultado real: <b>' + esc(n) + '</b>. while repite mientras la condición es verdadera; until, hasta que lo sea. Cuenta la primera y la última vuelta con cuidado: con -le entra el valor final, con -lt no. break sale del bucle y continue salta a la siguiente vuelta.</p>' }; },
  // P11: expansiones de parámetros de cadenas
  cadenas() { const sh = new LinuxShell({});
    const V = [['/home/alumno/docs/informe.final.pdf', ['${v%/*}', '${v##*/}', '${v#*/}', '${v%.*}', '${v%%.*}', '${v##*.}', '${v#*.}', '${#v}', '${v:6:6}', '${v//o/0}']], ['Toronto', ['${v%o*}', '${v%%o*}', '${v#*o}', '${v##*o}', '${v/o/0}', '${v//o/0}', '${v^^}', '${v,,}', '${v:2:3}', '${v: -3}', '${#v}']],
      ['archivo.tar.gz', ['${v%.*}', '${v%%.*}', '${v#*.}', '${v##*.}', '${v/./_}', '${v//./_}', '${v:0:3}', '${#v}', '${v^}']], ['ana@ujaen.es', ['${v%%@*}', '${v##*@}', '${v#*@}', '${v%.*}', '${v^^}', '${v:4:5}', '${#v}', '${v/@/ en }']], ['hola mundo', ['${v^}', '${v^^}', '${v// /_}', '${v/o/0}', '${v//o/0}', '${v:5}', '${v:0:4}', '${v: -3}', '${#v}', '${v#* }', '${v% *}']],
      ['abc123', ['${v:2:3}', '${v:3:1}', '${v:0:1}', '${v: -2}', '${v:(-3):2}', '${#v}', '${v//[0-9]/X}', '${v//[a-z]/}', '${v^^}']]];
    const k = pick(V), val = k[0], ops = k[1], op = pick(ops); const run = x => sh.run('v="' + val + '"; echo "[' + x + ']"').replace(/^\[|\]$/g, '');
    const ans = run(op) || '(cadena vacía)'; const c2 = ops.filter(x => x !== op).map(x => run(x) || '(cadena vacía)').concat([val]);
    return { q: 'Con <code>v="' + esc(val) + '"</code>, ¿qué escribe <code>echo "' + esc(op) + '"</code>?', ans, opts: uniq4(ans, c2), e: '<p>Resultado real: <code>' + esc(ans) + '</code>. # y ## quitan por delante (corto y largo), % y %% por detrás, / sustituye la primera y // todas, :i:n saca n caracteres desde la posición i (se cuenta desde 0), ^^ y ,, cambian a mayúsculas o minúsculas y ${#v} es la longitud.</p>' }; },
  cond() { const sh = new LinuxShell({ setup: { mk: [['vacio.txt', 'f', 0o664, ''], ['notas.txt', 'f', 0o664, 'hola\n'], ['fotos', 'd'], ['roto', 'l', 0o777, '/no/existe']] } });
    const n1 = pick([3, 5, 7, 10, 12]), n2 = pick([3, 5, 7, 10, 12]);
    const C = [() => '[ ' + n1 + ' ' + pick(['-eq', '-ne', '-gt', '-ge', '-lt', '-le']) + ' ' + n2 + ' ]', () => '[ 5 ' + pick(['-eq', '=']) + ' 05 ]', () => '[ ' + n1 + ' -gt ' + pick(['a', 'diez']) + ' ]',
      () => '[ ' + pick(['-f', '-d', '-e', '-s']) + ' ' + pick(['vacio.txt', 'notas.txt', 'fotos', 'nada.txt']) + ' ]', () => '[ ' + pick(['-h', '-e']) + ' roto ]', () => 'v=; [ ' + pick(['-z "$v"', '-n "$v"', '-n $v', '-z $v']) + ' ]',
      () => '[ ' + pick(['"abc" = "abc"', '"abc" != "abd"', 'adiós \\< hola', 'hola \\< adiós']) + ' ]', () => pick(['[-d fotos ]', '[ -d fotos]', '[ -d fotos ]', 'test -d fotos']), () => '[[ ' + pick(['abc == a*', 'abc == "a*"', 'si =~ ^s(i)?$', 'siempre =~ ^s(i)?$']) + ' ]]',
      () => '[ ! -e ' + pick(['notas.txt', 'nada.txt']) + ' ]', () => '[ -f notas.txt ] && [ ' + pick(['-x', '-r']) + ' notas.txt ]'];
    const c = pick(C)(); const out = sh.run(c + '; echo $?').trim().split('\n'); const code = out[out.length - 1];
    const L = { 0: '0 · verdadero', 1: '1 · falso', 2: '2 · error (sintaxis o tipo)', 127: '127 · orden no encontrada' }; const ans = L[code] || code;
    return { q: 'En el directorio hay <code>vacio.txt</code> (vacío), <code>notas.txt</code> (con texto, rw-rw-r--), el directorio <code>fotos</code> y el enlace roto <code>roto</code>. ¿Qué escribe <code>' + esc(c) + '; echo $?</code>?', ans, opts: uniq4(ans, Object.values(L)), e: '<p>Salida real: <code>' + esc(out.join(' · ')) + '</code>. 0 = verdadero, 1 = falso, 2 = error de [ (operando no entero, falta ]…), 127 = no encuentra la orden (por ejemplo «[-d»).</p>' }; },
  vars() { const sh = new LinuxShell({});
    const T = [['v=3; echo ${v}hola', ['3hola', '(línea vacía)', 'vhola', '3 hola']], ['v=3; echo $vhola', ['(línea vacía)', '3hola', 'vhola', '$vhola']], ['v="a   b"; echo $v', ['a b', 'a   b', '(línea vacía)', '"a   b"']], ['v="a   b"; echo "$v"', ['a   b', 'a b', '$v', '"a   b"']],
      ["v=Mundo; echo 'Hola $v'", ['Hola $v', 'Hola Mundo', 'Hola', "'Hola Mundo'"]], ['echo "El precio es \\$5"', ['El precio es $5', 'El precio es \\$5', 'El precio es 5', 'El precio es']], ["echo 'El precio es \\$5'", ['El precio es \\$5', 'El precio es $5', 'El precio es 5', 'El precio es']],
      ['v2=1+2; echo $v2', ['1+2', '3', '(línea vacía)', 'v2']], ['set -- uno "dos tres" cuatro; echo $#', ['3', '4', '1', '0']], ['set -- uno "dos tres" cuatro; echo "$2"', ['dos tres', 'dos', 'tres', 'uno']], ['set -- a b c d e f g h i j; echo $10', ['a0', 'j', '10', '(línea vacía)']],
      ['set -- a b c d e f g h i j; echo ${10}', ['j', 'a0', '10', '(línea vacía)']], ['n=Ana; unset n; echo "[$n]"', ['[]', '[Ana]', '[$n]', '[n]']], ['echo "Hoy: $(echo lunes)"', ['Hoy: lunes', 'Hoy: $(echo lunes)', 'Hoy: echo lunes', 'Hoy:']], ['echo -e "a\\tb"', ['a\tb', 'a\\tb', 'atb', 'a b']]];
    const t = pick(T); const out = sh.run(t[0]).replace(/\n$/, ''); const ans = out === '' ? '(línea vacía)' : out;
    return { q: '¿Qué escribe <code>' + esc(t[0]) + '</code>?', ans, opts: uniq4(ans, t[1]), e: '<p>Salida real: <code>' + esc(out || '(nada)') + '</code>. Llaves para delimitar el nombre; las comillas dobles expanden y las simples no; todo es una cadena; por encima de 9 los posicionales llevan llaves.</p>' }; },
  vm() { const v = Math.floor(Math.random() * 4);
    if (v === 0) { const max = pick([20, 25, 30, 40, 50, 64]), used = pick([8, 9, 11, 12, 14, 17]), fixed = Math.random() < .5, ans = (fixed ? max : used) + ' GB';
      return { q: 'Disco <code>.vdi</code> de <b>' + max + ' GB</b> máximo, ' + (fixed ? 'con «Reservar completamente» marcado' : 'sin marcar «Reservar completamente»') + '. El invitado ocupa ' + used + ' GB. ¿Cuánto ocupa el archivo en el disco del anfitrión?', ans, opts: uniq4(ans, [max, used, max - used, max * 2, used * 2, 2].map(x => x + ' GB')), e: '<p>' + (fixed ? 'Reservado completamente: el archivo tiene <b>el tamaño elegido</b> desde el principio, aunque el invitado use menos.' : 'Sin marcar nada la asignación es <b>dinámica</b>: el archivo ocupa lo que usa el invitado y crece hasta el máximo, nunca más. Es algo más lento, pero ahorra disco.') + '</p>' }; }
    if (v === 1) { const host = pick([8, 12, 16, 32]), mb = pick([2048, 3072, 4096, 6144, 8192]), g = mb / 1024, left = host - g, ok = mb >= 4096, yes = ' · cumple el mínimo', no = ' · no cumple el mínimo', ans = left + ' GB' + (ok ? yes : no);
      return { q: 'Anfitrión con ' + host + ' GB de RAM. Das a la máquina virtual <b>' + mb + ' MB</b> para Ubuntu 24.04. Con la VM encendida, ¿cuánta RAM le queda al anfitrión y cumple el mínimo de Ubuntu?', ans, opts: uniq4(ans, [host + ' GB' + (ok ? yes : no), left + ' GB' + (ok ? no : yes), (host + g) + ' GB' + yes, (left + 1) + ' GB' + (ok ? yes : no), (host - 4) + ' GB' + (ok ? no : yes)]), e: '<p>Lo que asignas a la VM <b>no está disponible para el anfitrión</b>: ' + host + ' − ' + g + ' = ' + left + ' GB. El mínimo de Ubuntu 24.04 son <b>4 GB</b> (4096 MB), 2 GHz de doble núcleo y 25 GB de disco.</p>' }; }
    if (v === 2) { const F = [['.vbox', 'la configuración de la máquina virtual'], ['.vbox-prev', 'la copia de seguridad de la configuración'], ['.vdi', 'el disco virtual en el formato propio de VirtualBox'], ['.ova', 'la máquina exportada en un solo archivo (variante de tar)'], ['.ovf', 'la máquina exportada en varios archivos separados'], ['.iso', 'la imagen idéntica de un CD/DVD, sin comprimir'], ['.vmdk', 'un disco virtual en formato Virtual Machine Disk'], ['VBoxLinuxAdditions.run', 'el instalador de las guest additions para Linux']];
      const x = pick(F); return { q: 'Te encuentras <code>' + x[0] + '</code>. ¿Qué es?', ans: x[1], opts: uniq4(x[1], F.map(y => y[1])), e: '<p>' + F.map(y => '<code>' + y[0] + '</code>: ' + y[1]).join(' · ') + '.</p>' }; }
    const SC = [['El hipervisor se ejecuta directamente sobre el hardware, sin sistema debajo', 'hipervisor de tipo 1'], ['Instalas VirtualBox en tu Windows y dentro ejecutas Ubuntu', 'hipervisor de tipo 2'], ['El Windows sobre el que has instalado VirtualBox', 'sistema anfitrión'], ['El Ubuntu que corre en una ventana de VirtualBox', 'sistema invitado'], ['Controladores que vienen con VirtualBox y se instalan en el Ubuntu de la VM', 'guest additions'], ['Guardas el estado de la VM antes de una prueba para poder volver a él', 'instantánea'], ['Para cambiar de sistema tienes que reiniciar el ordenador', 'arranque dual'], ['Liberas el ratón atrapado en la ventana del invitado', 'tecla host']];
    const x = pick(SC); return { q: x[0] + '. ¿Cómo se llama?', ans: x[1], opts: uniq4(x[1], SC.map(y => y[1])), e: '<p>Repasa en P01: ' + SC.map(y => y[1]).join(' · ') + '.</p>' }; },
  perm() { const sp = Math.random() < .3 ? pick([1, 2, 4]) : 0, u = pick([4, 5, 6, 7, 7, 6]), g = pick([0, 1, 4, 5, 6, 7]), o = pick([0, 1, 4, 5, 2, 3]);
    const pre = sp ? String(sp) : '', oct = pre + u + g + o, sym = toSym(sp, u, g, o);
    const vary = () => { const k = Math.floor(Math.random() * 3); const a = [u, g, o]; a[k] = (a[k] + pick([1, 2, 4, 3, 5])) % 8; return a; };
    if (Math.random() < .5) { const c = []; for (let i = 0; i < 8; i++) { const a = vary(); c.push(toSym(sp, a[0], a[1], a[2])); } if (sp) c.push(toSym(sp === 4 ? 2 : 4, u, g, o));
      return { q: '¿Qué permisos deja <code>chmod ' + oct + ' f</code>? (sin la letra de tipo)', ans: sym, opts: uniq4(sym, c), e: '<p>' + oct.split('').map((d, i) => sp && i === 0 ? d + ' = ' + (d === '4' ? 'setuid' : d === '2' ? 'setgid' : 'sticky') : d + ' = ' + SYM[+d]).join(' · ') + (sp ? '. La letra especial va en mayúscula si no hay x debajo.' : '') + '</p>' }; }
    const c = []; for (let i = 0; i < 8; i++) { const a = vary(); c.push(pre + a.join('')); } c.push(pre + o + g + u); if (sp) c.push('' + u + g + o);
    return { q: '¿Qué número octal corresponde a <code>' + sym + '</code>?', ans: oct, opts: uniq4(oct, c), e: '<p>r=4, w=2, x=1 por clase. s en el propietario suma 4000, s en el grupo 2000 y t en otros 1000 (en mayúscula si falta la x).</p>' }; },
  umask() { const um = pick(['022', '002', '027', '077', '005', '033', '011', '007', '017', '037', '332', '222', '006', '055']);
    const kind = pick([['un fichero de datos (pide 666)', 6], ['un directorio con mkdir (pide 777)', 7], ['un ejecutable compilado (pide 777)', 7]]);
    const base = [kind[1], kind[1], kind[1]], m = um.split('').map(Number), res = base.map((b, i) => b & ~m[i] & 7);
    const sym = res.map(d => SYM[d]).join(''); const wrong = base.map((b, i) => Math.max(0, b - m[i])).map(d => SYM[d]).join('');
    const c = [wrong, m.map(d => SYM[d]).join(''), base.map((b, i) => (b | m[i]) & 7).map(d => SYM[d]).join('')]; for (let i = 0; i < 6; i++) { const r = res.slice(); const k = Math.floor(Math.random() * 3); r[k] = r[k] ^ pick([1, 2, 4]); c.push(r.map(d => SYM[d]).join('')); }
    return { q: 'Con <code>umask ' + um + '</code> se crea ' + kind[0] + '. ¿Qué permisos tendrá?', ans: sym, opts: uniq4(sym, c), e: '<p>' + base.join('') + ' AND NOT ' + um + ': ' + base.map((b, i) => SYM[b] + ' sin ' + SYM[m[i]] + ' = ' + SYM[res[i]]).join(' · ') + ' → <b>' + sym + '</b>.' + (sym !== wrong ? ' Si restas dígito a dígito te sale ' + wrong + ', que es la trampa.' : '') + '</p>' }; },
  glob() { const SETS = [['cap1', 'cap2', 'cap10', 'cap1.1', 'cap1.2', 'cap2.1', 'cap10.1', 'capitulo', '.cap'], ['hugo', 'luis', 'paco', 'ana', 'a1', 'b22', 'Zeta', '.oculto', 'notas.txt'], ['f2', 'f3', 'f28', 'f2a', 'F2', 'notas.txt', 'notas.c', 'main.c', 'a.out'], ['temp1', 'tempa', 'tempz', 'temp10', 'temp', 'Temp2', 'tmp1', 'temp.c', '.temp']];
    const PATS = [['cap?', 'cap?.1', 'cap*', 'cap[12]*', 'cap[!1]*', '*.1', 'cap??', '*.?', 'cap1*', '*'], ['*o*', '???o', '?', '[a-h]*', '*[0-9]', '[A-Z]*', '??', '*s*', '?[0-9]*', '*.*'], ['f?', 'f2*', 'f*[0-9]', '*.?', '[fF]2', '*.[ch]', 'n*s.*', 'f[!2]*', '??', '*a*'], ['temp?', 'temp[a-z]', 'temp*', 'temp[0-9]*', '?emp*', 'temp??', '*.c', '[tT]emp?', 't*1', 'temp[!0-9]']];
    const k = Math.floor(Math.random() * SETS.length), files = SETS[k], pat = pick(PATS[k]);
    const sh = new LinuxShell({ setup: { mk: files.map(f => [f, 'f']) } }); const out = sh.run('echo ' + pat); const m = out.split(' ').filter(x => files.includes(x));
    return { q: 'En el directorio solo están estos ficheros. Marca los que mostraría <code>echo ' + esc(pat) + '</code>.', files, m, e: '<p>Resultado real: <code>' + esc(out) + '</code>' + (m.length ? '' : ' (si nada casa, echo muestra el patrón tal cual)') + '. <code>?</code> = exactamente un carácter, <code>*</code> = cero o más; los ocultos necesitan el punto explícito.</p>' }; },
  fork() { const n = 3 + Math.floor(Math.random() * 3); const seq = []; for (let i = 0; i < n; i++) seq.push(Math.random() < .5 ? 'F' : 'P'); if (!seq.includes('F')) seq[0] = 'F'; if (!seq.includes('P')) seq[seq.length - 1] = 'P';
    let procs = 1, count = 0; const tr = []; seq.forEach(s => { if (s === 'F') { procs *= 2; tr.push('fork → ' + procs + ' procesos'); } else { count += procs; tr.push('printf × ' + procs); } });
    const code = seq.map(s => s === 'F' ? '    fork();' : '    printf("hola\\n");').join('\n'); const c = [count + 1, count - 1, count * 2, procs, count + procs, Math.max(1, count / 2 | 0), seq.length].map(String);
    return { q: '¿Cuántas veces se escribe «hola»? (Ningún fork falla.)<pre class="code">int main(void) {\n' + code + '\n    return 0;\n}</pre>', ans: String(count), opts: uniq4(String(count), c), e: '<p>' + tr.join(' · ') + ' → total <b>' + count + '</b>. Cada fork duplica los procesos vivos; cada printf lo ejecutan todos los que existen en ese momento.</p>' }; },
  dpkg() { const D = { i: 'debería estar instalado', h: 'retenido (no se puede modificar)', r: 'debería estar eliminado, conservando la configuración', p: 'debería estar purgado (también su configuración)', u: 'estado deseado desconocido' };
    const A = { i: 'instalado', c: 'solo quedan sus ficheros de configuración', n: 'no instalado', U: 'desempaquetado: el script de configuración no terminó', F: 'medio configurado', H: 'medio instalado' };
    const combos = ['ii', 'rc', 'hi', 'iU', 'iF', 'pn', 'un', 'iH', 'rn']; const st = pick(combos); const ans = D[st[0]] + ' · ' + A[st[1]];
    const c = []; combos.forEach(x => { if (x !== st && D[x[0]] && A[x[1]]) c.push(D[x[0]] + ' · ' + A[x[1]]); });
    return { q: '<code>dpkg -l</code> muestra el estado <code>' + st + '</code>. ¿Qué significa?', ans, opts: uniq4(ans, c), e: '<p>1.ª letra = estado <b>deseado</b> (' + st[0] + ': ' + D[st[0]] + '). 2.ª letra = estado <b>actual</b> (' + st[1] + ': ' + A[st[1]] + '). Una 3.ª letra R indicaría «requiere reinstalación»; espacio = sin errores.</p>' }; },
  acct() {
    const n = pick(['mlopez', 'alovelace', 'jgarcia', 'ana_m', 'dev01', 'm.ruiz']), uid = 1000 + Math.floor(Math.random() * 25), v = Math.floor(Math.random() * 4);
    const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const dstr = d => { const t = new Date(d * 86400000); return MES[t.getUTCMonth()] + ' ' + String(t.getUTCDate()).padStart(2, '0') + ', ' + t.getUTCFullYear(); };
    if (v === 0) { const gid = Math.random() < .6 ? uid : pick([100, 1000, 1003]); const sh = pick(['/bin/bash', '/bin/sh', '/usr/sbin/nologin', '/bin/false', '/bin/tcsh']); const home = pick(['/home/' + n, '/home2/' + n]); const gec = pick(['Ana Martín,,,', '', 'María López', 'Ada Lovelace']);
      const line = [n, 'x', uid, gid, gec, home, sh].join(':');
      const asks = [['el UID', String(uid)], ['el GID de su grupo primario', String(gid)], ['su intérprete de órdenes', sh], ['su directorio personal', home], ['el campo Gecos', gec || '(vacío)'], ['qué indica la x', 'que la contraseña cifrada está en /etc/shadow']];
      const k = pick(asks); const cands = [String(uid), String(gid), sh, home, gec || '(vacío)', 'que la contraseña cifrada está en /etc/shadow', n, String(uid + 1), 'que la cuenta está bloqueada', 'que no tiene contraseña'];
      return { q: 'Línea de <code>/etc/passwd</code>: <code>' + esc(line) + '</code>. ¿Cuál es ' + k[0] + '?', ans: k[1], opts: uniq4(k[1], cands), e: '<p>Los 7 campos: <b>nombre</b> : <b>x</b> (contraseña en /etc/shadow) : <b>UID</b> : <b>GID primario</b> : <b>Gecos</b> : <b>directorio personal</b> : <b>intérprete</b>.</p>' }; }
    if (v === 1) { const ST = [['!', 'bloqueada: creada con useradd y aún sin contraseña'], ['*', 'de sistema o servicio: no se usa para iniciar sesión'], ['', 'sin contraseña: se entra sin que la pida'], ['!$y$j9T$Qm…', 'bloqueada con passwd -l o usermod -L, conservando la contraseña'], ['$y$j9T$Qm…', 'activa, con contraseña cifrada con yescrypt']];
      const s = pick(ST); const line = n + ':' + s[0] + ':20729:0:99999:7:::';
      return { q: 'Línea de <code>/etc/shadow</code>: <code>' + esc(line) + '</code>. ¿Cómo está la cuenta?', ans: s[1], opts: uniq4(s[1], ST.map(x => x[1])), e: '<p>Segundo campo de /etc/shadow: <code>!</code> delante = bloqueada (solo <code>!</code>: nunca tuvo contraseña); <code>*</code> = cuenta de sistema; vacío = sin contraseña; <code>$y$</code> = yescrypt (el de Ubuntu), <code>$6$</code> = SHA-512.</p>' }; }
    if (v === 2) { const last = 20729 + pick([0, 5, 12]), max = pick([20, 30, 45, 60, 90]), mn = pick([1, 5, 10]), warn = pick([7, 10, 14]);
      const line = n + ':$y$j9T$Qm…:' + last + ':' + mn + ':' + max + ':' + warn + ':::';
      const ans = dstr(last + max); const c = [dstr(last + max - warn), dstr(last + mn), dstr(last + max + warn), dstr(last + max + mn), dstr(last)];
      return { q: 'Línea de <code>/etc/shadow</code>: <code>' + esc(line) + '</code> (20729 = 3 de octubre de 2026). ¿Qué fecha mostrará <code>chage -l</code> en «La contraseña caduca»?', ans, opts: uniq4(ans, c), e: '<p>Campo 3 = último cambio (días desde 1-1-1970), 4 = mínimo, 5 = <b>máximo</b>, 6 = aviso. Caduca el día <b>último cambio + máximo</b> = ' + last + ' + ' + max + ' → ' + ans + '. El aviso empieza ' + warn + (warn == 1 ? ' día' : ' días') + ' antes.</p>' }; }
    const prev = shuffle(['adm', 'cdrom', 'sudo', 'dip', 'plugdev', 'users']).slice(0, 3), add = pick(['proyecto1', 'depto2', 'babbage']), append = Math.random() < .5;
    const ans = append ? n + ' ' + prev.join(' ') + ' ' + add : n + ' ' + add;
    return { q: '<code>' + n + '</code> pertenece a los grupos <code>' + n + ' ' + prev.join(' ') + '</code> (el primero es el primario). ¿Qué mostrará <code>groups ' + n + '</code> después de <code>sudo usermod ' + (append ? '-a -G' : '-G') + ' ' + add + ' ' + n + '</code>?', ans: n + ' : ' + ans, opts: uniq4(n + ' : ' + ans, [n + ' : ' + n + ' ' + prev.join(' ') + ' ' + add, n + ' : ' + n + ' ' + add, n + ' : ' + add, n + ' : ' + prev.join(' ') + ' ' + add, n + ' : ' + n + ' ' + prev.join(' ')]), e: '<p><code>-G</code> solo <b>sustituye</b> la lista de grupos secundarios (el primario no se toca); con <code>-a</code> la lista se <b>añade</b> a la actual. Por eso <code>gpasswd -a</code> es menos propenso a errores.</p>' };
  }
};
function renderRetos(V) {
  V.appendChild(el('p', 'lead', 'Cada «Nuevo» genera una pregunta distinta. Son las cuentas que más caen: hazlas hasta que salgan sin pensar. +4 XP por acierto.'));
  const g = el('div', 'grid');
  [['perm', 'Permisos: octal ↔ rwx'], ['umask', 'umask: ¿con qué permisos nace?'], ['glob', 'Comodines: ¿qué casa?'], ['fork', 'fork: ¿cuántas veces se imprime?'], ['dpkg', 'Estados de dpkg -l'], ['acct', 'Cuentas: passwd, shadow y grupos'], ['cond', 'Shell: ¿qué código da la condición?'], ['vars', 'Shell: variables y comillas'], ['arit', 'Aritmética: ¿qué da $(( ))?'], ['vueltas', 'Bucles: ¿cuántas vueltas?'], ['cadenas', 'Cadenas: ¿qué da la expansión?'], ['vm', 'VirtualBox: discos, RAM y archivos']].forEach(([k, t]) => {
    const p = el('div', 'panel'); p.innerHTML = '<h3>' + t + ' <span class="small muted mono">· ' + (S.retos[k] || 0) + ' hechos</span></h3><div class="body"></div><div class="row" style="margin-top:.6rem"><button class="btn">Nuevo</button></div>';
    const body = $('.body', p);
    const fin = ok => { if (ok) { S.retos[k] = (S.retos[k] || 0) + 1; SFX.ok(0); addXP(4, 'reto'); } else { S.run = 0; SFX.ko(); save(); } $('h3 span', p).textContent = '· ' + (S.retos[k] || 0) + ' hechos'; badges(); };
    const next = () => { const r = GEN[k](); body.innerHTML = '';
      if (r.files) { body.appendChild(el('div', 'qtxt', r.q)); const fl = el('div', 'files'); const sel = new Set(); let done = false;
        r.files.forEach(f => { const b = el('button', 'file'); b.textContent = f; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { if (done) return; sel.has(f) ? sel.delete(f) : sel.add(f); b.setAttribute('aria-pressed', sel.has(f)); SFX.tap(); }; fl.appendChild(b); });
        const chk = el('button', 'btn ghost', 'Comprobar'); const exp = el('div', 'exp', r.e); exp.hidden = true;
        chk.onclick = () => { if (done) return; done = true; chk.disabled = true; let ok = true; $$('.file', fl).forEach(b => { const f = b.textContent, should = r.m.includes(f), did = sel.has(f); if (should !== did) ok = false; if (should) b.classList.add('right'); else if (did) b.classList.add('wrong'); }); exp.hidden = false; if (!ok) shake(fl); fin(ok); };
        body.append(fl, chk, exp); return; }
      body.appendChild(renderQ({ type: 'mc', q: r.q, o: shuffle(r.opts), a: -1, e: r.e, mono: true }, { conf: false, onDone: () => {} }));
      const opts = $$('.opt', body); const correctIdx = opts.findIndex(b => $('.t', b).textContent === r.ans);
      opts.forEach((b, i) => { b.onclick = () => { if (b.disabled) return; const ok = i === correctIdx; opts.forEach((x, j) => { x.disabled = true; if (j === correctIdx) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); }); $('.exp', body).hidden = false; (ok ? pop : shake)(b); fin(ok); }; });
    };
    $('.row .btn', p).onclick = next; next(); g.appendChild(p);
  });
  V.appendChild(g);
}

/* ================= TARJETAS ================= */
let FMOD = '', FCUR = null, FFLIP = false;
function renderFlash() {
  const V = $('#v-tarjetas'); V.innerHTML = '<div><div class="eyebrow">$ shuf tarjetas | head -1</div><h2 class="title">Tarjetas</h2><p class="lead">Responde <b>en voz alta</b> antes de girarla. «Lo sabía» la sube de caja; «Repasar» la devuelve a la 1. Atajos: espacio gira, 1 lo sabía, 2 repasar.</p></div>';
  const F = el('div', 'filters'); [['', 'Todas']].concat(UNITS.map(u => [u.id, u.n])).forEach(([m, l]) => { const c = el('button', 'chip', l); c.setAttribute('aria-pressed', FMOD === m); c.onclick = () => { FMOD = m; FCUR = null; renderFlash(); }; F.appendChild(c); }); V.appendChild(F);
  const deck = ALLFLASH.map((c, i) => ({ c, i, box: S.flash[i] || 1 })).filter(x => !FMOD || x.c.u === FMOD);
  const cnt = [1, 2, 3].map(b => deck.filter(x => x.box === b).length);
  V.appendChild(el('div', 'leitner', [0, 1, 2].map(i => '<div class="lbox"><span>Caja ' + (i + 1) + '</span><b>' + cnt[i] + '</b><i style="width:' + Math.round(cnt[i] / Math.max(1, deck.length) * 100) + '%"></i></div>').join('')));
  if (FCUR == null || !deck.find(x => x.i === FCUR)) { const mn = Math.min(...deck.map(x => x.box)); FCUR = pick(deck.filter(x => x.box === mn)).i; FFLIP = false; }
  const cur = ALLFLASH[FCUR], box = S.flash[FCUR] || 1;
  const card = el('div', 'fcard' + (FFLIP ? ' flipped' : ''), '<span class="side">' + (unitOf(cur.u) ? unitOf(cur.u).n : '') + ' · ' + (FFLIP ? 'respuesta' : 'pregunta') + '</span><span class="box">caja ' + box + '</span><div class="front">' + cur.f + '</div>' + (FFLIP ? '<div class="back">' + cur.b + '</div>' : '<div class="small muted" style="text-align:center">Responde mentalmente y pulsa para girarla</div>'));
  if (FFLIP) card.classList.add('flipin'); card.tabIndex = 0; card.setAttribute('role', 'button'); card.onclick = () => { FFLIP = !FFLIP; SFX.tap(); renderFlash(); }; card.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } };
  V.appendChild(card);
  const row = el('div', 'row'); const kn = el('button', 'btn okb', 'Lo sabía'), rp = el('button', 'btn kob', 'Repasar'), sk = el('button', 'btn ghost', 'Saltar');
  kn.disabled = rp.disabled = !FFLIP;
  kn.onclick = () => { dly().cards++; const b = S.flash[FCUR] || 1; if (b < 3) { S.flash[FCUR] = b + 1; if (b + 1 === 3) addXP(2, 'tarjeta dominada'); } SFX.ok(0); save(); FCUR = null; renderFlash(); };
  rp.onclick = () => { dly().cards++; S.flash[FCUR] = 1; save(); FCUR = null; renderFlash(); };
  sk.onclick = () => { FCUR = null; renderFlash(); };
  row.append(kn, rp, sk); V.appendChild(row);
  setTimeout(() => { if (CUR === 'tarjetas') card.focus({ preventScroll: true }); }, 30);
}
document.addEventListener('keydown', e => { if (CUR !== 'tarjetas' || PL || $('.scrim') || /input|textarea/i.test(e.target.tagName)) return; if (FFLIP && e.key === '1') { const b = $('#v-tarjetas .okb'); if (b) b.click(); } else if (FFLIP && e.key === '2') { const b = $('#v-tarjetas .kob'); if (b) b.click(); } });

/* ================= CHULETA ================= */
// filtros de la chuleta: sólo una comodidad de este navegador
const CMDS = window.CMDS || [];
const CH = { mode: 'cmd', t: 0, l: '', q: '' };
const chSave = persist('-cheat', CH);
const lessonNum = id => { const u = UNITS.find(x => x.lessons.some(l => l.id === id)); return u ? u.order + '.' + (u.lessons.findIndex(l => l.id === id) + 1) : ''; };
function renderCheat() {
  const V = $('#v-chuleta');
  V.innerHTML = '<div><div class="eyebrow">$ cat chuleta.txt</div><h2 class="title">Chuleta</h2><p class="lead">Todas las órdenes de las prácticas con sus opciones. Filtra por práctica y después por lección, o busca una opción concreta.</p></div>';
  const seg = el('div', 'seg chseg'); seg.setAttribute('role', 'tablist');
  [['cmd', 'Órdenes y opciones'], ['sum', 'Lo que más cae']].forEach(([m, t]) => { const b = el('button', 'segb', t); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', CH.mode === m); b.onclick = () => { if (CH.mode === m) return; SFX.tap(); CH.mode = m; chSave(); renderCheat(); }; seg.appendChild(b); });
  V.appendChild(seg);
  if (CH.mode === 'sum') { V.appendChild(el('p', 'small muted', 'Sólo lo que se calcula o se confunde. Úsala para repasar, no para aprender.')); const c = el('div', 'cheat'); c.innerHTML = (window.CHEAT || '') + UNITS.map(u => u.cheat || '').join(''); V.appendChild(c); return; }
  const f = el('div', 'panel chf'); V.appendChild(f);
  const rowP = el('div', 'filters'), rowL = el('div', 'filters chles'); rowP.appendChild(el('span', 'sdlbl', 'Práctica')); f.append(rowP, rowL);
  const srch = el('input', 'inp chq'); srch.type = 'search'; srch.placeholder = 'Buscar orden u opción: -p, umask, purge…'; srch.setAttribute('aria-label', 'Buscar en la chuleta'); srch.value = CH.q; f.appendChild(srch);
  const cnt = el('p', 'small muted chcnt'); cnt.setAttribute('aria-live', 'polite'); f.appendChild(cnt);
  const list = el('div', 'chlist'); V.appendChild(list);
  const chip = (box, html, on, fn, title) => { const b = el('button', 'chip', html); b.setAttribute('aria-pressed', on); if (title) b.title = title; b.onclick = () => { SFX.tap(); fn(); }; box.appendChild(b); return b; };
  const drawFilters = () => {
    rowP.querySelectorAll('.chip').forEach(x => x.remove()); rowL.innerHTML = '';
    chip(rowP, 'Todas <small>' + CMDS.length + '</small>', !CH.t, () => { CH.t = 0; CH.l = ''; chSave(); drawFilters(); drawList(); });
    UNITS.slice().sort((a, b) => a.order - b.order).forEach(u => { const n = CMDS.filter(x => x.t === u.order).length; if (n) chip(rowP, '<i style="--c:' + (UC[u.id] || 'var(--accent)') + '"></i>' + u.n + ' <small>' + n + '</small>', CH.t === u.order, () => { CH.t = CH.t === u.order ? 0 : u.order; CH.l = ''; chSave(); drawFilters(); drawList(); }, u.title); });
    rowL.hidden = !CH.t; if (!CH.t) return;
    rowL.appendChild(el('span', 'sdlbl', 'Lección'));
    const u = UNITS.find(x => x.order === CH.t);
    chip(rowL, 'Todas', !CH.l, () => { CH.l = ''; chSave(); drawFilters(); drawList(); });
    u.lessons.forEach(l => { const n = CMDS.filter(x => x.l === l.id).length; if (n) chip(rowL, lessonNum(l.id) + ' ' + esc(l.title) + ' <small>' + n + '</small>', CH.l === l.id, () => { CH.l = CH.l === l.id ? '' : l.id; chSave(); drawFilters(); drawList(); }); });
  };
  const drawList = () => {
    const q = norm(CH.q); const hit = s => norm(s).includes(q);
    let rows = CMDS.filter(x => (!CH.t || x.t === CH.t) && (!CH.l || x.l === CH.l));
    if (q) rows = rows.map(x => { if (hit(x.c) || hit(x.s) || hit(x.d)) return x; const o = x.o.filter(p => hit(p[0]) || hit(p[1])); return o.length ? Object.assign({}, x, { o, part: true }) : null; }).filter(Boolean);
    const nopt = rows.reduce((s, x) => s + x.o.length, 0);
    cnt.textContent = rows.length ? rows.length + (rows.length === 1 ? ' orden' : ' órdenes') + ' · ' + nopt + (nopt === 1 ? ' opción' : ' opciones') : '';
    list.innerHTML = '';
    if (!rows.length) { list.appendChild(el('p', 'muted chempty', 'Nada coincide con «' + esc(CH.q) + '». Prueba con el nombre de la orden o con la opción, por ejemplo -r.')); return; }
    let cur = '';
    rows.forEach(x => {
      if (x.l !== cur) { cur = x.l; const L = LBYID[x.l]; const h = el('div', 'chgh', '<span class="chtag" style="--c:' + (UC['u' + x.t] || 'var(--accent)') + '">' + PN(x.t) + ' · ' + lessonNum(x.l) + '</span><b>' + esc(L ? L.title : x.l) + '</b>');
        if (L) { const b = el('button', 'linkbtn', 'Ver la lección'); b.onclick = () => { SFX.tap(); lessonSheet(L); }; h.appendChild(b); } list.appendChild(h); }
      const c = el('article', 'cmdc');
      c.innerHTML = '<h3><code>' + esc(x.c) + '</code></h3><pre class="cmdsyn">' + esc(x.s) + '</pre><p>' + esc(x.d) + '</p>' +
        (x.o.length ? '<table class="cmdo"><tbody>' + x.o.map(p => '<tr><th scope="row"><code>' + esc(p[0]) + '</code></th><td>' + esc(p[1]) + '</td></tr>').join('') + '</tbody></table>' : '') +
        (x.part ? '<p class="small muted">Sólo las opciones que coinciden con la búsqueda.</p>' : '') +
        (x.x && !x.part ? '<pre class="cmdx">' + x.x.map(e => '$ ' + esc(e)).join('\n') + '</pre>' : '') + (x.n && !x.part ? '<p class="small muted cmdn">' + esc(x.n) + '</p>' : '');
      list.appendChild(c);
    });
    enhance(list);
  };
  let tq = 0; srch.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { CH.q = srch.value; chSave(); drawList(); }, 120); };
  drawFilters(); drawList();
}

/* ================= REPASO RÁPIDO =================
   Técnicas con respaldo: recuperar sin mirar (práctica de recuperación), repasos espaciados por cajas (Leitner),
   mezclar prácticas (intercalado), repetir lo fallado hasta acertarlo (reaprendizaje sucesivo) y marcar la seguridad
   antes de responder (los errores seguros se corrigen mejor: hipercorrección). Las opciones tienen su propio
   calendario en S.rq para no mezclarse con las preguntas del banco. */
const RQ = { sc: 'all' };
const rqSave = persist('-rq', RQ);
const RQSC = () => ({ all: SDP.all, p1: SDP.p1, p2: SDP.p2, p3: SDP.p3, p4: SDP.p4 });
const rqTs = () => RQSC()[RQ.sc] || [+RQ.sc];
const rqEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// respuestas válidas para escribir una opción: «-m / --mode» admite -m y --mode; «-c comentario» admite -c
function rqAnswers(opt) { const alts = opt.split(/ \/ | o /).map(a => a.trim()); if (!alts.every(a => /^--?[A-Za-z]/.test(a))) return null; const out = new Set(); alts.forEach(a => { out.add(a); out.add(a.split(' ')[0]); }); return [...out]; }
function rqItems(ts) { const out = []; CMDS.forEach(x => { if (!ts.includes(x.t)) return; x.o.forEach(p => out.push({ key: x.c + '|' + p[0], x, p })); }); return out; }
const rqCard = k => S.rq[k];
function rqStats(ts) { const d = DAY(), it = rqItems(ts); return { n: it.length, due: it.filter(i => rqCard(i.key) && rqCard(i.key).due <= d && rqCard(i.key).b < 5).length, fresh: it.filter(i => !rqCard(i.key)).length, ok: it.filter(i => rqCard(i.key) && rqCard(i.key).b >= 3).length }; }
function rqGrade(id, ok, conf) {
  const k = id.slice(3), d = DAY(), c = S.rq[k] || { b: 0, due: d, n: 0, w: 0, hc: 0 }; c.n++;
  if (ok) { c.b = Math.min(5, c.b + 1); c.due = d + IVL[c.b]; } else { c.w++; c.b = 0; c.due = d; if (conf) c.hc++; }
  S.rq[k] = c; save(); if (ok) addXP(2, '', true); else header();
}
// una tarjeta: escribir la opción (generar cuesta más y se recuerda mejor) o, si no se puede escribir, reconocer qué hace
function rqQ(i, pool) {
  const ans = rqAnswers(i.p[0]), c = rqCard(i.key), typed = ans && (!c || c.b >= 1 || Math.random() < .5);
  const base = { id: 'rq:' + i.key, label: '' + PN(i.x.t) + ' · ' + i.x.c, e: '<p><code>' + esc(i.x.c) + ' ' + esc(i.p[0]) + '</code>: ' + esc(i.p[1]) + '.</p><p class="small muted">' + esc(i.x.s) + '</p>' };
  if (typed) return Object.assign(base, { type: 'cmd', q: '<code>' + esc(i.x.c) + '</code> · ¿Qué opción ' + esc(i.p[1]) + '?', a: ans.map(rqEsc), s: ans[0], lbl: 'Escribe la opción', ph: '-' });
  // distractores parecidos: primero de la misma orden, luego de la misma lección y por último de la práctica
  const same = i.x.o.filter(p => p !== i.p), les = pool.filter(j => j.x.l === i.x.l && j.x !== i.x).map(j => j.p), others = pool.filter(j => j.x.t === i.x.t && j.x.l !== i.x.l).map(j => j.p);
  const ds = shuffle(same).concat(shuffle(les), shuffle(others)).map(p => p[1]).filter((v, k, a) => v !== i.p[1] && a.indexOf(v) === k).slice(0, 3);
  return Object.assign(base, { type: 'mc', q: '¿Qué hace <code>' + esc(i.x.c + ' ' + i.p[0]) + '</code>?', o: [i.p[1]].concat(ds), a: 0 });
}
function rqBurst(keys, title) {
  const ts = rqTs(), pool = rqItems(ts), d = DAY();
  let pick;
  if (keys) pick = pool.filter(i => keys.includes(i.key));
  else {
    const pr = i => { const c = rqCard(i.key); if (!c) return 1; if (c.due <= d && c.b < 5) return 0; return 2 + c.b; };
    const ranked = shuffle(pool).sort((a, b) => pr(a) - pr(b)).slice(0, 24);
    // intercalado: alterna prácticas y órdenes en lugar de agotar una
    const byT = {}; ranked.forEach(i => (byT[i.x.t] = byT[i.x.t] || []).push(i)); pick = [];
    while (pick.length < 12 && Object.values(byT).some(a => a.length)) Object.keys(byT).forEach(t => { if (pick.length < 12 && byT[t].length) pick.push(byT[t].shift()); });
  }
  if (!pick.length) { toast('No hay opciones en esta selección'); return; }
  openPlayer({ mode: 'mix', title: title || 'Ráfaga de opciones', queue: pick.map(i => Object.assign({ k: 'q' }, rqQ(i, pool))), relearn: true, grade: rqGrade });
}
function rqDump() {
  const ts = rqTs(), ls = []; UNITS.slice().sort((a, b) => a.order - b.order).forEach(u => { if (ts.includes(u.order)) u.lessons.forEach(l => { const n = CMDS.filter(x => x.l === l.id).reduce((s, x) => s + x.o.length + 1, 0); if (n > 2) ls.push([l, n]); }); });
  if (!ls.length) { toast('No hay lecciones con órdenes en esta selección'); return; }
  const w = el('div', 'rqdump');
  w.innerHTML = '<div class="eyebrow">$ cat &gt; lo_que_recuerdo.txt</div><h3 class="steph">Vaciado de memoria</h3><p class="small muted">Elige una lección y escribe, sin mirar, todas las órdenes y opciones que recuerdes con lo que hacen. Luego compara con la chuleta.</p>' +
    '<label class="rqlab">Lección <select id="rqLes">' + ls.map(([l, n]) => '<option value="' + l.id + '">' + lessonNum(l.id) + ' ' + esc(l.title) + ' (' + n + ' puntos)</option>').join('') + '</select></label>' +
    '<textarea id="rqTxt" class="feyn" rows="7" placeholder="Por ejemplo: cp -r copia directorios, -p conserva modo y fechas…"></textarea><div class="row rqdbtn"><span class="rqclock" id="rqClock" aria-live="off">1:30</span></div>';
  const s = sheet(w, { center: true, onClose: () => clearInterval(tm) });
  const ta = $('#rqTxt', w), clock = $('#rqClock', w), done = el('button', 'btn acc', 'Comparar con la chuleta'); $('.rqdbtn', w).appendChild(done);
  let left = 90, tm = 0; const tick = () => { left--; clock.textContent = Math.floor(Math.max(0, left) / 60) + ':' + String(Math.max(0, left) % 60).padStart(2, '0'); if (left <= 0) { clearInterval(tm); clock.classList.add('out'); SFX.tap(); } };
  ta.oninput = () => { if (!tm) tm = setInterval(tick, 1000); ta.oninput = null; };
  setTimeout(() => ta.focus(), 60);
  done.onclick = () => { clearInterval(tm); SFX.tap();
    const lid = $('#rqLes', w).value, txt = ' ' + ta.value.toLowerCase() + ' ', cs = CMDS.filter(x => x.l === lid);
    const has = t => { const k = t.toLowerCase().split(' ')[0]; return k.length > 1 && txt.includes(k); };
    w.innerHTML = '<div class="eyebrow">$ diff lo_que_recuerdo.txt chuleta.txt</div><h3 class="steph">¿Qué recordabas?</h3><p class="small muted">Marca lo que tenías bien (ya hemos marcado lo que aparece en tu texto). Lo que quede sin marcar entra hoy en tus repasos.</p>';
    const ul = el('ul', 'rqchk'); cs.forEach(x => { const items = x.o.length ? x.o.map(p => [x.c + '|' + p[0], x.c + ' ' + p[0], p[1], has(x.c) && has(p[0])]) : [];
      items.forEach(([k, t, dsc, on]) => { const li = el('li', '', '<label><input type="checkbox"' + (on ? ' checked' : '') + '> <code></code> <span></span></label>'); $('code', li).textContent = t; $('span', li).textContent = dsc; li.dataset.k = k; ul.appendChild(li); }); });
    if (!ul.children.length) ul.appendChild(el('li', 'muted', 'Esta lección no tiene opciones que repasar.'));
    w.appendChild(ul);
    const row = el('div', 'row'), save1 = el('button', 'btn acc', 'Guardar y repasar lo que faltó'), save2 = el('button', 'btn ghost', 'Sólo guardar'); row.append(save1, save2); w.appendChild(row);
    const commit = () => { const d = DAY(), miss = []; $$('li[data-k]', ul).forEach(li => { const k = li.dataset.k, ok = $('input', li).checked, c = S.rq[k] || { b: 0, due: d, n: 0, w: 0, hc: 0 };
      if (ok) { if (!S.rq[k]) { c.b = 1; c.due = d + IVL[1]; } } else { c.b = 0; c.due = d; c.w++; miss.push(k); } S.rq[k] = c; }); save(); addXP(5, 'vaciado de memoria', true); return miss; };
    save1.onclick = () => { const m = commit(); s.close(); if (m.length) setTimeout(() => rqBurst(m, 'Lo que faltó en el vaciado'), 120); else { toast('Lo recordabas todo'); if (CUR === 'repaso') renderRepaso(); } };
    save2.onclick = () => { const m = commit(); s.close(); toast(m.length ? m.length + ' opciones entran hoy en tus repasos' : 'Lo recordabas todo'); if (CUR === 'repaso') renderRepaso(); };
  };
}
function renderRepaso() {
  const V = $('#v-repaso'); S.rq = S.rq || {};
  V.innerHTML = '<div><div class="eyebrow">$ repaso --rapido</div><h2 class="title">Repaso rápido</h2><p class="lead">Cinco minutos para recordar sin mirar. Es lo que mejor fija la memoria: intentar recordar, espaciar los repasos y mezclar temas.</p></div>';
  const f = el('div', 'filters rqsc'); f.appendChild(el('span', 'sdlbl', 'Qué entra'));
  const scs = [['all', 'Todo'], ['p1', '1.er parcial'], ['p2', '2.º parcial'], ['p3', '3.er parcial'], ['p4', '4.º parcial']].concat(SDP.all.map(t => [String(t), '<i style="--c:' + (UC['u' + t] || 'var(--accent)') + '"></i>' + PN(t)]));
  scs.forEach(([k, t]) => { const b = el('button', 'chip', t); b.setAttribute('aria-pressed', String(RQ.sc) === k); b.onclick = () => { SFX.tap(); RQ.sc = k; rqSave(); renderRepaso(); }; f.appendChild(b); });
  V.appendChild(f);
  const st = rqStats(rqTs()), due = dueIds().filter(id => rqTs().includes(+Q[id].unit.slice(1))), hc = Object.keys(S.cards).filter(id => Q[id] && S.cards[id].hc > 0 && !S.cards[id].ok && rqTs().includes(+Q[id].unit.slice(1)));
  const g = el('div', 'rqgrid'); V.appendChild(g);
  const card = (cls, eye, h, p, meta, btn, fn, ghost) => { const c = el('div', 'panel rqcard ' + cls, '<div class="eyebrow">' + eye + '</div><h3>' + h + '</h3><p>' + p + '</p>' + (meta ? '<p class="small muted rqmeta">' + meta + '</p>' : '')); const b = el('button', 'btn ' + (ghost ? 'ghost' : 'acc'), btn); b.onclick = () => { SFX.tap(); fn(); }; c.appendChild(b); g.appendChild(c); return b; };
  card('rqmain', '$ quiz --opciones', 'Ráfaga de opciones', '12 tarjetas mezclando prácticas: lees qué hace y escribes la opción, o al revés. Lo que falles vuelve al final hasta que lo aciertes.', st.due + ' pendientes hoy · ' + st.fresh + ' sin ver · ' + st.ok + ' de ' + st.n + ' dominadas', 'Empezar ráfaga', () => rqBurst());
  card('', '$ cat &gt; memoria.txt', 'Vaciado de memoria', 'Escribe en 90 segundos todo lo que recuerdes de una lección y compáralo con la chuleta. Lo que no salga entra hoy en tus repasos.', '', 'Empezar vaciado', rqDump, true);
  const b3 = card('', '$ repaso --hoy', 'Preguntas que tocan hoy', 'Las preguntas del banco que ya viste, cuando están a punto de olvidarse: cada acierto aleja el siguiente repaso (1, 3, 7, 14 y 30 días).', due.length ? due.length + ' pendientes' : 'Nada pendiente hoy en esta selección', 'Repasar ' + Math.min(20, due.length) + ' preguntas', () => openSession('Repaso de hoy', shuffle(due).slice(0, 20), 'review'), true); b3.disabled = !due.length;
  const b4 = card('', '$ grep -i seguro errores.log', 'Errores que dabas por seguros', 'Las preguntas que fallaste marcando «Estoy seguro». Son las que mejor se corrigen si las repasas ahora.', hc.length ? hc.length + ' preguntas' : 'No tienes errores seguros en esta selección', 'Repasarlos', () => openSession('Errores que dabas por seguros', shuffle(hc), 'review'), true); b4.disabled = !hc.length;
  const why = el('details', 'panel rqwhy');
  why.innerHTML = '<summary>Por qué funciona (y qué no)</summary><ul>' +
    '<li><b>Recuperar sin mirar.</b> Hacerte preguntas rinde más que releer: es una de las dos técnicas con la máxima valoración en la revisión de Dunlosky y colaboradores (2013) y lo confirma el metaanálisis de Adesope y colaboradores (2017).</li>' +
    '<li><b>Espaciar.</b> Repasar en días distintos fija mejor que estudiarlo todo de golpe (Cepeda y colaboradores, 2006). Por eso cada acierto aleja el siguiente repaso.</li>' +
    '<li><b>Mezclar.</b> Alternar prácticas en vez de hacer bloques de una sola obliga a elegir la orden correcta, como en el examen (Rohrer y Taylor, 2007).</li>' +
    '<li><b>Repetir hasta acertar.</b> Volver a lo fallado en la misma sesión y otra vez otro día es el reaprendizaje sucesivo (Rawson y Dunlosky).</li>' +
    '<li><b>Decir si estás seguro.</b> Los errores cometidos con seguridad se corrigen mejor tras ver la respuesta: es el efecto de hipercorrección (Butterfield y Metcalfe, 2001).</li>' +
    '<li><b>Lo que menos rinde:</b> releer, subrayar y resumir (valoración baja en Dunlosky y colaboradores, 2013). La chuleta sirve para consultar y comparar, no para memorizar leyéndola.</li></ul>';
  V.appendChild(why);
}

/* ================= AJUSTES ================= */
function renderSettings() {
  const V = $('#v-ajustes'); V.innerHTML = '<div><div class="eyebrow">$ nano ~/.sudoaprobarrc</div><h2 class="title">Ajustes</h2></div>';
  const p = el('div', 'panel settings');
  p.innerHTML = '<label>Meta diaria <select id="setGoal">' + [[30, 'Ligera · 30 XP (unos 10 min)'], [50, 'Normal · 50 XP (unos 15 min)'], [80, 'Intensa · 80 XP (unos 25 min)'], [120, 'Modo examen · 120 XP (unos 40 min)']].map(g => '<option value="' + g[0] + '"' + (S.goal === g[0] ? ' selected' : '') + '>' + g[1] + '</option>').join('') + '</select></label>' +
    '<label>Tema <select id="setTheme">' + [['', 'Automático (como el sistema)'], ['light', 'Claro'], ['dark', 'Oscuro']].map(o => '<option value="' + o[0] + '"' + ((S.theme || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label>' +
    '<label>Fecha del examen <input type="date" id="setDate" value="' + (S.examDate || '') + '"></label>' +
    '<label><input type="checkbox" id="setSound"' + (S.sound ? ' checked' : '') + '> Sonidos al acertar y fallar</label>' +
    '<label><input type="checkbox" id="setVibe"' + (S.vibe ? ' checked' : '') + '> Vibración en el móvil</label>' +
    '<label><input type="checkbox" id="setUnlock"' + (S.unlockAll ? ' checked' : '') + '> Navegación libre: desbloquear todas las lecciones</label>' +
    '<div class="row"><button class="btn ghost" id="setPlace">Hacer la prueba de nivel</button><button class="btn ghost" id="setOnb">Ver la bienvenida otra vez</button></div>' +
    '<div class="row" id="resetRow"><button class="btn ghost" id="resetBtn">Borrar todo mi progreso</button></div>' +
    '<p class="small muted">El progreso se guarda solo en cada acción (mira «Guardado automático» más abajo). Atajos: Ctrl+K o / buscar · 1-4 o A-D elegir opción · Enter continuar · Esc salir.</p>';
  V.appendChild(p); V.appendChild(lookPanel());
  const bk = el('div', 'panel bkpanel'); V.appendChild(bk); drawSyncPanel(bk);
  $('#setGoal').onchange = e => { S.goal = +e.target.value; save(); header(); toast('Meta diaria: ' + S.goal + ' XP'); };
  $('#setDate').onchange = e => { S.examDate = e.target.value; save(); toast('Fecha guardada'); };
  $('#setTheme').onchange = e => { S.theme = e.target.value; save(); applyTheme(); };
  $('#setSound').onchange = e => { S.sound = e.target.checked; save(); $('#pSound').setAttribute('aria-pressed', S.sound); if (S.sound) SFX.ok(0); };
  $('#setVibe').onchange = e => { S.vibe = e.target.checked; save(); buzz(30); };
  $('#setUnlock').onchange = e => { S.unlockAll = e.target.checked; save(); toast(S.unlockAll ? 'Navegación libre activada' : 'Orden de lecciones activado'); };
  $('#setPlace').onclick = startPlacement; $('#setOnb').onclick = onboarding;
  $('#resetBtn').onclick = () => { const r = $('#resetRow'); r.innerHTML = '<span>Se borrarán XP, rachas, lecciones y repasos.</span>'; const y = el('button', 'btn kob', 'Sí, borrar'), n = el('button', 'btn ghost', 'Cancelar'); y.onclick = () => { S = blank(); save(); refreshAll(); toast('Progreso borrado'); }; n.onclick = () => renderSettings(); r.append(y, n); };
}

/* ================= COPIA DE SEGURIDAD =================
   Todo el progreso (el objeto S) se guarda en un .json que el alumno conserva en su ordenador y puede
   volver a cargar aquí o en otro navegador. En claude.ai el archivo se ofrece con la capacidad downloads;
   fuera de claude.ai, con una descarga normal. */
const BK_APP = 'sudo-aprobar';
let DLP = null;
const dlCap = () => { if (!DLP) DLP = window.claude && window.claude.use ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : Promise.resolve(null); return DLP; };
const ymd = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const bkWhen = t => new Date(t).toLocaleString('es-ES', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
function bkSummary(st) { const ne = (st.exams || []).length, done = Object.values(st.lessons || {}).filter(l => l && l.done).length; return (st.xp || 0) + ' XP · ' + done + (done === 1 ? ' lección completada' : ' lecciones completadas') + ' · ' + ne + (ne === 1 ? ' examen o simulacro' : ' exámenes y simulacros'); }
function bkDone(name) { S.lastBackup = Date.now(); save(); toast('Progreso guardado en ' + name); SFX.ok(0); if (CUR === 'ajustes') renderSettings(); }
async function exportProgress() {
  let tab = 'inicio'; try { tab = localStorage.getItem(LS + '-tab') || tab; } catch (e) { /* */ }
  const name = 'sudo-aprobar-progreso-' + ymd() + '.json';
  const data = JSON.stringify({ app: BK_APP, v: 1, savedAt: new Date().toISOString(), tab: tab, state: Object.assign({}, S, { lastBackup: Date.now() }) }, null, 1);
  const dl = await dlCap();
  if (dl) {
    try { await dl.save({ filename: name, data: data }); bkDone(name); return; }
    catch (e) { const c = e && e.code; if (c === 'declined') { toast('No se ha guardado el archivo'); return; } if (c === 'rate_limited') { toast('Ya hay un archivo esperando tu confirmación'); return; } }
  }
  try { const a = el('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); bkDone(name); }
  catch (e) { toast('Este navegador no permite descargar el archivo'); }
}
function cleanState(st) {
  if (!st || typeof st !== 'object' || Array.isArray(st) || typeof st.xp !== 'number' || !st.lessons || typeof st.lessons !== 'object') return null;
  if (st.examDate && !/^\d{4}-\d{2}-\d{2}$/.test(st.examDate)) st.examDate = '';
  if (st.theme && !['light', 'dark'].includes(st.theme)) st.theme = '';
  if (st.look && (typeof st.look !== 'object' || Array.isArray(st.look))) delete st.look;
  if (st.exRun && (typeof st.exRun !== 'object' || !Array.isArray(st.exRun.ids) || typeof st.exRun.ans !== 'object')) delete st.exRun;
  if (st.exLast && (typeof st.exLast !== 'object' || Array.isArray(st.exLast))) delete st.exLast;
  return st;
}
function parseBackup(txt) {
  let j; try { j = JSON.parse(txt); } catch (e) { return null; }
  const st = cleanState(j && j.app === BK_APP && j.state ? j.state : j);
  if (!st) return null;
  return { st: st, at: (j && j.savedAt) || '', ms: +st.savedAt || Date.parse((j && j.savedAt) || '') || 0 };
}
function loadBackup(txt, name) {
  const b = parseBackup(txt);
  if (!b) { toast('Ese archivo no es una copia de sudo aprobar'); SFX.ko(); return null; }
  const c = el('div', 'bkconf', '<div class="eyebrow">$ cat ' + esc(name || 'copia.json') + '</div><h3>¿Cargar esta copia?</h3>' +
    '<dl class="bkcmp"><div><dt>En el archivo' + (b.at && !isNaN(Date.parse(b.at)) ? ' · ' + esc(bkWhen(b.at)) : '') + '</dt><dd>' + esc(bkSummary(b.st)) + '</dd></div>' +
    '<div><dt>Ahora en este navegador</dt><dd>' + esc(bkSummary(S)) + '</dd></div></dl>' +
    '<p class="small muted">El progreso de este navegador se sustituirá por el del archivo. Si quieres conservarlo, guárdalo antes en otro archivo.</p><div class="row bkbtns"></div>');
  const s = sheet(c, { center: true });
  const y = el('button', 'btn acc', 'Cargar la copia'), n = el('button', 'btn ghost', 'Cancelar');
  y.onclick = () => { S = Object.assign(blank(), b.st); S.packs = Object.assign(blank().packs, S.packs); S.retos = Object.assign(blank().retos, S.retos); save(); s.close();
    applyTheme(); $('#pSound').setAttribute('aria-pressed', S.sound); refreshAll(); SFX.done(); notice('Progreso cargado de ' + (name || 'la copia'), bkSummary(S)); };
  n.onclick = s.close; $('.bkbtns', c).append(y, n);
  setTimeout(() => y.focus(), 70);
  return s;
}
function importProgress() {
  const inp = el('input'); inp.type = 'file'; inp.accept = '.json,application/json'; inp.hidden = true; document.body.appendChild(inp);
  inp.onchange = () => { const f = inp.files && inp.files[0]; inp.remove(); if (!f) return; const r = new FileReader(); r.onload = () => loadBackup(String(r.result), f.name); r.onerror = () => toast('No se pudo leer el archivo'); r.readAsText(f); };
  inp.click();
}

/* ================= GUARDADO AUTOMÁTICO =================
   Cada save() deja el progreso en localStorage al instante y, tras una pausa corta, lo copia a:
   · tu cuenta de Claude (capacidad db, documento privado data/users/<id>/progreso) si la web se abre en claude.ai;
   · un archivo .json de tu ordenador (File System Access) si se abre en Chrome o Edge fuera de claude.ai.
   Al abrir la página (y al volver a ella) se comparan las fechas (savedAt) y se carga la copia más reciente. */
const SY = { gen: 0, ready: false, dbRef: null, dbOk: false, dbAt: 0, dbErr: '', fh: null, fhOk: false, fhNeed: false, fhAt: 0, fhErr: '', timer: 0, busy: false, again: false };
const FS_OK = () => 'showSaveFilePicker' in window && window.self === window.top;
const FTYPES = [{ description: 'Progreso de sudo aprobar', accept: { 'application/json': ['.json'] } }];
const syTime = t => new Date(t).toDateString() === new Date().toDateString() ? 'hoy a las ' + new Date(t).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : bkWhen(t);
function idbOpen() { return new Promise((res, rej) => { if (!window.indexedDB) { rej(new Error('sin IndexedDB')); return; } const r = indexedDB.open('sudoaprobar-archivo', 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbDo(mode, fn) { try { const d = await idbOpen(); return await new Promise(res => { const t = d.transaction('h', mode), q = fn(t.objectStore('h')); t.oncomplete = () => res(q && q.result); t.onerror = () => res(null); }); } catch (e) { return null; } }
const idbGet = k => idbDo('readonly', s => s.get(k)), idbSet = (k, v) => idbDo('readwrite', s => s.put(v, k)), idbDel = k => idbDo('readwrite', s => s.delete(k));
function adoptState(st, from) {
  S = Object.assign(blank(), st); S.packs = Object.assign(blank().packs, S.packs); S.retos = Object.assign(blank().retos, S.retos);
  try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { /* */ }
  applyTheme(); $('#pSound').setAttribute('aria-pressed', S.sound); refreshAll(); notice('Progreso cargado ' + from, bkSummary(S));
}
async function syncDbStart() {
  const C = window.claude; if (!C || !C.use) return null;
  try {
    const [db, user] = await Promise.all([C.use('db'), C.use('user')]); const uid = user ? await user.id() : null;
    if (!db || !uid) return null;
    SY.dbRef = SY.dbRef || db.doc('data/users/' + uid + '/progreso'); const snap = await SY.dbRef.get(); SY.dbOk = true; SY.dbErr = '';
    const d = snap.exists ? snap.data() : null, st = d && d.state ? cleanState(JSON.parse(JSON.stringify(d.state))) : null;
    SY.dbAt = st ? +d.savedAt || 0 : 0;
    return st ? { st: st, at: SY.dbAt, from: 'de tu cuenta de Claude' } : null;
  } catch (e) { SY.dbErr = (e && e.code) || 'error'; return null; }
}
async function readFileCand() {
  try {
    const txt = await (await SY.fh.getFile()).text(); SY.fhNeed = false; SY.fhErr = '';
    if (!txt.trim()) { SY.fhOk = true; SY.fhAt = 0; return null; }
    const b = parseBackup(txt); if (!b) { SY.fhOk = false; SY.fhErr = 'formato'; return null; }
    SY.fhOk = true; SY.fhAt = b.ms; return { st: b.st, at: b.ms, from: 'del archivo ' + SY.fh.name };
  } catch (e) { SY.fhOk = false; SY.fhErr = 'leer'; return null; }
}
async function syncFileStart() {
  if (!FS_OK()) return null;
  const h = SY.fh || await idbGet('progreso'); if (!h) return null; SY.fh = h;
  let p = 'prompt'; try { p = await h.queryPermission({ mode: 'readwrite' }); } catch (e) { /* */ }
  if (p !== 'granted') { SY.fhNeed = true; SY.fhOk = false; return null; }
  return readFileCand();
}
function syRefresh() { if (CUR === 'ajustes') drawSyncPanel(); syBanner(); }
async function startSync() {
  const g = ++SY.gen, base = S.savedAt || 0; SY.ready = false;
  const cs = (await Promise.all([syncDbStart(), syncFileStart()])).filter(Boolean);
  if (g !== SY.gen) return;
  const best = cs.sort((a, b) => b.at - a.at)[0];
  if (best && best.at > base) adoptState(best.st, best.from);
  SY.ready = true; await syncNow(); syRefresh();
}
function syncSoon() { clearTimeout(SY.timer); SY.timer = setTimeout(syncNow, 1200); }
async function writeFile(at) {
  try {
    let tab = 'inicio'; try { tab = localStorage.getItem(LS + '-tab') || tab; } catch (e) { /* */ }
    const w = await SY.fh.createWritable(); await w.write(JSON.stringify({ app: BK_APP, v: 1, savedAt: new Date(at).toISOString(), tab: tab, state: S }, null, 1)); await w.close();
    SY.fhAt = at; SY.fhErr = '';
  } catch (e) { SY.fhErr = 'escribir'; if (e && e.name === 'NotAllowedError') { SY.fhOk = false; SY.fhNeed = true; } }
}
async function syncNow() {
  clearTimeout(SY.timer); if (!SY.ready) return;
  if (SY.busy) { SY.again = true; return; }
  SY.busy = true; const was = SY.dbErr + SY.fhErr + SY.fhNeed;
  try {
    const at = S.savedAt || 1;
    if (SY.dbOk && at > SY.dbAt) {
      const body = { app: BK_APP, v: 1, savedAt: at, state: JSON.parse(JSON.stringify(S)) };
      if (JSON.stringify(body).length > 250000) SY.dbErr = 'grande';
      else { try { await SY.dbRef.set(body); SY.dbAt = at; SY.dbErr = ''; } catch (e) { SY.dbErr = (e && e.code) || 'error'; if (['revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(SY.dbErr)) SY.dbOk = false; } }
    }
    if (SY.fh && SY.fhOk && at > SY.fhAt) await writeFile(at);
  } finally { SY.busy = false; }
  if (SY.again) { SY.again = false; await syncNow(); return; }
  if (CUR === 'ajustes') drawSyncPanel(); if (was !== SY.dbErr + SY.fhErr + SY.fhNeed) syBanner();
}
async function linkNewFile() {
  let h; try { h = await window.showSaveFilePicker({ suggestedName: 'sudo-aprobar-progreso.json', types: FTYPES }); } catch (e) { if (!e || e.name !== 'AbortError') toast('Este navegador no deja crear el archivo'); return; }
  SY.fh = h; SY.fhOk = true; SY.fhNeed = false; SY.fhErr = ''; SY.fhAt = 0; await idbSet('progreso', h);
  await writeFile(S.savedAt || Date.now()); toast(SY.fhErr ? 'No se pudo escribir en ' + h.name : 'Guardado automático en ' + h.name); syRefresh();
}
async function linkExistingFile() {
  let h; try { [h] = await window.showOpenFilePicker({ types: FTYPES, multiple: false }); } catch (e) { if (!e || e.name !== 'AbortError') toast('Este navegador no deja abrir el archivo'); return; }
  let p = 'denied'; try { p = await h.requestPermission({ mode: 'readwrite' }); } catch (e) { /* */ }
  if (p !== 'granted') { toast('Sin permiso de escritura no se puede guardar en ' + h.name); return; }
  const prev = SY.fh; SY.fh = h; const c = await readFileCand();
  if (SY.fhErr === 'formato') { SY.fh = prev; SY.fhErr = ''; SY.fhOk = !!prev; toast('Ese archivo no es una copia de sudo aprobar'); SFX.ko(); return; }
  await idbSet('progreso', h);
  if (c && c.at > (S.savedAt || 0)) adoptState(c.st, c.from); else { await writeFile(S.savedAt || Date.now()); toast('Guardado automático en ' + h.name); }
  await syncNow(); syRefresh();
}
async function reconnectFile() {
  if (!SY.fh) return; let p = 'denied'; try { p = await SY.fh.requestPermission({ mode: 'readwrite' }); } catch (e) { /* */ }
  if (p !== 'granted') { toast('Sin permiso, el progreso sigue guardándose en este navegador'); return; }
  const c = await readFileCand(); if (c && c.at > (S.savedAt || 0)) adoptState(c.st, c.from); else toast('Archivo reconectado: ' + SY.fh.name);
  await syncNow(); syRefresh();
}
async function unlinkFile() { SY.fh = null; SY.fhOk = false; SY.fhNeed = false; SY.fhErr = ''; SY.fhAt = 0; await idbDel('progreso'); toast('Ya no se guarda en el archivo (el archivo sigue en tu ordenador)'); syRefresh(); }
function syDbText() {
  if (!window.claude || !window.claude.use) return ['off', 'se activa al abrir la web en claude.ai'];
  if (SY.dbOk) return SY.dbErr === 'grande' ? ['warn', 'el progreso es demasiado grande para guardarlo aquí'] : SY.dbErr ? ['warn', 'no se pudo guardar el último cambio; se reintentará en el siguiente'] : ['on', SY.dbAt > 1 ? 'activo · guardado ' + syTime(SY.dbAt) : 'activo'];
  return SY.ready ? ['off', 'no disponible en esta vista (inicia sesión en claude.ai)'] : ['wait', 'conectando…'];
}
function syFileText() {
  if (!FS_OK()) return ['off', window.self !== window.top ? 'dentro de claude.ai el navegador no deja escribir archivos; para usarlo abre el index.html de la carpeta app en Chrome o Edge' : 'tu navegador no permite escribir archivos: usa Chrome o Edge'];
  if (SY.fh && SY.fhNeed) return ['warn', SY.fh.name + ' · tras reiniciar, el navegador pide permiso otra vez'];
  if (SY.fh && SY.fhOk) return SY.fhErr ? ['warn', SY.fh.name + ' · no se pudo escribir el último cambio'] : ['on', SY.fh.name + (SY.fhAt > 1 ? ' · guardado ' + syTime(SY.fhAt) : '')];
  return ['off', 'sin archivo: elige uno y se actualizará solo en cada acción'];
}
function drawSyncPanel(bk) {
  bk = bk || $('.bkpanel'); if (!bk) return; const d = syDbText(), f = syFileText();
  const li = (c, t) => '<li class="' + c[0] + '"><i aria-hidden="true"></i><div><b>' + t + '</b><span>' + esc(c[1]) + '</span></div></li>';
  bk.innerHTML = '<div class="eyebrow">$ sync ~/.progreso</div><h3>Guardado automático</h3>' +
    '<p class="small muted">Cada vez que completas algo, tu progreso se guarda solo. Al abrir la página se carga la copia más reciente de todas.</p>' +
    '<ul class="sylist">' + li(['on', 'al instante, siempre'], 'Este navegador') + li(d, 'Tu cuenta de Claude') + li(f, 'Archivo en tu ordenador') + '</ul><div class="row" id="syBtns"></div>' +
    '<h4>Copia manual</h4><p class="small muted">Descarga una copia cuando quieras o restaura una que ya tengas.</p>' +
    '<div class="row"><button class="btn ghost" id="bkSave">Descargar una copia (.json)</button><button class="btn ghost" id="bkLoad">Cargar una copia</button></div>' +
    '<p class="small muted" id="bkLast">' + (S.lastBackup ? 'Última copia descargada: ' + bkWhen(S.lastBackup) : 'Aún no has descargado ninguna copia.') + '</p>';
  $('#bkSave', bk).onclick = () => { SFX.tap(); exportProgress(); }; $('#bkLoad', bk).onclick = () => { SFX.tap(); importProgress(); };
  const B = $('#syBtns', bk), mk = (id, t, cls, fn) => { const b = el('button', 'btn ' + cls, t); b.id = id; b.onclick = () => { SFX.tap(); fn(); }; B.appendChild(b); };
  if (FS_OK()) {
    if (SY.fh && SY.fhNeed) mk('syRe', 'Dar permiso al archivo', 'acc', reconnectFile);
    else if (SY.fh && SY.fhOk) { mk('syNew', 'Cambiar a un archivo nuevo', 'ghost', linkNewFile); mk('syOff', 'Dejar de guardar en el archivo', 'ghost', unlinkFile); }
    else { mk('syNew', 'Crear archivo de guardado automático', 'acc', linkNewFile); mk('syOpen', 'Usar un archivo que ya tengo', 'ghost', linkExistingFile); }
  }
  if (!B.children.length) B.remove();
}
function syBanner() {
  const v = $('#v-inicio'); if (!v) return; const old = $('.sybanner', v); if (old) old.remove();
  if (!(SY.fh && SY.fhNeed)) return;
  const b = el('div', 'panel sybanner', '<div><b>Reconecta tu archivo de progreso</b><p class="small muted">Tras reiniciar, el navegador pide permiso otra vez para usar ' + esc(SY.fh.name) + '. Mientras tanto se guarda en este navegador. Si te ofrece «Permitir en cada visita», no volverá a preguntar.</p></div>');
  const btn = el('button', 'btn acc', 'Dar permiso'); btn.onclick = () => { SFX.tap(); reconnectFile(); }; b.appendChild(btn); v.prepend(b);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') syncNow(); else if (SY.ready) startSync(); });
window.addEventListener('pagehide', () => { syncNow(); });

/* ================= BIENVENIDA ================= */
function onboarding() {
  let step = 0; const c = el('div', 'onb'); const s = sheet(c, { center: true, modal: true, onClose: () => { S.onboarded = true; save(); } });
  const dots = n => '<div class="dots">' + [0, 1, 2].map(i => '<i class="' + (i === n ? 'on' : '') + '"></i>').join('') + '</div>';
  const draw = () => {
    c.innerHTML = '';
    if (step === 0) { c.innerHTML = dots(0) + '<div class="eyebrow">bienvenida</div><h3 class="steph">Aprende Linux haciendo, no leyendo</h3><ul class="recap"><li>' + LESSONS.length + ' lecciones cortas de ' + UNITS[0].n + ' a ' + UNITS[UNITS.length - 1].n + ', con terminal real simulada.</li><li>Te pregunta, te corrige al momento y repite lo que falles justo antes de que lo olvides.</li><li>Puedes seguir la ruta, saltar con una prueba o buscar cualquier cosa con Ctrl+K.</li></ul>'; const b = el('button', 'btn acc big', 'Empezar'); b.onclick = () => { step = 1; draw(); }; c.appendChild(b); }
    else if (step === 1) { c.innerHTML = dots(1) + '<div class="eyebrow">meta diaria</div><h3 class="steph">¿Cuánto quieres estudiar al día?</h3>'; const g = el('div', 'opts'); [[30, 'Ligera', 'unos 10 minutos'], [50, 'Normal', 'unos 15 minutos'], [80, 'Intensa', 'unos 25 minutos'], [120, 'Modo examen', 'unos 40 minutos']].forEach(([v, t, d]) => { const b = el('button', 'opt' + (S.goal === v ? ' right' : ''), '<span class="k">' + v + '</span><span class="t"><b>' + t + '</b> · ' + d + '</span>'); b.onclick = () => { S.goal = v; save(); header(); SFX.tap(); step = 2; draw(); }; g.appendChild(b); }); c.appendChild(g); }
    else { c.innerHTML = dots(2) + '<div class="eyebrow">punto de partida</div><h3 class="steph">¿Desde dónde empiezas?</h3><label class="small">Fecha del examen (opcional): <input type="date" id="onbDate" class="dateinp" value="' + (S.examDate || '') + '"></label>';
      const g = el('div', 'sheetacts'); const a = el('button', 'btn acc big', 'Empiezo desde cero'); a.onclick = () => { const d = $('#onbDate'); if (d && d.value) S.examDate = d.value; S.onboarded = true; save(); s.close(); refreshAll(); };
      const b = el('button', 'btn ghost big', 'Ya sé algo: prueba de nivel (' + UNITS.length * 4 + ' preguntas)'); b.onclick = () => { const d = $('#onbDate'); if (d && d.value) S.examDate = d.value; S.onboarded = true; save(); s.close(); startPlacement(); }; g.append(a, b); c.appendChild(g); }
  };
  draw();
}

/* ================= SIMULADORES (P01) ================= */
const fmtN = x => String(Math.round(x * 10) / 10).replace('.', ',');
const SIMS = {
  vmhw(done) {
    const HR = 16, HC = 8, w = el('div', 'simbox'); let said = false;
    const row = (lbl, k, mn, mx, st, v) => '<div class="simrow"><label>' + lbl + '</label><input type="range" data-k="' + k + '" min="' + mn + '" max="' + mx + '" step="' + st + '" value="' + v + '" aria-label="' + lbl + '"><b class="mono"></b></div>';
    w.innerHTML = row('Memoria base', 'ram', 512, 16384, 512, 2048) + row('Procesadores', 'cpu', 1, 8, 1, 1) + row('Disco duro', 'disk', 4, 100, 1, 20) +
      '<label class="small"><input type="checkbox" data-k="fix"> Reservar completamente</label><div class="simmeters"></div><ul class="checks simout"></ul>';
    const V = k => $('[data-k="' + k + '"]', w);
    const draw = () => {
      const ram = +V('ram').value, cpu = +V('cpu').value, disk = +V('disk').value, fix = V('fix').checked, g = ram / 1024;
      const vals = $$('.simrow b', w); vals[0].textContent = ram + ' MB'; vals[1].textContent = cpu + ' CPU'; vals[2].textContent = disk + ' GB';
      const bar = (lbl, a, tot, u) => '<div class="simm"><span class="small">' + lbl + '</span><div class="meter"><i class="vmp" style="width:' + (a / tot * 100) + '%"></i><i class="hostp" style="width:' + ((tot - a) / tot * 100) + '%"></i></div><span class="small mono">VM ' + fmtN(a) + u + ' · anfitrión ' + fmtN(tot - a) + u + '</span></div>';
      $('.simmeters', w).innerHTML = bar('RAM del anfitrión (16 GB)', g, HR, ' GB') + bar('Núcleos del anfitrión (8)', cpu, HC, '') +
        '<p class="small">Archivo <code>Ubuntu24.vdi</code>: ' + (fix ? '<b>' + disk + ' GB</b> desde el primer momento (reservado completamente).' : 'casi nada al crearlo y unos <b>' + Math.min(11, disk) + ' GB</b> con Ubuntu instalado (dinámico); nunca más de ' + disk + ' GB.') + '</p>';
      const C = [[ram >= 4096, 'Memoria: 4 GB (4096 MB) o más'], [cpu >= 2, 'Doble núcleo: 2 procesadores o más'], [disk >= 25, 'Disco: 25 GB o más']];
      $('.simout', w).innerHTML = C.map(c => '<li class="' + (c[0] ? 'ok' : '') + '">' + (c[0] ? '✓ ' : '✗ ') + c[1] + '</li>').join('') + (HR - g < 4 ? '<li class="warnl">Al anfitrión solo le quedan ' + fmtN(HR - g) + ' GB mientras la VM esté encendida.</li>' : '');
      if (!said && C.every(c => c[0])) { said = true; done('Cumple los mínimos de Ubuntu 24.04. La práctica usa 4096 MB y 2 procesadores.'); }
    };
    $$('input', w).forEach(i => { i.oninput = draw; i.onchange = draw; }); draw(); return w;
  },
  hyper(done) {
    const w = el('div', 'simbox'), seen = new Set(), sg = el('div', 'seg'), st = el('div', 'stack'), cap = el('p', 'small');
    const show = t => { seen.add(t); $$('button', sg).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
      const L = [['ly-g', 'SO invitado · SO invitado'], ['ly-h', t === '1' ? 'hipervisor (VMM)' : 'VirtualBox (hipervisor)']].concat(t === '2' ? [['ly-o', 'SO anfitrión (host)']] : [], [['ly-hw', 'hardware']]);
      st.innerHTML = L.map((x, i) => '<div class="' + x[0] + '" style="animation-delay:' + i * 70 + 'ms">' + x[1] + '</div>').join('');
      cap.innerHTML = t === '1' ? '<b>Tipo 1</b> (nativo, <i>unhosted</i>, <i>bare metal</i>): el hipervisor va <b>directamente sobre el hardware</b>.' : '<b>Tipo 2</b> (<i>hosted</i>): el hipervisor se ejecuta <b>sobre un sistema anfitrión</b>. Son los más comunes, y VirtualBox es uno de ellos.';
      if (seen.size === 2) done('Has visto los dos tipos: VirtualBox es de tipo 2.'); };
    [['1', 'Tipo 1 · bare metal'], ['2', 'Tipo 2 · hosted']].forEach(([t, l]) => { const b = el('button', '', l); b.dataset.t = t; b.onclick = () => { SFX.tap(); show(t); }; sg.appendChild(b); });
    w.append(sg, st, cap); show('2'); return w;
  }
};

/* ================= PACKS DE PARCIAL ================= */
/* rutas alternativas por examen, con progreso, cofres, boss y examen propios y marca manual de completado; la ruta clásica no cambia */
const PACKS = [{ id: 'p1', n: '1.er parcial', units: ['u2', 'u3', 'u4'], badge: 'pack1' }, { id: 'p2', n: '2.º parcial', units: ['u1', 'u5', 'u6'], badge: 'pack2' }, { id: 'p3', n: '3.er parcial', units: ['u7', 'u8', 'u9'], badge: 'pack3' }, { id: 'p4', n: '4.º parcial', units: ['u10', 'u11'], badge: 'pack4' }];
let PVIEW = '';
const CHEST = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M5 14h22v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="currentColor" opacity=".8"/><path d="M5 14a7 7 0 0 1 7-7h8a7 7 0 0 1 7 7z" fill="currentColor"/><rect x="13.5" y="12" width="5" height="7" rx="1.2" fill="var(--surface)"/></svg>';
const TROPHY = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M9 4h14v7a7 7 0 0 1-14 0z" fill="currentColor"/><path d="M9 7H5a4 4 0 0 0 4 6M23 7h4a4 4 0 0 1-4 6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 18h4v5h-4zM10 24h12v4H10z" fill="currentColor"/></svg>';
const packUnits = p => p.units.map(unitOf).filter(Boolean);
const packLessons = p => [].concat(...packUnits(p).map(u => u.lessons));
function packProgress(p) { const us = packUnits(p), ls = packLessons(p); return { done: ls.filter(isDone).length, n: ls.length, pct: us.length ? Math.round(us.reduce((a, u) => a + unitProgress(u).pct, 0) / us.length) : 0 }; }
function packNext(p) { return packLessons(p).find(l => !isDone(l) && isUnlocked(l)) || null; }
function packGoals(p) { const us = packUnits(p);
  return [[packLessons(p).every(isDone), 'Todas las lecciones (hechas o saltadas)'], [us.every(u => u.boss.length && u.boss.filter(q => S.cards[q.id] && S.cards[q.id].ok).length / u.boss.length >= .8), 'Cada boss con un 80 % acertado'], [S.exams.some(e => e.pk === p.id && e.nota >= 7), 'Examen del parcial con un 7 o más']]; }
function setPackDone(id, v) {
  const p = PACKS.find(x => x.id === id), st = S.packs[id]; st.done = !!v; st.doneAt = v ? Date.now() : 0; if (!v) delete S.badges[p.badge]; save();
  if (v) { SFX.done(); confetti('big'); toast(p.n + ' completado. ¡A por el examen!', true); badges(); } else toast(p.n + ' vuelve a estar en curso');
  if (CUR === 'ruta') vt(renderPath); else render(CUR);
}
function packExam(p) { const pool = shuffle(Object.keys(Q).filter(id => p.units.includes(Q[id].unit) && CHOICE.includes(qType(Q[id])) && Q[id].src !== 'def')); exStart({ kind: 'pack', title: 'Examen del ' + p.n, pk: p.id, sc: p.n, ids: pool.slice(0, 20) }); }
function packBoss(p) { openSession('Boss del ' + p.n, shuffle([].concat(...packUnits(p).map(u => u.boss.map(q => q.id)))).slice(0, 15), 'mix'); }
function ringSVG(cls, size, r, frac, label) { const C = 2 * Math.PI * r, c = size / 2;
  return '<svg class="' + cls + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle class="bgc" cx="' + c + '" cy="' + c + '" r="' + r + '"/><circle class="fgc" cx="' + c + '" cy="' + c + '" r="' + r + '" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - frac)).toFixed(1) + '" transform="rotate(-90 ' + c + ' ' + c + ')"/>' + (label != null ? '<text x="' + c + '" y="' + c + '" dy=".35em" text-anchor="middle">' + label + '</text>' : '') + '</svg>'; }
function pathSeg() {
  const s = el('div', 'seg pathseg'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Tipo de ruta');
  [['classic', 'Ruta clásica'], ['packs', 'Packs de parcial']].forEach(([m, t]) => { const b = el('button', '', t); b.dataset.mode = m; b.setAttribute('aria-pressed', S.pathMode === m); b.onclick = () => { if (S.pathMode === m) return; S.pathMode = m; save(); SFX.tap(); vt(renderPath); }; s.appendChild(b); });
  return s;
}
function renderPacks(V) {
  const p = PACKS.find(x => x.id === (PVIEW || S.activePack || 'p1')) || PACKS[0]; PVIEW = p.id;
  V.appendChild(el('div', 'pathhead', '<div><div class="eyebrow">$ ls ~/parciales</div><h2 class="title">Packs de parcial</h2><p class="lead">Cada pack junta las prácticas de un examen con su propio progreso, cofres, boss y examen. La ruta clásica no cambia: es otra forma de recorrer las mismas lecciones. Cuando des un parcial por estudiado, márcalo como completado.</p></div>'));
  const grid = el('div', 'packs');
  PACKS.forEach(x => { const pr = packProgress(x), st = S.packs[x.id];
    const c = el('button', 'pcard' + (st.done ? ' done' : ''), ringSVG('pring', 80, 32, pr.pct / 100, pr.pct + '%') + '<span class="pcb"><small class="mono">' + packUnits(x).map(u => u.n).join(' · ') + '</small><h3>' + x.n + '</h3><span>' + (st.done ? '<span class="ptag ok">✓ completado</span>' : '') + (S.activePack === x.id ? '<span class="ptag">en inicio</span>' : '') + '<span class="ptag">' + pr.done + '/' + pr.n + ' lecciones</span></span></span>');
    c.setAttribute('aria-pressed', x.id === p.id); c.dataset.pack = x.id; c.onclick = () => { PVIEW = x.id; SFX.tap(); vt(renderPath); }; grid.appendChild(c); });
  V.appendChild(grid);
  const pr = packProgress(p), st = S.packs[p.id], nx = packNext(p), us = packUnits(p);
  const hero = el('div', 'hero phero'); hero.innerHTML = '<span class="beamline" aria-hidden="true"></span>';
  const L = el('div', 'heroL');
  L.innerHTML = '<div class="eyebrow" style="color:var(--term-accent)">pack · ' + us.map(u => u.n).join(' + ') + '</div><h1 class="gtext">' + p.n + '</h1><p class="sub">' + us.map(u => esc(u.n + ' · ' + u.title)).join('<br>') + '</p>' + (p.note ? '<p class="sub pnote">' + esc(p.note) + '</p>' : '') +
    (st.done ? '<p class="sub donemark">✓ Marcado como completado el ' + new Date(st.doneAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }) + '</p>' : '');
  const row = el('div', 'row'); const B = (t, cls, fn) => { const b = el('button', 'btn ' + cls, t); b.onclick = fn; row.appendChild(b); return b; };
  if (nx) B('Continuar: ' + esc(nx.title), 'big acc heroCTA', () => openLesson(nx.id));
  B('Boss del parcial', 'ghost heroGhost', () => packBoss(p)); B('Examen del parcial · 20', 'ghost heroGhost', () => packExam(p));
  const row2 = el('div', 'row'); row2.style.marginTop = '.5rem';
  const mk = el('button', 'btn ' + (st.done ? 'ghost heroGhost' : 'okb'), st.done ? 'Desmarcar completado' : '✓ Marcar como completado'); mk.dataset.act = 'mark'; mk.onclick = () => setPackDone(p.id, !st.done);
  const pin = el('button', 'btn ghost heroGhost', S.activePack === p.id ? 'Quitar de Inicio' : 'Fijar en Inicio'); pin.dataset.act = 'pin';
  pin.onclick = () => { S.activePack = S.activePack === p.id ? '' : p.id; save(); toast(S.activePack ? p.n + ' aparece ahora en Inicio' : 'Pack quitado de Inicio'); vt(renderPath); };
  row2.append(mk, pin); L.append(row, row2);
  const R = el('div', 'heroR prR', ringSVG('pring big', 150, 62, pr.pct / 100, pr.pct + '%') + '<div class="small" style="color:var(--term-dim)">' + pr.done + ' de ' + pr.n + ' lecciones · objetivos:</div><ul class="goals">' + packGoals(p).map(g => '<li class="' + (g[0] ? 'ok' : '') + '">' + (g[0] ? '✓' : '○') + ' ' + g[1] + '</li>').join('') + '</ul>');
  hero.append(L, R); spot(hero); V.appendChild(hero);
  const tl = el('div', 'tl'); tl.appendChild(el('span', 'tlfill'));
  us.forEach(u => { const up = unitProgress(u);
    tl.appendChild(el('div', 'tlhead', '<b class="mono">' + u.n + '</b><span>' + esc(u.title) + '</span><span class="pc mono">' + up.pct + '%</span>'));
    u.lessons.forEach((l, i) => { const sl = S.lessons[l.id], unl = isUnlocked(l), m = mastery(l), Cc = 2 * Math.PI * 26, frac = m.k / 4;
      const cls = sl && sl.done ? (sl.skipped ? 'skipped' : 'done') : unl ? 'open' : 'locked';
      const n = el('div', 'tlnode');
      const b = el('button', 'orb ' + cls + (l === nx ? ' current' : ''), '<svg viewBox="0 0 58 58" aria-hidden="true"><circle class="rb" cx="29" cy="29" r="26"/><circle class="rf" cx="29" cy="29" r="26" stroke-dasharray="' + Cc.toFixed(1) + '" stroke-dashoffset="' + (Cc * (1 - frac)).toFixed(1) + '"/></svg><span class="core">' + (sl && sl.done ? (sl.skipped ? '↷' : '✓') : unl ? i + 1 : '·') + '</span>');
      b.setAttribute('aria-label', l.title + ' · ' + m.t); b.onclick = () => { SFX.tap(); lessonSheet(l); };
      n.append(b, el('div', 'ninfo', '<b>' + esc(l.title) + '</b><span>' + (l === nx ? '<span class="ptag now">siguiente</span> ' : '') + '<span class="mchip m' + m.k + ' nx-est" data-k="' + m.k + '" data-l="' + l.id + '" data-hecha="' + (isDone(l) && !(S.lessons[l.id] || {}).skipped ? 1 : 0) + '">' + m.t + '</span> · ' + (l.min || 6) + ' min</span>')); tl.appendChild(n); });
    const ch = st.chests, ready = unitDone(u.id) && !ch[u.id], opened = !!ch[u.id];
    const c = el('div', 'chest' + (opened ? ' open' : ready ? ' ready' : ''));
    const cb = el('button', 'cic', CHEST); cb.setAttribute('aria-label', 'Cofre de ' + u.n); cb.disabled = !ready;
    cb.onclick = () => { if (ch[u.id]) return; ch[u.id] = DAY(); save(); SFX.done(); confetti('small'); addXP(30, 'cofre de ' + u.n); vt(renderPath); };
    c.append(cb, el('div', 'ninfo', '<b>Cofre de ' + u.n + '</b><span>' + (opened ? 'Abierto · +30 XP' : ready ? '¡Listo para abrir! +30 XP' : 'Se abre al terminar las ' + u.lessons.length + ' lecciones de ' + u.n) + '</span>')); tl.appendChild(c);
  });
  const tro = el('div', 'chest trophy' + (st.done ? ' open' : ''));
  const tb = el('button', 'cic', TROPHY); tb.setAttribute('aria-label', st.done ? 'Desmarcar ' + p.n : 'Marcar ' + p.n + ' como completado'); tb.onclick = () => setPackDone(p.id, !st.done);
  tro.append(tb, el('div', 'ninfo', '<b>' + (st.done ? p.n + ' completado' : 'Meta: ' + p.n + ' completado') + '</b><span>' + (st.done ? 'Pulsa el trofeo si quieres desmarcarlo' : 'Márcalo tú cuando lo des por estudiado') + '</span>'));
  tl.appendChild(tro); V.appendChild(tl); requestAnimationFrame(beamScroll);
}
function packHome(V) {
  const p = PACKS.find(x => x.id === S.activePack); const c = el('div', 'panel packhome' + (p ? ' beam' : ''));
  if (!p) { c.innerHTML = '<div><div class="eyebrow">nuevo · packs de parcial</div><h3>¿Estudias por parciales?</h3><p class="small muted">Recorre solo las prácticas de tu examen, con cofres, boss y examen propios, y márcalo como completado cuando acabes.</p></div>';
    const r = el('div', 'row'); PACKS.forEach(x => { const b = el('button', 'btn ghost', x.n + ' · ' + packUnits(x).map(u => u.n).join(' ')); b.onclick = () => { S.pathMode = 'packs'; PVIEW = x.id; save(); go('ruta'); }; r.appendChild(b); }); c.appendChild(r); V.appendChild(c); return; }
  const pr = packProgress(p), nx = packNext(p), st = S.packs[p.id];
  c.innerHTML = '<span class="beamline" aria-hidden="true"></span>' + ringSVG('uring big', 64, 26, pr.pct / 100, pr.pct + '%') + '<div><div class="eyebrow">pack activo' + (st.done ? ' · ✓ completado' : '') + '</div><h3>' + p.n + ' <span class="muted small">' + packUnits(p).map(u => u.n).join(' · ') + '</span></h3><p class="small muted">' + pr.done + '/' + pr.n + ' lecciones' + (nx ? ' · siguiente: ' + esc(nx.unit.n + ' · ' + nx.title) : '') + '</p></div>';
  const r = el('div', 'row'); if (nx) { const b = el('button', 'btn', 'Continuar el pack'); b.onclick = () => openLesson(nx.id); r.appendChild(b); }
  const v = el('button', 'btn ghost', 'Ver el pack'); v.onclick = () => { S.pathMode = 'packs'; PVIEW = p.id; save(); go('ruta'); }; r.appendChild(v); c.appendChild(r); V.appendChild(c);
}

/* ================= EFECTOS: scroll, aparición, inclinación, foco y subida de nivel ================= */
/* ideas de 21st.dev (scroll-timeline, hero-section), Aceternity UI (tracing beam, spotlight, 3D card), Magic UI (border beam, shimmer) y Duolingo, en CSS y JS propios */
let FINE = false; try { FINE = matchMedia('(pointer: fine)').matches; } catch (e) { /* */ }
const IO = !REDUCED() && 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); IO.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px' }) : null;
function enhance(root) {
  if (!root) return;
  if (IO) $$('.panel, .unit, .ustrip, .mode, .pcard, .tlnode, .tlhead, .chest, .packs, .grid > *, .qcard', root).forEach((n, i) => { if (n._rv) return; n._rv = 1; n.classList.add('rv'); n.style.setProperty('--d', (i % 6) * 45 + 'ms'); n.addEventListener('animationend', () => n.classList.remove('rv', 'in'), { once: true }); IO.observe(n); });
  if (FINE && !REDUCED()) $$('.ustrip, .mode, .pcard', root).forEach(tilt);
}
function tilt(n) {
  if (n._tilt) return; n._tilt = 1;
  n.addEventListener('pointermove', e => { const r = n.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    n.style.transform = 'perspective(700px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 9).toFixed(2) + 'deg) translateY(-2px)'; n.style.setProperty('--mx', (x + .5) * 100 + '%'); n.style.setProperty('--my', (y + .5) * 100 + '%'); });
  n.addEventListener('pointerleave', () => { n.style.transform = ''; });
}
function spot(n) { n.addEventListener('pointermove', e => { const r = n.getBoundingClientRect(); n.style.setProperty('--mx', (e.clientX - r.left) + 'px'); n.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); }
const SPB = el('div', 'scrollprog'); SPB.setAttribute('aria-hidden', 'true'); document.body.appendChild(SPB);
function beamScroll() { const tl = $('#v-ruta:not([hidden]) .tl'); if (!tl) return; const r = tl.getBoundingClientRect(); tl.style.setProperty('--tf', Math.max(.02, Math.min(1, (innerHeight * .62 - r.top) / r.height)).toFixed(3)); }
let SPQ = false;
addEventListener('scroll', () => { if (SPQ) return; SPQ = true; requestAnimationFrame(() => { SPQ = false; const h = document.documentElement.scrollHeight - innerHeight; SPB.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0).toFixed(4) + ')'; beamScroll(); }); }, { passive: true });
function levelUp(li) {
  const o = el('div', 'lvlup'); o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-label', 'Nuevo nivel');
  o.innerHTML = '<div class="lvcard"><span class="beamline" aria-hidden="true"></span><div class="eyebrow" style="color:var(--term-accent)">sudo usermod --nivel ' + (li + 1) + '</div><div class="emb">' + (li === LEVELS.length - 1 ? '#' : li + 1) + '</div><h2 class="gtext">' + LEVELS[li][0] + '@so-lab01</h2><p>Nuevo rango' + (LEVELS[li + 1] ? '. El siguiente, <b>' + LEVELS[li + 1][0] + '</b>, llega a los ' + LEVELS[li + 1][1] + ' XP.' : ': ya eres root.') + '</p><button class="btn acc">Seguir</button></div>';
  const close = () => { if (!o.isConnected) return; o.classList.add('out'); setTimeout(() => o.remove(), 220); };
  o.onclick = close; document.body.appendChild(o); setTimeout(close, 3600);
}

/* ================= v6: MISIONES DIARIAS, CALENDARIO DE RACHA, NAVEGACIÓN Y TEMA ================= */
const UC = { u1: '#2f7dd1', u2: '#e95420', u3: '#1f9d55', u4: '#8e44ad', u5: '#0e9494', u6: '#d6336c', u7: '#b7791f', u8: '#5a67d8', u9: '#0f8a6c', u10: '#c0392b', u11: '#2b8a9e' };
const ICO = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
const FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-.4-2-1-3 3 1 5 4 5 7a7 7 0 0 1-14 0c0-6 7-8 7-13z" fill="currentColor"/></svg>';
const TABIC = {
  parcial4: ICO('<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>'),
  parcial3: ICO('<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5"/><path d="M9 14l2 2 4-4"/>'),
  inicio: ICO('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  ruta: ICO('<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8"/>'),
  practicar: ICO('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'),
  tarjetas: ICO('<rect x="3" y="7" width="14" height="13" rx="2"/><path d="M7 7V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-2"/>'),
  repaso: ICO('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  resueltas: ICO('<path d="M9 3h6a1 1 0 0 1 1 1v1H8V4a1 1 0 0 1 1-1z"/><path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><path d="M8.5 13.5l2.5 2.5 4.5-5"/>'),
  chuleta: ICO('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  ajustes: ICO('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>')
};
const QIC = { xp: FLAME, ok: ICO('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>'), les: ICO('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>'),
  cards: TABIC.tarjetas, perf: ICO('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>') };
function dly() { const d = DAY(); if (!S.daily || S.daily.d !== d) S.daily = { d, ok: 0, cards: 0, perf: 0, les: 0, got: {} }; return S.daily; }
const QUESTS = {
  xp: { t: () => 'Consigue ' + S.goal + ' XP', n: () => S.goal, v: () => todayXP() },
  ok: { t: () => 'Acierta 15 preguntas', n: () => 15, v: () => dly().ok },
  les: { t: () => 'Completa 2 lecciones', n: () => 2, v: () => dly().les },
  cards: { t: () => 'Repasa 10 tarjetas', n: () => 10, v: () => dly().cards },
  perf: { t: () => 'Saca 3 estrellas en una lección', n: () => 1, v: () => dly().perf }
};
// la de XP siempre; las otras dos rotan cada día y nunca se repiten
function todayQuests() { const r = ['ok', 'les', 'cards', 'perf'], d = DAY(); return ['xp', r[d % 4], r[(d + 1 + (d >> 2) % 3) % 4]]; }
function questsPanel() {
  const D = dly(), ks = todayQuests(), all = ks.every(k => D.got[k]);
  const p = el('section', 'panel quests'); p.setAttribute('aria-label', 'Misiones de hoy');
  p.innerHTML = '<div class="qhd"><h3>Misiones de hoy</h3><span class="small muted">' + (all ? '<span class="qall">Todas completadas</span>' : 'se renuevan en ' + (24 - new Date().getHours()) + ' h') + '</span></div>';
  ks.forEach(k => {
    const q = QUESTS[k], n = q.n(), v = Math.min(n, q.v()), full = v >= n, got = !!D.got[k];
    const r = el('div', 'quest' + (got ? ' got' : full ? ' ready' : ''));
    r.innerHTML = '<span class="qi">' + QIC[k] + '</span><div><b>' + q.t() + '</b><div class="qbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + v + '"><i style="width:' + Math.round(v / n * 100) + '%"></i><span>' + v + ' / ' + n + '</span></div></div>';
    const c = el('button', 'qchest' + (got ? ' got' : full ? ' ready' : ''), CHEST);
    c.setAttribute('aria-label', got ? 'Recompensa recogida' : full ? 'Abrir cofre: +10 XP' : 'Cofre cerrado: completa la misión'); c.disabled = got || !full;
    c.onclick = () => { if (D.got[k]) return; D.got[k] = 1; save(); SFX.done(); addXP(10, 'misión cumplida');
      if (ks.every(x => D.got[x])) { addXP(15, 'misiones del día', true); toast('Todas las misiones de hoy completadas: +15 XP extra', true); } renderHome(); };
    r.appendChild(c); p.appendChild(r);
  });
  return p;
}
function weekHTML() {
  const d = DAY(), mon = d - (d + 3) % 7;
  return '<div class="week" aria-label="Tu racha esta semana">' + ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((n, i) => {
    const k = mon + i, ok = (S.xpDay[dkey(k)] || 0) >= S.goal, fz = !!S.frozen[dkey(k)];
    return '<span class="wd' + (k > d ? ' fut' : ok ? ' ok' : fz ? ' fz' : '') + (k === d ? ' now' : '') + '" title="' + (ok ? 'Meta cumplida' : fz ? 'Protector usado' : k > d ? 'Próximamente' : k === d ? 'Hoy' : 'Sin meta') + '"><i>' + (ok ? FLAME : fz ? '❄' : '') + '</i>' + n + '</span>';
  }).join('') + '</div>';
}
const TIND = el('i', 'tabind'); TIND.setAttribute('aria-hidden', 'true');
$$('.tab').forEach(t => t.insertAdjacentHTML('afterbegin', TABIC[t.dataset.view] || ''));
$('.tabs').appendChild(TIND); $('.tabs').classList.add('hasind');
function moveInd() {
  const t = $('.tab[aria-selected="true"]'); if (t) { const first = !TIND.style.width || TIND.style.width === '0px'; if (first) TIND.style.transition = 'none'; TIND.style.width = t.offsetWidth + 'px'; TIND.style.transform = 'translateX(' + t.offsetLeft + 'px)'; if (first) { void TIND.offsetWidth; TIND.style.transition = ''; } }
  document.documentElement.style.setProperty('--tbh', $('.topbar').offsetHeight + 'px');
}
addEventListener('resize', moveInd);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInd);
/* Aspecto: relieve, esquinas, letra, tamaño y movimiento; los colores (naranja y berenjena de sudo aprobar) no cambian.
   Se guarda en S.look y se copia en LS-look para aplicarlo antes de pintar (script del <head>). */
const LOOKS = [['relief', 'Relieve', [['suave', 'Suave'], ['equilibrado', 'Equilibrado'], ['intenso', 'Intenso']]], ['corners', 'Esquinas', [['medias', 'Medias'], ['rectas', 'Rectas'], ['redondas', 'Muy redondas']]],
  ['font', 'Letra', [['mezcla', 'Unbounded + DM Sans'], ['bricolage', 'Bricolage Grotesque + DM Sans'], ['unbounded', 'Unbounded + Manrope'], ['syne', 'Syne + Plus Jakarta Sans'], ['lexend', 'Lexend · lectura fácil'], ['sistema', 'La del sistema']]], ['size', 'Tamaño del texto', [['normal', 'Normal'], ['grande', 'Grande']]],
  ['motion', 'Movimiento', [['auto', 'Como el sistema'], ['reduce', 'Reducido']]]];
/* parejas de letra (todas OFL y servidas con la app, en nx/fuentes): [títulos, texto, nota] */
const LOOKF = { mezcla: ['Unbounded', 'DM Sans', 'por defecto · títulos con estilo, texto cómodo'], bricolage: ['Bricolage Grotesque', 'DM Sans', 'con carácter y muy legible'], unbounded: ['Unbounded', 'Manrope', 'ancha y técnica'], syne: ['Syne', 'Plus Jakarta Sans', 'editorial, más artística'], lexend: ['Lexend', 'Lexend', 'pensada para leer con menos esfuerzo'], sistema: ['system-ui', 'system-ui', 'la de tu dispositivo, sin descargar nada'] };
function look() { const L = {}, s0 = S.look || {}; LOOKS.forEach(([k, , o]) => { L[k] = o.some(x => x[0] === s0[k]) ? s0[k] : o[0][0]; }); return L; }
function applyLook() {
  const L = look(), r = document.documentElement; LOOKS.forEach(([k]) => { r.dataset[k] = L[k]; });
  try { localStorage.setItem(LS + '-look', JSON.stringify(L)); } catch (e) { /* */ }
}
function lookPanel() {
  const ap = el('div', 'panel look'); const L = look();
  ap.innerHTML = '<h3>Aspecto</h3><p class="small muted">Los colores son siempre los de sudo aprobar: naranja para lo que se hace y berenjena para lo que se lee. Aquí eliges el relieve, las esquinas, la letra, el tamaño y el movimiento; las lecciones mantienen siempre un formato cómodo de leer.</p>';
  LOOKS.forEach(([k, t, opts]) => {
    const fs = el('fieldset', 'lookf' + (k === 'font' ? ' lookf-letra' : ' lookf-seg')); fs.innerHTML = '<legend class="lbl">' + t + '</legend>'; const g = k === 'font' ? fs : el('div', 'nx-segr');
    opts.forEach(([v, lb]) => {
      const F = k === 'font' && LOOKF[v], q = n => n === 'system-ui' ? n : '\'' + n + '\'';
      const lab = el('label', 'lchip' + (F ? ' lfuente' : ''), '<input type="radio" name="look-' + k + '" value="' + v + '"' + (L[k] === v ? ' checked' : '') + '><span>' + (F ? '<b class="lf-aa" style="font-family:' + q(F[0]) + '">Aa 17</b><span class="lf-n" style="font-family:' + q(F[0]) + '">' + lb + '</span><small style="font-family:' + q(F[1]) + '">' + F[2] + '</small>' : lb) + '</span>');
      $('input', lab).onchange = () => { S.look = Object.assign(look(), { [k]: v }); save(); applyLook(); SFX.tap(); }; g.appendChild(lab);
    });
    if (g !== fs) fs.appendChild(g); ap.appendChild(fs);
  });
  const rs = el('button', 'btn ghost', 'Volver al aspecto predeterminado'); rs.onclick = () => { S.look = {}; save(); applyLook(); renderSettings(); toast('Aspecto predeterminado'); }; ap.appendChild(rs);
  return ap;
}
/* capa de diseño (dz.js): el interruptor claro/oscuro de la barra usa el mismo ajuste que Ajustes > Tema */
window.SA_TEMA = v => { if (v !== undefined) { S.theme = v; save(); applyTheme(); } return S.theme || ''; };
function applyTheme() { applyLook(); const r = document.documentElement; if (S.theme) r.dataset.theme = S.theme; else delete r.dataset.theme;
  const m = $('meta[name="theme-color"]'); if (m) m.content = getComputedStyle($('.topbar')).backgroundColor; }

/* ================= PREGUNTAS RESUELTAS (simulacro del 2.º parcial) =================
   RS = { t: 'all' | '1' | '5' | '6', hide: soluciones tapadas hasta pulsar «Ver solución» } */
const RS = { t: 'all', hide: false };
const rsSave = persist('-res', RS);
// simulacro con las autocorregibles: 10 por práctica con las tres, o todas las de una práctica
function capSim(ts) {
  ts = ts || SDP.p2;
  const ids = [].concat(...ts.map(t => shuffle(CAPQ.filter(q => q.t === t && Q[q.id]).map(q => q.id)).slice(0, ts.length > 1 ? 10 : undefined)));
  exStart({ kind: 'cap', title: 'Simulacro 2.º parcial · preguntas resueltas', pk: 'cap', sc: scopeLabel(ts), ts, keepOrder: true, ids: shuffle(ids) });
}
function rsCard(q, reveal) {
  const c = el('article', 'sdrc rscard'); c.id = 'rs-' + q.n; c.style.setProperty('--c', UC[q.unit] || 'var(--accent)');
  c.innerHTML = '<div class="sdrh"><span class="sdn">' + q.n + '</span><span class="chtag">' + PN(q.t) + '</span><span class="small muted">' + QTL[q.type] + '</span>' + (q.nota ? '<span class="rswarn">aviso</span>' : '') + '</div>';
  // con las soluciones tapadas, las autocorregibles se responden aquí mismo y cuentan para el repaso espaciado
  if (RS.hide && !reveal && Q[q.id]) {
    const verd = el('div', 'rsverd'); verd.hidden = true; verd.setAttribute('role', 'status');
    const give = el('button', 'btn ghost rsshow', 'Ver solución sin responder'); give.onclick = () => { SFX.tap(); c.replaceWith(rsCard(q, true)); };
    const qw = renderQ(q, { conf: false, shuffle: false, focus: false, onDone: ok => {
      (ok ? SFX.ok : SFX.ko)(0); grade(q.id, ok, false, true); give.remove(); c.classList.add(ok ? 'ok' : 'ko');
      verd.className = 'rsverd ' + (ok ? 'ok' : 'ko'); verd.innerHTML = ok ? '<b>✓ Bien.</b> Respuesta correcta.' : '<b>✗ Mal.</b> ' + (q.type === 'mc' ? 'La correcta es la <b>' + SDK[q.a] + '</b>.' : q.type === 'multi' ? 'Las correctas son: <b>' + q.a.map(i => SDK[i]).join(', ') + '</b>.' : 'Mira la solución.') + ' Volverá en tus repasos.'; verd.hidden = false; const ex = $('.exp', qw); if (ex) ex.before(verd);
      if (q.nota) c.appendChild(el('div', 'rsnote', '<b>Aviso.</b> ' + q.nota));
      const lb = lessonBtn(q); if (lb) c.appendChild(lb); } });
    // las opciones se leen con la letra del examen, no con el número del reproductor
    if (q.type === 'mc' || q.type === 'multi') $$('.opt .k', qw).forEach((k, i) => { k.textContent = SDK[i]; });
    c.append(qw, verd, give); return c;
  }
  c.appendChild(el('div', 'qtxt', q.q));
  if (q.code) { const pre = el('pre', 'code'); pre.textContent = q.code; c.appendChild(pre); }
  const ob = CHOICE.includes(qType(q)) ? optsReview(q) : null; if (ob) { $$('.you', ob).forEach(x => x.remove()); $$('.opt.right', ob).forEach(x => x.classList.remove('right')); c.appendChild(ob); }
  const sol = el('div', 'rssol'); sol.innerHTML = solHTML(q);
  sol.appendChild(el('div', 'exp', q.e));
  if (q.nota) sol.appendChild(el('div', 'rsnote', '<b>Aviso.</b> ' + q.nota));
  const lb = lessonBtn(q); if (lb) sol.appendChild(lb);
  c.appendChild(sol);
  const show = () => { if (ob) $$('.opt', ob).forEach(o => { if (qGood(q, +o.dataset.i)) { o.classList.add('right'); o.insertAdjacentHTML('beforeend', '<span class="you">correcta</span>'); } }); sol.hidden = false; c.classList.add('shown'); };
  if (RS.hide && !reveal) { sol.hidden = true; const b = el('button', 'btn ghost rsshow', q.type === 'open' ? 'Ver la respuesta modelo' : 'Ver solución'); b.onclick = () => { SFX.tap(); b.remove(); show(); }; c.appendChild(b); } else show();
  return c;
}
function renderResueltas() {
  const V = $('#v-resueltas'); const ts = RS.t === 'all' ? SDP.p2 : [+RS.t];
  V.innerHTML = '<div><div class="eyebrow">$ cat simulacro-2p.txt</div><h2 class="title">Preguntas resueltas</h2><p class="lead">Las ' + CAPQ.length + ' preguntas del simulacro del 2.º parcial, resueltas y explicadas con lo visto en cada práctica. Las que llevan <span class="rswarn">aviso</span> tienen algún matiz con la versión actual de la práctica: léelo.</p></div>';
  const f = el('div', 'filters rsf'); f.appendChild(el('span', 'sdlbl', 'Práctica'));
  [['all', 'Todas']].concat(SDP.p2.map(t => [String(t), '<i style="--c:' + (UC['u' + t] || 'var(--accent)') + '"></i>' + PN(t)])).forEach(([k, t]) => {
    const n = k === 'all' ? CAPQ.length : CAPQ.filter(q => q.t === +k).length;
    const b = el('button', 'chip', t + ' <small>' + n + '</small>'); b.setAttribute('aria-pressed', RS.t === k); b.onclick = () => { SFX.tap(); RS.t = k; rsSave(); renderResueltas(); }; f.appendChild(b); });
  const hb = el('button', 'chip', 'Tapar las soluciones'); hb.title = 'Intenta responder antes de ver cada solución'; hb.setAttribute('aria-pressed', !!RS.hide); hb.onclick = () => { SFX.tap(); RS.hide = !RS.hide; rsSave(); renderResueltas(); };
  f.appendChild(hb); V.appendChild(f);
  const list = CAPQ.filter(q => ts.includes(q.t)), auto = list.filter(q => Q[q.id]).length, n = RS.t === 'all' ? 30 : auto;
  const p = el('div', 'panel sdcta rscta'); p.innerHTML = '<div><div class="eyebrow">$ simulacro --parcial2</div><h3>Simulacro 2.º parcial' + (RS.t === 'all' ? '' : ' · ' + PN(RS.t)) + '</h3><p class="small muted">' +
    (RS.t === 'all' ? '30 preguntas al azar de este simulacro, 10 de cada práctica' : 'Las ' + auto + ' preguntas autocorregibles de ' + PN(RS.t) + ' en orden aleatorio') + ', en todos los formatos salvo las de desarrollo. Nota y fallos corregidos al final; cada fallo resta ⅓.</p></div>';
  const sb = el('button', 'btn acc', 'Empezar · ' + n + ' preguntas'); sb.id = 'rsGo'; sb.onclick = () => { SFX.tap(); capSim(ts); }; p.appendChild(sb); V.appendChild(p);
  const L = el('div', 'rslist'); list.forEach(q => L.appendChild(rsCard(q))); V.appendChild(L);
}

/* ================= 3.er PARCIAL (P07 · P08 · P09) =================
   Roadmap del tipo test (10 bloques), cuestiones (oficiales + nuevas), scripts resueltos por nivel y simulacros (10 cuestiones + 2 scripts).
   P3V = { tab, slot, lvl, src, t, sim (0 lista, n fijo, -1 aleatorio), rnd: {qs, sc}, open: {id: 1}, sol: {id: 1}, draft: {clave: texto} } */
const P3V = { tab: 'ruta', slot: 'all', lvl: 0, src: 'all', t: 0, sim: 0, rnd: null, open: {}, sol: {}, draft: {} };
const p3Save = persist('-p3', P3V);
const NL = String.fromCharCode(10);
const P3LV = ['', 'Calentamiento', 'Medio', 'Difícil', 'Nivel de examen'];
const P3LV4 = 'El nivel del examen de verdad: como los enunciados reales que puntúan 60 de 100 (procesandolsl y codificafich.sh). Validan los argumentos con varios mensajes de error y la sintaxis, recorren con un bucle los ficheros o los argumentos, analizan cadenas carácter a carácter con ${v:i:1} o los campos de ls -l, llevan contadores parciales y totales y generan ficheros de salida.';
const P3GS = { ok: ['sólo con lo visto en prácticas', 'var(--ok)'], given: ['usa órdenes que da el enunciado', 'var(--info)'], help: ['con las órdenes de ayuda del enunciado', 'var(--info)'], fuera: ['algo que no se ve en prácticas (explicado abajo)', 'var(--warn)'] };
const p3Tests = r => P3.tests.filter(q => r === 'all' || q.r === r);
const p3Sc = id => P3S.find(s => s.id === id);
const p3Src = q => q.from === 'nueva' ? 'Nueva' : 'Oficial';
function p3SimQs(i) { return P3.slots.map((s, k) => { const L = p3Tests(s.id); return L[(i + k) % L.length].id; }); }
function p3Rand() { return P3.slots.map(s => shuffle(p3Tests(s.id))[0].id); }
function p3Best(pk) { const ex = S.exams.filter(e => e.pk === pk); return ex.length ? Math.max.apply(null, ex.map(e => e.pen)) : null; }
function p3Go(tab, extra) { P3V.tab = tab; Object.assign(P3V, extra || {}); p3Save(); go('parcial3'); }
function p3Open(id) { P3V.lvl = 0; P3V.src = 'all'; P3V.t = 0; P3V.open[id] = 1; p3Go('scripts'); setTimeout(() => { const a = document.getElementById('p3-' + id); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); }
function p3CTA() {
  const p = el('div', 'panel sdcta'); p.innerHTML = '<div><div class="eyebrow">$ cat parcial3.txt</div><h3>3.er parcial · P07, P08 y P09</h3><p class="small muted">Roadmap del test, ' + P3.tests.length + ' cuestiones, ' + P3S.length + ' scripts resueltos por nivel y ' + P3.sims.length + ' simulacros con 10 cuestiones y 2 scripts.</p></div>';
  const b = el('button', 'btn', 'Abrir'); b.onclick = () => { SFX.tap(); go('parcial3'); }; p.appendChild(b); return p;
}
function p3Nav(V) {
  const f = el('div', 'filters p3nav');
  [['ruta', 'Roadmap del test'], ['test', 'Cuestiones <small>' + P3.tests.length + '</small>'], ['scripts', 'Scripts resueltos <small>' + P3S.length + '</small>'], ['sims', 'Simulacros <small>' + P3.sims.length + '</small>'], ['cheat', 'Chuleta']].forEach(([k, t]) => {
    const b = el('button', 'chip', t); b.setAttribute('aria-pressed', P3V.tab === k);
    b.onclick = () => { SFX.tap(); P3V.tab = k; P3V.sim = 0; p3Save(); vt(renderP3); window.scrollTo({ top: 0 }); }; f.appendChild(b); });
  V.appendChild(f);
}
function renderP3() {
  const V = $('#v-parcial3');
  V.innerHTML = '<div><div class="eyebrow">$ cat parcial3.txt</div><h2 class="title">3.er parcial · P07, P08 y P09</h2><p class="lead">Diez cuestiones tipo test (cada fallo resta ⅓ de acierto) y dos scripts largos que mezclan todo el temario: variables y parámetros, if y test, códigos de salida, bucles for, vectores e IFS.</p></div>';
  p3Nav(V);
  (({ ruta: p3Ruta, test: p3TestV, scripts: p3Scripts, sims: p3Sims, cheat: p3Cheat })[P3V.tab] || p3Ruta)(V);
}
// chuleta del 3.er parcial: plantillas para los scripts, trampas del test y los resúmenes de P07, P08 y P09
function p3Cheat(V) {
  const top = el('div', 'row p3acts p3noprint');
  top.appendChild(el('p', 'small muted', 'Todo el 3.er parcial en una página: plantillas para los dos scripts, las trampas del test por bloque y el resumen de cada práctica. Las órdenes con todas sus opciones están en la pestaña Chuleta (filtra por P07, P08 o P09).'));
  const pb = el('button', 'btn ghost', 'Imprimir o guardar en PDF'); pb.onclick = () => { SFX.tap(); window.print(); }; top.appendChild(pb);
  const cb = el('button', 'btn ghost', 'Órdenes de P07–P09'); cb.onclick = () => { SFX.tap(); CH.mode = 'cmd'; CH.t = 9; CH.l = ''; chSave(); go('chuleta'); }; top.appendChild(cb);
  V.appendChild(top);
  V.appendChild(el('h3', 'p3lvh', 'Plantillas para los scripts'));
  const tp = el('div', 'cheat p3tpl'); P3.templates.forEach(([t, code]) => { const p = el('div', 'panel'); p.innerHTML = '<h3>' + esc(t) + '</h3><pre class="code">' + esc(code) + '</pre>'; tp.appendChild(p); }); V.appendChild(tp);
  const ck = el('div', 'panel'); ck.innerHTML = '<h3>Antes de entregar un script</h3><ul>' + P3.selfcheck.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>'; V.appendChild(ck);
  V.appendChild(el('h3', 'p3lvh', 'Trampas del test, bloque a bloque'));
  const tr = el('div', 'cheat'); P3.slots.forEach(s => { const p = el('div', 'panel'); p.style.setProperty('--c', UC['u' + s.t] || 'var(--accent)'); p.innerHTML = '<h3>' + s.id + ' · ' + esc(s.title) + ' <span class="chtag">' + PN(s.t) + '</span></h3><ul>' + s.traps.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>'; tr.appendChild(p); }); V.appendChild(tr);
  V.appendChild(el('h3', 'p3lvh', 'Resumen de P07, P08 y P09'));
  const rs = el('div', 'cheat'); rs.innerHTML = ['u7', 'u8', 'u9'].map(id => (unitOf(id) || {}).cheat || '').join(''); V.appendChild(rs);
}
function p3Ruta(V) {
  const n25 = P3.tests.filter(q => q.from !== 'nueva').length;
  const h = el('div', 'panel p3how');
  h.innerHTML = '<h3>Cómo se puntúa el test</h3><ul class="sdrules"><li><b>+1</b><span>cada acierto; las 10 cuestiones valen lo mismo.</span></li><li><b>−⅓</b><span>cada fallo: tres fallos quitan un acierto.</span></li><li><b>0</b><span>las que dejes en blanco.</span></li></ul>' +
    '<p class="small"><b>¿Contestar o dejar en blanco?</b> Con 4 opciones, contestar totalmente al azar vale 0 de media (¼ − ¾ · ⅓). Si puedes descartar una opción, contestar ya suma (+⅑ de media), y si descartas dos, +⅓. Deja en blanco sólo lo que no sabes ni por dónde empezar.</p>' +
    '<p class="small muted">El roadmap reúne ' + n25 + ' cuestiones oficiales y otras nuevas sobre P07, P08 y P09. Cada bloque equivale más o menos a una cuestión del examen, en este orden de estudio. P09 es nuevo en este parcial: casi no sale en las cuestiones oficiales, pero cuenta con una o dos.</p>';
  V.appendChild(h);
  const g = el('div', 'p3slots');
  P3.slots.forEach(s => {
    const qs = p3Tests(s.id), ofi = qs.filter(q => q.from !== 'nueva').length, ok = qs.filter(q => S.cards[q.id] && S.cards[q.id].ok).length;
    const c = el('article', 'p3slot'); c.style.setProperty('--c', UC['u' + s.t] || 'var(--accent)');
    c.innerHTML = '<div class="p3sh"><span class="p3n">' + s.id + '</span><div><h3>' + esc(s.title) + '</h3><span class="chtag">' + PN(s.t) + '</span> <span class="small muted">' + ofi + ' de ' + n25 + ' oficiales · ' + qs.length + ' cuestiones · ' + ok + ' acertadas</span></div></div>' +
      '<div class="track" role="img" aria-label="' + ok + ' de ' + qs.length + ' acertadas"><i style="width:' + Math.round(ok / qs.length * 100) + '%"></i></div>' +
      '<div class="p3cols"><div><p class="rslbl">Trampas que caen</p><ul>' + s.traps.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div><div><p class="rslbl">Tienes que dominar</p><ul>' + s.check.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div></div>';
    const row = el('div', 'row p3acts');
    const b = el('button', 'btn', 'Practicar las ' + qs.length); b.onclick = () => { SFX.tap(); exStart({ kind: 'p3slot', title: '3.er parcial · ' + s.id + ' · ' + s.title, pk: 'p3slot', live: true, ids: shuffle(qs.map(q => q.id)) }); }; row.appendChild(b);
    s.refs.forEach(r => { const l = LBYID[r]; if (l) { const lb = el('button', 'btn ghost', esc(l.unit.n + ' · ' + l.title)); lb.onclick = () => openLesson(l.id); row.appendChild(lb); } });
    c.appendChild(row); g.appendChild(c);
  });
  V.appendChild(g);
  const p = el('div', 'panel sdcta'); p.innerHTML = '<div><div class="eyebrow">$ test --parcial3</div><h3>Test de 10 al azar</h3><p class="small muted">Una cuestión de cada bloque del roadmap, como en el examen. Nota con −⅓ por fallo.</p></div>';
  const b = el('button', 'btn acc', 'Empezar'); b.onclick = () => { SFX.tap(); exStart({ kind: 'p3', title: '3.er parcial · test de 10', pk: 'p3', ids: p3Rand() }); }; p.appendChild(b); V.appendChild(p);
}
function p3TestV(V) {
  const f = el('div', 'filters rsf'); f.appendChild(el('span', 'sdlbl', 'Bloque'));
  [['all', 'Todos']].concat(P3.slots.map(s => [s.id, s.id])).forEach(([k, t]) => {
    const b = el('button', 'chip', t + ' <small>' + p3Tests(k).length + '</small>'); if (k !== 'all') b.title = P3.slots.find(s => s.id === k).title;
    b.setAttribute('aria-pressed', P3V.slot === k); b.onclick = () => { SFX.tap(); P3V.slot = k; p3Save(); renderP3(); }; f.appendChild(b); });
  const hb = el('button', 'chip', 'Tapar las soluciones'); hb.title = 'Intenta responder antes de ver cada solución'; hb.setAttribute('aria-pressed', !!RS.hide); hb.onclick = () => { SFX.tap(); RS.hide = !RS.hide; rsSave(); renderP3(); };
  f.appendChild(hb); V.appendChild(f);
  const list = p3Tests(P3V.slot), sl = P3.slots.find(s => s.id === P3V.slot);
  const p = el('div', 'panel sdcta'); p.innerHTML = '<div><h3>' + (sl ? esc(sl.id + ' · ' + sl.title) : 'Todas las cuestiones') + '</h3><p class="small muted">' + list.filter(q => q.from !== 'nueva').length + ' oficiales y ' + list.filter(q => q.from === 'nueva').length + ' nuevas, con la explicación de cada opción.</p></div>';
  const br = el('div', 'row'), b = el('button', 'btn acc', 'Hacerlas como examen'), b2 = el('button', 'btn ghost', 'Corrección inmediata');
  const cfg = live => ({ kind: live ? 'p3slot' : 'p3', title: '3.er parcial · ' + (sl ? sl.id + ' · ' + sl.title : 'cuestiones'), pk: live ? 'p3slot' : 'p3', live, ids: shuffle(list.map(q => q.id)) });
  b.onclick = () => { SFX.tap(); exStart(cfg(false)); }; b2.onclick = () => { SFX.tap(); exStart(cfg(true)); }; br.append(b, b2); p.appendChild(br); V.appendChild(p);
  const L = el('div', 'rslist'); list.forEach(q => { const c = rsCard(q); const hd = $('.sdrh', c); if (hd) hd.insertAdjacentHTML('beforeend', '<span class="small muted">' + p3Src(q) + ' · ' + q.r + '</span>'); L.appendChild(c); }); V.appendChild(L);
}
function p3Enun(s) {
  return s.enun.map(p => '<p>' + esc(p) + '</p>').join('') +
    (s.sint ? '<p class="rslbl">Sintaxis</p><pre class="code">' + esc(s.sint) + '</pre>' : '') +
    (s.ayuda.length ? '<p class="rslbl">Órdenes de ayuda</p><div class="tbl"><table>' + s.ayuda.map(a => '<tr><td><code>' + esc(a[0]) + '</code></td><td>' + esc(a[1] || '') + '</td></tr>').join('') + '</table></div>' : '') +
    '<p class="rslbl">Ejemplos de uso y salida esperada</p><pre class="code">' + esc(s.salida) + '</pre>';
}
function p3SolHTML(s) {
  return '<p class="rslbl">Resolución</p>' + s.sols.map(x => (s.sols.length > 1 ? '<p class="small"><b>' + esc(x.n) + '</b></p>' : '') + '<pre class="code">' + esc(x.code) + '</pre>').join('') +
    (s.alt ? '<div class="rsnote"><b>Sólo con lo visto en prácticas.</b> ' + esc(s.alt.note) + '</div><pre class="code">' + esc(s.alt.code) + '</pre>' : '') +
    (s.exp.length ? '<div class="exp">' + s.exp.map(p => '<p>' + esc(p) + '</p>').join('') + '</div>' : '') +
    (s.guion.items.length ? '<div class="rsnote"><b>No se ve en prácticas.</b><ul>' + s.guion.items.map(i => '<li><code>' + esc(i.c) + '</code>: ' + esc(i.why) + (i.given ? ' Aquí lo da el enunciado, así que se puede usar.' : '') + '</li>').join('') + '</ul></div>' : '');
}
function p3Card(s) {
  const d = el('details', 'p3sc'); d.id = 'p3-' + s.id; d.style.setProperty('--c', UC['u' + s.t] || 'var(--accent)'); if (P3V.open[s.id]) d.open = true;
  d.ontoggle = () => { if (d.open) P3V.open[s.id] = 1; else delete P3V.open[s.id]; p3Save(); };
  const gs = P3GS[s.guion.st] || P3GS.ok;
  d.innerHTML = '<summary><span class="p3lv" title="Nivel ' + s.lvl + ': ' + P3LV[s.lvl] + '" aria-label="Nivel ' + s.lvl + ' de 4">' + '●'.repeat(s.lvl) + '<i>' + '●'.repeat(4 - s.lvl) + '</i></span><code>' + esc(s.n) + '</code><span class="p3tt">' + esc(s.title) + '</span><span class="chtag">' + PN(s.t) + '</span><span class="small muted">' + esc(s.src) + (s.tag ? ' · ' + esc(s.tag) : '') + '</span></summary>';
  const b = el('div', 'p3body'); b.innerHTML = '<span class="p3g" style="--c:' + gs[1] + '">' + gs[0] + '</span>' + p3Enun(s);
  const sol = el('div', 'p3sol'); sol.innerHTML = p3SolHTML(s);
  if (P3V.sol[s.id]) b.appendChild(sol);
  else { const rb = el('button', 'btn ghost', 'Ver la resolución'); rb.onclick = () => { SFX.tap(); P3V.sol[s.id] = 1; p3Save(); rb.replaceWith(sol); }; b.appendChild(rb); }
  d.appendChild(b); return d;
}
function p3Scripts(V) {
  const mk = (lbl, opts, key) => { const f = el('div', 'filters'); f.appendChild(el('span', 'sdlbl', lbl));
    opts.forEach(([k, t, n]) => { const b = el('button', 'chip', t + (n != null ? ' <small>' + n + '</small>' : '')); b.setAttribute('aria-pressed', P3V[key] === k); b.onclick = () => { SFX.tap(); P3V[key] = k; p3Save(); renderP3(); }; f.appendChild(b); }); V.appendChild(f); };
  mk('Nivel', [[0, 'Todos', P3S.length]].concat([1, 2, 3, 4].map(l => [l, l + ' · ' + P3LV[l], P3S.filter(s => s.lvl === l).length])), 'lvl');
  if (!['all', 'of', 'nu'].includes(P3V.src)) P3V.src = 'all';
  mk('Origen', [['all', 'Todos'], ['of', 'Oficiales', P3S.filter(s => s.src === 'Oficial').length], ['nu', 'Nuevos', P3S.filter(s => s.src === 'Nuevo').length]], 'src');
  mk('Práctica', [[0, 'Todas'], [7, 'P07'], [8, 'P08'], [9, 'P09']], 't');
  const lg = el('p', 'small muted p3legend'); lg.innerHTML = 'Resueltos con lo que se ve en las prácticas. Cada script dice si usa <span class="p3g" style="--c:var(--ok)">sólo lo visto en prácticas</span>, <span class="p3g" style="--c:var(--info)">órdenes que da el enunciado</span> (como en el examen, que da «órdenes de ayuda») o <span class="p3g" style="--c:var(--warn)">algo que no se ve en prácticas</span>, explicado y, cuando se puede, con otra versión sólo con lo visto. Los niveles: 1 calentamiento, 2 medio, 3 difícil y 4 nivel de examen.';
  V.appendChild(lg);
  const list = P3S.filter(s => (!P3V.lvl || s.lvl === P3V.lvl) && (P3V.src === 'all' || s.src === (P3V.src === 'of' ? 'Oficial' : 'Nuevo')) && (!P3V.t || s.t === P3V.t));
  if (!list.length) { V.appendChild(el('p', 'muted', 'Ningún script cumple estos filtros.')); return; }
  [1, 2, 3, 4].forEach(l => { const xs = list.filter(s => s.lvl === l); if (!xs.length) return;
    V.appendChild(el('h3', 'p3lvh', 'Nivel ' + l + ' · ' + P3LV[l] + ' <small class="muted">' + xs.length + '</small>'));
    if (l === 4) V.appendChild(el('p', 'small muted', esc(P3LV4)));
    xs.forEach(s => V.appendChild(p3Card(s))); });
}
function p3Sims(V) {
  if (P3V.sim) return p3Sim(V, P3V.sim);
  const intro = el('div', 'panel'); intro.innerHTML = '<h3>Simulacros del 3.er parcial</h3><p class="small muted">Cada simulacro es un examen completo: 10 cuestiones tipo test (una por bloque del roadmap, con −⅓ por fallo) y 2 scripts de nivel de examen, uno de 2,5 puntos y otro de 3, con la resolución para corregirte. Escribe tu solución antes de mirarla.</p>';
  V.appendChild(intro);
  const g = el('div', 'p3sims');
  P3.sims.forEach(m => { const sc = m.sc.map(p3Sc), best = p3Best('p3-' + m.n); const c = el('button', 'p3simc');
    c.innerHTML = '<span class="eyebrow">simulacro ' + m.n + '</span><b>' + sc.map(x => esc(x.n)).join(' + ') + '</b><span class="small muted">10 cuestiones · 2 scripts' + (best != null ? ' · mejor test ' + fmt2(best) : '') + '</span>';
    c.onclick = () => { SFX.tap(); P3V.sim = m.n; p3Save(); vt(renderP3); window.scrollTo({ top: 0 }); }; g.appendChild(c); });
  const r = el('button', 'p3simc'); r.innerHTML = '<span class="eyebrow">simulacro aleatorio</span><b>Uno nuevo cada vez</b><span class="small muted">10 cuestiones al azar (una por bloque) · ' + (P3S.some(s => s.lvl === 4) ? 'un script de nivel 3 y otro de nivel 4' : 'dos scripts de nivel 3 (difícil)') + '</span>';
  r.onclick = () => { SFX.tap(); const a = shuffle(P3S.filter(s => s.lvl === 3))[0], b = shuffle(P3S.filter(s => s.id !== a.id && s.lvl === (P3S.some(x => x.lvl === 4) ? 4 : 3)))[0]; P3V.rnd = { qs: p3Rand(), sc: [a.id, b.id] }; P3V.sim = -1; p3Save(); vt(renderP3); window.scrollTo({ top: 0 }); };
  g.appendChild(r); V.appendChild(g);
}
function p3Sim(V, n) {
  const m = n > 0 ? P3.sims.find(x => x.n === n) : P3V.rnd;
  if (!m || !m.sc.every(p3Sc)) { P3V.sim = 0; p3Save(); return p3Sims(V); }
  const qs = n > 0 ? p3SimQs(n - 1) : m.qs.filter(id => Q[id]), pk = 'p3-' + (n > 0 ? n : 'r'), name = n > 0 ? 'Simulacro ' + n : 'Simulacro aleatorio';
  const back = el('button', 'btn ghost', '← Todos los simulacros'); back.onclick = () => { SFX.tap(); P3V.sim = 0; p3Save(); vt(renderP3); }; V.appendChild(back);
  const best = p3Best(pk); const t = el('div', 'panel sdcta p3ex');
  t.innerHTML = '<div><div class="eyebrow">parte 1 · tipo test</div><h3>' + name + ' · 10 cuestiones</h3><p class="small muted">Una por bloque del roadmap (' + P3.slots.map(s => s.id).join(' · ') + '). Cada fallo resta ⅓.' + (best != null ? ' Tu mejor nota aquí: ' + fmt2(best) + '.' : '') + '</p></div>';
  const b = el('button', 'btn acc', 'Empezar el test'); b.onclick = () => { SFX.tap(); exStart({ kind: 'p3sim', title: name + ' · 3.er parcial', pk, sc: '10 cuestiones', ids: qs.slice() }); }; t.appendChild(b); V.appendChild(t);
  m.sc.forEach((id, i) => {
    const s = p3Sc(id), key = pk + ':' + id; const c = el('div', 'panel p3ex'); c.style.setProperty('--c', UC['u' + s.t] || 'var(--accent)');
    c.innerHTML = '<div class="eyebrow">parte ' + (i + 2) + ' · script ' + (i + 1) + ' · ' + (s.lvl >= 4 ? '3 puntos' : '2,5 puntos') + '</div><h3><code>' + esc(s.n) + '</code> · ' + esc(s.title) + '</h3>' + p3Enun(s);
    const ta = el('textarea', 'inp p3ta'); ta.value = P3V.draft[key] || '#!/bin/bash' + NL; ta.spellcheck = false; ta.rows = 14; ta.setAttribute('aria-label', 'Tu solución de ' + s.n);
    ta.oninput = () => { P3V.draft[key] = ta.value; p3Save(); }; c.appendChild(ta);
    const chk = el('div', 'p3self'); chk.innerHTML = '<p class="rslbl">Antes de mirar la resolución, revisa</p>' + P3.selfcheck.map(x => '<label><input type="checkbox"> ' + esc(x) + '</label>').join(''); c.appendChild(chk);
    const sol = el('div', 'p3sol'); sol.innerHTML = p3SolHTML(s);
    const rb = el('button', 'btn ghost', 'Ver la resolución'); rb.onclick = () => { SFX.tap(); rb.replaceWith(sol); }; c.appendChild(rb);
    V.appendChild(c);
  });
}

/* ================= 4.º PARCIAL (P10 · P11, con arrastre de P07–P09) =================
   Roadmap del tipo test (10 bloques), cuestiones (oficiales + nuevas), scripts resueltos por nivel y simulacros (10 cuestiones + 2 scripts).
   P4V = { tab, slot, lvl, src, t, sim (0 lista, n fijo, -1 aleatorio), rnd: {qs, sc}, open: {id: 1}, sol: {id: 1}, draft: {clave: texto} } */
const P4V = { tab: 'ruta', slot: 'all', lvl: 0, src: 'all', t: 0, sim: 0, rnd: null, open: {}, sol: {}, draft: {} };
const p4Save = persist('-p4', P4V);
const p4Tests = r => P4.tests.filter(q => r === 'all' || q.r === r);
const p4Sc = id => P4S.find(s => s.id === id);
const p4Src = q => { if (q.from === 'of') { const x = q.fr && p4Sc(q.fr); return 'Oficial' + (x ? ' · ' + x.n : ''); } return 'Nueva · ' + PN(q.t); };
const p4Cnt = L => ({ o: L.filter(q => q.from === 'of').length, n: L.filter(q => q.from !== 'of').length });
function p4SimQs(i) { return P4.slots.map((s, k) => { const L = p4Tests(s.id); return L[(i + k) % L.length].id; }); }
function p4Rand() { return P4.slots.map(s => shuffle(p4Tests(s.id))[0].id); }
function p4Best(pk) { const ex = S.exams.filter(e => e.pk === pk); return ex.length ? Math.max.apply(null, ex.map(e => e.pen)) : null; }
function p4Go(tab, extra) { P4V.tab = tab; Object.assign(P4V, extra || {}); p4Save(); go('parcial4'); }
function p4Open(id) { P4V.lvl = 0; P4V.src = 'all'; P4V.t = 0; P4V.open[id] = 1; p4Go('scripts'); setTimeout(() => { const a = document.getElementById('p4-' + id); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); }
function p4CTA() {
  const p = el('div', 'panel sdcta'); p.innerHTML = '<div><div class="eyebrow">$ cat parcial4.txt</div><h3>4.º parcial · P10 y P11</h3><p class="small muted">Viernes 4 de diciembre. Con arrastre de P07–P09. Roadmap del test, ' + P4.tests.length + ' cuestiones, ' + P4S.length + ' scripts resueltos por nivel y ' + P4.sims.length + ' simulacros con 10 cuestiones y 2 scripts, y un resumen rápido de todo el temario para imprimir.</p></div>';
  const b = el('button', 'btn', 'Abrir'); b.onclick = () => { SFX.tap(); go('parcial4'); }; p.appendChild(b); return p;
}
function p4Nav(V) {
  const f = el('div', 'filters p3nav');
  [['sum', 'Resumen rápido'], ['ruta', 'Roadmap del test'], ['test', 'Cuestiones <small>' + P4.tests.length + '</small>'], ['scripts', 'Scripts resueltos <small>' + P4S.length + '</small>'], ['sims', 'Simulacros <small>' + P4.sims.length + '</small>'], ['cheat', 'Chuleta']].forEach(([k, t]) => {
    const b = el('button', 'chip', t); b.setAttribute('aria-pressed', P4V.tab === k);
    b.onclick = () => { SFX.tap(); P4V.tab = k; P4V.sim = 0; p4Save(); vt(renderP4); window.scrollTo({ top: 0 }); }; f.appendChild(b); });
  V.appendChild(f);
}
function renderP4() {
  const V = $('#v-parcial4');
  V.innerHTML = '<div><div class="eyebrow">$ cat parcial4.txt</div><h2 class="title">4.º parcial · P10 y P11</h2><p class="lead">Viernes 4 de diciembre. Diez cuestiones tipo test (cada fallo resta ⅓ de acierto) y dos scripts largos. Entran los temas 7 a 11: sobre todo aritmética con $(( )) y (( )), bucles while y until, indirección, lectura de archivos con while read y cut (P10), y expansiones de cadenas y printf (P11), pero arrastrando variables, test, for, vectores e IFS de P07–P09.</p></div>';
  p4Nav(V); document.body.classList.remove('p4print');
  (({ sum: p4Sum, ruta: p4Ruta, test: p4TestV, scripts: p4Scripts, sims: p4Sims, cheat: p4Cheat })[P4V.tab] || p4Ruta)(V);
}
// resumen rápido del 4.º parcial: una página por temas (P07–P11) con sintaxis, qué hace, ejemplo, salida comprobada y trampa
const p4Md = t => esc(t || '').replace(/`([^`]+)`/g, '<code>$1</code>');
// imprime sólo el resumen: la clase p4print oculta en la impresión la cabecera de la vista y las pestañas
function p4Print() {
  const b = document.body; b.classList.add('p4print');
  const off = () => { b.classList.remove('p4print'); window.removeEventListener('afterprint', off); };
  window.addEventListener('afterprint', off); window.print();
}
function p4Sum(V) {
  const S4 = P4.summary, W = el('div', 'p4sum'), rows = [].concat(...S4.sec.map(s => s.rows || [])), recs = [].concat(...S4.sec.map(s => s.recipes || []));
  const nOk = rows.filter(r => r.v).length + recs.filter(r => r.v).length;
  const top = el('div', 'row p3acts p3noprint');
  top.appendChild(el('p', 'small muted', 'Todo lo que entra, por temas y en una página. Las plantillas para los scripts y las trampas de cada bloque del test siguen en la pestaña Chuleta.'));
  const pb = el('button', 'btn', 'Imprimir o guardar en PDF'); pb.onclick = () => { SFX.tap(); p4Print(); }; top.appendChild(pb);
  const cb = el('button', 'btn ghost', 'Ver la Chuleta'); cb.onclick = () => { SFX.tap(); P4V.tab = 'cheat'; p4Save(); renderP4(); window.scrollTo({ top: 0 }); }; top.appendChild(cb);
  W.appendChild(top);
  const hd = el('div', 'panel p4sumhd');
  hd.innerHTML = '<div class="eyebrow">$ cat resumen-parcial4.txt</div><h3>Resumen rápido del 4.º parcial · temas 7 a 11</h3><p class="small">' + p4Md(S4.intro) + '</p><p class="small muted">' + S4.sec.length + ' temas · ' + rows.length + ' filas · ' + recs.length + ' recetas de examen · ' + nOk + ' salidas comprobadas en bash y en el simulador.</p>';
  const idx = el('div', 'p4sumidx p3noprint');
  S4.sec.forEach((s, i) => { const b = el('button', 'chip', (i + 1) + '. ' + esc(s.title)); b.onclick = () => { SFX.tap(); const a = document.getElementById('p4s-' + s.id); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; idx.appendChild(b); });
  hd.appendChild(idx); W.appendChild(hd);
  const pre = (t, c) => '<pre class="p4pre' + (c ? ' ' + c : '') + '">' + esc(t) + '</pre>';
  const okTag = v => v ? '<span class="p4ok" title="Salida comprobada con bash 5.2 y con el simulador">✓ ' + (v === 'err' ? 'error comprobado' : 'comprobada') + '</span>' : '';
  const files = f => (f || []).map(([n, d]) => '<div class="p4f"><b>' + esc(n) + '</b>' + pre(d) + '</div>').join('');
  S4.sec.forEach((s, i) => {
    const p = el('section', 'panel p4ss'); p.id = 'p4s-' + s.id; p.style.setProperty('--c', UC['u' + s.ch[0]] || 'var(--accent)');
    let h = '<h3><span class="p4sn">' + (i + 1) + '</span>' + esc(s.title) + '</h3>' + (s.lead ? '<p class="small">' + p4Md(s.lead) + '</p>' : '');
    if (s.rows) h += '<div class="tbl p4tbl"><table><thead><tr><th>Sintaxis</th><th>Qué hace</th><th>Ejemplo</th><th>Salida</th><th>Trampa</th></tr></thead><tbody>' + s.rows.map(r =>
      '<tr><td><code class="p4c">' + esc(r.s) + '</code>' + (r.e ? '<span class="p4x">no se ve en prácticas</span>' : '') + '</td><td>' + p4Md(r.d) + '</td><td>' + pre(r.x) + files(r.f) + '</td><td>' +
      (r.o != null ? pre(r.o === '' ? '(no escribe nada)' : r.o, r.v === 'err' ? 'p4out p4err' : 'p4out') + okTag(r.v) : '<span class="small muted">Sin salida comprobada: ' + esc(r.nv || '') + '</span>') + '</td><td>' + p4Md(r.t) + '</td></tr>').join('') + '</tbody></table></div>';
    if (s.recipes) h += '<div class="p4recs">' + s.recipes.map(r => '<div class="p4rec"><h4>' + esc(r.t) + '</h4><p class="small">' + p4Md(r.d) + '</p>' + (r.f ? '<p class="rslbl">Datos</p>' + files(r.f) : '') + '<p class="rslbl">' + esc(r.name) + '</p><pre class="code">' + esc(r.code) + '</pre><p class="rslbl">Salida</p>' + pre(r.o, 'p4out') + okTag(r.v) + '</div>').join('') + '</div>';
    if (s.items) h += '<ol class="p4errs">' + s.items.map(t => '<li>' + p4Md(t) + '</li>').join('') + '</ol>';
    p.innerHTML = h;
    const row = el('div', 'row p3acts p3noprint');
    s.refs.forEach(r => { const l = LBYID[r]; if (l) { const lb = el('button', 'btn ghost', esc(l.unit.n + ' · ' + l.title)); lb.onclick = () => openLesson(l.id); row.appendChild(lb); } });
    const ob = el('button', 'btn ghost', 'Órdenes de ' + PN(s.ch[0]) + ' en la Chuleta'); ob.onclick = () => { SFX.tap(); CH.mode = 'cmd'; CH.t = s.ch[0]; CH.l = s.ch[1]; chSave(); go('chuleta'); }; row.appendChild(ob);
    p.appendChild(row); W.appendChild(p);
  });
  V.appendChild(W);
}
// chuleta del 4.º parcial: plantillas para los scripts, trampas del test y los resúmenes de P07, P08 y P09
function p4Cheat(V) {
  const top = el('div', 'row p3acts p3noprint');
  top.appendChild(el('p', 'small muted', 'Todo el 4.º parcial en una página: plantillas para los dos scripts, las trampas del test por bloque y el resumen de P10 y P11 (y de P07–P09, que también entran). Las órdenes con todas sus opciones están en la pestaña Chuleta (filtra por P10 o P11).'));
  const pb = el('button', 'btn ghost', 'Imprimir o guardar en PDF'); pb.onclick = () => { SFX.tap(); window.print(); }; top.appendChild(pb);
  const cb = el('button', 'btn ghost', 'Órdenes de P10 y P11'); cb.onclick = () => { SFX.tap(); CH.mode = 'cmd'; CH.t = 11; CH.l = ''; chSave(); go('chuleta'); }; top.appendChild(cb);
  V.appendChild(top);
  V.appendChild(el('h3', 'p3lvh', 'Plantillas para los scripts'));
  const tp = el('div', 'cheat p3tpl'); P4.templates.forEach(([t, code]) => { const p = el('div', 'panel'); p.innerHTML = '<h3>' + esc(t) + '</h3><pre class="code">' + esc(code) + '</pre>'; tp.appendChild(p); }); V.appendChild(tp);
  const ck = el('div', 'panel'); ck.innerHTML = '<h3>Antes de entregar un script</h3><ul>' + P4.selfcheck.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>'; V.appendChild(ck);
  V.appendChild(el('h3', 'p3lvh', 'Trampas del test, bloque a bloque'));
  const tr = el('div', 'cheat'); P4.slots.forEach(s => { const p = el('div', 'panel'); p.style.setProperty('--c', UC['u' + s.t] || 'var(--accent)'); p.innerHTML = '<h3>' + s.id + ' · ' + esc(s.title) + ' <span class="chtag">' + PN(s.t) + '</span></h3><ul>' + s.traps.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>'; tr.appendChild(p); }); V.appendChild(tr);
  V.appendChild(el('h3', 'p3lvh', 'Resumen de P10 y P11 (y de P07–P09)'));
  const rs = el('div', 'cheat'); rs.innerHTML = ['u10', 'u11', 'u7', 'u8', 'u9'].map(id => (unitOf(id) || {}).cheat || '').join(''); V.appendChild(rs);
}
function p4Ruta(V) {
  const K = p4Cnt(P4.tests);
  const h = el('div', 'panel p3how');
  h.innerHTML = '<h3>Cómo se puntúa el test</h3><ul class="sdrules"><li><b>+1</b><span>cada acierto; las 10 cuestiones valen lo mismo.</span></li><li><b>−⅓</b><span>cada fallo: tres fallos quitan un acierto.</span></li><li><b>0</b><span>las que dejes en blanco.</span></li></ul>' +
    '<p class="small"><b>¿Contestar o dejar en blanco?</b> Con 4 opciones, contestar totalmente al azar vale 0 de media (¼ − ¾ · ⅓). Si puedes descartar una opción, contestar ya suma (+⅑ de media), y si descartas dos, +⅓. Deja en blanco sólo lo que no sabes ni por dónde empezar.</p>' +
    '<p class="small muted">El roadmap reúne ' + K.o + ' cuestiones oficiales (qué escribe un trozo, qué línea falta, qué falla en una versión mal hecha, sobre los scripts que están en Scripts resueltos) y ' + K.n + ' nuevas sobre P10 y P11 y lo que arrastras de P07–P09. Cada bloque equivale más o menos a una cuestión del examen, en este orden de estudio: ocho bloques de P10 y P11 y dos de arrastre.</p>';
  V.appendChild(h);
  const g = el('div', 'p3slots');
  P4.slots.forEach(s => {
    const qs = p4Tests(s.id), k = p4Cnt(qs), ok = qs.filter(q => S.cards[q.id] && S.cards[q.id].ok).length;
    const c = el('article', 'p3slot'); c.style.setProperty('--c', UC['u' + s.t] || 'var(--accent)');
    c.innerHTML = '<div class="p3sh"><span class="p3n">' + s.id + '</span><div><h3>' + esc(s.title) + '</h3><span class="chtag">' + PN(s.t) + '</span> <span class="small muted">' + qs.length + ' cuestiones (' + k.o + ' oficiales) · ' + ok + ' acertadas</span></div></div>' +
      '<div class="track" role="img" aria-label="' + ok + ' de ' + qs.length + ' acertadas"><i style="width:' + Math.round(ok / qs.length * 100) + '%"></i></div>' +
      '<div class="p3cols"><div><p class="rslbl">Trampas que caen</p><ul>' + s.traps.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div><div><p class="rslbl">Tienes que dominar</p><ul>' + s.check.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div></div>';
    const row = el('div', 'row p3acts');
    const b = el('button', 'btn', 'Practicar las ' + qs.length); b.onclick = () => { SFX.tap(); exStart({ kind: 'p4slot', title: '4.º parcial · ' + s.id + ' · ' + s.title, pk: 'p4slot', live: true, ids: shuffle(qs.map(q => q.id)) }); }; row.appendChild(b);
    s.refs.forEach(r => { const l = LBYID[r]; if (l) { const lb = el('button', 'btn ghost', esc(l.unit.n + ' · ' + l.title)); lb.onclick = () => openLesson(l.id); row.appendChild(lb); } });
    c.appendChild(row); g.appendChild(c);
  });
  V.appendChild(g);
  const p = el('div', 'panel sdcta'); p.innerHTML = '<div><div class="eyebrow">$ test --parcial4</div><h3>Test de 10 al azar</h3><p class="small muted">Una cuestión de cada bloque del roadmap, como en el examen. Nota con −⅓ por fallo.</p></div>';
  const b = el('button', 'btn acc', 'Empezar'); b.onclick = () => { SFX.tap(); exStart({ kind: 'p4', title: '4.º parcial · test de 10', pk: 'p4', ids: p4Rand() }); }; p.appendChild(b); V.appendChild(p);
}
function p4TestV(V) {
  const f = el('div', 'filters rsf'); f.appendChild(el('span', 'sdlbl', 'Bloque'));
  [['all', 'Todos']].concat(P4.slots.map(s => [s.id, s.id])).forEach(([k, t]) => {
    const b = el('button', 'chip', t + ' <small>' + p4Tests(k).length + '</small>'); if (k !== 'all') b.title = P4.slots.find(s => s.id === k).title;
    b.setAttribute('aria-pressed', P4V.slot === k); b.onclick = () => { SFX.tap(); P4V.slot = k; p4Save(); renderP4(); }; f.appendChild(b); });
  const hb = el('button', 'chip', 'Tapar las soluciones'); hb.title = 'Intenta responder antes de ver cada solución'; hb.setAttribute('aria-pressed', !!RS.hide); hb.onclick = () => { SFX.tap(); RS.hide = !RS.hide; rsSave(); renderP4(); };
  f.appendChild(hb); V.appendChild(f);
  const list = p4Tests(P4V.slot), sl = P4.slots.find(s => s.id === P4V.slot);
  const p = el('div', 'panel sdcta'); p.innerHTML = '<div><h3>' + (sl ? esc(sl.id + ' · ' + sl.title) : 'Todas las cuestiones') + '</h3><p class="small muted">' + list.length + ' cuestiones: ' + p4Cnt(list).o + ' oficiales y ' + p4Cnt(list).n + ' nuevas sobre P10 y P11 y el arrastre de P07–P09, con la explicación de cada opción.</p></div>';
  const br = el('div', 'row'), b = el('button', 'btn acc', 'Hacerlas como examen'), b2 = el('button', 'btn ghost', 'Corrección inmediata');
  const cfg = live => ({ kind: live ? 'p4slot' : 'p4', title: '4.º parcial · ' + (sl ? sl.id + ' · ' + sl.title : 'cuestiones'), pk: live ? 'p4slot' : 'p4', live, ids: shuffle(list.map(q => q.id)) });
  b.onclick = () => { SFX.tap(); exStart(cfg(false)); }; b2.onclick = () => { SFX.tap(); exStart(cfg(true)); }; br.append(b, b2); p.appendChild(br); V.appendChild(p);
  const L = el('div', 'rslist'); list.forEach(q => { const c = rsCard(q); const hd = $('.sdrh', c); if (hd) hd.insertAdjacentHTML('beforeend', '<span class="small muted">' + p4Src(q) + ' · ' + q.r + '</span>'); L.appendChild(c); }); V.appendChild(L);
}
function p4Enun(s) {
  return s.enun.map(p => '<p>' + esc(p) + '</p>').join('') +
    (s.sint ? '<p class="rslbl">Sintaxis</p><pre class="code">' + esc(s.sint) + '</pre>' : '') +
    (s.ayuda.length ? '<p class="rslbl">Órdenes de ayuda</p><div class="tbl"><table>' + s.ayuda.map(a => '<tr><td><code>' + esc(a[0]) + '</code></td><td>' + esc(a[1] || '') + '</td></tr>').join('') + '</table></div>' : '') +
    '<p class="rslbl">' + (s.lvl === 4 ? 'Mensajes de salida posibles' : 'Ejemplos de uso y salida esperada') + '</p>' + (s.rec ? '<div class="rsnote"><b>Salida reconstruida.</b> ' + esc(s.rec) + '</div>' : '') + '<pre class="code">' + esc(s.salida) + '</pre>';
}
function p4SolHTML(s) {
  return '<p class="rslbl">Resolución</p>' + s.sols.map(x => (s.sols.length > 1 || x.lb ? '<p class="small"><b>' + esc(x.n) + '</b>' + (x.lb ? ' · ' + esc(x.lb) : '') + '</p>' : '') + '<pre class="code">' + esc(x.code) + '</pre>').join('') +
    (s.alt ? '<div class="rsnote"><b>Sólo con lo visto en prácticas.</b> ' + esc(s.alt.note) + '</div><pre class="code">' + esc(s.alt.code) + '</pre>' : '') +
    (s.exp.length ? '<div class="exp">' + s.exp.map(p => /^Conceptos clave y dudas típicas/.test(p) ? '<p class="rslbl">' + esc(p.replace(/\.$/, '')) + '</p>' : '<p>' + esc(p) + '</p>').join('') + '</div>' : '') +
    (s.guion.items.length ? '<div class="rsnote"><b>No se ve en prácticas.</b><ul>' + s.guion.items.map(i => '<li><code>' + esc(i.c) + '</code>: ' + esc(i.why) + (i.given ? ' Aquí lo da el enunciado, así que se puede usar.' : '') + '</li>').join('') + '</ul></div>' : '');
}
function p4Card(s) {
  const d = el('details', 'p3sc'); d.id = 'p4-' + s.id; d.style.setProperty('--c', UC['u' + s.t] || 'var(--accent)'); if (P4V.open[s.id]) d.open = true;
  d.ontoggle = () => { if (d.open) P4V.open[s.id] = 1; else delete P4V.open[s.id]; p4Save(); };
  const gs = P3GS[s.guion.st] || P3GS.ok;
  d.innerHTML = '<summary><span class="p3lv" title="Nivel ' + s.lvl + ': ' + P3LV[s.lvl] + '" aria-label="Nivel ' + s.lvl + ' de 4">' + '●'.repeat(s.lvl) + '<i>' + '●'.repeat(4 - s.lvl) + '</i></span><code>' + esc(s.n) + '</code><span class="p3tt">' + esc(s.title) + '</span><span class="chtag">' + PN(s.t) + '</span><span class="small muted">' + esc(s.src) + (s.tag ? ' · ' + esc(s.tag) : '') + '</span></summary>';
  const b = el('div', 'p3body'); b.innerHTML = '<span class="p3g" style="--c:' + gs[1] + '">' + gs[0] + '</span>' + p4Enun(s);
  const sol = el('div', 'p3sol'); sol.innerHTML = p4SolHTML(s);
  if (P4V.sol[s.id]) b.appendChild(sol);
  else { const rb = el('button', 'btn ghost', 'Ver la resolución'); rb.onclick = () => { SFX.tap(); P4V.sol[s.id] = 1; p4Save(); rb.replaceWith(sol); }; b.appendChild(rb); }
  d.appendChild(b); return d;
}
function p4Scripts(V) {
  const mk = (lbl, opts, key) => { const f = el('div', 'filters'); f.appendChild(el('span', 'sdlbl', lbl));
    opts.forEach(([k, t, n]) => { const b = el('button', 'chip', t + (n != null ? ' <small>' + n + '</small>' : '')); b.setAttribute('aria-pressed', P4V[key] === k); b.onclick = () => { SFX.tap(); P4V[key] = k; p4Save(); renderP4(); }; f.appendChild(b); }); V.appendChild(f); };
  mk('Nivel', [[0, 'Todos', P4S.length]].concat([1, 2, 3, 4].map(l => [l, l + ' · ' + P3LV[l], P4S.filter(s => s.lvl === l).length])), 'lvl');
  if (!['all', 'of', 'nu'].includes(P4V.src)) P4V.src = 'all';
  mk('Origen', [['all', 'Todos'], ['of', 'Oficiales', P4S.filter(s => s.src === 'Oficial').length], ['nu', 'Nuevos', P4S.filter(s => s.src === 'Nuevo').length]], 'src');
  mk('Práctica', [[0, 'Todas'], [10, 'P10'], [11, 'P11']].concat([7, 8, 9].filter(t => P4S.some(s => s.t === t)).map(t => [t, PN(t)])), 't');
  const lg = el('p', 'small muted p3legend'); lg.innerHTML = 'Resueltos con lo que se ve en las prácticas. Cada script dice si usa <span class="p3g" style="--c:var(--ok)">sólo lo visto en prácticas</span>, <span class="p3g" style="--c:var(--info)">órdenes que da el enunciado</span> (como en el examen, que da «órdenes de ayuda») o <span class="p3g" style="--c:var(--warn)">algo que no se ve en prácticas</span>, explicado y, cuando se puede, con otra versión sólo con lo visto. Los niveles: 1 calentamiento, 2 medio, 3 difícil y 4 nivel de examen.';
  V.appendChild(lg);
  const list = P4S.filter(s => (!P4V.lvl || s.lvl === P4V.lvl) && (P4V.src === 'all' || s.src === (P4V.src === 'of' ? 'Oficial' : 'Nuevo')) && (!P4V.t || s.t === P4V.t));
  if (!list.length) { V.appendChild(el('p', 'muted', 'Ningún script cumple estos filtros.')); return; }
  [1, 2, 3, 4].forEach(l => { const xs = list.filter(s => s.lvl === l); if (!xs.length) return;
    V.appendChild(el('h3', 'p3lvh', 'Nivel ' + l + ' · ' + P3LV[l] + ' <small class="muted">' + xs.length + '</small>'));
    if (l === 4) V.appendChild(el('p', 'small muted', esc(P3LV4)));
    xs.forEach(s => V.appendChild(p4Card(s))); });
}
function p4Sims(V) {
  if (P4V.sim) return p4Sim(V, P4V.sim);
  const intro = el('div', 'panel'); intro.innerHTML = '<h3>Simulacros del 4.º parcial</h3><p class="small muted">Cada simulacro es un examen completo: 10 cuestiones tipo test (una por bloque del roadmap, con −⅓ por fallo) y 2 scripts del nivel de examen (como los enunciados que puntúan 60 de 100: validaciones, bucles, análisis de cadenas, contadores y ficheros de salida), con la resolución para corregirte. Escribe tu solución antes de mirarla.</p>';
  V.appendChild(intro);
  const g = el('div', 'p3sims');
  P4.sims.forEach(m => { const sc = m.sc.map(p4Sc), best = p4Best('p4-' + m.n); const c = el('button', 'p3simc');
    c.innerHTML = '<span class="eyebrow">simulacro ' + m.n + '</span><b>' + sc.map(x => esc(x.n)).join(' + ') + '</b><span class="small muted">10 cuestiones · 2 scripts' + (best != null ? ' · mejor test ' + fmt2(best) : '') + '</span>';
    c.onclick = () => { SFX.tap(); P4V.sim = m.n; p4Save(); vt(renderP4); window.scrollTo({ top: 0 }); }; g.appendChild(c); });
  const r = el('button', 'p3simc'); r.innerHTML = '<span class="eyebrow">simulacro aleatorio</span><b>Uno nuevo cada vez</b><span class="small muted">10 cuestiones al azar (una por bloque) · dos scripts del nivel de examen</span>';
  r.onclick = () => { SFX.tap(); const L4 = shuffle(P4S.filter(s => s.lvl === 4)), a = L4[0], b = L4[1]; P4V.rnd = { qs: p4Rand(), sc: [a.id, b.id] }; P4V.sim = -1; p4Save(); vt(renderP4); window.scrollTo({ top: 0 }); };
  g.appendChild(r); V.appendChild(g);
}
function p4Sim(V, n) {
  const m = n > 0 ? P4.sims.find(x => x.n === n) : P4V.rnd;
  if (!m || !m.sc.every(p4Sc)) { P4V.sim = 0; p4Save(); return p4Sims(V); }
  const qs = n > 0 ? p4SimQs(n - 1) : m.qs.filter(id => Q[id]), pk = 'p4-' + (n > 0 ? n : 'r'), name = n > 0 ? 'Simulacro ' + n : 'Simulacro aleatorio';
  const back = el('button', 'btn ghost', '← Todos los simulacros'); back.onclick = () => { SFX.tap(); P4V.sim = 0; p4Save(); vt(renderP4); }; V.appendChild(back);
  const best = p4Best(pk); const t = el('div', 'panel sdcta p3ex');
  t.innerHTML = '<div><div class="eyebrow">parte 1 · tipo test</div><h3>' + name + ' · 10 cuestiones</h3><p class="small muted">Una por bloque del roadmap (' + P4.slots.map(s => s.id).join(' · ') + '). Cada fallo resta ⅓.' + (best != null ? ' Tu mejor nota aquí: ' + fmt2(best) + '.' : '') + '</p></div>';
  const b = el('button', 'btn acc', 'Empezar el test'); b.onclick = () => { SFX.tap(); exStart({ kind: 'p4sim', title: name + ' · 4.º parcial', pk, sc: '10 cuestiones', ids: qs.slice() }); }; t.appendChild(b); V.appendChild(t);
  m.sc.forEach((id, i) => {
    const s = p4Sc(id), key = pk + ':' + id; const c = el('div', 'panel p3ex'); c.style.setProperty('--c', UC['u' + s.t] || 'var(--accent)');
    c.innerHTML = '<div class="eyebrow">parte ' + (i + 2) + ' · script ' + (i + 1) + ' · ' + (s.lvl >= 4 ? '3 puntos' : '2,5 puntos') + '</div><h3><code>' + esc(s.n) + '</code> · ' + esc(s.title) + '</h3>' + p4Enun(s);
    const ta = el('textarea', 'inp p3ta'); ta.value = P4V.draft[key] || '#!/bin/bash' + NL; ta.spellcheck = false; ta.rows = 14; ta.setAttribute('aria-label', 'Tu solución de ' + s.n);
    ta.oninput = () => { P4V.draft[key] = ta.value; p4Save(); }; c.appendChild(ta);
    const chk = el('div', 'p3self'); chk.innerHTML = '<p class="rslbl">Antes de mirar la resolución, revisa</p>' + P4.selfcheck.map(x => '<label><input type="checkbox"> ' + esc(x) + '</label>').join(''); c.appendChild(chk);
    const sol = el('div', 'p3sol'); sol.innerHTML = p4SolHTML(s);
    const rb = el('button', 'btn ghost', 'Ver la resolución'); rb.onclick = () => { SFX.tap(); rb.replaceWith(sol); }; c.appendChild(rb);
    V.appendChild(c);
  });
}

/* ================= ALCANCE: PARCIALES Y PRÁCTICAS =================
   Un único selector para todo lo que se filtra por temas (examen tipo test, examen práctico, simulacro definitivo y bancos de preguntas).
   Los parciales y las prácticas se combinan: un parcial añade o quita sus tres prácticas y cada práctica se marca suelta. */
const SDP = { all: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], p1: [2, 3, 4], p2: [1, 5, 6], p3: [7, 8, 9], p4: [7, 8, 9, 10, 11] };
const PARC = [['p1', '1.er parcial'], ['p2', '2.º parcial'], ['p3', '3.er parcial'], ['p4', '4.º parcial']];
const qT = q => q.t || +String(q.unit || 'u0').slice(1);
function scopeLabel(ts) {
  ts = (ts || SDP.all).slice().sort((a, b) => a - b); const k = ts.join();
  if (k === SDP.all.join()) return 'Completo (P01–P11)';
  const p = PARC.find(([id]) => SDP[id].slice().sort().join() === k); if (p) return p[1] + ' (' + SDP[p[0]].map(t => '' + PN(t)).join(' · ') + ')';
  return ts.map(t => '' + PN(t)).join(' · ');
}
function scopePicker(sel, onChange, count) {
  sel = sel.slice(); const box = el('div', 'scope'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Parciales y prácticas');
  const rowP = el('div', 'filters'), rowT = el('div', 'filters'); rowP.id = 'sdPar'; rowT.id = 'sdTem';
  rowP.appendChild(el('span', 'sdlbl', 'Parcial')); rowT.appendChild(el('span', 'sdlbl', 'Prácticas'));
  const has = ts => ts.every(t => sel.includes(t));
  const chip = (row, html, title, fn) => { const c = el('button', 'chip', html); c.title = title; c.onclick = () => { SFX.tap(); fn(); sel.sort((a, b) => a - b); draw(); onChange(sel.slice()); }; row.appendChild(c); return c; };
  const all = chip(rowP, 'Todo<small>P01–P11</small>', 'Las once prácticas', () => { sel = has(SDP.all) ? [] : SDP.all.slice(); });
  // con todo marcado, pulsar un parcial o una práctica deja sólo eso; después cada pulsación lo añade o lo quita
  const pc = PARC.map(([k, l]) => [k, chip(rowP, l + '<small>' + SDP[k].map(t => '' + PN(t)).join(' · ') + '</small>', l, () => { sel = has(SDP.all) ? SDP[k].slice() : has(SDP[k]) ? sel.filter(t => !SDP[k].includes(t)) : [...new Set(sel.concat(SDP[k]))]; })]);
  const tc = SDP.all.map(t => [t, chip(rowT, '<i style="--c:' + (UC['u' + t] || 'var(--accent)') + '"></i>' + PN(t) + (count ? '<small></small>' : ''), (unitOf('u' + t) || {}).title || '' + PN(t), () => { sel = has(SDP.all) ? [t] : sel.includes(t) ? sel.filter(v => v !== t) : sel.concat(t); })]);
  const draw = () => {
    all.setAttribute('aria-pressed', has(SDP.all)); pc.forEach(([k, c]) => c.setAttribute('aria-pressed', has(SDP[k])));
    tc.forEach(([t, c]) => { c.setAttribute('aria-pressed', sel.includes(t)); if (count) $('small', c).textContent = count(t); });
  };
  box.append(rowP, rowT, el('p', 'small muted scopehint', 'Con todo marcado, pulsar un parcial o una práctica deja sólo eso. Después, cada pulsación añade o quita.')); draw(); return box;
}

/* ================= PREGUNTAS: FORMATOS, SOLUCIÓN Y CORRECCIÓN =================
   Funciones comunes a todas las vistas que enseñan una pregunta resuelta (motor de examen, preguntas resueltas y cuestiones del 3.er parcial). */
const CHOICE = ['mc', 'tf', 'multi'];
const QTL = { mc: 'una respuesta', tf: 'verdadero o falso', multi: 'varias respuestas', fill: 'rellenar huecos', order: 'ordenar', match: 'asociar', cmd: 'escribir la orden', term: 'terminal', open: 'desarrollo' };
const SDK = 'abcdefgh';
const qType = q => q.type || (q.o ? 'mc' : q.blanks ? 'fill' : 'mc');
const qOpts = q => qType(q) === 'tf' ? ['Verdadero', 'Falso'] : q.o;
const qKey = q => qType(q) === 'tf' ? (q.a ? 0 : 1) : q.a;
const qGood = (q, i) => { const k = qKey(q); return Array.isArray(k) ? k.includes(i) : k === i; };
// la solución de las preguntas que no son de elegir opción, en HTML
function solHTML(q) {
  const T = qType(q);
  if (T === 'fill') return '<p class="rslbl">Solución</p><ul class="rsfill">' + q.blanks.map(b => '<li><span>' + esc(b.l) + '</span> <code>' + esc(b.s) + '</code></li>').join('') + '</ul>';
  if (T === 'order') return '<p class="rslbl">Orden correcto</p><ol class="rsord">' + q.items.map(t => '<li><code>' + esc(t) + '</code></li>').join('') + '</ol>' + (q.alt ? '<p class="small muted">También se acepta: ' + q.alt.map(a => a.map(t => '<code>' + esc(t) + '</code>').join(' → ')).join('; ') + '</p>' : '');
  if (T === 'match') return '<p class="rslbl">Parejas</p><ul class="rsmatch">' + q.pairs.map(p => '<li>' + p[0] + ' <span aria-hidden="true">→</span> <b>' + p[1] + '</b></li>').join('') + '</ul>';
  if (T === 'cmd') return '<p class="rslbl">Solución</p><pre class="code">$ ' + esc(q.s) + '</pre>';
  if (T === 'term') return '<p class="rslbl">Una solución</p><pre class="code">' + esc((q.sol || []).join('\n')) + '</pre>';
  if (T === 'open') return '<div class="rsmodel"><p class="rslbl">Respuesta modelo</p>' + q.r + '</div>';
  return '';
}
// las opciones de una pregunta de elegir, marcadas: la correcta, la tuya y la que sobra
function optsReview(q, order, mine) {
  const opts = qOpts(q), ob = el('div', 'opts' + (q.mono ? ' monoopts' : ''));
  (order || opts.map((_, i) => i)).forEach((oi, pos) => { const good = qGood(q, oi), me = mine ? mine(oi) : false;
    const o = el('div', 'opt' + (good ? ' right' : me ? ' wrong' : ''), '<span class="k">' + SDK[pos] + '</span><span class="t"></span>' + (me ? '<span class="you">tu respuesta</span>' : good ? '<span class="you">correcta</span>' : ''));
    o.dataset.i = oi; o.children[1].textContent = opts[oi]; ob.appendChild(o); });
  return ob;
}
function lessonBtn(q, before) {
  const l = LBYID[q.ref]; if (!l) return null;
  const b = el('button', 'btn ghost sdles', 'Repasar la lección: ' + esc(l.title)); b.onclick = () => { if (before) before(); openLesson(l.id); }; return b;
}
// «Respuesta corregida»: una pregunta que tenías fallada y ahora aciertas pasa del banco de falladas al de acertadas
const FIXMSG = '<b>✓ Respuesta corregida.</b> Sale de tus falladas y pasa a acertadas.';
const fixedText = n => '<b>✓ ' + (n === 1 ? '1 respuesta corregida.' : n + ' respuestas corregidas.') + '</b> ' + (n === 1 ? 'Sale de tus falladas y pasa' : 'Salen de tus falladas y pasan') + ' a acertadas.';

/* ================= MOTOR DE EXAMEN =================
   Uno solo para todo lo que es tipo test: simulacro definitivo, examen tipo test, examen de cada parcial, simulacros del 2.º y del 3.er parcial,
   cuestiones del 3.er parcial y bancos de preguntas. Navegación libre (anterior, siguiente, primera, última, siguiente sin responder y salto desde el panel)
   y dos modos de corrección:
   · examen: eliges y cambias las respuestas hasta entregar; el panel marca respondidas, sin responder y para revisar. Cada fallo resta ⅓.
   · corrección inmediata (live): cada pregunta se corrige al responderla y el panel marca bien, mal y sin responder.
   Las preguntas de elegir (una, varias, verdadero o falso) se pueden cambiar; las de rellenar, ordenar, asociar, escribir la orden y terminal se responden una vez.
   S.exRun = { kind, title, pk, sc, ts, live, keepOrder, ids, ord: {id: [orden de opciones]}, ans: {id: índice | [índices] | true}, done: {id: 1 | -1}, flag: {id: 1}, cur, secs, fixed: [ids] }
   S.exLast = { [kind]: la última entrega de ese tipo, con el mismo formato y d (día), para volver a ver la corrección } */
const SDEF = (window.SIMDEF || []).slice().sort((a, b) => a.t - b.t).map(q => q.id);
let EXX = null;
// los simulacros guardados con la versión anterior (S.sdRun y S.sdLast) pasan al motor común
if (S.sdRun && !S.exRun) S.exRun = Object.assign({ kind: 'def', title: 'Simulacro definitivo', pk: 'def', live: false, done: {}, fixed: [] }, S.sdRun, { ids: S.sdRun.ids || SDEF, sc: scopeLabel(S.sdRun.ts) });
if (S.sdLast) { S.exLast = S.exLast || {}; if (!S.exLast.def) S.exLast.def = Object.assign({ kind: 'def', title: 'Simulacro definitivo', pk: 'def', live: false, done: {}, fixed: [] }, S.sdLast, { ids: S.sdLast.ids || SDEF }); }
delete S.sdRun; delete S.sdLast;
if (S.exRun && (!Array.isArray(S.exRun.ids) || !S.exRun.ids.some(id => Q[id]))) S.exRun = null;
if (S.exRun) S.exRun.ids = S.exRun.ids.filter(id => Q[id]);
const exHas = (run, id) => { const v = run.ans[id]; return v != null && !(Array.isArray(v) && !v.length); };
const exSel = (run, id, oi) => { const v = run.ans[id]; return Array.isArray(v) ? v.includes(oi) : v === oi; };
const exDoneN = run => run.ids.filter(id => exHas(run, id) || run.done[id]).length;
// 1 acierto, −1 fallo, 0 sin responder
function exRes(run, id) {
  if (run.done && run.done[id]) return run.done[id];
  const q = Q[id]; if (!q || !exHas(run, id) || !CHOICE.includes(qType(q))) return 0;
  const v = run.ans[id], k = qKey(q);
  return (Array.isArray(k) ? Array.isArray(v) && v.length === k.length && k.every(i => v.includes(i)) : v === k) ? 1 : -1;
}
function exScore(run) {
  const r = { ok: 0, ko: 0, bl: 0, by: {} }, N = run.ids.length || 1;
  run.ids.forEach(id => { const x = exRes(run, id), t = qT(Q[id]); const b = r.by[t] = r.by[t] || { ok: 0, ko: 0, n: 0 }; b.n++; if (x === 1) { r.ok++; b.ok++; } else if (x === -1) { r.ko++; b.ko++; } else r.bl++; });
  r.nota = Math.max(0, r.ok - r.ko / 3) / N * 10; r.sin = r.ok / N * 10; r.acc = r.ok + r.ko ? r.ok / (r.ok + r.ko) : 0; return r;
}
function exNew(cfg) {
  const ids = (cfg.ids || []).filter(id => Q[id]), ord = {};
  ids.forEach(id => { const q = Q[id], T = qType(q); if (T === 'mc' || T === 'multi') ord[id] = cfg.keepOrder || q.noShuffle ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i)); });
  return { kind: cfg.kind || 'exam', title: cfg.title || 'Examen', pk: cfg.pk || cfg.kind || 'exam', sc: cfg.sc || '', ts: cfg.ts || null, live: !!cfg.live, keepOrder: !!cfg.keepOrder, ids, ord, ans: {}, done: {}, flag: {}, cur: 0, secs: 0, fixed: [] };
}
// empieza un examen; si hay otro a medias, pregunta antes de descartarlo
function exStart(cfg) {
  const begin = () => { const run = exNew(cfg); if (!run.ids.length) { toast('No hay preguntas con esta selección'); return; } S.exRun = run; save(); exOpen(); };
  const r = S.exRun;
  if (!r || !exDoneN(r)) return begin();
  const c = el('div', 'sdconf'); c.innerHTML = '<h3>Tienes un examen a medias</h3><p><b>' + esc(r.title) + '</b>' + (r.sc ? ' · ' + esc(r.sc) : '') + ': ' + exDoneN(r) + ' de ' + r.ids.length + ' respondidas.</p><p class="small muted">Sólo se guarda un examen en curso. Si empiezas otro, el anterior se pierde.</p>';
  const row = el('div', 'row'), a = el('button', 'btn acc', 'Continuar el que tenía'), b = el('button', 'btn ghost', 'Descartarlo y empezar el nuevo');
  row.append(a, b); c.appendChild(row); const sh = sheet(c, { center: true });
  a.onclick = () => { sh.close(); exOpen(); }; b.onclick = () => { sh.close(); begin(); };
}
function exOverlay(label) {
  if (EXX) { EXX.el.setAttribute('aria-label', label); return EXX.el; }
  $$('.scrim').forEach(s => s.remove());
  const x = el('div', 'sdx'); x.id = 'sdx'; x.setAttribute('role', 'dialog'); x.setAttribute('aria-modal', 'true'); x.setAttribute('aria-label', label);
  EXX = { el: x, back: document.activeElement, timer: null };
  document.body.appendChild(x); document.body.classList.add('noscroll'); document.addEventListener('keydown', exKeys, true);
  return x;
}
function exOpen() { if (!S.exRun) return; exOverlay(S.exRun.title); exView(); }
function exClose(quiet) {
  if (!EXX) return; exStop(); document.removeEventListener('keydown', exKeys, true);
  const x = EXX.el, back = EXX.back; EXX = null; x.remove();
  if (player.hidden) document.body.classList.remove('noscroll');
  if (!quiet) { refreshAll(); if (back && back.isConnected) try { back.focus(); } catch (e) { /* */ } }
}
function exHead(title, sub, exam) {
  return '<div class="sdhead"><button class="pclose" data-a="' + (exam ? 'exit' : 'close') + '" aria-label="' + (exam ? 'Salir (se guarda tu avance)' : 'Cerrar') + '">✕</button>' +
    '<div class="sdttl"><b>' + esc(title) + '</b><span>' + sub + '</span></div>' +
    (exam ? '<span class="sdtime" id="sdTime" aria-label="Tiempo transcurrido"></span><button class="sdtog" id="sdTog" aria-expanded="false" aria-controls="sdPanel" aria-label="Panel de preguntas"></button>' : '') + '</div>';
}
function exView() {
  const x = EXX.el, run = S.exRun;
  x.innerHTML = exHead(run.title, (run.sc ? esc(run.sc) + ' · ' : '') + (run.live ? 'corrección inmediata' : 'fallo −⅓ · en blanco 0'), true) +
    '<div class="sdscroll" id="sdScroll"><div class="sdwrap"><div class="sdmain"><div class="sdq" id="sdQ" aria-live="polite"></div></div>' +
    '<aside class="sdpanel" id="sdPanel" aria-label="Panel de preguntas"><div class="sdpt"><b>Preguntas</b><span id="sdCnt"></span></div><div class="sdgrid" id="sdGrid"></div>' +
    '<div class="sdjump"><button class="btn ghost" data-a="first" title="Primera pregunta (Inicio)">⇤ Primera</button><button class="btn ghost" data-a="gap" title="Siguiente sin responder">Sin responder →</button><button class="btn ghost" data-a="last" title="Última pregunta (Fin)">Última ⇥</button></div>' +
    '<div class="sdleg">' + (run.live ? '<span><i class="sw ok"></i>Bien</span><span><i class="sw ko"></i>Mal</span>' : '<span><i class="sw a"></i>Respondida</span>') + '<span><i class="sw"></i>Sin responder</span><span><i class="sw f"></i>Para revisar</span></div>' +
    '<button class="btn acc sdsend" data-a="send">' + (run.live ? 'Terminar' : 'Entregar') + '</button></aside></div></div>' +
    '<div class="sdfoot"><div class="sdfoot-in"><button class="btn ghost" data-a="prev">← <span class="lg">Anterior</span></button>' + (run.live ? '' : '<button class="btn ghost" data-a="blank"><span class="lg">Dejar </span>en blanco</button>') +
    '<button class="btn ghost sdflag" data-a="flag" aria-pressed="false">Marcar<span class="lg"> para revisar</span></button><button class="btn" data-a="next" id="sdNext"></button></div></div>';
  const G = $('#sdGrid', x), panel = o => { x.classList.toggle('open', o); $('#sdTog', x).setAttribute('aria-expanded', o); };
  run.ids.forEach((id, i) => { const c = el('button', 'sdc', String(i + 1)); c.onclick = () => { SFX.tap(); panel(false); exShow(i); }; G.appendChild(c); });
  x.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a, r = S.exRun, N = r.ids.length;
    if (k === 'exit') exExit(); else if (k === 'send') { panel(false); exConfirm(); } else if (k === 'prev') exShow(r.cur - 1);
    else if (k === 'next') { if (r.cur === N - 1) exConfirm(); else exShow(r.cur + 1); } else if (k === 'blank') exBlank(); else if (k === 'flag') exFlag();
    else if (k === 'first') { panel(false); exShow(0); } else if (k === 'last') { panel(false); exShow(N - 1); } else if (k === 'gap') { const g = exGap(r); if (g >= 0) { panel(false); exShow(g); } } };
  $('#sdTog', x).onclick = () => { panel(!x.classList.contains('open')); SFX.tap(); };
  EXX.t0 = Date.now(); clearInterval(EXX.timer); EXX.timer = setInterval(exTick, 1000); exTick();
  exShow(Math.min(run.cur || 0, run.ids.length - 1));
}
function exTick() { if (!EXX || !S.exRun) return; const t = $('#sdTime', EXX.el); if (t) t.textContent = mmss(S.exRun.secs + Math.floor((Date.now() - EXX.t0) / 1000)); }
function exStop() { if (!EXX || !EXX.timer) return; clearInterval(EXX.timer); EXX.timer = null; if (S.exRun) { S.exRun.secs += Math.floor((Date.now() - EXX.t0) / 1000); save(); } }
function exExit() { exStop(); exClose(); toast('Examen guardado: lo retomas desde Practicar.'); }
// siguiente pregunta sin responder después de la actual (da la vuelta al final)
function exGap(run) { const N = run.ids.length; for (let k = 1; k <= N; k++) { const i = (run.cur + k) % N, id = run.ids[i]; if (!exHas(run, id) && !run.done[id]) return i; } return -1; }
function exShow(i) {
  const run = S.exRun, x = EXX.el, N = run.ids.length; i = Math.max(0, Math.min(N - 1, i)); run.cur = i; save();
  const id = run.ids[i], q = Q[id], T = qType(q), box = $('#sdQ', x), u = unitOf(q.unit);
  box.innerHTML = ''; box.classList.remove('si'); void box.offsetWidth; box.classList.add('si');
  box.appendChild(el('div', 'eyebrow', 'Pregunta ' + (i + 1) + ' de ' + N + (u ? ' · ' + esc(u.n) : '') + ' · ' + (QTL[T] || 'pregunta')));
  if (CHOICE.includes(T)) exChoice(box, run, id, q, T); else exOther(box, run, id, q);
  const sc = $('#sdScroll', x); if (sc) sc.scrollTop = 0;
  exPanel();
}
function exChoice(box, run, id, q, T) {
  const opts = qOpts(q), multi = T === 'multi', locked = run.live && !!run.done[id];
  box.appendChild(el('div', 'qtxt', q.q));
  if (q.code) { const pre = el('pre', 'code'); pre.textContent = q.code; box.appendChild(pre); }
  if (locked) { box.appendChild(optsReview(q, run.ord[id], oi => exSel(run, id, oi))); box.appendChild(exVerdict(run, id, q)); return; }
  const ob = el('div', 'opts' + (q.mono ? ' monoopts' : '')); ob.setAttribute('role', 'group'); ob.setAttribute('aria-label', multi ? 'Opciones (puedes marcar varias)' : 'Opciones (elige una)');
  (run.ord[id] || opts.map((_, k) => k)).forEach((oi, pos) => { const b = el('button', 'opt', '<span class="k">' + SDK[pos] + '</span><span class="t"></span>'); b.lastChild.textContent = opts[oi]; b.dataset.i = oi; b.setAttribute('aria-pressed', exSel(run, id, oi)); b.onclick = () => exPick(oi); ob.appendChild(b); });
  box.appendChild(ob);
  if (run.live && multi) { const row = el('div', 'row'), chk = el('button', 'btn', 'Comprobar'); chk.id = 'exChk'; chk.disabled = !exHas(run, id); chk.onclick = () => exCheck(id); row.appendChild(chk); box.appendChild(row); }
  box.appendChild(el('p', 'small muted sdhint', run.live ? (multi ? 'Marca todas las que creas correctas y pulsa Comprobar (o Intro).' : 'Al elegir una opción se corrige al momento.')
    : multi ? 'Marca todas las que creas correctas: sólo puntúa si aciertas exactamente el conjunto. Puedes cambiarlas hasta entregar.' : 'Puedes cambiar de opción hasta entregar. Si vuelves a pulsar la tuya, la pregunta queda en blanco.'));
}
// rellenar, ordenar, asociar, escribir la orden y terminal: se responden una vez con el componente de siempre
function exOther(box, run, id, q) {
  if (run.done[id]) {
    box.appendChild(el('div', 'qtxt', q.q || q.task || ''));
    if (q.code) { const pre = el('pre', 'code'); pre.textContent = q.code; box.appendChild(pre); }
    if (run.live) { box.appendChild(el('div', 'rssol', solHTML(q))); box.appendChild(exVerdict(run, id, q)); }
    else box.appendChild(el('p', 'small muted sdhint', 'Ya la has respondido. Este formato no se puede cambiar; se corrige al entregar.'));
    return;
  }
  const w = renderQ(q, { exam: !run.live, conf: false, focus: false, shuffle: !run.keepOrder && q.noShuffle !== true, onDone: ok => {
    run.ans[id] = true; run.done[id] = ok ? 1 : -1; save();
    if (run.live) { exGrade(run, id, ok); (ok ? SFX.ok : SFX.ko)(0); box.appendChild(exVerdict(run, id, q, true)); } else SFX.tap();
    exPanel(); } });
  box.appendChild(w);
  if (!run.live) box.appendChild(el('p', 'small muted sdhint', 'Este formato se responde una sola vez: compruébalo cuando lo tengas.'));
}
function exVerdict(run, id, q, noExp) {
  const ok = run.done[id] === 1, d = el('div', 'exverd ' + (ok ? 'ok' : 'ko')); d.setAttribute('role', 'status');
  const k = qKey(q), letter = i => SDK[(run.ord[id] || qOpts(q).map((_, j) => j)).indexOf(i)];
  d.innerHTML = ok ? '<b>✓ Bien.</b>' + (run.fixed.includes(id) ? ' <span class="exfix">Respuesta corregida: sale de tus falladas y pasa a acertadas.</span>' : '')
    : '<b>✗ Mal.</b> ' + (CHOICE.includes(qType(q)) ? (Array.isArray(k) ? 'Las correctas son: <b>' + k.map(letter).join(', ') + '</b>.' : 'La correcta es la <b>' + letter(k) + '</b>.') : 'Mira la solución.') + ' Queda en tus falladas.';
  if (q.e && !noExp) d.appendChild(el('div', 'exp', q.e));
  const lb = lessonBtn(q, () => exClose(true)); if (lb) d.appendChild(lb);
  return d;
}
function exGrade(run, id, ok) { const wasKo = !!S.cards[id] && S.cards[id].ok === false; grade(id, ok, false, true, true); if (ok && wasKo && !run.fixed.includes(id)) run.fixed.push(id); }
function exPanel() {
  const run = S.exRun, x = EXX.el, N = run.ids.length, id = run.ids[run.cur], T = qType(Q[id]); let a = 0, ok = 0, ko = 0;
  $$('#sdGrid .sdc', x).forEach((c, i) => { const d = run.ids[i], has = exHas(run, d) || !!run.done[d], r = run.live ? (run.done[d] || 0) : 0, f = !!run.flag[d];
    if (has) a++; if (r === 1) ok++; else if (r === -1) ko++;
    c.className = 'sdc' + (r === 1 ? ' ok' : r === -1 ? ' ko' : has ? ' a' : '') + (f ? ' f' : '') + (i === run.cur ? ' cur' : '');
    c.setAttribute('aria-label', 'Pregunta ' + (i + 1) + ': ' + (r === 1 ? 'bien' : r === -1 ? 'mal' : has ? 'respondida' : 'sin responder') + (f ? ', para revisar' : ''));
    if (i === run.cur) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current'); });
  $('#sdCnt', x).textContent = run.live ? ok + ' bien · ' + ko + ' mal · ' + (N - ok - ko) + ' sin responder' : a + ' respondidas · ' + (N - a) + ' sin responder';
  $('#sdTog', x).innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1h4v4H1zm5 0h4v4H6zm5 0h4v4h-4zM1 6h4v4H1zm5 0h4v4H6zm5 0h4v4h-4zM1 11h4v4H1zm5 0h4v4H6zm5 0h4v4h-4z" fill="currentColor"/></svg>' + (run.live ? '<b class="okn">' + ok + '</b>·<b class="kon">' + ko + '</b>' : '<b>' + a + '</b>') + '/' + N;
  $('[data-a=prev]', x).disabled = run.cur === 0;
  $('[data-a=first]', x).disabled = run.cur === 0; $('[data-a=last]', x).disabled = run.cur === N - 1; $('[data-a=gap]', x).disabled = exGap(run) < 0;
  const bl = $('[data-a=blank]', x); if (bl) bl.disabled = !CHOICE.includes(T) || !exHas(run, id);
  $('[data-a=flag]', x).setAttribute('aria-pressed', !!run.flag[id]);
  $('#sdNext', x).innerHTML = run.cur === N - 1 ? (run.live ? 'Terminar' : 'Revisar y entregar') : '<span class="lg">Siguiente </span>→';
}
function exPick(oi) {
  const run = S.exRun, id = run.ids[run.cur], q = Q[id];
  if (run.live && run.done[id]) return;
  if (qType(q) === 'multi') { const v = (run.ans[id] || []).slice(), k = v.indexOf(oi); if (k >= 0) v.splice(k, 1); else v.push(oi); v.sort((a, b) => a - b); if (v.length) run.ans[id] = v; else delete run.ans[id]; }
  else if (!run.live && run.ans[id] === oi) delete run.ans[id]; else run.ans[id] = oi;
  SFX.tap(); save();
  if (run.live && qType(q) !== 'multi') return exCheck(id);
  $$('#sdQ .opt', EXX.el).forEach(b => b.setAttribute('aria-pressed', exSel(run, id, +b.dataset.i)));
  const chk = $('#exChk', EXX.el); if (chk) chk.disabled = !exHas(run, id);
  exPanel();
}
// corrección inmediata de una pregunta de elegir
function exCheck(id) {
  const run = S.exRun; if (!exHas(run, id) || run.done[id]) return;
  const ok = exRes(run, id) === 1; run.done[id] = ok ? 1 : -1; exGrade(run, id, ok); save();
  (ok ? SFX.ok : SFX.ko)(0); if (!ok) buzz(60); exShow(run.cur);
}
function exBlank() { const run = S.exRun, id = run.ids[run.cur]; if (run.live || !CHOICE.includes(qType(Q[id])) || !exHas(run, id)) return; delete run.ans[id]; save(); $$('#sdQ .opt', EXX.el).forEach(b => b.setAttribute('aria-pressed', 'false')); exPanel(); }
function exFlag() { const run = S.exRun, id = run.ids[run.cur]; if (run.flag[id]) delete run.flag[id]; else run.flag[id] = 1; SFX.tap(); save(); exPanel(); }
function exKeys(e) {
  if (!EXX || $('.scrim')) return;
  const exam = !!$('#sdQ', EXX.el), k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); if (EXX.el.classList.contains('open')) { EXX.el.classList.remove('open'); $('#sdTog', EXX.el).setAttribute('aria-expanded', 'false'); } else if (exam) exExit(); else exClose(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || k === 'Tab') return;
  if (/input|textarea|select/i.test(e.target.tagName || '') || (e.target.closest && e.target.closest('.term'))) return;
  e.stopPropagation();
  if (!exam) return;
  const run = S.exRun, id = run.ids[run.cur], choice = CHOICE.includes(qType(Q[id]));
  if (k === 'ArrowRight') { e.preventDefault(); exShow(run.cur + 1); }
  else if (k === 'ArrowLeft') { e.preventDefault(); exShow(run.cur - 1); }
  else if (k === 'Home') { e.preventDefault(); exShow(0); }
  else if (k === 'End') { e.preventDefault(); exShow(run.ids.length - 1); }
  else if (choice && /^[1-8a-h]$/.test(k)) { const b = $$('#sdQ button.opt', EXX.el)[/\d/.test(k) ? +k - 1 : SDK.indexOf(k)]; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
  else if (k === 'Enter' && $('#exChk', EXX.el) && !$('#exChk', EXX.el).disabled) { e.preventDefault(); $('#exChk', EXX.el).click(); }
  else if (k === '0' || k === 'Delete') { e.preventDefault(); exBlank(); }
  else if (k === 'm') { e.preventDefault(); exFlag(); }
}
function exConfirm() {
  const run = S.exRun, bl = [], fl = [], N = run.ids.length, r = exScore(run);
  run.ids.forEach((id, i) => { if (!exHas(run, id) && !run.done[id]) bl.push(i + 1); if (run.flag[id]) fl.push(i + 1); });
  const c = el('div', 'sdconf');
  c.innerHTML = run.live
    ? '<h3>¿Terminar?</h3><div class="sdcsum"><div><b>' + r.ok + '</b>bien</div><div><b>' + r.ko + '</b>mal</div><div><b>' + bl.length + '</b>sin responder</div></div>' + (bl.length ? '<p>Sin responder: <b>' + bl.join(', ') + '</b>. No cuentan y se quedan en su banco.</p>' : '<p>Has respondido todas.</p>')
    : '<h3>¿Entregar?</h3><div class="sdcsum"><div><b>' + (N - bl.length) + '</b>respondidas</div><div><b>' + bl.length + '</b>sin responder</div><div><b>' + fl.length + '</b>para revisar</div></div>' +
      (bl.length ? '<p>Quedarán en blanco (cuentan 0 en la nota y pasan a tus falladas): <b>' + bl.join(', ') + '</b>.</p>' : '<p>No dejas ninguna en blanco.</p>') + (fl.length ? '<p>Marcadas para revisar: <b>' + fl.join(', ') + '</b>.</p>' : '') +
      '<p class="small muted">Cada fallo resta ⅓. Al entregar ya no podrás cambiar las respuestas.</p>';
  const row = el('div', 'row'); const ok = el('button', 'btn acc', run.live ? 'Terminar y ver el resumen' : 'Entregar y corregir');
  const back = el('button', 'btn ghost', bl.length ? 'Ir a la primera sin responder (' + bl[0] + ')' : fl.length ? 'Ir a la primera marcada (' + fl[0] + ')' : 'Seguir revisando');
  row.append(ok, back); c.appendChild(row);
  const sh = sheet(c, { center: true });
  ok.onclick = () => { sh.close(); exFinish(); };
  back.onclick = () => { sh.close(); const t = bl[0] || fl[0]; if (t) exShow(t - 1); };
}
function exFinish() {
  const run = S.exRun; exStop(); const r = exScore(run);
  if (!run.live) {
    run.ids.forEach(id => exGrade(run, id, exRes(run, id) === 1));
    S.exams.push({ d: DAY(), n: run.ids.length, nota: Math.round(r.sin * 10) / 10, pen: Math.round(r.nota * 10) / 10, pk: run.pk, sc: run.sc || run.title });
    addXP(run.kind === 'def' ? (r.nota >= 5 ? 30 : 10) : Math.max(4, r.ok * 2), run.title, true, !(r.nota >= 5));
  }
  const last = Object.assign({}, run, { d: DAY() }); S.exLast = S.exLast || {}; S.exLast[run.kind] = last; S.exRun = null; save();
  const good = run.live ? r.acc >= .8 && r.ok >= 5 : r.nota >= 5;
  if (good) { SFX.done(); if (!run.live && r.nota >= 9 && run.ids.length >= 10) confetti('big'); } else SFX.ko();
  badges(); exResult(last);
}
function exResult(last) {
  const x = exOverlay(last.title), r = exScore(last), N = last.ids.length, pass = last.live ? r.acc >= .5 : r.nota >= 5, fx = (last.fixed || []).length;
  x.innerHTML = exHead(last.title, 'Corrección' + (last.sc ? ' · ' + esc(last.sc) : '') + ' · ' + fmtDay(last.d)) + '<div class="sdbody"><div class="sdinner" id="sdRes"></div></div>';
  const R = $('#sdRes', x);
  const by = Object.keys(r.by).sort((a, b) => a - b).map(t => { const b = r.by[t], p = Math.round(b.ok / b.n * 100); return '<div style="--c:' + (UC['u' + t] || 'var(--accent)') + ';--p:' + p + '%"><span>' + PN(t) + '</span><i></i><b>' + b.ok + '/' + b.n + '</b></div>'; }).join('');
  R.innerHTML = (last.live
    ? '<div class="sdtop"><div class="eyebrow">corrección inmediata</div><div class="sdnota' + (pass ? '' : ' ko') + '"><b>' + Math.round(r.acc * 100) + ' %</b><span>de acierto</span></div><p class="small muted sdform">' + r.ok + ' bien · ' + r.ko + ' mal · ' + r.bl + ' sin responder</p>'
    : '<div class="sdtop"><div class="eyebrow">' + (pass ? 'exit 0' : 'exit 1') + '</div><div class="sdnota' + (pass ? '' : ' ko') + '"><b>' + fmt2(r.nota) + '</b><span>sobre 10</span></div>' +
      '<p class="sdverd">' + (pass ? 'Aprobado' : 'Todavía no: necesitas un 5') + '</p><p class="small muted sdform">(' + r.ok + ' aciertos − ' + r.ko + ' fallos ÷ 3) ÷ ' + N + ' × 10 = ' + fmt2(r.nota) + '</p>') +
    '<div class="sdkpi"><div style="--c:var(--ok)"><b>' + r.ok + '</b>' + (last.live ? 'bien' : 'aciertos') + '</div><div style="--c:var(--bad)"><b>' + r.ko + '</b>' + (last.live ? 'mal' : 'fallos') + '</div><div style="--c:var(--muted)"><b>' + r.bl + '</b>' + (last.live ? 'sin responder' : 'en blanco') + '</div>' +
    (last.live ? '<div style="--c:var(--info)"><b>' + fx + '</b>corregidas</div>' : '<div style="--c:var(--info)"><b>' + fmt2(r.sin) + '</b>sin penalizar</div>') + '<div style="--c:var(--aub)"><b>' + mmss(last.secs || 0) + '</b>tiempo</div></div></div>' +
    (fx ? '<p class="exfixbox">' + fixedText(fx) + '</p>' : '') +
    (Object.keys(r.by).length > 1 ? '<h3 class="sectitle">Por prácticas</h3><div class="sdby">' + by + '</div>' : '') +
    (last.live ? '<p class="small muted sdtip">Las que has fallado están en el banco de falladas de Practicar; cuando las aciertes pasan a acertadas.</p>'
      : '<p class="small muted sdtip">' + (r.ko ? 'Los fallos te han restado ' + fmt2(r.ko / 3 / N * 10) + ' puntos. ' : '') + 'Con cuatro opciones, responder al azar no compensa de media (¼ − ¾·⅓ = 0), pero si descartas una opción con seguridad, arriesgar sí suma (+⅑). Las falladas y las que dejaste en blanco pasan a tu banco de falladas.</p>') +
    '<div class="sdbtns" id="sdRB"></div><h3 class="sectitle">Corrección pregunta a pregunta</h3><div class="filters" id="sdF"></div><div id="sdL"></div>';
  const RB = $('#sdRB', R); const mk = (t, cls, fn) => { const b = el('button', 'btn ' + cls, t); b.onclick = () => { SFX.tap(); fn(); }; RB.appendChild(b); };
  const again = ids => exStart({ kind: last.kind, title: last.title, pk: last.pk, sc: last.sc, ts: last.ts, live: last.live, keepOrder: last.keepOrder, ids: last.keepOrder ? ids : shuffle(ids) });
  const wrong = last.ids.filter(id => exRes(last, id) !== 1);
  if (S.exRun) mk('Continuar el examen en curso', 'acc', exOpen);
  if (wrong.length) mk('Repetir las ' + wrong.length + ' ' + (last.live ? 'mal o sin responder' : 'falladas y en blanco'), S.exRun ? 'ghost' : 'acc', () => again(wrong));
  mk('Repetir las mismas ' + N, 'ghost', () => again(last.ids));
  mk('Cerrar', 'ghost', () => exClose());
  let F = '';
  const draw = () => {
    const cnt = { '': N, ko: r.ko, bl: r.bl, ok: r.ok }; const fb = $('#sdF', R); fb.innerHTML = '';
    [['', 'Todas'], ['ko', last.live ? 'Mal' : 'Fallos'], ['bl', last.live ? 'Sin responder' : 'En blanco'], ['ok', last.live ? 'Bien' : 'Aciertos']].forEach(([k, l]) => { const c = el('button', 'chip', l + ' · ' + cnt[k]); c.setAttribute('aria-pressed', F === k); c.onclick = () => { F = k; draw(); }; fb.appendChild(c); });
    const L = $('#sdL', R); L.innerHTML = '';
    last.ids.forEach((id, i) => {
      const q = Q[id], res = exRes(last, id), cls = res === 1 ? 'ok' : res === -1 ? 'ko' : 'bl'; if (F && F !== cls) return;
      const T = qType(q), u = unitOf(q.unit), card = el('div', 'sdrc ' + cls);
      card.innerHTML = '<div class="sdrh"><span class="sdn">' + (i + 1) + '</span><span class="sdpts">' + (res === 1 ? (last.live ? 'Bien' : 'Acierto · +1') : res === -1 ? (last.live ? 'Mal' : 'Fallo · −0,33') : last.live ? 'Sin responder' : 'En blanco · 0') + '</span><span class="small muted">' + (u ? esc(u.n) + ' · ' : '') + (QTL[T] || '') + '</span>' + ((last.fixed || []).includes(id) ? '<span class="exfix">corregida</span>' : '') + '</div>';
      card.appendChild(el('div', 'qtxt', q.q || q.task || ''));
      if (q.code) { const pre = el('pre', 'code'); pre.textContent = q.code; card.appendChild(pre); }
      if (CHOICE.includes(T)) card.appendChild(optsReview(q, last.ord[id], oi => exSel(last, id, oi))); else card.appendChild(el('div', 'rssol', solHTML(q)));
      if (q.e) card.appendChild(el('div', 'exp', q.e));
      const lb = lessonBtn(q, () => exClose(true)); if (lb) card.appendChild(lb);
      L.appendChild(card);
    });
    if (!L.children.length) L.appendChild(el('p', 'muted', 'No hay preguntas con este filtro.'));
  };
  draw();
  x.onclick = e => { const a = e.target.closest('[data-a]'); if (a && a.dataset.a === 'close') exClose(); };
  const sb = $('.sdbody', x); if (sb) sb.scrollTop = 0;
}
// aviso de «examen a medias» arriba de Practicar
function exResumeCTA() {
  const r = S.exRun; if (!r) return null;
  const p = el('div', 'panel sdcta exresume'); p.innerHTML = '<div><div class="eyebrow">examen a medias</div><h3>' + esc(r.title) + '</h3><p class="small muted">' + (r.sc ? esc(r.sc) + ' · ' : '') + exDoneN(r) + ' de ' + r.ids.length + ' respondidas · ' + (r.live ? 'corrección inmediata' : 'se corrige al entregar') + '</p></div>';
  const row = el('div', 'row'), a = el('button', 'btn acc', 'Continuar'), b = el('button', 'btn ghost', 'Descartar');
  a.onclick = () => { SFX.tap(); exOpen(); }; b.onclick = () => { S.exRun = null; save(); toast('Examen descartado'); render(CUR); };
  row.append(a, b); p.appendChild(row); return p;
}

/* ================= SIMULACRO DEFINITIVO =================
   110 preguntas (10 por práctica) del mismo valor: acierto +1, fallo −⅓, en blanco 0. Se elige qué entra (entero, por parciales o por temas)
   y se hace con el motor de examen. S.sdSel recuerda la última selección. */
const sdSelTs = () => Array.isArray(S.sdSel) ? S.sdSel.slice() : SDP.all.slice();
const sdLabel = scopeLabel;
const sdRunning = () => S.exRun && S.exRun.kind === 'def' ? S.exRun : null;
const sdLastRun = () => S.exLast && S.exLast.def || null;
function sdSub() {
  const run = sdRunning(), last = sdLastRun();
  if (run) return 'En curso (' + esc(run.sc || sdLabel(run.ts)) + '): ' + exDoneN(run) + ' de ' + run.ids.length + ' respondidas.';
  if (last) return 'Última nota: ' + fmt2(exScore(last).nota) + ' en ' + sdLabel(last.ts) + ', con penalización.';
  return 'Entero, por parciales o por temas. Tres fallos restan un acierto.';
}
function sdCTA() {
  const p = el('div', 'panel sdcta'); p.innerHTML = '<div><div class="eyebrow">$ simulacro --definitivo</div><h3>Simulacro definitivo</h3><p class="small muted">' + sdSub() + '</p></div>';
  const b = el('button', 'btn', sdRunning() ? 'Continuar' : sdLastRun() ? 'Repetir' : 'Empezar'); b.onclick = () => { SFX.tap(); openSimDef(); }; p.appendChild(b); return p;
}
function openSimDef() { if (!SDEF.length) return; exOverlay('Simulacro definitivo'); sdIntro(); }
function sdIntro() {
  const x = EXX.el, run = sdRunning(), last = sdLastRun(); let sel = sdSelTs();
  x.innerHTML = exHead('Simulacro definitivo', 'Entero, por parciales o por temas') + '<div class="sdbody"><div class="sdinner">' +
    '<div class="eyebrow">$ simulacro --definitivo</div><h2 class="steph">El simulacro definitivo</h2>' +
    '<p class="lead">' + SDEF.length + ' preguntas, diez de cada práctica: test de una respuesta, test de varias respuestas y casos inventados con la terminal, árboles de directorios, permisos, paquetes, cuentas y scripts. Hazlo entero, por parciales o sólo con los temas que quieras.</p>' +
    '<div class="sdsel"><div class="sdselh"><b>¿Qué entra?</b><span id="sdN" aria-live="polite"></span></div><div id="sdScope"></div></div>' +
    '<ul class="sdrules"><li><b>+1</b><span>cada acierto. Todas las preguntas valen lo mismo: la nota es (aciertos − fallos ÷ 3) ÷ preguntas × 10.</span></li><li><b>−⅓</b><span>cada fallo: tres fallos quitan un acierto.</span></li><li><b>0</b><span>las que dejes en blanco.</span></li>' +
    '<li><b>[ ]</b><span>en las de <b>varias respuestas</b> sólo puntúa marcar exactamente las correctas.</span></li><li><b>⇄</b><span>muévete hacia delante y hacia atrás, salta desde el panel (primera, última, siguiente sin responder) y cambia tus respuestas hasta entregar.</span></li></ul>' +
    '<p class="small muted" id="sdBest"></p><div class="sdbtns" id="sdBtns"></div><p class="small muted sdkeys">Teclado: <kbd>1</kbd>–<kbd>5</kbd> o <kbd>a</kbd>–<kbd>e</kbd> eligen · <kbd>←</kbd> <kbd>→</kbd> cambian de pregunta · <kbd>Inicio</kbd> <kbd>Fin</kbd> primera y última · <kbd>0</kbd> deja en blanco · <kbd>m</kbd> marca para revisar</p></div></div>';
  const B = $('#sdBtns', x); const mk = (t, cls, fn) => { const b = el('button', 'btn ' + cls, t); b.onclick = () => { SFX.tap(); fn(); }; B.appendChild(b); return b; };
  if (run) mk('Continuar: ' + (run.sc || sdLabel(run.ts)) + ' (' + exDoneN(run) + '/' + run.ids.length + ')', 'acc big', exOpen);
  const goB = mk('', run ? 'ghost' : 'acc big', () => exStart({ kind: 'def', title: 'Simulacro definitivo', pk: 'def', sc: sdLabel(sel), ts: sel.slice(), ids: SDEF.filter(id => sel.includes(qT(Q[id]))) })); goB.id = 'sdGo';
  if (last) mk('Ver la última corrección: ' + sdLabel(last.ts) + ' (' + fmt2(exScore(last).nota) + ')', 'ghost', () => exResult(last));
  const draw = () => {
    const n = SDEF.filter(id => sel.includes(qT(Q[id]))).length;
    $('#sdN', x).textContent = n ? n + ' preguntas · ' + sdLabel(sel) : 'Elige al menos un tema';
    goB.disabled = !n; goB.textContent = !n ? 'Elige al menos un tema' : (run ? 'Descartar el actual y empezar: ' : 'Empezar: ') + n + ' preguntas';
    const ex = S.exams.filter(e => e.pk === 'def' && (e.sc || sdLabel()) === sdLabel(sel));
    $('#sdBest', x).textContent = n && ex.length ? 'Con esta selección: ' + ex.length + (ex.length === 1 ? ' intento' : ' intentos') + ' · mejor nota ' + fmt2(Math.max.apply(null, ex.map(e => e.pen))) : '';
  };
  $('#sdScope', x).appendChild(scopePicker(sel, v => { sel = v; S.sdSel = v.slice(); save(); draw(); }));
  draw();
  x.onclick = e => { const a = e.target.closest('[data-a]'); if (a && a.dataset.a === 'close') exClose(); };
  setTimeout(() => { const f = $('#sdBtns .btn', x); if (f) f.focus({ preventScroll: true }); }, 30);
}

/* ================= BANCOS DE PREGUNTAS =================
   Cada pregunta está en un banco según tu último intento: falladas, acertadas o no vistas (sin intentar todavía).
   Se filtran por parciales y prácticas (combinables) y por formato. Al acertar una fallada sale el aviso «Respuesta corregida» y pasa a acertadas.
   BK = { st: 'ko' | 'ok' | 'new', ts: [prácticas], fmt: 'test' | 'all', n: longitud de la sesión (0 = todas), more: preguntas listadas } */
const BK = { st: 'ko', ts: SDP.all.slice(), fmt: 'test', n: 20, more: 20 };
const bkSave = persist('-bank', BK);
const BKN = { ko: 'Falladas', ok: 'Acertadas', new: 'No vistas' };
const bkState = id => { const c = S.cards[id]; return !c ? 'new' : c.ok ? 'ok' : 'ko'; };
const bkIn = (q, fmt) => q.unit && (fmt === 'all' || CHOICE.includes(qType(q)));
function bkPool(st, ts, fmt) { return Object.keys(Q).filter(id => { const q = Q[id]; return bkIn(q, fmt) && ts.includes(qT(q)) && (!st || bkState(id) === st); }); }
function bkCounts(fmt) { const c = {}; Object.keys(Q).forEach(id => { const q = Q[id]; if (!bkIn(q, fmt)) return; const t = qT(q); c[t] = c[t] || { ko: 0, ok: 0, new: 0 }; c[t][bkState(id)]++; }); return c; }
function bkGo(st) { BK.st = st; BK.more = 20; bkSave(); PSUB = 'bancos'; if (CUR === 'practicar') vt(renderPractice); else go('practicar'); }
function renderBancos(V) {
  V.appendChild(el('p', 'lead', 'Cada pregunta está en uno de tres bancos según tu último intento. Si la fallas, va a <b>falladas</b>; si después la aciertas, verás «Respuesta corregida» y pasa a <b>acertadas</b>. Las que aún no has intentado están en <b>no vistas</b>.'));
  const C = bkCounts(BK.fmt), sum = (ts, s) => ts.reduce((a, t) => a + ((C[t] || {})[s] || 0), 0), redraw = () => vt(renderPractice);
  const tabs = el('div', 'filters bktabs');
  [['ko', 'var(--bad)'], ['ok', 'var(--ok)'], ['new', 'var(--muted)']].forEach(([k, c]) => { const b = el('button', 'chip', '<i style="--c:' + c + '"></i>' + BKN[k] + ' <small>' + sum(BK.ts, k) + '</small>'); b.setAttribute('aria-pressed', BK.st === k); b.onclick = () => { SFX.tap(); BK.st = k; BK.more = 20; bkSave(); redraw(); }; tabs.appendChild(b); });
  V.appendChild(tabs);
  const p = el('div', 'panel bkpanel');
  p.appendChild(scopePicker(BK.ts, v => { BK.ts = v; BK.more = 20; bkSave(); redraw(); }, t => (C[t] || {})[BK.st] || 0));
  const fr = el('div', 'filters'); fr.appendChild(el('span', 'sdlbl', 'Formato'));
  [['test', 'Sólo tipo test'], ['all', 'Todos los formatos']].forEach(([k, l]) => { const c = el('button', 'chip', l); c.setAttribute('aria-pressed', BK.fmt === k); c.onclick = () => { SFX.tap(); BK.fmt = k; bkSave(); redraw(); }; fr.appendChild(c); });
  p.appendChild(fr);
  // reparto por parciales y prácticas: cada cifra abre ese banco con esa práctica (o ese parcial)
  const tb = el('div', 'tbl bktbl'); let h = '<table><thead><tr><th>Práctica</th><th>Falladas</th><th>Acertadas</th><th>No vistas</th></tr></thead><tbody>';
  const cell = (ts, s, n) => '<td><button class="linkbtn" data-ts="' + ts + '" data-st="' + s + '" aria-label="' + BKN[s] + ' de ' + ts.split(',').map(t => '' + PN(t)).join(', ') + ': ' + n + '">' + n + '</button></td>';
  PARC.forEach(([pk, pl]) => { h += '<tr class="bkpar"><th scope="row">' + pl + '</th>' + ['ko', 'ok', 'new'].map(s => cell(SDP[pk].join(','), s, sum(SDP[pk], s))).join('') + '</tr>';
    SDP[pk].forEach(t => { const u = unitOf('u' + t); h += '<tr' + (BK.ts.includes(t) ? ' class="on"' : '') + '><td><i style="--c:' + (UC['u' + t] || 'var(--accent)') + '"></i>' + PN(t) + (u ? ' <span class="muted small">' + esc(u.title) + '</span>' : '') + '</td>' + ['ko', 'ok', 'new'].map(s => cell(String(t), s, (C[t] || {})[s] || 0)).join('') + '</tr>'; }); });
  tb.innerHTML = h + '</tbody></table>';
  tb.onclick = e => { const b = e.target.closest('button[data-ts]'); if (!b) return; SFX.tap(); BK.ts = b.dataset.ts.split(',').map(Number); BK.st = b.dataset.st; BK.more = 20; bkSave(); redraw(); };
  const det = el('details', 'bkdet'); det.innerHTML = '<summary>Reparto por parciales y prácticas</summary>'; det.appendChild(tb); p.appendChild(det);
  V.appendChild(p);
  const ids = bkPool(BK.st, BK.ts, BK.fmt);
  const act = el('div', 'panel sdcta bkact'); act.innerHTML = '<div><div class="eyebrow">' + BKN[BK.st].toLowerCase() + ' · ' + esc(scopeLabel(BK.ts)) + '</div><h3>' + ids.length + (ids.length === 1 ? ' pregunta' : ' preguntas') + '</h3><p class="small muted">' +
    (BK.st === 'ko' ? 'Respóndelas otra vez: cada una que aciertes sale de aquí y pasa a acertadas.' : BK.st === 'ok' ? 'Repásalas para que no se olviden; si fallas una, vuelve a falladas.' : 'Aún no las has intentado. Al responderlas pasan a acertadas o a falladas.') + '</p></div>';
  if (ids.length) {
    const box = el('div', 'bkgo'), nr = el('div', 'filters'); nr.appendChild(el('span', 'sdlbl', 'Cuántas'));
    const N = BK.n && BK.n < ids.length ? BK.n : 0;
    [10, 20, 40].filter(n => n < ids.length).concat(0).forEach(n => { const c = el('button', 'chip', n ? String(n) : 'Todas · ' + ids.length); c.setAttribute('aria-pressed', N === n); c.onclick = () => { SFX.tap(); BK.n = n; bkSave(); redraw(); }; nr.appendChild(c); });
    const cfg = live => ({ kind: 'bank', title: BKN[BK.st] + (live ? '' : ' · como examen'), pk: 'bank', sc: scopeLabel(BK.ts), ts: BK.ts.slice(), live, ids: shuffle(ids).slice(0, N || ids.length) });
    const row = el('div', 'row'), a = el('button', 'btn acc', 'Practicar con corrección inmediata'), b = el('button', 'btn ghost', 'Hacerlas como examen');
    a.onclick = () => { SFX.tap(); exStart(cfg(true)); }; b.onclick = () => { SFX.tap(); exStart(cfg(false)); };
    row.append(a, b); box.append(nr, row); act.appendChild(box);
  }
  V.appendChild(act);
  if (!ids.length) { V.appendChild(el('p', 'muted', BK.st === 'ko' ? 'No tienes falladas con este filtro.' : 'No hay preguntas con este filtro.')); return; }
  const list = el('div', 'qlist'); ids.slice(0, BK.more).forEach(id => list.appendChild(listCard(Q[id]))); V.appendChild(list);
  if (ids.length > BK.more) { const m = el('button', 'btn ghost', 'Mostrar ' + Math.min(20, ids.length - BK.more) + ' más (quedan ' + (ids.length - BK.more) + ')'); m.onclick = () => { BK.more += 20; bkSave(); const y = scrollY; vt(renderPractice); requestAnimationFrame(() => scrollTo({ top: y })); }; V.appendChild(m); }
}

/* ================= ARRANQUE ================= */
window.SA = { ex: { start: exStart, open: exOpen, run: () => S.exRun, last: k => (S.exLast || {})[k], close: exClose }, bank: { go: bkGo, pool: bkPool, state: bkState }, cap: { sim: ts => capSim(ts), list: () => CAPQ }, repaso:{ burst: (k, t) => rqBurst(k, t), dump: () => rqDump(), items: ts => rqItems(ts) }, backup: { save: exportProgress, load: loadBackup, parse: parseBackup }, sync: { start: startSync, flush: syncNow, state: () => SY }, save: () => save(), openLesson, openSession, openPlayer, go, ui: { $, $$, el, esc, shuffle, pick, DAY, fmt2, mmss, toast, addXP, sheet, REDUCED, SFX, confetti, dly, vt, header }, Q, LESSONS, S: () => S, cur: () => PL && PL.queue[PL.i], startTestOut, unitTestOut, startPlacement, lessonSheet, packs: { set: setPackDone, get: id => S.packs[id], exam: id => packExam(PACKS.find(p => p.id === id)) } };
header(); $('#pSound').setAttribute('aria-pressed', S.sound);
let start = 'inicio'; try { start = localStorage.getItem(LS + '-tab') || 'inicio'; } catch (e) { /* */ }
if (location.hash && $('#v-' + location.hash.slice(1))) start = location.hash.slice(1);
if (!$('#v-' + start)) start = 'inicio';
CUR = start; $$('.view').forEach(x => x.hidden = x.id !== 'v-' + start); $$('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.view === start)); applyTheme(); mundo(start); entrada(); render(start); moveInd();
BOOTED = true;
Promise.race([startSync(), new Promise(r => setTimeout(r, 2500))]).then(() => { if (!S.onboarded && !navigator.webdriver && !$('#entrada') && CUR !== 'teoria') setTimeout(onboarding, 200); });
})();
