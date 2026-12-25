'use strict';
// Personagens em traço de anime: rosto desenhado em canvas, cabelo em mechas, roupa com caimento.
const smoothN=g=>{if(g.attributes.sn)return g;const p=g.attributes.position,n=g.attributes.normal,M=new Map(),S=new Float32Array(p.count*3),K=[];
 for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*2500)+','+Math.round(p.getY(i)*2500)+','+Math.round(p.getZ(i)*2500);K.push(k);let a=M.get(k);if(!a)M.set(k,a=[0,0,0]);a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i)}
 for(let i=0;i<p.count;i++){const a=M.get(K[i]),l=Math.hypot(...a)||1;S[i*3]=a[0]/l;S[i*3+1]=a[1]/l;S[i*3+2]=a[2]/l}g.setAttribute('sn',new THREE.BufferAttribute(S,3));return g};
const outlineMat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide});
outlineMat.onBeforeCompile=s=>{s.vertexShader='attribute vec3 sn;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb*=vec3(.16,.13,.18);').replace('#include <begin_vertex>','float od=length((modelViewMatrix*vec4(position,1.)).xyz);vec3 transformed=position+sn*clamp(od*.0016,.005,.02);')};
const outl=g=>new THREE.Mesh(smoothN(g),outlineMat);
const chRamp=new THREE.DataTexture(new Uint8Array([172,178,235,255]),4,1,THREE.RedFormat);chRamp.minFilter=chRamp.magFilter=THREE.NearestFilter;chRamp.needsUpdate=true;
const charMat=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:chRamp});
charMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float rim=1.-saturate(dot(normalize(vViewPosition),normal));outgoingLight+=smoothstep(.62,.7,rim)*.16*(diffuseColor.rgb+.25);\n#include <opaque_fragment>')};

const lathe=(pts,sz=.7,seg=22)=>new THREE.LatheGeometry((pts[0][1]>pts[pts.length-1][1]?[...pts].reverse():pts).map(([r,y])=>new THREE.Vector2(r,y)),seg).scale(1,1,sz);
const ell=(r,x=1,y=1,z=1)=>new THREE.SphereGeometry(r,18,13).scale(x,y,z);
function radius(P,y){for(let i=1;i<P.length;i++)if(y<=P[i][1]){const[a,b]=P[i-1],[c,d]=P[i];return lerp(a,c,(y-b)/(d-b||1))}return P[P.length-1][0]}
// mecha: tubo achatado e afilado que segue uma curva
function tuft(pts,w,th,ctr=[0,0,0],taper=1,n=11,m=7){const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),P=[],I=[],C=new V3(...ctr),R=[];
 for(let i=0;i<=n;i++){const t=i/n,p=c.getPoint(t),T=c.getTangent(t),O=p.clone().sub(C);O.y*=.3;O.addScaledVector(T,-O.dot(T)).normalize();const S=new V3().crossVectors(T,O),q=taper?Math.min(1,.6+t*2.5)*Math.pow(Math.max(0,1-Math.pow(t,2.3)),.75):1;R.push(p);for(let k=0;k<m;k++){const a=k/m*TAU,x=Math.cos(a)*w*q,y=Math.sin(a)*th*q;P.push(p.x+S.x*x+O.x*y,p.y+S.y*x+O.y*y,p.z+S.z*x+O.z*y)}}
 for(let i=0;i<n;i++)for(let k=0;k<m;k++){const a=i*m+k,b=i*m+(k+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;let d=0;for(let i=m;i<P.length/3-m;i++){const r=R[i/m|0];d+=N.getX(i)*(P[i*3]-r.x)+N.getY(i)*(P[i*3+1]-r.y)+N.getZ(i)*(P[i*3+2]-r.z)}if(d<0){I.reverse();g.setIndex(I);g.computeVertexNormals()}return g}
// saia ou barra com pregas
function pleat(r0,r1,y0,y1,f,amp,sz=.8,curve=1){const g=new THREE.CylinderGeometry(1,1,1,72,7,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),t=.5-p.getY(i),a=Math.atan2(x,z),r=lerp(r0,r1,Math.pow(t,curve))*(1+Math.cos(a*f)*amp*t);p.setXYZ(i,Math.sin(a)*r,lerp(y0,y1,t)+Math.cos(a*f)*amp*.12*t,Math.cos(a)*r*sz)}g.computeVertexNormals();return g}
function cut(g,keep){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,P=[],Q=[];for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;if(keep(x,y,z))for(let k=0;k<3;k++){P.push(p.getX(i+k),p.getY(i+k),p.getZ(i+k));Q.push(n.getX(i+k),n.getY(i+k),n.getZ(i+k))}}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));return o}
const HC=.175;
function skull(r=1){const g=new THREE.SphereGeometry(.17,36,26),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=Math.max(0,-y/.17);x*=.95*(1-.5*k*k);z*=z>0?.95-.1*k*k:1-.32*k*k;if(z>0)z+=.012*k*k;y*=y<0?1.1:1.02;p.setXYZ(i,x*r,y*r,z*r)}g.computeVertexNormals();return g}

