JEUX.echecs={titre:'Échecs',lancer(){
  const e=new Chess(),val={p:1,n:3,b:3.2,r:5,q:9,k:0},glyphe={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
  let choisi=null;const siege=()=>e.turn()==='w'?0:1;
  // Score vu par le camp qui doit jouer
  function note(){if(e.in_checkmate())return -1000;if(e.in_draw()||e.in_stalemate())return 0;
    let s=0;e.board().forEach((l,r)=>l.forEach((p,c)=>{if(p)s+=(p.color===e.turn()?1:-1)*(val[p.type]+(p.type==='k'?0:.04*(4-Math.max(Math.abs(r-3.5),Math.abs(c-3.5)))))}));return s}
  function chercher(d,a,b){if(!d||e.game_over())return note();
    for(const m of e.moves().sort((x,y)=>y.includes('x')-x.includes('x'))){e.move(m);const s=-chercher(d-1,-b,-a);e.undo();if(s>=b)return s;if(s>a)a=s}return a}
  function ordi(){const coups=e.moves({verbose:true});let choix=coups[Math.random()*coups.length|0];
    if(niveau>0){const debut=Date.now(),prof=[0,0,1,2][niveau];let top=-1e9;
      for(const m of coups.sort((x,y)=>!!y.captured-!!x.captured)){e.move(m);const s=-chercher(prof,-1e9,-top+.2)+Math.random()*.1;e.undo();if(s>top){top=s;choix=m}
        if(Date.now()-debut>4000)break}}
    appliquer({de:choix.from,a:choix.to})}
  function appliquer(c){if(!e.move({from:c.de,to:c.a,promotion:'q'}))return false;choisi=null;dessiner();
    if(estOrdi(siege())&&!e.game_over())plusTard(ordi,500);return true}
  function clic(s){if(e.game_over()||estOrdi(siege())||bloque(siege()))return;
    if(choisi&&e.moves({square:choisi,verbose:true}).some(m=>m.to===s))return coup({de:choisi,a:s});
    const p=e.get(s);choisi=p&&p.color===e.turn()?s:null;dessiner()}
  function dessiner(){
    const g=grille(8),cibles=choisi?e.moves({square:choisi,verbose:true}).map(m=>m.to):[],cases=[];
    e.board().forEach((ligne,r)=>ligne.forEach((p,c)=>{const s='abcdefgh'[c]+(8-r);
      const b=el('button',p?glyphe[p.type]+'\uFE0E':'','case echec '+((r+c)%2?'fonce':'clair')+(p?' p'+p.color:''));
      b.setAttribute('aria-label',s);if(s===choisi)b.classList.add('choisi');if(cibles.includes(s))b.classList.add('cible');b.onclick=()=>clic(s);cases.push(b)}));
    g.append(...(enLigne()&&moi===1?cases.reverse():cases));
    const t=e.turn()==='w'?'Blancs':'Noirs';
    dire(attente()||(e.in_checkmate()?'Échec et mat ! Les '+(t==='Blancs'?'Noirs':'Blancs')+' gagnent.':e.in_draw()||e.in_stalemate()?'Partie nulle.':'Au tour des '+t+(e.in_check()?' : échec !':'.')));
  }
  dessiner();
  return {appliquer,pret:s=>siege()===s&&!e.game_over()};
}};
