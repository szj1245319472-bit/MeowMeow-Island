// Local time only. Manual lighting takes precedence until the next reload.
export function isNight(hour = new Date().getHours()){
  return hour < 7 || hour >= 18;
}

export function createIdleRoom(room,cat,audio,reduced,setMood){
  let lastInput=performance.now(),manual=false,localNight=isNight();
  let nextStorm=lastInput+45000+Math.random()*40000;
  let nextYawn=lastInput+22000+Math.random()*22000;
  let flash=-Infinity,rumble=Infinity;
  const wake=()=>{lastInput=performance.now();room.setSaver(false);};
  for(const event of ['pointerdown','pointermove','keydown','wheel'])
    window.addEventListener(event,wake,{passive:true});
  function checkHour(){
    if(!manual && isNight()!==localNight){localNight=isNight();setMood(localNight);}
  }
  setInterval(checkHour,60000);
  document.addEventListener('visibilitychange',()=>{
    flash=-Infinity;rumble=Infinity;
    if(!document.hidden){checkHour();wake();}
  });
  return {
    selectMood(value){manual=true;setMood(value);},
    update(now,exploring){
      const quiet=!exploring && now-lastInput>3000;
      room.setSaver(quiet && now-lastInput>=60000);
      if(reduced)return;
      if(quiet && now>=nextYawn && cat.reactionPhase==='typing'){
        nextYawn=now+42000+Math.random()*48000;cat.yawn();
      }
      if(now>=nextStorm && !exploring){
        nextStorm=now+69000+Math.random()*81000;
        flash=now;rumble=now+1900+Math.random()*1900;
      }
      const elapsed=now-flash;
      room.lightning(room.blindsClosed||elapsed>900?0:Math.sin(Math.PI*Math.min(1,elapsed/900))**2);
      if(now>=rumble){rumble=Infinity;audio.thunder();}
    }
  };
}
