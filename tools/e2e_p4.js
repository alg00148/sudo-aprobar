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
 const tabv=v=>{ click($('.tab[data-view="'+v+'"]')); return tick(); };
 await tabv('parcial4'); const V=$('#v-parcial4');
 console.log('p4 roadmap: bloques', V.querySelectorAll('.p3slot').length, '| botones lección', V.querySelectorAll('.p3acts .btn.ghost').length, '| título', V.querySelector('h2').textContent);
 const chips=()=>[...V.querySelectorAll('.p3nav .chip')], chip=t=>chips().find(c=>c.textContent.startsWith(t));
 const b1=[...V.querySelectorAll('.p3slot .btn')].find(b=>/Practicar/.test(b.textContent)); click(b1); await tick(); const n1=w.SA.ex.run()?w.SA.ex.run().ids.length:0; await runEx(false); console.log('p4 practicar R1:', n1, 'cuestiones | resultado', !!$('.sdnota')); await exCloseRes();
 await tabv('parcial4'); click(chip('Cuestiones')); await tick(); await tick();
 console.log('p4 cuestiones: tarjetas', V.querySelectorAll('.rscard').length, '|', V.querySelector('.sdcta p').textContent.slice(0,70));
 click(chip('Scripts')); await tick(); await tick();
 const det=V.querySelectorAll('details.p3sc'); console.log('p4 scripts:', det.length, '| niveles', [...V.querySelectorAll('.p3lvh')].map(h=>h.textContent.replace(/\s+/g,' ')).join(' / '));
 const fil=[...V.querySelectorAll('.filters .chip')].map(c=>c.textContent).filter(t=>/Oficiales|Nuevos|P10|P11/.test(t)); console.log('p4 filtros:', fil.join(' · '));
 const d=w.document.getElementById('p4-pe-copia'); d.open=true; const rb=[...d.querySelectorAll('.btn')].find(b=>/resolución/.test(b.textContent)); if(rb){ click(rb); await tick(); }
 console.log('p4 pe-copia: resolución', !!d.querySelector('.p3sol pre'), '| último argumento', d.textContent.includes('${!#}'));
 // exámenes reales del 30 de noviembre: solución entregada + versión corregida y conceptos clave
 const dx=w.document.getElementById('p4-ex4-adncadena'); dx.open=true; const rx=[...dx.querySelectorAll('.btn')].find(b=>/resolución/.test(b.textContent)); if(rx){ click(rx); await tick(); }
 console.log('p4 ADNcadena: soluciones', [...dx.querySelectorAll('.p3sol p.small b')].map(b=>b.parentNode.textContent).join(' / '), '| conceptos clave', /Conceptos clave/.test(dx.textContent), '| reconstruidas', ['ex4-renombradirs','ex4-nuevologin','ex4-buscahome','ex4-indicengrams'].filter(id=>w.document.querySelector('#p4-'+id+' .rsnote')).length);
 click(chip('Simulacros')); await tick(); await tick();
 console.log('p4 simulacros:', V.querySelectorAll('.p3simc').length);
 for(let k=0;k<w.P4.sims.length;k++){ await tabv('parcial4'); click(chip('Simulacros')); await tick(); await tick(); click(V.querySelectorAll('.p3simc')[k]); await tick(); await tick(); const ns=V.querySelectorAll('.p3ta').length; if(ns!==2) console.log('p4 sim',k+1,'scripts',ns); }
 await tabv('parcial4'); click(chip('Simulacros')); await tick(); await tick(); click(V.querySelectorAll('.p3simc')[0]); await tick(); await tick();
 console.log('p4 sim 1: scripts', V.querySelectorAll('.p3ta').length, '| enunciados', V.querySelectorAll('.p3ex h3').length);
 const go=[...V.querySelectorAll('.btn')].find(b=>/Empezar el test/.test(b.textContent)); click(go); await tick();
 const nq=w.SA.ex.run().ids.length; await runEx(true);
 const r=$('.sdnota'); console.log('p4 sim 1 test:', nq, 'preguntas | resultado', !!r, '| guardado', JSON.stringify(w.SA.S().exams.slice(-1)[0]));
 await exCloseRes();
 await tabv('parcial4'); click(chip('Simulacros')); await tick(); await tick(); click(V.querySelectorAll('.p3simc')[w.P4.sims.length]); await tick(); await tick(); console.log('p4 simulacro aleatorio: scripts', V.querySelectorAll('.p3ta').length);
 await tabv('parcial4'); click(chip('Chuleta')); await tick(); await tick();
 console.log('p4 chuleta: plantillas', V.querySelectorAll('.p3tpl .panel').length, '| paneles', V.querySelectorAll('.cheat .panel').length);
 // resumen rápido: primera pestaña, tablas por tema, recetas, enlaces y botón de imprimir (sólo el resumen)
 await tabv('parcial4'); console.log('p4 pestañas:', chips().map(c=>c.textContent.replace(/\s*\d+$/,'')).join(' · '));
 click(chip('Resumen')); await tick(); await tick();
 const sm=V.querySelector('.p4sum'); const secs=V.querySelectorAll('.p4ss'), trs=V.querySelectorAll('.p4tbl tbody tr');
 console.log('p4 resumen: temas', secs.length, '| filas', trs.length, '| columnas', [...V.querySelectorAll('.p4tbl thead th')].slice(0,5).map(t=>t.textContent).join(' · '), '| recetas', V.querySelectorAll('.p4rec').length, '| errores frecuentes', V.querySelectorAll('.p4errs li').length, '| ✓', V.querySelectorAll('.p4ok').length, '| tablas con scroll', V.querySelectorAll('.p4ss .tbl').length);
 const lessonBtns=[...V.querySelectorAll('.p4ss .p3acts .btn')]; console.log('p4 resumen: botones de lección y chuleta', lessonBtns.length, '| sin enlaces', [...secs].filter(s=>!s.querySelector('.p3acts .btn')).length);
 let printed=0, clsDuring=null; w.print=()=>{ printed++; clsDuring=w.document.body.classList.contains('p4print'); };
 const pbtn=[...sm.querySelectorAll('.btn')].find(b=>/Imprimir/.test(b.textContent)); click(pbtn); await tick();
 const clsAfterPrint=w.document.body.classList.contains('p4print'); w.dispatchEvent(new w.Event('afterprint')); await tick();
 console.log('p4 resumen imprimir: llamadas', printed, '| clase p4print al imprimir', clsDuring, '| se quita después', clsAfterPrint && !w.document.body.classList.contains('p4print'));
 const ch=[...secs[3].querySelectorAll('.p3acts .btn')].find(b=>/Chuleta/.test(b.textContent)); click(ch); await tick(); await tick();
 console.log('p4 resumen → chuleta: vista', w.document.querySelector('.view:not([hidden])').id, '| filtros marcados', [...$('#v-chuleta').querySelectorAll('.chip[aria-pressed="true"]')].map(c=>c.textContent.replace(/\s+/g,' ').trim()).join(' · '));
 await tabv('parcial4'); click(chip('Resumen')); await tick(); const lb=V.querySelector('.p4ss .p3acts .btn'); click(lb); await tick(); console.log('p4 resumen → lección abierta', !$('#player').hidden || !!w.document.querySelector('.lesson:not([hidden])'));
 if(!$('#player').hidden){ const x=$('#pClose')||[...w.document.querySelectorAll('#player button')].find(b=>/Cerrar|×/.test(b.textContent)); if(x){ click(x); await tick(); } }
 await tabv('chuleta'); console.log('chuleta general: chips P10/P11', [...$('#v-chuleta').querySelectorAll('.chip')].filter(c=>/P1[01]/.test(c.textContent)).length);
 await tabv('inicio'); console.log('inicio: CTA 4.º parcial', $('#v-inicio').textContent.includes('4.º parcial'));
 const st=w.SA.S(); console.log('estado: packs', Object.keys(st.packs).join(','), '| retos', Object.keys(st.retos||{}).filter(k=>/arit|vueltas|cadenas/.test(k)).join(','));
 console.log('errores JS:', errs.length? errs.join(' | ') : 'ninguno'); process.exit(0);
})();
