// One authoritative simulation per room. Only controls and match state cross the channel.
(() => {
 'use strict';
 const clip=(x,lo,hi)=>Number.isFinite(x)?Math.min(hi,Math.max(lo,x)):0;
 const coord=n=>Math.round(n*100)/100,ang=n=>Math.round(n*10000)/10000;
 const kinds=['frag','flash','smoke'], guns=Object.keys(Weapons).filter(k=>k!=='gloves');
 const str=x=>String(x??'').replace(/[<>&"']/g,'').slice(0,52);
 const stock=n=>Object.fromEntries(kinds.map(k=>[k,n?.[k]?1:0]));
 const messages=['planted','defused','blast','action','tick','grenade','pop','flash','smoke','round'];
 window.DuoMatch=class DuoMatch {
   constructor(g,room,notify,drop){
     this.g=g;this.room=room;this.notify=notify;this.drop=drop;this.host=room.host;
     this.seq=0;this.last=0;this.lastSeen=performance.now();this.inputAt=0;this.closed=false;
     this.events=[];this.waiting=!this.host;this.buyRound=0;this.received=0;this.trail=[];this.seqInput=0;this.ack=0;this.ackTime=0;this.ackSlot=0;this.pendingSlot=null;this.supplyAck=0;this.pendingSupply=null;this.supplyOK=false;
     this.ping=0;this.frameTime=g.time;this.pendingBuy=null;this.lastFlags=-1;this.errorX=0;this.errorZ=0;
     if(this.host){
        const emit=g.emit;
        g.netEvent=(...a)=>this.events.push(a);
        g.emit=(kind,b)=>{
           if(kind==='shot')this.events.push([kind,g.people.indexOf(b)]);
           else if(messages.includes(kind))this.events.push([kind]);
           emit(kind,b);
        };
     }
     room.onClose(()=>this.lost());
     room.onData(p=>{
       if(this.closed||g.finished||!p||typeof p!=='object')return;
       try{this.receive(p)}catch(e){console.warn('Invalid room state',e);this.lost()}
     });
     this.keep=setInterval(()=>{
        if(g.finished||this.closed)return;
        const t=performance.now();
        if(t-this.lastSeen>32000){this.lost();return}
        this.send({t:'ping',sent:t});
        // The shop pauses the host's render loop; recover if its first packet was lost.
        if(this.host&&g.guestWallet.shopping)this.push(true);
        if(!this.host&&this.waiting){
          if(this.pendingBuy)this.send(this.pendingBuy);
          else this.send({t:'hello'});
        }
        if(this.pendingSupply)this.send(this.pendingSupply);
        if(this.host&&t-this.inputAt>450)this.halt();
     },1800);
     if(!this.host)this.send({t:'hello'});
   }
   lost(){
      if(!this.closed&&!this.g.finished)this.drop();
   }
   close(){
      if(this.closed)return;this.closed=true;clearInterval(this.keep);
      this.room.close();
   }
   send(p){
      if(this.closed)return;
      try{this.room.send(p)}catch{this.lost()}
   }
   halt(){
      Object.assign(this.g.remoteInput,{x:0,z:0,ads:false,fire:false,jump:false,use:false});
   }
   receive(p){
      const g=this.g,r=g.remote,v=g.guestWallet;
      this.lastSeen=performance.now();
      if(p.t==='ping'){if(Number.isFinite(p.sent))this.send({t:'pong',sent:p.sent});return}
      if(p.t==='pong'){
        const dt=clip(this.lastSeen-p.sent,0,5000);
        this.ping=this.ping?this.ping*.72+dt*.28:dt;return
      }
      if(!this.host){
         if(p.t==='world'&&p.seq>this.received){
            this.received=p.seq;
            if(p.shop&&p.round===this.buyRound)return;
            this.pendingBuy=null;
            this.apply(p);
         }
         return;
      }
      if(p.t==='hello'){if(v.shopping)this.push(true);return}
      if(p.r!==g.round)return;
      if(p.t==='buy'&&v.shopping){
        if(!v.select(p))v.resetBuy();
        v.commitBuy();this.halt();this.inputAt=0;this.ack=0;this.ackSlot=0;
        if(!g.shopping)this.push(true);
        return;
      }
      if(p.t==='supply'&&Number.isSafeInteger(p.id)&&p.id>this.supplyAck){
        this.supplyAck=p.id;
        this.supplyOK=!v.shopping&&g.resupply(p,r);
        this.push(true);return;
      }
      if(v.shopping||g.shopping||g.pauseTime||!r.hp)return;
      if(p.t==='input'){
        if(!Number.isSafeInteger(p.i)||p.i<=this.ack)return;
        this.ack=p.i;this.ackTime=g.time;this.inputAt=this.lastSeen;
        if(p.slot)this.switchRemote(p.slot,p.s);
        const c=g.remoteInput;
        c.x=clip(p.x,-1,1);c.z=clip(p.z,-1,1);c.fire=!!p.fire;c.ads=!!p.ads;c.jump=c.jump||!!p.jump;c.touch=!!p.touch;c.use=!!p.use;
        r.yaw=clip(p.yaw,-10000,10000);r.pitch=clip(p.pitch,-1.23,1.27);
        if(!g.ready&&p.tap&&!r.cool&&!r.reload)g.fire(r);
      }
      if(p.t==='act'){
        if(p.a==='slot')this.switchRemote(p.k,p.s);
        if(p.a==='reload')g.reload(r);
        if(p.a==='pass'&&!g.ready)g.ops?.pass(r);
        if(p.a==='toss'&&kinds.includes(p.k))g.grenades.throw(r,p.k,p.paint);
      }
   }
   switchRemote(k,s){
     if(!guns.includes(k)||!Number.isSafeInteger(s)||s<=this.ackSlot)return;
     this.ackSlot=s;this.g.switch(k,this.g.remote);
   }
   act(a,k){
     const packet={t:'act',r:this.g.round,a,k};
     if(a==='toss')packet.paint=this.g.cfg.eq?.[k];
     if(a==='slot'){
       packet.s=++this.seqInput;
       this.pendingSlot={k,s:packet.s,until:performance.now()+1400};
     }
     this.send(packet);
   }
   resupply(order){
     if(this.host||this.pendingSupply)return;
     this.pendingSlot=null;
     this.pendingSupply={t:'supply',r:this.g.round,id:++this.seqInput,...order};
     this.send(this.pendingSupply);
   }
   purchase(){
      const g=this.g;
      this.waiting=true;this.lastFlags=-1;
      if(!this.host){
         this.pendingBuy={t:'buy',r:g.round,...g.order()};
         this.send(this.pendingBuy);
      }else if(!g.guestWallet.shopping)this.push(true);
   }
   input(c,tap=false){
     const g=this.g,b=g.me;
     if(this.host||this.waiting||g.shopping||g.finished||!g.alive||g.pauseTime)return;
     if(!tap&&!c.jump&&this.room.buffered()>4096)return;
     const packet={t:'input',r:g.round,i:++this.seqInput,x:coord(c.x),z:coord(c.z),yaw:ang(b.yaw),pitch:ang(b.pitch),
       fire:!!c.fire,tap,jump:!!c.jump,ads:!!c.ads,touch:!!c.touch,use:!!c.use};
     if(this.pendingSlot){packet.slot=this.pendingSlot.k;packet.s=this.pendingSlot.s}
     this.send(packet);c.jump=false;
   }
   // Predict only the guest's movement. Damage, objectives and bot AI run on the host.
   predict(c,dt,jump){
     const g=this.g,b=g.me;
     const aiming=!!c.ads&&b.type!=='knife'&&!b.reload;
     b.ads+=(Number(aiming)-b.ads)*Math.min(1,dt*15);
     const x=b.x,z=b.z;
     if(g.ops?.bomb.actor!==b){
       const speed=(b.type==='knife'?6.6:b.type==='lmg'?4.36:5.25)*(1-b.ads*.43)/Math.max(1,Math.hypot(c.x,c.z));
       const vx=(Math.sin(b.yaw)*c.z+Math.cos(b.yaw)*c.x)*speed;
       const vz=(-Math.cos(b.yaw)*c.z+Math.sin(b.yaw)*c.x)*speed;
       if(jump&&!b.y)b.vy=5.9;
       for(let left=dt;left>.00001;){
         const t=Math.min(left,1/55);left-=t;
         g.move(b,vx*t,vz*t,t);
         b.vy-=17*t;b.y=Math.max(0,b.y+b.vy*t);if(!b.y)b.vy=0;
       }
     }
     const trail=this.trail;
     trail.push({id:this.seqInput,dt,dx:b.x-x,dz:b.z-z});
     if(trail.length>130)trail.shift();
     const f=1-Math.exp(-dt*12);
     const nx=b.x+this.errorX*f,nz=b.z+this.errorZ*f;
     if(g.nav.open(nx,b.z))b.x=nx;
     if(g.nav.open(b.x,nz))b.z=nz;
     this.errorX*=1-f;this.errorZ*=1-f;
   }
   reconcile(p,b,x,z){
     // Compare like moments in time, not an old server position to the current camera.
     const ack=p.ack||0;
     if(!ack)return;
     while(this.trail.length&&this.trail[0].id<ack)this.trail.shift();
     let held=clip(p.held,0,400)/1000;
     for(const frame of this.trail){
       const used=Math.min(frame.dt,held);held-=used;
       const part=frame.dt?1-used/frame.dt:0;
       x+=frame.dx*part;z+=frame.dz*part;
     }
     const dx=x-b.x,dz=z-b.z,d=Math.hypot(dx,dz);
     if(d>2.5&&this.g.nav.open(x,z)){b.x=x;b.z=z;this.errorX=this.errorZ=0;return}
     this.errorX=d>.045?dx:0;this.errorZ=d>.045?dz:0;
   }
   frame(ts,c,delta){
      const g=this.g;
      if(this.host){
         this.waiting=!g.shopping&&g.guestWallet.shopping;
         if(performance.now()-this.inputAt>380)this.halt();
         return;
      }
      if(this.waiting||g.shopping)return;
      const b=g.me, jump=!!c.jump;
      const flags=(c.fire?1:0)|(c.ads?2:0)|(c.use?4:0)|((c.x||c.z)?8:0);
      const moving=flags||Math.abs(this.prevYaw-b.yaw)>.003||Math.abs(this.prevPitch-b.pitch)>.003;
      const interval=moving?(this.room.slow?63:25):165;
      if(jump||this.lastFlags!==flags||ts-this.last>=interval){
        this.input(c);this.last=ts;this.lastFlags=flags;this.prevYaw=b.yaw;this.prevPitch=b.pitch;
      }
      const dt=Math.min(.09,Math.max(0,delta));
      if(!g.ready&&!g.pauseTime&&dt>0){
        if(g.alive)this.predict(c,dt,jump);
        g.grenades?.interpolate?.(dt);
      }
      g.hit=Math.max(0,g.hit-dt);g.hurt=Math.max(0,g.hurt-dt);
      this.frameTime=Math.min(g.time+.16,this.frameTime+dt);
      const f=1-Math.exp(-dt*(this.room.slow?17:29));
      for(const a of g.people){
        a.flash=Math.max(0,a.flash-dt);a.kick=Math.max(0,a.kick-7*dt);
        a.swing=Math.max(0,a.swing-dt);
        if(a===b){a.cool=Math.max(0,a.cool-dt);a.reload=Math.max(0,a.reload-dt);continue}
        const p=a.netPos;if(!p)continue;
        a.x+=(p.x-a.x)*f;a.z+=(p.z-a.z)*f;a.y+=(p.y-a.y)*f;
        const turn=p.yaw-a.yaw;
        a.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*f;
        a.pitch+=(p.pitch-a.pitch)*f;
        a.stride+=(p.stride-a.stride)*f;
      }
   }
   push(force=false){
      if(!this.host||this.closed)return;
      const g=this.g,b=g.remote,v=g.guestWallet,t=performance.now();
      const shop=v.shopping||g.shopping;
      if(!force&&!g.finished&&(t-this.last<(shop?850:this.room.slow?67:33)||this.room.buffered()>6500))return;
      this.last=t;
      const q=g.ops?.bomb,id=x=>g.people.indexOf(x);
      // Fixed-point transforms, sparse animation fields. Each snapshot is self-contained.
      const people=g.people.map(a=>{
        const row=[Math.round(a.x*100),Math.round(a.z*100),Math.round(a.y*100),Math.round(a.yaw*10000),Math.round(a.pitch*10000),a.hp,a.shield,
          a.kills,a.deaths,a.headshots,guns.indexOf(a.type),a.role||'',Math.round(a.motion*100),Math.round(a.stride*100),Math.round(a.phase*100),
          Math.round(a.reload*100),Math.round(a.flash*1000),Math.round(a.kick*100),Math.round(a.ads*100),Math.round(a.swing*100),Math.round(a.dead*100)];
        while(row.length>12&&!row[row.length-1])row.pop();
        return row;
      });
      const bomb=q?[g.ops.target,g.ops.alert,g.ops.began,g.ops.flashUntil,id(q.carrier),id(q.actor),q.site?.id,coord(q.x),coord(q.z),q.planted,coord(q.progress)]:null;
      const inv={primary:b.primary,secondary:b.secondary,kit:!!b.kit,supply:this.supplyAck,ok:this.supplyOK,nades:stock(b.nades),ammo:guns.map(k=>b.ammo[k]),cool:Math.ceil(b.cool*100)/100};
      const rays=g.lines.slice(-14).map(l=>[coord(l.a.x),coord(l.a.y),coord(l.a.z),coord(l.end.x),coord(l.end.y),coord(l.end.z),l.team]);
      const feed=g.feed.slice(0,4).map(f=>[f.name,f.victim,f.head,f.team,f.until]);
      const p={t:'world',seq:++this.seq,ack:this.ack,held:Math.round((g.time-this.ackTime)*1000),slot:this.ackSlot,people,shop,round:g.round,score:g.score,frags:g.frags,remaining:coord(g.remaining),ready:g.ready,
        time:coord(g.time),pause:coord(g.pauseTime),finished:g.finished,winner:g.roundWinner,reason:g.reason,bomb,inv,cash:v.cash,
        effects:g.grenades.pack(),events:this.events.splice(0,48),feed,rays};
      this.send(p);
   }
   apply(p){
      const g=this.g,b=g.me,newLife=!b.hp&&p.people[g.people.indexOf(b)][5]>0;
      const first=p.shop||newLife||this.waiting||g.round!==p.round;
      this.waiting=false;
      if(!Array.isArray(p.people)||p.people.length!==10||!Number.isInteger(p.round)||p.round<1||p.round>150)throw Error('round');
      g.round=p.round;g.score=p.score.map(n=>clip(n,0,8));g.frags=p.frags.map(n=>clip(n,0,16));g.ready=p.ready;
      g.remaining=p.remaining;g.time=p.time;g.pauseTime=p.pause;g.roundWinner=p.winner;g.reason=str(p.reason);
      if(first||!b.hp||g.pauseTime){
        this.trail.length=0;this.errorX=0;this.errorZ=0;this.pendingSlot=null;b.vy=0;
      }
      if(this.pendingSlot&&(this.pendingSlot.s<=p.slot||performance.now()>this.pendingSlot.until))this.pendingSlot=null;
      this.localYaw=b.yaw;this.localPitch=b.pitch;this.frameTime=first?p.time:Math.max(p.time,this.frameTime);
      g.people.forEach((a,i)=>{
        const [X,Z,Y,H,P,hp,shield,kills,deaths,headshots,w,role,mo=0,st=0,ph=0,re=0,fl=0,ki=0,ad=0,sw=0,de=0]=p.people[i];
        if(![X,Z,Y,H,P,hp,shield,kills,deaths,headshots,w,mo,st,ph,re,fl,ki,ad,sw,de].every(Number.isFinite))throw Error('player');
        const x=X/100,z=Z/100,y=Y/100,yaw=H/10000,pitch=P/10000,stride=st/100;
        const motion=mo/100,phase=ph/100,ads=ad/100;
        const snap=first||!a.hp||!hp||g.ready||g.pauseTime;
        if(snap||a!==b&&Math.hypot(x-a.x,z-a.z)>3){
          Object.assign(a,{x,z,y,yaw,pitch,stride,motion,phase,ads});
          if(a===b&&!first&&!g.pauseTime&&hp){a.yaw=this.localYaw;a.pitch=this.localPitch}
        }else if(a===b){
          this.reconcile(p,b,x,z);
          if(!b.y&&y>0&&this.trail.length===0)b.y=y;
        }else Object.assign(a,{motion,phase,ads});
        if(a!==b)a.netPos={x,z,y,yaw,pitch,stride};
        Object.assign(a,{hp,shield,kills:clip(kills,0,500),deaths:clip(deaths,0,500),headshots:clip(headshots,0,500),
          type:a===b&&hp&&this.pendingSlot?this.pendingSlot.k:guns[w]||'pistol',reload:re/100,flash:fl/1000,kick:ki/100,
          swing:sw/100,dead:de/100,role:str(role),carrying:false});
      });
      const a=p.inv;
      b.primary=a.primary&&Weapons[a.primary]?.slot==='primary'?a.primary:null;
      b.kit=!!a.kit;
      b.secondary=Weapons[a.secondary]?.slot==='secondary'?a.secondary:'pistol';b.nades=stock(a.nades);b.cool=this.pendingSlot?b.cool:clip(a.cool,0,3);
      guns.forEach((k,i)=>b.ammo[k]=clip(a.ammo[i],0,Weapons[k].max));
      g.cash=clip(p.cash,0,12000);
      g.feed=p.feed.slice(0,4).map(([name,victim,head,team,until])=>({name:str(name),victim:str(victim),head,team,until}));
      g.lines=(p.rays||[]).slice(0,14).map(([x,y,z,X,Y,Z,team])=>({a:{x,y,z},end:{x:X,y:Y,z:Z},local:false,team}));
      g.grenades.unpack(p.effects);
      if(g.ops){
         const [target,alert,began,flashUntil,c,d,site,x,z,planted,progress]=p.bomb;
         Object.assign(g.ops,{target:str(target),alert:alert?str(alert):null,began,flashUntil});
         const q=g.ops.bomb;
         Object.assign(q,{carrier:g.people[c]||null,actor:g.people[d]||null,site:g.ops.byID[site],x,z,planted,progress});
         if(q.carrier)q.carrier.carrying=true;
      }
      if(p.shop){
        this.buyRound=g.round;g.beginBuy();g.lines=[];g.frag=null;
      }
      if(this.pendingSupply){
        if(first||g.pauseTime||!b.hp||g.round!==this.pendingSupply.r)this.pendingSupply=null;
        else if(a.supply===this.pendingSupply.id){
          this.pendingSupply=null;this.notify(a.ok?'restocked':'rejected',b);
        }
      }
      if(first){g.follow=b;this.notify('spawn',b)}
      if(!g.alive&&(!g.view?.hp||g.view===b))g.next();
      for(const [kind,k,crit] of p.events){
         if(kind==='shot'&&g.people[k]){const src=g.people[k];src.flash=.065;this.notify('shot',src);
           if(src===b)b.pitch=clip(b.pitch+(Weapons[b.type].kick||0)*(1-b.ads*.43),-1.23,1.27)}
         if(kind==='hurt'){g.hurt=.38;g.from=k;this.notify('hurt')}
         if(kind==='hit'){g.hit=.17;g.number=k;g.crit=crit;this.notify('hit')}
         if(kind==='frag'){g.frag={name:g.people[k].name,head:crit,until:g.time+1.65};this.notify(crit?'head':'kill')}
         if(kind==='death'){g.killer=g.people[k].name;this.notify('death')}
         if(messages.includes(kind))this.notify(kind);
      }
      if(p.finished&&Math.max(...g.score)===8&&!g.finished){
         g.finished=true;g.result=g.score[g.side]===8?1:-1;this.notify('finish');
      }
   }
 };
})();
