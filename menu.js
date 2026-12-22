'use strict';
const $=id=>document.getElementById(id);
const art={
 social:'M15 21v-2a6 6 0 0 0-6-6H8a6 6 0 0 0-6 6v2zM12.5 6.8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M16 4a3.4 3.4 0 0 1 0 6.7M18 14a5 5 0 0 1 4 5v1h-3',
 chest:'M2 10V7l2-3h16l2 3v3H2z M2 10v9l2 1h16l2-1v-9M7 4v6M17 4v6M10 10v4h4v-4M7 15v5M17 15v5',
 up:'M4 13l8-7 8 7m-16 6 8-7 8 7M4 5l1-1 1 1M18 5l1-1 1 1',
 case:'M4 7h16l2 2v10l-2 2H4l-2-2V9zm4 0V3h8v4M6 11v6m12-6v6m-9-3h1l1-2 2 5 1-3h1',
 home:'M2 10 12 2l10 8v11h-7v-7H9v7H2z',
 box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4',
 cart:'M2 3h3l3.2 12.2H19l3-9H6 M10 20a1 1 0 1 0 0 .1M19 20a1 1 0 1 0 0 .1',
 gear:'M10 2h4l.7 2.7 2.4 1.4 2.7-.7 2 3.4-2 2v2.6l2 2-2 3.4-2.7-.7-2.4 1.4L14 22h-4l-.7-2.5L7 18l-2.8.8-2-3.4 2-2v-2.6l-2-2 2-3.4 2.8.7 2.3-1.4z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 plus:'M12 4v16M4 12h16',close:'M5 5l14 14m0-14L5 19',
 code:'M7 6l-6 6 6 6m10-12 6 6-6 6m-3-15-4 18',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 swap:'M3 7h17l-4-4M21 17H4l4 4',shield:'M12 2 3 5v6c0 5 4 9 9 11 5-2 9-6 9-11V5z M8 10l4 3 4-3',
 play:'M4 2l17 10L4 22z',
 pause:'M5 3h5v18H5zm9 0h5v18h-5z',
 rotate:'M4 9V5a2 2 0 0 1 2-2h3M2 7l2 2 2-2M20 15v4a2 2 0 0 1-2 2h-3m3-4 2-2 2 2M4 15 15 4l5 5L9 20zM8 15l1 1',
 zoom:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6M12 12h.1',
 jump:'M12 5v14M4 12l8-8 8 8M6 22h12',reload:'M20.5 9a9 9 0 1 0 0 6M21 3v7h-7',
 bullet:'M8 17V7l4-6 4 6v10zm0 2h8v3H8z',
 rank:'M1 4l9 3 2-4 2 4 9-3-2 4-9 4-9-4zM3 10l9 4 9-4-1 4-8 4-8-4zM6 17l6 3 6-3-6 6z',
 cross:'M1 2h2l6 6 1-1 4 4-3 3-4-4 1-1L2 4H1zM14 12l3 3h2l3 5-2 2-4-4-2 1-1-2 2-1-3-2z M23 2h-2l-5 5-1-1-4 4 3 3 4-4-1-1 5-4h1zM10 12l-3 3H5l-3 5 2 2 4-4 2 1 1-2-2-1 3-2z'
};
function icon(k){
 const solid=['play','pause','rank','cross','bullet'].includes(k);
 return `<svg viewBox="0 0 24 24" fill="${solid?'currentColor':'none'}" stroke="currentColor" stroke-width="${solid?.4:1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${art[k]}"/></svg>`;
}
const ico=k=>'<i>'+icon(k)+'</i>',coin='<i class="coin"></i>';
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
$('sparks').innerHTML=Array.from({length:27},(_,k)=>`<b style="left:${Math.random()*100}%;top:${50+Math.random()*53}%;animation-duration:${2+Math.random()*4}s;animation-delay:-${Math.random()*6}s"></b>`).join('');
const fmt=n=>n.toLocaleString('ru-RU'),teams=['Альфа','Омега'],hues=['#59d6ff','#ff7037'],maps={port:'Порт',canyon:'Каньон',newyork:'Нью-Йорк',chernobyl:'Чернобыль'};
const factions=['Спецназ','Террористы'];
const grenadeNames={frag:'Осколочная',flash:'Световая',smoke:'Дымовая'};
// Keep all v6 indexes stable, including each grenade's market value.
const types=[...Object.keys(Weapons).filter(t=>t!=='burst'),...Object.keys(grenadeNames),'burst'];
const primaries=types.filter(k=>Weapons[k]?.slot==='primary');
const classLabels={rifle:'Автомат',smg:'Пистолет-пулемёт',sniper:'Снайперская винтовка',shotgun:'Дробовик',lmg:'Пулемёт',dmr:'Полуавтомат',pistol:'Пистолет',burst:'Пистолет · очередь',heavy:'Тяжёлый пистолет',
 carbine:'Карабин',vector:'Скорострельный ПП',scout:'Лёгкая снайперская',knife:'Нож',gloves:'Перчатки',frag:'Граната',smoke:'Граната',flash:'Граната'};
