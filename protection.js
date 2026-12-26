(()=>{
  const CLE='joker_verification_humaine',CLE_ETAT='joker_etat_visiteur',CLE_JOURNAL='joker_journal_visites';
  const LIMITE=15,FENETRE=60_000,BLOC=30*60_000,MAX_ENTREES=5000,maintenant=Date.now();
  const lire=(cle,defaut)=>{
    try{const v=localStorage.getItem(cle);return v===null?defaut:JSON.parse(v)}
    catch(e){console.warn('Le stockage local est indisponible pour '+cle+'.',e);return defaut}
  };
  const sauver=(cle,valeur)=>{
    try{localStorage.setItem(cle,JSON.stringify(valeur))}
    catch(e){console.warn('Impossible d’enregistrer '+cle+' dans ce navigateur.',e)}
  };
  const journal=()=>{const v=lire(CLE_JOURNAL,[]);return Array.isArray(v)?v:[]};
  const noter=(type,details={})=>{
    const entrees=journal();
    entrees.push({date:new Date().toISOString(),page:location.pathname,type,...details});
    sauver(CLE_JOURNAL,entrees.slice(-MAX_ENTREES));
  };
  const etat=lire(CLE_ETAT,{});
  etat.erreurs=Array.isArray(etat.erreurs)?etat.erreurs.filter(t=>Number.isFinite(t)&&maintenant-t<FENETRE):[];
  etat.visites=Array.isArray(etat.visites)?etat.visites.filter(t=>Number.isFinite(t)&&maintenant-t<FENETRE):[];
  etat.rafraichissements=Array.isArray(etat.rafraichissements)?etat.rafraichissements.filter(t=>Number.isFinite(t)&&maintenant-t<FENETRE):[];
  etat.bloqueJusqua=Number.isFinite(etat.bloqueJusqua)?etat.bloqueJusqua:0;

  const derniereVisite=etat.visites.at(-1);
  etat.visites.push(maintenant);
  noter('visite',{intervalleMs:derniereVisite?maintenant-derniereVisite:null});
  if(etat.visites.length>=LIMITE&&!etat.bloqueJusqua){
    etat.bloqueJusqua=maintenant+BLOC;
    noter('blocage_visites_rapides',{dureeMs:BLOC});
  }
  if(etat.bloqueJusqua&&etat.bloqueJusqua<=maintenant){
    etat.bloqueJusqua=0;etat.erreurs=[];etat.rafraichissements=[];
    noter('fin_blocage');
  }
  sauver(CLE_ETAT,etat);
  let dejaVerifie=false;
  try{dejaVerifie=sessionStorage.getItem(CLE)==='ok'}
  catch(e){console.warn('La mémoire de session est indisponible.',e)}
  if(dejaVerifie&&etat.bloqueJusqua<=maintenant)return;

  const style=document.createElement('style');
  style.textContent=`
    .joker-verif{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:20px;background:rgba(7,8,18,.94);color:#f4f3f8;font:16px/1.5 system-ui,sans-serif}
    .joker-verif[hidden]{display:none}
    .joker-verif__carte{width:min(100%,420px);padding:26px;border:1px solid #69758a;border-radius:16px;background:linear-gradient(145deg,#292d35,#14161b);box-shadow:0 24px 80px #000b}
    .joker-verif__carte h1{margin:0 0 8px;font-size:1.5rem}
    .joker-verif__carte p{margin:0 0 18px;color:#c3c8d1}
    .joker-verif__question{display:block;margin:18px 0;font-size:1.25rem;font-weight:700}
    .joker-verif__somme{display:inline-block;padding:8px 16px;border:1px solid #79869b;border-radius:8px;background:#101217;font-size:1.6rem;letter-spacing:.08em}
    .joker-verif__carte input{display:block;width:100%;margin:10px 0 16px;padding:12px;border:1px solid #79869b;border-radius:8px;background:#0d0f13;color:#fff;font:inherit}
    .joker-verif__actions{display:flex;gap:10px}
    .joker-verif__actions button{flex:1;min-height:44px;padding:9px 12px;border:1px solid #8995a8;border-radius:8px;background:#343943;color:#fff;font:inherit;cursor:pointer}
    .joker-verif__actions button[type=submit]{background:#e3e5e8;color:#16181c;font-weight:700}
    .joker-verif__actions button:disabled,.joker-verif__carte input:disabled{opacity:.5;cursor:not-allowed}
    .joker-verif__export{width:100%;margin-top:12px;padding:9px 12px;border:1px solid #8995a8;border-radius:8px;background:#20232a;color:#fff;font:inherit;cursor:pointer}
    .joker-verif__message{min-height:1.5em;margin-top:12px!important;color:#ffd0d0!important}
  `;
  document.head.append(style);

  const racine=document.createElement('div');
  racine.className='joker-verif';
  racine.setAttribute('role','dialog');
  racine.setAttribute('aria-modal','true');
  racine.setAttribute('aria-labelledby','joker-verif-titre');
  racine.innerHTML=`
    <form class="joker-verif__carte">
      <h1 id="joker-verif-titre">Vérification anti-robot</h1>
      <p>Résous cette addition pour continuer sur le site.</p>
      <label class="joker-verif__question" for="joker-verif-reponse">Combien font <span class="joker-verif__somme"></span> ?</label>
      <input id="joker-verif-reponse" type="number" inputmode="numeric" step="1" autocomplete="off" required>
      <div class="joker-verif__actions">
        <button type="button" class="joker-verif__nouveau">Nouveaux nombres</button>
        <button type="submit">Continuer</button>
      </div>
      <button type="button" class="joker-verif__export">Télécharger le journal local</button>
      <p>Le journal est enregistré uniquement sur cet appareil.</p>
      <p class="joker-verif__message" role="status" aria-live="polite"></p>
    </form>
  `;
  document.body.append(racine);

  const somme=racine.querySelector('.joker-verif__somme');
  const entree=racine.querySelector('input');
  const message=racine.querySelector('.joker-verif__message');
  const carte=racine.querySelector('form');
  const nouveaux=racine.querySelector('.joker-verif__nouveau');
  const continuer=racine.querySelector('[type=submit]');
  const etats=new Map([...document.body.children].filter(e=>e!==racine).map(e=>[e,e.inert]));
  const overflow=document.body.style.overflow;
  etats.forEach((_,e)=>{e.inert=true});
  document.body.style.overflow='hidden';

  function exporterJournal(){
    const blob=new Blob([JSON.stringify(journal(),null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),lien=document.createElement('a');
    lien.href=url;lien.download='joker-journal-local.json';lien.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  racine.querySelector('.joker-verif__export').addEventListener('click',exporterJournal);
  if(location.pathname.endsWith('/admin.html')){
    const panneau=document.getElementById('panneau');
    if(panneau){
      const bouton=document.createElement('button');
      bouton.type='button';bouton.textContent='Télécharger le journal local de ce navigateur';
      bouton.addEventListener('click',exporterJournal);panneau.append(bouton);
    }
  }

  let attendu=0,debutQuestion=0,horloge=null;
  function creerQuestion(){
    const a=2+Math.floor(Math.random()*18),b=2+Math.floor(Math.random()*18);
    attendu=a+b;debutQuestion=Date.now();
    somme.textContent=`${a} + ${b}`;
    entree.value='';message.textContent='';entree.focus();
  }
  function afficherBlocage(){
    entree.disabled=nouveaux.disabled=continuer.disabled=true;
    function actualiser(){
      const restant=Math.max(0,etat.bloqueJusqua-Date.now());
      if(!restant){
        clearInterval(horloge);horloge=null;etat.bloqueJusqua=0;etat.erreurs=[];
        etat.rafraichissements=[];sauver(CLE_ETAT,etat);noter('fin_blocage');
        entree.disabled=nouveaux.disabled=continuer.disabled=false;
        creerQuestion();return;
      }
      const minutes=Math.floor(restant/60_000),secondes=Math.ceil(restant%60_000/1000);
      message.textContent=`Trop d’activité rapide ou de réponses incorrectes. Réessaie dans ${minutes} min ${secondes} s.`;
    }
    actualiser();if(!horloge)horloge=setInterval(actualiser,1000);
  }
  nouveaux.addEventListener('click',()=>{
    const maintenant=Date.now();
    etat.rafraichissements=etat.rafraichissements.filter(t=>maintenant-t<FENETRE);
    etat.rafraichissements.push(maintenant);
    noter('nouveaux_nombres');
    if(etat.rafraichissements.length>=LIMITE){
      etat.bloqueJusqua=maintenant+BLOC;sauver(CLE_ETAT,etat);
      noter('blocage_rafraichissements_rapides',{dureeMs:BLOC});afficherBlocage();return;
    }
    sauver(CLE_ETAT,etat);creerQuestion();
  });
  carte.addEventListener('submit',e=>{
    e.preventDefault();const maintenant=Date.now();
    if(Number(entree.value)!==attendu){
      etat.erreurs=etat.erreurs.filter(t=>maintenant-t<FENETRE);
      etat.erreurs.push(maintenant);noter('reponse_incorrecte',{nombreDansLaMinute:etat.erreurs.length});
      sauver(CLE_ETAT,etat);
      if(etat.erreurs.length>=LIMITE){
        etat.bloqueJusqua=maintenant+BLOC;sauver(CLE_ETAT,etat);
        noter('blocage_reponses_incorrectes',{dureeMs:BLOC});afficherBlocage();
      }else{
        message.textContent=`Réponse incorrecte (${etat.erreurs.length}/${LIMITE}). Réessaie ou demande de nouveaux nombres.`;
        entree.select();
      }
      return;
    }
    const delai=maintenant-debutQuestion;
    etat.erreurs=[];sauver(CLE_ETAT,etat);
    noter(delai<1200?'verification_tres_rapide':'verification_reussie',{delaiMs:delai});
    try{sessionStorage.setItem(CLE,'ok')}
    catch(e){console.warn('La vérification sera redemandée sur la prochaine page.',e)}
    if(horloge)clearInterval(horloge);
    racine.remove();style.remove();etats.forEach((inert,e)=>{e.inert=inert});
    document.body.style.overflow=overflow;
  });
  if(etat.bloqueJusqua>Date.now())afficherBlocage();
  else creerQuestion();
})();
