/* KASTON · una animación por título. El texto real queda en aria-label; lo que se mueve es una copia partida en renglones, palabras y letras.
   Todas arrancan y terminan quietas en el título normal, y solo corren cuando se ve. */
const Titulos={
  o:{on:true,tam:1,vel:1,quieto:false,orden:[]},
  // [id, nombre, qué hace]
  MODOS:[
    ['pila','Pila','Los renglones se aplastan y crecen, como hiladas de tejas.'],
    ['cinta','Cinta','La frase pasa sin fin, en hiladas corridas media letra.'],
    ['bandera','Bandera','El viento pasa por las letras.'],
    ['bloque','Bloque','Las letras ganan cuerpo, como un bloque macizo.'],
    ['funde','Funde','Las letras llegan en pedazos y se funden en una sola pieza, como el material recuperado.'],
    ['salto','Salto','Cada letra salta, cae y queda firme.'],
    ['encaje','Encaje','Las palabras se separan y encajan otra vez.'],
    ['relevo','Relevo','Pasa una franja Negro Grafito y luego una Gris Basalto.'],
    ['cota','Plano','Se dibuja como un plano: primero el contorno y su medida, después el relleno.'],
    ['arco','Arco','El renglón se curva hacia un lado y hacia el otro.'],
    ['escribe','Escribe','Se escribe solo, letra por letra, como cuando llenas el cotizador.'],
    ['tambor','Tambor','Las palabras giran en un cilindro.'],
    ['eco','Eco','El título suelta capas, como un escudo.']],
  // palabras del tambor, para que «al» y «a la» queden bien con cada material
  TAMBOR:{es:['KASTON frente',['al barro','al shingle','a la pizarra','al fibrocemento']],en:['KASTON vs.',['clay','asphalt shingle','slate','fiber cement']]},
  todos(){return[...document.querySelectorAll('section h2,.prob-giro-titulo')]},
  pon(o){const a=JSON.stringify(this.o);this.o={...this.o,...o};if(JSON.stringify(this.o)!==a)this.arma()},
  modo(n){return this.o.orden[n]||this.MODOS[n%13][0]},
  arma(n){this.todos().forEach((h,k)=>{if(n!==undefined&&k!==n)return;
    (h._an||[]).forEach(a=>a.cancel());h._an=[];
    if(h.querySelector('.kt'))h.innerHTML=h._o;else h._o=h.innerHTML; // si el sitio cambió de idioma, el texto nuevo pasa a ser el original
    h.removeAttribute('aria-label');delete h.dataset.kt;if(!this.o.on||this.o.quieto)return;
    const m=this.modo(k);h.setAttribute('aria-label',h.innerHTML.replace(/<br[^>]*>/g,' ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim());
    h.dataset.kt=m;h._an=this[m](h,this.parte(h),parseFloat(getComputedStyle(h).fontSize))||[];h._an.forEach(a=>{a.pause();a.playbackRate=this.o.vel});h._ya=false;this.io.observe(h);this.ya(h)})},
  /* deja el título en .kt > renglones .kl > palabras .kp > letras i, con los mismos cortes de renglón que hace el navegador */
  parte(h){const P=[];(function ve(n,g){for(const x of n.childNodes)if(x.nodeType===3)x.data.split(/\s+/).forEach((t,i)=>{if(i)P.sep=true;if(!t)return;const u=P[P.length-1];if(u&&!P.sep&&!u.br)u.push([t,g]);else P.push([[t,g]]);P.sep=false});else if(x.nodeName==='BR')P.sep=true,P.length&&(P[P.length-1].br=true);else ve(x,g||x.classList.contains('gold'))})(h,false);
    const K=document.createElement('span');K.className='kt';K.setAttribute('aria-hidden','true');h.textContent='';h.append(K);
    const ps=P.map((p,i)=>{const s=document.createElement('span');s.className='kp';for(const[t,g]of p)for(const c of t){const l=document.createElement('i');l.textContent=c;if(g)l.className='gold';s.append(l)}K.append(s,P[i].br?document.createElement('br'):' ');return s});
    const R=[];let y=null;ps.forEach(s=>{if(y===null||Math.abs(s.offsetTop-y)>4){R.push([]);y=s.offsetTop}R[R.length-1].push(s)});
    K.textContent='';return R.map(r=>{const l=document.createElement('span');l.className='kl';r.forEach((s,i)=>l.append(...(i?[' ',s]:[s])));K.append(l);return l})},
  // el renglón como texto corrido, con las palabras de color marcadas
  plano:L=>[...L.querySelectorAll('.kp')].map(p=>[...p.children].map(i=>i.className?`<em class="gold">${i.textContent}</em>`:i.textContent).join('')).join(' ').replace(/<\/em>( ?)<em class="gold">/g,'$1'),
  letras:L=>[...L.querySelectorAll('i')],
  /* posiciones de cada letra dentro de su renglón: inicio, ancho y centro de -1 a 1 */
  medidas(L){const b=L.getBoundingClientRect(),li=this.letras(L),r=li.map(e=>e.getBoundingClientRect()),x0=r[0].left,x1=r[r.length-1].right;return li.map((e,i)=>({e,x:r[i].left-x0,w:r[i].width,u:((r[i].left+r[i].right)/2-(x0+x1)/2)/((x1-x0)/2)}))},
  // pasos: [segundo, estilos]; la animación dura D segundos, con el título quieto al principio y al final
  an(e,D,p,ease='linear'){const f=p.map(([t,s])=>({offset:Math.min(1,t/D),easing:'linear',...s}));if(f[0].offset>0)f.unshift({...f[0],offset:0});if(f[f.length-1].offset<1)f.push({...f[f.length-1],offset:1});return e.animate(f,{duration:D*1000,iterations:Infinity,easing:ease})},
  // muestra una función s(q) de 0 a 1 entre los segundos a y b
  curva(a,b,n,s){return Array.from({length:n+1},(_,i)=>[a+(b-a)*i/n,s(i/n)])},

  pila(h,R,fs){const n=R.length,A=.3*this.o.tam,H=R[0].offsetHeight,w=q=>{const e=Math.sin(Math.PI*q)**.8*Math.min(A,.92),v=R.map((_,i)=>1+e*Math.cos(6.2832*(q-i/Math.max(n,2)))),s=n>1?v.reduce((a,b)=>a+b,0)/n:1;return v.map(x=>n>1?x/s:Math.min(1,x))};
    return R.map((L,i)=>{L.style.transformOrigin='0 0';return this.an(L,14,this.curva(.5,10,90,q=>{const v=w(q);let y=0;for(let k=0;k<i;k++)y+=v[k]*H;if(n<2)y=H*(1-v[0]);else y-=i*H;return{transform:`translateY(${y.toFixed(2)}px) scaleY(${v[i].toFixed(4)})`}}))})},
  cinta(h,R){const K=h.querySelector('.kt'),u=R.map(this.plano).join(' ');K.textContent='';return[0,1,2].map(r=>{const f=document.createElement('span'),t=document.createElement('span');f.className='kf'+(r===1?' lleno':'');t.className='kg';t.innerHTML=(`<span>${u}</span>`).repeat(2);f.append(t);K.append(f);const n=Math.max(2,Math.ceil(innerWidth/t.firstChild.offsetWidth)+1);t.innerHTML=(`<span>${u}</span>`).repeat(n*2);const w=t.scrollWidth/2,m=t.firstChild.offsetWidth*(r%2)/2;return this.an(t,w/(38*this.o.tam),r%2?[[0,{transform:`translateX(${-w-m}px)`}],[w/(38*this.o.tam),{transform:`translateX(${-m}px)`}]]:[[0,{transform:'translateX(0)'}],[w/(38*this.o.tam),{transform:`translateX(${-w}px)`}]])})},
  bandera(h,R,fs){const a=.2*fs*this.o.tam,W=R[0].offsetWidth;return R.flatMap((L,r)=>this.medidas(L).map(m=>this.an(m.e,8.5,this.curva(.4,5.4,50,q=>{const f=6.2832*(q*2.5-(m.x+m.w/2)/(fs*5.5))-r*.7,e=Math.sin(Math.PI*q)*(.35+.65*Math.min(1,m.x/W));return{transform:`translateY(${(a*e*Math.sin(f)).toFixed(2)}px) rotate(${(-14*this.o.tam*e*Math.cos(f)).toFixed(2)}deg) skewX(${(6*e*Math.cos(f)).toFixed(2)}deg)`}}))))},
  bloque(h,R,fs){const N=16,s=k=>Array.from({length:N},(_,i)=>`${(k*(i+1)*fs*.013).toFixed(2)}px ${(k*(i+1)*fs*.013).toFixed(2)}px 0 var(--ext)`).join(','),T=this.o.tam;R.forEach(l=>{l.innerHTML=this.plano(l)});
    return R.map(l=>this.an(l,8,[[.5,{textShadow:s(0),transform:'none',easing:'cubic-bezier(.2,.8,.2,1)'}],[1.5,{textShadow:s(T),transform:`translate(${-.1*T}em,${-.1*T}em)`}],[3.6,{textShadow:s(T),transform:`translate(${-.1*T}em,${-.1*T}em)`,easing:'cubic-bezier(.6,0,.8,.3)'}],[4.1,{textShadow:s(0),transform:'none'}]]))},
  // pedazos que se juntan: cada letra sale a un lugar distinto (siempre el mismo) y vuelve a su sitio, una tras otra
  funde(h,R,fs){const T=this.o.tam,li=R.flatMap(this.letras),n=li.length,z=k=>Math.sin(k*91.7)*43758.5453%1;return li.map((e,i)=>{const x=z(i+1)*.55*fs*T,y=z(i+7)*.7*fs*T,g=z(i+3)*50*T,t=1.7+i*Math.min(.045,1.2/n),p={transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${g.toFixed(1)}deg) scale(.5)`,opacity:.25};
    return this.an(e,8.5,[[.5,{transform:'none',opacity:1,easing:'cubic-bezier(.3,.7,.4,1)'}],[1.1,p],[t,{...p,easing:'cubic-bezier(.5,0,.2,1.3)'}],[t+.55,{transform:'scale(1.06)',opacity:1,easing:'ease-out'}],[t+.75,{transform:'none',opacity:1}]])})},
  salto(h,R,fs){const A=.42*fs*this.o.tam,li=R.flatMap(this.letras),o=li.map((_,i)=>[Math.sin((i+1)*78.233)*43758.5453%1,i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),n=li.length;return li.map((e,i)=>{const t=.5+o.indexOf(i)*Math.min(.16,2.6/n),g=(i%2?1:-1)*13*this.o.tam;e.style.transformOrigin='50% 100%';return this.an(e,8.5,[[t,{transform:'none',easing:'cubic-bezier(.2,.9,.4,1)'}],[t+.26,{transform:`translateY(${-A}px) rotate(${g}deg) scaleY(1.12)`,easing:'cubic-bezier(.7,0,1,.6)'}],[t+.46,{transform:'translateY(0) scaleY(.78) scaleX(1.06)',easing:'ease-out'}],[t+.6,{transform:'scaleY(1.05)'}],[t+.72,{transform:'none'}]])})},
  encaje(h,R,fs){const P=R.flatMap(L=>[...L.querySelectorAll('.kp')]),T=this.o.tam;return P.map((e,i)=>{const t=.5+i*.1,x=(i%2?1:-1)*.2*fs*T,y=(i%2?-1:1)*.34*fs*T;return this.an(e,8.5,[[.5,{transform:'none',easing:'cubic-bezier(.3,.8,.3,1)'}],[1.2,{transform:`translate(${x}px,${y}px)`}],[2+i*.28,{transform:`translate(${x}px,${y}px)`,easing:'cubic-bezier(.7,0,.9,.4)'}],[2.22+i*.28,{transform:`translate(${-x*.14}px,${-y*.1}px)`,easing:'ease-out'}],[2.4+i*.28,{transform:'none'}]])})},
  relevo(h,R){const T=this.o.tam;return R.flatMap((L,r)=>{L.classList.add('kr');if(getComputedStyle(h).textAlign==='center')L.style.marginInline='auto';return['#353535','#666666'].map((c,k)=>{const s=document.createElement('span');s.className='kv';s.style.background=c;s.innerHTML=[...L.querySelectorAll('.kp')].map(p=>p.textContent).join(' ');L.append(s);const a=.5+r*.16+k*1.5,e='cubic-bezier(.7,0,.2,1)',z=k?'inset(0 0 0 100%)':'inset(0 0 0 0)';return this.an(s,8.5,k?[[a,{clipPath:'inset(0 100% 0 0)',easing:e}],[a+.8,{clipPath:'inset(0 0 0 0)'}],[a+1.5,{clipPath:'inset(0 0 0 0)',easing:e}],[a+2.3,{clipPath:z}]]:[[a,{clipPath:'inset(0 100% 0 0)',easing:e}],[a+.8,{clipPath:z}],[a+2.4,{clipPath:z}],[a+2.41,{clipPath:'inset(0 0 0 100%)'}]])})})},
  // un plano: queda el contorno, se tira la línea de medida y el relleno vuelve a pasar de izquierda a derecha
  cota(h,R){const K=h.querySelector('.kt'),c=document.createElement('span'),cen=getComputedStyle(h).textAlign==='center',e='cubic-bezier(.7,0,.2,1)',v='inset(-.3em -.2em -.3em -.2em)',o='inset(-.3em 100% -.3em -.2em)',q='inset(-.3em -.2em -.3em 100%)';
    R.forEach(L=>{L.classList.add('kr');if(cen)L.style.marginInline='auto'});c.className='ke';R.forEach(L=>c.append(L.cloneNode(true)));const m=document.createElement('span');m.className='kcota';c.lastChild.append(m);K.prepend(c);
    return[this.an(c,8.5,[[.5,{opacity:0}],[.6,{opacity:1}],[3.9,{opacity:1}],[4.3,{opacity:0}]]),this.an(m,8.5,[[1,{transform:'scaleX(0)',easing:e}],[1.9,{transform:'scaleX(1)'}]]),
      ...R.map((L,r)=>this.an(L,8.5,[[.5+r*.1,{clipPath:v,easing:e}],[1+r*.1,{clipPath:q}],[1.01+r*.1,{clipPath:o}],[2.3+r*.15,{clipPath:o,easing:e}],[3.5+r*.15,{clipPath:v}]]))]},
  arco(h,R,fs){const W=R.map(l=>{const m=this.medidas(l);return m[m.length-1].x+m[m.length-1].w});return R.flatMap((L,r)=>this.medidas(L).map(m=>{const A=Math.min(.75*fs,W[r]*.12)*this.o.tam;return this.an(m.e,9,this.curva(.5,5.5,50,q=>{const e=Math.sin(6.2832*q)*A;return{transform:`translateY(${(e*(m.u*m.u-.4)).toFixed(2)}px) rotate(${(Math.atan(e*2*m.u/(W[r]/2))*57.3).toFixed(2)}deg)`}}))}))},
  // se borra y se vuelve a escribir, con el cursor detrás de la última letra que entró
  escribe(h,R){const li=R.flatMap(this.letras),n=li.length,p=Math.min(.08,2.2/n),a=1.1,f=a+n*p,cur={boxShadow:'.08em 0 0 0 currentcolor'},sin={boxShadow:'.08em 0 0 0 transparent'};
    return li.map((e,i)=>{const t=a+i*p,u=i<n-1?t+p:f+1.6,pasos=[[.5,{opacity:1,...sin}],[.7,{opacity:0,...sin}],[t,{opacity:0,...sin}],[t+.001,{opacity:1,...cur}]];
      if(i===n-1)for(let k=1;t+k*.4<u;k++)pasos.push([t+k*.4-.001,{opacity:1,...(k%2?cur:sin)}],[t+k*.4,{opacity:1,...(k%2?sin:cur)}]);
      pasos.push([u-.001,{opacity:1,...(i===n-1?sin:cur)}],[u,{opacity:1,...sin}]);return this.an(e,8.5,pasos)})},
  tambor(h,R,fs){const K=h.querySelector('.kt'),en=document.documentElement.lang==='en',propio=h.dataset.i18nHtml==='comp.title2',[pre,it]=propio?this.TAMBOR[en?'en':'es']:['',R.map(l=>l.textContent)],N=8,c=Array.from({length:N},(_,i)=>it[i%it.length]),H=1.18*fs,r=H/2/Math.tan(Math.PI/N);
    K.innerHTML=(pre?`<span class="kl">${pre}</span>`:'')+`<span class="kb" style="height:${H*2.3}px"><span class="kc" style="height:${H}px">${c.map((t,i)=>`<span class="kq${propio?' gold':''}" style="transform:rotateX(${-i*360/N}deg) translateZ(${r}px)">${t}</span>`).join('')}</span></span>`;
    const pasos=[],g=1.7/Math.max(.4,this.o.tam);for(let i=0;i<=N;i++){pasos.push([i*g,{transform:`translateZ(${-r}px) rotateX(${i*360/N}deg)`}]);if(i<N)pasos.push([i*g+g*.55,{transform:`translateZ(${-r}px) rotateX(${i*360/N}deg)`,easing:'cubic-bezier(.6,0,.2,1)'}])}
    return[this.an(K.querySelector('.kc'),N*g,pasos)]},
  // las capas salen a un alto de título de distancia, para que nunca se pisen con él
  eco(h,R){const K=h.querySelector('.kt'),n=R.length>1?1:2,H=R[0].offsetHeight*R.length*.86,o=[];K.style.marginBlock=`${H*(n+.12)}px`;for(let k=n;k>0;k--)for(const s of[-1,1]){const c=document.createElement('span');c.className='ke';R.forEach(l=>c.append(l.cloneNode(true)));K.prepend(c);const v={opacity:Math.min(1,[0,.6,.25][k]*this.o.tam),transform:`translateY(${s*k*H}px)`},z={opacity:0,transform:'translateY(0)'};o.push(this.an(c,8.5,[[.5,{...z,easing:'cubic-bezier(.2,.8,.2,1)'}],[1.2+k*.25,v],[3.6-k*.2,{...v,easing:'cubic-bezier(.6,0,.8,.3)'}],[4.2,z]]))}return o},

  // en la escena del clima el título entra en pantalla invisible y aparece al bajar: la animación espera a que se vea
  ya(h){const v=!!h._v&&+(h.parentElement.style.opacity||1)>.3;if(v===h._ya)return;h._ya=v;(h._an||[]).forEach(a=>{if(v){a.currentTime=0;a.play()}else{a.pause();a.currentTime=0}})},
  io:new IntersectionObserver(e=>e.forEach(x=>{x.target._v=x.isIntersecting;Titulos.ya(x.target)}),{rootMargin:'0px 0px -8%'})
};
{let an=innerWidth,t;const otra=()=>{clearTimeout(t);t=setTimeout(()=>Titulos.arma(),150)};
addEventListener('resize',()=>{if(innerWidth!==an){an=innerWidth;otra()}});document.fonts.addEventListener('loadingdone',otra);
document.getElementById('langToggle').addEventListener('click',()=>setTimeout(()=>Titulos.arma()));
const mo=new MutationObserver(e=>e.forEach(x=>Titulos.ya(x.target.querySelector('h2'))));document.querySelectorAll('[data-capas]').forEach(n=>mo.observe(n,{attributes:true,attributeFilter:['style']}))}
