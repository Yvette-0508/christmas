// scene -> quarter-res bloom -> CRT composite
export function createPost(R,T){
 const o={type:T.HalfFloatType},main=new T.WebGLRenderTarget(1,1,{...o,samples:2}),a=new T.WebGLRenderTarget(1,1,{...o,depthBuffer:false}),b=a.clone();
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2)),s=new T.Scene();s.add(q);q.frustumCulled=false;
 const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(uniforms,fs)=>new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false});
 const blur=mk({t:{value:null},d:{value:new T.Vector2()},th:{value:0}},`uniform sampler2D t;uniform vec2 d;uniform float th;varying vec2 u;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float k=exp(-float(i*i)/18.);vec3 s=min(texture2D(t,u+d*float(i)).rgb,vec3(3.));c+=max(s-th,0.)*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`);
 const fin=mk({t:{value:null},b:{value:null},r:{value:new T.Vector2()},time:{value:0}},`uniform sampler2D t,b;uniform vec2 r;uniform float time;varying vec2 u;void main(){vec2 e=u-.5;vec2 o=e*.0032+vec2(1.1/r.x,0.);vec3 c=vec3(texture2D(t,u+o).r,texture2D(t,u).g,texture2D(t,u-o).b);vec3 g=vec3(texture2D(b,u+o*4.).r,texture2D(b,u).g,texture2D(b,u-o*4.).b);c+=g*.85;float x=mod(gl_FragCoord.x,3.);c*=.93+.14*vec3(step(x,1.),step(1.,x)*step(x,2.),step(2.,x));c*=1.-dot(e,e)*.55;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23))+time)*43758.5)-.5)*.008;gl_FragColor=vec4(max(c,0.),1.);
 #include <colorspace_fragment>
 }`);
 let w=1,h=1;const pass=(m,t)=>{q.material=m;R.setRenderTarget(t);R.render(s,cam)};
 return{size(W,H){w=W;h=H;main.setSize(W,H);a.setSize(W>>2,H>>2);b.setSize(W>>2,H>>2)},
 render(sc,c,t){R.setRenderTarget(main);R.render(sc,c);const B=blur.uniforms;B.t.value=main.texture;B.th.value=.55;B.d.value.set(6/w,0);pass(blur,a);B.t.value=a.texture;B.th.value=0;B.d.value.set(0,6/h);pass(blur,b);const F=fin.uniforms;F.t.value=main.texture;F.b.value=b.texture;F.r.value.set(w,h);F.time.value=t%10;pass(fin,null)}}}
