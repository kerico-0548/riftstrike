// A non-scoring inspection of the same scene, shader and loadout used in matches.
(() => {
 'use strict';
 const shots=[
   ['Проспект Припяти',0,-82,1.63,-3,-43,.098,1.18],
   ['Парк аттракционов',-11,-75,1.67,-36,-44,.252,1.07],
   ['Автостанция',-1,-65.8,1.65,3,-54,.046,1.09],
   ['A   /   Двор аптеки',-19.07,18.3,1.72,-33,14.61,.061,1.12],
   ['B   /   Турбинный цех',20,29.3,1.78,33,24,.135,1.18],
   ['Пропускной пункт',0,82,1.67,2,53,.13,1.12],
   ['Группа захвата',0,76,1.42,0,65,-.094,1.03]
 ];
 const gear=['rifle','pistol','knife','carbine','sniper','heavy','shotgun','burst','smg','vector','lmg','dmr','scout',null];
 window.zoneTour=(world,level)=>{
   const ui=document.createElement('section');
   ui.id='tour';ui.setAttribute('aria-label','Осмотр карты Чернобыль');
   ui.innerHTML=`
     <div class="tourTitle"><span>Чернобыль</span><em></em>Осмотр карты</div>
     <button id="tourExit">В лобби ${ico('close')}</button>
     <div class="tourBar">
       <button id="tourGear" aria-label="Сменить оружие"></button>
       <div class="tourNav">
         <button aria-label="Предыдущая позиция" id="tourPrev">‹</button>
         <div aria-live="polite"><small id="tourIndex"></small><strong id="tourPlace"></strong></div>
         <button aria-label="Следующая позиция" id="tourNext">›</button>
       </div>
       <button id="tourPlay" class="primary">${ico('play')} Играть</button>
     </div>`;
   $('menu').hidden=true;
   document.body.append(ui);ui.prepend(world);
   let i=0,k=0,raf=0,drag=null,dx=0,dy=0,born=performance.now(),raised=born-500,latency=0;
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
   function resize(){
     const fac=Math.min(devicePixelRatio||1,(level.cpu?640:[960,1520,2048][data.quality]||1440)/innerWidth);
     world.width=Math.round(innerWidth*fac);world.height=Math.round(innerHeight*fac);
   }
   function place(n){
     i=(n+shots.length)%shots.length;dx=0;dy=0;born=performance.now();
     $('tourIndex').textContent='0'+(i+1)+'   /   0'+shots.length;
     $('tourPlace').textContent=shots[i][0];
   }
   function swap(n){
     k=n%gear.length;
     const t=gear[k];
     $('tourGear').innerHTML=(t?'<span class="tourIcon">'+thumb(current(t))+'</span>':'')+'<span>'+(t?Weapons[t].name:'Без оружия')+'</span>'+ico('swap');
     raised=performance.now();
   }
   function frame(now){
     raf=requestAnimationFrame(frame);
     if(document.hidden||innerHeight>innerWidth||now-latency<(level.cpu?55:25))return;
     latency=now;
     const [,x,z,y,X,Z,p,fov]=shots[i],t=now*.001;
     const pan=(still||drag||dx||dy)?0:Math.sin((now-born)*.00041)*.052;
     const camera={x,z,y,yaw:Math.atan2(X-x,z-Z)+dx+pan,pitch:Math.max(-1.25,Math.min(1.25,p+dy)),fov};
     const actors=i===6?[0,1].map((team)=>({
       team,slot:team+1,x:team?.18:-1.55,z:72.45,y:0,yaw:Math.PI+(team?.23:-.47),pitch:-.085+.025*Math.sin(t*2+team),
       type:team?'carbine':'rifle',stride:0,phase:0,motion:0
     })):[];
     level.render(camera,actors);
     const type=gear[k];
     if(type&&level.viewModel)level.viewModel({type,skin:skin(type),gloves:skin('gloves'),time:t,equip:still?1:Math.min(1,(now-raised)/400),phase:0});
   }
   function keys(e){
     if(e.repeat)return;
     if(e.code==='Escape')close();
     else if(e.code==='ArrowRight')place(i+1);
     else if(e.code==='ArrowLeft')place(i-1);
     else if(e.code==='KeyQ')swap(k+1);
   }
   function close(){
     cancelAnimationFrame(raf);window.removeEventListener('keydown',keys);
     window.removeEventListener('resize',resize);
     $('battle').prepend(world);ui.remove();$('menu').hidden=false;window.leaveTour=null;
     const url=new URL(location.href);
     if(url.searchParams.has('tour')){
       url.searchParams.delete('tour');history.replaceState(null,'',url);
     }
   }
   ui.onpointerdown=e=>{
     if(e.target.closest('button'))return;
     ui.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:dx,b:dy};
   };
   ui.onpointermove=e=>{
     if(drag?.id!==e.pointerId)return;
     dx=drag.a-(e.clientX-drag.x)*2.65/innerWidth;
     dy=Math.max(-1.4,Math.min(1.4,drag.b+(e.clientY-drag.y)*1.6/innerHeight));
   };
   ui.onlostpointercapture=ui.onpointercancel=ui.onpointerup=()=>drag=null;
   $('tourExit').onclick=close;
   $('tourPlay').onclick=()=>{close();data.map='chernobyl';refresh();$('play').click()};
   $('tourGear').onclick=()=>swap(k+1);$('tourGear').hidden=!level.viewModel;
   $('tourPrev').onclick=()=>place(i-1);$('tourNext').onclick=()=>place(i+1);
   window.leaveTour=close;
   window.addEventListener('keydown',keys);window.addEventListener('resize',resize);
   resize();place(0);swap(0);raf=requestAnimationFrame(frame);
 };
 if(new URLSearchParams(location.search).get('tour')==='1'&&!location.hash)window.openZoneTour();
})();
