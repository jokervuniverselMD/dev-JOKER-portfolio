(()=>{
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sec=el('section');sec.id='atelier';
sec.innerHTML=`<h2>Le robot codeur</h2><p class="section-intro">Un opérateur humanoïde observe, écrit et fait défiler les exemples de code. Les snippets sont ceux de ton portfolio.</p><div class="poste">
<pre class="ecran-code" aria-label="Code tapé par le robot"><code></code></pre>
<svg viewBox="0 0 320 300" role="img" aria-label="Robot au visage humain qui tape au clavier">
<defs><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef"/><stop offset=".5" stop-color="#8d93b8"/><stop offset="1" stop-color="#333a66"/></linearGradient></defs>
<g class="tete"><path d="M160 34V12" stroke="#8d93b8" stroke-width="5"/><circle cx="160" cy="10" r="7" fill="#3ee6e0"/>
<rect x="92" y="30" width="136" height="138" rx="58" fill="url(#metal)"/>
<path d="M112 78q48-40 96 0v34q-8 46-48 48q-40-2-48-48z" fill="#b97a56"/>
<g class="yeux"><ellipse cx="138" cy="96" rx="10" ry="7" fill="#fff"/><ellipse cx="182" cy="96" rx="10" ry="7" fill="#fff"/><circle cx="138" cy="97" r="4.5" fill="#20130c"/><circle cx="182" cy="97" r="4.5" fill="#20130c"/></g>
<path d="M126 83q12-7 24-1M170 82q12-6 24 1" stroke="#2a160c" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M160 100q-7 18 1 20" stroke="#8a5238" stroke-width="3" fill="none"/>
<path d="M142 134q18 13 36 0" stroke="#6b2b26" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="92" cy="100" r="12" fill="#8b5cf6"/><circle cx="228" cy="100" r="12" fill="#8b5cf6"/></g>
<path d="M96 260q0-86 64-86t64 86z" fill="url(#metal)"/><circle cx="160" cy="215" r="13" fill="#3ee6e0"/>
<g class="bras g"><path d="M110 200L58 232L112 258" stroke="url(#metal)" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
<g class="bras dr"><path d="M210 200L262 232L208 258" stroke="#8d93b8" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
<path d="M70 256h180l28 36H42z" fill="#170d3d" stroke="#8b5cf6" stroke-width="3"/>
<path d="M76 268h168M66 280h188" stroke="#3ee6e0" stroke-width="5" stroke-dasharray="11 6"/></svg></div>`;
document.getElementById('labo').before(sec);
const sortie=sec.querySelector('code'),codes=charger().codes;
if(!codes.length)return;
if(calme){sortie.textContent=codes[0].code;return}
let k=0,i=0,visible=false;
new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(sec);
setInterval(()=>{sec.classList.toggle('actif',visible);if(!visible)return;
  const t=codes[k].code;sortie.textContent='// '+codes[k].titre+'\n'+t.slice(0,i++)+'▌';
  if(i>t.length+25){i=0;k=(k+1)%codes.length}},70);
})();
