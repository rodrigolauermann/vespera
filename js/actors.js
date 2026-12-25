'use strict';
// Personagens, poses, golpes, partículas, faróis e baús.
function part(parts,parent,pos,line=true){const j=new THREE.Group();j.position.set(...pos);parent.add(j);const g=merge(parts),m=new THREE.Mesh(g,toonV);m.castShadow=true;j.add(m);if(line)j.add(outl(g));return j}
const JOINTS=['body','head','aR','fR','aL','fL','lR','kR','lL','kL','sw'];
function humanoid(o){
 if(!o.armor)return anime(o);
 const root=new THREE.Group(),hips=new THREE.Group();hips.position.y=.88;root.add(hips);const J={hips};
 const S=(r,x=1,y=1,z=1)=>new THREE.SphereGeometry(r,12,9).scale(x,y,z);
 J.body=part([[cyl(.2,.17,.52,10),o.coat,[0,.3,0],[0,0,0],[1.15,1,.75]],[cyl(.19,.3,.34,10),o.coat,[0,-.04,0],[0,0,0],[1.05,1,.8]],[cyl(.196,.196,.07,10),o.trim,[0,.1,0],[0,0,0],[1.12,1,.8]],[box(.05,.5,.02),o.trim,[0,.3,.155]],...(o.extra||[])],hips,[0,0,0]);
 const f=[[cyl(.06,.07,.12,8),o.skin,[0,-.02,0]],[S(.17,.92,1.05,.95),o.skin,[0,.17,0]]];
 if(o.armor)f.push([S(.2,1,1.1,1),o.hair,[0,.18,0]],[box(.27,.035,.05),o.eye,[0,.18,.185]],[cone(.06,.3,5),o.trim,[0,.45,-.02],[-.3,0,0]],[box(.05,.2,.05),o.trim,[0,.06,.2]]);
 else{f.push([S(.032,.8,1.5,.4),o.eye,[-.065,.17,.155]],[S(.032,.8,1.5,.4),o.eye,[.065,.17,.155]],[S(.188,1,1,1),o.hair,[0,.215,-.035]]);
  for(let i=0;i<13;i++){const a=(i/13)*TAU,b=Math.cos(a);if(o.hood&&b<.55)continue;f.push([cone(.075,b>.3?.17:.3,4),o.hair,[Math.sin(a)*.15,b>.3?.29:.14,Math.cos(a)*.15-.02],[b>.3?2.7:2.7*b||.1,0,-Math.sin(a)*(b>.3?.5:2.6)]])}if(!o.hood)f.push([cone(.08,.22,4),o.hair,[.02,.41,-.05],[-.5,0,.2]]);if(o.helm)f.push(...o.helm)}
 J.head=part(f,J.body,[0,.62,0]);
 for(const[s,k]of[[-1,'R'],[1,'L']]){
  J['a'+k]=part([[cyl(.065,.055,.3,8),o.coat,[0,-.15,0]],[S(o.armor||o.pauld?.13:.085),o.pauld||(o.armor?o.trim:o.coat),[0,0,0]]],J.body,[s*(o.armor?.31:.27),.5,0]);
  J['f'+k]=part([[cyl(.055,.05,.26,8),o.sleeve,[0,-.13,0]],[S(.06),o.glove,[0,-.29,0]],...(k==='L'&&o.ringx||[])],J['a'+k],[0,-.3,0]);
  J['l'+k]=part([[cyl(.095,.075,.42,8),o.pants,[0,-.2,0]]],hips,[s*.11,-.04,0]);
  J['k'+k]=part([[cyl(.075,.06,.4,8),o.boot,[0,-.2,0]],[box(.12,.08,.26),o.boot,[0,-.4,.05]],...(o.bootx||[])],J['l'+k],[0,-.4,0])}
 const L=o.blade,w=o.bw||.055;J.sw=part(o.wp?o.wp:o.bow?[[new THREE.TorusGeometry(.62,.035,5,14,Math.PI).rotateZ(-Math.PI/2).rotateY(-Math.PI/2),o.trim,[0,0,-.25]],[cyl(.008,.008,1.24,4),o.steel,[0,0,-.25]]]:[[box(w*.7,w*.9,.2),o.trim,[0,0,-.05]],[box(.05,.24,.05),o.trim,[0,0,.07]],[box(.02,w*1.4,L),o.steel,[0,0,.1+L/2]],[cone(w*.7,.16,4),o.steel,[0,0,.17+L],[Math.PI/2,0,0],[.25,1,1]]],J.fR,[0,-.29,0]);
 const glow=new THREE.Mesh(box(.07,w*1.4+.09,L+.18),glowMat('#fff'));glow.position.z=.14+L/2;glow.material.opacity=0;J.sw.add(glow);
 if(o.scarf){J.scarf=[];let p=J.body;for(let i=0;i<4;i++){const g=part([[box(.17-i*.02,.05,.24),o.scarf,[0,0,-.12]]],p,i?[0,0,-.23]:[.05,.53,-.13],false);J.scarf.push(g);p=g}J.body.add(new THREE.Mesh(merge([[new THREE.TorusGeometry(.12,.055,6,12),o.scarf,[0,.55,0],[1.45,0,0]]]),toonV))}
 root.scale.setScalar(o.scale||1);scene.add(root);return{root,J,glow,tipZ:.2+L,phase:rnd()*9,cur:{}}}

