(()=>{
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches,d=charger();
// Planètes de fond
const ciel=el('div','','ciel');ciel.setAttribute('aria-hidden','true');
for(const n of [1,2,3])ciel.append(el('i','','astre a'+n));ciel.append(el('i','','filante'));document.body.prepend(ciel);
// Système solaire des sujets
const sec=el('section');sec.id='univers';
const sys=el('div','','systeme'),soleil=el('div','JD','soleil'),fiche=el('div','','carte fiche'),titre=el('h3'),texte=el('p'),liste=el('div','','liste');
fiche.setAttribute('aria-live','polite');fiche.append(titre,texte);sys.append(soleil);
sec.append(el('h2','Mon univers'),el('p','Touche une planète pour découvrir un sujet.'),sys,liste,el('br'),fiche);
document.getElementById('apropos').before(sec);
const sujets=d.sujets||[],n=sujets.length;
const montrer=s=>{titre.textContent=s.titre;texte.textContent=s.texte};
const planetes=sujets.map((s,i)=>{
  const orbite=el('span','','orbite');orbite.style.width=(34+i*62/n)+'%';orbite.style.height=(24+i*68/n)+'%';sys.append(orbite);
  const p=el('button','','planete');p.style.setProperty('--h',(i*67+20)%360);p.setAttribute('aria-label',s.titre);p.append(el('span',s.titre));
  p.onclick=()=>montrer(s);sys.append(p);
  const b=el('button',s.titre);b.onclick=()=>montrer(s);liste.append(b);return p});
if(n)montrer(sujets[0]);
let t=0,pause=false;
sys.onpointerenter=sys.onpointerdown=()=>pause=true;sys.onpointerleave=sys.onpointercancel=()=>pause=false;
(function tourner(){
  if(!calme&&!pause)t+=.004;
  planetes.forEach((p,i)=>{const a=t*(1.6-i/n)+i*2*Math.PI/n,x=Math.cos(a)*(17+i*31/n),y=Math.sin(a)*(12+i*34/n),z=Math.sin(a);
    p.style.left=50+x+'%';p.style.top=50+y+'%';p.style.transform=`translate(-50%,-50%) scale(${.85+z*.2})`;p.style.zIndex=z>0?3:1});
  requestAnimationFrame(tourner)})();
// Entrée et menu
const porte=el('button','Mon univers','porte3d');porte.onclick=()=>{document.querySelector('#portail .porte3d').click();sec.scrollIntoView({behavior:'instant'})};
document.querySelector('.portes')?.append(porte);
const lien=el('a','Univers');lien.href='#univers';document.querySelector('nav a[href="#apropos"]').before(lien);
// Musique douce : démarre au premier toucher (les navigateurs bloquent le son avant)
const son=new Audio('musique.mp3');son.loop=true;son.volume=.15;son.id='son';
const bouton=el('button','Musique : activer','son');document.body.append(son,bouton);
let coupe=false;
const jouer=()=>son.play().catch(()=>{});
son.onplay=()=>bouton.textContent='Musique : couper';son.onpause=()=>bouton.textContent='Musique : activer';
bouton.onclick=()=>{coupe=!son.paused;coupe?son.pause():jouer()};
addEventListener('click',e=>{if(!coupe&&son.paused&&e.target!==bouton)jouer()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)son.pause();else if(!coupe)jouer()});
})();
