const fs=require('fs'),vm=require('vm'),D=process.argv[2];
const ctx={console}; ctx.window=ctx; ctx.globalThis=ctx; ctx.TextEncoder=TextEncoder; vm.createContext(ctx);
['shell.js','bash.js','bank.js','u1.js','u2.js','u3.js','u4.js','u5.js','u6.js','u7.js','u8.js','u9.js','u10.js','u11.js','sim.js','cmds.js','sim2.js','p3data.js','p3.js','p4data.js','p4.js'].filter(f=>fs.existsSync(D+'/'+f)).forEach(f=>vm.runInContext(fs.readFileSync(D+'/'+f,'utf8'),ctx,{filename:f}));
const app=fs.readFileSync(D+'/app.js','utf8'); const ev=app.slice(app.indexOf('function evalCheck'),app.indexOf('function termTask'));
vm.runInContext(ev+';this.evalCheck=evalCheck;',ctx);
const Sh=ctx.LinuxShell; let errs=0, nq=0, nt=0, nd=0; const ids=new Set();
const bad=(m)=>{errs++;console.log('ERR',m);};
const norm=s=>(s||'').trim().replace(/^\$\s*/,'').replace(/\s+/g,' ');
function checkQ(q,where){ nq++; const T=q.type||(q.o?'mc':'fill');
 if(q.id){ if(ids.has(q.id)) bad('dup id '+q.id); ids.add(q.id);}
 if(T==='mc'){ if(!q.o||!(q.a>=0&&q.a<q.o.length)) bad(where+' mc a'); }
 else if(T==='tf'){ if(typeof q.a!=='boolean') bad(where+' tf'); }
 else if(T==='multi'){ if(!Array.isArray(q.a)||q.a.some(i=>i>=q.o.length)) bad(where+' multi'); }
 else if(T==='fill'){ if(!q.blanks||q.blanks.some(b=>!b.a||!b.s)) bad(where+' fill'); }
 else if(T==='order'){ if(!q.items||q.items.length<2) bad(where+' order'); }
 else if(T==='match'){ if(!q.pairs||q.pairs.length<2) bad(where+' match'); }
 else if(T==='cmd'){ try{ if(!q.a.some(r=>new RegExp('^'+r+'$').test(norm(q.s)))) bad(where+' cmd sol no casa: '+q.s);}catch(e){bad(where+' cmd regex '+e.message);} }
 else if(T==='term'){ nt++; const sh=new Sh({setup:q.setup}); const pre=q.checks.map(c=>ctx.evalCheck(sh,c)); if(pre.every(Boolean)) bad(where+' term ya resuelto al inicio');
   const latch=new Set(); let solved=false; (q.sol||[]).forEach(c=>{ const o=sh.run(c); if(/error interno/.test(o)) bad(where+' error interno: '+c+' -> '+o); q.checks.forEach((ch,i)=>{ if((ch.t==='out'||ch.t==='cmd')&&ctx.evalCheck(sh,ch)) latch.add(i); }); if(q.checks.every((ch,i)=>latch.has(i)||ctx.evalCheck(sh,ch))) solved=true; });
   if(!solved) bad(where+' term NO se resuelve con sol: '+JSON.stringify(q.sol)+' fallan: '+q.checks.filter((ch,i)=>!(latch.has(i)||ctx.evalCheck(sh,ch))).map(c=>c.l).join(' | ')); }
 else bad(where+' tipo desconocido '+T);
}
ctx.UNITS.forEach(u=>{ u.lessons.forEach(l=>{ let k=0; l.steps.forEach((s,i)=>{ const w=l.id+'#'+i+'('+s.k+')';
  if(s.k==='q'||s.k==='predict') checkQ(Object.assign({},s,{id:null}),w);
  else if(s.k==='term') checkQ(Object.assign({type:'term'},s),w);
  else if(s.k==='demo'){ nd++; const sh=new Sh({setup:s.setup}); s.cmds.forEach((c,ci)=>{const o=sh.run(c); if(!(s.fail||[]).includes(ci)&&/error interno|orden no encontrada/.test(o)) bad(w+' demo '+c+' -> '+o);}); }
  else if(!['learn','trap','recap','sim'].includes(s.k)) bad(w+' paso desconocido'); }); });
 (u.bossQs||[]).forEach(q=>checkQ(q,u.id+' boss '+q.id)); (u.practice||[]).forEach(q=>checkQ(q,u.id+' practice '+q.id)); });
