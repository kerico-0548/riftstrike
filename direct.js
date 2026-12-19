// Manual signalling for two players. The whole code is one local SDP,
// including gathered ICE candidates. Only an RTCDataChannel is negotiated.
(() => {
  'use strict';
  let pending = null;
  const MAX = 32768;
  const message = text => Object.assign(new Error(text), {friendly:true});
  const incompatible = 'Попроси друга нажать «Без сжатия» и прислать код заново.';
  function pack(bytes){
    let binary = '';
    for (const n of bytes) binary += String.fromCharCode(n);
    return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  async function transform(bytes,stream){
    const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
    const out = new Uint8Array(MAX);
    let at = 0;
    for(;;){
      const {value,done} = await reader.read();
      if(done) return out.subarray(0,at);
      if(at + value.length > MAX){
        await reader.cancel();
        throw message('Код слишком длинный. Запроси новый.');
      }
      out.set(value,at);
      at += value.length;
    }
  }
  async function encode(id,sdp,host){
    const bytes = new TextEncoder().encode(JSON.stringify([id,sdp]));
    if(bytes.length>MAX) throw message('Слишком много сетевых адресов. Попробуй другую сеть.');
    const prefix = host ? 'RS1I' : 'RS1A';
    const plain = prefix+'P.'+pack(bytes);
    let small = plain;
    try{
      const data = await transform(bytes,new CompressionStream('deflate'));
      if(data.length < bytes.length) small = prefix+'Z.'+pack(data);
    }catch{}
    return {plain,small};
  }
  async function decode(input,host,expected){
    const code = input.replace(/[\s\u200b-\u200d\ufeff]+/g,'');
    if(code.length>45000 || !/^RS1[IA][PZ]\.[A-Za-z0-9_-]+$/.test(code))
      throw message('Проверь код. Вставь его целиком, без другого текста.');
    if(code[3] !== (host?'A':'I')) throw message(host?'Нужен ответ друга, а не приглашение.':'Сначала вставь код приглашения.');
    try{
      const raw = atob(code.slice(6).replace(/-/g,'+').replace(/_/g,'/'));
      let bytes = Uint8Array.from(raw,c=>c.charCodeAt(0));
      if(code[4] === 'Z'){
        if(!window.DecompressionStream || !Blob.prototype.stream) throw message(incompatible);
        bytes = await transform(bytes,new DecompressionStream('deflate'));
      }
      const [id,sdp] = JSON.parse(new TextDecoder().decode(bytes));
      if(typeof id!=='string'|| !/^[\w-]{11}$/.test(id) || typeof sdp!=='string' || !sdp.startsWith('v=0') ||
        (sdp.match(/^m=/gm)||[]).length!==1 || !/^m=application /m.test(sdp) || !/^a=candidate:/m.test(sdp)) throw Error();
      if(host && id!==expected) throw message('Это ответ на другое приглашение. Отправь другу текущий код.');
      return {id,sdp};
    }catch(e){
      throw e.friendly?e:message('Не удалось прочитать код. Скопируй его ещё раз целиком.');
    }
  }
  function collect(s){
    const pc=s.pc;
    if(pc.iceGatheringState==='complete')return Promise.resolve();
    return new Promise(resolve=>{
      function check(){if(pc.iceGatheringState==='complete') finish()}
      function finish(){
        clearTimeout(timer); pc.removeEventListener('icegatheringstatechange',check);
        s.stopGather=null;resolve();
      }
      const timer=setTimeout(finish,3500);
      s.stopGather=finish;
      pc.addEventListener('icegatheringstatechange',check);
      check();
    });
  }
  function release(s){
    clearTimeout(s.timer); clearTimeout(s.offline);
    s.stopGather?.();
    s.pc?.close();
    s.pc=null;
  }
  function cancel(){
    const s=pending;
    if(!s)return;
    pending=null;
    release(s);
    if(document.getElementById('rsDirect')===s.root) closePanel();
  }

  // Attach before the open event. The remote peer can send its first game
  // packet before the local connection callback has installed its listeners.
  function wire(s,channel){
    if(pending!==s||s.channel||channel.label!=='rift'){channel.close();return}
    const pc=s.pc, events={data:[],close:[],error:[]}, early=[];
    s.channel=channel;
    let closed=false;
    const emit=(key,val)=>{for(const cb of events[key])cb(val)};
    const conn={
      dataChannel:channel,open:false,
      on(key,cb){
        if(!Object.prototype.hasOwnProperty.call(events,key)||typeof cb!=='function')return conn;
        events[key].push(cb);
        if(key==='data'&&early.length)for(const packet of early.splice(0))cb(packet);
        if(key==='close'&&closed)cb();
        return conn;
      },
      send(obj){
        if(!conn.open||channel.readyState!=='open')return;
        try{channel.send(JSON.stringify(obj))}catch(e){emit('error',e)}
      },
      close(){
        if(closed)return;
        closed=true;
        const wasOpen=conn.open;
        conn.open=false;
        try{channel.close()}catch{}
        clearTimeout(s.offline);
        if(wasOpen){pc.close();emit('close')}
        else if(pending===s)s.fail();
      }
    };
    channel.onmessage=ev=>{
      if(closed||typeof ev.data!=='string'||ev.data.length>1048576)return;
      let obj;
      try{obj=JSON.parse(ev.data)}catch{return}
      if(!obj||typeof obj!=='object')return;
      if(events.data.length)emit('data',obj);
      else if(early.length<64)early.push(obj);
    };
    channel.onerror=ev=>{
      if(closed)return;
      if(conn.open)emit('error',ev.error||new Error('Ошибка канала WebRTC'));
      else if(pending===s)s.fail();
    };
    channel.onclose=()=>conn.close();
    channel.onopen=()=>{
      if(pending!==s||closed||s.failed)return;
      pending=null;
      conn.open=true;
      clearTimeout(s.timer);clearTimeout(s.offline);
      s.stopGather?.();
      s.disconnect=()=>conn.close();
      if(document.getElementById('rsDirect')===s.root)closePanel();
      s.connected(conn);
    };
    if(channel.readyState==='open') channel.onopen();
  }
  function open(host,connected,back){
    cancel();
    const s={connected,pc:null,failed:false};
    pending=s;
    const step=(n,out)=>{
      const label=out?(host?'Отправь приглашение':'Отправь ответ другу'):(host?'Вставь ответ друга':'Вставь приглашение');
      const field=out?'rsCodeOut':'rsCodeIn';
      return '<section><label for="'+field+'"><b>'+n+'</b> '+label+'</label>'+
        '<textarea aria-label="'+label+'" id="'+field+'" rows="2" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="45000" '+
        (out?'readonly placeholder="Здесь появится твой код"':'placeholder="Вставь код целиком"')+'></textarea>'+
        (out?'<div><button id="rsCopy" class="primary" disabled>Скопировать</button></div>':
        '<div><button id="rsPaste" class="ghost">Вставить</button><button id="rsAccept" class="primary">Принять</button></div>')+'</section>';
    };
    modal('Прямое соединение',
      '<style>'+
      '#rsDirect{font:500 clamp(13px,1.05vw,16px)/1.28 Arial,sans-serif}'+
      '#rsDirect .rsSteps{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1em}'+
      '#rsDirect label{display:flex;align-items:center;font-weight:700;gap:.45em}'+
      '#rsDirect b{display:grid;place-items:center;background:#ff912c1c;color:var(--gold);width:1.75em;height:1.75em;border-radius:50%}'+
      '#rsDirect textarea{display:block;width:100%;height:clamp(48px,12vh,90px);font:16px/1.2 monospace;resize:none;user-select:text;-webkit-user-select:text;'+
        'touch-action:auto;overflow-wrap:anywhere;word-break:break-all;border:1px solid var(--line);border-radius:3px;background:#080f17;color:#e3f5ff;padding:6px;margin:.45em 0}'+
      '#rsDirect textarea:focus{outline:1px solid var(--ice)}#rsDirect section>div,.rsFoot{display:flex;gap:.4em;align-items:center}'+
      '#rsDirect button{padding:.51em .5em;line-height:1.1;min-height:39px;font-size:1em;font-weight:700;text-transform:none;letter-spacing:0}'+
      '#rsDirect section button{flex:1}#rsDirect .rsFoot{margin-top:.55em;justify-content:space-between}'+
      '#rsState{color:var(--ice);overflow-wrap:anywhere}#rsDirect .rsWarn{color:#ffb379}'+
      '#rsDirect .rsNote{margin:.45em 0 0;color:#b9c9d6;font-size:.94em}'+
      '@media(max-width:520px){#rsDirect .rsSteps{grid-template-columns:1fr}}'+
      '</style><div id="rsDirect"><div class="rsSteps">'+step(1,host)+step(2,!host)+'</div>'+
      '<div class="rsFoot"><span id="rsState" role="status" aria-live="polite"></span>'+
      '<button class="ghost" id="rsPlain" hidden>Без сжатия</button><button class="ghost" id="rsRetry" hidden>Заново</button></div>'+
      '<p class="rsNote">Оставь окно открытым. Коды содержат сетевые адреса. Передавай их только другу.</p></div>',
      true,true,()=>{
        if(pending!==s)return;
        pending=null;release(s);back?.();
      });
    const get=id=>document.getElementById('rs'+id);
    s.root=get('Direct');
    const input=get('CodeIn'),out=get('CodeOut'),paste=get('Paste'),accept=get('Accept'),
      copy=get('Copy'),plain=get('Plain'),state=get('State'),retry=get('Retry');
    const live=()=>pending===s&&!s.failed;
    function status(text,warning=false){
      state.textContent=text;
      state.className=warning?'rsWarn':'';
    }
    function lock(v){input.readOnly=paste.disabled=accept.disabled=v}
    function fail(text){
      if(!live())return;
      s.failed=true;
      release(s);lock(true);
      copy.disabled=true;plain.hidden=true;retry.hidden=false;
      status(text||'Связь не установлена. Проверьте сеть или подключитесь к одному Wi-Fi и обменяйтесь новыми кодами.',true);
    }
    s.fail=fail;
    retry.onclick=()=>open(host,connected,back);
    if(!window.RTCPeerConnection){
      fail('Этот браузер не поддерживает WebRTC. Открой игру в Chrome или Safari.');
      retry.hidden=true;return;
    }
    function select(el){el.focus();el.select();el.setSelectionRange(0,el.value.length)}
    out.onclick=()=>select(out);
    copy.onclick=async()=>{
      const text=out.value;
      let ok=false;
      try{await navigator.clipboard.writeText(text);ok=true}catch{
        if(!live())return;
        select(out);
        try{ok=document.execCommand('copy')}catch{}
      }
      if(!live())return;
      if(ok)status(host?'Приглашение скопировано. Отправь его другу.':'Ответ скопирован. Отправь его создателю игры.');
      else status('Код выделен. Выбери «Скопировать» в меню телефона.',true);
    };
    paste.onclick=async()=>{
      try{
        const text=await navigator.clipboard.readText();
        if(!live()||accept.disabled)return;
        if(!text)throw Error();
        input.value=text;status('Нажми «Принять».');
      }catch{
        if(!live())return;
        select(input);status('Удерживай поле для ввода и выбери «Вставить».');
      }
    };
    input.onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();accept.click()}
    };
    function startPeer(){
      let pc;
      try{pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})}
      catch{pc=new RTCPeerConnection({iceServers:[]})}
      s.pc=pc;
      pc.onconnectionstatechange=pc.oniceconnectionstatechange=()=>{
        if(pc!==s.pc)return;
        const connection=pc.connectionState,ice=pc.iceConnectionState;
        const gone=()=>s.disconnect?s.disconnect():fail();
        if(connection==='failed'||ice==='failed'||connection==='closed'||ice==='closed')gone();
        else if(connection==='disconnected'||ice==='disconnected'){
          if(!s.offline)s.offline=setTimeout(gone,8500);
        }else{clearTimeout(s.offline);s.offline=null}
      };
      if(host) wire(s,pc.createDataChannel('rift',{ordered:true}));
      else pc.ondatachannel=e=>wire(s,e.channel);
      return pc;
    }
    async function local(pc,desc){
      if(!live())return;
      await pc.setLocalDescription(desc);
      if(!live())return;
      await collect(s);
      if(!live())return;
      const sdp=pc.localDescription.sdp;
      if(!/^a=candidate:/m.test(sdp))return fail('Не удалось получить сетевой адрес. Проверь подключение и повтори.');
      const codes=await encode(s.id,sdp,host);
      if(!live())return;
      out.value=codes.small;copy.disabled=false;
      plain.hidden=codes.small===codes.plain;
      plain.onclick=()=>{
        const full=out.value===codes.small;
        out.value=full?codes.plain:codes.small;
        plain.textContent=full?'Сжать код':'Без сжатия';
        status('Скопируй обновлённый код.');
      };
      if(host)lock(false);
      status(host?'Скопируй приглашение и отправь его другу.':'Отправь ответ другу и дождись подключения.');
    }
    accept.onclick=async()=>{
      if(!live()||accept.disabled)return;
      lock(true);input.blur();
      let info;
      try{info=await decode(input.value,host,s.id)}
      catch(e){
        if(live()){lock(false);status(e.message,true)}
        return;
      }
      if(!live())return;
      s.id=info.id;
      try{
        if(host){
          status('Подключаемся к другу…');
          await s.pc.setRemoteDescription({type:'answer',sdp:info.sdp});
          if(live())s.timer=setTimeout(()=>fail(),30000);
        }else{
          status('Готовим ответ…');
          const pc=startPeer();
          await pc.setRemoteDescription({type:'offer',sdp:info.sdp});
          if(live())await local(pc,await pc.createAnswer());
        }
      }catch(e){fail(e.friendly?e.message:'Этот код не подошёл. Начните новый обмен кодами.')}
    };
    if(host){
      lock(true);status('Создаём приглашение…');
      (async()=>{
        s.id=pack(crypto.getRandomValues(new Uint8Array(8)));
        const pc=startPeer();
        await local(pc,await pc.createOffer());
      })().catch(e=>fail(e.friendly?e.message:'Не удалось создать приглашение. Проверь доступ к сети.'));
    }else status('Попроси друга прислать код приглашения.');
  }
  window.Direct={open,cancel};
})();

