'use strict';
// Mundo: terreno, céu, cidade, vegetação e colisão.
const CONFIG={
  seed:7, world:680, seg:272, water:2, dayLength:600,
  player:{walk:5.5,run:10,hp:100,hpLvl:20,atk:10,atkLvl:3,parry:.18,dodge:.5,iframes:.36},
  enemy:{hp:42,hpLvl:16,dmg:9,dmgLvl:4,sight:19,leash:42,respawn:75,stun:2},
  xpBase:60,xpPow:1.35
};
const V3=THREE.Vector3,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const damp=(k,dt)=>1-Math.exp(-k*dt),angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
let rs=CONFIG.seed;const rnd=()=>{rs=(rs+0x6D2B79F5)|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+CONFIG.seed*1013;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vnoise=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=sstep(0,1,x-X),v=sstep(0,1,y-Y);return lerp(lerp(hash(X,Y),hash(X+1,Y),u),lerp(hash(X,Y+1),hash(X+1,Y+1),u),v)};
const fbm=(x,y)=>vnoise(x,y)*.55+vnoise(x*2.1+9,y*2.1)*.3+vnoise(x*4.3,y*4.3+5)*.15;

const PLACES={
  city:{x:0,z:140,r:48,name:'Cidade de Alvor'},
  lake:{x:-165,z:35,r:46,name:'Lago Espelho'},
  ruins:{x:165,z:25,r:30,name:'Ruínas de Orm'},
  forest:{x:-120,z:-125,r:16,name:'Floresta Velada'},
  tower:{x:0,z:-205,r:46,name:'Portão da Torre'}
};
const PATHS=[[[0,95],[8,40],[-12,-40],[0,-150]],[[48,140],[100,110],[140,60],[165,30]],[[-48,140],[-90,115],[-125,80]],[[-12,-40],[-60,-80],[-112,-120]]];
function pathDist(x,z){let m=1e9;for(const p of PATHS)for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[c,d]=p[i],dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);m=Math.min(m,Math.hypot(x-a-dx*t,z-b-dz*t))}return m+vnoise(x*.12,z*.12)*2-1}
function rawH(x,z){
  let h=4+fbm(x*.011+3,z*.011+8)*19;const P=PLACES,fl=(p,y,k)=>{const w=1-sstep(p.r,p.r*k,Math.hypot(x-p.x,z-p.z));h=lerp(h,y,w)};
  h=lerp(h,Math.min(h,10),1-sstep(3,14,pathDist(x,z)));
  fl(P.city,9,1.7);fl(P.ruins,11,2);fl(P.forest,10,2.4);fl(P.tower,12,1.7);
  const d=Math.hypot(x-P.lake.x,z-P.lake.z);h=lerp(h,-3,1-sstep(P.lake.r*.75,P.lake.r*1.35,d));h=Math.max(h,4.2-d*d*.035);
  const r=Math.hypot(x,z);if(r>272)h+=Math.pow(r-272,1.25)*(.7+vnoise(x*.05,z*.05)*1.1);
  return h}
const N=CONFIG.seg,W=CONFIG.world,CELL=W/N,H=new Float32Array((N+1)*(N+1));
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)H[j*(N+1)+i]=rawH(i*CELL-W/2,j*CELL-W/2);
const AR={x:2000,z:0,y:300,r:22};
let WG=new THREE.Group();const CUR0={ground:(x,z)=>gridY(H,x,z),group:WG,water:CONFIG.water,wall:1};let CUR=CUR0;
const groundY=(x,z)=>x>1000?AR.y:CUR.ground(x,z);
function gridY(H,x,z){const fx=clamp((x+W/2)/CELL,0,N-.001),fz=clamp((z+W/2)/CELL,0,N-.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*(N+1)+i,a=H[k],d=H[k+1],b=H[k+N+1],c=H[k+N+2];
  return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v)}
const slope=(x,z)=>Math.hypot(groundY(x+1,z)-groundY(x-1,z),groundY(x,z+1)-groundY(x,z-1))/2;

