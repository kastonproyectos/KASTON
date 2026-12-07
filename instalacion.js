/* Instalación de la teja Cola de Castor, capa por capa, y la casa terminada frente al clima.
   Es una película 3D en video; aquí solo se sincronizan los textos y la barra de pasos con ella.
   Los textos viven en el HTML (#instalacion, claves inst.*) para que el cambio de idioma los traduzca. */
(function(){
const raiz=document.getElementById('instalacion');
const v=document.getElementById('instVideo');
if(!raiz||!v) return;

/* segundos que dura cada paso dentro del video: si el video cambia, cambian aquí */
const PASOS=[4.5,4,5.5,5,5,12,4.5,5,5,5,6,5.5].map(d=>({d}));
let acc=0; PASOS.forEach(p=>{p.s=acc; acc+=p.d;});

/* ---------- Texto y barra de pasos ---------- */
const textos=[...raiz.querySelectorAll('.inst-cap')];
const barra=document.getElementById('instBarra');
const btn=document.getElementById('instPlay');
const segs=PASOS.map((p,i)=>{
  const b=document.createElement('button');
  b.type='button'; b.className='inst-seg'+(i===7?' inst-seg--grupo':'');
  b.style.flexGrow=p.d;
  const h=textos[i]&&textos[i].querySelector('h3'); if(h) b.setAttribute('aria-labelledby',h.id);
  b.innerHTML='<span class="inst-seg-pista"><span class="inst-seg-lleno"></span></span>';
  // con la película quieta se muestra el paso ya terminado; corriendo, desde su inicio
  b.addEventListener('click',()=>{ v.currentTime=v.paused?p.s+p.d*0.92:p.s+0.01; pintar(); });
  barra.appendChild(b);
  return b.querySelector('.inst-seg-lleno');
});

/* ---------- Reproducción: solo corre mientras la sección está a la vista ---------- */
let pausaUsuario=window.matchMedia('(prefers-reduced-motion: reduce)').matches, visible=false, mostrado=-1;
if(pausaUsuario) v.currentTime=PASOS[8].s-1; // quieta, con el techo terminado
function pintar(){
  const t=v.currentTime;
  let k=PASOS.length-1; while(k&&t<PASOS[k].s) k--;
  if(k!==mostrado){ textos.forEach((el,i)=>el.classList.toggle('on',i===k)); mostrado=k; }
  segs.forEach((s,i)=>{ s.style.transform='scaleX('+(i<k?1:i>k?0:Math.min(1,(t-PASOS[k].s)/PASOS[k].d))+')'; });
}
function cuadro(){ pintar(); if(!v.paused) requestAnimationFrame(cuadro); }
function actualizar(){
  raiz.classList.toggle('inst--pausa',pausaUsuario);
  btn.setAttribute('aria-labelledby',pausaUsuario?'instLblPlay':'instLblPausa');
  if(!visible||pausaUsuario){ v.pause(); return; }
  // el celular en ahorro de batería no deja arrancar videos solos: queda el botón de reproducir
  v.play().catch(e=>{ if(e.name==='NotAllowedError'){ pausaUsuario=true; actualizar(); } });
}
v.addEventListener('play',cuadro);
v.addEventListener('seeked',pintar);
btn.addEventListener('click',()=>{ pausaUsuario=!pausaUsuario; actualizar(); });
if('IntersectionObserver' in window){
  new IntersectionObserver(es=>{ visible=es[0].isIntersecting; if(visible) v.preload='auto'; actualizar(); },{threshold:0.35}).observe(v);
}else{ visible=true; v.preload='auto'; }
pintar(); actualizar();
})();
