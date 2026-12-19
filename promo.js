// Public rewards, stored with the same local game profile as the inventory.
(() => {
 'use strict';
 const rewards = [
   ['TEMARUSH-250K',250000],
   ['NEYMRIS-500K',500000],
   ['RUSH-1M',1000000]
 ];
 const normalize = s => s.toUpperCase().replace(/[\s\u2010-\u2015\u2212-]/g,'');
 const input=$('pr-code'), status=$('pr-status'), form=$('pr-form'), log=$('pr-log');
 const redeemed = profile => Array.isArray(profile.promos) ? profile.promos : [];
 function message(s,kind=''){
   status.className=kind;
   status.textContent=s;
 }
 function render(){
   const list=rewards.filter(([code])=>redeemed(data).includes(code));
   $('pr-total').textContent=fmt(list.reduce((sum,[,amount])=>sum+amount,0));
   log.replaceChildren();
   if(!list.length){log.textContent='Здесь появятся твои активированные коды.';return}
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
 form.onsubmit=e=>{
   e.preventDefault();
   const value=normalize(input.value);
   if(!value){message('Сначала введи код.','bad');input.focus();return}
   const reward=rewards.find(([code])=>normalize(code)===value);
   if(!reward){message('Такого кода нет. Проверь буквы и цифры.','bad');return}
   const [code,amount]=reward;
   try{
     const recent=JSON.parse(localStorage.getItem('rift:1')||'null');
     // Do not overwrite another tab's inventory or spend its balance twice.
     if(recent && (recent.coins!==data.coins || redeemed(recent).join()!==redeemed(data).join())){
       message('Профиль изменился в другой вкладке. Обнови страницу.','bad');return;
     }
     if(redeemed(data).includes(code)){message('Этот промокод уже активирован.','bad');return}
     const next={...data,coins:data.coins+amount,promos:[...redeemed(data),code]};
     localStorage.setItem('rift:1',JSON.stringify(next));
     Object.assign(data,next);
   }catch{
     message('Не удалось сохранить награду. Разреши хранение данных и повтори.','bad');return
   }
   input.value='';input.blur();refresh();render();
   message('Начислено +'+fmt(amount)+' монет','ok');
   Sfx.play('click');
 };
 window.Promo={show};
})();
