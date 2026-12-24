JEUX.cartes={titre:'Cartes : le 8',lancer(){
  const S=['♠','♥','♦','♣'],V=['A','2','3','4','5','6','7','8','9','10','V','D','R'];
  const melanger=a=>{for(let i=a.length-1;i>0;i--){const j=alea()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  let pioche=melanger(S.flatMap(s=>V.map(v=>({s,v,id:v+s}))));
  const mains=[pioche.splice(0,7),pioche.splice(0,7)],pile=[pioche.splice(pioche.findIndex(c=>c.v!=='8'),1)[0]];
  let couleur=pile[0].s,tour=0,fini=false,huit=null,cache=false;
  const ok=c=>c.v==='8'||c.s===couleur||c.v===pile.at(-1).v;
  function piocher(main){if(!pioche.length)pioche=melanger(pile.splice(0,pile.length-1));const c=pioche.pop();if(c)main.push(c);return c}
  function passer(msg){tour=1-tour;cache=mode===1;dessiner(msg);if(estOrdi(tour))plusTard(ordi,900)}
  function appliquer(c){if(fini)return false;const main=mains[tour];
    if(c.pioche){if(main.some(ok))return false;const n=piocher(main);if(n&&ok(n)){dessiner('Carte piochée : elle peut être jouée.');if(estOrdi(tour))plusTard(ordi,700)}else passer();return true}
    const carte=main.find(x=>x.id===c.id);if(!carte||!ok(carte)||(carte.v==='8'&&!S.includes(c.s)))return false;
    main.splice(main.indexOf(carte),1);pile.push(carte);couleur=carte.v==='8'?c.s:carte.s;huit=null;
    if(!main.length){fini=true;dessiner((mode===0?(tour?'L’ordinateur gagne.':'Tu as gagné !'):'Le joueur '+(tour+1)+' gagne !'))}else passer();return true}
  function ordi(){const main=mains[tour],l=main.filter(ok);if(!l.length)return appliquer({pioche:true});
    const compte=s=>main.filter(x=>x.s===s&&x.v!=='8').length,autres=l.filter(x=>x.v!=='8');let c=l[0];
    if(niveau===0)c=l[Math.random()*l.length|0];
    else if(niveau>=2)c=autres.sort((a,b)=>compte(b.s)-compte(a.s))[0]||l[0];
    if(niveau===3&&mains[0].length<=2)c=l.find(x=>x.v==='8')||c;
    appliquer({id:c.id,s:niveau===0?S[Math.random()*4|0]:S.slice().sort((a,b)=>compte(b)-compte(a))[0]})}
  const carte=c=>el('button',c.v+c.s+'\uFE0E','carte'+('♥♦'.includes(c.s)?' rouge':''));
  function dessiner(msg){
    const zone=$('plateau');zone.replaceChildren();dire(attente()||msg||(fini?'':'Même couleur, même valeur, ou un 8.'));if(attente())return;
    const vue=enLigne()?moi:mode===1?tour:0,jePeux=!fini&&tour===vue&&!estOrdi(tour)&&!bloque(tour);
    if(cache&&!fini){const b=el('button','Je suis le joueur '+(tour+1)+', montrer mes cartes');b.onclick=()=>{cache=false;dessiner()};zone.append(el('p','Passe le téléphone au joueur '+(tour+1)+'.'),b);return}
    const milieu=el('div',null,'main-cartes'),main=el('div',null,'main-cartes'),haut=carte(pile.at(-1)),p=el('button','Piocher');
    haut.disabled=true;haut.style.opacity=1;p.disabled=!jePeux||mains[vue].some(ok);p.onclick=()=>coup({pioche:true});milieu.append(haut,p);
    mains[vue].forEach(c=>{const b=carte(c);b.disabled=!jePeux||!ok(c);b.onclick=()=>{if(c.v==='8'){huit=c;dessiner('Choisis la nouvelle couleur.')}else coup({id:c.id})};main.append(b)});
    zone.append(el('p','Adversaire : '+mains[1-vue].length+' carte(s)'),milieu,el('p','Couleur demandée : '+couleur+'\uFE0E'),el('p',tour===vue?'À toi de jouer':'Tour de l’adversaire'),main);
    if(huit){const ch=el('div',null,'main-cartes');S.forEach(s=>{const b=el('button',s+'\uFE0E','carte'+('♥♦'.includes(s)?' rouge':''));b.onclick=()=>coup({id:huit.id,s});ch.append(b)});zone.append(ch)}
  }
  dessiner();
  return {appliquer,pret:s=>!fini&&tour===s};
}};
