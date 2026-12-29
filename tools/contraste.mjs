/* Contraste de todos los textos visibles de sudo aprobar, en un navegador real (Chromium de Playwright).
   Uso: node tools/contraste.mjs [URL] [carpeta de node_modules con playwright-core] [casos] [pantallas] [informe.json]
     casos: esc,mov,osc,movosc (claro/oscuro × escritorio 1440/móvil 375); pantallas: filtro por nombre (te-, pr-ruta…)
   Cómo mide: para cada texto (nodos de texto, <text> de SVG y placeholders) toma su color real, con la opacidad de
   todos sus antepasados, y su caja exacta (Range.getClientRects). Después vuelve transparente todo el texto, hace una
   captura y lee los píxeles de debajo de cada caja: así el fondo es el que se ve de verdad (degradados, cristal, el
   horizonte en canvas, la berenjena…). Toma el peor caso realista (percentil 10 de los píxeles; también da el mínimo).
   Umbral WCAG AA: 4,5:1 para texto normal y 3:1 para texto grande (≥ 24 px, o ≥ 18,66 px en negrita). Cuenta también
   los botones deshabilitados, los chips, las etiquetas pequeñas y los placeholders. Un texto que se ve a medias
   (opacidad efectiva < 0,6, p. ej. una animación de entrada que no terminó) también es un fallo.
   No mide lo que no se pinta aunque tenga caja: lo que tapa un elemento fijo (barra, dock), lo recortado por un
   contenedor con scroll y el contenido de un <details> cerrado.
   Recorre cada pantalla bajando de pantalla en pantalla. Termina con «fallos 0» si todo cumple. */
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const [, , URL0 = 'http://localhost:8123', MOD = '', CASOS_ = '', PANT_ = '', JSON_ = ''] = process.argv;
const req = createRequire(MOD ? path.join(path.resolve(MOD), 'x.js') : import.meta.url); const { chromium } = req('playwright-core');
const raiz = process.env.LOCALAPPDATA + '/ms-playwright';
const exe = fs.existsSync(raiz) ? fs.readdirSync(raiz).filter(d => /^chromium-\d+$/.test(d)).sort().reverse().flatMap(d => ['chrome-win64', 'chrome-win'].map(x => `${raiz}/${d}/${x}/chrome.exe`)).find(f => fs.existsSync(f)) : null;
const b = await chromium.launch(exe ? { executablePath: exe } : { channel: 'msedge' });
const W = { viewport: { width: 1440, height: 900 } }, M = { viewport: { width: 375, height: 812 }, hasTouch: true, deviceScaleFactor: 2 };
const CASOS = [['esc', W], ['mov', M], ['osc', { ...W, colorScheme: 'dark' }], ['movosc', { ...M, colorScheme: 'dark' }]];
const T = (v, o) => p => p.evaluate(([v, o]) => TEOUI.ir(v, o), [v, o || {}]);
const P = v => p => p.evaluate(v => { document.querySelector('.mundo [data-m=pr]').click(); SA.go(v); }, v);
const ej = k => async p => { await T('ejercicios')(p); await p.waitForTimeout(900); await p.locator('.t-gen').nth(k).click(); await p.waitForTimeout(500); };
const PANT = [
  ['te-inicio', T('inicio')], ['te-tema', T('tema', { t: 7 })], ['te-test', T('test')], ['te-simulacro', T('simulacro')], ['te-cortas', T('cortas')], ['te-ejercicios', T('ejercicios')],
  ['te-ejercicio', ej(0)], ['te-ejercicio2', ej(8)],
  ['te-ejercicio-corr', async p => { await ej(0)(p); const n = await p.locator('.t-ej input').count(); for (let j = 0; j < n; j++) await p.locator('.t-ej input').nth(j).fill(j % 2 ? '1' : '0'); await p.click('.btn:text-is("Comprobar")'); await p.waitForSelector('.t-auto'); }],
  ['te-repaso', T('repaso', { ts: [7] })], ['te-plan', T('plan')], ['te-creditos', T('creditos')],
  // fase G: vídeos del tema (con /videos/ montado sobre una carpeta de prueba salen las partes; sin él, «Vídeo en preparación»)
  ['te-video-lista', async p => { await T('tema', { t: 1 })(p); await p.waitForTimeout(500); await p.click('.nx-segv [data-k="v"]'); await p.waitForTimeout(900); }],
  ['te-video-vacio', async p => { await T('tema', { t: 5 })(p); await p.waitForTimeout(500); await p.click('.nx-segv [data-k="v"]'); await p.waitForTimeout(900); await p.click('.nx-segv [data-k="l"]'); await p.waitForTimeout(200); await p.click('.nx-segv [data-k="v"]'); await p.waitForTimeout(700); }],
  ['te-video', async p => { await T('video', { t: 1, n: 1 })(p); await p.waitForTimeout(1200); }],
  ['te-video-pend', async p => { await T('video', { t: 1, n: 2 })(p); await p.waitForTimeout(1000); }],
  ['te-corta-vf', async p => { await T('corta', { id: 'v1-01' })(p); await p.waitForTimeout(1200); }],
  ['te-vfij', async p => { await T('vfij', { t: 1, n: 1 })(p); await p.waitForTimeout(1200); }],
  // fase F: resultado del simulacro, cajón del método y diagrama de estados de T3
  ['te-resultado', async p => { await p.evaluate(() => TEOUI.nuevo('t', [4])); await p.waitForTimeout(800); await p.evaluate(() => TEOUI.entrega()); await p.waitForTimeout(300); const c = p.locator('.scrim .btn:has-text("Entregar")'); if (await c.count()) await c.first().click(); await p.waitForTimeout(1200); }],
  ['te-metodo', async p => { await ej(0)(p); await p.locator('button:has-text("Ver el método")').first().click(); await p.waitForTimeout(800); }],
  ['te-trayecto', async p => { await p.evaluate(() => TEOUI.leccion('T3-3')); await p.waitForTimeout(700);
    for (let i = 0; i < 30 && !(await p.$('.tw-estados')); i++) { if (await p.isEnabled('#pNext').catch(() => false)) { await p.click('#pNext'); await p.waitForTimeout(150); continue; }
      const q = await p.evaluate(() => { const s = SA.cur(); return s && { t: s.type || (s.o ? 'mc' : 'fill'), a: s.a }; }); if (!q) break;
      if (q.t === 'mc') await p.locator('#pInner .opt[data-i="' + q.a + '"]').click(); else if (q.t === 'multi') { for (const k of q.a) await p.locator('#pInner .opt[data-i="' + k + '"]').click(); await p.click('#pInner .btn:text-is("Comprobar")'); } else break; await p.waitForTimeout(200); }
    await p.evaluate(() => { const w = document.querySelector('.tw-estados'); if (w) w.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300); }],
  // fase H: más estados (test en curso y con fallo, confirmación de entrega, ejercicios difíciles y con fallo, lección de prácticas con terminal, tema 9, parte de vídeo hecha)
  ['te-tema9', T('tema', { t: 9 })],
  ['te-test-curso', async p => { await p.evaluate(() => TEOUI.testRapido([3], 5)); await p.waitForSelector('#player:not([hidden]) #pInner .opt', { timeout: 15000 }); }],
  ['te-test-mal', async p => { await p.evaluate(() => TEOUI.testRapido([4], 5)); await p.waitForSelector('#player:not([hidden]) #pInner .opt', { timeout: 15000 }); await p.evaluate(() => { const s = SA.cur(), a = (s.a + 1) % s.o.length, o = [...document.querySelectorAll('#pInner .opt')].find(x => +x.dataset.i === a); if (o) o.click(); }); await p.waitForTimeout(400); }],
  ['te-confirma', async p => { await p.evaluate(() => TEOUI.nuevo('t', [6])); await p.waitForTimeout(1200); await p.evaluate(() => TEOUI.entrega()); await p.waitForTimeout(500); }],
  ['te-ej-dificil', async p => { await p.evaluate(() => { TEOUI.T().cfg.dif = 3; }); await T('ejercicios')(p); await p.waitForTimeout(900); }],
  ['te-ejercicio-mal', async p => { await ej(3)(p); await p.evaluate(() => { document.querySelectorAll('.nx-ej-hoja .blank input').forEach(i => { i.value = '0'; i.dispatchEvent(new Event('input', { bubbles: true })); }); document.querySelector('.nx-comprobar').click(); }); await p.waitForSelector('.nx-veredicto'); }],
  ['te-video-hecha', async p => { await p.evaluate(() => { const v = TEOUI.T().vid || (TEOUI.T().vid = {}); v['1-1'] = { r: [[0, 12]], f: 1, t: 0, q: { ok: 2, tot: 2 }, c: { ok: 2, tot: 2 }, cr: SA.ui.DAY() }; }); await T('tema', { t: 1 })(p); await p.waitForTimeout(400); await p.click('.nx-segv [data-k="v"]'); await p.waitForTimeout(700); }],
  ['pr-leccion-term', async p => { await p.evaluate(() => { document.querySelector('.mundo [data-m=pr]').click(); SA.openLesson('l2-1'); }); await p.waitForTimeout(700); for (let i = 0; i < 12 && !(await p.$('#pInner .termline input')); i++) { if (await p.isEnabled('#pNext').catch(() => false)) { await p.click('#pNext'); await p.waitForTimeout(200); } else { await p.evaluate(() => { const s = SA.cur(); if (s && s.o) { const o = [...document.querySelectorAll('#pInner .opt')].find(x => +x.dataset.i === (s.type === 'tf' ? (s.a ? 0 : 1) : s.a)); if (o) o.click(); } }); await p.waitForTimeout(250); } } }],
  ['pr-inicio', P('inicio')], ['pr-ruta', P('ruta')], ['pr-practicar', P('practicar')], ['pr-tarjetas', P('tarjetas')], ['pr-repaso', P('repaso')], ['pr-resueltas', P('resueltas')], ['pr-parcial3', P('parcial3')], ['pr-parcial4', P('parcial4')], ['pr-chuleta', P('chuleta')], ['pr-ajustes', P('ajustes')],
  ['pr-paleta', async p => { await P('inicio')(p); await p.waitForTimeout(500); await p.keyboard.press('Control+k'); await p.keyboard.type('fork'); }],
  ['pr-nivel', async p => { await P('ajustes')(p); await p.waitForTimeout(700); await p.locator('#setPlace').click(); }],
  ['pr-examen', async p => { await P('practicar')(p); await p.waitForTimeout(700); await p.locator('#v-practicar .mode:has-text("Examen tipo test")').click(); await p.waitForTimeout(900); const x = p.locator('#v-practicar .btn.acc:has-text("Empezar")').first(); if (await x.count()) await x.click(); await p.waitForTimeout(900); const o = p.locator('#sdx .opt').nth(1); if (await o.count()) await o.click(); }],
  ['pr-bienvenida', async p => { await P('ajustes')(p); await p.waitForTimeout(700); await p.locator('#setOnb').click(); }],
];
const OCULTA = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important;transition:none!important}::placeholder{color:transparent!important}svg text{fill:transparent!important;stroke:transparent!important}';

