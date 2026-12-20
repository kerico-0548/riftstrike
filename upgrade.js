// The wheel uses 10,000 equally sized outcomes. The dial, labels and roll
// all use the same integer threshold, including the displayed rounding.
(() => {
  const eligible=o=>o && o.price>0 && o.id!=='rifle1';
  const steps=10000;
  const threshold=(src,dst)=>Math.round(.9*steps*src.price/dst.price);
  const percent=n=>String(n/100).replace('.',',')+'%';
  const title=o=>nameOf(o.type)+' · '+o.name;
  const worth=o=>'<span class="up-cost">'+coin+' '+fmt(o.price)+'</span>';
  const ascending=(a,b)=>a.price-b.price;
  const inventory=()=>catalog.filter(o=>eligible(o)&&data.owned.includes(o.id)).sort(ascending);
  const available=src=>{
    const owned=new Set(data.owned);
    return catalog.filter(o=>o.price>src.price&&!owned.has(o.id)).sort(ascending);
  };
  // Cover distinct price ranges, even when the remaining market is small.
  function recommend(src,list){
    if(list.length<=4)return list;
    const lo=threshold(src,list[list.length-1]),hi=threshold(src,list[0]);
    const used=new Set();
    return [.98,.66,.37,.09].map(scale=>{
      const desired=lo+(hi-lo)*scale;
      let choice,best=Infinity;
      for(const o of list){
        if(used.has(o.id))continue;
        const distance=Math.abs(threshold(src,o)-desired);
        if(distance<best){best=distance;choice=o}
      }
      used.add(choice.id);
      return choice;
    }).sort(ascending);
  }

  window.showUpgrade=function(id) {
    const sources=inventory();
    let src=sources.find(o=>o.id===id)||sources[0];
    let targets=src?available(src):[], picks=recommend(src,targets),dst=picks[0];
    let spinning=false,finishTimer=0,summary='',closed=false,observer;

    function dismiss(){
      closed=true;
      observer?.disconnect();
      clearTimeout(finishTimer);
      if(spinning)notice(summary);
    }
    function screen(heading,body){
      observer?.disconnect();
      modal(heading,body,true,true,dismiss);
      $('panel').classList.add('up-panel');
    }
    function empty(){
      const all=catalog.every(o=>!o.price||data.owned.includes(o.id));
      const reason=all?'У тебя уже есть все скины из коллекции.':
        'Для апгрейда нужен скин с рынка или из кейса. Стартовые скины останутся у тебя.';
      screen('Апгрейд',`<div class="up-empty">
        <div>${ico('rank')}</div>
        <strong>${all?'Коллекция собрана':'Нет подходящих скинов'}</strong>
        <p>${reason}</p>
        <div class="up-actions">
        ${!all&&typeof window.showCases==='function'?'<button class="ghost" id="upCases">Кейсы</button>':''}
        <button id="upMarket" class="primary">${all?'В инвентарь':'На рынок'}</button>
        </div></div>`);
      $('upMarket').onclick=()=>{closePanel();changeTab(all?'inventory':'market')};
      if($('upCases'))$('upCases').onclick=()=>{closePanel();window.showCases()};
    }
    function selectItem(isSource){
      if(spinning||closed)return;
      const list=isSource?sources:targets, chosen=isSource?src:dst;
      const filters=types.filter(t=>list.some(o=>o.type===t));
      screen((isSource?'Твой скин':'Цели с рынка')+' <small id="upCount"></small>',`
        <div class="up-filter">
          <button class="ghost" id="upBack">Назад</button>
          <input id="upFind" type="search" placeholder="Поиск скина" autocomplete="off" aria-label="Поиск скина">
          <select id="upType" aria-label="Тип предмета">
            <option value="">Все типы</option>
            ${filters.map(t=>'<option value="'+t+'">'+nameOf(t)+'</option>').join('')}
          </select>
          ${isSource?'':'<select id="upOdds" aria-label="Шанс улучшения"><option value="">Все шансы</option><option value="high">От 60%</option><option value="mid">30–59,99%</option><option value="low">До 30%</option></select>'}
          <select id="upOrder" aria-label="Сортировка по цене">
            <option value="asc">Дешевле</option>
            <option value="desc">Дороже</option>
          </select>
        </div>
        <div id="upList" class="up-list"></div>`);
      const grid=$('upList');
      const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,'');
      const odds={high:n=>n>=6000,mid:n=>n>=3000&&n<6000,low:n=>n<3000};
      function populate(){
        observer?.disconnect();
        const type=$('upType').value,match=odds[$('upOdds')?.value],query=normalize($('upFind').value);
        const rows=list.filter(o=>(!type||o.type===type)&&(!match||match(threshold(src,o)))&&
          (!query||normalize((o.collection||'')+title(o)).includes(query)));
        if($('upOrder').value==='desc')rows.reverse();
        $('upCount').textContent=rows.length===list.length?String(list.length):rows.length+' из '+list.length;
        // All matches have a fixed-size button immediately. Defer only the detailed SVGs.
        grid.innerHTML=rows.map(o=>`
            <button data-upgrade="${o.id}" class="up-item ${o===chosen?'picked':''}${finishClass(o)}" style="${tone(o)}">
              <span>${nameOf(o.type)}${o.collection?' · '+o.collection:''}</span>
              <div class="sample"></div>
              <strong>${o.name}</strong>
              <span class="up-meta">${worth(o)}${isSource?
                (data.eq[o.type]===o.id?'<small>Надето</small>':''):
                '<small>'+percent(threshold(src,o))+'</small>'}</span>
            </button>`).join('');
        grid.scrollTop=0;
        if(!rows.length){
          grid.innerHTML='<div class="up-none">Нет совпадений <button class="ghost" id="upReset">Сбросить фильтры</button></div>';
          $('upReset').onclick=()=>{
            $('upFind').value=$('upType').value='';
            if($('upOdds'))$('upOdds').value='';
            populate();
          };
          return;
        }
        const render=el=>{el.querySelector('.sample').innerHTML=thumb(byID[el.dataset.upgrade])};
        if(!window.IntersectionObserver){Array.from(grid.children).forEach(render);return}
        observer=new IntersectionObserver(entries=>{
          for(const {target:el,isIntersecting} of entries){
            if(!el.isConnected)continue;
            if(isIntersecting)render(el);
            else el.querySelector('.sample').replaceChildren();
          }
        },{root:grid,rootMargin:'210px 0px'});
        for(const el of grid.children)observer.observe(el);
      }
      grid.onclick=e=>{
        const el=e.target.closest('[data-upgrade]');if(!el)return;
        const item=list.find(o=>o.id===el.dataset.upgrade);if(!item)return;
        if(isSource){
          src=item; targets=available(src);picks=recommend(src,targets);
          if(!targets.includes(dst))dst=picks[0];
        }else dst=item;
        display();
      };
      $('upBack').onclick=display;
      $('upType').onchange=$('upOrder').onchange=populate;
      $('upFind').oninput=populate;
      if($('upOdds'))$('upOdds').onchange=populate;
      populate();
    }
    function card(o,source){
      if(!o)return '<div class="up-unavailable">Нет более дорогих скинов. Выбери другой исходный скин.</div>';
      return `<button id="${source?'upSrc':'upDst'}" class="up-card${finishClass(o)}" style="${tone(o)}"
        aria-label="Сменить ${source?'исходный':'желаемый'} скин, ${title(o)}">
        <span class="up-label">${source?'Твой скин':'Цель с рынка'}${ico('swap')}</span>
        <div class="sample">${thumb(o)}</div>
        <strong>${title(o)}</strong>${worth(o)}</button>`;
    }
    function display(){
      if(!src){empty();return}
      const chance=dst?threshold(src,dst):0;
      screen('Апгрейд',`
        <div class="up-stage">
          ${card(src,true)}
          <div class="up-dial" style="--pct:${chance/100}%">
            <div class="up-needle" aria-hidden="true"></div>
            <div id="upCenter"><small>Шанс</small><b>${dst?percent(chance):'—'}</b></div>
          </div>${card(dst,false)}
        </div>
        ${dst?`<div class="up-picks" id="upPicks">
          ${picks.map(o=>`<button data-quick="${o.id}" aria-pressed="${dst===o}" style="${tone(o)}" aria-label="${title(o)} · ${fmt(o.price)} · ${percent(threshold(src,o))}">
            <div class="sample">${thumb(o)}</div><span>${o.name}</span>${worth(o)}<b>${percent(threshold(src,o))}</b>
          </button>`).join('')}
          <button id="upAll">Все цели <b>${targets.length}</b></button></div>`:''}
        <div class="up-footer">
          <div id="upStatus" role="status" aria-live="polite"></div>
          <div class="up-actions" id="upActions"></div>
        </div>`);
      $('upSrc').onclick=()=>selectItem(true);
      if(!dst){
        $('upStatus').textContent='Для обмена нужен скин дороже твоего, которого ещё нет в инвентаре.';
        $('upActions').innerHTML='<button class="ghost" id="upOther">Выбрать другой</button>';
        $('upOther').onclick=()=>selectItem(true);
        return;
      }
      $('upDst').onclick=$('upAll').onclick=()=>selectItem(false);
      $('upPicks').querySelectorAll('[data-quick]').forEach(btn=>btn.onclick=()=>{
        if(spinning||closed)return;
        dst=byID[btn.dataset.quick];display();
      });
      $('upStatus').innerHTML='При успехе скины обменяются.<br><b>При неудаче ты потеряешь свой скин.</b>';
      $('upActions').innerHTML='<button id="upGo" class="primary">Улучшить</button>';
      $('upGo').onclick=()=>{
        $('upStatus').innerHTML='Отдать «'+src.name+'» за шанс '+percent(chance)+'?<br><b>При неудаче скин исчезнет.</b>';
        $('upActions').innerHTML='<button id="upCommit" class="primary">Подтвердить</button><button id="upCancel" class="ghost">Отмена</button>';
        $('upCancel').onclick=display;
        $('upCommit').onclick=()=>attempt(chance);
      };
    }
    function attempt(chance){
      if(spinning||closed)return;
      if(!inventory().includes(src)||!available(src).includes(dst)){
        window.showUpgrade();return;
      }
      spinning=true;Sfx.play('upgrade');
      const roll=Math.floor(Math.random()*steps), won=roll<chance;
      summary=won?'Получен скин '+title(dst):'Потерян скин '+title(src);
      // Resolve and persist before starting the animation. Closing the dialog
      // or leaving the page cannot cancel a completed exchange.
      data.owned=data.owned.filter(v=>v!==src.id);
      if(data.eq[src.type]===src.id)data.eq[src.type]=src.type+'0';
      if(won)data.owned.push(dst.id);
      save();refresh();
      if(tab!=='lobby')listShop(true);
      for(const node of [$('upSrc'),$('upDst')])node.disabled=true;
      $('upPicks').querySelectorAll('button').forEach(btn=>btn.disabled=true);
      $('upStatus').textContent='Светлый сектор означает успех. Результат сохранится, даже если закрыть окно.';
      $('upActions').innerHTML='<button class="ghost" disabled>Апгрейд…</button>';
      const needle=$('panel').querySelector('.up-needle');
      const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:2450;
      needle.style.transition='transform '+duration+'ms cubic-bezier(.15,.55,.09,1)';
      needle.style.transform='rotate('+(1080+(roll+.5)*360/steps)+'deg)';
      finishTimer=setTimeout(()=>{
        if(closed||!needle.isConnected)return;
        spinning=false;
        Sfx.play(won?'buy':'loss');
        $('panel').classList.add(won?'up-success':'up-loss');
        $('upCenter').innerHTML='<b>'+(won?'Успех':'Неудача')+'</b>';
        $('upStatus').textContent=summary;
        $('upActions').innerHTML='<button class="ghost" id="upAgain">К выбору</button>'+
          (won?'<button class="primary" id="upWear">Надеть</button>':'<button class="primary" id="upDone">Готово</button>');
        $('upAgain').onclick=()=>window.showUpgrade();
        if(!won){$('upDone').onclick=closePanel;return}
        $('upWear').onclick=()=>{
          equip(dst);save();refresh();closePanel();
          if(tab!=='lobby')listShop(true);
          notice('Надето · '+title(dst));
        };
      },duration+30);
    }
    display();
  };
})();