const POSE={idle:{body:[.04,-.25,0],head:[0,.2,0],aR:[-.25,0,-.22],fR:[-.75,0,0],aL:[.05,0,.18],fL:[-.35,0,0],lR:[.12,0,-.05],kR:[.12,0,0],lL:[-.18,0,.06],kL:[.2,0,0],sw:[.55,0,0]},
 parry:{body:[0,.35,0],aR:[-1.35,.5,.2],fR:[-.9,0,0],aL:[-.6,0,.3],fL:[-1.1,0,0],sw:[-.35,0,-1.1],lR:[.35,0,0],kR:[.3,0,0],lL:[-.45,0,0],kL:[.5,0,0]},
 stun:{body:[.35,.2,.1],head:[.4,0,.2],aR:[.35,0,-.4],fR:[-.2,0,0],aL:[.3,0,.5],fL:[-.2,0,0],sw:[.9,0,0],lR:[-.3,0,0],kR:[.7,0,0],lL:[-.2,0,0],kL:[.6,0,0]},
 roll:{body:[.9,0,0],head:[.4,0,0],aR:[-.9,0,-.2],fR:[-1.6,0,0],aL:[-.9,0,.2],fL:[-1.6,0,0],lR:[-1.5,0,0],kR:[1.9,0,0],lL:[-1.3,0,0],kL:[1.8,0,0],sw:[1.5,0,0]},
 fall:{body:[.1,-.2,0],aR:[-.6,0,-.7],fR:[-.4,0,0],aL:[-.4,0,.9],fL:[-.3,0,0],lR:[-.7,0,0],kR:[1,0,0],lL:[.2,0,0],kL:[.6,0,0],sw:[.8,0,0]}};