// ---- rosto
const faceTex={};
function faceMap(o,shut){const k=[o.eye,o.fem?1:0,o.hair,o.mood||'',shut?1:0].join();if(faceTex[k])return faceTex[k];const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),dark='#2a1d2b',C=new THREE.Color(o.eye),hx=(l)=>'#'+C.clone().lerp(new THREE.Color(l<0?'#000820':'#ffffff'),Math.abs(l)).getHexString(),brow='#'+new THREE.Color(o.hair).lerp(new THREE.Color('#2a1d2b'),.5).getHexString();x.lineCap='round';x.lineJoin='round';
 for(const s of[-1,1]){x.save();x.translate(256+s*92,286);x.scale(s,1);const W=o.fem?45:42,H=o.fem?53:41;
  const g0=x.createRadialGradient(8,64,2,8,64,40);g0.addColorStop(0,'rgba(255,110,100,'+(o.fem?.42:.2)+')');g0.addColorStop(1,'rgba(255,110,100,0)');x.fillStyle=g0;x.fillRect(-40,20,100,90);
  if(shut){x.strokeStyle=dark;x.lineWidth=o.fem?9:7;x.beginPath();x.moveTo(-W,6);x.quadraticCurveTo(0,30,W+4,2);x.stroke();if(o.fem){x.lineWidth=5;x.beginPath();x.moveTo(W-2,6);x.lineTo(W+13,10);x.stroke()}}
  else{const shape=()=>{x.beginPath();x.moveTo(-W,8);x.bezierCurveTo(-W+4,-H*.75,-8,-H,8,-H);x.bezierCurveTo(W*.8,-H,W+3,-H*.45,W+2,-2);x.bezierCurveTo(W-2,H*.6,W*.5,H*.92,4,H*.92);x.bezierCurveTo(-W*.55,H*.92,-W+2,H*.5,-W,8);x.closePath()};
   shape();x.fillStyle='#fffdfb';x.fill();x.save();shape();x.clip();x.fillStyle='rgba(120,110,150,.35)';x.fillRect(-60,-H,120,H*.42);
   const rx=W*.68,ry=H*.86,g=x.createLinearGradient(0,-ry,0,ry);g.addColorStop(0,hx(-.72));g.addColorStop(.42,hx(-.18));g.addColorStop(.75,hx(.12));g.addColorStop(1,hx(.55));x.fillStyle=g;x.beginPath();x.ellipse(2,2,rx,ry,0,0,TAU);x.fill();x.strokeStyle=hx(-.78);x.lineWidth=4;x.stroke();
   x.fillStyle=hx(-.86);x.beginPath();x.ellipse(2,-1,rx*.4,ry*.44,0,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(2,ry*.62,rx*.6,ry*.26,0,0,TAU);x.fill();x.restore();
   x.fillStyle='#fff';x.beginPath();x.ellipse(-s*12+2,-H*.36,10,13,0,0,TAU);x.fill();x.beginPath();x.ellipse(s*13+2,H*.32,5,6,0,0,TAU);x.fill();
   x.fillStyle=dark;x.beginPath();x.moveTo(-W-3,12);x.bezierCurveTo(-W,-H*.85,-8,-H-5,9,-H-5);x.bezierCurveTo(W*.85,-H-4,W+7,-H*.5,W+(o.fem?16:9),o.fem?-12:-2);x.bezierCurveTo(W+2,-H*.35,W*.7,-H+(o.fem?13:10),8,-H+(o.fem?11:8));x.bezierCurveTo(-10,-H+8,-W+7,-H*.55,-W-3,12);x.fill();
   if(o.fem){x.beginPath();x.moveTo(W-2,-H*.55);x.lineTo(W+17,-H*.72);x.lineTo(W+4,-H*.3);x.fill()}x.strokeStyle='rgba(90,50,60,.7)';x.lineWidth=3;x.beginPath();x.moveTo(-6,H*.95);x.quadraticCurveTo(W*.6,H*.92,W*.86,H*.45);x.stroke();x.strokeStyle='rgba(120,60,60,.5)';x.beginPath();x.moveTo(-W*.6,-H-7);x.quadraticCurveTo(6,-H-18,W*.85,-H-3);x.stroke()}
  x.strokeStyle=brow;x.lineWidth=o.fem?6:10;x.beginPath();x.moveTo(-W*.8,-H-(o.fem?26:18));x.quadraticCurveTo(4,-H-(o.fem?42:32),W,-H-(o.fem?24:26));x.stroke();x.restore()}
 x.strokeStyle='rgba(150,70,60,.75)';x.lineWidth=4;x.beginPath();x.moveTo(253,350);x.lineTo(258,354);x.stroke();x.strokeStyle='#9a4038';x.lineWidth=5;x.beginPath();x.moveTo(234,391);x.quadraticCurveTo(256,o.fem?406:400,278,391);x.stroke();
 if(o.glasses){x.strokeStyle='#4a3527';x.lineWidth=7;for(const s of[-1,1]){x.beginPath();x.ellipse(256+s*92,288,64,56,0,0,TAU);x.stroke()}x.beginPath();x.moveTo(224,280);x.quadraticCurveTo(256,268,288,280);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return faceTex[k]=t}
let faceG;function faceMesh(o){if(!faceG){faceG=cut(skull(1.008),(x,y,z)=>z>.03&&y<.1);const p=faceG.attributes.position,u=[];for(let i=0;i<p.count;i++)u.push(p.getX(i)/.36+.5,p.getY(i)/.36+.5);faceG.setAttribute('uv',new THREE.Float32BufferAttribute(u,2))}
 const m=new THREE.Mesh(faceG.clone(),new THREE.MeshToonMaterial({map:faceMap(o),gradientMap:chRamp,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));m.position.y=HC;m.renderOrder=1;m.maps=[faceMap(o),faceMap(o,1)];return m}

// ---- cabelo
function hairCol(c){const b=new THREE.Color(c),h=b.clone().lerp(new THREE.Color('#ffffff'),.42),d=b.clone().multiplyScalar(.66);return(x,y,z,o)=>{const a=Math.atan2(x,z),yy=y-HC,band=.098+.012*Math.cos(a*11);o.copy(b);if(Math.hypot(x,z)<.26&&Math.abs(yy-band)<.017)o.copy(h);else o.lerp(d,sstep(-.02,-.3,yy)*.8);return o}}
function hair(o){const c=hairCol(o.hair),head=[],back=[],twin=[[],[]],st=o.style||'spiky',L=(A,p,w,t=.018)=>A.push([tuft(p.map(q=>[q[0],q[1]+HC,q[2]]),w,t,[0,HC,0]),c]);
 const cap=new THREE.SphereGeometry(.186,30,20).scale(.98,1.04,1.03);head.push([cut(cap,(x,y,z)=>y>.085-(z<.03?(st==='short'?.19:.25):0)-(z<.075&&z>=.03?.06:0)),c,[0,HC+.004,-.006]]);const hood=o.hood;
 const B=o.fem?[[-.125,-.02,.036],[-.08,.0,.04],[-.03,.012,.04],[.024,.004,.038],[.072,.008,.04],[.12,-.015,.036]]:[[-.13,.0,.036],[-.085,-.01,.042],[-.035,.0,.04],[.012,-.028,.036],[.06,.008,.042],[.112,.002,.038]];
 for(const[x,y,w]of B)L(head,[[x*.25+.02,.186,.03],[x*.7,.165,.115],[x*.98,.09,Math.sqrt(Math.max(.002,.037-x*x))*.98],[x*1.1+(o.fem?0:.012),y,Math.sqrt(Math.max(.002,.036-x*x*1.15))]],w,.016);
 for(const s of[-1,1]){const l=o.fem?(st==='bob'?-.17:-.25):-.1;L(head,[[s*.1,.15,.06],[s*.165,.07,.075],[s*.17,-.05,.08],[s*(o.fem?.15:.165),l,.09]],.03,.018);if(!hood)L(head,[[s*.11,.15,0],[s*.186,.05,.015],[s*.188,-.07,.02],[s*.172,l+.03,.01]],.04,.02)}
 if(!hood){if(st==='spiky'){for(let i=0;i<13;i++){const a=.95+i/12*(TAU-1.9),u=i%2,s=Math.sin(a),k=Math.cos(a);L(head,[[s*.08,.17,k*.08],[s*.178,.08+u*.05,k*.18],[s*.215,-.02+u*.07,k*.215],[s*.265,-.09+u*.12,k*.275]],.046,.024)}for(let i=0;i<6;i++){const a=i/6*TAU+.3;L(head,[[0,.15,-.02],[Math.sin(a)*.08,.2,Math.cos(a)*.08-.02],[Math.sin(a)*.17,.215,Math.cos(a)*.17-.03]],.045,.022)}L(head,[[.01,.18,0],[.03,.25,.01],[.075,.265,.05]],.014,.01)}
  if(st==='short')for(let i=0;i<14;i++){const a=1+i/13*(TAU-2),s=Math.sin(a),k=Math.cos(a);L(head,[[s*.06,.18,k*.06],[s*.182,.08,k*.186],[s*.186,-.04,k*.19],[s*.17,-.11,k*.185]],.045,.018)}
  if(st==='bob')for(let i=0;i<16;i++){const a=.8+i/15*(TAU-1.6),s=Math.sin(a),k=Math.cos(a);L(head,[[s*.05,.185,k*.05],[s*.19,.07,k*.195],[s*.212,-.08,k*.215],[s*.165,-.19,k*.17]],.05,.022)}
  if(st==='pony'||st==='twin')for(let i=0;i<11;i++){const a=1.2+i/10*(TAU-2.4),s=Math.sin(a),k=Math.cos(a),py=st==='pony';L(head,[[s*.05,.18,k*.05],[s*.187,.06,k*.19],[s*.16,py?.03:-.09,k*.19],[py?s*.05:s*.15,py?.1:-.14,py?-.2:k*.15]],.044,.016)}
  if(st==='long')for(let i=0;i<15;i++){const a=1+i/14*(TAU-2),s=Math.sin(a),k=Math.cos(a),u=(i%3)*.05;L(back,[[s*.06,.18,k*.06],[s*.192,.05,k*.195],[s*.205,-.18,k*.2-.03],[s*.225,-.42,k*.16-.09],[s*.17,-.66-u,k*.1-.13]],.056,.022)}
  if(st==='pony'){for(let i=0;i<8;i++){const a=i/8*TAU,s=Math.sin(a)*.05,k=Math.cos(a)*.04;L(back,[[s*.3,.12,-.18],[s*1.3,.15+k*.5,-.28+k],[s*1.7,-.08,-.33+k],[s*1.5,-.34,-.29+k],[s*.4,-.56-(i%3)*.05,-.24+k*.4]],.045,.028)}back.push([new THREE.TorusGeometry(.036,.016,8,16),o.tie||'#2f9c8c',[0,HC+.12,-.205],[.5,0,0]])}
  if(st==='twin')[-1,1].forEach((s,q)=>{for(let i=0;i<6;i++){const a=i/6*TAU,x=Math.sin(a)*.035,z=Math.cos(a)*.035;L(twin[q],[[s*.16,-.1,-.04],[s*.215+x,-.16,.02+z],[s*.22+x*1.3,-.34,.07+z],[s*.18+x*.4,-.54-(i%2)*.05,.08+z*.4]],.036,.022)}twin[q].push([new THREE.TorusGeometry(.03,.014,8,14),o.tie||'#ff6247',[s*.18,HC-.12,-.02],[1.2,0,0]])})}
 else if(o.fem)for(const s of[-1,1])L(head,[[s*.13,.05,.1],[s*.16,-.1,.12],[s*.13,-.3,.14]],.035,.02);
 return{head,back,twin}}

// ---- corpo
function anime(o){const f=o.fem,root=new THREE.Group(),hips=new THREE.Group();hips.position.y=.88;root.add(hips);const J={hips},gear=!!o.extra;
 const TP=f?[[.0,-.13],[.12,-.12],[.142,-.04],[.128,.04],[.1,.14],[.108,.21],[.138,.31],[.146,.37],[.136,.44],[.1,.51],[.05,.55]]:[[0,-.13],[.128,-.12],[.14,-.03],[.134,.06],[.13,.14],[.15,.26],[.176,.37],[.178,.43],[.145,.5],[.062,.555]];
 const zf=.72,front=(x,y,e=.004)=>{const r=radius(TP,y);return Math.sqrt(Math.max(.0004,r*r-x*x))*zf+e};
 const line=(x0,x1,y0,y1,w,c)=>[tuft([0,.33,.66,1].map(t=>{const x=lerp(x0,x1,t),y=lerp(y0,y1,t);return[x,y,front(x,y)]}),w,.006,[0,.2,-.4],0),c];
 const b=[[lathe(TP,zf),o.coat],[lathe([[.052,.5],[.043,.56],[.045,.66]],.95,14),o.skin]];if(f)b.push([ell(.07,1.5,.85,.72),o.coat,[0,.345,.055]]);
 b.push([lathe([[radius(TP,.08)+.008,.065],[radius(TP,.1)+.012,.09],[radius(TP,.12)+.008,.115]],zf),o.trim],[new THREE.TorusGeometry(.024,.007,6,14),'#e6b84f',[0,.09,front(0,.09,.014)],[0,0,0],[1.15,1,1]]);
 if(!gear){b.push(line(-.012,-.012,.13,.5,.006,o.trim));if(o.out!=='apron')for(let i=0;i<3;i++)b.push([ell(.011),'#e6b84f',[.024,.2+i*.1,front(.024,.2+i*.1,.006+(f&&i===1?.03:0))]]);
  for(const s of[-1,1])b.push([tuft([[s*.02,.4,front(.02,.4,.012+(f?.02:0))],[s*.06,.47,front(.06,.47,.02)],[s*.09,.53,.02],[s*.06,.575,-.05]],.028,.009,[0,.4,-.3],0),o.trim]);b.push([lathe([[.075,.52],[.07,.56],[.078,.6]],.95,18),o.coat])}
 if(o.extra)b.push(...o.extra);if(o.out==='guard')b.push([ell(.155,1,1.02,.78),'#c3ccd2',[0,.345,.018]],[box(.02,.26,.012),'#e6b84f',[0,.34,.143]]);
 if(o.out==='shawl')b.push([pleat(.075,.265,.56,.33,14,.05,.85,.7),o.trim]);
 J.body=part(b,hips,[0,0,0]);
 if(!gear){const k=[];if(o.out==='dress'||o.out==='shawl')k.push([pleat(.125,.36,.08,-.5,12,.07,.88,.8),o.coat],[pleat(.35,.385,-.46,-.545,22,.06,.89),o.trim],[pleat(.145,.345,.05,-.32,12,.07,.9,.72),o.over||o.trim]);
  else if(f)k.push([pleat(.128,.3,.08,-.24,14,.09,.86,.8),o.skirt||o.coat],[pleat(.298,.306,-.215,-.25,14,.09,.86),o.trim]);
  else k.push([cut(pleat(.14,.27,.08,-.34,8,.05,.86,.9),(x,y,z)=>!(z>0&&Math.abs(x)<.05-(y*.12))),o.coat],[cut(pleat(.266,.275,-.315,-.35,8,.05,.86),(x,y,z)=>!(z>0&&Math.abs(x)<.09)),o.trim]);
  if(o.out==='apron')k.push([tuft([[0,.06,.12],[0,-.12,.19],[0,-.36,.23]],.11,.008,[0,0,-1],0),'#a9784d'],line(0,0,.1,.42,.085,'#a9784d'));J.skirt=part(k,J.body,[0,0,0])}
 const H=hair(o),hd=[[skull(),o.skin,[0,HC,0]]];for(const s of[-1,1])hd.push([ell(.03,.4,1,.65),o.skin,[s*.162,HC-.012,-.005]]);
 if(o.beard)for(let i=0;i<9;i++){const x=(i-4)/4;hd.push([tuft([[x*.14,HC-.07-(.03*(1-Math.abs(x))),.1+.03*(1-x*x)],[x*.12,HC-.15,.1+.035*(1-x*x)],[x*.06,HC-.235-.03*(1-Math.abs(x)),.1]],.03,.016,[0,HC,0]),o.hair])}
 hd.push(...H.head);if(o.hx)hd.push(...o.hx);if(o.halo)hd.push([new THREE.TorusGeometry(.17,.014,6,30),'#ffe07a',[0,HC+.31,-.03],[Math.PI/2-.12,0,0]]);if(o.helm)hd.push(...o.helm);J.head=part(hd,J.body,[0,.62,0]);const face=faceMesh(o);J.head.add(face);const sway=[];
 const hang=(p,x,y,z,a)=>{if(!p.length)return;const q=p.map(([g,c,P=[0,0,0],R,s])=>[g,c,[P[0]-x,P[1]-y,P[2]-z],R,s]);const cc=q.map(e=>typeof e[1]==='function'?[e[0],(X,Y,Z,O)=>e[1](X+x,Y+y,Z+z,O),...e.slice(2)]:e);sway.push({j:part(cc,J.head,[x,y,z]),a})};
 hang(H.back,0,HC+.1,-.17,1);H.twin.forEach((t,i)=>hang(t,(i?1:-1)*.17,HC-.11,-.02,.8));
 const sx=f?.168:.2;for(const[s,k]of[[-1,'R'],[1,'L']]){
  J['a'+k]=part([[lathe([[0,.055],[.045,.05],[f?.056:.066,.0],[f?.046:.058,-.1],[f?.04:.048,-.22],[.042,-.31],[0,-.325]],1,14),o.coat],...(o.pauld||o.out==='guard'?[[ell(.105,1,.82,1.05),o.pauld||'#c3ccd2',[s*.025,.02,0]]]:f&&!gear?[[pleat(.05,.088,.05,-.07,8,.06,1),o.coat],[ell(.075,1,.8,1),o.coat,[0,.0,0]]]:[])],J.body,[s*sx,.475,0]);
  const hand=[[ell(.034,.72,1.1,1),o.gloves||o.skin,[0,-.29,.004]],[tuft([[0,-.275,.03],[-s*.016,-.3,.05],[-s*.022,-.325,.045]],.0115,.0115,[0,-.3,0]),o.gloves||o.skin]];for(let i=0;i<4;i++){const z=-.024+i*.016;hand.push([tuft([[s*.006,-.305,z],[s*.008,-.345,z+.002],[-s*.012,-.362,z+.004],[-s*.026,-.342,z+.004]],.0098,.0098,[0,-.33,z],0),o.gloves||o.skin])}
  J['f'+k]=part([[lathe([[0,.03],[.04,.02],[.042,-.04],[.036,-.16],[.03,-.25],[0,-.255]],1,14),o.sleeve],[lathe([[.034,-.15],[.052,-.17],[.056,-.235],[.038,-.24]],1,16),gear||!f?o.coat:o.trim],[lathe([[.056,-.222],[.06,-.23],[.054,-.242]],1,16),o.trim],...hand,...(k==='L'&&o.ringx||[]),...(k==='L'&&o.wl||[])],J['a'+k],[0,-.3,0]);
  J['l'+k]=part([[lathe([[0,.05],[.06,.045],[f?.083:.08,-.03],[f?.074:.073,-.18],[.056,-.34],[.052,-.42],[0,-.44]],1.05,16),o.pants]],hips,[s*(f?.082:.092),-.04,0]);
  const bt=o.boot;J['k'+k]=part([[lathe([[0,.03],[.05,.02],[.056,-.07],[.05,-.2],[.037,-.36],[0,-.38]],1.08,16),o.pants],[lathe([[.054,-.09],[.066,-.085],[.066,-.13],[.056,-.24],[.046,-.36],[.05,-.405],[0,-.41]],1.08,16),bt],[lathe([[.066,-.08],[.073,-.09],[.069,-.115]],1.08,16),o.trim],[ell(.05,.92,.72,1.75),bt,[0,-.392,.052]],[box(.088,.022,.2).translate(0,0,.012),'#3a2a28',[0,-.428,.045]],...(o.bootx||[])],J['l'+k],[0,-.4,0])}
 const L=o.blade||.7,w=o.bw||.055;J.sw=part(o.wp||[[box(w*.7,w*.9,.22),'#6b4a3a',[0,0,-.05]],[ico(.032),'#e6b84f',[0,0,-.18]],[box(.05,.22,.045),o.trim,[0,0,.07]],[box(.02,w*1.4,L),o.steel,[0,0,.1+L/2]],[cone(w*.72,.17,4),o.steel,[0,0,.18+L],[Math.PI/2,0,0],[.25,1,1]]],J.fR,[0,-.31,.004]);const glow=new THREE.Mesh(box(.07,w*1.4+.09,L+.18),glowMat('#fff'));glow.position.z=.14+L/2;glow.material.opacity=0;J.sw.add(glow);
 if(o.scarf){J.scarf=[];let p=J.body;for(let i=0;i<4;i++){const g=part([[ell(1,.082-i*.006,.02,.142),o.scarf,[0,0,-.115]],...(i===3?[[box(.12,.03,.02),'#ffd9c9',[0,0,-.2]]]:[])],p,i?[0,0,-.215]:[.05,.55,-.1]);J.scarf.push(g);p=g}J.body.add(part([[new THREE.TorusGeometry(.082,.042,10,22),o.scarf,[0,.56,.004],[1.45,0,0]],[new THREE.TorusGeometry(.09,.034,10,22),o.scarf,[.006,.525,.012],[1.62,.1,0]]],J.body,[0,0,0]))}
 root.traverse(m=>{if(m.material===toonV)m.material=charMat});root.scale.setScalar(o.scale||1);scene.add(root);return{root,J,glow,tipZ:.2+L,phase:rnd()*9,cur:{},face,sway,bl:rnd()*4}}
// piscar, cabelo e saia acompanhando o movimento
function lively(h,k){const t=performance.now()/1000,dp=Math.min(.35,Math.abs(h.phase-(h.pp??h.phase)));h.pp=h.phase;h.sv=(h.sv||0)+((dp*3)-(h.sv||0))*.12;const b=(t+h.bl)%4.1,m=h.face.maps[b<.12||(b>.28&&b<.36&&h.bl>2)?1:0];if(h.face.material.map!==m)h.face.material.map=m;
 h.sway.forEach((s,i)=>{const q=h.J.head.rotation.x+h.J.body.rotation.x;s.j.rotation.x=-q*.75+h.sv*.75*s.a+Math.sin(t*2.1+i)*.035+Math.sin(h.phase*2)*h.sv*.12;s.j.rotation.z=Math.sin(t*1.5+i*2)*.03});
 if(h.J.skirt){const c=h.cur,d=c.lR?Math.abs(c.lR[0]-c.lL[0]):0;h.J.skirt.scale.z+=(1+d*.42-h.J.skirt.scale.z)*.35;h.J.skirt.rotation.x=h.sv*.22-h.J.body.rotation.x*.6}}
