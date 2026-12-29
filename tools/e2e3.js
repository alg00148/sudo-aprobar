const {JSDOM}=require('./jsd/node_modules/jsdom'); const fs=require('fs'); const D=process.argv[2];
let html=fs.readFileSync(D+'/index.html','utf8').replace(/<script src="[^"]+"><\/script>/g,'');
const dom=new JSDOM('<!doctype html><html><head></head><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window; const errs=[]; w.addEventListener('error',e=>errs.push(e.message));
w.matchMedia=()=>({matches:true}); w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=function(){};
w.TextEncoder=TextEncoder;
['shell.js','bash.js','bank.js','u1.js','u2.js','u3.js','u4.js','u5.js','u6.js','u7.js','u8.js','u9.js','u10.js','u11.js','sim.js','cmds.js','sim2.js','p3data.js','p3.js','p4data.js','p4.js','app.js'].filter(f=>fs.existsSync(D+'/'+f)).forEach(f=>{try{w.eval(fs.readFileSync(D+'/'+f,'utf8'))}catch(e){errs.push(f+': '+e.stack)}});
const $=s=>w.document.querySelector(s), $$=s=>[...w.document.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const tick=()=>new Promise(r=>setTimeout(r,60));
async function answer(s,root){ const inner=w.document.querySelector(root||'#pInner'); const T=s.type||(s.o?'mc':'fill');
   if(T==='mc'||T==='tf'){ const ans=T==='tf'?(s.a?0:1):s.a; const b=[...inner.querySelectorAll('.opt')].find(b=>+b.dataset.i===ans); click(b); }
   else if(T==='multi'){ const bs=[...inner.querySelectorAll('.opt')]; s.a.forEach(i=>click(bs.find(b=>+b.dataset.i===i))); click([...inner.querySelectorAll('.btn')].find(b=>b.textContent==='Comprobar')); }
   else if(T==='fill'){ [...inner.querySelectorAll('.blank input')].forEach((inp,k)=>inp.value=s.blanks[k].a[0]); click([...inner.querySelectorAll('.btn')].find(b=>b.textContent==='Comprobar')); }
   else if(T==='order'){ const bank=inner.querySelectorAll('.tiles')[1]; s.items.forEach((t,i)=>{ const b=[...bank.querySelectorAll('.tile')].find(x=>+x.dataset.i===i); click(b); }); click([...inner.querySelectorAll('.btn')].find(b=>b.textContent==='Comprobar')); }
   else if(T==='match'){ const cols=inner.querySelectorAll('.match .col'); s.pairs.forEach((p,i)=>{ click(cols[0].children[i]); const tmp=w.document.createElement('div'); tmp.innerHTML=p[1]; const r=[...cols[1].children].find(x=>x.innerHTML===tmp.innerHTML&&!x.classList.contains('done')); click(r); }); }
   else if(T==='cmd'){ const inp=inner.querySelector('.blank input'); inp.value=s.s; inp.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true})); }
   else if(T==='term'){ const inp=inner.querySelector('.termline input'); for(const c of s.sol){ inp.value=c; inp.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true})); } }
   await tick(); }
// motor de examen: responde todo (bien, salvo la primera de una respuesta si wrongFirst) y entrega
async function runEx(wrongFirst){ const SA=w.SA; let g=0, n=0;
  while(SA.ex.run() && g++<300){ const r=SA.ex.run(), id=r.ids[r.cur], q=SA.Q[id], T=q.type||(q.o?'mc':'fill');
    if(!(r.ans[id]!=null||r.done[id])){ n++;
      if(['mc','tf','multi'].includes(T)){ let k=T==='tf'?(q.a?0:1):q.a; if(wrongFirst&&n===1&&T==='mc') k=q.o.findIndex((_,i)=>i!==q.a); (Array.isArray(k)?k:[k]).forEach(i=>click($$('#sdQ .opt').find(b=>+b.dataset.i===i))); await tick(); if($('#exChk')&&!$('#exChk').disabled){ click($('#exChk')); await tick(); } }
      else await answer(q,'#sdQ'); }
    if(r.cur<r.ids.length-1){ click($('#sdNext')); await tick(); } else { click($('[data-a=send]')); await tick(); click($('.sdconf .btn.acc')); await tick(); await tick(); } }
  return n; }
