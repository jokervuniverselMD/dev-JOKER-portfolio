<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Échecs 3D</title>
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#1d3b36;color:#f3ead7;font-family:Georgia,serif}
canvas{display:block;touch-action:none}
#haut,#bas{position:fixed;left:0;right:0;display:flex;justify-content:center;gap:10px;padding:14px}
#haut{top:env(safe-area-inset-top,0);font-size:20px;pointer-events:none}
#bas{bottom:env(safe-area-inset-bottom,0)}
button{font:inherit;font-size:15px;padding:10px 14px;border:1px solid #c9a45c;border-radius:6px;background:#142b27;color:#f3ead7}
</style>
</head>
<body>
<div id="haut">Chargement… (il faut Internet)</div>
<div id="bas">
<button id="annuler">Annuler le coup</button>
<button id="tourner">Changer de côté</button>
<button id="nouveau">Nouvelle partie</button>
</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js"></script>
<script>
const jeu=new Chess(), scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(40,1,.1,100);
const rendu=new THREE.WebGLRenderer({antialias:true,alpha:true});
rendu.setPixelRatio(Math.min(devicePixelRatio,2));
rendu.shadowMap.enabled=true;
document.body.appendChild(rendu.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x223333,.65));
const soleil=new THREE.DirectionalLight(0xfff0d0,.75);
soleil.position.set(4,10,5);soleil.castShadow=true;soleil.shadow.bias=-.0005;
soleil.shadow.mapSize.set(2048,2048);
Object.assign(soleil.shadow.camera,{left:-6,right:6,top:6,bottom:-6});
scene.add(soleil);

const mat=(c,r=.45)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:.1});
function mesh(geo,m,x=0,y=0,z=0){
  const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);
  o.castShadow=o.receiveShadow=true;return o;
}
// Texture bois dessinée par le code
function bois(fond,veine,n=70){
  const k=document.createElement('canvas');k.width=k.height=256;
  const x=k.getContext('2d');x.fillStyle=fond;x.fillRect(0,0,256,256);
  x.strokeStyle=veine;
  for(let i=0;i<n;i++){
    const y=Math.random()*256,a=Math.random()*14;
    x.globalAlpha=.1+Math.random()*.3;x.lineWidth=.5+Math.random()*2.5;
    x.beginPath();x.moveTo(0,y);x.bezierCurveTo(80,y+a,170,y-a,256,y+a/2);x.stroke();
  }
  return new THREE.CanvasTexture(k);
}
const vernis=(map,r=.3)=>new THREE.MeshPhysicalMaterial({map,roughness:r,clearcoat:.7,clearcoatRoughness:.2});
const or=new THREE.MeshStandardMaterial({color:0xc9a45c,metalness:.7,roughness:.3});
scene.add(mesh(new THREE.BoxGeometry(9.2,.4,9.2),vernis(bois('#4a2812','#1c0d05')),0,-.23,0));
scene.add(mesh(new THREE.BoxGeometry(9.5,.15,9.5),vernis(bois('#35190b','#120804')),0,-.5,0));
for(let i=0;i<4;i++){
  const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(8.14,.04,.06),or,0,-.02,4.05));
  g.rotation.y=i*Math.PI/2;scene.add(g);
}
// Lettres et chiffres sur le cadre
function marque(t,x,z){
  const k=document.createElement('canvas');k.width=k.height=64;
  const q=k.getContext('2d');q.fillStyle='#e6cb8b';q.font='bold 44px Georgia';
  q.textAlign='center';q.textBaseline='middle';q.fillText(t,32,34);
  const o=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(k),transparent:true}));
  o.rotation.x=-Math.PI/2;o.position.set(x,-.02,z);scene.add(o);
}
for(let i=0;i<8;i++){
  marque('abcdefgh'[i],i-3.5,4.33);marque('abcdefgh'[i],i-3.5,-4.33);
  marque(8-i,-4.33,i-3.5);marque(8-i,4.33,i-3.5);
}
const clair=vernis(bois('#ecd6a8','#a8763f')), fonce=vernis(bois('#7a4724','#2e1608'));
const cases=[];
for(let l=0;l<8;l++)for(let c=0;c<8;c++){
  const o=mesh(new THREE.BoxGeometry(1,.1,1),(l+c)%2?fonce:clair,c-3.5,-.04,l-3.5);
  o.userData.case='abcdefgh'[c]+(8-l);
  cases.push(o);scene.add(o);
}
const position=s=>new THREE.Vector3(s.charCodeAt(0)-97-3.5,.01,8-+s[1]-3.5);

