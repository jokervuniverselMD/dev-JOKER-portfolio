function toile(){const c=el('canvas',null,'toile');c.width=600;c.height=380;return c}
function bonhomme(x,px,py,couleur,bras=0){x.strokeStyle=couleur;x.lineWidth=7;x.lineCap='round';x.beginPath();x.arc(px,py-72,13,0,7);x.stroke();
  x.beginPath();[[0,-58,0,-30],[0,-30,-16,0],[0,-30,16,0],[0,-50,-24,-35-bras],[0,-50,24,-35-bras]].forEach(([a,b,c,d])=>{x.moveTo(px+a,py+b);x.lineTo(px+c,py+d)});x.stroke()}

JEUX.foot={titre:'⚽ Football',lancer(){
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
  function sphere(radius,color,x,y,z,parent=scene){
    const m=new T.Mesh(new T.SphereGeometry(radius,20,16),material(color));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m
  }
  function segment(a,b,r,color,parent){
    const d=new T.Vector3().subVectors(b,a),m=new T.Mesh(new T.CylinderGeometry(r*.78,r,d.length(),12),material(color));
    m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.castShadow=true;parent.add(m);return m
  }
  function person(kit,skin,shorts,x,z){
    const g=new T.Group();g.position.set(x,0,z);scene.add(g);
    sphere(.22,skin,0,1.58,0,g);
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(620,430);
    renderer.domElement.style.width='min(96vw, 620px)';renderer.domElement.style.height='auto';
    renderer.domElement.setAttribute('role','img');renderer.domElement.setAttribute('aria-label','Terrain de football en 3D');
    renderer.domElement.__threeRenderer=renderer;
    scene=new T.Scene();scene.background=new T.Color('#102641');
    camera=new T.PerspectiveCamera(42,620/430,.1,100);camera.position.set(0,8.5,13);camera.lookAt(0,1,-.1);
    scene.add(new T.HemisphereLight('#fff0ce','#243c2a',2));
    const sun=new T.DirectionalLight('#fff4d8',3);sun.position.set(-5,10,7);sun.castShadow=true;scene.add(sun);
    const grass=new T.Mesh(new T.PlaneGeometry(12,13),material('#20743b'));grass.rotation.x=-Math.PI/2;grass.position.z=-.5;grass.receiveShadow=true;scene.add(grass);
    for(let i=0;i<8;i++)box(12,.008,1.62,i%2?'#247c40':'#1e6e37',0,.008,-6.5+i*1.65);
    const lineMat=material('#e4f2dc');
    const line=(w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),lineMat);m.position.set(x,y,z);scene.add(m)};
    line(8,.025,.04,0,.03,4.7);line(8,.025,.04,0,.03,-5.7);line(.04,.025,10,4,.03,-.5);line(.04,.025,10,-4,.03,-.5);
    line(6,.025,.04,0,.035,-3.9);line(.04,.025,1.8,3,.035,-4.8);line(.04,.025,1.8,-3,.035,-4.8);
    const post='#f7f4e9';
    box(.12,2.1,.12,post,-4.1,1.05,-5.75);box(.12,2.1,.12,post,4.1,1.05,-5.75);box(8.3,.12,.12,post,0,2.1,-5.75);
    for(let i=0;i<=12;i++)lineNet(i/12);
    function lineNet(k){const x=-4+8*k;const a=new T.Vector3(x,0,-5.7),b=new T.Vector3(x*.92,2,-6.5);segment(a,b,.012,'#d7e5df',scene)}
    for(let i=1;i<=5;i++){const y=i/3;segment(new T.Vector3(-4,y,-5.7),new T.Vector3(4,y,-5.7),.009,'#d7e5df',scene)}
    for(let i=0;i<=12;i++){const x=-4+8*i/12;segment(new T.Vector3(x,0,-5.7),new T.Vector3(x*.92,2,-6.5),.008,'#d7e5df',scene)}
    keeper=person('#f2b83d','#a96b48','#3c4355',0,-4.35);
    person('#e94755','#774b35','#202b45',0,3.35);
    ball=new T.Group();scene.add(ball);
    sphere(.22,'#fffdf4',0,0,0,ball);
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5;sphere(.055,'#17151b',Math.cos(a)*.15,Math.sin(a)*.15,Math.cos(a*2)*.12,ball)}
    scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
    $('plateau').insertBefore(renderer.domElement,zone);renderer.render(scene,camera);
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
