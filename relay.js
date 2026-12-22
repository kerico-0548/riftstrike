// Two-player rooms. The public test brokers only carry ephemeral discovery keys
// and sealed messages. No player accounts, store data or credentials in the protocol.
(() => {
 'use strict';
 const enc=new TextEncoder(),dec=new TextDecoder();
 const random=n=>crypto.getRandomValues(new Uint8Array(n));
 const hex=b=>Array.from(b,v=>v.toString(16).padStart(2,'0')).join('');
 const b64=b=>btoa(String.fromCharCode(...b));
 const un64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
 const join=(...arrays)=>{
   const out=new Uint8Array(arrays.reduce((n,a)=>n+a.length,0));
   let i=0;for(const a of arrays){out.set(a,i);i+=a.length}
   return out;
 };
 // MQTT 3.1.1 clean sessions, no retained publications. Handle split packets.
 function mqtt(url,topic,host,onReady,onMessage,down){
   const ws=new WebSocket(url,'mqtt');ws.binaryType='arraybuffer';
   const field=s=>{const b=enc.encode(s);return join([b.length>>8,b.length&255],b)};
   const tx=field(topic+(host?'/g':'/h')),rx=field(topic+(host?'/h':'/g'));
   let bytes=new Uint8Array(),active=false,ping=0,seen=Date.now();
   function packet(control,body=[]){
     const head=[control];let len=body.length;
     do{head.push(len%128+(len>127?128:0));len=Math.floor(len/128)}while(len);
     ws.send(join(head,body));
   }
   ws.onopen=()=>packet(16,join(field('MQTT'),[4,2,0,45],field('tr'+hex(random(9)))));
   ws.onclose=ws.onerror=down;
   ws.onmessage=e=>{
     try{
       if(e.data.byteLength>131072)throw Error();
       bytes=join(bytes,new Uint8Array(e.data));
       while(bytes.length>1){
         let i=1,n=0,m=1,b;
         do{
           if(i>=bytes.length)return;
           if(i>3)throw Error();
           b=bytes[i++];n+=(b&127)*m;m*=128;
         }while(b&128);
         if(n>65536)throw Error();
         if(i+n>bytes.length)return;
         const kind=bytes[0],p=bytes.subarray(i,i+n);bytes=bytes.slice(i+n);
         seen=Date.now();
         if(kind===32){
           if(p[1]!==0)throw Error();
           packet(130,join([0,1],rx,[0]));
         }else if(kind===144&&!active){
           if(p[2]!==0)throw Error();
           active=true;
           ping=setInterval(()=>{
             if(ws.readyState!==1||Date.now()-seen>45000)down();
             else packet(192)
           },15000);
           onReady();
         }else if(active&&kind===48&&rx.every((v,k)=>p[k]===v)){
           onMessage(p.slice(rx.length));
         }
       }
     }catch{down()}
   };
   return {ws,send:data=>packet(48,join(tx,data)),close(){
     clearInterval(ping);ws.onerror=ws.onclose=ws.onopen=ws.onmessage=null;
     if(ws.readyState===1)packet(224);ws.close();
   }};
 }
 const routes=[
   ['123','wss://broker.emqx.io:8084/mqtt'],
   ['456','wss://broker.hivemq.com:8884/mqtt']
 ];
 function newCode(index){
   const p=routes[index]?.[0]||'789';
   return p[random(1)[0]%p.length]+String(crypto.getRandomValues(new Uint32Array(1))[0]%100000).padStart(5,'0');
 }
 const route=code=>routes.findIndex(([group])=>group.includes(code[0]));
 function open({host,code,onReady,onLink,onFail}){
   const handlers=new Map();
   const emit=(k,v)=>handlers.get(k)?.forEach(f=>f(v));
   let closed=false,bus,hello,pair,key,self,partner='';
   let tx=Promise.resolve(),rx=Promise.resolve(),queued=0,tick=0,beat=0,seen=Date.now(),out=0,last=0;
   let pc=null,dc=null,fast=false,rtcTimer=0,gotOffer=false,pairTimer=0;
   const netLost='Нет связи с сервером комнаты. Проверь интернет или попробуй P2P.';
   let timer=setTimeout(()=>stop(netLost),5500);
   const c={
     relay:true,open:false,
     get slow(){return !fast},
     get dataChannel(){return fast?dc:bus.ws},
     get backlog(){return fast?dc.bufferedAmount:bus.ws.bufferedAmount+queued*1400},
     on(k,f){if(!handlers.has(k))handlers.set(k,[]);handlers.get(k).push(f);return c},
     send(obj){
       if(!c.open||closed)return;
       // Only gameplay goes over the optional fast path. Room setup stays ordered.
       if(fast&&dc?.bufferedAmount>48000)endRtc();
       if(fast&&dc?.readyState==='open'&&obj.t){
         try{dc.send(JSON.stringify(obj));return}catch{fast=false}
       }
       send(obj);
     },
     upgrade(){if(host&&!pc&&window.RTCPeerConnection)rtc(true).catch(endRtc)},
     close(){stop('')}
   };
   function endRtc(){
     clearTimeout(rtcTimer);fast=false;
     if(dc){dc.onopen=dc.onclose=dc.onmessage=null;dc.close();dc=null}
     if(pc){pc.onicecandidate=null;pc.close();pc=null}
   }
   // A local data channel normally gives two phones on the same Wi-Fi lower latency.
   // If ICE fails, no user action is needed and the WebSocket continues carrying play.
   async function rtc(offer,sdp){
     const r=pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
     r.onconnectionstatechange=()=>{if(pc===r&&['disconnected','failed'].includes(r.connectionState))endRtc()};
     rtcTimer=setTimeout(()=>{if(!fast)endRtc()},9000);
     function wire(d){
       if(dc||r!==pc){d.close();return}
       dc=d;
       d.onopen=()=>{fast=true;clearTimeout(rtcTimer)};
       d.onclose=()=>{fast=false};
       d.onmessage=e=>{
         if(closed||typeof e.data!=='string'||e.data.length>32768)return;
         let msg;try{msg=JSON.parse(e.data)}catch{return}
         if(msg?.t)emit('data',msg);
       }
     }
     if(offer)wire(r.createDataChannel('game'));
     else{r.ondatachannel=e=>wire(e.channel);await r.setRemoteDescription({type:'offer',sdp})}
     // Share the usable local route promptly, even if a STUN server is slow.
     let sent=false;
     function publish(){
       if(!sent&&r===pc&&r.localDescription?.sdp.includes('a=candidate:')){
         sent=true;send({tr:'ice',sdp:r.localDescription.sdp});
       }
     }
     r.onicecandidate=e=>{if(!e.candidate)publish()};
     await r.setLocalDescription(await (offer?r.createOffer():r.createAnswer()));
     if(r.iceGatheringState==='complete')publish();
     else setTimeout(publish,1400);
   }
   function stop(reason){
     if(closed)return;
     closed=true;clearTimeout(timer);clearInterval(tick);clearInterval(beat);
     clearTimeout(pairTimer);
     const linked=c.open;c.open=false;endRtc();
     if(linked&&!reason)tx=tx.then(()=>seal({tr:'bye'})).catch(()=>{});
     tx.finally(()=>bus?.close());
     if(linked)emit('close');else if(reason)onFail(reason);
   }
   async function seal(obj){
     const iv=random(12);
     const raw=enc.encode(JSON.stringify([++out,obj]));
     const body=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw);
     bus.send(join([1],iv,new Uint8Array(body)));
   }
   function send(obj){
     if(closed||!key)return;
     if(++queued>80||bus.ws.bufferedAmount>196608)return stop(netLost);
     tx=tx.then(()=>seal(obj)).then(()=>queued--).catch(()=>stop(netLost));
   }
   async function read(frame){
     if(closed||!frame.length)return;
     if(frame[0]===0){
       if(c.open||frame.length>260)return;
       let msg;try{msg=JSON.parse(dec.decode(frame.subarray(1)))}catch{return}
       if(!msg||!/^B[A-Za-z0-9+/=]{87}$/.test(msg.pub)||msg.pub===self)return;
       if(host?msg.to!=='':msg.to!==self)return;
       if(partner&&msg.pub!==partner)return;
       if(!key){
         try{
           const pub=await crypto.subtle.importKey('raw',un64(msg.pub),{name:'ECDH',namedCurve:'P-256'},false,[]);
           key=await crypto.subtle.deriveKey({name:'ECDH',public:pub},pair.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
         }catch{return}
         if(closed)return;
         partner=msg.pub;
         // If a guest abandons the handshake before pairing, release its slot.
         if(host)pairTimer=setTimeout(()=>{if(!c.open&&!closed){key=null;partner='';last=0}},12500);
       }
       if(host)hello(partner);else send({tr:'join'});
       return;
     }
     if(!key||frame[0]!==1||frame.length<30||frame.length>32768)return;
     let item;
     try{
       const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:frame.subarray(1,13)},key,frame.subarray(13));
       item=JSON.parse(dec.decode(bytes));
     }catch{return}
     if(closed||!Array.isArray(item)||!Number.isSafeInteger(item[0])||item[0]<=last)return;
     const obj=item[1];last=item[0];seen=Date.now();
     if(!obj||typeof obj!=='object')return;
     if(obj.tr==='bye'){stop('closed');return}
     if(obj.tr==='join'&&host)send({tr:'paired'});
     if(!c.open){
       if(host?obj.tr!=='join':obj.tr!=='paired')return;
       clearTimeout(timer);clearTimeout(pairTimer);clearInterval(tick);c.open=true;
       beat=setInterval(()=>{
         if(Date.now()-seen>35000)stop(netLost);
         else send({tr:'ok'});
       },5500);
       onLink(c);return;
     }
     if(obj.tr==='ice'&&typeof obj.sdp==='string'&&!gotOffer&&obj.sdp.length<16000&&window.RTCPeerConnection){
       gotOffer=true;
       if(host)pc?.setRemoteDescription({type:'answer',sdp:obj.sdp}).catch(endRtc);
       else rtc(false,obj.sdp).catch(endRtc);
     }else if(!obj.tr)emit('data',obj);
   }
   async function start(){
     const endpoint=routes[route(code)][1];
     pair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey']);
     self=b64(new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey)));
     const token=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('TemaRush/8/'+code)))).slice(0,32);
     if(closed)return;
     hello=to=>bus.send(join([0],enc.encode(JSON.stringify({pub:self,to}))));
     bus=mqtt(endpoint,'temarush8/'+token,host,()=>{
       if(closed)return;
       clearTimeout(timer);
       if(host){onReady();return}
       timer=setTimeout(()=>stop('Комната не отвечает. Проверь шесть цифр и держи игру открытой на обоих телефонах.'),13000);
       hello('');tick=setInterval(()=>hello(''),1450);
     },frame=>{
       if(closed)return;
       rx=rx.then(()=>read(frame)).catch(()=>stop(netLost));
     },()=>stop(netLost));
   }
   start().catch(()=>stop(netLost));
   return {close:c.close};
 }
 window.RushRelay={open,route,newCode,count:routes.length};
})();
