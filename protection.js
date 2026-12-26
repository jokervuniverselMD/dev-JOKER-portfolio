(()=>{
  const CLE='joker_verification_humaine';
  try{
    if(sessionStorage.getItem(CLE)==='ok')return;
  }catch(e){
    console.warn('La mémoire de session est indisponible; la vérification sera redemandée sur chaque page.',e);
  }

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
      <p class="joker-verif__message" role="status" aria-live="polite"></p>
    </form>
  `;
  document.body.append(racine);

  const somme=racine.querySelector('.joker-verif__somme');
  const entree=racine.querySelector('input');
  const message=racine.querySelector('.joker-verif__message');
  const carte=racine.querySelector('form');
  const etats=new Map([...document.body.children].filter(e=>e!==racine).map(e=>[e,e.inert]));
  const overflow=document.body.style.overflow;
  etats.forEach((_,e)=>{e.inert=true});
  document.body.style.overflow='hidden';

  let attendu=0;
  function creerQuestion(){
    const a=2+Math.floor(Math.random()*18),b=2+Math.floor(Math.random()*18);
    attendu=a+b;
    somme.textContent=`${a} + ${b}`;
    entree.value='';
    message.textContent='';
    entree.focus();
  }
  racine.querySelector('.joker-verif__nouveau').addEventListener('click',creerQuestion);
  carte.addEventListener('submit',e=>{
    e.preventDefault();
    if(Number(entree.value)!==attendu){
      message.textContent='Réponse incorrecte. Réessaie ou demande de nouveaux nombres.';
      entree.select();
      return;
    }
    try{
      sessionStorage.setItem(CLE,'ok');
    }catch(e){
      console.warn('La vérification ne peut pas être mémorisée; elle sera redemandée sur la prochaine page.',e);
    }
    racine.remove();
    style.remove();
    etats.forEach((inert,e)=>{e.inert=inert});
    document.body.style.overflow=overflow;
  });
  creerQuestion();
})();
