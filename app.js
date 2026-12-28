import {createIdleRoom,isNight} from './room-idle.js';
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { decorate } from './desk-decor.js';
import { stylize } from './lowpoly-style.js';
import { createHoverOutline } from './hover-outline.js?v=art-pass-1';
import { buildNightStudio } from './night-studio.js?v=stage8';
import { addBlackCat } from './black-cat.js?v=stage8';
import { createDesktopUI } from './desktop-ui.js?v=stage4';
import { createRetroFilter } from './retro-filter.js?v=art-pass-1';
import { createArchiveCamera } from './archive-camera.js?v=stage3-flow';
import { createRoomAmbience } from './room-sound.js?v=stage8';
import { createWindowRain } from './window-rain.js?v=rain-room';
import { applyRetroGeometry } from './retro-geometry.js?v=lowpoly-20261113';

const $=s=>document.querySelector(s), scene=new THREE.Scene();
scene.background=new THREE.Color('#c7c3b9');
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;$('#scene').appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(37,innerWidth/innerHeight,.1,80);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,1.8,0);controls.enableDamping=true;controls.dampingFactor=.07;controls.minDistance=3;controls.maxDistance=30;controls.maxPolarAngle=Math.PI*.49;controls.minPolarAngle=.3;controls.enablePan=false;controls.screenSpacePanning=false;controls.enabled=false;controls.enableRotate=false;controls.enableZoom=false;controls.enableDamping=false;controls.minDistance=.5;
const model=new THREE.Group();model.name='Ataro_Original_Low_Poly_Studio';scene.add(model);
const hemi=new THREE.HemisphereLight('#fff9e9','#858577',2);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff3d6',3.4);sun.position.set(-4,7,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:25});sun.shadow.normalBias=.025;sun.shadow.bias=-.0003;sun.shadow.radius=3;scene.add(sun);
const fill=new THREE.DirectionalLight('#d6e7ef',.65);fill.position.set(5,4,2);scene.add(fill);
const mats={};function mat(color,roughness=.85,metalness=0){let key=color+roughness+metalness;return mats[key]??=new THREE.MeshStandardMaterial({color,roughness,metalness,flatShading:true});}
const ivory=mat('#d0cfc3'),wood=mat('#a48351'),dark=mat('#222823'),metal=mat('#525952',.45,.65),paper=mat('#e5dfc8'),wallmat=mat('#bab8b0');
function mesh(g,m,p,parent=model){let o=new THREE.Mesh(g,m);o.position.set(...p);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function box(w,h,d,x,y,z,m=ivory,p=model){return mesh(new THREE.BoxGeometry(w,h,d),m,[x,y,z],p);}
function cyl(rt,rb,h,x,y,z,m=dark,p=model,n=12){return mesh(new THREE.CylinderGeometry(rt,rb,h,n),m,[x,y,z],p);}
function rod(a,b,r=.02,m=metal,p=model,n=8){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);let o=mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),n),m,a.clone().add(b).multiplyScalar(.5).toArray(),p);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());return o;}
function group(name,key,x=0,y=0,z=0){let g=new THREE.Group();g.name=name;g.userData.key=key;g.position.set(x,y,z);model.add(g);if(key)objects[key]=g;return g;}
const objects={};
function texText(title,sub,bg='#3d504d',fg='#eadfc7'){let c=document.createElement('canvas');c.width=256;c.height=384;let x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,256,384);x.strokeStyle=fg;x.lineWidth=2;x.strokeRect(16,16,224,352);x.fillStyle=fg;x.font='14px Arial';x.fillText('ATARO / COLLECTION',28,45);x.font='26px Microsoft YaHei, Arial';let words=title.split('|');words.forEach((s,i)=>x.fillText(s,28,135+i*38));x.font='13px Arial';x.fillText(sub,28,330);let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;return t;}
const textureLoader=new THREE.TextureLoader();
const workImages=Array(8).fill('assets/work-placeholder.svg');
const textureCache=new Map();const textures=workImages.map(path=>{if(!textureCache.has(path)){const tx=textureLoader.load(path);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;textureCache.set(path,tx);}return textureCache.get(path);});
const coverPaths={crisis:'assets/cover-rise-and-crisis.svg',luxun:'assets/cover-lu-xun.svg',modern:'assets/cover-modern-warfare.svg',heroes:'assets/cover-company-of-heroes-2.svg',siege:'assets/cover-rainbow-six-siege.svg',loveSong:'assets/cover-love-song.svg',oneToSeven:'assets/cover-1234567.svg'};
const coverTextures=Object.fromEntries(Object.entries(coverPaths).filter(([key])=>['modern','siege','heroes'].includes(key)).map(([key,path])=>{const tx=textureLoader.load(path);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return [key,tx];}));
function plane(w,h,tx,x,y,z,p=model){return mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tx,roughness:.95,side:THREE.DoubleSide}),[x,y,z],p);}
function frame(w,h,tx,x,y,z,p=model){box(w+.1,h+.1,.075,x,y,z,dark,p);return plane(w,h,tx,x,y,z+.042,p);}