const LEG={lR:[.5,0,0],kR:[.25,0,0],lL:[-.65,0,0],kL:[.6,0,0]};
const K={// w = preparação, s = golpe
 r2l:{w:{body:[.05,-1,0],aR:[-1.35,-.6,-.4],fR:[-.7,0,0],aL:[-.5,0,.3],fL:[-.8,0,0],sw:[1.1,0,0]},s:{body:[.22,1,0],aR:[-1.35,.5,0],fR:[-.1,0,0],aL:[.5,0,.6],fL:[-.5,0,0],sw:[1.45,0,0],...LEG}},
 l2r:{w:{body:[.05,1.05,0],aR:[-1.5,.9,.2],fR:[-1.1,0,0],aL:[.2,0,.5],fL:[-.6,0,0],sw:[1.1,0,0]},s:{body:[.18,-.95,0],aR:[-1.2,-.6,-.5],fR:[-.1,0,0],aL:[-.4,0,.5],fL:[-.4,0,0],sw:[1.45,0,0],...LEG}},
 over:{w:{body:[-.25,-.2,0],aR:[-3,0,-.1],fR:[-.8,0,0],aL:[-2.7,0,.2],fL:[-.9,0,0],sw:[.7,0,0]},s:{body:[.65,.15,0],aR:[-.75,0,.1],fR:[-.1,0,0],aL:[-.8,0,-.1],fL:[-.3,0,0],sw:[1.3,0,0],...LEG}},
 thrust:{w:{body:[.1,-.9,0],aR:[.7,0,-.3],fR:[-1.9,0,0],aL:[-1.4,0,0],fL:[-.2,0,0],sw:[.3,0,0],...LEG},s:{body:[.4,.55,0],aR:[-1.75,0,0],fR:[0,0,0],aL:[.7,0,.5],fL:[-.3,0,0],sw:[1.5,0,0],...LEG}}};
// golpe: k pose, w preparação, a ativo, r recuperação, d multiplicador, reach alcance, arc meia abertura, go avanço
const COMBO=[{k:'r2l',w:.12,a:.12,r:.2,d:1,reach:2.7,arc:1.25,go:4.5},{k:'l2r',w:.1,a:.12,r:.2,d:1.1,reach:2.7,arc:1.25,go:4.5},{k:'over',w:.17,a:.13,r:.32,d:1.7,reach:2.9,arc:.9,go:6,heavy:1}];
const SKILLS=[
 {name:'Meteoro',cd:6,c:'#ff7a52',moves:[{k:'thrust',w:.32,a:.22,r:.55,d:2.6,reach:3.1,arc:1,go:34,heavy:1}]},
 {name:'Lua Cheia',cd:8,c:'#62c8ff',moves:[{k:'r2l',w:.26,a:.32,r:.5,d:1.9,reach:4.2,arc:4,go:0,spin:1,heavy:1}]},
 {name:'Quatro Ventos',cd:12,c:'#6df0a0',moves:[{k:'r2l',w:.24,a:.1,r:.03,d:.9,reach:3.2,arc:1.4,go:7},{k:'l2r',w:.08,a:.1,r:.03,d:.9,reach:3.2,arc:1.4,go:7},{k:'r2l',w:.08,a:.1,r:.03,d:.9,reach:3.2,arc:1.4,go:7},{k:'over',w:.14,a:.12,r:.65,d:1.6,reach:3.4,arc:1.2,go:9,heavy:1}]},
 {name:'Queda do Astro',cd:16,c:'#ffd84f',moves:[{k:'over',w:.62,a:.1,r:.7,d:3.6,reach:5.2,arc:4,go:5,jump:8.5,slam:1,heavy:1}]}];
const E_MOVES=[{k:'r2l',w:.68,a:.13,r:.75,d:1,reach:2.9,arc:1.1,go:5},{k:'over',w:.95,a:.13,r:1,d:1.6,reach:3.1,arc:.7,go:7}];

function applyPose(h,p,k){for(const j of JOINTS){const t=p[j]||POSE.idle[j],c=h.cur[j]||(h.cur[j]=[...POSE.idle[j]]);for(let i=0;i<3;i++)c[i]+=(t[i]-c[i])*k;h.J[j].rotation.set(c[0],c[1],c[2])}if(h.face)lively(h,k)}
function locomote(h,v,dt,t){const a=Math.min(v/9,1),p=h.phase+=v*dt*(v>7?1.55:2),s=Math.sin(p),A=.35+.55*a,b=POSE.idle;
 if(v<.4){h.J.hips.position.y=.86+Math.sin(t*2+h.phase)*.008;return b}
 h.J.hips.position.y=.85+Math.abs(Math.cos(p))*.06*a;
 return{body:[.1+.22*a,s*.12-.1,0],head:[-.1*a,0,0],lR:[-s*A-.05,0,0],lL:[s*A-.05,0,0],kR:[.15+Math.max(0,Math.cos(p))*1.2*A,0,0],kL:[.15+Math.max(0,-Math.cos(p))*1.2*A,0,0],aR:[s*A*.6+.25*a,0,-.25],fR:[-.6,0,0],aL:[-s*A*.9,0,.15],fL:[-.6-.5*a,0,0],sw:[.9+.3*a,0,0]}}

