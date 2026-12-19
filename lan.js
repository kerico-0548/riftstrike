// Only temarush-lan.py injects this marker. A public build never scans the LAN.
(() => {
  'use strict';
  const supported = () => location.protocol === 'http:' && !!window.WebSocket &&
    !!document.querySelector('meta[name="temarush-lan"][content="1"]');
  const errors = {
    missing: 'Комната не найдена. Проверь код и адрес игры на обоих телефонах.',
    busy: 'Код занят. Создай комнату ещё раз.',
    full: 'В комнате уже два игрока.',
    expired: 'Время ожидания истекло. Создай новую комнату.',
    disconnected: 'Нет связи с компьютером. Проверь Wi-Fi и окно локального сервера.'
  };
  function open({host,code,onReady,onLink,onFail}) {
    let ws, timeout, pulse, stopped=false;
    const listeners = new Map();
    const emit = (event,value) => listeners.get(event)?.forEach(fn=>fn(value));
    const c = {
      relay:true,
      open:false,
      get dataChannel(){return ws},
      on(event,fn){
        if(!listeners.has(event))listeners.set(event,new Set());
        listeners.get(event).add(fn);
        return c;
      },
      send(obj){
        if(!c.open||stopped)return;
        try {
          if(ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>262144)throw Error('LAN');
          ws.send(JSON.stringify(obj));
        } catch {stop('disconnected')}
      },
      close(){stop()}
    };
    function stop(why){
      if(stopped)return;
      stopped=true;
      clearTimeout(timeout);
      clearInterval(pulse);
      const linked=c.open;
      c.open=false;
      try{ws?.close()}catch{}
      if(linked)emit('close');
      else if(why)onFail(errors[why]||errors.disconnected);
      listeners.clear();
    }
    function connect(){
      if(stopped)return;
      if(!supported())return stop('disconnected');
      try{ws=new WebSocket('ws://'+location.host+'/tr-room')}
      catch{return stop('disconnected')}
      timeout=setTimeout(()=>stop('disconnected'),10000);
      ws.onerror=ws.onclose=()=>stop('disconnected');
      ws.onopen=()=>{
        if(stopped)return;
        ws.send(JSON.stringify({code:String(code),host:!!host}));
        pulse=setInterval(()=>{
          if(ws.readyState===WebSocket.OPEN)ws.send('~');
          else stop('disconnected');
        },10000);
      };
      ws.onmessage=({data})=>{
        if(stopped)return;
        if(!c.open){
          clearTimeout(timeout);
          if(data==='created'&&host){onReady();return}
          if(data!=='linked')return stop(Object.hasOwn(errors,data)?data:'disconnected');
          c.open=true;
          onLink(c);
          if(c.open)emit('open');
          return;
        }
        let payload;
        try{payload=JSON.parse(data)}catch{return stop('disconnected')}
        emit('data',payload);
      };
    }
    queueMicrotask(connect);
    return {close:c.close};
  }
  window.LanRoom={supported,open};
})();
