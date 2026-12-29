/* sudo aprobar · motor de ejercicios de teoría
 * TEO.alg      funciones puras (sin DOM): cada una devuelve también `pasos`, que bastan para pintar un diagrama.
 * TEO.gen      generadores: TEO.gen[tipo] = { n, t, l, metodo, errores, make(dif, rnd) }.
 * TEO.gradeEj  corrección tolerante de los campos de un ejercicio.
 * Las convenciones de la asignatura van comentadas junto a cada algoritmo.
 */
window.TEO = window.TEO || {};
TEO.alg = TEO.alg || {};
TEO.gen = TEO.gen || {};

/* ───────────────────────── utilidades comunes y corrección ───────────────────────── */
(function () {
  'use strict';
  const U = TEO.ejU = {};
  const NB = ' ';

  // Generador de números pseudoaleatorios con semilla (mulberry32): rng(7) → función que da 0 ≤ x < 1
  U.rng = function (seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  U.ri = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
  U.pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
  U.shuffle = function (rnd, arr) {
    const r = arr.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const x = r[i]; r[i] = r[j]; r[j] = x; }
    return r;
  };
  // Repite fn hasta que ok(resultado); si no lo consigue, devuelve el último
  U.busca = function (fn, ok, max) {
    let r;
    for (let i = 0; i < (max || 60); i++) { r = fn(); if (ok(r)) return r; }
    return r;
  };

  // Número con coma decimal y espacio de millares a partir de 10 000. Sin ceros sobrantes salvo fijo=true.
  U.num = function (x, d, fijo) {
    if (d === undefined) d = 2;
    const neg = x < 0;
    let s = (Math.round((Math.abs(x) + 1e-12) * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d);
    if (!fijo && s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    let [e, f] = s.split('.');
    if (e.length > 4) e = e.replace(/\B(?=(\d{3})+$)/g, NB);
    return (neg && Number(s) !== 0 ? '−' : '') + e + (f ? ',' + f : '');
  };
  // Notación científica: 4,46 · 10<sup>−6</sup>
  U.sci = function (x, d) {
    if (x === 0) return '0';
    let e = Math.floor(Math.log10(Math.abs(x)) + 1e-12), m = x / Math.pow(10, e);
    if (Math.abs(m) >= 9.9995) { m /= 10; e++; }
    return U.num(m, d === undefined ? 2 : d) + ' · 10<sup>' + (e < 0 ? '−' : '') + Math.abs(e) + '</sup>';
  };
  U.tabla = (cab, filas) => '<div class="tbl"><table><tr>' + cab.map(c => '<th>' + c + '</th>').join('') + '</tr>' +
    filas.map(f => '<tr>' + f.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table></div>';
  U.lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  U.ul = a => '<ul>' + a.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  U.p = s => '<p>' + s + '</p>';
  U.suma = a => a.reduce((x, y) => x + y, 0);
  U.media = a => U.suma(a) / a.length;
  U.log2 = x => { let b = 0; while (Math.pow(2, b) < x) b++; return b; };      // bits para numerar x elementos
  // Tamaño legible en potencias de 2
  U.tam = function (b) {
    const u = ['bytes', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];
    let i = 0;
    while (b >= 1024 && i < 5 && Number.isInteger(b / 1024 * 8)) { b /= 1024; i++; }
    return U.num(b, 3) + ' ' + u[i];
  };

  /* Corrección.
   * campo: { l, a: número | ['texto admitido', …], tol, u }
   * - Coma o punto decimal, espacios, separadores de millar, unidades detrás, %, fracciones a/b,
   *   y científica (4,46e-6 · 4,46·10^-6 · 4.46x10⁻⁶).
   * - Si se escribe una unidad de la misma familia (ms, µs, KiB…) se convierte a la del campo;
   *   si es de otra familia, no vale.
   * - «1.234» es ambiguo: se admite como 1234 y como 1,234. */
  const FAM = {
    t: { ns: 1e-9, 'µs': 1e-6, us: 1e-6, ms: 1e-3, s: 1, seg: 1, segundos: 1, min: 60, h: 3600, horas: 3600 },
    b: { b: 1, byte: 1, bytes: 1, kib: 1024, mib: 1048576, gib: 1073741824, tib: 1099511627776,
      kb: [1000, 1024], mb: [1e6, 1048576], gb: [1e9, 1073741824], tb: [1e12, 1099511627776] }
  };
  function unidad(u) {
    u = String(u || '').toLowerCase().replace(/μ/g, 'µ').replace(/\s+/g, '').replace(/[.·]$/, '');
    for (const f in FAM) if (Object.prototype.hasOwnProperty.call(FAM[f], u)) return { f, v: [].concat(FAM[f][u]), u };
    return null;
  }
  const SUP = { '⁻': '-', '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  function simples(s) { // interpretaciones de un número sin exponente
    s = s.replace(/\s/g, '');
    if (!/^[+-]?[\d.,]*\d[\d.,]*$/.test(s)) return [];
    const r = [], sg = s[0] === '-' ? -1 : 1, c = s.replace(/^[+-]/, '');
    const p = (c.match(/\./g) || []).length, k = (c.match(/,/g) || []).length;
    const mete = x => { if (x !== '' && !isNaN(+x)) r.push(sg * +x); };
    if (!p && !k) mete(c);
    else if (p && k) { // el último separador es el decimal
      const dec = c.lastIndexOf('.') > c.lastIndexOf(',') ? '.' : ',', mil = dec === '.' ? ',' : '.';
      if ((dec === '.' ? p : k) === 1) mete(c.split(mil).join('').replace(dec, '.'));
    } else {
      const sep = p ? '.' : ',', n = p || k;
      if (n === 1) mete(c.replace(sep, '.'));
      if (new RegExp('^[1-9]\\d{0,2}(\\' + sep + '\\d{3})+$').test(c)) mete(c.split(sep).join(''));
    }
    return r;
  }
  function interpreta(txt) { // → { vals:[…], u:{f,v}|null } o null
    let s = String(txt === undefined || txt === null ? '' : txt).trim().replace(/[−–]/g, '-').replace(/[   ]/g, ' ');
    s = s.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + m.split('').map(c => SUP[c]).join('')).replace(/^[≈~=]\s*/, '');
    if (!s) return null;
    let m = s.match(/^([+-]?[\d.,\s]*\d)\s*(?:[·x×*]\s*10\s*\^\s*\(?\s*([+-]?\d+)\s*\)?|e\s*([+-]?\d+))?\s*(?:\/\s*([\d.,]+))?\s*(%|[a-zA-Zµμáéíóúñ][\wµμáéíóúñ./· ]*)?$/i);
    if (!m) { const n = s.match(/^10\s*\^\s*\(?\s*([+-]?\d+)\s*\)?\s*(\D*)$/); if (!n) return null; m = [0, '1', n[1], undefined, undefined, n[2]]; }
    let v = simples(m[1]);
    const ex = m[2] !== undefined ? +m[2] : m[3] !== undefined ? +m[3] : 0;
    if (ex) v = v.map(x => x * Math.pow(10, ex));
    if (m[4]) { const d = simples(m[4]); v = v.flatMap(x => d.filter(y => y).map(y => x / y)); }
    return v.length ? { vals: v, u: m[5] ? unidad(m[5]) : null } : null;
  }
  const txtN = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

  U.lee = interpreta;
  U.okCampo = function (f, dado) {
    if (Array.isArray(f.a)) {
      const d = txtN(dado), j = d.replace(/ /g, '');
      if (!j) return false;
      // Las secuencias admiten cualquier separador; sin separador solo si cada elemento es de un carácter
      return f.a.some(a => { const n = txtN(a); return n === d || (n.split(' ').every(x => x.length === 1) && n.replace(/ /g, '') === j) || (/[a-z]/.test(n) && n.replace(/ /g, '') === j); });
    }
    const r = interpreta(dado);
    if (!r) return false;
    const tol = (f.tol || 0) + Math.abs(f.a) * 1e-9 + 1e-12;
    let fac = [1];
    const uc = unidad(f.u);
    if (r.u && uc) {
      if (r.u.f !== uc.f) return false;
      if (r.u.u !== uc.u) fac = r.u.v.flatMap(x => uc.v.map(y => x / y));
    }
    return r.vals.some(x => fac.some(k => Math.abs(x * k - f.a) <= tol));
  };
  // Texto de la solución de un campo
  U.solCampo = f => (Array.isArray(f.a) ? f.a[0] : f.a !== 0 && Math.abs(f.a) < 1e-3 ? U.sci(f.a) : U.num(f.a, f.d === undefined ? 4 : f.d)) + (f.u ? (f.u === '%' ? NB : ' ') + f.u : '');

  /* gradeEj(ej, respuestas) → { ok, n, total, nota (0–1), campos:[{ ok, dado, vacio, sol }] }
   * respuestas: array de textos, en el orden de ej.f (también admite un objeto por índice). */
  TEO.gradeEj = function (ej, respuestas) {
    const campos = ej.f.map((f, i) => {
      const dado = respuestas && respuestas[i] !== undefined && respuestas[i] !== null ? String(respuestas[i]) : '';
      return { ok: U.okCampo(f, dado), dado, vacio: !dado.trim(), sol: U.solCampo(f) };
    });
    const n = campos.filter(c => c.ok).length;
    return { ok: n === campos.length, n, total: campos.length, nota: campos.length ? n / campos.length : 0, campos };
  };
})();

/* ───────────────────────── Tema 4 · Planificación de procesos ─────────────────────────
 * Reglas de las trazas:
 *  R1  En cada instante se atienden todos los sucesos (llegadas, fines de ráfaga y de E/S, cuantos agotados) y después se elige.
 *  R2  Si coinciden, entran en la cola: primero los que llegan, luego los que se desbloquean y al final el expulsado.
 *      Entre dos que llegan (o se desbloquean) a la vez, va antes el que figura antes en la tabla.
 *  R3  A igualdad de criterio gana el que llegó antes al sistema. SRT y prioridad apropiativa expulsan solo si el otro es
 *      ESTRICTAMENTE mejor.
 *  E/S Un dispositivo atiende una petición cada vez, por orden; empieza al pedirla si está libre. Al acabar, vuelve al final de la cola.
 *  c   El cambio de proceso solo cuesta si se declara: c unidades cada vez que la unidad de proceso pasa a un proceso distinto
 *      del último; en el instante 0 no hay cambio.
 *  HRN, SJF y FIFO son no apropiativos. Tasa de HRN = (w + s) / s.
 *  RR  Si al agotar el cuanto no espera nadie, sigue con un cuanto nuevo.
 *  Multinivel: cuantos 1, 2 y 4; se expulsa solo al agotar el cuanto y se baja un nivel, salvo que no espere nadie.
 *      Variante b (opt.expulsa): quien llega a un nivel superior expulsa; el expulsado va al final de su cola sin bajar.
 *      opt.ascenso = S: cada S unidades todos vuelven al nivel 0 (primero los que ya estaban).
 *  Métricas: F = fin − llegada; R = primera ejecución − llegada; P = F / t;
 *      E = solo cola de listos, así que F = E + t + (espera del dispositivo + E/S).
 *      Ojo: algunos problemas suman a E la cola del dispositivo. Aquí van aparte: `espera` y `esperaDisp`.
 *  Prioridades: número menor = más prioridad (se dice siempre en el enunciado). */
(function () {
  'use strict';
  const U = TEO.ejU, A = TEO.alg, G = TEO.gen, num = U.num;
  const ALIAS = { FIFO: 'FCFS', SRT: 'SRTF', HRN: 'HRRN', PRIO: 'PRI', MULTINIVEL: 'MLFQ' };
  const NOM = { FCFS: 'FIFO (FCFS)', SJF: 'SJF', SRTF: 'SRT', RR: 'turno rotatorio (RR)', PRI: 'prioridad no apropiativa', PRIP: 'prioridad apropiativa', HRRN: 'HRN', MLFQ: 'colas multinivel con retroalimentación' };
  U.nomAlg = a => NOM[ALIAS[a] || a];

  /* cpu(procs, alg, q, opt)
   * procs: [['P1', llegada, ráfaga, prioridad?], …]; ráfaga: número o [cpu, es, cpu, …], con es = número o ['disco', número]
   * alg: FCFS SJF SRTF RR PRI PRIP HRRN MLFQ (y alias FIFO SRT HRN); q: cuanto (en MLFQ, [1,2,4])
   * opt: { c: coste del cambio, propio: true (cada proceso, su dispositivo), expulsa: true, ascenso: S }
   * → { gantt:[{p,de,a,tipo:'cpu'|'cambio'|'ocio',nivel}], disp:{nombre:[{p,de,a}]}, porProceso:[…], medias, sistema, pasos }
   * paso: { t, hasta, sucesos:[texto], elige:'P1'|null, nuevo:bool, cambio:bool, por:texto, cola:['P2'], colas:[[],[],[]] (MLFQ),
   *         nivel, resta:{P1:3}, disp:[{d,usa,cola}] } */
  A.cpu = function (procs, alg, q, opt) {
    opt = opt || {};
    const al = ALIAS[alg] || alg, c = opt.c || 0, ML = al === 'MLFQ';
    if (!NOM[al]) throw new Error('Algoritmo desconocido: ' + alg);
    const cuantos = ML ? (Array.isArray(q) ? q : [1, 2, 4]) : null;
    const P = procs.map((p, i) => {
      const r = (Array.isArray(p[2]) ? p[2] : [p[2]]).map((x, j) => j % 2 ? { d: Array.isArray(x) ? x[0] : opt.propio ? 'E/S de ' + p[0] : 'E/S', t: Array.isArray(x) ? x[1] : x } : { t: x });
      return { n: p[0], ll: p[1], r, pr: p[3] === undefined ? 0 : p[3], i, k: 0, resta: r[0].t, ini: null, fin: null, nivel: 0, listo: 0, espD: 0, pide: 0 };
    });
    const colas = (ML ? cuantos : [0]).map(() => []), dev = {};
    P.forEach(p => p.r.forEach(x => { if (x.d) dev[x.d] = dev[x.d] || { usa: null, fin: 0, cola: [], g: [] }; }));
    const gantt = [], pasos = [];
    let t = 0, run = null, qd = 0, camb = null, ult = null, cambios = 0, perdido = 0;
    const niv = p => ML ? p.nivel : 0;
    const mete = p => { p.listo = t; colas[niv(p)].push(p); };
    const hay = () => colas.some(x => x.length);
    const cuanto = () => ML ? cuantos[run.nivel] : al === 'RR' ? q : Infinity;
    const anota = (p, de, a, tipo, nivel) => {
      if (a <= de) return;
      const u = gantt[gantt.length - 1];
      if (u && u.p === p && u.tipo === tipo && u.nivel === nivel && u.a === de) u.a = a;
      else gantt.push({ p, de, a, tipo, nivel });
    };
    // criterio: menor es mejor; desempata la llegada y luego la tabla (R3)
    const crit = {
      SJF: p => p.resta, SRTF: p => p.resta, PRI: p => p.pr, PRIP: p => p.pr,
      HRRN: p => -((t - p.listo) + p.resta) / p.resta
    }[al];
    const mejor = () => {
      if (ML) return colas.find(x => x.length)[0];
      if (!crit) return colas[0][0];
      return colas[0].slice().sort((x, y) => { const d = crit(x) - crit(y); return Math.abs(d) > 1e-12 ? d : x.ll - y.ll || x.i - y.i; })[0];
    };
    const porque = p => {
      const otros = colas[0].length > 1;
      switch (al) {
        case 'FCFS': case 'RR': return otros ? 'es la cabeza de la cola' : 'es el único listo';
        case 'SJF': return !otros ? 'es el único listo' : 'ráfaga más corta: ' + colas[0].map(x => x.n + ' ' + x.resta).join(', ');
        case 'SRTF': return !otros ? 'es el único listo' : 'menor tiempo restante: ' + colas[0].map(x => x.n + ' ' + x.resta).join(', ');
        case 'PRI': case 'PRIP': return !otros ? 'es el único listo' : 'más prioridad (número menor): ' + colas[0].map(x => x.n + ' ' + x.pr).join(', ');
        case 'HRRN': return !otros ? 'es el único listo' : 'mayor tasa (w + s)/s: ' + colas[0].map(x => x.n + ' (' + num(t - x.listo) + ' + ' + x.resta + ')/' + x.resta + ' = ' + num(1 + (t - x.listo) / x.resta, 2, true)).join('; ');
        default: return 'cabeza del nivel ' + p.nivel + ', el más alto no vacío';
      }
    };
    const arranca = d => { const x = dev[d]; if (!x.usa && x.cola.length) { const p = x.cola.shift(); x.usa = p; x.fin = t + p.r[p.k].t; p.espD += t - p.pide; x.g.push({ p: p.n, de: t, a: x.fin }); } };
    let vueltas = 0;
    while (P.some(p => p.fin === null)) {
      if (++vueltas > 20000) throw new Error('cpu: la simulación no termina');
      const suc = [];
      let nuevo = false, por = '';
      // 1 · llegan
      P.forEach(p => { if (p.ll === t) { p.nivel = 0; mete(p); suc.push('llega ' + p.n); } });
      // 2 · se desbloquean
      const libres = [];
      for (const d in dev) { const x = dev[d]; if (x.usa && x.fin === t) { libres.push(x.usa); x.usa = null; } }
      libres.sort((a, b) => a.i - b.i).forEach(p => { if (p.k === p.r.length - 1) { p.fin = t; suc.push('termina ' + p.n + ' al acabar su E/S'); return; } p.k++; p.resta = p.r[p.k].t; mete(p); suc.push(p.n + ' termina su E/S y vuelve a listos'); });
      // 3 · ascenso periódico
      if (ML && opt.ascenso && t > 0 && t % opt.ascenso === 0) {
        for (let i = 1; i < colas.length; i++) { colas[i].forEach(p => { p.nivel = 0; colas[0].push(p); }); colas[i].length = 0; }
        if (run) { run.nivel = 0; if (run.resta > 0) qd = 0; }
        suc.push('ascenso: todos al nivel 0');
      }
      // 4 · el que se ejecuta termina, pide E/S o agota el cuanto
      if (camb && camb.hasta === t) { run = camb.p; qd = 0; camb = null; if (run.ini === null) run.ini = t; suc.push('acaba el cambio de proceso'); }
      else if (run && run.resta === 0) {
        if (run.k === run.r.length - 1) { run.fin = t; suc.push('termina ' + run.n); }
        else { run.k++; run.pide = t; dev[run.r[run.k].d].cola.push(run); suc.push(run.n + ' pide ' + run.r[run.k].d); }
        run = null;
      } else if (run && qd === cuanto()) {
        if (hay()) {
          const baja = ML && run.nivel < colas.length - 1;
          if (baja) run.nivel++;
          mete(run); suc.push(run.n + ' agota su cuanto' + (baja ? ' y baja al nivel ' + run.nivel : ' y vuelve al final de la cola')); run = null;
        } else { qd = 0; suc.push(run.n + ' agota su cuanto, pero no espera nadie: sigue'); }
      }
      for (const d in dev) arranca(d);
      // 5 · expulsión por criterio
      if (run && hay()) {
        const m = mejor();
        if ((al === 'SRTF' || al === 'PRIP') && crit(m) < crit(run)) {
          suc.push(m.n + ' (' + crit(m) + ') expulsa a ' + run.n + ' (' + crit(run) + ')'); mete(run); run = null;
        } else if (ML && opt.expulsa && m.nivel < run.nivel) {
          suc.push(m.n + ', en el nivel ' + m.nivel + ', expulsa a ' + run.n); mete(run); run = null;
        }
      }
      // 6 · elección
      if (!run && !camb && hay()) {
        const p = mejor();
        por = porque(p);
        const col = colas[niv(p)]; col.splice(col.indexOf(p), 1);
        nuevo = true;
        if (ult && ult !== p) cambios++;
        if (c && ult && ult !== p) { camb = { p, hasta: t + c }; perdido += c; }
        else { run = p; qd = 0; if (p.ini === null) p.ini = t; }
        ult = p;
      }
      // próximo suceso
      let s = Infinity;
      P.forEach(p => { if (p.ll > t) s = Math.min(s, p.ll); });
      for (const d in dev) if (dev[d].usa) s = Math.min(s, dev[d].fin);
      if (camb) s = Math.min(s, camb.hasta);
      if (run) s = Math.min(s, t + run.resta, t + cuanto() - qd);
      if (ML && opt.ascenso && P.some(p => p.fin === null)) s = Math.min(s, (Math.floor(t / opt.ascenso) + 1) * opt.ascenso);
      const fin = !isFinite(s) || !P.some(p => p.fin === null);
      const resta = {}; P.forEach(p => { if (p.ll <= t && p.fin === null) resta[p.n] = p.r.reduce((a, x, j) => a + (j % 2 ? 0 : j > p.k ? x.t : j === p.k ? p.resta : 0), 0); });
      const paso = { t, hasta: fin ? t : s, sucesos: suc, elige: run ? run.n : camb ? camb.p.n : null, nuevo, cambio: !!camb, por,
        cola: [].concat(...colas).map(p => p.n), nivel: ML && (run || camb) ? (run || camb.p).nivel : undefined, resta,
        disp: Object.keys(dev).map(d => ({ d, usa: dev[d].usa ? dev[d].usa.n : null, cola: dev[d].cola.map(p => p.n) })) };
      if (ML) paso.colas = colas.map(x => x.map(p => p.n));
      pasos.push(paso);
      if (fin) break;
      if (run) { anota(run.n, t, s, 'cpu', ML ? run.nivel : undefined); run.resta -= s - t; qd += s - t; }
      else if (camb) anota(null, t, s, 'cambio', undefined);
      else anota(null, t, s, 'ocio', undefined);
      t = s;
    }
    const porProceso = P.map(p => {
      const tc = U.suma(p.r.filter((x, j) => !(j % 2)).map(x => x.t)), te = U.suma(p.r.filter((x, j) => j % 2).map(x => x.t)), F = p.fin - p.ll;
      return { n: p.n, llegada: p.ll, t: tc, tES: te, inicio: p.ini, fin: p.fin, retorno: F, espera: F - tc - te - p.espD, esperaDisp: p.espD, respuesta: p.ini - p.ll, normalizado: F / tc };
    });
    const medias = {}; ['retorno', 'espera', 'esperaDisp', 'respuesta', 'normalizado'].forEach(k => { medias[k] = U.media(porProceso.map(p => p[k])); });
    const fin = Math.max(...P.map(p => p.fin)), ocup = U.suma(porProceso.map(p => p.t));
    const disp = {}, utilDisp = {};
    for (const d in dev) { disp[d] = dev[d].g; utilDisp[d] = U.suma(dev[d].g.map(x => x.a - x.de)) / fin; }
    return { alg: al, gantt, disp, porProceso, medias, sistema: { fin, ocupada: ocup, util: ocup / fin, utilDisp, cambios, perdido, productividad: P.length / fin }, pasos };
  };

  /* cpuInt(procs, opt): turno rotatorio con rutinas de interrupción, con la forma del examen.
   * Turno rotatorio cuyo cuanto se mide en interrupciones de reloj. El reloj interrumpe en 0, T, 2T…; cada rutina ocupa 1 unidad, siempre
   * antes que cualquier proceso, por prioridad IH (fin de E/S) > IR (reloj) > IS (pedir E/S o terminar). La IR número `cuanto` de un turno
   * quita la unidad de proceso si el proceso no ha acabado su ráfaga. La E/S empieza al acabar la IS que la pide. El desbloqueado entra
   * al principio (opt.alFinal: al final) de la cola. El fin de un proceso es el de su última unidad, sin contar la IS.
   * opt: { reloj:4, cuanto:2, alFinal:false } → { unidades:['IR','P1',…], es:[{p,de,a}], porProceso, medias, sistema:{fin,util,ir,is,ih,cambios}, pasos, colaDisp } */
  A.cpuInt = function (procs, opt) {
    opt = opt || {};
    const T = opt.reloj || 4, Q = opt.cuanto || 2;
    const P = procs.map((p, i) => ({ n: p[0], r: [].concat(p[2]), i, k: 0, resta: [].concat(p[2])[0], ini: null, fin: null }));
    const cola = P.slice(), un = [], es = [], pasos = [], cnt = { IR: 0, IS: 0, IH: 0 };
    let run = null, irs = 0, pendIR = 0, pendIS = null, pendIH = [], disp = null, colaD = [], ult = null, cambios = 0, colaDisp = false;
    const pon = t => { if (!disp && colaD.length) { const p = colaD.shift(); disp = { p, fin: t + p.r[p.k] }; es.push({ p: p.n, de: t, a: disp.fin }); } };
    const acabado = () => P.every(p => p.fin !== null) && !pendIS && !pendIR && !pendIH.length;
    for (let t = 0; t < 5000; t++) {
      if (acabado()) break;
      if (t % T === 0) pendIR++;
      if (disp && disp.fin === t) { pendIH.push(disp.p); disp = null; pon(t); }
      let u, txt;
      if (pendIH.length) {
        const p = pendIH.shift(); p.k++; p.resta = p.r[p.k];
        if (opt.alFinal) cola.push(p); else cola.unshift(p);
        u = 'IH'; txt = 'fin de la E/S de ' + p.n + ': pasa a listo, al ' + (opt.alFinal ? 'final' : 'principio') + ' de la cola';
      } else if (pendIR) {
        pendIR--; u = 'IR'; txt = 'interrupción de reloj';
        if (run && !pendIS) { irs++; txt += ' número ' + irs + ' del turno de ' + run.n; if (irs === Q) { cola.push(run); txt += ': agota el cuanto y vuelve al final'; run = null; } }
      } else if (pendIS) {
        const p = pendIS; pendIS = null; u = 'IS';
        if (p.k === p.r.length - 1) txt = 'termina ' + p.n;
        else { p.k++; txt = p.n + ' pide la E/S, que empieza en ' + (t + 1); colaD.push(p); if (disp) colaDisp = true; }
        run = null;
        if (colaD.length && !disp && colaD[0] === p) pon(t + 1);
      } else {
        if (!run && cola.length) { run = cola.shift(); irs = 0; if (ult && ult !== run) cambios++; ult = run; if (run.ini === null) run.ini = t; txt = 'se elige a ' + run.n; } else txt = run ? 'sigue ' + run.n : 'nadie está listo';
        u = run ? run.n : '–';
        if (run) { run.resta--; if (!run.resta) { pendIS = run; if (run.k === run.r.length - 1) run.fin = t + 1; } }
      }
      if (cnt[u] !== undefined) cnt[u]++;
      un.push(u);
      pasos.push({ t, hasta: t + 1, u, txt, cola: cola.map(p => p.n), es: disp && disp.fin > t ? disp.p.n : null });
    }
    const porProceso = P.map(p => { const tc = U.suma(p.r.filter((x, j) => !(j % 2))), te = U.suma(p.r.filter((x, j) => j % 2)); return { n: p.n, llegada: 0, t: tc, tES: te, inicio: p.ini, fin: p.fin, retorno: p.fin, espera: p.fin - tc - te, respuesta: p.ini, normalizado: p.fin / tc }; });
    const medias = {}; ['retorno', 'espera', 'respuesta', 'normalizado'].forEach(k => { medias[k] = U.media(porProceso.map(p => p[k])); });
    const util = U.suma(porProceso.map(p => p.t));
    return { unidades: un, es, porProceso, medias, sistema: { fin: un.length, ocupada: util, util: util / un.length, ir: cnt.IR, is: cnt.IS, ih: cnt.IH, cambios }, pasos, colaDisp };
  };

  /* Estimación de la ráfaga: τ(n+1) = α · t(n) + (1 − α) · τ(n) → { tau:[τ1, τ2, …], pasos } */
  A.rafaga = function (obs, alfa, tau1) {
    const tau = [tau1], pasos = [];
    obs.forEach((x, i) => { const v = alfa * x + (1 - alfa) * tau[i]; tau.push(v); pasos.push({ n: i + 1, t: x, antes: tau[i], despues: v }); });
    return { tau, pasos };
  };
  /* Elección del cuanto: fracción perdida c/(q+c), espera máxima (n−1)(q+c) y turnos que necesita una ráfaga */
  A.cuanto = (q, c, n, rafaga) => ({ perdido: c / (q + c), esperaMax: (n - 1) * (q + c), turnos: rafaga ? Math.ceil(rafaga / q - 1e-12) : undefined });
  /* UNIX 4.3BSD: p_usrpri = 50 + p_cpu/4 + 2·nice; cada segundo p_cpu = p_cpu·2c/(2c+1) + nice. Divisiones enteras. 32 colas de 4 prioridades */
  A.bsd = function (pcpu, nice, carga, seg) {
    const pri = x => Math.min(127, 50 + Math.floor(x / 4) + 2 * nice), pasos = [{ s: 0, pcpu, pri: pri(pcpu), cola: Math.floor(pri(pcpu) / 4) }];
    for (let i = 1; i <= (seg || 0); i++) { pcpu = Math.floor(pcpu * 2 * carga / (2 * carga + 1)) + nice; pasos.push({ s: i, pcpu, pri: pri(pcpu), cola: Math.floor(pri(pcpu) / 4) }); }
    return { pasos, pri: pasos[pasos.length - 1].pri };
  };

  /* ── textos comunes ── */
  const REGLAS = 'En cada instante se atienden primero los sucesos y después se elige. Si en el mismo instante llega un proceso y otro es expulsado, entra antes en la cola el que llega. A igualdad de criterio, se elige el que llegó antes.';
  const REGLAS_ES = 'En cada instante se atienden primero los sucesos y después se elige. Si varios procesos entran a la vez en la cola de listos, lo hacen así: primero los que llegan, después los que se desbloquean y por último el expulsado; a igualdad, va antes el primero de la tabla.';
  const regla = (al, q, opt) => ({
    FCFS: 'no apropiativa: cada proceso conserva la unidad de proceso hasta que termina o se bloquea',
    SJF: 'no apropiativa: al quedar libre la unidad de proceso se elige la ráfaga más corta',
    SRTF: 'apropiativa: el que llega expulsa solo si necesita estrictamente menos de lo que le queda al que se ejecuta',
    RR: 'cuanto de ' + q + (q === 1 ? ' unidad' : ' unidades') + '; si al agotarlo no espera nadie, el proceso sigue',
    HRRN: 'no apropiativa: se elige la mayor tasa (w + s) / s',
    PRI: 'no apropiativa; el número menor es la prioridad más alta',
    PRIP: 'apropiativa; el número menor es la prioridad más alta y solo expulsa una prioridad estrictamente mejor',
    MLFQ: 'tres niveles con cuantos 1, 2 y 4; quien agota el cuanto baja un nivel, salvo que no espere nadie; ' + (opt && opt.expulsa ? 'quien llega a un nivel superior expulsa al que se ejecuta, que vuelve al final de su cola sin bajar' : 'solo se expulsa al agotar el cuanto')
  }[al]);
  const tablaProcs = (pr, conPr) => U.tabla(['Proceso', 'Llegada', 'Tiempo de proceso (t)'].concat(conPr ? ['Prioridad'] : []), pr.map(p => [p[0], p[1], p[2]].concat(conPr ? [p[3]] : [])));
  const ganttTxt = g => g.map(x => (x.p || (x.tipo === 'cambio' ? 'cambio' : 'ociosa')) + ' ' + x.de + '–' + x.a + (x.nivel !== undefined ? ' (nivel ' + x.nivel + ')' : '')).join(' · ');
  const trazaTxt = r => U.ul(r.pasos.filter(s => s.nuevo || s.sucesos.length).map(s => '<b>t = ' + s.t + '</b>: ' + (s.sucesos.join('; ') || 'sin sucesos') + (s.nuevo ? '. Se elige <b>' + s.elige + '</b> (' + s.por + ')' : s.elige ? '. Sigue ' + s.elige : s.hasta > s.t ? '. La unidad de proceso queda ociosa' : '') + (s.cola.length ? '. Esperan: ' + s.cola.join(', ') : '') + '.'));
  const tablaMet = r => U.tabla(['', 'Llegada', 't', 'Fin', 'F', 'E', 'R', 'P'], r.porProceso.map(p => [p.n, p.llegada, p.t, p.fin, p.retorno, p.espera, p.respuesta, num(p.normalizado, 2, true)])
    .concat([['Media', '', '', '', num(r.medias.retorno, 2, true), num(r.medias.espera, 2, true), num(r.medias.respuesta, 2, true), num(r.medias.normalizado, 2, true)]]));
  const cuentaMedia = (r, k, s) => s + ' medio = (' + r.porProceso.map(p => k === 'normalizado' ? num(p[k], 2, true) : p[k]).join(' + ') + ') / ' + r.porProceso.length + ' = <b>' + num(r.medias[k]) + '</b>';
  const solTraza = r => [
    U.p('<b>Traza.</b> Se para solo en los instantes en que ocurre algo.') + trazaTxt(r),
    U.p('<b>Diagrama de la unidad de proceso.</b> ' + ganttTxt(r.gantt)),
    U.p('<b>Métricas.</b> F = fin − llegada; E = F − t; R = primera ejecución − llegada; P = F / t.') + tablaMet(r)
  ];
  TEO.ejU.solTraza = solTraza; TEO.ejU.ganttTxt = ganttTxt;

  const cargaNueva = (rnd, n, rmax, sep) => {
    let t = 0;
    const L = U.pick(rnd, ['P', 'L']);
    return Array.from({ length: n }, (_, i) => { if (i) t += U.ri(rnd, 1, sep); return [L === 'P' ? 'P' + (i + 1) : 'ABCDEF'[i], t, U.ri(rnd, 1, rmax)]; });
  };
  const expulsiones = r => r.pasos.filter(s => s.sucesos.some(x => /expulsa a|vuelve al final|baja al/.test(x))).length;
  const campo = (l, a, u, tol) => ({ l, a, tol: tol === undefined ? (Number.isInteger(a) ? 0 : 0.01) : tol, u });
  const campoMedia = (l, a) => campo(l, a, undefined, 0.011);

  const METODO = ['Anota la política, el cuanto y las reglas de desempate. Si falta alguna, declárala al principio.',
    'Recorre solo los instantes en que pasa algo: llegadas, finales y cuantos agotados.',
    'En cada uno, atiende primero todos los sucesos, escribe la cola de listos y después elige.',
    'Dibuja el diagrama: una fila por proceso y otra para la unidad de proceso, sin solapes.',
    'Saca F = fin − llegada y R = primera ejecución − llegada de cada proceso.',
    'Calcula E = F − t y P = F / t, y después las medias.',
    'Comprueba: los tramos de espera del diagrama suman E, y la unidad de proceso suma todos los t.'];
  const ERR = ['Resolver un empate sin decir qué regla aplicas: con otra regla sale otra traza.',
    'Poner al expulsado delante del que llega en ese mismo instante.',
    'Confundir la casilla con el instante: si ocupas la casilla 9, terminas en el 10.',
    'Restar la ráfaga pero no la llegada al calcular F o E.',
    'Dar la espera E cuando te piden la respuesta R: R solo cuenta hasta la primera ejecución.',
    'Tratar SJF o HRN como si expulsaran: solo deciden cuando la unidad de proceso queda libre.'];

  G.cpu = {
    n: 'Planificar una carga', t: 4, l: 'T4-7', metodo: METODO, errores: ERR,
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const al = U.pick(rnd, dif === 1 ? ['FCFS', 'SJF', 'RR'] : dif === 2 ? ['RR', 'SRTF', 'HRRN', 'SJF'] : ['RR', 'SRTF', 'HRRN', 'PRIP']);
      const conPr = al === 'PRIP', n = dif === 1 ? 3 : dif === 2 ? 4 : 5;
      const x = U.busca(() => {
        const pr = cargaNueva(rnd, n, dif === 1 ? 5 : 7, dif === 1 ? 2 : 3), q = al === 'RR' ? U.ri(rnd, 2, dif === 1 ? 3 : 4) : undefined;
        if (conPr) U.shuffle(rnd, [1, 2, 3, 4, 5]).forEach((v, i) => { if (pr[i]) pr[i].push(v); });
        const r = A.cpu(pr, al, q), f = A.cpu(pr, 'FCFS');
        return { pr, q, r, ok: r.sistema.util === 1 && (al === 'FCFS' || JSON.stringify(r.gantt) !== JSON.stringify(f.gantt)) && (!/SRTF|RR$|PRIP/.test(al) || al === 'HRRN' || expulsiones(r) >= dif - 1) };
      }, v => v.ok, 200);
      const r = x.r, f = [];
      if (dif === 1) r.porProceso.forEach(p => f.push(campo('F de ' + p.n, p.retorno)));
      f.push(campoMedia('Tiempo medio de retorno (F)', r.medias.retorno), campoMedia('Tiempo medio de espera (E)', r.medias.espera), campoMedia('Tiempo medio de respuesta (R)', r.medias.respuesta));
      if (dif > 1) f.push(campoMedia('Penalización media (P = F / t)', r.medias.normalizado));
      const s = solTraza(r);
      s.push(U.p([cuentaMedia(r, 'retorno', 'F'), cuentaMedia(r, 'espera', 'E'), cuentaMedia(r, 'respuesta', 'R')].concat(dif > 1 ? [cuentaMedia(r, 'normalizado', 'P')] : []).join('<br>')));
      return { t: 4, type: 'cpu', dif, org: 'nu', l: G.cpu.l, h: 'Traza con ' + NOM[al],
        q: U.p(U.num(n) + ' procesos sin E/S comparten una unidad de proceso planificada con <b>' + NOM[al] + '</b> (' + regla(al, x.q) + '). El cambio de proceso no cuesta tiempo.') + tablaProcs(x.pr, conPr) +
          U.p(REGLAS) + U.p('Dibuja el diagrama y calcula las métricas.'),
        f, s, w: { w: 'cpu', p: Object.assign({ procs: x.pr, alg: al, algs: conPr ? ['PRIP', 'PRI', 'FCFS'] : al === 'FCFS' ? ['FCFS', 'SJF', 'RR'] : [al, 'FCFS'] }, al === 'RR' ? { q: x.q } : al === 'FCFS' ? { q: 2 } : {}) } };
    }
  };

  G['cpu-comp'] = {
    n: 'Comparar dos políticas', t: 4, l: 'T4-7', metodo: METODO.slice(0, 6).concat(['Compara las medias: SRT y SJF suelen ganar en F y E; el turno rotatorio, en R.']), errores: ERR,
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const par = U.pick(rnd, dif === 1 ? [['FCFS', 'SJF']] : dif === 2 ? [['SJF', 'SRTF'], ['FCFS', 'RR'], ['FCFS', 'SRTF']] : [['SRTF', 'RR'], ['HRRN', 'SRTF'], ['HRRN', 'RR']]);
      const n = dif === 1 ? 3 : 4;
      const x = U.busca(() => {
        const pr = cargaNueva(rnd, n, dif === 1 ? 6 : 8, dif === 1 ? 2 : 3), q = par.includes('RR') ? U.ri(rnd, 1, 3) + (dif === 2 ? 1 : 0) : undefined;
        const r = par.map(a => A.cpu(pr, a, q));
        return { pr, q, r, ok: r[0].sistema.util === 1 && Math.abs(r[0].medias.retorno - r[1].medias.retorno) > 0.2 };
      }, v => v.ok, 200);
      const f = [], s = [];
      x.r.forEach((r, i) => {
        f.push(campoMedia('F medio con ' + NOM[par[i]], r.medias.retorno), campoMedia('E medio con ' + NOM[par[i]], r.medias.espera));
        if (dif > 1) f.push(campoMedia('R medio con ' + NOM[par[i]], r.medias.respuesta));
        s.push(U.p('<b>' + NOM[par[i]] + '.</b> ' + ganttTxt(r.gantt)) + tablaMet(r));
      });
      const g = x.r[0].medias.retorno < x.r[1].medias.retorno ? 0 : 1;
      s.push(U.p('<b>Comparación.</b> ' + NOM[par[g]] + ' da el menor F medio: ' + num(x.r[g].medias.retorno) + ' frente a ' + num(x.r[1 - g].medias.retorno) + '. En respuesta, ' + num(x.r[0].medias.respuesta) + ' con ' + NOM[par[0]] + ' y ' + num(x.r[1].medias.respuesta) + ' con ' + NOM[par[1]] + '.'));
      return { t: 4, type: 'cpu-comp', dif, org: 'nu', l: G['cpu-comp'].l, h: NOM[par[0]] + ' frente a ' + NOM[par[1]],
        q: U.p('Resuelve la misma carga, sin E/S y con una unidad de proceso, con dos políticas:') + U.ul(par.map(a => '<b>' + NOM[a] + '</b>: ' + regla(a, x.q) + '.')) + tablaProcs(x.pr) + U.p(REGLAS + ' El cambio de proceso no cuesta tiempo.'),
        f, s, w: { w: 'cpu', p: Object.assign({ procs: x.pr, alg: par[0], algs: par }, x.q ? { q: x.q } : {}) } };
    }
  };

  G['cpu-mlfq'] = {
    n: 'Colas multinivel con retroalimentación', t: 4, l: 'T4-6',
    metodo: ['Dibuja tres colas, una por nivel, con sus cuantos 1, 2 y 4. Todo proceso nuevo entra en el nivel 0.', 'En cada suceso, mete primero a los que llegan y después al que agota su cuanto, un nivel más abajo.', 'Elige siempre la cabeza del nivel más alto que no esté vacío.', 'Mira la variante: ¿una llegada expulsa al que se ejecuta o espera a que agote su cuanto?', 'Anota el nivel de cada tramo en el diagrama.', 'Si al agotar el cuanto no espera nadie, el proceso no baja.', 'Calcula F, E, R y las medias.'],
    errores: ['Bajar de nivel a un proceso que agota su cuanto cuando no espera nadie.', 'Expulsar al que se ejecuta en la variante que solo expulsa al agotar el cuanto.', 'En la variante expulsiva, bajar de nivel al expulsado: conserva su nivel y recibe un cuanto completo.', 'Usar el mismo cuanto en todos los niveles.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const opt = { expulsa: dif === 3 }, n = dif === 1 ? 3 : dif === 2 ? 4 : 4;
      const x = U.busca(() => { const pr = cargaNueva(rnd, n, dif === 1 ? 5 : 7, 2 + (dif > 1)), r = A.cpu(pr, 'MLFQ', [1, 2, 4], opt), b = A.cpu(pr, 'MLFQ', [1, 2, 4], { expulsa: !opt.expulsa }); return { pr, r, ok: r.sistema.util === 1 && r.gantt.some(g => g.nivel === (dif === 1 ? 1 : 2)) && (dif < 3 || JSON.stringify(b.gantt) !== JSON.stringify(r.gantt)) }; }, v => v.ok, 200);
      const r = x.r, s = solTraza(r); s.push(U.p([cuentaMedia(r, 'retorno', 'F'), cuentaMedia(r, 'espera', 'E'), cuentaMedia(r, 'respuesta', 'R')].join('<br>')));
      return { t: 4, type: 'cpu-mlfq', dif, org: 'nu', l: G['cpu-mlfq'].l, h: 'Colas multinivel' + (opt.expulsa ? ', variante expulsiva' : ''),
        q: U.p('Planifica esta carga con <b>colas multinivel con retroalimentación</b>: ' + regla('MLFQ', 0, opt) + '.') + tablaProcs(x.pr) + U.p(REGLAS + ' El cambio de proceso no cuesta tiempo.'),
        f: r.porProceso.map(p => campo('Instante en que termina ' + p.n, p.fin)).concat([campoMedia('F medio', r.medias.retorno), campoMedia('R medio', r.medias.respuesta)]),
        s, w: { w: 'cpu', p: { procs: x.pr, alg: 'MLFQ', q: [1, 2, 4], opt, algs: ['MLFQ'] } } };
    }
  };

  const tablaES = (pr) => { pr = pr.map(p => [p[0], p[1], Array.isArray(p[2]) ? p[2] : [p[2]]]); const m = Math.max(...pr.map(p => p[2].length)); const cab = ['Proceso', 'Llegada']; for (let i = 0; i < m; i++) cab.push(i % 2 ? 'E/S' : 'Ejecución'); return U.tabla(cab, pr.map(p => [p[0], p[1]].concat(Array.from({ length: m }, (_, i) => p[2][i] === undefined ? '–' : Array.isArray(p[2][i]) ? p[2][i][1] + ' (' + p[2][i][0] + ')' : p[2][i])))); };
  U.tablaES = tablaES;
  const tablaMetES = r => U.tabla(['', 't', 'E/S', 'Fin', 'F', 'E (cola de listos)', 'Espera del dispositivo', 'R'], r.porProceso.map(p => [p.n, p.t, p.tES, p.fin, p.retorno, p.espera, p.esperaDisp, p.respuesta]));
  const solES = r => [U.p('<b>Traza.</b>') + trazaTxt(r), U.p('<b>Unidad de proceso.</b> ' + ganttTxt(r.gantt)) + Object.keys(r.disp).map(d => U.p('<b>' + (d === 'E/S' ? 'Dispositivo' : d) + '.</b> ' + r.disp[d].map(x => x.p + ' ' + x.de + '–' + x.a).join(' · '))).join(''),
    U.p('<b>Métricas.</b> F = fin − llegada. El tiempo bloqueado es lo que espera al dispositivo más su E/S, y E = F − t − bloqueado.') + tablaMetES(r)];
  U.solES = solES;
  G['cpu-es'] = {
    n: 'Planificar con E/S y un dispositivo', t: 4, l: 'T4-7',
    metodo: ['Dibuja dos filas de recursos: la unidad de proceso y el dispositivo.', 'Al acabar una ráfaga de proceso, pide la E/S: empieza ya si el dispositivo está libre y, si no, espera en su cola.', 'Al acabar la E/S, el proceso vuelve al final de la cola de listos.', 'Si coinciden, entran en la cola los que llegan, los que se desbloquean y, por último, el expulsado.', 'Saca F de los instantes de fin.', 'Separa el tiempo bloqueado (cola del dispositivo + E/S) de E, que es solo la cola de listos.', 'Utilización = tiempo ocupado / instante final. Comprueba F = E + t + bloqueado.'],
    errores: ['Contar como E el tiempo bloqueado: E es solo la cola de listos.', 'Dejar que dos procesos usen el dispositivo a la vez.', 'Olvidar la cola del dispositivo cuando está ocupado.', 'Mantener la unidad de proceso ocupada mientras el proceso hace E/S.', 'Poner al expulsado delante del que se desbloquea en el mismo instante.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const al = dif === 3 ? 'RR' : 'FCFS', n = dif === 1 ? 2 : 3;
      const x = U.busca(() => {
        let t = 0; const q = al === 'RR' ? U.ri(rnd, 2, 3) : undefined;
        const pr = Array.from({ length: n }, (_, i) => { if (i) t += U.ri(rnd, 0, 2); const r = [U.ri(rnd, 1, 5), U.ri(rnd, 1, 5), U.ri(rnd, 1, 4)]; return ['P' + (i + 1), t, r]; });
        const r = A.cpu(pr, al, q);
        return { pr, q, r, ok: (dif < 2 || r.porProceso.some(p => p.esperaDisp > 0)) && (dif < 3 || expulsiones(r) > 0) && r.sistema.util < 1 };
      }, v => v.ok, 200);
      const r = x.r, d = r.sistema;
      const f = r.porProceso.map(p => campo('Instante en que termina ' + p.n, p.fin)).concat([campoMedia('F medio', r.medias.retorno), campoMedia('E medio (solo cola de listos)', r.medias.espera), campo('Utilización de la unidad de proceso', 100 * d.util, '%', 0.1)]);
      if (dif > 1) f.push(campo('Utilización del dispositivo', 100 * d.utilDisp['E/S'], '%', 0.1));
      const s = solES(r); s.push(U.p(cuentaMedia(r, 'retorno', 'F') + '<br>' + cuentaMedia(r, 'espera', 'E') + '<br>Utilización de la unidad de proceso = ' + d.ocupada + ' / ' + d.fin + ' = <b>' + num(100 * d.util) + ' %</b>' + (dif > 1 ? '<br>Utilización del dispositivo = ' + U.suma(x.pr.map(p => p[2][1])) + ' / ' + d.fin + ' = <b>' + num(100 * d.utilDisp['E/S']) + ' %</b>' : '')));
      return { t: 4, type: 'cpu-es', dif, org: 'nu', l: G['cpu-es'].l, h: NOM[al] + ' con E/S',
        q: U.p('Una unidad de proceso con <b>' + NOM[al] + '</b> (' + regla(al, x.q) + ') y <b>un solo dispositivo</b>, que atiende una petición cada vez y por orden de llegada. Cada proceso ejecuta, hace E/S y vuelve a ejecutar:') + tablaES(x.pr) + U.p(REGLAS_ES + ' El cambio de proceso no cuesta tiempo. La utilización se mide desde 0 hasta que termina el último proceso.'),
        f, s, w: { w: 'cpu', p: Object.assign({ procs: x.pr, alg: al, algs: [al] }, x.q ? { q: x.q } : {}) } };
    }
  };

  G.monomulti = {
    n: 'Monoprogramación frente a multiprogramación', t: 4, l: 'T4-7',
    metodo: ['En monoprogramación, suma las ráfagas de los procesos, uno detrás de otro: esa es la duración.', 'Utilización = tiempo de proceso total / duración.', 'En multiprogramación, traza la unidad de proceso y el dispositivo a la vez.', 'Cuando un proceso hace E/S, la unidad de proceso pasa al otro si está listo.', 'La duración es el instante en que termina el último.', 'Divide el mismo trabajo entre la nueva duración.'],
    errores: ['Dejar que el segundo proceso empiece en monoprogramación antes de que acabe el primero.', 'Solapar dos ráfagas de proceso: solo hay una unidad de proceso.', 'Contar la E/S como tiempo ocupado de la unidad de proceso.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const x = U.busca(() => {
        const pr = Array.from({ length: dif === 3 ? 3 : 2 }, (_, i) => { const r = [U.ri(rnd, 1, 4), U.ri(rnd, 2, 6), U.ri(rnd, 1, 4)]; if (dif > 1) r.push(U.ri(rnd, 1, 5), U.ri(rnd, 1, 3)); return ['P' + (i + 1), 0, r]; });
        const r = A.cpu(pr, 'FCFS'); return { pr, r, mono: U.suma(pr.map(p => U.suma(p[2]))), ok: r.sistema.util < 1 };
      }, v => v.ok);
      const r = x.r.sistema, tc = r.ocupada;
      const s = [U.p('<b>Monoprogramación.</b> Todo va en fila: ' + x.pr.map(p => p[2].join(' + ')).join(' + ') + ' = <b>' + x.mono + '</b>. La unidad de proceso trabaja ' + tc + ': utilización ' + tc + ' / ' + x.mono + ' = <b>' + num(100 * tc / x.mono) + ' %</b>.')].concat(solES(x.r));
      s.push(U.p('<b>Multiprogramación.</b> Termina en ' + r.fin + ': utilización ' + tc + ' / ' + r.fin + ' = <b>' + num(100 * r.util) + ' %</b>. El trabajo es el mismo en menos tiempo.'));
      return { t: 4, type: 'monomulti', dif, org: 'nu', l: G.monomulti.l, h: 'Lo que gana la multiprogramación',
        q: U.p(U.num(x.pr.length) + ' procesos se envían en el instante 0, en el orden de la tabla. Hay una unidad de proceso y un dispositivo de E/S, que atiende una petición cada vez y por orden de llegada.') + tablaES(x.pr) + U.p('En <b>monoprogramación</b>, un proceso no empieza hasta que termina el anterior. En <b>multiprogramación</b>, todos están en memoria desde el principio y se usa FIFO; si dos procesos se desbloquean o llegan a la vez, va antes el primero de la tabla. El cambio de proceso no cuesta tiempo.'),
        f: [campo('Duración total en monoprogramación', x.mono), campo('Utilización de la unidad de proceso en monoprogramación', 100 * tc / x.mono, '%', 0.1), campo('Duración total en multiprogramación', r.fin), campo('Utilización de la unidad de proceso en multiprogramación', 100 * r.util, '%', 0.1)],
        s, w: { w: 'cpu', p: { procs: x.pr, alg: 'FCFS', algs: ['FCFS'] } } };
    }
  };

  G['cpu-cambio'] = {
    n: 'Turno rotatorio con coste del cambio', t: 4, l: 'T4-4',
    metodo: ['Traza el turno rotatorio como siempre, pero entre dos procesos distintos mete c unidades del planificador.', 'En el instante 0 no hay cambio, y tampoco si sigue el mismo proceso.', 'Las llegadas que caen durante un cambio entran en la cola en su instante.', 'Cuenta los cambios y multiplica por c: ese es el tiempo perdido.', 'Fracción perdida = tiempo perdido / instante final.', 'Compárala con c / (q + c), que solo vale si todos los turnos agotan el cuanto.'],
    errores: ['Cobrar un cambio en el instante 0 o cuando sigue el mismo proceso.', 'Aplicar c / (q + c) como si fuera el resultado de la traza.', 'Mantener el orden de la traza sin coste: las llegadas no se retrasan, y el orden puede cambiar.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const x = U.busca(() => { const pr = cargaNueva(rnd, dif + 1 + (dif === 1), dif === 1 ? 5 : 6, 2), q = U.ri(rnd, 2, 4), r = A.cpu(pr, 'RR', q, { c: 1 }); return { pr, q, r, ok: expulsiones(r) > 0 && r.gantt.every(g => g.tipo !== 'ocio') }; }, v => v.ok, 200);
      const r = x.r, d = r.sistema, s = solTraza(r);
      s.push(U.p('Hay ' + d.cambios + ' cambios de 1 unidad. Tiempo perdido: ' + d.perdido + ' / ' + d.fin + ' = <b>' + num(100 * d.perdido / d.fin) + ' %</b>. La fórmula c / (q + c) = 1 / ' + (x.q + 1) + ' = ' + num(100 / (x.q + 1)) + ' % supone que todos los turnos agotan el cuanto.'), U.p(cuentaMedia(r, 'retorno', 'F')));
      return { t: 4, type: 'cpu-cambio', dif, org: 'nu', l: G['cpu-cambio'].l, h: 'El cuanto y el coste del cambio',
        q: U.p('Planifica esta carga con <b>turno rotatorio de cuanto ' + x.q + '</b> cuando cada <b>cambio de proceso cuesta 1 unidad</b>. El coste se paga cada vez que la unidad de proceso pasa a un proceso distinto del último; en el instante 0 no hay cambio.') + tablaProcs(x.pr) + U.p(REGLAS),
        f: [campo('Número de cambios de proceso', d.cambios), campo('Instante en que termina todo', d.fin), campo('Tiempo de proceso perdido en cambios', 100 * d.perdido / d.fin, '%', 0.1), campoMedia('F medio', r.medias.retorno)],
        s, w: { w: 'cpu', p: { procs: x.pr, alg: 'RR', q: x.q, opt: { c: 1 }, algs: ['RR'] } } };
    }
  };

  const solInt = r => [U.p('<b>Unidad a unidad.</b> Antes que cualquier proceso van las rutinas pendientes, por prioridad.') + U.tabla(['Unidad', 'Ocupa', 'Qué pasa', 'Cola después'], r.pasos.map(s => [s.t, '<b>' + s.u + '</b>', s.txt, s.cola.join(', ') || '–'])),
    U.p('<b>E/S.</b> ' + (r.es.map(x => x.p + ' de ' + x.de + ' a ' + x.a).join(' · ') || 'ninguna') + '.'),
    U.p('<b>Métricas</b> (todos llegan en 0, así que F es el instante de fin). E = F − t − E/S.') + U.tabla(['', 't', 'E/S', 'F', 'E', 'R'], r.porProceso.map(p => [p.n, p.t, p.tES, p.retorno, p.espera, p.respuesta])),
    U.p('F medio = <b>' + num(r.medias.retorno) + '</b> y E medio = <b>' + num(r.medias.espera) + '</b>. Se tratan ' + r.sistema.ir + ' IR, ' + r.sistema.is + ' IS y ' + r.sistema.ih + ' IH: ' + (r.sistema.ir + r.sistema.is + r.sistema.ih) + ' interrupciones. Utilización = ' + r.sistema.ocupada + ' / ' + r.sistema.fin + ' = <b>' + num(100 * r.sistema.util) + ' %</b>.')];
  const enunInt = (pr, opt) => U.p('Turno rotatorio con un cuanto de <b>' + opt.cuanto + ' interrupciones de reloj</b>: al recibir la segunda de su turno, si el proceso no ha terminado su ráfaga, vuelve al final de la cola. El reloj interrumpe en los instantes 0, ' + opt.reloj + ', ' + 2 * opt.reloj + '… Cada rutina de tratamiento ocupa 1 unidad y va antes que cualquier proceso, con esta prioridad: <b>IH</b> (fin de E/S), <b>IR</b> (reloj), <b>IS</b> (el proceso pide E/S o termina). Las que no pueden atenderse quedan pendientes.') +
    U.p('Los procesos están listos en el instante 0, en el orden de la tabla. La E/S empieza al acabar la IS que la pide, y un proceso desbloqueado se pone <b>al ' + (opt.alFinal ? 'final' : 'principio') + ' de la cola</b>.') + tablaES(pr) +
    U.p('El fin de un proceso es el instante en que acaba su última unidad de ejecución, sin contar la IS. La utilización se mide hasta que termina la última rutina.');
  const camposInt = r => r.porProceso.map(p => campo('Instante en que termina ' + p.n, p.fin)).concat([campoMedia('F medio', r.medias.retorno), campoMedia('E medio', r.medias.espera), campo('Interrupciones tratadas (IH + IR + IS)', r.sistema.ir + r.sistema.is + r.sistema.ih), campo('Utilización de la unidad de proceso por los procesos', 100 * r.sistema.util, '%', 0.1)]);
  U.int = { sol: solInt, enun: enunInt, campos: camposInt };
  G['cpu-int'] = {
    n: 'Examen: rutinas de interrupción', t: 4, l: 'T4-7',
    metodo: ['Dibuja una casilla por unidad de tiempo y marca dónde interrumpe el reloj: 0, 4, 8…', 'En cada casilla pregunta primero si hay rutinas pendientes: IH, luego IR y luego IS.', 'Solo si no hay ninguna ejecuta un proceso.', 'Cuenta las IR del turno: la segunda quita la unidad de proceso si la ráfaga no ha terminado.', 'Al acabar una ráfaga queda pendiente una IS. La E/S empieza cuando esa IS acaba.', 'Coloca al desbloqueado donde diga el enunciado, al principio o al final de la cola.', 'F es el instante en que acaba la última unidad de ejecución, y la utilización cuenta solo las casillas de procesos.'],
    errores: ['Desplazar el reloj cuando una IR se retrasa: sigue interrumpiendo cada 4.', 'Empezar la E/S antes de que acabe la IS.', 'Dar como fin el número de la última casilla, y no el instante en que acaba.', 'Reiniciar la cuenta de IR por tratar una IH en medio del turno.', 'Contar las rutinas como tiempo útil.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const opt = { reloj: 4, cuanto: 2, alFinal: dif < 3 };
      const x = U.busca(() => {
        const n = dif === 1 ? 2 : 3, sin = U.ri(rnd, 0, n - 1);
        const pr = Array.from({ length: n }, (_, i) => ['P' + (i + 1), 0, i === sin ? [U.ri(rnd, 4, 7)] : [U.ri(rnd, 2, 4), U.ri(rnd, 3, 9), U.ri(rnd, 1, 4)]]);
        const r = A.cpuInt(pr, opt); return { pr, r, ok: !r.colaDisp };
      }, v => v.ok, 200);
      return { t: 4, type: 'cpu-int', dif, org: 'nu', l: G['cpu-int'].l, h: 'Turno rotatorio con rutinas de interrupción', q: enunInt(x.pr, opt), f: camposInt(x.r), s: solInt(x.r) };
    }
  };

  G.cuanto = {
    n: 'Elegir el cuanto', t: 4, l: 'T4-4',
    metodo: ['Pon el cuanto q y el cambio c en la misma unidad.', 'Tiempo perdido = c / (q + c), suponiendo que todos agotan su cuanto.', 'Espera máxima antes del turno = (n − 1) · (q + c).', 'Turnos que necesita una ráfaga = ráfaga / q, redondeado hacia arriba.', 'Elige el menor cuanto que deje caber la mayoría de las ráfagas con una pérdida asumible.'],
    errores: ['Dividir c entre q en lugar de entre q + c.', 'Usar n turnos en lugar de n − 1: el propio proceso no se espera a sí mismo.', 'Redondear los turnos hacia abajo.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const c = U.pick(rnd, [0.1, 0.2, 0.5, 1, 2]), q = U.pick(rnd, [4, 5, 8, 9, 10, 20, 24, 49]), n = U.ri(rnd, 8, 40), raf = U.ri(rnd, 12, 60), r = A.cuanto(q, c, n, raf);
      const f = [campo('Tiempo de proceso perdido en cambios', 100 * r.perdido, '%', 0.06)], s = [U.p('De cada q + c = ' + num(q + c) + ' ms, ' + num(c) + ' se van en el cambio: ' + num(c) + ' / ' + num(q + c) + ' = <b>' + num(100 * r.perdido) + ' %</b>.')];
      if (dif > 1) { f.push(campo('Espera máxima hasta que empieza su turno', r.esperaMax, 'ms', 0.05)); s.push(U.p('El último espera a los otros ' + (n - 1) + ', cada uno con su cambio: ' + (n - 1) + ' · (' + q + ' + ' + num(c) + ') = <b>' + num(r.esperaMax) + ' ms</b>.')); }
      f.push(campo('Turnos que necesita una ráfaga de ' + raf + ' ms', r.turnos)); s.push(U.p('Turnos: ' + raf + ' / ' + q + ' = ' + num(raf / q) + ', y se redondea hacia arriba: <b>' + r.turnos + '</b>.'));
      let pide = '';
      if (dif === 3) { const obj = U.pick(rnd, [1, 2, 4, 5]), qm = c * (100 - obj) / obj; f.push(campo('Cuanto mínimo para no perder más del ' + obj + ' %', qm, 'ms', 0.05)); s.push(U.p('Se busca c / (q + c) ≤ ' + num(obj / 100) + ', es decir, q ≥ c · (1 − ' + num(obj / 100) + ') / ' + num(obj / 100) + ' = ' + num(c) + ' · ' + num((100 - obj) / obj) + ' = <b>' + num(qm) + ' ms</b>.')); }
      return { t: 4, type: 'cuanto', dif, org: 'nu', l: G.cuanto.l, h: 'El tamaño del cuanto',
        q: U.p('Un sistema con turno rotatorio usa un cuanto de <b>' + q + ' ms</b> y tarda <b>' + num(c) + ' ms</b> en cambiar de proceso. Hay <b>' + n + ' procesos listos</b> y todos agotan siempre su cuanto.' + (dif > 1 ? ' La espera máxima es la del último de la cola, contando el cambio de cada uno de los que van delante.' : '')) + pide, f, s };
    }
  };

  G.rafaga = {
    n: 'Estimar la próxima ráfaga', t: 4, l: 'T4-5',
    metodo: ['Escribe la fórmula: τ<sub>n+1</sub> = α · t<sub>n</sub> + (1 − α) · τ<sub>n</sub>.', 'Haz una tabla con la ráfaga observada y la estimación de cada paso.', 'Calcula cada estimación con la anterior, sin saltarte ninguna.', 'Con α grande pesa lo reciente; con α pequeño, la historia.'],
    errores: ['Multiplicar α por la estimación y 1 − α por la ráfaga: van al revés.', 'Hacer la media de todas las ráfagas.', 'Usar la ráfaga del paso siguiente.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const alfa = dif === 1 ? 0.5 : U.pick(rnd, [0.2, 0.25, 0.4, 0.6, 0.75, 0.8]), t1 = U.ri(rnd, 2, 8) * 2, obs = Array.from({ length: dif + 1 }, () => U.ri(rnd, 1, 8) * 2), r = A.rafaga(obs, alfa, t1), n = obs.length;
      return { t: 4, type: 'rafaga', dif, org: 'nu', l: G.rafaga.l, h: 'Media exponencial de las ráfagas',
        q: U.p('El planificador estima las ráfagas con una media exponencial de <b>α = ' + num(alfa) + '</b>. La primera estimación es <b>τ<sub>1</sub> = ' + t1 + ' ms</b> y las ráfagas observadas duran <b>' + U.lista(obs.map(String)) + ' ms</b>, en ese orden. Calcula las estimaciones siguientes.'),
        f: r.tau.slice(1).map((v, i) => campo('τ<sub>' + (i + 2) + '</sub>', v, 'ms', 0.011)),
        s: r.pasos.map(p => U.p('τ<sub>' + (p.n + 1) + '</sub> = ' + num(alfa) + ' · ' + p.t + ' + ' + num(1 - alfa) + ' · ' + num(p.antes, 4) + ' = <b>' + num(p.despues, 4) + ' ms</b>')).concat([U.p('La estimación para la ráfaga ' + (n + 1) + ' es ' + num(r.tau[n], 2) + ' ms.')]) };
    }
  };

  G.bsd = {
    n: 'Prioridad en UNIX 4.3BSD', t: 4, l: 'T4-8',
    metodo: ['p_usrpri = 50 + p_cpu / 4 + 2 · p_nice, con división entera.', 'La cola es p_usrpri / 4, con división entera: 32 colas de 4 prioridades.', 'Cada segundo, p_cpu = p_cpu · 2c / (2c + 1) + p_nice, con c la carga media.', 'Vuelve a calcular la prioridad con el p_cpu nuevo.', 'Recuerda: número menor, más prioridad.'],
    errores: ['Creer que un número mayor es más prioridad.', 'Olvidar sumar p_nice al envejecer p_cpu.', 'Dejar decimales: las divisiones son enteras.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const pc = U.ri(rnd, 5, 30) * 4, ni = dif === 1 ? 0 : U.ri(rnd, 1, 10), ca = U.ri(rnd, 1, dif === 1 ? 1 : 4), sg = dif === 3 ? 2 : 1, r = A.bsd(pc, ni, ca, sg), f = [], s = [];
      r.pasos.forEach((p, i) => {
        if (i) { f.push(campo('p_cpu tras ' + i + ' s', p.pcpu)); s.push(U.p('Tras ' + i + ' s: p_cpu = ' + r.pasos[i - 1].pcpu + ' · ' + 2 * ca + ' / ' + (2 * ca + 1) + ' + ' + ni + ' = <b>' + p.pcpu + '</b>')); }
        f.push(campo('p_usrpri ' + (i ? 'tras ' + i + ' s' : 'al principio'), p.pri)); s.push(U.p('p_usrpri = 50 + ' + p.pcpu + ' / 4 + 2 · ' + ni + ' = <b>' + p.pri + '</b>, en la cola ' + p.pri + ' / 4 = ' + p.cola));
        if (!i) f.push(campo('Cola al principio (0 a 31)', p.cola));
      });
      s.push(U.p('Sin ejecutarse, el número baja: el proceso gana prioridad.'));
      return { t: 4, type: 'bsd', dif, org: 'nu', l: G.bsd.l, h: 'La prioridad que se recalcula',
        q: U.p('En 4.3BSD un proceso tiene <b>p_cpu = ' + pc + '</b> y <b>p_nice = ' + ni + '</b>. La prioridad es p_usrpri = 50 + p_cpu / 4 + 2 · p_nice, y las 32 colas agrupan 4 prioridades cada una, numeradas desde 0. Después pasa ' + (sg === 1 ? 'un segundo' : sg + ' segundos') + ' sin ejecutarse con una carga media c = ' + ca + '; cada segundo, p_cpu pasa a valer p_cpu · 2c / (2c + 1) + p_nice. Todas las divisiones son enteras (haz primero el producto).'), f, s };
    }
  };
})();

