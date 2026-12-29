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
 const SA=w.SA, S=()=>SA.S(), cell=i=>$$('#sdGrid .sdc')[i], key=k=>w.document.body.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true}));
 const mcIds=Object.keys(SA.Q).filter(id=>SA.Q[id].type==='mc'&&SA.Q[id].src!=='def').slice(0,6);
 const byI=i=>$$('#sdQ .opt').find(b=>+b.dataset.i===i), wrongI=q=>q.o.findIndex((_,i)=>i!==q.a);
 // 1. modo examen: cambiar de opción, desmarcar, saltos primera / última / sin responder
 SA.ex.start({kind:'exam',title:'Prueba',ids:mcIds}); await tick();
 let q=SA.Q[mcIds[0]]; click(byI(wrongI(q))); await tick(); click(byI(q.a)); await tick();
 console.log('cambiar opción: guarda la última', S().exRun.ans[mcIds[0]]===q.a, '| sólo una marcada', $$('#sdQ .opt[aria-pressed=true]').length===1);
 click(byI(q.a)); await tick(); console.log('volver a pulsar la tuya la deja en blanco', S().exRun.ans[mcIds[0]]===undefined); click(byI(q.a)); await tick();
 click($('[data-a=last]')); await tick(); const atLast=S().exRun.cur; click($('[data-a=first]')); await tick(); const atFirst=S().exRun.cur; click($('[data-a=gap]')); await tick(); const atGap=S().exRun.cur;
 click($('[data-a=first]')); await tick();
 console.log('saltos: última', atLast+1, '| primera', atFirst+1, '| siguiente sin responder', atGap+1, '| Primera desactivado en la 1', $('[data-a=first]').disabled);
 key('End'); await tick(); const kEnd=S().exRun.cur; key('Home'); await tick(); console.log('teclas Inicio/Fin', S().exRun.cur+1, kEnd+1);
 console.log('panel examen:', $('#sdCnt').textContent, '| celda 1', cell(0).className, '| leyenda', $('.sdleg').textContent);
 await runEx(); console.log('examen entregado: nota', $('.sdnota b').textContent, '| en S.exams', S().exams.slice(-1)[0].sc); await exCloseRes();
 // 2. corrección inmediata: panel bien / mal / sin responder y bloqueo tras responder
 SA.ex.start({kind:'exam',title:'En vivo',live:true,ids:mcIds}); await tick();
 q=SA.Q[mcIds[0]]; click(byI(wrongI(q))); await tick();
 console.log('vivo fallo: veredicto', ($('.exverd')||{}).className, '| opciones bloqueadas', !$('#sdQ button.opt'), '| celda', cell(0).className, '|', $('#sdCnt').textContent, '| ficha ok', S().cards[mcIds[0]].ok);
 click($('#sdNext')); await tick(); q=SA.Q[mcIds[1]]; click(byI(q.a)); await tick();
 console.log('vivo acierto:', $('.exverd b').textContent, '| celda', cell(1).className, '|', $('#sdCnt').textContent, '| marcador', $('#sdTog').textContent);
 click($('[data-a=send]')); await tick(); console.log('terminar vivo:', $('.sdconf .sdcsum').textContent.replace(/\s+/g,' ')); click($('.sdconf .btn.acc')); await tick(); await tick();
 console.log('resumen vivo:', $('.sdnota').textContent, '| no suma a S.exams', S().exams.slice(-1)[0].sc!=='En vivo');
 // 3. bancos: la fallada está en falladas; al acertarla pasa a acertadas con aviso
 console.log('banco: estados', SA.bank.state(mcIds[0]), SA.bank.state(mcIds[1]), SA.bank.state(mcIds[5]));
 const again=$$('#sdRB .btn').find(b=>/Repetir las/.test(b.textContent)); console.log('botón repetir:', again&&again.textContent); click(again); await tick();
 const id0=mcIds[0], idx=S().exRun.ids.indexOf(id0); click(cell(idx)); await tick(); click(byI(SA.Q[id0].a)); await tick();
 console.log('corregida:', ($('.exverd')||{}).textContent, '| estado', SA.bank.state(id0), '| fx', S().cards[id0].fx);
 click($('[data-a=send]')); await tick(); click($('.sdconf .btn.acc')); await tick(); await tick(); console.log('resumen corregidas:', ($('.exfixbox')||{}).textContent); await exCloseRes();
 click($('.tab[data-view="practicar"]')); await tick();
 console.log('Practicar: secciones', $$('#v-practicar .sectitle').map(h=>h.childNodes[0].textContent.trim()).join(' | '), '| bancos', $$('#v-practicar .mode').filter(m=>/^(Falladas|Acertadas|No vistas)$/.test(m.querySelector('h4').textContent)).map(m=>m.querySelector('h4').textContent+' '+m.querySelector('.cnt').textContent).join(', '));
 click($$('#v-practicar .mode').find(m=>m.querySelector('h4').textContent==='Falladas')); await tick(); await tick();
 const V=$('#v-practicar'); console.log('bancos: pestañas', $$('.bktabs .chip').map(c=>c.textContent).join(' / '), '| selector', $$('#sdPar .chip').length+'+'+$$('#sdTem .chip').length, '| tabla filas', V.querySelectorAll('.bktbl tbody tr').length, '| lista', V.querySelectorAll('.qlist > *').length);
 click($$('.bktabs .chip')[2]); await tick(); await tick(); const nNew=$('.bkact h3').textContent;
 click($$('#sdPar .chip')[3]); await tick(); await tick(); console.log('no vistas: total', nNew, '| sólo 3.er parcial', $('.bkact h3').textContent, '|', $('.bkact .eyebrow').textContent);
 click($$('#sdTem .chip')[0]); await tick(); await tick(); console.log('+P01 combinada:', $('.bkact .eyebrow').textContent, '|', $('.bkact h3').textContent);
 const tb=V.querySelector('.bktbl button[data-ts="2,3,4"][data-st="ko"]'); click(tb); await tick(); await tick(); console.log('tabla → falladas 1.er parcial:', $('.bkact .eyebrow').textContent);
 click($$('.bktabs .chip')[2]); await tick(); await tick(); click($$('.bkact .chip')[0]); await tick(); await tick(); click($$('.bkact .btn').find(b=>/inmediata/.test(b.textContent))); await tick();
 console.log('banco → sesión:', S().exRun.title, S().exRun.ids.length, 'preguntas | vivo', S().exRun.live, '|', $('.sdttl span').textContent);
 // 4. examen a medias: salir, aviso en Practicar, otro examen pide confirmación
 click($('#sdQ .opt')); await tick(); click($('[data-a=exit]')); await tick(); click($('.tab[data-view="inicio"]')); await tick(); click($('.tab[data-view="practicar"]')); await tick(); await tick();
 console.log('a medias: aviso', !!$('#v-practicar .exresume'), '|', ($('#v-practicar .exresume h3')||{}).textContent);
 SA.ex.start({kind:'exam',title:'Otro',ids:mcIds}); await tick(); console.log('otro examen con uno a medias: pregunta', !!$('.sdconf'), '|', ($('.sdconf h3')||{}).textContent);
 click($$('.sdconf .btn')[1]); await tick(); console.log('descartado y nuevo:', S().exRun.title); click($('[data-a=exit]')); await tick();
 // 5. 3.er parcial: test de 10
 click($('.tab[data-view="parcial3"]')); await tick(); await tick();
 const t10=($$('#v-parcial3 .sdcta').find(p=>/Test de 10/.test(p.textContent))||{querySelector:()=>null}).querySelector('.btn'); if(t10){ click(t10); await tick(); if($('.sdconf')){ click($$('.sdconf .btn')[1]); await tick(); } console.log('p3 test de 10:', S().exRun&&S().exRun.title, S().exRun&&S().exRun.ids.length); await runEx(); console.log('p3 test de 10 nota', ($('.sdnota b')||{}).textContent); await exCloseRes(); } else console.log('p3 test de 10: botón no encontrado');
 console.log('errores JS:', errs.length? errs.join(' | ') : 'ninguno'); process.exit(0);
})();
