// Règles et déplacements du match (terrain 400 x 600, l’équipe 0 attaque vers le haut)
const FORMATIONS=(()=>{const D4=[[.14,.8],[.37,.83],[.63,.83],[.86,.8]],A2=[[.38,.42],[.62,.42]],G=[[.5,.96]];return {
  '4-3-3':[...G,...D4,[.25,.62],[.5,.66],[.75,.62],[.18,.44],[.5,.4],[.82,.44]],
  '4-4-2':[...G,...D4,[.14,.6],[.38,.64],[.62,.64],[.86,.6],...A2],
  '3-5-2':[...G,[.25,.82],[.5,.84],[.75,.82],[.1,.62],[.32,.66],[.5,.58],[.68,.66],[.9,.62],...A2],
  '4-2-3-1':[...G,...D4,[.38,.68],[.62,.68],[.18,.52],[.5,.52],[.82,.52],[.5,.38]]}})();
function creerMatch(cfg){
  const L=400,H=600,eq=cfg.defs||cfg.eq.map(i=>EQUIPES[i]),humain=[true,cfg.duo],duree=cfg.duree*60;
  const J=[0,1].flatMap(t=>eq[t][3].split(',').map((nom,i)=>({t,i,nom,num:i+1,x:0,y:0,dx:0,dy:t?1:-1,attente:0,energie:1,jaunes:0,sorti:false})));
  const banc=eq.map(e=>(e[4]||'').split(',').filter(Boolean).map((nom,i)=>({nom,num:12+i}))),forme=[...cfg.formes],entree=[0,1].map(()=>({x:0,y:0,sprint:false}));
  const balle={x:200,y:300,vx:0,vy:0},stats={buts:[0,0],tirs:[0,0],corners:[0,0],fautes:[0,0],touches:[0,0],penaltys:[0,0],poss:[0,0],marqueurs:[],cartons:[]};
  const choisi=[9,20],manuel=[false,false];let porteur=null,dernier=J[9],temps=0,pause=0,arret=null,fini=false,mi=false,message='',nMsg=0,horsJeu=new Set();
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),actifs=()=>J.filter(j=>!j.sorti),dire_=m=>{message=m;nMsg++};
  const minute=()=>Math.min(90,Math.ceil(temps/duree*90));
  function placer(){J.forEach(j=>{let [fx,fy]=FORMATIONS[forme[j.t]][j.i];j.hx=(j.t?1-fx:fx)*L;j.hy=(j.t?1-fy:fy)*H})}
  // Coéquipiers hors-jeu au moment où le ballon part (pas sur touche, corner ni six mètres)
  function reperer(j){horsJeu=new Set();if(arret&&['touche','corner','degagement'].includes(arret.type))return;
    const s=j.t?1:-1,avance=y=>s*(y-300),ligne=actifs().filter(o=>o.t!==j.t).map(o=>avance(o.y)).sort((a,b)=>b-a)[1];
    for(const a of actifs())if(a.t===j.t&&a!==j&&avance(a.y)>0&&avance(a.y)>avance(balle.y)+6&&avance(a.y)>ligne+6)horsJeu.add(a)}
  function frapper(j,vx,vy,v){reperer(j);const d=Math.hypot(vx,vy)||1;porteur=null;arret=null;dernier=j;j.attente=.4;balle.x=j.x+vx/d*11;balle.y=j.y+vy/d*11;balle.vx=vx/d*v;balle.vy=vy/d*v}
  function tir(j,force=.6){if(porteur!==j||pause>0)return;stats.tirs[j.t]++;dire_('Frappe de '+j.nom+' !');const e=entree[j.t],ecart=(Math.random()-.5)*((100-eq[j.t][2])*3+(humain[j.t]?30+Math.max(0,force-.75)*600:[170,140,110,90][cfg.niveau]));
    frapper(j,200+ecart+(humain[j.t]?e.x*45:0)-j.x,(j.t?H:0)-j.y,270+force*220)}
  function passe(j){if(porteur!==j||pause>0)return;const e=entree[j.t],dir=humain[j.t]&&(e.x||e.y)?e:{x:0,y:j.t?1:-1};let best,top=-1e9;
    for(const a of actifs()){if(a.t!==j.t||a===j)continue;const d=dist(a,j)||1,libre=Math.min(...actifs().filter(o=>o.t!==j.t).map(o=>dist(o,a)));
      const s=((a.x-j.x)*dir.x+(a.y-j.y)*dir.y)/d*100+Math.min(libre,60)-d*.25;if(s>top){top=s;best=a}}
    frapper(j,best.x+best.dx*12-j.x,best.y+best.dy*12-j.y,Math.min(340,110+dist(best,j)*1.3));if(best.i)choisi[j.t]=J.indexOf(best);manuel[j.t]=false}
  function profondeur(j){if(porteur!==j||pause>0)return;const s=j.t?1:-1;
    const a=actifs().filter(o=>o.t===j.t&&o!==j&&o.i).sort((p,q)=>s*(q.y-p.y))[0];if(!a)return;
    const x=a.x,y=Math.max(30,Math.min(H-30,a.y+s*75));frapper(j,x-j.x,y-j.y,Math.min(360,130+Math.hypot(x-j.x,y-j.y)*1.25));choisi[j.t]=J.indexOf(a);manuel[j.t]=false}
  // Coup arrêté : touche, corner, six mètres, coup franc, penalty ou engagement
  function reprendre(type,t,x,y,nom){
    const libres=actifs().filter(j=>j.t===t&&(type==='degagement'?j.i===0:j.i));
    const j=type==='penalty'||type==='engagement'?libres[libres.length-1]:libres.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
    for(const o of actifs()){if(type==='engagement'){o.x=o.hx;o.y=o.i===0?o.hy:o.t?Math.min(o.hy,280):Math.max(o.hy,320)}
      else if(o!==j&&dist(o,{x,y})<45){o.x=x+(o.x<x?-50:50);o.y=y+(y<300?45:-45)}
      if(type==='penalty'&&o!==j){if(o.i===0){o.x=200;o.y=o.hy}else if(Math.abs(o.y-(t?H:0))<125)o.y=t?H-135:135}}
    j.x=x;j.y=y;j.dx=0;j.dy=t?1:-1;porteur=j;balle.x=x;balle.y=y;balle.vx=balle.vy=0;arret={type,t,age:0};pause=1;manuel[t]=false;if(j.i)choisi[t]=J.indexOf(j);dire_(nom)}
  function faute(defenseur,victime){stats.fautes[defenseur.t]++;const but=victime.t?H:0,penalty=Math.abs(victime.y-but)<92&&victime.x>100&&victime.x<300;
    let carton='';if(Math.random()<.25){defenseur.jaunes++;const rouge=defenseur.jaunes>1&&defenseur.i>0;carton=(rouge?' Carton rouge : ':' Carton jaune : ')+defenseur.nom;stats.cartons.push(minute()+'’'+carton);if(rouge)defenseur.sorti=true}
    if(penalty){stats.penaltys[victime.t]++;reprendre('penalty',victime.t,200,victime.t?H-65:65,'Penalty !'+carton)}
    else reprendre('franc',victime.t,victime.x,victime.y,'Faute, coup franc.'+carton)}
  function aller(j,tx,ty,v,dt){const d=Math.hypot(tx-j.x,ty-j.y);if(d<2)return;const pas=Math.min(d,v*dt);j.dx=(tx-j.x)/d;j.dy=(ty-j.y)/d;j.x+=j.dx*pas;j.y+=j.dy*pas}
  function etape(dt){
    if(fini)return;if(pause>0){pause-=dt;return}
    if(arret){arret.age+=dt;const j=porteur;if(humain[j.t]&&(arret.type==='engagement'||entree[j.t].x||entree[j.t].y||entree[j.t].sprint))arret=null;
      else{if((!humain[j.t]&&arret.age>.5)||arret.age>7)(arret.type==='penalty'?tir:passe)(j);return}}
    temps+=dt;if(porteur)stats.poss[porteur.t]+=dt;
    for(const t of [0,1]){const c=J[choisi[t]];if(porteur&&porteur.t===t&&porteur.i){if(!manuel[t])choisi[t]=J.indexOf(porteur)}
      else{manuel[t]=false;const p=actifs().filter(j=>j.t===t&&j.i).sort((a,b)=>dist(a,balle)-dist(b,balle))[0];if(c.sorti||dist(c,balle)>dist(p,balle)+45)choisi[t]=J.indexOf(p)}}
    const chasseurs=[0,1].flatMap(t=>actifs().filter(j=>j.t===t&&j.i).sort((a,b)=>dist(a,balle)-dist(b,balle)).slice(0,2));
    for(const j of actifs()){j.attente-=dt;const ia=!humain[j.t],v=(70+(eq[j.t][2]-82)*.4)*(ia?[.6,.7,.8,.88][cfg.niveau]:1)*(.78+.22*j.energie),but=j.t?H:0,e=entree[j.t],X=j.x,Y=j.y;
      if(j.i===0){aller(j,Math.max(160,Math.min(240,balle.x)),j.hy,v*(ia?[1.4,1.7,2,2.3][cfg.niveau]:2.1),dt);if(porteur===j&&j.attente<0)passe(j)}
      else if(!ia&&J.indexOf(j)===choisi[j.t]){const s=e.sprint?1.45:1.12;if(e.x||e.y)aller(j,j.x+e.x*50,j.y+e.y*50,v*s,dt);else if(!porteur)aller(j,balle.x,balle.y,v,dt)}
      else if(porteur===j){const gene=actifs().some(o=>o.t!==j.t&&dist(o,j)<28);
        if(Math.abs(but-j.y)<125&&Math.random()<dt*(ia?[.6,.8,1,1.3][cfg.niveau]:2))tir(j);else if(gene&&Math.random()<dt*(ia?.8+cfg.niveau*.5:2))passe(j);else aller(j,200+(j.x-200)*.6,but,v*.95,dt)}
      else if(chasseurs.includes(j)&&(!porteur||porteur.t!==j.t))aller(j,balle.x,balle.y,v,dt);
      else aller(j,j.hx+(balle.x-200)*.3,Math.max(25,Math.min(H-25,j.hy+(balle.y-300)*.55)),v*.85,dt);
      j.x=Math.max(8,Math.min(L-8,j.x));j.y=Math.max(8,Math.min(H-8,j.y));
      j.energie=Math.max(0,j.energie-Math.hypot(j.x-X,j.y-Y)/(duree*(70))*.55);if(arret)return}
    if(porteur){balle.x=porteur.x+porteur.dx*9;balle.y=porteur.y+porteur.dy*9;dernier=porteur;
      const voleur=porteur.i&&actifs().find(o=>o.t!==porteur.t&&o.attente<0&&dist(o,porteur)<13);
      if(voleur&&Math.random()<dt*(humain[voleur.t]?3.2:[1.1,1.4,1.7,2.1][cfg.niveau])){voleur.attente=.7;if(Math.random()<.13)return faute(voleur,porteur);porteur.attente=.6;porteur=voleur;voleur.attente=.15}
      if(balle.x<5||balle.x>L-5||balle.y<5||balle.y>H-5)sortie()}
    else{balle.x+=balle.vx*dt;balle.y+=balle.vy*dt;const f=Math.exp(-.9*dt);balle.vx*=f;balle.vy*=f;
      const vite=Math.hypot(balle.vx,balle.vy),p=actifs().find(j=>j.attente<0&&dist(j,balle)<(j.i?10:humain[j.t]?23:[18,20,22,24][cfg.niveau]));
      if(p&&horsJeu.has(p)){horsJeu=new Set();reprendre('franc',1-p.t,p.x,p.y,'Hors-jeu de '+p.nom+' !')}else if(p){horsJeu=new Set();if(!p.i&&vite>200&&Math.random()<.12){p.attente=.5;dernier=p}else{porteur=p;p.attente=.25}}
      if(balle.x<0||balle.x>L||balle.y<0||balle.y>H)sortie()}
    if(!mi&&temps>=duree/2){mi=true;porteur=null;reprendre('engagement',1,200,300,'Mi-temps : '+stats.buts.join(' – '))}
    if(temps>=duree){fini=true;dire_('Coup de sifflet final.')}}
  function sortie(){const t=dernier.t,autre=1-t,x=balle.x,y=balle.y;
    if(y<=5||y>=H-5){const bas=y>300,defend=bas?0:1;
      if(x>150&&x<250){const marque=1-defend;stats.buts[marque]++;stats.marqueurs.push(minute()+'’ '+dernier.nom+(t===marque?'':' (csc)'));porteur=null;return reprendre('engagement',defend,200,300,'BUT pour '+eq[marque][0]+' !')}
      porteur=null;if(t===defend){stats.corners[autre]++;return reprendre('corner',autre,x<200?10:390,bas?H-10:10,'Corner.')}
      return reprendre('degagement',defend,200,bas?H-35:35,'Six mètres.')}
    stats.touches[autre]++;porteur=null;reprendre('touche',autre,x<200?9:391,Math.max(20,Math.min(H-20,y)),'Touche.')}
  placer();J.forEach(j=>{j.x=j.hx;j.y=j.hy});reprendre('engagement',0,200,300,'Coup d’envoi ! Tu attaques vers le but d’en face.');
  return {eq,stats,etape,
    commande(t,m){const e=entree[t];if(m.x!=null){e.x=Math.max(-1,Math.min(1,+m.x||0));e.y=Math.max(-1,Math.min(1,+m.y||0));e.sprint=!!m.s}
      if(m.a==='changer'){const dispo=actifs().filter(j=>j.t===t&&j.i>0),index=dispo.indexOf(J[choisi[t]]);if(dispo.length){const j=dispo[(index+1+dispo.length)%dispo.length];choisi[t]=J.indexOf(j);manuel[t]=true;dire_(j.nom+' est sélectionné.')}}
      if(m.a==='passe')passe(J[choisi[t]]);if(m.a==='tir')tir(J[choisi[t]],Math.max(0,Math.min(1,+m.p||.6)));
      if(m.a==='profondeur')profondeur(J[choisi[t]]);
      if(Object.hasOwn(FORMATIONS,m.f||'')){forme[t]=m.f;placer()}
      if(m.r){const j=J[t*11+m.r[0]],n=banc[t][m.r[1]];if(j&&n&&!j.sorti){banc[t].splice(m.r[1],1);Object.assign(j,{nom:n.nom,num:n.num,energie:1,jaunes:0});dire_('Changement : '+n.nom+' entre en jeu.')}}},
    vue:()=>({p:J.map(j=>[Math.round(j.x),Math.round(j.y),j.nom,j.num,j.sorti?1:0,Math.round(j.energie*100)]),b:[Math.round(balle.x),Math.round(balle.y)],c:choisi.slice(),s:stats.buts.slice(),m:minute(),msg:message,n:nMsg,banc,fini,stats:fini?stats:null})};
}
