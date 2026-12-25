'use strict';
// Arena do boss, tipos de inimigo, itens, projéteis e marcas no chão.
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e};

// ---- arena (groundY devolve AR.y para x>1000)
const F1C=colliders;colliders=ARC;
{const p=[[cyl(25,25.5,1.4,40),'#cfd3dc',[0,-.7,0]],[cyl(25.4,14,16,14),'#8790a3',[0,-9.4,0]],[cyl(13,2,18,10),'#6f788c',[0,-26,0]],[cyl(17,17,.06,40),'#aeb6c6',[0,.02,0]],[cyl(15.6,15.6,.08,40),'#d9dce3',[0,.03,0]],[cyl(6,6,.1,6),'#8e97b0',[0,.04,0]],[cyl(5.2,5.2,.12,6),'#e3c27a',[0,.045,0]]];
 for(let i=0;i<14;i++){const a=(i+.5)/14*TAU,x=Math.sin(a)*23.6,z=Math.cos(a)*23.6;p.push([cyl(.85,1,11,10),'#dfe2ea',[x,5.5,z]],[box(2.6,.8,2.6),'#aeb6c6',[x,.4,z],[0,a,0]],[box(2.8,.8,2.8),'#aeb6c6',[x,11.2,z],[0,a,0]],[box(10.8,1.2,1.6),'#c5cad6',[Math.sin(a+TAU/28)*23.3,12.2,Math.cos(a+TAU/28)*23.3],[0,a+TAU/28,0]]);addCol(AR.x+x,AR.z+z,1.1,12)}
 for(let i=0;i<16;i++){const a=i*2.4,d=34+(i*7)%30;p.push([ico(1.5+i%4),'#8790a3',[Math.sin(a)*d,-6+(i*5)%22,Math.cos(a)*d],[i,i*2,0]])}
 const m=new THREE.Mesh(merge(p),toonV);m.position.set(AR.x,AR.y,AR.z);m.castShadow=m.receiveShadow=true;scene.add(m);
 const c=new THREE.Mesh(new THREE.CircleGeometry(850,40),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 w;uniform vec3 hor,cloud;uniform float time;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec2 p=(w.xz-vec2(2000.,0.))*.018+time*.02;float f=n(p)*.55+n(p*2.2)*.3+n(p*4.5)*.15;vec3 c=mix(hor*.72,cloud,smoothstep(.4,.44,f)*.45+smoothstep(.54,.58,f)*.55);c=mix(c,hor,smoothstep(150.,700.,length(w.xz-vec2(2000.,0.))));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));c.rotation.x=-Math.PI/2;c.position.set(AR.x,AR.y-42,AR.z);scene.add(c)}
colliders=F1C;
const exitGate=new THREE.Mesh(new THREE.TorusGeometry(1.7,.12,6,30),glowMat('#6fe6f5'));exitGate.position.set(AR.x,AR.y+1.9,AR.z+21);scene.add(exitGate);
const inArena=()=>P.pos.x>1000&&P.pos.x<2500;

// ---- barracas da cidade
function stalls(c1,c2){const p=[];for(const[x,c]of[[14.5,c1],[-14.5,c2]]){const s=Math.sign(x);p.push([box(3.6,1,1.2),'#8a5f42',[x,.5,8.2]],[box(4.2,.16,3),c,[x,3,9.4],[.2,0,0]]);for(const q of[-1.9,1.9])p.push([cyl(.09,.09,3,6),'#6a4634',[x+q,1.5,8.1]],[cyl(.09,.09,2.7,6),'#6a4634',[x+q,1.35,10.7]]);
  if(s>0)p.push([box(.9,.5,.5),'#4a5660',[x+3,.95,8.2]],[box(.5,.7,.4),'#38434c',[x+3,.35,8.2]]);else for(let i=0;i<4;i++)p.push([ico(.2,1),['#7df09a','#ffd84f','#ff7a52','#62c8ff'][i],[x-1.2+i*.8,1.2,8.2]]);addCol(x,140+8.2,1.7,2)}
 const m=new THREE.Mesh(merge(p),toonV);m.position.set(0,groundY(0,140),140);m.castShadow=m.receiveShadow=true;WG.add(m)}