ctx.BANK.SIM.forEach(q=>checkQ(q,'sim '+q.id)); Object.values(ctx.BANK.BOSS).flat().forEach(q=>checkQ(q,'boss '+q.id));
// simulacro definitivo: 60 preguntas de test (10 por práctica), opciones en texto plano y lección de referencia existente
const LIDS=new Set(ctx.UNITS.flatMap(u=>u.lessons.map(l=>l.id))); const SD=ctx.SIMDEF||[]; if(SD.length!==110) bad('simdef: '+SD.length+' preguntas');
[1,2,3,4,5,6,7,8,9,10,11].forEach(t=>{ if(SD.filter(q=>q.t===t).length!==10) bad('simdef: P'+String(t).padStart(2,'0')+' no tiene 10'); });
SD.forEach(q=>{ const w='simdef '+q.id; checkQ(q,w); if(!['mc','multi'].includes(q.type)) bad(w+' tipo '+q.type); if(!LIDS.has(q.ref)) bad(w+' ref '+q.ref); if(!q.e) bad(w+' sin explicación');
  if(new Set(q.o).size!==q.o.length) bad(w+' opciones repetidas'); if(q.o.some(o=>/<\/?[a-z]+>|&[a-z]+;/.test(o))) bad(w+' html en opciones'); if(q.o.length>5) bad(w+' más de 5 opciones');
  if(q.type==='multi'&&(q.a.length<2||q.a.length>=q.o.length||new Set(q.a).size!==q.a.length)) bad(w+' multi mal formada'); });