/* ───────────────────────── Tema 6 · Memoria principal ─────────────────────────
 * Convenciones:
 *  Partición fija: física = base + relativa; válida si la relativa es menor que el tamaño de la partición.
 *  Huecos: lista por orden de dirección; el proceso ocupa el principio del hueco y el resto
 *    sigue en el mismo sitio. Un hueco gastado del todo se queda en la lista con tamaño 0 y sigue contando como entrada examinada (así salen
 *    las 18 y 40 entradas de la animación). Mejor y peor ajuste miran toda la lista; a igual tamaño, el primero.
 *    Siguiente ajuste: empieza en el hueco POSTERIOR al último usado y da la vuelta.
 *  Paginación: física = marco · tamaño de página + desplazamiento. Segmentación: válida si desplazamiento < límite (límite = tamaño).
 *  TLB: se consulta primero y su tiempo se paga siempre: acierto = TLB + memoria;
 *    fallo = TLB + niveles · memoria + memoria. No se descuenta nada por consultar en paralelo. */
(function () {
  'use strict';
  const U = TEO.ejU, A = TEO.alg, G = TEO.gen, num = U.num, p = U.p;
  const campo = U.campo = (l, a, u, tol, d) => { const f = { l, a, tol: tol === undefined ? (Number.isInteger(a) ? 0 : 0.011) : tol }; if (u) f.u = u; if (d !== undefined) f.d = d; return f; };
  // monta un ejercicio a partir del generador
  const mk = U.mk = (tipo, dif, h, q, f, s, w) => { const g = G[tipo], e = { t: g.t, type: tipo, dif, org: 'nu', l: g.l, h, q, f, s }; if (w) e.w = w; return e; };
  const KI = 1024;

  /* huecos(tams, procs, alg): alg 'primero'|'mejor'|'peor'|'siguiente'
   * → { huecos: estado final, pasos:[{ i, pide, antes, examina:[índices], elige: índice|null, resto, despues }], examinadas, colocados, libre } */
  A.huecos = function (tams, procs, alg) {
    const h = tams.slice(), n = h.length, pasos = []; let desde = 0;
    procs.forEach((t, i) => {
      const antes = h.slice(), orden = Array.from({ length: n }, (_, k) => alg === 'siguiente' ? (desde + k) % n : k);
      let elige = null, examina = [];
      if (alg === 'primero' || alg === 'siguiente') { for (const k of orden) { examina.push(k); if (h[k] >= t) { elige = k; break; } } }
      else { examina = orden; for (const k of orden) if (h[k] >= t && (elige === null || (alg === 'mejor' ? h[k] < h[elige] : h[k] > h[elige]))) elige = k; }
      if (elige !== null) { h[elige] -= t; if (alg === 'siguiente') desde = (elige + 1) % n; }
      pasos.push({ i, pide: t, antes, examina, elige, resto: elige === null ? null : h[elige], despues: h.slice() });
    });
    return { huecos: h, pasos, examinadas: U.suma(pasos.map(x => x.examina.length)), colocados: pasos.filter(x => x.elige !== null).length, libre: U.suma(h) };
  };
  /* Particiones fijas iguales: cada proceso que cabe ocupa una → { dentro, fuera, interna, libre } */
  A.partFijas = function (tam, n, procs) {
    const dentro = [], fuera = [];
    procs.forEach(x => (x <= tam && dentro.length < n ? dentro : fuera).push(x));
    return { dentro, fuera, interna: U.suma(dentro.map(x => tam - x)), libre: (n - dentro.length) * tam };
  };
  /* Compactar: mover `bytes` copiando `porVez` bytes cada `ns` nanosegundos → ms */
  A.compactar = (bytes, porVez, ns) => bytes / porVez * ns / 1e6;
  /* paginacion(dir, tamPag, tabla): tabla [[página, marco|null], …] → { pag, desp, marco, fisica|null, valida, pasos } */
  A.paginacion = function (dir, tamPag, tabla) {
    const pag = Math.floor(dir / tamPag), desp = dir % tamPag, e = tabla.find(x => x[0] === pag), marco = e ? e[1] : null, valida = marco !== null && marco !== undefined;
    const fisica = valida ? marco * tamPag + desp : null;
    return { pag, desp, marco: valida ? marco : null, fisica, valida, pasos: [
      { k: 'parte', t: 'Página = ' + num(dir) + ' div ' + tamPag + ' = ' + pag + '; desplazamiento = ' + num(dir) + ' mod ' + tamPag + ' = ' + desp },
      { k: 'tabla', pag, t: valida ? 'La fila ' + pag + ' de la tabla da el marco ' + marco : 'La página ' + pag + ' no tiene marco: salta una excepción' }].concat(valida ? [
      { k: 'fisica', t: 'Dirección física = ' + marco + ' · ' + tamPag + ' + ' + desp + ' = ' + num(fisica) }] : []) };
  };
  /* De física a lógica: busca el marco en la tabla */
  A.paginacionInv = function (fis, tamPag, tabla) {
    const marco = Math.floor(fis / tamPag), desp = fis % tamPag, e = tabla.find(x => x[1] === marco);
    return { marco, desp, pag: e ? e[0] : null, logica: e ? e[0] * tamPag + desp : null };
  };
  /* segmentacion(segs, s, d): segs [['código', base, límite], …] → { base, limite, valida, fisica|null, pasos } */
  A.segmentacion = function (segs, s, d) {
    const g = segs[s]; if (!g) return { valida: false, fisica: null, pasos: [{ k: 'tabla', t: 'El segmento ' + s + ' no existe' }] };
    const valida = d < g[2], fisica = valida ? g[1] + d : null;
    return { nombre: g[0], base: g[1], limite: g[2], valida, fisica, pasos: [{ k: 'tabla', t: 'Segmento ' + s + ' (' + g[0] + '): base ' + g[1] + ', límite ' + g[2] },
      { k: 'limite', t: '¿' + d + ' es menor que ' + g[2] + '? ' + (valida ? 'Sí' : 'No: excepción, el proceso recibe SIGSEGV') }].concat(valida ? [{ k: 'fisica', t: 'Dirección física = ' + num(g[1]) + ' + ' + num(d) + ' = ' + num(fisica) }] : []) };
  };
  /* Páginas que ocupa un proceso y fragmentación interna */
  A.paginas_proceso = (bytes, tamPag) => { const n = Math.ceil(bytes / tamPag); return { paginas: n, ultima: bytes - (n - 1) * tamPag, interna: n * tamPag - bytes }; };
  /* Tabla de páginas completa de un nivel: bits de la dirección lógica, tamaño de página y bytes por entrada (y memoria física, para la invertida) */
  A.tablaPaginas = (bits, tamPag, entrada, fisica) => { const d = U.log2(tamPag), n = Math.pow(2, bits - d); return { despBits: d, pagBits: bits - d, entradas: n, bytes: n * entrada, marcos: fisica ? fisica / tamPag : undefined, bytesInvertida: fisica ? fisica / tamPag * entrada : undefined }; };
  /* Tiempo de acceso efectivo con TLB */
  A.taef = function (mem, tlb, acierto, niveles) {
    const n = niveles || 1, ac = tlb + mem, fa = tlb + n * mem + mem, t = acierto * ac + (1 - acierto) * fa;
    return { acierto: ac, fallo: fa, t, pasos: [{ k: 'acierto', t: 'Acierto: TLB + memoria = ' + num(tlb) + ' + ' + num(mem) + ' = ' + num(ac) }, { k: 'fallo', t: 'Fallo: TLB + ' + (n > 1 ? n + ' accesos a las tablas' : 'tabla') + ' + memoria = ' + num(tlb) + ' + ' + (n > 1 ? n + ' · ' : '') + num(mem) + ' + ' + num(mem) + ' = ' + num(fa) },
      { k: 'media', t: num(acierto, 4) + ' · ' + num(ac) + ' + ' + num(1 - acierto, 4) + ' · ' + num(fa) + ' = ' + num(t, 3) }] };
  };
  /* Tasa de acierto mínima de la TLB para no pasar de `max` */
  A.taefMin = (mem, tlb, max, niveles) => (tlb + (niveles || 1) * mem + mem - max) / ((niveles || 1) * mem);

  const NAJ = { primero: 'primer ajuste', mejor: 'mejor ajuste', peor: 'peor ajuste', siguiente: 'siguiente ajuste' };
  U.solHuecos = (r, u) => U.tabla(['Pide', 'Huecos antes', 'Mira', 'Elige', 'Queda'], r.pasos.map(x => [x.pide, x.antes.join(', '), x.examina.length, x.elige === null ? 'no cabe' : 'el ' + (x.elige + 1) + '.º, de ' + x.antes[x.elige], x.despues.join(', ')]));
  G.huecos = {
    n: 'Colocar procesos en huecos', t: 6, l: 'T6-4',
    metodo: ['Escribe la lista de huecos por orden de dirección.', 'Para cada petición, mira qué huecos le valen.', 'Primer ajuste: el primero que valga. Mejor: el más pequeño que valga. Peor: el mayor. Siguiente: como el primero, pero desde el hueco posterior al último usado y dando la vuelta.', 'Resta lo que ocupa y deja el resto en el mismo sitio de la lista.', 'Repite con la lista actualizada, nunca con la original.', 'Si no cabe en ninguno, aunque la suma libre sobre, hay fragmentación externa.'],
    errores: ['No actualizar el hueco después de cada colocación.', 'Elegir en el mejor ajuste un hueco más pequeño que el proceso.', 'Sumar los huecos para decidir si un proceso cabe: hace falta uno solo que baste.', 'Empezar el siguiente ajuste siempre por el principio.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const algs = dif === 1 ? [U.pick(rnd, ['primero', 'mejor'])] : dif === 2 ? [U.pick(rnd, ['peor', 'siguiente', 'mejor'])] : U.shuffle(rnd, ['primero', 'mejor', 'peor', 'siguiente']).slice(0, 2);
      const x = U.busca(() => {
        const h = Array.from({ length: dif + 4 }, () => U.ri(rnd, 3, 20) * 2), pr = Array.from({ length: dif + 2 }, () => U.ri(rnd, 3, 13) * 2), r = algs.map(a => A.huecos(h, pr, a));
        return { h, pr, r, ok: r[0].pasos[0].elige !== 0 && new Set(h).size > dif + 1 && (dif < 3 || JSON.stringify(r[0].huecos) !== JSON.stringify(r[1].huecos)) };
      }, v => v.ok);
      const f = [], s = [];
      x.r.forEach((r, j) => {
        const c = dif === 3 ? ' (' + NAJ[algs[j]] + ')' : '';
        if (dif < 3) r.pasos.forEach((q, i) => f.push(q.elige === null ? { l: 'Tamaño original del hueco que recibe la petición ' + (i + 1), a: ['no cabe', 'ninguno', 'no', 'espera'] } : campo('Posición en la lista del hueco que recibe la petición ' + (i + 1), q.elige + 1)));
        if (dif < 3) f.forEach((q, i) => { q.l = 'Petición ' + (i + 1) + ' (' + x.pr[i] + ' MiB): posición del hueco'; });
        f.push(campo('Procesos colocados' + c, r.colocados), campo('Hueco mayor al final' + c, Math.max(...r.huecos), 'MiB'), campo('Memoria libre al final' + c, r.libre, 'MiB'));
        s.push(p('<b>' + NAJ[algs[j]][0].toUpperCase() + NAJ[algs[j]].slice(1) + '.</b>') + U.solHuecos(r));
        s.push(p('Quedan ' + r.libre + ' MiB libres y el hueco mayor mide ' + Math.max(...r.huecos) + ' MiB.' + (r.colocados < x.pr.length ? ' Alguna petición espera: ningún hueco basta por sí solo.' : '')));
      });
      return mk('huecos', dif, dif === 3 ? 'Dos estrategias sobre los mismos huecos' : 'Colocación con ' + NAJ[algs[0]],
        p('Los huecos libres de una memoria son, por orden de dirección, de <b>' + x.h.join(', ') + ' MiB</b>. Llegan, en este orden, procesos que piden <b>' + x.pr.join(', ') + ' MiB</b>, y ninguno termina. Colócalos con <b>' + algs.map(a => NAJ[a]).join('</b> y, partiendo otra vez de la lista original, con <b>') + '</b>.') +
        p('El proceso ocupa el principio del hueco y lo que sobra sigue en el mismo lugar de la lista, también si sobra 0. A igual tamaño se elige el primero.' + (algs.includes('siguiente') ? ' El siguiente ajuste empieza a buscar en el hueco posterior al último usado y da la vuelta.' : '') + (dif < 3 ? ' Numera los huecos desde 1; si un proceso no cabe, escribe «no cabe» y sigue con el siguiente.' : ' Si un proceso no cabe, espera y se sigue con el siguiente.')),
        f, s, { w: 'huecos', p: { huecos: x.h, procs: x.pr, alg: algs[0], algs: ['primero', 'mejor', 'peor', 'siguiente'] } });
    }
  };

  G.particiones = {
    n: 'Particiones fijas: desperdicio y reubicación', t: 6, l: 'T6-2',
    metodo: ['Reserva la parte del sistema operativo y cuenta las particiones.', 'Un proceso ocupa una partición entera si cabe; si no, no entra.', 'Fragmentación interna = suma de (partición − proceso) de los cargados.', 'Memoria sin usar = fragmentación interna + particiones vacías.', 'Dirección física = registro base + dirección relativa.', 'Es válida solo si la relativa es menor que el tamaño de la partición.'],
    errores: ['Contar una partición vacía como fragmentación interna.', 'Repartir un proceso grande entre dos particiones.', 'Comparar la dirección relativa con el registro límite sin sumar antes la base.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const T = U.pick(rnd, [8, 16]), n = U.ri(rnd, 4, 7), k = U.ri(rnd, 3, n - (dif < 3 ? 1 : 0)), pr = Array.from({ length: k }, () => U.ri(rnd, 1, T)); if (dif > 1) pr[U.ri(rnd, 0, k - 1)] = T + U.ri(rnd, 1, 4);
      const r = A.partFijas(T, n, pr), f = [campo('Fragmentación interna', r.interna, 'MiB'), campo('Memoria en particiones vacías', r.libre, 'MiB')];
      const s = [p('Entran ' + r.dentro.join(', ') + ' MiB' + (r.fuera.length ? '; el de ' + r.fuera.join(', ') + ' MiB no cabe en ninguna partición de ' + T : '') + '.'), p('Fragmentación interna: ' + r.dentro.map(x => '(' + T + ' − ' + x + ')').join(' + ') + ' = <b>' + r.interna + ' MiB</b>.'), p('Particiones vacías: ' + (n - r.dentro.length) + '. Son ' + (n - r.dentro.length) + ' · ' + T + ' = <b>' + r.libre + ' MiB</b>. Eso no es fragmentación interna.')];
      let q = p('Una memoria, descontado el sistema operativo, se divide en <b>' + n + ' particiones iguales de ' + T + ' MiB</b>. Llegan procesos de <b>' + pr.join(', ') + ' MiB</b>; cada uno ocupa una partición si cabe en ella.');
      if (dif > 1) {
        const tk = 8 * KI, base = tk * U.ri(rnd, 2, 12), rel = U.ri(rnd, 100, tk - 1); f.push(campo('Dirección física de la relativa ' + rel, base + rel)); s.push(p('Física = base + relativa = ' + num(base) + ' + ' + rel + ' = <b>' + num(base + rel) + '</b>. Es válida porque ' + rel + ' es menor que 8192, el tamaño de la partición.'));
        q += p('En otro sistema, un proceso está en una partición de 8 KiB con registro base <b>' + num(base) + '</b>.' + (dif === 3 ? ' La dirección válida más alta es la última de su partición.' : ''));
        if (dif === 3) { f.push(campo('Dirección física más alta que puede usar', base + tk - 1)); s.push(p('La última relativa es 8191: ' + num(base) + ' + 8191 = <b>' + num(base + tk - 1) + '</b>.')); }
      }
      return mk('particiones', dif, 'Lo que se pierde con particiones fijas', q, f, s);
    }
  };

  const tablaPag = t => U.tabla(['Página', 'Marco'], t.map(x => [x[0], x[1] === null ? 'no válida' : x[1]]));
  U.tablaPag = tablaPag;
  const solTrad = r => r.pasos.map(x => p(x.t + '.')).join('');
  G.trad = {
    n: 'Traducir con paginación', t: 6, l: 'T6-5',
    metodo: ['Página = dirección div tamaño de página; desplazamiento = dirección mod tamaño de página.', 'En binario: los últimos log<sub>2</sub>(tamaño) bits son el desplazamiento y el resto, la página.', 'Busca la página en la tabla y lee el marco.', 'Física = marco · tamaño de página + desplazamiento.', 'Comprueba: el desplazamiento no cambia nunca.', 'Al revés, parte la física en marco y desplazamiento, y busca el marco en la columna de la derecha.'],
    errores: ['Sumar el marco en lugar de multiplicarlo por el tamaño de página.', 'Cambiar el desplazamiento al traducir.', 'Usar 1000 en lugar de 1024 para 1 KiB.', 'En la traducción inversa, usar el marco como índice de la tabla.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const T = dif === 1 ? KI : U.pick(rnd, [512, KI, 2 * KI, 4 * KI]), n = dif === 1 ? 4 : 6, M = U.shuffle(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, n), tabla = M.map((m, i) => [i, m]), db = U.log2(T);
      const dirs = U.shuffle(rnd, tabla.map(x => x[0])).slice(0, dif === 1 ? 1 : 2).map(g => g * T + U.ri(rnd, 1, T - 1)), f = [], s = [];
      dirs.forEach(d => { const r = A.paginacion(d, T, tabla), c = dif === 1 ? '' : ' de ' + num(d); f.push(campo('Página' + c, r.pag), campo('Desplazamiento' + c, r.desp), campo('Dirección física' + c, r.fisica)); s.push(p('<b>Lógica ' + num(d) + '.</b>') + solTrad(r)); });
      let q = p('Un sistema usa direcciones lógicas de <b>16 bits</b> y páginas de <b>' + U.tam(T) + '</b>. La tabla de páginas de un proceso es:') + tablaPag(tabla) + p('Traduce ' + (dirs.length > 1 ? 'las direcciones lógicas' : 'la dirección lógica') + ' <b>' + dirs.map(d => num(d)).join('</b> y <b>') + '</b>.');
      if (dif > 1) { f.push(campo('Bits del desplazamiento', db), campo('Bits del número de página', 16 - db)); s.push(p('Una página de ' + num(T) + ' bytes necesita <b>' + db + ' bits</b> de desplazamiento (2<sup>' + db + '</sup> = ' + num(T) + '). Quedan 16 − ' + db + ' = <b>' + (16 - db) + '</b> para la página.')); q += p('Di también cómo se reparten los 16 bits.'); }
      if (dif === 3) { const g = U.pick(rnd, tabla), fi = g[1] * T + U.ri(rnd, 0, T - 1), r = A.paginacionInv(fi, T, tabla); f.push(campo('Dirección lógica que corresponde a la física ' + num(fi), r.logica)); s.push(p('<b>Física ' + num(fi) + '.</b> Marco ' + fi + ' div ' + T + ' = ' + r.marco + ', desplazamiento ' + r.desp + '. El marco ' + r.marco + ' es de la página ' + r.pag + ': ' + r.pag + ' · ' + T + ' + ' + r.desp + ' = <b>' + num(r.logica) + '</b>.')); q += p('Por último, ¿qué dirección lógica de este proceso corresponde a la dirección física <b>' + num(fi) + '</b>?'); }
      return mk('trad', dif, 'De dirección lógica a física', q, f, s, { w: 'trad', p: { bits: 16, desp: db, tabla, dir: dirs[0] } });
    }
  };

  const ERRSEG = ['error', 'excepción', 'SIGSEGV', 'no válida', 'no es válida', 'fallo', 'no'];
  U.ERRSEG = ERRSEG;
  G.seg = {
    n: 'Traducir con segmentación', t: 6, l: 'T6-8',
    metodo: ['La dirección lógica es un par: segmento y desplazamiento.', 'Busca la fila del segmento: da su base y su límite.', 'Comprueba primero que el desplazamiento es menor que el límite.', 'Si no lo es, hay excepción y no hay dirección física.', 'Si lo es, física = base + desplazamiento.'],
    errores: ['Sumar la base sin comprobar el límite.', 'Dar por válido un desplazamiento igual al límite: el último válido es límite − 1.', 'Multiplicar por un tamaño, como en la paginación.', 'Comparar la dirección física con el límite.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const nom = ['código', 'datos', 'pila', 'montículo', 'biblioteca'].slice(0, dif + 2); let b = U.ri(rnd, 1, 9) * 100;
      const segs = U.shuffle(rnd, nom.map(x => { const li = U.ri(rnd, 2, 15) * 100, g = [x, b, li]; b += li + U.ri(rnd, 1, 12) * 100; return g; })), f = [], s = [], pares = [];
      for (let i = 0; i < dif + 1; i++) { const k = U.ri(rnd, 0, segs.length - 1), li = segs[k][2], mal = i === 1 || (i > 1 && rnd() < 0.3); pares.push([k, mal ? li + (dif === 3 && rnd() < 0.5 ? 0 : U.ri(rnd, 1, 300)) : dif === 3 && i === 2 ? li - 1 : U.ri(rnd, 0, li - 1)]); }
      pares.forEach(([k, d]) => { const r = A.segmentacion(segs, k, d); f.push(r.valida ? campo('Dirección física de (' + k + ', ' + d + ')', r.fisica) : { l: 'Dirección física de (' + k + ', ' + d + ')', a: ERRSEG }); s.push(p('<b>(' + k + ', ' + d + ').</b> ' + r.pasos.map(x => x.t).join('. ') + '.')); });
      return mk('seg', dif, 'Base, límite y desplazamiento', p('Un proceso tiene esta tabla de segmentos. El límite es el tamaño del segmento: un desplazamiento es válido si es menor que él.') + U.tabla(['Segmento', 'Contenido', 'Base', 'Límite'], segs.map((g, i) => [i].concat(g))) + p('Da la dirección física de las direcciones lógicas (segmento, desplazamiento) <b>' + pares.map(x => '(' + x.join(', ') + ')').join(', ') + '</b>. Si alguna no es válida, escribe «error».'), f, s,
        { w: 'seg', p: { segs, seg: pares[0][0], desp: pares[0][1] } });
    }
  };

  G['pag-frag'] = {
    n: 'Páginas, bits y fragmentación interna', t: 6, l: 'T6-5',
    metodo: ['Páginas = tamaño del proceso / tamaño de página, redondeado hacia arriba.', 'Fragmentación interna = páginas · tamaño de página − tamaño del proceso.', 'Solo se pierde en la última página: de media, media página por proceso.', 'Bits de desplazamiento = log<sub>2</sub>(tamaño de página).', 'Pasa los KiB a bytes antes de operar (1 KiB = 1024 bytes).'],
    errores: ['Redondear las páginas hacia abajo.', 'Usar 1000 en lugar de 1024.', 'Creer que se pierde espacio en cada página y no solo en la última.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const T = U.pick(rnd, [KI, 2 * KI, 4 * KI, 8 * KI].slice(dif === 1 ? 2 : 0)), by = U.busca(() => U.ri(rnd, 50, 900) * 100, x => x % T), r = A.paginas_proceso(by, T), f = [campo('Páginas que ocupa', r.paginas), campo('Fragmentación interna', r.interna, 'bytes')];
      const s = [p(num(by) + ' / ' + num(T) + ' = ' + num(by / T, 3) + ', que se redondea hacia arriba: <b>' + r.paginas + ' páginas</b>.'), p(r.paginas + ' · ' + num(T) + ' − ' + num(by) + ' = <b>' + num(r.interna) + ' bytes</b>, todos en la última página.')];
      let q = p('Un proceso mide <b>' + num(by) + ' bytes</b> y el sistema usa páginas de <b>' + U.tam(T) + '</b>.');
      if (dif > 1) { const e = U.pick(rnd, [4, 8]); f.push(campo('Tamaño de su tabla de páginas', r.paginas * e, 'bytes')); s.push(p('La tabla tiene una entrada por página: ' + r.paginas + ' · ' + e + ' = <b>' + r.paginas * e + ' bytes</b>.')); q += p('Su tabla de páginas solo tiene las entradas que necesita, de <b>' + e + ' bytes</b> cada una.'); }
      if (dif === 3) { const P = 128 * KI; f.push(campo('Fragmentación interna en una partición fija de 128 KiB', P - by, 'bytes')); s.push(p('En una partición fija de 128 KiB sobran 131' + '\u00a0072 − ' + num(by) + ' = <b>' + num(P - by) + ' bytes</b>.')); q += p('Compáralo con cargarlo entero en una partición fija de 128 KiB.'); }
      return mk('pag-frag', dif, 'Cuánto se desperdicia al paginar', q, f, s);
    }
  };

  G.tabla = {
    n: 'Tamaño de la tabla de páginas', t: 6, l: 'T6-6',
    metodo: ['Bits de desplazamiento = log<sub>2</sub>(tamaño de página).', 'Bits de página = bits de la dirección lógica − bits de desplazamiento.', 'Entradas = 2 elevado a los bits de página.', 'Tamaño de la tabla = entradas · bytes por entrada.', 'La tabla invertida tiene una entrada por marco: memoria física / tamaño de página.'],
    errores: ['Dividir por el tamaño de la memoria física en la tabla normal: depende del espacio lógico.', 'Olvidar multiplicar por los bytes de cada entrada.', 'Confundir bits con bytes.', 'Contar una tabla invertida por proceso: hay una para todo el sistema.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const T = KI * U.pick(rnd, dif === 1 ? [4] : [1, 2, 4, 8, 16]), bits = U.pick(rnd, dif === 1 ? [32, 24, 20] : [24, 28, 30, 32, 36]), e = U.pick(rnd, [4, 8]), fis = Math.pow(2, U.ri(rnd, 28, 34)), r = A.tablaPaginas(bits, T, e, fis);
      const u = r.bytes >= 1048576 ? ['MiB', 1048576] : ['KiB', KI], f = [campo('Bits de desplazamiento', r.despBits), campo('Bits del número de página', r.pagBits), campo('Tamaño de la tabla completa', r.bytes / u[1], u[0])];
      const s = [p(U.tam(T) + ' son 2<sup>' + r.despBits + '</sup> bytes: <b>' + r.despBits + ' bits</b> de desplazamiento.'), p('Quedan ' + bits + ' − ' + r.despBits + ' = <b>' + r.pagBits + ' bits</b> de página, es decir, 2<sup>' + r.pagBits + '</sup> entradas.'), p('2<sup>' + r.pagBits + '</sup> · ' + e + ' bytes = <b>' + num(r.bytes / u[1]) + ' ' + u[0] + '</b> por proceso.')];
      let q = p('Un sistema usa direcciones lógicas de <b>' + bits + ' bits</b>, páginas de <b>' + U.tam(T) + '</b> y entradas de tabla de <b>' + e + ' bytes</b>. Calcula lo que ocupa la tabla de páginas completa de un proceso, con un solo nivel.');
      if (dif > 1) { f.push(campo('Marcos de la memoria física', r.marcos)); s.push(p('Marcos: ' + U.tam(fis) + ' / ' + U.tam(T) + ' = <b>' + num(r.marcos) + '</b>.')); q += p('La memoria física es de <b>' + U.tam(fis) + '</b>.'); }
      if (dif === 3) { f.push(campo('Tamaño de la tabla invertida', r.bytesInvertida / KI, 'KiB')); s.push(p('La invertida tiene una entrada por marco: ' + num(r.marcos) + ' · ' + e + ' bytes = <b>' + num(r.bytesInvertida / KI) + ' KiB</b>, una sola para todo el sistema.')); q += p('Compárala con una tabla de páginas invertida cuyas entradas midan lo mismo.'); }
      return mk('tabla', dif, 'Lo que ocupa la tabla de páginas', q, f, s);
    }
  };

  G.tlb = {
    n: 'Tiempo de acceso efectivo con TLB', t: 6, l: 'T6-6',
    metodo: ['Camino del acierto: TLB + memoria.', 'Camino del fallo: TLB + un acceso por cada nivel de tabla + memoria.', 'Tiempo efectivo = a · acierto + (1 − a) · fallo.', 'Si te piden la tasa, escribe la igualdad con a como incógnita y despeja.', 'Comprueba que el resultado queda entre los dos caminos.'],
    errores: ['Olvidar el tiempo de la TLB en el camino del fallo.', 'Contar un solo acceso a memoria en el fallo: faltan la tabla o el dato.', 'Cambiar los pesos: a multiplica al acierto.', 'Con varios niveles, sumar un acceso en lugar de uno por nivel.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const mem = U.pick(rnd, [50, 60, 80, 100, 120, 200]), tlb = U.pick(rnd, [2, 5, 10, 20]), a = U.pick(rnd, [0.8, 0.85, 0.9, 0.95, 0.98, 0.99]), n = dif === 1 ? 1 : U.pick(rnd, [2, 3, 4]);
      const r = A.taef(mem, tlb, a, n), f = [campo('Acceso con acierto', r.acierto, 'ns'), campo('Acceso con fallo', r.fallo, 'ns'), campo('Tiempo de acceso efectivo', r.t, 'ns', 0.06)], s = r.pasos.map(x => p(x.t + ' ns.'));
      let q = p('Consultar la TLB cuesta <b>' + tlb + ' ns</b> y cada acceso a memoria, <b>' + mem + ' ns</b>. La TLB acierta el <b>' + num(100 * a) + ' %</b> de las veces y la tabla de páginas, en memoria, tiene <b>' + (n === 1 ? 'un nivel' : n + ' niveles') + '</b>. La TLB se consulta siempre primero. Calcula el tiempo de acceso efectivo.');
      if (dif === 3) { const g = U.pick(rnd, [0.15, 0.2, 0.25, 0.3, 0.5].filter(x => mem * (1 + x) > r.acierto)), mx = mem * (1 + g), am = A.taefMin(mem, tlb, mx, n); if (am < 1) { f.push(campo('Tasa de acierto mínima', 100 * am, '%', 0.06)); s.push(p('Límite: ' + mem + ' · ' + num(1 + g) + ' = ' + num(mx) + ' ns. De ' + num(r.fallo) + ' − ' + num(n * mem) + ' · a ≤ ' + num(mx) + ' sale a ≥ ' + num(r.fallo - mx) + ' / ' + num(n * mem) + ' = <b>' + num(100 * am) + ' %</b>.')); q += p('¿Qué tasa de acierto hace falta para que el acceso no cueste más de un ' + num(100 * g) + ' % por encima de los ' + mem + ' ns de un acceso sin paginación?'); } }
      return mk('tlb', dif, 'La TLB y los accesos a memoria', q, f, s, { w: 'taef', p: n > 1 ? { mem, tlb, acierto: a, niveles: n } : { mem, tlb, acierto: a } });
    }
  };
})();

