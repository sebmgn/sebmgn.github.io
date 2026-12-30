/* Silhouettes des pays pour « Plus grand, plus petit », en kilomètres, dans une projection qui respecte les surfaces.
   Usage : node silhouettes.mjs countries-10m.json (paquet world-atlas, Natural Earth).
   Sortie : { ISO2: [largeur km, hauteur km, tracé SVG] } */
import fs from 'fs';import {createRequire} from 'module';
const req=createRequire(import.meta.url),d3=req('../jeux/globe/lib/d3.min.js'),tc=req('../jeux/globe/lib/topojson-client.min.js');
const J=new URL('../jeux/',import.meta.url),lit=p=>JSON.parse(fs.readFileSync(new URL(p,J)));
const stats=lit('commun/donnees/stats.json'),sup=stats.find(s=>s.g==='sup').v,iso=lit('globe/data.json').iso2,R=6371.0072;
const t=JSON.parse(fs.readFileSync(process.argv[2])),out={},T={};
/* Un pays peut tenir en plusieurs morceaux, dont certains sans code */
const AUTRES={Somaliland:'SO','N. Cyprus':'CY','Cyprus U.N. Buffer Zone':'CY'};
for(const f of tc.feature(t,t.objects.countries).features){const c=AUTRES[f.properties.name]||iso[f.id];if(c in sup&&f.geometry)(T[c]=T[c]||[]).push(...(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates))}
/* Les silhouettes suivent ce que compte la statistique : sans outre-mer, sans Svalbard, Maroc sans le Sahara occidental */
const garde={FR:c=>c[1]>40&&c[0]>-10&&c[0]<12,NO:c=>c[1]<72&&c[1]>56};
const nord=(r,y)=>{const o=[];r.forEach((p,i)=>{const q=r[(i+1)%r.length];if(p[1]>=y)o.push(p);if(p[1]>=y!==q[1]>=y)o.push([p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]),y])});if(o.length)o.push(o[0]);return o};
T.MA=T.MA.map(p=>p.map(r=>nord(r.slice(0,-1),27.667)).filter(r=>r.length>3)).filter(p=>p.length);
/* Douglas-Peucker */
const simp=(p,e)=>{if(p.length<4)return p;const k=new Uint8Array(p.length);k[0]=k[p.length-1]=1;const s=[[0,p.length-1]];while(s.length){const[a,b]=s.pop();let m=0,j=0;const[x,y]=p[a],dx=p[b][0]-x,dy=p[b][1]-y,L=Math.hypot(dx,dy);for(let i=a+1;i<b;i++){const d=L?Math.abs(dy*(p[i][0]-x)-dx*(p[i][1]-y))/L:Math.hypot(p[i][0]-x,p[i][1]-y);if(d>m)m=d,j=i}if(m>e){k[j]=1;s.push([a,j],[j,b])}}return p.filter((_,i)=>k[i])};
for(const c in T){
  let P=T[c].map(q=>{const g={type:'Polygon',coordinates:q};return{q,a:d3.geoArea(g)*R*R,c:d3.geoCentroid(g)}}).sort((a,b)=>b.a-a.a);
  if(garde[c])P=P.filter(p=>garde[c](p.c));const g=P[0],G=g.q[0].filter((_,i)=>i%Math.ceil(g.q[0].length/400)===0),loin=c=>Math.min(...G.map(p=>d3.geoDistance(p,c)))*R;
  P=P.filter(p=>p===g||p.a>.12*g.a||p.a>.0004*g.a&&loin(p.c)<Math.max(500,.7*Math.sqrt(g.a)));
  const geo={type:'MultiPolygon',coordinates:P.map(p=>p.q)},o=d3.geoCentroid(geo),pr=d3.geoAzimuthalEqualArea().rotate([-o[0],-o[1]]).scale(R).translate([0,0]).precision(0);
  /* Mise à l'échelle exacte : la surface dessinée vaut celle qui s'affiche dans le jeu */
  const a=P.reduce((s,p)=>s+p.a,0),v=a/sup[c];pr.scale(R/Math.sqrt(v));
  const an=P.flatMap(p=>p.q.map(r=>r.map(x=>pr(x)))),X=an.flat(),x0=Math.min(...X.map(p=>p[0])),y0=Math.min(...X.map(p=>p[1])),w=Math.max(...X.map(p=>p[0]))-x0,h=Math.max(...X.map(p=>p[1]))-y0,e=Math.max(w,h)/260,dec=Math.max(w,h)<20?2:Math.max(w,h)<200?1:0;
  const n=v=>+v.toFixed(dec);let d='';for(const r of an){const s=simp(r,e);if(s.length<4)continue;d+='M'+s.slice(0,-1).map(p=>n(p[0]-x0)+' '+n(p[1]-y0)).join('L')+'Z'}
  out[c]=[+w.toFixed(1),+h.toFixed(1),d];if(v<.88||v>1.1)console.log('écart',c,Math.round(a),sup[c],v.toFixed(2))}
console.log('manquent',Object.keys(sup).filter(k=>!out[k]).join(' '));
const s=JSON.stringify(out);fs.writeFileSync(new URL('plus-grand-plus-petit/silhouettes.json',J),s);console.log(Object.keys(out).length,'pays',s.length,'octets');