stalls('#d9614c','#3f7f9c');

// ---- tipos de inimigo
K.shoot={w:{body:[0,-.9,0],head:[0,.8,0],aR:[-1.5,.75,0],fR:[0,0,0],aL:[-1.45,-.2,.2],fL:[-1.5,0,0],sw:[1.5,0,0],lR:[.3,0,0],kR:[.2,0,0],lL:[-.3,0,0],kL:[.3,0,0]},s:{body:[-.05,-.9,0],head:[0,.8,0],aR:[-1.55,.75,0],fR:[0,0,0],aL:[-1.2,0,1],fL:[-.6,0,0],sw:[1.5,0,0]}};
K.roar={w:{body:[-.35,0,0],head:[-.4,0,0],aR:[-.6,0,-1.3],fR:[-.5,0,0],aL:[-.6,0,1.3],fL:[-.5,0,0],sw:[.4,0,0],...LEG}};K.roar.s=K.roar.w;
const mv=(k,w,d,reach,arc,go,r,x)=>({k,w,a:.14,r,d,reach,arc,go,...x});
const SWEEP=mv('r2l',.8,1,5.4,1.35,7,.55),BACK=mv('l2r',.42,.9,5.4,1.35,8,.5),SLAM=mv('over',1.05,1.4,6,4,3,1.1,{mark:1}),LEAP=mv('over',1.25,1.5,6.5,4,0,1.2,{mark:1,leap:1}),NOVA=mv('roar',1.1,.8,0,0,0,.9,{bolts:14}),
 THR=mv('thrust',.62,1.2,6.6,.55,26,.7),THR2=mv('thrust',.36,1,6.6,.55,22,.35),SPIN=mv('l2r',.85,1.3,6.8,4,4,.9,{spin:1});
const pickR=a=>a[Math.random()*a.length|0];
const CH2=mv('l2r',.42,.9,2.9,1.1,6,.7),CH3=mv('over',.6,1.4,3.1,.7,8,1);
// dificuldade: vida, dano, preparo dos golpes, pausa entre golpes, atacantes ao mesmo tempo
const DIFF=[{n:'normal',mob:1.5,hp:1.2,dmg:1.25,w:1,cd:1,tok:2},{n:'difícil',mob:1.5,hp:2,dmg:2.2,w:.87,cd:.6,tok:3},{n:'implacável',mob:1.25,hp:2.6,dmg:3.1,w:.76,cd:.4,tok:4}];let D=DIFF[1];
// reforço de vida e dano: 'mob' vale para monstros comuns; chefes e chefes ocultos (E, M, F, T) usam BOSSUP
const BOSSUP=1.2,tough=T=>T.boss||'EMFT'.includes(T.k||'?')?BOSSUP:D.mob;
const TYPES={
 v:{name:'Vigia Oco',hp:1,dmg:1,xp:1,scale:1.14,rad:.4,h:2.55,near:4.6,run:6,kb:1,drop:.3,block:.3,pick:e=>{const q=Math.random();return q<.3?[E_MOVES[1]]:q<.5?[E_MOVES[0]]:q<.8||e.lvl<3?[E_MOVES[0],CH2]:[E_MOVES[0],CH2,CH3]}},
 a:{name:'Arqueiro Oco',hp:.7,dmg:.95,xp:1.2,scale:1.08,rad:.4,h:2.5,near:15,run:5.5,kb:1,drop:.35,ranged:1,sight:26,pick:()=>[mv('shoot',.95,1,0,0,0,1,{shot:1})]},
 l:{name:'Lobo de Cinza',hp:.55,dmg:.75,xp:.8,scale:1,rad:.5,h:1.75,near:5.2,run:8.6,kb:1.2,drop:.2,sight:23,beast:1,pick:()=>[mv('r2l',.5,1,2.1,1,15,.7,{a:.24})]},
 c:{name:'Colosso',hp:3.2,dmg:1.7,xp:3,scale:1.8,rad:.85,h:3.9,near:4.4,run:3.6,kb:0,drop:.8,armor:1,wide:1.25,pick:(e,d)=>[Math.random()<.5?mv('over',1.25,1.2,4.6,4,2,1.3,{mark:1}):mv('r2l',1,1,4,1.3,4,1)]},
 b:{name:'Halvar, Guardião do Andar 1',boss:1,armor:1,hp:6600,dmg:26,scale:2.4,rad:1.1,h:5.3,near:6.4,run:6.5,kb:0,
  pick(e,d){if(e.phase===3)return d>9?pickR([[THR],[THR,THR2],[LEAP]]):pickR([[THR2,THR2,THR],[SPIN],[SPIN,THR],[NOVA],[THR]]);if(d>9)return pickR([[LEAP],[NOVA],[LEAP]]);return e.phase===2?pickR([[SWEEP,BACK,SLAM],[SWEEP,BACK,SWEEP],[SLAM,BACK],[NOVA],[LEAP,SWEEP]]):pickR([[SWEEP],[SLAM],[SWEEP,BACK],[BACK,SLAM]])}}};