/* ───────────────────────── Tema 7 · Memoria virtual ─────────────────────────
 * Convenciones:
 *  Los marcos empiezan vacíos y se llenan en orden; los fallos de llenarlos CUENTAN (Stallings los descuenta, la asignatura no).
 *  FIFO sale el que entró antes; LRU, el que lleva más tiempo sin usarse; OPT, el que más tarda en volver a pedirse (si varios no vuelven, el que entró antes).
 *  RELOJ: la página entra con R = 1 y la aguja avanza al marco siguiente; un acierto pone R = 1 sin mover la aguja; al buscar víctima,
 *    la aguja apaga los bits a 1 y avanza hasta encontrar un 0.
 *  Tiempo efectivo = (1 − p) · memoria + p · servicio del fallo, con todo en ns. Degradación: se pide p < (límite − mem) / (fallo − mem).
 *  Conjunto de trabajo: páginas distintas de las últimas Δ referencias. Reparto proporcional: parte entera y el resto queda de reserva.
 *  Envejecimiento: registro de 8 bits a cero; en cada intervalo se desplaza a la derecha y entra R por la izquierda; sale el menor. */
(function () {
  'use strict';
  const U = TEO.ejU, A = TEO.alg, G = TEO.gen, num = U.num, p = U.p, campo = U.campo, mk = U.mk, KI = 1024;
  const ALP = { CLOCK: 'RELOJ', 'ÓPTIMO': 'OPT', OPTIMO: 'OPT' }, NP = { FIFO: 'FIFO', LRU: 'LRU', OPT: 'el óptimo', RELOJ: 'el reloj' };
  /* paginas(ref, marcos, alg): alg FIFO | LRU | OPT | RELOJ
   * → { fallos, aciertos, tasa, pasos:[{ i, ref, fallo, marco, sale, libre, marcos:[…|null], bits, aguja, apaga:[marcos], empate, por }] } */
  A.paginas = function (ref, m, alg) {
    alg = ALP[alg] || alg;
    if (!NP[alg]) throw new Error('Algoritmo desconocido: ' + alg);
    const F = Array(m).fill(null), entra = Array(m).fill(0), uso = Array(m).fill(0), R = Array(m).fill(0), pasos = []; let ag = 0, fallos = 0;
    ref.forEach((x, i) => {
      let k = F.indexOf(x), sale = null, por = 'ya está en memoria', apaga = [], empate = false; const fallo = k < 0; let libre = false;
      if (!fallo) { uso[k] = i; R[k] = 1; }
      else {
        fallos++;
        k = alg === 'RELOJ' && F[ag] === null ? ag : F.indexOf(null);
        if (k >= 0) { libre = true; por = 'hay un marco libre'; }
        else if (alg === 'RELOJ') { while (R[ag]) { R[ag] = 0; apaga.push(ag); ag = (ag + 1) % m; } k = ag; por = apaga.length ? 'la aguja apaga el bit de ' + U.lista(apaga.map(z => String(F[z]))) + ' y se para en ' + F[k] + ', con R = 0' : 'la aguja ya está en ' + F[k] + ', con R = 0'; }
        else if (alg === 'OPT') {
          const d = F.map(z => { const j = ref.indexOf(z, i + 1); return j < 0 ? Infinity : j; }), mx = Math.max(...d), c = F.map((z, j) => j).filter(j => d[j] === mx);
          empate = c.length > 1; k = c.sort((a, b) => entra[a] - entra[b])[0]; por = mx === Infinity ? F[k] + ' no se vuelve a pedir' : F[k] + ' es el que más tarda en volver a pedirse';
        } else { const c = alg === 'FIFO' ? entra : uso; k = 0; for (let j = 1; j < m; j++) if (c[j] < c[k]) k = j; por = alg === 'FIFO' ? F[k] + ' entró antes que los demás' : F[k] + ' es el que lleva más tiempo sin usarse'; }
        if (!libre) sale = F[k];
        F[k] = x; entra[k] = i; uso[k] = i; R[k] = 1; if (alg === 'RELOJ') ag = (k + 1) % m;
      }
      pasos.push({ i, ref: x, fallo, marco: k, sale, libre, marcos: F.slice(), bits: alg === 'RELOJ' ? R.slice() : undefined, aguja: alg === 'RELOJ' ? ag : undefined, apaga, empate, por });
    });
    return { alg, fallos, aciertos: ref.length - fallos, tasa: fallos / ref.length, pasos };
  };
  /* Tiempo efectivo con fallos de página (todo en la misma unidad) y tasa máxima para un límite */
  A.taefFallo = (mem, fallo, pf) => (1 - pf) * mem + pf * fallo;
  A.fallosMax = (mem, fallo, limite) => { const pm = (limite - mem) / (fallo - mem); return { p: pm, cada: 1 / pm }; };
  /* Servicio medio de un fallo cuando una fracción de las víctimas está modificada (hay que escribirlas) */
  A.servicio = (limpia, modif, frac) => (1 - frac) * limpia + frac * modif;
  /* multinivel(dir, [10, 10], 12) → { indices, desp, bits } */
  A.multinivel = function (dir, niveles, despBits) {
    let d = Math.floor(dir / Math.pow(2, despBits)); const idx = [];
    niveles.slice().reverse().forEach(b => { idx.unshift(d % Math.pow(2, b)); d = Math.floor(d / Math.pow(2, b)); });
    return { indices: idx, desp: dir % Math.pow(2, despBits) };
  };
  /* Tablas que necesita un proceso con dos niveles: la de primer nivel y una de segundo por cada trozo empezado de cada región (regiones alineadas) */
  A.tablasDosNiveles = (regiones, cubre) => 1 + U.suma(regiones.map(x => Math.ceil(x / cubre)));
  A.conjunto = (ref, delta) => [...new Set(ref.slice(-delta))].sort((a, b) => a - b);
  A.proporcional = (marcos, tams) => { const S = U.suma(tams), r = tams.map(x => Math.floor(marcos * x / S)); return { reparto: r, resto: marcos - U.suma(r), exacto: tams.map(x => marcos * x / S) }; };
  /* envejecimiento(bits[intervalo][página], ancho 8) → { registros, valores, victima, pasos } */
  A.envejecimiento = function (bits, n) {
    n = n || 8; const v = bits[0].map(() => 0), pasos = [];
    bits.forEach((b, i) => { b.forEach((x, j) => { v[j] = (v[j] >> 1) | (x << (n - 1)); }); pasos.push({ i: i + 1, bits: b.slice(), valores: v.slice(), registros: v.map(x => x.toString(2).padStart(n, '0')) }); });
    return { valores: v, registros: pasos[pasos.length - 1].registros, victima: v.indexOf(Math.min(...v)), pasos };
  };
  /* Recorrido de una matriz guardada por filas, cuando no cabe en memoria: fallos por filas y por columnas */
  A.matriz = function (filas, cols, elem, pag) { const fila = cols * elem, porFila = fila / pag; return { porFilas: Math.ceil(filas * fila / pag), porColumnas: filas * cols, bytesFila: fila, pagFila: porFila }; };

  const trazaPag = r => U.tabla(['Referencia'].concat(r.pasos.map(x => x.ref)), r.pasos[0].marcos.map((_, k) => ['Marco ' + k].concat(r.pasos.map(x => x.marcos[k] === null ? '' : x.bits ? x.marcos[k] + '·' + x.bits[k] : (x.fallo && x.marco === k ? '<b>' + x.marcos[k] + '</b>' : x.marcos[k]))))
    .concat(r.alg === 'RELOJ' ? [['Aguja en'].concat(r.pasos.map(x => x.aguja))] : []).concat([['Fallo'].concat(r.pasos.map(x => x.fallo ? 'F' : ''))]));
  const solPag = r => p('<b>Traza con ' + NP[r.alg] + '.</b>' + (r.alg === 'RELOJ' ? ' Cada celda es página · bit R.' : '')) + trazaPag(r) + U.ul(r.pasos.filter(x => x.sale !== null).map(x => 'Referencia ' + (x.i + 1) + ' (' + x.ref + '): sale <b>' + x.sale + '</b>; ' + x.por + '.'));
  U.solPag = solPag;
  const REGRELOJ = ' En el reloj, cada página entra con R = 1 y la aguja avanza al marco siguiente; un acierto pone R = 1 sin mover la aguja.';
  const cadena = (rnd, n, k) => { const r = []; while (r.length < n) { const x = r.length > 3 && rnd() < 0.35 ? r[r.length - U.ri(rnd, 2, 4)] : U.ri(rnd, 0, k - 1); if (x !== r[r.length - 1]) r.push(x); } return r; };
  G.pag = {
    n: 'Reemplazo de páginas', t: 7, l: 'T7-5',
    metodo: ['Dibuja una columna por referencia y una fila por marco.', 'Si la página está, es acierto: no cambia ningún marco (en LRU cambia su último uso; en el reloj, su bit).', 'Si no está, es fallo: usa un marco libre y, si no queda, elige víctima.', 'FIFO mira cuándo entró; LRU, cuándo se usó; el óptimo, cuándo se volverá a pedir; el reloj, la aguja y los bits.', 'Marca cada fallo y cuenta, también los de llenar los marcos.', 'Comprueba: el óptimo nunca falla más que otro y los fallos no bajan del número de páginas distintas.'],
    errores: ['No contar los fallos de los marcos vacíos.', 'En FIFO, renovar la antigüedad de una página al acertar.', 'En LRU, olvidar que un acierto también es un uso.', 'En el reloj, mover la aguja en los aciertos o no apagar los bits al pasar.', 'Creer que más marcos siempre dan menos fallos: con FIFO no es así.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const algs = dif === 1 ? [U.pick(rnd, ['FIFO', 'LRU'])] : dif === 2 ? [U.pick(rnd, ['LRU', 'OPT', 'RELOJ'])] : U.shuffle(rnd, ['FIFO', 'LRU', 'OPT', 'RELOJ']).slice(0, 3), m = dif === 3 ? U.pick(rnd, [3, 3, 4]) : 3;
      const x = U.busca(() => { const ref = cadena(rnd, dif === 1 ? 9 : 12, dif === 1 ? 5 : 6), r = algs.map(a => A.paginas(ref, m, a)); return { ref, r, ok: r.every(y => y.aciertos > 1 && y.pasos.filter(z => z.sale !== null).length > 1) && (dif < 3 || new Set(r.map(y => y.fallos)).size > 1) }; }, v => v.ok, 200);
      const f = [], s = x.r.map(solPag);
      x.r.forEach(r => f.push(campo('Fallos de página' + (dif === 3 ? ' con ' + NP[r.alg] : ''), r.fallos)));
      if (dif < 3) { const r = x.r[0], vs = r.pasos.filter(z => z.sale !== null); if (!vs[0].empate) f.push(campo('Página que sale en el primer reemplazo', vs[0].sale)); f.push(campo('Tasa de fallos', 100 * r.tasa, '%', 0.1)); s.push(p('Tasa de fallos: ' + r.fallos + ' / ' + x.ref.length + ' = <b>' + num(100 * r.tasa) + ' %</b>.')); }
      else s.push(p('Resultado: ' + x.r.map(r => NP[r.alg] + ', <b>' + r.fallos + '</b>').join('; ') + '.'));
      return mk('pag', dif, dif === 3 ? 'Varios algoritmos, la misma cadena' : 'Traza con ' + NP[algs[0]], p('Un proceso tiene <b>' + m + ' marcos vacíos</b> y pide las páginas <b>' + x.ref.join(', ') + '</b>. Haz la traza con <b>' + U.lista(algs.map(a => NP[a])) + '</b>. Cuenta también los fallos que llenan los marcos vacíos.' + (algs.includes('RELOJ') ? REGRELOJ : '')), f, s,
        { w: 'pag', p: { ref: x.ref, marcos: m, alg: algs[0], algs: dif === 3 ? algs : ['FIFO', 'LRU', 'OPT', 'RELOJ'] } });
    }
  };
  const BEL = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  G.belady = {
    n: 'Más marcos, ¿menos fallos?', t: 7, l: 'T7-4',
    metodo: ['Haz la traza con el primer número de marcos.', 'Repítela desde el principio con un marco más.', 'Compara los fallos.', 'Si aumentan, es la anomalía de Belady: puede pasarle a FIFO, nunca a LRU ni al óptimo.'],
    errores: ['Aprovechar la primera traza para la segunda: hay que empezar de cero.', 'Buscar la anomalía en LRU: es un algoritmo de pila y no la tiene.', 'Creer que FIFO siempre empeora: depende de la cadena.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const al = dif === 1 ? 'FIFO' : U.pick(rnd, ['FIFO', 'FIFO', 'LRU']), per = U.shuffle(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), ref = dif < 3 && rnd() < 0.5 ? BEL.map(x => per[x]) : cadena(rnd, dif === 3 ? 14 : 12, 5).map(x => per[x]), a = A.paginas(ref, 3, al), b = A.paginas(ref, 4, al), f = [campo('Fallos con 3 marcos', a.fallos), campo('Fallos con 4 marcos', b.fallos)], s = [solPag(a), solPag(b)];
      f.push({ l: '¿Aparece la anomalía de Belady? (sí o no)', a: b.fallos > a.fallos ? ['sí'] : ['no'] }); s.push(p(b.fallos > a.fallos ? 'Con un marco más hay más fallos, ' + b.fallos + ' frente a ' + a.fallos + ': <b>sí</b>, es la anomalía de Belady.' : 'Pasa de ' + a.fallos + ' a ' + b.fallos + ' fallos: <b>no</b> hay anomalía.' + (al === 'LRU' ? ' LRU no puede tenerla.' : '')));
      if (dif === 3) { const o = A.paginas(ref, 3, 'OPT'); f.push(campo('Fallos del óptimo con 3 marcos', o.fallos)); s.push(solPag(o)); }
      return mk('belady', dif, al + ' con tres y con cuatro marcos', p('Con la cadena <b>' + ref.join(', ') + '</b> y los marcos vacíos al empezar, cuenta los fallos de <b>' + al + '</b> con 3 y con 4 marcos, incluidos los que llenan los marcos.' + (dif === 3 ? ' Compara el primer caso con el óptimo.' : '')), f, s, { w: 'pag', p: { ref, marcos: 3, alg: al, algs: ['FIFO', 'LRU', 'OPT'] } });
    }
  };

  G.fallo = {
    n: 'Tiempo efectivo con fallos de página', t: 7, l: 'T7-3',
    metodo: ['Pasa todo a nanosegundos: 1 ms = 1 000 000 ns y 1 µs = 1000 ns.', 'Si hay víctimas modificadas, calcula antes el servicio medio de un fallo.', 'Tiempo efectivo = (1 − p) · memoria + p · servicio.', 'Para la tasa máxima: p = (límite − memoria) / (servicio − memoria).', 'Un fallo cada 1 / p accesos.', 'Comprueba el orden de magnitud: con disco mecánico, uno entre cientos de miles.'],
    errores: ['Mezclar ns, µs y ms.', 'Ponderar al revés las víctimas: las modificadas cuestan dos transferencias.', 'Dividir entre el servicio sin restar el acceso a memoria.', 'Dar p cuando piden cada cuántos accesos, o al revés.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const mem = U.pick(rnd, [100, 150, 200]), nvme = rnd() < 0.4, f = [], s = []; let serv, q;
      if (nvme) { const us = U.pick(rnd, [50, 75, 80, 100]); serv = us * 1000; q = 'Un acceso a memoria cuesta <b>' + mem + ' ns</b> y servir un fallo de página, desde un SSD, <b>' + us + ' µs</b>.'; s.push(p(us + ' µs = ' + num(serv) + ' ns.')); }
      else if (dif === 1) { const ms = U.pick(rnd, [5, 8, 10]); serv = ms * 1e6; q = 'Un acceso a memoria cuesta <b>' + mem + ' ns</b> y servir un fallo de página, <b>' + ms + ' ms</b>.'; s.push(p(ms + ' ms = ' + num(serv) + ' ns.')); }
      else { const ms = U.pick(rnd, [5, 8, 10]), fr = U.pick(rnd, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7]), m = A.servicio(ms, 2 * ms, fr); serv = m * 1e6; q = 'Un acceso a memoria cuesta <b>' + mem + ' ns</b>. Nunca hay marcos libres: servir un fallo cuesta <b>' + ms + ' ms</b> si la víctima está limpia y <b>' + 2 * ms + ' ms</b> si está modificada. El <b>' + num(100 * fr) + ' %</b> de las víctimas están modificadas.'; f.push(campo('Servicio medio de un fallo', m, 'ms', 0.01)); s.push(p('Servicio medio: ' + num(1 - fr) + ' · ' + ms + ' + ' + num(fr) + ' · ' + 2 * ms + ' = <b>' + num(m) + ' ms</b> = ' + num(serv) + ' ns.')); }
      const k = U.pick(rnd, nvme ? [500, 1000, 2000, 5000] : [1000, 10000, 100000]), t = A.taefFallo(mem, serv, 1 / k); let w;
      if (dif < 3 || rnd() < 0.5) { f.push(campo('Tiempo de acceso efectivo', t, 'ns', Math.max(0.1, t * 0.002))); s.push(p('Tiempo efectivo = (1 − 1/' + num(k) + ') · ' + mem + ' + (1/' + num(k) + ') · ' + num(serv) + ' = <b>' + num(t) + ' ns</b>.')); q = p(q + ' Hay un fallo cada <b>' + num(k) + '</b> accesos.'); if (dif === 1) { f.push(campo('Veces más lenta que sin fallos', t / mem, undefined, Math.max(0.02, t / mem * 0.005))); s.push(p(num(t) + ' / ' + mem + ' = <b>' + num(t / mem) + '</b> veces más lenta.')); } w = 1 / k; } else q = p(q);
      if (dif > 1) { const g = U.pick(rnd, [10, 20, 25, 50]), r = A.fallosMax(mem, serv, mem * (1 + g / 100)); f.push(campo('Accesos por cada fallo, como mínimo, para no degradar más del ' + g + ' %', r.cada, undefined, r.cada * 0.002 + 1, 0)); q += p('¿Cada cuántos accesos puede haber, como mucho, un fallo para que el tiempo efectivo no supere en más de un <b>' + g + ' %</b> al de memoria?'); s.push(p('Límite: ' + num(mem * (1 + g / 100)) + ' ns. p ≤ (' + num(mem * (1 + g / 100)) + ' − ' + mem + ') / (' + num(serv) + ' − ' + mem + ') = ' + num(mem * g / 100) + ' / ' + num(serv - mem) + ' ≈ ' + U.sci(r.p) + ', es decir, un fallo cada <b>' + num(r.cada, 0) + '</b> accesos.')); w = w || r.p; }
      return mk('fallo', dif, 'Lo que cuesta un fallo de página', q, f, s, { w: 'taef', p: { mem, fallo: serv, p: w } });
    }
  };

  G.mnivel = {
    n: 'Tablas de varios niveles', t: 7, l: 'T7-9',
    metodo: ['Escribe la dirección en binario, o en hexadecimal si el corte cae bien.', 'Separa primero el desplazamiento: los bits de menor peso.', 'Reparte los demás entre los niveles, del último al primero.', 'Pasa cada trozo a decimal: es el índice en la tabla de ese nivel.', 'Lo que cubre una tabla del último nivel = entradas · tamaño de página.', 'Tablas = una de primer nivel más una de segundo por cada trozo usado.'],
    errores: ['Empezar a cortar por la izquierda con los bits del desplazamiento.', 'Olvidar contar la tabla de primer nivel.', 'Contar como tablas las páginas del proceso.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const niv = [10, 10], a = U.ri(rnd, 0, 60), b = U.ri(rnd, 0, 1023), d = U.ri(rnd, 1, 4095), dir = a * 4194304 + b * 4096 + d, r = A.multinivel(dir, niv, 12), hex = '0x' + dir.toString(16).toUpperCase().padStart(8, '0');
      const f = [campo('Índice de primer nivel (PT1)', r.indices[0]), campo('Índice de segundo nivel (PT2)', r.indices[1]), campo('Desplazamiento', r.desp)], s = [p(hex + ' = ' + num(dir) + '. Desplazamiento: los 12 bits bajos, 0x' + hex.slice(-3) + ' = <b>' + r.desp + '</b>.'), p('Los 20 altos son ' + num(Math.floor(dir / 4096)) + ' = ' + r.indices[0] + ' · 1024 + ' + r.indices[1] + ': PT1 = <b>' + r.indices[0] + '</b> y PT2 = <b>' + r.indices[1] + '</b>.')];
      let q = p('Un sistema de <b>32 bits</b> con páginas de 4 KiB usa una tabla de <b>dos niveles</b>: 10 bits de primer nivel (PT1), 10 de segundo (PT2) y 12 de desplazamiento. Parte la dirección <b>' + (dif === 1 ? num(dir) : hex) + '</b>. Da los índices en decimal.');
      if (dif > 1) { const x = U.ri(rnd, 1, 12) * 4 - (dif === 3 ? U.ri(rnd, 1, 3) : 0), y = U.ri(rnd, 1, 3) * 4, t = A.tablasDosNiveles([x, y], 4); f.push(campo('Tablas que necesita el proceso', t), campo('Espacio que ocupan esas tablas', 4 * t, 'KiB')); s.push(p('Cada tabla de segundo nivel cubre 1024 · 4 KiB = 4 MiB. Hacen falta ' + Math.ceil(x / 4) + ' para los ' + x + ' MiB bajos y ' + y / 4 + ' para los ' + y + ' de la pila, más la de primer nivel: <b>' + t + '</b>.'), p('Cada tabla ocupa 1024 · 4 bytes = 4 KiB: en total, <b>' + 4 * t + ' KiB</b>, frente a los 4 MiB de una tabla de un solo nivel.')); q += p('Las entradas ocupan 4 bytes. Un proceso usa ' + x + ' MiB seguidos desde la dirección 0 y ' + y + ' MiB de pila que acaban en la dirección más alta. ¿Cuántas tablas necesita, contando la de primer nivel?'); }
      return mk('mnivel', dif, 'Partir la dirección en niveles', q, f, s);
    }
  };

  G.ws = {
    n: 'Conjunto de trabajo y control de carga', t: 7, l: 'T7-8',
    metodo: ['Toma las últimas Δ referencias de cada proceso.', 'Cuenta las páginas distintas: ese es el tamaño de su conjunto de trabajo.', 'Suma los de todos: es la demanda D.', 'Compara D con los marcos m.', 'Si D es mayor que m, hay que suspender un proceso; si no, caben todos.'],
    errores: ['Contar referencias repetidas en lugar de páginas distintas.', 'Tomar las primeras Δ referencias, y no las últimas.', 'Suspender cuando D es igual a m: todavía cabe.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const n = dif === 1 ? 2 : 3, L = 10; let b = 0; const ch = Array.from({ length: n }, () => { const k = U.ri(rnd, 2, 5), b0 = b, c = cadena(rnd, L, k).map(x => x + b0); b += k; return c; }), D = dif === 3 ? [4, 8] : [U.ri(rnd, 4, 7)], f = [], s = [];
      const d0 = U.suma(ch.map(c => A.conjunto(c, D[0]).length)), m = Math.max(2, d0 + U.ri(rnd, -2, 2));
      D.forEach(d => { const w = ch.map(c => A.conjunto(c, d)), t = U.suma(w.map(x => x.length)), c = dif === 3 ? ' con Δ = ' + d : ''; if (dif < 3) w.forEach((x, i) => f.push(campo('Tamaño del conjunto de trabajo de P' + (i + 1), x.length))); f.push(campo('Demanda total D' + c, t), { l: '¿Hay que suspender un proceso' + c + '? (sí o no)', a: [t > m ? 'sí' : 'no'] });
        s.push(p('<b>Δ = ' + d + '.</b>') + U.tabla(['Proceso', 'Últimas ' + d, 'Conjunto de trabajo', 'Tamaño'], w.map((x, i) => ['P' + (i + 1), ch[i].slice(-d).join(' '), '{' + x.join(', ') + '}', x.length])) + p('D = ' + w.map(x => x.length).join(' + ') + ' = <b>' + t + '</b>, ' + (t > m ? 'mayor que ' + m + ': <b>sí</b>, hay que suspender un proceso.' : 'que no supera los ' + m + ' marcos: <b>no</b> se suspende ninguno.'))); });
      return mk('ws', dif, 'Cuántos marcos piden', p('Hay <b>' + m + ' marcos</b> y ' + n + ' procesos con estas cadenas de referencias, de la más antigua a la más reciente:') + U.tabla(['Proceso', 'Referencias'], ch.map((c, i) => ['P' + (i + 1), c.join(' ')])) + p('Calcula los conjuntos de trabajo con una ventana <b>Δ = ' + D.join('</b> y con <b>Δ = ') + '</b> tras la última referencia, y di si el sistema tiene que suspender algún proceso.'), f, s);
    }
  };

  G.reparto = {
    n: 'Reparto de marcos', t: 7, l: 'T7-8',
    metodo: ['Suma los tamaños de todos los procesos: S.', 'A cada uno le tocan m · tamaño / S marcos.', 'Quédate con la parte entera.', 'Resta lo repartido: lo que sobra queda de reserva.', 'El reparto equitativo es m / n, también con parte entera.'],
    errores: ['Redondear al más cercano en lugar de tomar la parte entera.', 'Olvidar los marcos que sobran.', 'Dividir por el mayor proceso y no por la suma.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const n = dif === 1 ? 2 : dif + 1, T = Array.from({ length: n }, () => U.ri(rnd, 2, 30) * 5), m = U.ri(rnd, 20, 95), r = A.proporcional(m, T), S = U.suma(T), f = r.reparto.map((x, i) => campo('Marcos de P' + (i + 1), x)).concat([campo('Marcos de reserva', r.resto)]), s = [p('S = ' + T.join(' + ') + ' = ' + S + '.')].concat(T.map((x, i) => p('P' + (i + 1) + ': ' + m + ' · ' + x + ' / ' + S + ' = ' + num(r.exacto[i]) + ', parte entera <b>' + r.reparto[i] + '</b>.')));
      s.push(p('Sobran ' + m + ' − ' + U.suma(r.reparto) + ' = <b>' + r.resto + '</b>.')); if (dif > 1) { f.push(campo('Marcos por proceso con reparto equitativo', Math.floor(m / n))); s.push(p('Equitativo: ' + m + ' / ' + n + ' = ' + num(m / n) + ', es decir, <b>' + Math.floor(m / n) + '</b> cada uno.')); }
      return mk('reparto', dif, 'Reparto proporcional', p('Hay <b>' + m + ' marcos libres</b> para ' + n + ' procesos de <b>' + U.lista(T.map(String)) + ' páginas</b> (P1 a P' + n + ', en ese orden). Repártelos de forma <b>proporcional al tamaño</b>, tomando la parte entera.' + (dif > 1 ? ' Después calcula cuántos recibiría cada uno con un reparto equitativo.' : '')), f, s);
    }
  };

  G.envejecimiento = {
    n: 'Envejecimiento', t: 7, l: 'T7-6',
    metodo: ['Cada página tiene un registro de 8 bits que empieza a cero.', 'En cada intervalo, desplaza el registro un bit a la derecha.', 'Mete el bit de referencia del intervalo por la izquierda.', 'Al final, lee cada registro como un número sin signo.', 'Sale la página de valor menor.'],
    errores: ['Meter el bit por la derecha.', 'Contar unos, como en LFU: importa cuándo, no cuántos.', 'Expulsar el valor mayor.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const n = dif + 1 < 3 ? 2 : dif === 2 ? 3 : 4, it = dif + 2, N = 'ABCD', x = U.busca(() => { const b = Array.from({ length: it }, () => Array.from({ length: n }, () => U.ri(rnd, 0, 1))), r = A.envejecimiento(b); return { b, r, ok: new Set(r.valores).size === n }; }, v => v.ok, 300), r = x.r;
      const f = r.valores.map((v, i) => campo('Registro de ' + N[i] + ', en decimal', v)).concat([{ l: 'Página que sale', a: [N[r.victima]] }]);
      return mk('envejecimiento', dif, 'Registros de 8 bits', p('El sistema usa el <b>envejecimiento</b> con registros de <b>8 bits</b> que empiezan a cero. En cada intervalo, el registro se desplaza a la derecha y el bit de referencia entra por la izquierda. Los bits de referencia han sido:') + U.tabla(['Intervalo'].concat(r.valores.map((_, i) => N[i])), x.b.map((b, i) => [i + 1].concat(b))), f,
        [U.tabla(['Tras el intervalo'].concat(r.valores.map((_, i) => N[i])), r.pasos.map(q => [q.i].concat(q.registros.map((g, i) => g + ' (' + q.valores[i] + ')')))), p('El menor es el de <b>' + N[r.victima] + '</b>: lleva más tiempo sin usarse, y sale.')]);
    }
  };

  G.matriz = {
    n: 'Recorrer una matriz por filas o por columnas', t: 7, l: 'T7-3',
    metodo: ['Calcula lo que ocupa una fila: columnas · bytes por elemento.', 'En C, una fila va seguida de la siguiente.', 'Por filas: un fallo por cada página de la matriz.', 'Por columnas, si una fila ocupa una página o más y no caben todas: un fallo por elemento.', 'Compara los dos: la diferencia es la localidad.'],
    errores: ['Creer que el orden de los bucles no importa porque los accesos son los mismos.', 'Suponer que la matriz se guarda por columnas, como en Fortran.', 'Olvidar los bytes de cada elemento.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const e = U.pick(rnd, [['int', 4], ['double', 8]]), P = KI * U.pick(rnd, [1, 2, 4, 8]), c = P / e[1] * (dif === 1 ? 1 : U.pick(rnd, [1, 2, 4])), fl = U.pick(rnd, [64, 128, 256, 512, 1024]), r = A.matriz(fl, c, e[1], P), f = [campo('Páginas que ocupa la matriz', r.porFilas), campo('Fallos por filas', r.porFilas), campo('Fallos por columnas', r.porColumnas)], s = [p('Una fila ocupa ' + c + ' · ' + e[1] + ' = ' + num(r.bytesFila) + ' bytes: ' + (r.pagFila === 1 ? 'una página' : num(r.pagFila) + ' páginas') + '. La matriz ocupa ' + num(fl) + ' · ' + r.pagFila + ' = <b>' + num(r.porFilas) + ' páginas</b>.'), p('<b>Por filas</b> se termina cada página antes de pasar a la siguiente: ' + num(r.porFilas) + ' fallos.'), p('<b>Por columnas</b> cada acceso cambia de fila y, por tanto, de página; al volver, ya se ha expulsado: ' + num(fl) + ' · ' + num(c) + ' = <b>' + num(r.porColumnas) + '</b> fallos.')];
      if (dif === 3) { f.push(campo('Veces más fallos por columnas', r.porColumnas / r.porFilas)); s.push(p(num(r.porColumnas) + ' / ' + num(r.porFilas) + ' = <b>' + num(r.porColumnas / r.porFilas) + '</b>.')); }
      return mk('matriz', dif, 'El orden de los bucles', p('Un programa en C pone a cero <code>' + e[0] + ' a[' + fl + '][' + c + '];</code>, con <code>' + e[0] + '</code> de ' + e[1] + ' bytes y páginas de <b>' + U.tam(P) + '</b>. La matriz empieza al principio de una página, sus páginas no están en memoria y el proceso tiene menos de ' + fl + ' marcos para ella, con reemplazo LRU. Cuenta los fallos que causa la matriz al recorrerla por filas y al recorrerla por columnas.'), f, s);
    }
  };
})();

