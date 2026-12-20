(() => {
 'use strict';
 const order=['smg','shotgun','vector','carbine','rifle','dmr','lmg','scout','sniper','pistol','heavy'];
 const compact={smg:'ПП',vector:'ПП',dmr:'Марксман.',scout:'Лёгкая СВ',sniper:'Снайпер.',heavy:'Тяжёлый'};
 window.openBuy=(g,commit,leave)=>{
    const m=g.me,round=g.tdm&&!g.ready?'Возрождение':'Раунд '+g.round+' · до 8';
    const grenades=g.buyNade&&g.nadePrices&&m.nades&&g.kept.nades?UtilityHUD.all:[];
    const refundable=k=>m.nades[k]>0&&!g.kept.nades[k];
    const role=g.ops?(m.team?'Атака · '+g.ops.target:'Защита · '+(m.role==='M'?'центр':m.role)):teams[g.side];
    modal('Закупка',`<div class="buyTitle"><span>${round} &nbsp; / &nbsp; ${maps[data.map]} &nbsp; / &nbsp; ${role}</span><b id="cash"></b></div>
      <div class="buyGrid">${order.map(k=>{
        const w=Weapons[k],o=current(k);
        return `<button type="button" data-buy="${k}" data-slot="${w.slot}" title="${w.name} · ${classLabels[k]} · ${w.max} патр." style="${tone(o)}">
          <div class="buyTop"><b>${w.name}</b><span>${compact[k]||classLabels[k]}</span></div>
          <div class="sample">${thumb(o)}</div>
          <div class="buyBottom"><span>${ico('bullet')}${w.max}</span><b></b></div>
          ${k===data.primary?'<span class="favStar" title="Избранное">★</span>':''}</button>`
      }).join('')}</div>
      ${grenades.length?`<div class="buyUtility" role="group" aria-label="Гранаты">${grenades.map(item=>
        `<button data-grenade="${item.kind}" type="button">${UtilityHUD.icon(item)}<span>${item.label}</span><b></b></button>`
      ).join('')}</div>`:''}
      <div class="buyFoot"><button class="ghost" id="backToLobby">В лобби</button><button class="ghost" id="buyUndo">Сбросить</button>
      <span id="buyKit"></span><button id="deploy" class="primary">${ico('play')}В бой</button></div>`,true,false);
    $('panel').classList.add('buyPanel');
    const cards=$('panel').querySelectorAll('[data-buy]');
    const equipment=$('panel').querySelectorAll('[data-grenade]');
    function update(){
       $('cash').textContent=fmt(g.cash)+' кр.';
       for(const btn of cards){
          const k=btn.dataset.buy,w=Weapons[k],on=m[w.slot]===k;
          const free=g.kept[w.slot]===k||!w.price;
          btn.disabled=!g.canBuy(k);
          btn.classList.toggle('selected',on);
          btn.setAttribute('aria-pressed',String(on));
          btn.querySelector('.buyBottom b').textContent=on?'✓ Взято':free?(w.price?'Сохранено':'Бесплатно'):fmt(w.price)+' кр.';
       }
       $('buyKit').textContent=[m.primary,m.secondary,'knife'].filter(Boolean).map(nameOf).join('  /  ');
       for(const btn of equipment){
          const k=btn.dataset.grenade,owned=!!m.nades[k],kept=!!g.kept.nades[k],price=g.nadePrices[k];
          btn.disabled=kept||(!owned&&price>g.cash);
          btn.setAttribute('aria-pressed',String(owned));
          btn.classList.toggle('selected',owned);
          btn.querySelector('b').textContent=kept?'Сохранено':owned?'✓ Взято':fmt(price)+' кр.';
          btn.title=kept?'Сохранено с прошлого раунда':owned?'Вернуть за '+fmt(price)+' кр.':'Купить за '+fmt(price)+' кр.';
       }
       $('buyUndo').disabled=m.primary===g.kept.primary&&m.secondary===g.kept.secondary&&!grenades.some(item=>refundable(item.kind));
    }
    cards.forEach(btn=>btn.onclick=()=>{
       const k=btn.dataset.buy,slot=Weapons[k].slot;
       const key=m[slot]===k?(slot==='primary'?'none':'pistol'):k;
       if(g.buy(key)){Sfx.play('buy');update()}
    });
    equipment.forEach(btn=>btn.onclick=()=>{
       const k=btn.dataset.grenade,refund=refundable(k);
       if(g.buyNade(k)){Sfx.play(refund?'click':'buy');update()}
    });
    $('buyUndo').onclick=()=>{
       for(const item of grenades)if(refundable(item.kind))g.buyNade(item.kind);
       g.buy(g.kept.primary||'none');g.buy(g.kept.secondary);Sfx.play('click');update();
    };
    $('backToLobby').onclick=()=>{
      modal('Покинуть матч?',`<p>Награда начисляется только за завершённый матч.</p><div class="row"><button id="quitBuy" class="ghost">В лобби</button><button id="stayBuy" class="primary">К закупке</button></div>`,false,false);
      $('quitBuy').onclick=leave;$('stayBuy').onclick=()=>openBuy(g,commit,leave);
    };
    $('deploy').onclick=()=>{if(g.commitBuy()){closePanel();commit()}};
    update();
 };
})();