// ---- rastro da espada
function makeTrail(){const n=22,g=new THREE.BufferGeometry(),P=new Float32Array(n*6),C=new Float32Array(n*6),I=[];for(let i=0;i<n-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;scene.add(m);const pts=[];
 return{m,upd(h,on,c,dt){for(const p of pts)p.t-=dt*5;while(pts.length&&pts[pts.length-1].t<=0)pts.pop();if(on){h.root.updateWorldMatrix(true,true);pts.unshift({a:h.J.sw.localToWorld(new V3(0,0,.35)),b:h.J.sw.localToWorld(new V3(0,0,h.tipZ+.12)),t:1,c});if(pts.length>n)pts.pop()}
  m.visible=pts.length>1;if(!m.visible)return;for(let i=0;i<n;i++){const p=pts[Math.min(i,pts.length-1)],f=i<pts.length?p.t*p.t:0;p.a.toArray(P,i*6);p.b.toArray(P,i*6+3);for(let k=0;k<3;k++){const v=[p.c.r,p.c.g,p.c.b][k];C[i*6+k]=v*f*.15;C[i*6+3+k]=v*f}}g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}}
// ---- fragmentos de luz (pool)
const PN=700,parts=[],shards=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.13),new THREE.MeshBasicMaterial({transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),PN);shards.frustumCulled=false;scene.add(shards);
for(let i=0;i<PN;i++){parts.push({l:0,p:new V3,v:new V3});shards.setColorAt(i,col('#fff'));dummy.scale.setScalar(0);dummy.updateMatrix();shards.setMatrixAt(i,dummy.matrix)}let pi=0;
function burst(pos,n,c,o={}){const C=col(c),R=Math.random;for(let i=0;i<n;i++){const q=parts[pi];q.l=q.L=(o.life||.6)*(.6+R()*.8);const s=o.spread||.1;q.p.set(pos.x+(R()-.5)*s,pos.y+(R()-.5)*(o.h||s),pos.z+(R()-.5)*s);const a=R()*TAU,v=(o.v||5)*(.3+R());q.v.set(Math.sin(a)*v,(R()-.3)*v+(o.up||0),Math.cos(a)*v);q.g=o.g??9;q.s=(o.s||1)*(.5+R());shards.setColorAt(pi,C);pi=(pi+1)%PN}shards.instanceColor.needsUpdate=true}
function updParts(dt){for(let i=0;i<PN;i++){const q=parts[i];if(q.l<=0)continue;q.l-=dt;q.v.y-=q.g*dt;q.v.multiplyScalar(1-dt*1.5);q.p.addScaledVector(q.v,dt);dummy.position.copy(q.p);dummy.rotation.set(q.l*9,q.l*7,i);dummy.scale.setScalar(Math.max(0,q.l/q.L)*q.s);dummy.updateMatrix();shards.setMatrixAt(i,dummy.matrix)}shards.instanceMatrix.needsUpdate=true}
// ---- ondas de impacto
const waves=[];for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.82,1,40),glowMat('#fff'));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);waves.push({m,t:9,r:1})}let wi=0;
function wave(p,r,c,flat=true){const w=waves[wi++%8];w.t=0;w.r=r;w.m.position.set(p.x,p.y+.15,p.z);w.flat=flat;w.m.material.color.set(c);w.m.visible=true}
function updWaves(dt,cam){for(const w of waves){if(!w.m.visible)continue;w.t+=dt*3;if(w.t>=1){w.m.visible=false;continue}w.m.scale.setScalar(.2+w.r*(1-(1-w.t)**3));w.m.material.opacity=(1-w.t)*.9;if(w.flat)w.m.rotation.set(-Math.PI/2,0,0);else w.m.quaternion.copy(cam.quaternion)}}