/* ───────────────────────── Tema 9 · Disco y RAID ─────────────────────────
 * Convenciones:
 *  SCAN y C-SCAN llegan al extremo del disco (cilindro 0 o el último) y ese tramo cuenta, también el retorno de C-SCAN.
 *  LOOK y C-LOOK se paran en la última petición. Ninguno se mueve más cuando ya no quedan peticiones: sin nada detrás, no hay viaje al extremo.
 *  SSTF: la web no define el empate; el motor toma la que llegó antes y lo marca, y los generadores evitan empates.
 *  Acceso = búsqueda + media vuelta + transferencia. Lectura seguida de varias pistas contiguas: en cada pista nueva, media vuelta y vuelta entera, sin búsqueda.
 *  RAID 5: la paridad de la tira i está en el disco N − 1 − (i mod N) y los datos ocupan los demás de izquierda a derecha.
 *    Escritura pequeña: 4 operaciones (leer dato y paridad, escribir dato y paridad). RAID 6: la web no da cifra, así que el motor devuelve null. */
(function () {
  'use strict';
  const U = TEO.ejU, A = TEO.alg, G = TEO.gen, num = U.num, p = U.p, campo = U.campo, mk = U.mk, KI = 1024;
  /* disco(ref, cab, alg, {cil:200, dir:1}): alg FCFS | SSTF | SCAN | CSCAN | LOOK | CLOOK
   * → { total, media, orden:[peticiones servidas], ruta:[posiciones del cabezal], empate, tramos:[{de, a, dist, sirve, tipo:'atiende'|'extremo'|'retorno'}], pasos:[tramo + {quedan, por}] } */
  A.disco = function (ref, cab, alg, o) {
    alg = ({ FIFO: 'FCFS', 'C-SCAN': 'CSCAN', 'C-LOOK': 'CLOOK', SSF: 'SSTF' })[alg] || alg;
    const cil = (o && o.cil) || 200, dir = o && o.dir !== undefined ? (o.dir > 0 ? 1 : -1) : 1, cola = ref.slice(), orden = [], ruta = [cab], pasos = []; let x = cab, empate = false;
    const va = (a, sirve, tipo, por) => { if (!sirve && a === x) return; if (sirve) { cola.splice(cola.indexOf(a), 1); orden.push(a); } pasos.push({ de: x, a, dist: Math.abs(a - x), sirve, tipo, por, quedan: cola.slice() }); x = a; ruta.push(a); };
    if (alg === 'FCFS') ref.forEach(a => va(a, true, 'atiende', 'es la siguiente que llegó'));
    else if (alg === 'SSTF') while (cola.length) { const m = Math.min(...cola.map(a => Math.abs(a - x))), c = cola.filter(a => Math.abs(a - x) === m); if (new Set(c).size > 1) empate = true; va(c[0], true, 'atiende', 'es la más cercana, a ' + m); }
    else if (['SCAN', 'CSCAN', 'LOOK', 'CLOOK'].includes(alg)) {
      const del = cola.filter(a => dir > 0 ? a >= cab : a <= cab).sort((a, b) => dir * (a - b)), det = cola.filter(a => !(dir > 0 ? a >= cab : a <= cab)), ext = dir > 0 ? cil - 1 : 0, sent = dir > 0 ? 'al subir' : 'al bajar';
      del.forEach(a => va(a, true, 'atiende', 'la encuentra ' + sent));
      if (det.length) {
        if (alg === 'SCAN' || alg === 'CSCAN') va(ext, false, 'extremo', 'llega al extremo');
        if (alg === 'SCAN' || alg === 'LOOK') det.sort((a, b) => dir * (b - a)).forEach(a => va(a, true, 'atiende', 'la encuentra al volver'));
        else { det.sort((a, b) => dir * (a - b)); if (alg === 'CSCAN') va(cil - 1 - ext, false, 'retorno', 'vuelve al otro extremo sin atender'); det.forEach((a, i) => va(a, true, alg === 'CLOOK' && !i ? 'retorno' : 'atiende', alg === 'CLOOK' && !i ? 'salta a la petición más lejana' : 'la encuentra ' + sent)); }
      }
    } else throw new Error('Algoritmo desconocido: ' + alg);
    const total = U.suma(pasos.map(y => y.dist));
    return { alg, total, media: total / ref.length, orden, ruta, empate, tramos: pasos, pasos };
  };
  /* accesoDisco({rpm, busca, porPista, sectores}) en ms → { vuelta, latencia, transferencia, total, pasos } */
  A.accesoDisco = function (d) {
    const vuelta = 60000 / d.rpm, latencia = vuelta / 2, transferencia = vuelta * (d.sectores === undefined ? 1 : d.sectores) / d.porPista, total = d.busca + latencia + transferencia;
    return { vuelta, latencia, transferencia, total, pasos: ['Vuelta: 60 000 / ' + num(d.rpm) + ' = ' + num(vuelta, 3) + ' ms', 'Latencia rotacional: media vuelta, ' + num(latencia, 3) + ' ms', 'Transferencia: ' + num(vuelta, 3) + ' · ' + num(d.sectores || 1) + ' / ' + d.porPista + ' = ' + num(transferencia, 4) + ' ms', 'Acceso: ' + num(d.busca) + ' + ' + num(latencia, 3) + ' + ' + num(transferencia, 4) + ' = ' + num(total, 4) + ' ms'] };
  };
  /* Leer `pistas` pistas contiguas enteras, o esos mismos sectores repartidos al azar */
  A.lecturaDisco = function (d, pistas) { const b = A.accesoDisco({ rpm: d.rpm, busca: d.busca, porPista: d.porPista }), seg = d.busca + pistas * (b.latencia + b.vuelta), azar = pistas * d.porPista * b.total; return { secuencial: seg, aleatoria: azar, veces: azar / seg, uno: b }; };
  /* raid(nivel, N, B) → capacidad útil en las unidades de B, fallos que aguanta seguro y con suerte, y rendimiento en múltiplos de un disco */
  A.raid = function (nivel, n, B) {
    const R = { 0: [n, 0, 0, n, n, 1], 1: [n / 2, 1, n / 2, n, n / 2, 2], 10: [n / 2, 1, n / 2, n, n / 2, 2], 5: [n - 1, 1, 1, n, n / 4, 4], 6: [n - 2, 2, 2, n, null, null] }[nivel];
    if (!R) throw new Error('Nivel desconocido: ' + nivel);
    return { nivel, discos: n, util: R[0] * B, bruta: n * B, redundancia: (n - R[0]) * B, aprovecha: R[0] / n, fallos: R[1], fallosSuerte: R[2], lectura: R[3], escritura: R[4], operaciones: R[5] };
  };
  A.raidDonde = function (nivel, n, k) {
    if (nivel === 0) return { disco: k % n, tira: Math.floor(k / n), paridad: null };
    if (nivel === 1 || nivel === 10) { const m = n / 2, q = k % m; return { disco: 2 * q, copia: 2 * q + 1, tira: Math.floor(k / m), paridad: null }; }
    if (nivel === 5) { const i = Math.floor(k / (n - 1)), P = n - 1 - i % n, j = k % (n - 1); return { disco: j < P ? j : j + 1, tira: i, paridad: P }; }
    throw new Error('Nivel sin reparto: ' + nivel);
  };
  const bin = (x, b) => x.toString(2).padStart(b, '0'); U.bin = bin;
  A.paridad = bl => bl.reduce((a, b) => a ^ b, 0);
  A.paridadNueva = (viejo, nuevo, par) => viejo ^ nuevo ^ par;
  A.reconstruir = (tb, mbs) => tb * 1e12 / (mbs * 1e6); // segundos

  const ND = { FCFS: 'FCFS', SSTF: 'SSTF', SCAN: 'SCAN', CSCAN: 'C-SCAN', LOOK: 'LOOK', CLOOK: 'C-LOOK' }; U.nomDisco = ND;
  const solDisco = r => p('<b>' + ND[r.alg] + '.</b>') + U.tabla(['Va de', 'a', 'Cilindros', 'Motivo'], r.pasos.map(x => [x.de, x.a, x.dist, x.por])) + p('Total: ' + r.pasos.map(x => x.dist).join(' + ') + ' = <b>' + r.total + ' cilindros</b>.'); U.solDisco = solDisco;
  G.disco = {
    n: 'Planificación del brazo del disco', t: 9, l: 'T9-3',
    metodo: ['Dibuja la recta de cilindros y marca el cabezal y las peticiones.', 'FCFS: en orden de llegada. SSTF: siempre la más cercana a donde está ahora.', 'SCAN: sigue en su sentido, llega al extremo y vuelve. LOOK: igual, pero da la vuelta en la última petición.', 'C-SCAN: llega al extremo, vuelve al otro extremo sin atender y sigue en el mismo sentido. C-LOOK: salta de la última a la más lejana del otro lado.', 'Suma las distancias, también la del viaje al extremo y la del retorno.', 'Comprueba que has servido todas las peticiones una sola vez.'],
    errores: ['Medir en SSTF siempre desde la posición inicial.', 'Olvidar el viaje al extremo en SCAN y en C-SCAN.', 'No contar el retorno de C-SCAN o de C-LOOK.', 'Empezar en el sentido contrario al indicado.', 'Atender peticiones durante el retorno de C-SCAN.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const cil = U.pick(rnd, dif === 1 ? [100, 200] : [100, 200, 200, 400]), dir = rnd() < 0.5 ? 1 : -1, algs = dif === 1 ? [U.pick(rnd, ['FCFS', 'SSTF'])] : dif === 2 ? [U.pick(rnd, ['SCAN', 'LOOK', 'CSCAN', 'CLOOK'])] : U.shuffle(rnd, ['SSTF', 'SCAN', 'LOOK', 'CSCAN', 'CLOOK']).slice(0, 3);
      const x = U.busca(() => { const cab = U.ri(rnd, Math.floor(cil * 0.2), Math.floor(cil * 0.8)), ref = []; while (ref.length < (dif === 1 ? 6 : 8)) { const a = U.ri(rnd, 1, cil - 2); if (a !== cab && !ref.includes(a)) ref.push(a); } const r = algs.map(a => A.disco(ref, cab, a, { cil, dir })); return { cab, ref, r, ok: r.every(y => !y.empate) && ref.filter(a => a > cab).length > 1 && ref.filter(a => a < cab).length > 1 }; }, v => v.ok, 300);
      const f = [], s = x.r.map(solDisco), sen = algs.some(a => a.includes('SCAN') || a.includes('LOOK')), tope = algs.some(a => a.includes('SCAN'));
      x.r.forEach(r => { f.push(campo('Cilindros recorridos' + (dif === 3 ? ' con ' + ND[r.alg] : ''), r.total)); if (dif < 3) f.push({ l: 'Orden en que se atienden las peticiones', a: [r.orden.join(', ')] }, campo('Cilindros por petición, de media', r.media)); });
      if (dif < 3) s.push(p('Orden: ' + x.r[0].orden.join(', ') + '. De media, ' + x.r[0].total + ' / ' + x.ref.length + ' = <b>' + num(x.r[0].media) + '</b> cilindros por petición.'));
      return mk('disco', dif, dif === 3 ? 'Tres algoritmos, la misma cola' : 'El brazo con ' + ND[algs[0]], p('Un disco tiene <b>' + cil + ' cilindros</b> (0 a ' + (cil - 1) + ') y el cabezal está en el <b>' + x.cab + '</b>. Hay peticiones, en orden de llegada, para los cilindros <b>' + x.ref.join(', ') + '</b>. Calcula el recorrido con <b>' + U.lista(algs.map(a => ND[a])) + '</b>.') +
        (sen ? p('El cabezal se mueve hacia los cilindros <b>' + (dir > 0 ? 'mayores' : 'menores') + '</b>. ' + (tope ? 'SCAN y C-SCAN llegan hasta el extremo del disco, y ese tramo cuenta. ' : '') + (algs.some(a => a.includes('LOOK')) ? 'LOOK y C-LOOK se paran en la última petición. ' : '') + (algs.some(a => a[0] === 'C') ? 'El retorno también cuenta. ' : '') + 'El brazo se detiene al atender la última petición.') : ''), f, s,
        { w: 'disco', p: { cil, cab: x.cab, dir, ref: x.ref, alg: algs[0], algs: dif === 3 ? algs : ['FCFS', 'SSTF', 'SCAN', 'CSCAN', 'LOOK', 'CLOOK'] } });
    }
  };

  G.acceso = {
    n: 'Tiempo de acceso a un disco', t: 9, l: 'T9-1',
    metodo: ['Una vuelta dura 60 000 / rpm milisegundos.', 'Latencia rotacional media: media vuelta.', 'Transferencia: vuelta · sectores leídos / sectores por pista.', 'Suma búsqueda, latencia y transferencia.', 'Lectura seguida: una búsqueda y, por pista, media vuelta y una vuelta entera.', 'Lectura al azar: el acceso completo, una vez por sector.'],
    errores: ['Usar la vuelta entera como latencia.', 'Repetir la búsqueda en cada pista contigua.', 'Olvidar la búsqueda y la latencia en cada sector de la lectura al azar.', 'Confundir vueltas por minuto con vueltas por segundo.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const d = { rpm: U.pick(rnd, [5400, 6000, 7500, 10000, 12000, 15000].slice(dif === 1 ? 1 : 0)), busca: U.pick(rnd, [3, 4, 5, 6, 8, 9]), porPista: U.pick(rnd, [200, 250, 400, 500]) }, sec = dif === 1 ? 1 : U.pick(rnd, [1, 2, 4, 8]), r = A.accesoDisco(Object.assign({ sectores: sec }, d));
      const f = [campo('Latencia rotacional media', r.latencia, 'ms'), campo('Transferencia', r.transferencia, 'ms', 0.0011, 4), campo('Tiempo de acceso', r.total, 'ms')], s = r.pasos.map(t => p(t + '.'));
      let q = p('Un disco gira a <b>' + num(d.rpm) + ' vueltas por minuto</b>, tarda de media <b>' + d.busca + ' ms</b> en la búsqueda y tiene <b>' + d.porPista + ' sectores por pista</b>. Calcula el tiempo medio de acceso para leer <b>' + (sec === 1 ? 'un sector' : sec + ' sectores seguidos') + '</b>.');
      if (dif > 1) {
        const k = U.ri(rnd, 2, 10), l = A.lecturaDisco(d, k), uno = l.uno; q += p('Después, compara dos lecturas de <b>' + num(k * d.porPista) + ' sectores</b>: seguidos, en ' + k + ' pistas contiguas enteras, y repartidos al azar por el disco. En la lectura seguida solo se busca una vez; cada pista paga media vuelta de latencia y una vuelta de transferencia.');
        f.push(campo('Lectura seguida', l.secuencial, 'ms', 0.02)); s.push(p('Seguida: ' + d.busca + ' + ' + k + ' · (' + num(uno.latencia, 3) + ' + ' + num(uno.vuelta, 3) + ') = <b>' + num(l.secuencial) + ' ms</b>.'));
        f.push(campo('Lectura al azar', l.aleatoria, 'ms', l.aleatoria * 0.002)); s.push(p('Al azar: ' + num(k * d.porPista) + ' · (' + d.busca + ' + ' + num(uno.latencia, 3) + ' + ' + num(uno.transferencia, 4) + ') = <b>' + num(l.aleatoria) + ' ms</b>.'));
        if (dif === 3) { f.push(campo('Veces más lenta la lectura al azar', l.veces, undefined, Math.max(0.5, l.veces * 0.01))); s.push(p(num(l.aleatoria) + ' / ' + num(l.secuencial) + ' = <b>' + num(l.veces) + '</b> veces más lenta.')); }
      }
      return mk('acceso', dif, 'Búsqueda, latencia y transferencia', q, f, s);
    }
  };

  G.raid = {
    n: 'RAID: capacidad, fallos y rendimiento', t: 9, l: 'T9-8',
    metodo: ['Capacidad útil: RAID 0, N discos; RAID 1 y 10, N / 2; RAID 5, N − 1; RAID 6, N − 2.', 'Fallos que aguanta seguro: 0, 1, 1 y 2. RAID 1 y 10 aguantan más solo si los fallos caen en parejas distintas.', 'Lectura pequeña: trabajan los N discos.', 'Escritura pequeña: RAID 1 y 10 escriben dos veces, N / 2; RAID 5 hace cuatro operaciones, N / 4.', 'Reconstruir un disco tarda, como mínimo, capacidad / velocidad de escritura.'],
    errores: ['Decir que RAID 5 pierde un disco «de paridad»: la paridad está repartida.', 'Afirmar que RAID 10 aguanta siempre dos fallos: depende de cuáles.', 'Tratar RAID como copia de seguridad: no protege de un borrado.', 'Mezclar TB con MB al calcular la reconstrucción.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const n = 2 * U.ri(rnd, 2, 6), B = U.pick(rnd, [1, 2, 4, 8, 12, 18]), ls = dif === 1 ? [U.pick(rnd, [0, 1, 5, 6])] : U.shuffle(rnd, [0, 10, 5, 6]).slice(0, 2), f = [], s = [], nm = { 0: 'N', 1: 'N / 2', 10: 'N / 2', 5: 'N − 1', 6: 'N − 2' };
      ls.forEach(v => { const r = A.raid(v, n, B), c = dif === 1 ? '' : ' de RAID ' + v; f.push(campo('Capacidad útil' + c, r.util, 'TB'), campo('Fallos que aguanta seguro' + (dif === 1 ? '' : ' RAID ' + v), r.fallos)); s.push(p('<b>RAID ' + v + '.</b> Útiles ' + nm[v] + ' discos: ' + r.util / B + ' · ' + B + ' = <b>' + r.util + ' TB</b> de ' + r.bruta + '. Aguanta seguro ' + (r.fallos === 1 ? '<b>1</b> fallo' : '<b>' + r.fallos + '</b> fallos') + (v === 1 || v === 10 ? '; uno por pareja, con suerte' : '') + '.')); });
      let q = p('Tienes <b>' + n + ' discos de ' + B + ' TB</b>. Calcula la capacidad útil y los fallos de disco que aguanta seguro, sean cuales sean los discos que fallen, con <b>RAID ' + ls.join('</b> y con <b>RAID ') + '</b>.' + (ls.includes(1) ? ' En RAID 1 los discos forman parejas en espejo.' : ''));
      if (dif === 1) { const r = A.raid(ls[0], n, B); f.push(campo('Capacidad que se usa para redundancia', r.redundancia, 'TB')); s.push(p('Redundancia: ' + r.bruta + ' − ' + r.util + ' = <b>' + r.redundancia + ' TB</b>.')); }
      if (dif === 3) {
        const io = U.pick(rnd, [100, 120, 150, 200]), a = A.raid(10, n, B), b = A.raid(5, n, B), v = U.pick(rnd, [150, 200, 250]), t = A.reconstruir(B, v) / 3600; f.push(campo('Escrituras pequeñas por segundo con RAID 10', a.escritura * io), campo('Escrituras pequeñas por segundo con RAID 5', b.escritura * io), campo('Reconstruir un disco, como mínimo', t, 'h', 0.02));
        q += p('Cada disco hace <b>' + io + ' operaciones por segundo</b>. ¿Cuántas escrituras pequeñas al azar por segundo da el conjunto con RAID 10 y con RAID 5? En RAID 5 cada una cuesta cuatro operaciones. Por último, ¿cuánto tarda como mínimo en llenarse un disco nuevo a <b>' + v + ' MB/s</b>? (1 TB = 10<sup>12</sup> bytes, 1 MB = 10<sup>6</sup>)');
        s.push(p('RAID 10 escribe cada bloque en dos discos: ' + n + ' · ' + io + ' / 2 = <b>' + num(a.escritura * io) + '</b>.'), p('RAID 5 lee dato y paridad y escribe los dos: ' + n + ' · ' + io + ' / 4 = <b>' + num(b.escritura * io) + '</b>.'), p('Reconstrucción: ' + B + ' · 10<sup>12</sup> / (' + v + ' · 10<sup>6</sup>) = ' + num(t * 3600, 0) + ' s = <b>' + num(t) + ' h</b>.'));
      }
      return mk('raid', dif, 'Qué da cada nivel de RAID', q, f, s, { w: 'raid', p: { nivel: ls[0], discos: n } });
    }
  };

  G.paridad = {
    n: 'Paridad con XOR', t: 9, l: 'T9-9',
    metodo: ['Escribe los bloques uno debajo de otro.', 'En cada columna, la paridad es 1 si hay un número impar de unos.', 'Para rehacer un bloque perdido, haz el XOR de todos los demás, con la paridad.', 'Para actualizar: paridad nueva = dato viejo ⊕ dato nuevo ⊕ paridad vieja.', 'Comprueba: el XOR de la tira entera, con su paridad, da cero.'],
    errores: ['Sumar con acarreo en lugar de hacer el XOR.', 'Dejar fuera la paridad al reconstruir.', 'Al actualizar, usar solo el dato nuevo y la paridad vieja.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const b = dif === 3 ? 8 : 4, M = (1 << b) - 1, D = Array.from({ length: dif === 1 ? 3 : 4 }, () => U.ri(rnd, 1, M)), P = A.paridad(D), T = (v) => ({ a: [bin(v, b)] }), f = [Object.assign({ l: 'Paridad P' }, T(P))], s = [p(D.map(x => bin(x, b)).join(' ⊕ ') + ' = <b>' + bin(P, b) + '</b>.')];
      let q = p('Un RAID 5 guarda en una tira estos datos, de ' + b + ' bits: <b>' + D.map((x, i) => 'D' + i + ' = ' + bin(x, b)).join(', ') + '</b>. Calcula su paridad. Escribe todos los bits, también los ceros de la izquierda.');
      if (dif > 1) { const k = U.ri(rnd, 0, D.length - 1), E = D.map(() => U.ri(rnd, 1, M)), Q = A.paridad(E); f.push(Object.assign({ l: 'Dato perdido' }, T(E[k]))); q += p('En otra tira falla el disco de D' + k + '. Quedan <b>' + E.map((x, i) => i === k ? '' : 'D' + i + ' = ' + bin(x, b)).filter(Boolean).join(', ') + ' y P = ' + bin(Q, b) + '</b>. Rehaz el dato.'); s.push(p('D' + k + ' = ' + E.filter((_, i) => i !== k).concat(Q).map(x => bin(x, b)).join(' ⊕ ') + ' = <b>' + bin(E[k], b) + '</b>.')); }
      if (dif !== 2) { const nv = U.busca(() => U.ri(rnd, 0, M), v => v !== D[0]), R = A.paridadNueva(D[0], nv, P); f.push(Object.assign({ l: 'Paridad tras cambiar D0' }, T(R))); q += p('Después, D0 ' + (dif === 3 ? 'de la primera tira ' : '') + 'cambia a <b>' + bin(nv, b) + '</b>. ¿Qué paridad queda en su tira?'); s.push(p('P nueva = ' + bin(D[0], b) + ' ⊕ ' + bin(nv, b) + ' ⊕ ' + bin(P, b) + ' = <b>' + bin(R, b) + '</b>. Cuesta cuatro operaciones: leer dato y paridad, y escribir los dos.')); }
      return mk('paridad', dif, 'El XOR de una tira', q, f, s, { w: 'raid', p: { nivel: 5, discos: D.length + 1 } });
    }
  };
})();