const rarities=['Стандартный','Редкий','Эпический','Легендарный','Мифический','Неймрис','Атлас','Франклин','Основатель','Полярная ночь'],colors=['#a2bbcc','#53bafa','#b077ff','#ffa241','#ff5272','#ffda7c','#c9a9ff','#80f4bb','#ff7995','#59fff1'];
const patterns=[
'Графит 364251 19232e 788b9b','Вулкан 19212e ff672a ece8df','Радиант 25154a c94bf5 59faff','Тайфун 0c416e 25d6ea e7f8ff',
'Фантом 1d2332 ef225e ffc3b1','Пустыня a76d39 f5c978 6d402f','Неон 092327 b2ff21 2dbabb','Сакура 382f50 f69abe fdf7e5',
'Мороз 5e808c c3ffff f4f6ff','Легенда 221814 eeaf3c fff3bd','Кобра 172420 10bf81 c9fd3b','Пульсар 381773 e76dfb fece3a',
'Гранит 8b978b 35434c c7d7c6','Шторм 162346 375bee aabaff','Сигнал 811825 ff4420 ffcd46','Ртуть d3dee8 6e85af ffffff',
'Космос 160d40 7857ff 86cbff','Призма 173755 00eff3 f20aaf','Лава 421715 f43121 ffcd19','Лотос 5a114a fc6c95 f0d1ff',
'Пески 57452c dfb75c e3dcc3','Кислота 272142 9aff60 8a6cff','Арктика 3d5367 89c1d9 ffffff','Кровавая_луна 390919 c1092b ffa2a2',
'Дракон 19222d db1a1b f2ca58','Кварц d0aeb8 e37d9b ffffff','Затмение 291244 e78f19 f6f0fa','Шафран 632711 f49933 fffc84',
'Карбон 151c23 464f63 19deba','Иней 1b4162 71edfd c5c9ff','Ретро 6a384f f3aa46 7fd4c7','Спектр 200f34 5c44f9 29fcff',
'Аметист 301842 a665c7 e5edff','Нефрит 083b32 31cf89 ffd88b','Комета 363141 ff6248 55c0e0','Маяк f18d23 285068 eceeed',
'Химера 231f25 c3f336 8d59f4','Молния 181913 fdf032 e8ebf3','Магма 350f17 fe4f08 f8901b','Сириус 18416a 86a1cd fff2b0',
'Пепел 3a444b 99abb1 e1d7bc',
'Манхэттен 101b35 ffbb00 fef9bc','Бруклин 8e3129 28dfd8 fbc96b','Свобода 175859 75d7b3 f8da68','Стрит_арт 1a1350 ec19b3 41fffc',
'Кобальт 151e6d 65afff efd4ff','Мёд 3a1d0b e79223 fccb57','Вишня 351529 c8143f ff9997','Риф 04294a 08d6a9 f2695c',
'Карнавал 6e324a f3ef43 7affda','Барс 94948f 121b22 fdfcda','Криптон 1f371c 54f364 dbfad1','Рассвет e64a28 f9ab55 fdd9ff',
'Голограмма 513fb2 57ffd9 eba6fa','Айсберг 063355 a7edf5 fdfdff','Искра 1c1723 ff8c12 ff363c','Лазурь 1c4097 29a1ff f5ff66',
'Керамика f7f5ed 214693 c49b65','Пион 621b43 ed789a f9e9e7','Скорпион 20130b 986c27 effe54','Каскад 023d43 15a6af a4fdf4',
'Вольт 142347 ffd91c dcf4ff','Каньон 762c15 e8803b ffce98','Бархат 451964 9c45bd fde0aa','Северное_сияние 070838 20f6a0 da6bff'];
const marketLimit=600000,catalog=[],byID={};
function listSkin(item){
 item.price=Math.min(marketLimit,item.price);
 catalog.push(item);byID[item.id]=item;
}
patterns.forEach((s,j)=>{
 let [name,base,accent,trim]=s.split(' ');
 types.forEach((type,k)=>{
  const rarity=j?1+(j*13+k*7)%4:0;
  const item={id:type+j,type,k,name:name.replace('_',' '),skin:{base:'#'+base,accent:'#'+accent,trim:'#'+trim,pattern:j%8},
    price:j?Math.round(([0,180,780,2580,6480][rarity]+(j*57+k*233)%493)*(k===4||k===5?1.9:1)):0,rarity};
  listSkin(item);
 });
});
// Stable IDs keep the collection separate from numbered patterns in older saves.
const neymris=[
 ['knife',   'Корона',       100000,'#08142b','#ffbf46','#3eefff'],
 ['gloves',  'Регалии',       95000,'#111936','#ffcb63','#64eeff'],
 ['sniper',  'Полярис',       85000,'#081c38','#ffd280','#4fbaff'],
 ['rifle',   'Солярис',       78000,'#12162e','#ffac38','#56f9fc'],
 ['dmr',     'Меридиан',      69000,'#102344','#ffd77a','#62ddff'],
 ['lmg',     'Эгида',         60000,'#101c30','#f6b249','#4dffe0'],
 ['shotgun', 'Гелиос',        53000,'#16142f','#ffbc48','#77caff'],
 ['smg',     'Квазар',        45000,'#081932','#ffd077','#58f8ef'],
 ['heavy',   'Оракул',        36000,'#191a32','#edb14e','#3adfff'],
 ['pistol',  'Сияние',        25000,'#122041','#ffd675','#4de3ff']
];
for(const [type,name,price,base,accent,trim] of neymris){
 listSkin({id:type+'-neymris',type,k:types.indexOf(type),name,price,rarity:5,
   series:'neymris',collection:'Неймрис',skin:{base,accent,trim,pattern:8,neymris:true}});
}
// Premium prices are given in thousands of coins. Stable type-based IDs keep saves portable.
const premiumSkins=[
 ['knife',  'Меридиан',280,'Эталон',600],
 ['gloves', 'Аврора',270,'Президент',575],
 ['sniper', 'Андромеда',250,'Сотня',550],
 ['rifle',  'Орион',235,'Казначей',525],
 ['scout',  'Вега',225,'Изумруд',505],
 ['carbine','Кассиопея',215,'Федерал',485],
 ['dmr',    'Кентавр',210,'Вексель',470],
 ['lmg',    'Титан',205,'Резерв',455],
 ['vector', 'Персей',195,'Филадельфия',430],
 ['shotgun','Сверхновая',185,'Золотой фонд',410],
 ['smg',    'Пегас',180,'Капитал',390],
 ['heavy',  'Арктур',165,'Монетный двор',375],
 ['burst',  'Сириус',175,'Монополия',395],
 ['pistol', 'Спика',160,'Либерти',350],
 ['frag',   'Метеор',150,'Слиток',330],
 ['flash',  'Вспышка',140,'Карат',315],
 ['smoke',  'Туманность',130,'Печать',300]
];
for(const [type,atlasName,atlasPrice,franklinName,franklinPrice] of premiumSkins){
 const k=types.indexOf(type),v=k%4;
 if(k<0)continue;
 listSkin({id:type+'-atlas',type,k,name:atlasName,price:atlasPrice*1000,rarity:6,series:'atlas',collection:'Атлас',
   skin:{base:['#151438','#111b44','#231643','#151932'][v],accent:['#ae81ff','#986af8','#b593ff','#8171fe'][v],trim:'#9cf5ff',pattern:9,atlas:true}});
 listSkin({id:type+'-franklin',type,k,name:franklinName,price:franklinPrice*1000,rarity:7,series:'franklin',collection:'Франклин',
   skin:{base:['#082b27','#10392c','#0a322d','#0a2124'][v],accent:['#edc368','#ffd476','#ebbc56','#ffdc90'][v],trim:'#6bf0b3',pattern:10,franklin:true}});
}
// The founder set is deliberately absent from the marketplace and the upgrade pool.
for(const [type,name] of [['knife','Первый клинок'],['gloves','Красная нить']]){
 const id=type+'-dev';
 byID[id]={id,type,k:types.indexOf(type),name,price:0,rarity:8,series:'exclusive',collection:'Основатель',
   skin:{base:'#170e1a',accent:'#fd3258',trim:'#ffe28a',pattern:11,exclusive:true}};
}
for(const [type,name] of [['knife','Ледокол'],['gloves','Полярное сияние'],['burst','Северная звезда']]){
 const id=type+'-polar';
 byID[id]={id,type,k:types.indexOf(type),name,price:0,rarity:9,series:'exclusive polar',collection:'Полярная ночь',
   skin:{base:'#09162d',accent:'#00e9d4',trim:'#dddfff',pattern:12,exclusive:true,polar:true}};
}
const finishClass=o=>o.series?' special '+o.series:'';
const defaultEquip=Object.fromEntries(types.map(k=>[k,k+(k==='rifle'?1:0)]));
let data={nick:'Игрок',coins:2500,dev:false,owned:[...types.map(t=>t+'0'),'rifle1'],eq:{...defaultEquip},primary:'rifle',team:0,mode:0,map:'port',
 sens:1,volume:.55,music:.45,voice:.85,level:1,assist:true,stats:[0,0,0,0],quality:1,touch:false};
