// Music streams from the same origin. Brief voice calls share the effects mixer.
const Radio=(()=>{
 const clips=['combo','defence','victory','disarm','rush','caucasus','aura','boom'];
 const samples=new Map(),loading=new Set(),previous={};
 let ctx,track,music,voice,current,scene='lobby',quiet=false,spoken=false,exploded=false,lastFrag=-100;
 let stamp=-100,seq=0;
 const mix={lobby:.77,buy:.6,match:0,tension:.22,score:.59,finish:.74};
 function levels(){
    if(!ctx)return;
    const silent=quiet||document.hidden;
    voice.gain.setTargetAtTime(silent?0:data.voice,ctx.currentTime,.025);
    const n=(mix[scene]||0)*data.music*(current?.23:1);
    music.gain.setTargetAtTime(silent?0:n,ctx.currentTime,silent?.017:.22);
    if(!silent&&n>0&&data.volume>0&&track.paused)track.play().catch(()=>{});
    if(silent||!n||!data.volume){
       const id=++seq;
       setTimeout(()=>{if(seq===id&&(quiet||document.hidden||!mix[scene]||!data.music||!data.volume))track.pause()},silent?40:900);
    }else seq++;
 }
 function init(){
   if(ctx){if(ctx.state!=='running')ctx.resume().catch(()=>{});levels();return}
   Sfx.init();Sfx.volume(data.volume);
   if(!Sfx.context||!Sfx.output)return;
   try{
     ctx=Sfx.context;
     voice=ctx.createGain();voice.connect(Sfx.output);
     music=ctx.createGain();music.gain.value=0;music.connect(Sfx.output);
     track=new Audio('tactical.mp3');track.preload='auto';track.loop=true;
     ctx.createMediaElementSource(track).connect(music);
     levels();
   }catch{ctx=null}
 }
 function preload(){
   if(!ctx)return;
   for(const key of clips)if(!samples.has(key)&&!loading.has(key)){
     loading.add(key);
     fetch(key+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
       .then(bytes=>ctx.decodeAudioData(bytes)).then(buf=>samples.set(key,buf))
       .catch(()=>{}).finally(()=>loading.delete(key));
   }
 }
 function stop(){
    if(!current)return;
    const src=current.src;current=null;src.onended=null;
    try{src.stop()}catch{}
    levels();
 }
 function say(key,offset=0){
    if(!ctx||!data.voice||!data.volume||quiet||!samples.has(key))return false;
    stop();
    const src=ctx.createBufferSource();src.buffer=samples.get(key);src.connect(voice);
    src.onended=()=>{if(current?.src===src){current=null;levels()}};
    src.start(0,offset);current={src,key,at:ctx.currentTime-offset};
    levels();return true;
 }
 function choose(team,keys){
    const list=keys.filter(k=>k!==previous[team]);
    previous[team]=list[Math.floor(Math.random()*list.length)];say(previous[team]);
 }
 function phase(next){
   if(next==='buy'){spoken=exploded=false;lastFrag=-100;preload()}
   if(next==='lobby')stamp=-100;
   if(next==='match'||next==='lobby')stop();
   scene=next;quiet=false;levels();
 }
 function watch(g){
    if(!ctx||!g.ops||g.pauseTime||g.finished||g.shopping||g.ready)return;
    const q=g.ops.bomb;
    if(!q.planted)return;
    if(scene!=='tension'&&g.remaining<=16){scene='tension';levels()}
    if(g.remaining<=6.45&&g.speed===1&&!spoken&&!q.actor){
       spoken=say('boom',Math.max(0,6.45-g.remaining));
    }
    if(current?.key==='boom'&&g.speed!==1)stop();
 }
 function event(name,g){
    if(!ctx||!g)return;
    if(name==='head'||name==='kill'){
       if((g.time-lastFrag<5.5||name==='head'&&g.time-stamp>24)&&!current){
         stamp=g.time;say('combo');
       }
       lastFrag=g.time;
    }
    if(!g.ops){
       if(name==='finish')phase('finish');
       else if(name==='round')phase('score');
       return;
    }
    if(name==='action'&&g.ops.bomb.planted&&!spoken&&!g.people.some(b=>b.team===1&&b.hp>0)){
       spoken=say('disarm');
    }
    if(name==='blast'){
       exploded=true;
       if(current?.key!=='boom'||ctx.currentTime-current.at<5.75)say('boom',6.39);
    }
    if(name==='round'||name==='finish'){
       phase(name==='finish'?'finish':'score');
       if(exploded)return;
       if(g.roundWinner===0)choose(0,['defence','victory']);
       else if(g.roundWinner===1)choose(1,['rush','aura','caucasus']);
    }
 }
 const pause=v=>{quiet=v;if(v)stop();levels()};
 for(const type of ['pointerdown','keydown','click'])document.addEventListener(type,()=>{if(!ctx||ctx.state!=='running'||track?.paused&&mix[scene]&&!quiet)init()},{capture:true});
 document.addEventListener('visibilitychange',levels);
 return {init,levels,phase,event,watch,pause};
})();