STYLE.archer={...STYLE.enemy,coat:'#75618f',hair:'#8d79a8',sleeve:'#574a6c',boot:'#574a6c',eye:'#ffcf4a',bow:1,blade:.5};
STYLE.colossus={...STYLE.enemy,coat:'#8c7a68',trim:'#5f9c8c',sleeve:'#6f6052',glove:'#54493f',pants:'#54493f',boot:'#6f6052',hair:'#a08d78',eye:'#7dffd0',steel:'#8d949c',blade:1.15,bw:.3};
STYLE.boss={...STYLE.enemy,coat:'#3d3a63',trim:'#e3b95c',sleeve:'#2c2a4a',glove:'#e3b95c',pants:'#2c2a4a',boot:'#3d3a63',hair:'#d8d5e6',eye:'#ff4a3d',steel:'#dfe3f2',blade:1.45,bw:.17,scarf:'#9c2f4c'};
function wolf(){const root=new THREE.Group(),J={hips:new THREE.Group()};root.add(J.hips);J.hips.position.y=.72;const f='#7d8794',d='#525c69';
 J.body=part([[cyl(.26,.22,.75,8),f,[0,.05,.22],[Math.PI/2,0,0]],[cyl(.22,.17,.6,8),d,[0,.03,-.35],[Math.PI/2,0,0]],[cone(.3,.5,7),d,[0,.18,.4],[-.9,0,0]],[cone(.2,.4,5),d,[0,.24,.05],[-1.1,0,0]]],J.hips,[0,0,0]);
 J.head=part([[box(.3,.28,.32),f,[0,.05,.1]],[box(.17,.15,.3),d,[0,-.02,.36]],[cone(.07,.22,4),d,[-.11,.28,.02]],[cone(.07,.22,4),d,[.11,.28,.02]],[box(.05,.05,.04),'#ff4a3d',[-.09,.09,.27]],[box(.05,.05,.04),'#ff4a3d',[.09,.09,.27]]],J.body,[0,.2,.66]);
 J.tail=part([[cone(.12,.7,6),d,[0,0,-.35],[-Math.PI/2,0,0]]],J.body,[0,.1,-.62]);J.legs=[];for(const[x,z]of[[-.17,.42],[.17,.42],[-.15,-.5],[.15,-.5]])J.legs.push(part([[cyl(.085,.05,.4,6),f,[0,-.16,0]],[cyl(.05,.045,.36,6),d,[0,-.5,.02]],[box(.11,.07,.18),d,[0,-.68,.05]]],J.body,[x,0,z]));
 const glow=new THREE.Mesh(ico(.32,1),glowMat('#ff5038'));glow.material.opacity=0;glow.position.z=.15;J.head.add(glow);scene.add(root);return{root,J,glow,beast:1,phase:rnd()*9,cur:{},tipZ:0}}