try{Object.assign(data,JSON.parse(localStorage.getItem('rift:1')||'{}'))}catch{}
if(new URLSearchParams(location.search).get('map')==='chernobyl')data.map='chernobyl';
data.allyLevel??=data.level;data.enemyLevel??=data.level;
$('social').onclick=()=>Party.open();
// Keep all existing equipment and append the free defaults for new slots.
const allowedSkin=o=>o?.skin&&(!o.skin.exclusive||data.dev===true);
data.owned=Array.from(new Set([...data.owned.filter(id=>allowedSkin(byID[id])),...types.map(t=>t+'0'),'rifle1']));
data.eq={...defaultEquip,...data.eq};
for(const t of types)if(!data.owned.includes(data.eq[t])||byID[data.eq[t]]?.type!==t)data.eq[t]=defaultEquip[t];
if(!primaries.includes(data.primary))data.primary='rifle';
function equip(o){
 if(!allowedSkin(o)||!data.owned.includes(o.id))return;
 data.eq[o.type]=o.id;
 if(primaries.includes(o.type))data.primary=o.type;
}
const save=()=>{try{localStorage.setItem('rift:1',JSON.stringify(data))}catch{notice('Для сохранения прогресса нужен доступ к хранилищу браузера')}};
const current=t=>byID[data.eq[t]],skin=t=>current(t).skin;
const nameOf=t=>grenadeNames[t]||Weapons[t].name,thumb=o=>Armory.icon(o.type,o.skin);
const tone=o=>'--rarity:'+colors[o.rarity]+';--tone:'+colors[o.rarity]+'3d';
const click=()=>{Sfx.init();Sfx.volume(data.volume);Sfx.play('click')};
let tab='lobby',category='all',toastTimer,closeAction=null;
function notice(message){
 $('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('toast').hidden=true,2200);
}
function closePanel(){
 $('shade').hidden=true;$('panel').replaceChildren();const fn=closeAction;closeAction=null;fn?.();
}
function modal(title,body,wide=false,close=true,onClose=null){
 closeAction=onClose;$('shade').hidden=false;
 $('panel').className=wide?'wide':'';
 $('panel').innerHTML=`<h2>${title}</h2>${close?'<button id="close" aria-label="Закрыть">'+ico('close')+'</button>':''}${body}`;
 $('panel').scrollTop=0;if($('close'))$('close').onclick=closePanel;
}
document.addEventListener('click',e=>{if(e.target.closest('button')&&$('battle').hidden)click()},true);
$('shade').onclick=e=>{if(e.target===$('shade')&&$('close'))closePanel()};
function refresh(){
 teams.splice(0,2,...(data.mode===2?factions:['Альфа','Омега']));
 $('who').innerHTML=`<strong></strong><small>${data.dev?ico('code')+'Разработчик':'Уровень '+(1+Math.floor(data.stats[2]/10))}</small>`;
 $('who').firstChild.textContent=data.nick;$('balance').textContent=fmt(data.coins);
 document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('active',Number(b.dataset.mode)===data.mode));
 $('map').style.setProperty('--picture','url('+data.map+'.webp)');
 $('mapname').innerHTML='<small>Карта</small>'+maps[data.map];
 $('team').style.setProperty('--team',hues[data.team]);
 $('teamname').innerHTML='<small>'+(data.mode===2?(data.team?'Атака':'Защита'):'Команда')+'</small>'+teams[data.team];
 const o=current(data.primary);
 $('kit').innerHTML=`<span class="sample">${thumb(o)}</span><span class="type"><small>Избранное</small>${nameOf(o.type)} · ${o.name}</span>${ico('swap')}`;
}
function changeTab(next,filter='all'){
 $('toast').hidden=true;
 tab=next;$('lobby').hidden=next!=='lobby';$('shop').hidden=next!=='market'&&next!=='inventory';
 if($('promo'))$('promo').hidden=next!=='promo';
 if($('goals'))$('goals').hidden=next!=='goals';
 document.querySelectorAll('[data-tab]').forEach(k=>k.classList.toggle('selected',k.dataset.tab===tab));
 if(tab==='promo')window.Promo?.show();
 if(tab==='goals')window.Goals?.show();
 if(!$('shop').hidden){category=filter;$('weaponFilter').value='';listShop()}
 refresh();
}
document.querySelectorAll('[data-tab]').forEach(k=>k.onclick=()=>changeTab(k.dataset.tab));
document.querySelectorAll('.mode').forEach(k=>k.onclick=()=>{data.mode=+k.dataset.mode;save();refresh()});
$('map').onclick=()=>{
 modal('Карта',`<div class="twocol mapOptions">${Object.keys(maps).map((id,i)=>`<button data-map="${id}" class="mapcard ${data.map===id?'picked':''}" style="--pic:url(${id}.webp)"><strong>${maps[id]}</strong><span>${['Грузовой терминал','Радиообсерватория','Манхэттен','Припять · 90 × 176 м'][i]}</span></button>`).join('')}</div><button id="tourLink">${ico('pin')} Осмотреть Чернобыль в 3D ${ico('play')}</button>`,true);
 $('tourLink').onclick=()=>{closePanel();window.openZoneTour()};
 document.querySelectorAll('[data-map]').forEach(k=>k.onclick=()=>{data.map=k.dataset.map;save();refresh();closePanel()});
};
$('team').onclick=()=>{
 modal(data.mode===2?'Выбери сторону':'Команда',`<div class="twocol">${teams.map((n,i)=>`<button data-team="${i}" style="--team:${hues[i]};background:linear-gradient(40deg,${hues[i]}32,transparent)" class="mapcard ${data.team===i?'picked':''}">${ico('shield')}<strong>${n}</strong>${data.mode===2?'<span>'+(i?'Установить бомбу':'Защитить A и B')+'</span>':''}</button>`).join('')}</div><p>${data.mode===2?'Атака выбирает один из двух плентов. На установку есть 95 секунд. После установки у спецназа 32 секунды на разминирование. Удерживай кнопку действия или E.':'Ты и четыре бота против пяти соперников. Над союзниками видны имена.'}</p>`);
 document.querySelectorAll('[data-team]').forEach(k=>k.onclick=()=>{data.team=+k.dataset.team;save();refresh();closePanel()});
};
$('kit').onclick=()=>{
 modal('Избранное оружие',`<div class="favGuns">${primaries.map(k=>`<button data-gun="${k}" class="ghost ${data.primary===k?'picked':''}"><div class="sample">${thumb(current(k))}</div><b>${nameOf(k)}</b><small>${classLabels[k]}</small></button>`).join('')}</div><p>Избранное оружие отмечено звездой в закупке. Ты сам решаешь, что взять в раунд.</p>`,true);
 document.querySelectorAll('[data-gun]').forEach(k=>k.onclick=()=>{data.primary=k.dataset.gun;save();refresh();closePanel()});
};
document.querySelectorAll('.shopExtras button').forEach(k=>k.setAttribute('aria-label',k.textContent.trim()));
document.querySelectorAll('[data-cases]').forEach(k=>k.onclick=()=>window.showCases());
document.querySelectorAll('[data-upgrade-open]').forEach(k=>k.onclick=()=>window.showUpgrade());
const modelOptions=list=>list.map(t=>'<option value="'+t+'">'+nameOf(t)+'</option>').join('');
$('weaponFilter').setAttribute('aria-label','Тип предмета или модель');
$('weaponFilter').innerHTML='<option value="">Все типы</option><option value="guns">Оружие</option><option value="grenades">Гранаты</option><option value="knife">Ножи</option><option value="gloves">Перчатки</option>'+
 '<optgroup label="Модели оружия">'+modelOptions(types.filter(t=>Weapons[t]?.slot))+'</optgroup>'+
 '<optgroup label="Тип гранаты">'+modelOptions(Object.keys(grenadeNames))+'</optgroup>';
