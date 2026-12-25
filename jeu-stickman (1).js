JEUX.archer={titre:'🏹 Stickman archer',lancer(){
  const vie=[3,3];let tour=0,vent=0,fini=false,anime=false;
  const nom=j=>mode===0?(j?'L’ordinateur':'Toi'):'Joueur '+(j+1);
  const c=toile(),x=c.getContext('2d'),score=el('p'),zone=el('div',null,'reglages'),tirer=el('button','Tirer','action');
  const curseur=(t,min,max,v)=>{const l=el('label',t),i=el('input'),o=el('b',v);i.type='range';i.min=min;i.max=max;i.value=v;i.oninput=()=>o.textContent=i.value;l.append(o,i);zone.append(l);return i};
  const angle=curseur('Angle ',10,80,45),force=curseur('Force ',30,100,65);zone.append(tirer);$('plateau').replaceChildren(score,c,zone);
  const nouveauVent=()=>vent=Math.round((alea()-.5)*10);
  function vol(j,a,f){const s=j?-1:1,r=a*Math.PI/180;let px=j?540:60,py=290,vx=Math.cos(r)*f*.16*s,vy=-Math.sin(r)*f*.16,pts=[],touche=0;const cx=j?60:540;
    for(let i=0;i<600&&!touche;i++){vx+=vent*.004;vy+=.25;for(let k=1;k<=4;k++){const qx=px+vx*k/4,qy=py+vy*k/4;
        if(Math.hypot(qx-cx,qy-268)<15){touche=2;break}if(Math.abs(qx-cx)<14&&qy>280&&qy<340){touche=1;break}}
      px+=vx;py+=vy;pts.push([px,py]);if(py>340||px<-50||px>650)break}
    return {pts,touche,fin:px}}
  function scene(fleche){x.fillStyle='#0b1030';x.fillRect(0,0,600,380);x.fillStyle='#3a2a6a';x.fillRect(0,340,600,40);
    bonhomme(x,60,340,'#3ee6e0');bonhomme(x,540,340,'#ff6b8a');
    if(fleche){x.fillStyle='#ffc857';x.beginPath();x.arc(fleche[0],fleche[1],7,0,7);x.fill()}}
  function texte(msg){score.textContent=nom(0)+' ❤ '+vie[0]+' · Vent '+(vent>0?'→ ':vent<0?'← ':'')+Math.abs(vent)+' · '+nom(1)+' ❤ '+vie[1];
    tirer.disabled=fini||anime||estOrdi(tour)||bloque(tour);dire(attente()||msg||nom(tour)+' : règle l’angle et la force, puis tire.')}
  function meilleur(j){let top=1e9,m;for(let a=25;a<=65;a+=4)for(let f=40;f<=100;f+=2){const r=vol(j,a,f),e=r.touche?0:Math.abs(r.fin-(j?60:540));if(e<top){top=e;m={a,f}}}return m}
  function suite(){if(!fini&&estOrdi(tour))plusTard(()=>{const m=meilleur(tour),bruit=[14,9,5,2][niveau];appliquer({a:m.a,f:Math.round(m.f+(Math.random()-.5)*bruit*2)})},800)}
  function appliquer({a,f}){if(fini||anime||!(a>=10&&a<=80&&f>=20&&f<=130))return false;
    const r=vol(tour,a,f),p=partie,debut=performance.now();anime=true;tirer.disabled=true;
    (function image(){if(p!==partie)return;const i=Math.floor((performance.now()-debut)/14);if(i<r.pts.length){scene(r.pts[i]);return requestAnimationFrame(image)}
      const cible=1-tour;vie[cible]=Math.max(0,vie[cible]-r.touche);fini=!vie[cible];const msg=r.touche===2?'En pleine tête ! ':r.touche?'Touché ! ':'Raté. ';
      const gagne=fini?(mode===0&&tour===0?'Tu as gagné !':nom(tour)+' gagne !'):'';anime=false;tour=cible;nouveauVent();scene();texte(msg+gagne);suite()})();
    return true}
  tirer.onclick=()=>{if(!fini&&!anime&&!bloque(tour))coup({a:+angle.value,f:+force.value})};
  nouveauVent();scene();texte();
  return {appliquer,pret:s=>!fini&&!anime&&tour===s,
    indice(){if(fini||anime||estOrdi(tour)||bloque(tour))return 'Attends ton tour.';const m=meilleur(tour);return 'Indice : angle '+m.a+', force '+m.f+'.'}};
}};
JEUX.course={titre:'🏃 Stickman course',lancer(){
  const c=toile(),x=c.getContext('2d'),p=partie;let y=0,vy=0,obs=700,l=30,score=0,v=5,etat=0,avant=0,record=0;
  try{record=+localStorage.getItem('joker_course')||0}catch(e){}
  const saut=()=>{if(etat===0){etat=1;dire('Touche l’écran du jeu pour sauter.')}else if(etat===1&&y===0){vy=13;son('coup')}};
  const b=el('button','Sauter','action');b.onclick=saut;c.onpointerdown=saut;$('plateau').replaceChildren(c,b);
  dire('Jeu en solo. Touche « Sauter » pour démarrer.');
  (function image(t){if(p!==partie)return;requestAnimationFrame(image);const pas=Math.min(3,(t-avant)/16.7||1);avant=t;
    if(etat===1){vy-=.65*pas;y=Math.max(0,y+vy*pas);if(y===0)vy=0;obs-=v*pas;
      if(obs<-l){obs=600+Math.random()*250;l=20+Math.random()*25;score++;v+=.25}
      if(obs<116&&obs+l>84&&y<42){etat=2;record=Math.max(record,score);try{localStorage.setItem('joker_course',record)}catch(e){}dire('Perdu ! Score '+score+'. Touche « Nouvelle partie ».')}}
    x.fillStyle='#0b1030';x.fillRect(0,0,600,380);x.fillStyle='#3a2a6a';x.fillRect(0,300,600,80);x.fillStyle='#ff6b8a';x.fillRect(obs,258,l,42);
    bonhomme(x,100,300-y,'#3ee6e0',y?20:0);x.fillStyle='#fff';x.font='bold 30px system-ui';x.fillText('Score '+score+'   Record '+record,20,45)})(0);
  return {appliquer:()=>false,pret:()=>false,indice:()=>'Indice : saute quand l’obstacle est à une longueur de bras du bonhomme.'};
}};