// Silhouettes tournées : [rayon, hauteur]
const base=[[0,0],[.35,0],[.37,.03],[.37,.07],[.33,.1],[.35,.13],[.33,.16],[.27,.18],[.24,.21]];
const profils={
 p:[[.15,.25],[.1,.45],[.2,.49],[.2,.52],[.11,.54],[.09,.57],[.14,.6],[.17,.67],[.16,.74],[.11,.8],[0,.83]],
 r:[[.23,.26],[.2,.32],[.18,.64],[.22,.68],[.21,.71],[.28,.76],[.29,.86],[.18,.86],[0,.86]],
 n:[[.27,.24],[.25,.29],[0,.3]],
 b:[[.17,.26],[.11,.4],[.085,.66],[.21,.7],[.21,.73],[.12,.75],[.1,.78],[.15,.84],[.18,.93],[.14,1.03],[.06,1.11],[.035,1.13],[.07,1.17],[.05,1.21],[0,1.22]],
 q:[[.2,.26],[.13,.42],[.095,.8],[.23,.85],[.23,.88],[.14,.91],[.13,.95],[.17,1.05],[.25,1.19],[.2,1.18],[.11,1.21],[.05,1.27],[.08,1.31],[.05,1.36],[0,1.37]],
 k:[[.21,.26],[.14,.44],[.11,.84],[.25,.89],[.25,.92],[.15,.95],[.14,.99],[.17,1.08],[.23,1.22],[.21,1.25],[.09,1.29],[.07,1.34],[0,1.35]]
};
const blancs=vernis(bois('#f4e8cc','#c9ac78',40),.25), noirs=vernis(bois('#2e1d16','#0a0504',40),.2);
const feutre=mat(0x1f5c48,1);
function piece(type,couleur){
  const g=new THREE.Group(), m=couleur==='w'?blancs:noirs;
  const ajout=(geo,x,y,z,ma=m)=>{const o=mesh(geo,ma,x,y,z);g.add(o);return o;};
  const pts=base.concat(profils[type]).map(p=>new THREE.Vector2(p[0],p[1]));
  ajout(new THREE.LatheGeometry(pts,48),0,0,0);
  ajout(new THREE.CylinderGeometry(.34,.34,.012,32),0,.005,0,feutre);
  if(type==='r')for(let i=0;i<6;i++){ // créneaux
    const f=new THREE.Shape(), a=i*Math.PI/3;
    f.absarc(0,0,.29,a,a+.7,false);f.absarc(0,0,.19,a+.7,a,true);
    ajout(new THREE.ExtrudeGeometry(f,{depth:.13,bevelEnabled:false}),0,.86,0).rotation.x=-Math.PI/2;
  }
  if(type==='b')ajout(new THREE.TorusGeometry(.165,.014,8,32),0,.95,0,couleur==='w'?fonce:clair).rotation.set(1.05,0,0);
  if(type==='q')for(let i=0;i<10;i++){ // couronne
    const a=i*Math.PI/5;
    ajout(new THREE.SphereGeometry(.045,12,8),.235*Math.cos(a),1.21,.235*Math.sin(a));
  }
  if(type==='k'){
    ajout(new THREE.BoxGeometry(.075,.3,.075),0,1.47,0);
    ajout(new THREE.BoxGeometry(.22,.075,.075),0,1.51,0);
  }
  if(type==='n'){
    const t=new THREE.Group(), s=new THREE.Shape();
    s.moveTo(-.2,0);s.lineTo(.2,0);s.bezierCurveTo(.22,.2,.08,.3,.05,.45);
    s.quadraticCurveTo(.2,.44,.3,.36);s.quadraticCurveTo(.4,.4,.37,.52);
    s.bezierCurveTo(.28,.62,.14,.7,.08,.8);s.lineTo(-.04,.84);
    s.bezierCurveTo(-.28,.76,-.34,.4,-.2,0);
    t.add(mesh(new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.035,bevelThickness:.05,bevelSegments:4,curveSegments:20}),m,0,.26,-.07));
    [-1,1].forEach(z=>{
      const o=mesh(new THREE.ConeGeometry(.045,.17,10),m,0,1.13,z*.065);o.rotation.z=-.2;t.add(o);
      t.add(mesh(new THREE.SphereGeometry(.028,10,8),or,.11,.92,z*.12));
      t.add(mesh(new THREE.SphereGeometry(.017,8,6),noirs,.34,.73,z*.11));
    });
    [[-.14,.99],[-.22,.89],[-.27,.77],[-.28,.64],[-.27,.51]].forEach((p,i)=>{ // crinière
      const o=mesh(new THREE.BoxGeometry(.1,.085,.14),m,p[0],p[1],0);o.rotation.z=.3+i*.25;t.add(o);
    });
    t.rotation.y=couleur==='w'?Math.PI/2:-Math.PI/2;g.add(t);
  }
  return g;
}

