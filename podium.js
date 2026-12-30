/* Podium commun à tous les jeux du hub : les trois meilleurs scores, avec un nom et une date.
   Tout reste dans le navigateur, sous la clé « podium:<jeu> » : { catégorie: [{i,n,s,d}] }.
   Dans une page : <script src="/podium.js"></script>, puis
     const e=Podium.ajouter('mon-jeu','facile',42);            // null si le score n'entre pas au top 3
     Podium.afficher(element,{jeu:'mon-jeu',cat:'facile',cats:[['facile','Facile'],['dur','Dur']],entree:e,unite:n=>n+' points'});
   Quand « entree » n'a pas encore de nom, un formulaire le demande (dans « formulaire » si on donne cet élément). */
(function(){
const MAX=3,K='podium:';
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(K+k))??d}catch(e){return d}};
const ecrire=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v))}catch(e){}};
const ech=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* « moins » : le plus petit score gagne, comme un nombre de coups */
const liste=(jeu,cat='')=>lire(jeu,{})[cat]||[];
const meilleur=(jeu,cat)=>liste(jeu,cat)[0]?.s??null;
function ranger(jeu,cat,l){const t=lire(jeu,{});t[cat]=l.slice(0,MAX);ecrire(jeu,t)}
function ajouter(jeu,cat,s,{nom='',moins=false}={}){
  cat=cat||'';if(!Number.isFinite(s)||s<=0)return null;
  const l=liste(jeu,cat),p=l.findIndex(x=>moins?s<x.s:s>x.s),r=p<0?l.length:p;if(r>=MAX)return null;
  const i=Date.now().toString(36)+Math.random().toString(36).slice(2,6);l.splice(r,0,{i,n:nom.slice(0,14),s,d:Date.now()});ranger(jeu,cat,l);return i}
