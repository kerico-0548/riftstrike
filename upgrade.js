// The wheel uses 1,000 equally sized outcomes. The dial, labels and roll
// all use the same integer threshold, including the displayed rounding.
(() => {
  const eligible=o=>o && o.price>0 && o.id!=='rifle1';
  const threshold=(src,dst)=>Math.round(900*src.price/dst.price);
  const percent=n=>(n/10).toFixed(1).replace('.',',')+'%';
  const title=o=>nameOf(o.type)+' · '+o.name;
  const worth=o=>'<span class="up-cost">'+coin+' '+fmt(o.price)+'</span>';
  const ascending=(a,b)=>a.price-b.price;
  const inventory=()=>catalog.filter(o=>eligible(o)&&data.owned.includes(o.id)).sort(ascending);
  const available=src=>catalog.filter(o=>o.price>src.price&&!data.owned.includes(o.id)).sort(ascending);

  window.showUpgrade=function(id) {
    const sources=inventory();
    let src=sources.find(o=>o.id===id)||sources[0];
    let targets=src?available(src):[], dst=targets[0];
    let spinning=false,finishTimer=0,summary='',closed=false;

    function dismiss(){
      closed=true;
      clearTimeout(finishTimer);
      if(spinning)notice(summary);
    }
    function screen(heading,body){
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
      screen(isSource?'Твой скин':'Новый скин',`
        <div class="up-filter">
          <button class="ghost" id="upBack">Назад</button>
          <select id="upType" aria-label="Тип предмета">
            <option value="">Все типы</option>
            ${filters.map(t=>'<option value="'+t+'">'+nameOf(t)+'</option>').join('')}
          </select>
          <select id="upOrder" aria-label="Сортировка по цене">
            <option value="asc">Сначала дешевле</option>
            <option value="desc">Сначала дороже</option>
          </select>
        </div>
        <div id="upList" class="up-list"></div>`);
      const grid=$('upList');
      function populate(){
        const type=$('upType').value;
        const rows=list.filter(o=>!type||o.type===type);
        if($('upOrder').value==='desc')rows.reverse();
        grid.replaceChildren();
        let start=0;
        function more(){
          const batch=rows.slice(start,start+20);start+=batch.length;
          grid.insertAdjacentHTML('beforeend',batch.map(o=>`
            <button data-upgrade="${o.id}" class="up-item ${o===chosen?'picked':''}" style="${tone(o)}">
              <span>${nameOf(o.type)}</span>
              <div class="sample">${thumb(o)}</div>
              <strong>${o.name}</strong>
              <span class="up-meta">${worth(o)}${isSource?
                (data.eq[o.type]===o.id?'<small>Надето</small>':''):
                '<small>'+percent(threshold(src,o))+'</small>'}</span>
            </button>`).join(''));
        }
        more();
        while(start<rows.length && grid.scrollHeight<=grid.clientHeight)more();
        grid.scrollTop=0;
        grid.onscroll=()=>{
          if(start<rows.length&&grid.scrollTop+grid.clientHeight>=grid.scrollHeight-200)more();
        };
      }
      grid.onclick=e=>{
        const el=e.target.closest('[data-upgrade]');if(!el)return;
        const item=list.find(o=>o.id===el.dataset.upgrade);if(!item)return;
        if(isSource){
          src=item; targets=available(src);
          if(!targets.includes(dst))dst=targets[0];
        }else dst=item;
        display();
      };
      $('upBack').onclick=display;
      $('upType').onchange=$('upOrder').onchange=populate;
      populate();
    }
    function card(o,source){
      if(!o)return '<div class="up-unavailable">Нет более дорогих скинов. Выбери другой исходный скин.</div>';
      return `<button id="${source?'upSrc':'upDst'}" class="up-card" style="${tone(o)}"
        aria-label="Сменить ${source?'исходный':'желаемый'} скин, ${title(o)}">
        <span class="up-label">${source?'Твой скин':'Новый скин'}${ico('swap')}</span>
        <div class="sample">${thumb(o)}</div>
        <strong>${title(o)}</strong>${worth(o)}</button>`;
    }
    function display(){
      if(!src){empty();return}
      const chance=dst?threshold(src,dst):0;
      screen('Апгрейд',`
        <div class="up-stage">
          ${card(src,true)}
          <div class="up-dial" style="--pct:${chance/10}%">
            <div class="up-needle" aria-hidden="true"></div>
            <div id="upCenter"><small>Шанс</small><b>${dst?percent(chance):'—'}</b></div>
          </div>${card(dst,false)}
        </div>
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
      $('upDst').onclick=()=>selectItem(false);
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
      const roll=Math.floor(Math.random()*1000), won=roll<chance;
      summary=won?'Получен скин '+title(dst):'Потерян скин '+title(src);
      // Resolve and persist before starting the animation. Closing the dialog
      // or leaving the page cannot cancel a completed exchange.
      data.owned=data.owned.filter(v=>v!==src.id);
      if(data.eq[src.type]===src.id)data.eq[src.type]=src.type+'0';
      if(won)data.owned.push(dst.id);
      save();refresh();
      if(tab!=='lobby')listShop(true);
      for(const node of [$('upSrc'),$('upDst')])node.disabled=true;
      $('upStatus').textContent='Светлый сектор означает успех. Результат сохранится, даже если закрыть окно.';
      $('upActions').innerHTML='<button class="ghost" disabled>Апгрейд…</button>';
      const needle=$('panel').querySelector('.up-needle');
      const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:2450;
      needle.style.transition='transform '+duration+'ms cubic-bezier(.15,.55,.09,1)';
      needle.style.transform='rotate('+(1080+(roll+.5)*.36)+'deg)';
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
