const KEY='joker_data';
function charger(){
  try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.base===JSON.stringify(window.DATA))return s.data}catch(e){}
  return structuredClone(window.DATA);
}
const decoder=v=>{try{return (v||'').startsWith('b64:')?atob(v.slice(4)):v||''}catch(e){return ''}};
const $=id=>document.getElementById(id);
function el(tag,texte,classe){const e=document.createElement(tag);if(texte)e.textContent=texte;if(classe)e.className=classe;return e}
function lienSur(u){return /^(https?:\/\/|mailto:)/i.test(u||'')?u:''}
function etoiles(){
  const c=el('canvas'),x=c.getContext('2d');document.body.prepend(c);
  const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const s=Array.from({length:220},()=>[Math.random()*2-1,Math.random()*2-1,Math.random()]);
  (function dessiner(){
    if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
    x.clearRect(0,0,c.width,c.height);x.fillStyle='#fff';
    for(const p of s){
      if(!calme){p[2]-=.0012;if(p[2]<=.05)p[2]=1}
      x.fillRect(c.width/2+p[0]/p[2]*c.width/3,c.height/2+p[1]/p[2]*c.height/3,2-p[2],2-p[2]);
    }
    if(!calme)requestAnimationFrame(dessiner);
  })();
}
etoiles();