function animWolf(h,v,dt,t,e){const J=h.J,k=damp(16,dt),p=h.phase+=v*dt*1.5,A=clamp(v/8,0,1),m=e.st==='atk'?e.mv:null,pre=m&&e.at<m.w,go=m&&!pre&&e.at<m.w+m.a+.15;
 J.legs.forEach((l,i)=>{const q=go?(i<2?-1.3:1.2):pre?(i<2?-.35:.35):Math.sin(p+(i<2?0:2.6)+(i%2)*.7)*A;l.rotation.x+=(q-l.rotation.x)*k});const y=pre?.5:go?.95:.72+Math.abs(Math.sin(p))*.12*A;J.hips.position.y+=(y-J.hips.position.y)*k;const r=e.st==='stun'?.9:0;J.hips.rotation.z+=(r-J.hips.rotation.z)*k;J.body.rotation.x=pre?.18:go?-.2:Math.sin(p)*.12*A;J.head.rotation.x=pre?-.2:Math.sin(t*2+h.phase)*.05;J.tail.rotation.y=Math.sin(t*6+h.phase)*.3}
let makeBody=function(k){if(k==='l')return wolf();const h=humanoid(STYLE[{v:'enemy',a:'archer',c:'colossus',b:'boss'}[k]]);if(k==='a'){h.glow.geometry=ico(.17,1);h.glow.position.set(0,0,.2);h.glow.material.color.set('#ffcf4a')}
 if(k==='b'){for(let i=0;i<7;i++){const a=(i-3)*.42,c=new THREE.Mesh(merge([[cone(.045,.26+.1*(3-Math.abs(i-3))/3,4),'#e3b95c']]),toonV);c.position.set(Math.sin(a)*.2,.4,Math.cos(a)*.16);h.J.head.add(c)}
  h.w1=[...h.J.sw.children];const L=2.5,g=merge([[cyl(.035,.035,L,6),'#e3b95c',[0,0,L/2-.7],[Math.PI/2,0,0]],[cone(.15,.75,4),'#ffd9d0',[0,0,L-.45],[Math.PI/2,0,0],[.35,1,1]],[cone(.08,.4,4),'#ff8a72',[0,.16,L-.9],[Math.PI/2-.5,0,0]],[cone(.08,.4,4),'#ff8a72',[0,-.16,L-.9],[Math.PI/2+.5,0,0]]]);const gl=new THREE.Mesh(box(.12,.3,.95),h.glow.material);gl.position.z=L-.5;h.w2=[new THREE.Mesh(g,toonV),outl(g),gl];h.w2.forEach(m=>{m.visible=false;h.J.sw.add(m)});h.tips=[h.tipZ,L-.1];h.J.scarf.forEach((j,i)=>{j.scale.x=i?1.1:3;j.scale.z=i?1:1.6;j.rotation.x=i?.04:-1.15})}return h}
function setWeapon(h,two){h.w1.forEach(m=>m.visible=!two);h.w2.forEach(m=>m.visible=two);h.tipZ=h.tips[two?1:0]}

