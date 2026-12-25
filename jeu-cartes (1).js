JEUX.cartes={titre:'Cartes',lancer(){
  const STYLES=['Le 8 américain','Bataille','Duel 21'];
  choix('options',STYLES,variante,v=>{if(enLigne()&&moi===1&&lien)return dire('C’est le créateur du code qui choisit le jeu.');variante=v;ouvrir('cartes')});
  const S=['♠','♥','♦','♣'],V=['A','2','3','4','5','6','7','8','9','10','V','D','R'];
  const melanger=a=>{for(let i=a.length-1;i>0;i--){const j=alea()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  let pioche=melanger(S.flatMap(s=>V.map(v=>({s,v,id:v+s})))),tour=0,fini=false,cache=false;
  const nom=j=>mode===0?(j?'L’ordinateur':'Toi'):'Joueur '+(j+1);
  const gagnant=j=>mode===0?(j?'L’ordinateur gagne.':'Tu as gagné !'):'Le joueur '+(j+1)+' gagne !';
  function carte(c,dos){const b=el('button',null,'carte'+(dos?' dos':'♥♦'.includes(c.s)?' rouge':''));b.disabled=true;
    if(!dos){const s=c.s+'\uFE0E';b.setAttribute('aria-label',c.id);b.append(el('small',c.v+s),el('b','VDR'.includes(c.v)?{V:'♞',D:'♛',R:'♚'}[c.v]+'\uFE0E':s),el('small',c.v+s,'bas'))}return b}
  const rang=()=>el('div',null,'main-cartes');
  const action=(texte,c,actif)=>{const b=el('button',texte,'action');b.disabled=!actif;b.onclick=()=>coup(c);return b};
  function table(msg,...contenu){dire(attente()||msg);if(attente())return $('plateau').replaceChildren();
    const t=el('div',null,'tapis');t.append(...contenu);$('plateau').replaceChildren(t)}
  const peut=()=>!fini&&!estOrdi(tour)&&!bloque(tour);
  const suite=()=>{if(!fini&&estOrdi(tour))plusTard(ordi,800)};
  let appliquer,ordi,dessiner,indice;

  if(variante===0){
    const mains=[pioche.splice(0,7),pioche.splice(0,7)],pile=[pioche.splice(pioche.findIndex(c=>c.v!=='8'),1)[0]];
    let couleur=pile[0].s,huit=null;
    const ok=c=>c.v==='8'||c.s===couleur||c.v===pile.at(-1).v;
    const compte=(m,s)=>m.filter(x=>x.s===s&&x.v!=='8').length;
    const preferee=m=>S.slice().sort((a,b)=>compte(m,b)-compte(m,a))[0];
    const conseil=m=>{const l=m.filter(ok);return l.filter(x=>x.v!=='8').sort((a,b)=>compte(m,b.s)-compte(m,a.s))[0]||l[0]};
    const passer=msg=>{tour=1-tour;cache=mode===1;dessiner(msg);suite()};
    appliquer=c=>{if(fini)return false;const main=mains[tour];
      if(c.pioche){if(main.some(ok))return false;if(!pioche.length)pioche=melanger(pile.splice(0,pile.length-1));
        const n=pioche.pop();if(n)main.push(n);if(n&&ok(n)){dessiner('Carte piochée : elle peut être jouée.');suite()}else passer();return true}
      const x=main.find(y=>y.id===c.id);if(!x||!ok(x)||(x.v==='8'&&!S.includes(c.s)))return false;
      main.splice(main.indexOf(x),1);pile.push(x);couleur=x.v==='8'?c.s:x.s;huit=null;
      if(!main.length){fini=true;dessiner(gagnant(tour))}else passer();return true};
    ordi=()=>{const m=mains[tour],l=m.filter(ok);if(!l.length)return appliquer({pioche:true});
      let c=niveau===0?l[Math.random()*l.length|0]:niveau===1?l[0]:conseil(m);if(niveau===3&&mains[0].length<=2)c=l.find(x=>x.v==='8')||c;
      appliquer({id:c.id,s:niveau===0?S[Math.random()*4|0]:preferee(m)})};
    indice=()=>{const c=conseil(mains[tour]);return !c?'Indice : pioche une carte.':'Indice : joue '+c.id+(c.v==='8'?' et choisis '+preferee(mains[tour]):'')+'.'};
    dessiner=msg=>{const vue=enLigne()?moi:mode===1?tour:0,p=peut()&&tour===vue;
      if(cache&&!fini){const b=el('button','Montrer les cartes du joueur '+(tour+1),'action');b.onclick=()=>{cache=false;dessiner()};return table('Passe le téléphone au joueur '+(tour+1)+'.',b)}
      const adv=rang(),milieu=rang(),main=rang(),talon=carte(null,true);
      mains[1-vue].forEach(()=>adv.append(carte(null,true)));
      talon.disabled=!p||mains[vue].some(ok);talon.setAttribute('aria-label','Piocher');talon.onclick=()=>coup({pioche:true});
      milieu.append(talon,carte(pile.at(-1)),el('strong',couleur+'\uFE0E','demande'));
      mains[vue].forEach(c=>{const b=carte(c);b.disabled=!p||!ok(c);b.onclick=()=>{if(c.v==='8'){huit=c;dessiner('Choisis la nouvelle couleur.')}else coup({id:c.id})};main.append(b)});
      const extra=[];if(huit){const ch=rang();S.forEach(s=>ch.append(action(s+'\uFE0E',{id:huit.id,s},true)));extra.push(ch)}
      table(msg||(tour===vue?'À toi : même couleur, même valeur, ou un 8.':'Tour de l’adversaire.'),adv,milieu,main,...extra)};
  }else if(variante===1){
    const tas=[pioche.splice(0,26),pioche],force=c=>c.v==='A'?14:V.indexOf(c.v)+1;let vus=null,manche=0;
    appliquer=c=>{if(fini||!c.tirer)return false;const mise=[];let g=-1;manche++;
      while(tas[0].length&&tas[1].length){vus=[tas[0].shift(),tas[1].shift()];mise.push(...vus);
        const d=force(vus[0])-force(vus[1]);if(d){g=d>0?0:1;break}mise.push(...tas[0].splice(0,1),...tas[1].splice(0,1))}
      if(g>=0)tas[g].push(...melanger(mise));
      if(!tas[0].length||!tas[1].length||manche>=150){fini=true;const f=tas[0].length-tas[1].length;dessiner(f?gagnant(f>0?0:1):'Partie nulle.')}
      else{tour=1-tour;if(mode===0)tour=0;dessiner(g<0?'Égalité.':nom(g)+' remporte la levée.')}return true};
    indice=()=>'Indice : à la bataille, seul le hasard décide. Retourne une carte.';
    dessiner=msg=>{const m=rang();m.append(vus?carte(vus[0]):carte(null,true),el('strong','VS','demande'),vus?carte(vus[1]):carte(null,true));
      table(msg||'La plus forte carte l’emporte.',el('p',nom(0)+' : '+tas[0].length+' cartes · '+nom(1)+' : '+tas[1].length+' cartes'),m,action('Retourner',{tirer:true},peut()))};
  }else{
    const points=[0,0];let mains,reste,manche=0;
    const total=m=>{let t=0,as=0;m.forEach(c=>{if(c.v==='A'){as++;t+=11}else t+=Math.min(V.indexOf(c.v)+1,10)});while(t>21&&as--)t-=10;return t};
    const tirer=()=>{if(!pioche.length)pioche=melanger(S.flatMap(s=>V.map(v=>({s,v,id:v+s}))));return pioche.pop()};
    const distribuer=()=>{mains=[[tirer(),tirer()],[tirer(),tirer()]];reste=[false,false];tour=manche%2};
    distribuer();
    appliquer=c=>{if(fini||(!c.tire&&!c.reste))return false;let msg;
      if(c.tire)mains[tour].push(tirer());if(c.reste||total(mains[tour])>=21)reste[tour]=true;
      if(reste[0]&&reste[1]){const [a,b]=mains.map(m=>total(m)>21?0:total(m)),g=a===b?-1:a>b?0:1;if(g>=0)points[g]++;manche++;
        msg='Manche : '+total(mains[0])+' contre '+total(mains[1])+'. '+(g<0?'Égalité.':nom(g)+' marque.');
        if(manche>=5){fini=true;const f=points[0]-points[1];dessiner(msg+' '+(f?gagnant(f>0?0:1):'Partie nulle.'));return true}
        const anciennes=mains;distribuer();dessiner(msg,anciennes);suite();return true}
      if(!reste[1-tour])tour=1-tour;dessiner();suite();return true};
    const seuil=()=>[12,14,16,17][niveau];
    ordi=()=>{const t=total(mains[tour]),autre=mains[1-tour],tire=niveau===3&&reste[1-tour]?total(autre)<=21&&t<total(autre):t<seuil();appliquer(tire?{tire:true}:{reste:true})};
    indice=()=>total(mains[tour])<(reste[1-tour]&&total(mains[1-tour])<=21?total(mains[1-tour]):16)?'Indice : tire une carte.':'Indice : reste.';
    dessiner=(msg,anciennes)=>{const lignes=[el('p','Manche '+Math.min(manche+1,5)+'/5 · '+nom(0)+' '+points[0]+' – '+points[1]+' '+nom(1))];
      mains.forEach((m,j)=>{const r=rang();m.forEach(c=>r.append(carte(c)));lignes.push(el('p',nom(j)+' : '+total(m)+(reste[j]?' (reste)':'')),r)});
      const b=rang();b.append(action('Tirer',{tire:true},peut()),action('Rester',{reste:true},peut()));
      table(msg||nom(tour)+' : tirer ou rester ? Le plus proche de 21 l’emporte.',...lignes,b)};
  }
  dessiner();suite();
  return {appliquer,pret:s=>!fini&&tour===s,indice:()=>peut()?indice():'Attends ton tour.'};
}};