/* ───────────────────────── Tema 10 · Ficheros ─────────────────────────
 * Convenciones:
 *  Los bloques lógicos se numeran desde 0. 1 KB = 1024 bytes, como en la web (KB = KiB en este tema).
 *  Lecturas para llegar a un dato = bloques de índices + el bloque de datos, con el nodo i ya en memoria.
 *  Enlazada: para llegar al bloque k se leen antes los k anteriores: k + 1 lecturas. FAT en memoria: se leen k entradas y un solo bloque del disco.
 *  Ruta: con el nodo i de partida en memoria, dos lecturas por componente (el bloque del directorio y el nodo i que indica), hasta tener el nodo i del fichero. */
(function () {
  'use strict';
  const U = TEO.ejU, A = TEO.alg, G = TEO.gen, num = U.num, p = U.p, campo = U.campo, mk = U.mk, KI = 1024;
  const NV = ['directa', 'indirecta simple', 'indirecta doble', 'indirecta triple'], ADM = [['directa', 'directo', 'directas'], ['indirecta simple', 'simple'], ['indirecta doble', 'doble'], ['indirecta triple', 'triple']]; U.nivelesI = ADM;
  const kb = b => U.tam(b).replace('KiB', 'KB').replace('MiB', 'MB').replace('GiB', 'GB').replace('TiB', 'TB'); U.kb = kb;
  /* inodo({bloque, punt, directos, niveles:3}, byte) → { porBloque, n, desp, nivel (0 directa … 3 triple, null si no cabe), nombre, indices, lecturas, maxBloques, maxBytes, pasos } */
  A.inodo = function (c, byte) {
    const q = Math.floor(c.bloque / c.punt), L = c.niveles === undefined ? 3 : c.niveles, n = Math.floor(byte / c.bloque), desp = byte % c.bloque; let max = c.directos; for (let i = 1; i <= L; i++) max += Math.pow(q, i);
    const pasos = [{ k: 'bloque', t: 'Bloque lógico = ' + num(byte) + ' div ' + num(c.bloque) + ' = ' + num(n) + ', desplazamiento ' + num(desp) }]; let nivel = null, indices = [], r = n;
    if (n < c.directos) { nivel = 0; indices = [n]; pasos.push({ k: 'nivel', t: num(n) + ' es menor que ' + c.directos + ': lo da la dirección directa ' + n }); }
    else { r -= c.directos; pasos.push({ k: 'resta', t: 'Quitando las ' + c.directos + ' directas quedan ' + num(r) }); for (let i = 1; i <= L; i++) { const t = Math.pow(q, i); if (r < t) { nivel = i; let z = r; for (let j = 0; j < i; j++) { indices.unshift(z % q); z = Math.floor(z / q); } pasos.push({ k: 'nivel', t: num(r) + ' es menor que ' + num(t) + ': está en la ' + NV[i] + ', con ' + (i > 1 ? 'índices ' : 'índice ') + indices.join(', ') }); break; } r -= t; pasos.push({ k: 'resta', t: 'No cabe en la ' + NV[i] + ', que alcanza ' + num(t) + ': quedan ' + num(r) }); } }
    return { porBloque: q, n, desp, nivel, nombre: nivel === null ? null : NV[nivel], indices, lecturas: nivel === null ? null : nivel + 1, maxBloques: max, maxBytes: max * c.bloque, pasos };
  };
  /* Bloques de índices que necesita un fichero de `bloques` bloques de datos */
  A.bloquesIndices = function (c, bloques) { const q = c.bloque / c.punt; let r = bloques - c.directos, t = 0; for (let i = 1; r > 0 && i <= 3; i++) { let x = Math.min(r, Math.pow(q, i)); r -= x; for (let j = 0; j < i; j++) { x = Math.ceil(x / q); t += x; } } return t; };
  /* fat(tabla {bloque: siguiente|-1}, primero, k) → { cadena, bloque, entradas, lecturas } */
  A.fat = function (tabla, primero, k) { const c = []; for (let b = primero; b !== -1 && b !== undefined && c.length < 1e5; b = tabla[b]) c.push(b); return { cadena: c, bloque: k < c.length ? c[k] : null, entradas: k, lecturas: 1 }; };
  A.contigua = (primero, largo, k) => ({ bloque: k < largo ? primero + k : null, lecturas: 1 });
  A.enlazada = (cadena, k) => ({ bloque: k < cadena.length ? cadena[k] : null, lecturas: k + 1 });
  A.indexada = (indice, k) => ({ bloque: k < indice.length ? indice[k] : null, lecturas: 2 });
  /* extensiones [[primer bloque, cuántos], …] */
  A.extension = function (ext, k) { let r = k; for (let i = 0; i < ext.length; i++) { if (r < ext[i][1]) return { extension: i, bloque: ext[i][0] + r, resto: r }; r -= ext[i][1]; } return { extension: null, bloque: null }; };
  A.tamFat = (disco, bloque, entrada) => ({ entradas: disco / bloque, bytes: disco / bloque * entrada });
  A.mapaBits = (disco, bloque) => { const n = disco / bloque; return { bloques: n, bytes: n / 8, bloquesMapa: Math.ceil(n / 8 / bloque) }; };
  /* ruta(componentes, {dato: leer también el primer bloque del fichero}) */
  A.ruta = function (comp, o) { const pasos = []; comp.forEach((c, i) => pasos.push({ lee: 'bloque', t: 'bloque del directorio ' + (i ? comp[i - 1] : 'de partida') + ', que da el número de nodo i de ' + c }, { lee: 'nodo', t: 'nodo i de ' + c })); if (o && o.dato) pasos.push({ lee: 'dato', t: 'primer bloque de datos de ' + comp[comp.length - 1] }); return { lecturas: pasos.length, pasos }; };
  /* fsck(enUso, libres) → por bloque: 'bien' | 'perdido' | 'duplicado en la lista de libres' | 'en dos ficheros' | 'en uso y libre' */
  A.fsck = (u, l) => u.map((x, i) => x > 1 ? 'en dos ficheros' : x && l[i] ? 'en uso y libre' : l[i] > 1 ? 'dos veces libre' : !x && !l[i] ? 'perdido' : 'bien');

  G.inodo = {
    n: 'Nodo i: del byte al bloque', t: 10, l: 'T10-3',
    metodo: ['Direcciones por bloque = tamaño de bloque / tamaño de dirección.', 'Bloque lógico = byte div tamaño de bloque, contando desde 0.', 'Resta las directas; si no llega, resta el alcance de la simple, y después el de la doble.', 'El nivel en el que cabe da las lecturas: directa 1, simple 2, doble 3, triple 4.', 'Los índices salen de dividir lo que queda entre las direcciones por bloque.', 'Máximo = directas + q + q<sup>2</sup> + q<sup>3</sup>, por el tamaño de bloque.'],
    errores: ['Numerar los bloques desde 1.', 'Olvidar restar las directas antes de mirar la indirecta.', 'Contar solo los bloques de índices y no el de datos, o contar el nodo i cuando ya está en memoria.', 'Tomar bytes por direcciones al calcular cuántas caben en un bloque.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const c = { bloque: KI * U.pick(rnd, dif === 1 ? [1, 4] : [1, 2, 4]), punt: dif === 3 ? U.pick(rnd, [4, 8]) : 4, directos: U.pick(rnd, [10, 12]) }, q = c.bloque / c.punt, nv = dif === 1 ? U.ri(rnd, 0, 1) : dif === 2 ? U.ri(rnd, 1, 2) : U.ri(rnd, 2, 3);
      const base = [0, c.directos, c.directos + q, c.directos + q + q * q][nv], n = base + (nv === 0 ? U.ri(rnd, 0, c.directos - 1) : nv === 1 ? U.ri(rnd, 0, q - 1) : U.ri(rnd, 1, Math.min(q * q * (nv === 3 ? 20 : 1), 2000000) - 1)), by = n * c.bloque + U.ri(rnd, 0, c.bloque - 1), r = A.inodo(c, by);
      const f = [campo('Direcciones por bloque', r.porBloque), campo('Bloque lógico', r.n), { l: 'Dirección que lo alcanza (directa, simple, doble o triple)', a: ADM[r.nivel] }, campo('Lecturas del disco, con el dato', r.lecturas)], s = [p(num(c.bloque) + ' / ' + c.punt + ' = <b>' + num(q) + ' direcciones</b> por bloque.')].concat(r.pasos.map(x => p(x.t + '.')));
      if (dif === 2) { const u = r.indices[r.indices.length - 1]; f.push(campo('Índice dentro del último bloque de índices', u)); s.push(p('La entrada del último bloque de índices es la <b>' + u + '</b>.')); }
      s.push(p('Lecturas: ' + (r.nivel ? r.nivel + ' de índices y 1 de datos' : 'solo la del dato') + ', <b>' + r.lecturas + '</b>.'));
      if (dif === 3) { f.push(campo('Tamaño máximo de un fichero, en bloques', r.maxBloques)); s.push(p('Máximo: ' + c.directos + ' + ' + num(q) + ' + ' + num(q * q) + ' + ' + num(q * q * q) + ' = <b>' + num(r.maxBloques) + ' bloques</b>, unos ' + num(r.maxBytes / Math.pow(KI, 3), 1) + ' GB.')); }
      return mk('inodo', dif, 'Cuántas lecturas hasta el dato', p('Un nodo i tiene <b>' + c.directos + ' direcciones directas</b>, una indirecta simple, una doble y una triple. Los bloques son de <b>' + kb(c.bloque) + '</b> (1 KB = 1024 bytes) y cada dirección ocupa <b>' + c.punt + ' bytes</b>. Busca el byte <b>' + num(by) + '</b> de un fichero. Los bytes y los bloques lógicos se numeran desde 0, y el nodo i ya está en memoria.' + (dif === 3 ? ' Di también cuántos bloques de datos puede tener, como máximo, un fichero.' : '')), f, s, { w: 'inodo', p: { bloque: c.bloque, punt: c.punt, directos: c.directos, despl: by } });
    }
  };

  G.fat = {
    n: 'Seguir una cadena en la FAT', t: 10, l: 'T10-2',
    metodo: ['Bloque lógico = byte div tamaño de bloque, desde 0.', 'El directorio da el primer bloque: es el bloque lógico 0.', 'Cada entrada de la FAT dice cuál es el bloque siguiente.', 'Para el bloque lógico k, sigue k entradas.', 'La cadena acaba en la marca de fin.'],
    errores: ['Contar el primer bloque como bloque 1.', 'Leer la FAT de corrido en vez de seguir la cadena.', 'Creer que cada salto lee el disco: con la FAT en memoria no lo hace.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const N = dif === 1 ? 12 : 16, L = dif + 3, pb = U.shuffle(rnd, Array.from({ length: N - 2 }, (_, i) => i + 2)), A1 = pb.slice(0, L), B1 = pb.slice(L, L + dif + 2), T = {}; [A1, B1].forEach(c => c.forEach((b, i) => { T[b] = i + 1 < c.length ? c[i + 1] : -1; }));
      const bl = KI * U.pick(rnd, [1, 2, 4]), k = U.ri(rnd, 1, L - 1), by = k * bl + U.ri(rnd, 0, bl - 1), r = A.fat(T, A1[0], k), q2 = A.fat(T, B1[0], 0), f = [campo('Bloque lógico de A', k), campo('Bloque del disco', r.bloque), campo('Entradas de la FAT consultadas', r.entradas)], s = [p('Bloque lógico: ' + num(by) + ' div ' + num(bl) + ' = <b>' + k + '</b>.'), p('Cadena de A: ' + r.cadena.join(' → ') + ' → fin. El bloque lógico ' + k + ' está en el <b>' + r.bloque + '</b>.'), p('Hay que consultar <b>' + k + '</b> ' + (k === 1 ? 'entrada' : 'entradas') + ' de la FAT: ' + r.cadena.slice(0, k).join(', ') + '.')];
      let q = p('En un sistema FAT con bloques de <b>' + kb(bl) + '</b> (1 KB = 1024 bytes), el fichero A empieza en el bloque <b>' + A1[0] + '</b>' + (dif > 1 ? ' y el B, en el <b>' + B1[0] + '</b>' : '') + '. Un −1 marca el final y un guion, un bloque que no es de ninguno de los dos. Este es el principio de la FAT, que está en memoria:') + U.tabla(['Bloque', 'Siguiente'], Array.from({ length: N - 2 }, (_, i) => i + 2).map(b => [b, T[b] === undefined ? '-' : T[b] === -1 ? '−1' : T[b]])) + p('¿En qué bloque del disco está el byte <b>' + num(by) + '</b> de A? Los bytes y los bloques lógicos se numeran desde 0.');
      if (dif > 1) { f.push(campo('Bloques que ocupa B', q2.cadena.length)); s.push(p('Cadena de B: ' + q2.cadena.join(' → ') + ' → fin: <b>' + q2.cadena.length + ' bloques</b>.')); q += p('¿Cuántos bloques ocupa B?'); }
      if (dif === 3) { f.push(campo('Lecturas del disco si fuera asignación enlazada', k + 1)); s.push(p('Con asignación enlazada, sin tabla, habría que leer ' + (k === 1 ? 'el bloque anterior' : 'los ' + k + ' bloques anteriores') + ' y el del dato: <b>' + (k + 1) + '</b>.')); q += p('Si los mismos bloques usaran asignación enlazada, con el puntero dentro de cada bloque, ¿cuántos habría que leer del disco para llegar al bloque lógico ' + k + ' y leerlo?'); }
      return mk('fat', dif, 'Dónde está el byte', q, f, s);
    }
  };

  G.asignacion = {
    n: 'Contigua, enlazada, indexada y extensiones', t: 10, l: 'T10-4',
    metodo: ['Contigua: bloque = primero + k, con una lectura.', 'Enlazada: hay que leer los k anteriores para encontrar el k: k + 1 lecturas.', 'Indexada con un bloque de índices: se lee el índice y el dato, 2 lecturas.', 'Extensiones: resta a k la longitud de cada una hasta que quepa, y suma el resto a su primer bloque.'],
    errores: ['Contar k lecturas en la enlazada y olvidar la del dato.', 'Sumar k al primer bloque de la primera extensión aunque no quepa.', 'Numerar los bloques desde 1.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const b0 = U.ri(rnd, 20, 400), L = U.ri(rnd, 60, 200), k = U.ri(rnd, 5, L - 1), f = [campo('Bloque del disco con asignación contigua', b0 + k), campo('Lecturas con asignación contigua', 1), campo('Lecturas con asignación enlazada', A.enlazada([], k).lecturas)], s = [p('<b>Contigua:</b> ' + b0 + ' + ' + k + ' = <b>' + (b0 + k) + '</b>, con una lectura.'), p('<b>Enlazada:</b> los ' + k + ' anteriores y el propio dato: <b>' + (k + 1) + ' lecturas</b>.')];
      let q = p('Un fichero de <b>' + L + ' bloques</b> tiene su primer bloque en el <b>' + b0 + '</b> del disco. Se quiere leer el bloque lógico <b>' + k + '</b>, numerando desde 0, y en memoria solo está la información del fichero en su directorio. Compara las asignaciones contigua' + (dif > 1 ? ', enlazada e indexada con un solo bloque de índices' : ' y enlazada') + '. Cuenta las lecturas del disco, con la del dato.');
      if (dif > 1) { f.push(campo('Lecturas con asignación indexada', 2)); s.push(p('<b>Indexada:</b> el bloque de índices y el dato, <b>2 lecturas</b>.')); }
      if (dif > 1) { let z = U.ri(rnd, 10, 40); const e = Array.from({ length: dif + 1 }, () => { const n = U.ri(rnd, 2, 9), x = [z, n]; z += n + U.ri(rnd, 5, 60); return x; }), ex = U.shuffle(rnd, e), j = U.ri(rnd, ex[0][1], U.suma(ex.map(x => x[1])) - 1), r = A.extension(ex, j); f.push(campo('Bloque del disco con extensiones', r.bloque)); q += p('Otro fichero, en ext4, ocupa las extensiones <b>' + ex.map(x => '(' + x.join(', ') + ')').join(', ') + '</b>, cada una con su primer bloque y su longitud. ¿En qué bloque del disco está su bloque lógico <b>' + j + '</b>?'); s.push(p('<b>Extensiones:</b> las ' + r.extension + ' primeras cubren ' + U.suma(ex.slice(0, r.extension).map(x => x[1])) + ' bloques. Queda ' + j + ' − ' + (j - r.resto) + ' = ' + r.resto + ', dentro de la ' + (r.extension + 1) + '.ª: ' + ex[r.extension][0] + ' + ' + r.resto + ' = <b>' + r.bloque + '</b>.').replace('las 1 primeras cubren', 'la primera cubre')); }
      return mk('asignacion', dif, 'Cuántas lecturas cuesta cada asignación', q, f, s);
    }
  };

  G.espacio = {
    n: 'Lo que ocupan la FAT y el mapa de bits', t: 10, l: 'T10-6',
    metodo: ['Bloques del disco = capacidad / tamaño de bloque.', 'FAT: una entrada por bloque; multiplica por los bytes de cada entrada.', 'Mapa de bits: un bit por bloque; divide entre 8 para pasar a bytes.', 'Bloques del mapa = bytes del mapa / tamaño de bloque, hacia arriba.', 'Trabaja con potencias de 2: se restan los exponentes.'],
    errores: ['Olvidar dividir entre 8 en el mapa de bits.', 'Calcular la FAT con una entrada por fichero.', 'Confundir el tamaño de la tabla con el del disco.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const D = Math.pow(2, U.ri(rnd, 32, dif === 3 ? 42 : 40)), B = KI * U.pick(rnd, dif === 1 ? [1, 2, 4, 8] : [1, 2, 4, 8, 16, 32]), e = U.pick(rnd, [4, 4, 8]), a = A.tamFat(D, B, e), m = A.mapaBits(D, B), M = 1048576, f = [campo('Bloques del disco', a.entradas), campo('Tamaño de la FAT', a.bytes / M, 'MB')], lg = U.log2;
      const s = [p(kb(D) + ' / ' + kb(B) + ' = 2<sup>' + lg(D) + '</sup> / 2<sup>' + lg(B) + '</sup> = 2<sup>' + lg(a.entradas) + '</sup> = <b>' + num(a.entradas) + ' bloques</b>.'), p('FAT: ' + num(a.entradas) + ' · ' + e + ' bytes = <b>' + num(a.bytes / M) + ' MB</b>.')]; let q = p('Un disco de <b>' + kb(D) + '</b> tiene bloques de <b>' + kb(B) + '</b> (1 KB = 1024 bytes). Calcula cuánto ocuparía una FAT con entradas de <b>' + e + ' bytes</b>');
      if (dif > 1) { f.push(campo('Bytes del mapa de bits', m.bytes), campo('Bloques que ocupa el mapa', m.bloquesMapa)); s.push(p('Mapa: un bit por bloque, ' + num(a.entradas) + ' / 8 = <b>' + num(m.bytes) + ' bytes</b>.'), p(num(m.bytes) + ' / ' + num(B) + ' = <b>' + num(m.bloquesMapa) + ' bloques</b>.')); q = q.replace('</p>', ' y cuánto un mapa de bits del espacio libre.</p>'); } else q = q.replace('</p>', '.</p>');
      if (dif === 3) { const b2 = B * 4, z = A.tamFat(D, b2, e); f.push(campo('Tamaño de la FAT con bloques de ' + kb(b2), z.bytes / M, 'MB')); s.push(p('Con bloques cuatro veces mayores hay cuatro veces menos entradas: <b>' + num(z.bytes / M) + ' MB</b>.')); q += p('Repite la cuenta de la FAT con bloques de ' + kb(b2) + '.'); }
      return mk('espacio', dif, 'El tamaño de las tablas', q, f, s);
    }
  };

  G.ruta = {
    n: 'Lecturas para resolver una ruta', t: 10, l: 'T10-5',
    metodo: ['Empieza por el nodo i de la raíz, o por el del directorio de trabajo si la ruta es relativa.', 'Por cada componente: lee el bloque del directorio y el nodo i que indica.', 'Son dos lecturas por componente, contando el nodo i del fichero.', 'Si además se lee el contenido, suma una por bloque.', 'Resta lo que ya esté en memoria.'],
    errores: ['Contar el nodo i de la raíz, que ya está en memoria.', 'Olvidar el nodo i del propio fichero.', 'Tratar .. como un caso especial: es una entrada más del directorio.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const N = U.shuffle(rnd, ['usr', 'home', 'ana', 'ssoo', 'p04', 'datos', 'src', 'tmp', 'docs']), k = U.ri(rnd, 2, dif + 2), dirs = N.slice(0, k), c = dirs.concat('nota.txt'), r = A.ruta(c), f = [campo('Lecturas hasta tener su nodo i', r.lecturas)], s = [p('Con la ruta /' + c.join('/') + ':') + U.ul(r.pasos.map(x => 'Lee el ' + x.t + '.')), p('Son dos lecturas por componente: 2 · ' + c.length + ' = <b>' + r.lecturas + '</b>.')];
      let q = p('Solo el nodo i de la raíz está en memoria y cada directorio ocupa <b>un bloque</b>. ¿Cuántas lecturas del disco hacen falta para tener en memoria el nodo i de <b><code>/' + c.join('/') + '</code></b>? Cuenta los bloques de directorio y los nodos i, cada uno con su lectura.');
      if (dif > 1) { const j = U.ri(rnd, 1, k - 1), rel = c.slice(j), x = A.ruta(rel, { dato: true }); f.push(campo('Lecturas con la ruta relativa, con el primer bloque de datos', x.lecturas)); q += p('En otro arranque, el directorio de trabajo es <code>/' + c.slice(0, j).join('/') + '</code> y solo su nodo i está en memoria. ¿Cuántas lecturas hacen falta para abrir <code>' + rel.join('/') + '</code> y leer su primer bloque de datos?'); s.push(p('Relativa: 2 · ' + rel.length + ' + 1 = <b>' + x.lecturas + '</b>.')); }
      if (dif === 3) { const up = ['..', N[7], 'lista.txt']; f.push(campo('Lecturas de ../' + N[7] + '/lista.txt', A.ruta(up).lecturas)); q += p('¿Y cuántas, también con solo el nodo i del directorio de trabajo en memoria, para tener el nodo i de <code>../' + N[7] + '/lista.txt</code>? La entrada <code>..</code> se resuelve como cualquier otra.'); s.push(p('<code>..</code> es un componente más: 2 · 3 = <b>6</b>.')); }
      return mk('ruta', dif, 'De la ruta al nodo i', q, f, s);
    }
  };
})();

/* ───────────────────────── Temas 1, 3, 5 y 8 ─────────────────────────
 * Convenciones:
 *  Amdahl: f es la fracción PARALELIZABLE del tiempo con una unidad de proceso. A = 1 / ((1 − f) + f / N); tope 1 / (1 − f); eficiencia A / N.
 *  Con sobrecarga: A = 1 / ((1 − f) + f / N + c · N), con máximo en N* = √(f / c). Gustafson: s′ es la fracción secuencial medida con N unidades; A = N + (1 − N) · s′.
 *  Multiprogramación: utilización = 1 − p^n. Es el modelo clásico de Tanenbaum.
 *  fork: ninguna llamada falla, cada printf sale al momento (salida a un terminal y con \n) y se cuenta el proceso original.
 *  Búferes: sin búfer T + C; con uno, máx(T, C) + M; con dos, máx(T, C). */
