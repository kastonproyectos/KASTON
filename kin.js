/* KASTON · letras en movimiento. Cinco animaciones propias: el clima y el techo, hechos con la frase.
   Un solo dibujo en la tarjeta gráfica (WebGL2); si el equipo no puede, queda el texto normal. */
const KIN_FS=`#version 300 es
precision highp float;
uniform vec2 R,O;uniform float T,N,F,A,TH,nL,OP;uniform int M;uniform vec3 cT,cA,cB;uniform vec4 K;uniform sampler2D X,L,G;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float txt(float u,float v,float px){float a=textureLod(X,vec2(u,v),max(log2(TH/px),0.)).r;return clamp((a-.5)/max(fwidth(a)*1.1,.03)+.5,0.,1.);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec4 tinta(float a,float fila,float luz){vec3 c=mod(fila,3.)==1.?cA:cT;return vec4(mix(cB,c,luz),a);}
void main(){
vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float H=R.y/N;vec4 c=vec4(cB,0.);
if(M==0){ // viento: una bandera sujeta a la izquierda
 float f=p.x*6.283/(R.y*1.25)-T*2.2+p.y/R.y*2.2,r=mix(.18,1.,smoothstep(0.,.75,p.x/R.x)),a=F*H*.62*r;
 vec2 q=p+vec2(a*.55*cos(f),a*(sin(f)+.35*sin(f*2.3+1.7+T*.7)));
 float g=q.y/H,i=floor(g);c=tinta(txt(q.x/(H*A)+i*.37-T*.035,g-i,H),i,1.-.62*min(F,1.2)*r*(.5+.5*cos(f)));
}else if(M==1){ // aguacero: las letras se estiran como gotas
 float w=H*.3,k=1.15,col=p.x/w,f0=p.y/H,a=min(F,1.2)*.74/k,f=f0*k-T*1.7+col*.34+1.4*sin(col*.13+T*.35);
 float g=f0-T*.22+a*sin(f),i=floor(g),s=max(1.+a*k*cos(f),.08);
 c=tinta(txt(p.x/(H*A)+i*.37,g-i,H/s),i,1.);
}else if(M==2){ // granizo: golpea, se hunde y vuelve a su sitio
 vec2 q=p;float piedra=0.,aro=0.;
 for(int i=0;i<7;i++){float fi=float(i),P=2.8,t=T*.85+fi*P/7.+h(vec2(fi,3.))*.5,k=floor(t/P),e=t-k*P-.35;
  vec2 c0=R*vec2(.06+.88*h(vec2(k,fi)),.12+.76*h(vec2(fi+9.,k))),d=p-c0;float r=length(d)/H,ap=exp(-max(e,0.)*2.4);vec2 n=d/(length(d)+.001);
  if(e>0.){q+=n*H*F*ap*(.95*exp(-r*r*.4)*r*cos(e*10.)+.2*sin(r*5.-e*15.)*exp(-abs(r-e*3.)*1.4));}
  float y=e<0.?e/.35*H*7.:-abs(sin(e*5.5))*exp(-e*1.8)*H*2.4,x=max(e,0.)*H*(h(vec2(k,fi+4.))-.5)*2.6,rad=H*(.11+.08*h(vec2(fi,k+2.)))*smoothstep(1.9,1.5,e);
  float q0=length(p-c0-vec2(x,y));piedra=max(piedra,clamp(rad-q0+.5,0.,1.));aro=max(aro,clamp(rad*1.28-q0+.5,0.,1.)*step(.01,rad));}
 float g=q.y/H,i=floor(g);c=tinta(txt(q.x/(H*A)+i*.37+(mod(i,2.)*2.-1.)*T*.02,g-i,H),i,1.);
 c.rgb=mix(cB,c.rgb,c.a);c=mix(c,vec4(cB,1.),aro);c=mix(c,vec4(cT,1.),piedra);
}else if(M==3){ // cumbrera: dos aguas que suben hasta el caballete
 float an=.16*F*sin(T*.45);vec2 q=mat2(cos(an),-sin(an),sin(an),cos(an))*(p-R*.5);
 float m=min(R.y,R.x*1.1),s=abs(q.y)/m*2.+.15,z=.5/s,hw=.95/N,lado=q.y>0.?1.:-1.,g=-lado*z/hw*1.25+lado*T*.55,i=floor(g),px=hw/1.25*m*s*s;
 float u=q.x/m*z*2./(hw*A)*.8+i*.37;
 c=tinta(txt(u,g-i,px),i,1.);c.a*=smoothstep(4.,13.,px);
 float cab=H*.075;c.rgb=mix(cB,c.rgb,c.a);c=mix(c,vec4(cA,1.),clamp(cab-abs(q.y)+.5,0.,1.));
}else{ // escamas: la frase completa, una letra por teja; la teja Negro Grafito se levanta y debajo está la Gris Basalto, los dos colores que existen; después se levanta también la gris y queda el hueco por donde se ve el video
 float P=H,TL=P*1.76,w=TL*17./28.,rw=w*.5-max(w*.005,.6),som=1.,sp=.5+F*1.6,fin=0.;p-=O*vec2(w,P);ivec2 gz=textureSize(G,0);vec3 cl=lum(cT)>lum(cB)?cT:cB;c=vec4(0.);
 for(int j=0;j<4;j++){bool fr=j%2==0;float r=floor(p.y/P)-1.+float(j/2),x=p.x-mod(r,2.)*.5*w,k=floor(x/w),lx=x-(k+.5)*w;
  float dl=(k*w/R.x*.55+r/N*.45)*sp,f=mod(T-dl,K.w),e0=smoothstep(0.,1.,f-K.x)-smoothstep(0.,1.,f-K.z),e1=smoothstep(0.,1.,f+dl*.45-K.y)-smoothstep(0.,1.,f-K.z-1.),e=fr?e0:e1;fin=max(fin,1.-min(min(e0,e1)*9.,1.));if(e>.99)continue;
  float s=cos(e*1.5708),ly=(p.y-r*P)/s,yc=TL-w*.5,d=abs(lx)-rw;
  if(ly>yc){vec2 n=vec2(lx,ly-yc)/rw;d=(length(n)-1.)*rw*mix(s,1.,abs(lx)/rw);}
  float cov=clamp(.5-d,0.,1.);
  if(cov>0.){vec3 base=(fr?vec3(.208):vec3(.4))*(.94+.12*h(vec2(k,r))),let=!fr&&lum(cA)>.73?cA:cl;
   vec2 le=texelFetch(G,clamp(ivec2(k,r)+2,ivec2(0),gz-1),0).rg;float id=floor((fr?le.r:le.g)*255.+.5);vec2 t=vec2(lx,ly-(TL-P*.56))/(P*.74);float a=0.;
   if(abs(t.x)<.5&&abs(t.y)<.5){a=textureLod(L,vec2((id+.5+t.x*.98)/nL,.5+t.y),0.).r;a=clamp((a-.5)*1.5+.5,0.,1.);}
   vec3 col=mix(base,let,a)*(.62+.38*s)*som;c+=vec4(col,1.)*cov*(1.-c.a);if(c.a>.99)break;}
  som=min(som,mix(.55,1.,smoothstep(0.,w*.16,d)));}
 c+=vec4(vec3(.1)*fin,max(fin,(1.-som)*.8))*(1.-c.a);o=OP>.5?vec4(c.rgb+cB*(1.-c.a),1.):c;return;
}
float al=mix(c.a,1.,OP);vec3 rgb=OP>.5?mix(cB,c.rgb,c.a):c.rgb;o=vec4(rgb*al,al);}`;
const KIN_T0=performance.now();
class Kin{
  constructor(cv,op=1){
    this.cv=cv;this.o={modo:0,vel:1,filas:4,fuerza:.7,frase:' ',frase2:'',letra:'sans-serif',peso:500,may:true,c:['#000000','#ffffff','#c18a68']};this.op=op;this.t=0;this.ver=false;this.sucio=true;
    const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:true});if(!gl){this.no=true;return}
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
    const p=this.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,`#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,KIN_FS));gl.linkProgram(p);gl.useProgram(p);
    this.u=new Proxy({},{get:(o,k)=>o[k]??=gl.getUniformLocation(p,k)});
    this.tx=[0,1,2].map(i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);return t});gl.uniform1i(this.u.X,0);gl.uniform1i(this.u.L,1);gl.uniform1i(this.u.G,2);
    this.ro=new ResizeObserver(()=>this.medir());this.ro.observe(cv);
    this.io=new IntersectionObserver(e=>{this.ver=e[0].isIntersecting;if(this.ver)this.anda()});this.io.observe(cv);
  }
  medir(){const d=Math.min(devicePixelRatio||1,2),w=Math.round(this.cv.clientWidth*d),h=Math.round(this.cv.clientHeight*d);if(w&&h&&(w!==this.cv.width||h!==this.cv.height)){this.cv.width=w;this.cv.height=h}this.pinta()}
  async pon(o){const a=this.o;this.o={...a,...o};if(this.no)return;
    if(['frase','frase2','letra','peso','may'].some(k=>this.o[k]!==a[k])||this.sucio){this.sucio=false;try{await document.fonts.load(`${this.o.peso} 100px ${this.o.letra}`,this.o.frase+this.o.frase2)}catch(e){}this.textos()}this.pinta()}
  textos(){const gl=this.gl,{letra,peso,may}=this.o,fr=(may?this.o.frase.toLocaleUpperCase('es'):this.o.frase).trim()||' ',c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),f=p=>`${peso} ${p}px ${letra}`;
    this.fr=fr;this.k4='';g.font=f(200);const m=g.measureText(fr),al=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent||150,an=m.width+g.measureText('  ').width*1.1;
    const mx=Math.min(8192,gl.getParameter(gl.MAX_TEXTURE_SIZE));let th=440,e=th*.88/al,w=an*e;if(w>mx){e*=mx/w;th*=mx/w;w=mx}
    c.width=Math.ceil(w);c.height=Math.ceil(th);g.font=f(200*e);g.fillStyle='#fff';g.fillText(fr,g.measureText(' ').width*.5,th*.06+m.actualBoundingBoxAscent*e);
    this.A=c.width/c.height;this.TH=c.height;this.sube(0,c,gl.REPEAT);
    // abecedario: solo las letras distintas de las dos frases, para que cada una tenga buena definición
    this.fr2=(may?this.o.frase2.toLocaleUpperCase('es'):this.o.frase2).trim()||fr;const ls=this.ls=[...new Set((fr+this.fr2).replace(/\s/g,'')),' '],z=Math.min(256,Math.floor(mx/ls.length));
    c.width=z*ls.length;c.height=z;g.font=f(200);const cap=g.measureText('H').actualBoundingBoxAscent,k=Math.min(z*.74/cap,z*.96/Math.max(...ls.map(l=>g.measureText(l).width)));
    g.font=f(200*k);g.fillStyle='#fff';g.textAlign='center';ls.forEach((l,i)=>{g.save();g.beginPath();g.rect(i*z,0,z,z);g.clip();g.fillText(l,(i+.5)*z,z/2+cap*k/2);g.restore()});this.nL=ls.length;this.sube(1,c,gl.CLAMP_TO_EDGE)}
  sube(i,c,w){const gl=this.gl;gl.activeTexture(gl.TEXTURE0+i);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
    for(const [k,v] of [[gl.TEXTURE_WRAP_S,w],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
  /* escamas: una frase en las tejas negras y otra en las grises. Busca el tamaño de teja más cercano al pedido en el que ambas caben enteras y centradas */
  acomoda(){const gl=this.gl,W=this.cv.width,H=this.cv.height,k=[W,H,this.o.filas,this.fr,this.fr2].join('|');if(k===this.k4)return;this.k4=k;
    const F=[this.fr,this.fr2],ora=F.map(f=>f.split(/[.!?]\s/).length),N0=Math.max(2,this.o.filas*1.6),alto=Math.min(.8,Math.max(.36,.36+(5-this.o.filas)*.1)),an=N=>H/N*1.76*17/28;
    // primero intenta que cada oración quede en un solo renglón; si las tejas saldrían muy pequeñas, acepta partirla entre palabras
    const busca=(tope,entera)=>{for(let N=N0;N<=tope;N+=.25){const L=F.map(f=>Kin.lineas(f,Math.floor(W/an(N))-1));if(L.every((l,i)=>l&&l.length<=Math.min(N-1.2,N*alto)&&(!entera||ora[i]<2||l.length===ora[i])))return[N,L]}};
    const [N,L]=busca(N0*1.6,true)||busca(80)||[N0,[[],[]]],w=an(N);
    const gw=Math.ceil(W/w)+6,gh=Math.ceil(N)+6,g=new Uint8Array(gw*gh*2).fill(this.nL-1),b=L.map(l=>N/2-1.2-(l.length-1)/2),oy=b[0]-Math.round(b[0]),pon=[];
    L.forEach((l,n)=>l.forEach((q,i)=>{const r=Math.round(b[n]-oy)+i;pon.push({n,q,r,x:W/w/2-q.length/2-.5*((r%2+2)%2)})}));
    const ox=pon.reduce((a,p)=>a+p.x-Math.round(p.x),0)/(pon.length||1);
    for(const p of pon){const le=[...F[p.n]];p.q.forEach((c,j)=>{const q=((p.r+2)*gw+Math.round(p.x-ox)+j+2)*2+p.n;if(c>=0&&q>=0&&q<g.length)g[q]=this.ls.indexOf(le[c])})}
    this.N=N;this.O=[ox,oy];
    gl.activeTexture(gl.TEXTURE2);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,gw,gh,0,gl.RG,gl.UNSIGNED_BYTE,g);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST)}
  /* parte una frase en renglones de hasta n letras, parejos y sin cortar palabras; devuelve la posición de cada letra (-1: espacio) */
  static lineas(fr,n){const P=[],le=[...fr],n0=n;let a=[];[...fr,' '].forEach((c,i)=>{if(/\s/.test(c)){if(a.length)P.push(a);a=[]}else a.push(i)});
    const parte=(n,Q=P)=>{const L=[];for(const p of Q){if(p.length>n)return null;const u=L[L.length-1];if(u&&u.length+1+p.length<=n)u.push(-1,...p);else L.push([...p])}return L};
    let m=parte(n);if(m)for(let q;--n>0&&(q=parte(n))&&q.length<=m.length;)m=q;
    // cada oración empieza su propio renglón si no gasta más renglones o si todas caben enteras
    if(m){const O=[[]];for(const p of P){O[O.length-1].push(p);if(/[.!?]/.test(le[p[p.length-1]]))O.push([])}const s=O.flatMap(o=>parte(n0,o));if(s.length<=m.length||s.length===O.filter(o=>o.length).length&&s.length<5)m=s}return m}
  pinta(){const gl=this.gl,u=this.u,o=this.o,cv=this.cv;if(!gl||!this.A||!cv.width)return;if(o.modo===4)this.acomoda();gl.viewport(0,0,cv.width,cv.height);const rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255);
    gl.uniform2f(u.R,cv.width,cv.height);gl.uniform1f(u.T,this.t);gl.uniform1f(u.N,o.modo===4?this.N:o.filas);gl.uniform2fv(u.O,o.modo===4?this.O:[0,0]);gl.uniform1f(u.F,o.fuerza);gl.uniform1f(u.A,this.A);gl.uniform1f(u.TH,this.TH);gl.uniform1f(u.nL,this.nL);gl.uniform1f(u.OP,this.op);gl.uniform1i(u.M,o.modo);gl.uniform4fv(u.K,Kin.K);
    gl.uniform3fv(u.cB,rgb(o.c[0]));gl.uniform3fv(u.cT,rgb(o.c[1]));gl.uniform3fv(u.cA,rgb(o.c[2]));gl.drawArrays(gl.TRIANGLES,0,3)}
  anda(){if(this.no||this.corre)return;this.corre=true;let a=performance.now();const paso=n=>{if(!this.ver||Kin.quieto){this.corre=false;this.video?.pause();this.vivo=false;return}this.t+=Math.min(n-a,60)/1000*this.o.vel;a=n;if(!this.dron())this.pinta();requestAnimationFrame(paso)};requestAnimationFrame(paso)}
}
/* segundos del recorrido: se levanta la negra, se levanta la gris, vuelven a caer, y lo que dura todo */
Kin.K=[2.7,7,21.2,23.8];
Kin.prototype.dron=function(){const v=this.video,[,b,c,C]=Kin.K,f=this.t%C;if(!v)return false;
  const ve=f>b-.15&&f<c+2.4;if(ve&&!this.vivo){if(f<b+1)v.currentTime=0;v.play().catch(()=>{})}else if(!ve&&this.vivo)v.pause();this.vivo=ve;
  // con el techo abierto del todo no hay nada que dibujar
  const abierto=f>b+2&&f<c-.1,ya=abierto&&this.abierto;this.abierto=abierto;return ya};
Kin.quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
