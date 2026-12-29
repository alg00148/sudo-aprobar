// Bancos oficiales de autoevaluación -> texto compacto para revisar y etiquetar (fuentes/banco/bNN.txt)
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'../fuentes/banco');
const cl=s=>s.replace(/<svg[\s\S]*?<\/svg>/g,'[SVG]').replace(/<a [^>]*>|<\/a>|<\/?(p|strong|em|span)[^>]*>/g,'').replace(/\s+/g,' ').trim();
for(let i=1;i<=10;i++){const n=String(i).padStart(2,'0');const j=JSON.parse(fs.readFileSync(`${D}/temas_tema${n}_autoevaluacion.json`,'utf8'));
fs.writeFileSync(`${D}/b${n}.txt`,j.preguntas.map(p=>`[${p.id}] (${p.donde}) ${cl(p.enunciado)}\n  *${p.opciones.map(cl).join('\n   ')}`).join('\n'));}
