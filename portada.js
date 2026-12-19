/* KASTON · portada: las tejas de Escamas con las dos frases y, cuando se levantan, el video del dron detrás.
   El botón de la esquina detiene todo el movimiento de la página (portada, video y títulos). */
(()=>{
  const raiz=document.documentElement,cv=new Kin(document.getElementById('cv1'),0),v=document.querySelector('.hero-bg video'),b=document.querySelector('.hero-pausa');
  cv.video=v;Kin.portada=cv;if(cv.no)v.play().catch(()=>{});
  const FR={es:['Tejas que duran toda la vida','Un techo. Una sola vez. Para siempre.'],en:['Tiles that last a lifetime','One roof. Once. Forever.']};
  const ROT={es:['Pausar animación','Reproducir animación'],en:['Pause animation','Play animation']};
  const pon=()=>{const en=raiz.lang==='en'?'en':'es',[f,f2]=FR[en];
    cv.pon({modo:4,vel:1,filas:5,fuerza:.5,letra:"'Nohemi',sans-serif",peso:700,may:true,frase:f,frase2:f2,c:['#ffffff','#141414','#666666']});
    document.getElementById('frase-sr').textContent=`KASTON. ${f} ${f2}`;
    b.setAttribute('aria-pressed',String(Kin.quieto));b.setAttribute('aria-label',ROT[en][+Kin.quieto]);
    raiz.toggleAttribute('data-quieto',Kin.quieto);Titulos.pon({quieto:Kin.quieto,letra:'nohemi'})};
  new MutationObserver(pon).observe(raiz,{attributes:true,attributeFilter:['lang']});
  b.addEventListener('click',()=>{Kin.quieto=!Kin.quieto;pon();if(!Kin.quieto)cv.anda()});
  pon();
})();