/* Une série en cours s'allonge : on met à jour sa ligne. Faux si elle est sortie du podium. */
function allonger(jeu,cat,i,s){const l=liste(jeu,cat),x=l.find(x=>x.i===i);if(!x)return false;x.s=s;x.d=Date.now();l.sort((a,b)=>b.s-a.s);ranger(jeu,cat,l);return true}
const rang=(jeu,cat,i)=>i?liste(jeu,cat).findIndex(x=>x.i===i):-1;
/* Reprend, une seule fois, les records d'avant les podiums */
function reprendre(jeu,v){if(lire(jeu,null))return;const t={};for(const c in v)if(v[c]>0)t[c]=[{i:'ancien',n:'Ancien record',s:v[c],d:null}];ecrire(jeu,t)}
const quand=d=>d?new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'';
function style(){if(document.getElementById('pdm-style'))return;const e=document.createElement('style');e.id='pdm-style';e.textContent=`
.pdm,.pdm-form{--pdm:var(--podium,#92400e);--pdm-t:color-mix(in srgb,currentColor 9%,transparent);display:grid;gap:14px;text-align:center;width:100%;font-size:16px;line-height:1.35}
.pdm *,.pdm-form *{box-sizing:border-box;min-width:0}
.pdm-titre{font-size:24px;font-weight:var(--podium-gras,800);line-height:1.1;font-family:var(--podium-police,inherit);margin:0;text-align:center}
.pdm-cats{display:flex;gap:4px;padding:4px;border-radius:14px;background:var(--pdm-t)}
.pdm-cats button{flex:1 1 auto;min-height:44px;padding:2px 5px;border:0;border-radius:11px;background:none;color:inherit;font:inherit;font-weight:700;font-size:14px;line-height:1.15;cursor:pointer}
.pdm-cats [aria-pressed=true]{background:var(--pdm);color:var(--podium-encre,#fff)}
.pdm select{width:100%;min-height:46px;border-radius:12px;border:2px solid color-mix(in srgb,currentColor 25%,transparent);background:transparent;color:inherit;font:inherit;font-weight:700;padding:4px 10px}.pdm option{color:#111;background:#fff}
.pdm ol{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;align-items:end;margin:0;padding:0;list-style:none}
.pdm li{display:grid;gap:2px;margin:0}.pdm li:nth-child(1){order:2}.pdm li:nth-child(2){order:1}.pdm li:nth-child(3){order:3}
.pdm-nom{font-weight:800;font-size:16px;line-height:1.2;overflow-wrap:anywhere}.pdm-libre{opacity:.65}.pdm time,.pdm-note{font-size:13px;opacity:.78;margin:0}
.pdm-m{border-radius:12px 12px 0 0;display:grid;align-content:start;padding:9px 2px 0;color:#2c1a00;font-weight:800;font-family:var(--podium-police,inherit);font-size:24px;line-height:1.05}.pdm-m small{font-family:inherit;font-size:13px;line-height:1.2}
.pdm li:nth-child(1) .pdm-m{height:112px;background:#ffc93d}.pdm li:nth-child(2) .pdm-m{height:86px;background:#cfd6de}.pdm li:nth-child(3) .pdm-m{height:66px;background:#e09a62}
.pdm-moi .pdm-nom{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:4px;text-decoration-color:#ffc93d}
.pdm-form{border:3px solid #ffc93d;border-radius:20px;padding:16px;gap:10px;margin:0}
.pdm-form label{font-weight:600}.pdm-form div{display:flex;flex-wrap:wrap;gap:10px}
.pdm-form input[type=text]{flex:1 1 150px;width:auto;min-height:52px;border-radius:14px;border:2px solid color-mix(in srgb,currentColor 35%,transparent);background:transparent;color:inherit;font:inherit;font-size:18px;padding:6px 14px;text-transform:none;letter-spacing:0}
.pdm-form button{flex:1 0 auto;min-height:52px;border:0;border-radius:14px;padding:8px 18px;background:var(--pdm);color:var(--podium-encre,#fff);font:inherit;font-weight:800;cursor:pointer}
.pdm button:focus-visible,.pdm select:focus-visible,.pdm-form :focus-visible{outline:3px solid #ff7a45;outline-offset:2px}`;document.head.appendChild(e)}
function afficher(el,o){if(!el)return;style();const cats=o.cats||[['','']],moi=o.cat||'';let cat=moi;const unite=o.unite||(n=>n+(n>1?' points':' point'));
  const place=o.formulaire||document.createElement('div');place.innerHTML='';
  const dessiner=()=>{const l=liste(o.jeu,cat),r=cat===moi?rang(o.jeu,cat,o.entree):-1;
    const choix=cats.length<2?'':cats.length<=4?`<div class="pdm-cats" role="group" aria-label="Catégorie du podium">${cats.map(([k,n])=>`<button type="button" data-pdm="${ech(k)}" aria-pressed="${k===cat}">${ech(n)}</button>`).join('')}</div>`:`<select aria-label="Catégorie du podium">${cats.map(([k,n])=>`<option value="${ech(k)}"${k===cat?' selected':''}>${ech(n)}</option>`).join('')}</select>`;
    el.innerHTML=`<section class="pdm" aria-label="Podium"><h2 class="pdm-titre">Podium${o.nom?' '+ech(o.nom):''}</h2>${choix}<ol>${[0,1,2].map(i=>{const x=l[i];let u='',v='';if(x){const t=unite(x.s),c=t.lastIndexOf(' ');[v,u]=o.court?[t,'']:c>0&&!/^\d/.test(t.slice(c+1))?[t.slice(0,c),t.slice(c+1)]:[t,'']}
      return`<li class="${i===r?'pdm-moi':''}">${x?`<span class="pdm-nom">${ech(x.n||'Sans nom')}</span><time>${quand(x.d)}</time>`:'<span class="pdm-nom pdm-libre">Libre</span>'}<span class="pdm-m">${x?`${ech(v)}${u?`<small>${ech(u)}</small>`:''}`:i+1}</span></li>`}).join('')}</ol><p class="pdm-note">Les meilleurs scores joués sur cet appareil.</p></section>`;
    if(!o.formulaire)el.firstChild.prepend(place);
    const aller=(k,s)=>{cat=k;dessiner();el.querySelector(s)?.focus()};
    el.querySelectorAll('[data-pdm]').forEach(b=>b.onclick=e=>{e.stopPropagation();aller(b.dataset.pdm,'[aria-pressed=true]')});const s=el.querySelector('select');if(s)s.onchange=()=>aller(s.value,'select')};
  dessiner();
  const r=rang(o.jeu,moi,o.entree);if(r<0||liste(o.jeu,moi)[r].n)return;
  const id='pdm-'+Math.random().toString(36).slice(2,8);
  place.innerHTML=`<form class="pdm-form"><h2 class="pdm-titre">${['Nouveau record !','Deuxième place !','Troisième place !'][r]}</h2><label for="${id}">Écris ton nom pour le podium.</label><div><input type="text" id="${id}" maxlength="14" autocomplete="off" required value="${ech(lire('nom',''))}"><button>Inscrire mon nom</button></div></form>`;
  const f=place.firstChild,c=f.querySelector('input');
  /* Les jeux écoutent le clavier de toute la page : on garde les touches tapées ici */
  f.onkeydown=e=>e.stopPropagation();
  f.onsubmit=e=>{e.preventDefault();const n=c.value.trim();if(!n){c.focus();return}const l=liste(o.jeu,moi),x=l.find(x=>x.i===o.entree);if(x){x.n=n;ranger(o.jeu,moi,l)}ecrire('nom',n);place.innerHTML='';cat=moi;dessiner();const t=el.querySelector('.pdm');t.tabIndex=-1;t.style.outline='none';t.focus({preventScroll:true});t.scrollIntoView({block:'center'})}}
window.Podium={ajouter,allonger,rang,liste,meilleur,reprendre,afficher};
/* Le premier podium de La frise avait sa propre clé */
try{const v=JSON.parse(localStorage.getItem('jeux:frise-podium'));if(v&&!lire('la-frise',null)){for(const c in v)v[c]=v[c].map((x,i)=>({i:'f'+i,...x}));ecrire('la-frise',v);localStorage.removeItem('jeux:frise-podium')}
  const n=JSON.parse(localStorage.getItem('jeux:frise-nom'));if(n&&!lire('nom',''))ecrire('nom',n)}catch(e){}
})();
