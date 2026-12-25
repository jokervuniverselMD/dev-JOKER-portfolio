(()=>{
const R=(a,b)=>Array.from({length:Math.abs(b-a)+1},(_,i)=>a+(b>a?i:-i));
const PISTE=[...R(1,5).map(c=>[6,c]),...R(5,0).map(r=>[r,6]),[0,7],[0,8],...R(1,5).map(r=>[r,8]),...R(9,14).map(c=>[6,c]),[7,14],[8,14],...R(13,9).map(c=>[8,c]),...R(9,14).map(r=>[r,8]),[14,7],[14,6],...R(13,9).map(r=>[r,6]),...R(5,0).map(c=>[8,c]),[7,0],[6,0]];
const COUL=[[1,c=>[7,c]],[1,c=>[c,7]],[1,c=>[7,14-c]],[1,c=>[14-c,7]]].map(x=>x[1]);
const NOMS=['Rouge','Vert','Jaune','Bleu'],BASE=[[1,1],[1,10],[10,10],[10,1]],FIN=[[7,6],[6,7],[7,8],[8,7]],SUR=[0,8,13,21,26,34,39,47];
JEUX.ludo={titre:'Ludo',lancer(){
  const pions=NOMS.map(()=>[-1,-1,-1,-1]);let tour=0,de=0,fini=false;
  const actifs={2:[0,2],3:[0,1,2],4:[0,1,2,3]}[nbLudo],rang=()=>actifs.indexOf(tour);
  const humains=mode===0?1:mode===1?nbLudo:2;
  choix('options',['2 joueurs','3 joueurs','4 joueurs'],nbLudo-2,i=>{if(enLigne()&&moi===1&&lien)return dire('C’est le créateur du code qui choisit.');nbLudo=i+2;ouvrir('ludo')});
  const lancerDe=el('button','Lancer le dé');$('options').append(lancerDe);
  const cube=el('div',null,'cube');[1,6,3,4,5,2].forEach(n=>{const f=el('span',null,'f f'+n);for(let i=0;i<n;i++)f.append(el('i'));cube.append(f)});
  const scene=el('div',null,'de');scene.append(cube);scene.onclick=()=>lancerDe.click();$('options').append(scene);
  const FACES={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};let tours=0;
  function montrer(n){tours++;const [x,y]=FACES[n];cube.style.transform=`rotateX(${x+720*tours}deg) rotateY(${y+360*tours}deg)`;son('de')}
  const caseDe=(j,p)=>(j*13+p)%52;
  const position=(j,p,k)=>p<0?[BASE[j][0]+(k>>1)*3,BASE[j][1]+(k%2)*3]:p<=50?PISTE[caseDe(j,p)]:p<56?COUL[j](p-50):FIN[j];
  const possibles=()=>[0,1,2,3].filter(k=>{const p=pions[tour][k];return p<0?de===6:p+de<=56});
  function suivant(){if(de!==6)tour=actifs[(rang()+1)%actifs.length];de=0;dessiner();commencer()}
  function commencer(){if(fini)return;const bot=rang()>=humains;lancerDe.disabled=bot||bloque(rang());if(attente())return dire(attente());
    dire(NOMS[tour]+(bot?' (ordinateur) joue…':' : lance le dé.'));if(bot)plusTard(lance,500)}
  function lance(){if(de||fini)return false;de=1+alea()*6|0;montrer(de);lancerDe.disabled=true;const l=possibles();dessiner();
    dire(NOMS[tour]+' fait '+de+(l.length?rang()<humains?' : touche un pion.':'.':' : aucun coup.'));
    if(!l.length)plusTard(suivant,900);else if(rang()>=humains)plusTard(()=>avancer(choisir(l)),600);else if(l.length===1)plusTard(()=>avancer(l[0]),500);return true}
  const prend=(p)=>{if(p>50||p<0)return false;const c=caseDe(tour,p);return !SUR.includes(c)&&pions.some((a,j)=>j!==tour&&a.some(q=>q>=0&&q<=50&&caseDe(j,q)===c))};
  function choisir(l,f){const s=k=>{const p=pions[tour][k],n=p<0?0:p+de;return (n===56?500:0)+(prend(n)?300:0)+(p<0?200:0)+n};const force=f??(enLigne()?2:niveau);if(force===0)return l[alea()*l.length|0];
    const loin=k=>pions[tour][k];
    const danger=k=>{const p=pions[tour][k],n=p<0?0:p+de;if(n>50||SUR.includes(caseDe(tour,n)))return 0;return pions.some((a,j)=>j!==tour&&a.some(q=>{const d=(caseDe(tour,n)-caseDe(j,q)+52)%52;return q>=0&&q<=50&&d>0&&d<=6&&q+d<=50}))?250:0};
    const note=k=>force===1?loin(k):s(k)-(force===3?danger(k):0);return l.sort((a,b)=>note(b)-note(a))[0]}
  function avancer(k){if(!de||fini||!possibles().includes(k))return false;const p=pions[tour][k],n=p<0?0:p+de;
    if(prend(n)){const c=caseDe(tour,n);pions.forEach((a,j)=>{if(j!==tour)a.forEach((q,i)=>{if(q>=0&&q<=50&&caseDe(j,q)===c)a[i]=-1})})}
    pions[tour][k]=n;
    if(pions[tour].every(q=>q===56)){fini=true;dessiner();lancerDe.disabled=true;dire(NOMS[tour]+' gagne la partie !');return true}
    suivant();return true}
  lancerDe.onclick=()=>{if(rang()<humains&&!bloque(rang()))coup({de:true})};
  function dessiner(){
    const g=grille(15);g.classList.add('relief');const m=[...Array(225)].map((_,i)=>{const r=i/15|0,c=i%15,d=el('div',null,'case ludo');
      const q=(r<6||r>8)&&(c<6||c>8)?(r<6?(c<6?0:1):(c<6?3:2)):-1;if(q>=0)d.classList.add('c'+q);g.append(d);return d});
    const a=([r,c])=>m[r*15+c];
    for(let j=0;j<4;j++){[0,1,2,3].forEach(k=>a(position(j,-1,k)).classList.replace('c'+j,'ludo'));R(1,5).forEach(i=>a(COUL[j](i)).classList.add('c'+j));a(PISTE[j*13]).classList.add('c'+j);a(FIN[j]).classList.add('c'+j)}
    SUR.forEach(i=>a(PISTE[i]).classList.add('sur'));
    let jouables=de&&rang()<humains&&!bloque(rang())?possibles():[];
    if(jouables.length<2)jouables=[];
    pions.forEach((liste,j)=>actifs.includes(j)&&liste.forEach((p,k)=>{const b=el('button','','pion c'+j);b.setAttribute('aria-label','pion '+NOMS[j]+' '+(k+1));
      if(j===tour&&jouables.includes(k)){b.classList.add('jouable');b.onclick=()=>coup({pion:k})}a(position(j,p,k)).append(b)}));
  }
  dessiner();commencer();
  function indice(){if(fini||rang()>=humains||bloque(rang()))return 'Attends ton tour.';if(!de)return 'Indice : lance le dé.';
    const l=possibles();if(!l.length)return 'Aucun coup possible.';const k=choisir(l,3);
    dessiner();const b=document.querySelector(`[aria-label="pion ${NOMS[tour]} ${k+1}"]`);if(b)b.style.outline='4px solid #000';return 'Indice : joue le pion entouré en noir.'}
  return {indice,appliquer:c=>c.de?lance():avancer(c.pion),
    pret:x=>!fini&&rang()===x&&(!de||possibles().length>1)};
}};
})();
