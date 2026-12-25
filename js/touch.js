'use strict';
// Controles de toque: analógico à esquerda, câmera arrastando à direita, botões de combate.
let TOUCH=false;
const IC={atk:'M5 19l3-3M7 14l3 3M9 15L20 4M20 4h-4M20 4v4',parry:'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',dodge:'M4 8h10a5 5 0 010 10H8M7 4L3 8l4 4',jump:'M12 20V6M6 11l6-6 6 6',lock:'M12 3v4M12 17v4M3 12h4M17 12h4M12 8a4 4 0 100 8 4 4 0 000-8z',bag:'M6 9h12l1 11H5zM9 9V7a3 3 0 016 0v2',log:'M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM9 9h6M9 13h6',ficha:'M12 3l2.6 5.6 6 .7-4.500 4.100 1.300 6L12 16.400 6.600 19.400l1.300-6L3.400 9.300l6-.700z',mate:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-4 3-6 6-6s6 2 6 6M17 8v6M14 11h6',pause:'M8 5v14M16 5v14'};
const tb=(id,l,f,cl='')=>{const b=el('button','tb '+cl);b.id='t-'+id;b.setAttribute('aria-label',l);b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+IC[id]+'"/></svg>';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(mode==='play')f()});return b};
const pad=$('touch'),stick=el('div','stick'),knob=el('i');stick.append(knob);stick.hidden=true;
pad.append(stick,tb('atk','Atacar',()=>press('atk'),'big'),tb('parry','Defender',()=>press('parry'),'mid'),tb('dodge','Esquivar',()=>press('dodge'),'mid'),tb('jump','Pular',()=>press('jump')),tb('lock','Travar mira',toggleLock),tb('pause','Pausar',()=>pause(),'top'),tb('bag','Mochila',()=>openPanel('inv'),'top'),tb('log','Diário',()=>openPanel('log'),'top'),tb('mate','Ir até o amigo',joinMate,'top'),tb('ficha','Ficha e atributos',()=>openPanel('ficha'),'top'));
let mv0=null,lk0=null;
const setStick=(x,y)=>{const d=Math.hypot(x,y),m=Math.min(d,56),a=d?1/d:0,q=Math.max(0,(m-9)/47);knob.style.transform=`translate(${x*a*m}px,${y*a*m}px)`;const X=x*a*q,Y=y*a*q;key.KeyD=Math.max(0,X);key.KeyA=Math.max(0,-X);key.KeyS=Math.max(0,Y);key.KeyW=Math.max(0,-Y);key.ShiftLeft=q>.82?1:0};
const endStick=()=>{mv0=null;stick.hidden=true;for(const k of['KeyW','KeyA','KeyS','KeyD','ShiftLeft'])key[k]=0};
pad.addEventListener('pointerdown',e=>{if(e.target!==pad||mode!=='play')return;e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch(_){}
 if(CINE.on&&CINE.s!=='walk'){interact();return}if(e.clientX<innerWidth*.45&&!mv0){mv0={id:e.pointerId,x:e.clientX,y:e.clientY};stick.hidden=false;stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px';setStick(0,0)}else if(!lk0)lk0={id:e.pointerId,x:e.clientX,y:e.clientY}});
pad.addEventListener('pointermove',e=>{if(mv0&&e.pointerId===mv0.id)setStick(e.clientX-mv0.x,e.clientY-mv0.y);else if(lk0&&e.pointerId===lk0.id){look((e.clientX-lk0.x)*2.3,(e.clientY-lk0.y)*1.8);lk0.x=e.clientX;lk0.y=e.clientY}});
const up=e=>{if(mv0&&e.pointerId===mv0.id)endStick();if(lk0&&e.pointerId===lk0.id)lk0=null};for(const t of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(t,up);
[...$('sk').children].forEach((d,i)=>d.addEventListener('pointerdown',e=>{if(!TOUCH||mode!=='play')return;e.preventDefault();i<4?press(i):heal()}));
for(const id of['act','talk'])$(id).addEventListener('pointerdown',e=>{if(!TOUCH||mode!=='play')return;e.preventDefault();interact()});
$('map').addEventListener('pointerdown',()=>{if(TOUCH)$('quest').classList.toggle('open')});
// a câmera acompanha a corrida quando ninguém a está arrastando
function touchCam(raw){if(!TOUCH||lk0||lock||!mv0||P.st!=='free')return;const d=angd(cy,P.yaw);if(Math.abs(d)<2.1&&Math.hypot(P.v.x,P.v.z)>3)cy+=d*damp(.75,raw)}
function setTouch(on){if(TOUCH===on)return;TOUCH=on;document.body.classList.toggle('touch',on);CONFIG.player.parry=on?.25:.18;if(on){fallback=false;edge=0;let q=null;try{q=localStorage.getItem('vespera-qt')}catch(e){}setQ(q||'leve')}else{endStick();size()}}
function fullscreen(){if(!TOUCH)return;const d=document.documentElement;try{const r=d.requestFullscreen&&!document.fullscreenElement&&d.requestFullscreen({navigationUI:'hide'});r&&r.then&&r.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}}
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')setTouch(true)},true);
if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches)setTouch(true);