// ---- materiais e junção de geometria
const ramp=new THREE.DataTexture(new Uint8Array([95,165,225,255]),4,1,THREE.RedFormat);ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.needsUpdate=true;
const toonV=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp});
const col=c=>new THREE.Color(c);
function merge(parts){let n=0;const gs=parts.map(([g,c,p=[0,0,0],r=[0,0,0],s=[1,1,1]])=>{g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(new THREE.Matrix4().compose(new V3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),new V3(...s)));n+=g.attributes.position.count;return[g,typeof c==='function'?c:col(c)]});
  const P=new Float32Array(n*3),Q=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
  for(const[g,c]of gs){P.set(g.attributes.position.array,o*3);Q.set(g.attributes.normal.array,o*3);const gp=g.attributes.position,tc=new THREE.Color();for(let i=0;i<gp.count;i++)(typeof c==='function'?c(gp.getX(i),gp.getY(i),gp.getZ(i),tc):c).toArray(C,(o+i)*3);o+=g.attributes.position.count}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(Q,3));r.setAttribute('color',new THREE.BufferAttribute(C,3));return r}
const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),cyl=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),cone=(r,h,n=8)=>new THREE.ConeGeometry(r,h,n),ico=(r,d=0)=>new THREE.IcosahedronGeometry(r,d);

const scene=new THREE.Scene();scene.add(WG);scene.fog=new THREE.Fog(0xffffff,70,390);
let colliders=new Map(),bigs=[],ARC=new Map();const colAt=(x,z)=>(x>1000?ARC:colliders).get(Math.floor(x/10)*1000+Math.floor(z/10))||[];
function addCol(x,z,r,h=6){const c={x,z,r,top:groundY(x,z)+h};if(r>1.6)bigs.push(c);for(let i=Math.floor((x-r-1)/10);i<=Math.floor((x+r+1)/10);i++)for(let j=Math.floor((z-r-1)/10);j<=Math.floor((z+r+1)/10);j++){const k=i*1000+j;colliders.has(k)||colliders.set(k,[]);colliders.get(k).push(c)}}
const GATE=.115,WALLR=48;
const inGate=(dx,dz)=>{const a=Math.abs(Math.atan2(dx,-dz));return a<GATE||Math.abs(a-Math.PI/2)<GATE};
function collide(p,rad){
  for(const c of colAt(p.x,p.z)){if(p.y>c.top)continue;const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz)||.01,m=c.r+rad;if(d<m){p.x+=dx/d*(m-d);p.z+=dz/d*(m-d)}}
  if(p.x>2500)return;if(p.x>1000){const dx=p.x-AR.x,dz=p.z-AR.z,d=Math.hypot(dx,dz);if(d>AR.r){p.x=AR.x+dx/d*AR.r;p.z=AR.z+dz/d*AR.r}return}
  const C=PLACES.city,dx=p.x-C.x,dz=p.z-C.z,d=Math.hypot(dx,dz);if(CUR.wall&&Math.abs(d-WALLR)<1.2+rad&&!inGate(dx,dz)){const t=d<WALLR?WALLR-1.2-rad:WALLR+1.2+rad;p.x=C.x+dx/d*t;p.z=C.z+dz/d*t}
  const r=Math.hypot(p.x,p.z);if(r>282){p.x*=282/r;p.z*=282/r}}

