// Career totals live in the existing player profile. Older matches also count.
(() => {
 'use strict';
 const goals=[
  {id:'wins50',name:'Чемпион',icon:'rank',text:'Выиграй 50 матчей',stat:1,need:50,reward:150000},
  {id:'match1',name:'Дебют',icon:'shield',text:'Заверши первый матч',stat:0,need:1,reward:2500},
  {id:'kills25',name:'Стрелок',icon:'zoom',text:'Устрани 25 соперников',stat:2,need:25,reward:5000},
  {id:'wins5',name:'Победитель',icon:'rank',text:'Выиграй 5 матчей',stat:1,need:5,reward:12500},
  {id:'kills250',name:'Ветеран',icon:'cross',text:'Устрани 250 соперников',stat:2,need:250,reward:25000},
  {id:'match30',name:'Марафон',icon:'shield',text:'Заверши 30 матчей',stat:0,need:30,reward:50000}
 ];
 const records=p=>Array.isArray(p.claimedGoals)?p.claimedGoals:[];
 const claimed=q=>records(data).includes(q.id);
 const score=q=>Math.min(q.need,Math.max(0,Number(data.stats[q.stat])||0));
 const ready=q=>!claimed(q)&&score(q)>=q.need;
 function update(){
   const count=goals.filter(ready).length;
   $('goal-tab').classList.toggle('has-prize',count>0);
   return count;
 }
 function show(){
   update();
   $('gl-count').textContent=goals.filter(claimed).length+' / '+goals.length;
   $('gl-list').innerHTML=goals.map(q=>{
     const done=claimed(q),value=score(q);
     return `<article class="goal-card${done?' claimed':''}">
      <div class="gl-mission">${ico(q.icon)}<div><h3>${q.name}</h3><span>${q.text}</span></div></div>
      <div class="gl-progress"><progress value="${value}" max="${q.need}" aria-label="${q.text}"></progress><span>${value} / ${q.need}</span></div>
      <div class="gl-foot"><b>${coin} ${fmt(q.reward)}</b><button data-claim="${q.id}" ${ready(q)?'':'disabled'}>${done?'Получено':ready(q)?'Забрать':'В процессе'}</button></div>
     </article>`;
   }).join('');
 }
 $('gl-list').onclick=e=>{
   const id=e.target.closest('[data-claim]')?.dataset.claim;
   const q=goals.find(q=>q.id===id);
   if(!q||!ready(q))return;
   try{
     const current=JSON.parse(localStorage.getItem('rift:1')||'null');
     if(current&&(current.coins!==data.coins||records(current).join()!==records(data).join())){
       notice('Профиль обновился. Перезагрузи игру.');return;
     }
     const next={...data,claimedGoals:[...records(data),q.id],coins:data.coins+q.reward};
     localStorage.setItem('rift:1',JSON.stringify(next));Object.assign(data,next);
   }catch{notice('Для награды разреши сохранение в браузере.');return}
   refresh();show();notice('Получено +'+fmt(q.reward)+' монет');Sfx.play('buy');
 };
 window.Goals={update,show};update();
})();
