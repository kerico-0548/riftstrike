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
     this.events=[];this.waiting=!this.host;this.buyRound=0;this.received=0;this.queue=[];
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
        this.send({t:'ping'});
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
      if(p.t==='ping')return;
      if(!this.host){
         if(p.t==='world'&&p.seq>this.received){
            this.received=p.seq;
            if(p.shop&&p.round===this.buyRound)return;
            this.apply(p);
         }
         return;
      }
      if(p.t==='hello'){if(g.round===1&&v.shopping)this.push(true);return}
      if(p.r!==g.round)return;
      if(p.t==='buy'&&v.shopping){
        if(p.primary===null||guns.includes(p.primary)&&Weapons[p.primary].slot==='primary')v.buy(p.primary||'none');
        if(p.secondary==='pistol'||p.secondary==='heavy')v.buy(p.secondary);
        for(const k of kinds)if(p.nades?.[k]&&!r.nades[k])v.buyNade(k);
        v.commitBuy();this.halt();this.inputAt=0;
        if(!g.shopping)this.push(true);
        return;
      }
      if(v.shopping||g.shopping||g.pauseTime||!r.hp)return;
      if(p.t==='input'){
        this.inputAt=this.lastSeen;
        const c=g.remoteInput;
        c.x=clip(p.x,-1,1);c.z=clip(p.z,-1,1);c.fire=!!p.fire;c.ads=!!p.ads;c.jump=c.jump||!!p.jump;c.touch=!!p.touch;c.use=!!p.use;
        r.yaw=clip(p.yaw,-10000,10000);r.pitch=clip(p.pitch,-1.23,1.27);
        if(!g.ready&&p.tap&&!r.cool&&!r.reload)g.fire(r);
      }
      if(p.t==='act'){
        if(p.a==='slot'&&guns.includes(p.k))g.switch(p.k,r);
        if(p.a==='reload')g.reload(r);
        if(p.a==='pass'&&!g.ready)g.ops?.pass(r);
        if(p.a==='toss'&&kinds.includes(p.k))g.grenades.throw(r,p.k);
      }
   }
   act(a,k){this.send({t:'act',r:this.g.round,a,k})}
   purchase(){
      const g=this.g,m=g.me;
      this.waiting=true;
      if(!this.host)this.send({t:'buy',r:g.round,primary:m.primary,secondary:m.secondary,nades:stock(m.nades)});
      else if(!g.guestWallet.shopping)this.push(true);
   }
   input(c,tap=false){
     const g=this.g,b=g.me;
     if(this.host||this.waiting||g.shopping||g.finished||!g.alive||g.pauseTime)return;
     if(!tap&&this.room.buffered()>16000)return;
     this.send({t:'input',r:g.round,x:coord(c.x),z:coord(c.z),yaw:ang(b.yaw),pitch:ang(b.pitch),fire:c.fire,tap,jump:c.jump,ads:c.ads,touch:c.touch,use:c.use});
     c.jump=false;
   }
   frame(ts,c,delta){
      const g=this.g;
      if(this.host){
         this.waiting=!g.shopping&&g.guestWallet.shopping;
         if(ts-this.inputAt>380)this.halt();
      }else{
         if(!this.waiting&&ts-this.last>=(this.room.slow?90:28)){this.input(c);this.last=ts}
         g.hit=Math.max(0,g.hit-delta);g.hurt=Math.max(0,g.hurt-delta);
         for(const b of g.people)if(b.netPos){
           const f=Math.min(1,delta*(this.room.slow?17:32));b.x+=(b.netPos.x-b.x)*f;b.z+=(b.netPos.z-b.z)*f;
         }
      }
   }
   push(force=false){
      if(!this.host||this.closed)return;
      const g=this.g,b=g.remote,v=g.guestWallet,t=performance.now();
      const shop=v.shopping||g.shopping;
      if(!force&&!g.finished&&(t-this.last<(shop?850:this.room.slow?90:44)||this.room.buffered()>40000))return;
      this.last=t;
      const q=g.ops?.bomb,id=x=>g.people.indexOf(x);
      const people=g.people.map(a=>[coord(a.x),coord(a.z),coord(a.y),ang(a.yaw),ang(a.pitch),a.hp,a.shield,
         a.kills,a.deaths,a.headshots,guns.indexOf(a.type),coord(a.reload),coord(a.flash),coord(a.kick),coord(a.ads),coord(a.motion),coord(a.phase),coord(a.stride),coord(a.swing),coord(a.dead),a.role]);
      const bomb=q?[g.ops.target,g.ops.alert,g.ops.began,g.ops.flashUntil,id(q.carrier),id(q.actor),q.site?.id,coord(q.x),coord(q.z),q.planted,coord(q.progress)]:null;
      const inv={primary:b.primary,secondary:b.secondary,nades:stock(b.nades),ammo:{...b.ammo},cool:Math.ceil(b.cool*100)/100};
      const rays=g.lines.slice(-14).map(l=>[coord(l.a.x),coord(l.a.y),coord(l.a.z),coord(l.end.x),coord(l.end.y),coord(l.end.z),l.team]);
      const feed=g.feed.slice(0,4).map(f=>[f.name,f.victim,f.head,f.team,f.until]);
      const p={t:'world',seq:++this.seq,people,shop,round:g.round,score:g.score,frags:g.frags,remaining:coord(g.remaining),ready:g.ready,
        time:g.time,pause:g.pauseTime,finished:g.finished,winner:g.roundWinner,reason:g.reason,bomb,inv,cash:v.cash,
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
      g.people.forEach((a,i)=>{
        const [x,z,y,yaw,pitch,hp,shield,kills,deaths,headshots,w,reload,flash,kick,ads,motion,phase,stride,swing,dead,role]=p.people[i];
        if(![x,z,y,yaw,pitch,hp,shield,kills,deaths,headshots,w].every(Number.isFinite))throw Error('player');
        if(first||Math.abs(x-a.x)+Math.abs(z-a.z)>2.5){a.x=x;a.z=z}
        a.netPos={x,z};
        Object.assign(a,{y,hp,shield,kills:clip(kills,0,500),deaths:clip(deaths,0,500),headshots:clip(headshots,0,500),
          type:guns[w]||'pistol',reload,flash,kick,ads,motion,phase,stride,swing,dead,role:str(role),carrying:false});
        if(a!==b||first){a.yaw=yaw;a.pitch=pitch}
      });
      const a=p.inv;
      b.primary=a.primary&&Weapons[a.primary]?.slot==='primary'?a.primary:null;
      b.secondary=a.secondary==='heavy'?'heavy':'pistol';b.nades=stock(a.nades);b.cool=clip(a.cool,0,3);
      for(const k of guns)b.ammo[k]=clip(a.ammo[k],0,Weapons[k].max);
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
        this.buyRound=g.round;g.shopping=true;g.kept={primary:b.primary,secondary:b.secondary,nades:{...b.nades}};
        g.spent={primary:0,secondary:0};g.lines=[];g.frag=null;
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
