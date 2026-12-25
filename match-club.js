// Mon club, carrière (pièces et recrues), ambiance et commentaires
const Club={
  lire(){const base={nom:'Joker FC',couleur:'#8b5cf6',joueurs:'Joker,Kaïto,Ralph,Jimmy,Peterson,Wood,Steeve,Mackendy,Darby,Ricardo,Jeff',pieces:0,bonus:0};
    try{return {...base,...JSON.parse(localStorage.getItem('joker_club'))}}catch(e){return base}},
  ecrire(c){try{localStorage.setItem('joker_club',JSON.stringify(c))}catch(e){}this.installer()},
  installer(){const c=this.lire(),noms=c.joueurs.split(',').map(n=>n.trim().slice(0,16)).filter(Boolean);while(noms.length<11)noms.push('Joueur '+(noms.length+1));
    const fiche=['🃏 '+c.nom,c.couleur,76+c.bonus,noms.slice(0,11).join(','),'Réserve A,Réserve B,Réserve C'];
    if(this.index==null)this.index=EQUIPES.push(fiche)-1;else EQUIPES[this.index]=fiche},
  MARCHE:[['Messi',9,400],['Mbappé',10,400],['Haaland',9,350],['Yamal',8,350],['Pedri',6,250],['Van Dijk',2,250],['Courtois',0,200]],
  gain(moi,lui){const c=this.lire(),g=moi>lui?100:moi===lui?40:10;c.pieces+=g;this.ecrire(c);return g},
  ecran(zone,retour){const c=this.lire(),m=el('div',null,'menu-match');
    const champ=(t,type,cle)=>{const l=el('label',t),i=el('input');i.type=type;i.value=c[cle];i.className='champ';i.onchange=()=>{c[cle]=i.value;this.ecrire(c)};l.append(i);m.append(l)};
    m.append(el('h2','Mon club · '+c.pieces+' pièces · niveau '+(76+c.bonus)));champ('Nom du club','text','nom');champ('Couleur du maillot','color','couleur');champ('Les 11 joueurs (séparés par des virgules)','text','joueurs');
    const acheter=(texte,prix,dispo,effet)=>{const b=el('button',texte+' · '+prix+' pièces','action');b.disabled=!dispo||c.pieces<prix;b.onclick=()=>{c.pieces-=prix;effet();this.ecrire(c);this.ecran(zone,retour)};m.append(b)};
    acheter('Entraînement : niveau +1',150,c.bonus<14,()=>c.bonus++);
    for(const [nom,poste,prix] of this.MARCHE)acheter('Recruter '+nom,prix,!c.joueurs.includes(nom),()=>{const l=c.joueurs.split(',');l[poste]=nom;c.joueurs=l.join(',');c.bonus=Math.min(14,c.bonus+1)});
    const r=el('button','Retour au match','action');r.onclick=retour;m.append(el('p','Victoire : 100 pièces · Nul : 40 · Défaite : 10'),r);zone.replaceChildren(m)}
};
Club.installer();
const Ambiance={voix:false,foule:null,
  demarrer(){if(!ctx||this.foule)return;const n=ctx.sampleRate*2,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<n;i++){v=v*.96+(Math.random()-.5)*.2;d[i]=v}
    const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;g.gain.value=muet?0:.08;s.connect(g).connect(ctx.destination);s.start();this.foule={s,g}},
  regler(fort){if(this.foule)this.foule.g.gain.setTargetAtTime(muet?0:fort?.45:.08,ctx.currentTime,.3)},
  dire(t){if(!this.voix||muet||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=1.1;speechSynthesis.speak(u)},
  arreter(){if(this.foule){this.foule.s.stop();this.foule=null}if(window.speechSynthesis)speechSynthesis.cancel()}
};