const exCloseRes=async()=>{ const b=$$('#sdRB .btn').find(b=>b.textContent==='Cerrar'); if(b){ click(b); await tick(); } };
async function runSession(){ let g=0; while(!$('#player').hidden && g++<200){ if($('#pInner .result')) return true; const n=$('#pNext'); if(!n.disabled){ click(n); await tick(); continue; } const s=w.SA.cur(); if(!s) return false; await answer(s); if($('#pNext').disabled) return false; } return !!$('#pInner .result'); }
(async()=>{
 console.log('inicio:',$('#v-inicio').textContent.length>500?'ok':'VACIO', '| prompt:',$('#prompt').textContent.slice(0,30));
 for(const v of ['ruta','practicar','tarjetas','repaso','resueltas','parcial3','chuleta','ajustes','inicio']){ click($('.tab[data-view="'+v+'"]')); await tick(); if(!$('#v-'+v).textContent.trim()) errs.push('vista vacía '+v); }
 const SA=w.SA; let lessonsDone=0, stuck=[];
 for(const l of SA.LESSONS){
  SA.openLesson(l.id); await tick(); let guard=0;
  while(!$('#player').hidden && guard++<600){ if($('#pInner .result')) break;
   const nxt=$('#pNext');
   if(!nxt.disabled){ click(nxt); await tick(); continue; }
   const q=SA.Q; const inner=$('#pInner');
   const demoBtn=[...inner.querySelectorAll('.btn.acc')].find(b=>/Ejecutar/.test(b.textContent)); if(demoBtn){ click(demoBtn); await tick(); continue; }
   const step=l.steps.concat([]).find(()=>true); // placeholder
   const cur=w.__cur||null;
   // localizar paso actual por texto de la pregunta
   const qtxt=inner.querySelector('.qtxt'); const task=inner.querySelector('.task');
   const s=SA.cur();
   if(!s){ stuck.push(l.id+' sin paso identificable'); break; }
   const T=s.type||(s.o?'mc':'fill');
   if(T==='mc'||T==='tf'){ const ans=T==='tf'?(s.a?0:1):s.a; const b=[...inner.querySelectorAll('.opt')].find(b=>+b.dataset.i===ans); click(b); }
   else if(T==='multi'){ const bs=[...inner.querySelectorAll('.opt')]; s.a.forEach(i=>click(bs.find(b=>+b.dataset.i===i))); click([...inner.querySelectorAll('.btn')].find(b=>b.textContent==='Comprobar')); }
   else if(T==='fill'){ [...inner.querySelectorAll('.blank input')].forEach((inp,k)=>inp.value=s.blanks[k].a[0]); click([...inner.querySelectorAll('.btn')].find(b=>b.textContent==='Comprobar')); }
   else if(T==='order'){ const bank=inner.querySelectorAll('.tiles')[1]; s.items.forEach((t,i)=>{ const b=[...bank.querySelectorAll('.tile')].find(x=>+x.dataset.i===i); click(b); }); click([...inner.querySelectorAll('.btn')].find(b=>b.textContent==='Comprobar')); }
   else if(T==='match'){ const cols=inner.querySelectorAll('.match .col'); s.pairs.forEach((p,i)=>{ click(cols[0].children[i]); const tmp=w.document.createElement('div'); tmp.innerHTML=p[1]; const r=[...cols[1].children].find(x=>x.innerHTML===tmp.innerHTML&&!x.classList.contains('done')); click(r); }); }
   else if(T==='cmd'){ const inp=inner.querySelector('.blank input'); inp.value=s.s; inp.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true})); }
   else if(T==='term'){ const inp=inner.querySelector('.termline input'); for(const c of s.sol){ inp.value=c; inp.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true})); } }
   await tick();
   if($('#pNext').disabled){ stuck.push(l.id+' bloqueado en '+T+': '+(s.q||s.task).slice(0,60)); break; }
  }
  if($('#player').hidden||$('#pInner').querySelector('.result')) lessonsDone++;
  if(!$('#player').hidden) click($('#pClose'));
 }
 const st=SA.S(); console.log('no completadas:',SA.LESSONS.filter(l=>!(st.lessons[l.id]&&st.lessons[l.id].done)).map(l=>l.id+' en paso '+JSON.stringify((SA.cur()||{}).k)).join(', ')); console.log('lecciones completadas',lessonsDone,'/',SA.LESSONS.length,'| XP',st.xp,'| tarjetas',Object.keys(st.cards).length, '| fallos registrados',Object.values(st.cards).filter(c=>!c.ok).length);
 // v3: paleta, hoja de lección, saltos, prueba de nivel
 w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true})); await tick();
 const pin=$('.palette input'); if(!pin) errs.push('paleta no abre'); else { pin.value='pregunta 13'; pin.dispatchEvent(new w.Event('input')); console.log('paleta "pregunta 13":',$$('.pitem').length,'resultados, 1.º =',$('.pitem b')&&$('.pitem b').textContent); pin.value='umask'; pin.dispatchEvent(new w.Event('input')); console.log('paleta "umask":',$$('.pitem b').map(b=>b.textContent).slice(0,4).join(' | ')); click($('.sheetx')); await tick(); await tick(); await tick(); await tick(); }
 click($('.tab[data-view="ruta"]')); await tick(); console.log('ruta: unidades',$$('.unit').length,'| abiertas',$$('.unit.open').length,'| nodos',$$('.nbtn').length,'| chips salto',$$('.jumpbar .chip').length);
 const n1=$('.nbtn'); click(n1); await tick(); console.log('hoja de lección:',$('.sheet h3')?$('.sheet h3').textContent:'NO','| acciones:',$$('.sheetacts .btn').map(b=>b.textContent).join(' / ')); click($('.sheetx')); await tick(); await tick(); await tick(); await tick();
 const S0=SA.S(); const U4=SA.LESSONS.filter(l=>l.unit.id==='u4'); U4.forEach(l=>delete S0.lessons[l.id]);
 SA.unitTestOut(U4[0].unit); await tick(); const okT=await runSession(); console.log('prueba superar P04:',okT?'terminada':'ATASCADA','|',$('#pInner .result')&&$('#pInner .result .eyebrow').textContent,'| saltadas:',U4.filter(l=>S0.lessons[l.id]&&S0.lessons[l.id].skipped).length,'/',U4.length); click($('#pClose')); await tick();
 const U3=SA.LESSONS.filter(l=>l.unit.id==='u3'); U3.forEach(l=>delete S0.lessons[l.id]); const tgt=U3[5]; click($('.tab[data-view="ruta"]')); await tick(); SA.lessonSheet(tgt); await tick(); const jb=$$('.sheetacts .btn').find(b=>/Saltar aquí/.test(b.textContent)); console.log('nodo bloqueado ofrece salto:',!!jb); if(jb){ click(jb); await tick(); await runSession(); console.log('saltar aquí:',$('#pInner .result .eyebrow').textContent,'| saltadas P03:',U3.filter(l=>S0.lessons[l.id]&&S0.lessons[l.id].skipped).map(l=>l.id).join(',')); click($('#pClose')); await tick(); }
 SA.openLesson(tgt.id,{onlyPractice:true}); await tick(); console.log('solo ejercicios: 1.er paso =',SA.cur().k); click($('#pClose')); await tick();
 SA.startPlacement(); await tick(); const okP=await runSession(); console.log('prueba de nivel:',okP?'terminada':'ATASCADA','| filas',$$('#pInner .result tr').length-1,'| onboarded',SA.S().onboarded); click($('#pClose')); await tick();
 // P06 específico
 click($('.tab[data-view="practicar"]')); await tick();
 const det=$('#v-practicar details.more'); const bank6=[...det.querySelectorAll('.mode')].find(b=>/P06/.test(b.textContent)); console.log('modo banco P06:', bank6?bank6.querySelector('p').textContent.slice(0,60):'NO');
 click(bank6); await tick(); console.log('tarjetas banco P06:', $$('#v-practicar .qcard').length);
 click([...$$('#v-practicar .linkbtn')].find(b=>/Todos los modos/.test(b.textContent))); await tick();
 const retos=[...$$('#v-practicar .mode')].find(b=>/Retos/.test(b.textContent)); click(retos); await tick();
 const panel=[...$$('#v-practicar .panel')].find(p=>/Cuentas/.test(p.textContent)); let bad=0; for(let i=0;i<60;i++){ click(panel.querySelector('.row .btn')); const n=panel.querySelectorAll('.opt').length; if(n<3) bad++; } console.log('reto cuentas: 60 generados, con <3 opciones:', bad, '| ejemplo:', panel.querySelector('.qtxt').textContent.slice(0,90));
 const S1=SA.S(); const U6=SA.LESSONS.filter(l=>l.unit.id==='u6'); U6.forEach(l=>delete S1.lessons[l.id]); SA.unitTestOut(U6[0].unit); await tick(); const ok6=await runSession(); console.log('superar P06:', ok6?'terminada':'ATASCADA', '| saltadas', U6.filter(l=>S1.lessons[l.id]&&S1.lessons[l.id].skipped).length,'/',U6.length); click($('#pClose')); await tick();
 click($('.tab[data-view="chuleta"]')); await tick(); console.log('chuleta tiene P06:', /P06 · Órdenes/.test($('#v-chuleta').textContent));
 click($('.tab[data-view="tarjetas"]')); await tick(); console.log('chip P06 en tarjetas:', [...$$('#v-tarjetas .chip')].some(c=>c.textContent==='P06'));
 // P01: reto de VirtualBox, superar P01 y simulador de hardware
 click($('.tab[data-view="practicar"]')); await tick(); click([...$$('#v-practicar .mode')].find(b=>/Retos/.test(b.textContent))); await tick();
 const pvm=[...$$('#v-practicar .panel')].find(p=>/VirtualBox/.test(p.textContent)); let badv=0; for(let i=0;i<60;i++){ click(pvm.querySelector('.row .btn')); if(pvm.querySelectorAll('.opt').length<3) badv++; } console.log('reto VirtualBox: 60 generados, con <3 opciones:', badv, '| ejemplo:', pvm.querySelector('.qtxt').textContent.slice(0,80));
 const U1=SA.LESSONS.filter(l=>l.unit.id==='u1'); U1.forEach(l=>delete S1.lessons[l.id]); SA.unitTestOut(U1[0].unit); await tick(); const ok1=await runSession(); console.log('superar P01:', ok1?'terminada':'ATASCADA', '| saltadas', U1.filter(l=>S1.lessons[l.id]&&S1.lessons[l.id].skipped).length,'/',U1.length); click($('#pClose')); await tick();
 SA.openLesson('l1-5'); await tick(); let gs=0; while(SA.cur() && SA.cur().k!=='sim' && gs++<20){ if($('#pNext').disabled) await answer(SA.cur()); click($('#pNext')); await tick(); }
 const sb=$('#pInner .simbox'), rg=sb.querySelectorAll('input[type=range]'), setv=(i,v)=>{ rg[i].value=v; rg[i].dispatchEvent(new w.Event('input',{bubbles:true})); }; setv(0,4096); setv(1,2); setv(2,25);
 console.log('sim hardware:', [...sb.querySelectorAll('.simout li')].map(li=>li.textContent).join(' | '), '| pie:', $('#pFb').textContent); click($('#pClose')); await tick();
 // packs de parcial
 click($('.tab[data-view="ruta"]')); await tick(); click($('.pathseg button[data-mode="packs"]')); await tick();
 console.log('packs: tarjetas', $$('.pcard').length, '| nodos', $$('.tl .orb').length, '| cofres', $$('.tl .chest:not(.trophy)').length, '| título', $('.phero h1').textContent);
 click($('.pcard[data-pack="p2"]')); await tick(); console.log('pack 2.º parcial:', $('.phero h1').textContent, '| unidades', [...$$('.tl .tlhead b')].map(b=>b.textContent).join(','), '| nodos', $$('.tl .orb').length);
 click($('.phero [data-act="mark"]')); await tick(); console.log('marcar p2:', JSON.stringify({done:SA.packs.get('p2').done, fecha:!!SA.packs.get('p2').doneAt, logro:!!SA.S().badges.pack2}), '| botón ahora:', $('.phero [data-act="mark"]').textContent);
 click($('.phero [data-act="mark"]')); await tick(); console.log('desmarcar p2:', JSON.stringify({done:SA.packs.get('p2').done, fecha:SA.packs.get('p2').doneAt, logro:!!SA.S().badges.pack2}), '| botón ahora:', $('.phero [data-act="mark"]').textContent);
 click($('.pcard[data-pack="p1"]')); await tick(); click($('.phero [data-act="mark"]')); await tick(); click($('.phero [data-act="pin"]')); await tick();
 const ready=$('.chest.ready .cic'), xp0=SA.S().xp; if(ready){ click(ready); await tick(); } console.log('p1 marcado:', SA.packs.get('p1').done, '| cofre listo abierto da XP:', ready? SA.S().xp>xp0 : 'ninguno listo', '| cofres abiertos', $$('.tl .chest.open:not(.trophy)').length);
 SA.packs.exam('p1'); await tick(); const exu=new Set(SA.ex.run().ids.map(id=>SA.Q[id].unit)); await runEx();
 console.log('examen p1: unidades', [...exu].sort().join(','), '| guardado con pack:', SA.S().exams.slice(-1)[0].pk); await exCloseRes();
 click($('.tab[data-view="inicio"]')); await tick(); console.log('inicio muestra pack activo:', !!$('#v-inicio .packhome.beam'), '|', $('#v-inicio .packhome h3')?$('#v-inicio .packhome h3').textContent:'');
 click($('.tab[data-view="ruta"]')); await tick(); click($('.pathseg button[data-mode="classic"]')); await tick(); console.log('ruta clásica intacta: unidades', $$('.unit').length, '| nodos', $$('.nbtn').length, '| chips', [...$$('.jumpbar .chip')].map(c=>c.textContent.split(' ')[0]).join(','));
 // examen
 click($('.tab[data-view="practicar"]')); await tick();
 SA.openSession('Examen', Object.keys(SA.Q).filter(id=>SA.Q[id].type==='mc').slice(0,5),'exam'); await tick(); console.log('examen: va al motor', !!SA.ex.run(), '| celdas', $$('#sdGrid .sdc').length);
 await runEx();
 console.log('examen:', $('.sdnota b')?$('.sdnota b').textContent:'SIN RESULTADO');
 await exCloseRes(); click($('.tab[data-view="inicio"]')); await tick();
 // v6: misiones, calendario, tema, tarjetas
 const qs=$$('#v-inicio .quest'), rdy=$('#v-inicio .qchest.ready'); const xp6=SA.S().xp; if(rdy){ click(rdy); await tick(); }
 console.log('misiones:', qs.length, '| cofre listo abierto:', rdy?(SA.S().xp-xp6)+' XP, recogidas '+Object.keys(SA.S().daily.got).length:'ninguno listo', '| progreso', JSON.stringify({ok:SA.S().daily.ok,les:SA.S().daily.les,perf:SA.S().daily.perf}), '| semana', $$('#v-inicio .wd').length, 'días, hoy', $('#v-inicio .wd.now')?'marcado':'NO', '| indicador pestaña', !!$('.tabs .tabind'), '| iconos', $$('.tab svg').length);
 click($('.tab[data-view="ajustes"]')); await tick(); const th=$('#setTheme'); th.value='dark'; th.dispatchEvent(new w.Event('change')); const thD=w.document.documentElement.dataset.theme; th.value=''; th.dispatchEvent(new w.Event('change')); console.log('tema oscuro:', thD, '| vuelve a auto:', w.document.documentElement.dataset.theme===undefined);
 click($('.tab[data-view="tarjetas"]')); await tick(); const c0=SA.S().daily.cards; click($('#v-tarjetas .fcard')); await tick(); const flp=!!$('#v-tarjetas .fcard.flipin'); click($('#v-tarjetas .okb')); await tick(); console.log('tarjetas: cajas', $$('#v-tarjetas .lbox').length, '| giro animado', flp, '| contador misión', c0, '->', SA.S().daily.cards);
 click($('.tab[data-view="inicio"]')); await tick();
 // v7: simulacro definitivo (navegación libre, panel, en blanco, nota con −1/3)
 { let SD=[]; const key=k=>{ w.document.body.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true})); }, cur=()=>SA.ex.run().cur;
   const by=i=>$$('#sdQ .opt').find(b=>+b.dataset.i===i);
   const pick=(q,ok)=>{ if(q.type==='multi') (ok?q.a:[q.a[0]]).forEach(i=>click(by(i))); else click(by(ok?q.a:q.o.findIndex((_,i)=>i!==q.a))); };
   const cta=$('#v-inicio .sdcta .btn'); click(cta); await tick(); click($('#sdBtns .btn')); await tick(); SD=SA.ex.run().ids.map(id=>SA.Q[id]);
   console.log('simdef: inicio con acceso', !!cta, '| celdas', $$('#sdGrid .sdc').length, '|', $('#sdCnt').textContent);
   for(let i=0;i<10;i++){ pick(SD[i],true); await tick(); click($('#sdNext')); await tick(); }
   click($('[data-a=exit]')); await tick(); const saved=SA.ex.run(); console.log('simdef: salir guarda', !!saved, '| actual', saved&&saved.cur+1, '| respondidas', saved&&Object.keys(saved.ans).length, '| cerrado', !$('#sdx'));
   click($('.tab[data-view="practicar"]')); await tick(); const card=$$('#v-practicar .mode').find(m=>/Simulacro definitivo/.test(m.textContent)); console.log('simdef: tarjeta en Practicar', card?card.querySelector('.cnt').textContent:'NO');
   click(card); await tick(); const cont=$('#sdBtns .btn'); console.log('simdef: intro ofrece', cont.textContent); click(cont); await tick(); console.log('simdef: retoma en', cur()+1);
   for(let i=10;i<60;i++){ if(cur()!==i){ console.log('simdef: DESORDEN', cur(), i); break; } const q=SD[i];
     if(i<36) pick(q,true); else if(i<54) pick(q,false);
     else if(i===54){ pick(q,true); await tick(); if(q.type==='multi') q.a.forEach(k=>click(by(k))); else pick(q,true); }
     else if(i===55){ pick(q,true); await tick(); click($('[data-a=blank]')); }
     await tick(); if(i<59){ click($('#sdNext')); await tick(); } }
   key('ArrowLeft'); await tick(); const back=cur(); click($$('#sdGrid .sdc')[4]); await tick(); const kept=$$('#sdQ .opt[aria-pressed=true]').length; key('m'); await tick();
   console.log('simdef: ← va a', back+1, '| salto a 5:', cur()+1, 'conserva respuesta', kept>0, '| marcada', $$('#sdGrid .sdc')[4].classList.contains('f'), '| celdas respondidas', $$('#sdGrid .sdc.a').length, '|', $('#sdCnt').textContent);
   key('ArrowRight'); await tick(); key('ArrowRight'); await tick(); console.log('simdef: → → llega a', cur()+1);
   click($('[data-a=send]')); await tick(); const conf=$('.sdconf'); console.log('simdef: confirmación', conf?conf.querySelector('.sdcsum').textContent.replace(/\s+/g,' '):'NO', '|', conf?conf.querySelectorAll('p')[0].textContent:'');
   click($$('.sdconf .btn').find(b=>/Entregar/.test(b.textContent))); await tick(); await tick();
   const ex=SA.S().exams.slice(-1)[0]; console.log('simdef: nota', $('.sdnota b').textContent, '| fórmula', $('.sdform').textContent, '| guardado', JSON.stringify(ex), '| en curso', SA.ex.run());
   const errsDef=Object.keys(SA.S().cards).filter(id=>/^def-/.test(id)&&!SA.S().cards[id].ok).length; click($$('#sdF .chip').find(c=>/En blanco/.test(c.textContent))); await tick();
   console.log('simdef: al banco de falladas', errsDef, '| banco', SA.bank.pool('ko',[1,2,3,4,5,6,7,8,9],'all').filter(id=>/^def-/.test(id)).length, '| filtro en blanco', $$('#sdL .sdrc').length, '| marcas', $$('#sdL .sdrc .you').length>0, '| logro', !!SA.S().badges.def);
   click($$('#sdRB .btn').find(b=>b.textContent==='Cerrar')); await tick(); const card2=$$('#v-practicar .mode').find(m=>/Simulacro definitivo/.test(m.textContent)); console.log('simdef: tras cerrar', !$('#sdx'), '|', card2&&card2.querySelector('.cnt').textContent);
   click($('.tab[data-view="inicio"]')); await tick(); }
 // v8: simulacro definitivo filtrado por parciales (1.º = P02-P04, 2.º = P01, P05, P06) y por temas
 { const chip=t=>$$('.sdsel .chip').find(c=>c.textContent.startsWith(t)), byI=i=>$$('#sdQ .opt').find(b=>+b.dataset.i===i);
   click($('#v-inicio .sdcta .btn')); await tick();
   const on=()=>$$('#sdTem .chip[aria-pressed=true]').map(c=>c.textContent).join(',');
   if($$('#sdPar .chip')[0].getAttribute('aria-pressed')!=='true') click($$('#sdPar .chip')[0]); await tick();
   click(chip('1.er parcial')); await tick(); const n1=$('#sdN').textContent; click(chip('2.º parcial')); await tick(); const n2=$('#sdN').textContent+' (combinados: '+on()+')'; click(chip('1.er parcial')); await tick();
   const t2=on(); click(chip('P05')); await tick(); const tq=$('#sdN').textContent+' ['+on()+'] parcial marcado: '+$$('#sdPar .chip[aria-pressed=true]').length;
   click(chip('P01')); await tick(); click(chip('P06')); await tick(); const vacio=$('#sdN').textContent+' | botón desactivado '+$('#sdGo').disabled;
   console.log('parciales:', n1, '|', n2, '| temas del 2.º:', t2, '| quitar P05:', tq, '| sin temas:', vacio);
   click(chip('1.er parcial')); await tick(); click($('#sdGo')); await tick();
   const run=SA.ex.run(); console.log('1.er parcial: celdas', $$('#sdGrid .sdc').length, '| temas', [...new Set(run.ids.map(id=>SA.Q[id].t))].join(','), '| cabecera', $('.sdttl span').textContent, '|', $('#sdQ .eyebrow').textContent);
   for(let i=0;i<3;i++){ const q=SA.Q[run.ids[i]]; (q.type==='multi'?q.a:[q.a]).forEach(k=>click(byI(k))); await tick(); click($('#sdNext')); await tick(); }
   click($('[data-a=send]')); await tick(); click($$('.sdconf .btn').find(b=>/Entregar/.test(b.textContent))); await tick(); await tick();
   console.log('1.er parcial: nota', $('.sdnota b').textContent, '|', $('.sdform').textContent, '| guardado', JSON.stringify(SA.S().exams.slice(-1)[0]), '| prácticas', $$('.sdby div').length, '| repetir', $$('#sdRB .btn')[0].textContent);
   click($$('#sdRB .btn').find(b=>b.textContent==='Cerrar')); await tick(); click($('.tab[data-view="inicio"]')); await tick();
   click($('#v-inicio .sdcta .btn')); await tick(); console.log('selección recordada:', $('#sdN').textContent, '|', $('#sdBest').textContent); click($('[data-a=close]')); await tick(); }
 // v10: copia de seguridad del progreso en un archivo (capacidad downloads simulada) y restauración
 { let got=null; w.claude={ use: async n => n==='downloads' ? { save: async r => { got=r; return { status:'saved' }; } } : null };
   const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>(a[x]=v[x],a),{}):v);
   click($('.tab[data-view="ajustes"]')); await tick(); const xp0=SA.S().xp, nl0=Object.keys(SA.S().lessons).length, ne0=SA.S().exams.length;
   console.log('copia: panel', !!$('.bkpanel'), '|', $('#bkLast').textContent);
   click($('#bkSave')); await tick(); await tick(); const j=got&&JSON.parse(got.data);
   console.log('copia: archivo', got&&got.filename, '| app', j&&j.app, '| xp', j&&j.state.xp===xp0, '| lecciones', j&&Object.keys(j.state.lessons).length===nl0, '| simulacro', !!(j&&j.state.sdLast), '|', $('#bkLast').textContent.slice(0,22));
   const prev=Object.assign({},SA.S(),{lastBackup:0}); click($('#resetBtn')); await tick(); click($$('#resetRow .btn').find(b=>/Sí, borrar/.test(b.textContent))); await tick();
   console.log('copia: tras borrar xp', SA.S().xp, '| no válido', SA.backup.load('{"hola":1}','x.json'), SA.backup.parse('no es json'), '|', $$('.toast').slice(-1)[0].textContent);
   SA.backup.load(got.data, got.filename); await tick(); const conf=$('.bkconf'); console.log('copia: confirmación', conf?conf.querySelector('.bkcmp').textContent.replace(/\s+/g,' '):'NO');
   click($$('.bkconf .btn').find(b=>b.textContent==='Cargar la copia')); await tick(); await tick(); const now=SA.S();
   console.log('copia: restaurada xp', now.xp===xp0, '| lecciones', Object.keys(now.lessons).length===nl0, '| exámenes', now.exams.length===ne0, '| idéntica', canon(Object.assign({},now,{lastBackup:0,savedAt:0}))===canon(Object.assign(prev,{savedAt:0})), '| cabecera', $('#xpTxt')?$('#xpTxt').textContent:'');
   delete w.claude; click($('.tab[data-view="inicio"]')); await tick(); }
 // v11: guardado automático en la cuenta (capacidades db y user simuladas) y carga de la copia más reciente
 { const store={}, P='data/users/u_prueba/progreso'; let fail=false, writes=0;
   const db={ doc: p => ({ get: async () => ({ exists: p in store, data: () => store[p] }), set: async d => { if(fail) throw { code:'unavailable', message:'x' }; writes++; store[p]=JSON.parse(JSON.stringify(d)); } }) };
   w.claude={ use: async n => n==='db' ? db : n==='user' ? { id: async () => 'u_prueba' } : null };
   const wait=ms=>new Promise(r=>setTimeout(r,ms));
   await SA.sync.start(); console.log('auto: primera subida', !!store[P], '| xp', store[P]&&store[P].state.xp===SA.S().xp, '| fecha', store[P]&&store[P].savedAt===SA.S().savedAt);
   click($('.tab[data-view="ajustes"]')); await tick(); console.log('auto: panel', $$('.sylist li').map(l=>l.className+':'+l.querySelector('b').textContent).join(' · '), '| cuenta', $$('.sylist li span')[1].textContent);
   const s0=store[P].savedAt, w0=writes; click($('#pSound')); await tick(); click($('#pSound')); await tick(); console.log('auto: antes de la pausa', writes===w0);
   await wait(1500); console.log('auto: tras la acción', writes-w0, 'escritura(s) | más reciente', store[P].savedAt>s0, '| sonido', store[P].state.sound===SA.S().sound);
   const fut=Date.now()+60000; store[P]={ app:'sudo-aprobar', v:1, savedAt:fut, state:Object.assign(JSON.parse(JSON.stringify(SA.S())),{ xp:4242, savedAt:fut }) };
   await SA.sync.start(); await tick(); console.log('auto: de otro dispositivo xp', SA.S().xp, '|', $$('.notice').slice(-1)[0].textContent.slice(0,40), '| localStorage', JSON.parse(w.localStorage.getItem('sudoaprobar-v2')).xp);
   store[P]=Object.assign(store[P],{ savedAt:1000, state:Object.assign(store[P].state,{ xp:1, savedAt:1000 }) }); await SA.sync.start();
   console.log('auto: copia antigua ignorada xp', SA.S().xp, '| la cuenta recibe la local', store[P].state.xp);
   fail=true; SA.save(); await SA.sync.flush(); console.log('auto: fallo de red →', $$('.sylist li span')[1].textContent); fail=false; SA.save(); await SA.sync.flush(); console.log('auto: recuperado →', $$('.sylist li span')[1].textContent.slice(0,16));
   delete w.claude; click($('.tab[data-view="inicio"]')); await tick(); }
 // v11: guardado automático en un archivo del ordenador (File System Access simulado)
 { let perm='granted', buf=''; const fh={ name:'sudo-aprobar-progreso.json', content:'', queryPermission: async () => perm, requestPermission: async () => (perm='granted'),
     getFile: async () => ({ text: async () => fh.content }), createWritable: async () => ({ write: async d => { buf=d; }, close: async () => { fh.content=buf; } }) };
   w.showSaveFilePicker=async()=>fh; const wait=ms=>new Promise(r=>setTimeout(r,ms)); const J=()=>JSON.parse(fh.content);
   click($('.tab[data-view="ajustes"]')); await tick(); console.log('archivo: botones', $$('#syBtns .btn').map(b=>b.textContent).join(' · '));
   click($('#syNew')); await wait(150); console.log('archivo: creado', J().app, '| xp', J().state.xp===SA.S().xp, '|', $$('.sylist li')[2].className, $$('.sylist li span')[2].textContent.slice(0,40), '|', $$('#syBtns .btn').map(b=>b.textContent).join(' · '));
   const a0=J().savedAt; click($('#pSound')); await tick(); await wait(1500); console.log('archivo: tras la acción se reescribe', J().savedAt!==a0, '| sonido', J().state.sound===SA.S().sound);
   const fut=Date.now()+120000, st=Object.assign(J().state,{ xp:777, savedAt:fut }); fh.content=JSON.stringify({ app:'sudo-aprobar', v:1, savedAt:new Date(fut).toISOString(), state:st });
   await SA.sync.start(); await tick(); console.log('archivo: al reabrir carga xp', SA.S().xp, '|', $$('.notice').slice(-1)[0].textContent.slice(0,45));
   perm='prompt'; click($('.tab[data-view="inicio"]')); await tick(); await SA.sync.start(); await tick(); const bn=$('#v-inicio .sybanner'); console.log('archivo: tras reiniciar sin permiso, aviso', !!bn, bn?'| '+bn.querySelector('b').textContent:'');
   click(bn.querySelector('.btn')); await wait(150); console.log('archivo: permiso dado, aviso', !!$('#v-inicio .sybanner'), '| estado', SA.sync.state().fhOk);
   SA.save(); await SA.sync.flush(); console.log('archivo: sigue guardando', J().state.savedAt===SA.S().savedAt);
   delete w.showSaveFilePicker; await SA.sync.start(); }
 // v13: sin racha en exámenes, chuleta filtrable y repaso rápido
 { SA.openSession('Examen sin racha', Object.keys(SA.Q).filter(id=>SA.Q[id].type==='mc').slice(0,6),'exam'); await tick(); const combo=$$('#sdx .combo').length;
   await runEx(); console.log('v13 examen: racha visible', combo, 'veces | resultado', !!$('.sdnota')); await exCloseRes();
   const firsts={}; for(let k=0;k<30;k++){ SA.openSession('baraja', [Object.keys(SA.Q).find(id=>SA.Q[id].type==='mc'&&SA.Q[id].o.length===4)],'mix'); await tick(); const p=+$('#pInner .opt').dataset.i; firsts[p]=(firsts[p]||0)+1; click($('#pClose')); await tick(); }
   console.log('v13 baraja: posiciones de la 1.ª opción', JSON.stringify(firsts));
   click($('.tab[data-view="chuleta"]')); await tick(); const V=$('#v-chuleta');
   if(V.querySelectorAll('.chseg [aria-selected="true"]')[0].textContent!=='Órdenes y opciones') click(V.querySelectorAll('.chseg button')[0]); await tick();
   const chips=()=>$$('#v-chuleta .chf .filters .chip'); console.log('v13 chuleta: prácticas', chips().map(c=>c.textContent.replace(/\s+/g,' ')).join(' | '), '| tarjetas', $$('#v-chuleta .cmdc').length);
   click(chips().find(c=>/^P04/.test(c.textContent))); await tick(); const les=$$('#v-chuleta .chles .chip'); console.log('v13 chuleta P04: lecciones', les.map(c=>c.textContent.replace(/\s+/g,' ')).join(' | '), '| tarjetas', $$('#v-chuleta .cmdc').length);
   click(les.find(c=>/find/.test(c.textContent))); await tick(); console.log('v13 chuleta P04 · find:', $$('#v-chuleta .cmdc h3').map(h=>h.textContent).join(', '), '|', $('#v-chuleta .chcnt').textContent, '| filas', $$('#v-chuleta .cmdo tr').length);
   click($$('#v-chuleta .chf .filters .chip')[0]); await tick(); const q=$('#v-chuleta .chq'); q.value='purge'; q.dispatchEvent(new w.Event('input')); await new Promise(r=>setTimeout(r,250));
   console.log('v13 chuleta busca «purge»:', $$('#v-chuleta .cmdc h3').map(h=>h.textContent).join(', '), '|', $('#v-chuleta .chcnt').textContent);
   q.value='zzzz'; q.dispatchEvent(new w.Event('input')); await new Promise(r=>setTimeout(r,250)); console.log('v13 chuleta sin resultados:', !!$('#v-chuleta .chempty'));
   q.value=''; q.dispatchEvent(new w.Event('input')); await new Promise(r=>setTimeout(r,250));
   click(V.querySelectorAll('.chseg button')[1]); await tick(); console.log('v13 chuleta «Lo que más cae»:', $$('#v-chuleta .cheat > *').length, 'bloques'); click($('#v-chuleta .chseg button')); await tick();
   click($('.tab[data-view="repaso"]')); await tick(); console.log('v13 repaso: tarjetas', $$('#v-repaso .rqcard h3').map(h=>h.textContent).join(' | '), '| ámbitos', $$('#v-repaso .rqsc .chip').length, '| por qué', !!$('#v-repaso .rqwhy'));
   console.log('v13 repaso: opciones repasables', SA.repaso.items([1,2,3,4,5,6]).length);
   const rq0=Object.keys(SA.S().rq||{}).length; click($('#v-repaso .rqmain .btn')); await tick(); const kinds={}; let n=0, wrong=0;
   while(!$('#player').hidden && n++<60){ if($('#pInner .result')) break; const nx=$('#pNext'); if(!nx.disabled){ click(nx); await tick(); continue; } const s=SA.cur(); kinds[s.type]=(kinds[s.type]||0)+1;
     if(wrong<1 && s.type==='mc'){ wrong++; const wb=[...$$('#pInner .opt')].find(b=>+b.dataset.i!==s.a); if(!wb){ console.log('DEBUG ráfaga sin opción', s.id, s.type, $('#pInner').innerHTML.slice(0,600)); await answer(s); continue; } click(wb); await tick(); continue; } await answer(s); }
   console.log('v13 ráfaga:', $('#pInner .result')?'terminada':'ATASCADA', '| tipos', JSON.stringify(kinds), '| fichas nuevas', Object.keys(SA.S().rq).length-rq0, '| fallo repetido', Object.values(SA.S().rq).some(c=>c.w>0&&c.b>0)); click($('#pClose')); await tick();
   SA.repaso.dump(); await tick(); const sh=$('.rqdump'); $('#rqTxt',sh).value='cp -r copia directorios y -p conserva'; click([...sh.querySelectorAll('.btn')].find(b=>/Comparar/.test(b.textContent))); await tick();
   const lis=$$('.rqchk li[data-k]'); console.log('v13 vaciado: puntos', lis.length, '| marcados solos', lis.filter(l=>l.querySelector('input').checked).length);
   const before=Object.keys(SA.S().rq).length; click([...$$('.rqdump .btn')].find(b=>/Sólo guardar/.test(b.textContent))); await tick(); console.log('v13 vaciado: fichas tras guardar', Object.keys(SA.S().rq).length-before, 'nuevas');
   click($('.tab[data-view="inicio"]')); await tick(); }
 // v14: pestaña de preguntas resueltas (capturas del 2.º parcial) y su simulacro
 { const C=SA.cap.list(); click($('.tab[data-view="resueltas"]')); await tick(); const V=$('#v-resueltas'); const chip=re=>$$('#v-resueltas .rsf .chip').find(c=>re.test(c.textContent));
   if(chip(/Tapar/).getAttribute('aria-pressed')==='true'){ click(chip(/Tapar/)); await tick(); }
   if(chip(/^Todas/).getAttribute('aria-pressed')!=='true'){ click(chip(/^Todas/)); await tick(); }
   const want=C.filter(q=>q.type==='mc'||q.type==='multi').reduce((n,q)=>n+(q.type==='multi'?q.a.length:1),0);
   console.log('v14 resueltas: tarjetas', $$('#v-resueltas .rscard').length, 'de', C.length, '| filtros', $$('#v-resueltas .rsf .chip').map(c=>c.textContent.replace(/\s+/g,' ')).join(' | '), '| correctas marcadas', $$('#v-resueltas .opt.right').length, 'de', want, '| respuestas modelo', $$('#v-resueltas .rsmodel').length, '| avisos', $$('#v-resueltas .rsnote').length);
   const bad=C.filter(q=>q.type==='mc'||q.type==='multi').filter(q=>{ const r=[...$('#rs-'+q.n).querySelectorAll('.opt.right')].map(o=>+o.dataset.i).sort(); return r.join()!==[].concat(q.a).sort().join(); }); console.log('v14 resueltas: marcadas distintas de la clave', bad.map(q=>q.n));
   for(const [re,n] of [[/^P01/,24],[/^P05/,26],[/^P06/,23]]){ click(chip(re)); await tick(); const ts=new Set($$('#v-resueltas .rscard .chtag').map(t=>t.textContent)); console.log('v14 filtro', re.source.slice(1), ':', $$('#v-resueltas .rscard').length, '(esperadas '+n+') | prácticas', [...ts].join(','), '| botón', $('#rsGo').textContent); }
   click(chip(/Tapar/)); await tick(); const c1=$('#v-resueltas .rscard'); console.log('v14 tapar: soluciones visibles', $$('#v-resueltas .rssol').filter(s=>!s.hidden).length, '| correctas a la vista', $$('#v-resueltas .opt.right').length, '| botones', $$('#v-resueltas .rsshow').length);
   click(c1.querySelector('.rsshow')); await tick(); const c1b=$('#'+c1.id); console.log('v14 tapar: tras «Ver solución»', !c1b.querySelector('.rssol').hidden, '| correctas', c1b.querySelectorAll('.opt.right').length);
   // v15: con las soluciones tapadas se responde en la tarjeta y dice si está bien o mal
   const card=n=>$('#rs-'+n), Qn=n=>SA.Q['s2-'+n], cards0=Object.keys(SA.S().cards).length;
   const k57=card(57); click([...k57.querySelectorAll('.opt')].find(b=>+b.dataset.i!==Qn(57).a)); await tick();
   console.log('v15 tapar mc fallada:', k57.className.includes('ko'), '|', k57.querySelector('.rsverd').textContent, '| marca correcta', k57.querySelectorAll('.opt.right').length, '| letras', [...k57.querySelectorAll('.opt .k')].map(k=>k.textContent).join(''), '| sin «ver solución»', !k57.querySelector('.rsshow'));
   const k58=card(58); click([...k58.querySelectorAll('.opt')].find(b=>+b.dataset.i===Qn(58).a)); await tick(); console.log('v15 tapar mc acertada:', k58.className.includes(' ok'), '|', k58.querySelector('.rsverd').textContent);
   const k51=card(63); [0,1].forEach(i=>click([...k51.querySelectorAll('.opt')].find(b=>+b.dataset.i===i))); click([...k51.querySelectorAll('.btn')].find(b=>b.textContent==='Comprobar')); await tick(); console.log('v15 tapar varias:', k51.className.includes('ko'), '|', k51.querySelector('.rsverd').textContent);
   const k71=card(71), i71=k71.querySelector('.blank input'); i71.value='chage -I 150 -m 15 -W 7 yomelogo'; i71.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true})); await tick(); console.log('v15 tapar orden escrita:', k71.className.includes(' ok'), '|', k71.querySelector('.rsverd').textContent);
   const k56=card(56), bk=k56.querySelectorAll('.tiles')[1]; for(const t of Qn(56).items) click([...bk.querySelectorAll('.tile')].find(x=>x.textContent===t)); click([...k56.querySelectorAll('.btn')].find(b=>b.textContent==='Comprobar')); await tick(); console.log('v15 tapar ordenar:', k56.className.includes(' ok'), '| aviso', !!k56.querySelector('.rsnote'), '| lección', !!k56.querySelector('.sdles'));
   const k70=card(70); console.log('v15 tapar desarrollo: botón', k70.querySelector('.rsshow').textContent, '| se puede responder', !!k70.querySelector('.opt,.blank'));
   const k60=card(60); click(k60.querySelector('.rsshow')); await tick(); console.log('v15 tapar «sin responder»: solución visible', !card(60).querySelector('.rssol').hidden, '| correctas', card(60).querySelectorAll('.opt.right').length);
   console.log('v15 tapar: fichas de repaso nuevas', Object.keys(SA.S().cards).length-cards0, '| fallos en el cuaderno', ['s2-57','s2-63'].every(id=>SA.S().cards[id]&&!SA.S().cards[id].ok));
   click(chip(/Tapar/)); await tick();
   click(chip(/^Todas/)); await tick();
   const ex0=SA.S().exams.length; click($('#rsGo')); await tick(); const q0=SA.ex.run().ids.map(id=>SA.Q[id]); await runEx();
   const per={}; q0.forEach(q=>per[q.t]=(per[q.t]||0)+1); const e=SA.S().exams.slice(-1)[0]; console.log('v14 simulacro: preguntas', q0.length, '| por práctica', JSON.stringify(per), '| tipos', JSON.stringify(q0.reduce((m,q)=>(m[q.type]=(m[q.type]||0)+1,m),{})), '| racha', !!$('#sdx .combo'), '| nota', e.nota, e.pen, '| pk', e.pk, '| nuevo', SA.S().exams.length-ex0); await exCloseRes();
   SA.cap.sim([5]); await tick(); const n5=SA.ex.run().ids.length; await runEx(true);
   const e5=SA.S().exams.slice(-1)[0]; console.log('v14 simulacro P05:', n5, 'preguntas | nota', e5.nota, e5.pen, '| fallos en la corrección', $$('#sdL .sdrc.ko').length); await exCloseRes();
   for(const id of ['s2-45','s2-56']){ const q=SA.Q[id]; for(const ord of [q.items].concat(q.alt)){ SA.openSession('orden',[id],'mix'); await tick(); const bank=$$('#pInner .tiles')[1]; const used=new Set(); for(const t of ord){ const b=[...bank.querySelectorAll('.tile')].find(x=>x.textContent===t&&!used.has(x)); used.add(b); click(b); } click([...$$('#pInner .btn')].find(b=>b.textContent==='Comprobar')); await tick(); console.log('v14 orden', id, ord.map(t=>t.split(' ')[0]+(t.includes('-l ')?' -l':t.includes('-L ')?' -L':'')).join(' → '), ':', $('#pInner .tiles.answer').classList.contains('ok')?'ok':'MAL'); click($('#pClose')); await tick(); } }
   SA.openSession('match',['s2-34'],'exam'); await tick(); await runEx(); console.log('v14 asociar en examen:', $('.sdnota')?'resultado':'sin resultado'); await exCloseRes();
   SA.openSession('match',['s2-35'],'exam'); await tick(); { const mc=$$('#sdQ .match .col'); click(mc[0].children[0]); click([...mc[1].children].find(x=>x.textContent!==SA.Q['s2-35'].pairs[0][1])); await tick(); await answer(SA.Q['s2-35'],'#sdQ'); } click($('[data-a=send]')); await tick(); click($('.sdconf .btn.acc')); await tick(); await tick(); console.log('v14 asociar fallado: muestra parejas', /→/.test(($('#sdL .sdrc.ko')||{}).innerHTML||'')); await exCloseRes();
   click($('.tab[data-view="inicio"]')); await tick(); }
 console.log('racha/meta:',$('#goalTxt').textContent,'| logros on:',$$('.badge.on').length);
 console.log('stuck:',stuck.length?stuck:'ninguno'); console.log('errores JS:',errs.length?errs:'ninguno');
 process.exit(0);
})();