// Room shell, shallow platform, skirting and a window with a physical roller blind.
box(7,.12,5.8,0,-.07,.35,mat('#b8b7ad'));
box(7,4.8,.12,0,2.35,-2.05,wallmat);
box(7,.10,.08,0,.02,-1.95,mat('#94988d'));
let windowGroup=group('Window_blind',null,-2.04,3.18,-1.95);
box(1.6,1.76,.07,0,0,0,mat('#7c867f'),windowGroup);box(1.47,1.6,.02,0,0,.05,mat('#c8d0c3'),windowGroup);
box(1.64,.09,.16,0,.89,.08,dark,windowGroup);box(1.46,1.25,.035,0,.2,.09,mat('#b0aea4'),windowGroup);rod([-.71,-.48,.13],[.71,-.48,.13],.018,metal,windowGroup);rod([.86,.8,.12],[.86,-.6,.12],.006,paper,windowGroup);
// Desk is a modeled slab, four tapered wooden legs and support rails.
const desk=group('Desk',null,0,0,0);box(3.9,.115,1.5,0,1.56,0,ivory,desk);
for(const x of [-1.78,1.78])for(const z of [-.58,.58]){const leg=box(.12,1.48,.12,x, .76,z,wood,desk);leg.rotation.z=x*.013;}
rod([-1.78,.2,-.58],[-1.78,.2,.58],.05,wood,desk,4);rod([1.78,.2,-.58],[1.78,.2,.58],.05,wood,desk,4);box(3.52,.11,.08,0,1.37,-.59,wood,desk);
// Laptop: individually modeled keyboard, hinge, bezel and textured display.
let laptop=group('Laptop_AI_Creative','ai',-.12,1.65,-.27);box(.8,.055,.53,0,0,0,metal,laptop);box(.7,.012,.27,0,.034,-.06,dark,laptop);for(let r=0;r<4;r++)for(let c=0;c<11;c++)box(.046,.008,.043,-.3+c*.06,.045,-.16+r*.06,mat('#5f675e'),laptop);box(.25,.006,.11,0,.035,.16,mat('#949a8b'),laptop);
const screen=new THREE.Group();laptop.add(screen);screen.position.set(0,.02,-.245);screen.rotation.x=-.14;box(.81,.52,.04,0,.26,0,dark,screen);plane(.73,.435,textures[2],0,.27,.023,screen);
// Sketchbook, visible artwork and a pencil.
let drawing=group('Open_sketchbook','drawing',-.94,1.64,.3);drawing.rotation.y=-.15;box(.56,.035,.4,0,0,0,paper,drawing);let art=plane(.53,.37,textures[0],0,.022,0,drawing);art.rotation.x=-Math.PI/2;rod([.3,.04,-.15],[.37,.04,.18],.012,mat('#292e23'),drawing);cyl(.017,.0,.05,.375,.04,.20,wood,drawing);
// Camera with lens barrels, sensor glass, grip, viewfinder and controls.
let cam=group('Camera_photography','photo',-1.45,1.73,.2);cam.rotation.y=.18;box(.38,.23,.17,0,0,0,metal,cam);box(.09,.24,.19,-.15,0,.015,dark,cam);box(.16,.075,.14,.02,.15,0,dark,cam);let lens=cyl(.10,.105,.16,.03,0,.15,dark,cam);lens.rotation.x=Math.PI/2;let glass=cyl(.075,.075,.012,.03,0,.236,mat('#193a3a',.1,.55),cam);glass.rotation.x=Math.PI/2;cyl(.038,.038,.022,-.10,.137,.015,dark,cam);
// Turntable, rotating vinyl grooves and articulated tonearm.
let turn=group('Turntable_music','music',1.13,1.68,-.08);box(.95,.12,.69,0,0,0,dark,turn);box(.9,.012,.64,0,.067,0,metal,turn);const disc=new THREE.Group();disc.position.set(-.13,.09,0);turn.add(disc);cyl(.265,.265,.02,0,0,0,mat('#141815',.6),disc,40);for(let r=.11;r<.25;r+=.025){let ring=mesh(new THREE.TorusGeometry(r,.0016,3,40),metal,[0,.011,0],disc);ring.rotation.x=Math.PI/2;}cyl(.08,.08,.023,0,0,0,mat('#a04736'),disc,20);cyl(.008,.008,.043,0,.02,0,metal,disc);rod([.32,.11,-.22],[.32,.19,-.22],.025,metal,turn);rod([.32,.19,-.22],[.22,.18,.17],.012,metal,turn);box(.045,.035,.09,.20,.17,.20,dark,turn);box(.96,.62,.025,0,.36,-.34,new THREE.MeshStandardMaterial({color:'#d5d4bf',transparent:true,opacity:.18,roughness:.2,side:THREE.DoubleSide}),turn);for(let x of [-.35,.35])for(let z of [-.23,.23])cyl(.045,.045,.035,x,-.075,z,dark,turn);
// Headphones on desk.
let headphones=group('Headphones',null,.53,1.68,.38);let band=mesh(new THREE.TorusGeometry(.14,.018,5,14,Math.PI),dark,[0,.02,0],headphones);band.rotation.x=-Math.PI/2;for(let x of [-.14,.14])box(.055,.05,.095,x,.025,0,dark,headphones);
// Adjustable desk lamp.
let lamp=group('Desk_lamp',null,-1.5,1.64,-.48);cyl(.15,.16,.045,0,0,0,dark,lamp);rod([0,.02,0],[-.13,.45,0],.022,dark,lamp);rod([-.13,.45,0],[.19,.7,0],.02,dark,lamp);for(let a of [[0,.02,0],[-.13,.45,0],[.19,.7,0]])mesh(new THREE.SphereGeometry(.036,8,6),metal,a,lamp);let shade=cyl(.055,.15,.19,.22,.64,.015,dark,lamp);shade.rotation.z=.5;let bulb=cyl(.12,.12,.007,.264,.56,.015,new THREE.MeshStandardMaterial({color:'#ffe6ad',emissive:'#ffc875',emissiveIntensity:.5}),lamp);bulb.rotation.z=.5;
const deskLight=new THREE.PointLight('#ffc579',0,3,2);deskLight.position.set(-1.24,2.14,-.44);scene.add(deskLight);
// Ergonomic chair: five-star base, casters, gas lift, cushion, back slats and armrests.
const chair=group('Office_chair','about',0,0,1.36);chair.rotation.y=-.23;cyl(.07,.08,.55,0,.42,0,metal,chair);for(let i=0;i<5;i++){let a=i*Math.PI*2/5,x=Math.sin(a)*.50,z=Math.cos(a)*.50;rod([0,.2,0],[x,.11,z],.035,metal,chair);let wheel=cyl(.065,.065,.055,x,.065,z,dark,chair);wheel.rotation.z=Math.PI/2;}
box(.77,.16,.69,0,.85,0,dark,chair);box(.7,.09,.62,0,.96,.01,mat('#454d41'),chair);rod([-.28,.86,-.26],[-.3,1.66,-.35],.035,dark,chair);rod([.28,.86,-.26],[.3,1.66,-.35],.035,dark,chair);box(.72,.09,.09,0,1.67,-.34,dark,chair);box(.62,.07,.08,0,1.1,-.31,dark,chair);for(let i=0;i<8;i++)box(.035,.48,.038,-.245+i*.07,1.38,-.325,mat('#454b41'),chair);for(let x of [-.43,.43]){rod([x,.91,0],[x,1.2,-.03],.025,metal,chair);box(.1,.06,.45,x,1.23,.01,dark,chair);}
// Floor lamp.
const standing=group('Floor_lamp',null,-2.7,0,.30);cyl(.27,.29,.055,0,.055,0,metal,standing);rod([0,.06,0],[0,2.52,0],.025,metal,standing);cyl(.31,.36,.43,0,2.52,0,mat('#d7d3bf'),standing,16);
// Bass guitar: extruded silhouette, pickguard, neck, frets, bridge, strings and tuners.
const bass=group('Bass_guitar','music',-2.16,.22,.57);bass.rotation.z=-.11;bass.rotation.y=.20;
let shape=new THREE.Shape();shape.moveTo(0,0);shape.bezierCurveTo(-.40,-.02,-.38,.37,-.18,.55);shape.lineTo(-.15,.83);shape.lineTo(-.055,.57);shape.lineTo(.05,.57);shape.lineTo(.14,.85);shape.lineTo(.20,.48);shape.bezierCurveTo(.45,.30,.31,-.06,0,0);
mesh(new THREE.ExtrudeGeometry(shape,{depth:.10,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.025,bevelThickness:.025,curveSegments:5}),mat('#1d2724',.5),[0,0,0],bass);
box(.12,.98,.075,0,1.01,.045,wood,bass);box(.10,.98,.012,0,1.01,.092,mat('#4a3e2c'),bass);box(.14,.27,.075,.014,1.62,.04,wood,bass);box(.16,.035,.035,0,.18,.13,metal,bass);box(.20,.06,.025,0,.38,.13,paper,bass);box(.16,.05,.025,0,.29,.13,dark,bass);
for(let i=0;i<15;i++)box(.105,.008,.006,0,.58+i*.057,.104,metal,bass);for(let i=0;i<4;i++){rod([-.033+i*.022,.19,.151],[-.033+i*.022,1.7,.108],.0025,metal,bass,4);cyl(.026,.026,.055,i%2?-.10:.10,1.52+i*.06,.04,metal,bass,6);}rod([-.22,0,0],[-.34,-.17,.2],.022,metal,bass);rod([.22,0,0],[.34,-.17,.2],.022,metal,bass);
// Floating shelf and individually bound books.
const shelf=group('Bookshelf','books',-.1,3.06,-1.74);box(1.75,.085,.40,0,0,0,wood,shelf);for(let x of [-.58,.58])box(.055,.25,.28,x,-.13,-.025,metal,shelf);