// ---- faróis, baús e NPCs
let BEACONS=[{x:165,z:25,name:'Farol das Ruínas'},{x:-165,z:35,name:'Farol do Lago'},{x:-120,z:-125,name:'Farol da Floresta'}];
function mkBeacon(b){b.y=groundY(b.x,b.z);const m=new THREE.Mesh(merge([[cyl(1.6,2,.6,6),'#8b98a3',[0,.2,0]],[cyl(.45,.9,4.6,4),'#5d7382',[0,2.6,0]]]),toonV);m.position.set(b.x,b.y,b.z);m.castShadow=true;WG.add(m);b.gem=new THREE.Mesh(new THREE.OctahedronGeometry(.75),new THREE.MeshBasicMaterial({color:'#ff6247'}));b.gem.position.set(b.x,b.y+5.9,b.z);b.beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,260,10,1,true),glowMat('#6fe6f5'));b.beam.position.set(b.x,b.y+136,b.z);b.beam.material.opacity=.4;b.beam.visible=false;WG.add(b.gem,b.beam);addCol(b.x,b.z,1.5)}
let CHESTS=[{x:183,z:18},{x:-168,z:42},{x:-205,z:-60},{x:95,z:-120},{x:225,z:130},{x:-60,z:215},{x:52,z:20}];
function mkChest(c){c.y=groundY(c.x,c.z);c.g=new THREE.Group();c.g.position.set(c.x,c.y,c.z);c.g.rotation.y=Math.atan2(-c.x,-c.z);const b=new THREE.Mesh(merge([[box(1.2,.6,.8),'#a5673f',[0,.3,0]],[box(1.26,.12,.86),'#e6b84f',[0,.56,0]],[box(.2,.25,.1),'#e6b84f',[0,.5,.43]]]),toonV);c.lid=new THREE.Mesh(merge([[box(1.2,.35,.8),'#b87448',[0,.17,.4]],[box(.14,.38,.84),'#e6b84f',[-.4,.18,.4]],[box(.14,.38,.84),'#e6b84f',[.4,.18,.4]]]),toonV);c.lid.position.set(0,.6,-.4);b.castShadow=c.lid.castShadow=true;c.g.add(b,c.lid);WG.add(c.g);addCol(c.x,c.z,.6,1)}
const CAMPS=[[14,62,1,'vv'],[-20,20,1,'vv'],[70,62,1,'vv'],[-88,62,1,'vva'],[55,5,1,'lll'],[165,40,3,'vav'],[185,8,3,'cv'],[-128,62,2,'vav'],[-190,85,2,'lll'],[-120,-112,3,'vav'],[-85,-70,2,'lll'],[-150,-150,4,'cll'],[60,-60,3,'vav'],[100,-125,4,'cva'],[-10,-105,3,'llll'],[0,-150,5,'vcv'],[225,120,4,'cla'],[-45,200,2,'vav']];
BEACONS.forEach(mkBeacon);CHESTS.forEach(mkChest);for(const c of[...BEACONS,...CHESTS])CLEAR.push({x:c.x,z:c.z,r:7});for(const c of CAMPS)CLEAR.push({x:c[0],z:c[1],r:9});plant();