$('weaponFilter').onchange=()=>listShop();
function stats(arr,titles){return '<div class="stats">'+arr.map((n,k)=>`<div class="stat"><b>${n}</b><small>${titles[k]}</small></div>`).join('')+'</div>'}
$('profile').onclick=()=>{
 modal(data.dev?'Профиль разработчика':'Профиль игрока',`<label class="row">Позывной<input type="text" maxlength="14" id="nick" autocomplete="off"></label>
 ${stats(data.stats,['Матчи','Победы','Убийства','Смерти'])}<p>Прогресс и предметы хранятся в этом браузере.</p><div class="row"><button id="savename" class="primary">Сохранить</button></div>`);
 $('nick').value=data.nick;$('savename').onclick=()=>{data.nick=$('nick').value.trim().replace(/[<>&]/g,'').slice(0,14)||'Игрок';save();refresh();closePanel()};
};
$('wallet').onclick=()=>{
 modal('Игровой баланс',`<h3 style="color:var(--gold);font-size:2em">${coin} ${fmt(data.coins)}</h3><p>Монеты начисляются за матчи и убийства. Трать их на скины или продавай купленные предметы за 80% их цены. Обмена на реальные деньги нет.</p><div class="row"><button class="ghost" id="goMarket">На рынок</button>${data.dev?'<button id="addCoins" class="primary">+ 1 000 000</button>':''}</div>`);
 $('goMarket').onclick=()=>{closePanel();changeTab('market')};if($('addCoins'))$('addCoins').onclick=()=>{data.coins+=1000000;save();closePanel();refresh();notice('Начислено 1 000 000 монет')};
};
function settings(back){
 modal('Настройки',`<label class="row">Чувствительность<input type="range" min="0.35" max="2.4" step=".05" value="${data.sens}" id="sens"></label>
 <label class="row">Общая громкость<input type="range" min="0" max="1" step=".05" value="${data.volume}" id="volume"></label>
 <label class="row">Музыка<input type="range" min="0" max="1" step=".05" value="${data.music}" id="music"></label>
 <label class="row">Реплики<input type="range" min="0" max="1" step=".05" value="${data.voice}" id="voice"></label>
 <label class="row">Боты твоей команды<select id="allyLevel"><option>Легко</option><option>Нормально</option><option>Сложно</option></select></label>
 <label class="row">Боты соперника<select id="enemyLevel"><option>Легко</option><option>Нормально</option><option>Сложно</option></select></label>
 <label class="row">Графика<select id="quality"><option>Экономная</option><option>Обычная</option><option>Высокая</option></select></label>
 <label class="row">Помощь в прицеливании на телефоне<input type="checkbox" id="assist"></label>
 <label class="row">Всегда показывать сенсорные кнопки<input type="checkbox" id="touch"></label>
 <div class="row"><button class="ghost" id="guide">Как играть</button><button class="primary" id="done">Готово</button></div>`,false,true,back);
 for(const k of ['sens','volume','music','voice','allyLevel','enemyLevel','assist','quality','touch']){
   const el=$(k),sel=el.tagName==='SELECT',check=el.type==='checkbox';
   if(sel)el.selectedIndex=data[k];if(check)el.checked=data[k];
   el.oninput=()=>{data[k]=sel?el.selectedIndex:check?el.checked:+el.value;save();Sfx.volume(data.volume);Radio.levels()};
 }
 $('done').onclick=closePanel;$('guide').onclick=()=>help(()=>settings(back));
}
function help(back){
 modal('Как играть',`<p><b>Телефон.</b> Веди левым пальцем для движения, правым поворачивай камеру. Удерживай кнопку с пулей для стрельбы. На ней тоже можно вести прицел. Чтобы сменить оружие, нажми на его значок.</p>
 <p><b>ПК.</b> Ходьба — WASD, огонь — ЛКМ, прицел — ПКМ, прыжок — пробел, перезарядка — R. Оружие — 1, 2, 3. Пауза — Esc.</p>
 <p><b>Закупка.</b> В начале раунда выбери основное оружие и пистолет за кредиты матча. До нажатия «В бой» можно изменить выбор без потери кредитов. Для экономии можно взять только бесплатный P-18. Для каждого выстрела из DMR-14 и S-40 нажимай огонь заново.</p>
 <p><b>Гранаты.</b> Выбери гранаты при закупке. В матче наведи прицел и коснись значка гранаты. На ПК клавиши Z, X и C бросают осколочную, световую и дымовую соответственно.</p>
 <p><b>Закладка бомбы.</b> За атаку выбери A или B. С бомбой войди в размеченный круг и удерживай кнопку установки или E три секунды. В начале раунда бомбу можно передать боту кнопкой G. Если её уронили, подойди, чтобы подобрать.</p>
 <p>За спецназ защищай оба плента. Подойди к установленной бомбе и удерживай разминирование или E пять секунд. Даже если все противники выбыли, нужно успеть до взрыва. Движение и стрельба прерывают действие.</p>
 <p>Во всех режимах выиграй 8 раундов. В командном бою за раунд нужно набрать 8 убийств или вести через 90 секунд. При равенстве игра идёт до следующего убийства. В соревновательном раунде устрани всех соперников. Когда истекут 75 секунд, побеждает команда, у которой осталось больше бойцов, затем сравнивается здоровье со щитом.</p>
 <p>За убийство ты получаешь 25 щита, максимум 50. В одиночной игре после гибели можно ускорить время до ×8 и смотреть за союзниками.</p>`,true,true,back);
}
$('settings').onclick=()=>settings();
async function fullscreen(toggle=false){
 try{
   if(document.fullscreenElement){if(toggle)await document.exitFullscreen();return}
   if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
   else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
   else if(toggle)notice('Открой игру с экрана «Домой» для полноэкранного режима');
   await screen.orientation?.lock?.('landscape').catch(()=>{});
 }catch{if(toggle)notice('Браузер не поддерживает полноэкранный режим')}
}
$('expand').onclick=$('turn').onclick=()=>fullscreen(true);
const shopOptions={all:'Все',franklin:'Франклин',atlas:'Атлас',neymris:'Неймрис'};
$('categories').innerHTML=Object.entries(shopOptions).map(([v,n])=>`<button class="filter" data-cat="${v}">${n}</button>`).join('');
const shopFilters=$('categories').querySelectorAll('button');
shopFilters.forEach(k=>k.onclick=()=>{category=k.dataset.cat;listShop()});
const featuredSkins=['knife-franklin','gloves-atlas','frag-franklin','carbine41','scout-franklin','vector-atlas','burst-franklin','knife-neymris','smoke18','rifle-franklin','flash-atlas','pistol23','gloves-franklin',
 'heavy43','smg47','shotgun-atlas','sniper-neymris','dmr44','rifle41','gloves-neymris','shotgun59','lmg54','knife64','gloves56','pistol60','sniper63','shotgun17','lmg9','dmr3','heavy14','knife9','gloves3','sniper23','smg6','pistol2','rifle10','knife19','rifle17','gloves18','sniper26'];
