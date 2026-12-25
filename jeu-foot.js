function toile(){const c=el('canvas',null,'toile');c.width=600;c.height=380;return c}
function bonhomme(x,px,py,couleur,bras=0){x.strokeStyle=couleur;x.lineWidth=7;x.lineCap='round';x.beginPath();x.arc(px,py-72,13,0,7);x.stroke();
  x.beginPath();[[0,-58,0,-30],[0,-30,-16,0],[0,-30,16,0],[0,-50,-24,-35-bras],[0,-50,24,-35-bras]].forEach(([a,b,c,d])=>{x.moveTo(px+a,py+b);x.lineTo(px+c,py+d)});x.stroke()}
JEUX.foot={titre:'⚽ Football',lancer(){
  const ZONES=['Haut gauche','Haut centre','Haut droite','Bas gauche','Bas centre','Bas droite'];
  const buts=[0,0],essais=[0,0];let tireur=0,tir=null,fini=false,anime=false,cache=false;
  const nom=j=>mode===0?(j?'L’ordinateur':'Toi'):'Joueur '+(j+1);
  const acteur=()=>tir===null?tireur:1-tireur;
  const c=toile(),x=c.getContext('2d'),zone=el('div',null,'cages'),score=el('p');
  const boutons=ZONES.map((n,z)=>{const b=el('button',n);b.onclick=()=>{if(!fini&&!anime&&!estOrdi(acteur())&&!bloque(acteur()))coup({z})};zone.append(b);return b});
  $('plateau').replaceChildren(score,c,zone);
  const point=z=>[170+(z%3)*130,z<3?110:215];
  function scene(balle=[300,330],gardien=[300,262]){
    x.fillStyle='#1d7a3a';x.fillRect(0,0,600,380);x.fillStyle='#0b1c3d';x.fillRect(0,0,600,60);
    x.strokeStyle='#ffffff55';x.lineWidth=1;for(let i=100;i<=500;i+=25){x.beginPath();x.moveTo(i,70);x.lineTo(i,265);x.stroke()}
    x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(100,70,400,195);
    bonhomme(x,gardien[0],gardien[1],'#ffc857',30);
    x.fillStyle='#fff';x.beginPath();x.arc(balle[0],balle[1],15,0,7);x.fill();x.fillStyle='#111';x.beginPath();x.arc(balle[0],balle[1],6,0,7);x.fill()}
  function texte(msg){score.textContent=nom(0)+' '+buts[0]+' – '+buts[1]+' '+nom(1);
    dire(attente()||msg||(cache?'Passe le téléphone au gardien.':nom(acteur())+(tir===null?' : choisis où tirer.':' : choisis où plonger.')))}
  function suite(){if(!fini&&estOrdi(acteur()))plusTard(()=>{const hasard=Math.random()*6|0;
      appliquer({z:tir!==null&&Math.random()<[0,.12,.25,.4][niveau]?tir:hasard})},700)}
  function appliquer({z}){if(fini||anime||!(z>=0&&z<6&&Number.isInteger(z)))return false;
    if(tir===null){tir=z;cache=mode===1;texte();suite();return true}
    const t=tir,but=t!==z,p=partie,debut=performance.now();anime=true;
    (function image(){if(p!==partie)return;const q=Math.min(1,(performance.now()-debut)/600),[bx,by]=point(t),[gx,gy]=point(z);
      scene([300+(bx-300)*q,330+(by-330)*q],[300+(gx-300)*q,262+(gy+45-262)*q]);if(q<1)return requestAnimationFrame(image);
      essais[tireur]++;if(but)buts[tireur]++;const [a,b]=buts,reste=j=>Math.max(0,5-essais[j]);
      fini=essais[0]<=5&&essais[1]<=5?a>b+reste(1)||b>a+reste(0):essais[0]===essais[1]&&a!==b;
      tireur=1-tireur;tir=null;anime=false;cache=false;
      texte((but?'BUT ! ':'Arrêt du gardien ! ')+(fini?nom(a>b?0:1)+(mode===0&&a>b?' gagnes la séance !':' gagne la séance !'):''));suite()})();
    return true}
  scene();texte();suite();
  return {appliquer,pret:s=>!fini&&!anime&&acteur()===s,
    indice:()=>estOrdi(acteur())||bloque(acteur())?'Attends ton tour.':tir===null?'Indice : essaie « '+ZONES[Math.random()*3|0]+' » et varie tes tirs.':'Indice : plonge au hasard, par exemple « '+ZONES[Math.random()*6|0]+' ».'};
}};
