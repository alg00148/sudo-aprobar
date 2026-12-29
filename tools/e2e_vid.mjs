/* e2e de la fase G (vídeos por tema). Necesita dos servidores con la app:
   · URL_PRUEBA: con /videos/ montado sobre una carpeta de prueba (tema 1: parte 1 con un .mp4 corto y parte 2 sin .mp4);
   · URL_REAL (opcional): con /videos/ montado sobre la salida de tools/videos_indice.js con la carpeta real del director.
   Uso: node tools/e2e_vid.mjs URL_PRUEBA URL_REAL|- carpeta_capturas carpeta_con_playwright [casos]
   Usa Edge (el Chromium de Playwright no reproduce H.264). Falla (exit 1) si algo no cumple. */
import { createRequire } from 'module'; import path from 'path';
const [, , U1, U2, OUT, MOD, CASOS_] = process.argv;
const { chromium } = createRequire(path.join(path.resolve(MOD), 'x.js'))('playwright-core');
const b = await chromium.launch({ channel: 'msedge' });
const W = { viewport: { width: 1440, height: 900 } }, M = { viewport: { width: 375, height: 812 }, hasTouch: true, deviceScaleFactor: 2 };
const CASOS = [['esc', W], ['mov', M], ['osc', { ...W, colorScheme: 'dark' }], ['movosc', { ...M, colorScheme: 'dark' }], ['calma', { ...M, reducedMotion: 'reduce' }]];
let fallos = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'MAL  ') + m); if (!c) fallos++; };
const espera = ms => new Promise(r => setTimeout(r, ms));
async function abre(o, url, guardado) {
  const c = await b.newContext(o), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p._errs = errs;
  await p.addInitScript(g => { if (sessionStorage.getItem('x')) return; localStorage.clear(); localStorage.setItem('sudoaprobar-v2', JSON.stringify(g)); localStorage.setItem('sudoaprobar-v2-mundo', 'te'); sessionStorage.setItem('x', 1); }, guardado || { onboarded: true });
  await p.goto(url + '/'); await p.waitForTimeout(700); await p.evaluate(() => SA.go('teoria')); await p.waitForTimeout(400); return p;
}
const tema = async (p, t) => { await p.evaluate(t => TEOUI.ir('tema', { t }), t); await p.waitForSelector('.t-lvcab .nx-segv'); await p.waitForTimeout(300); };
const modo = async (p, m) => { await p.click('.nx-segv [data-k="' + m + '"]'); await p.waitForTimeout(500); };
const shot = (p, n) => p.screenshot({ path: OUT + '/' + p._n + '-' + n + '.png' });
const abajo = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (e) scrollTo(0, Math.max(0, e.getBoundingClientRect().top + scrollY - 90)); }, sel);
// responde el test de la fijación en el reproductor (bien, salvo que se pida fallar)
async function responde(p) {
  for (let i = 0; i < 20; i++) {
    if (await p.locator('#player').isHidden()) return false;
    const fin = await p.evaluate(() => !!document.querySelector('#pInner .result')); if (fin) return true;
    if (await p.isEnabled('#pNext')) { await p.click('#pNext'); await p.waitForTimeout(200); continue; }
    const a = await p.evaluate(() => { const s = SA.cur(); return s ? s.a : null; }); if (a == null) return false;
    await p.locator('#pInner .opt[data-i="' + a + '"]').click(); await p.waitForTimeout(250);
  }
  return false;
}
for (const [cn, o] of CASOS) {
  if (CASOS_ && !CASOS_.split(',').includes(cn)) continue;
  const p = await abre(o, U1); p._n = cn;
  // 1 · selector en la portada del tema y elección recordada
  await tema(p, 1);
  ok(await p.evaluate(() => document.querySelector('.nx-segv [aria-pressed="true"]').dataset.k === 'l' && !document.querySelector('.t-lecs').hidden), cn + ': por defecto, Lecciones');
  await modo(p, 'v'); await p.waitForSelector('.t-vids .nx-vidf');
  const l1 = await p.evaluate(() => ({ n: document.querySelectorAll('.t-vids .nx-vidf').length, est: [...document.querySelectorAll('.t-vids .nx-vest')].map(x => x.dataset.e), lecs: document.querySelector('.t-lecs').hidden, mod: TEOUI.T().vmod[1], h: document.querySelector('.t-lvcab h3').textContent, pri: document.querySelector('.t-modo.pri b').textContent }));
  ok(l1.n === 2 && l1.est.join() === 'sin,pend' && l1.lecs && l1.mod === 'v' && /^Vídeo: /.test(l1.pri), cn + ': modo Vídeo con 2 partes (sin ver, pendiente) ' + JSON.stringify(l1));
  await abajo(p, '.t-lvcab'); await p.waitForTimeout(250); await shot(p, 'tema-video');
  await p.reload(); await p.waitForTimeout(800); await tema(p, 1);
  ok(await p.evaluate(() => document.querySelector('.nx-segv [aria-pressed="true"]').dataset.k === 'v' && !!document.querySelector('.t-vids:not([hidden])')), cn + ': recuerda Vídeo tras recargar');
  // 2 · tema sin partes.json: «Vídeo en preparación»
  await tema(p, 5); ok(await p.evaluate(() => document.querySelector('.nx-segv [aria-pressed="true"]').dataset.k === 'l'), cn + ': el tema 5 sigue en Lecciones (la elección es por tema)');
  await modo(p, 'v'); await p.waitForSelector('.nx-vvacio'); await abajo(p, '.t-lvcab'); await p.waitForTimeout(250); await shot(p, 'tema-sinvideo');
  ok(/Vídeo en preparación/.test(await p.textContent('.nx-vvacio')), cn + ': tema 5 → «Vídeo en preparación»');
  await p.click('.nx-vvacio .btn'); await p.waitForTimeout(400); ok(await p.evaluate(() => !document.querySelector('.t-lecs').hidden && TEOUI.T().vmod[5] === 'l'), cn + ': «Seguir con las lecciones» vuelve a la lista');
  // 3 · reproductor: velocidad, reproducir hasta el final, fijación automática
  await p.evaluate(() => TEOUI.ir('video', { t: 1, n: 1 })); await p.waitForSelector('video.nx-video'); await p.waitForFunction(() => document.querySelector('video.nx-video').readyState >= 1, null, { timeout: 15000 });
  await p.click('.nx-vvel [data-k="2"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelector('video.nx-video').playbackRate === 2 && TEOUI.T().cfg.vvel === 2 && document.body.classList.contains('nx-foco')), cn + ': velocidad 2× y modo foco');
  await shot(p, 'reproductor');
  const lecAntes = await p.evaluate(() => [TEOUI.T().les['T1-1'], TEOUI.T().les['T1-2'], TEOUI.pct(1)]);
  await p.evaluate(() => { const v = document.querySelector('video.nx-video'); v.muted = true; return v.play(); });
  await p.waitForTimeout(2500); await p.evaluate(() => document.querySelector('video.nx-video').pause()); await p.waitForTimeout(300);
  const med = await p.evaluate(() => TEOUI.vid.lee(1, 1)); ok(med.f > .1 && med.f < .9 && med.t > 0, cn + ': guarda lo visto y la posición a medias (f ' + med.f + ', t ' + med.t + ')');
  // recuerda por dónde iba al volver
  await p.evaluate(() => TEOUI.ir('tema', { t: 1 })); await p.waitForTimeout(400); await p.evaluate(() => TEOUI.ir('video', { t: 1, n: 1 })); await p.waitForFunction(() => document.querySelector('video.nx-video') && document.querySelector('video.nx-video').readyState >= 1, null, { timeout: 15000 }); await p.waitForTimeout(400);
  const re = await p.evaluate(() => ({ c: document.querySelector('video.nx-video').currentTime, s: !document.querySelector('.nx-vsigue').hidden }));
  ok(re.c >= med.t - .5 && re.s, cn + ': sigue por donde iba (' + re.c.toFixed(1) + ' s)');
  await p.evaluate(() => { const v = document.querySelector('video.nx-video'); v.muted = true; return v.play(); });
  await p.waitForSelector('#player:not([hidden]) #pInner .opt', { timeout: 20000 });
  ok((await p.evaluate(() => TEOUI.vid.lee(1, 1).f)) >= .9, cn + ': al terminar el vídeo, visto ≥ 90 % y se abre la fijación sola');
  await p.waitForTimeout(400); await shot(p, 'fijacion-test');
  ok(await responde(p), cn + ': test de la fijación respondido');
  ok(await p.evaluate(() => { const q = TEOUI.vid.lee(1, 1).q; return !!q && q.tot === 2 && q.ok === 2; }), cn + ': test guardado (2 de 2, la nueva incluida)');
  await p.click('#pNext'); await p.waitForSelector('.nx-vcor'); await p.waitForTimeout(300);
  // 4 · cortas como en Cortas
  for (let k = 0; k < 2; k++) {
    await p.click('.nx-vcor .t-ver .chip:text-is("Falsa")'); await p.fill('.nx-vcor textarea', 'Justificación de prueba lo bastante larga para que cuente como hecha en la autoevaluación.');
    if (k === 0) await shot(p, 'fijacion-corta');
    await p.click('.nx-vcor .btn:text-is("Comparar con la respuesta modelo")'); await p.waitForTimeout(300);
    const chk = p.locator('.nx-vcor .t-pts input:not([disabled])'); if (await chk.count()) await chk.first().check();
    if (k === 0) await shot(p, 'fijacion-modelo');
    await p.click('.nx-vcor .row .btn.acc'); await p.waitForTimeout(400);
  }
  await p.waitForSelector('.nx-vfin'); await shot(p, 'fijacion-final');
  const fin = await p.evaluate(() => ({ ok: !!document.querySelector('.nx-vok'), r: TEOUI.vid.lee(1, 1), l1: TEOUI.T().les['T1-1'], l2: TEOUI.T().les['T1-2'], l3: TEOUI.T().les['T1-3'], sh: TEOUI.T().sh['v1-01'], pct: TEOUI.pct(1) }));
  ok(fin.ok && fin.r.cr && fin.r.c && fin.l1 && fin.l2 && !fin.l3 && fin.l1.p === 100 && !!fin.sh, cn + ': la parte cuenta como T1-1 y T1-2 (y no como T1-3); la corta del banco queda guardada');
  ok(!lecAntes[0] && !lecAntes[1] && fin.pct >= lecAntes[2], cn + ': antes no estaban hechas; el dominio no baja (' + lecAntes[2] + ' → ' + fin.pct + ')');
  // la lista de lecciones lo refleja
  await tema(p, 1); await p.waitForSelector('.t-vids .nx-vest[data-e="hecha"]');
  await modo(p, 'l'); const filas = await p.evaluate(() => [...document.querySelectorAll('.t-lecs .nx-lecf > .t-tema')].slice(0, 3).map(b => b.classList.contains('hecha')));
  ok(filas.join() === 'true,true,false', cn + ': en Lecciones, T1-1 y T1-2 salen hechas (' + filas.join() + ')');
  await modo(p, 'v'); await abajo(p, '.t-lvcab'); await p.waitForTimeout(250); await shot(p, 'tema-video-hecha');
  // 5 · parte pendiente: tarjeta y preguntas disponibles
  await p.evaluate(() => TEOUI.ir('video', { t: 1, n: 2 })); await p.waitForSelector('.nx-vpendc'); await p.waitForTimeout(300); await shot(p, 'reproductor-pendiente');
  ok(/Vídeo pendiente/.test(await p.textContent('.nx-vpendc')) && await p.locator('.nx-vacc .btn:text-is("Ir a las preguntas")').count() === 1, cn + ': parte 2 sin .mp4 → «Vídeo pendiente» con las preguntas disponibles');
  ok(!p._errs.length, cn + ': sin errores de página ' + p._errs.join(' | '));
  await p.context().close();
}
// 6 · guardados antiguos (sin vmod ni vid) y estados raros
{
  const p = await abre(W, U1, { onboarded: true, xp: 1234, teo: { c: {}, les: { 'T1-1': { d: 20000, p: 100, n: 1 } }, vmod: 'x', vid: [1, 2] } }); p._n = 'viejo';
  await tema(p, 1); await modo(p, 'v'); await p.waitForSelector('.t-vids .nx-vidf');
  const r = await p.evaluate(() => ({ xp: SA.S().xp, les: !!TEOUI.T().les['T1-1'], mod: TEOUI.T().vmod[1], vid: Array.isArray(TEOUI.T().vid) }));
  ok(r.xp === 1234 && r.les && r.mod === 'v' && !r.vid && !p._errs.length, 'guardado antiguo con vmod y vid estropeados: carga y sigue ' + JSON.stringify(r) + ' ' + p._errs.join(' | '));
  await p.context().close();
}
// 7 · carpeta real del director: cada tema con partes.json, todas las partes pendientes (aún no hay .mp4)
if (U2 && U2 !== '-') {
  for (const [cn, o] of CASOS.slice(0, 4)) {
    if (CASOS_ && !CASOS_.split(',').includes(cn)) continue;
    const p = await abre(o, U2, { onboarded: true, teo: { vmod: { 1: 'v', 2: 'v', 3: 'v', 4: 'v', 5: 'v', 6: 'v', 7: 'v', 8: 'v', 9: 'v', 10: 'v' } } }); p._n = cn;
    const res = [], ests = {};
    for (let t = 1; t <= 10; t++) { await tema(p, t); await p.waitForSelector('.t-vids .nx-vidf, .t-vids .nx-vvacio'); ests[t] = await p.evaluate(() => [...document.querySelectorAll('.t-vids .nx-vest')].map(x => x.dataset.e)); res.push(ests[t].length ? ests[t].length + ':' + [...new Set(ests[t])].join('') : 'vacío');
      if (t === 4) { await abajo(p, '.t-lvcab'); await p.waitForTimeout(250); await shot(p, 'real-tema4'); } }
    console.log('       ' + cn + ' real: ' + res.map((x, i) => (i + 1) + '=' + x).join(' '));
    // desde la fase H la carpeta real ya tiene mp4: cada tema sale «sin empezar» (con vídeo), «pendiente» (sin vídeo) o una mezcla
    // fase I: todos los temas tienen ya algún mp4; se prueba la primera parte pendiente que haya
    const tp = res.findIndex(x => /pend/.test(x)) + 1, np = tp ? ests[tp].indexOf('pend') + 1 : 0;
    ok(res.every(x => x === 'vacío' || /^5:(sin|pend|sinpend)$/.test(x)) && tp > 0, cn + ': con la carpeta real, cada parte sale con su vídeo o «pendiente» si aún no tiene mp4');
    await p.evaluate(([t, n]) => TEOUI.ir('video', { t, n }), [tp, np]); await p.waitForSelector('.nx-vpendc'); await p.waitForTimeout(300); await shot(p, 'real-reproductor');
    // la fijación con preguntas reales (tema 4, parte 1: alguna «nueva»)
    await p.click('.nx-vacc .btn:text-is("Ir a las preguntas")'); await p.waitForSelector('#player:not([hidden]) #pInner .opt', { timeout: 15000 }); await p.waitForTimeout(300);
    ok(await responde(p), cn + ': fijación real del tema ' + tp + ', parte ' + np + ' (sin mp4), respondida'); await p.click('#pNext'); await p.waitForSelector('.nx-vcor'); await p.waitForTimeout(300); await shot(p, 'real-corta');
    ok(!p._errs.length, cn + ': real sin errores de página ' + p._errs.join(' | '));
    await p.context().close();
  }
}
await b.close();
console.log(fallos ? fallos + ' fallos' : 'todo bien'); process.exit(fallos ? 1 : 0);
