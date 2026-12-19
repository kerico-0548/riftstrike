// A session owns its signalling peers and exactly one data channel, including during play.
(() => {
  'use strict';
  const person='riftstrike-p4-', room='riftstrike-r4-', tag='rs-party-4';
  const digits=n=>String(10**(n-1)+Math.floor(Math.random()*9*10**(n-1)));
  const isID=x=>typeof x==='string'&&/^[1-9]\d{7}$/.test(x);
  const isCode=x=>typeof x==='string'&&/^[1-9]\d{5}$/.test(x);
  const safe=x=>(typeof x==='string'?x.slice(0,32).replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,14):'')||'Игрок';
  const read=(key,temporary=false)=>{try{return (temporary?sessionStorage:localStorage).getItem(key)}catch{return null}};
  const write=(key,value,temporary=false)=>{try{(temporary?sessionStorage:localStorage).setItem(key,value)}catch{notice('Память браузера недоступна')}};
  const baseKey='rift:party:id';
  let base=read(baseKey),active=null,library=null;
  if(!isID(base)){base=digits(8);write(baseKey,base)}
  const modes=['Командный бой','Соревновательный','Закладка бомбы'];
  const level=n=>Number.isInteger(n)&&n>=0&&n<=2?n:1;
  function rules(x){
    return {
      map:typeof x.map==='string'&&Object.hasOwn(maps,x.map)?x.map:'port',
      mode:[0,1,2].includes(x.mode)?x.mode:0,team:x.team===1?1:0,
      allyLevel:level(x.allyLevel??x.level),enemyLevel:level(x.enemyLevel??x.level),
      against:x.against===true
    };
  }
  function loadPeer(){
    if(window.Peer)return Promise.resolve();
    if(library)return library;
    library=new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      const fail=()=>{clearTimeout(timer);el.remove();library=null;reject(new Error('PeerJS'))};
      const timer=setTimeout(fail,11000);
      el.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
      el.async=true;el.referrerPolicy='no-referrer';
      el.onload=()=>{clearTimeout(timer);if(window.Peer)resolve();else fail()};
      el.onerror=fail;
      document.head.appendChild(el);
    });
    return library;
  }
  function open(invitation=''){
    if(active||!$('battle').hidden)return;
    const handle={stop};
    active=handle;
    const alias=read(baseKey+':tab',true);
    let uid=isID(alias)?alias:base;
    let peer=null,beacon=null,conn=null,online=false,direct=false,playing=false,mode='menu',loading=false;
    let code='',entry=isCode(invitation)?invitation:'',config=rules(data),other=null,host=false;
    let ready=false,revision=0,request='',timeout=0,peerTimer=0,roomTimer=0;
    let receive=null,disconnected=null,pending=[];
    let profile=[],note='',temp=uid!==base;
    const valid=()=>active===handle;
    const me=()=>({nick:safe(data.nick),id:uid});
    const friendKey=()=>'rift:party:list:'+uid;
    function friends(){
      try{
        const arr=JSON.parse(read(friendKey())||'[]');
        profile=arr.filter(x=>x&&isID(x.id)&&x.id!==uid).map(x=>({id:x.id,nick:safe(x.nick)}));
      }catch{profile=[]}
      return profile;
    }
    const known=()=>other&&friends().some(p=>p.id===other.id);
    function storeFriend(){
      if(!other||other.id===uid)return;
      write(friendKey(),JSON.stringify([other,...friends().filter(x=>x.id!==other.id)]));
      request='';
    }
    function drop(){
      clearTimeout(timeout);
      const old=conn;conn=null;
      try{old?.close()}catch{}
      if(direct){direct=false;window.Direct?.cancel()}
      request='';other=null;ready=false;
    }
    function stop(){
      if(!valid())return;
      active=null;clearTimeout(peerTimer);clearTimeout(roomTimer);
      drop();peer?.destroy();beacon?.destroy();pending=[];
    }
    function leave(message){
      if(!valid())return;
      if(playing){const fn=disconnected;stop();fn?.();return}
      drop();note=message;
      if(beacon?.open)waiting();else menu();
    }
    function panel(title,body,screen){
      if(!valid()||playing)return;
      mode=screen;
      modal(title+'<small id="du-status"></small>',body,true,true,()=>{if(!playing)stop()});
      $('panel').classList.add('du-panel');status();
    }
    function status(){
      if(!valid()||playing)return;
      const indicator=$('du-status');
      if(indicator){
        indicator.textContent=direct?'Напрямую':online?(temp?'Временный ID ':'Мой ID ')+uid:(loading||peer)?'Подключение…':'Нет связи';
        indicator.className=online||direct?'du-on':'';
      }
      for(const id of ['du-create','du-connect','du-invite'])if($(id))$(id).disabled=!online;
    }
    function button(id,text,primary=false){
      return '<button class="'+(primary?'primary':'ghost')+'" id="du-'+id+'">'+text+'</button>';
    }
    const click=(id,fn)=>{const b=$('du-'+id);if(b)b.onclick=fn};
    const link=()=>location.origin+location.pathname+'?v=4#join='+code;
    async function copy(value){
      try{await navigator.clipboard.writeText(value);notice('Скопировано')}
      catch{window.prompt('Скопируй приглашение',value)}
    }
    function banner(){
      return `<div class="du-map" style="--arena:url(${config.map}.webp)"><b>${maps[config.map]}</b><span>${modes[config.mode]}</span></div>`;
    }
    function sides(){
      return `<div class="du-sides"><button class="ghost" id="du-ally" aria-pressed="${!config.against}">Вместе</button>
        <button class="ghost" id="du-vs" aria-pressed="${config.against}">Друг против друга</button></div>`;
    }
    function sideClicks(){
      for(const [id,value] of [['ally',false],['vs',true]])click(id,()=>{
        if(value===config.against)return;
        config.against=value;
        if(mode==='room')setup();
        else{
          $('du-ally').setAttribute('aria-pressed',String(!value));
          $('du-vs').setAttribute('aria-pressed',String(value));
        }
      });
    }
    function menu(){
      friends();
      panel('Игра с другом',`
        <div class="du-grid">
          <div class="du-col">${banner()}${sides()}${button('create','Создать комнату',true)}</div>
          <div class="du-col">
            <label for="du-code">Код комнаты или ID друга</label>
            <div class="du-entry"><input id="du-code" type="text" inputmode="numeric" placeholder="6 или 8 цифр" autocomplete="off" maxlength="160" value="${entry}">${button('connect','Войти')}</div>
            <div class="du-tools">${button('friends','Друзья · '+profile.length)}${button('direct','Напрямую')}</div>
          </div>
        </div><div class="du-note" id="du-note" role="status"></div>`,'menu');
      sideClicks();
      const input=$('du-code');
      function sync(){
        const value=input.value.trim().split('#join=').pop().replace(/\D/g,'').slice(0,8);
        input.value=entry=value;
        $('du-connect').textContent=isID(entry)?'Добавить':'Войти';
        $('du-note').textContent=note||(isID(entry)?'Заявку получит игрок с открытым окном «Игра с другом».':
          isCode(entry)?'Нажми «Войти», чтобы отправить запрос хозяину комнаты.':'6 цифр для входа в комнату, 8 цифр для заявки в друзья. Оба игрока должны быть в сети.');
      }
      input.oninput=()=>{note='';sync()};
      input.onkeydown=e=>{if(e.key==='Enter')$('du-connect').click()};
      sync();status();
      click('create',()=>create());
      click('friends',friendList);click('direct',manual);
      click('connect',()=>{
        if(isCode(entry))dial(room+entry,'join');
        else if(isID(entry)){
          if(entry===uid){notice('Это твой ID');return}
          if(friends().some(p=>p.id===entry)){friendList();return}
          dial(person+entry,'friend');
        }else notice('Код комнаты — 6 цифр. ID друга — 8 цифр.');
      });
      if(!online&&!peer)register();
    }
    function friendList(){
      const rows=friends().map(p=>`<div class="du-friend">
        <span>${p.nick}<small>ID ${p.id}</small></span>${button('call'+p.id,'Позвать')}${button('del'+p.id,'Удалить')}</div>`).join('');
      panel('Друзья',`<div class="du-list">${rows||'<p>Здесь появятся принятые друзья. Введи ID игрока на предыдущем экране или добавь его в комнате.</p>'}</div>
        <div class="du-line">${button('back','Назад')}<span>Для приглашения откройте «Игру с другом» на обоих устройствах.</span></div>`,'friends');
      click('back',()=>{note='';menu()});
      for(const p of profile){
        click('call'+p.id,()=>dial(person+p.id,'invite'));
        click('del'+p.id,()=>{
          panel('Удалить из друзей?',`<p>${p.nick} · ID ${p.id}</p><div class="du-tools">${button('back','Отмена')}${button('remove','Удалить',true)}</div>`,'remove');
          click('back',friendList);click('remove',()=>{
            write(friendKey(),JSON.stringify(friends().filter(v=>v.id!==p.id)));friendList();
          });
        });
      }
    }
    function manual(){
      panel('Прямая связь',`<p>Если код не работает, обменяйтесь данными подключения вручную. На первом телефоне создай комнату, на втором выбери вход.</p>
        ${sides()}<div class="du-line">${button('back','Назад')}${button('make','Создать комнату',true)}${button('enter','Войти')}</div>`,'manual');
      sideClicks();click('back',menu);
      for(const [id,value] of [['make',true],['enter',false]])click(id,()=>{
        if(!window.Direct){notice('Прямое подключение недоступно');return}
        direct=true;mode='manual';host=value;
        window.Direct.open(value,c=>{if(valid()&&direct)attach(c,'direct')},()=>{
          if(!valid()||!direct)return;
          direct=false;menu();
        });
      });
    }
    function offline(p){
      if(!valid()||peer!==p)return;
      clearTimeout(peerTimer);online=false;peer=null;p?.destroy();
      if(mode==='menu'){
        note='Нет связи с сервером. Выбери «Напрямую» или повтори подключение.';
        $('du-note').textContent=note;
        $('du-create').textContent='Повторить подключение';
        status();$('du-create').disabled=false;
        click('create',()=>{note='';menu()});
      }else status();
    }
    async function register(attempt=0){
      if(loading)return;
      loading=true;status();
      try{
        await loadPeer();loading=false;if(!valid()||peer)return;
        const p=peer=new window.Peer(person+uid,{secure:true});
        status();peerTimer=setTimeout(()=>offline(p),13500);
        p.on('open',()=>{
          if(!valid()||peer!==p)return;
          clearTimeout(peerTimer);online=true;status();
          if(temp)write(baseKey+':tab',uid,true);
        });
        p.on('connection',c=>incoming(c,'user',p));
        p.on('error',e=>{
          if(!valid()||peer!==p||playing)return;
          if(e.type==='unavailable-id'&&attempt<3){
            clearTimeout(peerTimer);peer=null;p.destroy();uid=digits(8);temp=true;register(attempt+1);
          }else if(e.type==='peer-unavailable'){
            if(mode==='dial')leave('Игрок или комната не в сети. Проверь код и попробуй снова.');
          }else if(!conn&&!direct)offline(p);
        });
        p.on('disconnected',()=>{
          if(valid()&&p===peer&&!playing&&!conn&&!direct)offline(p);
        });
      }catch{loading=false;if(valid())offline(peer)}
    }
    function create(attempt=0){
      if(!online||beacon||!valid())return;
      code=digits(6);
      panel('Создание комнаты',`<p>Получаем код…</p>${button('back','Отмена')}`,'create');
      click('back',cancelRoom);
      const b=beacon=new window.Peer(room+code,{secure:true});
      function failed(retry){
        if(!valid()||beacon!==b||conn)return;
        clearTimeout(roomTimer);beacon=null;b.destroy();
        if(retry&&attempt<3){create(attempt+1);return}
        note='Комната недоступна. Попробуй подключиться напрямую.';menu();
      }
      roomTimer=setTimeout(()=>failed(false),12000);
      b.on('open',()=>{if(valid()&&beacon===b){clearTimeout(roomTimer);waiting()}});
      b.on('connection',c=>incoming(c,'room',b));
      b.on('error',e=>failed(e.type==='unavailable-id'));
      b.on('disconnected',()=>failed(false));
    }
    function cancelRoom(){
      const b=beacon;beacon=null;clearTimeout(roomTimer);b?.destroy();note='';menu();
    }
    function waiting(){
      panel('Комната',`<div class="du-grid"><div class="du-col">${banner()}${sides()}${button('back','Закрыть комнату')}</div>
        <div class="du-col du-center"><label>Код для входа</label><strong class="du-number" id="du-number">${code}</strong>
        <div class="du-tools">${button('copy','Код')}${button('link','Скопировать ссылку')}</div></div></div>
        <div class="du-note">${note||'Ждём второго игрока. Не закрывай это окно.'}</div>`,'waiting');
      sideClicks();click('back',cancelRoom);click('copy',()=>copy(code));click('link',()=>copy(link()));
    }
    function incoming(c,kind,p){
      const idle=kind==='room'?beacon===p&&mode==='waiting':peer===p&&['menu','friends'].includes(mode);
      if(!valid()||conn||direct||playing||!idle||!c.peer?.startsWith(person)){
        c.on('open',()=>{c.send({tag,op:'busy'});setTimeout(()=>c.close(),300)});return;
      }
      attach(c,kind);
    }
    function dial(target,kind){
      if(!online){notice('Подожди подключения к сети');return}
      try{attach(peer.connect(target,{reliable:true,serialization:'binary'}),kind)}
      catch{leave('Не удалось связаться с игроком. Попробуй «Напрямую».')}
    }
    function send(op,body={}){
      if(conn?.open)conn.send({tag,op,...body});
    }
    function attach(c,kind){
      if(!c){leave('Повтори подключение.');return}
      conn=c;note='';revision=0;ready=false;request='';
      const incoming=kind==='user'||kind==='room';
      if(!direct)host=kind==='room'||kind==='invite';
      const current=()=>valid()&&conn===c;
      const lost=()=>{if(current())leave('Соединение прервано. Проверь сеть или выбери «Напрямую».')};
      function pendingUI(text){
        panel('Подключение',`<p>${text}</p>${button('back','Отмена')}`,'dial');
        click('back',()=>leave(''));
      }
      pendingUI('Соединяем устройства…');
      timeout=setTimeout(()=>{if(current())leave('Нет ответа. Открой «Игру с другом» на обоих устройствах или выбери «Напрямую».')},16500);
      let greeted=false,accepted=false;
      function greet(){
        if(!current()||greeted)return;
        greeted=true;send('hello',{...me(),kind});
      }
      c.on('close',lost);c.on('error',lost);
      c.on('data',msg=>{
        if(!current())return;
        if(playing){
          if(msg?.tag===tag)return;
          if(receive)receive(msg);else if(pending.length<48)pending.push(msg);
          return;
        }
        if(!msg||msg.tag!==tag)return;
        if(msg.op==='busy'||msg.op==='decline'){leave(msg.op==='busy'?'Игрок сейчас занят.':'Игрок отклонил запрос.');return}
        if(msg.op==='hello'&&!other){
          if(!isID(msg.id)||(!direct&&kind!=='join'&&c.peer!==person+msg.id)){lost();return}
          const allowed={room:['join'],user:['friend','invite'],join:['room'],friend:['user'],invite:['user'],direct:['direct']};
          if(!allowed[kind].includes(msg.kind)){lost();return}
          greet();clearTimeout(timeout);
          other={id:msg.id,nick:safe(msg.nick)};
          if(direct){if(host)setup();return}
          if(incoming){
            const add=msg.kind==='friend';
            panel(add?'Заявка в друзья':host?'Запрос на вход':'Приглашение в игру',`
              <p><b>${other.nick}</b> · ID ${other.id}</p>
              <div class="du-tools">${button('deny','Отклонить')}${button('accept','Принять',true)}</div>`,'request');
            click('deny',()=>{send('decline');leave('')});
            click('accept',()=>{
              if(accepted||!current())return;
              accepted=msg.kind;
              if(add){storeFriend();send('added');pendingUI('Добавляем друга…');return}
              if(host)setup();
              else {send('accept');pendingUI('Ожидаем параметры матча…')}
            });
          }else pendingUI(other.nick+' · Ждём подтверждения игрока…');
          return;
        }
        if(!other)return;
        if(msg.op==='added'&&kind==='friend'){storeFriend();send('saved');leave('Друг добавлен. Открой «Друзья», чтобы позвать его.');return}
        if(msg.op==='saved'&&kind==='user'&&accepted==='friend'&&known()){leave('Друг добавлен.');return}
        if(msg.op==='accept'&&kind==='invite'&&mode==='dial'){setup();return}
        if(msg.op==='setup'&&!host&&['dial','room'].includes(mode)&&(direct||kind==='join'||kind==='user'&&accepted==='invite')&&Number.isSafeInteger(msg.rev)&&msg.rev>revision){
          config=rules(msg);revision=msg.rev;ready=false;roomView();return;
        }
        if(mode==='starting'&&host&&msg.rev===revision){
          if(msg.op==='start-ok'){clearTimeout(timeout);launch()}
          if(msg.op==='start-cancel'){clearTimeout(timeout);ready=false;roomView()}
          return;
        }
        if(mode!=='room')return;
        if(msg.op==='ask'){
          if(known()||request==='out'){storeFriend();send('yes')}
          else request='in';
          roomView();
        }else if(msg.op==='yes'&&request==='out'){storeFriend();roomView()}
        else if(msg.op==='no'&&request==='out'){request='';roomView()}
        else if(msg.op==='ready'&&host&&msg.rev===revision){ready=msg.yes===true;roomView()}
        else if(msg.op==='go'&&!host&&msg.rev===revision){
          send(ready?'start-ok':'start-cancel',{rev:revision});
          if(ready)launch();
        }
      });
      if(c.open)setTimeout(greet,0);else c.on('open',greet);
    }
    function setup(){
      revision++;ready=false;
      send('setup',{...config,rev:revision});roomView();
    }
    function side(local){
      return (local===host||!config.against)?config.team:1-config.team;
    }
    function roomView(){
      const squad=config.mode===2?['Защита','Атака']:['Альфа','Омега'];
      const line=(u,local)=>`<div class="du-player"><strong>${u.nick}${local?' · ты':''}</strong>
        <span style="color:${hues[side(local)]}">${squad[side(local)]}</span></div>`;
      const friend=known()?'Уже в друзьях':request==='out'?'Заявка отправлена':request==='in'?
        button('yes','Принять дружбу')+button('no','Отклонить'):button('ask','В друзья');
      panel('В комнате · 2/2',`<div class="du-grid"><div class="du-col">${banner()}
        ${host?sides():'<b>'+(config.against?'Друг против друга':'В одной команде')+'</b>'}
        ${button('go',host?'Начать матч':ready?'Отменить готовность':'Готов',!ready||host)}
        </div><div class="du-col">${line(me(),true)}${line(other,false)}
        <div class="du-tools">${friend}</div></div></div>
        <div class="du-note">${host?(ready?'Друг готов. Можно начинать!':'Ждём готовности второго игрока.'):(ready?'Ждём запуска матча хозяином.':'Подтверди готовность к матчу.')}</div>`,'room');
      if(host){sideClicks();$('du-go').disabled=!ready}
      click('ask',()=>{request='out';send('ask');roomView()});
      click('yes',()=>{storeFriend();send('yes');roomView()});
      click('no',()=>{request='';send('no');roomView()});
      click('go',()=>{
        if(mode!=='room'||playing||!conn?.open)return;
        if(host){
          if(!ready)return;
          panel('Начало матча','<p>Синхронизация с игроком…</p>','starting');
          timeout=setTimeout(()=>{if(valid()&&!playing&&mode==='starting')leave('Игрок не ответил.')},10000);
          send('go',{rev:revision});
        }else{ready=!ready;send('ready',{rev:revision,yes:ready});roomView()}
      });
    }
    function launch(){
      if(playing||!valid()||!conn?.open)return;
      playing=true;clearTimeout(timeout);closePanel();
      const {map,mode,allyLevel,enemyLevel}=config;
      const api={
        host,nick:other.nick,team:side(true),otherSide:side(false),map,mode,allyLevel,enemyLevel,
        send:obj=>{if(conn?.open)conn.send(obj)},
        buffered:()=>conn?.dataChannel?.bufferedAmount||0,
        onData:fn=>{receive=fn;const frames=pending;pending=[];frames.forEach(fn)},
        onClose:fn=>{disconnected=fn},close:stop
      };
      try{window.startDuo(api)}catch(err){stop();notice('Ошибка запуска матча');console.error(err)}
    }
    menu();
  }
  window.Party={open};
  function invitation(){
    const code=new URLSearchParams(location.hash.slice(1)).get('join');
    if(!isCode(code)||active||!$('battle').hidden)return;
    if(!$('shade').hidden)return;
    try{history.replaceState(null,'',location.pathname+location.search)}catch{}
    open(code);
  }
  window.addEventListener('hashchange',invitation);
  window.addEventListener('pagehide',()=>active?.stop());
  setTimeout(invitation,0);
})();
