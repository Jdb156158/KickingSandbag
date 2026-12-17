'use strict';

const $=selector=>document.querySelector(selector);
const court=$('#court'),canvas=$('#field'),ctx=canvas.getContext('2d');
const size={width:480,height:820};
const bag={x:249,y:612,vx:0,vy:0,roll:0,spin:.1};
const grip={x:315,y:474};
const shoes={left:{x:181,sign:-1},right:{x:282,sign:1}};
const hand=new Image(), shoeArt=new Image(), apronArt=new Image();
const controls=$('#controls'), cue=$('#cue'), timing=$('#timing');
let state='ready',ready=false,score=0,best=0,clock=0,last=0,rest=0;
let inFlight=false,nextFoot='left';
let kickMotion=null,landing=0,chime=true,audio=null;
let renderBag;
const strikeHeight=607,ground=714,gravity=680,contactDelay=.075;

try{best=Number(localStorage.getItem('courtyard-kick-best'))||0;}catch{}
try{renderBag=createBagView();}catch{
  $('#load-error').hidden=false;
}
function setState(value){
  state=value;court.dataset.state=value;
  $('#welcome').hidden=value!=='ready';
  $('#result').hidden=value!=='over';
  $('#pause').hidden=value!=='play';
  $('.scores').hidden=value==='ready';
  controls.hidden=value!=='play';
}
function start(){
  if(!ready)return;
  if($('#paused').open)$('#paused').close();
  unlock();
  score=0;clock=0;landing=0;kickMotion=null;rest=0;inFlight=false;nextFoot='left';
  Object.assign(bag,{x:shoes.left.x+8,y:strikeHeight,vx:0,vy:0,roll:0,spin:.13});
  Object.assign(grip,{x:290,y:474});
  $('.kick.active')?.classList.remove('active');
  updateScore();setState('play');updateCue();
}
function updateScore(){
  $('#count').value=score;$('#best').textContent=Math.max(score,best);
}
function pause(){
  if(state!=='play')return;
  setState('paused');$('#paused').showModal();
}
function resume(){
  if(state!=='paused')return;
  $('#paused').close();setState('play');
}
function end(){
  landing=clock;
  const record=score>best;
  if(record){
    best=score;
    try{localStorage.setItem('courtyard-kick-best',best);}catch{}
  }
  setState('over');
  $('#summary').textContent='连续 '+score+' 次'+(record?' · 新纪录':' · 最佳 '+best+' 次');
  tone(false);
}
function cuePhrase(text){
  const badge=$('#feedback');
  badge.textContent=text;badge.classList.remove('show');
  void badge.offsetWidth;badge.classList.add('show');
}
function kick(side){
  if(state!=='play'||kickMotion)return;
  if(side!==nextFoot){cuePhrase(nextFoot==='left'?'点左脚':'点右脚');return;}
  if(inFlight&&bag.vy<0){cuePhrase('等布袋下落');return;}
  unlock();
  const shoe=shoes[side],fall=Math.max(0,strikeHeight-bag.y);
  const untilContact=inFlight?(Math.sqrt(bag.vy*bag.vy+2*gravity*fall)-bag.vy)/gravity:0;
  const contactY=limit(bag.y+bag.vy*contactDelay,strikeHeight,ground);
  kickMotion={
    at:clock+Math.max(0,untilContact-contactDelay),side,contact:false,
    reach:limit((742-70-contactY-26)/129,.32,.91),
    lateral:limit((bag.x-shoe.x)*.69,-43,43)
  };
  updateCue();
}
function hit(side){
  const shoe=shoes[side],quality=1-limit(Math.abs(bag.y-strikeHeight)/105,0,1);
  inFlight=true;
  score++;
  nextFoot=side==='left'?'right':'left';
  bag.vy=-585;
  bag.roll+=shoe.sign*.12;rest=clock;
  updateScore();cuePhrase(quality>.7?'漂亮！':'+1');tone(true,quality);
}
function updateCue(){
  const live=!kickMotion&&(!inFlight||bag.vy>=0);
  const side=nextFoot==='left'?'点左脚':'点右脚';
  const label=live?side:kickMotion&&!kickMotion.contact?'准备出脚':'等布袋下落';
  timing.dataset.live=String(live);
  controls.dataset.cue=live?nextFoot:'';
  if(cue.textContent!==label)cue.textContent=label;
}
function move(dt){
  clock+=dt;
  const shoe=shoes[nextFoot],sway=Math.sin(clock*2.55);
  grip.x+=(313+shoe.sign*27+sway*29-grip.x)*Math.min(1,dt*5);
  grip.y=474+Math.sin(clock*2.1)*7;
  bag.vx=(shoe.x+8+sway*13-bag.x)*4.4;
  bag.x+=bag.vx*dt;
  if(inFlight){
    bag.y+=bag.vy*dt+.5*gravity*dt*dt;
    bag.vy+=gravity*dt;
  }
  bag.roll+=(limit(bag.vx*.005,-.55,.55)-bag.roll)*Math.min(1,dt*4);
  bag.spin+=dt*(.41+bag.vx*.006);
  if(kickMotion&&clock>=kickMotion.at){
    const button=$('#'+kickMotion.side);
    button.classList.add('active');
    if(!kickMotion.contact&&clock-kickMotion.at>=contactDelay){
      bag.y=Math.min(bag.y,ground);
      kickMotion.contact=true;hit(kickMotion.side);
    }
    if(clock-kickMotion.at>=.34){
      button.classList.remove('active');kickMotion=null;
    }
  }
  if(bag.y>=ground&&bag.vy>=0){
    bag.y=ground;
    if(!kickMotion||kickMotion.contact){end();return;}
  }
  updateCue();
}

