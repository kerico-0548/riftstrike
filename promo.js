// Public rewards, stored with the same local game profile as the inventory.
(() => {
 'use strict';
 const rewards = [
   ['TEMARUSH-250K',250000],
   ['NEYMRIS-500K',500000],
   ['RUSH-1M',1000000],
   ['PRIPYAT-250K',250000],
   ['FRANKLIN-500K',500000]
 ];
 const normalize = s => s.toUpperCase().replace(/[\s\u2010-\u2015\u2212-]/g,'');
 // The raw developer code never enters the repository, saved history or room packets.
 const founder='founder-v6',polar='polar-v7',jackpot=5000000;
 const packages={
   [founder]:{title:'Основатель',items:['knife-dev','gloves-dev'],amount:0},
   [polar]:{title:'Полярная ночь',items:['knife-polar','gloves-polar','burst-polar'],amount:jackpot}
 };
 async function developerGift(value){
   if(data.dev!==true||!window.crypto?.subtle||!/^([A-Z0-9]){12,30}$/.test(value))return null;
   const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)));
   const key=Array.from(sum,x=>x.toString(16).padStart(2,'0')).join('');
   if(key==='759274aeea3d7b324116e3d777a1465da44f8bf94ec4990544adae9fd39b3471')return founder;
   if(key==='ba8f93e74b2044d2d289c521e6b4022b51e8a7a965643606c1299f494d0b47a8')return polar;
   return null;
 }
 const input=$('pr-code'), status=$('pr-status'), form=$('pr-form'), log=$('pr-log');
 const redeemed = profile => Array.isArray(profile.promos) ? profile.promos : [];
 function message(s,kind=''){
   status.className=kind;
   status.textContent=s;
 }
 function render(){
   const list=rewards.filter(([code])=>redeemed(data).includes(code));
   $('pr-total').textContent=fmt(list.reduce((sum,[,amount])=>sum+amount,redeemed(data).includes(polar)?jackpot:0));
   log.replaceChildren();
   for(const [id,gift] of Object.entries(packages))if(data.dev===true&&redeemed(data).includes(id)){
      const item=document.createElement('span');item.textContent='✓ '+gift.title;log.appendChild(item);
   }
   if(!log.childElementCount&&!list.length){log.textContent='Здесь появятся твои активированные коды.';return}
   for(const [code,amount] of list){
     const item=document.createElement('span');
     item.textContent='✓ '+code;
     item.title='+'+fmt(amount)+' монет';
     log.appendChild(item);
   }
 }
 function hint(){message('Каждый код действует один раз в этом браузере.')}
 function show(){input.value='';hint();render()}
 input.oninput=hint;
 form.onsubmit=async e=>{
   e.preventDefault();
   const value=normalize(input.value);
   if(!value){message('Сначала введи код.','bad');input.focus();return}
   const reward=rewards.find(([code])=>normalize(code)===value);
   let special=false;
   if(!reward){try{special=await developerGift(value)}catch{}}
   if(!reward&&!special){message('Такого кода нет. Проверь буквы и цифры.','bad');return}
   const [code,amount]=reward||[special,packages[special].amount];
   try{
     const recent=JSON.parse(localStorage.getItem('rift:1')||'null');
     // Do not overwrite another tab's inventory or spend its balance twice.
     if(recent && (recent.coins!==data.coins || redeemed(recent).join()!==redeemed(data).join())){
       message('Профиль изменился в другой вкладке. Обнови страницу.','bad');return;
     }
     if(redeemed(data).includes(code)){message('Этот промокод уже активирован.','bad');return}
     const next={...data,coins:data.coins+amount,promos:[...redeemed(data),code]};
     if(special){
       const pieces=packages[code].items;
       if(data.dev!==true||!pieces.every(id=>byID[id]?.skin.exclusive))return;
       next.owned=Array.from(new Set([...data.owned,...pieces]));
       next.eq={...data.eq};
       for(const id of pieces)next.eq[byID[id].type]=id;
     }
     localStorage.setItem('rift:1',JSON.stringify(next));
     Object.assign(data,next);
   }catch{
     message('Не удалось сохранить награду. Разреши хранение данных и повтори.','bad');return
   }
   input.value='';input.blur();refresh();render();
   message(code===polar?'Надеты нож, перчатки и P-93 «Полярная ночь» · +5 000 000 монет':special?'Надеты «Первый клинок» и перчатки «Красная нить»':'Начислено +'+fmt(amount)+' монет','ok');
   Sfx.play('click');
 };
 window.Promo={show};
})();