const STYLE={player:{coat:'#26466b',trim:'#e8edf0',sleeve:'#e8edf0',glove:'#26466b',gloves:'#4a3a3a',pants:'#2c3440',boot:'#8a4b38',skin:'#ffe0cc',hair:'#dfe6ea',eye:'#1d7f96',steel:'#eaf6ff',blade:1.05,scarf:'#ff6247'},
 enemy:{armor:1,coat:'#5f7d78',trim:'#c99b52',sleeve:'#48615e',glove:'#394c4a',pants:'#394c4a',boot:'#48615e',skin:'#1c2626',hair:'#6f908a',eye:'#ff4a3d',steel:'#b9c4c0',blade:1.2,bw:.1}};
const NPCS=[{x:6,z:122,name:'Ilda, guarda do portão',s:{fem:1,style:'bob',out:'guard',coat:'#a8443a',trim:'#f0dcb8',sleeve:'#f0dcb8',hair:'#7a4630',eye:'#c9822e'},t:['Olha a espada deles. Quando ela brilhar em vermelho, o golpe já vem. Defenda bem nessa hora e eles ficam tontos.','Um inimigo tonto leva dano dobrado. Não desperdice.']},
 {x:-8,z:133,name:'Bento, cartógrafo',s:{style:'short',glasses:1,coat:'#4d7a4f',trim:'#f0e6c8',hair:'#dba84e',eye:'#3f8a5a',boot:'#6b4a38'},t:['São três faróis: nas ruínas a leste, no lago a oeste e na floresta a noroeste. Derrube os guardas e toque na pedra.','Dizem que há um baú na ilha do lago. E mais alguns onde a estrada não chega.']},
 {x:14.5,z:149.6,name:'Duma, ferreiro',go:'smith',s:{style:'short',beard:1,out:'apron',coat:'#6d5a52',trim:'#c9b89a',sleeve:'#e0b08c',skin:'#e0b08c',hair:'#4a3a34',eye:'#8a5a30',scale:1.06},t:[]},{x:-14.5,z:149.6,name:'Rute, mercadora',go:'shop',s:{fem:1,style:'long',out:'shawl',coat:'#c9862e',trim:'#fff0d2',over:'#8c4a30',sleeve:'#fff0d2',hair:'#c4683a',eye:'#4a9a6a',boot:'#6b4a38'},t:[]},
 {x:-4.1,z:122.2,name:'Kaya, espadachim',ally:1,s:{},t:['Você também vai subir? Sozinho ninguém passa do guardião.','Faz assim: você defende, eu entro. Quando seu parry encaixar, grito Switch e ataco. Vamos.']},
 {x:-4,z:151,name:'Padre Anselmo',go:'respec',s:{style:'short',beard:1,out:'guard',coat:'#fbf6ea',trim:'#e6b84f',sleeve:'#fbf6ea',pants:'#d8ccb0',hair:'#e8e8ee',eye:'#5a7ab0'},t:[]},
 {x:9,z:147,name:'Noa, sobrevivente',s:{fem:1,style:'twin',out:'dress',coat:'#5f9fc4',trim:'#ffffff',over:'#eaf4f8',sleeve:'#ffffff',hair:'#33364f',eye:'#3f7fd0',boot:'#5a4640'},t:['Já faz um mês. Ainda espero ouvir o despertador de casa.','Se você chegar lá em cima, conta pra gente como é o céu do outro lado.']}];
for(const n of NPCS){n.h=humanoid(n.ally?{...STYLE.player,fem:1,style:'pony',skirt:'#2f8478',coat:'#eef0ea',trim:'#2f9c8c',sleeve:'#eef0ea',gloves:'#2b5f58',pants:'#3b4350',hair:'#7c2f3a',eye:'#2f9c8c',scarf:0,blade:.95}:{...STYLE.player,scarf:0,blade:.7,...n.s});n.h.J.sw.visible=!!n.ally;n.pos=new V3(n.x,groundY(n.x,n.z),n.z);n.y=groundY(n.x,n.z);n.h.root.position.set(n.x,n.y,n.z);n.yaw=0;if(!n.ally)addCol(n.x,n.z,.4,2)}