// ---- marcas de ataque em área
const marks=[];for(let i=0;i<8;i++){const g=new THREE.Group(),mk=(a,b,o)=>{const m=new THREE.Mesh(a?new THREE.RingGeometry(a,b,48):new THREE.CircleGeometry(b,48),new THREE.MeshBasicMaterial({color:'#ff3b28',transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:THREE.DoubleSide,fog:false}));m.rotation.x=-Math.PI/2;g.add(m);return m};mk(.95,1,.95);g.fill=mk(0,1,.32);g.visible=false;scene.add(g);marks.push(g)}let mki=0;
function mark(e,r,t,at){const m=marks[mki++%8];m.e=e;m.at=at;m.t=0;m.d=t;m.r=r;m.mv=e.mv;m.visible=true}
function updMarks(dt){for(const m of marks){if(!m.visible)continue;m.t+=dt;const p=m.at||m.e.pos;if(m.t>m.d||m.e.st!=='atk'||m.e.mv!==m.mv){m.visible=false;continue}m.position.set(p.x,groundY(p.x,p.z)+.14,p.z);m.scale.setScalar(m.r);m.fill.scale.setScalar(m.t/m.d)}}

// ---- projéteis de luz
const bolts=[];for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.2),glowMat('#ffcf4a'));m.scale.z=2.6;m.visible=false;scene.add(m);bolts.push({m,l:0,p:m.position,v:new V3})}
function shoot(e,yaw,sp,c,from,vy=0){const b=bolts.find(b=>b.l<=0);if(!b)return;b.l=3.2;b.e=e;b.mine=false;b.p.copy(from);b.v.set(Math.sin(yaw)*sp,vy,Math.cos(yaw)*sp);b.m.material.color.set(c);b.c=c;b.m.visible=true;b.m.rotation.set(0,yaw,0)}
function updBolts(dt){for(const b of bolts){if(b.l<=0)continue;b.l-=dt;b.p.addScaledVector(b.v,dt);let end=b.l<=0||b.p.y<groundY(b.p.x,b.p.z)+.1;for(const c of colAt(b.p.x,b.p.z))if(b.p.y<c.top&&Math.hypot(b.p.x-c.x,b.p.z-c.z)<c.r)end=true;
  if(b.mine){for(const e of enemies)if(e.st!=='dead'&&!e.imm&&Math.hypot(e.pos.x-b.p.x,e.pos.z-b.p.z)<e.T.rad+.5&&Math.abs(b.p.y-e.pos.y-1)<e.T.h){P.c=null;hitEnemy(e,{d:2,heavy:1});end=true;break}}
  else if(P.st!=='dead'&&Math.hypot(P.pos.x-b.p.x,P.pos.z-b.p.z)<.62&&b.p.y>P.pos.y-.1&&b.p.y<P.pos.y+1.9){
   if(P.st==='parry'&&P.t<CONFIG.player.parry){b.mine=true;b.l=3;const t=b.e.st!=='dead'?b.e.pos:null;b.v.multiplyScalar(-1.5);if(t){const d=Math.hypot(t.x-b.p.x,t.z-b.p.z)||1;b.v.set((t.x-b.p.x)/d*27,(t.y+1.1-b.p.y)/d*27,(t.z-b.p.z)/d*27)}b.m.material.color.set('#8ff3ff');ev('reflect',{});num(P.pos,'Devolvido!','#8ff3ff',1);wave(b.p,2,'#fff3cf',false);stop=.08;shake=.2;SFX.parry();P.inv=Math.max(P.inv,.2)}
   else if(P.inv<=0){hurt({pos:b.p.clone().addScaledVector(b.v,-.1),lvl:b.e.lvl,T:b.e.T,bolt:1},{d:b.e.T.boss?.8:1});end=true}}
  if(end){b.l=0;b.m.visible=false;burst(b.p,8,b.c,{v:4,life:.4})}}}
const clearBolts=()=>bolts.forEach(b=>{b.l=0;b.m.visible=false});

