let monEquipe=10,sonEquipe=11,dureeMatch=3,maForme='4-3-3',competition=0,vue3d=true;
const Tournoi={lire(){try{return JSON.parse(localStorage.getItem('joker_tournoi'))}catch(e){return null}},
  ecrire(t){try{t?localStorage.setItem('joker_tournoi',JSON.stringify(t)):localStorage.removeItem('joker_tournoi')}catch(e){}},
  butsAuHasard:(a,b)=>{let n=0;for(let i=0;i<6;i++)if(Math.random()<.22+(EQUIPES[a][2]-EQUIPES[b][2])/100)n++;return n},
  creer(type,moiEq){const autres=EQUIPES.map((_,i)=>i).filter(i=>i!==moiEq).sort(()=>Math.random()-.5).slice(0,type===1?5:7),eq=[moiEq,...autres];
    return {type,eq,tour:0,table:Object.fromEntries(eq.map(i=>[i,[0,0,0]])),restants:eq.slice(),journal:[]}},
  paires(t){if(t.type===2)return t.restants.reduce((l,x,i)=>(i%2?l[l.length-1].push(x):l.push([x]),l),[]);
    const [f,...r]=t.eq,k=t.tour%r.length,o=[f,...r.slice(k),...r.slice(0,k)];return [0,1,2].map(i=>[o[i],o[5-i]])},
  noter(t,a,b,ga,gb){const A=t.table[a],B=t.table[b];A[1]+=ga-gb;B[1]+=gb-ga;A[2]+=ga;B[2]+=gb;if(ga>gb)A[0]+=3;else if(gb>ga)B[0]+=3;else{A[0]++;B[0]++}},
  jouer(t,mesButs,leursButs){const moiEq=t.eq[0],gagnants=[];t.journal=[];
    for(const [a,b] of this.paires(t)){let ga,gb;if(a===moiEq||b===moiEq){[ga,gb]=a===moiEq?[mesButs,leursButs]:[leursButs,mesButs]}else{ga=this.butsAuHasard(a,b);gb=this.butsAuHasard(b,a)}
      let ligne=EQUIPES[a][0]+' '+ga+' – '+gb+' '+EQUIPES[b][0],g=ga>gb?a:b;if(t.type===2&&ga===gb){g=Math.random()<.5?a:b;ligne+=' (tirs au but : '+EQUIPES[g][0]+')'}
      if(t.type===1)this.noter(t,a,b,ga,gb);gagnants.push(g);t.journal.push(ligne)}
    t.tour++;if(t.type===2)t.restants=gagnants;return t},
  fini:t=>t.type===1?t.tour>=5:t.restants.length===1||!t.restants.includes(t.eq[0])};