// Real framed artwork and three-dimensional poster boards.
const graphics=group('Graphic_design_board','graphic',-.83,2.43,-1.89);frame(.53,.80,textures[4],-.21,0,0,graphics);frame(.32,.8,textures[5],.31,0,.025,graphics);
const games=group('Game_posters','games',2.07,2.90,-1.87);frame(.83,1.13,coverTextures.siege,0,0,0,games);frame(.53,.75,coverTextures.heroes,.89,-.14,0,games);frame(.55,.75,coverTextures.modern,-.81,-.15,0,games);
// VHS rack, each tape has a real spine, case and printed cover.
const videos=group('VHS_film_collection','films',2.6,.64,-.38);box(.73,.07,.7,0,-.49,0,wood,videos);for(let x of [-.3,.3])box(.06,1.1,.6,x,0,0,wood,videos);box(.73,.065,.7,0,.56,0,wood,videos);box(.73,.045,.7,0,-.04,0,wood,videos);
['LA LA|LAND','LE SILENCE|DE LA MER','HACHI'].forEach((title,i)=>{let x=-.21+i*.21;box(.17,.38,.28,x,.18,.08,dark,videos);plane(.165,.37,texText(title,['FILM','2004','US EDITION'][i],['#514369','#526478','#795644'][i]),x,.18,.224,videos);});
// Two record sleeves with their own artwork; each vinyl peeks out of its sleeve.

// A physical paper contact card.
const contact=group('Resume_card','about',.72,1.644,.5);let card=plane(.29,.19,texText('ATARO','PROFILE / CONTACT','#ded8bc','#293a2c'),0,0,0,contact);card.rotation.x=-Math.PI/2;

