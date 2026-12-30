/* Compteur de visites commun à tous les sites du hub.
   Dans une page : <script src="/visites.js" data-site="undercover" defer></script>
   Une visite = un site ouvert sur un navigateur, comptée au plus une fois par demi-heure.
   Les totaux sont gardés par Abacus (https://v2.jasoncameron.dev/abacus), gratuit et sans compte.
   On n'envoie que le nom du site et la période, sans adresse de page d'origine ni cookie. */
(function(){
const API='https://abacus.jasoncameron.dev',ESPACE='hub-7k2q9xw4m',PAUSE=30*60e3,FRAIS=2*60e3;
const enLigne=location.hostname==='sebmgn.github.io';
const lireLocal=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const ecrire=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* Date à Paris, puis semaine ISO (du lundi au dimanche) */
function cles(site,quand){
  const [a,m,j]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(quand||new Date()).split('-').map(Number);
  const d=new Date(Date.UTC(a,m-1,j));
  d.setUTCDate(d.getUTCDate()+4-(d.getUTCDay()||7));
  const an=d.getUTCFullYear(),s=Math.ceil(((d-Date.UTC(an,0,1))/864e5+1)/7);
  return {semaine:`${site}-${an}-s${String(s).padStart(2,'0')}`,annee:`${site}-${a}`,total:`${site}-total`};
}
const appel=(action,cle,plus)=>fetch(`${API}/${action}/${ESPACE}/${cle}`,{referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',...plus});

/* Ajoute une visite, sauf si ce navigateur a déjà ouvert le site il y a moins d'une demi-heure */
function compter(site){
  if(!enLigne)return;
  const vu='visites:vu:'+site,t=lireLocal(vu);
  if(t&&Date.now()-t<PAUSE)return;
  ecrire(vu,Date.now());
  for(const cle of Object.values(cles(site))){
    ecrire('visites:'+cle,null);
    appel('hit',cle,{keepalive:true}).catch(()=>{});
  }
}

/* Nombre de visites d'un site pour « semaine », « annee » ou « total ». Rejette si le service ne répond pas. */
async function lire(site,periode){
  const cle=cles(site)[periode],garde=lireLocal('visites:'+cle);
  if(garde&&Date.now()-garde.t<FRAIS)return garde.n;
  const demande=()=>appel('get',cle,{signal:AbortSignal.timeout(8000)});
  let r=await demande();
  /* Le service accepte 30 demandes par 10 secondes : au-delà, on patiente et on redemande une fois */
  if(r.status===429){await new Promise(f=>setTimeout(f,10500));r=await demande()}
  if(!r.ok&&r.status!==404)throw new Error('compteur '+r.status);
  const n=r.status===404?0:Number((await r.json()).value);
  if(!Number.isFinite(n))throw new Error('compteur illisible');
  ecrire('visites:'+cle,{n,t:Date.now()});
  return n;
}
window.Visites={compter,lire,cles};
const site=document.currentScript&&document.currentScript.dataset.site;
if(site)compter(site);
})();