// ---- terreno
{const g=new THREE.PlaneGeometry(W,W,N,N);g.rotateX(-Math.PI/2);const p=g.attributes.position,C=new Float32Array(p.count*3),c=new THREE.Color();
 const gA=col('#6fae4e'),gB=col('#a9c95a'),gF=col('#3f7d4b'),rock=col('#8d8f94'),sand=col('#dcc58c'),dirt=col('#c9a873'),pave=col('#c9c3b6'),snow=col('#eef4f7');
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=H[i];p.setY(i,h);c.copy(gA).lerp(gB,vnoise(x*.03,z*.03));
  c.lerp(gF,1-sstep(50,105,Math.hypot(x+120,z+125)));c.lerp(sand,1-sstep(2.4,4.2,h));c.lerp(dirt,1-sstep(1.5,4,pathDist(x,z)));
  const s=Math.abs(rawH(x+2,z)-rawH(x-2,z))+Math.abs(rawH(x,z+2)-rawH(x,z-2));c.lerp(rock,sstep(3.2,5.5,s));c.lerp(snow,sstep(44,56,h));
  if(Math.hypot(x,z-140)<49||Math.hypot(x,z+205)<44||Math.hypot(x-165,z-25)<24)c.lerp(pave,.85);c.toArray(C,i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();const m=new THREE.Mesh(g,toonV);m.receiveShadow=true;WG.add(m)}

// ---- céu, sol e água
const U={time:{value:0},p:{value:new V3},top:{value:new THREE.Color},hor:{value:new THREE.Color},sun:{value:new V3},night:{value:0},cloud:{value:new THREE.Color},aur:{value:0},neb:{value:0}};
const COS=`float ch(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1,0)),f.x),mix(ch(i+vec2(0,1)),ch(i+1.),f.x),f.y);}float cf(vec2 p){return cn(p)*.5+cn(p*2.1)*.27+cn(p*4.2)*.15+cn(p*8.7)*.08;}
 vec3 cosmos(vec3 v,float t){float y=max(v.y,0.);vec2 q=v.xz/(y+.42);float a=cf(q*1.5+vec2(3.,t*.004)),b=cf(q*2.3+a*2.2+7.),d=cf(q*1.1-a*1.6+15.);vec3 c=mix(vec3(.045,.04,.17),vec3(.012,.014,.07),pow(y,.5));c+=vec3(.62,.18,.72)*pow(smoothstep(.42,.85,a),1.6)*.85;c+=vec3(.08,.42,.85)*pow(smoothstep(.4,.82,b),1.7)*.8;c+=vec3(1.,.5,.32)*pow(smoothstep(.55,.9,d*b*1.9),2.)*.55;c+=vec3(.9,.55,.75)*exp(-y*7.)*.5;
 for(int k=0;k<2;k++){vec2 g=v.xz/(y+.16)*(k==0?13.:26.);vec2 id=floor(g),f=fract(g)-.5;float r=ch(id+float(k)*17.);float s=step(k==0?.955:.93,r)*smoothstep(k==0?.2:.26,.0,length(f+(ch(id+3.)-.5)*.5));c+=mix(vec3(1.,.86,.7),vec3(.72,.85,1.),ch(id+9.))*s*(.65+.35*sin(t*2.+r*90.))*smoothstep(.0,.16,y);}return c;}`;
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:U,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 top,hor,sun,cloud;uniform float time,night,aur,neb;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float fb(vec2 p){return n(p)*.5+n(p*2.1)*.28+n(p*4.3)*.15+n(p*9.)*.07;}
 ${COS}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.55));
  float s=dot(v,sun);c+=vec3(1.,.75,.45)*pow(max(s,0.),14.)*.35*(1.-night);c=mix(c,vec3(1.,.96,.82),smoothstep(.9986,.999,s));
  float m=dot(v,-sun);c=mix(c,vec3(.93,.96,1.),smoothstep(.9988,.9991,m)*night);
  vec2 g=v.xz/(y+.12)*14.;float st=step(.985,h(floor(g*2.)))*smoothstep(.42,.1,length(fract(g*2.)-.5));c+=st*night*smoothstep(.05,.3,y);
  if(aur>0.){vec2 ap=v.xz/(y+.25);float w=fb(vec2(ap.x*.9+time*.02,ap.y*.35))*2.4;float r=abs(fract(ap.y*.55+w*.55+ap.x*.12)-.5)*2.;float g2=pow(1.-r,5.)*(.55+.45*n(vec2(ap.x*7.+time*.3,ap.y*.6)));c+=mix(vec3(.05,.95,.6),vec3(.55,.25,1.),clamp(w-.7+y*.4,0.,1.))*g2*aur*.75*smoothstep(.06,.3,y);}
  vec2 q=v.xz/(y+.16)*1.25+time*.006;float f=fb(q);float a=smoothstep(.52,.56,f),b=smoothstep(.6,.64,f);
  c=mix(c,mix(cloud*.82+hor*.12,cloud,b),a*.88*smoothstep(.02,.2,y));if(neb>0.)c=mix(c,cosmos(normalize(vec3(v.x,abs(v.y),v.z)),time),neb);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`}));sky.renderOrder=-2;sky.frustumCulled=false;scene.add(sky);
const sunL=new THREE.DirectionalLight(0xffffff,2.6),hemi=new THREE.HemisphereLight(0xffffff,0x88aa77,1.4);
sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);Object.assign(sunL.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:260});sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.06;
scene.add(sunL,sunL.target,hemi);
const water=new THREE.Mesh(new THREE.CircleGeometry(80,48),new THREE.ShaderMaterial({transparent:true,uniforms:U,
 vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:`varying vec3 w;uniform vec3 top,hor;uniform float time;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){float a=n(w.xz*.35+time*.25),b=n(w.xz*.42-time*.2+7.);float l=1.-abs(a-b)*2.;vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(v.y,0.),2.5);
  vec3 c=mix(top*.75+vec3(0.,.06,.07),hor,f*.85);c+=smoothstep(.95,.98,l)*.28*(hor+.15);gl_FragColor=vec4(c,.82+f*.15);
  #include <colorspace_fragment>
 }`}));water.rotation.x=-Math.PI/2;water.position.set(PLACES.lake.x,CONFIG.water,PLACES.lake.z);WG.add(water);
const PAL={top:['#1b6fb5','#35508f','#0a1230'],hor:['#bfe6ee','#ffb27d','#24345c'],cloud:['#ffffff','#ffd9c2','#3a4a78'],sun:['#fff3da','#ffb070','#8fb0ff']};
for(const k in PAL)PAL[k]=PAL[k].map(col);CUR.pal=PAL;
function setSky(t,focus){const a=t*TAU,e=Math.sin(a),n=1-sstep(-.18,.04,e),d=sstep(.06,.42,e);
  U.sun.value.set(Math.cos(a)*.85,e,-.42).normalize();U.night.value=n;const mix=(k,o)=>o.copy(CUR.pal[k][1]).lerp(CUR.pal[k][0],d).lerp(CUR.pal[k][2],n);
  mix('top',U.top.value);mix('hor',U.hor.value);mix('cloud',U.cloud.value);scene.fog.color.copy(U.hor.value);mix('sun',sunL.color);
  const s=e>-.07?1:-1;sunL.intensity=(s>0?2.7*sstep(-.07,.16,e):1.1*(CUR.moon||1)*sstep(.07,.25,-e));hemi.intensity=lerp(1.7,.95,n)*(CUR.hemi||1);hemi.color.copy(U.hor.value).lerp(col('#ffffff'),.45);
  const v=U.sun.value.clone().multiplyScalar(s);v.y=Math.max(v.y,.22);sunL.target.position.copy(focus);sunL.position.copy(focus).addScaledVector(v.normalize(),120);
  towerMat.color.copy(col('#ffffff')).lerp(U.hor.value,.18);towerMat.emissive.copy(U.hor.value).multiplyScalar(.22)}

// ---- torre
const towerMat=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp,fog:false});
const glowMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});
const T=PLACES.tower,rings=[];let seal,towerG;
{const y=groundY(T.x,T.z),p=[];let h=0,r=29;
 for(let i=0;i<9;i++){const k=52-i*2;p.push([cyl(r*.93,r,k,24),i%2?'#c3ccd6':'#d8dde2',[0,h+k/2,0]],[cyl(r*1.08,r*.98,5,24),'#7e93a5',[0,h+k,0]]);
  for(let q=0;q<12;q++){const a=q/12*TAU;p.push([box(3,k*.9,3),'#9fb0be',[Math.sin(a)*r,h+k/2,Math.cos(a)*r],[0,a,0]]);if(i)p.push([cone(2,9,4),'#5a7488',[Math.sin(a)*r*1.05,h+4,Math.cos(a)*r*1.05]])}h+=k;r*=.89}
 p.push([cone(r,60,12),'#5a7488',[0,h+30,0]],[box(20,24,8),'#a9b5bf',[0,12,28]],[box(12,17,1),'#2c4350',[0,8.5,32.2]],[box(3.4,34,5),'#7e93a5',[-11.5,17,30]],[box(3.4,34,5),'#7e93a5',[11.5,17,30]]);
 const m=new THREE.Mesh(towerG=merge(p),towerMat);m.position.set(T.x,y,T.z);WG.add(m);addCol(T.x,T.z,30,500);addCol(T.x-8,T.z+28,5,50);addCol(T.x+8,T.z+28,5,50);addCol(T.x,T.z+27,5,50);
 seal=new THREE.Mesh(new THREE.RingGeometry(3.6,4.4,6),glowMat('#ff6247'));seal.position.set(T.x,y+9,T.z+33);WG.add(seal);
 for(let i=0;i<3;i++){const g=new THREE.Mesh(new THREE.TorusGeometry(46-i*7,1.1,4,6),towerMat.clone());g.material.vertexColors=false;g.material.color.set('#8fb4c4');g.rotation.x=Math.PI/2;g.position.set(T.x,y+130+i*110,T.z);WG.add(g);rings.push(g)}}

// ---- cidade
const CY=groundY(0,140),statics=[];
{const C=PLACES.city,p=[],roofs=['#d9614c','#3f7f9c','#e0a13f','#5c8a6a'];
 for(let i=0;i<110;i++){const a=i/110*TAU,dx=Math.sin(a),dz=-Math.cos(a);if(inGate(dx,dz))continue;const x=dx*WALLR,z=dz*WALLR;p.push([box(2.9,8,2),'#d9d2c3',[x,3,z],[0,-a,0]],[box(1.4,1.2,2.2),'#b9b09f',[x,7.6,z],[0,-a,0]])}
 for(const g of[0,Math.PI/2,-Math.PI/2])for(const s of[-1,1]){const a=g+s*(GATE+.05),x=Math.sin(a)*WALLR,z=-Math.cos(a)*WALLR;p.push([cyl(2.6,3,14,10),'#cfc7b6',[x,6,z]],[cone(3.5,5,10),'#3f7f9c',[x,15.5,z]]);addCol(C.x+x,C.z+z,2.8,20)}
 let n=0;for(const[R,c]of[[36,17],[23,10]])for(let i=0;i<c;i++){const a=(i+.5)/c*TAU,x=Math.sin(a)*R,z=-Math.cos(a)*R;if(Math.abs(x)<5.5||Math.abs(z)<5.5)continue;const h=4.5+rnd()*3.5,w=6+rnd()*1.4,d=5.5+rnd(),ry=-a,c2=roofs[n++%4],put=(g,c,X,Y,Z,rr=0,s)=>{const q=new V3(X,Y,Z).applyAxisAngle(new V3(0,1,0),ry);p.push([g,c,[x+q.x,q.y,z+q.z],[0,ry+rr,0],s])};
  put(box(w,h,d),'#f2e8d5',0,h/2,0);put(cone(1,3.4,4).rotateY(Math.PI/4),c2,0,h+1.6,0,0,[w*.86,1,d*.88]);
  for(const s of[-1,1]){put(box(.35,h,.35),'#7a5540',s*w/2,h/2,d/2);put(box(1.1,1.3,.2),'#ffd98a',s*w*.27,h*.62,d/2)}put(box(w+.1,.3,d+.1),'#7a5540',0,h*.42,0);put(box(1.3,2.3,.25),'#5e4031',0,1.15,d/2);addCol(C.x+x,C.z+z,w*.56,h+3)}
 p.push([cyl(6,6.6,.7,8),'#b3aa99',[0,.35,0]],[cyl(4.2,4.4,1,8),'#8fa6b0',[0,.9,0]],[cyl(1,1.6,2,6),'#8fa6b0',[0,2,0]]);addCol(0,140,4.4,2);
 for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,x=Math.sin(a)*12,z=Math.cos(a)*12;p.push([cyl(.1,.14,3.6,6),'#3a4d57',[x,1.8,z]],[ico(.34,1),'#ffe6a0',[x,3.8,z]])}
 const m=new THREE.Mesh(merge(p),toonV);m.position.set(C.x,CY,C.z);statics.push(m)}
const plaza=new THREE.Mesh(new THREE.OctahedronGeometry(1.5),new THREE.MeshToonMaterial({color:'#7fe0ee',emissive:'#2f9fb8',gradientMap:ramp}));plaza.scale.y=1.8;plaza.position.set(0,CY+6,140);WG.add(plaza);

// ---- ruínas, clareira e rochas
{const R=PLACES.ruins,p=[];for(let i=0;i<18;i++){const a=i/18*TAU,x=Math.sin(a)*21,z=Math.cos(a)*21,h=2+rnd()*7;if(i%6===3)continue;p.push([cyl(1,1.15,h,10),'#bdb8a8',[x,h/2,z],[rnd()*.08,0,rnd()*.08]],[box(2.7,.7,2.7),'#a39d8c',[x,.3,z]]);if(h>6)p.push([box(2.7,.8,2.7),'#a39d8c',[x,h,z]]);addCol(R.x+x,R.z+z,1.25,h)}
 for(let i=0;i<14;i++){const a=rnd()*TAU,d=10+rnd()*16;p.push([box(1+rnd()*2,.8+rnd(),1+rnd()),'#a9a493',[Math.sin(a)*d,.3,Math.cos(a)*d],[rnd(),rnd()*3,rnd()]])}
 p.push([new THREE.TorusGeometry(9,1.1,6,20,Math.PI),'#bdb8a8',[0,0,-13]]);addCol(R.x-9,R.z-13,1.4);addCol(R.x+9,R.z-13,1.4);
 const m=new THREE.Mesh(merge(p),toonV);m.position.set(R.x,groundY(R.x,R.z),R.z);statics.push(m)}
for(const m of statics){m.castShadow=m.receiveShadow=true;WG.add(m)}
const dummy=new THREE.Object3D();
function inst(g,mat,list,shadow=true){const m=new THREE.InstancedMesh(g,mat,list.length);list.forEach((o,i)=>{dummy.position.set(o.x,o.y,o.z);dummy.rotation.set(0,o.r,0);dummy.scale.set(o.s,o.s*(o.sy||1),o.s);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);if(o.c)m.setColorAt(i,o.c)});m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();WG.add(m);return m}
const CLEAR=[];// preenchido em actors.js com faróis e baús, antes de plantar
function plant(){
 const bark=new THREE.Color().setRGB(.95,.3,.8);// compensa a cor verde da instância
 const treeMat=toonV.clone();treeMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n float cd=length(vViewPosition);if(cd<5.5&&fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.9898,78.233)))*43758.5)>(cd-2.5)/3.)discard;')};
 const leafy=merge([[cyl(.22,.42,4,6),bark,[0,2,0]],[ico(2.1,1),'#ffffff',[0,5,0],[0,0,0],[1,.85,1]],[ico(1.5,1),'#e8f2dd',[1.1,4.2,.5]],[ico(1.4,1),'#f4ffe8',[-.9,5.9,-.4]]]);
 const pine=merge([[cyl(.2,.4,3,6),bark,[0,1.5,0]],[cone(2.3,3.6,8),'#d8e8dc',[0,3.8,0]],[cone(1.8,3.2,8),'#eaf5ec',[0,5.7,0]],[cone(1.2,2.8,8),'#ffffff',[0,7.6,0]]]);
 const A={},B={},rock=[];const lists={};const ok=(x,z,m)=>{const h=groundY(x,z);if(h<3.4||h>42||slope(x,z)>.75||pathDist(x,z)<4)return 0;for(const k in PLACES){const p=PLACES[k];if(Math.hypot(x-p.x,z-p.z)<(k==='lake'?0:p.r+m))return 0}for(const c of CLEAR)if(Math.hypot(x-c.x,z-c.z)<c.r)return 0;return 1};
 let n=0;for(let i=0;i<9000&&n<1050;i++){const a=rnd()*TAU,q=Math.sqrt(rnd())*290,x=Math.sin(a)*q,z=Math.cos(a)*q,f=1-sstep(45,100,Math.hypot(x+120,z+125));if(rnd()>.07+f*.75+(fbm(x*.02+40,z*.02)>.57?.25:0)||!ok(x,z,4))continue;
  const s=.8+rnd()*.75,pn=rnd()<.25+f*.4,key=(pn?'p':'l')+(x<0?0:1)+(z<0?0:1);(lists[key]=lists[key]||[]).push({x,z,y:groundY(x,z)-.15,r:rnd()*TAU,s,c:col(pn?'#3f8a63':f>.4?'#5fa552':['#8cc152','#a6cf58','#7ab55a','#e8a24f'][rnd()*3.25|0])});addCol(x,z,.45*s,7);n++}
 for(const k in lists)inst(k[0]==='p'?pine:leafy,treeMat,lists[k]);
 for(let i=0;i<260;i++){const a=rnd()*TAU,q=Math.sqrt(rnd())*285,x=Math.sin(a)*q,z=Math.cos(a)*q;if(!ok(x,z,2))continue;const s=.4+rnd()*rnd()*2.6;rock.push({x,z,y:groundY(x,z),r:rnd()*9,s,sy:.75});if(s>.8)addCol(x,z,s*.85,s*.7)}
 inst(merge([[ico(1),'#9a9da3'],[ico(.6),'#8a8d95',[.7,-.1,.4]]]),toonV,rock)}

// ---- grama que acompanha o jogador
const GN=9000,GT=84,gx=new Float32Array(GN),gz=new Float32Array(GN),gkx=new Int16Array(GN).fill(9999),gkz=new Int16Array(GN);let grass;
{const P=[],Q=[],C=[];const lo=col('#5d9a45'),hi=col('#c6de74');for(let i=0;i<6;i++){const a=i*2.4,x=Math.sin(a)*.28,z=Math.cos(a)*.28,h=.4+(i%3)*.16,w=.05,cx=Math.cos(a)*w,cz=-Math.sin(a)*w;P.push(x-cx,0,z-cz,x+cx,0,z+cz,x*1.6,h,z*1.6);for(let k=0;k<3;k++)Q.push(0,1,0);lo.toArray(C,C.length);lo.toArray(C,C.length);hi.toArray(C,C.length)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=U.time;s.uniforms.uP=U.p;s.vertexShader='uniform float uT;uniform vec3 uP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vec3 ip=instanceMatrix[3].xyz;vec2 dp=ip.xz-uP.xz;float dd=length(dp);transformed*=smoothstep(41.,28.,dd)*smoothstep(1.4,3.6,distance(ip,cameraPosition));
  transformed.xz+=(vec2(sin(uT*1.9+ip.x*.35+ip.z*.2),cos(uT*1.4+ip.z*.3))*.14+dp/(dd+.1)*smoothstep(1.3,.2,dd)*.8)*position.y;`).replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')};
 grass=new THREE.InstancedMesh(g,m,GN);grass.frustumCulled=false;grass.receiveShadow=true;scene.add(grass);for(let i=0;i<GN;i++){gx[i]=rnd()*GT;gz[i]=rnd()*GT}}
function updGrass(px,pz){let ch=0;for(let i=0;i<GN;i++){const a=Math.round((px-gx[i])/GT),b=Math.round((pz-gz[i])/GT);if(a===gkx[i]&&b===gkz[i])continue;gkx[i]=a;gkz[i]=b;ch=1;const x=gx[i]+a*GT,z=gz[i]+b*GT,h=groundY(x,z);
  let s=.75+hash(i,3)*.8;s*=CUR.gr?CUR.gr(x,z,h)*(slope(x,z)>.7?0:1):0;dummy.position.set(x,h-.03,z);dummy.rotation.set(0,i,0);dummy.scale.setScalar(s);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix)}if(ch)grass.instanceMatrix.needsUpdate=true}
CUR.gr=(x,z,h)=>h<3.3||h>38||Math.hypot(x,z-140)<50||Math.hypot(x,z+205)<45||Math.hypot(x-165,z-25)<23||pathDist(x,z)<2.8?0:1;CUR.seal=seal;CUR.crystal=plaza;CUR.cy=CY;