const decor=decorate({model,scene,box,cyl,rod,mesh,mat,plane,group,frame,texText,textures,desk,laptop,drawing,cam,turn,headphones,lamp,chair,standing,bass,shelf,graphics,games,videos,contact,windowGroup,wood,ivory,wallmat,hemi,sun,fill,deskLight});
const retro=stylize({model,scene,chair,laptop,wood,ivory,wallmat,renderer,hemi,sun,fill,deskLight});
const kitten=addBlackCat(chair);objects.cat=kitten.cat;
const practical=buildNightStudio({model,scene,box,cyl,rod,mesh,mat,plane,group,texText,textures,desk,laptop,chair,kitten,cam,drawing,turn,headphones,lamp,shelf,graphics,games,videos,contact,hemi,sun,fill,deskLight,renderer});
applyRetroGeometry(model);
const hoverOutline=createHoverOutline(renderer,scene,camera,model);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const archiveCamera=createArchiveCamera(camera,controls,reduced);
const retroFilter=createRetroFilter($('#panel-content'));
// Mouse drag orbits the fixed workstation shot by at most 15 degrees on each axis.
const orbitLimit=THREE.MathUtils.degToRad(15);
let orbitBase=null,orbitYaw=0,orbitPitch=0,orbitTargetYaw=0,orbitTargetPitch=0,orbitDrag=null;
function applyOrbit(){
  if(!orbitBase)return;
  const spherical=new THREE.Spherical().setFromVector3(orbitBase.clone().sub(controls.target));
  spherical.theta+=orbitYaw;
  spherical.phi=THREE.MathUtils.clamp(spherical.phi+orbitPitch,.15,Math.PI-.15);
  camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));
  camera.lookAt(controls.target);
}
function updateOrbit(dt){
  if(!orbitBase||archiveCamera.busy)return;
  const ease=reduced?1:1-Math.exp(-dt*12);
  const nextYaw=orbitYaw+(orbitTargetYaw-orbitYaw)*ease;
  const nextPitch=orbitPitch+(orbitTargetPitch-orbitPitch)*ease;
  if(Math.abs(nextYaw-orbitYaw)+Math.abs(nextPitch-orbitPitch)<.00001)return;
  orbitYaw=nextYaw;orbitPitch=nextPitch;applyOrbit();updateHover();
}

