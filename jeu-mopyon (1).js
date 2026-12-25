JEUX.mopyon={titre:'Mòpyon',lancer(){
  const N=13,DIR=[[0,1],[1,0],[1,1],[1,-1]],t=Array(N*N).fill('');let tour=0,fini=false;
  const g=grille(N);g.classList.add('relief');const cases=t.map((_,i)=>{const b=el('button','','case mop');b.setAttribute('aria-label','case '+(i+1));
    b.onclick=()=>{if(!fini&&!estOrdi(tour)&&!bloque(tour))coup({i})};g.append(b);return b});
  function ligne(i,j,[dr,dc]){const l=[i];let libres=0;
    for(const s of [1,-1])for(let k=1;;k++){const r=Math.floor(i/N)+dr*k*s,c=i%N+dc*k*s;
      if(r<0||c<0||r>=N||c>=N)break;const x=t[r*N+c];if(x===j)l.push(r*N+c);else{if(!x)libres++;break}}
    return {l,libres}}
  const force=(i,j)=>DIR.reduce((s,d)=>{const {l,libres}=ligne(i,j,d),n=Math.min(l.length,5);return s+(n===5?1e6:libres?10**n*libres:0)},0);
  const centre=k=>(Math.abs(Math.floor(k/N)-6)+Math.abs(k%N-6))/10;
  function meilleurs(j,autre,defense){return t.map((x,k)=>x?null:{k,s:force(k,j)*1.1+force(k,autre)*defense-centre(k)}).filter(Boolean).sort((a,b)=>b.s-a.s)}
  function ordi(){let l=meilleurs('O','X',niveau<2?.3:1),k=l[0].k;
    if(niveau===0)k=l[Math.random()*Math.min(12,l.length)|0].k;
    else if(niveau===1)k=l[Math.random()*Math.min(3,l.length)|0].k;
    else if(niveau===3&&l[0].s<9e5){let top=-1e12;for(const c of l.slice(0,10)){t[c.k]='O';const r=meilleurs('X','O',1)[0];t[c.k]='';const s=c.s-(r?r.s*.6:0);if(s>top){top=s;k=c.k}}}
    appliquer({i:k})}
  function appliquer({i}){if(fini||!Number.isInteger(i)||t[i]!=='')return false;const j='XO'[tour];t[i]=j;cases[i].textContent=j;cases[i].classList.add(j);
    const gagne=DIR.map(d=>ligne(i,j,d).l).find(l=>l.length>=5);
    if(gagne){fini=true;gagne.forEach(k=>cases[k].classList.add('gagne'));dire(j+' gagne avec 5 pions alignés !')}
    else if(t.every(Boolean)){fini=true;dire('Partie nulle.')}
    else{tour=1-tour;dire('Au tour de '+'XO'[tour]+'. Aligne 5 pions.');if(estOrdi(tour))plusTard(ordi,400)}
    return true}
  dire(attente()||'Au tour de X. Aligne 5 pions.');
  function indice(){if(fini||estOrdi(tour)||bloque(tour))return 'Attends ton tour.';
    const j='XO'[tour],k=meilleurs(j,'XO'[1-tour],1)[0].k;cases.forEach(c=>c.classList.remove('gagne'));cases[k].classList.add('gagne');
    return 'Indice : la case dorée est un bon coup pour '+j+'.'}
  return {indice,appliquer,pret:s=>!fini&&tour===s};
}};
