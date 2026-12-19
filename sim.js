(() => {
const {sin,cos,hypot,atan2,abs,min,max,random,PI}=Math;
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z), aim=(a,b)=>atan2(b.x-a.x,a.z-b.z);
const wrap=a=>atan2(sin(a),cos(a)),clamp=(n,a,b)=>max(a,min(n,b));
const gun=window.Weapons={
 rifle:{name:'AR-7',max:30,dmg:32,delay:.104,reload:1.75,spread:.009,kick:.011},
 smg:{name:'VX-9',max:40,dmg:23,delay:.067,reload:1.4,spread:.017,kick:.007},
 sniper:{name:'SR-12',max:6,dmg:108,delay:1.05,reload:2.4,spread:.003,kick:.052},
 pistol:{name:'P-18',max:15,dmg:38,delay:.21,reload:1.2,spread:.012,kick:.021},
 knife:{name:'Клинок',max:1,dmg:72,delay:.42,reload:0,spread:0,kick:0},
 gloves:{name:'Перчатки'}
};
const names=['Vega','Кедр','Boris','Лис','Griff','Ронин','Скат','Eclipse','Мираж','Storm'];
// Walkable metre grid. No corner cutting. Skip waypoints when the swept radius fits.
function nav(map){
 const walls=map.walls.map(b=>({...b,l:b.x-b.w*.5,r:b.x+b.w*.5,t:b.z-b.d*.5,b:b.z+b.d*.5}));
 function open(x,z,pad=.38){
   if(abs(x)>21.62||abs(z)>26.62)return false;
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
 const list=[],byId=[],W=45,dirs=[-W,W,-1,1,-W-1,-W+1,W-1,W+1];
 for(let z=-26;z<=26;z++)for(let x=-21;x<=21;x++)if(open(x,z,.405)){
    const id=(z+27)*W+x+22;
    list.push(byId[id]={id,x,z,edges:[]});
 }
 for(const v of list)for(const d of dirs){
    const u=byId[v.id+d]; if(!u)continue;
    if(abs(d)!==W&&abs(d)!==1&&(!byId[v.id+u.x-v.x]||!byId[v.id+W*(u.z-v.z)]))continue;
    if(trace(v,u,0,0,.39)===1)v.edges.push(u);
 }
 function near(p){
   const v=byId[(Math.round(p.z)+27)*W+Math.round(p.x)+22];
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
 return {open,trace,route,near,list};
}
window.Match=class Match{
 constructor(map,settings,emit){
   this.cfg=settings;this.map=map;this.nav=nav(map);this.emit=emit;
   this.tdm=settings.mode===0;this.side=settings.team;this.score=[0,0];this.round=0;
   this.people=[];this.time=0;this.feed=[];this.lines=[];this.hit=0;this.hurt=0;
   this.finished=false;this.pauseTime=0;
   for(let team=0;team<2;team++)for(let i=0;i<5;i++){
     const human=team===this.side&&!i;
     const b={team,slot:i,human,name:human?settings.nick:names[team*5+i],kills:0,deaths:0,headshots:0};
     this.people.push(b);if(human)this.me=b;
   }
   this.start();
 }
 spawn(b,initial){
   const {slot,team}=b;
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
   Object.assign(b,{...pt,y:0,vy:0,yaw:team?PI:0,pitch:0,hp:100,shield:0,immune:initial?0:1.25,dead:0,motion:0,
    stride:0,phase:0,flash:0,kick:0,cool:0,reload:0,swing:0,ads:0,seen:-99,heard:-99,ammo:{rifle:30,sniper:6,smg:40,pistol:15,knife:1},
    type:b.human?this.cfg.primary:(slot%3===2?'smg':'rifle'),path:[],goal:null,mem:null,think:random()*.12,target:null,
    burst:0,retreat:0,strafe:random()>.5?1:-1,change:0,stuck:0,stage:0,runTime:0,foot:0});
   b.lane=([0,-15,15,-8,8][slot]+(random()-.5)*5)*(team?-1:1);
   if(b.human){this.follow=b;this.speed=1;this.hit=this.hurt=0;this.emit('spawn',b)}
 }
 start(){
   this.round++;this.remaining=this.tdm?240:75;this.pauseTime=0;this.roundWinner=null;
   this.lines=[];this.feed=[];this.ready=1.5;
   for(const b of this.people)this.spawn(b,true);
   this.emit('start');
 }
 get view(){return this.follow||this.me}
 get alive(){return this.me.hp>0}
 next(){
   const a=this.people.filter(b=>b.hp>0&&b.team===this.side);
   this.follow=a[(a.indexOf(this.follow)+1)%a.length]||this.me;
 }
 switch(t){
   const b=this.me;if(!this.alive||t===b.type||![this.cfg.primary,'knife','pistol'].includes(t))return;
   b.type=t;b.cool=.2;b.reload=0;b.ads=0;b.kick=0;b.swing=0;this.emit('switch');
 }
 reload(b=this.me){
   if(b.hp<=0||b.type==='knife'||b.ammo[b.type]===gun[b.type].max||b.reload>0)return;
   b.reload=gun[b.type].reload;if(b.human)this.emit('reload');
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
 perceive(b){
   const level=this.cfg.level;
   let best=1e5,e=null;
   for(const a of this.people){
     if(a.hp<=0||a.team===b.team||a.immune>0)continue;
     const d=dist(a,b);
     if(d>40||d>4&&cos(b.yaw-aim(b,a))<.22&&a!==b.target)continue;
     if(this.nav.trace(b,a,1.56,1.48+a.y)<1)continue;
     const score=d+(a===b.target?-5:0)+a.hp*.038;
     if(score<best){best=score;e=a}
   }
   if(e){
     if(e!==b.target)b.react=this.time+[.48,.29,.175][level]+random()*.22;
     b.seen=this.time;b.mem={x:e.x,z:e.z};b.heard=this.time;
     // Nearby teammates can act on callouts, but still need their own line of sight.
     if(!b.target)for(const mate of this.people)if(mate!==b&&mate.hp>0&&mate.team===b.team&&!mate.human&&!mate.target&&dist(mate,b)<14){
       mate.mem={...b.mem};mate.heard=this.time;mate.plan=0;
     }
   }
   b.target=e;
   if(b.mem&&(this.time-b.heard>5.5||dist(b,b.mem)<1.4&&!e)){b.mem=null;b.plan=0}
 }
 cover(b,e){
   let best=1e5,place=null;
   for(const n of this.nav.list){
     const d=(n.x-b.x)**2+(n.z-b.z)**2;
     if(d<2||d>45||d>best||this.nav.trace(n,e)===1)continue;
     if(this.nav.trace(b,n,0,0,.39)<1)continue;
     best=d;place=n;
   }
   if(place){b.goal=place;b.path=[place];b.retreat=this.time+1.6;b.evade=this.time+5}
 }
 plan(b){
   let v=b.mem;
   if(!v){
     const sign=b.team?-1:1;
     if(!b.goal||dist(b,b.goal)<1.4||b.stuck>.45||b.runTime>9){
       const z=[8,-5,-19,0,14,-12][b.stage%6]*sign;
       const x=b.stage<2?b.lane:(random()-.5)*34;b.stage++;
       v=this.nav.near({x,z});b.runTime=0;
     }else v=b.goal;
   }
   b.goal=v;b.path=this.nav.route(b,v);b.plan=this.time+.64+random()*.44;
 }
 bot(b,dt){
   b.think-=dt;
   if(b.think<=0){b.think=.10+random()*.05;this.perceive(b)}
   const e=b.target&&b.target.hp>0?b.target:null;
   if(e&&(b.hp<=36||b.reload>0)&&this.time>(b.evade||0)){
     b.evade=this.time+1;this.cover(b,e);
   }
   let dx=0,dz=0,a=null;
   if(e&&b.retreat<this.time){
      const d=dist(b,e);a=aim(b,e);
      if(this.time>b.change){b.change=this.time+.48+random()*.87;b.strafe*=-1}
      const approach=d>16?1.35:d<5?-1.5:.05;
      dx=sin(a)*approach+cos(a)*b.strafe*1.72;dz=-cos(a)*approach+sin(a)*b.strafe*1.72;
      if(!this.nav.open(b.x+dx*.2,b.z+dz*.2))b.change=0;
      if(this.time>=b.react&&abs(wrap(a-b.yaw))<.15&&!b.cool&&!b.reload&&this.nav.trace(b,e,1.55,1.5+e.y)===1){
        this.fire(b,e);
        if(++b.burst>=3+Math.floor(random()*4)){b.cool+=.17+random()*.21;b.burst=0}
      }
   }else{
      b.runTime+=dt;
      if(this.time>b.retreat&&(!b.plan||this.time>b.plan||!b.path.length||b.stuck>.5)){
         if(b.stuck>.5)b.stuck=0;
         this.plan(b);
      }
      while(b.path.length&&dist(b,b.path[0])<.27)b.path.shift();
      if(b.path.length){
        const walk=aim(b,b.path[0]);
        a=walk;
        const speed=b.retreat>this.time?4.7:3.4+(b.slot%3)*.33;
        dx=sin(walk)*speed;dz=-cos(walk)*speed;
      }else if(e)a=aim(b,e);
      if(!e&&b.ammo[b.type]<10)this.reload(b);
   }
   if(a!==null)b.yaw+=clamp(wrap(a-b.yaw),-dt*5.2,dt*5.2);
   this.move(b,dx*dt,dz*dt,dt);
 }
 player(b,dt,c){
   const zoom=c.ads&&b.type!=='knife'&&!b.reload;
   b.ads+=(Number(zoom)-b.ads)*min(1,dt*15);
   const v=(b.type==='knife'?6.6:5.25)*(1-b.ads*.43)*dt/max(1,hypot(c.x,c.z));
   this.move(b,(sin(b.yaw)*c.z+cos(b.yaw)*c.x)*v,(-cos(b.yaw)*c.z+sin(b.yaw)*c.x)*v,dt);
   if(c.jump&&b.y===0){b.vy=5.9;this.emit('jump')}
   c.jump=false;b.vy-=17*dt;b.y=max(0,b.y+b.vy*dt);if(!b.y)b.vy=0;
   if(this.cfg.assist&&c.touch&&(c.fire||c.ads||b.motion>.1)){
      let r=.119,t;
      for(const e of this.people)if(e.hp>0&&e.team!==b.team){
        const diff=abs(wrap(aim(b,e)-b.yaw)),dy=abs(atan2(1.35-1.56-b.y,dist(e,b))-b.pitch);
        if(diff+dy*.46<r&&dy<.20&&this.nav.trace(b,e,1.56+b.y,1.45)===1){r=diff+dy*.46;t=e}
      }
      if(t){
        b.yaw+=wrap(aim(b,t)-b.yaw)*dt*4;
        b.pitch+=(atan2(1.39-1.56-b.y,dist(b,t))-b.pitch)*dt*5;
      }
   }
   if(c.fire&&!b.cool&&!b.reload)this.fire(b);
 }
 fire(b,target){
   const type=b.type,w=gun[type],blade=type==='knife';
   if(!b.ammo[type]){this.reload(b);return}
   if(!blade)b.ammo[type]--;
   b.flash=blade?0:.065;b.kick=1;b.cool=w.delay;b.immune=0;if(blade)b.swing=.38;
   this.emit('shot',b);
   for(const t of this.people)if(t.team!==b.team&&t.hp>0&&!t.human&&!t.target&&dist(t,b)<(blade?3:20)){
     t.heard=this.time;t.mem={x:b.x+random()*2-1,z:b.z+random()*2-1};t.plan=0;
   }
   const y=1.56+b.y;
   let yaw=b.yaw,pitch=b.pitch,damage=w.dmg,head=false,hit=null;
   if(target){
     const d=dist(b,target),level=this.cfg.level;
     const error=[.95,.68,.44][level]*(.60+d*.029);
     yaw=aim(b,target)+((random()+random())-1)*error*2.7/d;
     pitch=atan2(1.29+target.y-y+((random()+random())-1)*error*1.95,d);
     damage=[14,17,20][level];
   }else if(!blade){
     const spread=w.spread*(1+b.motion*1.1+b.y*.6)*(1-b.ads*.83);
     yaw+=(random()-.5)*spread;pitch+=(random()-.5)*spread;
     b.pitch=min(1.27,b.pitch+w.kick*(1-b.ads*.43));
   }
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
     end:{x:b.x+dx*reach,y:y+reach*slope,z:b.z+dz*reach},until:this.time+.084,local:b.human,team:b.team});
   if(hit)this.damage(hit,b,Math.round(damage*(head?(b.human?3.2:1.55):1)),head);
   if(!b.ammo[type])this.reload(b);
 }
 damage(v,b,amount,head){
   if(!v.hp)return;
   const absorbed=min(v.shield,amount);v.shield-=absorbed;v.hp=max(0,v.hp-amount+absorbed);
   if(v.human){this.hurt=.38;this.from=aim(v,b);this.emit('hurt')}
   else if(!v.target){v.mem={x:b.x,z:b.z};v.heard=this.time;v.plan=0;v.yaw=aim(v,b)}
   if(b.human){this.hit=.17;this.number=amount;this.crit=head;this.emit('hit')}
   if(v.hp>0)return;
   v.deaths++;v.dead=4.5;b.kills++;if(head)b.headshots++;
   b.shield=min(50,b.shield+25);
   if(b.human){this.emit(head?'head':'kill');this.frag={name:v.name,head,until:this.time+1.65}}
   this.feed.unshift({name:b.name,victim:v.name,head,team:b.team,until:this.time+3.4});this.feed.length=min(4,this.feed.length);
   if(v.human){this.killer=b.name;this.next();this.emit('death')}
   else if(this.follow===v)this.next();
   if(this.tdm)this.score[b.team]++;
 }
 tick(dt,c){
   if(this.finished)return;
   if(this.pauseTime>0){
     this.pauseTime-=dt;if(this.pauseTime<=0)this.start();return;
   }
   if(this.ready>0){this.ready=max(0,this.ready-dt);return}
   this.time+=dt;this.remaining=max(0,this.remaining-dt);
   this.hurt=max(0,this.hurt-dt);this.hit=max(0,this.hit-dt);
   this.lines=this.lines.filter(l=>l.until>this.time);
   for(const b of this.people){
     if(b.hp<=0){
       if(this.tdm&&(b.dead-=dt)<=0)this.spawn(b,false);
       continue;
     }
     b.immune=max(0,b.immune-dt);b.cool=max(0,b.cool-dt);b.flash=max(0,b.flash-dt);b.swing=max(0,b.swing-dt);
     b.kick=max(0,b.kick-dt*7);
     if(b.reload>0&&(b.reload=max(0,b.reload-dt))===0)b.ammo[b.type]=gun[b.type].max;
     if(b.human)this.player(b,dt,c);else this.bot(b,dt);
     if(this.tdm&&max(...this.score)>=30)break;
   }
   const alive=[0,0],hp=[0,0];
   for(const b of this.people)if(b.hp>0){alive[b.team]++;hp[b.team]+=b.hp+b.shield}
   if(!this.tdm&&(!alive[0]||!alive[1]||!this.remaining)){
     const diff=alive[0]-alive[1]||hp[0]-hp[1];
     this.roundWinner=diff===0?-1:diff>0?0:1;
     if(this.roundWinner>=0)this.score[this.roundWinner]++;
     this.pauseTime=2.5;
     if(max(...this.score)<3){this.emit('round');return}
   }
   if(this.tdm?(max(...this.score)>=30||!this.remaining):max(...this.score)>=3){
     this.finished=true;this.speed=1;
     this.result=Math.sign(this.score[this.side]-this.score[1-this.side]);this.emit('finish');
   }
 }
};
})();