const pieces=new THREE.Group(), reperes=new THREE.Group();
scene.add(pieces,reperes);
let choisie=null, coups=[], anim=null;
const info=document.getElementById('haut');
function dessiner(){
  pieces.clear();
  jeu.board().forEach((rang,l)=>rang.forEach((p,c)=>{
    if(!p)return;
    const o=piece(p.type,p.color);
    o.userData.case='abcdefgh'[c]+(8-l);
    o.position.copy(position(o.userData.case));
    pieces.add(o);
  }));
  const camp=jeu.turn()==='w'?'Blancs':'Noirs';
  info.textContent=jeu.in_checkmate()?'Échec et mat ! Les '+(camp==='Blancs'?'Noirs':'Blancs')+' gagnent':
    jeu.in_draw()||jeu.in_stalemate()||jeu.in_threefold_repetition()?'Partie nulle':
    'Aux '+camp+(jeu.in_check()?' : échec !':' de jouer');
}
function choisir(s){
  reperes.clear();
  if(choisie){const o=pieces.children.find(p=>p.userData.case===choisie);if(o)o.position.y=.01;}
  choisie=s;coups=[];
  if(!s)return;
  coups=jeu.moves({square:s,verbose:true});
  pieces.children.find(p=>p.userData.case===s).position.y=.35;
  coups.forEach(m=>{
    const prise=m.flags.includes('c')||m.flags.includes('e');
    const geo=prise?new THREE.TorusGeometry(.4,.05,8,32):new THREE.CylinderGeometry(.14,.14,.03,24);
    const r=mesh(geo,mat(prise?0xd2452f:0x2fae7a),0,.04,0);
    const p=position(m.to);r.position.x=p.x;r.position.z=p.z;
    if(prise)r.rotation.x=Math.PI/2;
    r.userData.case=m.to;reperes.add(r);
  });
}
function toucher(s){
  if(anim||jeu.game_over())return;
  const coup=coups.find(m=>m.to===s);
  if(coup){
    const o=pieces.children.find(p=>p.userData.case===coup.from);
    const prise=pieces.children.find(p=>p.userData.case===coup.to);
    reperes.clear();choisie=null;coups=[];
    anim={o,prise,de:o.position.clone(),vers:position(coup.to),t:performance.now(),coup};
    return;
  }
  const p=jeu.get(s);
  choisir(p&&p.color===jeu.turn()&&s!==choisie?s:null);
}

let angle=0, hauteur=.95, zoom=1, bouge=0;
const doigts=new Map(), rayon=new THREE.Raycaster();
function placerCamera(){
  const d=(innerWidth<innerHeight?12.5*Math.max(1,.65*innerHeight/innerWidth):13)*zoom;
  cam.position.set(d*Math.sin(angle)*Math.cos(hauteur),d*Math.sin(hauteur),d*Math.cos(angle)*Math.cos(hauteur));
  cam.lookAt(0,0,0);
}
const c=rendu.domElement;
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);if(!doigts.size)bouge=0;doigts.set(e.pointerId,[e.clientX,e.clientY]);};
c.onpointermove=e=>{
  const a=doigts.get(e.pointerId);if(!a)return;
  const dx=e.clientX-a[0],dy=e.clientY-a[1];
  if(doigts.size===2){
    const b=[...doigts].find(d=>d[0]!==e.pointerId)[1];
    zoom*=Math.hypot(a[0]-b[0],a[1]-b[1])/Math.hypot(e.clientX-b[0],e.clientY-b[1]);
    zoom=Math.min(1.6,Math.max(.6,zoom));bouge=99;
  }else{
    bouge+=Math.abs(dx)+Math.abs(dy);
    if(bouge>10){angle-=dx*.008;hauteur=Math.min(1.5,Math.max(.35,hauteur+dy*.006));}
  }
  doigts.set(e.pointerId,[e.clientX,e.clientY]);
};
c.onpointercancel=e=>doigts.delete(e.pointerId);
c.onpointerup=e=>{
  doigts.delete(e.pointerId);
  if(bouge>10||doigts.size)return;
  rayon.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
  const h=rayon.intersectObjects([...cases,...pieces.children,...reperes.children],true)[0];
  if(!h)return;
  let o=h.object;while(o&&!o.userData.case)o=o.parent;
  if(o)toucher(o.userData.case);
};
c.onwheel=e=>zoom=Math.min(1.6,Math.max(.6,zoom+e.deltaY*.001));
annuler.onclick=()=>{if(anim)return;choisir(null);jeu.undo();dessiner();};
nouveau.onclick=()=>{anim=null;choisir(null);jeu.reset();dessiner();};
tourner.onclick=()=>angle+=Math.PI;
function taille(){rendu.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();}
addEventListener('resize',taille);taille();dessiner();
rendu.setAnimationLoop(t=>{
  if(anim){
    const k=Math.min(1,(performance.now()-anim.t)/450);
    anim.o.position.lerpVectors(anim.de,anim.vers,k);
    anim.o.position.y+=Math.sin(Math.PI*k)*.8;
    if(anim.prise&&k>.7)anim.prise.visible=false;
    if(k===1){jeu.move({from:anim.coup.from,to:anim.coup.to,promotion:'q'});anim=null;dessiner();}
  }
  placerCamera();rendu.render(scene,cam);
});
</script>
</body>
</html>
