// Match-local objective. No map- or team-wide access to unseen opponents.
(() => {
'use strict';
const {random,sin,cos,hypot,atan2,min,max,abs}=Math;
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const angle=(a,b)=>atan2(b.x-a.x,a.z-b.z);
const pick=a=>a[Math.floor(random()*a.length)];
const roll=n=>(random()-.5)*n*2;
const copy=p=>({x:p.x,z:p.z});
const other=id=>id==='A'?'B':'A';
const PLANT=3,DEFUSE=5,FUSE=32;
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function choose(items,last){return pick(items.filter(x=>x!==last))}
window.Demolition=class Demolition{
 constructor(g){
   this.g=g;
   this.sites=g.map.sites;
   this.byID=Object.fromEntries(this.sites.map(p=>[p.id,p]));
   this.previous='';this.prevDefense='';this.history=[];
 }
 get now(){return this.g.time}
 get age(){return this.now-this.began}
 get ground(){
   const q=this.bomb;
   return q.carrier?null:{x:q.x,z:q.z,planted:q.planted,blink:q.planted&&this.now<this.flashUntil};
 }
 get allies(){return this.g.people.filter(b=>b.team===this.g.side&&b.hp>0)}
 at(p){return this.sites.find(s=>distance(p,s)<=s.r)}
 snap(x,z){return copy(this.g.nav.near({x,z}))}
 reset(){
   const g=this.g;
   this.midBias=random()<.5?-1:1;this.retarget=0;this.began=g.time;this.lastIntel=-100;this.alert=null;this.info=[new Map(),new Map()];
   this.nextOrder=0;this.flashUntil=-1;this.runner=null;this.rescuer=null;this.shifted=false;this.text=null;
   this.bomb={carrier:null,planted:false,actor:null,site:null,progress:0,seconds:0,x:0,z:0};
   const ct=g.people.filter(b=>b.team===0).sort((a,b)=>a.x-b.x);
   const ts=g.people.filter(b=>b.team===1);
   for(const b of g.people)Object.assign(b,{intent:null,goal:null,steps:[],retry:0,angle:null,stall:0,avoid:0,
      flank:random()>.5?1:-1,report:-1,lag:random()*.6,coverIndex:0,role:null,retake:null,post:null,lastCall:null,wait:0,displaced:0,stationary:0});
   // A team's plan is rolled independently of the other side's plan.
   const initial=pick(['A','B']);
   const forced=this.history.length>=2&&this.history.at(-1).start===this.history.at(-2).start;
   const site=forced?other(this.history.at(-1).start):initial;
   const rush=['push','push','split','split','mid','bait','wide','late'];
   this.attack=choose(rush,this.previous);this.previous=this.attack;
   const base=['212','212','212','212','212','212','311','113','221','122'];
   this.defense=this.prevDefense==='212'?pick(base):choose(base,this.prevDefense);
   this.prevDefense=this.defense;
   this.target=site;
   this.history.push({start:site,attack:this.attack,defense:this.defense});
   const duties=[...('A'.repeat(+this.defense[0])+'M'.repeat(+this.defense[1])+'B'.repeat(+this.defense[2]))];
   const counts={A:0,B:0,M:0};
   for(let i=0;i<ct.length;i++){
      const b=ct[i],id=duties[i],n=counts[id]++;
      b.role=id;b.anchor=n===0;b.coverIndex=n;
      this.assignDefense(b,id,n);
   }
   // Occasionally trade close and deep angles, without changing flank counts.
   for(const id of ['A','B']){
     const team=ct.filter(b=>b.role===id);
     if(team.length>1&&random()<.5){
       const [a,b]=team;
       [a.post,b.post]=[b.post,a.post];[a.watch,b.watch]=[b.watch,a.watch];
     }
   }
   const side=site==='A'?-1:1;
   const humans=ts.find(v=>v.human);
   const pack=humans||pick(ts.filter(v=>v.x*side>=0));
   this.give(pack,true);this.startPos=copy(pack);
   const group=ts.filter(x=>x!==pack).sort((a,b)=>(b.x-a.x)*side);
   group.forEach((b,i)=>{b.role=['entry','wing','support','scout'][i];b.coverIndex=i});
   pack.role='carrier';pack.coverIndex=4;
   this.makeAttack(site);
   this.dispatch(true);
 }
 assignDefense(b,id,n){
   const sign=id==='A'?-1:1;
   if(id==='M'){
     const lane=(n?1:-1)*this.midBias;
     b.post=this.snap(lane*(4.7+roll(1.5)),7+roll(2.4));b.watch={x:lane*4.5,z:-10};
     return;
   }
   const p=this.byID[id],offsets=[[3.45,2.9],[-5,1.2],[.5,-5.8]];
   const [dx,dz]=offsets[n];
   const watch=this.snap(p.x+sign*(n===0?4:-5),p.z-11);
   b.post=this.post(p,dx*sign+roll(1.7),dz+roll(2.1),watch,1);
   b.watch=watch;
 }
 // Select a walkable post with a sight line and a nearby escape, not a clump at the marker.
 post(p,dx,dz,watch,team){
   const v={x:p.x+dx,z:p.z+dz},nav=this.g.nav;
   let best=Infinity,spot;
   const prior=this.g.people.filter(a=>a.team===team&&a.post);
   for(const n of nav.list){
     const d=(v.x-n.x)**2+(v.z-n.z)**2;
     if(d>24||d>best||distance(n,p)<2)continue;
     let cost=d+random()*1.8;
     if(nav.trace(n,watch)<1)cost+=8;
     if(nav.trace(n,p)<1)cost+=6;
     if(nav.open(n.x,n.z,1.65))cost+=3;
     for(const a of prior)if(distance(n,a.post)<2.8)cost+=19;
     if(cost<best){best=cost;spot=n}
   }
   return copy(spot||nav.near(v));
 }
 makeAttack(id,redirect=false){
   this.target=id;
   const p=this.byID[id],sign=id==='A'?-1:1,plan=this.attack;
   const wide=plan==='wide'||random()<.43,main=wide?28:18;
   const same=this.g.people.filter(b=>b.team===1&&b.hp>0);
   const pts=[[2.6,4.8],[-5.2,2.7],[4.9,-1.3],[-4.2,-3.8],[0,-5]];
   for(const b of same){
     const i=b.coverIndex,carrier=b===this.bomb.carrier;
     const fake=!carrier&&(plan==='bait'&&i>=2||plan==='late'&&i===3);
     const mid=!carrier&&(plan==='split'&&i>=2||plan==='mid'&&i!==0||plan==='wide'&&i===3);
     const lane=fake?-sign*23:mid?sign*5.7:sign*(i===1&&plan!=='push'?(wide?16:28):main)+roll(1.75);
     b.steps=redirect?[]:[this.snap(lane,-this.g.map.depth*.246+roll(3)),this.snap(lane+roll(1.4),-3+roll(2))];
     if(fake&&!redirect)b.steps.push(this.snap(-p.x,4));
     if(mid&&!redirect)b.steps.push(this.snap(sign*6,5+roll(1.6)));
     if(!mid&&!fake&&!redirect)b.steps.push(this.snap(lane,3.4+roll(1.4)));
     const [ox,oz]=pts[i];
     b.post=this.post(p,ox*sign+roll(1),oz+roll(1),{x:0,z:25},1);
     b.watch=this.snap(i%2?sign*4:p.x+sign*3,24);
     b.lag=redirect?0:(carrier?1.3:([0,.44,.74,.15][i]||0))+random()*.55;
     b.plan=0;b.path=[];b.intent=null;
   }
 }
 give(b,quiet=false){
   const q=this.bomb;
   if(q.carrier)q.carrier.carrying=false;
   q.carrier=b;b.carrying=true;this.runner=null;b.plan=0;
   if(!quiet&&this.g.side===1){this.g.emit('pickup');this.say(b.human?'Бомба у тебя':'Бомба у '+b.name)}
 }
 say(message,duration=2.6){this.text={message,until:this.now+duration}}
 get canPass(){
   return this.g.me.carrying&&this.age<6&&!this.bomb.actor&&!this.g.pauseTime&&this.allies.length>1;
 }
 pass(carrier=this.g.me){
   if(!carrier?.carrying||this.age>=6||this.bomb.actor||this.g.pauseTime)return;
   const bots=this.g.people.filter(a=>a.team===1&&a.hp>0&&!a.human);
   if(!bots.length)return;
   const b=bots.find(a=>a.role==='support')||bots[0];
   this.give(b);b.steps=carrier.steps.slice();b.lag=max(b.lag,1.15);
 }
 died(b){
   const q=this.bomb;
   if(q.actor===b)this.cancel();
   if(this.rescuer===b)this.rescuer=null;
   if(this.runner===b)this.runner=null;
   if(b===q.carrier){
     b.carrying=false;q.carrier=null;q.x=b.x;q.z=b.z;
     if(this.g.side===1)this.say('Бомба потеряна · Подбери её',3);
   }
   this.nextOrder=0;
 }
 spot(b,e){
   if(e.hp>0)this.info[b.team].set(e,{...copy(e),at:this.now,identified:true,pack:e.carrying});
 }
 noise(b,range){
   const heard=this.g.people.some(a=>a.hp&&a.team!==b.team&&distance(a,b)<range);
   if(heard){
     const reports=this.info[1-b.team],last=reports.get(b);
     if(!last||this.now-last.at>.65)reports.set(b,{x:b.x+roll(2),z:b.z+roll(2),at:this.now,identified:false});
   }
 }
 // Defenders rotate only after contact or confirmation. No carrier tracking through walls.
 dispatch(initial=false){
   const g=this.g,q=this.bomb,t=this.now;
   this.nextOrder=t+.31;
   const ct=g.people.filter(b=>!b.team&&b.hp>0),ts=g.people.filter(b=>b.team&&b.hp>0);
   const defBots=ct.filter(b=>!b.human),attackBots=ts.filter(b=>!b.human);
   if(q.planted){
     if(!this.rescuer?.hp){
        this.rescuer=defBots.sort((a,b)=>this.pathLength(a,q)-this.pathLength(b,q))[0]||null;
     }
     return;
   }
   if(!q.carrier){
     if(!this.runner?.hp)this.runner=attackBots.sort((a,b)=>this.pathLength(a,q)-this.pathLength(b,q))[0]||null;
   }
   if(initial)return;
   for(const human of g.people)if(human.hp&&human.human&&!human.blind)for(const foe of g.people){
     if(foe.hp>0&&foe.team!==human.team&&distance(human,foe)<36&&cos(angle(human,foe)-human.yaw)>.65&&!g.grenades?.blocked(human,foe)&&g.nav.trace(human,foe)===1)this.spot(human,foe);
   }
   if(q.carrier?.human&&this.age>5.68&&this.age<6&&distance(q.carrier,this.startPos)<1&&!q.actor)this.pass(q.carrier);
   const report=Array.from(this.info[0].values()).filter(r=>t-r.at<3.2&&r.z>-10);
   const [a,b]=this.sites.map(p=>report.reduce((s,r)=>s+(r.x*p.x>0&&abs(r.x)>6?(r.pack?3:r.identified?1:.5):0),0));
   const alert=max(a,b)>=1.5&&a!==b?(a>b?'A':'B'):null;
   if(alert&&this.alert!==alert){
     this.alert=alert;this.alarm=t;
     if(g.side===0)this.say('Контакт на подходе к '+alert);
   }
   if(alert)this.lastIntel=t;
   if(t-this.lastIntel>6)this.alert=null;
   // Follow a human's chosen lane, or switch once if the main entrance is heavily defended.
   if(q.carrier?.human&&abs(q.carrier.x)>9&&q.carrier.z>-20){
     const id=q.carrier.x<0?'A':'B';
     if(id!==this.target&&t>(this.retarget||0)){
       this.retarget=t+4;this.makeAttack(id,true);this.say('Группа идёт на '+id);
     }
   }else if(q.carrier&&!this.shifted&&this.age>5&&this.age<24&&q.carrier.z<1&&ts.length>=3){
     const spotted=Array.from(this.info[1].values()).filter(r=>t-r.at<3.6&&r.x*this.byID[this.target].x>0&&abs(r.x)>7);
     if(spotted.length>=3&&random()<.4){
       this.shifted=true;this.makeAttack(other(this.target),true);
       if(g.side===1)this.say('Смена плана · На '+this.target);
     }
   }
 }
 pathLength(b,p){const path=this.g.nav.route(b,p);return path.length?distance(b,path[0])+path.length:distance(b,p)}
 before(dt){
   const q=this.bomb,g=this.g;
   if(g.remaining<=.00001){
     if(q.planted){g.emit('blast');g.winRound(1,'Бомба взорвалась на '+q.site.id)}
     else g.winRound(0,'Время вышло');
     return true;
   }
   if(q.planted&&this.now>=this.beep){
     this.beep=this.now+(g.remaining<4?.19:g.remaining<10?.4:g.remaining<18?.68:1.05);
     this.flashUntil=this.now+.095;
     if(g.speed<4||g.remaining<2)g.emit('tick');
   }
   if(!q.carrier&&!q.planted){
      const nearby=g.people.filter(b=>b.team===1&&b.hp&&this.reach(b,1.48));
      const take=nearby.find(b=>b.human)||nearby[0];
      if(take){this.give(take);take.steps=[]}
   }
   if(this.now>=this.nextOrder)this.dispatch();
   return false;
 }
 reach(b,r){
   const q=this.bomb;
   return distance(b,q)<=r&&this.g.nav.trace(b,q,.32,.18)===1;
 }
 available(b){
   const q=this.bomb;
   if(!b.hp||b.y>.01||this.g.pauseTime||this.g.finished||this.g.ready)return '';
   if(q.carrier===b&&this.at(b))return 'plant';
   if(!b.team&&q.planted&&this.reach(b,2.1))return 'defuse';
   return '';
 }
 cancel(){
   const q=this.bomb;q.actor=null;q.progress=0;q.seconds=0;
 }
 act(b,dt,type){
   const q=this.bomb,g=this.g;
   if(!q.actor){
     q.actor=b;q.seconds=type==='plant'?PLANT:b.kit?3:DEFUSE;
     if(b.human||distance(b,g.view)<12)g.emit('action');
   }
   if(q.actor!==b)return false;
   b.motion=b.stride=b.ads=b.reload=0;
   q.progress=min(1,q.progress+dt/q.seconds);
   if(q.progress>=.999999){
     this.cancel();
     if(type==='plant'){
       q.planted=true;q.site=this.at(b);q.x=b.x;q.z=b.z;b.carrying=false;q.carrier=null;
       this.history.at(-1).planted=q.site.id;this.history.at(-1).planter=b.name;
       g.remaining=FUSE;this.beep=this.now+.8;this.nextOrder=0;
       if(this.target!==q.site.id)this.makeAttack(q.site.id,true);
       this.target=q.site.id;
       for(const a of g.people){a.steps=[];a.plan=0;a.retreat=0;a.intent=null}
       g.emit('planted');this.say('Бомба установлена · '+q.site.id,2.5);
     }else{
       this.history.at(-1).defuser=b.name;
       g.emit('defused');g.winRound(0,'Бомба обезврежена · '+b.name);
     }
   }
   return true;
 }
 player(b,dt,c){
   const q=this.bomb,type=this.available(b);
   if(c.use&&type&&!c.fire&&!c.jump&&hypot(c.x,c.z)<.29){
     if(!q.actor||q.actor===b)return this.act(b,dt,type);
   }
   if(q.actor===b)this.cancel();
   return false;
 }

 order(b){
   const q=this.bomb,p=this.byID[this.target],t=this.now;
   if(b.team===1){
     if(b===this.runner&&!q.carrier&&!q.planted)return {point:q,range:.7,urgent:true};
     if(!q.planted){
       if(this.age<b.lag)return {point:b,range:.5,watch:p};
       while(b.steps.length&&(distance(b,b.steps[0])<1.7||this.age>this.g.map.depth*.187||b.z>b.steps[0].z+2))b.steps.shift();
       if(b.steps.length)return {point:b.steps[0],range:.9};
       if(b.carrying)return {point:p,range:.45,urgent:true};
     }
     if(q.planted&&b.mem&&t-b.heard<2&&distance(b.mem,q)<5&&this.g.nav.trace(b,q)<1)
        return {point:q,range:2.2,watch:q};
     return {point:b.post,watch:q.planted&&b.coverIndex%2===0?q:b.watch,range:.7};
   }
   if(q.planted){
     if(b===this.rescuer&&(!q.actor||q.actor===b))return {point:q,range:.6,urgent:true};
     const i=b.slot*2.4;
     if(!b.retake)b.retake=this.post(q,cos(i)*4.25,sin(i)*4.25,q,0);
     return {point:b.retake,watch:b.mem||q,range:.8};
   }
   if(this.alert&&this.alert!==b.role&&t-this.alarm>(b.role==='M'?.42:1.05)+b.lag){
     const site=this.byID[this.alert];
     const remaining=this.g.people.filter(a=>!a.team&&a.hp>0);
     const reinforce=remaining.filter(a=>a.role===this.alert).length===0||t-this.alarm>5;
     if(!b.anchor||b.role==='M'||remaining.length<=2||reinforce){
       if(b.lastCall!==site){
         b.lastCall=site;b.assist=this.post(site,-Math.sign(site.x)*(b.role==='M'?4:2),b.role==='M'?-1:6,site,0);
       }
       return {point:b.assist,watch:b.mem||site,range:.7};
     }
   }
   // An anchor may check a nearby contact but never leaves the other site undefended.
   if(b.mem&&distance(b.post,b.mem)<9&&t-b.heard<3.2&&distance(b,b.mem)>2.2){
     return {point:b.mem,watch:b.mem,range:1.65};
   }
   return {point:b.post,range:.64,watch:b.watch};
 }
 bot(b,dt,enemy){
   const g=this.g,q=this.bomb,t=this.now;
   const type=this.available(b);
   if(q.actor===b){
     if(type)return this.act(b,dt,type);
     this.cancel();
   }
   const foe=enemy&&g.nav.trace(b,enemy,1.55,1.45+enemy.y)===1?enemy:null;
   const panic=g.remaining<(q.planted?9:8);
   if(!q.actor&&type&&(type==='plant'||b===this.rescuer||!this.rescuer?.hp)){
     if(!foe||panic||distance(b,foe)>14&&g.people.some(a=>a.team===b.team&&a!==b&&a.hp&&distance(a,b)<8)){
       return this.act(b,dt,type);
     }
   }
   const urgent=panic&&(b===this.rescuer||b.carrying||b===this.runner);
   if(foe&&!urgent&&b.retreat<=t)return false;
   if(b.retreat>t&&!urgent)return false;
   const order=this.order(b);
   const aimAt=order.point,close=distance(b,aimAt)<=order.range&&g.nav.trace(b,aimAt,.3,.3)===1;
   if(!foe&&!urgent&&b.ammo[b.type]<9&&!type)g.reload(b);
   let face,dx=0,dz=0;
   if(!close){
     const changed=!b.intent||distance(b.intent,aimAt)>.38;
     if(changed||b.stuck>.38||t>=b.plan||!b.path.length){
       b.path=g.nav.route(b,aimAt);b.intent=copy(aimAt);
       if(g.nav.trace(b,aimAt,0,0,.381)===1)b.path=[copy(aimAt)];
       b.plan=t+1+random()*.48;
       if(b.stuck>.38){
         b.stuck=0;
         if(b.path.length>1&&distance(b,b.path[0])<.55)b.path.shift();
       }
     }
     while(b.path.length>1&&distance(b,b.path[0])<.27)b.path.shift();
     const dest=b.path[0]||aimAt;
     const dir=angle(b,dest);
     const pace=(order.urgent||urgent?4.85:b.team?4.16:4.49)+.16*(b.slot%3);
     dx=sin(dir)*pace;dz=-cos(dir)*pace;
     // Yield and stagger lateral movement when multiple routes use one doorway.
     for(const mate of g.people)if(mate!==b&&mate.team===b.team&&mate.hp>0){
       const d=distance(b,mate);
       if(d>1.62||d<.02)continue;
       const ahead=((mate.x-b.x)*dx+(mate.z-b.z)*dz)/pace;
       if(ahead>.24&&b.slot>mate.slot&&!order.urgent){
         const side=b.flank*min(1.35,(1.7-d)*1.6);
         dx=dx*.78+cos(dir)*side;dz=dz*.78+sin(dir)*side;
       }
     }
     face=dir;
     if(b.mem&&t-b.heard<1.65&&distance(b,b.mem)>1&&distance(b,b.mem)<16)face=angle(b,b.mem);
     if(order.watch&&distance(b,aimAt)<2.5)face=angle(b,order.watch);
   }else{
     const point=b.mem&&t-b.heard<3?b.mem:order.watch;
     face=point?angle(b,point):b.yaw;
     if(!b.mem)face+=.46*sin(t*1.9+b.slot*7);
   }
   if(foe)face=angle(b,foe);
   const diff=atan2(sin(face-b.yaw),cos(face-b.yaw));
   b.yaw+=max(-dt*5.7,min(dt*5.7,diff));
   g.move(b,dx*dt,dz*dt,dt);
   return true;
 }
};
})();