function render(t){
  const demo=state==='ready',ended=state==='over';
  const motion=demo?Math.sin(t*1.42):0;
  const x=bag.x+motion*9,y=bag.y+motion*7;
  const focus={x:grip.x+motion*8,y:grip.y+motion*3};
  ctx.setTransform(canvas.width/size.width,0,0,canvas.height/size.height,0,0);
  ctx.clearRect(0,0,size.width,size.height);
  const altitude=limit((ground-y)/360,0,1);
  drawShadow(ctx,x+19+altitude*15,Math.min(747,723+altitude*11),57+39*altitude,21+13*altitude,.43-.19*altitude);
  drawShadow(ctx,240,760,124,32,.27);

  if(state==='play'){
    const canKick=timing.dataset.live==='true';
    if(canKick){
      ctx.strokeStyle='#ffe9aeac';ctx.lineWidth=1.8;ctx.setLineDash([3,6]);
      ctx.beginPath();ctx.ellipse(x+15,716,39,12,0,0,TAU);ctx.stroke();ctx.setLineDash([]);
    }
  }
  const kickT=kickMotion?clock-kickMotion.at:0;
  const push=kickMotion?Math.sin(Math.PI*limit(kickT/.33,0,1)**.58):0;
  for(const [name,shoe] of Object.entries(shoes)){
    const moving=name===kickMotion?.side;
    drawShoe(ctx,shoeArt,shoe.x,749,shoe.sign,moving?push*kickMotion.reach:0,moving?push*kickMotion.lateral:0);
  }
  drawApron(ctx,apronArt,push*(kickMotion?.side==='left'?-1:1));

  const squash=ended?limit(1-(clock-landing)*4.4,0,1)
    :rest?limit(1-(clock-rest)*7,0,1):0;
  const tilt=bag.roll+(ended?.29:0)+motion*.058;
  const tip=renderBag(ctx,x,y,170+altitude*12,tilt,bag.spin+motion*.15,squash);
  drawCord(ctx,focus,tip,t*.95);
  drawHand(ctx,hand,focus,limit(bag.vx*.007,-1,1));
}
function resize(){
  const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.7);
  canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
  if(ready)render(clock);
}
function loop(now){
  const dt=last?Math.min((now-last)*.001,.044):0;last=now;
  if(state==='play')move(dt);
  if(state==='over')clock+=dt;
  if(ready&&(state==='ready'||state==='play'||(state==='over'&&clock-landing<.65)))render(now*.001);
  requestAnimationFrame(loop);
}
window.addEventListener('resize',resize);

window.addEventListener('keydown',e=>{
  if(e.code!=='Escape'||e.altKey||e.ctrlKey||e.metaKey)return;
  if(state==='play'){e.preventDefault();pause();}
  else if(state==='paused'){e.preventDefault();resume();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
for(const name of ['left','right']){
  const button=$('#'+name);
  button.addEventListener('click',()=>kick(name));
  button.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.repeat)e.preventDefault();});
}
$('#start').onclick=start;$('#retry').onclick=start;$('#reset').onclick=start;
$('#pause').onclick=pause;$('#resume').onclick=resume;
$('#paused').addEventListener('cancel',e=>{e.preventDefault();resume();});

function unlock(){
  if(!chime||!window.AudioContext)return;
  if(!audio)audio=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function tone(hit,accuracy=0){
  if(!chime||!audio||audio.state!=='running')return;
  const now=audio.currentTime, gain=audio.createGain(), oscillator=audio.createOscillator();
  oscillator.type=hit?'triangle':'sine';
  oscillator.frequency.setValueAtTime(hit?110+accuracy*60:78,now);
  oscillator.frequency.exponentialRampToValueAtTime(hit?47:38,now+.13);
  gain.gain.setValueAtTime(.15,now);
  gain.gain.exponentialRampToValueAtTime(.001,now+.16);
  oscillator.connect(gain).connect(audio.destination);oscillator.start(now);oscillator.stop(now+.18);
}
function soundIcon(){
  const button=$('#sound');
  button.setAttribute('aria-pressed',!chime);
  button.setAttribute('aria-label',chime?'关闭音效':'开启音效');
  button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z '+(chime?'M16 9q3 3 0 6m3-9q6 6 0 12':'M16 10l5 5m0-5-5 5')+'"/></svg>';
}
$('#sound').onclick=()=>{
  chime=!chime;if(chime)unlock();soundIcon();
};
function assetLoaded(){
  ready=Boolean(renderBag&&hand.naturalWidth&&shoeArt.naturalWidth&&apronArt.naturalWidth);
  $('#start').disabled=!ready;
  if(ready)resize();
}
hand.onload=shoeArt.onload=apronArt.onload=assetLoaded;
hand.onerror=shoeArt.onerror=apronArt.onerror=()=>{$('#load-error').hidden=false;};
hand.src='./assets/maid-hand-v3.webp';
shoeArt.src='./assets/maid-shoe.webp';
apronArt.src='./assets/maid-apron.webp';
soundIcon();updateScore();resize();requestAnimationFrame(loop);
