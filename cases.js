// In-game credits only. Each percentage shown in the preview is also used in the draw.
(() => {
  'use strict';
  const crates = [
    ['Волна',   '#35ccff',  250, 'pistol31 lmg15 dmr28 smg17 smg22 sniper3',      [33,26,20,14,4,3]],
    ['Токсин',  '#a6ee32',  550, 'sniper10 rifle36 shotgun6 knife28 smg6 gloves6', [18,19,19,16,16,12]],
    ['Пульсар', '#bf7aff', 1000, 'sniper2 rifle16 heavy2 knife17 smg11 rifle11',   [32,25,24,12,5,2]],
    ['Магма',   '#ff523b', 1800, 'pistol23 shotgun18 smg18 rifle18 gloves23 knife38',[22,18,19,21,13,7]],
    ['Империя', '#ffbc38', 3000, 'smg9 rifle9 knife9 lmg9 sniper9 knife27',         [19,19,20,21,15,6]],
    ['Реактор', '#f4ef53',25000, 'frag64 vector18 pistol-neymris shotgun-neymris smoke-atlas carbine-franklin',[34,30,20,11,4,1]],
    ['Атлас',   '#9e86ff',50000, 'carbine61 heavy-neymris dmr-neymris flash-atlas scout-atlas gloves-atlas',[36,34,18,8,3,1]],
    ['Франклин','#45e8b3',100000,'scout63 rifle-neymris knife-neymris frag-franklin rifle-franklin knife-franklin',[22,44,24,7,2,1]]
  ].map(([name,color,price,list,odds],i)=>({name,color,price,ids:list.split(' '),odds,i}));
  const substitutes={lmg15:'smg5',dmr28:'sniper18',shotgun6:'pistol27',heavy2:'smg26',shotgun18:'smg21',lmg9:'pistol9'};
  const prizes=c=>c.ids.map(id=>byID[id] || byID[substitutes[id]]);
  const sigils=[
    'M-19 2Q-3 -18 13 -9Q-2 -8 0 1Q3 10 18 2Q11 16 -3 12Q-13 9 -10 1L-19 8Z',
    'M0 -16L7 -5L-7 -5Z M-4 0L-11 12H-22L-13 -4Z M4 0L11 12H22L13 -4Z M0 4L6 14H-6Z',
    'M0 -17L4 -5L19 0L4 5L0 17L-4 5L-19 0L-4 -5Z',
    'M-2 -17Q1 -10 -10 -3L-10 -9Q-24 7 -5 15Q-10 9 2 0L1 8L6 6Q10 10 6 15Q20 9 13 -7L9 -2Q8 -13 -2 -17Z',
    'M-19 -9L-8 -2L0 -14L8 -2L19 -9L13 7H-13ZM-13 10H13V14H-13Z',
    'M-3 0a3 3 0 1 1 6 0a3 3 0 1 1-6 0ZM-18 0A18 18 0 0 1-9-15.59L-3-5.2A6 6 0 0 0-6 0ZM18 0A18 18 0 0 0 9-15.59L3-5.2A6 6 0 0 1 6 0ZM9 15.59A18 18 0 0 1-9 15.59L-3 5.2A6 6 0 0 0 3 5.2Z',
    'M0-18L20 14H12L0-6L-8 7H-3L0 2L8 14H-20Z',
    'M-20-4L-12-13H-7L-11-4L-4 9L-6-4L-3-13H3L6-4L4 9L11-4L7-13H12L20-4L0 17Z'
  ];
  function renderCase({i,color}){
    const ref='cr'+i,fill=id=>'url(#'+ref+id+')';
    const accent=i===6?'#97efff':i===7?'#ffc963':color;
    const ramp=(id,stops,xy='x2="0" y2="1"')=>`<linearGradient id="${ref+id}" ${xy}>${stops.map(([offset,s])=>`<stop offset="${offset}%" stop-color="${s}"/>`).join('')}</linearGradient>`;
    const repeat=(xs,draw)=>xs.map(draw).join('');
    return `<svg viewBox="0 0 240 165" class="cr-art" aria-hidden="true"><defs>
      ${ramp('front',[[0,'#161e2d'],[19,color],[53,'#17202b'],[93,color],[100,'#111a22']])}
      ${ramp('top',[[0,'#eaf6ff'],[17,color],[61,'#162334'],[85,color],[100,'#2d4056']],'x2="1" y2=".43"')}
      ${ramp('iron',[[0,'#96a5b4'],[9,'#35424e'],[16,'#192634'],[34,'#343c46'],[36,'#050910'],[50,'#2d3e4e'],[89,'#131d29'],[95,'#414d59'],[100,'#080e13']])}
      ${ramp('lock',[[0,'#d7e4f2'],[7,'#738796'],[37,'#1e2b38'],[48,'#8796a2'],[89,'#273445'],[100,'#4e6378']])}
      </defs>
      <g transform="translate(0 10) skewY(-3)" stroke-linejoin="round">
      <path d="M12 47L36 22H215L229 34V118L210 144H18L10 135Z" fill="#060911" stroke="#030914" stroke-width="5"/>
      <path d="M195 49L227 31V118L200 143Z" fill="${color}" opacity=".28"/>
      <path d="M12 46L37 21H216L228 32L201 56Z" fill="${fill('top')}" stroke="#c1ccdc"/>
      <path d="M55 39L67 26H184L171 39Z" fill="#0c121c" opacity=".8"/>
      <path d="M83 35L92 17L100 13H144L150 18V34" stroke="#080f18" stroke-width="10" fill="none"/>
      <path d="M81 33L90 15L99 9H144L152 16V31" stroke="#8595a3" stroke-width="2.5" fill="none"/>
      <path d="M98 14H141" stroke="${fill('top')}" stroke-width="7"/>
      <rect x="11" y="46" width="191" height="96" rx="6" fill="${color}"/>
      <rect x="11" y="46" width="191" height="96" rx="6" fill="${fill('front')}" opacity=".58"/>
      ${i<5?'':`<rect x="12" y="46" width="189" height="95" rx="6" fill="#08101c" opacity=".58"/>
      <path d="M37 53H176M37 138H176M39 59H174" fill="none" stroke="${accent}" stroke-width="2"/>
      ${repeat([0,1,2,3,4,5,6],n=>`<path d="M${76+n*9} 30l4 -6h5l-4 6Z" fill="${accent}"/>`)}
      <path d="M69 121L104 64M142 121L107 64M69 102L93 63M142 102L119 63" fill="none" stroke="${color}" stroke-width="3"/>`}
      <path d="M15 61H199M15 130H199M15 86H199M15 94H199" stroke="#0a1018" stroke-opacity=".55" stroke-width="4"/>
      <path d="M13 46H198L226 25M13 83H199L228 60" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="2"/>
      <path d="M14 79H199L228 55V64L199 88H13Z" fill="#080d16"/>
      ${repeat([13,177],x=>`<path d="M${x} 49l24 -26h23l-24 26z" fill="#1b2634" stroke="#96a7b3"/><rect x="${x}" y="45" width="23" height="101" rx="4" fill="${fill('iron')}" stroke="#090e18" stroke-width="3"/><rect x="${x+6}" y="96" width="11" height="32" fill="#0c121a" rx="3"/>${repeat([55,72,135],y=>`<circle cx="${x+11}" cy="${y}" r="3" fill="#09121d" stroke="#687686"/>`)}`)}
      ${repeat([45,145],x=>`<rect x="${x}" y="51" width="24" height="81" rx="5" fill="#111a24" stroke="#030810" stroke-width="3"/><rect x="${x+3}" y="59" width="18" height="46" rx="3" fill="${fill('lock')}"/><path d="M${x+5} 65h14v10h-14Z" fill="#0b121d"/><path d="M${x+5} 112h14v7h-14Z" fill="${color}"/><path d="M${x+6} 114h12" stroke="white"/>`)}
      <path d="M76 78L88 67H125L137 78V106L125 118H88L76 106Z" fill="#0b131e" stroke="#182432" stroke-width="6"/>
      <path d="M77 79L89 68H124L136 79V105L124 117H89L77 105Z" fill="none" stroke="${color}" stroke-width="2"/>
      <path d="${sigils[i]}" transform="translate(107,93)" fill="${accent}"/>
      ${repeat([0,1,2,3,4],n=>`<path d="M${82+n*11} 136l5 -9h6l-5 9Z" fill="#101620"/>`)}
      <path d="M208 52L220 42V111L208 127Z" fill="${fill('iron')}" stroke="#101822" stroke-width="4"/>
      <path d="M208 61L219 52M208 69L219 60" stroke="${color}" stroke-width="4"/>
      </g></svg>`;
  }
  const money=n=>`<span class="cr-money">${coin}${fmt(n)}</span>`;
  const title=n=>n+money(data.coins);
  const update=()=>{save();refresh();if(tab==='market'||tab==='inventory')listShop(true)};
  const style=c=>`--cr:${c.color};--aura:${c.color}44`;
  function showCases(){
    modal(title('Кейсы'),`<div class="cr-grid">${crates.map(c=>`
      <button class="cr-pack${c.i>=5?' cr-premium':''}" style="${style(c)}" data-crate="${c.i}">
      ${renderCase(c)}<b>${c.name}</b>${money(c.price)}
      </button>`).join('')}</div>
      <p class="cr-note">Нажми на кейс, чтобы увидеть скины и шансы. За повтор вернётся 80% цены скина.</p>`,true);
    $('panel').classList.add('cr-panel');
    $('panel').querySelectorAll('[data-crate]').forEach(b=>b.onclick=()=>preview(crates[+b.dataset.crate]));
  }
  function openButton(c,again=false){
    return `<button id="cr-open" class="primary" ${data.coins<c.price?'disabled':''}>${data.coins<c.price?'Не хватает':again?'Ещё раз':'Открыть'} ${money(data.coins<c.price?c.price-data.coins:c.price)}</button>`;
  }
  function preview(c){
    modal(title('Кейс «'+c.name+'»'),`
      <div class="cr-loot">${prizes(c).map((o,k)=>`
        <div class="cr-slot" style="${tone(o)}">
          <div class="cr-info"><b>${c.odds[k]}%</b>${money(o.price)}</div>
          <div class="sample">${thumb(o)}</div>
          <span>${nameOf(o.type)}</span><strong>${o.name}</strong>
          ${o.collection?'<em class="cr-series">'+o.collection+'</em>':''}
        </div>`).join('')}</div>
      <p class="cr-note">Внутри один случайный скин. За повтор вернётся 80% его цены на рынке.</p>
      <div class="row cr-actions"><button class="ghost" id="cr-back">Все кейсы</button>${openButton(c)}</div>`,true);
    $('panel').classList.add('cr-panel');
    $('cr-back').onclick=showCases;
    $('cr-open').onclick=()=>open(c);
  }
  function draw(c){
    let roll=Math.random()*100;
    const index=c.odds.findIndex(p=>(roll-=p)<0);
    return prizes(c)[index];
  }
  function open(c){
    if(data.coins<c.price)return;
    Sfx.play('case');
    const prize=draw(c), duplicate=data.owned.includes(prize.id),refund=Math.floor(prize.price*.8);
    data.coins-=c.price;
    if(duplicate)data.coins+=refund;
    else data.owned.push(prize.id);
    update();
    // Lock the winning cell before the first frame. The tape stays in place after the draw.
    const start=3,stop=24, pool=prizes(c);
    const reel=Array.from({length:stop+4},(_,j)=>j===stop?prize:draw(c));
    const markup=reel.map((item,k)=>`<div class="cr-cell" data-prize="${item.id}">
      <div class="cr-face" style="${tone(item)}">
      <span>${nameOf(item.type)}</span><div class="sample">${thumb(item)}</div>
      <strong>${item.name}</strong><small>${c.odds[pool.indexOf(item)]}%</small>
      </div></div>`).join('');
    modal(title('Кейс «'+c.name+'»'),`
      <div class="cr-stage" id="cr-stage" style="${style(c)}">
        <div class="cr-tape" id="cr-tape" style="transform:translate3d(-${100*start+50}%,0,0)">${markup}</div>
        <div class="cr-pointer" aria-hidden="true"></div>
      </div>
      <div class="cr-summary" id="cr-summary" role="status">Открываем кейс…</div>
      <div class="row cr-actions" id="cr-actions"><button class="ghost" id="cr-skip">Пропустить</button></div>`,
      true,true,()=>{if(!done)notice(nameOf(prize.type)+' · '+prize.name+(duplicate?' · +'+fmt(refund):' · В инвентаре'))});
    $('panel').classList.add('cr-panel');
    const stage=$('cr-stage'),tape=$('cr-tape');
    let done=false,started,last=start;
    // Every cell is exactly one tape width. Relative positioning tracks rotation / viewport resize.
    function move(index){tape.style.transform='translate3d('+(-100*(index+.5))+'%,0,0)'}
    function finish(){
      if(done||!stage.isConnected)return;
      done=true;
      move(stop);
      stage.classList.add('cr-stopped');
      tape.children[stop].classList.add('cr-winner');
      result(c,reel[stop],duplicate,refund);
    }
    function step(now){
      if(done||!stage.isConnected)return;
      if(started===undefined)started=now;
      const t=Math.min(1,(now-started)/3120);
      const index=start+(stop-start)*(1-Math.pow(1-t,2.65));
      move(index);
      if(Math.round(index)!==last){Sfx.play('tick');last=Math.round(index)}
      if(t<1)requestAnimationFrame(step);
      else finish();
    }
    $('cr-skip').onclick=finish;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
    else requestAnimationFrame(step);
  }
  function result(c,o,duplicate,refund){
    const active=()=>data.eq[o.type]===o.id;
    const upgrade=o.price>0&&o.id!=='rifle1'&&typeof window.showUpgrade==='function'&&catalog.some(item=>item.price>o.price&&!data.owned.includes(item.id));
    $('cr-summary').innerHTML=`<strong style="color:${colors[o.rarity]}">${nameOf(o.type)} · ${o.name}${o.collection?' · '+o.collection:''}</strong>
      <span>${duplicate?'Повтор · +'+money(refund):'В инвентаре · '+money(o.price)}</span>`;
    $('cr-actions').innerHTML=`
        <button class="ghost" id="cr-back">К кейсу</button>
        <button class="ghost" id="cr-wear" ${active()?'disabled':''}>${active()?'Надето':'Надеть'}</button>
        ${upgrade?'<button class="ghost" id="cr-up">Апгрейд</button>':''}
        ${openButton(c,true)}`;
    Sfx.play('buy');
    $('cr-back').onclick=()=>preview(c);
    $('cr-open').onclick=()=>open(c);
    if(upgrade)$('cr-up').onclick=()=>window.showUpgrade(o.id);
    $('cr-wear').onclick=()=>{
      equip(o);
      update();$('cr-wear').disabled=true;$('cr-wear').textContent='Надето';
    };
  }
  window.showCases=showCases;
})();
