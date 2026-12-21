(() => {
 'use strict';
 // The same layout is used for pre-round purchases and the live base shop.
 const racks=[
   ['Пистолеты','sidearm',['pistol','heavy','burst']],
   ['Ближний бой','near',['smg','shotgun','vector']],
   ['Штурм','assault',['carbine','rifle','lmg']],
   ['Дальний бой','scope',['dmr','scout','sniper']]
 ];
 const glyphs={
   sidearm:'M2 5h20l-1 5h-8l-1 4H9l-2 6H2l3-10H2zM5 8h13M10 10l-1 4',
   near:'M3 19l7-7-7-7M13 19l7-7-7-7',
   assault:'M2 18l10-7 10 7v-5L12 6 2 13z',
   scope:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 1v7m0 8v7M1 12h7m8 0h7',
   grenade:'M10 8V5h6l6 7M7 3h7v3H7zM7 9h9l3 5v4l-3 4H7l-3-4v-4zM5 15h13M11.5 9v13',
   armor:'M12 2l9 3v6q0 7-9 11Q3 18 3 11V5zM12 6v11',
   timer:'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 6V2M9 2h6M18 8l2-2M12 14l3-4',
   undo:'M9 4L3 10l6 6M3 10h10q7 0 7 6v3',
   exit:'M10 4H4v16h6M8 12h13m-5-5 5 5-5 5',
   wallet:'M20 7V4H6a3 3 0 0 0 0 6h15v11H6a3 3 0 0 1-3-3V7M21 13h-6v5h6',
   tick:'M4 13l5 5L20 6',
   lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2'
 };
 const svg=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[k]}"/></svg>`;
 const plate=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}"/>`;
 function equipmentArt(k){
   const heavy=k==='heavy',trim=heavy?'#91e0ff':'#8fc5e1';
   const kit=`<path fill="#071624" d="M24 24h21V10h36v14h20l7 7v55l-7 7H24l-7-7V31z"/>
   ${plate(49,14,28,12,'#95aab2')}${plate(54,18,18,8,'#202e39')}${plate(22,28,81,60,'#566471')}${plate(25,31,75,53,'#202f39')}
   ${plate(29,34,32,28,'#0e161e')}${plate(33,38,24,13,'#93efd6')}${plate(31,53,28,6,'#4e6370')}
   <path d="M35 44h5l2-3 4 7 3-5 6 1" stroke="#146856" stroke-width="2" fill="none"/>
   <path d="M36 64C13 97 76 74 61 46S15 60 49 67" stroke="#ef8442" stroke-width="3" fill="none"/>
   <path d="M75 41l1 7 8 9 10 19M90 41l-1 7-8 9-10 19" fill="none" stroke="#d2e0eb" stroke-width="5"/>
   <path d="M87 61l7 16M78 61l-7 16" stroke="#ee7442" stroke-linecap="round" stroke-width="7"/>
   <circle cx="82.5" cy="55" r="3" fill="#081b2a"/>${[31,82].map(x=>plate(x,23,11,8,'#b1c6ca')+plate(x,84,11,7,'#a4b9bf')).join('')}`;
   const vest=`<path d="M21 45L33 32V9L48 5Q62 28 76 5L91 9V32L103 45V85L90 96H34L21 85Z" fill="#101d2a" stroke="#0a1520" stroke-width="4"/>
   <path d="M36 11L46 8Q62 30 78 8L88 11L86 39L99 48V82L88 92H36L25 82V48L38 39Z" fill="${heavy?'#455b6a':'#647888'}"/>
   <path fill="#172b3b" d="M36 13L44 11L52 32L45 40L38 35ZM88 13L80 11L72 32L79 40L86 35Z"/>
   <path d="M41 32L50 22H74L83 32L87 77L75 86H48L37 77Z" fill="#304653" stroke="#7f97a1" stroke-width="2"/>
   <path d="M43 32L51 25H73L81 32L83 53H41Z" fill="#1d3446"/>
   <path fill="${trim}" d="M53 33L62 30L71 33V40Q71 46 62 50Q53 46 53 40Z"/>
   <path d="M56 36L62 34L68 36V40Q68 43 62 46Q56 43 56 40Z" fill="#1d455e"/>
   ${[54,62,70,78].map(y=>plate(27,y,70,4,'#102233')).join('')}
   ${[36,77].map(x=>plate(x,18,11,5,'#adc6ce')).join('')}
   ${heavy?`<path d="M16 46L20 19L33 10L32 32L25 46ZM108 46L104 19L91 10L92 32L99 46Z" fill="#435a73" stroke="#0e1e2d" stroke-width="3"/>
   ${[33,53,73].map(x=>plate(x,54,18,35,'#0f2230')+plate(x+2,57,14,28,'#526c83')+plate(x+1,60,16,10,'#2d4456')+plate(x+7,62,4,8,trim)).join('')}`:''}`;
   return `<svg viewBox="0 0 124 102" aria-hidden="true">${k==='kit'?kit:vest}</svg>`;
 }
 const cost=n=>fmt(n)+' кр.';
 const column=(name,icon,items)=>`<div class="buyRack" role="group" aria-label="${name}" style="--rows:${items.length}">
   <div class="buyClass">${svg(icon)}${name}</div>${items.join('')}</div>`;
 const card=(attr,name,art,stat='',info='')=>`<button type="button" class="buyItem" ${attr}>
   <span class="buyTop"><b>${name}</b>${stat?'<span>'+stat+'</span>':''}</span>
   <span class="sample">${art}</span><span class="buyBottom"></span>
   ${info}</button>`;
 function weapon(key){
   const w=Weapons[key],o=current(key);
   const attrs=`data-buy="${key}" data-slot="${w.slot}" style="${tone(o)}"`;
   return card(attrs,w.name,thumb(o),ico('bullet')+w.max,
     key===data.primary?'<span class="favStar" aria-label="Избранное">★</span>':'');
 }
 const labels={light:'Лёгкая',heavy:'Тяжёлая',kit:'Дефьюз'};
 function gear(key){
   const detail=key==='kit'?svg('timer')+'3 с':svg('armor')+(key==='light'?25:50);
   return card('data-gear="'+key+'"',labels[key],equipmentArt(key),detail);
 }
 window.openBuy=(g,commit,leave)=>{
   const m=g.me;
   const round=g.live?'На базе · бой идёт':g.tdm&&!g.ready?'Возрождение':'Раунд '+g.round+' · до 8';
   const role=g.ops?(m.team?'Атака · '+g.ops.target:'Защита · '+(m.role==='M'?'центр':m.role)):teams[g.side];
   const grenades=UtilityHUD.all;
   const gearKeys=g.ops&&g.side===0?['light','heavy','kit']:['light','heavy'];
   modal('Закупка',`<div class="buyTitle"><span class="buyRound">${g.live?svg('timer'):''}${round}</span>
     <span class="buyMap">${maps[data.map]}</span><span class="buySide">${role}</span>
     <b class="buyCredits">${svg('wallet')}<span id="cash" aria-live="polite"></span></b></div>
     <div class="buyGrid">
       ${racks.map(([name,icon,keys])=>column(name,icon,keys.map(weapon))).join('')}
       ${column('Гранаты','grenade',grenades.map(item=>card('data-grenade="'+item.kind+'"',item.label,UtilityHUD.icon(item))))}
       ${column('Защита','armor',gearKeys.map(gear))}
     </div>
     <div class="buyControls">
       <button class="ghost" id="backToLobby">${svg('exit')}${g.live?'Отмена':'В лобби'}</button>
       <button class="ghost" id="buyUndo">${svg('undo')}Сбросить</button>
       <div id="buyKit" aria-live="polite"></div>
       <button id="deploy" class="primary">${ico('play')}В бой</button>
     </div>`,true,false);
   const panel=$('panel');
   panel.classList.add('buyPanel');
   panel.classList.toggle('buyLive',!!g.live);
   panel.style.setProperty('--buy-scene','url('+data.map+'.webp)');
   const guns=panel.querySelectorAll('[data-buy]'),nades=panel.querySelectorAll('[data-grenade]'),gearCards=panel.querySelectorAll('[data-gear]');
   function paint(btn,on,kept,enabled,price,details){
     const label=on?(kept?'Есть':'Взято'):kept?'Сохранено':price?cost(price):'Бесплатно';
     btn.disabled=!enabled;
     btn.setAttribute('aria-pressed',String(on));
     btn.classList.toggle('selected',on);
     btn.title=details+' · '+(on&&!kept?'Нажми ещё раз для возврата':!enabled&&!on?'Недоступно':label);
     btn.querySelector('.buyBottom').innerHTML=(on?svg('tick'):!enabled?svg('lock'):'')+label;
   }
   function update(){
     $('cash').textContent=cost(g.cash);
     for(const btn of guns){
       const k=btn.dataset.buy,w=Weapons[k],on=m[w.slot]===k,kept=g.kept[w.slot]===k;
       paint(btn,on,kept,!(on&&kept)&&g.canBuy(k),w.price,w.name+' · '+classLabels[k]+' · '+w.max+' патр.');
     }
     for(const btn of nades){
       const k=btn.dataset.grenade,owned=!!m.nades[k],kept=!!g.kept.nades[k],price=g.nadePrices[k];
       paint(btn,owned,kept,!kept&&(owned||price<=g.cash),price,grenades.find(item=>item.kind===k).label+' граната');
     }
     for(const btn of gearCards){
       const k=btn.dataset.gear,kit=k==='kit',shield=k==='light'?25:50;
       const on=kit?!!m.kit:m.shield===shield;
       const kept=kit?!!g.kept.kit:g.kept.shield===shield;
       paint(btn,on,kept,g.canGear(k),g.gearPrices[k],kit?'Набор для обезвреживания за 3 с':labels[k]+' броня · '+shield);
     }
     const equipment=[m.primary,m.secondary].filter(Boolean).map(nameOf).join(' / ');
     $('buyKit').innerHTML=`<span>${equipment}</span><b>${svg('armor')}${m.shield}</b>${m.kit?'<b>'+svg('timer')+'3 с</b>':''}
       ${g.tdm&&!g.live?'<small>Докупай на базе</small>':''}`;
     $('buyUndo').disabled=m.primary===g.kept.primary&&m.secondary===g.kept.secondary&&
       !!m.kit===!!g.kept.kit&&m.shield===g.kept.shield&&grenades.every(({kind})=>!!m.nades[kind]===!!g.kept.nades[kind]);
   }
   function change(ok,refund){
     if(!ok)return;
     Sfx.play(refund?'click':'buy');
     update();
   }
   guns.forEach(btn=>btn.onclick=()=>{
     const k=btn.dataset.buy,slot=Weapons[k].slot,refund=m[slot]===k;
     change(g.buy(refund?g.kept[slot]||'none':k),refund);
   });
   nades.forEach(btn=>btn.onclick=()=>{
     const k=btn.dataset.grenade,refund=!!m.nades[k];
     change(g.buyNade(k),refund);
   });
   gearCards.forEach(btn=>btn.onclick=()=>{
     const k=btn.dataset.gear,refund=btn.getAttribute('aria-pressed')==='true';
     change(g.buyGear(k),refund);
   });
   $('buyUndo').onclick=()=>{g.resetBuy();Sfx.play('click');update()};
   $('backToLobby').onclick=()=>{
     if(g.live){leave();return}
     modal('Покинуть матч?',`<p>Награда начисляется только за завершённый матч.</p><div class="row"><button id="quitBuy" class="ghost">В лобби</button><button id="stayBuy" class="primary">К закупке</button></div>`,false,false);
     $('quitBuy').onclick=leave;$('stayBuy').onclick=()=>openBuy(g,commit,leave);
   };
   $('deploy').onclick=()=>{if(g.commitBuy()){closePanel();commit()}};
   update();
 };
})();