(function () {
  'use strict';
  const U = TEO.ejU, A = TEO.alg, G = TEO.gen, num = U.num, p = U.p, campo = U.campo, mk = U.mk;
  A.amdahl = function (f, n) { const a = 1 / ((1 - f) + f / n); return { a, eficiencia: a / n, tope: f === 1 ? Infinity : 1 / (1 - f), tiempo: 1 / a }; };
  A.amdahlF = (a, n) => (1 - 1 / a) / (1 - 1 / n);                        // f a partir de una medida
  A.amdahlN = (f, a) => { const d = 1 / a - (1 - f); return d <= 0 ? Infinity : f / d; }; // N para una aceleración (sin redondear)
  A.amdahlSobrecarga = (f, n, c) => 1 / ((1 - f) + f / n + c * n);
  A.gustafson = (s, n) => n + (1 - n) * s;
  A.multiprog = (pe, n) => 1 - Math.pow(pe, n);
  A.multiprogMin = (pe, u) => { let n = 1; while (A.multiprog(pe, n) < u - 1e-12) n++; return n; };
  A.bufer = (T, C, M) => ({ sin: T + C, uno: Math.max(T, C) + M, dos: Math.max(T, C), espera: T > C ? 'el proceso espera al disco' : C > T ? 'el disco espera al proceso' : 'ninguno espera' });
  /* E/S carácter a carácter: n caracteres, v por segundo, i µs por interrupción → ms */
  A.esCaracter = (n, v, i) => ({ total: n / v * 1000, sondeo: n / v * 1000, interrupciones: n * i / 1000, fraccion: i * v / 1e6 });

  /* fork(prog, x0): prog = lista de ['fork'] | ['hijo', [..]] (if (fork() == 0) {..}) | ['padre', [..]] (if (fork() > 0) {..}) | ['print'] | ['x', '+'|'*', k] | ['bucle', n, [..]] | ['exit']
   * → { procesos, lineas, valores:[x impresos], pasos:[{op, procesos, lineas}] } */
  A.fork = function (prog, x0) {
    const pasos = [], sal = []; let total = 1;
    const anota = op => pasos.push({ op, procesos: total, lineas: sal.length });
    const corre = (pr, ps) => {
      for (const o of pr) {
        if (!ps.length) break;
        if (o[0] === 'fork') { ps = ps.concat(ps.map(q => ({ x: q.x }))); total += ps.length / 2; anota('fork'); }
        else if (o[0] === 'hijo' || o[0] === 'padre') { const hij = ps.map(q => ({ x: q.x })); total += hij.length; anota('fork'); ps = o[0] === 'hijo' ? ps.concat(corre(o[1], hij)) : corre(o[1], ps).concat(hij); }
        else if (o[0] === 'x') ps.forEach(q => { q.x = o[1] === '+' ? q.x + o[2] : q.x * o[2]; });
        else if (o[0] === 'print') { ps.forEach(q => sal.push(q.x)); anota('print'); }
        else if (o[0] === 'bucle') for (let i = 0; i < o[1]; i++) ps = corre(o[2], ps);
        else if (o[0] === 'exit') return [];
      }
      return ps;
    };
    corre(prog, [{ x: x0 === undefined ? 0 : x0 }]);
    return { procesos: total, lineas: sal.length, valores: sal.slice().sort((a, b) => a - b), pasos };
  };
  const codigo = (pr, x, sg) => pr.map(o => { const s = sg || ''; return o[0] === 'fork' ? s + 'fork();' : o[0] === 'hijo' ? s + 'if (fork() == 0) {\n' + codigo(o[1], x, s + '    ') + '\n' + s + '}' : o[0] === 'padre' ? s + 'if (fork() &gt; 0) {\n' + codigo(o[1], x, s + '    ') + '\n' + s + '}' : o[0] === 'print' ? s + (x ? 'printf("x = %d\\n", x);' : 'printf("hola\\n");') : o[0] === 'x' ? s + 'x = x ' + o[1] + ' ' + o[2] + ';' : o[0] === 'exit' ? s + 'exit(0);' : s + 'for (int i = 0; i &lt; ' + o[1] + '; i++) {\n' + codigo(o[2], x, s + '    ') + '\n' + s + '}'; }).join('\n');
  U.codigoFork = (pr, x) => '<p><code>' + ((x === undefined ? '' : 'int x = ' + x + ';\n') + codigo(pr, x !== undefined)).replace(/ {4}/g, '    ').split('\n').join('</code><br><code>') + '</code></p>';
  const solFork = (pr, x) => { const r = A.fork(pr, x); return U.tabla(['Tras ejecutar', 'Procesos creados, con el original', 'Líneas impresas'], [['el comienzo', 1, 0]].concat(r.pasos.map(q => [q.op === 'fork' ? 'un <code>fork()</code>' : 'un <code>printf()</code>', q.procesos, q.lineas]))); }; U.solFork = solFork;
  G.fork = {
    n: 'Contar procesos con fork()', t: 3, l: 'T3-6',
    metodo: ['Numera los fork() y dibuja el árbol desde el proceso original.', 'Cada fork() lo ejecutan todos los procesos que llegan a esa línea: los duplica.', 'En el if (fork() == 0) entra solo el hijo; en el if (fork() &gt; 0), solo el padre.', 'Detrás del if siguen los dos, salvo que uno haya llamado a exit().', 'Cuenta las líneas: una por cada proceso que llega al printf().', 'Cada proceso tiene su copia de las variables, con el valor que tenían en el momento del fork().'],
    errores: ['Creer que el hijo empieza el programa desde el principio: sigue tras el fork().', 'Olvidar que los hijos también ejecutan los fork() siguientes.', 'Olvidar el proceso original.', 'Suponer que padre e hijo comparten las variables.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const x0 = dif === 3 ? U.ri(rnd, 1, 6) : undefined, op = () => ['x', U.pick(rnd, ['+', '+', '*']), U.ri(rnd, 2, 4)], rama = () => U.pick(rnd, ['hijo', 'padre']);
      const x = U.busca(() => {
        const pr = dif === 1 ? U.pick(rnd, [() => Array.from({ length: U.ri(rnd, 2, 4) }, () => ['fork']), () => [['bucle', U.ri(rnd, 3, 5), [['fork']]]], () => [[rama(), [['fork']]]], () => [['fork'], [rama(), [['fork']]]]])().concat([['print']])
          : dif === 2 ? [['fork'], ['print']].slice(0, U.ri(rnd, 1, 2)).concat([[rama(), U.pick(rnd, [[['fork']], [['fork'], ['fork']], [['print'], ['exit']], [['fork'], ['print'], ['exit']]])]], rnd() < 0.5 ? [['fork']] : [], [['print']])
            : [op(), [rama(), [op()].concat(rnd() < 0.6 ? [[rama(), [op()]]] : [['fork']])]].slice(U.ri(rnd, 0, 1)).concat(rnd() < 0.4 ? [['fork']] : [], [['print']]);
        return { pr, r: A.fork(pr, x0) };
      }, v => v.r.procesos > 2 && v.r.procesos < 33 && (dif < 3 || new Set(v.r.valores).size > 1), 200);
      const r = x.r, f = [campo('Procesos en total, con el original', r.procesos), campo('Líneas impresas', r.lineas)], s = [p('Sigue el programa contando cuántos procesos llegan a cada línea.') + solFork(x.pr, x0), p('En total hay <b>' + r.procesos + ' procesos</b> y se imprimen <b>' + r.lineas + ' líneas</b>.')];
      if (dif === 3) { f.push(campo('Mayor valor de x impreso', Math.max(...r.valores)), campo('Suma de los valores impresos', U.suma(r.valores))); s.push(p('Cada proceso imprime su copia. En algún orden salen los valores <b>' + r.valores.join(', ') + '</b>, que suman ' + U.suma(r.valores) + '.')); }
      return mk('fork', dif, 'Cuántos procesos y cuántas líneas', p('Este fragmento se ejecuta una vez y ninguna llamada falla:') + U.codigoFork(x.pr, x0) + p('¿Cuántos procesos llega a haber en total, contando el original y los que ya hayan terminado, y cuántas líneas se imprimen? La salida va a un terminal, así que cada línea sale al momento.'), f, s);
    }
  };

  G.amdahl = {
    n: 'La ley de Amdahl', t: 5, l: 'T5-4',
    metodo: ['Separa el tiempo con una unidad de proceso en parte secuencial, 1 − f, y paralelizable, f.', 'Con N unidades, solo la segunda se divide entre N.', 'A = 1 / ((1 − f) + f / N), y el tiempo es T / A.', 'Tope: 1 / (1 − f), por muchas unidades que pongas.', 'Eficiencia: A / N.', 'Para estimar f con una medida: f = (1 − 1 / A) / (1 − 1 / N).', 'Para una aceleración dada, despeja N y redondea hacia arriba.'],
    errores: ['Usar f como la parte secuencial.', 'Dividir todo el tiempo entre N.', 'Redondear N hacia abajo.', 'Pedir una aceleración mayor que el tope: no hay N que la dé.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const f0 = U.pick(rnd, [0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95]), n = U.pick(rnd, [2, 4, 8, 16]), T = U.pick(rnd, [40, 60, 80, 100, 120, 200]); let F = f0, N = n, q, f = [], s = [];
      const r = A.amdahl(f0, n), exp = (f1, n1) => '1 / (' + num(1 - f1, 4) + ' + ' + num(f1, 4) + ' / ' + n1 + ')';
      if (dif < 3) {
        q = p('Un programa tarda <b>' + T + ' s</b> con una unidad de proceso y el <b>' + num(100 * f0) + ' %</b> de ese tiempo es paralelizable sin coste. Se ejecuta con <b>' + n + ' unidades de proceso</b>.');
        f = [campo('Aceleración', r.a, undefined, 0.011), campo('Tiempo de ejecución', T / r.a, 's'), campo('Tope de la aceleración', r.tope)]; s = [p('A = ' + exp(f0, n) + ' = <b>' + num(r.a) + '</b>.'), p('Tiempo: ' + num(T * (1 - f0)) + ' + ' + num(T * f0) + ' / ' + n + ' = <b>' + num(T / r.a) + ' s</b>.'), p('Tope: 1 / ' + num(1 - f0) + ' = <b>' + num(r.tope) + '</b>.')];
        if (dif === 2) { const ob = U.busca(() => U.pick(rnd, [1.5, 2, 2.5, 3, 4, 5, 6, 8]), v => v < r.tope * 0.95), ex = A.amdahlN(f0, ob), nn = Math.ceil(ex - 1e-9); f.push(campo('Eficiencia', 100 * r.eficiencia, '%', 0.6), campo('Unidades para acelerar al menos ' + num(ob) + ' veces', nn)); q += p('¿Cuántas unidades de proceso harían falta, como mínimo, para acelerarlo <b>' + num(ob) + ' veces</b>?'); s.push(p('Eficiencia: ' + num(r.a) + ' / ' + n + ' = <b>' + num(100 * r.eficiencia) + ' %</b>.'), p('N = ' + num(f0) + ' / (1 / ' + num(ob) + ' − ' + num(1 - f0) + ') = ' + num(ex) + ': hacen falta <b>' + nn + '</b>.')); }
      } else {
        const x = U.busca(() => { const n1 = U.pick(rnd, [4, 5, 8, 10]), t1 = U.pick(rnd, [60, 80, 90, 100, 120, 200, 240]), tn = t1 / U.pick(rnd, [1.6, 2, 2.5, 3, 4, 5]); return { n1, t1, tn, f1: A.amdahlF(t1 / tn, n1) }; }, v => v.f1 > 0.4 && v.f1 < 0.97 && Number.isInteger(v.tn)); F = x.f1; N = x.n1;
        const n2 = 2 * x.n1, a = A.amdahl(x.f1, n2), red = A.amdahl(1 - (1 - x.f1) / 2, x.n1); q = p('Un programa tarda <b>' + x.t1 + ' s</b> con una unidad de proceso y <b>' + x.tn + ' s</b> con <b>' + x.n1 + '</b>, y cumple la ley de Amdahl. Estima su fracción paralelizable y compara dos mejoras: duplicar las unidades, a ' + n2 + ', o reescribirlo para que la fracción secuencial baje a la mitad, con las mismas ' + x.n1 + '. En la segunda, el tiempo con una unidad no cambia.');
        f = [campo('Fracción paralelizable', x.f1, undefined, 0.006, 4), campo('Tope de la aceleración', 1 / (1 - x.f1), undefined, 0.06), campo('Aceleración con ' + n2 + ' unidades', a.a, undefined, 0.03), campo('Aceleración con la mitad de parte secuencial', red.a, undefined, 0.03)];
        s = [p('A = ' + x.t1 + ' / ' + x.tn + ' = ' + num(x.t1 / x.tn) + ' con ' + x.n1 + ' unidades.'), p('f = (1 − 1 / ' + num(x.t1 / x.tn) + ') / (1 − 1 / ' + x.n1 + ') = <b>' + num(x.f1, 4) + '</b>.'), p('Tope: 1 / ' + num(1 - x.f1, 4) + ' = <b>' + num(1 / (1 - x.f1)) + '</b>.'), p('Duplicar: ' + exp(x.f1, n2) + ' = <b>' + num(a.a) + '</b>.'), p('Reescribir: ' + exp(1 - (1 - x.f1) / 2, x.n1) + ' = <b>' + num(red.a) + '</b>. ' + (Math.abs(a.a - red.a) < 0.005 ? 'Dan lo mismo.' : a.a > red.a ? 'Rinde más duplicar.' : 'Rinde más reescribir.'))];
      }
      return mk('amdahl', dif, dif === 3 ? 'Estimar f y decidir' : 'Cuánto acelera', q, f, s, { w: 'amdahl', p: { p: +F.toFixed(4), n: N } });
    }
  };

  G.escalada = {
    n: 'Gustafson y el coste de repartir', t: 5, l: 'T5-4',
    metodo: ['Mira cómo se ha medido la parte secuencial: con una unidad (Amdahl) o con N (Gustafson).', 'Gustafson: A = N + (1 − N) · s′.', 'Con sobrecarga, añade c · N al denominador de Amdahl.', 'El máximo está en N = √(f / c).', 'A partir de ahí, añadir hilos empeora el tiempo.'],
    errores: ['Meter en la fórmula de Amdahl una fracción medida con N unidades.', 'Creer que Gustafson contradice a Amdahl: miden cosas distintas.', 'Olvidar que el coste crece con N.'],
    make(dif, rnd) {
      rnd = rnd || Math.random; const f = [], s = []; let q = '';
      if (dif !== 2) { const s1 = U.pick(rnd, [0.02, 0.05, 0.08, 0.1, 0.15, 0.2]), n = U.pick(rnd, [8, 16, 32, 64, 128]), g = A.gustafson(s1, n), a = A.amdahl(1 - s1, n).a; q += p('En una ejecución con <b>' + n + ' unidades de proceso</b>, la parte secuencial ocupa el <b>' + num(100 * s1) + ' %</b> del tiempo. Calcula la aceleración escalada de Gustafson y la que daría la ley de Amdahl si ese ' + num(100 * s1) + ' % fuera la parte secuencial medida con una sola unidad.'); f.push(campo('Aceleración escalada (Gustafson)', g, undefined, 0.02), campo('Aceleración con Amdahl', a, undefined, 0.02)); s.push(p('Gustafson: ' + n + ' + (1 − ' + n + ') · ' + num(s1) + ' = <b>' + num(g) + '</b>.'), p('Amdahl: 1 / (' + num(s1) + ' + ' + num(1 - s1) + ' / ' + n + ') = <b>' + num(a) + '</b>.')); }
      if (dif > 1) { const x = U.busca(() => { const F = U.pick(rnd, [0.8, 0.9, 0.95]), c = U.pick(rnd, [0.001, 0.002, 0.004, 0.005, 0.01, 0.02]); return { F, c, N: Math.sqrt(F / c) }; }, v => v.N > 6), n = U.pick(rnd, [4, 8, 16, 32]), b = A.amdahlSobrecarga(x.F, n, x.c); q += p((dif === 3 ? 'En otro programa, la' : 'Un programa tiene una') + ' fracción paralelizable ' + (dif === 3 ? 'es ' : 'de ') + '<b>' + num(x.F) + '</b> y cada hilo cuesta una fracción <b>c = ' + num(x.c, 3) + '</b> del tiempo original: el tiempo relativo es (1 − f) + f / N + c · N. Calcula la aceleración con <b>' + n + ' hilos</b> y el número de hilos que la hace máxima, sin redondear.'); f.push(campo('Aceleración con ' + n + ' hilos y sobrecarga', b, undefined, 0.011), campo('Número de hilos óptimo, sin redondear', x.N, undefined, 0.06)); s.push(p('A = 1 / (' + num(1 - x.F) + ' + ' + num(x.F) + ' / ' + n + ' + ' + num(x.c, 3) + ' · ' + n + ') = <b>' + num(b) + '</b>.'), p('N = √(' + num(x.F) + ' / ' + num(x.c, 3) + ') = <b>' + num(x.N) + '</b>.')); }
      return mk('escalada', dif, dif === 2 ? 'Cuando repartir cuesta' : 'Amdahl y Gustafson', q, f, s);
    }
  };

  G.multiprog = {
    n: 'Utilización y grado de multiprogramación', t: 1, l: 'T1-4',
    metodo: ['p es la fracción del tiempo que un proceso espera a la E/S.', 'La unidad de proceso está ociosa solo si los n procesos esperan a la vez: p<sup>n</sup>.', 'Utilización = 1 − p<sup>n</sup>.', 'Procesos que caben: (memoria − sistema operativo) / tamaño de cada uno, hacia abajo.', 'Para una utilización dada, prueba n = 1, 2, 3… o usa logaritmos, y redondea hacia arriba.'],
    errores: ['Calcular n · (1 − p), que puede pasar del 100 %.', 'Confundir p con la fracción de cálculo.', 'Olvidar la memoria del sistema operativo.', 'Creer que el modelo vale para cualquier n: supone esperas independientes y memoria suficiente.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const pe = U.pick(rnd, [0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), so = U.pick(rnd, [1, 2]), tp = U.pick(rnd, [1, 2, 3]), mem = U.pick(rnd, [8, 12, 16]), n = dif === 1 ? U.ri(rnd, 2, 6) : Math.floor((mem - so) / tp), u = A.multiprog(pe, n), f = [], s = [];
      let q = p('Cada proceso pasa el <b>' + num(100 * pe) + ' %</b> de su tiempo esperando a la E/S, y las esperas son independientes unas de otras (modelo 1 − p<sup>n</sup>). ' + (dif === 1 ? 'Hay <b>' + n + ' procesos</b> en memoria.' : 'La memoria es de <b>' + mem + ' GiB</b>, el sistema operativo ocupa <b>' + so + '</b> y cada proceso, <b>' + tp + '</b>.') + ' Calcula la utilización de la unidad de proceso.');
      if (dif > 1) { f.push(campo('Procesos que caben', n)); s.push(p('(' + mem + ' − ' + so + ') / ' + tp + ' = ' + num((mem - so) / tp) + ': caben <b>' + n + '</b>.')); }
      f.push(campo('Utilización', 100 * u, '%', 0.11)); s.push(p('1 − ' + num(pe) + '<sup>' + n + '</sup> = ' + num(u, 4) + ' = <b>' + num(100 * u) + ' %</b>.'));
      if (dif === 1) { f.push(campo('Tiempo ocioso', 100 * (1 - u), '%', 0.11)); s.push(p('Ociosa el resto: <b>' + num(100 - 100 * u) + ' %</b>.')); }
      if (dif === 2) { const n2 = Math.floor((2 * mem - so) / tp), u2 = A.multiprog(pe, n2); f.push(campo('Utilización con el doble de memoria', 100 * u2, '%', 0.11)); q += p('¿Y si se dobla la memoria?'); s.push(p('Con ' + 2 * mem + ' GiB caben ' + n2 + ': 1 − ' + num(pe) + '<sup>' + n2 + '</sup> = <b>' + num(100 * u2) + ' %</b>.')); }
      if (dif === 3) { const o = U.pick(rnd, [0.9, 0.95, 0.99]), m = A.multiprogMin(pe, o); f.push(campo('Procesos para llegar al ' + num(100 * o) + ' %', m), campo('Memoria necesaria', so + m * tp, 'GiB')); q += p('¿Cuántos procesos hacen falta, como mínimo, para llegar al <b>' + num(100 * o) + ' %</b>, y cuánta memoria en total?'); s.push(p('log(' + num(1 - o) + ') / log(' + num(pe) + ') = ' + num(Math.log(1 - o) / Math.log(pe)) + ': <b>' + m + ' procesos</b>.'), p(so + ' + ' + m + ' · ' + tp + ' = <b>' + (so + m * tp) + ' GiB</b>.')); }
      return mk('multiprog', dif, 'Cuántos procesos tener en memoria', q, f, s);
    }
  };

  G.bufer = {
    n: 'Leer con búferes', t: 8, l: 'T8-5',
    metodo: ['Identifica T (dispositivo), C (cálculo) y M (copia).', 'Sin búfer, el proceso espera y luego calcula: T + C.', 'Con un búfer, el dispositivo adelanta trabajo: máx(T, C) + M.', 'Con dos, no se paran para copiar: máx(T, C).', 'El mayor de T y C dice quién hace esperar a quién.'],
    errores: ['Sumar M cuando no hay búfer.', 'Creer que dos búferes hacen calcular más deprisa: el límite es el mayor de T y C.', 'Olvidar la copia con un solo búfer.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const T = U.ri(rnd, 3, 14), C = U.busca(() => U.ri(rnd, 2, 14), v => v !== T), M = U.pick(rnd, [0.5, 1, 0.2, 0.25]), r = A.bufer(T, C, M), f = [campo('Por bloque, sin búfer', r.sin, 'ms'), campo('Por bloque, con un búfer', r.uno, 'ms'), campo('Por bloque, con dos búferes', r.dos, 'ms')], s = [p('Sin búfer: ' + T + ' + ' + C + ' = <b>' + r.sin + ' ms</b>.'), p('Con uno: máx(' + T + ', ' + C + ') + ' + num(M) + ' = <b>' + num(r.uno) + ' ms</b>.'), p('Con dos, sin contar la copia: máx(' + T + ', ' + C + ') = <b>' + r.dos + ' ms</b>.')];
      let q = p('Un proceso lee un fichero bloque a bloque. El disco tarda <b>T = ' + T + ' ms</b> en entregar un bloque, el proceso calcula <b>C = ' + C + ' ms</b> con cada uno y copiar un bloque del búfer al proceso cuesta <b>M = ' + num(M) + ' ms</b>. Estima el tiempo por bloque sin búfer, con uno y con dos. Con dos búferes, la copia se hace mientras el disco llena el otro y no se cuenta.');
      if (dif > 1) { f.push({ l: 'Con dos búferes, ¿quién espera, el disco o el proceso?', a: T > C ? ['proceso', 'el proceso'] : ['disco', 'el disco'] }); q += p('Con dos búferes, ¿quién espera al otro?'); s.push(p(T > C ? 'T es mayor que C: el <b>proceso</b> espera al disco.' : 'C es mayor que T: el <b>disco</b> espera al proceso.')); }
      if (dif === 3) { const v = r.sin / r.dos; f.push(campo('Veces más rápido con dos búferes que sin ninguno', v)); s.push(p(r.sin + ' / ' + r.dos + ' = <b>' + num(v) + '</b>. Nunca llega a más de 2.')); q += p('¿Cuántas veces más rápido es leer con dos búferes que sin ninguno?'); }
      return mk('bufer', dif, 'Uno, dos o ninguno', q, f, s);
    }
  };

  G.interrupciones = {
    n: 'Sondeo frente a interrupciones', t: 8, l: 'T8-3',
    metodo: ['Duración de la E/S: unidades que se transfieren / velocidad del dispositivo.', 'Con sondeo, la unidad de proceso está ocupada todo ese tiempo.', 'Con interrupciones, solo gasta el coste de atender cada una: n · coste.', 'Con DMA hay una interrupción por bloque, no por carácter.', 'Fracción ocupada = tiempo gastado / duración.'],
    errores: ['Creer que las interrupciones acortan la E/S: el ritmo lo marca el dispositivo.', 'Mezclar µs, ms y s.', 'Contar una interrupción por carácter cuando hay DMA.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const n = U.pick(rnd, [500, 1000, 2000, 4000]), v = U.pick(rnd, [100, 200, 500, 1000]), i = U.pick(rnd, [5, 10, 20, 50]), r = A.esCaracter(n, v, i), f = [campo('Duración de la impresión', r.total / 1000, 's'), campo('Unidad de proceso gastada con interrupciones', r.interrupciones, 'ms'), campo('Fracción ocupada con interrupciones', 100 * r.fraccion, '%')];
      const s = [p(num(n) + ' / ' + num(v) + ' = <b>' + num(r.total / 1000) + ' s</b>, con cualquiera de las técnicas. Con sondeo, todo ese tiempo está ocupada la unidad de proceso.'), p(num(n) + ' · ' + i + ' µs = <b>' + num(r.interrupciones) + ' ms</b>.'), p(num(r.interrupciones) + ' / ' + num(r.total) + ' = <b>' + num(100 * r.fraccion, 3) + ' %</b>.')];
      let q = p('Se imprimen <b>' + num(n) + ' caracteres</b> en una impresora que admite <b>' + num(v) + ' por segundo</b>. Hay una interrupción por carácter, y atender cada una cuesta <b>' + i + ' µs</b>. ¿Cuánto dura la impresión y cuánto tiempo de unidad de proceso consume la E/S por interrupciones?');
      if (dif > 1) { const d = U.pick(rnd, [60, 80, 100, 130, 180]), so = U.pick(rnd, [10, 20, 40]); f.push(campo('Fracción ocupada en la lectura del SSD', 100 * so / (d + so), '%', 0.06)); q += p('Aparte, una lectura de un SSD tarda <b>' + d + ' µs</b> en el dispositivo, y el sistema operativo emplea otros <b>' + so + ' µs</b> entre lo de antes y lo de después. ¿Qué fracción de la lectura completa está ocupada la unidad de proceso?'); s.push(p(so + ' / (' + d + ' + ' + so + ') = <b>' + num(100 * so / (d + so)) + ' %</b>.')); }
      if (dif === 3) { const b = U.pick(rnd, [100, 250, 500]), k = n / b; f.push(campo('Unidad de proceso gastada con DMA', k * i, 'µs')); q += p('Si la impresora recibiera bloques de <b>' + b + ' caracteres</b> por DMA, con una interrupción por bloque del mismo coste, ¿cuánto tiempo de unidad de proceso se gastaría en interrupciones?'); s.push(p('Con DMA: ' + num(n) + ' / ' + b + ' = ' + k + ' interrupciones, ' + k + ' · ' + i + ' = <b>' + num(k * i) + ' µs</b>.')); }
      return mk('interrupciones', dif, 'Lo que cuesta esperar', q, f, s);
    }
  };
})();

/* ═══ forma del examen: inicio ═══ */
/* ───────────────────────── Problemas con la forma del examen ─────────────────────────
 * Tipos con la forma de los problemas del examen,
 * resueltos con las convenciones de la asignatura.
 * Lo que las convenciones no fijan se declara en cada enunciado; las reglas de cada algoritmo van junto a él.
 *  inodo-multi   nodo i con varias direcciones de cada nivel (relación de ficheros, problema 3).
 *  cpu-2         turno rotatorio con dos unidades de proceso y una cola común.
 *  cpu-rutina    turno rotatorio con una rutina del sistema tras cada fin de E/S (relación de procesos, problema 6).
 *  pag-mixta     reemplazo FIFO local para unos procesos y LRU global para otro, en la misma memoria (relación de memoria, ejercicio 5).
 *  gantt         qué política produjo cada diagrama (relación de procesos, problema 4).
 *  puntero       tamaño de los punteros del nodo i (relación de ficheros, problema 5).
 *  ruta-bloques  lecturas para abrir una ruta cuando la entrada no está en el primer bloque del directorio (relación de ficheros, problema 2).
 *  fsck          los dos contadores de bloques del fsck. */
