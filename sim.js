(() => {
const {sin,cos,hypot,atan2,abs,min,max,random,PI}=Math;
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z), aim=(a,b)=>atan2(b.x-a.x,a.z-b.z);
const wrap=a=>atan2(sin(a),cos(a)),clamp=(n,a,b)=>max(a,min(n,b));
const gun=window.Weapons={
 rifle:{name:'AR-7',price:2600,slot:'primary',max:30,dmg:32,delay:.104,reload:1.75,spread:.009,kick:.011},
 smg:{name:'VX-9',price:1400,slot:'primary',max:40,dmg:23,delay:.067,reload:1.4,spread:.017,kick:.007},
 sniper:{name:'SR-12',price:4800,slot:'primary',max:6,dmg:108,delay:1.05,reload:2.4,spread:.003,kick:.052},
 pistol:{name:'P-18',price:0,slot:'secondary',max:15,dmg:38,delay:.21,reload:1.2,spread:.012,kick:.021},
 knife:{name:'Клинок',price:0,max:1,dmg:72,delay:.42,reload:0,spread:0,kick:0},
 gloves:{name:'Перчатки',price:0},
 shotgun:{name:'SG-8',price:1600,slot:'primary',max:8,dmg:17,pellets:9,delay:.79,reload:2.45,spread:.087,kick:.047},
 lmg:{name:'MG-60',price:3600,slot:'primary',max:60,dmg:29,delay:.086,reload:3.55,spread:.022,kick:.015},
 dmr:{name:'DMR-14',price:3200,slot:'primary',max:14,dmg:58,delay:.265,reload:1.97,spread:.005,kick:.023,semi:true,headMult:2.1},
 heavy:{name:'H-50',price:500,slot:'secondary',max:7,dmg:56,delay:.35,reload:1.5,spread:.019,kick:.036,headMult:2.2},
 carbine:{name:'CR-5',price:2300,slot:'primary',max:25,dmg:28,delay:.092,reload:1.45,spread:.007,kick:.0075},
 vector:{name:'V-21',price:1900,slot:'primary',max:32,dmg:20,delay:.054,reload:1.52,spread:.023,kick:.006},
 scout:{name:'S-40',price:3900,slot:'primary',max:10,dmg:78,delay:.51,reload:2.12,spread:.004,kick:.038,semi:true,headMult:1.85},
 burst:{name:'P-93',price:600,slot:'secondary',max:18,dmg:24,delay:.39,reload:1.55,spread:.011,kick:.009,semi:true,headMult:1.9}
};
// Accuracy uses a sampled aiming error. Even veterans need a clear view first.
const tactics=[
 {scan:.12,cone:.23,range:45,react:.29,jitter:.17,turn:5.1,error:.632,strafe:1.66,rest:.19,cover:32},
 {scan:.082,cone:.13,range:51,react:.235,jitter:.155,turn:6.25,error:.58,strafe:2.11,rest:.145,cover:42},
 {scan:.065,cone:.06,range:57,react:.19,jitter:.14,turn:7.55,error:.54,strafe:2.53,rest:.11,cover:52}
];
const fullAmmo=Object.fromEntries(Object.entries(gun).filter(([,w])=>w.max).map(([k,w])=>[k,w.max]));
const names=['Vega','Кедр','Boris','Лис','Griff','Ронин','Скат','Eclipse','Мираж','Storm'];
// Walkable metre grid. No corner cutting. Skip waypoints when the swept radius fits.
function nav(map){
 const X=map.width/2,Z=map.depth/2;
 const walls=map.walls.map(b=>({...b,l:b.x-b.w*.5,r:b.x+b.w*.5,t:b.z-b.d*.5,b:b.z+b.d*.5}));
 function open(x,z,pad=.38){
   if(!Number.isFinite(x+z)||abs(x)>X-pad||abs(z)>Z-pad)return false;
   for(const a of walls)if(x>a.l-pad&&x<a.r+pad&&z>a.t-pad&&z<a.b+pad)return false;
   return true;
 }
 function trace(a,b,y=1.53,end=y,pad=0){
   const ix=1/(b.x-a.x||1e-8),iz=1/(b.z-a.z||1e-8);
   let best=1;
   for(const w of walls){
     if(w.h<min(y,end))continue;
     const x1=(w.l-pad-a.x)*ix,x2=(w.r+pad-a.x)*ix,z1=(w.t-pad-a.z)*iz,z2=(w.b+pad-a.z)*iz;
     let enter=max(0,min(x1,x2),min(z1,z2)),leave=min(best,max(x1,x2),max(z1,z2));
     if(enter>leave)continue;
     if(y>w.h&&end<y)enter=max(enter,(y-w.h)/(y-end));
     if(enter<=leave&&y+(end-y)*enter<=w.h+.001)best=enter;
   }
   return best;
 }
 const list=[],byId=[],W=X*2+1,dirs=[-W,W,-1,1,-W-1,-W+1,W-1,W+1];
 for(let z=1-Z;z<Z;z++)for(let x=1-X;x<X;x++)if(open(x,z,.405)){
    const id=(z+Z)*W+x+X;
    list.push(byId[id]={id,x,z,edges:[]});
 }
 for(const v of list)for(const d of dirs){
    const u=byId[v.id+d]; if(!u)continue;
    if(abs(d)!==W&&abs(d)!==1&&(!byId[v.id+u.x-v.x]||!byId[v.id+W*(u.z-v.z)]))continue;
    if(trace(v,u,0,0,.39)===1)v.edges.push(u);
 }
 function near(p){
   const v=byId[(Math.round(p.z)+Z)*W+Math.round(p.x)+X];
   if(v)return v;
   let best=Infinity,r;
   for(const u of list){const d=(u.x-p.x)**2+(u.z-p.z)**2;if(d<best){best=d;r=u}}
   return r;
 }
 const q=new Array(list.length);
 let stamp=0;
 function route(p,goal){
   const start=near(p),dest=near(goal);
   if(!dest||!start)return [];
   stamp++;let l=0,r=1;q[0]=dest;dest.stamp=stamp;dest.next=null;
   while(l<r&&start.stamp!==stamp){
     const n=q[l++];
     for(const m of n.edges)if(m.stamp!==stamp){m.next=n;m.stamp=stamp;q[r++]=m}
   }
   const way=[];
   if(start.stamp===stamp){
     for(let v=start;v;v=v.next)way.push(v);
     for(let i=way.length-1;i>0;i--)if(trace(p,way[i],0,0,.39)===1)return way.slice(i);
   }
   return way;
 }
 // Restrict cover searches to reachable cells within a few steps.
 function coverPoint(b,e){
   let best=45,place=null;
   const ox=Math.round(b.x)+X,oz=Math.round(b.z)+Z;
   for(let z=max(1,oz-7);z<=min(2*Z-1,oz+7);z++)for(let x=max(1,ox-7);x<=min(2*X-1,ox+7);x++){
     const n=byId[z*W+x];
     if(!n)continue;
     const d=(n.x-b.x)**2+(n.z-b.z)**2;
     if(d<2||d>best||trace(n,e)===1||trace(b,n,0,0,.39)<1)continue;
     best=d;place=n;
   }
   return place;
 }
 return {open,trace,route,near,list,coverPoint};
}
window.Match=class Match{
 constructor(map,settings,emit){
   this.cfg=settings;this.map=map;this.nav=nav(map);this.emit=emit;
   this.tdm=settings.mode===0;this.side=settings.team;this.score=[0,0];this.round=0;this.goal=8;this.frags=[0,0];
   this.nadePrices={frag:300,flash:200,smoke:250};
   this.gearPrices={light:400,heavy:850,kit:350};
   this.people=[];this.time=0;this.feed=[];this.lines=[];this.hit=0;this.hurt=0;
   this.finished=false;this.pauseTime=0;this.shopping=false;this.cash=1000;
   this.demolition=settings.mode===2;this.ops=this.demolition?new Demolition(this):null;
   for(let team=0;team<2;team++)for(let i=0;i<5;i++){
     const same=settings.duo?.otherSide===this.side;
     const local=team===this.side&&i===(same&&!settings.duo.host?1:0);
     const remote=team===settings.duo?.otherSide&&i===(same&&settings.duo.host?1:0);
     const human=local||remote;
     const b={team,slot:i,human,name:human?settings.nick:names[team*5+i],kills:0,deaths:0,headshots:0};
     this.people.push(b);
     if(local)this.me=b;
     if(remote){b.remote=true;b.name=settings.duo.nick;this.remote=b}
   }
   if(this.remote){
      this.guestWallet=Object.assign(Object.create(Match.prototype),{me:this.remote,cash:this.cash,side:this.remote.team,cfg:settings,nadePrices:this.nadePrices,gearPrices:this.gearPrices,ops:this.ops});
      this.remoteInput={x:0,z:0};
   }
   if(window.Throwable)this.grenades=new Throwable(this);
   this.start();
 }
 beginBuy(){
   const b=this.me;
   this.kept={primary:b.primary,secondary:b.secondary,nades:{...b.nades},shield:b.shield,kit:b.kit};
   this.spent={primary:0,secondary:0,gear:0};
   this.shopping=true;
 }
 resetBuy(){
   if(!this.shopping)return;
   for(const k of Object.keys(this.nadePrices))if(this.me.nades[k]&&!this.kept.nades[k])this.buyNade(k);
   if(this.me.kit&&!this.kept.kit)this.buyGear('kit');
   if(this.spent.gear)this.buyGear(this.me.shield===50?'heavy':'light');
   this.buy(this.kept.primary||'none');this.buy(this.kept.secondary);
 }
 canGear(k){
   if(!this.shopping||!Object.hasOwn(this.gearPrices,k))return false;
   if(k==='kit')return !!this.ops&&this.side===0&&!this.kept.kit&&(this.me.kit||this.cash>=this.gearPrices.kit);
   return this.kept.shield<(k==='heavy'?50:25)&&this.gearPrices[k]<=this.cash+this.spent.gear;
 }
 buyGear(k){
   if(!this.canGear(k))return false;
   const b=this.me,price=this.gearPrices[k];
   if(k==='kit'){this.cash+=b.kit?price:-price;b.kit=!b.kit}
   else{
     const undo=this.spent.gear===price;
     this.cash+=this.spent.gear-(undo?0:price);
     this.spent.gear=undo?0:price;
     b.shield=undo?this.kept.shield:k==='heavy'?50:25;
   }
   return true;
 }
 // Only current selections may be refunded. Re-selecting a gun carried from
 // the previous round is free, but dropping one does not create credits.
 quote(key){
   const slot=key==='none'?'primary':gun[key]?.slot;
   if(!this.shopping||!slot)return Infinity;
   const cost=key==='none'||key===this.kept[slot]?0:gun[key].price;
   return cost-this.spent[slot];
 }
 canBuy(key){return this.quote(key)<=this.cash}
 buy(key){
   const due=this.quote(key);if(due>this.cash)return false;
   const slot=key==='none'?'primary':gun[key].slot;
   this.cash-=due;this.spent[slot]+=due;
   const b=this.me;
   b[slot]=key==='none'?null:key;
   b.type=b.primary||b.secondary;
   return true;
 }
 buyNade(kind){
    if(!this.shopping||!Object.hasOwn(this.nadePrices,kind)||this.kept.nades[kind])return false;
    const n=this.me.nades,price=this.nadePrices[kind];
    if(!n[kind]&&price>this.cash)return false;
    this.cash+=n[kind]?price:-price;n[kind]=n[kind]?0:1;return true;
 }
 order(){
   const b=this.me;
   return {primary:b.primary,secondary:b.secondary,nades:{...b.nades},gear:this.spent.gear?(b.shield===50?'heavy':'light'):null,kit:!!b.kit,life:b.deaths};
 }
 // Replay the choices against the host's prices. Never accept a balance from a peer.
 select(order){
   if(!this.shopping)return false;
   for(const slot of ['primary','secondary']){
     const key=order[slot];
     if(key===this.me[slot])continue;
     if(slot==='primary'&&key===null)this.buy('none');
     else if(!Object.hasOwn(gun,key)||gun[key].slot!==slot||!this.buy(key))return false;
   }
   for(const k of Object.keys(this.nadePrices))if(order.nades?.[k]&&!this.me.nades[k]&&!this.buyNade(k))return false;
   if(order.gear&&(!['light','heavy'].includes(order.gear)||!this.buyGear(order.gear)))return false;
   if(order.kit&&!this.me.kit&&!this.buyGear('kit'))return false;
   return true;
 }
 atBase(b=this.me){
   return !!(this.cfg.shop&&this.tdm&&!this.finished&&!this.pauseTime&&!this.shopping&&b.hp>0&&
     this.map.spawns[b.team].some(p=>dist(p,b)<=11&&this.nav.trace(p,b)===1));
 }
 // Live purchases use an isolated draft. Cancelling, dying or walking out never spends credits.
 draft(b=this.me){
   if(!this.atBase(b))return null;
   const wallet=b.remote?this.guestWallet:this;
   const copy=Object.assign(Object.create(Match.prototype),{live:true,me:{...b,nades:{...b.nades}},cash:wallet.cash,
     side:b.team,tdm:true,round:this.round,gearPrices:this.gearPrices,nadePrices:this.nadePrices});
   copy.beginBuy();return copy;
 }
 resupply(order,b=this.me){
   const d=this.draft(b);
   if(!d||order.life!==b.deaths||!d.select(order))return false;
   const wallet=b.remote?this.guestWallet:this;
   wallet.cash=d.cash;
   b.nades=d.me.nades;b.shield=d.me.shield;
   let changed=false;
   for(const slot of ['primary','secondary'])if(b[slot]!==d.me[slot]){
     b[slot]=d.me[slot];changed=true;
     if(b[slot])b.ammo[b[slot]]=gun[b[slot]].max;
   }
   if(changed){
     b.type=b.primary||b.secondary;b.reload=0;b.volley=0;b.cool=max(b.cool,.25);b.ads=0;b.trigger=false;
   }
   return true;
 }
 commitBuy(){
   if(!this.shopping)return false;
   this.shopping=false;
   this.me.type=this.me.primary||this.me.secondary;
   return true;
 }
 credit(amount){
   if(this.cfg.shop)this.cash=min(12000,this.cash+amount);
 }
 roundPay(){
   for(const a of [this,this.guestWallet])if(a)a.credit(this.roundWinner===a.side?2800:this.roundWinner===-1?2300:2000);
 }
 spawn(b,initial){
   const {slot,team}=b;
   if(b.human){
     const wallet=b.remote?this.guestWallet:this;
     const keep=this.cfg.shop&&(initial?b.hp>0:this.tdm);
     if(!initial||!keep){b.shield=0;b.kit=false}
     if(!initial||!keep)b.nades={frag:0,flash:0,smoke:0};
     b.primary=this.cfg.shop?(keep?b.primary:null):(this.cfg.primary||'rifle');
     b.secondary=keep?b.secondary:'pistol';
     if(this.cfg.shop){
       if(!initial)wallet.credit(1900);
       if(initial)wallet.beginBuy();else wallet.shopping=false;
     }
   }
   let pt=this.map.spawns[team][slot];
   if(!initial){
     let best=-1e5;
     for(const v of this.map.spawns[team]){
       let value=random()*4;
       for(const e of this.people)if(e.hp>0){
         if(e.team!==team)value+=min(16,dist(e,v))-(this.nav.trace(v,e)===1?10:0);
         else if(dist(e,v)<1)value-=30;
       }
       if(value>best){pt=v;best=value}
     }
   }
   Object.assign(b,{...pt,y:0,blind:0,vy:0,yaw:team?PI:0,pitch:0,hp:100,shield:b.human?b.shield||0:12,immune:initial?0:1.25,dead:0,motion:0,
    stride:0,phase:0,flash:0,kick:0,cool:0,reload:0,swing:0,ads:0,trigger:false,seen:-99,heard:-99,ammo:{...fullAmmo},
    type:b.human?(b.primary||b.secondary):(this.round===1&&this.cfg.shop?'pistol':slot%3===2?'smg':'rifle'),path:[],goal:null,mem:null,think:random()*.12,target:null,
    burst:0,volley:0,retreat:0,strafe:random()>.5?1:-1,change:0,stuck:0,stage:0,runTime:0,foot:0,plan:0,evade:0,react:0,carrying:false});
   b.lane=([0,-20,20,-9,9][slot]+(random()-.5)*5)*(team?-1:1);
   if(b===this.me){this.follow=b;this.speed=1;this.hit=this.hurt=0;this.emit('spawn',b)}
 }
 start(){
   this.round++;this.frags=[0,0];this.grenades?.reset();this.remaining=this.tdm?90:this.ops?95:75;this.pauseTime=0;this.roundWinner=null;
   this.lines=[];this.feed=[];this.ready=this.ops?2.2:1.5;this.frag=null;this.reason=null;
   for(const b of this.people)this.spawn(b,true);
   this.ops?.reset();
   this.emit('start');
 }
 get view(){return this.follow||this.me}
 get alive(){return this.me.hp>0}
 next(){
   let a=this.people.filter(b=>b.hp>0&&b.team===this.side);
   if(!a.length&&this.ops?.bomb.planted)a=this.people.filter(b=>b.hp>0);
   this.follow=a[(a.indexOf(this.follow)+1)%a.length]||this.me;
 }
 switch(t,b=this.me){
   if(this.shopping||!t||this.ops?.bomb.actor===b||!b.hp||t===b.type||![b.primary,'knife',b.secondary].includes(t))return;
   b.type=t;b.volley=0;b.cool=.2;b.reload=0;b.ads=0;b.kick=0;b.swing=0;b.trigger=false;if(!b.remote)this.emit('switch');
 }
 reload(b=this.me){
   if(this.shopping||this.ops?.bomb.actor===b||b.hp<=0||b.type==='knife'||b.ammo[b.type]===gun[b.type].max||b.reload>0)return;
   b.volley=0;b.reload=gun[b.type].reload;if(b===this.me)this.emit('reload');
 }
 move(b,dx,dz,dt){
   const ax=b.x,az=b.z;
   if(this.nav.open(b.x+dx,b.z))b.x+=dx;
   if(this.nav.open(b.x,b.z+dz))b.z+=dz;
   for(const e of this.people)if(e!==b&&e.hp>0){
     const d=dist(e,b);
     if(d<.72&&d>.001){
       const a=(.72-d)*min(1,dt*11)/d;
       const nx=b.x+(b.x-e.x)*a,nz=b.z+(b.z-e.z)*a;
       if(this.nav.open(nx,nz)){b.x=nx;b.z=nz}
     }
   }
   const step=hypot(b.x-ax,b.z-az);
   b.motion=min(1,step/(dt*3.1));b.phase+=step*3.5;b.stride=sin(b.phase)*b.motion;
   if(b.motion<.2)b.stuck+=dt;else b.stuck=0;
   b.foot+=step;
   if(b.foot>1.78&&b.y===0){b.foot=0;if(dist(this.me,b)<12)this.emit('step',b)}
 }
 skill(b){return clamp(((b.team===this.side?this.cfg.allyLevel:this.cfg.enemyLevel)??this.cfg.level??1)|0,0,2)}
 perceive(b){
   const level=this.skill(b),ai=tactics[level];
   let best=1e5,e=null;
   for(const a of this.people){
     if(a.hp<=0||a.team===b.team||a.immune>0)continue;
     const d=dist(a,b);
     if(d>ai.range||d>4&&cos(b.yaw-aim(b,a))<ai.cone&&a!==b.target)continue;
     if(this.grenades?.blocked(b,a)||this.nav.trace(b,a,1.56,1.48+a.y)<1)continue;
     const priority=this.ops?.bomb.actor===a?10:a.carrying?2:0;
     const score=d+(a===b.target?-5:0)+(a.hp+a.shield)*(.032+.01*level)-priority*level;
     if(score<best){best=score;e=a}
   }
   if(e){
     this.ops?.spot(b,e);
     if(e!==b.target){
       const warned=b.mem&&this.time-b.heard<1.6&&dist(e,b.mem)<3;
       b.react=this.time+(ai.react+random()*ai.jitter)*(warned?1-.1*level:1);
     }
     b.seen=this.time;b.mem={x:e.x,z:e.z};b.heard=this.time;
     // Nearby teammates can act on callouts, but still need their own line of sight.
     if(!b.target)for(const mate of this.people)if(mate!==b&&mate.hp>0&&mate.team===b.team&&!mate.human&&!mate.target&&dist(mate,b)<14+level*3){
       mate.mem={...b.mem};mate.heard=this.time;mate.plan=0;
     }
   }
   b.target=e;
   if(b.mem&&(this.time-b.heard>5.5||dist(b,b.mem)<1.4&&!e)){b.mem=null;b.plan=0}
 }
 cover(b,e){
   const place=this.nav.coverPoint(b,e);
   if(place){
     const level=this.skill(b);
     b.goal=place;b.path=[place];b.retreat=this.time+max(b.reload,1.55-.16*level);b.evade=this.time+5-.58*level;
   }
 }
 plan(b){
   let v=b.mem;
   if(!v){
     const sign=b.team?-1:1;
     if(!b.goal||dist(b,b.goal)<1.4||b.stuck>.45||b.runTime>9){
       const z=[.16,-.15,-.41,0,.24,-.26][b.stage%6]*this.map.depth*sign;
       const x=b.stage<2?b.lane:(random()-.5)*(this.map.width-12);b.stage++;
       v=this.nav.near({x,z});b.runTime=0;
     }else v=b.goal;
   }
   b.goal=v;b.path=this.nav.route(b,v);b.plan=this.time+.64+random()*.44;
 }
 bot(b,dt){
   if(b.blind>.12){b.target=null;b.think=.1;b.motion=0;if(this.ops?.bomb.actor===b)this.ops.cancel();return}
   if(b.target&&this.grenades?.blocked(b,b.target))b.target=null;
   const level=this.skill(b),ai=tactics[level];
   b.think-=dt;
   if(b.think<=0){b.think=ai.scan+random()*.045;this.perceive(b)}
   const e=b.target&&b.target.hp>0?b.target:null;
   if(this.ops&&this.ops.bot(b,dt,e))return;
   if(e&&(b.hp<=ai.cover&&e.hp>b.hp*.67||b.reload>0)&&this.time>(b.evade||0)){
     b.evade=this.time+1;this.cover(b,e);
   }
   let dx=0,dz=0,a=null;
   if(e&&b.retreat<this.time){
      const d=dist(b,e);a=aim(b,e);
      if(this.time>b.change){b.change=this.time+.49+random()*(.87-.13*level);b.strafe*=-1}
      const approach=d>16?(b.team&&this.ops?2.16:1.35):d<5?-1.5:.05;
      dx=sin(a)*approach+cos(a)*b.strafe*ai.strafe;dz=-cos(a)*approach+sin(a)*b.strafe*ai.strafe;
      if(!this.nav.open(b.x+dx*.2,b.z+dz*.2))b.change=0;
      if(this.time>=b.react&&abs(wrap(a-b.yaw))<.15&&!b.cool&&!b.reload&&this.nav.trace(b,e,1.55,1.5+e.y)===1){
        this.fire(b,e);
        if(++b.burst>=3+Math.floor(random()*4)){b.cool+=ai.rest+random()*.16;b.burst=0}
      }
   }else{
      b.runTime+=dt;
      if(!this.ops&&this.time>b.retreat&&(!b.plan||this.time>b.plan||!b.path.length||b.stuck>.5)){
         if(b.stuck>.5)b.stuck=0;
         this.plan(b);
      }
      while(b.path.length&&dist(b,b.path[0])<.27)b.path.shift();
      if(b.path.length){
        const walk=aim(b,b.path[0]);
        a=e&&level&&b.retreat>this.time?aim(b,e):walk;
        const speed=b.retreat>this.time?4.7:3.4+(b.slot%3)*.33;
        dx=sin(walk)*speed;dz=-cos(walk)*speed;
      }else if(e)a=aim(b,e);
      if(!e&&b.ammo[b.type]<10)this.reload(b);
   }
   if(a!==null)b.yaw+=clamp(wrap(a-b.yaw),-dt*ai.turn,dt*ai.turn);
   this.move(b,dx*dt,dz*dt,dt);
 }
 player(b,dt,c){
   if(this.ops&&this.ops.player(b,dt,c)){b.volley=0;return}
   const zoom=!!c.ads&&b.type!=='knife'&&!b.reload;
   b.ads+=(Number(zoom)-b.ads)*min(1,dt*15);
   const v=(b.type==='knife'?6.6:b.type==='lmg'?4.36:5.25)*(1-b.ads*.43)*dt/max(1,hypot(c.x,c.z));
   this.move(b,(sin(b.yaw)*c.z+cos(b.yaw)*c.x)*v,(-cos(b.yaw)*c.z+sin(b.yaw)*c.x)*v,dt);
   if(c.jump&&b.y===0){b.vy=5.9;this.emit('jump')}
   c.jump=false;b.vy-=17*dt;b.y=max(0,b.y+b.vy*dt);if(!b.y)b.vy=0;
   if(!b.blind&&this.cfg.assist&&c.touch&&(c.fire||c.ads||b.motion>.1)){
      let r=.119,t;
      for(const e of this.people)if(e.hp>0&&e.team!==b.team&&!this.grenades?.blocked(b,e)){
        const diff=abs(wrap(aim(b,e)-b.yaw)),dy=abs(atan2(1.35-1.56-b.y,dist(e,b))-b.pitch);
        if(diff+dy*.46<r&&dy<.20&&this.nav.trace(b,e,1.56+b.y,1.45)===1){r=diff+dy*.46;t=e}
      }
      if(t){
        b.yaw+=wrap(aim(b,t)-b.yaw)*dt*4;
        b.pitch+=(atan2(1.39-1.56-b.y,dist(b,t))-b.pitch)*dt*5;
      }
   }
   if(b.volley&&!b.cool&&!b.reload){this.fire(b,null,true);return}
   if(!c.fire)b.trigger=false;
   else if(!b.cool&&!b.reload&&(!gun[b.type].semi||!b.trigger))this.fire(b);
 }
 fire(b,target,continuation=false){
   if(this.shopping||this.ops?.bomb.actor===b||this.pauseTime||this.finished||!b.hp)return;
   const type=b.type,w=gun[type],blade=type==='knife';
   if(target&&(b.blind>.12||this.grenades?.blocked(b,target)))return;
   if(!b.ammo[type]){this.reload(b);return}
   if(!blade)b.ammo[type]--;
   b.trigger=true;
   b.flash=blade?0:.065;b.kick=1;b.cool=w.delay;b.immune=0;if(blade)b.swing=.38;
   if(type==='burst'){
     b.volley=continuation?max(0,b.volley-1):min(2,b.ammo[type]);
     if(b.volley)b.cool=.073;
   }
   this.emit('shot',b);
   this.ops?.noise(b,blade?3:18);
   for(const t of this.people)if(t.team!==b.team&&t.hp>0&&!t.human&&!t.target&&dist(t,b)<(blade?3:20)){
     t.heard=this.time;t.mem={x:b.x+random()*2-1,z:b.z+random()*2-1};t.plan=0;
   }
   const y=1.56+b.y;
   let yaw=b.yaw,pitch=b.pitch,damage=w.dmg;
   if(target){
     const d=dist(b,target),level=this.skill(b);
     const holding=this.ops&&b.team===0&&b.post&&dist(b,b.post)<4;
     const ai=tactics[level];
     const error=ai.error*(.60+d*.029)*(holding?.94:1);
     yaw=aim(b,target)+((random()+random())-1)*error*2.7/d;
     pitch=atan2(1.29+target.y-y+((random()+random())-1)*error*1.95,d);
     damage=20;
   }else if(!blade&&!w.pellets){
     const spread=w.spread*(1+b.motion*1.1+b.y*.6)*(1-b.ads*.83);
     yaw+=(random()-.5)*spread;pitch+=(random()-.5)*spread;
     b.pitch=min(1.27,b.pitch+w.kick*(1-b.ads*.43));
   }
   if(w.pellets){
     // One shell consumes one round. Check occlusion for each pellet, then
     // report one damage number per victim and apply recoil only once.
     const hits=new Map(),rotation=random()*2*PI;
     const spread=w.spread*(1+.25*b.motion+.18*b.y)*(1-.22*b.ads);
     for(let i=0;i<w.pellets;i++){
       const a=rotation+i*2.399963, r=spread*Math.sqrt(i/(w.pellets-1))*(.91+random()*.18);
       const ray=this.shotRay(b,y,yaw+cos(a)*r,pitch+sin(a)*r,false);
       if(!ray.hit)continue;
       const group=hits.get(ray.hit)||{total:0,critical:0};
       const drop=clamp(1-(ray.reach-5)*.045,.16,1);
       const amount=damage*drop*(ray.head?1.55:1);
       group.total+=amount;if(ray.head)group.critical+=amount;
       hits.set(ray.hit,group);
     }
     for(const [victim,a] of hits)this.damage(victim,b,Math.round(a.total),a.critical>a.total*.5);
     b.pitch=min(1.27,b.pitch+w.kick*(1-b.ads*.43));
   }else{
     const {hit,head}=this.shotRay(b,y,yaw,pitch,blade);
     if(hit)this.damage(hit,b,Math.round(damage*(head?(b.human?(w.headMult||3.2):1.55):1)),head);
   }
   if(!b.ammo[type])this.reload(b);
 }
 shotRay(b,y,yaw,pitch,blade){
   let head=false,hit=null;
   const dx=sin(yaw),dz=-cos(yaw),slope=Math.tan(pitch);
   let reach=blade?2.45:60;
   const limit={x:b.x+dx*reach,z:b.z+dz*reach};
   reach*=this.nav.trace(b,limit,y,y+reach*slope);
   if(slope<0)reach=min(reach,-y/slope);
   for(const a of this.people)if(a.hp>0&&a.team!==b.team&&a.immune<=0){
     const rx=a.x-b.x,rz=a.z-b.z,d=dx*rx+dz*rz;
     const off=abs(rz*dx-rx*dz),at=y+d*slope-a.y;
     if(d<=0||d>reach||off>(blade?.86:.385)||!blade&&(at<.03||at>1.88))continue;
     if(at>1.53&&off>.254&&!blade)continue;
     if(this.nav.trace(b,a,y,a.y+at)<1)continue;
     head=at>1.49&&!blade&&off<.254;reach=d;hit=a;
   }
   if(!blade)this.lines.push({a:{x:b.x+cos(yaw)*.132+dx,y:y-.18,z:b.z+sin(yaw)*.132+dz},
     end:{x:b.x+dx*reach,y:y+reach*slope,z:b.z+dz*reach},until:this.time+.084,local:b===this.me,team:b.team});
   return {hit,head,reach};
 }
 damage(v,b,amount,head,weapon=b.type){
   if(!v.hp)return;
   // A full-health bot can survive one bullet, but not a close frag blast.
   if(!v.human&&v.hp===100&&weapon!=='frag')amount=min(95,amount);
   const absorbed=min(v.shield,amount);v.shield-=absorbed;v.hp=max(0,v.hp-amount+absorbed);
   if(v.remote){this.netEvent?.('hurt',aim(v,b))}
   else if(v===this.me){this.hurt=.38;this.from=aim(v,b);this.emit('hurt')}
   else if(!v.target){v.mem={x:b.x,z:b.z};v.heard=this.time;v.plan=0;v.yaw=aim(v,b)}
   if(b.remote){this.netEvent?.('hit',amount,head)}
   else if(b===this.me){this.hit=.17;this.number=amount;this.crit=head;this.emit('hit')}
   if(v.hp>0)return;
   this.ops?.died(v);v.kit=false;v.volley=0;
   v.deaths++;v.dead=4.5;b.kills++;if(head)b.headshots++;
   b.shield=min(50,b.shield+25);
   if(b.human)(b.remote?this.guestWallet:this).credit(weapon==='knife'?800:400);
   if(b.remote)this.netEvent?.('frag',this.people.indexOf(v),head);
   else if(b===this.me){this.emit(head?'head':'kill');this.frag={name:v.name,head,until:this.time+1.65}}
   this.feed.unshift({name:b.name,victim:v.name,head,team:b.team,until:this.time+3.4});this.feed.length=min(4,this.feed.length);
   if(v.remote)this.netEvent?.('death',this.people.indexOf(b));
   else if(v===this.me){this.killer=b.name;this.next();this.emit('death')}
   else if(this.follow===v)this.next();
   if(this.tdm)this.frags[b.team]++;
 }
 winRound(team,reason){
   if(this.finished||this.pauseTime)return;
   this.roundWinner=team;this.reason=reason;this.score[team]++;
   this.roundPay();
   this.ops?.cancel();
   if(this.score[team]>=this.goal){
     this.finished=true;this.speed=1;this.result=team===this.side?1:-1;this.emit('finish');
   }else{this.pauseTime=3.25;this.emit('round')}
 }
 tick(dt,c){
   if(this.finished||this.shopping||this.guestWallet?.shopping)return;
   if(this.pauseTime>0){
     this.pauseTime-=dt;if(this.pauseTime<=0)this.start();return;
   }
   if(this.ready>0){this.ready=max(0,this.ready-dt);return}
   this.time+=dt;this.remaining=max(0,this.remaining-dt);
   if(this.ops&&this.ops.before(dt))return;
   this.grenades?.tick(dt);
   this.hurt=max(0,this.hurt-dt);this.hit=max(0,this.hit-dt);
   this.lines=this.lines.filter(l=>l.until>this.time);
   for(const b of this.people){
     if(b.hp<=0){
       if(this.tdm&&(b.dead-=dt)<=0){
         this.spawn(b,false);
         if(this.shopping)return;
       }
       continue;
     }
     b.immune=max(0,b.immune-dt);b.cool=max(0,b.cool-dt);b.flash=max(0,b.flash-dt);b.swing=max(0,b.swing-dt);
     b.kick=max(0,b.kick-dt*7);
     if(b.reload>0&&(b.reload=max(0,b.reload-dt))===0)b.ammo[b.type]=gun[b.type].max;
     if(b.human)this.player(b,dt,b.remote?this.remoteInput:c);else this.bot(b,dt);
     if(this.finished||this.pauseTime)return;
     if(this.tdm&&max(...this.frags)>=8)break;
   }
   const alive=[0,0],hp=[0,0];
   for(const b of this.people)if(b.hp>0){alive[b.team]++;hp[b.team]+=b.hp+b.shield}
   if(this.ops){
     if(!alive[0])this.winRound(1,'Спецназ выбыл');
     else if(!alive[1]&&!this.ops.bomb.planted)this.winRound(0,'Атака остановлена');
     return;
   }
   if(this.tdm){
     const lead=this.frags[0]-this.frags[1];
     if((max(...this.frags)>=8||!this.remaining)&&lead!==0)
       this.winRound(lead>0?0:1,'Убийства  '+this.frags.join(' : '));
   }else if(!alive[0]||!alive[1]||!this.remaining){
     const diff=alive[0]-alive[1]||hp[0]-hp[1];
     if(diff===0){
       this.roundWinner=-1;this.reason='Ничья';this.roundPay();this.pauseTime=2.5;this.emit('round');
     }else this.winRound(diff>0?0:1,!this.remaining?'Время вышло':'Команда выбыла');
   }
 }
};
})();
