export function createDesktopUI(open,t,practical){
 const tools=document.querySelector('.tools'),taskbar=document.querySelector('#desktop-taskbar');
 taskbar.insertBefore(tools,document.querySelector('#desktop-clock'));
 const start=document.querySelector('#desktop-start'),menu=document.querySelector('#start-menu');
 const controlPanel=document.createElement('div');controlPanel.className='start-control-panel';
 controlPanel.innerHTML='<div class="start-section-title"></div>';
 for(const button of [...tools.querySelectorAll('button')])controlPanel.append(button);
 menu.querySelector('.start-items').append(controlPanel);
 const rooms=[
   ['books','我的书架','Bookshelf'],['music','音乐收藏','Music'],
   ['films','电影收藏','Films'],['games','电子游戏','Games'],
   ['task-light','桌灯','Desk lamp'],['wall-light','书架灯','Shelf lamp'],
   ['globe-light','氛围灯','Accent lamp'],['blinds','百叶窗','Blinds']
 ];
 const toggle=document.createElement('button'),items=document.createElement('div');
 toggle.id='room-toggle';toggle.setAttribute('aria-controls','room-items');
 items.id='room-items';
 const blinds=document.querySelector('#start-blinds');
 blinds.before(toggle,items);
 const entries=rooms.map(([key])=>{
   const button=key==='blinds'?blinds:document.createElement('button');
   button.dataset.launch=key;items.append(button);return button;
 });
 function sync(){
   rooms.forEach(([key,cn,en],i)=>{
     const button=entries[i],blind=key==='blinds';
     button.textContent=t(cn,en);
     if(blind||practical.has(key)){
       const on=blind?practical.blindsClosed:practical.circuits.get(key).on;
       button.setAttribute('aria-pressed',String(on));
       button.dataset.status=blind?(on?t('已合','Closed'):t('已开','Open')):(on?'ON':'OFF');
     }
   });
 }
 function expand(show){items.hidden=!show;toggle.setAttribute('aria-expanded',String(show));}
 expand(false);
 toggle.onclick=()=>{expand(items.hidden);toggle.scrollIntoView({block:'nearest'});};
 menu.addEventListener('keydown',e=>{
   if(e.key==='ArrowRight'&&e.target===toggle){expand(true);entries[0].focus();}
   else if((e.key==='ArrowLeft'||e.key==='Escape')&&!items.hidden){
     expand(false);toggle.focus();e.stopPropagation();
   }else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
     const buttons=[...menu.querySelectorAll('button')].filter(b=>b.getClientRects().length);
     const idx=buttons.indexOf(e.target);
     const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(idx+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;
     buttons[next].focus();
   }else return;
   e.preventDefault();
 });
 function closeMenu(){expand(false);menu.hidden=true;start.setAttribute('aria-expanded','false');}
 start.onclick=()=>{menu.hidden=!menu.hidden;start.setAttribute('aria-expanded',String(!menu.hidden));if(!menu.hidden){sync();menu.querySelector('button').focus();}else closeMenu();};
 menu.addEventListener('click',e=>{const button=e.target.closest('[data-launch]');if(button){const key=button.dataset.launch;if(key==='blinds'||practical.has(key)){open(key);sync();return;}closeMenu();start.focus({preventScroll:true});open(key);}else if(e.target.closest('.start-control-panel button')){closeMenu();start.focus({preventScroll:true});}});
 document.addEventListener('focusin',e=>{if(!menu.hidden&&!menu.contains(e.target)&&e.target!==start)closeMenu();});
 document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!start.contains(e.target))closeMenu();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();start.focus();e.preventDefault();}});
 function windowTitle(){
   const heading=document.querySelector('#panel-title');
   document.querySelector('#window-title').textContent=(heading?.textContent||'ATARO')+' — ATARO';
   document.querySelector('#window-address').textContent='C:\\ATARO\\'+(heading?.textContent||'Portfolio');
 }
 new MutationObserver(windowTitle).observe(document.querySelector('#panel-content'),{childList:true});
 function clock(){document.querySelector('#desktop-clock').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});}clock();setInterval(clock,30000);
 return {refresh(){
   document.querySelector('#desktop-start-label').textContent=t('开始','Start');
   document.querySelector('[data-launch="all"]').textContent=t('作品文件夹','Portfolio folders');
   document.querySelector('[data-launch="about"]').textContent=t('个人资料','My profile');
   document.querySelector('[data-launch="contact"]').textContent=t('联系我','Contact');
   toggle.textContent=t('房间物件','Room objects');sync();
   controlPanel.querySelector('.start-section-title').textContent=t('控制面板','Control panel');
   document.querySelector('#desktop-session').textContent=t('我的工作室','My studio');
   windowTitle();
 }};
}
