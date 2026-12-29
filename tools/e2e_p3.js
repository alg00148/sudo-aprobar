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
 await tabv('parcial3'); const V=$('#v-parcial3');
 console.log('p3 roadmap: bloques', V.querySelectorAll('.p3slot').length, '| botones lección', V.querySelectorAll('.p3acts .btn.ghost').length);
 const chips=()=>[...V.querySelectorAll('.p3nav .chip')];
 click(chips()[1]); await tick(); await tick();
 console.log('p3 cuestiones: tarjetas', V.querySelectorAll('.rscard').length);
 click(chips()[2]); await tick(); await tick();
 const det=V.querySelectorAll('details.p3sc'); console.log('p3 scripts:', det.length, '| niveles', [...V.querySelectorAll('.p3lvh')].map(h=>h.textContent.replace(/\s+/g,' ')).join(' / '));
 const d=w.document.getElementById('p3-cu-3.4'); d.open=true; const rb=[...d.querySelectorAll('.btn')].find(b=>/resolución/.test(b.textContent)); click(rb); await tick();
 console.log('p3 3.4: resolución', !!d.querySelector('.p3sol pre'), '| versión sólo con lo visto', /Sólo con lo visto en prácticas/.test(d.textContent));
 click(chips()[3]); await tick(); await tick();
 console.log('p3 simulacros:', V.querySelectorAll('.p3simc').length);
 click(V.querySelectorAll('.p3simc')[0]); await tick(); await tick();
 console.log('p3 sim 1: scripts', V.querySelectorAll('.p3ta').length, '| enunciados', V.querySelectorAll('.p3ex h3').length);
 const go=[...V.querySelectorAll('.btn')].find(b=>/Empezar el test/.test(b.textContent)); click(go); await tick();
 const nq=w.SA.ex.run().ids.length; await runEx(true);
 const r=$('.sdnota'); console.log('p3 sim 1 test:', nq, 'preguntas | resultado', !!r, r? $('#sdRes .sdtop').textContent.replace(/\s+/g,' ').slice(0,120):'', '| guardado', JSON.stringify(w.SA.S().exams.slice(-1)[0]));
 await exCloseRes();
 await tabv('parcial3'); click(chips()[4]); await tick(); await tick();
 console.log('p3 chuleta: plantillas', V.querySelectorAll('.p3tpl .panel').length, '| paneles', V.querySelectorAll('.cheat .panel').length);
 await tabv('chuleta'); console.log('chuleta general P09 chip:', [...$('#v-chuleta').querySelectorAll('.chip')].some(c=>/P09/.test(c.textContent)));
 await tabv('ajustes'); const lr=w.document.querySelector('input[name="look-relief"][value="intenso"]'); lr.checked=true; lr.dispatchEvent(new w.Event('change',{bubbles:true})); await tick();
 const lf=w.document.querySelector('input[name="look-font"][value="lexend"]'); lf.checked=true; lf.dispatchEvent(new w.Event('change',{bubbles:true})); await tick();
 const R=w.document.documentElement; console.log('aspecto:', R.dataset.relief, R.dataset.font, '| sin Google Fonts', !w.document.querySelector('link[href*="googleapis"]'), '| guardado', w.localStorage.getItem('sudoaprobar-v2-look'));
 await tabv('inicio'); console.log('inicio mosaico: piezas', $('#v-inicio .homemos').children.length, '| cifras', [...w.document.querySelectorAll('#v-inicio .bign')].map(b=>b.textContent).join(' '), '| acciones principales', w.document.querySelectorAll('#v-inicio .btn.acc, #v-inicio .heroCTA').length);
 console.log('errores JS:', errs.length? errs.join(' | ') : 'ninguno'); process.exit(0);
})();