JEUX.match={titre:'🏟️ Match 11 c. 11',lancer(){
  const p=partie,zone=$('plateau'),enligne=mode===2,hote=!enligne||moi===0;Ambiance.arreter();
  const histoire=[];let ralenti=null;document.body.classList.remove('en-match');
  let M=null,cfg=null,v=null,dernierMsg=0,arretBoucle=false,T=null;
  const envoyer=m=>{if(enligne&&lien&&lien.open)lien.send({t:'foot',...m})};
  const fond=document.createElement('canvas');fond.width=400;fond.height=600;
  (x=>{for(let i=0;i<10;i++){x.fillStyle=i%2?'#1f7d3c':'#238c43';x.fillRect(0,i*60,400,60)}x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(4,4,392,592);x.beginPath();x.moveTo(4,300);x.lineTo(396,300);x.stroke();
    x.beginPath();x.arc(200,300,50,0,7);x.stroke();for(const y of [4,504]){x.strokeRect(100,y,200,92)}x.fillStyle='#fff';for(const y of [65,535,300]){x.beginPath();x.arc(200,y,3,0,7);x.fill()}})(fond.getContext('2d'));
  const bouton=(t,f,c='action')=>{const b=el('button',t,c);b.onclick=f;return b};
  const liste=(titre,val,noms,maj)=>{const l=el('label',titre),s=el('select');noms.forEach(([k,n])=>{const o=el('option',n);o.value=k;s.append(o)});s.value=val;s.onchange=()=>maj(s.value);l.append(s);return l};
  Club.installer();
  const equipes=EQUIPES.map((e,i)=>[i,e[0]+' ('+e[2]+')']),formes=Object.keys(FORMATIONS).map(f=>[f,f]);
  function menu(){
    if(mode===1){dire('Le match se joue contre l’ordinateur ou avec un ami en ligne.');return zone.replaceChildren()}
    if(enligne&&!(lien&&lien.open)){dire('Crée un code ou rejoins celui de ton ami.');return zone.replaceChildren()}
    if(!hote){dire('Ton ami choisit les équipes…');return zone.replaceChildren()}
    const m=el('div',null,'menu-match'),comp=enligne?0:competition;T=comp?Tournoi.lire():null;if(T&&T.type!==comp)T=null;
    if(!enligne){const r=el('div',null,'main-cartes');['Amical','Championnat','Coupe'].forEach((n,i)=>{const b=bouton(n,()=>{competition=i;menu()});b.setAttribute('aria-pressed',i===competition);r.append(b)});m.append(r)}
    m.append(bouton('🃏 Mon club et carrière',()=>Club.ecran(zone,menu)));
    let adv=sonEquipe;
    if(T){const moiEq=T.eq[0];monEquipe=moiEq;
      if(T.journal.length)m.append(el('p','Résultats : '+T.journal.join(' · ')));
      if(T.type===1){const tab=el('table');tab.append(el('caption','Classement (journée '+Math.min(T.tour+1,5)+'/5)'));T.eq.slice().sort((a,b)=>T.table[b][0]-T.table[a][0]||T.table[b][1]-T.table[a][1]||T.table[b][2]-T.table[a][2]).forEach((i,r)=>{const l=el('tr');[r+1,EQUIPES[i][0],T.table[i][0]+' pts',(T.table[i][1]>0?'+':'')+T.table[i][1]].forEach(c=>l.append(el('td',c)));tab.append(l)});m.append(tab)}
      if(Tournoi.fini(T)){const champion=T.type===1?T.eq.slice().sort((a,b)=>T.table[b][0]-T.table[a][0]||T.table[b][1]-T.table[a][1])[0]:T.restants.length===1?T.restants[0]:null;
        m.append(el('h2',champion===moiEq?'🏆 Champion !':champion!=null?'Champion : '+EQUIPES[champion][0]:'Éliminé de la coupe.'),bouton('Nouveau tournoi',()=>{Tournoi.ecrire(null);menu()}));dire('Tournoi terminé.');return zone.replaceChildren(m)}
      const paire=Tournoi.paires(T).find(x=>x.includes(moiEq));adv=paire[0]===moiEq?paire[1]:paire[0];
      m.append(el('h2',(T.type===2?['Quart de finale','Demi-finale','Finale'][T.tour]+' : ':'')+EQUIPES[moiEq][0]+' – '+EQUIPES[adv][0]),bouton('Abandonner le tournoi',()=>{Tournoi.ecrire(null);menu()}))}
    else{m.append(liste('Mon équipe',monEquipe,equipes,x=>monEquipe=+x));if(!comp)m.append(liste('Adversaire',sonEquipe,equipes,x=>sonEquipe=+x))}
    m.append(liste('Formation',maForme,formes,x=>maForme=x),liste('Durée',dureeMatch,[[2,'2 minutes'],[3,'3 minutes'],[6,'6 minutes']],x=>dureeMatch=+x),
      bouton(comp&&!T?'Lancer le tournoi':'Coup d’envoi',()=>{if(comp&&!T){Tournoi.ecrire(Tournoi.creer(comp,monEquipe));return menu()}
        cfg={eq:[monEquipe,comp?adv:sonEquipe],duree:dureeMatch,niveau,formes:[maForme,'4-3-3'],duo:enligne,comp};cfg.defs=cfg.eq.map(i=>EQUIPES[i]);envoyer({k:'debut',cfg});ouvrirMatch()}));
    dire(comp?'Mode tournoi.':'Match amical : choisis les équipes.');zone.replaceChildren(m)}
  let ecran,tableau,panneau,joy={x:0,y:0},sprint=false;
  const moiT=()=>enligne?moi:0;
  function commande(m){if(hote)M&&M.commande(0,m);else envoyer({k:'cmd',m})}
  const diriger=()=>commande({x:joy.x*(moiT()?-1:1),y:joy.y*(moiT()?-1:1),s:sprint});
  function ouvrirMatch(){
    if(hote){M=creerMatch(cfg);v=M.vue()}document.body.classList.add('en-match');
    tableau=el('div',null,'tableau');ecran=el('div');panneau=el('div',null,'menu-match');
    const manette=el('div',null,'manette'),stick=el('div',null,'joystick'),bout=el('i'),actions=el('div',null,'boutons');stick.append(bout);stick.setAttribute('aria-label','Joystick');
    // Plus on garde « Tir » appuyé, plus la frappe est puissante
    let appui=0;const jauge=el('div',null,'jauge'),niveauJauge=el('i');jauge.append(niveauJauge);
    const armer=()=>{appui=performance.now();niveauJauge.style.transition='width .9s linear';niveauJauge.style.width='100%'};
    const frapper=()=>{if(!appui)return;const force=Math.min(1,(performance.now()-appui)/900);appui=0;niveauJauge.style.transition='none';niveauJauge.style.width='0';commande({a:'tir',p:Math.max(.25,force)})};
    for(const [t,debut,fin] of [['Passe',()=>commande({a:'passe'})],['Profond.',()=>commande({a:'profondeur'})],['Tir',armer,frapper],['Sprint',()=>{sprint=true;diriger()},()=>{sprint=false;diriger()}]]){
      const b=el('button',t,'action');b.onpointerdown=e=>{e.preventDefault();debut()};if(fin)b.onpointerup=b.onpointerleave=b.onpointercancel=fin;actions.append(b)}
    manette.append(stick,actions);
    const bouger=e=>{const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,d=Math.max(Math.hypot(dx,dy),r.width/3);joy={x:dx/d,y:dy/d};bout.style.translate=joy.x*30+'px '+joy.y*30+'px';diriger()};
    stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);bouger(e)};stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))bouger(e)};stick.onpointerup=stick.onpointercancel=()=>{joy={x:0,y:0};bout.style.translate='0 0';diriger()};
    Ambiance.demarrer();const touches={};onkeydown=onkeyup=e=>{if(p!==partie||!document.body.classList.contains('en-match'))return;const bas=e.type==='keydown',k=e.key.toLowerCase();if(k.startsWith('arrow'))e.preventDefault();touches[k]=bas;
      if(k==='shift')sprint=bas;joy={x:(touches.arrowright?1:0)-(touches.arrowleft?1:0),y:(touches.arrowdown?1:0)-(touches.arrowup?1:0)};diriger();if(bas&&!e.repeat&&(k==='x'||k==='c'))commande({a:k==='x'?'passe':'tir'})};
    const bas=el('div',null,'main-cartes');const voix=bouton('Commentateur : '+(Ambiance.voix?'oui':'non'),()=>{Ambiance.voix=!Ambiance.voix;voix.textContent='Commentateur : '+(Ambiance.voix?'oui':'non')});
    bas.append(voix,bouton('Vue 2D / 3D',()=>{vue3d=!vue3d}),bouton('Équipe',equipe),bouton('✕ Quitter',()=>ouvrir('match')));
    zone.replaceChildren(tableau,ecran,jauge,manette,bas,panneau);scrollTo(0,0)}
  // Remplacements et formation (le match contre l’ordinateur est en pause pendant ce temps)
  function equipe(){if(panneau.children.length){panneau.replaceChildren();return}const t=moiT();let sortant=1,entrant=0;
    const joueurs=v.p.slice(t*11,t*11+11).map(([, ,n,num,s,e],i)=>[i,num+' '+n+(s?' (exclu)':' · énergie '+e+' %')]);
    panneau.append(liste('Formation',maForme,formes,f=>{maForme=f;commande({f})}),liste('Sort',1,joueurs,x=>sortant=+x),
      liste('Entre',0,v.banc[t].map((b,i)=>[i,b.num+' '+b.nom]),x=>entrant=+x),bouton('Remplacer',()=>{commande({r:[sortant,entrant]});panneau.replaceChildren()}),bouton('Reprendre',()=>panneau.replaceChildren()));panneau.scrollIntoView()}
  function dessiner(v){
    const eq=cfg.defs,couleurs=eq.map(e=>e[1]),t=moiT();
    tableau.textContent=(ralenti&&ralenti.i?'🎬 RALENTI · ':'')+eq[0][0]+'  '+v.s[0]+' – '+v.s[1]+'  '+eq[1][0]+'  ·  '+v.m+'’';
    if(v.n!==dernierMsg){dernierMsg=v.n;dire(v.msg);Ambiance.dire(v.msg);if(v.msg.startsWith('BUT')){son('gain');Ambiance.regler(true);plusTard(()=>Ambiance.regler(false),2500);
      if(!enligne&&histoire.length>10)ralenti={images:histoire.splice(0),i:0}}}
    if(vue3d&&window.THREE)try{return Stade3D.dessiner(ecran,v,couleurs,t,fond)}catch(e){vue3d=false}
    let c=ecran.firstChild;if(!c||!c.classList.contains('terrain')){c=el('canvas',null,'terrain');c.width=400;c.height=600;ecran.replaceChildren(c)}
    const x=c.getContext('2d');x.save();if(t){x.translate(400,600);x.rotate(Math.PI)}x.drawImage(fond,0,0);
    v.p.forEach(([px,py,nom,num,sorti],i)=>{if(sorti)return;x.fillStyle=num===1?'#ffb000':couleurs[i<11?0:1];x.beginPath();x.arc(px,py,10,0,7);x.fill();x.strokeStyle=i===v.c[t]?'#ffe600':i<11?'#fff':'#111';x.lineWidth=i===v.c[t]?5:2;x.stroke()});
    x.fillStyle='#fff';x.beginPath();x.arc(v.b[0],v.b[1],5,0,7);x.fill();x.restore()}
  function bilan(){const s=v.stats,eq=cfg.defs,t=moiT();Ambiance.arreter();const gain=enligne?0:Club.gain(s.buts[0],s.buts[1]);arretBoucle=true;onkeydown=onkeyup=null;document.body.classList.remove('en-match');
    const b=el('div',null,'bilan'),tot=s.poss[0]+s.poss[1]||1,pc=Math.round(s.poss[0]/tot*100);
    b.append(el('h2',eq[0][0]+' '+s.buts[0]+' – '+s.buts[1]+' '+eq[1][0]),el('p','Possession : '+pc+' % – '+(100-pc)+' %'));
    for(const [n,k] of [['Tirs','tirs'],['Corners','corners'],['Touches','touches'],['Fautes','fautes'],['Penaltys','penaltys']])b.append(el('p',n+' : '+s[k][0]+' – '+s[k][1]));
    b.append(el('p','Buteurs : '+(s.marqueurs.join(', ')||'aucun')),el('p',s.cartons.join(' · ')),el('p',gain?'+'+gain+' pièces pour ton club':''),bouton('Continuer',()=>ouvrir('match')));zone.replaceChildren(b);
    if(cfg.comp&&hote){const T=Tournoi.lire();if(T)Tournoi.ecrire(Tournoi.jouer(T,s.buts[0],s.buts[1]))}
    dire(s.buts[t]>s.buts[1-t]?'Fin du match : tu as gagné !':s.buts[t]<s.buts[1-t]?'Fin du match : défaite.':'Fin du match : égalité.')}
  let avant=performance.now(),envoi=0;
  (function image(t){if(p!==partie)return;requestAnimationFrame(image);const dt=Math.min(.05,(t-avant)/1000||0);avant=t;if(!cfg||arretBoucle||!v)return;
    if(ralenti){const f=ralenti.images[Math.floor(ralenti.i)];ralenti.i+=.5;if(f){return dessiner({...f,n:dernierMsg})}ralenti=null}
    if(hote){const pauseMenu=!enligne&&panneau.children.length;if(!pauseMenu)M.etape(dt);v=M.vue();if(enligne&&(t-envoi>60||v.fini)){envoi=t;envoyer({k:'etat',v})}}
    if(!enligne&&!panneau.children.length){histoire.push(v);if(histoire.length>110)histoire.shift()}
    dessiner(v);if(v.fini)bilan()})(avant);
  menu();
  return {appliquer:()=>false,pret:()=>false,indice:()=>'Indice : passe quand un adversaire approche, change un joueur fatigué et tire près de la surface.',
    recevoir(m){if(hote){if(m.k==='cmd'&&M&&m.m)M.commande(1,m.m)}else{if(m.k==='debut'){cfg=m.cfg;arretBoucle=false;dernierMsg=0;v=null;ouvrirMatch()}else if(m.k==='etat'&&cfg){v=m.v;if(!ecran)return}}}};
}};
