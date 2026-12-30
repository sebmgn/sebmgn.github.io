/* Outils communs aux jeux de culture générale */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const ech=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Hasard : normal, ou identique pour tout le monde avec une graine */
function graine(t){let h=1779033703;for(const c of t)h=Math.imul(h^c.charCodeAt(0),3432918353),h=h<<13|h>>>19;
  return()=>{h|=0;h=h+0x6D2B79F5|0;let x=Math.imul(h^h>>>15,1|h);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
const melange=(l,r=Math.random)=>{const a=[...l];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const auSort=(l,r=Math.random)=>l[Math.floor(r()*l.length)];
/* 2 500 000 → « 2,5 millions » */
function nombre(v){const a=Math.abs(v),f=(x,d)=>x.toLocaleString('fr-FR',{maximumFractionDigits:d});
  if(a>=1e12&&a<1e15)return f(v/1e9,0)+' milliards';
  if(a>=1e9){const x=v/1e9;return f(x,a<1e10?2:1)+(a>=2e9?' milliards':' milliard')}
  if(a>=1e6){const x=v/1e6;return f(x,a<1e7?2:1)+(a>=2e6?' millions':' million')}
  return f(v,a<10?2:a<100?1:0)}
const pts=n=>nombre(n)+(n>1?' points':' point');
/* « 3 millions d'habitants », « 3 000 habitants » */
const avec=(v,u)=>{const n=nombre(v);if(Math.abs(v)<2)u=u.replace(/^([a-zà-ÿ]{4,})s\b/,'$1');if(u==='$')return n+(/ill/.test(n)?' de $':' $');return n+(/ill/.test(n)?(/^[aeiouyhéœ]/i.test(u)?" d'":' de '):' ')+u};
const garde={lire(k,d){try{return JSON.parse(localStorage.getItem('jeux:'+k))??d}catch(e){return d}},ecrire(k,v){try{localStorage.setItem('jeux:'+k,JSON.stringify(v))}catch(e){}}};
/* Podium du jeu en cours (voir /podium.js). « POD » décrit les catégories et l'unité du jeu. */
const JEU=location.pathname.split('/').filter(x=>x&&x!=='index.html').at(-1);let POD={};
const recordDe=(cat='')=>Podium.meilleur(JEU,cat);
const classer=(s,cat='')=>Podium.ajouter(JEU,cat,s);
/* Écran avec le podium sur le côté ; sur téléphone, il passe sous les boutons. Le nom se demande dans [data-nom]. */
function ecranPodium(html,cat='',entree=null){ecran(`<div class="jeu">${html}</div><aside class="cote"><div class="carte"></div></aside>`,'deux');
  Podium.afficher($('.cote .carte'),{...POD,jeu:JEU,cat,entree,formulaire:$('[data-nom]')})}
const donnees=async(...n)=>{try{return await Promise.all(n.map(x=>fetch(/\//.test(x)?x:`../commun/donnees/${x}.json`).then(r=>{if(!r.ok)throw r;return r.json()})))}
  catch(e){$('main').innerHTML='<h2>Les données du jeu ne se chargent pas</h2><p>Vérifie ta connexion, puis recharge la page.</p>';throw e}};
const source=(s,l)=>`<p class="source">Source : <a href="${ech(l)}" target="_blank" rel="noopener">${ech(s)}</a></p>`;
const drapeau=(k,l=80)=>`<img class="drapeau" src="../commun/drapeaux/${k.toLowerCase()}.svg" alt="" width="${l}" height="${l*3/4}">`;
const points=(res,i,n)=>`<div class="points" role="img" aria-label="Question ${Math.min(i+1,n)} sur ${n}">${Array.from({length:n},(_,k)=>`<i class="${k<res.length?(res[k]?'ok':'ko'):k===i?'la':''}"></i>`).join('')}</div>`;
/* Affiche un écran, remonte en haut et place le lecteur d'écran sur le titre */
function ecran(html,classe=''){const m=$('main');m.className=classe;m.innerHTML=html;scrollTo(0,0);const t=$('[data-focus]',m)||$('h1,h2',m);if(t&&ecran.vu){t.tabIndex=-1;t.style.outline='none';t.focus({preventScroll:true})}ecran.vu=true;return m}
async function partager(texte,bouton){try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text:texte});return}await navigator.clipboard.writeText(texte);bouton.textContent='Copié, tu peux le coller'}catch(e){if(e.name!=='AbortError')bouton.textContent='Le partage est bloqué sur ce navigateur'}}