const featureRank=new Map(featuredSkins.map((id,i)=>[id,i]));
const matchesType=(o,model)=>!model||o.type===model||(model==='guns'&&Weapons[o.type]?.slot)||(model==='grenades'&&grenadeNames[o.type]);
function listShop(keep=false){
 shopFilters.forEach(k=>{
   const active=k.dataset.cat===category;
   k.classList.toggle('selected',active);k.setAttribute('aria-pressed',String(active));
 });
 $('weaponFilter').hidden=false;
 const owned=new Set(data.owned),sort=$('sort').value,model=$('weaponFilter').value;
 const pool=tab==='inventory'?data.owned.map(id=>byID[id]).filter(allowedSkin):catalog.filter(o=>o.price>0);
 const rows=pool.filter(o=>(category==='all'||category===o.series)&&matchesType(o,model));
 if(sort==='rare')rows.sort((a,b)=>b.rarity-a.rarity);
 else if(sort!=='popular')rows.sort((a,b)=>(a.price-b.price)*(sort==='up'?1:-1));
 else if(tab==='inventory')rows.sort((a,b)=>b.rarity-a.rarity||b.price-a.price);
 else if(category==='all')rows.sort((a,b)=>(featureRank.get(a.id)??100)-(featureRank.get(b.id)??100));
 const list=$('items'),old=keep?list.scrollTop:0;
 list.replaceChildren();let j=0;
 if(!rows.length){
   list.onscroll=null;
   const canBuy=tab==='inventory'&&catalog.some(o=>o.series===category&&matchesType(o,model));
   const why=canBuy?'В инвентаре пока нет таких скинов из коллекции «'+shopOptions[category]+'».':'В этой коллекции нет выбранного типа предметов.';
   list.innerHTML='<div class="ny-empty"><span>'+why+'</span><button class="ghost" id="nyMarket">'+(canBuy?'Открыть коллекцию':'Все типы')+'</button></div>';
   $('nyMarket').onclick=()=>{if(canBuy)changeTab('market',category);$('weaponFilter').value=canBuy?model:'';listShop()};
   return;
 }
 function more(){
   const batch=rows.slice(j,j+25);j+=25;
   list.insertAdjacentHTML('beforeend',batch.map(o=>{
     const status=owned.has(o.id)?data.eq[o.type]===o.id?'Надето':'В инвентаре':'';
     return `<button class="tile${finishClass(o)}" data-item="${o.id}" style="${tone(o)}"><small>${nameOf(o.type)}</small><span class="flag">${rarities[o.rarity]}</span><div class="sample">${thumb(o)}</div><b>${o.name}</b><span class="price ${status?'status':''}">${status||coin+' '+fmt(o.price)}</span></button>`;
   }).join(''));
 }
 more();while(j<rows.length&&list.scrollHeight<old+list.clientHeight*1.35)more();list.scrollTop=old;
 list.onscroll=()=>{if(j<rows.length&&list.scrollTop+list.clientHeight>=list.scrollHeight-380)more()};
}
$('sort').onchange=()=>listShop();
$('items').onclick=e=>{const el=e.target.closest('[data-item]');if(el)detail(byID[el.dataset.item])};
function detail(o){
 if(!allowedSkin(o)||(o.skin.exclusive&&!data.owned.includes(o.id)))return;
 const own=data.owned.includes(o.id),active=data.eq[o.type]===o.id,sell=Math.floor(o.price*.8);
 const action=own?(active?'Надето':'Надеть'):'Купить '+coin+fmt(o.price);
 const tradable=own&&o.price>0&&o.id!=='rifle1';
 const upgrade=tradable&&o.price<marketLimit;
 modal(nameOf(o.type)+' · '+o.name,`<div class="display${finishClass(o)}" style="${tone(o)}">${thumb(o)}</div>
 <div class="row"><span style="color:${colors[o.rarity]}">${o.collection?'Коллекция «'+o.collection+'»':rarities[o.rarity]}</span><span>${o.skin.exclusive?'Для разработчиков':own&&o.price?coin+' '+fmt(o.price):classLabels[o.type]}</span></div>
 <div class="row">${upgrade?'<button class="ghost" id="goUp">Апгрейд</button>':''}${tradable?'<button class="ghost" id="sell">Продать '+coin+fmt(sell)+'</button>':''}<button id="action" class="primary" ${active?'disabled':''}>${action}</button></div>`);
 $('action').onclick=()=>{
   if(!own){
     if(data.coins<o.price){notice('Недостаточно монет');return}
     data.coins-=o.price;data.owned.push(o.id);Sfx.play('buy');
   }
   equip(o);
   save();refresh();closePanel();listShop(true);notice((own?'Надето':'Куплено и надето')+' · '+o.name);
 };
 if($('goUp'))$('goUp').onclick=()=>window.showUpgrade(o.id);
 if($('sell'))$('sell').onclick=()=>{
   modal('Продать скин?',`<p>${nameOf(o.type)} · ${o.name} исчезнет из инвентаря. Ты получишь ${fmt(sell)} монет.</p><div class="row"><button id="cancel" class="ghost">Отмена</button><button id="confirm" class="primary">Продать</button></div>`);
   $('cancel').onclick=()=>detail(o);
   $('confirm').onclick=()=>{
     data.owned=data.owned.filter(v=>v!==o.id);if(data.eq[o.type]===o.id)data.eq[o.type]=o.type+'0';
     data.coins+=sell;save();refresh();closePanel();listShop(true);notice('Продано · +'+fmt(sell));
   };
 };
}
if(!data.hasBombMode){data.hasBombMode=true;data.mode=2;save()}
refresh();
async function activate(){
 const k=new URLSearchParams(location.hash.slice(1)).get('dev');
 if(!k)return;
 try{
   const hashed=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(k))),n=>n.toString(16).padStart(2,'0')).join('');
   if(hashed==='ae5420646f01a8e28e5ffea16a8ff624a5208b76ea4812230abb5a3283313a39'){
     if(!data.dev){data.dev=true;data.coins=99999999;data.nick=new URLSearchParams(location.hash.slice(1)).get('name')?.replace(/[<>&]/g,'').slice(0,14)||'Creator';save()}
     refresh();
   }
   history.replaceState(null,'',location.pathname+location.search);
 }catch{notice('Для входа разработчика открой игру через HTTPS')}
}
window.addEventListener('hashchange',activate);
activate();
