let monEquipe=10,sonEquipe=11,dureeMatch=3;
JEUX.match={titre:'🏟️ Match 11 c. 11',lancer(){
  const p=partie,zone=$('plateau');document.body.classList.remove('en-match');
  if(mode!==0){dire('Le match amical se joue contre l’ordinateur pour l’instant. Touche « Contre l’ordinateur ».');return {appliquer:()=>false,pret:()=>false,indice:()=>'Choisis « Contre l’ordinateur ».'}}
  const liste=(titre,val,noms,maj)=>{const l=el('label',titre),s=el('select');noms.forEach(([v,n])=>{const o=el('option',n);o.value=v;s.append(o)});s.value=val;s.onchange=()=>maj(+s.value);l.append(s);return l};
  const equipes=EQUIPES.map((e,i)=>[i,e[0]+' ('+e[2]+')']),menu=el('div',null,'menu-match'),go=el('button','Coup d’envoi','action'),club=el('button','Mon club · carrière','action');
  menu.append(liste('Mon équipe',monEquipe,equipes,v=>monEquipe=v),liste('Adversaire',sonEquipe,equipes,v=>sonEquipe=v),liste('Durée',dureeMatch,[[2,'2 minutes'],[3,'3 minutes'],[6,'6 minutes']],v=>dureeMatch=v),club,go);
  zone.replaceChildren(menu);dire('Match amical : choisis les équipes.');
  go.onclick=jouer;club.onclick=()=>Club.ecran(zone,()=>ouvrir('match'));
  function jouer(){
    const L=400,H=600,eq=[EQUIPES[monEquipe],EQUIPES[sonEquipe]];
    const FORME=[[.5,.96],[.14,.8],[.37,.83],[.63,.83],[.86,.8],[.25,.62],[.5,.66],[.75,.62],[.18,.44],[.5,.4],[.82,.44]];
    const J=[0,1].flatMap(t=>eq[t][3].split(',').map((nom,i)=>{const [fx,fy]=FORME[i];return {t,i,nom,hx:(t?1-fx:fx)*L,hy:(t?1-fy:fy)*H,x:0,y:0,dx:0,dy:t?1:-1,attente:0}}));
    const balle={x:200,y:300,vx:0,vy:0},buts=[0,0],tirs=[0,0],poss=[0,0],marqueurs=[];
    let porteur=null,dernier=null,temps=0,avant=0,pause=1.2,fini=false,mi=false,sprint=false,joy={x:0,y:0},choisi=J[9];
    const tableau=el('div',null,'tableau'),c=el('canvas',null,'terrain'),x=c.getContext('2d'),manette=el('div',null,'manette'),stick=el('div',null,'joystick'),bout=el('i'),actions=el('div',null,'boutons');
    c.width=L;c.height=H;stick.append(bout);stick.setAttribute('aria-label','Joystick');
    const touche=(t,f,fin)=>{const b=el('button',t,'action');b.onpointerdown=e=>{e.preventDefault();f()};if(fin)b.onpointerup=b.onpointerleave=b.onpointercancel=fin;actions.append(b)};
    touche('Passe',()=>passe(choisi));touche('Tir',()=>tir(choisi));touche('Sprint',()=>sprint=true,()=>sprint=false);
    manette.append(stick,actions);const quitter=el('button','✕ Quitter le match');quitter.onclick=()=>ouvrir('match');document.body.classList.add('en-match');
    zone.replaceChildren(tableau,c,manette,quitter);scrollTo(0,0);
    const bouger=e=>{const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,d=Math.max(Math.hypot(dx,dy),r.width/3);joy={x:dx/d,y:dy/d};bout.style.translate=joy.x*30+'px '+joy.y*30+'px'};
    const lacher=()=>{joy={x:0,y:0};bout.style.translate='0 0'};
    stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);bouger(e)};stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))bouger(e)};stick.onpointerup=stick.onpointercancel=lacher;
    const touches={},clavier=e=>{if(p!==partie)return;const bas=e.type==='keydown',k=e.key.toLowerCase();if(k.startsWith('arrow'))e.preventDefault();touches[k]=bas;
      joy={x:(touches.arrowright?1:0)-(touches.arrowleft?1:0),y:(touches.arrowdown?1:0)-(touches.arrowup?1:0)};if(k==='shift')sprint=bas;if(bas&&!e.repeat){if(k==='x')passe(choisi);if(k==='c')tir(choisi)}};
    onkeydown=onkeyup=clavier;
    const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    function frapper(j,vx,vy,v){const d=Math.hypot(vx,vy)||1;porteur=null;dernier=j;j.attente=.4;balle.x=j.x+vx/d*10;balle.y=j.y+vy/d*10;balle.vx=vx/d*v;balle.vy=vy/d*v;son('coup')}
    function tir(j){if(porteur!==j||pause>0)return;tirs[j.t]++;const but=j.t?H:0,ecart=(Math.random()-.5)*((100-eq[j.t][2])*3+(j.t?[170,140,110,90][niveau]:30));frapper(j,200+ecart-j.x+(j.t?0:joy.x*40),but-j.y,390)}
    function passe(j){if(porteur!==j||pause>0)return;const sens=j.t?1:-1,dir=j.t===0&&(joy.x||joy.y)?joy:{x:0,y:sens};
      let best,top=-1e9;J.forEach(a=>{if(a.t!==j.t||a===j)return;const d=dist(a,j)||1,libre=Math.min(...J.filter(o=>o.t!==j.t).map(o=>dist(o,a)));
        const s=((a.x-j.x)*dir.x+(a.y-j.y)*dir.y)/d*100+Math.min(libre,60)-d*.25;if(s>top){top=s;best=a}});
      frapper(j,best.x+best.dx*12-j.x,best.y+best.dy*12-j.y,Math.min(340,110+dist(best,j)*1.3));if(j.t===0)choisi=best}
    function replacer(camp){J.forEach(j=>{j.x=j.hx;j.y=j.t?Math.min(j.hy,H/2-20):Math.max(j.hy,H/2+20);if(j.i===0)j.y=j.hy});
      const a=J[camp*11+9];a.x=200;a.y=300;porteur=a;choisi=camp?J[9]:a;balle.x=200;balle.y=300;pause=1.2}
    function aller(j,tx,ty,v,dt){const d=Math.hypot(tx-j.x,ty-j.y);if(d<2)return;const pas=Math.min(d,v*dt);j.dx=(tx-j.x)/d;j.dy=(ty-j.y)/d;j.x+=j.dx*pas;j.y+=j.dy*pas}
    function etape(dt){
      temps+=dt;if(porteur)poss[porteur.t]+=dt;
      const facteur=[.6,.7,.8,.88][niveau];
      if(porteur&&porteur.t===0&&porteur.i)choisi=porteur;
      else{const proche=J.slice(1,11).sort((a,b)=>dist(a,balle)-dist(b,balle))[0];if(!choisi||dist(choisi,balle)>dist(proche,balle)+45)choisi=proche}
      const chasseurs=[0,1].flatMap(t=>J.filter(j=>j.t===t&&j.i).sort((a,b)=>dist(a,balle)-dist(b,balle)).slice(0,2));
      for(const j of J){j.attente-=dt;const v=(70+(eq[j.t][2]-82)*.4)*(j.t?facteur:1),but=j.t?H:0;
        if(j.i===0){aller(j,Math.max(160,Math.min(240,balle.x)),j.hy,(j.t?[1.4,1.7,2,2.3][niveau]:2.1),dt);if(porteur===j&&j.attente<0)passe(j);continue}
        if(j===choisi){const s=sprint?1.45:1.12;if(joy.x||joy.y)aller(j,j.x+joy.x*50,j.y+joy.y*50,v*s,dt);else if(!porteur)aller(j,balle.x,balle.y,v,dt)}
        else if(porteur===j){const gene=J.some(o=>o.t!==j.t&&dist(o,j)<28);
          if(Math.abs(but-j.y)<125&&Math.random()<dt*(j.t?[.6,.8,1,1.3][niveau]:2))tir(j);else if(gene&&Math.random()<dt*(j.t?.8+niveau*.5:2))passe(j);else aller(j,200+(j.x-200)*.6,but,v*.95,dt)}
        else if(chasseurs.includes(j)&&(!porteur||porteur.t!==j.t))aller(j,balle.x,balle.y,v,dt);
        else aller(j,j.hx+(balle.x-200)*.3,Math.max(25,Math.min(H-25,j.hy+(balle.y-300)*.55)),v*.85,dt);
        j.x=Math.max(8,Math.min(L-8,j.x));j.y=Math.max(8,Math.min(H-8,j.y))}
      if(porteur){balle.x=porteur.x+porteur.dx*9;balle.y=porteur.y+porteur.dy*9;balle.vx=balle.vy=0;dernier=porteur;
        const voleur=porteur.i&&J.find(o=>o.t!==porteur.t&&o.attente<0&&dist(o,porteur)<13);
        if(voleur&&Math.random()<dt*(voleur.t?[1.1,1.4,1.7,2.1][niveau]:3.2)){porteur.attente=.6;porteur=voleur;voleur.attente=.15}}
      else{balle.x+=balle.vx*dt;balle.y+=balle.vy*dt;const frein=Math.exp(-.9*dt);balle.vx*=frein;balle.vy*=frein;
        const vite=Math.hypot(balle.vx,balle.vy);
        const pres=J.find(j=>j.attente<0&&dist(j,balle)<(j.i?10:j.t?[18,20,22,24][niveau]:23));
        if(pres){if(!pres.i&&vite>200&&Math.random()<.12){pres.attente=.5}else{porteur=pres;pres.attente=.25}}
        if(balle.x<6||balle.x>L-6){balle.vx*=-.6;balle.x=Math.max(6,Math.min(L-6,balle.x))}
        if(balle.y<6||balle.y>H-6){if(balle.x>150&&balle.x<250){const t=balle.y<H/2?0:1;buts[t]++;
              marqueurs.push(Math.ceil(temps/(dureeMatch*60)*90)+'’ '+(dernier.t===t?dernier.nom:dernier.nom+' (csc)'));dire('BUT pour '+eq[t][0]+' !');son('gain');replacer(1-t)}
          else{balle.vy*=-.6;balle.y=Math.max(6,Math.min(H-6,balle.y))}}}
      if(!mi&&temps>=dureeMatch*30){mi=true;replacer(1);dire('Mi-temps : '+buts[0]+' – '+buts[1])}
      if(temps>=dureeMatch*60)terminer()}
    function terminer(){fini=true;document.body.classList.remove('en-match');onkeydown=onkeyup=null;const total=poss[0]+poss[1]||1,pc=Math.round(poss[0]/total*100),gain=Club.gain(buts[0],buts[1]);
      const bilan=el('div',null,'bilan');bilan.append(el('h2',eq[0][0]+' '+buts[0]+' – '+buts[1]+' '+eq[1][0]),el('p','Possession : '+pc+' % – '+(100-pc)+' %'),el('p','Tirs : '+tirs[0]+' – '+tirs[1]),el('p',marqueurs.length?'Buts : '+marqueurs.join(', '):'Aucun but.'),el('p','Récompense : '+gain+' pièces pour ton club.'));
      const b=el('button','Rejouer','action');b.onclick=()=>ouvrir('match');bilan.append(b);zone.replaceChildren(bilan);
      dire(buts[0]>buts[1]?'Fin du match : tu as gagné !':buts[0]<buts[1]?'Fin du match : défaite.':'Fin du match : égalité.')}
    function dessiner(){
      for(let i=0;i<10;i++){x.fillStyle=i%2?'#1f7d3c':'#238c43';x.fillRect(0,i*60,L,60)}
      x.strokeStyle='#ffffffcc';x.lineWidth=2;x.strokeRect(4,4,L-8,H-8);x.beginPath();x.moveTo(4,300);x.lineTo(L-4,300);x.stroke();x.beginPath();x.arc(200,300,50,0,7);x.stroke();
      x.strokeRect(100,4,200,90);x.strokeRect(100,H-94,200,90);x.fillStyle='#fff';x.fillRect(150,0,100,6);x.fillRect(150,H-6,100,6);
      for(const j of J){x.fillStyle='#0005';x.beginPath();x.ellipse(j.x+2,j.y+5,9,5,0,0,7);x.fill();
        x.fillStyle=j.i?eq[j.t][1]:'#ffb000';x.beginPath();x.arc(j.x,j.y,9,0,7);x.fill();x.strokeStyle=j.t?'#111':'#fff';x.stroke();
        if(j===choisi){x.strokeStyle='#ffe600';x.beginPath();x.arc(j.x,j.y,14,0,7);x.stroke()}
        if(j===choisi||j===porteur){x.fillStyle='#fff';x.font='bold 12px system-ui';x.textAlign='center';x.fillText(j.nom,j.x,j.y-16)}}
      x.fillStyle='#fff';x.beginPath();x.arc(balle.x,balle.y,5,0,7);x.fill();x.strokeStyle='#111';x.stroke();
      tableau.textContent=eq[0][0]+'  '+buts[0]+' – '+buts[1]+'  '+eq[1][0]+'  ·  '+Math.min(90,Math.floor(temps/(dureeMatch*60)*90))+'’'}
    replacer(0);dire('Tu attaques vers le haut. Joueur entouré de jaune = toi.');
    (function image(t){if(p!==partie||fini)return;requestAnimationFrame(image);const dt=Math.min(.05,(t-avant)/1000||0);avant=t;
      if(pause>0)pause-=dt;else etape(dt);if(!fini)dessiner()})(performance.now());
  }
  return {appliquer:()=>false,pret:()=>false,indice:()=>'Indice : passe quand un adversaire approche et tire près de la surface.'};
}};
