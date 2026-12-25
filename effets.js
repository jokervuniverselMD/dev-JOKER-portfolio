(()=>{
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const aller=id=>document.getElementById(id).scrollIntoView({behavior:'instant'});
// Entrée : chargement puis choix
const porte=el('div');porte.id='portail';porte.setAttribute('role','dialog');porte.setAttribute('aria-modal','true');porte.setAttribute('aria-label','Choisir une destination');
const pc=el('p','0 %','pourcent'),boite=el('div','','choix');boite.hidden=true;porte.append(pc,boite);
boite.append(el('h2','Que veux-tu découvrir ?'));
const grille=el('div','','portes');boite.append(grille);
const fond=[...document.body.children].filter(e=>e.tagName!=='CANVAS'&&e.tagName!=='SCRIPT');
function ouvrir(o){porte.hidden=!o;document.body.style.overflow=o?'hidden':'';fond.forEach(e=>e.inert=o);if(o)grille.querySelector('button')?.focus({preventScroll:true})}
[['Le mur 3D','voyage'],['Qui je suis','apropos'],['Mes projets','projets'],['Mode jeux','jeux.html'],['Football 3D','football.html'],['Les codes','labo'],['Me contacter','contact']].forEach(([n,id])=>{
  const b=el('button',n,'porte3d');b.onclick=()=>{ouvrir(false);if(id.endsWith('.html'))location.href=id;else aller(id)};grille.append(b)});
document.body.append(porte);
const menu=el('a','Menu');menu.href='#';menu.onclick=e=>{e.preventDefault();ouvrir(true)};document.querySelector('nav').prepend(menu);
if(!location.hash){ouvrir(true);let n=calme?100:0;const t=setInterval(()=>{n=Math.min(100,n+4);pc.textContent=n+' %';
  if(n===100){clearInterval(t);pc.hidden=true;boite.hidden=false;grille.querySelector('button').focus({preventScroll:true})}},35)}
else{porte.hidden=true;pc.hidden=true;boite.hidden=false}
// Badge suspendu (première vidéo)
const d=charger(),zone=el('div','','suspendu'),badge=el('button','','badge');badge.setAttribute('aria-label','Retourner le badge');
const recto=el('span','','face'),verso=el('span','','face verso');
const img=document.getElementById('photo');
if(!img.hidden){recto.append(img)}else recto.append(el('span',d.nom.split(' ').map(x=>x[0]).join(''),'initiales'));
recto.append(el('b',d.nom),el('span',d.pseudo));
verso.append(el('b','Code et cybersécurité'),el('span',d.accroche));
badge.append(recto,verso);badge.onclick=()=>badge.classList.toggle('tourne');zone.append(badge);
document.querySelector('#apropos h2').after(zone);
// Grands mots en relief (deuxième vidéo)
['projets','contact'].forEach((id,i)=>{const bande=el('div','','bande'),mot=el('div',(i?'Créer Protéger Partager ':'Code Cyber Création ').repeat(4),'mots');
  bande.setAttribute('aria-hidden','true');bande.append(mot);document.getElementById(id).before(bande)});
if(calme)return;
// Inclinaison 3D au doigt ou à la souris
document.querySelectorAll('.carte,.puce,.bouton,#liste-projets+*,pre,.porte3d').forEach(c=>{
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    c.style.transform=`perspective(600px) rotateY(${x*16}deg) rotateX(${-y*16}deg) translateZ(8px)`});
  c.addEventListener('pointerleave',()=>c.style.transform='')});
// Sections qui arrivent en 3D
const vue=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('loin');vue.unobserve(e.target)}}),{threshold:.05});
document.querySelectorAll('section>h2,section>p,section>div:not(.suspendu)').forEach(s=>{s.classList.add('arrive','loin');vue.observe(s)});
})();
