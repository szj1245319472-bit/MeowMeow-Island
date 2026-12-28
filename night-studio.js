import * as THREE from 'three';

// A close, fixed-camera workstation. All navigation objects remain actual 3D meshes.
export function buildNightStudio(ctx) {
  const {model,scene,box,cyl,rod,mesh,mat,plane,group,texText,textures,desk,laptop,chair,kitten,cam,drawing,turn,headphones,lamp,shelf,graphics,games,videos,contact,hemi,sun,fill,deskLight,renderer}=ctx;
  model.clear();
  model.name='Ataro_Night_Workstation';
  model.add(desk,chair,cam,drawing,turn,lamp,shelf,graphics,games,videos,contact);
  desk.clear();laptop.clear();model.add(laptop);laptop.scale.setScalar(1);laptop.rotation.set(0,0,0);
  const grain=(color,striped=false)=>{
    const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle=color;c.fillRect(0,0,128,128);
    let seed=9612;for(let y=0;y<128;y++)for(let x=0;x<128;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;c.fillStyle=`rgba(${seed%2?'255,255,255':'0,0,0'},${.025+(seed%13)/280})`;c.fillRect(x,y,1,1);}
    if(striped){c.fillStyle='#11162620';for(let x=0;x<128;x+=8)c.fillRect(x,0,2,128);}
    const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  };
  const plaster=new THREE.MeshStandardMaterial({color:'#756e93',map:grain('#c2d4e5',true),roughness:1,flatShading:true});plaster.map.repeat.set(5,3);
  // Low contrast grain follows the long edge of the desk.
  const timber=grain('#adb0c6');
  const ink=timber.image.getContext('2d');
  for(let y=0;y<128;y++){
    ink.fillStyle='rgba(26,19,45,'+(.05+.034*Math.sin(y*1.75)+.015*Math.cos(y*.44))+')';
    ink.fillRect(0,y,128,1);
  }
  timber.repeat.set(2,4);
  const walnut=new THREE.MeshStandardMaterial({color:'#5f6085',map:timber,roughness:.81,flatShading:true});
  const trim=mat('#505992'),dark=mat('#050933'),ivory=mat('#bdc7db',.66),black=mat('#050933'),metal=mat('#a091b8');
  // Room edges extend past the camera; there is no floating display plinth.
  const room=group('Night_room_shell',null);
  box(14,.12,12,0,-.08,1,mat('#24202a'),room);
  box(.65,6,.12,-4.675,3,-1.46,plaster,room);
  box(6.15,6,.12,2.325,3,-1.46,plaster,room);
  box(3.6,1.38,.12,-2.55,.69,-1.46,plaster,room);
  box(3.6,1.7,.12,-2.55,5.19,-1.46,plaster,room);
  box(.12,6,8,-5.05,3,2.48,plaster,room);
  // Real window opening, projecting sill, mullions and city buildings beyond it.
  const window=group('City_window',null,-2.55,2.86,-1.35);
  for(const x of [-1.85,1.85])box(.10,3.08,.18,x,0,0,trim,window);
  for(const y of [-1.52,1.52])box(3.80,.10,.18,0,y,0,trim,window);
  box(.07,2.96,.14,0,0,.02,trim,window);box(3.68,.055,.12,0,-.13,.035,trim,window);
  box(3.94,.11,.38,0,-1.56,.09,trim,window);
  // Tilted low-poly venetian slats leave the city visible when open. Each
  // slat remains a real raycast target, including the permanent top rail.
  const blinds=group('Interactive_venetian_blinds','blinds',-2.55,2.86,-1.18);
  const slatMat=new THREE.MeshStandardMaterial({color:'#606ba5',roughness:.82,metalness:.08,flatShading:true,side:THREE.DoubleSide});
  const slats=[];
  for(let i=0;i<15;i++){
    const slat=box(3.56,.205,.025,0,-1.37+i*.195,0,slatMat,blinds);
    slat.userData.key='blinds';slat.rotation.x=-1.34;slats.push(slat);
  }
  box(3.78,.13,.23,0,1.52,.04,trim,blinds);
  box(3.62,.07,.07,0,-1.52,.03,trim,blinds);
  rod([1.69,1.47,.13],[1.69,-.80,.13],.012,ivory,blinds,5);
  const pull=cyl(.045,.035,.16,1.69,-.88,.13,ivory,blinds,6);pull.userData.key='blinds';
  const blindHit=mesh(new THREE.PlaneGeometry(3.49,2.79),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),[0,0,.20],blinds);
  blindHit.name='Blinds_click_area';blindHit.userData.key='blinds';blindHit.castShadow=false;blindHit.receiveShadow=false;
  let blindsClosed=false,blindTilt=0;
  const sky=mesh(new THREE.PlaneGeometry(18,11),new THREE.MeshBasicMaterial({color:'#050933'}),[0,3,-7.3],model);
  const city=group('Lowpoly_night_city',null);
  const windowMats=['#e6cb79','#b3bfd5','#9487b1','#515780'].map(color=>new THREE.MeshBasicMaterial({color}));
  for(let i=0;i<9;i++){
    const x=-10+i*1.25,h=4.3+(i*7%5)*.56,z=-4.1-(i%3)*.65,w=.86;
    box(w,h,.8,x,h/2,z,mat(i%2?'#151827':'#111622'),city);
    for(let row=0;row<Math.floor(h/.35)-1;row++)for(let col=0;col<4;col++){
      if((i*13+row*3+col*5)%7>3)continue;
      box(.09,.145,.008,x-w*.34+col*.18,.37+row*.35,z+.405,windowMats[(i+row+col)%4],city);
    }
    if(i%2===0)rod([x,h,z],[x,h+.42,z],.012,dark,city,4);
  }
  const stars=new THREE.BufferGeometry();const coords=[];
  for(let i=0;i<65;i++)coords.push(-7+(i*43%137)/10,3.1+(i*17%41)/10,-7.15);
  stars.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));const st=new THREE.Points(stars,new THREE.PointsMaterial({color:'#8c96ba',size:.012}));city.add(st);
  box(5.8,.13,1.75,.43,1.552,-.025,walnut,desk);
  for(const x of [-2.2,2.98])for(const z of [-.66,.62])box(.10,1.45,.10,x,.77,z,walnut,desk);
  box(5.25,.23,.055,.4,1.31,-.73,walnut,desk);
  const headset=kitten.head.getObjectByName('Cat_headphones');
  if(headset) headset.traverse(part=>{
    if(part.isMesh && (part.name==='' || part.name==='Headphone_shell')){part.material.color.set('#323957');part.material.roughness=.63;}
  });
  // Keep the cool edge on the cat, independent of the room and hover outline.
  const rimMaterials=new Set();
  kitten.cat.traverse(part=>{
    if(!part.isMesh)return;
    for(const material of [part.material].flat())rimMaterials.add(material);
  });
  for(const material of rimMaterials){
    material.customProgramCacheKey=()=> 'studio-cat-left-rim';
    material.onBeforeCompile=shader=>{
      const varying='varying vec3 catViewNormal;\n';
      shader.vertexShader=varying+shader.vertexShader.replace('#include <defaultnormal_vertex>',
        '#include <defaultnormal_vertex>\ncatViewNormal=normalize(transformedNormal);');
      shader.fragmentShader=varying+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 catN=normalize(catViewNormal);
        float edge=1.0-clamp(abs(dot(catN,normalize(vViewPosition))),0.0,1.0);
        float facing=smoothstep(0.0,0.7,dot(catN,normalize(vec3(-0.85,0.78,-0.1))));
        outgoingLight+=0.75*vec3(0.075,0.105,0.70)*smoothstep(0.69,0.94,edge)*facing;
        #include <opaque_fragment>
      `);
    };
  }
  chair.position.set(-.22,0,1.28);chair.rotation.y=Math.PI;
  // Recess the headrest and its support so the headphones clear it during a turn.
  for(const part of chair.children)if(part.isMesh&&part.position.y>1.72)part.position.z-=.15;
  // Fixed swivel foot, with the entire tube and fascia tilted as one assembly.
  laptop.name='CRT_portfolio';laptop.userData.key='all';laptop.position.set(.02,1.617,-.39);
  const shell=mat('#a6aec4',.78), seam=mat('#424661',.88);
  for(const [top,bottom,h,y,m] of [[.398,.39,.018,.009,seam],[.36,.404,.045,.0405,ivory],[.315,.33,.014,.07,seam],[.27,.313,.049,.1015,shell]]){
    const foot=cyl(top,bottom,h,0,y,-.056,m,laptop,8);
    foot.rotation.y=Math.PI/8;foot.scale.z=.88;
  }
  const tube=new THREE.Group();tube.name='CRT_tube';laptop.add(tube);
  tube.position.y=.585;tube.rotation.x=-THREE.MathUtils.degToRad(4);
  // Chamfered cross sections, from the narrow neck to the recessed glass.
  function section(w,h,z,r,y=0){
    const a=w/2,b=h/2;
    return [[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r],[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r]].map(([x,v])=>[x,y+v,z]);
  }
  function loft(rings,m){
    const geo=new THREE.BufferGeometry(),indices=[];
    geo.setAttribute('position',new THREE.Float32BufferAttribute(rings.flat(2),3));
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<8;i++){
      const a=j*8+i,b=j*8+(i+1)%8;indices.push(a,b,b+8,a,b+8,a+8);
    }
    geo.setIndex(indices);geo.computeVertexNormals();mesh(geo,m,[0,0,0],tube);
  }
  const joint=section(1.146,.956,.115,.035),front=section(1.16,.98,.127,.035);
  loft([section(.64,.59,-.615,.04),section(.68,.63,-.58,.04),section(1.13,.94,-.14,.035),joint],shell);
  box(.64,.59,.01,0,0,-.614,shell,tube);
  loft([joint,front],seam);
  const opening=section(1.018,.778,.295,.034,.038);
  loft([front,section(1.16,.98,.271,.035),section(1.12,.94,.295,.027),opening],ivory);
  loft([opening,section(.976,.736,.263,.032,.038)],mat('#747b94'));
  box(1.015,.777,.012,0,.038,.254,dark,tube);
  for(let i=0;i<9;i++){
    box(.004,.155,.011,.567+i*.00072,.232,-.105+i*.023,seam,tube);
    box(.015,.004,.16,-.36+i*.09,.476,.015,seam,tube).rotation.x=-.031;
  }
  const cv=document.createElement('canvas');cv.width=512;cv.height=384;const c=cv.getContext('2d');
  const screenTexture=new THREE.CanvasTexture(cv);screenTexture.colorSpace=THREE.SRGBColorSpace;screenTexture.magFilter=THREE.NearestFilter;
  let language='zh',gameTime=0,gameFrame=0;
  const gameCanvas=document.createElement('canvas');gameCanvas.width=256;gameCanvas.height=192;
  const g=gameCanvas.getContext('2d',{alpha:false});g.imageSmoothingEnabled=false;
  function tile(x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);}
  let saver=false,saverStart=0;
  function drawSaver(){
    const seconds=gameTime-saverStart;
    c.fillStyle='#050933';c.fillRect(0,0,512,384);
    for(let i=0;i<54;i++){
      c.fillStyle=i%3?'#505992':'#a091b8';
      c.fillRect((512+i*97-Math.floor(seconds*(6+i%5)*2)%512)%512,i*53%384,3,3);
    }
    const bounce=(speed,range)=>range-Math.abs((seconds*speed)%(2*range)-range);
    const x=12+Math.floor(bounce(65,325)),y=10+Math.floor(bounce(49,303));
    c.fillStyle='#505992';c.fillRect(x+4,y+5,160,56);
    c.fillStyle='#c2d4e5';c.fillRect(x,y,160,56);
    c.fillStyle='#050933';c.fillRect(x+3,y+3,154,50);
    c.font='bold 39px monospace';c.fillStyle='#c2d4e5';c.fillText('ATARO',x+10,y+41);
    c.fillStyle='#fddb43';c.fillRect(x+134,y+15,6,10);c.fillRect(x+144,y+15,6,10);
    screenTexture.needsUpdate=true;
  }
  function drawScreen(){
    if(saver){drawSaver();return;}
    const scroll=Math.floor(gameTime*18)%512,navy='#050933',ice='#c2d4e5',yellow='#fddb43';
    tile(0,0,256,192,'#96bff0');tile(0,0,256,21,navy);
    g.fillStyle=ice;g.font='bold 8px monospace';g.fillText('ATARO   001250',7,13);g.fillText('COIN  x 08',103,13);g.fillText('WORLD  1-1',189,13);
    for(let i=0;i<7;i++){let x=((i*62-scroll*.32)%350+350)%350-42,y=33+(i%3)*17;tile(x,y+5,28,8,'#ffffff');tile(x+5,y,17,14,'#ffffff');tile(x+4,y+12,24,3,'#a091b8');}
    for(let i=0;i<4;i++){let x=((i*113-scroll*.53)%480+480)%480-56;tile(x,121,74,34,'#a091b8');tile(x+9,109,52,45,'#505992');tile(x+23,100,25,53,'#a091b8');}
    for(let i=0;i<8;i++){let x=((i*54+42-scroll)%512+512)%512-24,y=80+(i%3)*16;tile(x,y,17,16,'#050933');tile(x+2,y+2,13,12,'#a091b8');tile(x+4,y+4,9,2,'#fddb43');tile(x+3,y+11,11,2,'#505992');}
    for(let i=0;i<5;i++){let x=((i*83+70-scroll)%512+512)%512-14,y=55+(i%2)*15;tile(x+4,y,5,12,'#a97116');tile(x+5,y+1,3,10,yellow);tile(x+6,y+3,1,5,'#fff7ab');}
    for(let i=0;i<3;i++){let x=((i*164+115-scroll)%512+512)%512-24;tile(x,119,32,37,navy);tile(x+2,121,28,35,'#36786f');tile(x-3,116,38,9,navy);tile(x-1,117,34,6,'#56a48c');tile(x+5,126,3,27,'#83c4a7');}
    tile(0,155,256,37,navy);for(let i=0;i<17;i++){let x=i*16-(scroll%16);tile(x,156,15,15,'#8d5b47');tile(x+2,158,11,2,'#c6855e');tile(x,172,15,17,'#62445b');tile(x+1,173,13,2,'#8d5b47');}
    const bounce=Math.max(0,Math.sin(gameTime*3.4))*13,px=78,py=Math.round(132-bounce),step=Math.floor(gameTime*8)%2;
    tile(px+4,py-18,13,3,navy);tile(px+5,py-21,11,4,'#b74046');tile(px+2,py-18,19,4,'#b74046');
    tile(px+5,py-14,12,9,'#d99572');tile(px+15,py-12,5,3,'#d99572');tile(px+4,py-11,4,2,navy);tile(px+10,py-9,9,2,navy);
    tile(px+4,py-5,16,11,'#505992');tile(px+4,py-5,5,5,'#b74046');tile(px+15,py-5,5,5,'#b74046');tile(px+7,py-2,3,4,yellow);tile(px+15,py-2,3,4,yellow);
    tile(px+2,py+6,7,3,'#30314b');tile(px+14,py+6+(step?1:0),7,3,'#30314b');
    tile(0,189,256,3,navy);c.imageSmoothingEnabled=false;c.fillStyle=navy;c.fillRect(0,0,512,384);c.drawImage(gameCanvas,0,0,512,384);
    screenTexture.needsUpdate=true;
  }
  drawScreen();
  // Keep the phosphor image readable independently of the physical spill light.
  const screenMaterial=new THREE.MeshStandardMaterial({color:0x080b14,emissiveMap:screenTexture,emissive:'#ffffff',emissiveIntensity:.73,roughness:.72});
  const glass=new THREE.PlaneGeometry(.952,.714,16,12),vertices=glass.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i)/.476,y=vertices.getY(i)/.357;
    vertices.setZ(i,.034*(1-.60*x*x-.40*y*y));
  }
  glass.computeVertexNormals();
  mesh(glass,screenMaterial,[0,.038,.262],tube).name='CRT_screen';
  box(.145,.025,.005,-.408,-.41,.297,seam,tube);
  box(.111,.009,.004,-.408,-.41,.301,shell,tube);
  box(.265,.032,.006,.205,-.41,.297,seam,tube);
  for(let i=0;i<4;i++)box(.047,.021,.015,.11+i*.063,-.41,.303,shell,tube);
  cyl(.038,.038,.008,.464,-.41,.298,seam,tube,12).rotation.x=Math.PI/2;
  cyl(.029,.029,.014,.464,-.41,.305,ivory,tube,12).rotation.x=Math.PI/2;
  box(.023,.012,.008,.389,-.41,.298,new THREE.MeshBasicMaterial({color:'#81dc8a'}),tube);
  // Soft contact under the equipment. No extra shadow-casting lights.
  const shade=document.createElement('canvas');shade.width=shade.height=64;
  const ctx2=shade.getContext('2d');
  const fade=ctx2.createRadialGradient(32,32,0,32,32,32);
  fade.addColorStop(0,'rgba(3,5,18,.89)');fade.addColorStop(.47,'rgba(3,5,18,.58)');fade.addColorStop(1,'rgba(3,5,18,0)');
  ctx2.fillStyle=fade;ctx2.fillRect(0,0,64,64);
  const occlusion=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shade),transparent:true,depthWrite:false});
  for(const [x,z,w,d] of [[.02,-.475,1.32,.76],[1.13,-.43,1.04,1.08],[-.69,-.155,.39,.4],[.71,-.155,.39,.4],[-.22,.61,1.42,.48],[.47,.43,.27,.35],[-.97,.2,.36,.34],[1.03,.51,1.04,.63]]){
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(w,d),occlusion);
    shadow.position.set(x,1.618,z);shadow.rotation.x=-Math.PI/2;
    shadow.raycast=()=>{};desk.add(shadow);
  }
  const keyboard=group('Mechanical_keyboard','all',-.22,1.665,.61);
  box(.91,.04,.35,0,0,0,ivory,keyboard);for(let x of [-.36,.36])for(let z of [-.11,.11])box(.07,.03,.05,x,-.035,z,black,keyboard);
  for(let row=0;row<4;row++)for(let col=0;col<12;col++)box(.055,.012,.048,-.374+col*.068,.025,-.111+row*.067,mat((row+col)%5?'#858796':'#666b7d'),keyboard);
  box(.33,.012,.043,-.08,.025,.13,ivory,keyboard);
  const mouse=group('Wired_mouse','all',.47,1.627,.43);const mouseBody=mesh(new THREE.SphereGeometry(1,8,5),ivory,[0,.034,0],mouse);mouseBody.scale.set(.082,.044,.125);
  rod([0,.071,-.06],[0,.076,.015],.003,metal,mouse,4);
  const mouseWire=new THREE.CatmullRomCurve3([new THREE.Vector3(.47,1.634,.35),new THREE.Vector3(.61,1.626,.19),new THREE.Vector3(.49,1.626,-.1),new THREE.Vector3(.8,1.66,-.35)]);mesh(new THREE.TubeGeometry(mouseWire,12,.008,5),black,[0,0,0],model);
  const tower=group('Desktop_tower','ai',1.13,1.617,-.43);
  box(.55,1.11,.67,0,.555,0,ivory,tower);box(.49,.99,.013,0,.57,.345,mat('#acaabd',.67),tower);
  for(const y of [.92,.74]){box(.40,.13,.012,0,y,.36,dark,tower);box(.35,.085,.014,-.015,y,.371,mat('#696d7b'),tower);box(.2,.012,.015,-.04,y,.381,black,tower);}
  for(let i=0;i<6;i++)box(.30,.01,.01,0,.2+i*.035,.366,dark,tower);
  const inset=mat('#343446',.82);
  cyl(.044,.044,.012,.12,.48,.357,inset,tower,10).rotation.x=Math.PI/2;
  cyl(.036,.036,.017,.12,.48,.366,ivory,tower,10).rotation.x=Math.PI/2;
  for(const y of [.92,.74])box(.045,.015,.012,.145,y-.021,.38,metal,tower);
  for(let i=0;i<6;i++)box(.30,.004,.012,0,.193+i*.035,.362,ivory,tower);
  const speakerMat=mat('#5b5c6b');for(const x of [-.69,.71]){const speaker=group('Desktop_speaker','music',x,1.617,-.155);speaker.userData.shot=x<0?'speakerLeft':'speakerRight';box(.18,.35,.22,0,.175,0,speakerMat,speaker);for(const y of [.12,.27]){const disk=cyl(y<.2?.055:.025,y<.2?.055:.025,.012,0,y,.118,black,speaker,10);disk.rotation.x=Math.PI/2;}}
  // A compact mug and geometric straw beside the keyboard.
  const cup=group('Desk_mug',null,-.97,1.617,.20);cyl(.086,.074,.22,0,.11,0,mat('#8b8790'),cup,10);cyl(.074,.074,.004,0,.223,0,mat('#251f22'),cup,10);const handle=mesh(new THREE.TorusGeometry(.062,.014,4,10,Math.PI*1.65),ivory,[-.088,.13,0],cup);handle.rotation.z=.55;
  rod([.017,.19,0],[.017,.36,0],.009,ivory,cup,5);rod([.017,.36,0],[-.045,.39,0],.009,ivory,cup,5);
  // The fitted headset is part of the cat model and follows its head rig.
  model.remove(headphones);
  // Portfolio and collections sit inside the fixed composition.
  cam.position.set(2.25,1.77,.18);cam.rotation.y=-.3;cam.scale.setScalar(1.13);
  drawing.position.set(1.03,1.64,.51);drawing.rotation.y=-.12;drawing.scale.setScalar(1.08);
  turn.position.set(2.42,1.70,-.33);turn.scale.setScalar(.8);
  // Plain cloth spines, with a small bevel facing the wall light.
  shelf.clear();
  box(1.75,.075,.4,0,0,0,mat('#584033',.87),shelf);
  for(const x of [-.58,.58])box(.05,.245,.28,x,-.155,-.04,mat('#312837'),shelf);
  box(1.75,.006,.009,0,.034,.201,mat('#876248',.8),shelf);
  const bindings=['#776049','#947552','#513b32','#402c32','#443431','#4e382d','#322737'];
  bindings.forEach((color,i)=>{
    const h=[.31,.37,.43,.36,.4,.47,.398][i];
    const book=new THREE.Group();shelf.add(book);
    const tilt=i===0?-.16:0;
    book.rotation.z=tilt;
    book.position.set(i===0?-.567:-.382+(i-1)*.135,.0375+.06*Math.abs(Math.sin(tilt)),.008);
    box(.123,h,.253,0,h/2,0,mat(color,.91),book);
    box(.119,.005,.243,0,h-.002,.003,mat('#ac9267',.92),book);
    box(.123,.006,.007,0,h-.003,.127,mat('#927149',.9),book);
  });
  shelf.position.set(.30,3.02,-1.15);shelf.scale.set(1.45,1,1.15);
  graphics.position.set(2.35,2.90,-1.32);graphics.scale.setScalar(.8);
  games.position.set(1.92,3.78,-1.32);games.scale.setScalar(.56);
  videos.position.set(-2.06,.92,-.23);videos.scale.set(.9,.9,.85);
  contact.position.set(-1.29,1.627,.47);contact.rotation.y=.12;
  lamp.position.set(-2.06,1.65,-.65);lamp.scale.setScalar(.86);
  // Real warm lamps, moonlight and monitor spill, with independent switches.
  const circuits=new Map();
  const register=(key,fixtures,lights,materials)=>{fixtures.forEach(o=>o.userData.key=key);circuits.set(key,{fixtures,lights,emissive:materials,on:true,powers:lights.map(l=>l.intensity)});};
  const glow=()=>new THREE.MeshStandardMaterial({color:'#fddb43',emissive:'#fddb43',emissiveIntensity:.65,roughness:.8});
  const spot=(pos,target,power,angle)=>{const l=new THREE.SpotLight('#fddb43',power,5,angle,.65,2);l.position.copy(pos);l.target.position.set(...target);l.castShadow=true;l.shadow.mapSize.set(512,512);l.shadow.bias=-.0003;l.shadow.normalBias=.009;model.add(l,l.target);return l;};
  model.updateMatrixWorld(true);const taskMat=glow();lamp.traverse(o=>{if(o.isMesh&&o.material.emissive?.getHex())o.material=taskMat;});
  const task=spot(lamp.localToWorld(new THREE.Vector3(.27,.49,.015)),[-1.55,1.62,-.10],1.5,.67);task.shadow.mapSize.set(1024,1024);register('task-light',[lamp],[task],[taskMat]);
  const wall=group('Warm_wall_sconce','wall-light',-.46,3.76,-1.22);box(.10,.18,.05,0,.12,0,metal,wall);rod([0,.12,0],[0,.17,.48],.013,metal,wall);mesh(new THREE.CylinderGeometry(.13,.19,.23,8,1,true),new THREE.MeshStandardMaterial({color:'#505992',roughness:1,side:THREE.DoubleSide,flatShading:true}),[0,.0,.48],wall);const wm=glow();cyl(.17,.17,.012,0,-.12,.48,wm,wall,8).castShadow=false;rod([0,.17,.48],[0,.10,.48],.018,metal,wall);
  const wl=spot(new THREE.Vector3(-.46,3.62,-.74),[-.31,3.32,-1.04],.82,.65);wl.color.set('#ffe2ad');wl.penumbra=.82;wm.color.set('#ffe6ae');wm.emissive.set('#ffdf99');register('wall-light',[wall],[wl],[wm]);
  // The window sill ends at y=1.355: the base rests on it, with a visible neck under the bulb.
  const globe=group('Window_accent_lamp','globe-light',-2.8,1.36,-1.24);
  cyl(.08,.10,.06,0,.025,0,metal,globe,8);cyl(.034,.045,.07,0,.09,0,metal,globe,6);
  const gm=glow();const orb=mesh(new THREE.SphereGeometry(.11,8,5),gm,[0,.17,0],globe);orb.castShadow=false;
  const gl=new THREE.PointLight('#fddb43',.50,2.2,2);gl.position.set(-2.8,1.54,-1.18);model.add(gl);register('globe-light',[globe],[gl],[gm]);
  const monitorLight=new THREE.PointLight('#c2d4e5',1.72,2.2,2);monitorLight.position.set(.14,2.16,.24);model.add(monitorLight);
  // Grazing reflection from the display on the keyboard, tower and earcups.
  const reflected=new THREE.PointLight('#b4c5ff',.48,1.68,2);
  reflected.position.set(.54,2.38,.77);model.add(reflected);
  const catRim=new THREE.DirectionalLight('#a091b8',1.38);catRim.position.set(-1.5,3.4,2.3);catRim.target.position.set(-.22,2.08,1.41);model.add(catRim,catRim.target);
  const catFill=new THREE.PointLight('#c2d4e5',.23,1.5,2);catFill.position.set(.26,2.53,1.12);model.add(catFill);
  // Fixed lamp cones only illuminate static geometry. Invalidate them on lighting changes.
  for(const light of [task,wl]) light.shadow.autoUpdate=false;
  function apply(){
    task.shadow.needsUpdate=wl.shadow.needsUpdate=true;
    for(const circuit of circuits.values()){circuit.lights.forEach((l,i)=>l.intensity=circuit.on?circuit.powers[i]:0);circuit.emissive.forEach(m=>m.emissiveIntensity=circuit.on?.65:0);}}
  const lightningColor=new THREE.Color('#b8cbff'),baseSky=sky.material.color.clone();
  let baseHemi=.13;
  function applyMood(night){scene.background.set(night?'#050933':'#505992');sky.material.color.set(night?'#050933':'#a091b8');hemi.color.set('#c2d4e5');hemi.groundColor.set('#505992');baseSky.copy(sky.material.color);baseHemi=hemi.intensity=night?.13:.9;sun.color.set('#a091b8');sun.intensity=night?.21:1.4;sun.position.set(-4,5,-.2);sun.shadow.normalBias=.008;fill.color.set('#c2d4e5');fill.intensity=night?.08:.45;fill.position.set(3,3,3);reflected.intensity=night?.39:.09;monitorLight.intensity=night?2.18:.60;catRim.intensity=night?1.14:.58;catFill.intensity=night?.38:.16;apply();}
  deskLight.intensity=0;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;applyMood(true);
  return {circuits,keyboard,blinds,monitor:laptop,get blindsClosed(){return blindsClosed;},toggleBlinds(){blindsClosed=!blindsClosed;blinds.userData.closed=blindsClosed;return blindsClosed;},has:key=>circuits.has(key),toggle(key){const c=circuits.get(key);if(c){c.on=!c.on;apply();}},applyMood,
    lightning(power){sky.material.color.copy(baseSky).lerp(lightningColor,power*.52);hemi.intensity=baseHemi+power*.32;},
    setSaver(active){if(active===saver)return;saver=active;saverStart=gameTime;drawScreen();},
    get saver(){return saver;},
    update(dt){gameTime+=dt;if(gameTime-gameFrame>.08){gameFrame=gameTime;drawScreen();}const target=blindsClosed?1:0;blindTilt+=(target-blindTilt)*Math.min(1,dt*7);for(const slat of slats)slat.rotation.x=-1.34*(1-blindTilt);},setLanguage(lang){language=lang;drawScreen();},
    frame(camera,controls,width,height,closeup=false){const portrait=width/height<.85;camera.fov=portrait?(closeup?48:54):(closeup?38:40);camera.aspect=width/height;
      if(closeup){camera.position.set(-1.48,2.34,.03);controls.target.set(-.20,1.95,1.02);}
      else{camera.position.set(2.62,2.70,3.20);controls.target.set(-.15,2.42,-.26);}
      if(portrait&&closeup)controls.target.set(-.22,1.96,1.15);
      if(portrait&&!closeup){camera.position.set(1.55,2.52,3.45);controls.target.set(-.45,2.05,-.02);}
      const target=controls.target.clone();if(portrait){const d=camera.position.clone().sub(target);camera.position.copy(target).add(d.multiplyScalar(closeup?1.50:1.35));}
      camera.updateProjectionMatrix();camera.lookAt(target);controls.update();
    }
  };
}
