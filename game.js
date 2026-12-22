(() => {
'use strict';
let game=null,level,paused=false,raf=0,stamp=0,cam,unit=1,px=1;
let detail=1,slowFor=0,net=null,oldConfig=null;
const hud=$('hud'),world=$('world'),canvas=hud.getContext('2d'),K=new Set();
let move=null,joy=null,locked=false,x0=0,y0=0,firePad=null,touch=false,loading=false;
const c={x:0,z:0,ads:false,fire:false,jump:false,touch:false,use:false};
let liveShop=null;
let held='',raised=0,lastPose=0;
function equipView(){
 held='';Armory.equip?.();
}
const refill=$('resupply');
function dismissShop(){
 if(!liveShop)return;
 liveShop=null;closePanel();stopMove();
}
function purchaseEffect(){
 equipView();loadout();hudMode();Sfx.play('buy');
}
function supplyScreen(){
 if(liveShop||!game||paused||!$('shade').hidden||net?.waiting||net?.pendingSupply)return;
 const draft=game.draft();if(!draft)return;
 liveShop=draft;stopMove();release();
 if(net&&!net.host)net.input(c);
 openBuy(draft,()=>{
   if(liveShop!==draft)return;
   liveShop=null;stopMove();
   const order=draft.order();
   if(net&&!net.host)net.resupply(order);
   else if(game.resupply(order))purchaseEffect();
   else notice('Закупка отменена. Вернись на базу.');
   request();
 },()=>{dismissShop();request()});
}
function supplyHUD(g){
 const can=g.atBase();
 if(liveShop&&(!can||liveShop.me.deaths!==g.me.deaths||liveShop.round!==g.round))dismissShop();
 refill.hidden=!can||!!liveShop||!!net?.pendingSupply;
 if(!refill.hidden){
   const label=(touch?'':'B · ')+'Закупка · '+fmt(g.cash);
   if(refill.lastChild.textContent!==label)refill.lastChild.textContent=label;
 }
}
refill.onclick=supplyScreen;
let actionFinger=null,actionLabel='';
const objectiveButton=$('use'),passButton=$('pass');
function clearAction(){
 actionFinger=null;c.use=false;
}
function objectiveControls(){
 const g=game,ops=g?.ops,q=ops?.bomb;
 const type=ops&&g.alive?ops.available(g.me):'';
 const show=type&&(!q.actor||q.actor===g.me);
 passButton.hidden=!(ops?.canPass&&!g.ready&&!type&&g.alive);
 objectiveButton.hidden=!show;
 if(!passButton.hidden){
   const value=(touch?'':'G  ·  ')+'Передать боту  ·  '+Math.max(1,Math.ceil(6-ops.age))+' с';
   if(passButton.textContent!==value)passButton.textContent=value;
 }
 if(!show){if(actionFinger!==null)clearAction();return}
 const value=type+touch+!!g.me.kit;
 if(value!==actionLabel){
   const verb=type==='plant'?'Установить':'Обезвредить';
   objectiveButton.querySelector('span').innerHTML=verb+'<small>Удерживай'+(touch?'':' E')+' · '+(type==='plant'||g.me.kit?3:5)+' с</small>';
   actionLabel=value;
 }
 objectiveButton.style.setProperty('--pct',q.progress*100+'%');
}
objectiveButton.onpointerdown=e=>{
 if(!game?.alive||paused||game.shopping||net?.waiting||game.finished)return;
 actionFinger=e.pointerId;c.use=true;c.ads=false;c.fire=false;
 $('zoom').classList.remove('down');
 try{objectiveButton.setPointerCapture(e.pointerId)}catch{}
};
objectiveButton.onlostpointercapture=e=>{if(actionFinger===e.pointerId)clearAction()};
const passPack=()=>{if(game&&!paused&&!game.ready){if(net&&!net.host)net.act('pass');else game.ops?.pass()}};
passButton.onclick=passPack;
function toss(kind){
 if(!game?.alive||paused||game.ready||game.shopping||net?.waiting||game.finished||game.pauseTime)return;
 if(!game.me.nades[kind])return;
 if(net&&!net.host){net.input(c);net.act('toss',kind)}
 else if(!game.grenades.throw(game.me,kind))return;
 c.ads=false;$('zoom').classList.remove('down');
}
UtilityHUD.init(toss);
function switchTo(k){
 if(!k||!game?.alive||paused||game.shopping||game.finished||game.pauseTime||net?.waiting||game.ops?.bomb.actor===game.me)return;
 if(k===game.me.type){if(!game.me.reload)equipView();return}
 if(net&&!net.host)net.act('slot',k);
 game.switch(k);
 activeSlot();
}
function reloadWeapon(){
 if(!game||game.shopping||net?.waiting)return;
 if(net&&!net.host)net.act('reload');
 game.reload();
}
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const touchDevice=()=>data.touch||navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
function resize(){
 if(!level)return;
 const w=innerWidth,h=innerHeight;
 if(h>w&&!paused&&game&&!game.finished){pause();return}
 px=Math.min(devicePixelRatio||1,net?1.65:2,(net?1650:2160)/w);unit=Math.max(11,Math.min(h*.027,w*.0175,23));
 const scale=Math.min(level.cpu?560/w:[900,1440,2000][data.quality]/w,[1,1.55,2][data.quality],devicePixelRatio||1)*detail;
 for(const [el,r] of [[hud,px],[world,scale]]){
   const nw=Math.round(w*r),nh=Math.round(h*r);
   if(el.width!==nw||el.height!==nh){el.width=nw;el.height=nh}
 }
}
function stopMove(){
 move=null;joy=null;firePad=null;K.clear();clearAction();Object.assign(c,{x:0,z:0,jump:false,fire:false,ads:false});
 $('stick').removeAttribute('style');$('stick').firstChild.style.transform='';$('shoot').classList.remove('down');$('zoom').classList.remove('down');
}
function hudMode(){
 $('hands').hidden=!game.alive||!touch;$('slots').hidden=!game.alive;$('watch').hidden=game.alive;
 $('fast').hidden=!!net;
 if(!game.alive)updateWatch();
}
function updateWatch(){
 $('follow').textContent=game.view===game.me?'Нет союзников':game.view.name+'  ·  Сменить';
 $('follow').disabled=game.view===game.me;
 $('fast').textContent=game.speed===1?'Ускорить ×2':`×${game.speed}   •   ${game.speed===8?'Обычная скорость':'Ускорить ×'+game.speed*2}`;
}
$('follow').onclick=()=>{game.next();updateWatch()};
function fast(){
 if(!game||net||paused||game.alive||game.finished)return;
 game.speed=game.speed===8?1:game.speed*2;updateWatch();
}
$('fast').onclick=fast;
function loadout(){
 $('slots').innerHTML=[game.me.primary,game.me.secondary,'knife'].map((k,i)=>!k?'':`<button aria-label="${nameOf(k)}" data-slot="${k}"><small>${i+1}</small>${thumb(current(k))}</button>`).join('');
 // Touch browsers suppress click for a second finger when the joystick is held.
 $('slots').querySelectorAll('button').forEach(el=>{
   el.onpointerdown=e=>{
     if(e.button!==0)return;
     e.preventDefault();switchTo(el.dataset.slot);
   };
   el.onclick=e=>{if(e.detail===0)switchTo(el.dataset.slot)};
 });
 activeSlot();
}
$('battle').addEventListener('wheel',e=>{
 if(!game?.alive||game.shopping||!$('shade').hidden||!e.deltaY)return;
 e.preventDefault();
 const b=game.me,slots=[b.primary,b.secondary,'knife'].filter(Boolean);
 switchTo(slots[(slots.indexOf(b.type)+Math.sign(e.deltaY)+slots.length)%slots.length]);
},{passive:false});
function activeSlot(){
 if(!game)return;
 for(const el of $('slots').children)el.classList.toggle('active',el.dataset.slot===game.me.type);
}
function release(){
 if(document.pointerLockElement)document.exitPointerLock?.();locked=false;
}
function request(){
 if(liveShop||game?.shopping||touch||!$('aimArea').requestPointerLock||!game?.alive||paused||game.finished||document.pointerLockElement)return;
 try{$('aimArea').requestPointerLock()?.catch(()=>{})}catch{}
}
document.addEventListener('pointerlockchange',()=>{
 const had=locked;locked=!!document.pointerLockElement;
 if(had&&!locked&&!liveShop&&!game?.shopping&&game?.alive&&!game.finished&&!paused)pause();
});
function event(kind,b){
 if(kind==='restocked'){purchaseEffect();return}
 if(kind==='rejected'){notice('Закупка отменена. Проверь баланс и вернись на базу.');return}
 if(liveShop&&['death','round','finish','spawn','start'].includes(kind))dismissShop();
 if(kind!=='shot'&&kind!=='step')Radio.event(kind,game);
 if(kind==='shot'||kind==='step'){
   const v=game.view,dx=b.x-v.x,dz=b.z-v.z,d=Math.hypot(dx,dz),pan=(dx*Math.cos(v.yaw)+dz*Math.sin(v.yaw))/(d||1);
   if(game.speed>1&&b!==v&&Math.random()>.25)return;
   if(kind==='step')Sfx.step(d,pan);else Sfx.shot(b.type,d,pan);
   return;
 }
 if(kind==='spawn'){
   equipView();stopMove();
   if(game){hudMode();activeSlot();if(net&&game.tdm&&!game.shopping)loadout()}
   return;
 }
 if(kind==='death'){stopMove();release();hudMode();return}
 if(kind==='finish'){finish();return}
 if(kind==='blast'||kind==='defused'||kind==='planted'){Sfx.play(kind);return}
 if(kind==='switch'){c.ads=false;$('zoom').classList.remove('down');activeSlot()}
 Sfx.play(kind);
}
window.startDuo=room=>{
 window.leaveTour?.();
 oldConfig={map:data.map,mode:data.mode,team:data.team};
 Object.assign(data,{map:room.map,mode:room.mode,team:room.team});refresh();
 startGame(room);
};
function startGame(room=null){
 if(loading)return;
 $('toast').hidden=true;
 loading=true;
 if(!$('shade').hidden)closePanel();
 Sfx.init();Sfx.volume(data.volume);
 touch=touchDevice();c.touch=touch;
 if(touch&&!data.touch&&!document.fullscreenElement)fullscreen();
 cancelAnimationFrame(raf);stopMove();paused=false;
 detail=1;slowFor=0;
 $('menu').hidden=true;$('battle').hidden=false;
 try{
   if(!level||level.key!==data.map+':'+(data.mode===2)){
     level?.dispose();level=createArena(world,data.map,data.mode===2);level.key=data.map+':'+(data.mode===2);
   }
   Radio.init();game=null;game=new Match(level.map,{...data,shop:true,...(room?{duo:room,allyLevel:room.allyLevel,enemyLevel:room.enemyLevel}:{})},event);
   if(room){
     if(!room.host)game.shopping=false;
     net=new DuoMatch(game,room,event,()=>{exit();notice('Соединение прервано. Создай новую комнату.')});
   }
   resize();loadout();hudMode();stamp=performance.now();loop(stamp);
 }catch(e){console.error(e);if(!net)room?.close();exit();notice('Ошибка запуска 3D. Обнови страницу или открой в другом браузере.')}
 loading=false;
}
$('play').onclick=()=>startGame();
window.openZoneTour=()=>{
 if(game||loading||window.leaveTour)return;
 try{
   const key='chernobyl:true';
   if(level?.key!==key){level?.dispose();level=null;level=createArena(world,'chernobyl',true);level.key=key}
   window.zoneTour(world,level);
 }catch(e){console.error(e);notice('Не удалось открыть осмотр карты.')}
};
function buyScreen(){
 dismissShop();refill.hidden=true;
 stopMove();release();Radio.phase('buy');
 if(net?.host)net.push(true);
 UtilityHUD.clear();
 $('netWait').hidden=true;
 openBuy(game,()=>{
   net?.purchase();equipView();stopMove();loadout();hudMode();Radio.init();Radio.phase('match');Sfx.play('start');
   stamp=performance.now();request();loop(stamp);
 },exit);
}
function exit(){
 dismissShop();refill.hidden=true;
 net?.close();net=null;
 if(oldConfig){Object.assign(data,oldConfig);oldConfig=null;save()}
 $('netWait').hidden=true;UtilityHUD.clear();
 Radio.phase('lobby');
 cancelAnimationFrame(raf);game=null;paused=false;stopMove();release();
 $('battle').hidden=true;$('menu').hidden=false;closeAction=null;closePanel();changeTab('lobby');
}
function board(){
 const g=game;
 return '<div class="table">'+teams.map((n,i)=>`<div><div class="row" style="color:${hues[i]}"><b>${n} · ${g.score[i]}</b><span>У / С</span></div>${g.people.filter(b=>b.team===i).sort((a,b)=>b.kills-a.kills).map(b=>`<div class="row ${b===g.me?'me':''}"><span>${b.name.replace(/[&<>]/g,'')}${b===g.me?' • Ты':b.remote?' • В сети':''}</span><b>${b.kills} / ${b.deaths}</b></div>`).join('')}</div>`).join('')+'</div>';
}
function finish(){
 const g=game;stopMove();release();
 const bonus=((g.result>0?500:200)+g.me.kills*65+g.me.headshots*25)*(g.result>0?3:1);
 data.stats[0]++;if(g.result===1)data.stats[1]++;
 data.stats[2]+=g.me.kills;data.stats[3]+=g.me.deaths;data.coins+=bonus;save();
 const available=window.Goals?.update()||0;
 Sfx.play(g.result>0?'win':'loss');
 modal((g.result===1?'Победа':g.result===-1?'Поражение':'Ничья')+' · '+g.score[g.side]+' : '+g.score[1-g.side],
 board()+`<div id="reward">${g.result>0?'Победа ×3 · ':''}${g.reason?g.reason+' · ':''}+ ${fmt(bonus)} ${coin} · Хедшоты — ${g.me.headshots}${available?' · Награды в «Целях» ('+available+')':''}</div><div class="row"><button id="leave" class="ghost">В лобби</button><button id="again" class="primary">Ещё матч</button></div>`,true,false);
 $('leave').onclick=exit;$('again').onclick=()=>startGame();if(net)$('again').hidden=true;
}
function pause(){
 dismissShop();
 if(!game||game.finished||game.shopping)return;
 if(net){
    if(!$('shade').hidden||net.waiting&&document.hidden)return;
    stopMove();release();
    modal('Матч по сети',board()+'<p>Матч продолжается. При выходе соединение закроется для обоих игроков.</p><div class="row"><button class="ghost" id="leave">В лобби</button><button class="primary" id="resume">Вернуться</button></div>',true,false);
    $('leave').onclick=exit;$('resume').onclick=()=>{closePanel();request()};
    return;
 }
 Radio.pause(true);paused=true;release();stopMove();cancelAnimationFrame(raf);
 modal('Пауза · '+maps[data.map],board()+`<div class="row"><button id="leave" class="ghost">В лобби</button><button id="options" class="ghost">Настройки</button><button id="resume" class="primary">Продолжить</button></div>`,true,false);
 $('leave').onclick=exit;$('options').onclick=()=>settings(pause);
 $('resume').onclick=resume;
}
function resume(){
 closePanel();paused=false;Object.assign(game.cfg,{allyLevel:data.allyLevel,enemyLevel:data.enemyLevel,assist:data.assist});Radio.pause(false);touch=touchDevice();c.touch=touch;Sfx.init();resize();hudMode();request();stamp=performance.now();loop(stamp);
}
$('pause').onclick=pause;
window.addEventListener('resize',()=>{if(game)resize()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game&&!paused){if(net)stopMove();else pause()}});
window.addEventListener('blur',()=>{if(game&&!paused){if(net)stopMove();else pause()}});
if('serviceWorker' in navigator&&location.hostname.endsWith('.github.io')){
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
world.addEventListener('webglcontextlost',e=>{e.preventDefault();window.leaveTour?.();if(game)pause()});
world.addEventListener('webglcontextrestored',()=>{level=createArena(world,data.map,data.mode===2);level.key=data.map+':'+(data.mode===2);resize()});
function look(dx,dy,screenDrag){
 if(!game||paused||!game.alive||net?.waiting||game.shopping)return;
 const b=game.me,rate=(screenDrag?3.7/innerWidth:.0027)*data.sens*(1-b.ads*(b.type==='sniper'?.72:b.type==='scout'?.64:b.type==='dmr'?.56:.4));
 b.yaw+=dx*rate;b.pitch=clamp(b.pitch-dy*rate,-1.23,1.27);
}
function joyMove(e){
 const r=$('stick').clientWidth*.415,dx=e.clientX-x0,dz=e.clientY-y0,m=Math.max(r,Math.hypot(dx,dz));
 c.x=dx/m;c.z=-dz/m;
 $('stick').firstChild.style.transform=`translate(${c.x*r}px,${-c.z*r}px)`;
}
$('leftPad').onpointerdown=e=>{
 if(joy!==null)return;joy=e.pointerId;$('leftPad').setPointerCapture(joy);
 x0=e.clientX;y0=e.clientY;const box=$('leftPad').getBoundingClientRect();
 Object.assign($('stick').style,{left:x0-box.left+'px',bottom:box.bottom-y0+'px'});joyMove(e);
};
function begin(e){
 if(!game?.alive||paused||game.shopping||net?.waiting||game.finished)return;
 if(e.pointerType==='touch'&&!touch){touch=true;c.touch=true;hudMode()}
 if(e.button===2){c.ads=true;return}
 const shoot=e.currentTarget===$('shoot')||e.pointerType==='mouse'&&!touch;
 if(shoot){
   const b=game.me;
   if(!game.ready&&!game.pauseTime&&!b.cool&&!b.reload){if(net&&!net.host)net.input(c,true);else game.fire(b)}
   c.fire=true;firePad=e.pointerId;$('shoot').classList.add('down')}
 if(!touch)request();
 if(!locked){
   try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
   if(!move||shoot)move={id:e.pointerId,x:e.clientX,y:e.clientY};
 }
}
$('aimArea').onpointerdown=$('shoot').onpointerdown=begin;
window.addEventListener('pointermove',e=>{
 if(e.pointerId===joy){joyMove(e);return}
 if(locked)return;
 if(move&&move.id===e.pointerId){
   look(e.clientX-move.x,e.clientY-move.y,true);move.x=e.clientX;move.y=e.clientY;
 }
});
document.addEventListener('mousemove',e=>{if(locked)look(e.movementX,e.movementY,false)});
function end(e){
 if(move?.id===e.pointerId)move=null;
 if(e.pointerId===joy){joy=null;c.x=c.z=0;$('stick').removeAttribute('style');$('stick').firstChild.style.transform=''}
 if(e.pointerId===actionFinger)clearAction();
 if(e.pointerId===firePad&&e.button!==2){c.fire=false;firePad=null;$('shoot').classList.remove('down')}
 if(e.button===2)c.ads=false;
}
window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
document.addEventListener('mousedown',e=>{if(locked&&e.button===2)c.ads=true});
document.addEventListener('mouseup',e=>{if(e.button===2)c.ads=false;else if(e.button===0&&!touch)c.fire=false});
$('battle').oncontextmenu=e=>e.preventDefault();
$('zoom').onpointerdown=()=>{c.ads=!c.ads;$('zoom').classList.toggle('down',c.ads)};
$('reload').onpointerdown=reloadWeapon;$('jump').onpointerdown=()=>c.jump=true;
window.addEventListener('keydown',e=>{
 if(e.repeat)return;
 const k=e.code;
 if(liveShop){
    if(k==='Escape'||k==='KeyB'){dismissShop();request()}
    else if(k==='Enter'&&document.activeElement?.tagName!=='BUTTON')$('deploy')?.click();
    return;
 }
 if(game?.shopping){
    if(k==='Escape'){if($('stayBuy'))$('stayBuy').click();else $('backToLobby')?.click()}
    else if(k==='Enter'&&$('deploy')&&document.activeElement?.tagName!=='BUTTON')$('deploy').click();
    return;
 }
 if(k==='Escape'){
   if($('close'))closePanel();
   else if(game&&!game.finished){if(net&&$('resume'))$('resume').click();else if(paused)resume();else pause()}
   else if(!game&&tab!=='lobby')changeTab('lobby');
   return;
 }
 if(!game||paused||game.finished)return;
 if(net&&!$('shade').hidden)return;
 if(k==='KeyB'){supplyScreen();return}
 K.add(k);
 if(k==='KeyR')reloadWeapon();
 if(k==='KeyZ')toss('frag');
 if(k==='KeyX')toss('flash');
 if(k==='KeyC')toss('smoke');
 if(k==='Space'){c.jump=true;e.preventDefault()}
 if(k==='KeyF')fast();
 if(k==='KeyG')passPack();
 if(k==='KeyE'&&!game.alive)game.next();
 if(k==='KeyP')pause();
 if(['Digit1','Digit2','Digit3'].includes(k))switchTo([game.me.primary,game.me.secondary,'knife'][+k.at(-1)-1]);
});
window.addEventListener('keyup',e=>K.delete(e.code));
function loop(ts){
 if(!game||paused||game.finished)return;
 const g=game;
 let delta=Math.min(.16,Math.max(0,(ts-stamp)*.001));stamp=ts;
 // Reduce the world resolution on a sustained slowdown. HUD and aim stay sharp.
 if(delta>0&&!document.hidden&&(data.quality<2||net)){
    slowFor=delta>.039?slowFor+1:Math.max(0,slowFor-2);
    if(slowFor>(net?12:17)&&detail>.68){detail*=.81;slowFor=0;resize()}
 }
 if(joy===null){c.z=Number(K.has('KeyW'))-Number(K.has('KeyS'));c.x=Number(K.has('KeyD'))-Number(K.has('KeyA'))}
 c.use=K.has('KeyE')||actionFinger!==null;
 if(net){
   net.frame(ts,c,delta);
   if(!net.host)delta=0;
   if(g.shopping){buyScreen();return}
   $('netWait').hidden=!net.waiting;
   if(net.waiting){raf=requestAnimationFrame(loop);return}
   activeSlot();
 }
 while(delta>0&&!g.finished&&!g.shopping){
   const speed=g.speed,dt=Math.min(1/55,delta*speed);g.tick(dt,c);delta-=dt/speed;
 }
 if(net?.host)net.push();
 if(!g.finished){
   if(!g.alive&&$('follow').textContent.split('  ')[0]!==g.view.name)updateWatch();
   const v=g.view;
   cam={x:v.x,y:1.56+v.y+v.motion*Math.sin(v.phase*2)*.018,z:v.z,yaw:v.yaw,pitch:v.pitch+v.kick*.007,
        fov:1.16-v.ads*(v.type==='sniper'?.78:v.type==='scout'?.64:v.type==='dmr'?.54:.34)};
   supplyHUD(g);
   level.render(cam,g.people.filter(b=>b!==v&&b.hp>0&&!g.grenades.blocked(v,b)),g.ops?.ground||null);
   objectiveControls();UtilityHUD.refresh(g,touch);
   drawHud(g,v,innerWidth,innerHeight);
   if(g.shopping){buyScreen();return}
   Radio.watch(g);
   raf=requestAnimationFrame(loop);
 }
}

function drawObjective({g,v,m,q,ops,u,w,h,mid,y,x0,r,project,text,line,rect,a}){
 const gold='#ffd461',hot='#ff7140',blue='#7fe2ff',bg='#0d1724e3';
 const badges=ops.sites.map(p=>({point:p,label:p.id,color:p.id==='A'?blue:'#ffb558'}));
 const lost=!q.carrier&&!q.planted;
 const floorCase=q.planted||g.side===1&&lost;
 const active=ops.at(v);
 function pin(p,label,col,ground=false){
   const d=dist(v,p);
   if(d<2.3||active?.id===label&&d<active.r)return;
   const mark=project(p.x,ground?.65:2.95,p.z);
   if(!mark||mark[0]<u*1.4||mark[0]>w-u*1.4||mark[1]<h*.14||mark[1]>h*.84)return;
   const x=mark[0],top=Math.min(mark[1],h*.42),radius=Math.max(9,.78*u);
   if(!ground&&Math.abs(x-mid)<u*4&&top>h*.375)return;
   a.save();a.translate(x,top);a.rotate(Math.PI/4);
   const half=radius*.87;
   rect(-half,-half,half*2,half*2,bg);
   a.strokeStyle=col;a.lineWidth=1.65;a.strokeRect(-half,-half,half*2,half*2);a.restore();
   text(label,x,top,Math.max(11,.98*u),col);
   text(Math.round(d)+' м',x,top-radius*1.75,Math.max(10,.79*u));
   if(ground&&mark[1]>top+radius*1.32)line(x,top+radius*1.32,x,mark[1],1.45,col);
 }
 if(!g.ready&&v.ads<.55){
   if(!q.planted)for(const b of badges)pin(b.point,b.label,b.color);
   if(floorCase)pin(q,q.planted?q.site.id:'!',q.planted?hot:gold,true);
 }
 let caption,highlight;
 if(q.planted){
   caption=(g.side?'Защищай ':'Обезвредь ')+q.site.id+'  ·  '+Math.round(dist(v,q))+' м';highlight=hot;
 }else if(g.side===0){
   caption=ops.alert?'Контакт · '+ops.alert:'Защита A и B';highlight=blue;
 }else if(lost){caption='Подбери бомбу · '+Math.round(dist(v,q))+' м';highlight=gold}
 else if(m.carrying){caption=active?'Установка на '+active.id:'Бомба у тебя  ·  Цель '+ops.target;highlight=gold}
 else{caption='Цель '+ops.target+'  ·  Бомба у '+q.carrier.name;highlight=gold}
 const titleY=y+4.94*u;
 const badge=(str,xx,yy,color,size)=>{
    a.font='700 '+size+'px Rubik,Arial';
    const length=a.measureText(str).width+1.55*u;
    rect(xx-length/2,yy-u*.84,length,u*1.68,bg);
    rect(xx-length/2,yy-u*.84,2,u*1.68,color);
    text(str,xx,yy,size,color);
 };
 badge(caption,mid,titleY,highlight,Math.max(10,u*.87));
 if(q.actor&&(q.actor.team===g.side||dist(v,q.actor)<8)&&!g.ready){
   const owner=q.actor===m?'Ты':q.actor.team===g.side?q.actor.name:'Противник';
   const label=(q.planted?'Разминирование':'Установка')+' · '+owner;
   badge(label,mid,titleY+2.04*u,'#fff',Math.max(10,u*.82));
   rect(mid-u*6.7,titleY+u*2.92,u*13.4,4,bg);
   rect(mid-u*6.7,titleY+u*2.92,u*13.4*q.progress,4,g.side?gold:blue);
 }else if(ops.text?.until>g.time&&!g.ready&&!caption.includes(ops.text.message)){
   badge(ops.text.message,mid,titleY+2.03*u,'#f4f4f4',Math.max(10,u*.85));
 }
 // Keep both objective distances readable even if the destination is behind the player.
 const positions=q.planted?[q.site]:ops.sites;
 positions.forEach((site,i)=>{
    const p=q.planted?q:site;
    const xx=x0+(positions.length>1?(i?1:-1)*r*.52:0),yy=y+2*r+u*.92;
    const col=q.planted?hot:site.id==='A'?blue:'#ffb558';
    const length=positions.length>1?r*.99:r*1.6;
    rect(xx-length/2,yy-u*.7,length,u*1.39,bg);
    text(site.id+' '+Math.round(dist(v,p))+' м',xx,yy,Math.max(9,u*.76),col);
 });
}
function drawHud(g,v,w,h){
 const a=canvas,u=unit,m=g.me,s=Math.sin(cam.yaw),co=Math.cos(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
 const lens=h/2/Math.tan(cam.fov/2),mid=w/2,cy=h/2;
 function project(x,y,z){
   x-=cam.x;y-=cam.y;z-=cam.z;
   const f=x*s-z*co,d=f*cp+y*sp;
   return d<.09?null:[mid+(x*co+z*s)*lens/d,cy-(y*cp-f*sp)*lens/d,d];
 }
 a.setTransform(px,0,0,px,0,0);a.clearRect(0,0,w,h);
 const text=(val,x,y,size,color='#fff',align='center')=>{
   a.font='700 '+size+'px Rubik,Arial';a.textAlign=align;a.textBaseline='middle';
   a.shadowColor='#081018cc';a.shadowBlur=3*px;a.shadowOffsetY=px;
   a.fillStyle=color;a.fillText(val,x,y);a.shadowBlur=a.shadowOffsetY=0;
 };
 function rect(x,y,w,h,fill){a.fillStyle=fill;a.fillRect(x,y,w,h)}
 function line(x,y,endX,endY,width,color){
   a.beginPath();a.moveTo(x,y);a.lineTo(endX,endY);a.lineWidth=width;a.strokeStyle=color;a.stroke();
 }
 const panel='#08111dd1',ops=g.ops,q=ops?.bomb;
 for(const l of g.lines){
   if(g.grenades.blocked(v,l.a)||g.grenades.blocked(v,l.end))continue;
   const b=project(l.end.x,l.end.y,l.end.z),p=project(l.a.x,l.a.y,l.a.z);
   if(!b)continue;
   if(p&&!l.local)line(p[0],p[1],b[0],b[1],1.2,'#ffd56cad');
   for(let j=0;j<4;j++){
     let r=Math.random()*6;
     line(b[0],b[1],b[0]+Math.cos(j*2.7)*r,b[1]+Math.sin(j*2.7)*r,1.4,'#ffe9a8');
   }
 }
 for(const b of g.people)if(b!==v&&b.hp>0){
   const p=project(b.x,2.1,b.z);
   if(!p||p[0]<0||p[0]>w||dist(v,b)>43||v.blind>.08||g.grenades.blocked(v,b)||g.nav.trace(v,b,cam.y,1.55)<1)continue;
   const x=p[0],y=p[1],team=hues[b.team];
   if(b.team===g.side){
     text(b.name,x,y-u*.55,Math.max(10,u*.85),team);
     rect(x-u,y+2,2*u,3,panel);rect(x-u,y+2,2*u*b.hp/100,3,team);
   }else{
     line(x-u*.34,y,x,y+u*.25,2.5,team);line(x,y+u*.25,x+u*.34,y,2.5,team);
   }
 }
 g.grenades.draw(a,project,w,h,u,v,cam.fov);
 if(v.hp>0){
   const type=v.type,scope=(type==='sniper'||type==='scout')&&v.ads>.8;
   if(scope){
     a.fillStyle='#070b11ed';a.beginPath();a.rect(0,0,w,h);a.arc(mid,cy,.48*h,0,Math.PI*2);a.fill('evenodd');
     line(mid-h*.48,cy,mid+h*.48,cy,1.5,'#18212b');line(mid,cy-h*.48,mid,cy+h*.48,1.5,'#18212b');
   }else{
     a.setTransform(1,0,0,1,0,0);
     const now=performance.now(),dt=Math.min(.12,(now-lastPose)*.001);lastPose=now;
     if(held!==type){held=type;raised=now}
     if(v.kick>0||v.ads>.15||v.reload||v.swing)raised=now-400;
     const pose={type,skin:skin(type),gloves:skin('gloves'),time:net&&!net.host?net.frameTime:g.time,bob:v.motion,kick:v.kick,flash:v.flash/.065,
       reload:q?.actor===v ? .47:v.reload?1-v.reload/Weapons[type].reload:0,ads:v.ads,swing:v.swing?1-v.swing/.38:0,
       phase:v.phase,dt,equip:Math.min(1,(now-raised)/400)};
     if(!level.viewModel?.(pose))Armory.draw(a,hud.width,hud.height,pose);
     a.setTransform(px,0,0,px,0,0);
   }
   const d=(.25+v.kick*.29+v.motion*.105)*u;
   if(!scope)for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){
     for(const [width,col] of [[3.5,'#050f17ca'],[1.9,'#fafdfb']])line(mid+x*d,cy+y*d,mid+x*(d+u*.45),cy+y*(d+u*.45),width,col);
   }
   rect(mid-1.3,cy-1.3,2.6,2.6,scope?'red':'white');
   if(v.reload){
     a.beginPath();a.arc(mid,cy,1.1*u,-Math.PI/2,Math.PI*(1.5-2*v.reload/Weapons[type].reload));a.lineWidth=2.4;a.strokeStyle='#ffae52';a.stroke();
     text('Перезарядка',mid,cy+u*2,u*.85);
   }
 }
 if(g.hit>0&&g.alive){
   for(const dx of [-1,1])for(const dy of [-1,1])line(mid+dx*u*.5,cy+dy*u*.5,mid+dx*u*.94,cy+dy*u*.94,2.1,g.crit?'#ff6339':'#ffe292');
   text(g.number,mid+1.65*u,cy-1.8*u,1.06*u,g.crit?'#ff7444':'#fff');
 }
 if(g.hurt>0&&g.alive){
   const r=a.createRadialGradient(mid,cy,h*.2,mid,cy,w*.56);
   r.addColorStop(0,'#e90b0100');r.addColorStop(1,'rgba(226,25,10,'+g.hurt*1.72+')');
   rect(0,0,w,h,r);
   const p=g.from-cam.yaw-Math.PI/2;
   a.beginPath();a.arc(mid,cy,h*.16,p-.38,p+.38);a.strokeStyle='#ff4120';a.lineWidth=4;a.stroke();
 }
 // North-up radar with sight and gunfire contacts.
 const radar=Math.min(h*.231,w*.138),x0=w*.031+radar/2,y0=h*.035+radar/2,r=radar/2,f=radar/Math.hypot(g.map.width-3,g.map.depth-3);
 a.save();a.beginPath();a.arc(x0,y0,r,0,Math.PI*2);a.clip();rect(x0-r,y0-r,radar,radar,'#09121dcc');
 for(const b of g.map.walls)rect(x0+f*(b.x-b.w*.5),y0+f*(b.z-b.d*.5),f*b.w,f*b.d,'#8898a596');
 if(ops){
    for(const p of ops.sites){
      const color=p.id==='A'?'#69deff':'#ffad4a',xx=x0+p.x*f,yy=y0+p.z*f;
      a.beginPath();a.arc(xx,yy,Math.max(6.6,u*.53),0,Math.PI*2);a.fillStyle='#0d1b2ae3';a.fill();
      a.lineWidth=1;a.strokeStyle=color;a.stroke();text(p.id,xx,yy,Math.max(9,u*.76),color);
    }
    if(q.planted||g.side===1){
      const pos=q.carrier||q;const xx=x0+pos.x*f,yy=y0+pos.z*f;
      a.beginPath();a.arc(xx,yy,5.2+Math.sin(g.time*6)*1.32,0,Math.PI*2);a.strokeStyle=q.planted?'#ff4330':'#ffce41';a.lineWidth=2;a.stroke();
    }
 }
 a.translate(x0+v.x*f,y0+v.z*f);a.rotate(cam.yaw);
 a.fillStyle='#ecf8ff3b';a.beginPath();a.moveTo(0,0);a.lineTo(-r*.72,-r*.95);a.lineTo(r*.72,-r*.95);a.fill();
 a.fillStyle='white';a.beginPath();a.moveTo(0,-6);a.lineTo(4,4);a.lineTo(0,2);a.lineTo(-4,4);a.fill();a.restore();
 for(const b of g.people)if(b!==v&&b.hp>0){
   if(b.team!==v.team&&(v.blind>.08||g.grenades.blocked(v,b)))continue;
   if(b.team!==v.team&&!(b.flash>0&&dist(v,b)<22)&&(g.nav.trace(v,b)<1||Math.cos(v.yaw-Math.atan2(b.x-v.x,v.z-b.z))<.32))continue;
   a.fillStyle=hues[b.team];a.beginPath();a.arc(x0+b.x*f,y0+b.z*f,Math.max(2.4,u*.175),0,Math.PI*2);a.fill();
 }
 a.beginPath();a.arc(x0,y0,r,0,Math.PI*2);a.strokeStyle='#ffffff88';a.lineWidth=1.5;a.stroke();
 if(net){
   const ms=Math.round(net.ping);
   const label=(net.room.path||'Сеть')+(ms?' · '+ms+' мс':'');
   const left=x0+r+u*.48;
   rect(left,y0-r,u*9.5,u*1.48,panel);
   text(label,left+4.75*u,y0-r+u*.74,Math.max(9,u*.80),ms>220?'#ff9b65':ms>110?'#ffe481':'#94efcc');
 }
 const y=h*.033,tm=Math.ceil(g.remaining);
 rect(mid-u*3.1,y,u*6.2,u*2.36,panel);
 if(q?.planted)rect(mid-u*3.1,y,u*6.2,u*2.36,ops.flashUntil>g.time?'#c23719':'#6c2417');
 text(Math.floor(tm/60)+':'+String(tm%60).padStart(2,'0'),mid,y+1.2*u,1.24*u,tm<11&&!q?.planted?'#ff7040':'white');
 for(let i=0;i<2;i++){
   const j=i===0?-1:1,xx=mid+j*4.68*u;
   rect(xx-1.52*u,y,3.04*u,2.36*u,i?'#bc3d1bea':'#006e95eb');
   rect(xx-1.52*u,y+2.28*u,3.04*u,2,hues[i]);text(g.score[i],xx,y+u*1.2,1.5*u);
   let count=g.people.filter(b=>b.team===i&&b.hp>0).length;
   if(!g.tdm)for(let k=0;k<5;k++)rect(xx+(k-2.37)*u*.59,y+2.66*u,.44*u,.34*u,k<count?hues[i]:'#272e39a8');
 }
 text(g.tdm?'УБИЙСТВА  '+g.frags.join(' : ')+'  /  8':'РАУНД '+g.round+'  ·  ДО 8',mid,y+u*3.09,Math.max(9,u*.72));
 if(ops&&!g.pauseTime&&!g.ready)drawObjective({g,v,m,q,ops,u,w,h,mid,y,x0,r,project,text,line,rect,a});
 let k=0;
 for(const l of g.feed)if(l.until>g.time){
   if(k>2&&touch)break;
   const top=h*.035+(k++)*1.6*u,x=w*.965-Math.min(75,h*.137);
   const size=Math.max(9,u*.82);
   a.font='700 '+size+'px Rubik,Arial';
   const length=a.measureText(l.victim).width;
   rect(x-length-a.measureText(l.name).width-u*2.4,top,length+a.measureText(l.name).width+u*2.8,u*1.36,'#0c141eba');
   text(l.victim,x,top+.7*u,size,hues[1-l.team],'right');text(l.head?'✦':'×',x-length-u,top+.7*u,u,'#fff');
   text(l.name,x-length-u*2,top+.7*u,size,hues[l.team],'right');
 }
 if(g.alive){
   const bottom=h-Math.max(.045*h,u*1.2),left=.04*w,right=.96*w;
   rect(left-u*.6,bottom-u*1.35,u*8.15,2.43*u,panel);
   text('+',left+u*.5,bottom,1.65*u,hues[m.team]);text(Math.ceil(m.hp),left+1.4*u,bottom,1.48*u,'white','left');
   if(m.kit){
     rect(left-u*.6,bottom-u*3.1,u*8.15,1.52*u,'#071e28e6');
     text('НАБОР  ·  3 с',left,bottom-u*2.32,Math.max(10,u*.87),'#92ebd6','left');
   }
   text('◆ '+m.shield,left+4.8*u,bottom,u,'#72ddff','left');
   rect(left-u*.6,bottom+1.05*u,u*8.15*m.hp/100,3,m.hp<=30?'#ff6530':hues[m.team]);
   rect(right-u*9.15,bottom-u*1.35,u*9.15,2.43*u,panel);
   text(nameOf(m.type),right-u*8.7,bottom,u*.95,'#d4e0ea','left');
   text(m.type==='knife'?'∞':m.ammo[m.type]+' / '+Weapons[m.type].max,right-u*.45,bottom,1.15*u,m.ammo[m.type]<5&&m.type!=='knife'?'#ff884e':'white','right');
   if(g.frag?.until>g.time)text('×  '+g.frag.name+'   +25 ЩИТА',mid,h*.686,1.03*u,'#e5faff');
 }else{
   rect(mid-9.5*u,h*.67,u*19,u*3.6,panel);
   text('Тебя убил '+g.killer,mid,h*.67+u,u*1.15,'#ffb088');
   text(g.tdm?'Возрождение через '+Math.ceil(m.dead)+' с':'Наблюдение · ×'+g.speed,mid,h*.67+u*2.54,u*.94);
 }
 if(g.ready>0||g.pauseTime>0){
   const str=g.pauseTime?g.roundWinner===-1?'РАУНД ЗАВЕРШЁН':g.roundWinner===g.side?'РАУНД ВЫИГРАН':'РАУНД ПРОИГРАН':
   teams[g.side].toUpperCase()+'   /   '+maps[data.map].toUpperCase();
   rect(mid-u*10,h*.27,20*u,2.85*u,panel);
   text(str,mid,h*.27+u*1.45,u*1.22,g.pauseTime?'white':hues[g.side]);
   if(g.tdm&&g.pauseTime)text(g.reason,mid,h*.27+u*4,u,'#fff');
   if(ops){
      const assignment=m.role==='M'?'центр':'плент '+m.role;
      const line=g.pauseTime?g.reason:g.side===0?'Твоя позиция · '+assignment:(m.carrying?'Бомба у тебя':'Бомба у союзника')+' · Цель '+ops.target;
      rect(mid-u*10,h*.27+u*2.84,20*u,1.95*u,'#101925e0');
      text(line,mid,h*.27+u*3.76,.91*u,'#fff3dc');
      if(g.reason?.includes('взорвалась')&&g.pauseTime>2.4){
        rect(0,0,w,h,'rgba(255,152,53,'+Math.max(0,(g.pauseTime-2.4)*.78)+')');
      }
   }
 }
}
})();
