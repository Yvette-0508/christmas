import {createPost} from './post.js';
import {NOISE} from './noise.js';
export function createWorld(canvas,T){
 const R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,900),post=createPost(R,T);
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+rnd()*(b-a);
 const V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0),uT={value:0},pr={value:1},ticks=[];
 scene.add(new T.HemisphereLight(0xcfd8ff,0x33243d,1.5));
 const key=new T.DirectionalLight(0xffefd0,2.6);scene.add(key,key.target);
 const lam=(c,o={})=>new T.MeshLambertMaterial({color:c,flatShading:true,...o}),glowM=c=>new T.MeshBasicMaterial({color:c});
 const mesh=(g,m,p,parent)=>{const o=new T.Mesh(g,m);if(p)o.position.copy(p);parent&&parent.add(o);return o};
 function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const gt=tex(128,128,(g)=>{const a=g.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=20;i++){const x=i/20;a.addColorStop(x,`rgba(255,255,255,${Math.pow(1-x,2.6)})`)}g.fillStyle=a;g.fillRect(0,0,128,128)});
 function glow(c,s,o,parent,p){const x=new T.Sprite(new T.SpriteMaterial({map:gt,color:c,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));x.scale.setScalar(s);if(p)x.position.copy(p);parent.add(x);return x}
 // points with per-point colour and size
 function points(n,f,parent,square){const p=new Float32Array(n*3),c=new Float32Array(n*3),s=new Float32Array(n),k=new T.Color();
  for(let i=0;i<n;i++){const o=f(i);p.set(o.p,i*3);k.set(o.c);c.set([k.r,k.g,k.b],i*3);s[i]=o.s}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('col',new T.BufferAttribute(c,3));g.setAttribute('size',new T.BufferAttribute(s,1));
  const m=new T.ShaderMaterial({uniforms:{uT,pr},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`attribute vec3 col;attribute float size;uniform float uT,pr;varying vec3 vC;void main(){vC=col*(.72+.28*sin(uT*1.7+position.x*9.));vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(size*pr*320./-m.z,1.,26.*pr);}`,
   fragmentShader:`varying vec3 vC;void main(){${square?'':'if(length(gl_PointCoord-.5)>.5)discard;'}gl_FragColor=vec4(vC,.9);}`});
  const o=new T.Points(g,m);o.frustumCulled=false;parent.add(o);return o}
 const sph=(r)=>{const y=rr(-1,1),a=rr(0,6.283),q=Math.sqrt(1-y*y);return[r*q*Math.cos(a),r*y,r*q*Math.sin(a)]};
 points(2600,()=>({p:sph(rr(180,420)),c:['#fff','#a8b6ff','#ffd9b0','#7e8cff'][rnd()*4|0],s:rr(.3,1.3)}),scene);
 const belt=new T.Group();scene.add(belt);
 points(4200,()=>{const a=rr(0,6.283),r=78+(rnd()+rnd()-1)*18;return{p:[r*Math.cos(a),(rnd()+rnd()-1)*4,r*Math.sin(a)],c:['#d9c7ff','#a493d8','#fff','#e8b3a0'][rnd()*4|0],s:rr(.08,.4)}},belt,true);
 ticks.push(t=>belt.rotation.y=t*.006);
 function sun(r,a,b,g1,parent){const m=mesh(new T.SphereGeometry(r,48,32),new T.ShaderMaterial({uniforms:{uT,a:{value:new T.Color(a)},b:{value:new T.Color(b)}},
  vertexShader:`varying vec3 p,n;void main(){p=normalize(position);n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:NOISE+`uniform float uT;uniform vec3 a,b;varying vec3 p,n;void main(){float f=fbm(p*3.4+vec3(uT*.05));float k=smoothstep(.5,.56,f);float s=smoothstep(.62,.8,fbm(p*9.-uT*.07));vec3 c=mix(a,b,k*.75)+s*.35;gl_FragColor=vec4(c,1.);}`}),null,parent);
  glow(g1,r*5.6,1,parent);return m}
 const sunG=new T.Group();scene.add(sunG);const sunM=sun(8,'#ffc02e','#ffa08a','#ff5a14',sunG);ticks.push(t=>sunM.rotation.y=t*.04);
 // faint space clouds
 for(const[c,x,y,z,s]of[['#1420a8',-90,40,-120,150],['#5a1060',110,25,-90,130],['#0c2a90',60,-40,130,150],['#40104a',-120,-20,80,120]])glow(c,s,.3,scene,V(x,y,z));
 // stations
 const RAD=42,ang=[.3,1.55,2.8,4.05,5.3],st=ang.map((a,i)=>{const g=new T.Group();g.position.set(Math.cos(a)*RAD,[2,-3,3,-2,2][i],Math.sin(a)*RAD);scene.add(g);return g});
 function orbit(r,y,tilt){const p=[];for(let i=0;i<=160;i++){const a=i/160*6.2832;p.push(V(Math.cos(a)*r,0,Math.sin(a)*r))}
  const l=new T.Line(new T.BufferGeometry().setFromPoints(p),new T.LineBasicMaterial({color:0x8d86b8,transparent:true,opacity:.5}));l.position.y=y;l.rotation.x=tilt;scene.add(l)}
 orbit(RAD,0,.05);orbit(RAD*.62,0,-.06);orbit(RAD*1.45,0,.03);
 // surface props are instanced: parts=[geometry,material,localMatrix]
 const M=(x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,rz=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),V(sx,sy,sz));
 function dirs(n,test){const o=[];let guard=0;while(o.length<n&&guard++<4000){const d=V(...sph(1));if(!test||test(d))o.push(d)}return o}
 function scatter(parent,parts,ds,r,smin=1,smax=1){const mats=ds.map(d=>{const q=new T.Quaternion().setFromUnitVectors(UP,d).multiply(new T.Quaternion().setFromAxisAngle(UP,rr(0,6.28)));return new T.Matrix4().compose(d.clone().multiplyScalar(r),q,V(1,1,1).multiplyScalar(rr(smin,smax)))});
  for(const[g,m,l]of parts){const I=new T.InstancedMesh(g,m,ds.length);mats.forEach((x,i)=>I.setMatrixAt(i,x.clone().multiply(l)));I.frustumCulled=false;parent.add(I)}}
 const ico=new T.IcosahedronGeometry(1,1),box=new T.BoxGeometry(1,1,1),cone=new T.ConeGeometry(1,1,6),cyl=new T.CylinderGeometry(1,1,1,8),ball=new T.SphereGeometry(1,10,8);
 const cream=lam('#ffd9a0'),white=lam('#fff8f0'),dark=glowM('#15100c'),green=lam('#1f8f50'),wood=lam('#8a4a2c'),red=lam('#d3223c');
 const critter=[[ball,cream,M(0,.3,0,.27)],[ball,dark,M(-.1,.36,.23,.05)],[ball,dark,M(.1,.36,.23,.05)],[cyl,cream,M(-.14,.62,0,.025,.24,.025,0,.3)],[cyl,cream,M(.14,.62,0,.025,.24,.025,0,-.3)],[ball,white,M(-.18,.74,0,.065)],[ball,white,M(.18,.74,0,.065)]];
 const santa=[...critter.slice(0,3),[cone,red,M(0,.68,0,.22,.42,.22)],[ball,white,M(0,.9,0,.08)],[cyl,white,M(0,.5,0,.23,.07,.23)]];
 const pine=[[cyl,wood,M(0,.15,0,.08,.4,.08)],[cone,green,M(0,.6,0,.48,.75,.48)],[cone,green,M(0,1,0,.35,.65,.35)],[cone,white,M(0,1.24,0,.17,.3,.17)]];
 const house=[[box,white,M(0,.25,0,.55,.6,.55)],[new T.ConeGeometry(1,1,4),red,M(0,.75,0,.55,.45,.55)],[box,glowM('#ffd35c'),M(0,.28,.28,.16,.2,.03)]];
 const crystal=[[new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:'#5fe6ff',transparent:true,opacity:.75}),M(0,.55,0,.17,.85,.17,.15)],[new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:'#9d8cff',transparent:true,opacity:.75}),M(.25,.35,0,.12,.55,.12,0,-.35)]];
 function ground(r,cols,detail=4,rough=.05){const g=new T.IcosahedronGeometry(r,detail),p=g.attributes.position,c=[],k=new T.Color(),v=V();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*2.1+1)*Math.sin(v.y*2.7)*Math.sin(v.z*2.3+2);v.multiplyScalar(1+n*rough);p.setXYZ(i,v.x,v.y,v.z)}
  for(let i=0;i<p.count;i+=3){const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3/r;k.set(cols[Math.abs(Math.floor(y*5+Math.sin(p.getX(i))*.7+20))%cols.length]).offsetHSL(0,0,rr(-.03,.03));for(let j=0;j<3;j++)c.push(k.r,k.g,k.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}))}
 function flag(parent,r,txt,bg,fg){const g=new T.Group();parent.add(g);g.position.y=r;mesh(cyl,white,V(0,1.1,0),g).scale.set(.05,2.4,.05);mesh(ball,white,V(0,2.35,0),g).scale.setScalar(.12);
  const t=tex(256,160,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font=`bold ${txt.length>1?104:150}px Menlo,monospace`;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+6)});
  const geo=new T.PlaneGeometry(1.5,.95,10,1);geo.translate(.78,0,0);const base=geo.attributes.position.array.slice();const f=mesh(geo,new T.MeshBasicMaterial({map:t,side:T.DoubleSide}),V(.04,1.75,0),g);
  ticks.push(t=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(t*4-base[i*3]*4)*.1*base[i*3]);p.needsUpdate=true;});return g}
 const face=[];// objects that turn to the camera
 function panel(parent,w,h,p,draw){w*=1.3;h*=1.3;const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(420,Math.round(420*h/w),draw),side:T.DoubleSide,transparent:true}),p,parent);face.push(o);return o}
 const frame=(c,w,h,edge)=>{c.fillStyle='#071015';c.fillRect(0,0,w,h);c.strokeStyle=edge;c.lineWidth=6;c.strokeRect(3,3,w-6,h-6)};
 // 1 coding agent
 {const s=st[0],w=new T.Group();s.add(w);w.add(ground(3,['#48651f','#6f8a2a','#33521e','#8a7428']));
  for(const y of[-1.6,-.6,.5,1.5]){const m=mesh(new T.TorusGeometry(Math.sqrt(9.3-y*y),.09,6,60),lam(y>0?'#d8e86a':'#c79a45'),V(0,y,0),w);m.rotation.x=Math.PI/2}
  scatter(w,critter,dirs(34,d=>d.y<.72),3.02,.9,1.3);scatter(w,santa,dirs(9,d=>d.y>-.2&&d.y<.85),3.02,1.1,1.5);scatter(w,pine,dirs(12,d=>d.y>.35&&d.y<.93),2.95,.8,1.25);scatter(w,crystal,dirs(8,d=>d.y>0),2.95,.8,1.3);
  ticks.push(t=>w.rotation.y=t*.16);const f=flag(s,3,'>_','#fff6e8','#e0522b');face.push(f);
  const ring=new T.Group();ring.rotation.set(.35,0,-.3);s.add(ring);const tor=mesh(new T.TorusGeometry(4.3,.1,8,90),lam('#efe4ff',{emissive:'#6a5c80'}),null,ring);tor.rotation.x=Math.PI/2;
  for(const a of[.4,3.4]){const m=mesh(ico,lam('#cbbcae'),V(Math.cos(a)*4.3,0,Math.sin(a)*4.3),ring);m.scale.setScalar(a>1?.55:.36)}ticks.push(t=>ring.rotation.y=t*.22);
  const code=(k)=>(c,W,H)=>{frame(c,W,H,'#c8f250');c.font='26px Menlo,monospace';['$ pi','> read paper','> run backtest','✓ tracked','> commit'].slice(k?1:0).forEach((l,i)=>{c.fillStyle=l[0]==='✓'?'#c8f250':i?'#d7e2e8':'#7fdcff';c.fillText(l,26,52+i*42)})};
  const a=panel(s,2.3,1.4,V(-2.8,3.1,1),code(0)),b=panel(s,1.9,1.15,V(2.9,-2.8,2),code(1));ticks.push(t=>{a.position.y=3.1+Math.sin(t)*.15;b.position.y=-2.8+Math.cos(t*.9)*.15})}
 // 2 monitor & eval
 {const s=st[1];sun(2.1,'#2453ff','#6f8cff','#1530ff',s);
  const n=2600,p=new Float32Array(n*3),h=new Float32Array(n);for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.399963,q=Math.sqrt(1-y*y);p.set([q*Math.cos(a)*3,y*3,q*Math.sin(a)*3],i*3);h[i]=rnd()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('h',new T.BufferAttribute(h,1));
  const o=new T.Points(g,new T.ShaderMaterial({uniforms:{uT,pr},transparent:true,depthWrite:false,vertexShader:`attribute float h;uniform float uT,pr;varying vec3 c;void main(){float y=position.y/3.;float w=mod(uT*.35,2.6)-1.3;float k=exp(-pow((y-w)*9.,2.));vec3 q=position*(1.+k*.09+.02*sin(uT*2.+h*20.));c=h>.94?vec3(1.,.22,.3):h>.5?vec3(.55,.68,1.):vec3(.95,.78,.7);c=mix(c*.8,vec3(.62,1.,.2)*1.7,k);vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=pr*(1.+k*.8)*36./-m.z;}`,fragmentShader:`varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}`}));s.add(o);ticks.push(t=>o.rotation.y=t*.1);
  const scan=mesh(new T.TorusGeometry(1,.012,6,90),glowM('#c8f250'),null,s);scan.rotation.x=Math.PI/2;ticks.push(t=>{const y=((t*.35)%2.6-1.3);scan.position.y=y*3;const q=Math.sqrt(Math.max(.0001,1-y*y))*3.35;scan.scale.set(q,q,1);scan.visible=Math.abs(y)<1});
  const sats=new T.Group();s.add(sats);for(let i=0;i<4;i++){const a=i*1.57,g=new T.Group();g.position.set(Math.cos(a)*4.2,Math.sin(a*2+.6)*1.1,Math.sin(a)*4.2);mesh(box,white,null,g).scale.set(.35,.35,.5);for(const x of[-.62,.62])mesh(box,lam('#3558d8',{emissive:'#142a80'}),V(x,0,0),g).scale.set(.75,.04,.4);mesh(cone,lam('#ffb84a'),V(0,.3,0),g).scale.set(.2,.25,.2);g.lookAt(0,0,0);sats.add(g)}ticks.push(t=>sats.rotation.y=-t*.25);
  panel(s,2.5,1.45,V(-2.5,3.7,1),(c,W,H)=>{frame(c,W,H,'#7f9bff');c.font='24px Menlo,monospace';[['trace',0,300,'#7f9bff'],['model',30,170,'#ffb84a'],['tool',200,80,'#ff6f91'],['eval',285,60,'#c8f250']].forEach(([l,x,w,k],i)=>{const y=26+i*52;c.fillStyle='#d7e2e8';c.fillText(l,20,y+24);c.fillStyle=k;c.fillRect(105+x*.92,y+4,w*.92,24)})});
  panel(s,1.9,1.2,V(2.7,-3.4,1.5),(c,W,H)=>{frame(c,W,H,'#c8f250');c.font='30px Menlo,monospace';['✓ latency','✓ tokens','✓ cost','✓ evals'].forEach((l,i)=>{c.fillStyle='#c8f250';c.fillText(l[0],30,58+i*54);c.fillStyle='#e8eef0';c.fillText(l.slice(1),62,58+i*54)})})}
 // 3 newsletter
 {const s=st[2],w=new T.Group();s.add(w);w.add(ground(2.8,['#ffb27c','#ff8f8f','#ffc861','#f7a0a8'],3,.09));glow('#ff5a2a',10,.4,s);
  scatter(w,house,dirs(15,d=>d.y>-.7&&d.y<.9),2.75,.9,1.4);scatter(w,pine,dirs(16),2.75,.7,1.1);scatter(w,santa,dirs(18),2.85,.9,1.3);ticks.push(t=>w.rotation.y=-t*.15);face.push(flag(s,2.8,'✉','#fff6e8','#c81f3d'));
  const bt=tex(2048,96,(c,W,H)=>{c.fillStyle='#fff4dc';c.fillRect(0,0,W,H);c.fillStyle='#231a18';c.font='bold 52px "PingFang SC",sans-serif';c.textBaseline='middle';c.fillText('MARKET BRIEF  ·  每日市场简报  ·  公告  ·  行情  ·  新闻  ·  SOURCED  ·',20,H/2+2);c.fillStyle='#d3223c';c.fillRect(0,0,W,6);c.fillRect(0,H-6,W,6)});bt.wrapS=T.RepeatWrapping;bt.repeat.x=1;
  const band=mesh(new T.CylinderGeometry(4.1,4.1,.72,90,1,true),new T.MeshBasicMaterial({map:bt,side:T.DoubleSide}),null,s);band.rotation.set(.24,0,-.2);ticks.push(t=>bt.offset.x=t*.025);
  const et=tex(256,170,(c,W,H)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,W,H);c.strokeStyle='#c9a98a';c.lineWidth=7;c.strokeRect(3,3,W-6,H-6);c.beginPath();c.moveTo(0,0);c.lineTo(W/2,H*.58);c.lineTo(W,0);c.stroke();c.fillStyle='#d3223c';c.beginPath();c.arc(W/2,H*.56,20,0,7);c.fill()});
  const em=new T.MeshBasicMaterial({map:et,side:T.DoubleSide}),env=[];for(let i=0;i<16;i++){const m=mesh(new T.PlaneGeometry(.78,.52),em,null,s);env.push([m,rr(0,6.28),rr(3.5,5),rr(-2.9,3.2),rr(.12,.3)])}
  ticks.push(t=>env.forEach(([m,a,r,y,v])=>{const q=a+t*v;m.position.set(Math.cos(q)*r,y+Math.sin(t+a)*.25,Math.sin(q)*r);m.rotation.set(Math.sin(t+a)*.3,-q+1.57,Math.cos(t*.8+a)*.3)}))}
 // 4 data wormhole
 {const s=st[3],g=new T.BufferGeometry(),n=9000,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([rnd(),rnd()*6.2832,rnd()],i*3);g.setAttribute('position',new T.BufferAttribute(a,3));
  const o=new T.Points(g,new T.ShaderMaterial({uniforms:{uT,pr},transparent:true,depthWrite:false,vertexShader:`uniform float uT,pr;varying vec3 c;varying float al;void main(){float u=fract(position.x+uT*.035*(.7+position.z*.6))*2.-1.;float r=.5+3.7*pow(abs(u),1.7);float a=position.y+uT*.12+(1.-abs(u))*1.8;float hh=sign(u)*3.1*pow(abs(u),.62);vec3 q=vec3(cos(a)*r,hh*(1.-.12*abs(u)),sin(a)*r);q+=(position.z-.5)*.12;float k=floor(position.z*5.);c=k<1.?vec3(.45,.85,1.):k<2.?vec3(1.,.72,.5):k<3.?vec3(.8,.7,1.):vec3(1.,.93,.82);c=mix(vec3(.4,.7,1.),c,smoothstep(.05,.45,abs(u)));al=1.-smoothstep(.8,1.,abs(u));vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=pr*(20.+position.z*26.)/-m.z;}`,fragmentShader:`varying vec3 c;varying float al;void main(){vec2 p=abs(gl_PointCoord-.5);if(p.y>.33)discard;gl_FragColor=vec4(c*.62,al*.8);}`}));o.frustumCulled=false;o.rotation.set(.3,0,.5);s.add(o);glow('#6fb6ff',4,.7,s);
  [['行情','#7fdcff'],['公告','#ffb84a'],['新闻','#ff8fa8'],['论文','#c8f250']].forEach(([l,k],i)=>{const m=panel(s,1.35,.75,V(0,0,0),(c,W,H)=>{frame(c,W,H,k);c.fillStyle=k;c.font='bold 108px "PingFang SC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(l,W/2,H/2)});
   ticks.push(t=>{const a=i*1.57+t*.2;m.position.set(Math.cos(a)*3.6,(i%2?1:-1)*2.5+Math.sin(t+i)*.2,Math.sin(a)*3.6)})})}
 // 5 strategy nebula
 {const s=st[4],neb=mesh(new T.PlaneGeometry(13,13),new T.ShaderMaterial({uniforms:{uT},transparent:true,depthWrite:false,vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:NOISE+`uniform float uT;varying vec2 u;void main(){vec3 p=vec3(u*1.9,uT*.035);float w=fbm(p+3.);float f=fbm(p*1.35+w*2.6);float g=fbm(p*2.8-w*1.7+8.);float r=length(u)+(w-.5)*.75;float a=smoothstep(.84,.32,r);vec3 c=mix(vec3(.02,.03,.4),vec3(.62,.05,.55),smoothstep(.85,.55,r));c=mix(c,vec3(1.,.45,.16),smoothstep(.66,.42,r+(u.y*.25)));c=mix(c,vec3(.42,.9,.95),smoothstep(.42,.6,f)*smoothstep(.62,.3,r));c=mix(c,vec3(.95,.93,1.),smoothstep(.55,.72,g)*.7);c*=1.12-.6*smoothstep(.54,.68,fbm(p*1.7-5.))*smoothstep(.6,.2,r);gl_FragColor=vec4(c*a,a*.92);}`}),null,s);neb.renderOrder=-1;face.push(neb);
  const sp=tex(256,256,(c)=>{c.translate(128,128);for(let i=0;i<8;i++){c.rotate(Math.PI/4);const L=i%2?70:126,g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,-3);c.lineTo(L,0);c.lineTo(0,3);c.fill()}});
  const star=new T.Sprite(new T.SpriteMaterial({map:sp,blending:T.AdditiveBlending,depthWrite:false}));s.add(star);glow('#bfe9ff',3,.9,s);ticks.push(t=>{star.scale.setScalar(4.6+Math.sin(t*2)*.4);star.material.rotation=t*.05});
  const ring=new T.Group();ring.rotation.set(.38,0,.22);s.add(ring);const n=44,up=[],dn=[];let y=0;for(let i=0;i<n;i++){const d=rr(-.45,.45);(d>0?up:dn).push([i/n*6.2832,y+d/2,Math.abs(d)+.12]);y=(y+d)*.86}
  for(const[l,c]of[[up,'#ff5468'],[dn,'#4fe0a0']]){const b=new T.InstancedMesh(box,glowM(c),l.length),k=new T.InstancedMesh(box,glowM(c),l.length);l.forEach(([a,y,h],i)=>{const q=new T.Quaternion().setFromAxisAngle(UP,-a),p=V(Math.cos(a)*3.7,y,Math.sin(a)*3.7);b.setMatrixAt(i,new T.Matrix4().compose(p,q,V(.26,h,.26)));k.setMatrixAt(i,new T.Matrix4().compose(p,q,V(.05,h+.5,.05)))});b.frustumCulled=k.frustumCulled=false;ring.add(b,k)}
  ticks.push(t=>ring.rotation.y=t*.16)}
 // 6 tree
 const tree=new T.Group();tree.position.set(0,64,0);scene.add(tree);let form=0,formTo=0;const formU={value:0},solid=new T.Group();tree.add(solid);
 {const hill=ground(5,['#a9b4d8','#98a5cf','#b8c1e0'],4,.02);hill.position.y=-8.1;tree.add(hill);const village=new T.Group();village.position.y=-8.1;tree.add(village);
  scatter(village,santa,dirs(20,d=>d.y>.45&&d.y<.93),5,1,1.5);scatter(village,pine,dirs(14,d=>d.y>.2&&d.y<.82),4.95,.8,1.2);scatter(village,house,dirs(7,d=>d.y>.35&&d.y<.82),4.95,.9,1.2);
  mesh(cyl,wood,V(0,-2.9,0),solid).scale.set(.42,1.1,.42);
  const tiers=[[2.75,2.3,-1.7],[2.25,2.1,-.55],[1.72,1.9,.55],[1.18,1.6,1.6],[.68,1.2,2.5]];
  tiers.forEach(([r,h,y],i)=>{const g=new T.ConeGeometry(r,h,11,1),m=mesh(g,lam(i%2?'#17824a':'#116b3c',{emissive:'#04200f'}),V(0,y,0),solid);m.rotation.y=i*.4;const c=mesh(new T.ConeGeometry(r*.42,h*.42,11,1),white,V(0,y+h*.3,0),solid);c.rotation.y=i*.4});
  const sh=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.26:.62;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const sg=new T.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false});sg.translate(0,0,-.08);const star=mesh(sg,glowM('#ffd84a'),V(0,3.55,0),solid);glow('#ffb020',4.6,.8,solid,V(0,3.55,0));ticks.push(t=>star.rotation.y=-t*.22+Math.sin(t*1.1)*.55);
  // five ornaments, one per product world
  const cs=['#c8f250','#4a74ff','#ff8a6a','#8fe4ff','#e05cff'];const orn=[];for(let i=0;i<25;i++){const f=(i+.5)/25,a=i*2.4,r=2.62*(1-f)+.3,y=-2.45+f*5.1;const m=mesh(ball,lam(cs[i%5],{emissive:cs[i%5],emissiveIntensity:.55,flatShading:false}),V(Math.cos(a)*r,y,Math.sin(a)*r),solid);m.scale.setScalar(.2-.07*f);if(i%2)glow(cs[i%5],.9,.45,solid,m.position)}
  const gc=['#d3223c','#3d63ff','#ffb84a','#8a4bd8','#1f9a58'];for(let i=0;i<7;i++){const a=i*.9+.2,s=rr(.5,.85),g=new T.Group();g.position.set(Math.cos(a)*2.1,-3.3+s/2-.12,Math.sin(a)*2.1);g.rotation.y=rr(0,3);mesh(box,lam(gc[i%5]),null,g).scale.setScalar(s);mesh(box,white,null,g).scale.set(s*1.03,s*1.03,s*.18);mesh(box,white,null,g).scale.set(s*.18,s*1.03,s*1.03);solid.add(g)}
  ticks.push(t=>{solid.rotation.y=t*.22});
  // garland particles: a galaxy that winds itself into a tree
  const n=5200,a=new Float32Array(n*3),b=new Float32Array(n*3),c=new Float32Array(n*3),k=new T.Color();for(let i=0;i<n;i++){const f=Math.pow(rnd(),1.25),on=rnd()<.72,an=on?f*6.2832*6.5+rr(-.05,.05):rr(0,6.28),r=(2.95*(1-f)+.12)*(on?1.03:rr(.9,1.25));a.set([Math.cos(an)*r,-2.75+f*6.1,Math.sin(an)*r],i*3);const R=rr(4,16),A=rr(0,6.28)+R*.5;b.set([Math.cos(A)*R,rr(-1,1)*1.4,Math.sin(A)*R],i*3);k.set(on?['#ffe08a','#fff3c8','#ffc14a'][i%3]:cs[i%5]);c.set([k.r,k.g,k.b],i*3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('from',new T.BufferAttribute(b,3));g.setAttribute('col',new T.BufferAttribute(c,3));
  const o=new T.Points(g,new T.ShaderMaterial({uniforms:{uT,pr,f:formU},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec3 from,col;uniform float uT,pr,f;varying vec3 c;void main(){float d=fract(position.x*13.7+position.z*7.3);float k=smoothstep(d*.45,d*.45+.55,f);vec3 q=mix(from,position,k);float a=(1.-k)*5.+uT*.22;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;c=col*(.6+.7*pow(.5+.5*sin(uT*3.+d*40.),3.));vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=pr*(26.+d*38.)/-m.z;}`,fragmentShader:`varying vec3 c;void main(){float l=length(gl_PointCoord-.5);if(l>.5)discard;gl_FragColor=vec4(c,1.-l*1.4);}`}));o.frustumCulled=false;tree.add(o);
  const sn=new T.BufferGeometry(),sp=new Float32Array(1100*3);for(let i=0;i<sp.length;i+=3)sp.set([rr(-13,13),rnd()*24,rr(-13,13)],i);sn.setAttribute('position',new T.BufferAttribute(sp,3));
  const S=new T.Points(sn,new T.ShaderMaterial({uniforms:{uT,pr},transparent:true,depthWrite:false,vertexShader:`uniform float uT,pr;void main(){vec3 q=position;q.y=mod(q.y-uT*(.7+fract(q.x*3.)*.7),24.)-11.;q.x+=sin(uT*.6+position.z*3.)*.5;vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(pr*(40.+fract(q.z*7.)*60.)/-m.z,14.*pr);}`,fragmentShader:`void main(){float l=length(gl_PointCoord-.5);if(l>.5)discard;gl_FragColor=vec4(.95,.97,1.,.8);}`}));S.frustumCulled=false;tree.add(S)}
 // camera
 const eye=V(),look=V(),fromE=V(),fromL=V(),toE=V(),toL=V();let k=1,dur=2.2,idx=0,W=1,H=1,big=1;
 const slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function fit(r){const t=Math.tan(cam.fov*Math.PI/360);return Math.max(r*1.12/(t*cam.aspect),r*1.62/t)}
 function target(i,e,l){if(i===0){l.set(0,0,0);e.set(.35,cam.aspect<1?.95:.5,1).normalize().multiplyScalar(cam.aspect<1?fit(45):fit(34))}
  else if(i===6){l.copy(tree.position).add(V(0,-.5,0));e.copy(l).add(V(0,.13,1).normalize().multiplyScalar(fit(4.1)))}
  else{const p=st[i-1].position;l.copy(p);const rad=V(p.x,0,p.z).normalize(),tan=V(-rad.z,0,rad.x);e.copy(p).add(rad.multiplyScalar(.86).addScaledVector(tan,.42).add(V(0,.24,0)).normalize().multiplyScalar(fit(4.5)))}}
 function resize(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,W<800?2:1.5);R.setPixelRatio(d);R.setSize(W,H,false);cam.aspect=W/H;pr.value=d*H/800;
  if(W/H<1)cam.setViewOffset(W,H,0,H*.13,W,H);else cam.setViewOffset(W,H,-W*.16,0,W,H);cam.updateProjectionMatrix();post.size(Math.round(W*d),Math.round(H*d));target(idx,toE,toL);if(k>=1){eye.copy(toE);look.copy(toL)}}
 addEventListener('resize',resize);
 function go(i,now){idx=i;fromE.copy(eye);fromL.copy(look);target(i,toE,toL);k=now?1:0;dur=slow?.01:i===6?3:2.2;if(now){eye.copy(toE);look.copy(toL)}formTo=i===6?1:0;if(i!==6||!now)form=0;if(now&&i===6)form=1}
 let last=0,time=0,manual=false;
 function step(dt){time+=dt;uT.value=time;if(k<1){k=Math.min(1,k+dt/dur);const e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;eye.lerpVectors(fromE,toE,e);const mid=Math.sin(e*Math.PI);eye.y+=mid*7;const flat=Math.hypot(eye.x,eye.z);if(flat<34&&idx>0&&idx<6){const q=1+mid*(34/Math.max(flat,1)-1);eye.x*=q;eye.z*=q}look.lerpVectors(fromL,toL,e);if(idx>0&&idx<6&&fromL.lengthSq()>1&&fromL.y<30){look.multiplyScalar(1-mid*.85);eye.multiplyScalar(1+mid*.5)}}
  if(formTo&&k>.45)form=Math.min(1,form+dt/3.2);formU.value=form;const s=Math.max(.001,1-Math.pow(1-Math.max(0,(form-.35)/.65),3));solid.scale.setScalar(s);
  big+=((idx===0?2.3:1)-big)*(k>=1&&time<.1?1:Math.min(1,dt*3.5));st.forEach(g=>g.scale.setScalar(big));
  cam.position.copy(eye);cam.position.x+=Math.sin(time*.3)*.35;cam.position.y+=Math.cos(time*.23)*.25;cam.lookAt(look);
  key.position.copy(cam.position).add(V(-12,16,0));key.target.position.copy(look);ticks.forEach(f=>f(time));face.forEach(o=>o.quaternion.copy(cam.quaternion));post.render(scene,cam,time)}
 function loop(n){requestAnimationFrame(loop);if(manual)return;const dt=Math.min(.05,(n-last)/1000||0);last=n;step(dt)}
 resize();requestAnimationFrame(loop);
 return{go,step,setManual:v=>manual=v}}