(function () {
  'use strict';
  const U = TEO.ejU, A = TEO.alg, G = TEO.gen, num = U.num, p = U.p, campo = U.campo, mk = U.mk, KI = 1024;
  const ORD = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta'], NVL = ['directa', 'simple', 'doble', 'triple'], NVP = ['directas', 'simples', 'dobles', 'triples'];
  /* ── Nodo i con varias direcciones de cada nivel (problema 3 de ficheros de las relaciones) ──
   * c = { bloque, punt, d: directas, n: [simples, dobles, triples] }. Las direcciones se agotan en orden: directas, la primera simple, la segunda…,
   * después las dobles y las triples. El nodo i está en memoria: lecturas = nivel + 1.
   * inodoN(c, byte) → { porBloque, n, desp, nivel (0 directa … 3 triple, null si no cabe), cual (0 = la primera de su nivel), indices, lecturas, maxBloques, maxBytes, pasos:[texto] }
   * indicesN(c, bloques) → { total, usadas:[{ nivel, cual, datos, bloques }], sobran } : bloques de punteros de un fichero de `bloques` bloques de datos */
  A.inodoN = function (c, byte) {
    const q = Math.floor(c.bloque / c.punt), n = Math.floor(byte / c.bloque), desp = byte % c.bloque;
    let max = c.d; c.n.forEach((k, i) => { max += k * Math.pow(q, i + 1); });
    const pasos = ['Bloque lógico = ' + num(byte) + ' div ' + num(c.bloque) + ' = ' + num(n)];
    let nivel = null, cual = null, r = n; const indices = [];
    if (n < c.d) { nivel = 0; cual = n; pasos.push(num(n) + ' es menor que ' + c.d + ': lo da la directa ' + n + ', contando desde 0'); }
    else {
      r -= c.d; pasos.push('Quitando las ' + c.d + ' directas quedan ' + num(r));
      fuera: for (let i = 1; i <= c.n.length; i++) {
        const t = Math.pow(q, i);
        for (let j = 0; j < c.n[i - 1]; j++) {
          if (r < t) {
            nivel = i; cual = j; let z = r; for (let k = 0; k < i; k++) { indices.unshift(z % q); z = Math.floor(z / q); }
            pasos.push(num(r) + ' es menor que ' + num(t) + ': está en la ' + ORD[j] + ' ' + NVL[i] + ', ' + (i > 1 ? 'con índices ' + indices.join(', ') + ' (uno por nivel)' : 'en su entrada ' + indices[0]));
            break fuera;
          }
          r -= t; pasos.push('No cabe en la ' + ORD[j] + ' ' + NVL[i] + ', que alcanza ' + num(t) + ' bloques: quedan ' + num(r));
        }
      }
      if (nivel === null) pasos.push('No cabe en ninguna dirección: el fichero no puede ser tan grande');
    }
    return { porBloque: q, n, desp, nivel, cual, indices, lecturas: nivel === null ? null : nivel + 1, maxBloques: max, maxBytes: max * c.bloque, pasos };
  };
  A.indicesN = function (c, bloques) {
    const q = Math.floor(c.bloque / c.punt), usadas = []; let r = Math.max(0, bloques - c.d), total = 0;
    for (let i = 1; i <= c.n.length && r > 0; i++) for (let j = 0; j < c.n[i - 1] && r > 0; j++) {
      const x = Math.min(r, Math.pow(q, i)); r -= x; let y = x, b = 0;
      for (let k = 0; k < i; k++) { y = Math.ceil(y / q); b += y; }
      total += b; usadas.push({ nivel: i, cual: j, datos: x, bloques: b });
    }
    return { total, usadas, sobran: r };
  };
  const descNodo = c => U.lista([c.d + ' direcciones directas'].concat(c.n.map((k, i) => k === 1 ? 'una indirecta ' + NVL[i + 1] : k ? k + ' indirectas ' + NVP[i + 1] : '').filter(Boolean)));

  G['inodo-multi'] = {
    n: 'Nodo i con varias indirectas de cada nivel', t: 10, l: 'T10-3',
    metodo: ['Direcciones por bloque: q = tamaño de bloque / tamaño de dirección, las dos en bytes.',
      'Alcance de cada dirección: una directa, 1 bloque; una simple, q; una doble, q<sup>2</sup>; una triple, q<sup>3</sup>.',
      'Máximo = directas + simples · q + dobles · q<sup>2</sup> + triples · q<sup>3</sup>.',
      'Para un byte: bloque lógico = byte div tamaño de bloque. Resta el alcance de cada dirección, en orden, hasta que quepa.',
      'Lecturas con el nodo i en memoria: una por nivel de indirección y una del dato.',
      'Bloques de punteros de un fichero: cada simple usada, 1; cada doble, 1 más los de segundo nivel que use; cada triple, lo mismo con un nivel más.'],
    errores: ['Restar las directas de otro nodo i, por ejemplo 10 en lugar de las que da el enunciado.',
      'Olvidar que un solo bloque de más obliga a abrir una doble: ese bloque de datos cuesta 2 bloques de punteros.',
      'Contar el nodo i o las direcciones directas como bloques de punteros.',
      'Tomar los bits del puntero por bytes al calcular q.',
      'Saltar a la doble sin agotar antes todas las simples.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const bl = KI * U.pick(rnd, dif === 1 ? [1, 2] : [1, 2, 4]), pt = U.pick(rnd, dif === 1 ? [4, 8] : [2, 4, 8]), q = bl / pt;
      const c = { bloque: bl, punt: pt, d: U.pick(rnd, [3, 4, 5, 6, 8]), n: [U.ri(rnd, 2, 4), U.ri(rnd, 1, 3), U.ri(rnd, 0, 1)] };
      const nv = dif === 1 ? 1 : dif === 2 ? U.pick(rnd, [1, 2]) : 2, j = U.ri(rnd, 0, c.n[nv - 1] - 1), base = c.d + (nv === 2 ? c.n[0] * q : 0) + j * Math.pow(q, nv);
      const off = nv === 1 ? U.ri(rnd, 0, q - 1) : U.ri(rnd, q, q * q - 1), blk = base + off, byte = blk * bl + U.ri(rnd, 0, bl - 1), r = A.inodoN(c, byte), r0 = A.inodoN(c, 0);
      const bits = pt * 8, f = [campo('Direcciones por bloque', q), campo('Tamaño máximo de un fichero, en bloques', r0.maxBloques), campo('Bloque lógico del byte ' + num(byte), r.n),
        { l: 'Dirección que lo alcanza (directa, simple, doble o triple)', a: U.nivelesI[r.nivel] }, campo('¿Cuál de las de ese nivel? (1 = la primera)', r.cual + 1), campo('Lecturas del disco, con el dato', r.lecturas)];
      const alc = [c.d + ' · 1'].concat(c.n.map((k, i) => k ? k + ' · ' + num(Math.pow(q, i + 1)) : '').filter(Boolean));
      const s = [p(num(bl) + ' bytes / ' + pt + ' bytes (' + bits + ' bits) = <b>' + num(q) + ' direcciones</b> por bloque. Una simple alcanza ' + num(q) + ' bloques; una doble, ' + num(q) + '<sup>2</sup> = ' + num(q * q) + (c.n[2] ? '; una triple, ' + num(q) + '<sup>3</sup> = ' + num(q * q * q) : '') + '.'),
        p('Máximo: ' + alc.join(' + ') + ' = <b>' + num(r0.maxBloques) + ' bloques</b>.'), p('<b>El byte ' + num(byte) + '.</b>') + U.ul(r.pasos.map(x => x + '.')),
        p('Lecturas: ' + r.nivel + ' de punteros y 1 del dato, <b>' + r.lecturas + '</b>.')];
      let q2 = p('Un nodo i tiene ' + descNodo(c) + '. Los bloques son de <b>' + U.kb(bl) + '</b> (1 KB = 1024 bytes) y cada dirección de bloque ocupa <b>' + bits + ' bits</b>. Las direcciones se usan en orden: primero las directas, después las simples, una tras otra, y luego las dobles' + (c.n[2] ? ' y la triple' : '') + '.') +
        p('¿Cuántos bloques de datos puede tener un fichero? ¿En qué bloque lógico está su byte <b>' + num(byte) + '</b>, qué dirección lo alcanza y cuántas lecturas del disco hacen falta para leerlo, con el nodo i ya en memoria? Bytes y bloques se numeran desde 0.');
      if (dif > 1) {
        const lim = c.d + c.n[0] * q, B = dif === 3 ? lim + U.ri(rnd, 1, 3) : U.ri(rnd, c.d + q + 1, lim + q * U.ri(rnd, 1, 3)), kbs = ((B - 1) * bl + U.ri(rnd, 1, bl / KI) * KI) / KI, x = A.indicesN(c, B);
        f.push(campo('Bloques de datos de un fichero de ' + num(kbs) + ' KB', B), campo('Bloques de punteros de ese fichero', x.total));
        q2 += p('Otro fichero mide <b>' + num(kbs) + ' KB</b>. ¿Cuántos bloques de datos ocupa y cuántos bloques de punteros necesita? El nodo i no cuenta como bloque de punteros.');
        s.push(p('<b>El fichero de ' + num(kbs) + ' KB.</b> ' + num(kbs) + ' / ' + num(bl / KI) + ' = ' + num(kbs * KI / bl) + ', que se redondea hacia arriba: <b>' + num(B) + ' bloques de datos</b>. Las ' + c.d + ' directas guardan ' + c.d + ' y quedan ' + num(B - c.d) + '.') +
          U.ul(x.usadas.map(u => 'La ' + ORD[u.cual] + ' ' + NVL[u.nivel] + ': ' + num(u.datos) + (u.datos === 1 ? ' bloque' : ' bloques') + ' de datos, ' + (u.nivel === 1 ? '1 bloque de punteros' : '1 + ' + num(u.bloques - 1) + ' = ' + num(u.bloques) + ' bloques de punteros') + '.')),
          p('Total: ' + x.usadas.map(u => u.bloques).join(' + ') + ' = <b>' + num(x.total) + ' bloques de punteros</b>.' + (dif === 3 ? ' Las directas y las simples alcanzan ' + num(lim) + ' bloques; los ' + (B - lim) + ' que sobran obligan a abrir la primera doble, que cuesta 2 bloques de punteros.' : '')));
      }
      return mk('inodo-multi', dif, dif === 3 ? 'Un bloque de más' : 'Varias indirectas de cada nivel', q2, f, s);
    }
  };


  /* ── Turno rotatorio con varias unidades de proceso y una cola común (relación de procesos, problema 5) ──
   * procs: [[nombre, llegada, ráfagas]], ráfagas = número o [proceso, E/S, proceso…]. La E/S no espera: cada proceso tiene su dispositivo.
   * Reglas: en cada instante, primero los sucesos; entran en la cola los que llegan, los que vuelven de la E/S y los expulsados, y a igualdad el primero de la tabla.
   * Se toman de la cola tantos como unidades libres; cada uno vuelve a la unidad que usó la última vez si está libre, y los demás toman la libre de número menor.
   * Quien agota el cuanto vuelve al final de la cola, aunque luego recupere su unidad. Devuelve { gantt:[[{p, de, a}]], porProceso, medias, uso, fin, pasos }. */
  A.cpuN = function (procs, q, nu) {
    nu = nu || 2;
    const P = procs.map(([n, ll, r], i) => ({ i, n, ll, r: Array.isArray(r) ? r.slice() : [r], k: 0, resta: Array.isArray(r) ? r[0] : r, es: null, ult: null, esp: 0, fin: null, t: U.suma(Array.isArray(r) ? r.filter((_, j) => j % 2 === 0) : [r]) }));
    const cpu = Array(nu).fill(null), uso = Array(nu).fill(0), lin = Array.from({ length: nu }, () => []), cola = [], pasos = [];
    let usado = Array(nu).fill(0);
    for (let t = 0; t < 10000; t++) {
      const suc = [], lleg = [], vuel = [], exp = [];
      P.forEach(p => { if (p.ll === t) { lleg.push(p); suc.push(p.n + ' llega'); } if (p.es === t) { p.es = null; vuel.push(p); suc.push(p.n + ' vuelve de la E/S'); } });
      for (let u = 0; u < nu; u++) {
        const p = cpu[u]; if (!p) continue;
        if (p.resta === 0) {
          cpu[u] = null; p.k++;
          if (p.k >= p.r.length) { p.fin = t; suc.push(p.n + ' termina'); }
          else { p.es = t + p.r[p.k]; p.k++; p.resta = p.r[p.k]; suc.push(p.n + ' pasa a E/S hasta ' + p.es); }
        } else if (usado[u] === q) { cpu[u] = null; exp.push(p); suc.push(p.n + ' agota el cuanto en la unidad ' + u); }
      }
      exp.sort((a, b) => a.i - b.i);
      cola.push(...lleg, ...vuel, ...exp);
      if (P.every(p => p.fin !== null)) { if (suc.length) pasos.push({ t, suc, cola: [], asig: [] }); return fin(t); }
      const libres = []; for (let u = 0; u < nu; u++) if (!cpu[u]) libres.push(u);
      const toma = cola.splice(0, Math.min(libres.length, cola.length)), asig = [], resto = [];
      for (const p of toma) { const j = p.ult !== null ? libres.indexOf(p.ult) : -1; if (j >= 0) { libres.splice(j, 1); asig.push([p, p.ult]); } else resto.push(p); }
      for (const p of resto) asig.push([p, libres.shift()]);
      asig.sort((a, b) => a[1] - b[1]);
      for (const [p, u] of asig) { cpu[u] = p; usado[u] = 0; p.ult = u; }
      if (suc.length || asig.length) pasos.push({ t, suc, asig: asig.map(([p, u]) => p.n + ' a la unidad ' + u), cola: cola.map(p => p.n) });
      cola.forEach(p => p.esp++);
      for (let u = 0; u < nu; u++) {
        const p = cpu[u], n = p ? p.n : null, g = lin[u], ul = g[g.length - 1];
        if (ul && ul.p === n && ul.a === t) ul.a = t + 1; else g.push({ p: n, de: t, a: t + 1 });
        if (p) { p.resta--; usado[u]++; uso[u]++; }
      }
    }
    function fin(t) {
      const pp = P.map(p => ({ n: p.n, llegada: p.ll, t: p.t, tES: U.suma(p.r.filter((_, j) => j % 2)), fin: p.fin, retorno: p.fin - p.ll, espera: p.esp }));
      lin.forEach(g => { const ul = g[g.length - 1]; if (!ul || ul.a < t) g.push({ p: null, de: ul ? ul.a : 0, a: t }); });
      return { gantt: lin, porProceso: pp, medias: { retorno: U.media(pp.map(p => p.retorno)), espera: U.media(pp.map(p => p.espera)) }, uso: uso.map(x => x / t), ocupada: uso, fin: t, pasos };
    }
    throw new Error('cpuN: no termina');
  };
  const lineaN = g => g.map(x => (x.p || 'ociosa') + ' ' + x.de + '–' + x.a).join(' · ');

  G['cpu-2'] = {
    n: 'Turno rotatorio con dos unidades de proceso', t: 4, l: 'T4-9',
    metodo: ['Dibuja una fila por unidad de proceso y una sola cola de listos, común a las dos.',
      'En cada instante atiende los sucesos: llegadas, vueltas de E/S, finales y cuantos agotados. Entran en la cola en ese orden.',
      'Toma de la cola tantos procesos como unidades libres. Cada uno vuelve a la unidad que usó la última vez si está libre; los demás, a la libre de número menor.',
      'Quien agota el cuanto vuelve al final de la cola; si no espera nadie, recupera enseguida su unidad.',
      'La E/S no espera: cada proceso tiene su dispositivo y empieza al acabar su ráfaga.',
      'F = fin − llegada; E es el tiempo en la cola de listos. Utilización de cada unidad = tiempo ocupado / instante final.'],
    errores: ['Dejar un proceso en la cola mientras alguna unidad está libre.',
      'Repartir dos procesos a la misma unidad o uno a las dos a la vez.',
      'Mover a otra unidad un proceso que podía volver a la suya: con dos unidades libres manda la última que usó.',
      'Medir la utilización de cada unidad sobre su propio último instante en vez del final de todo.',
      'Contar la E/S como espera.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const n = dif === 3 ? 4 : 3, q = U.ri(rnd, 2, 3);
      const x = U.busca(() => {
        let t = 0;
        const pr = Array.from({ length: n }, (_, i) => { if (i) t += U.ri(rnd, 0, 2); return ['P' + i, t, dif === 1 ? U.ri(rnd, 2, 7) : [U.ri(rnd, 2, 5), U.ri(rnd, 1, 4), U.ri(rnd, 1, 4)]]; });
        const r = A.cpuN(pr, q);
        const vuelve = r.pasos.some(s => s.suc.some(z => /agota/.test(z)) && s.asig.length), espera = r.porProceso.some(p => p.espera > 0);
        return { pr, r, ok: vuelve && espera && r.uso.every(u => u > 0) && (dif < 3 || r.pasos.some(s => s.asig.length > 1)) };
      }, v => v.ok, 300);
      const r = x.r, pr = x.pr;
      const f = r.porProceso.map(p => campo('Instante en que termina ' + p.n, p.fin)).concat([campo('F medio', r.medias.retorno, undefined, 0.011), campo('E medio (cola de listos)', r.medias.espera, undefined, 0.011),
        campo('Utilización de la unidad 0', 100 * r.uso[0], '%', 0.1), campo('Utilización de la unidad 1', 100 * r.uso[1], '%', 0.1)]);
      const s = [p('<b>Traza.</b> Solo los instantes en que pasa algo.') + U.ul(r.pasos.map(z => '<b>t = ' + z.t + '</b>: ' + (z.suc.join('; ') || 'sin sucesos') + (z.asig.length ? '. ' + z.asig.join(', ') : '') + (z.cola.length ? '. Esperan: ' + z.cola.join(', ') : '') + '.')),
        p('<b>Unidad 0.</b> ' + lineaN(r.gantt[0])) + p('<b>Unidad 1.</b> ' + lineaN(r.gantt[1])),
        p('<b>Métricas.</b>') + U.tabla(['', 'Llegada', 'Fin', 'F', 'E'], r.porProceso.map(z => [z.n, z.llegada, z.fin, z.retorno, z.espera])),
        p('F medio = (' + r.porProceso.map(z => z.retorno).join(' + ') + ') / ' + n + ' = <b>' + num(r.medias.retorno) + '</b>. E medio = (' + r.porProceso.map(z => z.espera).join(' + ') + ') / ' + n + ' = <b>' + num(r.medias.espera) + '</b>.'),
        p('Utilización: unidad 0, ' + r.ocupada[0] + ' / ' + r.fin + ' = <b>' + num(100 * r.uso[0]) + ' %</b>; unidad 1, ' + r.ocupada[1] + ' / ' + r.fin + ' = <b>' + num(100 * r.uso[1]) + ' %</b>.')];
      const q2 = p('Un sistema tiene <b>dos unidades de proceso</b>, la 0 y la 1, con <b>una sola cola de listos</b> y turno rotatorio de <b>cuanto ' + q + '</b>.' + (dif > 1 ? ' Cada proceso ejecuta, hace E/S y vuelve a ejecutar; la E/S no espera, porque cada proceso usa su propio dispositivo.' : '')) +
        (dif > 1 ? U.tablaES(pr) : tablaProcsN(pr)) +
        p('En cada instante se atienden primero los sucesos y después se reparte. Entran en la cola los que llegan, después los que vuelven de la E/S y por último los que agotan el cuanto; a igualdad, el de número menor. Se toman de la cola tantos procesos como unidades libres: cada uno vuelve a la unidad que usó la última vez si está libre, y los demás van a la libre de número menor. Si al agotar el cuanto no espera nadie, el proceso sigue. El cambio de proceso no cuesta tiempo.') +
        p('¿Cuándo termina cada proceso? Calcula F y E medios y la utilización de cada unidad, medida desde 0 hasta que termina el último proceso.');
      return mk('cpu-2', dif, 'Dos unidades, una cola', q2, f, s);
    }
  };
  const tablaProcsN = pr => U.tabla(['Proceso', 'Llegada', 'Tiempo de proceso (t)'], pr.map(z => [z[0], z[1], z[2]]));


  /* ── Cola de dos niveles: rutina del sistema tras cada fin de E/S (relación de procesos, problema 6) ──
   * procs: [[nombre, llegada, [proceso, E/S, proceso…]]]. Un dispositivo, por orden de llegada. Cada fin de E/S lanza una rutina de `ru` unidades
   * con prioridad absoluta; si se juntan varias, van una detrás de otra. Los procesos, en turno rotatorio de cuanto q.
   * Reglas: en cada instante, primero los sucesos; entran en la cola los que llegan, los que vuelven de la E/S y el expulsado. El que vuelve de la E/S entra
   * en la cola al acabar la E/S (o, con o.tras, al acabar su rutina). El proceso interrumpido por una rutina conserva la unidad de proceso y lo que le quedaba de cuanto.
   * Devuelve { gantt:[{p, de, a, tipo}], disp:[{p, de, a}], porProceso, medias, fin, ocupada, rutinas, cambios, pasos } */
  A.cpuRutina = function (procs, q, ru, o) {
    o = o || {};
    const P = procs.map(([n, ll, r], i) => ({ i, n, ll, r: [].concat(r), k: 0, resta: [].concat(r)[0], fin: null, cpu: U.suma([].concat(r).filter((_, j) => j % 2 === 0)), es: U.suma([].concat(r).filter((_, j) => j % 2)) }));
    const cola = [], dcola = [], rut = [], gantt = [], disp = [], pasos = [];
    let run = null, usado = 0, dev = null, rutAct = null, ult = null, cambios = 0, nRut = 0;
    const pon = (g, p, t, tipo) => { const ul = g[g.length - 1]; if (ul && ul.p === p && ul.a === t && ul.tipo === tipo) ul.a = t + 1; else g.push({ p, de: t, a: t + 1, tipo }); };
    for (let t = 0; t < 10000; t++) {
      const suc = [], lleg = [], vuel = [], exp = [];
      P.forEach(p => { if (p.ll === t) { lleg.push(p); suc.push(p.n + ' llega'); } });
      if (dev && dev.fin === t) { const p = dev.p; p.k++; p.resta = p.r[p.k]; dev = null; rut.push(p); suc.push(p.n + ' acaba la E/S y lanza una rutina'); if (!o.tras) vuel.push(p); }
      if (rutAct && rutAct.fin === t) { if (o.tras) { vuel.push(rutAct.p); suc.push('acaba la rutina de ' + rutAct.p.n + ', que entra en la cola'); } else suc.push('acaba la rutina'); rutAct = null; }
      if (run && !rutAct) {
        if (run.resta === 0) {
          run.k++;
          if (run.k >= run.r.length) { run.fin = t; suc.push(run.n + ' termina'); }
          else { dcola.push(run); suc.push(run.n + ' pide la E/S'); }
          run = null;
        } else if (usado === q) { exp.push(run); suc.push(run.n + ' agota el cuanto'); run = null; }
      }
      cola.push(...lleg, ...vuel, ...exp);
      if (!dev && dcola.length) { const p = dcola.shift(); dev = { p, fin: t + p.r[p.k] }; suc.push(p.n + ' usa el dispositivo hasta ' + dev.fin); }
      if (P.every(p => p.fin !== null)) { pasos.push({ t, suc, u: '', cola: [] }); break; }
      if (!rutAct && rut.length) { const p = rut.shift(); rutAct = { p, fin: t + ru }; nRut++; }
      let u;
      if (rutAct) u = 'rutina (' + rutAct.p.n + ')' + (run ? '; ' + run.n + ' espera con su cuanto' : '');
      else {
        if (!run && cola.length) { run = cola.shift(); usado = 0; if (ult && ult !== run) cambios++; ult = run; }
        u = run ? run.n : 'ociosa';
      }
      if (suc.length || (pasos.length && pasos[pasos.length - 1].u !== u)) pasos.push({ t, suc, u, cola: cola.map(p => p.n) });
      if (rutAct) pon(gantt, null, t, 'rutina');
      else if (run) { pon(gantt, run.n, t, 'p'); run.resta--; usado++; }
      else pon(gantt, null, t, 'ocio');
      if (dev) pon(disp, dev.p.n, t, 'es');
    }
    const fin = Math.max(...P.map(p => p.fin)), pp = P.map(p => ({ n: p.n, llegada: p.ll, t: p.cpu, tES: p.es, fin: p.fin, retorno: p.fin - p.ll, espera: p.fin - p.ll - p.cpu - p.es }));
    const ocupada = U.suma(P.map(p => p.cpu));
    return { gantt, disp, porProceso: pp, medias: { retorno: U.media(pp.map(p => p.retorno)), espera: U.media(pp.map(p => p.espera)) }, fin, ocupada, rutinas: nRut, cambios, util: ocupada / fin, utilRut: (ocupada + nRut * ru) / fin, pasos };
  };
  const lineaR = g => g.map(x => (x.tipo === 'rutina' ? (x.a - x.de > 2 ? 'rutinas' : 'rutina') : x.p || 'ociosa') + ' ' + x.de + '–' + x.a).join(' · ');

  G['cpu-rutina'] = {
    n: 'Turno rotatorio con una rutina tras cada E/S', t: 4, l: 'T4-7',
    metodo: ['Dibuja tres filas: la unidad de proceso, el dispositivo y, para no perderte, la cola de listos.',
      'Cada fin de E/S lanza una rutina del sistema con prioridad absoluta: ocupa la unidad de proceso aunque haya un proceso ejecutándose.',
      'El proceso interrumpido no pierde la unidad: cuando acaba la rutina sigue con lo que le quedaba de cuanto.',
      'Si se juntan dos rutinas, van una detrás de otra. El dispositivo no espera a la rutina: empieza la siguiente petición en cuanto acaba la anterior.',
      'Declara cuándo entra en la cola el que vuelve de la E/S: al acabar la E/S o al acabar su rutina. Cambia el resultado.',
      'F = fin − llegada y E = F − tiempo de proceso − E/S, que incluye la cola del dispositivo y el tiempo parado por las rutinas.',
      'Utilización = tiempo de los procesos / instante final; las rutinas son tiempo del sistema, no trabajo útil.'],
    errores: ['Dejar que la rutina espere a que acabe el cuanto: tiene prioridad absoluta.',
      'Quitar el cuanto al proceso interrumpido o mandarlo al final de la cola.',
      'Contar las rutinas como uso útil de la unidad de proceso.',
      'Parar el dispositivo mientras se ejecuta la rutina.',
      'Dejar la unidad de proceso ociosa con procesos listos al acabar una rutina.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const n = dif === 1 ? 3 : dif === 2 ? 4 : 5, q = U.ri(rnd, 2, 3), ru = dif === 1 ? 1 : 2;
      const x = U.busca(() => {
        const pr = Array.from({ length: n }, (_, i) => { const m = dif === 3 && U.ri(rnd, 0, 2) === 0 ? 5 : U.ri(rnd, 0, 3) === 0 ? 1 : 3; return ['P' + (i + 1), dif === 1 ? i : 0, Array.from({ length: m }, (_, j) => j % 2 ? U.ri(rnd, 1, 3) : U.ri(rnd, 1, 5))]; });
        const r = A.cpuRutina(pr, q, ru);
        const corta = r.pasos.some(s => /espera con su cuanto/.test(s.u)), junta = r.gantt.some(g => g.tipo === 'rutina' && g.a - g.de > ru);
        return { pr, r, ok: r.rutinas >= 2 && corta && (dif < 3 || junta) && r.fin <= 60 };
      }, v => v.ok, 400);
      const r = x.r, pr = x.pr;
      const f = r.porProceso.map(z => campo('Instante en que termina ' + z.n, z.fin)).concat([campo('F medio', r.medias.retorno, undefined, 0.011), campo('E medio', r.medias.espera, undefined, 0.011),
        campo('Utilización de la unidad de proceso por los procesos', 100 * r.util, '%', 0.1), campo('Cambios de proceso', r.cambios)]);
      const s = [p('<b>Traza.</b> Instantes en que pasa algo y quién ocupa la unidad de proceso desde ahí.') + U.ul(r.pasos.map(z => '<b>t = ' + z.t + '</b>: ' + (z.suc.join('; ') || 'sin sucesos') + (z.u ? '. Unidad de proceso: ' + z.u : '') + (z.cola.length ? '. Cola: ' + z.cola.join(', ') : '') + '.')),
        p('<b>Unidad de proceso.</b> ' + lineaR(r.gantt)) + p('<b>Dispositivo.</b> ' + r.disp.map(z => z.p + ' ' + z.de + '–' + z.a).join(' · ')),
        p('<b>Métricas.</b> E = F − t − E/S.') + U.tabla(['', 'Llegada', 't', 'E/S', 'Fin', 'F', 'E'], r.porProceso.map(z => [z.n, z.llegada, z.t, z.tES, z.fin, z.retorno, z.espera])),
        p('F medio = (' + r.porProceso.map(z => z.retorno).join(' + ') + ') / ' + n + ' = <b>' + num(r.medias.retorno) + '</b>. E medio = (' + r.porProceso.map(z => z.espera).join(' + ') + ') / ' + n + ' = <b>' + num(r.medias.espera) + '</b>.'),
        p('Utilización por los procesos: ' + r.ocupada + ' / ' + r.fin + ' = <b>' + num(100 * r.util) + ' %</b>. Con las ' + r.rutinas + ' rutinas sería ' + (r.ocupada + r.rutinas * ru) + ' / ' + r.fin + ' = ' + num(100 * r.utilRut) + ' %, pero las rutinas no son trabajo de los procesos.'),
        p('Cambios de proceso: <b>' + r.cambios + '</b>. Se cuenta cada vez que la unidad pasa a un proceso distinto del anterior, sin contar la primera elección ni las rutinas.')];
      const q2 = p('Una cola de dos niveles. En el nivel alto, las <b>rutinas del sistema</b>: cada vez que acaba una E/S se lanza una rutina de <b>' + ru + (ru === 1 ? ' unidad' : ' unidades') + '</b> con prioridad absoluta, que interrumpe al proceso que se esté ejecutando; si se juntan varias, van una detrás de otra. En el nivel bajo, los procesos, con <b>turno rotatorio de cuanto ' + q + '</b>. Hay <b>un solo dispositivo</b>, que atiende las peticiones por orden de llegada.') +
        U.tablaES(pr) +
        p('En cada instante se atienden primero los sucesos. El que acaba la E/S entra en la cola de listos en ese momento, por delante del que agota el cuanto en el mismo instante. El proceso interrumpido por una rutina conserva la unidad de proceso y lo que le quedaba de cuanto. Si al agotar el cuanto no espera nadie, el proceso sigue. El cambio de proceso no cuesta tiempo.') +
        p('¿Cuándo termina cada proceso? Calcula F y E medios, la utilización de la unidad de proceso por los procesos y los cambios de proceso.');
      return mk('cpu-rutina', dif, 'Rutinas del sistema tras la E/S', q2, f, s);
    }
  };


  /* ── Dos políticas en la misma memoria: FIFO local con tope de marcos y LRU global (relación de memoria, ejercicio 5) ──
   * acc: [[proceso, dirección]]; pag: tamaño de página; m: marcos; loc: { A: tope, B: tope } procesos con FIFO local; el resto, LRU global.
   * Reglas: con marco libre y por debajo del tope, se toma el libre de número menor. Un proceso local en su tope, o sin marcos libres, reemplaza
   * la más antigua de sus páginas; si no tiene ninguna, usa LRU global como los demás. LRU global elige el marco usado hace más tiempo, sea de quien sea.
   * Devuelve { pasos:[{ pr, dir, pag, desp, marco, fisica, fallo, sale, por }], fallos, marcos } */
  A.memMixta = function (acc, pag, m, loc) {
    const M = Array.from({ length: m }, () => null), pasos = []; let fallos = 0;
    acc.forEach(([pr, dir], t) => {
      const pg = Math.floor(dir / pag), desp = dir % pag;
      let k = M.findIndex(x => x && x.pr === pr && x.pg === pg), sale = null, por = '';
      if (k >= 0) M[k].uso = t;
      else {
        fallos++;
        const mios = M.map((x, i) => i).filter(i => M[i] && M[i].pr === pr), libre = M.findIndex(x => !x), tope = loc[pr];
        if (tope !== undefined && mios.length && (mios.length >= tope || libre < 0)) { k = mios.reduce((a, b) => M[b].carga < M[a].carga ? b : a); por = mios.length >= tope ? 'FIFO local: ' + pr + ' ya tiene ' + tope + ' marcos' : 'FIFO local: no hay marcos libres'; }
        else if (libre >= 0) { k = libre; por = 'marco libre'; }
        else { k = M.reduce((a, x, i) => x.uso < M[a].uso ? i : a, 0); por = 'LRU global'; }
        if (M[k]) sale = M[k].pr + ':' + M[k].pg;
        M[k] = { pr, pg, carga: t, uso: t };
      }
      pasos.push({ pr, dir, pag: pg, desp, marco: k, fisica: k * pag + desp, fallo: k >= 0 && M[k].carga === t, sale, por });
    });
    return { pasos, fallos, marcos: M.map(x => x && x.pr + ':' + x.pg) };
  };

  G['pag-mixta'] = {
    n: 'FIFO local y LRU global en la misma memoria', t: 7, l: 'T7-8',
    metodo: ['Separa cada dirección en página y desplazamiento: página = dirección div tamaño de página.',
      'Lleva una tabla con el contenido de cada marco, el instante en que se cargó y el último en que se usó.',
      'Si la página está, es un acierto: actualiza el último uso, que es lo que mira LRU.',
      'Si falla un proceso con FIFO local: si ya tiene su tope de marcos, o no queda ninguno libre, sale la más antigua de las suyas; si no, toma el libre de número menor.',
      'Si falla el proceso con LRU global: marco libre si lo hay; si no, sale la página usada hace más tiempo, sea de quien sea.',
      'Dirección física = marco · tamaño de página + desplazamiento.'],
    errores: ['Aplicar LRU global a un proceso con FIFO local, o al revés.',
      'Dar un marco libre a un proceso que ya tiene su tope.',
      'Contar como «uso» solo la carga: para LRU cuenta cada acceso, también los aciertos.',
      'Olvidar que LRU global puede quitarle una página a un proceso con FIFO local.',
      'Sumar el desplazamiento a la dirección lógica en vez de al comienzo del marco.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const pag = KI, m = 4, nacc = dif === 1 ? 8 : dif === 2 ? 10 : 12, loc = { A: 2, B: 2 }, npg = dif === 1 ? 3 : 4;
      const x = U.busca(() => {
        const pg = { A: [], B: [], SYS: [] }, acc = [];
        for (let i = 0; i < nacc; i++) {
          const pr = i % 2 === 0 ? 'SYS' : U.pick(rnd, ['A', 'B']), usadas = pg[pr];
          const p0 = usadas.length && U.ri(rnd, 0, 2) === 0 ? U.pick(rnd, usadas) : U.ri(rnd, 0, npg - 1);
          usadas.push(p0); acc.push([pr, p0 * pag + U.ri(rnd, 0, pag - 1)]);
        }
        const r = A.memMixta(acc, pag, m, loc), por = r.pasos.map(z => z.por);
        const quitaLocal = r.pasos.some(z => z.por === 'LRU global' && z.sale && z.sale[0] !== 'S');
        return { acc, r, ok: por.includes('LRU global') && por.some(z => /FIFO local/.test(z)) && r.pasos.some(z => !z.fallo) && (dif < 2 || quitaLocal) && (dif < 3 || por.some(z => /ya tiene/.test(z)) && r.pasos.filter(z => !z.fallo).length >= 2) };
      }, v => v.ok, 500);
      const r = x.r, P = r.pasos;
      const elige = P.map((z, i) => i).filter(i => P[i].sale || !P[i].fallo).slice(-(dif + 2));
      const f = [campo('Fallos de página', r.fallos)].concat(elige.map(i => campo('Dirección física del acceso ' + (i + 1) + ' (' + P[i].pr + ' ' + num(P[i].dir) + ')', P[i].fisica)));
      const s = [p('Páginas de ' + num(pag) + ' bytes: página = dirección div ' + num(pag) + ', desplazamiento = dirección mod ' + num(pag) + '. Física = marco · ' + num(pag) + ' + desplazamiento.'),
        U.tabla(['Acceso', 'Página, desplazamiento', 'Marco', 'Física', 'Fallo'], P.map((z, i) => [(i + 1) + '. ' + z.pr + ' ' + num(z.dir), z.pag + ', ' + z.desp, z.marco + (z.sale ? ' (sale ' + z.sale + ', ' + z.por + ')' : z.fallo ? ' (' + z.por + ')' : ''), num(z.fisica), z.fallo ? 'sí' : 'no'])),
        p('Al final los marcos guardan ' + r.marcos.map((z, i) => 'el ' + i + ', ' + (z || 'nada')).join('; ') + '. En total, <b>' + r.fallos + ' fallos</b>.')];
      const ej = P.find(z => z.por === 'LRU global' && z.sale && z.sale[0] !== 'S');
      if (ej) s.push(p('Fíjate en el acceso de ' + ej.pr + ' a ' + num(ej.dir) + ': LRU global se lleva la página ' + ej.sale + ', de un proceso con FIFO local. El tope de dos marcos solo limita lo que pide A o B, no protege lo que tienen.'));
      const q2 = p('Una memoria de <b>' + m + ' marcos de ' + U.kb(pag) + '</b>, numerados desde 0 y libres al principio, la comparten tres procesos. <b>A</b> y <b>B</b> pueden tener como mucho <b>2 marcos</b> cada uno y reemplazan con <b>FIFO local</b>: si fallan con su tope ya ocupado, o sin marcos libres, sale la más antigua de sus páginas. <b>SYS</b> no tiene tope y reemplaza con <b>LRU global</b>: si no hay marco libre, sale la página usada hace más tiempo, sea de quien sea. Un marco libre se asigna siempre el de número menor.') +
        p('Si A o B fallan sin marcos libres y sin ninguna página propia, se aplica también LRU global. Estos son los accesos, en orden (proceso: dirección lógica):') +
        U.tabla(['Acceso'].concat(x.acc.map((_, i) => i + 1)), [['Proceso'].concat(x.acc.map(z => z[0])), ['Dirección'].concat(x.acc.map(z => num(z[1])))]) +
        p('¿Cuántos fallos de página hay? Da la dirección física de los accesos que se piden.');
      return mk('pag-mixta', dif, 'Dos políticas, una memoria', q2, f, s);
    }
  };


  /* ── Qué política produjo cada diagrama (relación de procesos, problema 4) ──
   * Se dan la carga y varios diagramas; el alumno escribe, para cada uno, la letra de la política que lo produce. Solo se aceptan cargas en las que
   * cada política candidata da un diagrama distinto, así que cada diagrama tiene una sola respuesta. caso(dif, rnd) devuelve los datos crudos. */
  const CANDS = {
    FCFS: { al: 'FCFS', nom: 'FIFO', adm: ['fifo', 'fcfs'] },
    SJF: { al: 'SJF', nom: 'SJF', adm: ['sjf', 'spn', 'sjn'] },
    SRTF: { al: 'SRTF', nom: 'SRT', adm: ['srt', 'srtf', 'srtn', 'sjf apropiativo'] },
    RR2: { al: 'RR', q: 2, nom: 'turno rotatorio, cuanto 2', adm: ['rr q 2', 'rr 2', 'rr2', 'turno rotatorio 2', 'round robin 2'] },
    RR4: { al: 'RR', q: 4, nom: 'turno rotatorio, cuanto 4', adm: ['rr q 4', 'rr 4', 'rr4', 'turno rotatorio 4', 'round robin 4'] },
    PRI: { al: 'PRI', nom: 'prioridad no apropiativa', adm: ['prioridad no apropiativa', 'pri', 'prioridades no apropiativa'] },
    PRIP: { al: 'PRIP', nom: 'prioridad apropiativa', adm: ['prioridad apropiativa', 'prip', 'prioridades apropiativa'] }
  };
  const LISTA = { 1: ['FCFS', 'SJF', 'SRTF', 'RR2'], 2: ['FCFS', 'SJF', 'SRTF', 'RR2', 'PRI', 'PRIP'], 3: ['FCFS', 'SJF', 'SRTF', 'RR2', 'RR4', 'PRI', 'PRIP'] };
  const unidades = r => r.gantt.reduce((a, x) => a.concat(Array(x.a - x.de).fill(x.p || '–')), []);
  const casoGantt = (dif, rnd) => {
    const L = LISTA[dif], nd = dif + 2, n = dif === 1 ? 3 : 4;
    return U.busca(() => {
      let t = 0; const pri = U.shuffle(rnd, Array.from({ length: n }, (_, i) => i));
      const pr = Array.from({ length: n }, (_, i) => { if (i) t += U.ri(rnd, 1, 2); return ['P' + (i + 1), t, dif === 3 && U.ri(rnd, 0, 2) ? [U.ri(rnd, 1, 4), U.ri(rnd, 1, 3), U.ri(rnd, 1, 4)] : U.ri(rnd, 1, 6), pri[i]]; });
      const R = L.map(k => A.cpu(pr, CANDS[k].al, CANDS[k].q)), txt = R.map(r => ganttTxtG(r));
      const muestra = U.shuffle(rnd, L.map((_, i) => i)).slice(0, nd);
      return { pr, L, R, txt, muestra, ok: new Set(txt).size === L.length };
    }, v => v.ok, 2000);
  };
  const ganttTxtG = r => r.gantt.map(x => (x.p || 'ociosa') + ' ' + x.de + '–' + x.a).join(' · ');
  const LET = 'abcdefg';
  const REGLAS = 'en cada instante se atienden primero los sucesos y después se elige; si en el mismo instante llega un proceso y otro es expulsado, entra antes en la cola el que llega; a igualdad de criterio, se elige el que llegó antes.';
  const REGLAS_ES = 'en cada instante se atienden primero los sucesos y después se elige; si varios procesos entran a la vez en la cola de listos, van primero los que llegan, después los que se desbloquean y por último el expulsado; a igualdad, el primero de la tabla.';

  G.gantt = {
    n: 'Qué política produjo cada diagrama', t: 4, l: 'T4-7',
    caso: casoGantt,
    metodo: ['No traces todas las políticas a ciegas: busca en cada diagrama el primer instante en que pasa algo que solo una política explica.',
      '¿Hay expulsiones? Si un proceso deja la unidad sin terminar su ráfaga, la política es apropiativa: SRT, turno rotatorio o prioridad apropiativa.',
      'Si los trozos expulsados duran siempre lo mismo, es turno rotatorio, y esa duración es el cuanto.',
      'Si expulsa quien llega con menos tiempo que lo que le queda al que se ejecuta, es SRT; si expulsa el de mejor prioridad, prioridad apropiativa.',
      'Sin expulsiones: si al quedar libre se elige siempre el primero de la cola, FIFO; el más corto, SJF; el de mejor prioridad, prioridad no apropiativa.',
      'Confirma tu respuesta trazando esa política hasta el instante en que se separa de las demás.'],
    errores: ['Confundir SJF con SRT cuando solo se separan en un instante: mira la primera llegada de un proceso corto.',
      'Confundir FIFO con turno rotatorio de cuanto grande: se separan cuando una ráfaga supera el cuanto.',
      'Tomar el número menor de prioridad como la prioridad peor.',
      'Decidir por las métricas: dos políticas distintas pueden dar el mismo F medio.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const x = casoGantt(dif, rnd), L = x.L, pr = x.pr;
      const conPr = dif > 1, conES = pr.some(z => Array.isArray(z[2]));
      const tabla = U.tabla(['Proceso', 'Llegada'].concat(conPr ? ['Prioridad'] : []).concat([conES ? 'Ráfagas (proceso, E/S, proceso)' : 'Tiempo de proceso (t)']), pr.map(z => [z[0], z[1]].concat(conPr ? [z[3]] : []).concat([[].concat(z[2]).join(', ')])));
      const f = x.muestra.map((k, i) => ({ l: 'Diagrama ' + (i + 1), a: [LET[k] + ') ' + CANDS[L[k]].nom, LET[k]].concat(CANDS[L[k]].adm.map(a => LET[k] + ' ' + a), CANDS[L[k]].adm) }));
      const r0 = x.R[x.muestra[0]];
      if (dif > 1) f.push(campo('F medio del diagrama 1', r0.medias.retorno, undefined, 0.011));
      if (dif > 2) f.push(campo('E medio del diagrama 1 (solo cola de listos)', r0.medias.espera, undefined, 0.011));
      const U2 = x.R.map(unidades), difiere = (a, b) => { const A1 = U2[a], B1 = U2[b]; for (let t = 0; t < Math.max(A1.length, B1.length); t++) if (A1[t] !== B1[t]) return t; return -1; };
      const s = [p('Se traza cada política candidata con las reglas del enunciado y se compara con los diagramas. Cada una da un diagrama distinto, así que la respuesta es única.'),
        U.tabla(['Política', 'Diagrama que produce'], L.map((k, i) => [LET[i] + ') ' + CANDS[k].nom, x.txt[i]]))];
      x.muestra.forEach((k, i) => {
        const otras = L.map((_, j) => j).filter(j => j !== k).map(j => [j, difiere(k, j)]).sort((a, b) => a[1] - b[1]);
        s.push(p('<b>Diagrama ' + (i + 1) + ': ' + LET[k] + ') ' + CANDS[L[k]].nom + '.</b> Las demás se separan de él en: ' + otras.map(([j, t]) => CANDS[L[j]].nom + ' en ' + t).join('; ') + '.'));
      });
      if (dif > 1) s.push(p('Diagrama 1: F = (' + r0.porProceso.map(z => z.retorno).join(' + ') + ') / ' + pr.length + ' = <b>' + num(r0.medias.retorno) + '</b>' + (dif > 2 ? '; E = (' + r0.porProceso.map(z => z.espera).join(' + ') + ') / ' + pr.length + ' = <b>' + num(r0.medias.espera) + '</b>' : '') + '.'));
      const q2 = p('Estos procesos se han planificado con varias políticas.' + (conPr ? ' En las de prioridad, el número menor es la prioridad más alta.' : '') + (conES ? ' Hay un solo dispositivo de E/S, que atiende las peticiones por orden de llegada.' : '')) + tabla +
        p('Políticas posibles (' + (L.length - x.muestra.length === 1 ? 'sobra una' : 'sobran ' + (L.length - x.muestra.length)) + '): ' + L.map((k, i) => LET[i] + ') ' + CANDS[k].nom).join('; ') + '. Todas siguen las reglas de la web: ' + (conES ? REGLAS_ES : REGLAS) + ' SRT y la prioridad apropiativa solo expulsan si el otro es estrictamente mejor.') +
        U.tabla(['Diagrama', 'Unidad de proceso'], x.muestra.map((k, i) => [i + 1, x.txt[k]])) +
        p('Escribe la letra de la política que produce cada diagrama.' + (dif > 1 ? ' Calcula también F medio' + (dif > 2 ? ' y E medio' : '') + ' del diagrama 1.' : ''));
      return mk('gantt', dif, 'Qué política fue', q2, f, s);
    }
  };


  /* ── Tamaño de los punteros del nodo i (relación de ficheros, problema 5) ──
   * puntero(bloque, discoBits, d): el disco tiene 2^discoBits bytes; nodo i con d directas, una simple, una doble y una triple.
   * Se elige el puntero más pequeño de 16, 32 o 64 bits que numere todos los bloques del disco, y se comprueba si con él un fichero puede ocupar el disco entero.
   * Devuelve { bloques, bits, punt, q, alcance, llega, llega64 } */
  A.puntero = function (bloque, discoBits, d) {
    const bits = discoBits - Math.round(Math.log2(bloque)), bloques = Math.pow(2, bits), punt = [16, 32, 64].find(b => b >= bits);
    const alc = pb => { const q = bloque / (pb / 8); return d + q + q * q + q * q * q; };
    return { bloques, bits, punt, q: bloque / (punt / 8), alcance: alc(punt), llega: alc(punt) >= bloques, llega64: alc(64) >= bloques };
  };
  /* datosMax(c, total): con `total` bloques en el disco para un fichero, el mayor número de bloques de datos D con D + punteros(D) <= total */
  A.datosMax = function (c, total) {
    let lo = 0, hi = Math.min(total, A.inodoN(c, 0).maxBloques);
    while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (m + A.indicesN(c, m).total <= total) lo = m; else hi = m - 1; }
    return { datos: lo, punteros: A.indicesN(c, lo).total };
  };
  const pot = (b) => '2<sup>' + b + '</sup>';
  const TAM = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'], tamTxt = bits => num(Math.pow(2, bits % 10)) + ' ' + TAM[Math.floor(bits / 10)];

  G.puntero = {
    n: 'Elegir el tamaño de los punteros', t: 10, l: 'T10-3',
    metodo: ['Bloques del disco = tamaño del disco / tamaño de bloque. Con potencias de 2 se restan los exponentes.',
      'El puntero debe numerar todos los bloques: necesita al menos tantos bits como el exponente. Se redondea al tamaño habitual, 16, 32 o 64 bits.',
      'Direcciones por bloque = tamaño de bloque / bytes del puntero.',
      'Alcance de un fichero = directas + q + q<sup>2</sup> + q<sup>3</sup>. Compáralo con los bloques que necesita.',
      'Un puntero más grande numera más bloques, pero caben menos por bloque y el fichero alcanza menos.',
      'Si los bloques del fichero incluyen los de punteros, busca el mayor D con D + punteros(D) dentro del total.'],
    errores: ['Calcular los bits con los bytes del disco en vez de con sus bloques.',
      'Elegir 64 bits «por si acaso» sin comprobar el alcance: con menos direcciones por bloque puede no llegar.',
      'Usar q<sup>3</sup> solo y olvidar las directas, la simple y la doble, o al revés.',
      'Contar los bloques de punteros como bloques de datos.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const x = U.busca(() => {
        const bl = KI * U.pick(rnd, [1, 2, 4, 8]), lb = Math.round(Math.log2(bl)), db = U.ri(rnd, lb + 12, 50), d = U.pick(rnd, [10, 12]), r = A.puntero(bl, db, d);
        return { bl, db, d, r, ok: r.punt && r.llega && r.bits > 16 && (dif < 2 || r.punt < 64) && (dif < 3 || !r.llega64) };
      }, v => v.ok, 500);
      const { bl, db, d, r } = x, lb = Math.round(Math.log2(bl));
      const f = [campo('Bloques del disco (puedes escribir 2^n)', r.bloques), campo('Bits mínimos para numerarlos', r.bits), campo('Tamaño del puntero, en bits', r.punt), campo('Direcciones por bloque', r.q)];
      if (dif > 1) f.push({ l: '¿Puede un fichero ocupar el disco entero con punteros de 64 bits? (sí o no)', a: r.llega64 ? ['sí', 'si'] : ['no'] });
      const s = [p('Bloques del disco: ' + pot(db) + ' / ' + pot(lb) + ' = <b>' + pot(r.bits) + '</b> = ' + num(r.bloques) + '.'),
        p('Para numerarlos hacen falta <b>' + r.bits + ' bits</b>. El tamaño habitual que los cubre es <b>' + r.punt + ' bits</b> (' + r.punt / 8 + ' bytes)' + (r.punt > 16 ? '; con ' + (r.punt / 2) + ' solo se numeran ' + pot(r.punt / 2) + ' bloques' : '') + '.'),
        p('Direcciones por bloque: ' + num(bl) + ' / ' + r.punt / 8 + ' = <b>' + num(r.q) + '</b> = ' + pot(Math.round(Math.log2(r.q))) + '. Alcance: ' + d + ' + ' + num(r.q) + ' + ' + num(r.q) + '<sup>2</sup> + ' + num(r.q) + '<sup>3</sup>, más de ' + pot(3 * Math.round(Math.log2(r.q))) + ' bloques: ' + (r.llega ? 'llega' : 'no llega') + ' a los ' + pot(r.bits) + ' del disco.')];
      if (dif > 1) { const q8 = bl / 8, e8 = Math.round(Math.log2(q8)); s.push(p('Con 64 bits caben ' + num(bl) + ' / 8 = ' + num(q8) + ' = ' + pot(e8) + ' por bloque, y la triple alcanza ' + pot(3 * e8) + (r.llega64 ? ', suficiente: también valdría, pero gasta el doble por puntero.' : '; en total ' + d + ' + ' + num(q8) + ' + ' + num(q8 * q8) + ' + ' + num(q8 * q8 * q8) + ' = ' + num(d + q8 + q8 * q8 + q8 * q8 * q8) + ' bloques, menos que los ' + num(r.bloques) + ' del disco: <b>no</b> llega.'))); }
      let q2 = p('Un sistema de ficheros usa bloques de <b>' + U.kb(bl) + '</b> (1 KB = 1024 bytes) en un disco de <b>' + tamTxt(db) + '</b> (' + pot(db) + ' bytes). El nodo i tiene ' + d + ' direcciones directas, una indirecta simple, una doble y una triple. Los punteros pueden ser de 16, 32 o 64 bits.') +
        p('¿Cuántos bloques tiene el disco y cuántos bits hacen falta para numerarlos? ¿Qué tamaño de puntero se elige, el menor que basta, y cuántas direcciones caben en un bloque?' + (dif > 1 ? ' ¿Podría un fichero ocupar el disco entero si los punteros fueran de 64 bits?' : ''));
      if (dif > 2) {
        const c = { bloque: bl, punt: 8, d, n: [1, 1, 1] }, q8 = bl / 8, tot = U.ri(rnd, d + q8 + 50, d + q8 + q8 * 6), m = A.datosMax(c, tot);
        f.push(campo('Con punteros de 64 bits y ' + num(tot) + ' bloques libres: bloques de datos', m.datos), campo('Bloques de punteros de ese fichero', m.punteros));
        q2 += p('Con punteros de <b>64 bits</b>, quedan <b>' + num(tot) + ' bloques libres</b> en el disco y se crea un fichero tan grande como se pueda. ¿Cuántos bloques de datos tiene y cuántos de punteros? Los bloques de punteros también salen de esos ' + num(tot) + '.');
        s.push(p('Con ' + num(q8) + ' direcciones por bloque, un fichero de D bloques de datos, con D por encima de ' + num(d + q8) + ', usa 1 de la simple, 1 de la doble y (D − ' + num(d + q8) + ') / ' + num(q8) + ', redondeado hacia arriba, de segundo nivel. Se busca el mayor D con D + punteros ≤ ' + num(tot) + '.'),
          p('D = ' + num(m.datos) + ': ' + num(m.datos) + ' + ' + m.punteros + ' = ' + num(m.datos + m.punteros) + '. Con uno más ' + (m.datos + 1 + A.indicesN(c, m.datos + 1).total > tot ? 'se pasa: ' + num(m.datos + 1) + ' + ' + A.indicesN(c, m.datos + 1).total + ' = ' + num(m.datos + 1 + A.indicesN(c, m.datos + 1).total) : 'no cabría') + '. Resultado: <b>' + num(m.datos) + ' de datos y ' + m.punteros + ' de punteros</b>.'));
      }
      return mk('puntero', dif, 'Qué puntero hace falta', q2, f, s);
    }
  };


  /* ── Abrir una ruta cuando la entrada no está en el primer bloque del directorio (relación de ficheros, problema 2) ──
   * comp: [[nombre, bloque del directorio padre en que está su entrada, contando desde 1]]. Los directorios se leen bloque a bloque hasta encontrar la entrada.
   * Convención del tema 10: cada bloque y cada nodo i cuentan por separado y el nodo i de la raíz ya está en memoria.
   * Devuelve { dir, nodos, total, sinRaiz, minimo, pasos } (minimo: todos los nodos i en un mismo bloque, que se lee una vez) */
  A.rutaBloques = function (comp) {
    const pasos = []; let dir = 0;
    comp.forEach(([n, k], i) => {
      const padre = i ? comp[i - 1][0] : 'la raíz';
      dir += k; pasos.push((i ? 'En ' + padre : 'En la raíz') + ', ' + (k === 1 ? 'se lee 1 bloque' : 'se leen ' + k + ' bloques') + ' hasta dar con «' + n + '»; después, el nodo i de ' + n);
    });
    const nodos = comp.length;
    return { dir, nodos, total: dir + nodos, sinRaiz: dir + nodos + 1, minimo: dir + 1, pasos };
  };

  G['ruta-bloques'] = {
    n: 'Abrir una ruta con directorios de varios bloques', t: 10, l: 'T10-5',
    metodo: ['Parte del nodo i de la raíz, que está en memoria.',
      'Por cada componente, lee los bloques del directorio padre uno a uno, desde el primero, hasta el que tiene la entrada: si está en el quinto, son 5 lecturas.',
      'La entrada da el número de nodo i: léelo. Es una lectura más por componente, también la del fichero final.',
      'Total = bloques de directorio + nodos i.',
      'Si el nodo i de la raíz no está en memoria, suma 1.',
      'Si todos los nodos i caben en un mismo bloque, ese bloque se lee una sola vez: el mínimo es bloques de directorio + 1.'],
    errores: ['Contar una lectura por directorio aunque la entrada esté en su tercer bloque.',
      'Olvidar el nodo i del fichero final.',
      'Contar el nodo i de la raíz cuando el enunciado dice que está en memoria.',
      'Leer el bloque de datos del fichero: abrirlo solo pide llegar a su nodo i.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const N = U.shuffle(rnd, ['home', 'usr', 'ana', 'ssoo', 'p04', 'datos', 'src', 'docs', 'web']), k = dif + 2, fich = U.pick(rnd, ['p1.c', 'nota.txt', 'informe.pdf', 'main.c']);
      const x = U.busca(() => { const comp = N.slice(0, k).concat(fich).map(n => [n, U.ri(rnd, 0, 2) ? 1 : U.ri(rnd, 2, 6)]); return { comp, ok: comp.filter(c => c[1] > 1).length >= Math.min(2, dif) }; }, v => v.ok, 200);
      const comp = x.comp, r = A.rutaBloques(comp), ruta = '/' + comp.map(c => c[0]).join('/');
      const f = [campo('Bloques de directorio leídos', r.dir), campo('Nodos i leídos', r.nodos), campo('Lecturas en total, con la raíz en memoria', r.total)];
      if (dif > 1) f.push(campo('Lecturas si el nodo i de la raíz no está en memoria', r.sinRaiz));
      if (dif > 2) f.push(campo('Mínimo, si todos los nodos i están en un mismo bloque', r.minimo));
      const s = [p('Ruta ' + ruta + ', con el nodo i de la raíz en memoria:') + U.ul(r.pasos.map(z => z + '.')),
        p('Bloques de directorio: ' + comp.map(c => c[1]).join(' + ') + ' = <b>' + r.dir + '</b>. Nodos i: uno por componente, <b>' + r.nodos + '</b>. Total: ' + r.dir + ' + ' + r.nodos + ' = <b>' + r.total + '</b>.')];
      if (dif > 1) s.push(p('Sin la raíz en memoria hay que leer también su nodo i: <b>' + r.sinRaiz + '</b>.'));
      if (dif > 2) s.push(p('Si todos los nodos i, el de la raíz incluido, están en el mismo bloque, ese bloque se lee una vez: ' + r.dir + ' + 1 = <b>' + r.minimo + '</b>. Es el mínimo posible.'));
      const q2 = p('Se abre <b>' + ruta + '</b> con las cachés vacías, salvo el nodo i de la raíz, que está en memoria. Los directorios son pequeños: sus bloques los dan direcciones directas del nodo i. Cada directorio se lee bloque a bloque, desde el primero, hasta encontrar la entrada. Cada bloque y cada nodo i cuentan como una lectura, salvo que se diga otra cosa.') +
        U.tabla(['Entrada', 'Directorio que la contiene', 'Bloque del directorio en que está'], comp.map((c, i) => ['«' + c[0] + '»', i ? comp[i - 1][0] : 'raíz', c[1] === 1 ? 'el primero' : 'el ' + ['', '', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto'][c[1]]])) +
        p('¿Cuántas lecturas del disco hacen falta para llegar al nodo i de ' + comp[comp.length - 1][0] + '?' + (dif > 1 ? ' ¿Y si el nodo i de la raíz no estuviera en memoria?' : '') + (dif > 2 ? ' ¿Cuál es el mínimo si todos los nodos i caben en un solo bloque?' : ''));
      return mk('ruta-bloques', dif, 'Entradas que no están en el primer bloque', q2, f, s);
    }
  };


  /* ── Coherencia de bloques: los dos contadores del fsck ──
   * fsckRep(ficheros, libres, n): ficheros = { nombre: [bloques] } (lo que dicen los nodos i); libres = lista enlazada de libres, que puede repetir.
   * Devuelve { uso, lib, estado (A.fsck), perdidos, repLibres, dosFicheros, copias, libresTras }. Reparación: los perdidos pasan a libres,
   * la lista se rehace sin repetidos y cada bloque en k ficheros se copia k − 1 veces a bloques libres. */
  A.fsckRep = function (fich, libres, n) {
    const uso = Array(n).fill(0), lib = Array(n).fill(0);
    Object.values(fich).forEach(bs => bs.forEach(b => uso[b]++)); libres.forEach(b => lib[b]++);
    const estado = A.fsck(uso, lib), ix = e => estado.map((x, i) => x === e ? i : -1).filter(i => i >= 0);
    const perdidos = ix('perdido'), repLibres = ix('dos veces libre'), dosFicheros = ix('en dos ficheros'), copias = U.suma(dosFicheros.map(b => uso[b] - 1));
    const libresTras = lib.filter(x => x > 0).length + perdidos.length - copias;
    return { uso, lib, estado, perdidos, repLibres, dosFicheros, copias, libresTras };
  };
  const NING = ['ninguno', 'ninguna', 'no hay', 'nada'], lst = v => v.length ? [v.join(', ')] : NING;

  G.fsck = {
    n: 'Coherencia de bloques: los dos contadores', t: 10, l: 'T10-6',
    metodo: ['Primer recorrido: por cada bloque que apunta algún nodo i, suma 1 a su contador «en uso».',
      'Segundo recorrido: por cada bloque de la lista de libres, suma 1 a su contador «libre».',
      'Coherente: los dos contadores suman exactamente 1.',
      'En uso 0 y libre 0: bloque perdido. El fsck lo añade a los libres.',
      'En uso 0 y libre 2: repetido en la lista de libres. Se rehace la lista; con un mapa de bits no puede pasar.',
      'En uso 2 o más: el bloque está en dos o más ficheros, el caso más grave. Se copia a un bloque libre para cada fichero de más y se avisa.'],
    errores: ['Tratar un bloque perdido como grave: solo se desperdicia espacio.',
      'Decir que el bloque está «en uno o más ficheros»: el error es estar en dos o más.',
      'Olvidar que cada copia gasta un bloque libre.',
      'Pensar que el fsck sabe a qué fichero pertenecían de verdad los datos repetidos: no lo sabe.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const n = dif === 1 ? 8 : dif === 2 ? 10 : 12;
      const x = U.busca(() => {
        const est = Array.from({ length: n }, () => { const z = U.ri(rnd, 0, 9); return z < 6 ? (U.ri(rnd, 0, 1) ? 'u' : 'l') : z === 6 ? 'p' : z === 7 ? 'r' : z === 8 ? 'd' : dif === 3 ? 't' : 'd'; });
        const F = { A: [], B: [], C: [] }, L = [], nf = ['A', 'B', 'C'];
        est.forEach((e, b) => {
          if (e === 'u') F[U.pick(rnd, nf)].push(b); else if (e === 'l') L.push(b); else if (e === 'r') L.push(b, b);
          else if (e === 'd' || e === 't') U.shuffle(rnd, nf.slice()).slice(0, e === 'd' ? 2 : 3).forEach(f => F[f].push(b));
        });
        nf.forEach(f => { F[f] = U.shuffle(rnd, F[f]); }); const L2 = U.shuffle(rnd, L), r = A.fsckRep(F, L2, n);
        const tipos = [r.perdidos.length, r.repLibres.length, r.dosFicheros.length].filter(Boolean).length;
        return { F, L: L2, r, ok: tipos >= (dif === 1 ? 2 : 3) && r.libresTras > 0 && r.lib.some(v => v === 1) && (dif < 3 || r.uso.some(v => v > 2)) && nf.every(f => F[f].length) };
      }, v => v.ok, 1000);
      const { F, L, r } = x;
      const f = [{ l: 'Bloques perdidos (en orden, separados por comas)', a: lst(r.perdidos) }, { l: 'Bloques repetidos en la lista de libres', a: lst(r.repLibres) }, { l: 'Bloques en dos o más ficheros', a: lst(r.dosFicheros) }];
      if (dif > 1) f.push(campo('Copias que hace el fsck', r.copias), campo('Bloques libres después de la reparación', r.libresTras));
      const tabla = U.tabla(['Bloque'].concat(r.uso.map((_, i) => i)), [['En uso'].concat(r.uso), ['Libre'].concat(r.lib)]);
      const s = [p('Contadores: en uso, una vez por cada aparición en un fichero; libre, una por cada aparición en la lista.') + tabla,
        p('Diagnóstico, bloque a bloque: ') + U.ul(r.estado.map((e, i) => [e, i]).filter(([e]) => e !== 'bien').map(([e, i]) => 'Bloque ' + i + ' (en uso ' + r.uso[i] + ', libre ' + r.lib[i] + '): ' + (e === 'perdido' ? 'perdido, se añade a los libres' : e === 'dos veces libre' ? 'repetido en la lista de libres, se rehace la lista' : 'en ' + r.uso[i] + ' ficheros, se copia ' + (r.uso[i] - 1 === 1 ? 'una vez' : (r.uso[i] - 1) + ' veces') + ' a bloques libres y se avisa al usuario') + '.')),
        p('Los demás suman 1: están bien.')];
      if (dif > 1) { const lb = r.lib.filter(v => v > 0).length; s.push(p('Libres después: ' + lb + ' distintos en la lista, más ' + r.perdidos.length + ' perdidos recuperados, menos ' + r.copias + (r.copias === 1 ? ' copia' : ' copias') + ': ' + lb + ' + ' + r.perdidos.length + ' − ' + r.copias + ' = <b>' + r.libresTras + '</b>.')); }
      const q2 = p('Tras un corte de luz, el fsck comprueba un disco de <b>' + n + ' bloques</b>, del 0 al ' + (n - 1) + '. Los libres se llevan en una <b>lista enlazada</b>. ' + (dif === 1 ? 'Ha obtenido estos contadores:' : 'Esto es lo que dicen los nodos i de los tres ficheros y la lista de libres:')) +
        (dif === 1 ? U.tabla(['Bloque'].concat(r.uso.map((_, i) => i)), [['En uso'].concat(r.uso), ['Libre'].concat(r.lib)]) : U.tabla(['Fichero', 'Bloques'], Object.keys(F).map(k => [k, F[k].join(', ')]).concat([['Lista de libres', L.join(', ')]]))) +
        p('¿Qué bloques están perdidos, cuáles repetidos en la lista de libres y cuáles en dos o más ficheros? Escribe «ninguno» si no hay.' + (dif > 1 ? ' ¿Cuántas copias hace el fsck y cuántos bloques libres quedan después de repararlo todo?' : ''));
      return mk('fsck', dif, 'Lo que encuentra el fsck', q2, f, s);
    }
  };


  /* ── Forma del examen: memoria física, virtual, páginas y entradas válidas ──
   * memMax({ bus, log, pag, swap, reg:[bytes de código, datos, pila], juntas }) → todo en bytes salvo las páginas.
   * Hipótesis declarada en el enunciado: cada página de un proceso tiene su copia en el área de intercambio, así que un proceso no puede superarla. */
  const BU = ['bytes', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];
  const enU = e => { const i = Math.min(5, Math.floor(e / 10)); return { v: Math.pow(2, e - 10 * i), u: BU[i] }; };
  A.memMax = function (c) {
    const eV = Math.min(c.log, c.swap), ep = Math.round(Math.log2(c.pag)), porReg = c.reg.map(b => Math.ceil(b / c.pag)), total = U.suma(c.reg);
    return { fisica: Math.pow(2, c.bus), virtual: Math.pow(2, eV), eV, limita: c.swap < c.log, paginas: Math.pow(2, eV - ep), porReg, entradas: c.juntas ? Math.ceil(total / c.pag) : U.suma(porReg), juntas: Math.ceil(total / c.pag), separadas: U.suma(porReg), tablaEntradas: Math.pow(2, c.log - ep) };
  };
  const tamE = e => { const x = enU(e); return num(x.v) + ' ' + x.u; };
  const regTxt = b => b % 1024 === 0 ? num(b / 1024) + ' KiB' : b % 256 === 0 && b > 1024 ? num(b / 1024) + ' KiB' : num(b) + ' bytes';

  G['mem-examen'] = {
    n: 'Examen: memoria física, virtual y entradas válidas', t: 6, l: 'T6-5',
    metodo: ['Memoria física máxima: el bus de direcciones de n bits numera 2<sup>n</sup> bytes.',
      'Memoria virtual de un proceso: la dirección lógica de m bits da 2<sup>m</sup> bytes; si el área de intercambio es menor y debe guardar todas sus páginas, manda ella.',
      'Páginas de un proceso = memoria virtual máxima / tamaño de página: se restan los exponentes.',
      'Páginas de cada región = tamaño / tamaño de página, redondeado hacia arriba.',
      'Si cada región empieza en su página, suma las páginas de cada una; si van seguidas, divide el total.',
      'Entradas válidas = páginas usadas. Las demás entradas de la tabla existen, pero son inválidas.'],
    errores: ['Tomar los bits lógicos para la memoria física, o el bus para la virtual.',
      'Dar como memoria virtual el área de intercambio cuando es mayor que lo que numeran las direcciones lógicas.',
      'Redondear hacia abajo las páginas de una región.',
      'Contar como válidas todas las entradas de la tabla.',
      'No decir si las regiones empiezan en su propia página: cambia el resultado.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const ep = U.ri(rnd, 9, 13), pag = Math.pow(2, ep), bus = U.ri(rnd, 18, 34), log = U.ri(rnd, Math.max(ep + 12, bus - 4), bus + 14);
      const lim = dif > 1 && log - 1 > bus && U.ri(rnd, 0, 2) === 0, swap = lim ? U.ri(rnd, Math.max(ep + 8, bus + 1, log - 6), log - 1) : U.ri(rnd, Math.max(log, bus + 1), log + 10);
      const juntas = dif === 3 && U.ri(rnd, 0, 1) === 1;
      const x = U.busca(() => {
        const reg = [U.ri(rnd, 2 * pag, 12 * pag) + U.ri(rnd, 1, pag - 1), U.ri(rnd, 4, 40) * 256, U.ri(rnd, 4, 40) * 256];
        const r = A.memMax({ bus, log, pag, swap, reg, juntas });
        return { reg, r, ok: r.juntas !== r.separadas && reg.every(b => b % pag) };
      }, v => v.ok, 300);
      const { reg, r } = x, F = enU(bus), V = enU(r.eV), NR = ['código', 'datos', 'pila'];
      const f = [campo('a) Memoria física máxima', F.v, F.u), campo('b) Memoria virtual máxima de un proceso', V.v, V.u), campo('c) Páginas de un proceso, como máximo', r.paginas)];
      if (!juntas) NR.forEach((n, i) => f.push(campo('d) Páginas de ' + n, r.porReg[i])));
      f.push(campo('d) Entradas válidas en total', r.entradas));
      const s = [p('a) El bus de direcciones fija la memoria física: 2<sup>' + bus + '</sup> bytes = <b>' + tamE(bus) + '</b>.'),
        p('b) Las direcciones lógicas numeran 2<sup>' + log + '</sup> bytes = ' + tamE(log) + '. El área de intercambio es de ' + tamE(swap) + (r.limita ? ', menor: como cada página tiene que tener su sitio en ella, un proceso no puede pasar de <b>' + tamE(swap) + '</b>.' : ', mayor o igual: no limita. Resultado: <b>' + tamE(log) + '</b>.')),
        p('c) 2<sup>' + r.eV + '</sup> / 2<sup>' + ep + '</sup> = 2<sup>' + (r.eV - ep) + '</sup> = <b>' + num(r.paginas) + '</b> páginas.' + (r.limita ? ' La tabla tiene 2<sup>' + (log - ep) + '</sup> entradas, pero un proceso solo puede usar esas.' : ''))];
      const det = reg.map((b, i) => NR[i] + ': ' + num(b) + ' / ' + num(pag) + ' = ' + num(b / pag) + ', <b>' + r.porReg[i] + '</b>');
      if (juntas) s.push(p('d) Las regiones van seguidas: ' + reg.map(b => num(b)).join(' + ') + ' = ' + num(U.suma(reg)) + ' bytes; ' + num(U.suma(reg)) + ' / ' + num(pag) + ' = ' + num(U.suma(reg) / pag) + ', es decir, <b>' + r.entradas + '</b> entradas válidas.'), p('Si cada región empezara en su página saldrían ' + r.porReg.join(' + ') + ' = ' + r.separadas + '. La hipótesis cambia el resultado: escríbela siempre.'));
      else s.push(p('d) Cada región empieza en su página, así que se redondea cada una: ' + det.join('; ') + '. En total, ' + r.porReg.join(' + ') + ' = <b>' + r.entradas + '</b> entradas válidas; las demás de la tabla son inválidas.'), p('Si las regiones fueran seguidas, serían ' + num(U.suma(reg)) + ' / ' + num(pag) + ', es decir, ' + r.juntas + '. La hipótesis cambia el resultado: escríbela siempre.'));
      const q2 = p('Un sistema con paginación tiene un bus de direcciones de <b>' + bus + ' bits</b>, direcciones lógicas de <b>' + log + ' bits</b>, páginas de <b>' + U.tam(pag) + '</b> y un área de intercambio de <b>' + tamE(swap) + '</b> (1 KiB = 1024 bytes). Cada página de un proceso tiene su copia en el área de intercambio.') +
        p('a) ¿Cuánta memoria física puede manejar, como máximo? b) ¿Cuánta memoria virtual puede usar un proceso, como máximo? c) ¿Cuántas páginas puede tener un proceso, como máximo? d) Un proceso tiene <b>' + regTxt(reg[0]) + '</b> de código, <b>' + regTxt(reg[1]) + '</b> de datos y <b>' + regTxt(reg[2]) + '</b> de pila, y ' + (juntas ? 'las tres regiones van <b>seguidas</b>, sin dejar huecos' : '<b>cada región empieza en una página nueva</b>') + '. ¿Cuántas entradas válidas tiene su tabla de páginas?');
      return mk('mem-examen', dif, r.limita ? 'Cuando manda el intercambio' : 'Direcciones, páginas y entradas', q2, f, s);
    }
  };


  /* ── Forma del examen: tiempo efectivo, de la memoria al disco ──
   * taeExamen({ mem, tlb, niv, h1, h2, p, busq, lat, tasa, pag }): tiempos en ns salvo busq y lat (ms); tasa en MiB/s; pag en bytes.
   * Convención de la web (sesiones 9a, 9b y 11a): un fallo de la TLB lee las niv tablas y después el dato; el fallo de página se sirve con
   * búsqueda + latencia + transferencia, y el tiempo efectivo es (1 − p) · (tiempo con TLB) + p · servicio. */
  A.taeExamen = function (c) {
    const sin = c.mem, pagSin = (c.niv + 1) * c.mem, ac = c.tlb + c.mem, fa = c.tlb + (c.niv + 1) * c.mem;
    const tlb = x => x * ac + (1 - x) * fa, trans = c.pag / (c.tasa * 1048576) * 1000, serv = c.busq + c.lat + trans;
    const con = tlb(c.h2);
    return { sin, pagSin, acierto: ac, fallo: fa, tlb1: tlb(c.h1), tlb2: con, trans, serv, efectivo: (1 - c.p) * con + c.p * serv * 1e6 };
  };
  const pctT = x => num(100 * x) + ' %', cadaT = p => num(Math.round(1 / p));

  G['tae-examen'] = {
    n: 'Examen: tiempo efectivo, de la TLB al disco', t: 7, l: 'T7-3',
    metodo: ['Sin paginación, un acceso es un acceso a memoria.',
      'Con paginación y sin TLB, primero las tablas (una lectura por nivel) y después el dato.',
      'Con TLB: acierto = TLB + dato; fallo = TLB + una lectura por nivel + dato. Media ponderada con la tasa de aciertos.',
      'Servicio de un fallo de página = búsqueda + latencia + transferencia; la transferencia es tamaño de página / velocidad.',
      'Pasa el servicio a nanosegundos: 1 ms = 1 000 000 ns.',
      'Tiempo efectivo = (1 − p) · tiempo con TLB + p · servicio.'],
    errores: ['Olvidar la transferencia de la página: es justo lo que falla en una solución que circula del examen.',
      'Sumar la TLB solo cuando falla: se consulta siempre.',
      'Contar un acceso por tabla con un solo nivel, pero olvidar los demás niveles con varios.',
      'Mezclar ms y ns, o MiB/s con MB/s.',
      'Tomar la probabilidad de fallo de página como un porcentaje.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const kp = U.pick(rnd, [2, 4, 4, 8]), c = { mem: U.pick(rnd, [50, 60, 80, 100]), tlb: U.pick(rnd, [2, 5, 10, 20]), niv: dif === 3 ? U.ri(rnd, 2, 3) : 1, h1: U.pick(rnd, [0.8, 0.85, 0.9]), h2: U.pick(rnd, [0.95, 0.98, 0.99]),
        p: U.pick(rnd, [1e-5, 1e-6, 2e-6, 5e-7]), busq: U.ri(rnd, 2, 8), lat: U.ri(rnd, 1, 4), tasa: U.pick(rnd, [4, 8, 16, 32, 64]), pag: kp * KI };
      const r = A.taeExamen(c), nv = c.niv === 1 ? 'una tabla' : c.niv + ' tablas';
      const f = [campo('a) Acceso sin paginación', r.sin, 'ns'), campo('b) Acceso con paginación, sin TLB', r.pagSin, 'ns'), campo('c) Acceso efectivo con TLB y un ' + pctT(c.h1) + ' de aciertos', r.tlb1, 'ns', 0.011)];
      const s = [p('a) Sin paginación, un acceso: <b>' + c.mem + ' ns</b>.'), p('b) Sin TLB hay que leer ' + nv + ' y después el dato: ' + (c.niv + 1) + ' · ' + c.mem + ' = <b>' + r.pagSin + ' ns</b>.'),
        p('c) Acierto: ' + c.tlb + ' + ' + c.mem + ' = ' + r.acierto + ' ns. Fallo de la TLB: ' + c.tlb + ' + ' + (c.niv + 1) + ' · ' + c.mem + ' = ' + r.fallo + ' ns. ' + num(c.h1) + ' · ' + r.acierto + ' + ' + num(1 - c.h1) + ' · ' + r.fallo + ' = <b>' + num(r.tlb1) + ' ns</b>.')];
      let q2 = p('Un acceso a memoria cuesta <b>' + c.mem + ' ns</b> y consultar la TLB, <b>' + c.tlb + ' ns</b>; la TLB se consulta siempre. La tabla de páginas es de <b>' + (c.niv === 1 ? 'un nivel' : c.niv + ' niveles') + '</b>.' + (dif > 1 ? ' El disco tarda <b>' + c.busq + ' ms</b> en la búsqueda y <b>' + c.lat + ' ms</b> en la latencia, y transfiere <b>' + c.tasa + ' MiB/s</b>; las páginas son de <b>' + kp + ' KiB</b>.' : '')) +
        p('a) ¿Cuánto cuesta un acceso sin paginación? b) ¿Y con paginación, sin TLB? c) ¿Cuál es el tiempo efectivo con TLB y un <b>' + pctT(c.h1) + '</b> de aciertos?' + (dif > 1 ? ' d) ¿Cuánto cuesta servir un fallo de página? e) ¿Cuál es el tiempo efectivo con un <b>' + pctT(c.h2) + '</b> de aciertos en la TLB y un fallo de página cada <b>' + cadaT(c.p) + '</b> accesos?' : ''));
      if (dif > 1) {
        f.push(campo('d) Servicio de un fallo de página', r.serv, 'ms', 0.0011), campo('e) Acceso efectivo con fallos de página', r.efectivo, 'ns', 0.011));
        s.push(p('d) Transferencia: ' + kp + ' KiB / ' + c.tasa + ' MiB/s = ' + num(r.trans, 4) + ' ms. Servicio: ' + c.busq + ' + ' + c.lat + ' + ' + num(r.trans, 4) + ' = <b>' + num(r.serv, 4) + ' ms</b> = ' + num(r.serv * 1e6) + ' ns.'),
          p('e) Con TLB y un ' + pctT(c.h2) + ': ' + num(c.h2) + ' · ' + r.acierto + ' + ' + num(1 - c.h2) + ' · ' + r.fallo + ' = ' + num(r.tlb2) + ' ns. Con p = 1/' + cadaT(c.p) + ': (1 − p) · ' + num(r.tlb2) + ' + p · ' + num(r.serv * 1e6) + ' = ' + num(r.tlb2 * (1 - c.p)) + ' + ' + num(c.p * r.serv * 1e6) + ' = <b>' + num(r.efectivo) + ' ns</b>.'),
          p('Sin la transferencia saldría ' + num((1 - c.p) * r.tlb2 + c.p * (c.busq + c.lat) * 1e6) + ' ns: es el error de una solución que circula del examen.'));
      }
      return mk('tae-examen', dif, dif === 3 ? 'Con ' + nv + ' y el disco' : 'De la TLB al disco', q2, f, s);
    }
  };


  /* ── Reloj sencillo y reloj mejorado con (R, M) ──
   * relojM(ref, m, o): ref = [[página, 'L' | 'E']]; o.mejorado: mira M; o.borra = k: cada k referencias una interrupción de reloj pone a 0 todos los R (antes de la siguiente);
   * o.ini = { marcos:[{ p, R, M }], aguja } para empezar con la memoria llena.
   * Convención de la web: la página entra con R = 1 y la aguja pasa al marco siguiente, también al llenar los vacíos; un acierto pone R = 1 y no mueve la aguja;
   * una escritura pone M = 1, también en el acceso que provoca el fallo. Reloj sencillo: la aguja apaga cada R = 1 que encuentra hasta dar con un R = 0.
   * Mejorado, en los pasos de Stallings: ① una vuelta buscando (0, 0) sin tocar bits; ② otra buscando (0, 1) y apagando el R de cada página que salta;
   * ③ se repite el ① y, si hiciera falta, el ②. Devuelve { fallos, escrituras, pasos:[{ i, p, e, fallo, sale, saleM, paso, examina, marcos, aguja, txt }] } */
  A.relojM = function (ref, m, o) {
    o = o || {};
    let F = o.ini ? o.ini.marcos.map(x => Object.assign({}, x)) : Array.from({ length: m }, () => null), ag = o.ini ? o.ini.aguja : 0, fallos = 0, esc = 0;
    const pasos = [], cl = x => 2 * x.R + x.M, foto = () => F.map(x => x && { p: x.p, R: x.R, M: x.M });
    ref.forEach(([pg, tipo], i) => {
      if (o.borra && i > 0 && i % o.borra === 0) F.forEach(x => { if (x) x.R = 0; });
      const e = tipo === 'E'; let k = F.findIndex(x => x && x.p === pg), sale = null, saleM = false, paso = 0, examina = 0; const txt = [];
      const fallo = k < 0;
      if (!fallo) { F[k].R = 1; if (e) F[k].M = 1; }
      else {
        fallos++;
        if (F[ag] === null) { k = ag; txt.push('marco libre'); }
        else if (!o.mejorado) {
          while (F[ag].R) { txt.push(F[ag].p + ': R a 0'); F[ag].R = 0; ag = (ag + 1) % m; examina++; }
          examina++; k = ag; txt.push(F[k].p + ': R = 0, sale');
        } else {
          const vuelta = (n, buscaC, apaga) => { for (let j = 0; j < m; j++) { examina++; const x = F[ag]; if (cl(x) === buscaC) { paso = n; return true; } txt.push('paso ' + n + ', ' + x.p + ': clase ' + cl(x) + (apaga && x.R ? ', R a 0' : '')); if (apaga) x.R = 0; ag = (ag + 1) % m; } return false; };
          if (!(vuelta(1, 0, false) || vuelta(2, 1, true) || vuelta(3, 0, false) || vuelta(4, 1, true))) throw new Error('relojM: sin víctima');
          k = ag; txt.push('paso ' + paso + ', ' + F[k].p + ': clase ' + cl(F[k]) + ', sale');
        }
        if (F[k]) { sale = F[k].p; saleM = !!F[k].M; if (saleM) esc++; }
        F[k] = { p: pg, R: 1, M: e ? 1 : 0 }; ag = (k + 1) % m;
      }
      pasos.push({ i, p: pg, e, fallo, sale, saleM, paso, examina, marcos: foto(), aguja: ag, txt });
    });
    return { fallos, escrituras: esc, pasos };
  };
  const PASO = ['', '①', '②', '③', '③ (repite el ②)'];
  const celdaR = (x, mej) => x ? x.p + (mej ? ' (' + x.R + ', ' + x.M + ')' : ' · R' + x.R) : '–';

  G['reloj-m'] = {
    n: 'Reloj y reloj mejorado con los bits R y M', t: 7, l: 'T7-7',
    metodo: ['Lleva en una tabla, tras cada referencia, la página de cada marco, sus bits (R, M) y la posición de la aguja.',
      'Cada referencia pone R = 1; si es una escritura, también M = 1. Un acierto no mueve la aguja.',
      'Un fallo con marco libre lo ocupa, y la aguja pasa al marco siguiente.',
      'Reloj sencillo: la aguja apaga cada R = 1 que encuentra hasta dar con un R = 0, que sale.',
      'Reloj mejorado: ① una vuelta buscando la clase 0, sin tocar bits; ② otra buscando la clase 1, apagando los R que salta; ③ se repite el ① y, si hace falta, el ②.',
      'La página nueva entra con R = 1 en el marco de la víctima y la aguja queda en el siguiente. Cada víctima con M = 1 es una escritura en el disco.'],
    errores: ['Mover la aguja en un acierto.',
      'Apagar bits en el paso ①: solo se apagan en el ②.',
      'Elegir en el paso ② una página de la clase 0 que ha aparecido al apagar su R: el ② solo busca la clase 1; la 0 la encuentra el ③.',
      'Dejar la aguja en el marco de la víctima en vez de en el siguiente.',
      'Olvidar que una escritura en el acceso que falla deja la página nueva con M = 1.'],
    make(dif, rnd) {
      rnd = rnd || Math.random;
      const mej = dif > 1, m = dif === 3 ? 4 : 3, n = dif === 1 ? 10 : dif === 2 ? 12 : 14, np = m + 2, borra = dif === 3 ? 4 : 0;
      const x = U.busca(() => {
        const ref = []; for (let i = 0; i < n; i++) { const pg = i && U.ri(rnd, 0, 3) === 0 ? ref[i - 1 - U.ri(rnd, 0, Math.min(i - 1, 2))][0] : U.ri(rnd, 1, np); ref.push([pg, mej && U.ri(rnd, 0, 2) === 0 ? 'E' : 'L']); }
        const r = A.relojM(ref, m, { mejorado: mej, borra });
        const rep = r.pasos.filter(z => z.sale !== null);
        return { ref, r, ok: rep.length >= 3 && r.pasos.some(z => !z.fallo) && (!mej || (r.escrituras > 0 && rep.some(z => z.paso >= 2) && rep.some(z => z.paso === 1 || z.paso === 3))) && (mej || rep.some(z => z.txt.length > 1)) };
      }, v => v.ok, 1000);
      const { ref, r } = x, rep = r.pasos.filter(z => z.sale !== null), elige = rep.slice(-3);
      const f = [campo('Fallos de página', r.fallos)].concat(elige.map(z => campo('Página que sale en la referencia ' + (z.i + 1) + ' (página ' + z.p + ')', z.sale)));
      if (mej) f.push(campo('Víctimas modificadas: escrituras en el disco', r.escrituras));
      const s = [p('Tras cada referencia: cada marco con su página y ' + (mej ? 'sus bits (R, M)' : 'su bit R') + ', y el marco al que apunta la aguja (desde 0).') +
        U.tabla(['Ref.'].concat(Array.from({ length: m }, (_, j) => 'Marco ' + j), ['Aguja', 'Resultado']), r.pasos.map(z => [(z.i + 1) + '. ' + z.p + (z.e ? ' E' : '')].concat(z.marcos.map(c => celdaR(c, mej)), [z.aguja, z.fallo ? (z.sale !== null ? 'fallo, sale ' + z.sale + (mej ? ' en el paso ' + PASO[z.paso] : '') : 'fallo, marco libre') : 'acierto'])))];
      if (borra) { const ks = ref.map((_, i) => i).filter(i => i && i % borra === 0).map(i => i + 1); s.push(p('La interrupción de reloj apaga todos los R justo antes de las referencias ' + U.lista(ks.map(String)) + ': por eso aparecen páginas de la clase 1 sin que la aguja las haya tocado.')); }
      s.push(p('<b>Las búsquedas.</b>') + U.ul(rep.map(z => 'Referencia ' + (z.i + 1) + ' (página ' + z.p + '): ' + z.txt.join('; ') + '. Examina ' + z.examina + (z.examina === 1 ? ' marco' : ' marcos') + (mej && z.saleM ? '; la víctima está modificada: se escribe en el disco' : '') + '.')));
      s.push(p('En total, <b>' + r.fallos + ' fallos</b>' + (mej ? ' y <b>' + r.escrituras + (r.escrituras === 1 ? ' escritura' : ' escrituras') + '</b> de víctimas modificadas' : '') + '.'));
      const q2 = p('Una memoria de <b>' + m + ' marcos</b>, vacíos al principio, usa el <b>' + (mej ? 'reloj mejorado' : 'reloj') + '</b>. ' + (mej ? 'Cada página lleva sus bits R y M; las clases son 0 (0, 0), 1 (0, 1), 2 (1, 0) y 3 (1, 1). En un fallo sin marco libre: ① una vuelta buscando la clase 0, sin tocar bits; ② otra buscando la clase 1, apagando el R de cada página que salta; ③ se repite el ① y, si hiciera falta, el ②. ' : 'En un fallo sin marco libre, la aguja apaga cada R = 1 que encuentra hasta dar con un R = 0, que sale. ') +
        'Cada página entra con R = 1 en el marco de la aguja si está libre, o en el de la víctima, y la aguja pasa al marco siguiente. Un acierto pone R = 1 y no mueve la aguja.' + (mej ? ' Una escritura (E) pone M = 1, también en el acceso que provoca el fallo.' : '') + (borra ? ' Cada ' + borra + ' referencias, antes de la siguiente, una interrupción de reloj pone a 0 todos los bits R.' : '')) +
        U.tabla(['Referencia'].concat(ref.map((_, i) => i + 1)), [['Página'].concat(ref.map(z => z[0]))].concat(mej ? [['Acceso'].concat(ref.map(z => z[1]))] : [])) +
        p('¿Cuántos fallos de página hay? ¿Qué página sale en los fallos que se piden?' + (mej ? ' ¿Cuántas víctimas hay que escribir en el disco?' : ''));
      return mk('reloj-m', dif, mej ? 'Reloj mejorado, paso a paso' : 'La aguja del reloj', q2, f, s);
    }
  };

})();
/* ═══ forma del examen: fin ═══ */
/* ═══ siguiente familia ═══ */