// ---- itens
const RAR=[['Comum','#7f959e'],['Incomum','#37a35a'],['Raro','#2f7fd6'],['Épico','#a44bcf'],['Lendário','#ee7f12']];
const SLOTS={arma:'Arma',elmo:'Cabeça',manto:'Traje',botas:'Botas',anel:'Anel'},NAMES={arma:['Lâmina','Espada','Montante'],elmo:['Tiara','Capuz','Elmo'],manto:['Manto','Casaco','Couraça'],botas:['Botas','Coturnos','Grevas'],anel:['Anel','Selo','Broche']},SUF=['de Treino','do Vigia','da Alvorada','do Eclipse','da Véspera'];
function rollRar(luck=0){const r=Math.random()-luck;return r<.012?4:r<.07?3:r<.22?2:r<.52?1:0}
function mkItem(lvl,rar=rollRar(),slot=pickR(Object.keys(SLOTS))){const q=(1+rar*.38)*(.92+Math.random()*.16),i={id:Math.random().toString(36).slice(2,9),slot,rar,lvl,up:0,name:pickR(NAMES[slot])+' '+SUF[rar],atk:0,hp:0,crit:0,vel:0};
 if(slot==='arma')i.atk=Math.round((3+lvl*2.1)*q);else if(slot==='manto')i.hp=Math.round((10+lvl*7)*q);else if(slot==='elmo')i.hp=Math.round((6+lvl*4)*q);else if(slot==='botas'){i.hp=Math.round((4+lvl*2.5)*q);i.vel=2+rar*2}else{i.crit=Math.round((2+lvl*.5)*q);i.atk=Math.round((1+lvl*.5)*q)}if(rar>2&&slot==='arma')i.crit=4+rar;return i}
const upm=i=>1+i.up*.12,istat=(i,k)=>i?Math.round((i[k]||0)*(k==='crit'||k==='vel'?1:upm(i))):0;
const eqs=k=>Object.values(S.eq).reduce((a,i)=>a+istat(i,k),0),price=i=>Math.round((8+i.lvl*5)*(1+i.rar*1.1)*(1+i.up*.3));
const UPC=[1,.95,.85,.75,.6,.5,.4,.3,.25,.2],upCost=i=>Math.round((18+i.lvl*7)*(1+i.up*.7)*(1+i.rar*.35));
const okItem=i=>i&&typeof i==='object'&&SLOTS[i.slot]&&RAR[i.rar]&&['lvl','up','atk','hp','crit'].every(k=>isFinite(i[k]));
function log(s,c,it){const d=el('div','panel',s);if(it){const m=el('img');m.src=iconOf(it);m.alt='';d.prepend(m)}if(c)d.style.borderLeft='6px solid '+c;$('log').append(d);while($('log').children.length>5)$('log').firstChild.remove();setTimeout(()=>d.remove(),4200)}
function addItem(i){if(S.inv.length>=30){S.gold+=price(i);log('Mochila cheia: '+iname(i)+' virou '+price(i)+' lumes');return}S.inv.push(i);log(iname(i),RAR[i.rar][1],i)}
const drops=[];function drop(pos,item){const c=RAR[item.rar][1],g=new THREE.Group(),a=itemModel(item.slot,kindOf(item),item.rar),b=new THREE.Mesh(new THREE.CylinderGeometry(.05,.12,3+item.rar*2,6,1,true),glowMat(c));b.position.y=1.5+item.rar;g.add(a,b);g.position.copy(pos);scene.add(g);drops.push({g,item,t:0});if(drops.length>25)rmDrop(0)}
function rmDrop(i){const d=drops.splice(i,1)[0];scene.remove(d.g);d.g.traverse(m=>m.geometry&&m.geometry.dispose());d.g.children[1].material.dispose()}
function updDrops(dt){for(let i=drops.length;i--;){const d=drops[i];d.t+=dt;d.g.rotation.y+=dt*2;d.g.position.y=groundY(d.g.position.x,d.g.position.z)+.6+Math.sin(d.t*3)*.12;if(d.t>.5&&d.g.position.distanceTo(P.pos)<2.4){addItem(d.item);SFX.ui();rmDrop(i)}}}

