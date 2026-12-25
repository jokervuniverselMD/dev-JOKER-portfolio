JEUX.dames={titre:'Dames',lancer(){
  const N=10,D=[[-1,-1],[-1,1],[1,-1],[1,1]];
  let b=Array.from({length:100},(_,i)=>{const r=i/N|0;return (r+i%N)%2&&(r<4||r>5)?{c:r>5?0:1,d:false}:null}),tour=0,choisi=null,calme=0,fini=false;
  const dans=(r,c)=>r>=0&&c>=0&&r<N&&c<N;
  function prises(p,i,plat,pris){const res=[];const r=i/N|0,c=i%N;
    for(const [dr,dc] of D){let k=1;if(p.d)while(dans(r+dr*k,c+dc*k)&&!plat[(r+dr*k)*N+c+dc*k])k++;
      const vr=r+dr*k,vc=c+dc*k,v=vr*N+vc;if(!dans(vr,vc)||!plat[v]||plat[v].c===p.c||pris.includes(v))continue;
      for(let j=k+1;dans(r+dr*j,c+dc*j)&&!plat[(r+dr*j)*N+c+dc*j];j++){const a=(r+dr*j)*N+c+dc*j;
        const suite=prises(p,a,plat,[...pris,v]);if(suite.length)suite.forEach(s=>res.push({a:s.a,pris:s.pris}));else res.push({a,pris:[...pris,v]});if(!p.d)break}}
    return res}
  function coups(plat,camp){let tous=[],max=0;
    plat.forEach((p,i)=>{if(!p||p.c!==camp)return;const sans=plat.slice();sans[i]=null;
      prises(p,i,sans,[]).forEach(s=>{max=Math.max(max,s.pris.length);tous.push({de:i,...s})})});
    if(max)return tous.filter(m=>m.pris.length===max);
    plat.forEach((p,i)=>{if(!p||p.c!==camp)return;const r=i/N|0,c=i%N;
      for(const [dr,dc] of D){if(!p.d&&dr!==(camp?1:-1))continue;
        for(let k=1;dans(r+dr*k,c+dc*k)&&!plat[(r+dr*k)*N+c+dc*k];k++){tous.push({de:i,a:(r+dr*k)*N+c+dc*k,pris:[]});if(!p.d)break}}});
    return tous}
  function faire(plat,m){const n=plat.slice(),p=n[m.de];n[m.de]=null;m.pris.forEach(v=>n[v]=null);
    const fin=(m.a/N|0)===(p.c?N-1:0);n[m.a]={c:p.c,d:p.d||fin};return n}
  function chercher(plat,camp,prof,a,bt){const l=coups(plat,camp);if(!l.length)return -1000;
    if(prof<=0&&!l[0].pris.length)return plat.reduce((s,p,i)=>p?s+(p.c===camp?1:-1)*(p.d?3:1+.02*(p.c?i/N|0:9-(i/N|0))):s,0);
    for(const m of l){const s=-chercher(faire(plat,m),1-camp,prof-1,-bt,-a);if(s>=bt)return s;if(s>a)a=s}return a}
  function ordi(){const l=coups(b,tour);let k=Math.random()*l.length|0;
    if(niveau>0){let top=-1e9;const debut=Date.now();l.forEach((m,i)=>{if(Date.now()-debut>3000)return;const s=-chercher(faire(b,m),1-tour,[0,0,2,4][niveau],-1e9,1e9)+Math.random()*.05;if(s>top){top=s;k=i}})}
    appliquer({i:k})}
  function appliquer({i}){const l=coups(b,tour),m=l[i];if(fini||!m)return false;
    calme=m.pris.length||!b[m.de].d?0:calme+1;b=faire(b,m);tour=1-tour;choisi=null;dessiner();
    if(!fini&&estOrdi(tour))plusTard(ordi,500);return true}
  function clic(i){if(fini||estOrdi(tour)||bloque(tour))return;const l=coups(b,tour),k=l.findIndex(m=>m.de===choisi&&m.a===i);
    if(k>=0)return coup({i:k});choisi=l.some(m=>m.de===i)?i:null;dessiner()}
  function dessiner(){const l=coups(b,tour),g=grille(N);g.classList.add('relief');
    const cases=b.map((p,i)=>{const e=el('button','','case '+(((i/N|0)+i%N)%2?'bois':'ivoire'));e.setAttribute('aria-label','dame '+i);
      if(i===choisi)e.classList.add('choisi');if(l.some(m=>m.de===choisi&&m.a===i))e.classList.add('cible');
      if(p)e.append(el('span',p.d?'♛':'','dame d'+p.c));e.onclick=()=>clic(i);return e});
    g.append(...(enLigne()&&moi===1?cases.reverse():cases));
    const noms=['Blancs','Noirs'];fini=!l.length||calme>=50;
    dire(attente()||(!l.length?'Les '+noms[1-tour]+' gagnent !':calme>=50?'Partie nulle.':'Au tour des '+noms[tour]+(l[0].pris.length?' : prise obligatoire.':'.')))}
  dessiner();
  function indice(){const l=coups(b,tour);if(fini||!l.length||estOrdi(tour)||bloque(tour))return 'Attends ton tour.';
    let top=-1e9,m;for(const c of l){const s=-chercher(faire(b,c),1-tour,2,-1e9,1e9);if(s>top){top=s;m=c}}
    choisi=m.de;dessiner();return 'Indice : joue la pièce entourée vers le point vert.'+(m.pris.length?' Elle capture '+m.pris.length+'.':'')}
  return {indice,appliquer,pret:s=>!fini&&tour===s};
}};
