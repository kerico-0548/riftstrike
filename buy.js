(() => {
 'use strict';
 const order=['smg','shotgun','rifle','dmr','lmg','sniper','pistol','heavy'];
 window.openBuy=(g,commit,leave)=>{
    const m=g.me,round=g.tdm?(m.deaths?'Возрождение':'Старт матча'):'Раунд '+g.round;
    const role=g.ops?(m.team?'Атака · '+g.ops.target:'Защита · '+(m.role==='M'?'центр':m.role)):teams[g.side];
    modal('Закупка',`<div class="buyTitle"><span>${round} &nbsp; / &nbsp; ${maps[data.map]} &nbsp; / &nbsp; ${role}</span><b id="cash"></b></div>
      <div class="buyGrid">${order.map(k=>{
        const w=Weapons[k],o=current(k);
        return `<button data-buy="${k}" style="${tone(o)}">
          <div class="buyTop"><b>${w.name}</b><span>${classLabels[k]}</span></div>
          <div class="sample">${thumb(o)}</div>
          <div class="buyBottom"><span>${ico('bullet')}${w.max}</span><b></b></div>
          ${k===data.primary?'<span class="favStar" title="Избранное">★</span>':''}</button>`
      }).join('')}</div>
      <div class="buyFoot"><button class="ghost" id="backToLobby">В лобби</button><button class="ghost" id="buyUndo">Сбросить</button>
      <span id="buyKit"></span><button id="deploy" class="primary">${ico('play')}В бой</button></div>`,true,false);
    $('panel').classList.add('buyPanel');
    const cards=$('panel').querySelectorAll('[data-buy]');
    function update(){
       $('cash').textContent=fmt(g.cash)+' кр.';
       for(const btn of cards){
          const k=btn.dataset.buy,w=Weapons[k],on=m[w.slot]===k;
          const free=g.kept[w.slot]===k||!w.price;
          btn.disabled=!g.canBuy(k);
          btn.classList.toggle('selected',on);
          btn.querySelector('.buyBottom b').textContent=on?'✓ Взято':free?(w.price?'Сохранено':'Бесплатно'):fmt(w.price)+' кр.';
       }
       $('buyKit').textContent=[m.primary,m.secondary,'knife'].filter(Boolean).map(nameOf).join('  /  ');
       $('buyUndo').disabled=m.primary===g.kept.primary&&m.secondary===g.kept.secondary;
    }
    cards.forEach(btn=>btn.onclick=()=>{
       const k=btn.dataset.buy,slot=Weapons[k].slot;
       const key=m[slot]===k?(slot==='primary'?'none':'pistol'):k;
       if(g.buy(key)){Sfx.play('buy');update()}
    });
    $('buyUndo').onclick=()=>{g.buy(g.kept.primary||'none');g.buy(g.kept.secondary);Sfx.play('click');update()};
    $('backToLobby').onclick=()=>{
      modal('Покинуть матч?',`<p>Награда начисляется только за завершённый матч.</p><div class="row"><button id="quitBuy" class="ghost">В лобби</button><button id="stayBuy" class="primary">К закупке</button></div>`,false,false);
      $('quitBuy').onclick=leave;$('stayBuy').onclick=()=>openBuy(g,commit,leave);
    };
    $('deploy').onclick=()=>{if(g.commitBuy()){closePanel();commit()}};
    update();
 };
})();