function captureOrbit(){orbitBase=camera.position.clone();orbitYaw=orbitPitch=orbitTargetYaw=orbitTargetPitch=0;orbitDrag=null;}
objects.all=laptop;
const shotFor = (object,key) => object?.userData.shot || ({
  CRT_portfolio:'monitor', Mechanical_keyboard:'keyboard', Wired_mouse:'mouse'
})[object?.name] || key;
let panelRequest=0,closing=false;
function presentPanel(){
  retroFilter.setDetailMode(false);
  const panel=$('#panel'), switching=panel.open;closing=false;panel.classList.remove('leaving');
  document.body.classList.remove('archive-travel');document.body.classList.add('archive-open');
  $('#journey').textContent='';
  updateConsoleHelp();
  if(!panel.open)panel.showModal();
  $('#panel-content .category-card[aria-pressed=true], #panel-content .work, #panel-content .category-card, #panel-content .contact-email')?.focus({preventScroll:true});
  const surface=switching?$('#panel-content'):panel;
  surface.getAnimations().forEach(a=>a.cancel());
  if(!reduced)surface.animate(switching?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:switching?120:180,easing:'ease-out'});
}
async function closePanel(){
  if(closing)return;closing=true;const request=++panelRequest;
  const panel=$('#panel');panel.classList.add('leaving');
  if(panel.open&&!reduced)await panel.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(6px)'}],{duration:120,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});
  if(request!==panelRequest)return;
  panel.close();retroFilter.setDetailMode(false);panel.getAnimations().forEach(a=>a.cancel());panel.classList.remove('leaving');
  activePanel=null;activeWork=null;document.body.classList.remove('archive-open','archive-travel');$('#journey').textContent='';
  history.replaceState(null,'',location.pathname+location.search);
  await archiveCamera.restore();closing=false;
}
$('#panel').addEventListener('cancel',e=>{e.preventDefault();if(activeWork!==null)$('#panel-content [data-back]').click();else closePanel();});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#panel').open&&archiveCamera.phase==='approaching'){e.preventDefault();closePanel();}});
let lang=localStorage.getItem('ataro-lang')==='en'?'en':'zh',night=isNight(),pixel=true,hoverKey='',pointerDown=null,closeup=false;
const titles={cat:['小黑猫','Black cat'],blinds:['百叶窗 · 点击开关','Blinds · toggle'],'task-light':['桌灯 · 点击开关','Desk lamp · toggle'],'wall-light':['壁灯 · 点击开关','Wall lamp · toggle'],'globe-light':['氛围灯 · 点击开关','Accent lamp · toggle'],drawing:['绘画设计','Illustration'],ai:['AI 创意','AI Creative'],graphic:['平面设计','Graphic Design'],photo:['摄影后期','Photography'],books:['我的书架','My Bookshelf'],films:['电影收藏','Film Collection'],games:['电子游戏','Video Games'],music:['音乐收藏','Music Collection'],about:['关于我','About Me'],contact:['联系我','Contact'],all:['作品总览','Portfolio']};
const workCategories=['all','drawing','graphic','photo','ai'];
const names=[['绘画作品 01','Illustration 01'],['绘画作品 02','Illustration 02'],['AI 作品 01','AI Work 01'],['AI 作品 02','AI Work 02'],['平面设计作品 01','Graphic Design 01'],['平面设计作品 02','Graphic Design 02'],['摄影作品 01','Photography 01'],['摄影作品 02','Photography 02']];
const workNotes=Array.from({length:8},()=>['图片与项目说明更新中。','Image and project details are being updated.']);
const loc=a=>a[lang==='zh'?0:1],t=(a,b)=>lang==='zh'?a:b;let activePanel=null,activeWork=null;
const weather=createWindowRain(model);
model.getObjectByName('Lowpoly_night_city')?.children.filter(item=>item.isPoints).forEach(item=>item.visible=false);
const roomSound=createRoomAmbience();
const desktopUI=createDesktopUI(open,t,practical);
function updateText(){document.documentElement.lang=lang==='zh'?'zh-CN':'en';practical.setLanguage(lang);$('#subtitle').textContent=t('视觉创意设计','Visual Creative Design');$('#brand-fields').textContent=t('Visual Creative Design','');$('nav').ariaLabel=t('主导航','Navigation');$('#index').textContent=t('作品','Work');$('#about').textContent=t('关于','About');$('#contact').textContent=t('联系','Contact');$('#lang').textContent=t('EN','中文');updateHint();$('#reset').textContent=t('工作台','Studio view');$('#camera-mode').textContent=t('小猫近景','Cat close-up');$('#reset').setAttribute('aria-pressed',String(!closeup));$('#camera-mode').setAttribute('aria-pressed',String(closeup));$('#lighting').textContent=night?t('日间','Day'):t('夜晚','Night');$('#pixel').textContent=t('PS2 滤镜','PS2 filter');$('#close').ariaLabel=t('关闭','Close');document.querySelectorAll('[data-key]').forEach(b=>b.textContent=loc(titles[b.dataset.key]));desktopUI.refresh();}
function reset(){++panelRequest;archiveCamera.cancel();document.body.classList.remove('archive-travel');$('#journey').textContent='';closeup=false;practical.frame(camera,controls,innerWidth,innerHeight,closeup);captureOrbit();updateText();}
$('#camera-mode').onclick=()=>{++panelRequest;archiveCamera.cancel();document.body.classList.remove('archive-travel');$('#journey').textContent='';closeup=true;practical.frame(camera,controls,innerWidth,innerHeight,closeup);captureOrbit();updateText();};
const propActions=new Map();
function reactProp(key){if(reduced)return;const object={drawing,photo:cam,ai:objects.ai,graphic:graphics}[key];if(object)propActions.set(object,{base:object.quaternion.clone(),elapsed:0});}
function categoryTabs(key){return `<div class="category-tabs" role="group" aria-label="${t('作品分类','Work categories')}">${workCategories.map(category=>`<button type="button" data-category="${category}" aria-pressed="${String(key===category)}">${loc(titles[category])}</button>`).join('')}</div>`;}
// Small, original pixel glyphs for the four folders.
const folderArt={
  drawing:'M2 13V10H4V8H6V6H8V4H10V2H13V3H14V6H12V8H10V10H8V12H6V14H2Z M4 10V12H6V10Z M9 5V6H10V7H11V6H10V5Z',
  graphic:'M1 2H11V5H15V14H5V11H1Z M3 4V9H5V5H9V4Z M7 7V9H9V7Z M11 7V11H7V12H13V7Z',
  photo:'M1 5H4V3H10V5H15V13H1Z M5 7V11H6V12H10V11H11V7H10V6H6V7Z M7 8H9V10H7Z M12 6V7H14V6Z',
  ai:'M6 2H8V5H9V6H10V7H13V9H10V10H9V11H8V14H6V11H5V10H4V9H1V7H4V6H5V5H6Z M12 1H13V2H14V3H13V4H12V3H11V2H12Z M6 7V9H8V7Z'
};
function categoryCards(key){
  return '<div class="category-grid">'+workCategories.slice(1).map(category=>
    `<button class="category-card" data-category="${category}" aria-pressed="${key===category}">
      <svg viewBox="0 0 16 16" aria-hidden="true" class="folder-glyph" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="${folderArt[category]}"/></svg>
      <span class="category-copy"><strong>${loc(titles[category])}</strong></span></button>`
  ).join('')+'</div>';
}
async function open(key,travel=true,playSound=true,source=null){clearHover();if(playSound&&key!=='cat')roomSound.effect(key==='all'?'ai':key);if(key==='blinds'){const closed=practical.toggleBlinds();roomSound.setRainReduced(closed);$('#start-blinds')?.setAttribute('aria-pressed',String(closed));updateHover();return;}if(key==='cat'){roomSound.setTypingEnabled(false);kitten.react(reduced,camera);void roomSound.meow(.7);return;}if(practical.has(key)){practical.toggle(key);return;}
if(closing&&$('#panel').open)return;
if(travel&&!$('#panel').open){
  reactProp(key);
  orbitTargetYaw=orbitYaw;orbitTargetPitch=orbitPitch;orbitDrag=null;
  const request=++panelRequest;document.body.classList.add('archive-travel');
  $('#journey').textContent=t('走近 · ','Approaching · ')+loc(titles[key]);
  if(!await archiveCamera.focus(shotFor(source,key))||request!==panelRequest)return;
}
activePanel=key;activeWork=null;$('#panel').dataset.section=key;let indexes={drawing:[0,1],ai:[2,3],graphic:[4,5],photo:[6,7]}[key]?.filter(i=>workImages[i]&&!workImages[i].endsWith('work-placeholder.svg'));
const empty=workCategories.includes(key)&&!indexes?.length;
$('#panel').classList.toggle('folders',empty);
let html=`<div class="eyebrow">MY DOCUMENTS / ATARO</div><h1 id="panel-title">${loc(titles[key])}</h1><p class="archive-intro">${empty?t('作品更新中。','Portfolio updates in progress.'):indexes||key==='about'?'':key==='contact'?t('欢迎就设计与影像项目与我联系。','Get in touch about design and image-making projects.'):''}</p>`;
if(empty)html+=categoryCards(key);
else if(indexes)html+=categoryTabs(key)+`<div class="grid">${indexes.map(i=>`<button class="work" data-work="${i}" style="--order:${indexes.indexOf(i)}"><div class="work-image"><img src="${workImages[i]}" alt="${loc(names[i])}"></div><span><small>${String(i+1).padStart(2,'0')} /</small> ${loc(names[i])}<b aria-hidden="true">▸</b></span></button>`).join('')}</div>`;
else if(key==='contact')html+=`<div class="contact-card"><div class="contact-label">EMAIL / ${t('项目合作','PROJECT ENQUIRIES')}</div><a class="contact-email" href="mailto:1245319472@qq.com">1245319472@qq.com ↗</a><div class="contact-actions"><button type="button" data-copy-email>${t('复制邮箱','Copy email')}</button><span id="copy-status" role="status" aria-live="polite"></span></div><p>${t('可以向我介绍你的项目、合作方式与预计时间，我会通过邮件回复。','Tell me about your project, collaboration and timing. I will reply by email.')}</p></div>`;
else if(key==='about')html+=`<div class="about-intro"><p>${t('我是沈智键，创作涉及绘画、摄影后期、平面设计与 AI 创意。我关注画面的情绪，也在意它能否清楚传达信息。','I’m Shen Zhijian. My work spans illustration, photography, graphic design and AI-assisted creation. I care about the mood of an image and how clearly it communicates.')}</p><p>${t('创作之外，喜欢 Bass、唱歌、电影、阅读和电子游戏。','Outside my practice: bass, singing, films, books and games.')}</p></div><div class="about-grid"><section><h2>${t('目前工作','Current work')}</h2><p><strong>${t('品牌运营 · 深圳市玛布瑞克科技有限公司','Brand operations · MBRK Technology')}</strong><small>2026.06 — ${t('至今','present')}</small></p><p>${t('参与包装与品牌形象设计、宣传片剪辑、网站制作及上线、素材拍摄。','Working across packaging, brand identity, promotional editing, website production and photography.')}</p></section><section><h2>${t('此前经历','Previous work')}</h2><p><strong>${t('全媒体运营 · 深圳市同人益有管理顾问有限公司','Multimedia operations · Tongren Yiyou')}</strong><small>2025.12 — 2026.06</small></p><p>${t('参与视频拍摄与剪辑、海报设计、IP 形象设计及网站制作。','Worked on video production, posters, character identity and websites.')}</p></section><section><h2>${t('创作工具','Creative tools')}</h2><p>Photoshop · Lightroom · CSP · Stable Diffusion · Premiere · DaVinci Resolve</p></section><section><h2>${t('联系','Contact')}</h2><a href="mailto:1245319472@qq.com">1245319472@qq.com ↗</a></section></div>`;
else{const lists={books:[['兴盛与危机','兴盛与危机',t('金观涛','Jin Guantao'),coverPaths.crisis],['鲁迅集','Collected Works of Lu Xun',t('鲁迅','Lu Xun'),coverPaths.luxun]],films:[['爱乐之城','La La Land',''],['沉静如海','Le Silence de la mer','2004'],['忠犬八公','Hachi: A Dog’s Tale',t('美国版','US version')]],games:[['使命召唤16','Call of Duty: Modern Warfare','',coverPaths.modern],['英雄连2','Company of Heroes 2','',coverPaths.heroes],['彩虹六号：围攻','Rainbow Six Siege','',coverPaths.siege]],music:[['Love Song','Love Song',t('方大同','Khalil Fong'),coverPaths.loveSong],['1234567','1234567',t('方大同','Khalil Fong'),coverPaths.oneToSeven]]};html+=`<div class="collection-shelf collection-${key}">`+lists[key].map((row,index)=>`<div class="collection-item">${row[3]?`<img class="collection-object collection-cover" src="${row[3]}" alt="${loc(row)}${t('封面',' cover')}" loading="lazy">`:`<span class="collection-object" style="--item-order:${index}" aria-hidden="true"></span>`}<div class="collection-copy"><strong>${loc(row)}</strong><div>${row[2]}</div></div></div>`).join('')+'</div>';}
$('#panel-content').innerHTML=html;$('#panel').scrollTop=0;presentPanel();$('#tooltip').style.display='none';history.replaceState(null,'',location.pathname+location.search+'#'+encodeURIComponent(key));}
$('#panel-content').addEventListener('click',async e=>{const category=e.target.closest('[data-category]');if(category){const next=category.dataset.category;open(next===activePanel?'all':next);$('#panel-content [data-category="'+next+'"]')?.focus({preventScroll:true});return;}const copy=e.target.closest('[data-copy-email]');if(copy){try{await navigator.clipboard.writeText('1245319472@qq.com');$('#copy-status').textContent=t('已复制','Copied');}catch{$('#copy-status').textContent=t('请长按邮箱地址复制','Select the email address to copy');}return;}let b=e.target.closest('[data-work]');if(b){roomSound.effect('books');activeWork=+b.dataset.work;showWork(activeWork);}if(e.target.closest('[data-back]')){roomSound.effect('books');const previous=activeWork;open(activePanel,false,false);document.querySelector(`[data-work="${previous}"]`)?.focus({preventScroll:true});}});
function showWork(i){activeWork=i;retroFilter.setDetailMode(true);$('#panel-content').innerHTML=`<button data-back>← ${t('返回','Back')}</button><h1 id="panel-title">${loc(names[i])}</h1><div class="case-layout"><div class="case-media"><img class="full-image" src="${workImages[i]}" alt="${loc(names[i])}"></div><aside class="case-info"><div class="eyebrow">${t('作品档案','PROJECT FILE')} / ${String(i+1).padStart(2,'0')}</div><h2>${loc(titles[i<2?'drawing':i<4?'ai':i<6?'graphic':'photo'])}</h2><p>${loc(workNotes[i])}</p><p class="muted">${t('新作品将陆续在此展示。','New work will be shown here soon.')}</p></aside></div>`;if(!reduced)$('#panel-content').animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:220});$('#panel').scrollTop=0;updateConsoleHelp();$('#panel-content [data-back]').focus({preventScroll:true});history.replaceState(null,'',location.pathname+location.search+'#'+encodeURIComponent(activePanel)+'/'+String(i+1).padStart(2,'0'));}
function updateConsoleHelp(){
  const count=document.querySelectorAll('#panel-content .work').length;
  $('#console-help').innerHTML=`<span><kbd>← → ↑ ↓</kbd>${t('选择','SELECT')}</span><span><kbd>ENTER</kbd>${t('确认','CONFIRM')}</span><span><kbd>ESC</kbd>${activeWork===null?t('关闭','CLOSE'):t('返回','BACK')}</span><span class="archive-count">${count?String(count).padStart(2,'0')+' '+t('个作品','WORKS'):'ATARO / ARCHIVE'}</span>${activeWork!==null?`<span class="original-label">${t('原画预览','ORIGINAL VIEW')}</span>`:`<button data-retro-toggle aria-pressed="${pixel}">${t('滤镜','FILTER')} ${pixel?'ON':'OFF'}</button>`}`;
}
// Arrow-key navigation supplements native Tab / Enter and pointer controls.
document.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
  const focused=document.activeElement;
  const container=focused?.closest('.grid,.category-grid,.category-tabs,.shortcuts,header nav,.tools')||(focused===document.body&&!$('#panel').open?$('header nav'):null);
  if(!container)return;
  const buttons=[...container.querySelectorAll('button:not(:disabled)')],index=buttons.indexOf(focused);
  if(!buttons.length)return;
  if(index<0){e.preventDefault();buttons[0].focus();return;}
  e.preventDefault();
  const columns=container.matches('.grid,.category-grid,.shortcuts')?getComputedStyle(container).gridTemplateColumns.split(' ').length:1;
  let step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:e.key==='ArrowUp'?-columns:columns;
  const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+step+buttons.length)%buttons.length;
  buttons[next].focus({preventScroll:true});buttons[next].scrollIntoView({block:'nearest',inline:'nearest'});
});
$('#close').onclick=closePanel;$('#panel').addEventListener('click',e=>{if(e.target===$('#panel')){const r=$('#panel').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel();}});
$('#index').onclick=()=>open('all');$('#about').onclick=()=>open('about');$('#contact').onclick=()=>open('contact');document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>open(b.dataset.key));$('#lang').onclick=()=>{lang=lang==='zh'?'en':'zh';localStorage.setItem('ataro-lang',lang);updateText();if($('#panel').open){let i=activeWork;open(activePanel,false);if(i!==null){activeWork=i;showWork(i);}}};
$('#reset').onclick=reset;function setMood(value){night=value;practical.applyMood(night);document.body.classList.toggle('night',night);updateText();}
const idleRoom=createIdleRoom(practical,kitten,roomSound,reduced,setMood);
$('#lighting').onclick=()=>idleRoom.selectMood(!night);
function updateHint(){
  $('#hint').textContent=innerWidth<760?t('轻触物件探索','Tap objects to explore'):t('点击物件探索 · 拖动视角 · Esc 返回','Click to explore · Drag to look around · Esc to return');
}
function resize(reframe=true){updateHint();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  // A real low-resolution frame buffer, enlarged with nearest-neighbor sampling.
  const ratio=pixel?Math.min(.75,480/innerHeight,960/innerWidth):Math.min(devicePixelRatio,1.6);
  renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight);
  renderer.domElement.style.imageRendering=pixel?'pixelated':'auto';
  retroFilter.setEnabled(pixel);
  if(reframe){practical.frame(camera,controls,innerWidth,innerHeight,closeup);captureOrbit();archiveCamera.resize();}
}
function toggleRetro(){pixel=!pixel;$('#pixel').setAttribute('aria-pressed',String(pixel));resize(false);if($('#panel').open)updateConsoleHelp();}
$('#pixel').onclick=toggleRetro;
$('#console-help').addEventListener('click',e=>{if(e.target.closest('[data-retro-toggle]')){toggleRetro();$('#console-help [data-retro-toggle]').focus({preventScroll:true});}});
window.addEventListener('resize',resize);
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();function pick(x,y){let r=renderer.domElement.getBoundingClientRect();mouse.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);let hits=ray.intersectObject(model,true);if(!hits.length)return null;let node=hits[0].object;while(node&&node!==model){if(node.userData.key)return node;node=node.parent;}return null;}
function hit(x,y,touch=false){const direct=pick(x,y)?.userData.key;if(direct||!touch)return direct||null;
  const bounds=new THREE.Box3(),center=new THREE.Vector3(),screen=new THREE.Vector3();let nearest=null,distance=22;
  for(const key of ['all','drawing','photo','ai','graphic','books','films','games','music','blinds','cat']){
    const object=objects[key];if(!object)continue;bounds.setFromObject(object);bounds.getCenter(center);screen.copy(center).project(camera);
    if(screen.z<-1||screen.z>1)continue;
    const cx=(screen.x+1)*innerWidth/2,cy=(1-screen.y)*innerHeight/2,d=Math.hypot(x-cx,y-cy);
    if(d<distance&&pick(cx,cy)?.userData.key===key){distance=d;nearest=key;}
  }
  return nearest;
}
function clearHover(){clearTimeout(hoverTimer);hoverOutline.clear();hoverKey='';$('#tooltip').style.display='none';renderer.domElement.style.cursor='default';}
let pointerPosition=null,hoverTimer=null;
function updateHover(){if(!pointerPosition||pointerDown||archiveCamera.busy||$('#panel').open){clearHover();return;}const {x,y}=pointerPosition;const target=pick(x,y),key=target?.userData.key||'';hoverOutline.setTarget(target);renderer.domElement.style.cursor=target?'pointer':'default';const tip=$('#tooltip');if(key!==hoverKey){clearTimeout(hoverTimer);tip.style.display='none';hoverKey=key;if(key)hoverTimer=setTimeout(()=>{if(hoverKey!==key||!pointerPosition||$('#panel').open)return;tip.textContent=loc(titles[key]);tip.style.display='block';},150);}if(key){tip.style.left=Math.min(innerWidth-190,x+16)+'px';tip.style.top=Math.min(innerHeight-45,y+16)+'px';}}
renderer.domElement.addEventListener('pointerdown',e=>{pointerDown={x:e.clientX,y:e.clientY};if(e.pointerType==='mouse'&&!archiveCamera.busy&&!$('#panel').open)orbitDrag={x:e.clientX,y:e.clientY,yaw:orbitTargetYaw,pitch:orbitTargetPitch};clearHover();});
renderer.domElement.addEventListener('pointerup',e=>{if(pointerDown&&Math.hypot(e.clientX-pointerDown.x,e.clientY-pointerDown.y)<6){let key=hit(e.clientX,e.clientY,e.pointerType==='touch');if(key)open(key,true,true,pick(e.clientX,e.clientY));}pointerDown=null;orbitDrag=null;});
renderer.domElement.addEventListener('pointermove',e=>{pointerPosition=e.pointerType==='touch'?null:{x:e.clientX,y:e.clientY};if(orbitDrag){const scale=orbitLimit/(Math.min(innerWidth,innerHeight)*.65);orbitTargetYaw=THREE.MathUtils.clamp(orbitDrag.yaw-(e.clientX-orbitDrag.x)*scale,-orbitLimit,orbitLimit);orbitTargetPitch=THREE.MathUtils.clamp(orbitDrag.pitch+(e.clientY-orbitDrag.y)*scale,-orbitLimit,orbitLimit);}updateHover();});
renderer.domElement.addEventListener('pointerleave',()=>{pointerPosition=null;pointerDown=null;orbitDrag=null;clearHover();});
renderer.domElement.addEventListener('pointercancel',()=>{pointerPosition=null;pointerDown=null;orbitDrag=null;clearHover();});
window.addEventListener('blur',()=>{pointerPosition=null;pointerDown=null;orbitDrag=null;clearHover();});
controls.addEventListener('change',updateHover);
controls.enableDamping=false;
document.body.classList.add('cinematic');setMood(night);$('#pixel').setAttribute('aria-pressed','true');resize();reset();updateText();let clock=new THREE.Clock();renderer.setAnimationLoop(()=>{if(document.hidden){clock.getDelta();return;}const dt=Math.min(clock.getDelta(),.05);archiveCamera.update(dt);updateOrbit(dt);controls.update();idleRoom.update(performance.now(),archiveCamera.busy||!$('#start-menu').hidden);practical.update(dt);kitten.update(dt,reduced);weather.update(dt,reduced);roomSound.update(dt,kitten,reduced);for(const [object,action] of propActions){action.elapsed+=dt;const t=Math.min(1,action.elapsed/.12),angle=Math.sin(t*Math.PI)*THREE.MathUtils.degToRad(2);object.quaternion.copy(action.base).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),angle));if(t===1){object.quaternion.copy(action.base);propActions.delete(object);}}if(!reduced&&activePanel==='music'&&$('#panel').open)disc.rotation.y+=dt*.5;hoverOutline.render();});
async function syncRoute(){
  const [section,number]=decodeURIComponent(location.hash.slice(1)).split('/');
  if(!['all','drawing','graphic','photo','ai','about','contact','books','games','films','music'].includes(section)){
    if($('#panel').open)closePanel();
    return;
  }
  await open(section,true,false);
  if(activePanel!==section)return;
  const i=Number(number)-1;
  if(Number.isInteger(i)&&i>=0&&i<8&&$('#panel-content [data-work="'+i+'"]'))showWork(i);
}
window.addEventListener('hashchange',syncRoute);
if(location.hash)syncRoute();
THREE.DefaultLoadingManager.onLoad=()=>{$('#loading').style.display='none';};setTimeout(()=>{$('#loading').style.display='none';},1500);
// Expose read-only scene inspection and a genuine reusable binary model export for local QA.
window.studio={weather,retroFilter,archiveCamera,scene,model,camera,controls,renderer,objects,hit,open,hoverOutline,practical,kitten,roomSound,exportGLB:async()=>{const {GLTFExporter}=await import('./vendor/GLTFExporter.js');return new Promise((resolve,reject)=>new GLTFExporter().parse(model,resolve,reject,{binary:true}));}};
