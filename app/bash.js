/* bash.js — intérprete de shell scripts para el simulador (3.er parcial: P07 y P08).
   Se carga después de shell.js y amplía LinuxShell: variables, parámetros posicionales y especiales
   ($0 $1… ${10} $# $* $@ $$ $?), comillas, sustitución de órdenes $( ) y ` `, $(( )), if/elif/else/fi,
   for y while, test y [ ], [[ ]] con =~ y comodines, exit, read, here-documents, bash -x -v -n,
   #!/bin/sh (dash), ~/bin en el PATH al iniciar sesión, nano y órdenes de texto (cut, uniq, awk, du…). */
(function (G) {
'use strict';
const Shell = G.LinuxShell; if (!Shell) return;
const S = Shell.prototype, C = S.cmds;
const HAS = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const EMSG = { ENOENT: 'No existe el archivo o el directorio', ENOTDIR: 'No es un directorio', EACCES: 'Permiso denegado', ELOOP: 'Demasiados niveles de enlaces simbólicos' };
const ok = o => ({ o: o || '', e: '', c: 0 });
const er = (e, c) => ({ o: '', e, c: c == null ? 1 : c });
const lines = d => { const l = String(d).split('\n'); if (l[l.length - 1] === '') l.pop(); return l; };
const BASEPATH = '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:/usr/local/games:/snap/bin';
const KW = ['if', 'then', 'else', 'elif', 'fi', 'case', 'esac', 'for', 'select', 'while', 'until', 'do', 'done', 'in', 'function', 'time', '{', '}', '!', '[[', ']]', 'coproc'];
const BI = ['cd', 'echo', 'pwd', 'umask', 'exit', 'type', 'history', 'test', '[', 'read', 'unset', 'export', 'shift', 'set', 'source', '.', 'true', 'false', 'printf', 'alias', 'kill', 'let', 'local', 'return', ':', 'help', 'logout', 'eval', 'exec', 'wait', 'jobs', 'bg', 'fg'];
const TERMS = ['then', 'fi', 'else', 'elif', 'do', 'done', 'esac', '}'];
const ESC = { n: '\n', t: '\t', '\\': '\\', "'": "'", a: '\x07', e: '\x1b', r: '\r' };

function Incomplete() { this.inc = true; }
function SynErr(tok, ln) { this.tok = tok; this.ln = ln; }
function ExitSig(code) { this.code = code; }
const synMsg = tok => 'error sintáctico cerca del elemento inesperado «' + tok + '»';

/* ---------------- analizador léxico ---------------- */
// palabra = lista de partes: {c,q} carácter (q: entrecomillado) · {v,q} parámetro · {cs,q} sustitución de órdenes · {ar,q} aritmética
function lex(src) {
  const toks = []; let w = null, wln = 1, ln = 1, i = 0, dbl = false; const here = [];
  const push = () => { if (!w) return; const t = { w, ln: wln }; t.lit = w.every(p => p.c != null && !p.q) ? w.map(p => p.c).join('') : null; toks.push(t); if (t.lit === '[[') dbl = true; else if (t.lit === ']]') dbl = false; w = null; };
  const start = () => { if (!w) { w = []; wln = ln; } };
  const add = p => { start(); w.push(p); };
  const lit = (c, q) => add({ c, q });
  // $… en la posición j; devuelve el índice siguiente o 0 si el $ es literal
  const dollar = (j, q) => {
    const r = src.slice(j);
    if (r.startsWith('$((')) { let d = 0, k = j + 1; for (; k < src.length; k++) { if (src[k] === '(') d++; else if (src[k] === ')') { d--; if (d === 0) break; } } if (k >= src.length) throw new Incomplete(); add({ ar: src.slice(j + 3, k - 1), q }); return k + 1; }
    if (r.startsWith('$(')) { let d = 0, k = j + 1, qs = null; for (; k < src.length; k++) { const c = src[k]; if (qs) { if (c === qs) qs = null; else if (c === '\\' && qs === '"') k++; continue; } if (c === "'" || c === '"') { qs = c; continue; } if (c === '(') d++; else if (c === ')') { d--; if (d === 0) break; } } if (k >= src.length) throw new Incomplete(); add({ cs: src.slice(j + 2, k), q }); return k + 1; }
    if (r.startsWith('${')) { let d = 1, k = j + 2; for (; k < src.length; k++) { const c = src[k]; if (c === '\\') { k++; continue; } if (c === '$' && src[k + 1] === '{') { d++; k++; continue; } if (c === '}') { d--; if (d === 0) break; } } if (k >= src.length) throw new Incomplete(); add({ v: src.slice(j + 2, k), q }); return k + 1; }
    if (!q && r.startsWith("$'")) { let k = j + 2, s = ''; for (; k < src.length && src[k] !== "'"; k++) { if (src[k] === '\\' && k + 1 < src.length) { const n = src[++k]; s += ESC[n] != null ? ESC[n] : '\\' + n; } else s += src[k]; } if (k >= src.length) throw new Incomplete(); start(); if (!s.length) w.push({ c: '', q: true }); for (const ch of s) lit(ch, true); return k + 1; }
    let m = /^\$([A-Za-z_][A-Za-z0-9_]*)/.exec(r); if (m) { add({ v: m[1], q }); return j + m[0].length; }
    m = /^\$([0-9#*@?$!-])/.exec(r); if (m) { add({ v: m[1], q }); return j + 2; }
    return 0;
  };
  const back = (j, q) => { let k = j + 1, s = ''; for (; k < src.length && src[k] !== '`'; k++) { if (src[k] === '\\' && '`$\\'.includes(src[k + 1])) { s += src[++k]; continue; } s += src[k]; } if (k >= src.length) throw new Incomplete(); add({ cs: s, q }); return k + 1; };
  const dq = (j) => {
    start(); let any = false;
    while (j < src.length && src[j] !== '"') {
      const c = src[j];
      if (c === '\\' && '"\\$`\n'.includes(src[j + 1])) { if (src[j + 1] === '\n') { ln++; j += 2; continue; } lit(src[j + 1], true); j += 2; any = true; continue; }
      if (c === '$') { const r = dollar(j, true); if (r) { j = r; any = true; continue; } }
      if (c === '`') { j = back(j, true); any = true; continue; }
      if (c === '\n') ln++;
      lit(c, true); j++; any = true;
    }
    if (j >= src.length) throw new Incomplete();
    if (!any) w.push({ c: '', q: true });
    return j + 1;
  };
  while (i < src.length) {
    const c = src[i];
    if (c === '\\' && src[i + 1] === '\n') { i += 2; ln++; continue; }
    if (c === "'") { const j = src.indexOf("'", i + 1); if (j < 0) throw new Incomplete(); const s = src.slice(i + 1, j); start(); if (!s.length) w.push({ c: '', q: true }); for (const ch of s) { lit(ch, true); if (ch === '\n') ln++; } i = j + 1; continue; }
    if (c === '"') { i = dq(i + 1); continue; }
    if (c === '\\') { if (i + 1 < src.length) lit(src[i + 1], true); i += 2; continue; }
    if (c === '$') { const r = dollar(i, false); if (r) { i = r; continue; } }
    if (c === '`') { i = back(i, false); continue; }
    if (c === ' ' || c === '\t' || c === '\r') { push(); i++; continue; }
    if (c === '\n') {
      push(); toks.push({ op: '\n', ln }); ln++; i++;
      while (here.length) { const h = here.shift(); let body = '';
        for (;;) { if (i >= src.length) throw new Incomplete(); let k = src.indexOf('\n', i); const end = k < 0; if (end) k = src.length; let l = src.slice(i, k); if (h.strip) l = l.replace(/^\t+/, ''); i = k + 1; ln++; if (l === h.delim) break; body += l + '\n'; if (end) throw new Incomplete(); }
        h.tok.here.body = body; }
      continue;
    }
    if (c === '#' && !w) { while (i < src.length && src[i] !== '\n') i++; continue; }
    const rest = src.slice(i);
    if (w && w.length === 1 && (w[0].c === '2' || w[0].c === '1') && !w[0].q && rest[0] === '>') {
      const fd = w[0].c; w = null;
      if (fd === '1') { const m = /^>&2|^>>|^>/.exec(rest); toks.push({ op: m[0], ln }); i += m[0].length; continue; }
      const m = /^>&1|^>>|^>/.exec(rest); toks.push({ op: '2' + m[0], ln }); i += m[0].length; continue;
    }
    if (dbl) {
      if (/^(&&|\|\|)/.test(rest)) { push(); toks.push({ w: [{ c: rest.slice(0, 2), q: false }], ln, lit: rest.slice(0, 2), dop: true }); i += 2; continue; }
      if (c === '<' || c === '>') { push(); toks.push({ w: [{ c, q: false }], ln, lit: c, dop: true }); i++; continue; }
    }
    if (/^<<</.test(rest)) { push(); toks.push({ op: '<<<', ln }); i += 3; continue; }
    if (/^<<[^<]/.test(rest)) {
      push(); let k = i + 2, strip = false; if (src[k] === '-') { strip = true; k++; } while (src[k] === ' ' || src[k] === '\t') k++;
      let d = '', quoted = false; while (k < src.length && !/[\s;|&<>]/.test(src[k])) { const ch = src[k]; if (ch === "'" || ch === '"') { quoted = true; const e = src.indexOf(ch, k + 1); d += src.slice(k + 1, e < 0 ? src.length : e); k = e < 0 ? src.length : e + 1; continue; } if (ch === '\\') { quoted = true; d += src[k + 1] || ''; k += 2; continue; } d += ch; k++; }
      if (!d) throw new SynErr('newline', ln);
      const tok = { op: '<<', ln, here: { delim: d, quoted, body: null } }; toks.push(tok); here.push({ delim: d, strip, tok }); i = k; continue;
    }
    if (rest.startsWith('<(')) { let d = 0, k = i + 1, qs = null; for (; k < src.length; k++) { const ch = src[k]; if (qs) { if (ch === qs) qs = null; continue; } if (ch === "'" || ch === '"') { qs = ch; continue; } if (ch === '(') d++; else if (ch === ')') { d--; if (d === 0) break; } } if (k >= src.length) throw new Incomplete(); add({ ps: src.slice(i + 2, k), q: false }); i = k + 1; continue; }
    let op = null;
    if (/^>&2/.test(rest)) op = '>&2'; else if (/^;;/.test(rest)) op = ';;'; else if (/^&>/.test(rest)) op = '&>'; else if (/^>&/.test(rest)) op = '>&'; else if (/^&&/.test(rest)) op = '&&'; else if (/^\|\|/.test(rest)) op = '||';
    else if (/^>>/.test(rest)) op = '>>'; else if (/^<>/.test(rest)) op = '<>'; else if ('|;<>&'.includes(c)) op = c;
    if (op) { push(); toks.push({ op, ln }); i += op.length; continue; }
    // vector: nombre=( … ) o nombre+=( … ) (P09)
    if (c === '(' && w && w.every(p => p.c != null && !p.q) && /^[A-Za-z_]\w*\+?=$/.test(w.map(p => p.c).join(''))) {
      let d = 0, k = i, qs = null; for (; k < src.length; k++) { const ch = src[k]; if (qs) { if (ch === qs) qs = null; else if (ch === '\\' && qs === '"') k++; continue; } if (ch === "'" || ch === '"') { qs = ch; continue; } if (ch === '\\') { k++; continue; } if (ch === '\n') ln++; if (ch === '(') d++; else if (ch === ')') { d--; if (d === 0) break; } }
      if (k >= src.length) throw new Incomplete(); add({ arr: src.slice(i + 1, k) }); i = k + 1; continue;
    }
    // for (( inicio; condición; paso )) al estilo de C (P09)
    if (!w && rest.startsWith('((') && toks.length && toks[toks.length - 1].lit === 'for') {
      let d = 0, k = i + 2; for (; k < src.length; k++) { if (src[k] === '(') d++; else if (src[k] === ')') { if (d === 0 && src[k + 1] === ')') break; d--; } }
      if (k >= src.length) throw new Incomplete(); toks.push({ w: [{ c: '((', q: false }], ln, lit: '((', cfor: src.slice(i + 2, k) }); i = k + 2; continue;
    }
    // (( expresión )) como orden (P10): código 0 si la expresión vale distinto de 0
    if (!w && rest.startsWith('((')) { const lt = toks[toks.length - 1]; if (!lt || (lt.op && /^(\n|;|;;|&|&&|\|\||\|)$/.test(lt.op)) || (lt.lit != null && !lt.dop && ['then', 'do', 'else', 'elif', 'while', 'until', 'if', '!', '{'].includes(lt.lit))) {
      let d = 0, k = i + 2; for (; k < src.length; k++) { if (src[k] === '(') d++; else if (src[k] === ')') { if (d === 0 && src[k + 1] === ')') break; d--; } }
      if (k >= src.length) throw new Incomplete(); toks.push({ w: [{ c: '((', q: false }], ln, lit: '((', arith: src.slice(i + 2, k) }); i = k + 2; continue; } }
    lit(c, false); i++;
  }
  push();
  if (here.length) throw new Incomplete();
  return toks;
}
// cuerpo de un here-document sin comillas: se expanden $ y ` pero las comillas son literales
function lexHereParts(src) {
  const out = []; let i = 0;
  const sub = s => { try { const t = lex('"' + s.replace(/(["\\])/g, '\\$1') + '"'); return t[0] ? t[0].w : []; } catch (e) { return [...s].map(c => ({ c, q: true })); } };
  while (i < src.length) {
    const c = src[i];
    if (c === '\\' && '$`\\'.includes(src[i + 1])) { out.push({ c: src[i + 1], q: true }); i += 2; continue; }
    if (c === '$' || c === '`') {
      let j = i + 1;
      if (c === '`') { j = src.indexOf('`', i + 1); j = j < 0 ? src.length : j + 1; }
      else if (src[j] === '(') { let d = 0; for (; j < src.length; j++) { if (src[j] === '(') d++; else if (src[j] === ')') { d--; if (d === 0) { j++; break; } } } }
      else if (src[j] === '{') { const k = src.indexOf('}', j); j = k < 0 ? src.length : k + 1; }
      else { const m = /^([A-Za-z_][A-Za-z0-9_]*|[0-9#*@?$!-])/.exec(src.slice(j)); j += m ? m[0].length : 0; }
      if (j === i + 1) { out.push({ c, q: true }); i++; continue; }
      if (c === '`') out.push({ cs: src.slice(i + 1, j - 1), q: true }); else sub(src.slice(i, j)).forEach(p => out.push(p));
      i = j; continue;
    }
    out.push({ c, q: true }); i++;
  }
  if (!out.length) out.push({ c: '', q: true });
  return out;
}

/* ---------------- analizador sintáctico ---------------- */
const REDIR = /^(<|>|>>|<>|2>|2>>|2>&1|&>|>&|>&2|<<|<<<)$/;
function Parser(toks) { this.t = toks; this.i = 0; }
const P = Parser.prototype;
P.peek = function () { return this.t[this.i]; };
P.isW = function (t, s) { return !!t && !!t.w && t.lit === s; };
P.err = function (t) { if (!t) throw new Incomplete(); throw new SynErr(t.op ? (t.op === '\n' ? 'newline' : t.op) : (t.lit != null ? t.lit : t.w.map(p => p.c || '').join('')), t.ln); };
P.nl = function () { while (this.peek() && this.peek().op === '\n') this.i++; };
P.lastLn = function () { const t = this.t[Math.max(0, this.i - 1)]; return t ? t.ln : 1; };
P.item = function () {
  this.nl(); const t = this.peek(); if (!t) return null;
  if (t.op === ';' || t.op === '&') this.err(t);
  const n = this.andOr(); const s = this.peek(); if (s && (s.op === ';' || s.op === '&' || s.op === '\n')) this.i++;
  n.endLn = this.lastLn(); return n;
};
P.list = function (terms) {
  const items = [];
  for (;;) {
    this.nl(); const t = this.peek(); if (!t) throw new Incomplete();
    if (t.w && t.lit != null && terms.includes(t.lit)) break;
    if (t.op === ';;' && terms.includes(';;')) break;
    if (t.op === ';' || t.op === '&') this.err(t);
    items.push(this.andOr());
    const s = this.peek(); if (s && (s.op === ';' || s.op === '&' || s.op === '\n')) this.i++;
  }
  if (!items.length) this.err(this.peek());
  return { type: 'list', items };
};
P.andOr = function () {
  const n = { type: 'andor', first: this.pipe(), rest: [] };
  for (;;) { const t = this.peek(); if (!t || (t.op !== '&&' && t.op !== '||')) break; this.i++; this.nl(); n.rest.push({ op: t.op, pipe: this.pipe() }); }
  return n;
};
P.pipe = function () {
  let neg = false; if (this.isW(this.peek(), '!')) { neg = true; this.i++; }
  const cmds = [this.command()];
  for (;;) { const t = this.peek(); if (!t || t.op !== '|') break; this.i++; this.nl(); cmds.push(this.command()); }
  return { type: 'pipe', neg, cmds };
};
P.command = function () {
  const t = this.peek(); if (!t) throw new Incomplete();
  if (t.arith != null) { this.i++; return this.creds({ type: 'arith', expr: t.arith, ln: t.ln }); }
  if (t.w && t.lit != null) {
    if (t.lit === 'if') return this.creds(this.ifC());
    if (t.lit === 'for') return this.creds(this.forC());
    if (t.lit === 'while' || t.lit === 'until') return this.creds(this.whileC());
    if (t.lit === 'case') return this.creds(this.caseC());
    if (t.lit === '{') { this.i++; const body = this.list(['}']); this.expect('}'); return this.creds({ type: 'group', body, ln: t.ln }); }
    if (TERMS.includes(t.lit)) this.err(t);
  }
  if (t.op && !REDIR.test(t.op)) this.err(t);
  return this.simple();
};
P.creds = function (n) {
  for (;;) { const t = this.peek(); if (!t || !t.op || !REDIR.test(t.op)) break; this.i++; n.reds = n.reds || [];
    if (t.here) { n.reds.push({ op: '<<', here: t.here }); continue; } if (t.op === '2>&1' || t.op === '>&2') { n.reds.push({ op: t.op }); continue; }
    const nx = this.peek(); if (!nx || !nx.w) this.err(nx || { op: '\n', ln: t.ln }); n.reds.push({ op: t.op, w: nx.w }); this.i++; }
  return n;
};
// case palabra in patrón|patrón) órdenes ;; … esac
P.caseC = function () {
  const ln = this.peek().ln; this.i++; const wt = this.peek(); if (!wt || !wt.w) this.err(wt); this.i++; this.nl(); this.expect('in'); const items = [];
  for (;;) { this.nl(); const t = this.peek(); if (!t) throw new Incomplete(); if (this.isW(t, 'esac')) { this.i++; break; }
    const pats = []; let k = 0;
    for (;;) { const p = this.peek(); if (!p) throw new Incomplete(); if (p.op === '|') { this.i++; continue; } if (!p.w) this.err(p); let w = p.w.slice(); this.i++;
      if (k === 0 && w.length && w[0].c === '(' && !w[0].q) w = w.slice(1); k++;
      const last = w[w.length - 1]; if (last && last.c === ')' && !last.q) { w = w.slice(0, -1); if (w.length) pats.push(w); break; } if (w.length) pats.push(w);
      const nx = this.peek(); if (nx && nx.w && nx.lit === ')') { this.i++; break; } }
    let body = { type: 'list', items: [] }; this.nl(); const b0 = this.peek();
    if (b0 && !(b0.op === ';;') && !this.isW(b0, 'esac')) body = this.list([';;', 'esac']);
    const e = this.peek(); if (e && e.op === ';;') this.i++;
    items.push({ pats, body }); }
  return { type: 'case', word: wt.w, items, ln };
};
P.expect = function (w) { const t = this.peek(); if (!t) throw new Incomplete(); if (!this.isW(t, w)) this.err(t); this.i++; };
function assignAt(w) { let k = 0; while (k < w.length && w[k].c != null && !w[k].q && w[k].c !== '=') k++; if (k === 0 || k >= w.length || w[k].c !== '=' || w[k].q) return -1; const name = w.slice(0, k).map(p => p.c).join(''); return /^[A-Za-z_][A-Za-z0-9_]*(\[[^\]]*\])?\+?$/.test(name) ? k : -1; }
P.simple = function () {
  const n = { type: 'simple', assigns: [], words: [], reds: [], ln: this.peek().ln };
  for (;;) {
    const t = this.peek(); if (!t || (t.op && /^(;;|;|\n|&|&&|\|\||\|)$/.test(t.op))) break;
    if (t.op) { this.i++; if (t.here) { n.reds.push({ op: '<<', here: t.here }); continue; } if (t.op === '2>&1' || t.op === '>&2') { n.reds.push({ op: t.op }); continue; } const nx = this.peek(); if (!nx || !nx.w) this.err(nx || { op: '\n', ln: t.ln }); n.reds.push({ op: t.op, w: nx.w }); this.i++; continue; }
    if (!n.words.length) { const k = assignAt(t.w); if (k > 0) { const m = /^(\w+)(?:\[([^\]]*)\])?(\+?)$/.exec(t.w.slice(0, k).map(p => p.c).join('')); n.assigns.push({ name: m[1], idx: m[2], app: !!m[3], val: t.w.slice(k + 1) }); this.i++; continue; } }
    n.words.push(t); this.i++;
  }
  if (!n.words.length && !n.assigns.length && !n.reds.length) this.err(this.peek());
  return n;
};
P.ifC = function () {
  const ln = this.peek().ln; this.i++; const clauses = []; let els = null;
  const cond = this.list(['then']); this.expect('then'); const body = this.list(['elif', 'else', 'fi']); clauses.push({ cond, body });
  for (;;) { const t = this.peek(); if (!t) throw new Incomplete();
    if (this.isW(t, 'elif')) { this.i++; const c2 = this.list(['then']); this.expect('then'); clauses.push({ cond: c2, body: this.list(['elif', 'else', 'fi']) }); continue; }
    if (this.isW(t, 'else')) { this.i++; els = this.list(['fi']); }
    this.expect('fi'); break; }
  return { type: 'if', clauses, els, ln };
};
P.forC = function () {
  const ln = this.peek().ln; this.i++; const nt = this.peek(); if (!nt) throw new Incomplete();
  if (nt.cfor != null) { this.i++; const pr = nt.cfor.split(';'); if (pr.length !== 3) this.err(nt); const t = this.peek(); if (t && t.op === ';') this.i++; this.nl(); this.expect('do'); const body = this.list(['done']); this.expect('done'); return { type: 'cfor', init: pr[0].trim(), cond: pr[1].trim(), step: pr[2].trim(), body, ln }; }
  if (!nt.w || nt.lit == null || !/^[A-Za-z_]\w*$/.test(nt.lit)) this.err(nt); this.i++;
  let words = null; this.nl();
  if (this.isW(this.peek(), 'in')) { this.i++; words = []; for (;;) { const t = this.peek(); if (!t) throw new Incomplete(); if (t.op === ';' || t.op === '\n') { this.i++; break; } if (t.op) this.err(t); words.push(t); this.i++; } }
  else { const t = this.peek(); if (t && t.op === ';') this.i++; }
  this.nl(); this.expect('do'); const body = this.list(['done']); this.expect('done');
  return { type: 'for', name: nt.lit, words, body, ln };
};
P.whileC = function () {
  const t0 = this.peek(); this.i++; const cond = this.list(['do']); this.expect('do'); const body = this.list(['done']); this.expect('done');
  return { type: 'while', until: t0.lit === 'until', cond, body, ln: t0.ln };
};
function parseAll(toks) { const p = new Parser(toks), out = []; for (;;) { const it = p.item(); if (!it) break; out.push(it); } return out; }

/* ---------------- contexto de ejecución ---------------- */
function Ctx(stdin, inter) { this.o = ''; this.e = ''; this.mix = ''; this.inter = !!inter; this.inp = stdin == null ? null : { d: String(stdin), p: 0 }; }
Ctx.prototype.out = function (s) { if (s) { this.o += s; this.mix += s; } };
Ctx.prototype.err = function (s) { if (s) { this.e += s; this.mix += s; } };
Ctx.prototype.put = function (r) { if (r.mix != null) { this.o += r.o || ''; this.e += r.e || ''; this.mix += r.mix; } else { this.err(r.e); this.out(r.o); } };
Ctx.prototype.line = function () { const I = this.inp; if (!I || I.p >= I.d.length) return null; const k = I.d.indexOf('\n', I.p); const s = k < 0 ? I.d.slice(I.p) : I.d.slice(I.p, k); I.nonl = k < 0; I.p = k < 0 ? I.d.length : k + 1; return s; };
Ctx.prototype.rest = function () { return this.inp ? this.inp.d.slice(this.inp.p) : null; };

/* ---------------- variables y parámetros ---------------- */
S.F = function () { if (!this._fs) this._fs = [{ vars: {}, exp: {}, args: [], argv0: 'bash', pid: 1800 + Math.floor(Math.random() * 900), q: 0, top: true }]; return this._fs[this._fs.length - 1]; };
S.nextPid = function () { this._pid = (this._pid || this.F().pid) + 1 + Math.floor(Math.random() * 3); return this._pid; };
// ~/.profile añade ~/bin y ~/.local/bin al PATH solo si existen al iniciar la sesión
S.loginBins = function () {
  this._login = this._login || {}; const u = this.user;
  if (!this._login[u]) { const h = this.home(); this._login[u] = [h + '/.local/bin', h + '/bin'].filter(d => { const r = this._as(0, () => this.resolve(d)); return !r.err && r.node.t === 'd'; }); }
  return this._login[u];
};
S.relogin = function () { this._login = {}; this.loginBins(); };
S.envv = function (n) {
  switch (n) {
    case 'HOME': return this.home(); case 'USER': case 'LOGNAME': return this.user; case 'PWD': return this.cwd; case 'OLDPWD': return this.oldcwd || '';
    case 'PATH': { const b = this.loginBins(); return (b.length ? b.join(':') + ':' : '') + BASEPATH; }
    case 'SHELL': return '/bin/bash'; case 'HOSTNAME': return this.host; case 'UID': return String((this.U[this.user] || { uid: 1000 }).uid);
    case 'RANDOM': return String(Math.floor(Math.random() * 32768)); case 'IFS': return ' \t\n'; case 'LANG': return 'es_ES.UTF-8';
    case 'BASH_VERSION': return '5.2.21(1)-release'; case 'TERM': return 'xterm-256color';
  }
  return '';
};
const ENVN = ['HOME', 'USER', 'LOGNAME', 'PWD', 'PATH', 'SHELL', 'HOSTNAME', 'UID', 'IFS', 'LANG', 'TERM', 'BASH_VERSION'];
S.isset = function (n) { const f = this.F(); if (/^\d+$/.test(n)) return n === '0' || +n <= f.args.length; return HAS(f.vars, n) || ENVN.includes(n); };
S.param = function (n) {
  const f = this.F();
  let m = /^(#?)([A-Za-z_]\w*)\[([^\]]*)\](.*)$/s.exec(n);
  if (m) {
    if (m[3] === '@' || m[3] === '*') { const a = this.arrList(m[2], m[4]); return m[1] ? String(a.length) : a.join(' '); }
    const e = this.arrGet(m[2])[this.arithX(m[3])], s = e == null ? '' : e;
    if (m[1]) return String([...s].length);
    const sm = /^:\s*(-?\d+)(?::(\d+))?$/.exec(m[4]); if (sm) { const v = [...s]; let a = +sm[1]; if (a < 0) a = Math.max(0, v.length + a); return v.slice(a, sm[2] != null ? a + +sm[2] : undefined).join(''); }
    return s;
  }
  m = /^!([A-Za-z_]\w*)\[[@*]\]$/.exec(n); if (m) return this.arrKeys(m[1]).join(' ');
  if (n === '' || /^[${]/.test(n)) { { if (this._X) this._X.err(this.ep() + '${' + n + '}: sustitución errónea\n'); throw new Discard(1); } }
  m = /^!([A-Za-z_]\w*|\d+|[#@*?$])$/.exec(n); if (m) { const t = this.param(m[1]); if (t === '') return ''; if (!/^([A-Za-z_]\w*|\d+|[#@*?$!-])$/.test(t) && !/^[A-Za-z_]\w*\[[^\]]*\]$/.test(t)) { if (this._X) this._X.err(this.ep() + t + ': nombre de variable no válido\n'); throw new Discard(1); } return this.param(t); }
  m = /^#(.+)$/.exec(n); if (m) return String([...this.param(m[1])].length);
  m = /^(\w+)(:?)([-=+?])(.*)$/s.exec(n);
  if (m) { const v = this.param(m[1]), empty = m[2] ? !v.length : !this.isset(m[1]);
    if (m[3] === '-') return empty ? this.expandStr(m[4]) : v;
    if (m[3] === '=') { if (empty) { const d = this.expandStr(m[4]); f.vars[m[1]] = d; return d; } return v; }
    if (m[3] === '+') return empty ? '' : this.expandStr(m[4]);
    if (m[3] === '?') { if (empty) { if (this._X) this._X.err(this.ep() + m[1] + ': ' + (m[4] || 'parámetro nulo o no establecido') + '\n'); throw new ExitSig(1); } return v; } }
  m = /^([@*]):([\s\S]*)$/.exec(n); if (m) return this.posSlice(m[2]).join(' ');
  m = /^(\w+|[@*?$!#-])(\/#|\/%|\/\/?|##?|%%?|\^\^?|,,?|:)([\s\S]*)$/.exec(n); if (m) return this.strOp(this.param(m[1]), m[2], m[3]);
  m = /^(\w+):\s*(-?\d+)(?::\s*(-?\d+))?$/.exec(n);
  if (m) { const v = [...this.param(m[1])]; let a = +m[2]; if (a < 0) a = Math.max(0, v.length + a); const L = m[3] != null ? +m[3] : null; return v.slice(a, L == null ? undefined : L < 0 ? Math.max(a, v.length + L) : a + L).join(''); }
  if (/^\d+$/.test(n)) return n === '0' ? f.argv0 : (f.args[+n - 1] != null ? f.args[+n - 1] : '');
  switch (n) {
    case '#': return String(f.args.length);
    case '*': case '@': { const I = this.param('IFS'); return f.args.join(I.length ? I[0] : (HAS(f.vars, 'IFS') ? '' : ' ')); }
    case '?': return String(f.q || 0); case '$': return String(f.pid); case '!': return ''; case '-': return 'hB';
  }
  if (HAS(f.vars, n)) return f.vars[n];
  return this.envv(n);
};
S.var = function (n) { return this.param(n); };
S.setv = function (n, v) { this.F().vars[n] = v; };
// prefijo de los mensajes de error: «bash: » en la terminal, «./guion.sh: línea N: » dentro de un guion
S.ep = function () { const f = this.F(); if (f.top) return 'bash: '; return f.dash ? f.argv0 + ': ' + (this._line || 1) + ': ' : f.argv0 + ': línea ' + (this._line || 1) + ': '; };
// aritmética con asignaciones (i=0, i++, ++i, i+=2…), separadas por comas: for (( )) y $(( ))
S.arithX = function (expr) {
  let v = 0;
  String(expr).split(',').forEach(sub => {
    let m = /^\s*([A-Za-z_]\w*)\s*(\+\+|--)\s*$/.exec(sub); if (m) { v = parseInt(this.param(m[1]), 10) || 0; this.setv(m[1], String(m[2] === '++' ? v + 1 : v - 1)); return; }
    m = /^\s*(\+\+|--)\s*([A-Za-z_]\w*)\s*$/.exec(sub); if (m) { v = (parseInt(this.param(m[2]), 10) || 0) + (m[1] === '++' ? 1 : -1); this.setv(m[2], String(v)); return; }
    m = /^\s*([A-Za-z_]\w*)\s*([+\-*/%]?)=(?!=)\s*(.+)$/.exec(sub);
    if (m) { const r = this.arith(m[3]), o = parseInt(this.param(m[1]), 10) || 0; v = m[2] === '+' ? o + r : m[2] === '-' ? o - r : m[2] === '*' ? o * r : m[2] === '/' ? (r ? Math.trunc(o / r) : 0) : m[2] === '%' ? (r ? o % r : 0) : r; this.setv(m[1], String(v)); return; }
    v = this.arith(sub);
  });
  return v;
};
// vectores (P09): se guardan aparte; ${v} y $v son el elemento 0
S.arrGet = function (n) { const f = this.F(); if (f.arrs && HAS(f.arrs, n)) return f.arrs[n]; return this.isset(n) ? [this.param(n)] : []; };
S.arrSet = function (n, a) { const f = this.F(); if (!f.arrs) f.arrs = {}; f.arrs[n] = a; f.vars[n] = a[0] != null ? a[0] : ''; };
S.arrKeys = function (n) { return this.arrGet(n).map((x, i) => x == null ? null : String(i)).filter(x => x != null); };
S.arrList = function (n, rest) {
  let a = this.arrGet(n).filter(x => x != null); const m = /^:\s*(-?\d+)(?::\s*(-?\d+))?$/.exec(rest || '');
  if (m) { let s = +m[1]; if (s < 0) s = Math.max(0, a.length + s); a = a.slice(s, m[2] != null ? s + +m[2] : undefined); }
  return a;
};
S.assignOne = function (a, X) {
  const f = this.F();
  if (a.val.length === 1 && a.val[0].arr != null) {
    const items = [];
    lex(a.val[0].arr).forEach(t => { if (t.w) this.expandWord(t.w).forEach(x => items.push(x)); });
    const v = a.app ? this.arrGet(a.name).concat(items) : items; this.arrSet(a.name, v);
    if (f.x && X) X.err('+ ' + a.name + '=(' + items.map(xq).join(' ') + ')\n'); return;
  }
  const v = this.expandWord(a.val, { nosplit: true, noglob: true })[0] || '';
  if (a.idx != null) { const arr = this.arrGet(a.name).slice(); const k = this.arithX(a.idx); arr[k] = a.app ? (arr[k] || '') + v : v; this.arrSet(a.name, arr); return; }
  const nv = a.app ? this.param(a.name) + v : v; this.setv(a.name, nv); if (f.arrs && HAS(f.arrs, a.name)) f.arrs[a.name][0] = nv;
  if (f.x && X) X.err('+ ' + a.name + '=' + xq(nv) + '\n');
};
S.arith = function (expr) {
  let e = String(expr).replace(/\$\{?([A-Za-z_]\w*|\d+|#)\}?/g, (_, v) => String(parseInt(this.param(v), 10) || 0));
  e = e.replace(/[A-Za-z_]\w*/g, v => String(parseInt(this.param(v), 10) || 0));
  if (!/^[\d\s+\-*/%()<>=!&|^~?:]*$/.test(e) || !e.trim()) return 0;
  e = e.replace(/(\d+)\s*\/\s*(\d+)/g, 'Math.trunc($1/$2)');
  try { const v = Function('"use strict";return (' + e + ');')(); return typeof v === 'boolean' ? +v : Math.trunc(Number(v) || 0); } catch (x) { return 0; }
};
// $( … ): se ejecuta en una copia del entorno (subshell) y se quitan los saltos de línea finales
S.subst = function (text, keepNL) {
  const P0 = this.F(); this._fs.push(Object.assign({}, P0, { vars: Object.assign({}, P0.vars), exp: Object.assign({}, P0.exp), args: P0.args.slice(), sub: true }));
  const X0 = this._X, L0 = this._line, LP0 = this._loop; this._loop = 0; this._notty = (this._notty || 0) + 1; const Y = new Ctx(null, false);
  try { const g = this.runItems(parseAll(lex(text)), Y); let r = g.next(); while (!r.done) r = g.next(null); P0.q = r.value; }
  catch (e) { if (e instanceof SynErr) Y.err('bash: ' + synMsg(e.tok) + '\n'); else if (e instanceof ExitSig) P0.q = e.code; else if (!(e instanceof Incomplete)) throw e; }
  finally { this._fs.pop(); this._X = X0; this._line = L0; this._loop = LP0; this._notty--; }
  if (X0 && Y.e) X0.err(Y.e);
  return keepNL ? Y.o : Y.o.replace(/\n+$/, '');
};
S.expandStr = function (s) { try { const t = lex('"' + s.replace(/(["\\])/g, '\\$1') + '"'); return t[0] ? this.expandWord(t[0].w, { nosplit: true, noglob: true })[0] || '' : ''; } catch (e) { return s; } };

/* ---------------- expansión de palabras ---------------- */
function braceExpand(s) {
  let depth = 0, start = -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\') { i++; continue; }
    if (s[i] === '{') { if (depth === 0) start = i; depth++; }
    else if (s[i] === '}' && depth > 0) { depth--; if (depth === 0) {
      const inner = s.slice(start + 1, i), pre = s.slice(0, start), post = s.slice(i + 1);
      const parts = []; let d = 0, last = 0;
      for (let j = 0; j < inner.length; j++) { if (inner[j] === '{') d++; else if (inner[j] === '}') d--; else if (inner[j] === ',' && d === 0) { parts.push(inner.slice(last, j)); last = j + 1; } }
      parts.push(inner.slice(last));
      let alts = null;
      if (parts.length > 1) alts = parts;
      else { const m = /^(-?\d+)\.\.(-?\d+)(?:\.\.(-?\d+))?$/.exec(inner); if (m) { alts = []; const a = +m[1], b = +m[2], st0 = Math.abs(+(m[3] || 1)) || 1, st = a <= b ? st0 : -st0; for (let k = a; st > 0 ? k <= b : k >= b; k += st) alts.push(String(k)); }  const ml = /^([A-Za-z])\.\.([A-Za-z])$/.exec(inner); if (!alts && ml) { alts = []; const a = ml[1].charCodeAt(0), b = ml[2].charCodeAt(0), st = a <= b ? 1 : -1; for (let k = a; st > 0 ? k <= b : k >= b; k += st) alts.push(String.fromCharCode(k)); } }
      if (!alts) continue;
      const out = []; alts.forEach(a => braceExpand(pre + a + post).forEach(x => out.push(x))); return out;
    } }
  }
  return [s];
}
S.chars = function (w, o) {
  const ch = [];
  for (const p of w) {
    if (p.c != null) { ch.push({ c: p.c, q: p.q }); continue; }
    if (p.arr != null) { for (const c of '(' + p.arr + ')') ch.push({ c, q: true }); continue; }
    if (p.v != null && p.q && !o.nosplit && /^@:/.test(p.v)) { const a = this.posSlice(p.v.slice(2)); if (!a.length) { ch.push({ gone: true }); continue; } a.forEach((s, i) => { if (i) ch.push({ brk: true }); ch.push({ c: '', q: true }); for (const c of s) ch.push({ c, q: true }); }); continue; }
    const vk = p.v != null && p.q && !o.nosplit && /^!([A-Za-z_]\w*)\[@\]$/.exec(p.v);
    if (vk) { const a = this.arrKeys(vk[1]); if (!a.length) { ch.push({ gone: true }); continue; } a.forEach((s, i) => { if (i) ch.push({ brk: true }); ch.push({ c: '', q: true }); for (const c of s) ch.push({ c, q: true }); }); continue; }
    const va = p.v != null && p.q && !o.nosplit && /^([A-Za-z_]\w*)\[@\](.*)$/s.exec(p.v);
    if ((p.v === '@' || va) && p.q && !o.nosplit) { const a = va ? this.arrList(va[1], va[2]) : this.F().args; if (!a.length) { ch.push({ gone: true }); continue; } a.forEach((s, i) => { if (i) ch.push({ brk: true }); ch.push({ c: '', q: true }); for (const c of s) ch.push({ c, q: true }); }); continue; }
    const val = p.v != null ? this.param(p.v) : p.cs != null ? this.subst(p.cs) : p.ps != null ? '/dev/fd/63' : this.arithS(p.ar);
    if (p.q) { ch.push({ c: '', q: true }); for (const c of val) ch.push({ c, q: true }); }
    else for (const c of val) ch.push({ c, q: false, x: true });
  }
  return ch;
};
S.expandWord = function (w, o) {
  o = o || {};
  const ch = this.chars(w, o); const ifs = this.param('IFS');
  const fields = []; let cur = null;
  const flush = () => { if (cur && (cur.s.length || cur.q)) fields.push(cur); cur = null; };
  for (const k of ch) {
    if (k.gone) continue;
    if (k.brk) { if (!cur) cur = { s: [], q: true }; fields.push(cur); cur = null; continue; }
    if (k.x && !o.nosplit && ifs.includes(k.c)) { flush(); continue; }
    if (!cur) cur = { s: [], q: false };
    if (k.q) cur.q = true;
    if (k.c !== '') cur.s.push(k);
  }
  flush();
  if (o.nosplit && !fields.length) return [''];
  const out = [];
  fields.forEach(f => {
    const pat = f.s.map(k => (k.q || (k.x && k.c === '\\')) && '*?[\\'.includes(k.c) ? '\\' + k.c : k.c).join('');
    const first = f.s[0]; const tilde = first && !first.q && !first.x && first.c === '~';
    const pats = !f.q && !f.s.some(k => k.x) && !o.noglob ? braceExpand(pat) : [pat];
    pats.forEach(pt => {
      if (tilde && (pt === '~' || pt.startsWith('~/'))) pt = this.home() + pt.slice(1);
      else if (tilde) { const m = /^~([\w.-]+)(\/.*)?$/.exec(pt); if (m && this.U[m[1]]) pt = this.U[m[1]].home + (m[2] || ''); }
      if (!o.noglob && /(^|[^\\])[*?[]/.test(pt)) { const g = this.glob(pt); if (g.length) { g.forEach(x => out.push(x)); return; } }
      out.push(pt.replace(/\\(.)/g, '$1'));
    });
  });
  return out;
};
// para [[ ]]: cadena, patrón de comodines y expresión regular (lo entrecomillado es literal)
S.expandRaw = function (w) {
  const ch = this.chars(w, { nosplit: true }).filter(k => !k.gone && !k.brk);
  const reE = c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return { s: ch.map(k => k.c).join(''), gp: ch.map(k => k.q && k.c !== '' && '*?[]!^-\\'.includes(k.c) ? '\\' + k.c : k.c).join(''), rx: ch.map(k => k.q ? reE(k.c) : k.c).join('') };
};

/* ---------------- ejecución ---------------- */
S.runItems = function* (items, X) { let c = 0; for (const it of items) { c = yield* this.runAndOr(it, X); this.F().q = c; } return c; };
S.runList = function* (l, X) { return yield* this.runItems(l.items, X); };
S.runPipeD = function* (p, X) { try { return yield* this.runPipe(p, X); } catch (e) { if (e instanceof Discard) return e.code; throw e; } };
S.runAndOr = function* (n, X) {
  let c = yield* this.runPipeD(n.first, X); this.F().q = c;
  for (const r of n.rest) { if (r.op === '&&' && c !== 0) continue; if (r.op === '||' && c === 0) continue; c = yield* this.runPipeD(r.pipe, X); this.F().q = c; }
  return c;
};
function xq(s) { if (s === '') return "''"; return /^[\w@%+=:,./~-]+$/.test(s) ? s : "'" + s.replace(/'/g, "'\\''") + "'"; }
S.runNode0 = function* (n, X) {
  if (n.type === 'if') { for (const cl of n.clauses) { const c = yield* this.runList(cl.cond, X); if (c === 0) return yield* this.runList(cl.body, X); } return n.els ? yield* this.runList(n.els, X) : 0; }
  if (n.type === 'for') {
    let items; if (n.words) { this._X = X; this._line = n.ln; items = []; n.words.forEach(t => this.expandWord(t.w).forEach(x => items.push(x))); } else items = this.F().args.slice();
    let c = 0, k = 0; this._loop = (this._loop || 0) + 1;
    try { for (const it of items) { if (++k > 5000) break; this.setv(n.name, it); if (this.F().x) X.err('+ for ' + n.name + ' in ' + items.map(xq).join(' ') + '\n'); const r = yield* this.loopBody(n.body, X); c = r.c; if (r.sig === 'break') break; } } finally { this._loop--; } return c;
  }
  if (n.type === 'cfor') {
    this._X = X; this._line = n.ln; let c = 0, k = 0; this._loop = (this._loop || 0) + 1;
    try { if (n.init) this.arithX(n.init);
    for (;;) { if (++k > 5000) { X.err(this.ep() + 'el simulador corta el bucle tras 5000 vueltas\n'); break; } if (n.cond && !this.arithX(n.cond)) break; if (this.F().x) X.err('+ (( ' + (n.cond || '1') + ' ))\n'); const r = yield* this.loopBody(n.body, X); c = r.c; if (r.sig === 'break') break; if (n.step) this.arithX(n.step); }
    } catch (e) { if (e instanceof AErr) { X.err(this.aerrMsg(n.cond || n.init || n.step, e)); return 1; } throw e; } finally { this._loop--; }
    return c;
  }
  if (n.type === 'while') { let c = 0, k = 0; this._loop = (this._loop || 0) + 1;
    try { for (;;) { if (++k > 2000) { X.err(this.ep() + 'el simulador corta el bucle tras 2000 vueltas\n'); break; } const t = yield* this.runList(n.cond, X); if (n.until ? t === 0 : t !== 0) break; const r = yield* this.loopBody(n.body, X); c = r.c; if (r.sig === 'break') break; } } finally { this._loop--; } return c; }
  if (n.type === 'arith') { this._X = X; this._line = n.ln; const ex = this.expandStr(n.expr); if (this.F().x) X.err('+ (( ' + ex.trim() + ' ))\n'); try { return this.arithEval(ex) ? 0 : 1; } catch (e) { if (e instanceof AErr) { X.err(this.aerrMsg(ex, e)); return 1; } throw e; } }
  if (n.type === 'case') { this._X = X; this._line = n.ln; const v = this.expandWord(n.word, { nosplit: true, noglob: true })[0] || '';
    for (const it of n.items) { if (it.pats.some(p => gTest(this.expandRaw(p).gp, v))) return it.body.items.length ? yield* this.runList(it.body, X) : 0; } return 0; }
  if (n.type === 'group') return yield* this.runList(n.body, X);
  return 0;
};
S.runPipe = function* (p, X) {
  const single = p.cmds.length === 1; let stdin = null, code = 0;
  for (let k = 0; k < p.cmds.length; k++) {
    const n = p.cmds[k], last = k === p.cmds.length - 1; let r;
    if (n.type !== 'simple') {
      if (single) { code = yield* this.runNode(n, X); continue; }
      const Y = new Ctx(stdin != null ? stdin : '', false); this.pushSub(); const L0 = this._loop; this._loop = 0;
      if (!last) this._notty = (this._notty || 0) + 1;
      try { code = yield* this.runNode(n, Y); } catch (e) { if (e instanceof ExitSig) code = e.code; else if (e instanceof Discard) code = e.code; else throw e; } finally { this._fs.pop(); this._loop = L0; if (!last) this._notty--; }
      r = { o: Y.o, e: Y.e, c: code };
    } else { if (!last) this._notty = (this._notty || 0) + 1; try { r = yield* this.runSimple(n, k === 0 ? null : (stdin || ''), X, single); } finally { if (!last) this._notty--; } }
    code = r.c;
    if (r.direct) continue;
    if (last) X.put(r); else { X.err(r.e); stdin = r.o || ''; }
  }
  if (p.neg) code = code === 0 ? 1 : 0;
  return code;
};
// VAR=valor orden: la variable solo existe (exportada) mientras dura la orden
S.runSimple = function* (n, stdin, X, single) {
  const f = this.F();
  if (!n.assigns.length || !n.words.length) return yield* this.runSimple0(n, stdin, X, single);
  this._X = X; const saved = n.assigns.map(a => [a.name, HAS(f.vars, a.name), f.vars[a.name], f.exp[a.name]]);
  n.assigns.forEach(a => { f.vars[a.name] = (a.app ? this.param(a.name) : '') + (this.expandWord(a.val, { nosplit: true, noglob: true })[0] || ''); f.exp[a.name] = 1; });
  try { return yield* this.runSimple0(n, stdin, X, single); }
  finally { saved.forEach(([k, had, v, ex]) => { if (had) f.vars[k] = v; else delete f.vars[k]; if (ex) f.exp[k] = ex; else delete f.exp[k]; }); }
};
S.runSimple0 = function* (n, stdin, X, single) {
  this._X = X; this._line = n.ln; const f = this.F();
  const reds = [];
  for (const r of n.reds) {
    if (r.op === '<<') { reds.push({ op: '<', data: r.here.quoted ? r.here.body : this.expandWord(lexHereParts(r.here.body), { nosplit: true, noglob: true })[0] }); continue; }
    if (r.op === '2>&1' || r.op === '>&2') { reds.push({ op: r.op }); continue; }
    if (r.op === '<<<') { reds.push({ op: '<', data: this.expandWord(r.w, { nosplit: true, noglob: true })[0] + '\n' }); continue; }
    if (r.op === '<' && r.w.length === 1 && r.w[0].ps != null) { reds.push({ op: '<', data: this.psData(r.w[0].ps) }); continue; }
    const fs = this.expandWord(r.w); if (fs.length !== 1) return er(this.ep() + (r.w.map(p => p.c || '$').join('')) + ': redirección ambigua\n');
    reds.push({ op: r.op, file: fs[0] });
  }
  if (!n.words.length) {
    n.assigns.forEach(a => this.assignOne(a, X));
    for (const r of reds) if (r.file != null && r.op !== '<') { const w = this.openW(r.file, /^(>>|2>>)$/.test(r.op)); if (w.err) return er(this.ep() + r.file + ': ' + w.err + '\n'); }
    return ok();
  }
  if (n.words[0].lit === '[[') { const r = this.dbl(n.words); if (f.x && r.tr) X.err('+ ' + r.tr + '\n'); return r; }
  const words = []; n.words.forEach(t => this.expandWord(t.w).forEach(x => words.push(x)));
  if (!words.length) return ok();
  if (f.x) X.err('+ ' + words.map(xq).join(' ') + '\n');
  // entrada
  let inData = stdin;
  for (const r of reds) {
    if (r.op === '<' && r.data != null) { inData = r.data; continue; }
    if (r.op === '<' || r.op === '<>') { const fr = this.resolve(this.abs(r.file)); if (fr.err) return er(this.ep() + r.file + ': ' + (EMSG[fr.err] || fr.err) + '\n'); if (!this.can(fr.node, 'r')) return er(this.ep() + r.file + ': Permiso denegado\n'); inData = fr.node.data; }
  }
  // salida: como en el simulador original, los ficheros se abren (y se vacían) antes de ejecutar
  const outReds = reds.filter(r => r.op !== '<' && r.op !== '<>');
  let outF = null, errF = null, both = false, toErr = false;
  for (const r of outReds) {
    if (r.op === '2>&1') { both = true; continue; }
    if (r.op === '>&2') { toErr = true; continue; }
    const app = /^(>>|2>>)$/.test(r.op), isErr = r.op[0] === '2', isBoth = r.op === '&>' || r.op === '>&';
    const fn = this.openW(r.file, app); if (fn.err) return er(this.ep() + r.file + ': ' + fn.err + '\n');
    const tgt = { node: fn.node, app }; if (isBoth) { outF = tgt; both = true; } else if (isErr) errF = tgt; else outF = tgt;
  }
  const cmd = words[0], args = words.slice(1);
  let res = null;
  if (cmd === 'read') res = yield* this.biRead(args, X, inData);
  else if (cmd === 'exit' && (!f.top || f.sub)) { const v = args[0] != null ? parseInt(args[0], 10) : f.q; throw new ExitSig(isNaN(v) ? 2 : v & 255); }
  else if (cmd === 'unset') { args.filter(a => !/^-/.test(a)).forEach(a => { delete f.vars[a]; delete f.exp[a]; if (f.arrs) delete f.arrs[a]; }); res = ok(); }
  else if (cmd === 'export' || cmd === 'local' || cmd === 'declare' || cmd === 'readonly') { args.filter(a => !/^-/.test(a)).forEach(a => { const m = /^([A-Za-z_]\w*)=([\s\S]*)$/.exec(a); if (m) f.vars[m[1]] = m[2]; if (cmd === 'export') f.exp[m ? m[1] : a] = 1; }); res = ok(); }
  else if (cmd === 'shift') { const k = args[0] ? parseInt(args[0], 10) : 1; if (k > f.args.length) res = { o: '', e: '', c: 1 }; else { f.args.splice(0, k); res = ok(); } }
  else if (cmd === 'set') { let i = 0; for (; i < args.length; i++) { const a = args[i]; if (a === '--') { f.args = args.slice(i + 1); break; } if (/^[-+][xvne]+$/.test(a)) { const on = a[0] === '-'; if (a.includes('x')) f.x = on; if (a.includes('v')) f.v = on; continue; } f.args = args.slice(i); break; } res = ok(); }
  else if (cmd === 'source' || cmd === '.') res = yield* this.biSource(args, X);
  else if (cmd === ':') res = ok();
  else if (cmd === 'let') { if (!args.length) res = er(this.ep() + 'let: se esperaba una expresión\n'); else { let v = 0n; res = null; for (const a of args) { try { v = this.arithEval(a); } catch (e) { if (!(e instanceof AErr)) throw e; res = er(this.aerrMsg(a, e, 'let: ')); break; } } if (!res) res = { o: '', e: '', c: v ? 0 : 1 }; } }
  else if (cmd === 'break' || cmd === 'continue') { const k = args[0] != null ? parseInt(args[0], 10) : 1; if (args[0] != null && !(k >= 1)) res = er(this.ep() + cmd + ': ' + args[0] + ': el contador de bucle está fuera de rango\n'); else if (!(this._loop > 0)) res = ok(); else throw new LoopSig(cmd, Math.min(k, this._loop)); }
  // un guion lanzado sin redirecciones de salida: su salida va en vivo y puede pedir datos con read
  else if (single && !outReds.length) { const plan = this.scriptPlan(words); if (plan && plan.err) res = plan.err; else if (plan) { const c = yield* this.runScript(plan, X, inData); return { c, direct: true }; } }
  if (!res) {
    if (outReds.length) this._notty = (this._notty || 0) + 1; try { res = this.exec(words, inData); } finally { if (outReds.length) this._notty--; }
    // dentro de un guion bash escribe su propio mensaje (el del guion): «./s.sh: línea 3: mundo: no se encontró la orden»
    if (res.c === 127 && !f.top && res.e && !/^bash: /.test(res.e)) res = Object.assign({}, res, { e: f.dash ? this.ep() + cmd + ': not found\n' : this.ep() + res.e.replace(/: orden no encontrada\n$/, ': no se encontró la orden\n'), mix: null });
  }
  if (res.clear) this.clearReq = true;
  if (!outReds.length) return res;
  let o = res.o || '', e = res.e || '';
  if (toErr) { e += o; o = ''; }
  if (both && !errF) { if (outF) { outF.node.data = (outF.app ? outF.node.data : '') + e + o; o = ''; e = ''; outF = null; } else { o = e + o; e = ''; } }
  if (errF && e) { errF.node.data += e; e = ''; }
  if (outF && o) { outF.node.data = (outF.app ? outF.node.data : '') + o; o = ''; }
  return { o, e, c: res.c };
};
S.biRead = function* (args, X, stdin) {
  let prompt = null, raw = false, arr = null; const names = [];
  for (let i = 0; i < args.length; i++) { const a = args[i]; if (a === '-p') { prompt = args[++i] || ''; continue; } if (/^-[rsa]+$/.test(a)) { if (a.includes('r')) raw = true; if (a.includes('a')) arr = args[++i] || 'REPLY'; continue; } if (a === '-n' || a === '-t') { i++; continue; } names.push(a); }
  if (!names.length && !arr) names.push('REPLY');
  if (prompt != null) X.err(prompt);
  let line;
  let part = false;
  if (stdin != null) { line = stdin.length ? stdin.split('\n')[0] : null; part = stdin.length > 0 && stdin.indexOf('\n') < 0; }
  else if (X.inp) { line = X.line(); part = line != null && !!X.inp.nonl; }
  else if (X.inter) { line = yield { need: 'read' }; if (line == null) line = ''; }
  else line = null;
  if (line == null) { names.forEach(n => this.setv(n, '')); if (arr) this.arrSet(arr, []); return { o: '', e: '', c: 1 }; }
  if (!raw) line = line.replace(/\\(.)/g, '$1');
  // reparte la línea según IFS (por defecto espacio, tabulador y salto de línea): con IFS=. separa una IP
  const ifs = this.param('IFS'), isW = c => ifs.includes(c) && ' \t\n'.includes(c), isD = c => ifs.includes(c);
  let s = line, b = 0; while (b < s.length && isW(s[b])) b++; s = s.slice(b);
  if (arr) { const fl = []; while (s.length) { let k = 0; while (k < s.length && !isD(s[k])) k++; fl.push(s.slice(0, k)); let j = k; while (j < s.length && isW(s[j])) j++; if (j < s.length && isD(s[j]) && !isW(s[j])) { j++; while (j < s.length && isW(s[j])) j++; } s = s.slice(j); } this.arrSet(arr, fl); return part ? { o: '', e: '', c: 1 } : ok(); }
  names.forEach((n, i) => {
    if (i === names.length - 1) { let e = s.length; while (e > 0 && isW(s[e - 1])) e--; this.setv(n, s.slice(0, e)); return; }
    let k = 0; while (k < s.length && !isD(s[k])) k++; this.setv(n, s.slice(0, k));
    let j = k; while (j < s.length && isW(s[j])) j++; if (j < s.length && isD(s[j]) && !isW(s[j])) { j++; while (j < s.length && isW(s[j])) j++; }
    s = s.slice(j);
  });
  return part ? { o: '', e: '', c: 1 } : ok();
};
S.biSource = function* (args, X) {
  if (!args[0]) return er(this.ep() + 'source: se requiere un argumento de nombre de fichero\n', 2);
  const p = this.abs(args[0]); const r = this.resolve(p); if (r.err) return er(this.ep() + args[0] + ': No existe el archivo o el directorio\n');
  if (p === this.home() + '/.profile' || p === this.home() + '/.bashrc') { this._login = this._login || {}; delete this._login[this.user]; this.loginBins(); return ok(); }
  let c = 0; try { c = yield* this.runItems(parseAll(lex(r.node.data || '')), X); } catch (e) { if (e instanceof SynErr) return er(this.ep() + synMsg(e.tok) + '\n', 2); if (e instanceof Incomplete) return er(this.ep() + 'error sintáctico: no se esperaba el final del fichero\n', 2); throw e; }
  return { o: '', e: '', c };
};

/* ---------------- guiones ---------------- */
// solo los directorios personales del PATH (~/bin, ~/.local/bin) y /usr/local/bin pueden tener guiones del alumno
S.findInPath = function (cmd) {
  const dirs = this.param('PATH').split(':').filter(Boolean);
  for (const d of dirs) { if (!/^\/home\/|^\/root/.test(d) && d !== '/usr/local/bin') continue; const p = d.replace(/\/$/, '') + '/' + cmd; const r = this.resolve(p); if (!r.err && r.node.t === 'f' && this.can(r.node, 'x')) return p; }
  return null;
};
const NOFILE = ['cd', 'umask', 'exit', 'type', 'history', 'export', 'unset', 'logout', 'help', 'source', 'set', 'read', 'shift', 'clear'];
S.whichAll = function (n) {
  const out = []; const p = n.includes('/') ? null : this.findInPath(n); if (p) out.push(p);
  const pk = Object.values(this.pkgs).find(x => x.cmds.includes(n));
  const sys = (C[n] && !NOFILE.includes(n)) || (pk && pk.st[1] === 'i');
  if (sys) { const dir = pk && (pk.files || []).find(f => /\/(s?bin|games)\//.test(f)); const base = dir ? dir.slice(0, dir.lastIndexOf('/')) : '/usr/bin'; out.push(base + '/' + n); if (base === '/usr/bin') out.push('/bin/' + n); }
  if (n === 'clear') out.push('/usr/bin/clear', '/bin/clear');
  return out;
};
// decide si words es la ejecución de un guion: {src,args,argv0,opt} · {err} · null
S.scriptPlan = function (words) {
  const w0 = words[0];
  if (w0 === 'bash' || w0 === 'sh') {
    const opt = { dash: w0 === 'sh' }; let i = 1;
    for (; i < words.length && /^[-+][xvne]+$/.test(words[i]); i++) { const a = words[i]; if (a.includes('x')) opt.x = true; if (a.includes('v')) opt.v = true; if (a.includes('n')) opt.n = true; }
    if (words[i] === '-c') return { src: words[i + 1] || '', args: words.slice(i + 3), argv0: words[i + 2] || w0, opt };
    const file = words[i]; if (file == null) return null;
    const r = this.resolve(this.abs(file));
    if (r.err) return { err: er(opt.dash ? 'sh: 0: cannot open ' + file + ': No such file\n' : 'bash: ' + file + ': ' + EMSG[r.err] + '\n', 127) };
    if (r.node.t === 'd') return { err: er('bash: ' + file + ': es un directorio\n', 126) };
    if (!this.can(r.node, 'r')) return { err: er((opt.dash ? 'sh: 0: cannot open ' + file : 'bash: ' + file) + ': Permiso denegado\n', 126) };
    if (/^\x7f/.test(r.node.data || '')) return { err: er('bash: ' + file + ': no se puede ejecutar el fichero binario\n', 126) };
    return { src: r.node.data || '', args: words.slice(i + 1), argv0: file, opt };
  }
  let path = null;
  if (w0.includes('/')) path = w0; else if (!C[w0] && !Object.values(this.pkgs).some(p => p.cmds.includes(w0))) path = this.findInPath(w0);
  if (!path) return null;
  const r = this.resolve(this.abs(path)); if (r.err || r.node.t !== 'f' || !this.can(r.node, 'x')) return null;
  const d = r.node.data || '', nm = path.split('/').pop();
  if (nm === 'cambia' || /^\x7f/.test(d)) return null;
  const opt = {}; const m = /^#!\s*(\S+)(?:[ \t]+(\S+))?/.exec(d);
  if (m) { const ip = m[1], arg = m[2];
    if (/^(\/usr)?\/bin\/bash$/.test(ip) || (/\/env$/.test(ip) && arg === 'bash')) { /* bash */ }
    else if (/^(\/usr)?\/bin\/(sh|dash)$/.test(ip) || (/\/env$/.test(ip) && arg === 'sh')) opt.dash = true;
    else { const ir = this.resolve(ip); return { err: er('bash: ' + w0 + ': ' + ip + ': intérprete erróneo: ' + (ir.err ? 'No existe el archivo o el directorio' : 'Permiso denegado') + '\n', 126) }; }
    if (arg && /^-[xv]+$/.test(arg)) { if (arg.includes('x')) opt.x = true; if (arg.includes('v')) opt.v = true; }
  }
  return { src: d, args: words.slice(1), argv0: w0.includes('/') ? w0 : path, opt };
};
S.runScript = function* (plan, X, stdin) {
  const parent = this.F(), opt = plan.opt || {};
  const vars = {}; Object.keys(parent.exp || {}).forEach(k => { if (HAS(parent.vars, k)) vars[k] = parent.vars[k]; });
  const fr = { vars, exp: Object.assign({}, parent.exp), args: plan.args.slice(), argv0: plan.argv0, pid: this.nextPid(), q: 0, top: false, x: !!opt.x, v: !!opt.v, dash: !!opt.dash };
  const Y = stdin != null ? Object.assign(Object.create(Ctx.prototype), X, { inp: { d: String(stdin), p: 0 } }) : X;
  this._fs.push(fr); const L0 = this._line, LP0 = this._loop; this._loop = 0;
  const src = plan.src.replace(/\r/g, ''); const ls = src.split('\n'); if (ls[ls.length - 1] === '') ls.pop();
  let shown = 0; const showTo = k => { if (!fr.v) return; while (shown < k && shown < ls.length) { Y.err(ls[shown] + '\n'); shown++; } };
  const eof = () => { showTo(ls.length); Y.err(fr.argv0 + ': línea ' + (ls.length + 1) + ': error sintáctico: no se esperaba el final del fichero\n'); return 2; };
  let code = 0;
  try {
    let toks; try { toks = lex(src); } catch (e) { if (e instanceof Incomplete) return eof(); if (e instanceof SynErr) { Y.err(fr.argv0 + ': línea ' + e.ln + ': ' + synMsg(e.tok) + '\n'); return 2; } throw e; }
    const p = new Parser(toks);
    for (;;) {
      let it;
      try { it = p.item(); }
      catch (e) {
        if (e instanceof Incomplete) { code = eof(); break; }
        if (e instanceof SynErr) { showTo(e.ln); Y.err(fr.dash ? fr.argv0 + ': ' + e.ln + ': Syntax error: "' + e.tok + '" unexpected\n' : fr.argv0 + ': línea ' + e.ln + ': ' + synMsg(e.tok) + '\n' + fr.argv0 + ': línea ' + e.ln + ': «' + (ls[e.ln - 1] || '').trim() + '»\n'); code = 2; break; }
        throw e;
      }
      if (!it) { showTo(ls.length); break; }
      showTo(it.endLn);
      if (opt.n) continue;
      code = yield* this.runAndOr(it, Y); fr.q = code;
    }
  } catch (e) { if (e instanceof ExitSig) code = e.code; else throw e; }
  finally { this._fs.pop(); this._line = L0; this._loop = LP0; if (Y !== X) { X.o = Y.o; X.e = Y.e; X.mix = Y.mix; } }
  return code;
};
S.drainScript = function (plan, stdin) {
  this.F(); const X = new Ctx(stdin, false); const g = this.runScript(plan, X, null); let r = g.next(); while (!r.done) r = g.next(null);
  return { o: X.o, e: X.e, mix: X.mix, c: r.value };
};
const runFile0 = S.runFile;
S.runFile = function (path, args, stdin) {
  const plan = this.scriptPlan([path].concat(args || []));
  if (plan && plan.err) return plan.err;
  if (plan) return this.drainScript(plan, stdin);
  return runFile0.call(this, path, args);
};
S.script = function (data) { if (/^\x7f/.test(data || '')) return ok(); return this.drainScript({ src: data || '', args: [], argv0: 'bash', opt: {} }, null); };
const exec0 = S.exec;
S.exec = function (words, stdin) {
  const cmd = words[0];
  if (cmd !== 'sudo' && cmd.includes('/') && !this.cmds[cmd]) return this.runFile(cmd, words.slice(1), stdin);
  if (cmd !== 'sudo' && !this.cmds[cmd] && !Object.values(this.pkgs).some(p => p.cmds.includes(cmd)) && this.findInPath(cmd)) { const plan = this.scriptPlan(words); if (plan && plan.err) return plan.err; if (plan) return this.drainScript(plan, stdin); }
  return exec0.call(this, words, stdin);
};
C.bash = function (a, stdin) { const plan = this.scriptPlan(['bash'].concat(a)); if (!plan) return ok('(el simulador no abre un bash dentro de otro: pásale un guion, por ejemplo bash -x guion.sh)\n'); if (plan.err) return plan.err; return this.drainScript(plan, stdin); };
C.sh = function (a, stdin) { const plan = this.scriptPlan(['sh'].concat(a)); if (!plan) return ok('(sh interactivo no disponible en el simulador)\n'); if (plan.err) return plan.err; return this.drainScript(plan, stdin); };

/* ---------------- línea de órdenes interactiva ---------------- */
// devuelve el texto a mostrar; this.pending indica que falta cerrar algo (prompt «> ») y this.inputReq que un read espera una línea
S.run = function (line) {
  line = String(line);
  if (this._wait) { const g = this._wait, X = this._waitX; this._wait = null; this.inputReq = false; return this._drive(g, line, X); }
  line = line.replace(/\s+$/, '');
  if (!this._login) this.relogin();
  if (!line.trim() && this.pending == null) return '';
  this.hist.push(line); this.cmdLog.push(line); this.clearReq = false;
  const src = this.pending != null ? this.pending + '\n' + line : line;
  let items;
  try { items = parseAll(lex(src)); }
  catch (e) {
    if (e instanceof Incomplete) { this.pending = src; this.lastOut = ''; return ''; }
    this.pending = null;
    if (e instanceof SynErr) { const m = 'bash: ' + synMsg(e.tok); this.lastOut = m + '\n'; this.lastCode = 2; this.F().q = 2; return m; }
    return 'bash: error de sintaxis';
  }
  this.pending = null; this.F();
  const X = new Ctx(null, true);
  return this._drive(this.runItems(items, X), undefined, X);
};
S._drive = function (g, val, X) {
  let r;
  try { r = g.next(val); }
  catch (e) { if (e instanceof ExitSig) r = { done: true, value: e.code }; else { X.err('bash: error interno del simulador (' + e.message + ')\n'); r = { done: true, value: 1 }; } }
  while (this._fs && this._fs.length > 1 && r.done) this._fs.pop();
  const text = X.mix.slice(X.shown || 0); X.shown = X.mix.length;
  if (!r.done) { this._wait = g; this._waitX = X; this.inputReq = true; this.lastOut = X.mix; return text.replace(/\n$/, ''); }
  this.inputReq = false; this._wait = null; this.lastOut = X.mix; this.lastCode = r.value; this.F().q = r.value;
  return text.replace(/\n$/, '');
};
S.cancel = function () { const had = this.pending != null || !!this._wait; this.pending = null; if (this._wait) { try { this._wait.return(); } catch (e) { /* nada */ } } this._wait = null; this.inputReq = false; if (this._fs) this._fs.length = 1; return had; };
const setup0 = S.setup;
S.setup = function (s) { setup0.call(this, s); if (s && s.sizes) s.sizes.forEach(([p, b]) => { const r = this._as(0, () => this.resolve(this.abs(p))); if (r.node) r.node.fsize = b; }); this.relogin(); };

/* ---------------- órdenes internas ---------------- */
C.exit = (function (exit0) { return function (a) { if (this.userStack.length) return exit0.call(this, a); this.relogin(); return ok('exit\n(simulador: la sesión principal no se cierra, pero se vuelve a leer ~/.profile como al entrar de nuevo)\n'); }; })(C.exit);
C.logout = C.exit;
C.type = function (a) {
  let all = false, t = false; const names = []; a.forEach(x => { if (/^-[at]+$/.test(x)) { if (x.includes('a')) all = true; if (x.includes('t')) t = true; } else names.push(x); });
  let o = '', e = '', code = 0;
  names.forEach(n => {
    const L = [], T = [];
    if (KW.includes(n)) { L.push(n + ' es una palabra clave del intérprete de órdenes'); T.push('keyword'); }
    if (BI.includes(n)) { L.push(n + ' es una orden interna del intérprete de órdenes'); T.push('builtin'); }
    this.whichAll(n).forEach(p => { L.push(n + (all ? ' is ' : ' es ') + p); T.push('file'); });
    if (!L.length) { if (!t) e += this.ep() + 'type: ' + n + ': no encontrado\n'; code = 1; return; }
    o += (t ? (all ? T : T.slice(0, 1)) : (all ? L : L.slice(0, 1))).join('\n') + '\n';
  });
  return { o, e, c: code };
};
C.which = function (a) { let code = 0; const o = a.filter(n => !/^-/.test(n)).map(n => { const p = this.whichAll(n)[0]; if (!p) code = 1; return p; }).filter(Boolean); return { o: o.length ? o.join('\n') + '\n' : '', e: '', c: code }; };
C.true = function () { return ok(); }; C.false = function () { return { o: '', e: '', c: 1 }; };
C.sleep = function (a) { if (!a.length) return er('sleep: falta un operando\n'); if (!a.every(x => /^\d+(\.\d+)?[smhd]?$/.test(x))) return er('sleep: intervalo de tiempo «' + a[0] + '» no válido\n'); return ok(); };
const ECHOE = { n: '\n', t: '\t', r: '\r', a: '', v: '\v', '\\': '\\', b: '\b', e: '\x1b', f: '\f' };
const unesc = s => s.replace(/\\([ntrav\\bef]|0[0-7]{0,3})/g, (m, c) => ECHOE[c] != null ? ECHOE[c] : c[0] === '0' ? String.fromCharCode(parseInt(c, 8) || 0) : m);
C.echo = function (a) {
  let n = false, e = false;
  if (this.F().dash) { if (a[0] === '-n') { n = true; a = a.slice(1); } return ok(unesc(a.join(' ')) + (n ? '' : '\n')); }
  while (a[0] && /^-[neE]+$/.test(a[0])) { if (a[0].includes('n')) n = true; if (a[0].includes('e')) e = true; if (a[0].includes('E')) e = false; a = a.slice(1); }
  let s = a.join(' ');
  if (e) { const k = s.indexOf('\\c'); if (k >= 0) { s = s.slice(0, k); n = true; } s = unesc(s); }
  return ok(s + (n ? '' : '\n'));
};
C.printf = function (a) {
  if (!a.length) return er('printf: uso: printf formato [argumentos]\n', 2);
  const fmt = unesc(a[0]); let args = a.slice(1), o = '';
  const once = () => { let used = 0; const s = fmt.replace(/%(-?\d*)([sdb%])/g, (m, w, c) => { if (c === '%') return '%'; const v = args[used++]; let x = v == null ? (c === 'd' ? '0' : '') : c === 'd' ? String(parseInt(v, 10) || 0) : c === 'b' ? unesc(v) : v; if (w) { const k = Math.abs(+w); x = +w < 0 ? x.padEnd(k) : x.padStart(k); } return x; }); args = args.slice(used); return { s, used }; };
  let r = once(); o += r.s; let guard = 0; while (args.length && r.used && guard++ < 200) { r = once(); o += r.s; }
  return ok(o);
};

/* ---------------- test, [ ] y [[ ]] ---------------- */
const UN = new Set(['-e', '-f', '-d', '-r', '-w', '-x', '-s', '-h', '-L', '-O', '-G', '-b', '-c', '-p', '-S', '-u', '-g', '-k', '-z', '-n', '-a']);
const BINOP = new Set(['=', '==', '!=', '<', '>', '-eq', '-ne', '-gt', '-ge', '-lt', '-le', '-nt', '-ot', '-ef']);
function TErr(m) { this.m = m; }
S.ftest = function (op, file) {
  const p = this.abs(file);
  if (op === '-h' || op === '-L') { const r = this.resolve(p, false); return !r.err && r.node.t === 'l'; }
  const r = this.resolve(p); if (r.err) return false; const n = r.node;
  switch (op) {
    case '-e': case '-a': return true; case '-f': return n.t === 'f'; case '-d': return n.t === 'd'; case '-b': return n.t === 'b'; case '-c': return n.t === 'c'; case '-p': return n.t === 'p'; case '-S': return n.t === 's';
    case '-r': return this.can(n, 'r'); case '-w': return this.can(n, 'w'); case '-x': return this.can(n, 'x');
    case '-s': return this.size(n) > 0; case '-O': return n.uid === this.U[this.user].uid; case '-G': return n.gid === this.curGid();
    case '-u': return !!(n.mode & 0o4000); case '-g': return !!(n.mode & 0o2000); case '-k': return !!(n.mode & 0o1000);
  }
  return false;
};
// orden alfabético: según el idioma (es_ES: «abeja» < «Zorro»), o por código ASCII con LC_ALL=C («Zorro» < «abeja»)
S.cmpStr = function (a, b) { const f = this.F(), c0 = (f.vars.LC_ALL || f.vars.LC_COLLATE || '') === 'C'; return c0 ? (a < b ? -1 : a > b ? 1 : 0) : a.localeCompare(b, 'es'); };
S.binTest = function (l, op, r, intOf) {
  switch (op) {
    case '=': case '==': return l === r; case '!=': return l !== r;
    case '<': return this.cmpStr(l, r) < 0; case '>': return this.cmpStr(l, r) > 0;
    case '-nt': case '-ot': { const a = this.resolve(this.abs(l)), b = this.resolve(this.abs(r)); if (op === '-nt') { if (a.err) return false; if (b.err) return true; return a.node.mtime > b.node.mtime; } if (b.err) return false; if (a.err) return true; return a.node.mtime < b.node.mtime; }
    case '-ef': { const a = this.resolve(this.abs(l)), b = this.resolve(this.abs(r)); return !a.err && !b.err && a.node === b.node; }
  }
  const x = intOf(l), y = intOf(r);
  return { '-eq': x === y, '-ne': x !== y, '-gt': x > y, '-ge': x >= y, '-lt': x < y, '-le': x <= y }[op];
};
function testEval(args, name) {
  const sh = this;
  const intOf = v => { if (!/^\s*[-+]?\d+\s*$/.test(v)) throw new TErr(v + ': se esperaba una expresión entera'); return parseInt(v, 10); };
  const un = (op, v) => op === '-z' ? v.length === 0 : op === '-n' ? v.length > 0 : sh.ftest(op, v);
  const n = args.length;
  const two = a => { if (a[0] === '!') return a[1] === ''; if (UN.has(a[0])) return un(a[0], a[1]); throw new TErr(a[0] + ': se esperaba un operador unario'); };
  const three = a => { if (BINOP.has(a[1])) return sh.binTest(a[0], a[1], a[2], intOf); if (a[1] === '-a') return a[0] !== '' && a[2] !== ''; if (a[1] === '-o') return a[0] !== '' || a[2] !== ''; if (a[0] === '!') return !two(a.slice(1)); if (a[0] === '(' && a[2] === ')') return a[1] !== ''; throw new TErr(a[1] + ': se esperaba un operador binario'); };
  let i = 0;
  const prim = () => {
    const a = args[i]; if (a === undefined) throw new TErr('se esperaba un argumento');
    if (a === '!') { i++; return !prim(); }
    if (a === '(') { i++; const v = orE(); if (args[i] !== ')') throw new TErr('se esperaba «)»'); i++; return v; }
    if (i + 2 < n && BINOP.has(args[i + 1])) { i += 3; return sh.binTest(a, args[i - 2], args[i - 1], intOf); }
    if (UN.has(a) && i + 1 < n) { i += 2; return un(a, args[i - 1]); }
    i++; return a.length > 0;
  };
  const andE = () => { let v = prim(); while (args[i] === '-a') { i++; const w = prim(); v = v && w; } return v; };
  const orE = () => { let v = andE(); while (args[i] === '-o') { i++; const w = andE(); v = v || w; } return v; };
  try {
    let v;
    if (n === 0) v = false; else if (n === 1) v = args[0].length > 0; else if (n === 2) v = two(args); else if (n === 3) v = three(args);
    else if (n === 4 && args[0] === '!') v = !three(args.slice(1));
    else { v = orE(); if (i < n) throw new TErr('demasiados argumentos'); }
    return { o: '', e: '', c: v ? 0 : 1 };
  } catch (e) { if (e instanceof TErr) return er(sh.ep() + name + ': ' + e.m + '\n', 2); throw e; }
}
C.test = function (a) { return testEval.call(this, a, 'test'); };
C['['] = function (a) { if (a[a.length - 1] !== ']') return er(this.ep() + "[: falta un `]'\n", 2); return testEval.call(this, a.slice(0, -1), '['); };
// [[ … ]]: sin división en palabras ni comodines; == compara con patrón, =~ con expresión regular
S.dbl = function (toks) {
  const f = this.F();
  if (f.dash) return er(this.ep() + '[[: not found\n', 127);
  if (!toks.length || toks[toks.length - 1].lit !== ']]') return er(this.ep() + 'se esperaba «]]»\n', 2);
  const T = toks.slice(1, -1).map(t => t.dop ? { op: t.lit } : (t.lit != null && ['!', '(', ')'].includes(t.lit)) ? { op: t.lit } : Object.assign({ word: true, lit: t.lit }, this.expandRaw(t.w)));
  let i = 0; const sh = this;
  const intOf = v => sh.arith(v);
  const globRx = gp => { let r = '^'; for (let k = 0; k < gp.length; k++) { const c = gp[k]; if (c === '\\') { r += (gp[k + 1] || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); k++; } else if (c === '*') r += '[\\s\\S]*'; else if (c === '?') r += '[\\s\\S]'; else if (c === '[') { const j = gp.indexOf(']', k + 2); if (j < 0) { r += '\\['; continue; } let b = gp.slice(k + 1, j); if (b[0] === '!') b = '^' + b.slice(1); r += '[' + b + ']'; k = j; } else r += c.replace(/[.+^${}()|\\]/g, '\\$&'); } return new RegExp(r + '$'); };
  const posix = s => s.replace(/\[:digit:\]/g, '0-9').replace(/\[:alpha:\]/g, 'A-Za-zÀ-ÿ').replace(/\[:alnum:\]/g, '0-9A-Za-zÀ-ÿ').replace(/\[:upper:\]/g, 'A-Z').replace(/\[:lower:\]/g, 'a-z').replace(/\[:space:\]/g, '\\s').replace(/\[:punct:\]/g, '!-\\/:-@\\[-`{-~');
  const isBin = t => t && ((t.word && (BINOP.has(t.lit) || t.lit === '=~')) || t.op === '<' || t.op === '>');
  const prim = () => {
    const a = T[i]; if (!a) throw new TErr('se esperaba un argumento');
    if (a.op === '!') { i++; return !prim(); }
    if (a.op === '(') { i++; const v = orE(); if (!T[i] || T[i].op !== ')') throw new TErr('se esperaba «)»'); i++; return v; }
    if (a.op) throw new TErr('elemento inesperado «' + a.op + '»');
    const b = T[i + 1];
    if (a.word && UN.has(a.lit) && b && b.word && !isBin(T[i + 2])) { i += 2; const v = b.s; return a.lit === '-z' ? !v.length : a.lit === '-n' ? v.length > 0 : sh.ftest(a.lit, v); }
    if (isBin(b)) {
      const r = T[i + 2]; if (!r || !r.word) throw new TErr('se esperaba un argumento'); i += 3; const op = b.op || b.lit;
      if (op === '==' || op === '=') return globRx(r.gp).test(a.s);
      if (op === '!=') return !globRx(r.gp).test(a.s);
      if (op === '=~') { let re; try { re = new RegExp(posix(r.rx)); } catch (x) { return false; } return re.test(a.s); }
      return sh.binTest(a.s, op, r.s, intOf);
    }
    i++; return a.s.length > 0;
  };
  const andE = () => { let v = prim(); while (T[i] && T[i].op === '&&') { i++; const w = prim(); v = v && w; } return v; };
  const orE = () => { let v = andE(); while (T[i] && T[i].op === '||') { i++; const w = andE(); v = v || w; } return v; };
  const tr = '[[ ' + T.map(t => t.op || t.s).join(' ') + ' ]]';
  try { const v = orE(); if (i < T.length) throw new TErr('elemento inesperado'); return { o: '', e: '', c: v ? 0 : 1, tr }; }
  catch (e) { if (e instanceof TErr) return Object.assign(er(this.ep() + 'error sintáctico en la expresión condicional: ' + e.m + '\n', 2), { tr }); throw e; }
};

/* ---------------- nano: la terminal abre su editor integrado ---------------- */
C.nano = function (a) {
  const f = a.filter(x => !/^[-+]/.test(x))[0]; if (!f) return er('nano: en el simulador indica el fichero: nano nombre\n');
  const p = this.abs(f); const r = this.resolve(p);
  if (!r.err && r.node.t === 'd') return er('nano: «' + f + '» es un directorio\n');
  if (!r.err && !this.can(r.node, 'r')) return er('nano: [ Error al leer ' + f + ': Permiso denegado ]\n');
  if (r.err && r.err !== 'ENOENT') return er('nano: ' + f + ': ' + (EMSG[r.err] || r.err) + '\n');
  this.editReq = { path: p, name: f, data: r.err ? '' : (r.node.data || ''), isNew: !!r.err };
  return ok();
};
C['gnome-text-editor'] = C.nano; C.gedit = C.nano;
S.saveFile = function (path, data) { const w = this.openW(path, false); if (w.err) return w.err; w.node.data = data; w.node.mtime = Shell.tick ? Shell.tick() : new Date(); return null; };

/* ---------------- órdenes de texto de los ejercicios de P07/P08 ---------------- */
const rd = (sh, rest, stdin, name) => sh.readIn(rest, stdin, name);
C.cut = function (args, stdin) {
  let d = '\t', fl = null, cl = null, s = false; const rest = [];
  for (let i = 0; i < args.length; i++) { const a = args[i];
    if (a === '-d') { d = args[++i]; continue; } if (/^-d./.test(a)) { d = a.slice(2); continue; } if (/^--delimiter=/.test(a)) { d = a.slice(12); continue; }
    if (a === '-f') { fl = args[++i]; continue; } if (/^-f./.test(a)) { fl = a.slice(2); continue; }
    if (a === '-c' || a === '-b') { cl = args[++i]; continue; } if (/^-[cb]./.test(a)) { cl = a.slice(2); continue; }
    if (a === '-s' || a === '--only-delimited') { s = true; continue; }
    rest.push(a); }
  if (fl == null && cl == null) return er("cut: se debe especificar una lista de bytes, caracteres o campos\nPruebe 'cut --help' para más información.\n");
  if (d == null || [...d].length !== 1) return er('cut: el delimitador debe ser un único carácter\n');
  const spec = fl != null ? fl : cl;
  if (!/^(\d*-?\d*)(,\d*-?\d*)*$/.test(spec) || /(^|,)0/.test(spec)) return er('cut: los campos y las posiciones se numeran desde 1\n');
  const pick = (n) => { const out = []; spec.split(',').forEach(r => { const m = /^(\d*)(-?)(\d*)$/.exec(r); const a = m[1] ? +m[1] : 1, b = m[2] ? (m[3] ? +m[3] : n) : a; for (let k = a; k <= Math.min(b, n); k++) if (!out.includes(k)) out.push(k); }); return out.sort((x, y) => x - y); };
  const r = rd(this, rest, stdin, 'cut'); if (r.err) return er(r.err);
  const out = [];
  lines(r.data).forEach(l => { if (fl != null) { if (!l.includes(d)) { if (!s) out.push(l); return; } const ps = l.split(d); out.push(pick(ps.length).map(k => ps[k - 1]).join(d)); } else { const cs = [...l]; out.push(pick(cs.length).map(k => cs[k - 1]).join('')); } });
  return ok(out.length ? out.join('\n') + '\n' : '');
};
C.uniq = function (args, stdin) {
  let c = false, d = false, u = false, ic = false; const rest = [];
  args.forEach(a => { if (/^-[cdui]+$/.test(a)) { if (a.includes('c')) c = true; if (a.includes('d')) d = true; if (a.includes('u')) u = true; if (a.includes('i')) ic = true; } else rest.push(a); });
  const r = rd(this, rest.slice(0, 1), stdin, 'uniq'); if (r.err) return er(r.err);
  const g = [];
  lines(r.data).forEach(l => { const k = ic ? l.toLowerCase() : l; if (g.length && g[g.length - 1].k === k) g[g.length - 1].n++; else g.push({ k, l, n: 1 }); });
  const out = g.filter(x => d ? x.n > 1 : u ? x.n === 1 : true).map(x => c ? String(x.n).padStart(7) + ' ' + x.l : x.l);
  const txt = out.length ? out.join('\n') + '\n' : '';
  if (rest[1]) { const w = this.openW(rest[1], false); if (w.err) return er('uniq: ' + rest[1] + ': ' + w.err + '\n'); w.node.data = txt; return ok(); }
  return ok(txt);
};
C.awk = function (args, stdin) {
  let fs = null; const rest = [];
  for (let i = 0; i < args.length; i++) { const a = args[i]; if (a === '-F') { fs = args[++i]; continue; } if (/^-F./.test(a)) { fs = a.slice(2); continue; } if (a === '-v') { i++; continue; } rest.push(a); }
  const prog = rest[0]; if (prog == null) return er("uso: awk [-F sep] 'programa' [fichero ...]\n", 2);
  const m = /^\s*([\s\S]*?)\s*(?:\{\s*([\s\S]*?)\s*\})?\s*$/.exec(prog); const pat = m[1], act = m[2] != null ? m[2] : 'print';
  if (fs === '\\t' || fs === 't') fs = '\t';
  const bad = () => er("awk: el simulador solo admite programas sencillos, como '{print $3}', 'NR>1 {print $1}' o '/patrón/ {print $1, $NF}'\n", 2);
  if (act !== '' && !/^print\b/.test(act)) return bad();
  let data;
  if (rest[1] != null) { const r = this.resolve(this.abs(rest[1])); if (r.err) return er("awk: fatal: no se puede abrir el fichero «" + rest[1] + "» para lectura: No existe el archivo o el directorio\n", 2); if (!this.can(r.node, 'r')) return er("awk: fatal: no se puede abrir el fichero «" + rest[1] + "» para lectura: Permiso denegado\n", 2); data = r.node.data || ''; }
  else data = stdin || '';
  const items = act.replace(/^print\s*/, '');
  const parts = []; { let cur = '', q = false; for (const ch of items) { if (ch === '"') q = !q; if (ch === ',' && !q) { parts.push(cur); cur = ''; continue; } cur += ch; } if (cur.trim() || parts.length) parts.push(cur); }
  const out = []; let NR = 0;
  for (const l of lines(data)) {
    NR++; const F = fs == null || fs === ' ' ? l.trim().split(/\s+/).filter(Boolean) : l.split(fs.length === 1 ? fs : new RegExp(fs));
    const fld = k => k === 0 ? l : (F[k - 1] != null ? F[k - 1] : '');
    const val = t => { t = t.trim(); let mm; if ((mm = /^\$(\d+)$/.exec(t))) return fld(+mm[1]); if (t === '$NF') return fld(F.length); if (t === 'NF') return String(F.length); if (t === 'NR') return String(NR); if ((mm = /^"([\s\S]*)"$/.exec(t))) return mm[1].replace(/\\t/g, '\t').replace(/\\n/g, '\n'); if (/^-?\d+$/.test(t)) return t; return null; };
    if (pat) { let mm, pass;
      if ((mm = /^\/(.*)\/$/.exec(pat))) pass = new RegExp(mm[1]).test(l);
      else if ((mm = /^(\$\d+|\$NF|NR|NF)\s*(==|!=|>=|<=|>|<|~)\s*(.+)$/.exec(pat))) { const a = val(mm[1]), b0 = mm[3].trim(); const isRe = /^\/.*\/$/.test(b0); const b = isRe ? b0.slice(1, -1) : val(b0); if (a == null || b == null) return bad(); const num = /^-?\d+(\.\d+)?$/.test(a) && /^-?\d+(\.\d+)?$/.test(b);
        pass = mm[2] === '~' ? new RegExp(b).test(a) : { '==': num ? +a === +b : a === b, '!=': num ? +a !== +b : a !== b, '>': num ? +a > +b : a > b, '<': num ? +a < +b : a < b, '>=': num ? +a >= +b : a >= b, '<=': num ? +a <= +b : a <= b }[mm[2]]; }
      else return bad();
      if (!pass) continue; }
    if (!parts.length) { out.push(l); continue; }
    const vals = []; for (const p of parts) { const toks = p.match(/"[^"]*"|\$NF|\$\d+|\bNF\b|\bNR\b|-?\d+/g) || []; if (toks.join('').replace(/\s/g, '') !== p.replace(/\s/g, '')) return bad(); vals.push(toks.map(val).join('')); }
    out.push(vals.join(' '));
  }
  return ok(out.length ? out.join('\n') + '\n' : '');
};
C.du = function (args) {
  let a = false, h = false, s = false, b = false, cTot = false; const rest = [];
  args.forEach(x => { if (/^-[ahsbck]+$/.test(x)) { if (x.includes('a')) a = true; if (x.includes('h')) h = true; if (x.includes('s')) s = true; if (x.includes('b')) b = true; if (x.includes('c')) cTot = true; } else if (x === '--human-readable') h = true; else rest.push(x); });
  const T = rest.length ? rest : ['.']; let o = '', e = '', tot = 0;
  const hum = kb => { if (kb === 0) return '0'; let v = kb, u = 'K'; for (const U of ['M', 'G', 'T']) { if (v < 1024) break; v /= 1024; u = U; } return v < 10 ? (Math.ceil(v * 10) / 10).toFixed(1).replace('.', ',') + u : Math.ceil(v) + u; };
  const fmt = (kb, by) => b ? String(by) : h ? hum(kb) : String(kb);
  const walk = (node, path, depth) => {
    if (node.t !== 'd') { const by = this.size(node), kb = by ? Math.ceil(by / 4096) * 4 : 0; if ((a && !s) || depth === 0) o += fmt(kb, by) + '\t' + path + '\n'; return [kb, by]; }
    let kb = 4, by = 4096;
    if (!this.can(node, 'r') || !this.can(node, 'x')) e += "du: no se puede leer el directorio '" + path + "': Permiso denegado\n";
    else [...node.ent.keys()].sort((x, y) => x.localeCompare(y, 'es')).forEach(nm => { const ch = this.fs.ino[node.ent.get(nm)]; if (!ch || ch.t === 'l') return; const r = walk(ch, path.replace(/\/$/, '') + '/' + nm, depth + 1); kb += r[0]; by += r[1]; });
    if (!s || depth === 0) o += fmt(kb, by) + '\t' + path + '\n';
    return [kb, by];
  };
  T.forEach(t => { const r = this.resolve(this.abs(t)); if (r.err) { e += "du: no se puede acceder a '" + t + "': " + (EMSG[r.err] || r.err) + '\n'; return; } tot += walk(r.node, t, 0)[0]; });
  if (cTot) o += fmt(tot, tot * 1024) + '\ttotal\n';
  return { o, e, c: e ? 1 : 0 };
};
const humv = s => { const m = /^\s*([\d.,]+)\s*([KMGTPE]?)/i.exec(s); if (!m) return 0; return parseFloat(m[1].replace(',', '.')) * Math.pow(1024, 'KMGTPE'.indexOf((m[2] || '').toUpperCase()) + 1); };
C.sort = function (args, stdin) {
  let n = false, r = false, h = false, u = false, fo = false, t = null, key = null, outF = null; const rest = [];
  for (let i = 0; i < args.length; i++) { const a = args[i];
    if (a === '-k') { key = args[++i]; continue; } if (/^-k./.test(a)) { key = a.slice(2); continue; }
    if (a === '-t') { t = args[++i]; continue; } if (/^-t./.test(a)) { t = a.slice(2); continue; }
    if (a === '-o') { outF = args[++i]; continue; }
    if (/^-[nrhufbM]+$/.test(a)) { if (a.includes('n')) n = true; if (a.includes('r')) r = true; if (a.includes('h')) h = true; if (a.includes('u')) u = true; if (a.includes('f')) fo = true; continue; }
    if (a === '--human-numeric-sort') { h = true; continue; } if (a === '--numeric-sort') { n = true; continue; } if (a === '--reverse') { r = true; continue; }
    rest.push(a); }
  const R = rd(this, rest, stdin, 'sort'); if (R.err) return er(R.err, 2);
  let kf = null;
  if (key) { const m = /^(\d+)(?:\.\d+)?([nrh]*)(?:,(\d+)(?:\.\d+)?([nrh]*))?$/.exec(key); if (!m) return er('sort: posición del campo no válida: «' + key + '»\n', 2); const k1 = +m[1], k2 = m[3] ? +m[3] : null, fl = (m[2] || '') + (m[4] || ''); if (fl.includes('n')) n = true; if (fl.includes('h')) h = true; if (fl.includes('r')) r = true;
    kf = l => { const F = t ? l.split(t) : l.trim().split(/\s+/); return F.slice(k1 - 1, k2 ? k2 : undefined).join(t || ' '); }; }
  const K = l => kf ? kf(l) : l;
  const cmp = (x, y) => { const a = K(x), b = K(y);
    if (h) return humv(a) - humv(b); if (n) return (parseFloat(a.replace(',', '.')) || 0) - (parseFloat(b.replace(',', '.')) || 0);
    return fo ? a.toLowerCase().localeCompare(b.toLowerCase(), 'es') : this.cmpStr(a, b); };
  let L = lines(R.data).map((l, i) => ({ l, i }));
  L.sort((x, y) => { const v = cmp(x.l, y.l); if (v) return r ? -v : v; if (kf || h || n) { const w = this.cmpStr(x.l, y.l); return r ? -w : w; } return r ? y.i - x.i : x.i - y.i; });
  L = L.map(x => x.l); if (u) L = L.filter((l, i) => i === 0 || cmp(L[i - 1], l) !== 0);
  const txt = L.length ? L.join('\n') + '\n' : '';
  if (outF) { const w = this.openW(outF, false); if (w.err) return er('sort: ' + outF + ': ' + w.err + '\n', 2); w.node.data = txt; return ok(); }
  return ok(txt);
};
C.tail = (function (tail0) { return function (args, stdin) {
  let from = null; const rest = [];
  for (let i = 0; i < args.length; i++) { const a = args[i]; if (a === '-n' && /^\+\d+$/.test(args[i + 1] || '')) { from = +args[++i].slice(1); continue; } if (/^-n\+\d+$/.test(a)) { from = +a.slice(3); continue; } if (/^\+\d+$/.test(a)) { from = +a.slice(1); continue; } rest.push(a); }
  if (from == null) return tail0.call(this, args, stdin);
  const r = rd(this, rest, stdin, 'tail'); if (r.err) return er(r.err); const l = lines(r.data).slice(Math.max(0, from - 1)); return ok(l.length ? l.join('\n') + '\n' : '');
}; })(C.tail);
C.head = (function (head0) { return function (args, stdin) {
  const i = args.indexOf('-n'); if (i >= 0 && /^-\d+$/.test(args[i + 1] || '')) { const k = +args[i + 1].slice(1); const rest = args.slice(0, i).concat(args.slice(i + 2)); const r = rd(this, rest, stdin, 'head'); if (r.err) return er(r.err); const l = lines(r.data); return ok(l.slice(0, Math.max(0, l.length - k)).map(x => x + '\n').join('')); }
  return head0.call(this, args, stdin);
}; })(C.head);
const GLONG = { 'ignore-case': 'i', 'only-matching': 'o', count: 'c', 'invert-match': 'v', 'word-regexp': 'w', quiet: 'q', silent: 'q', 'line-number': 'n', 'extended-regexp': 'E', 'fixed-strings': 'F', 'line-regexp': 'x' };
C.grep = function (args, stdin) {
  const f = {}; const pats = []; const rest = [];
  for (let i = 0; i < args.length; i++) { const a = args[i];
    if (a === '-e') { pats.push(args[++i]); continue; } if (a === '--') { rest.push(...args.slice(i + 1)); break; }
    if (/^--/.test(a) && GLONG[a.slice(2)]) { f[GLONG[a.slice(2)]] = true; continue; }
    if (/^-[ivcownqEFxlhHs]+$/.test(a)) { for (const c of a.slice(1)) f[c] = true; continue; }
    rest.push(a); }
  if (!pats.length) { if (!rest.length) return er("Modo de empleo: grep [OPCIÓN]... PATRONES [FICHERO]...\nPruebe 'grep --help' para más información.\n", 2); pats.push(rest.shift()); }
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let src = pats.map(p => f.F ? esc(p) : (f.E ? p : p.replace(/\\([(){}|+?])/g, '$1'))).join('|');
  if (f.w) src = '(?<![\\wÀ-ÿ])(?:' + src + ')(?![\\wÀ-ÿ])'; if (f.x) src = '^(?:' + src + ')$';
  let re; try { re = new RegExp(src, 'g' + (f.i ? 'i' : '')); } catch (x) { re = new RegExp(esc(pats.join('|')), 'g' + (f.i ? 'i' : '')); }
  const files = rest.length ? rest : [null]; const multi = files.length > 1 && !f.h; let o = '', e = '', any = false;
  files.forEach(fn => {
    let data;
    if (fn == null) data = stdin || ''; else { const r = this.resolve(this.abs(fn)); if (r.err) { if (!f.s) e += 'grep: ' + fn + ': ' + EMSG[r.err] + '\n'; return; } if (r.node.t === 'd') { if (!f.s) e += 'grep: ' + fn + ': Es un directorio\n'; return; } if (!this.can(r.node, 'r')) { if (!f.s) e += 'grep: ' + fn + ': Permiso denegado\n'; return; } data = r.node.data || ''; }
    const pre = multi ? fn + ':' : ''; let cnt = 0;
    lines(data).forEach((l, k) => { re.lastIndex = 0; const hit = re.test(l); if (hit === !!f.v) return; cnt++; any = true; if (f.q || f.c || f.l) return;
      if (f.o && !f.v) { re.lastIndex = 0; let mm; while ((mm = re.exec(l))) { if (!mm[0].length) { re.lastIndex++; continue; } o += pre + (f.n ? (k + 1) + ':' : '') + mm[0] + '\n'; } }
      else o += pre + (f.n ? (k + 1) + ':' : '') + l + '\n'; });
    if (f.c) o += pre + cnt + '\n'; if (f.l && cnt) o += fn + '\n';
  });
  if (f.q) o = '';
  return { o, e, c: e && !any ? 2 : any ? 0 : 1 };
};
// mktemp [-d]: crea un fichero (o directorio) vacío en /tmp con un nombre único y escribe su ruta
C.mktemp = function (a) { const dir = a.includes('-d'); const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; let p; do { p = '/tmp/tmp.'; for (let i = 0; i < 10; i++) p += AB[Math.floor(Math.random() * AB.length)]; } while (!this.resolve(p).err);
  if (dir) { const r = C.mkdir.call(this, [p]); if (r.c) return r; const n = this.resolve(p).node; if (n) n.mode = 0o700; return ok(p + '\n'); }
  const pr = this.parentOf(p); if (pr.err) return er('mktemp: no se pudo crear el fichero en /tmp\n'); this._mkfile(pr.dir, pr.name, 0o600); return ok(p + '\n'); };
C.seq = function (a) { let sep = '\n'; a = a.slice(); for (let i = 0; i < a.length; i++) { if (a[i] === '-s' && i + 1 < a.length) { sep = a[i + 1]; a.splice(i, 2); i--; } else if (/^-s./.test(a[i])) { sep = a[i].slice(2); a.splice(i, 1); i--; } } const n = a.map(Number); if (!a.length || n.some(isNaN)) return er('seq: falta un operando\n'); const [s, st, en] = n.length === 1 ? [1, 1, n[0]] : n.length === 2 ? [n[0], 1, n[1]] : [n[0], n[1], n[2]]; const o = []; if (st) for (let k = s; st > 0 ? k <= en : k >= en; k += st) { o.push(k); if (o.length > 10000) break; } return ok(o.length ? o.join(sep) + '\n' : ''); };
C.basename = function (a) { if (!a.length) return er('basename: falta un operando\n'); let b = a[0].replace(/\/+$/, '').split('/').pop() || '/'; if (a[1] && b.endsWith(a[1]) && b !== a[1]) b = b.slice(0, -a[1].length); return ok(b + '\n'); };
C.dirname = function (a) { if (!a.length) return er('dirname: falta un operando\n'); const p = a[0].replace(/\/+$/, ''); const k = p.lastIndexOf('/'); return ok((k < 0 ? '.' : k === 0 ? '/' : p.slice(0, k)) + '\n'); };
C.expr = function (a) {
  if (a.length === 3) { const [x, op, y] = a; const nx = /^-?\d+$/.test(x), ny = /^-?\d+$/.test(y); let v;
    if (op.length === 1 && '+-*/%'.includes(op)) { if (!nx || !ny) return er('expr: argumento no numérico\n', 2); if ((op === '/' || op === '%') && +y === 0) return er('expr: división por cero\n', 2); v = op === '+' ? +x + +y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? Math.trunc(x / y) : x % y; }
    else if (['=', '!=', '<', '>', '<=', '>='].includes(op)) { const c = nx && ny ? +x - +y : this.cmpStr(x, y); v = +({ '=': c === 0, '!=': c !== 0, '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0 }[op]); }
    else return er('expr: error sintáctico\n', 2);
    return { o: v + '\n', e: '', c: v === 0 ? 1 : 0 }; }
  if (a[0] === 'length' && a.length === 2) return ok([...a[1]].length + '\n');
  if (a.length === 1) return { o: a[0] + '\n', e: '', c: a[0] === '' || a[0] === '0' ? 1 : 0 };
  return er('expr: error sintáctico\n', 2);
};
if (!C.tr) C.tr = function (a, stdin) {
  let del = false, sq = false; const r = []; a.forEach(x => { if (/^-[ds]+$/.test(x)) { if (x.includes('d')) del = true; if (x.includes('s')) sq = true; } else r.push(x); });
  const set = s => { const o = []; const t = s.replace(/\[:upper:\]/g, 'A-Z').replace(/\[:lower:\]/g, 'a-z').replace(/\[:digit:\]/g, '0-9').replace(/\\n/g, '\n'); for (let i = 0; i < t.length; i++) { if (t[i + 1] === '-' && t[i + 2]) { for (let c = t.charCodeAt(i); c <= t.charCodeAt(i + 2); c++) o.push(String.fromCharCode(c)); i += 2; } else o.push(t[i]); } return o; };
  if (!r.length) return er('tr: falta un operando\n');
  const A = set(r[0]), B = r[1] != null ? set(r[1]) : []; let s = stdin || '';
  if (del) s = [...s].filter(c => !A.includes(c)).join(''); else if (B.length) s = [...s].map(c => { const k = A.indexOf(c); return k < 0 ? c : B[Math.min(k, B.length - 1)]; }).join('');
  if (sq) { const Z = B.length ? B : A; s = s.replace(/(.)\1+/g, (m, c) => Z.includes(c) ? c : m); }
  return ok(s);
};
// date con el formato de Ubuntu en español («mar 10 nov 2026 16:22:08 CET») y +FORMATO
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIASL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
C.date = function (a) {
  const d = new Date(), p2 = n => String(n).padStart(2, '0');
  const F = { Y: d.getFullYear(), m: p2(d.getMonth() + 1), d: p2(d.getDate()), e: String(d.getDate()).padStart(2), H: p2(d.getHours()), M: p2(d.getMinutes()), S: p2(d.getSeconds()), a: DIAS[d.getDay()], A: DIASL[d.getDay()], b: MESES[d.getMonth()], B: MESESL[d.getMonth()], y: p2(d.getFullYear() % 100), j: String(Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5)).padStart(3, '0'), s: Math.floor(d / 1000), Z: 'CET', n: '\n', t: '\t', '%': '%' };
  F.F = F.Y + '-' + F.m + '-' + F.d; F.T = F.H + ':' + F.M + ':' + F.S; F.D = F.m + '/' + F.d + '/' + F.y; F.R = F.H + ':' + F.M;
  const fmt = (a || []).find(x => x[0] === '+');
  if (fmt) return ok(fmt.slice(1).replace(/%([a-zA-Z%])/g, (m, c) => F[c] != null ? F[c] : m) + '\n');
  return ok(F.a + ' ' + d.getDate() + ' ' + F.b + ' ' + F.Y + ' ' + F.T + ' ' + F.Z + '\n');
};
const size0 = S.size; S.size = function (n) { return n && n.fsize != null ? n.fsize : size0.call(this, n); };

/* ---------------- 4.º parcial (P10 y P11): aritmética completa, (( )), break/continue, redirecciones de bucles,
   case, expansiones de cadenas y printf con formato ---------------- */
function AErr(msg, tok) { this.msg = msg; this.tok = tok; }
function Discard(code) { this.code = code; }
function LoopSig(k, n) { this.k = k; this.n = n; }
const I64 = v => BigInt.asIntN(64, v);
// evalúa una expresión aritmética ya expandida (enteros de 64 bits con signo, como bash)
S.arithEval = function (src, depth) {
  depth = depth || 0; if (depth > 32) throw new AErr('nivel de recursión de la expresión excedido', src);
  const sh = this, s = String(src); let i = 0, skip = 0;
  const ws = () => { while (i < s.length && /\s/.test(s[i])) i++; };
  const rest = () => s.slice(i).replace(/^\s+/, '');
  const at = o => { ws(); return s.startsWith(o, i); };
  const atOp = (o, not) => at(o) && !(not || []).some(x => s.startsWith(x, i));
  const getV = (n, idx) => { const raw = idx != null ? (sh.arrGet(n)[Number(idx)] || '') : sh.param(n); if (raw === '' || raw == null) return 0n; return sh.arithEval(raw, depth + 1); };
  const setV = (n, idx, v) => { if (skip) return; if (idx != null) { const a = sh.arrGet(n).slice(); a[Number(idx)] = String(v); sh.arrSet(n, a); } else { sh.setv(n, String(v)); const f = sh.F(); if (f.arrs && HAS(f.arrs, n)) f.arrs[n][0] = String(v); } };
  const num = t => {
    let m = /^(\d+)#([0-9A-Za-z@_]+)$/.exec(t);
    if (m) { const b = +m[1]; if (b < 2 || b > 64) throw new AErr('base aritmética no válida', t); let v = 0n; for (const ch of m[2]) { let d = /\d/.test(ch) ? +ch : /[a-z]/.test(ch) ? ch.charCodeAt(0) - 87 : /[A-Z]/.test(ch) ? (b <= 36 ? ch.charCodeAt(0) - 55 : ch.charCodeAt(0) - 29) : ch === '@' ? 62 : 63; if (d >= b) throw new AErr('valor demasiado grande para la base', t); v = v * BigInt(b) + BigInt(d); } return I64(v); }
    if (/^0[xX][0-9a-fA-F]+$/.test(t)) return I64(BigInt(t));
    if (/^0[0-7]*$/.test(t)) return I64(BigInt('0o' + (t.slice(1) || '0')));
    if (/^[1-9]\d*$/.test(t)) return I64(BigInt(t));
    throw new AErr('valor demasiado grande para la base', t);
  };
  const operand = () => {
    ws(); const r = s.slice(i);
    if (!r.length) throw new AErr('error sintáctico: se esperaba un operando', s.slice(i));
    let m = /^[0-9][0-9A-Za-z_#@]*/.exec(r); if (m) { i += m[0].length; return { v: num(m[0]) }; }
    m = /^[A-Za-z_]\w*/.exec(r);
    if (m) { i += m[0].length; let idx = null; if (s[i] === '[') { i++; const v = comma(); ws(); if (s[i] !== ']') throw new AErr('error sintáctico: se esperaba «]»', rest()); i++; idx = v; } return { name: m[0], idx, get v() { return getV(m[0], idx); } }; }
    if (r[0] === '(') { i++; const v = comma(); ws(); if (s[i] !== ')') throw new AErr('falta un «)»', rest()); i++; return { v }; }
    throw new AErr('error sintáctico: se esperaba un operando', r);
  };
  const postfix = () => { const o = operand(); ws(); if (o.name && (s.startsWith('++', i) || s.startsWith('--', i))) { const d = s[i] === '+' ? 1n : -1n; i += 2; const v = o.v; setV(o.name, o.idx, I64(v + d)); return v; } return o.v; };
  const unary = () => {
    ws();
    if (s.startsWith('++', i) || s.startsWith('--', i)) { const d = s[i] === '+' ? 1n : -1n; const save = i; i += 2; ws(); const m = /^[A-Za-z_]\w*/.exec(s.slice(i)); if (m) { const o = operand(); const v = I64(o.v + d); setV(o.name, o.idx, v); return v; } i = save; }
    if (s[i] === '-') { i++; return I64(-unary()); }
    if (s[i] === '+') { i++; return unary(); }
    if (s[i] === '!') { i++; return unary() ? 0n : 1n; }
    if (s[i] === '~') { i++; return I64(~unary()); }
    return postfix();
  };
  const pow = () => { const b = unary(); if (at('**')) { i += 2; const e = pow(); if (e < 0n) throw new AErr('exponente menor que 0', rest()); return I64(b ** e); } return b; };
  const mul = () => { let v = pow(); for (;;) { if (atOp('*', ['**', '*='])) { i++; v = I64(v * pow()); } else if (atOp('/', ['/='])) { i++; ws(); const p = i; const d = pow(); if (d === 0n) { if (!skip) throw new AErr('división por cero', s.slice(p)); v = 0n; } else v = I64(v / d); } else if (atOp('%', ['%='])) { i++; ws(); const p = i; const d = pow(); if (d === 0n) { if (!skip) throw new AErr('división por cero', s.slice(p)); v = 0n; } else v = I64(v % d); } else return v; } };
  const add = () => { let v = mul(); for (;;) { if (atOp('+', ['++', '+='])) { i++; v = I64(v + mul()); } else if (atOp('-', ['--', '-='])) { i++; v = I64(v - mul()); } else return v; } };
  const shift = () => { let v = add(); for (;;) { if (atOp('<<', ['<<='])) { i += 2; v = I64(v << add()); } else if (atOp('>>', ['>>='])) { i += 2; v = I64(v >> add()); } else return v; } };
  const rel = () => { let v = shift(); for (;;) { if (at('<=')) { i += 2; v = v <= shift() ? 1n : 0n; } else if (at('>=')) { i += 2; v = v >= shift() ? 1n : 0n; } else if (atOp('<', ['<<'])) { i++; v = v < shift() ? 1n : 0n; } else if (atOp('>', ['>>'])) { i++; v = v > shift() ? 1n : 0n; } else return v; } };
  const eq = () => { let v = rel(); for (;;) { if (at('==')) { i += 2; v = v === rel() ? 1n : 0n; } else if (at('!=')) { i += 2; v = v !== rel() ? 1n : 0n; } else return v; } };
  const band = () => { let v = eq(); while (atOp('&', ['&&', '&='])) { i++; v = v & eq(); } return v; };
  const bxor = () => { let v = band(); while (atOp('^', ['^='])) { i++; v = v ^ band(); } return v; };
  const bor = () => { let v = bxor(); while (atOp('|', ['||', '|='])) { i++; v = v | bxor(); } return v; };
  const land = () => { let v = bor(); while (at('&&')) { i += 2; if (!v) { skip++; bor(); skip--; v = 0n; } else v = bor() ? 1n : 0n; } return v; };
  const lor = () => { let v = land(); while (at('||')) { i += 2; if (v) { skip++; land(); skip--; v = 1n; } else v = land() ? 1n : 0n; } return v; };
  const cond = () => { const c = lor(); if (at('?')) { i++; let a, b; if (c) { a = assign(); ws(); if (s[i] !== ':') throw new AErr('se esperaba «:» en la expresión condicional', rest()); i++; skip++; cond(); skip--; return a; } skip++; assign(); skip--; ws(); if (s[i] !== ':') throw new AErr('se esperaba «:» en la expresión condicional', rest()); i++; b = cond(); return b; } return c; };
  const assign = () => {
    ws(); const save = i; const m = /^([A-Za-z_]\w*)\s*(\[[^\]]*\])?\s*(\*\*=|\*=|\/=|%=|\+=|-=|<<=|>>=|&=|\^=|\|=|=(?!=))/.exec(s.slice(i));
    if (m) { i += m[0].length; let idx = null; if (m[2]) idx = sh.arithEval(m[2].slice(1, -1), depth + 1); const r = assign(); const old = m[3] === '=' ? 0n : getV(m[1], idx); let v;
      switch (m[3]) { case '=': v = r; break; case '*=': v = old * r; break; case '+=': v = old + r; break; case '-=': v = old - r; break; case '<<=': v = old << r; break; case '>>=': v = old >> r; break; case '&=': v = old & r; break; case '^=': v = old ^ r; break; case '|=': v = old | r; break;
        case '/=': case '%=': if (r === 0n) { if (!skip) throw new AErr('división por cero', String(r)); v = 0n; } else v = m[3] === '/=' ? old / r : old % r; break; default: v = r; }
      v = I64(v); setV(m[1], idx, v); return v; }
    i = save; return cond();
  };
  const comma = () => { let v = assign(); while (at(',')) { i++; v = assign(); } return v; };
  if (!s.trim()) return 0n;
  const v = comma(); ws();
  if (i < s.length) { const r = s.slice(i); throw new AErr(/^[A-Za-z0-9_(]/.test(r) ? 'error sintáctico en la expresión' : 'error sintáctico: operador aritmético no válido', r); }
  return v;
};
// mensaje de error aritmético como bash: «bash: 5/0: división por cero (el elemento de error es «0»)»
S.aerrMsg = function (expr, e, pre) { return this.ep() + (pre || '') + String(expr).replace(/^\s+/, '') + ': ' + e.msg + ' (el elemento de error es «' + e.tok + '»)\n'; };
S.arithX = function (expr) { return Number(this.arithEval(this.expandStr(String(expr)))); };
S.arith = function (expr) { try { return this.arithX(expr); } catch (e) { if (e instanceof AErr) return 0; throw e; } };
// $(( )) en una palabra: si falla, bash avisa y descarta la orden (código 1)
S.arithS = function (expr) {
  const ex = this.expandStr(String(expr));
  try { return String(this.arithEval(ex)); }
  catch (e) { if (!(e instanceof AErr)) throw e; if (this._X) this._X.err(this.aerrMsg(ex, e)); throw new Discard(1); }
};
S.pushSub = function () { const P0 = this.F(); this._fs.push(Object.assign({}, P0, { vars: Object.assign({}, P0.vars), exp: Object.assign({}, P0.exp), args: P0.args.slice(), arrs: P0.arrs ? JSON.parse(JSON.stringify(P0.arrs)) : P0.arrs, sub: true })); };
// salida de <( orden ) para «done < <(orden)»: se conserva el salto de línea final
S.psData = function (text) { return this.subst(text, true); };
// comodines de bash (* ? [ ] [! ] [^ ] [[:clase:]]) → expresión regular
const GCLS = { upper: 'A-ZÁÉÍÓÚÜÑ', lower: 'a-záéíóúüñ', digit: '0-9', alpha: 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ', alnum: '0-9A-Za-zÁÉÍÓÚÜÑáéíóúüñ', space: '\\s', punct: '!-\\/:-@\\[-`{-~', xdigit: '0-9A-Fa-f' };
function globRe(p) {
  const E = c => c.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&'); let r = '';
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '\\' && i + 1 < p.length) { r += E(p[++i]); continue; }
    if (c === '*') { r += '[\\s\\S]*'; continue; }
    if (c === '?') { r += '[\\s\\S]'; continue; }
    if (c === '[') {
      let k = i + 1, neg = false; if (p[k] === '!' || p[k] === '^') { neg = true; k++; } let body = '', first = true;
      for (; k < p.length; k++) { if (p[k] === ']' && !first) break; first = false; const m = /^\[:(\w+):\]/.exec(p.slice(k)); if (m) { body += GCLS[m[1]] || ''; k += m[0].length - 1; continue; } if (p[k] === '\\' && k + 1 < p.length) { body += E(p[++k]); continue; } body += p[k] === '-' && body && p[k + 1] !== ']' ? '-' : E(p[k]); }
      if (k >= p.length) { r += '\\['; continue; }
      r += '[' + (neg ? '^' : '') + body + ']'; i = k; continue;
    }
    r += E(c);
  }
  return r;
}
const gTest = (pat, s) => new RegExp('^' + globRe(pat) + '$').test(s);
// operaciones de cadena de P11: # ## % %% / // /# /% ^ ^^ , ,, y :inicio:tamaño
// patrón de una expansión, como en v%"s": lo entrecomillado o escapado es literal; lit=true para la cadena de sustitución (sólo quita las comillas)
S.patStr = function (rest, lit) {
  if (!/["'\\]/.test(rest)) return this.expandStr(rest);
  let o = '', q = null;
  for (let i = 0; i < rest.length; i++) { const c = rest[i];
    if (q === "'") { o += c; if (c === "'") q = null; continue; }
    if (c === '\\') { o += c + (rest[i + 1] || ''); i++; continue; }
    if (c === '$' && (rest[i + 1] === '{' || rest[i + 1] === '(')) { const op = rest[i + 1], cl = op === '{' ? '}' : ')'; let d = 0, j = i + 1; for (; j < rest.length; j++) { if (rest[j] === op) d++; else if (rest[j] === cl) { d--; if (!d) break; } } o += rest.slice(i, j + 1); i = j; continue; }
    if (q === '"') { o += c; if (c === '"') q = null; continue; }
    if (c === "'" || c === '"') { q = c; o += c; continue; }
    o += (' \t|&;<>()'.includes(c) ? '\\' : '') + c; }
  try { const t = lex(o); if (!t[0] || !t[0].w) return this.expandStr(rest); const r = this.expandRaw(t[0].w); return lit ? r.s : r.gp; } catch (e) { return this.expandStr(rest); }
};
S.strOp = function (v, op, rest) {
  const L = v.length;
  if (op === ':') {
    const ex = this.expandStr(rest); const k = ex.indexOf(':'); const off = Number(this.arithEval(k < 0 ? ex : ex.slice(0, k))); const len = k < 0 ? null : Number(this.arithEval(ex.slice(k + 1)));
    const ch = [...v]; let a = off < 0 ? ch.length + off : off; if (a < 0 || a > ch.length) return ''; if (len == null) return ch.slice(a).join('');
    if (len < 0) { const e = ch.length + len; if (e < a) { if (this._X) this._X.err(this.ep() + rest + ': expresión de subcadena < 0\n'); throw new Discard(1); } return ch.slice(a, e).join(''); }
    return ch.slice(a, a + len).join('');
  }
  if (op === '#' || op === '##') { const p = this.patStr(rest); if (op === '#') { for (let n = 0; n <= L; n++) if (gTest(p, v.slice(0, n))) return v.slice(n); } else { for (let n = L; n >= 0; n--) if (gTest(p, v.slice(0, n))) return v.slice(n); } return v; }
  if (op === '%' || op === '%%') { const p = this.patStr(rest); if (op === '%') { for (let n = 0; n <= L; n++) if (gTest(p, v.slice(L - n))) return v.slice(0, L - n); } else { for (let n = L; n >= 0; n--) if (gTest(p, v.slice(L - n))) return v.slice(0, L - n); } return v; }
  if (op[0] === '/') {
    let k = 0; for (; k < rest.length; k++) { if (rest[k] === '\\') { k++; continue; } if (rest[k] === '/') break; }
    const p = this.patStr(rest.slice(0, k)), rep = k < rest.length ? this.patStr(rest.slice(k + 1), true) : '';
    if (!p) return v; const re = new RegExp('^' + globRe(p) + '$');
    const longest = st => { for (let n = L; n >= st; n--) if (re.test(v.slice(st, n))) return n; return -1; };
    if (op === '/#') { const e = longest(0); return e < 0 ? v : rep + v.slice(e); }
    if (op === '/%') { for (let st = 0; st <= L; st++) if (re.test(v.slice(st))) return v.slice(0, st) + rep; return v; }
    let out = '', st = 0, done = false;
    while (st <= L) { const e = done ? -1 : longest(st); if (e < 0) { if (st < L) out += v[st]; st++; continue; } out += rep; if (e === st) { if (st < L) out += v[st]; st++; } else st = e; if (op === '/') done = true; }
    return out;
  }
  if (op[0] === '^' || op[0] === ',') {
    const p = rest ? this.patStr(rest) : '?'; const up = op[0] === '^', all = op.length === 2; const ch = [...v];
    for (let n = 0; n < ch.length; n++) { if (gTest(p, ch[n])) ch[n] = up ? ch[n].toLocaleUpperCase('es') : ch[n].toLocaleLowerCase('es'); if (!all) break; }
    return ch.join('');
  }
  return v;
};
// ${@:inicio:n}: trozo de los parámetros posicionales (el 0 es el nombre del guion)
S.posSlice = function (rest) {
  const f = this.F(), all = [f.argv0].concat(f.args); const ex = this.expandStr(rest); const k = ex.indexOf(':');
  let a = Number(this.arithEval(k < 0 ? ex : ex.slice(0, k))); if (a < 0) a = Math.max(0, all.length + a);
  const n = k < 0 ? null : Number(this.arithEval(ex.slice(k + 1)));
  return all.slice(a, n == null ? undefined : a + Math.max(0, n));
};
// las órdenes compuestas (bucles, if, case, { }) admiten redirecciones: «done < fichero», «done < <(orden)», «done > salida»
S.runNode = function* (n, X) {
  if (!n.reds || !n.reds.length) return yield* this.runNode0(n, X);
  this._X = X; this._line = n.ln;
  let inData = null, outF = null, errF = null, both = false, toErr = false;
  for (const r of n.reds) {
    if (r.op === '<<') { inData = r.here.quoted ? r.here.body : this.expandWord(lexHereParts(r.here.body), { nosplit: true, noglob: true })[0]; continue; }
    if (r.op === '<<<') { inData = this.expandWord(r.w, { nosplit: true, noglob: true })[0] + '\n'; continue; }
    if (r.op === '2>&1') { both = true; continue; }
    if (r.op === '>&2') { toErr = true; continue; }
    if (r.op === '<' && r.w.length === 1 && r.w[0].ps != null) { inData = this.psData(r.w[0].ps); continue; }
    const fs = this.expandWord(r.w); if (fs.length !== 1) { X.err(this.ep() + r.w.map(p => p.c || '$').join('') + ': redirección ambigua\n'); return 1; }
    if (r.op === '<') { const fr = this.resolve(this.abs(fs[0])); if (fr.err) { X.err(this.ep() + fs[0] + ': ' + (EMSG[fr.err] || fr.err) + '\n'); return 1; } if (!this.can(fr.node, 'r')) { X.err(this.ep() + fs[0] + ': Permiso denegado\n'); return 1; } inData = fr.node.data || ''; continue; }
    const app = /^(>>|2>>)$/.test(r.op), isErr = r.op[0] === '2', isBoth = r.op === '&>' || r.op === '>&';
    const fn = this.openW(fs[0], app); if (fn.err) { X.err(this.ep() + fs[0] + ': ' + fn.err + '\n'); return 1; }
    const tgt = { node: fn.node, app }; if (isBoth) { outF = tgt; both = true; } else if (isErr) errF = tgt; else outF = tgt;
  }
  const redirOut = !!(outF || errF || both || toErr);
  const Y = Object.assign(Object.create(Ctx.prototype), X, { o: '', e: '', mix: '' });
  if (inData != null) Y.inp = { d: String(inData), p: 0 };
  if (redirOut) this._notty = (this._notty || 0) + 1;
  try { return yield* this.runNode0(n, Y); }
  finally {
    if (redirOut) this._notty--;
    if (!redirOut) { X.o += Y.o; X.e += Y.e; X.mix += Y.mix; }
    else {
      let o = Y.o, e = Y.e;
      if (toErr) { e += o; o = ''; }
      if (both && !errF) { if (outF) { outF.node.data = (outF.app ? outF.node.data : '') + e + o; o = ''; e = ''; outF = null; } else { o = e + o; e = ''; } }
      if (errF && e) { errF.node.data += e; e = ''; }
      if (outF) { outF.node.data = (outF.app ? outF.node.data : '') + o; o = ''; }
      X.err(e); X.out(o);
    }
  }
};
// bucles con break y continue [n]
S.loopBody = function* (body, X) { try { return { c: yield* this.runList(body, X) }; } catch (e) { if (!(e instanceof LoopSig)) throw e; if (e.n > 1) { e.n--; throw e; } return { c: 0, sig: e.k }; } };
// printf de bash con el idioma del aula (es_ES): coma decimal, «número no válido», formato reutilizado, -v variable
const PFESC = { n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', f: '\f', v: '\v', e: '\x1b', '\\': '\\', '"': '"', "'": "'" };
const pfUnesc = (s, isB) => s.replace(isB ? /\\(0[0-7]{0,3}|[0-7]{1,3}|x[0-9a-fA-F]{1,2}|u[0-9a-fA-F]{1,4}|c|.)/g : /\\([0-7]{1,3}|x[0-9a-fA-F]{1,2}|u[0-9a-fA-F]{1,4}|.)/g, (m, c) => {
  if (c === 'c') return isB ? '\u0000STOP' : m; if (PFESC[c] != null) return PFESC[c];
  if (c[0] === 'x') return String.fromCharCode(parseInt(c.slice(1), 16)); if (c[0] === 'u') return String.fromCharCode(parseInt(c.slice(1), 16));
  if (/^[0-7]/.test(c)) return String.fromCharCode(parseInt(c, 8) & 255); return m; });
C.printf = function (a) {
  let vname = null; a = a.slice(); if (a[0] === '-v') { vname = a[1]; a = a.slice(2); if (!vname) return er(this.ep() + 'printf: -v: la opción necesita un argumento\n', 2); }
  if (a[0] === '--') a = a.slice(1);
  if (!a.length) return er(this.ep() + 'printf: uso: printf [-v var] formato [argumentos]\n', 2);
  const fmt = a[0]; let args = a.slice(1), o = '', e = '', code = 0, stop = false;
  const bad = v => { e += this.ep() + 'printf: ' + v + ': número no válido\n'; code = 1; };
  const toInt = v => { if (v == null || v === '') return 0n; const t = v.trim(); if (/^['"]/.test(t)) return BigInt(t.length > 1 ? t.codePointAt(1) : 0);
    let m = /^[-+]?(0[xX][0-9a-fA-F]+|0[0-7]*|[1-9]\d*)$/.exec(t); if (m) { const neg = t[0] === '-'; const b = t.replace(/^[-+]/, ''); let x = /^0[xX]/.test(b) ? BigInt(b) : /^0/.test(b) && b.length > 1 ? BigInt('0o' + b.slice(1)) : BigInt(b); return neg ? -x : x; }
    m = /^[-+]?\d+/.exec(t); bad(v); return m ? BigInt(m[0]) : 0n; };
  const toFlt = v => { if (v == null || v === '') return 0; const t = v.trim(); if (/^['"]/.test(t)) return t.length > 1 ? t.codePointAt(1) : 0;
    if (/^[-+]?(\d+,?\d*|,\d+)(e[-+]?\d+)?$/i.test(t)) return parseFloat(t.replace(',', '.'));
    const m = /^[-+]?\d+/.exec(t); bad(v); return m ? parseFloat(m[0]) : 0; };
  const pad = (s, fl, w, numeric) => { if (w == null || s.length >= w) return s; if (fl.includes('-')) return s.padEnd(w); if (numeric && fl.includes('0')) { const sg = /^[-+ ]/.test(s) ? s[0] : ''; return sg + s.slice(sg.length).padStart(w - sg.length, '0'); } return s.padStart(w); };
  const once = () => {
    let used = 0, out = '', i = 0;
    const next = () => { const v = args[used]; used++; return v; };
    while (i < fmt.length) {
      const c = fmt[i];
      if (c === '\\') { const m = /^\\([0-7]{1,3}|x[0-9a-fA-F]{1,2}|u[0-9a-fA-F]{1,4}|.)/.exec(fmt.slice(i)); if (m) { out += pfUnesc(m[0]); i += m[0].length; continue; } out += c; i++; continue; }
      if (c !== '%') { out += c; i++; continue; }
      const m = /^%([-+ #0]*)(\*|\d+)?(?:\.(\*|\d*))?([diouxXfFeEgGcsbq%])/.exec(fmt.slice(i));
      if (!m) { out += c; i++; continue; }
      i += m[0].length; const fl = m[1]; let w = m[2] === '*' ? Number(toInt(next())) : m[2] != null ? +m[2] : null; let pr = m[3] === '*' ? Number(toInt(next())) : m[3] != null ? +(m[3] || 0) : null; const cv = m[4];
      if (w != null && w < 0) { w = -w; }
      if (cv === '%') { out += '%'; continue; }
      const v = next();
      if (cv === 's' || cv === 'q') { let s = v == null ? '' : String(v); if (pr != null) s = [...s].slice(0, pr).join(''); out += pad(s, fl, w); continue; }
      if (cv === 'b') { let s = pfUnesc(v == null ? '' : String(v), true); const k = s.indexOf('\u0000STOP'); if (k >= 0) { s = s.slice(0, k); stop = true; } if (pr != null) s = s.slice(0, pr); out += pad(s, fl, w); if (stop) break; continue; }
      if (cv === 'c') { out += pad(v == null || v === '' ? '' : [...String(v)][0], fl, w); continue; }
      if ('diouxX'.includes(cv)) { let n = toInt(v); let s; const neg = n < 0n;
        if (cv === 'd' || cv === 'i') s = (neg ? -n : n).toString(); else { if (neg) n = BigInt.asUintN(64, n); s = n.toString(cv === 'o' ? 8 : cv === 'u' ? 10 : 16); if (cv === 'X') s = s.toUpperCase(); }
        if (pr != null) s = s.padStart(pr, '0'); if (fl.includes('#') && cv === 'o' && s[0] !== '0') s = '0' + s; if (fl.includes('#') && /[xX]/.test(cv) && n !== 0n) s = (cv === 'x' ? '0x' : '0X') + s;
        if (cv === 'd' || cv === 'i') s = (neg ? '-' : fl.includes('+') ? '+' : fl.includes(' ') ? ' ' : '') + s;
        out += pad(s, pr != null ? fl.replace('0', '') : fl, w, true); continue; }
      { const x = toFlt(v); const p = pr == null ? 6 : pr; let s;
        if (cv === 'f' || cv === 'F') s = Math.abs(x).toFixed(p); else if (cv === 'e' || cv === 'E') { s = Math.abs(x).toExponential(p).replace(/e([+-])(\d)$/, 'e$10$2'); if (cv === 'E') s = s.toUpperCase(); } else { s = String(Number(Math.abs(x).toPrecision(p || 1))); }
        s = s.replace('.', ','); s = (x < 0 || Object.is(x, -0) ? '-' : fl.includes('+') ? '+' : fl.includes(' ') ? ' ' : '') + s; out += pad(s, fl, w, true); }
    }
    return { out, used };
  };
  let r = once(); o += r.out; let guard = 0;
  while (!stop && r.used && args.length > r.used && guard++ < 500) { args = args.slice(r.used); r = once(); o += r.out; }
  if (vname) { this.setv(vname, o); return { o: '', e, c: code }; }
  return { o, e, c: code };
};
BI.push('break', 'continue');

Shell.lexBash = lex; Shell.parseBash = parseAll;
})(typeof window !== 'undefined' ? window : globalThis);
