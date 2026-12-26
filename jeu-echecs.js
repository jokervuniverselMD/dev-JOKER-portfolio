JEUX.echecs={titre:'Échecs',lancer(){
  const jeu=new Chess(),noms={p:'pion',n:'cavalier',b:'fou',r:'tour',q:'reine',k:'roi'};
  const symboles={w:{p:'♙',n:'♘',b:'♗',r:'♖',q:'♕',k:'♔'},b:{p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'}};
  let choisi=null,coups=[],fini=false,relief=false,retourne=enLigne()&&moi===1;
  choix('options',['Échiquier 2D','Échiquier 3D'],0,i=>{relief=!!i;dessiner()});
  bouton('options','Changer de côté',()=>{retourne=!retourne;dessiner()});

  function terminal(){
    if(jeu.in_checkmate()){fini=true;return 'Échec et mat : les '+(jeu.turn()==='w'?'Noirs':'Blancs')+' gagnent.'}
    if(jeu.in_draw()){fini=true;return 'Partie nulle.'}
    return '';
  }
  function dessiner(){
    const cibles=coups.map(m=>m.to);
    if(relief){
      const h=el('div');$('plateau').replaceChildren(h);
      Echecs3D.dessiner(h,jeu.board(),choisi,cibles,cliquer,retourne);
      return;
    }
    const g=grille(8);g.classList.add('relief');
    const board=jeu.board();
    for(let ligne=0;ligne<8;ligne++)for(let colonne=0;colonne<8;colonne++){
      const r=retourne?7-ligne:ligne,c=retourne?7-colonne:colonne;
      const square='abcdefgh'[c]+(8-r),piece=board[r][c];
      const b=el('button','','case echec '+((r+c)%2?'fonce':'clair'));
      if(square===choisi)b.classList.add('choisi');
      if(cibles.includes(square))b.classList.add('cible');
      b.setAttribute('aria-label',square+(piece?' '+(piece.color==='w'?'blanc ':'noir ')+noms[piece.type]:' vide'));
      if(piece)b.append(el('span',symboles[piece.color][piece.type],piece.color==='w'?'pw':'pb'));
      b.onclick=()=>cliquer(square);g.append(b);
    }
  }
  function actualiser(){
    const fin=terminal(),camp=jeu.turn()==='w'?'Blancs':'Noirs';
    if(fin)dire(fin);
    else dire(attente()||'Au tour des '+camp+(jeu.in_check()?' : échec !':'.'));
    dessiner();
  }
  function cliquer(square){
    const joueur=jeu.turn()==='w'?0:1;
    if(fini||estOrdi(joueur)||bloque(joueur))return;
    const coupChoisi=coups.find(m=>m.to===square);
    if(coupChoisi){coup({from:coupChoisi.from,to:coupChoisi.to,promotion:coupChoisi.promotion||'q'});return}
    const piece=jeu.get(square);
    choisi=piece&&piece.color===jeu.turn()?square:null;
    coups=choisi?jeu.moves({square:choisi,verbose:true}):[];
    dessiner();
  }
  function valeur(c){
    const pieces={p:1,n:3,b:3,r:5,q:9,k:0};
    const m=jeu.move({from:c.from,to:c.to,promotion:c.promotion||'q'});
    if(!m)return -Infinity;
    const s=(c.captured?pieces[c.captured]*10:0)+(c.promotion?pieces[c.promotion]*3:0)+(jeu.in_check()?2:0)+(jeu.in_checkmate()?100:0);
    jeu.undo();return s;
  }
  function ordi(){
    const l=jeu.moves({verbose:true});
    if(!l.length)return;
    const tries=l.map(m=>({m,s:valeur(m)+Math.random()})).sort((a,b)=>b.s-a.s);
    const taille=[tries.length,Math.ceil(tries.length/2),Math.min(4,tries.length),1][niveau]||1;
    const m=tries[Math.random()*taille|0].m;
    coup({from:m.from,to:m.to,promotion:m.promotion||'q'});
  }
  function appliquer(m){
    if(fini||!m||typeof m.from!=='string'||typeof m.to!=='string')return false;
    if(!jeu.move({from:m.from,to:m.to,promotion:m.promotion||'q'}))return false;
    choisi=null;coups=[];actualiser();
    if(!fini&&mode===0&&jeu.turn()==='b')plusTard(ordi,450);
    return true;
  }
  function indice(){
    if(fini||estOrdi(jeu.turn()==='w'?0:1)||bloque(jeu.turn()==='w'?0:1))return 'Attends ton tour.';
    const l=jeu.moves({verbose:true}).sort((a,b)=>valeur(b)-valeur(a));
    if(!l.length)return 'Aucun coup disponible.';
    choisi=l[0].from;coups=jeu.moves({square:choisi,verbose:true});dessiner();
    return 'Indice : joue la pièce entourée vers un point vert.';
  }
  actualiser();
  return {appliquer,pret:s=>!fini&&(jeu.turn()==='w'?0:1)===s,indice};
}};