console.log('simulacro definitivo',SD.length,'preguntas |',SD.filter(q=>q.type==='multi').length,'de varias respuestas |',SD.filter(q=>q.code).length,'con caso de terminal o árbol');
// 3.er parcial: roadmap, cuestiones, scripts y simulacros
{ const P=ctx.P3||{slots:[],tests:[],sims:[]}, PS=ctx.P3S||[]; const SL=new Set(P.slots.map(s=>s.id)), SI=new Set(PS.map(s=>s.id)), ids=new Set();
  if(P.slots.length!==10) bad('p3: '+P.slots.length+' bloques');
  P.slots.forEach(s=>{ s.refs.forEach(r=>{ if(!LIDS.has(r)) bad('p3 bloque '+s.id+' ref '+r); }); if(!s.traps.length||!s.check.length) bad('p3 bloque '+s.id+' vacío'); if(P.tests.filter(q=>q.r===s.id).length<3) bad('p3 bloque '+s.id+' con menos de 3 cuestiones'); });
  P.tests.forEach(q=>{ const w='p3 '+q.id; if(ids.has(q.id)) bad(w+' id repetido'); ids.add(q.id); checkQ(Object.assign({},q,{type:'mc'}),w);
    if(!SL.has(q.r)) bad(w+' bloque '+q.r); if(!LIDS.has(q.ref)) bad(w+' ref '+q.ref); if(!q.e) bad(w+' sin explicación'); if(q.o.length!==4) bad(w+' no tiene 4 opciones');
    if(!(q.a>=0&&q.a<q.o.length)) bad(w+' respuesta fuera de rango'); if(new Set(q.o).size!==q.o.length) bad(w+' opciones repetidas'); if(q.o.some(o=>/<\/?[a-z]+>/.test(o))) bad(w+' html en opciones');
    if(!['A','B','C','D','E','nueva'].includes(q.src)) bad(w+' origen '+q.src); });
  const fotos=P.tests.filter(q=>q.src!=='nueva').length; if(fotos!==25) bad('p3: '+fotos+' cuestiones oficiales (deben ser 25)');
  PS.forEach(s=>{ const w='p3 script '+s.id; if(!(s.lvl>=1&&s.lvl<=4)) bad(w+' nivel'); if(![7,8,9].includes(s.t)) bad(w+' práctica'); if(!s.enun.length||!s.salida||!s.sols.length||s.sols.some(x=>!/^#!\/bin\/bash/.test(x.code))) bad(w+' incompleto'); });
  P.sims.forEach(m=>{ if(m.sc.length!==2||!m.sc.every(id=>SI.has(id))) bad('p3 simulacro '+m.n+' scripts'); });
  console.log('3.er parcial',P.slots.length,'bloques |',P.tests.length,'cuestiones ('+fotos+' oficiales) |',PS.length,'scripts |',P.sims.length,'simulacros'); }
// 4.º parcial: roadmap, cuestiones, scripts y simulacros
{ const P=ctx.P4||{slots:[],tests:[],sims:[]}, PS=ctx.P4S||[]; const SL=new Set(P.slots.map(s=>s.id)), SI=new Set(PS.map(s=>s.id)), ids=new Set();
  if(P.slots.length!==10) bad('p4: '+P.slots.length+' bloques');
  P.slots.forEach(s=>{ s.refs.forEach(r=>{ if(!LIDS.has(r)) bad('p4 bloque '+s.id+' ref '+r); }); if(!s.traps.length||!s.check.length) bad('p4 bloque '+s.id+' vacío'); if(P.tests.filter(q=>q.r===s.id).length<3) bad('p4 bloque '+s.id+' con menos de 3 cuestiones'); });
  P.tests.forEach(q=>{ const w='p4 '+q.id; if(ids.has(q.id)) bad(w+' id repetido'); ids.add(q.id); checkQ(Object.assign({},q,{type:'mc'}),w);
    if(!SL.has(q.r)) bad(w+' bloque '+q.r); if(!LIDS.has(q.ref)) bad(w+' ref '+q.ref); if(!q.e) bad(w+' sin explicación'); if(q.o.length!==4) bad(w+' no tiene 4 opciones');
    if(!(q.a>=0&&q.a<q.o.length)) bad(w+' respuesta fuera de rango'); if(new Set(q.o).size!==q.o.length) bad(w+' opciones repetidas'); if(q.o.some(o=>/<\/?[a-z]+>/.test(o))) bad(w+' html en opciones'); });
  PS.forEach(s=>{ const w='p4 script '+s.id; if(!(s.lvl>=1&&s.lvl<=4)) bad(w+' nivel'); if(![7,8,9,10,11].includes(s.t)) bad(w+' práctica'); if(!s.enun.length||!s.salida||!s.sols.length||s.sols.some(x=>!/^#!\/bin\/bash/.test(x.code))) bad(w+' incompleto'); });
  P.sims.forEach(m=>{ if(m.sc.length!==2||!m.sc.every(id=>SI.has(id))) bad('p4 simulacro '+m.n+' scripts'); });
  P.tests.forEach(q=>{ const w='p4 '+q.id; if(!['nueva','of'].includes(q.src)) bad(w+' origen '+q.src); if(q.fr&&!SI.has(q.fr)) bad(w+' script '+q.fr+' que no existe'); });
  [['p3',ctx.P3S||[]],['p4',PS]].forEach(([k,L])=>L.forEach(s=>{ if(!['Oficial','Nuevo'].includes(s.src)) bad(k+' script '+s.id+' origen '+s.src); }));
  P.sims.forEach(m=>{ if(!m.sc.every(id=>(PS.find(x=>x.id===id)||{}).lvl===4)) bad('p4 simulacro '+m.n+' con scripts que no son del nivel de examen'); });
  PS.filter(x=>x.lvl===4&&x.id.startsWith('ex4-')).forEach(x=>{ if(!x.chk||x.chk.skip) bad('p4 '+x.id+' sin verificar'); });
  // resumen rápido: temas con refs válidas y enlace a la chuleta; cada fila con sintaxis, qué hace, ejemplo, trampa y salida comprobada (o el motivo de no tenerla)
  const SM=P.summary||{sec:[]}, CMDL=new Set((ctx.CMDS||[]).map(c=>c.t+' '+c.l)); if(SM.sec.length<9) bad('p4 resumen: '+SM.sec.length+' temas');
  SM.sec.forEach(s=>{ const w='p4 resumen '+s.id; if(!s.refs.length||s.refs.some(r=>!LIDS.has(r))) bad(w+' refs'); if(!CMDL.has(s.ch[0]+' '+s.ch[1])) bad(w+' enlace a la chuleta '+s.ch); if(!(s.rows||s.recipes||s.items)) bad(w+' vacío');
    (s.rows||[]).forEach((r,i)=>{ if(!r.s||!r.d||!r.x||!r.t) bad(w+' fila '+(i+1)+' incompleta'); if(r.o==null&&!r.nv) bad(w+' fila '+(i+1)+' sin salida'); if(r.o!=null&&!r.v) bad(w+' fila '+(i+1)+' salida sin comprobar'); });
    (s.recipes||[]).forEach(r=>{ if(!/^#!\/bin\/bash/.test(r.code)||!r.o||r.v!=='ok') bad(w+' receta '+r.name); }); });
  const smr=[].concat(...SM.sec.map(s=>s.rows||[])), smc=[].concat(...SM.sec.map(s=>s.recipes||[]));
  console.log('4.º parcial · resumen rápido',SM.sec.length,'temas |',smr.length,'filas ('+smr.filter(r=>r.v==='ok').length+' salidas y '+smr.filter(r=>r.v==='err').length+' errores comprobados, '+smr.filter(r=>r.nv).length+' sin comprobar) |',smc.length,'recetas comprobadas');
  const no=P.tests.filter(q=>q.src==='of').length, nso=PS.filter(s=>s.src==='Oficial').length;
  console.log('4.º parcial',P.slots.length,'bloques |',P.tests.length,'cuestiones ('+no+' oficiales) |',PS.length,'scripts ('+nso+' oficiales) |',P.sims.length,'simulacros'); }
console.log('lecciones',ctx.UNITS.map(u=>u.n+':'+u.lessons.length).join(' '),'| preguntas',nq,'| terminal',nt,'| demos',nd,'| errores',errs);
