function toile(){const c=el('canvas',null,'toile');c.width=600;c.height=380;return c}
function bonhomme(x,px,py,couleur,bras=0){x.strokeStyle=couleur;x.lineWidth=7;x.lineCap='round';x.beginPath();x.arc(px,py-72,13,0,7);x.stroke();
  x.beginPath();[[0,-58,0,-30],[0,-30,-16,0],[0,-30,16,0],[0,-50,-24,-35-bras],[0,-50,24,-35-bras]].forEach(([a,b,c,d])=>{x.moveTo(px+a,py+b);x.lineTo(px+c,py+d)});x.stroke()}

JEUX.foot={titre:'⚽ Football',lancer(){
  const p=partie;
  const ZONES=['Haut gauche','Haut centre','Haut droite','Bas gauche','Bas centre','Bas droite'];
  const buts=[0,0],essais=[0,0];let tireur=0,tir=null,fini=false,anime=false,cache=false;
  const nom=j=>mode===0?(j?'L’ordinateur':'Toi'):'Joueur '+(j+1);
  const acteur=()=>tir===null?tireur:1-tireur;
  const zone=el('div',null,'cages'),score=el('p');
  const boutons=ZONES.map((n,z)=>{const b=el('button',n);b.onclick=()=>{if(!fini&&!anime&&!estOrdi(acteur())&&!bloque(acteur()))coup({z})};zone.append(b);return b});
  $('plateau').replaceChildren(score,zone);

  const T=window.THREE;
  let renderer=null,scene=null,camera=null,ball=null,keeper=null,legacy=null;
  const materials={};
  function material(color,roughness=.7){return materials[color]||(materials[color]=new T.MeshStandardMaterial({color,roughness}))}
  function box(w,h,d,color,x,y,z,parent=scene){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),material(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m
  }
  function crowdBox(...args){const m=box(...args);m.castShadow=false;m.receiveShadow=false;return m}
  function sphere(radius,color,x,y,z,parent=scene){
    const m=new T.Mesh(new T.SphereGeometry(radius,20,16),material(color));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m
  }
  function segment(a,b,r,color,parent){
    const d=new T.Vector3().subVectors(b,a),m=new T.Mesh(new T.CylinderGeometry(r*.78,r,d.length(),12),material(color));
    m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.castShadow=true;parent.add(m);return m
  }
  function person(kit,skin,shorts,x,z){
    const g=new T.Group();g.position.set(x,0,z);scene.add(g);
    const neck=new T.Mesh(new T.CylinderGeometry(.09,.1,.18,12),material(skin));neck.position.y=1.48;g.add(neck);
    sphere(.22,skin,0,1.58,0,g);
    const hair=new T.Mesh(new T.SphereGeometry(.225,16,10,0,Math.PI*2,0,Math.PI/2),material('#211b1a'));hair.position.set(0,1.69,0);g.add(hair);
    for(const side of [-1,1]){
      sphere(.026,'#f7f2e8',side*.075,1.61,.198,g);
      sphere(.012,'#20232a',side*.075,1.61,.22,g)
    }
    const body=new T.Mesh(new T.CylinderGeometry(.28,.38,.76,18),material(kit));body.position.y=1.08;body.castShadow=true;g.add(body);
    const pants=new T.Mesh(new T.CylinderGeometry(.31,.28,.32,18),material(shorts));pants.position.y=.54;pants.castShadow=true;g.add(pants);
    segment(new T.Vector3(-.25,1.27,0),new T.Vector3(-.48,.84,0),.09,kit,g);
    segment(new T.Vector3(.25,1.27,0),new T.Vector3(.48,.84,0),.09,kit,g);
    segment(new T.Vector3(-.13,.4,0),new T.Vector3(-.16,.08,0),.11,shorts,g);
    segment(new T.Vector3(.13,.4,0),new T.Vector3(.16,.08,0),.11,shorts,g);
    box(.24,.1,.4,'#17151b',0,.06,0,g);
    return g
  }
  try{
    if(!T||!T.WebGLRenderer)throw new Error('WebGL indisponible');
    renderer=new T.WebGLRenderer({antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(960,600);
    renderer.domElement.style.width='min(96vw, 960px)';renderer.domElement.style.height='auto';
    renderer.domElement.setAttribute('role','img');renderer.domElement.setAttribute('aria-label','Terrain de football en 3D');
    renderer.domElement.__threeRenderer=renderer;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    scene=new T.Scene();scene.background=new T.Color('#7095a5');
    camera=new T.PerspectiveCamera(42,960/600,.1,100);camera.position.set(0,8.5,16);camera.lookAt(0,.8,-.5);
    scene.add(new T.HemisphereLight('#e7f5ff','#273c2c',1.25));
    const sun=new T.DirectionalLight('#fff1ce',1.9);sun.position.set(-5,11,7);sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024);scene.add(sun);
    const grass=new T.Mesh(new T.PlaneGeometry(12,13),material('#267b3f'));grass.rotation.x=-Math.PI/2;grass.position.z=-.5;grass.receiveShadow=true;scene.add(grass);
    for(let i=0;i<8;i++)box(12,.012,1.62,i%2?'#318a48':'#24743d',0,.009,-6.5+i*1.65);
    box(1.5,1.1,13,'#26364a',-7.1,.55,-.5);box(1.5,1.1,13,'#26364a',7.1,.55,-.5);
    const seats=['#e6c24a','#e64c55','#3868a8','#f1eee5','#34865a'];
    for(let row=0;row<3;row++)for(let i=0;i<12;i++){
      const color=seats[(i*7+row*3)%seats.length],x=-5.5+i*1,y=.45+row*.32;
      crowdBox(.72,.28,.36,color,x,y,-7.45);crowdBox(.36,.28,.72,seats[(i*3+row+2)%seats.length],-7.08,y,-5.5+i);
      crowdBox(.36,.28,.72,seats[(i*5+row+1)%seats.length],7.08,y,-5.5+i)
    }
    box(12,.12,.22,'#35d6b0',0,.36,5.8);box(12,.12,.22,'#35d6b0',0,.36,-6.8);
    const lineMat=material('#e4f2dc');
    const line=(w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),lineMat);m.position.set(x,y,z);scene.add(m)};
    line(8,.025,.04,0,.03,4.7);line(8,.025,.04,0,.03,-5.7);line(.04,.025,10,4,.03,-.5);line(.04,.025,10,-4,.03,-.5);
    line(6,.025,.04,0,.035,-3.9);line(.04,.025,1.8,3,.035,-4.8);line(.04,.025,1.8,-3,.035,-4.8);
    line(.04,.025,10,0,.035,-.5);
    const center=new T.Mesh(new T.TorusGeometry(1.1,.018,6,48),lineMat);center.rotation.x=Math.PI/2;center.position.set(0,.04,-.5);scene.add(center);
    const post='#f7f4e9';
    box(.12,2.1,.12,post,-4.1,1.05,-5.75);box(.12,2.1,.12,post,4.1,1.05,-5.75);box(8.3,.12,.12,post,0,2.1,-5.75);
    for(let i=0;i<=12;i++)lineNet(i/12);
    function lineNet(k){const x=-4+8*k;const a=new T.Vector3(x,0,-5.7),b=new T.Vector3(x*.92,2,-6.5);segment(a,b,.012,'#d7e5df',scene)}
    for(let i=1;i<=5;i++){const y=i/3;segment(new T.Vector3(-4,y,-5.7),new T.Vector3(4,y,-5.7),.009,'#d7e5df',scene)}
    for(let i=0;i<=12;i++){const x=-4+8*i/12;segment(new T.Vector3(x,0,-5.7),new T.Vector3(x*.92,2,-6.5),.008,'#d7e5df',scene)}
    keeper=person('#ffbd35','#9b6045','#27364d',0,-4.35);
    const striker=person('#7b54df','#a96848','#f1eee5',0,3.35);
    ball=new T.Group();scene.add(ball);
    const ballCanvas=document.createElement('canvas');ballCanvas.width=512;ballCanvas.height=256;
    const bx=ballCanvas.getContext('2d');bx.fillStyle='#f8f7f1';bx.fillRect(0,0,512,256);bx.fillStyle='#1d2530';
    for(let row=0;row<2;row++)for(let col=0;col<4;col++){
      const cx=64+col*128+(row%2)*64,cy=64+row*128;
      bx.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5,x=cx+24*Math.cos(a),y=cy+24*Math.sin(a);i?bx.lineTo(x,y):bx.moveTo(x,y)}bx.closePath();bx.fill()
    }
    const ballTexture=new T.CanvasTexture(ballCanvas);
    const matchBall=new T.Mesh(new T.SphereGeometry(.22,32,24),new T.MeshStandardMaterial({map:ballTexture,roughness:.48}));
    matchBall.castShadow=true;ball.add(matchBall);
    scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
    $('plateau').insertBefore(renderer.domElement,zone);renderer.render(scene,camera);
    const depart=performance.now();
    (function animation(t){
      if(p!==partie||!renderer)return;
      requestAnimationFrame(animation);
      const s=(t-depart)/1000;
      ball.rotation.set(s*1.4,s*2.1,s*.9);
      if(!anime){keeper.position.x=Math.sin(s*1.4)*.3;keeper.position.y=Math.abs(Math.sin(s*2.4))*.025;striker.position.y=Math.abs(Math.sin(s*2.1+1))*.018}
      camera.position.x=Math.sin(s*.16)*.35;camera.lookAt(0,.8,-.5);
      renderer.render(scene,camera)
    })(performance.now());
  }catch(e){
    console.error('Le rendu 3D du football a échoué; affichage 2D activé.',e);
    if(renderer)renderer.dispose();renderer=null;scene=null;legacy=toile();$('plateau').insertBefore(legacy,zone);
  }

  const point=z=>[(-2.4+(z%3)*2.4),z<3?1.9:.65];
  function draw(balle=[0,.23,2.8],goalie=[0,0,0],lean=0){
    if(!renderer){
      const x=legacy.getContext('2d');x.fillStyle='#1d7a3a';x.fillRect(0,0,600,380);x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(100,70,400,195);
      bonhomme(x,300+goalie[0]*80,262,'#ffc857',30);x.fillStyle='#fff';x.beginPath();x.arc(300+balle[0]*65,330-balle[1]*50,15,0,7);x.fill();return
    }
    ball.position.set(...balle);keeper.position.x=goalie[0];keeper.rotation.z=lean;
    renderer.render(scene,camera)
  }
  function texte(msg){score.textContent=nom(0)+' '+buts[0]+' – '+buts[1]+' '+nom(1);
    const message=msg||(cache?'Passe le téléphone au gardien.':nom(acteur())+(tir===null?' : choisis où tirer.':' : choisis où plonger.'));
    dire(attente()||message+(legacy?' WebGL indisponible : affichage 2D.':''))}
  function suite(){if(!fini&&estOrdi(acteur()))plusTard(()=>{const hasard=Math.random()*6|0;
      appliquer({z:tir!==null&&Math.random()<[0,.12,.25,.4][niveau]?tir:hasard})},700)}
  function appliquer({z}){if(fini||anime||!(z>=0&&z<6&&Number.isInteger(z)))return false;
    if(tir===null){tir=z;cache=mode===1;texte();suite();return true}
    const t=tir,but=t!==z,p=partie,debut=performance.now();anime=true;
    const [bx,by]=point(t),[gx]=point(z);
    (function image(){if(p!==partie)return;const q=Math.min(1,(performance.now()-debut)/700),arc=Math.sin(q*Math.PI)*1.5;
      draw([bx*q, .23+(by-.23)*q+arc, 2.8-7.3*q],[gx*q,0,-4.35],(gx/2.4)*q*.45);
      if(q<1)return requestAnimationFrame(image);
      essais[tireur]++;if(but)buts[tireur]++;const [a,b]=buts,reste=j=>Math.max(0,5-essais[j]);
      fini=essais[0]<=5&&essais[1]<=5?a>b+reste(1)||b>a+reste(0):essais[0]===essais[1]&&a!==b;
      tireur=1-tireur;tir=null;anime=false;cache=false;draw();
      texte((but?'BUT ! ':'Arrêt du gardien ! ')+(fini?nom(a>b?0:1)+(mode===0&&a>b?' gagnes la séance !':' gagne la séance !'):''));suite()})();
    return true}
  draw();texte();suite();
  return {appliquer,pret:s=>!fini&&!anime&&acteur()===s,
    indice:()=>estOrdi(acteur())||bloque(acteur())?'Attends ton tour.':tir===null?'Indice : essaie « '+ZONES[Math.random()*3|0]+' » et varie tes tirs.':'Indice : plonge au hasard, par exemple « '+ZONES[Math.random()*6|0]+' ».'};
}};