/* en la página: los textos visibles de la ventana, con su color efectivo y sus cajas */
function recoge() {
  const vw = innerWidth, vh = innerHeight, out = [];
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true }); const cache = {};
  const rgba = c => { if (cache[c]) return cache[c]; g.clearRect(0, 0, 1, 1); g.fillStyle = '#000'; g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return cache[c] = [d[0], d[1], d[2], d[3] / 255]; };
  const stops = s => (s.match(/(rgba?|color|oklab|oklch|lab|lch|hsla?)\([^()]*(\([^()]*\)[^()]*)*\)|#[0-9a-f]{3,8}\b/gi) || []).map(rgba);
  const ruta = e => { const p = []; for (let a = e, i = 0; a && a !== document.body && i < 4; a = a.parentElement, i++) p.unshift(a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (typeof a.className === 'string' && a.className.trim() ? '.' + a.className.trim().split(/\s+/).slice(0, 2).join('.') : '')); return p.join(' > '); };
  const opac = e => { let o = 1; for (let a = e; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' && a === e) return 0; o *= +s.opacity; } return o; };
  const cubre = (e, r) => { const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (h === e || e.contains(h) || h.contains(e)); };
  // lo fijo (barra, dock, pies flotantes) tapa lo que pasa por debajo: ese texto no se mide en esta posición
  const fijos = [...document.querySelectorAll('body *')].filter(n => { const s = getComputedStyle(n); return (s.position === 'fixed' || s.position === 'sticky') && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .05; }).map(n => [n, n.getBoundingClientRect()]).filter(([, r]) => r.width > 0 && r.height > 0 && !(r.width >= vw * .98 && r.height >= vh * .98));
  const tapado = (e, r) => fijos.some(([n, f]) => !n.contains(e) && !e.contains(n) && r.left < f.right && r.right > f.left && r.top < f.bottom && r.bottom > f.top);
  // lo que un contenedor con scroll o recorte deja fuera tampoco se ve: se mide solo si queda casi entero dentro
  const recortado = (e, r) => { let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom; for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX === 'visible' && s.overflowY === 'visible' && s.clipPath === 'none') continue; const b = a.getBoundingClientRect(); x0 = Math.max(x0, b.left); y0 = Math.max(y0, b.top); x1 = Math.min(x1, b.right); y1 = Math.min(y1, b.bottom); } return (Math.max(0, x1 - x0) * Math.max(0, y1 - y0)) < r.width * r.height * .8; };
  const dentro = r => r.width > 2 && r.height > 4 && r.top >= 0 && r.left >= 0 && r.bottom <= vh + .5 && r.right <= vw + .5;
  const grande = s => { const t = parseFloat(s.fontSize), w = +s.fontWeight || 400; return t >= 24 || t >= 18.66 && w >= 700; };
  let id = +(document.body.dataset.cxn || 0);
  const pon = (e, txt, cols, rects, s, extra) => {
    if (!rects.length) return; if (!e.dataset.cx) e.dataset.cx = ++id;
    out.push({ id: e.dataset.cx, sel: ruta(e), txt: txt.replace(/\s+/g, ' ').trim().slice(0, 60), cols, rects: rects.map(r => [r.left, r.top, r.width, r.height]), large: grande(s), fs: parseFloat(s.fontSize), ...extra });
  };
  const por = new Map(), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() ? 1 : 2 });
  for (let n; (n = tw.nextNode());) { const e = n.parentElement; if (!e || e.closest('script,style,noscript,[hidden],.sr-only,.vh') || e.namespaceURI !== 'http://www.w3.org/1999/xhtml' && e.tagName !== 'text') continue; if (!por.has(e)) por.set(e, []); por.get(e).push(n); }
  const rg = document.createRange();
  por.forEach((ns, e) => {
    const s = getComputedStyle(e); if (s.visibility !== 'visible') return;
    // el texto de un <details> cerrado no se pinta, pero Range.getClientRects le sigue dando posición: no se mide
    if (e.closest('details:not([open]) > :not(summary)') || e.checkVisibility && !e.checkVisibility({ contentVisibilityAuto: true, opacityProperty: false, visibilityProperty: true })) return;
    const o = opac(e); if (o <= .02) return;
    let cols; const svg = e.tagName === 'text';
    if (svg) cols = [rgba(s.fill)];
    else if (/text/.test(s.webkitBackgroundClip || s.backgroundClip || '') && rgba(s.webkitTextFillColor)[3] === 0) cols = stops(s.backgroundImage);
    else { const f = s.webkitTextFillColor && s.webkitTextFillColor !== s.color ? s.webkitTextFillColor : s.color; cols = [rgba(f)]; }
    cols = cols.map(c => [c[0], c[1], c[2], c[3] * o]).filter(c => c[3] > .02); if (!cols.length) return;
    const rects = []; ns.forEach(n => { rg.selectNodeContents(n); [...rg.getClientRects()].forEach(r => { if (dentro(r) && cubre(e, r) && !tapado(e, r) && !recortado(e, r)) rects.push(r); }); });
    pon(e, ns.map(n => n.textContent).join(' '), cols, rects, s, { op: o, dis: !!e.closest(':disabled,[aria-disabled="true"]') });
  });
  document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(e => {
    if (e.value || !e.placeholder) return; const s = getComputedStyle(e), o = opac(e); if (o <= .02 || s.visibility !== 'visible') return;
    const ps = getComputedStyle(e, '::placeholder'), c = rgba(ps.color), r0 = e.getBoundingClientRect(), pl = parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth), pt = parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth);
    const fz = parseFloat(s.fontSize), hh = Math.min(r0.height - pt * 2, fz * 1.2), r = new DOMRect(r0.left + pl, r0.top + (r0.height - hh) / 2, Math.min(r0.width - pl * 2, e.placeholder.length * fz * .5), hh);
    if (dentro(r) && cubre(e, r) && !tapado(e, r)) pon(e, '[placeholder] ' + e.placeholder, [[c[0], c[1], c[2], c[3] * o]], [r], s, { op: o, ph: 1 });
  });
  document.body.dataset.cxn = id; return out;
}
/* en la página: lee los píxeles de la captura sin texto y calcula el contraste de cada texto */
async function mide([url, items]) {
  const im = new Image(); im.src = url; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const k = im.width / innerWidth, D = g.getImageData(0, 0, cv.width, cv.height).data;
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, L = c => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
  const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  return items.map(it => {
    const rs = [];
    it.rects.forEach(([x, y, w, h]) => { const sx = Math.max(1, w / 24), sy = Math.max(1, h / 6), m = h > 14 && w > 14 ? 3 : 1; /* margen de 3 px: un aro o borde de 2 px pegado a la caja no es el fondo del texto */ for (let yy = y + m; yy < y + h - m; yy += sy) for (let xx = x + m; xx < x + w - m; xx += sx) {
      const px = Math.min(cv.width - 1, Math.round(xx * k)), py = Math.min(cv.height - 1, Math.round(yy * k)), i = (py * cv.width + px) * 4, bg = [D[i], D[i + 1], D[i + 2]];
      let peor = 99; it.cols.forEach(c => { const a = c[3], tx = [c[0] * a + bg[0] * (1 - a), c[1] * a + bg[1] * (1 - a), c[2] * a + bg[2] * (1 - a)]; peor = Math.min(peor, ratio(tx, bg)); }); rs.push([peor, bg]); } });
    if (!rs.length) return null; rs.sort((a, b) => a[0] - b[0]); const p10 = rs[Math.floor(rs.length * .1)];
    return { id: it.id, sel: it.sel, txt: it.txt, large: it.large, fs: it.fs, op: it.op, dis: it.dis, ph: it.ph, r: +p10[0].toFixed(2), min: +rs[0][0].toFixed(2), fg: it.cols[0].map(v => +(+v).toFixed(2)), bg: p10[1] };
  }).filter(Boolean);
}
const todo = [], resumen = [];
for (const [cn, o] of CASOS) {
  if (CASOS_ && !CASOS_.split(',').includes(cn)) continue;
  const c = await b.newContext(o); const p = await c.newPage();
  await p.addInitScript(() => { if (!sessionStorage.getItem('x')) { localStorage.clear(); localStorage.setItem('sudoaprobar-v2', JSON.stringify({ onboarded: true })); localStorage.setItem('sudoaprobar-v2-mundo', 'te'); sessionStorage.setItem('x', 1); } });
  await p.goto(URL0 + '/'); await p.waitForTimeout(600); await p.evaluate(() => SA.go('teoria')); await p.waitForTimeout(900);
  for (const [pn, fn] of PANT) {
    if (PANT_ && !PANT_.split(',').some(q => pn.includes(q))) continue;
    const peor = new Map();
    try {
      await fn(p); await p.waitForTimeout(1200);
      const capa = await p.evaluate(() => !!document.querySelector('.scrim, #sdx:not([hidden]), #player:not([hidden])'));
      const alto = await p.evaluate(() => document.documentElement.scrollHeight), vh = o.viewport.height;
      const ys = []; for (let y = 0; y < alto - vh * .2 && ys.length < 12; y += Math.round(vh * .75)) ys.push(y); if (capa || !ys.length) ys.splice(1);
      for (const y of ys) {
        if (!capa) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(450); }
        await p.evaluate(() => document.getAnimations().forEach(a => { try { if (a.effect && a.effect.getTiming().iterations !== Infinity) a.finish(); } catch (e) { /* */ } }));
        await p.waitForTimeout(80);
        const items = await p.evaluate(recoge); if (!items.length) continue;
        await p.addStyleTag({ content: OCULTA }).then(h => h.evaluate(e => e.id = 'cx-oculta'));
        await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await p.waitForTimeout(60);
        const png = await p.screenshot({ type: 'png' }); if (process.env.CX_FOTOS) fs.writeFileSync(process.env.CX_FOTOS + '/' + cn + '-' + pn + '-' + y + '.png', png); await p.evaluate(() => document.getElementById('cx-oculta').remove());
        const rs = await p.evaluate(mide, ['data:image/png;base64,' + png.toString('base64'), items]);
        rs.forEach(r => { const a = peor.get(r.id); if (!a || r.r < a.r) peor.set(r.id, r); });
      }
      await p.evaluate(() => scrollTo(0, 0));
    } catch (e) { resumen.push(cn + ' ' + pn + ': ERROR ' + e.message.split('\n')[0]); }
    let nf = 0;
    peor.forEach(r => { const thr = r.large ? 3 : 4.5; r.fallo = r.r < thr ? 'contraste ' + r.r + ' < ' + thr : r.op < .6 ? 'se ve a medias (opacidad ' + r.op.toFixed(2) + ')' : ''; if (r.fallo) { nf++; todo.push({ caso: cn, pant: pn, ...r }); } });
    resumen.push(cn.padEnd(6) + ' ' + pn.padEnd(18) + ' textos ' + String(peor.size).padStart(4) + '  fallos ' + nf);
    await p.keyboard.press('Escape').catch(() => {}); await p.waitForTimeout(200);
    if (await p.locator('#player:not([hidden])').count()) { await p.locator('#pClose').click().catch(() => {}); await p.waitForTimeout(300); if (await p.locator('.scrim .btn').count()) await p.locator('.scrim .btn').first().click().catch(() => {}); await p.waitForTimeout(300); }
    if (await p.locator('#sdx:not([hidden])').count()) { await p.locator('#sdx [data-a=exit]').click().catch(() => {}); await p.waitForTimeout(300); if (await p.locator('.scrim .btn').count()) await p.locator('.scrim .btn').first().click().catch(() => {}); await p.waitForTimeout(300); }
    if (await p.locator('.scrim').count()) { await p.mouse.click(5, 5).catch(() => {}); await p.waitForTimeout(300); }
  }
  await c.close();
}
await b.close();
console.log(resumen.join('\n'));
const grupos = new Map(); todo.forEach(f => { const k = f.sel.split(' > ').slice(-2).join(' > ') + ' | ' + f.fallo.split(' ')[0]; const g = grupos.get(k) || { n: 0, ej: f, casos: new Set() }; g.n++; g.casos.add(f.caso + ':' + f.pant); if (f.r < g.ej.r) g.ej = f; grupos.set(k, g); });
[...grupos.values()].sort((a, b) => b.n - a.n).slice(0, 80).forEach(g => console.log(String(g.n).padStart(4) + '× ' + g.ej.fallo + ' · «' + g.ej.txt + '» · ' + g.ej.sel + ' · fg ' + g.ej.fg.join(',') + ' bg ' + g.ej.bg.join(',') + ' · ' + [...g.casos].slice(0, 3).join(' ')));
if (JSON_) fs.writeFileSync(JSON_, JSON.stringify(todo, null, 1));
console.log('fallos ' + todo.length + ' (' + grupos.size + ' grupos)');
