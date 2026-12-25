const JEUX={},$=id=>document.getElementById(id);
const NIVEAUX=['Facile','Moyen','Normal','Difficile'];
let partie=0,jeu='ludo',mode=0,niveau=2,nbLudo=4,variante=0,alea=Math.random,actif=null;
let peer=null,lien=null,moi=0,code='',info='',file=[];
function el(tag,texte,classe){const e=document.createElement(tag);if(texte!=null)e.textContent=texte;if(classe)e.className=classe;return e}
const dire=t=>$('etat').textContent=t;
function plusTard(f,ms=600){const p=partie;setTimeout(()=>{if(p===partie)f()},ms)}
// Même graine = mêmes dés et mêmes cartes chez les deux amis
function generateur(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const enLigne=()=>mode===2;
const estOrdi=siege=>mode===0?siege>0:false;
const bloque=siege=>enLigne()&&(!lien||!lien.open||siege!==moi);
function bouton(zone,texte,action,presse){const b=el('button',texte);if(presse!=null)b.setAttribute('aria-pressed',presse);b.onclick=action;$(zone).append(b);return b}
const choix=(zone,noms,i,action)=>noms.forEach((n,k)=>bouton(zone,n,()=>action(k),k===i));

function libererRendus(){
  document.querySelectorAll('#plateau canvas').forEach(canvas=>{
    const renderer=canvas.__threeRenderer;
    if(renderer){renderer.dispose();renderer.forceContextLoss();delete canvas.__threeRenderer}
  });
}
function demarrer(nom,graine){
  if(window.Ambiance||typeof Ambiance!=='undefined')Ambiance.arreter();
  jeu=Object.hasOwn(JEUX,nom)?nom:'ludo';partie++;file=[];alea=generateur(graine);
  history.replaceState(null,'','#'+jeu);
  libererRendus();
  ['onglets','modes','options','plateau'].forEach(z=>$(z).replaceChildren());dire('');
  Object.keys(JEUX).forEach(k=>bouton('onglets',JEUX[k].titre,()=>ouvrir(k),k===jeu));
  choix('modes',['Contre l’ordinateur','Amis sur ce téléphone','Ami en ligne'],mode,m=>{quitter();mode=m;ouvrir(jeu)});
  if(mode===0)choix('options',NIVEAUX,niveau,n=>{niveau=n;ouvrir(jeu)});
  if(enLigne())salon();
  bouton('options','Nouvelle partie',()=>ouvrir(jeu));
  bouton('options','💡 Indice',()=>{if(actif&&actif.indice)dire(actif.indice())});
  actif=JEUX[jeu].lancer();
}
function ouvrir(nom){
  if(enLigne()&&moi===1&&lien)return dire('En ligne, c’est ton ami (le créateur du code) qui choisit le jeu et relance.');
  const graine=crypto.getRandomValues(new Uint32Array(1))[0];demarrer(nom,graine);
  if(enLigne()&&lien&&lien.open)lien.send({t:'debut',jeu,graine,variante,nb:nbLudo});
}
// Coup d'un joueur humain : appliqué ici puis envoyé à l'ami
function coup(c){if(actif.appliquer(c)&&enLigne()&&lien)lien.send({t:'coup',c})}
setInterval(()=>{if(file.length&&actif&&actif.pret(1-moi))actif.appliquer(file.shift())},150);

function salon(){
  if(!lien){
    bouton('options','Créer un code',creer);
    const i=el('input');i.maxLength=6;i.placeholder='CODE';i.setAttribute('aria-label','Code de ton ami');$('options').append(i);
    bouton('options','Rejoindre',()=>rejoindre(i.value));
  }else bouton('options','Quitter',()=>{quitter();ouvrir(jeu)});
  if(info)$('options').append(el('strong',info));
}
function quitter(){const p=peer;peer=lien=null;moi=0;code=info='';file=[];if(p)p.destroy()}
function annoncer(t){info=t;demarrer(jeu,1)}
function erreur(e){quitter();annoncer(e&&e.type==='peer-unavailable'?'Code introuvable.':'Connexion impossible. Vérifie Internet et réessaie.')}
function brancher(c){
  lien=c;
  c.on('open',()=>{if(c!==lien)return;info='Connecté. Code '+code+'. Tu es le joueur '+(moi+1)+'.';if(moi===0)ouvrir(jeu);else demarrer(jeu,1)});
  c.on('data',m=>{if(c!==lien||!m)return;
    if(m.t==='debut'&&moi===1){variante=[0,1,2].includes(m.variante)?m.variante:0;nbLudo=[2,3,4].includes(m.nb)?m.nb:4;demarrer(m.jeu,m.graine>>>0)}else if(m.t==='coup'&&m.c)file.push(m.c);else if(m.t==='foot'&&actif&&actif.recevoir)actif.recevoir(m)});
  c.on('close',()=>{if(c!==lien)return;quitter();annoncer('Ton ami s’est déconnecté.')});
}
function creer(){
  quitter();const L='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code=[...crypto.getRandomValues(new Uint8Array(6))].map(x=>L[x%32]).join('');
  const p=peer=new Peer('jokerdev-'+code,window.PEER_OPTS);annoncer('Création du code…');
  p.on('open',()=>{if(p===peer)annoncer('Ton code : '+code+'. Envoie-le à ton ami et attends.')});
  p.on('connection',c=>{if(p!==peer||lien){c.on('open',()=>c.close());return}brancher(c)});
  p.on('error',e=>{if(p===peer)erreur(e)});
}
function rejoindre(v){
  const k=v.toUpperCase().replace(/[^A-Z0-9]/g,'');if(k.length!==6)return dire('Le code contient 6 caractères.');
  quitter();code=k;moi=1;const p=peer=new Peer(window.PEER_OPTS);annoncer('Connexion…');moi=1;
  p.on('open',()=>{if(p===peer)brancher(p.connect('jokerdev-'+k,{reliable:true}))});
  p.on('error',e=>{if(p===peer)erreur(e)});
}
function grille(n){const g=el('div',null,'grille');g.style.gridTemplate=`repeat(${n},minmax(0,1fr))/repeat(${n},minmax(0,1fr))`;$('plateau').replaceChildren(g);return g}
const attente=()=>enLigne()&&!(lien&&lien.open)?'Crée un code ou rejoins celui de ton ami.':'';
addEventListener('pagehide',()=>{if(lien&&lien.open)lien.close();if(peer)peer.destroy()});
// Sons fabriqués par le navigateur : aucun fichier audio à ajouter
let ctx=null,muet=false;
function son(type){if(muet||!ctx)return;const notes={coup:[330],de:[180,240,200,300],gain:[523,659,784,1047]}[type];
  notes.forEach((f,i)=>{const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*(type==='de'?.06:.14);o.frequency.value=f;o.type=type==='de'?'square':'triangle';
    v.gain.setValueAtTime(type==='de'?.04:.12,t);v.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(v).connect(ctx.destination);o.start(t);o.stop(t+.2)})}
addEventListener('pointerdown',()=>{const C=window.AudioContext||window.webkitAudioContext;if(!ctx&&C)ctx=new C();if(ctx)ctx.resume()});
new MutationObserver(()=>son($('etat').textContent.includes('gagn')?'gain':'coup')).observe($('etat'),{childList:true});
const muetBouton=el('button','Son : oui','muet');muetBouton.onclick=()=>{muet=!muet;muetBouton.textContent=muet?'Son : non':'Son : oui'};document.body.append(muetBouton);
