// First person geometry. Meshes are built on equip, then only rigid transforms change.
// Dimensions below are in millimetres. +Y up, -Z towards the target.
(() => {
'use strict';
const {cos,sin,PI,hypot}=Math,TAU=PI*2;
const metal=11,rubber=12,fabric=13,lit=5,black='#10151c',carbon='#222a34',steel='#4c5869',edge='#87929e',slot='#090e15';
const unit=v=>{const n=hypot(...v)||1;return v.map(x=>x/n)};
const diff=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const meters=([x,y,z])=>[x*.001,y*.001,z*.001];
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const stamp=s=>s.base+s.accent+s.trim+s.pattern;
const barrels={rifle:-539,carbine:-435,smg:-364,vector:-391,dmr:-611,
  shotgun:-589,lmg:-606,scout:-636,sniper:-716,pistol:-154,burst:-202,heavy:-208};
function tools(m) {
  function face(p,q,r,s,color,t=metal) {
    const n=unit(cross(diff(q,p),diff(r,p)));
    m.quad(meters(p),meters(q),meters(r),meters(s),color,t,n);
  }
  function box(x,y,z,w,h,d,color,t=metal,pitch=0,roll=0,yaw=0) {
    m.box(x*.001,y*.001,z*.001,w*.001,h*.001,d*.001,color,yaw,pitch,roll,t);
  }
  function shell(rows,color,t,caps=true) {
    for(let k=1;k<rows.length;k++){
      const a=rows[k-1],b=rows[k];
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        face(a[i],a[j],b[j],b[i],color,t);
      }
    }
    if(!caps)return;
    for(const ring of [rows[0].slice().reverse(),rows.at(-1)])
      for(let i=1;i<ring.length-1;i+=2)
        face(ring[0],ring[i],ring[i+1],ring[i+2]||ring[0],color,t);
  }
  function casing(x,y,z,w,h,d,r,color,t=metal){
    const u=w/2,v=h/2;
    const outline=[[-u+r,-v],[u-r,-v],[u,-v+r],[u,v-r],[u-r,v],[-u+r,v],[-u,v-r],[-u,-v+r]];
    shell([-1,1].map(s=>outline.map(([a,b])=>[x+a,y+b,z+s*d/2])),color,t);
  }
  // Loft a chamfered cylinder / glove joint through several elliptical sections.
  function tube(a,b,r,color,t=metal,n=10,profile=null) {
    const d=diff(b,a),axis=unit(d);
    const u=unit(cross(Math.abs(axis[1])<.9?[0,1,0]:[1,0,0],axis)),v=cross(axis,u);
    const rows=(profile||[[0,1],[1,1]]).map(([z,p,q=p])=>Array.from({length:n},(_,i)=>{
      const x=cos(TAU*i/n)*r*p,y=sin(TAU*i/n)*r*q;
      return a.map((k,j)=>k+d[j]*z+u[j]*x+v[j]*y);
    }));
    shell(rows,color,t);
  }
  function screw(x,y,z,r=3){
    tube([x+1,y,z],[x-1,y,z],r,steel,metal,8);
    tube([x-1,y,z],[x-1.6,y,z],r*.53,slot,rubber,6);
  }
  return {box,tube,face,casing,screw};
}
// Multi-layer side plate with chamfer decals that follow the equipped finish.
function plate(g,s,x,y,z,w,h) {
  const {face,box}=g;
  const stripe=(a,b,d,color,k=0)=>{
    const l=x-.25-k*.13;
    face([l,y+h*.5,z+a*w],[l,y+h*.5,z+(a+d)*w],
         [l,y-h*.5,z+(b+d)*w],[l,y-h*.5,z+b*w],color,metal);
  };
  if(s.pattern>=8){
    stripe(-.48,-.23,.26,s.accent);
    stripe(-.32,-.08,.04,s.trim,1);
    stripe(.025,-.14,.135,s.trim,1);
    stripe(.27,.12,.19,s.accent);
    stripe(.19,.04,.025,s.trim);
  }else if(s.pattern%3===0){
    for(let i=-1;i<=1;i++)stripe(i*.15-.09,i*.15+.09,.07,s.accent);
  }else{
    const j=s.pattern%2?.15:-.15;
    stripe(-.17-j,-.17+j,.28,s.accent);
    stripe(.16-j,.16+j,.035,s.trim);
    stripe(.24-j,.24+j,.06,s.accent);
  }
  box(x-.2,y-h*.47,z,.75,h*.055,w*.98,s.trim);
}
function rail(g,y,z,count,w) {
  g.casing(0,y,z,w-4,6,9*count,1.5,black);
  for(let i=0;i<count;i++)g.casing(0,y+3,z+(i-.5*(count-1))*9,w,5,5,1.4,steel);
}
function optic(g,s,type){
  const {tube,casing,box,face}=g;
  const scope=type==='scout'||type==='sniper',compact=type==='smg'||type==='vector';
  const y=compact?62:76,r=compact?16:type==='sniper'?31:25;
  const a=scope?-218:compact?-97:-132,b=scope?34:compact?-65:-30;
  const p=(angle,z,radius)=>[sin(angle)*radius,y+cos(angle)*radius,z];
  for(let i=0;i<20;i++){
    const u=i*TAU/20,v=(i+1)*TAU/20;
    face(p(u,b,r+5),p(v,b,r+5),p(v,a,r+5),p(u,a,r+5),s.base);
    face(p(u,a,r),p(v,a,r),p(v,b,r),p(u,b,r),black,rubber);
    for(let j of [a,b])face(p(u,j,r),p(v,j,r),p(v,j,r+5),p(u,j,r+5),carbon);
    face(p(u,b+.3,r+1),p(v,b+.3,r+1),p(v,b+.3,r+2),p(u,b+.3,r+2),s.accent);
  }
  for(const z of [a+9,b-11]){
    casing(0,43,z,45,19,17,5,carbon);
    for(const d of [-1,1])box(d*20,42,z,6,9,10,steel);
  }
  if(scope){
    tube([0,y,a],[0,y,b-4],r,'#192639',metal,20);
    tube([0,y,b-4],[0,y,b-3],r*.84,'#345278',metal,20);
    tube([0,y,b-3],[0,y,b-2],r*.65,'#1b2434',metal,20);
    box(0,y,b-1,r*1.6,.8,1,edge);box(0,y,b-1,.8,r*1.6,1,edge);
    box(0,y,b,3,3,1,'#ff5537',lit);
    for(const z of [a+10,b-25])tube([0,y,z],[0,y,z+14],r+7,black,metal,16);
    tube([0,y,a-27],[0,y,a+4],r+10,carbon,metal,16);
    tube([0,y,a-23],[0,y,a-19],r+11,s.accent,metal,16);
  }
  if(!compact){
    tube([0,y+r,-77],[0,y+r+20,-77],15,carbon,metal,14);
    tube([0,y+r+13,-77],[0,y+r+16,-77],16,s.accent,metal,14);
    tube([-r,y,-77],[-r-19,y,-77],15,black,metal,14);
    tube([-r-19,y,-77],[-r-21,y,-77],12,steel);
    box(-r-22,y,-77,2,2,14,slot);
  }
}
function rifle(g,s,type) {
  const {box,casing,tube,screw}=g;
  const compact=type==='smg'||type==='vector',shotgun=type==='shotgun';
  const short=type==='carbine'||compact,muzzle=barrels[type];
  // Upper and lower receiver, charging handle, pins, selector.
  casing(0,1,-57,52,54,230,9,s.base);
  casing(0,-29,-62,45,24,183,5,carbon,rubber);
  casing(0,4,51,53,52,16,10,carbon);
  casing(0,3,61,45,39,7,9,black);
  casing(0,2,68,35,34,10,7,steel);
  tube([0,2,71],[0,-3,241],15,carbon,rubber,12);
  casing(0,-6,158,48,57,109,12,s.base,rubber);
  casing(0,-7,112,51,61,9,10,s.accent);
  casing(0,27,40,78,10,17,3,black);
  for(const i of [-1,1]){
    casing(i*33,27,40,12,12,20,3,steel);
    box(i*33,27,50,6,3,.8,s.trim);
    box(i*25,-14,-56,4,7,180,carbon);
    box(i*25,-14,-40,4.4,1.6,94,s.accent);
    box(i*23.5,19,-68,4,3.8,194,s.accent);
  }
  box(-26.2,3,-49,2.1,18,173,s.base,rubber);
  plate(g,s,-27.5,3,-48,141,16);
  box(-28,-7,11,4,3,36,black);
  screw(-28,3,32,4);screw(-28,4,-125,4);screw(-28,-16,-36,3);
  tube([-26,-20,11],[-31,-20,11],8,black);
  box(-32,-22,3,4,5,21,steel,metal,-.3);
  box(-30,-28,11,2,2,2,'#ee4723',lit);
  box(-27.5,4,-145,4,27,24,black);
  for(let j=0;j<4;j++)box(-30,-5+j*5,-145,1.7,2,21,steel);
  // Grip and trigger, flared magazine well.
  box(0,-82,6,34,111,42,black,rubber,-.22);
  box(0,-55,-28,14,47,5,carbon,metal,.18);
  box(0,-75,-51,18,6,72,black);
  box(0,-52,-76,15,40,8,carbon);
  if(!shotgun){
    casing(0,-40,-117,50,37,77,5,s.base,rubber);
    casing(0,-59,-117,52,8,79,3,black);
    screw(-25,-39,-143);
  }
  if(type==='vector'){
    casing(0,-68,-101,68,85,110,12,s.base);
    casing(0,-108,-101,70,19,110,5,steel);
    for(let i=0;i<5;i++)box(-34,-70,-65-i*17,2,40,9,black);
  }
  if(type==='lmg'){
    casing(0,2,-86,75,63,159,9,s.base);
    casing(0,25,-86,77,10,155,4,steel);
    box(-39,24,-86,4,4,136,s.accent);
    for(let i=0;i<8;i++){
      const x=-35-i*12,y=10-i*i*1.56;
      tube([x,y,-122],[x,y,-56],7,'#ba853a',metal,8);
      tube([x,y,-95],[x,y,-81],8,carbon,metal,8);
      tube([x,y,-56],[x,y,-53],7,'#ffd680',metal,8);
      tube([x,y,-53],[x,y,-52],3,'#81502b',metal,6);
    }
  }
  if(shotgun){
    tube([0,5,-168],[0,5,muzzle],15,steel,metal,12);
    tube([0,-26,-168],[0,-26,muzzle+43],13,carbon,metal,12);
    tube([0,5,muzzle+24],[0,5,muzzle+36],16,s.accent);
    box(0,22,muzzle+31,8,19,11,black);
    box(0,32,muzzle+31,5,5,12,'#fc5c25',lit);
    for(let i=0;i<5;i++){
      const z=-118+i*22;
      tube([-35,-25,z],[-35,23,z],9,'#932e1c',rubber,8);
      tube([-35,14,z],[-35,25,z],9.5,'#c89042',metal,8);
      tube([-35,25,z],[-35,26,z],4,carbon,metal,6);
      box(-36,-6,z,21,11,22,black);
    }
    rail(g,30,-67,12,24);
    for(const d of [-1,1])box(11*d,37,-14,5,15,12,black);
    return;
  }
  // Octagonal ventilated forend.
  const len=compact?120:short?151:222,middle=-175-len/2,end=-175-len;
  casing(0,0,-169,58,60,14,11,black);
  casing(0,0,middle,54,53,len,11,s.base);
  casing(0,0,end,56,55,9,10,steel);
  for(const i of [-1,1]){
    for(let j=0;j<(compact?3:short?4:6);j++){
      const z=-196-j*35;
      box(26.9*i,8,z,1.6,9,26,slot);
      box(27.5*i,3.5,z,1.2,1.3,25,steel);
      box(26.9*i,-8,z,1.3,7,24,slot);
    }
    box(i*20,23,middle,3,3,len-5,s.accent);
  }
  casing(0,0,end+20,56,55,11,11,s.accent);
  rail(g,30,-61,24,25);
  rail(g,29,middle,compact?12:short?16:23,23);
  // Barrel, sight post and brake.
  tube([0,0,end+2],[0,0,muzzle+40],11,black);
  tube([0,0,end-5],[0,0,end-35],16,carbon);
  tube([0,0,muzzle],[0,0,muzzle+66],17,carbon,metal,12,[[0,.84],[.06,1],[.72,1],[.82,.79],[1,.79]]);
  for(let i=0;i<3;i++)tube([0,0,muzzle+8+13*i],[0,0,muzzle+13+13*i],17.4,slot);
  tube([0,0,muzzle+49],[0,0,muzzle+56],15,s.accent);
  if(type==='carbine'||type==='vector'){
    tube([0,0,muzzle-3],[0,0,muzzle+89],21,carbon,metal,12);
    for(let i=0;i<5;i++)tube([0,0,muzzle+4+i*12],[0,0,muzzle+9+i*12],21.5,black,metal,12);
    tube([0,0,muzzle+70],[0,0,muzzle+78],22,s.trim,metal,12);
  }
  if(compact||type==='dmr'||type==='scout'||type==='sniper'){
    optic(g,s,type);
    return;
  }
  casing(0,38,end+8,26,10,17,3,black);
  for(const i of [-1,1])box(i*8,46,end+8,4,13,11,steel);
  box(0,46,end+8,3,11,5,black);
  // Open reflex housing. The HUD reticle looks through its optical axis.
  casing(0,43,-69,55,20,84,4,carbon);
  casing(0,52,-69,50,8,72,3,black);
  for(const i of [-1,1]){
    casing(i*24,72,-70,8,42,44,2,black);
    casing(i*25,72,-64,8,42,31,2,steel);
    box(i*21.4,73,-46.5,1.7,32,3,s.accent);
    box(i*18,93,-70,9,21,43,black,metal,0,i*.8);
    box(i*10,49,-27,4,2,1.5,'#91efca',lit);
  }
  casing(0,99,-70,32,8,43,2,black);
  casing(0,100,-64,30,7,29,2,steel);
  box(0,97,-47,27,1.6,2,s.accent);
  tube([-26,64,-68],[-38,64,-68],11,carbon,metal,12);
  tube([-37,64,-68],[-39,64,-68],8,black);
  box(-39.5,64,-68,1.4,2,10,edge);
  screw(-28,44,-45,5);screw(-28,44,-95,5);
  box(0,41,-26,21,2.8,4,s.accent);
}
function pistol(g,s,type,slide) {
  const {box,casing,tube,screw}=g;
  const heavy=type==='heavy',burst=type==='burst';
  const muzzle=heavy?-203:burst?-179:-149,w=heavy?45:39,z=(muzzle+54)/2,len=54-muzzle;
  if(!slide){
    casing(0,-29,z+2,w-1,27,len-10,6,carbon,rubber);
    casing(0,-40,-97,w-4,9,65,3,steel);
    box(0,-94,14,w-1,132,51,black,rubber,-.23);
    box(0,-49,39,w+3,28,21,carbon,rubber,-.25);
    for(let i=0;i<4;i++)box(0,-48,-74-i*13,29,6,8,carbon);
    for(let i of [-1,1]){
      box(i*(w/2-.6),-27,-14,5,7,82,s.base);
      box(i*(w/2-1),-33,-25,4,2,63,s.accent);
    }
    for(let i=0;i<3;i++)box(-w/2-2,-26,-5+i*6,3,8,3,steel);
    screw(-w/2-1,-29,22,4);screw(-w/2,-27,-51);
    box(0,-59,-58,17,40,7,black,rubber,.21);
    box(0,-79,-39,18,6,58,black);
    box(0,-57,-27,9,27,6,steel,metal,.27);
    tube([0,2,muzzle-5],[0,2,muzzle+68],13,steel,metal,12);
    if(burst)tube([0,2,muzzle-23],[0,2,muzzle-3],15,carbon,metal,12);
    return;
  }
  casing(0,3,z,w,43,len,7,s.base);
  casing(0,3,muzzle+2,w+.4,43.4,6,7,black);
  casing(0,3,muzzle+10,w+.4,43.4,4,7,s.accent);
  // Exposed breech and channel along the crown.
  casing(0,21,-24,w-7,10,57,4,black);
  box(0,26,-24,w-15,1.3,49,steel);
  for(let i=0;i<3;i++)box(0,24.5,-68-i*22,14,1.2,15,slot);
  for(const i of [-1,1]){
    box(i*(w/2-10),24.7,-88,2,1.8,66,s.accent);
    box(i*(w/2-2),-11,z,5,3,len-30,s.accent);
    for(let j=0;j<(heavy?7:5);j++){
      const side=i*w/2;
      box(side,3,18+j*6,1.5,26,3.8,black,metal,.27);
      box(side+i*.5,3,19.5+j*6,1,25,1.3,steel,metal,.27);
    }
    box(i*w/2,3,muzzle+26,1,23,11,black);
    box(i*(w/2+.1),3,muzzle+26,1,23,3,s.accent);
  }
  plate(g,s,-w/2-.4,3,-49,105,24);
  // Recessed back plate and tritium sights.
  casing(0,3,54,w-6,34,4,6,black);
  casing(0,3,56,w-12,30,3,5,carbon);
  for(const i of [-1,1]){
    box(i*4.4,4,58,3,13,1.2,s.accent,metal,0,i*.7);
    box(i*4.4,0,58,2,12,1.2,s.trim,metal,0,i*.7);
    casing(i*11,30,37,11,14,17,2,carbon);
    tube([i*10,32,45],[i*10,32,46],2.2,'#b3ffb3',lit,8);
  }
  tube([0,-8,57],[0,-8,59],3,steel,metal,8);
  box(0,26,37,34,4,16,black);
  casing(0,30,muzzle+23,6,13,14,1.2,black);
  box(0,33,muzzle+23,3.8,5,15,'#ffb355',lit);
  if(heavy){
    for(let i of [-1,1])box(i*8,26,-115,6,5,142,steel);
    casing(0,3,muzzle+32,w+1,44,13,7,s.accent);
  }
}
function magazine(g,s,type,side) {
  const {casing,box}=g;
  if(side){
    box(0,-126,22,32,89,44,carbon,metal,-.23);
    casing(0,-161,30,43,12,54,4,s.base,rubber);
    box(0,-157,30,43,2,51,s.accent);
  }else if(type==='shotgun'){
    casing(0,-11,-280,59,64,160,14,s.base,rubber);
    for(let i=0;i<9;i++)casing(0,-11,-348+i*17,62,68,8,15,black,rubber);
    casing(0,-11,-357,61,66,8,14,s.accent);
  }else if(type==='lmg'){
    casing(-25,-104,-110,179,128,134,16,s.base,rubber);
    for(let i=0;i<6;i++)box(-115,-108,-59-i*20,5,80,11,black);
    casing(-25,-158,-110,184,19,136,6,carbon);
    box(-25,-121,-42,141,7,3,s.accent);
  }else if(type==='vector'||type==='smg'){
    casing(0,-142,-115,30,169,39,4,black);
    casing(0,-220,-115,36,13,45,5,s.accent);
  }else{
    box(0,-116,-124,37,132,63,carbon,rubber,.11);
    for(let i=0;i<3;i++)box(-18,-120,-104-i*19,4,101,12,black,rubber,.11);
    box(-20,-118,-123,1.9,68,6,steel,metal,.11);
    casing(0,-169,-130,42,19,73,4,s.base,rubber);
    casing(0,-180,-130,43,6,73,2.5,s.accent);
  }
}
function muzzleFlash(g,phase) {
  const {face,tube}=g;
  for(let j=0;j<9;j++){
    const a=TAU*(j+.21*phase)/9,r=(j%3===phase?93:48)+17*sin(j*27);
    const p=(R,d,z)=>[cos(a+d)*R,sin(a+d)*R,z];
    face(p(0,0,0),p(19,-.6,-22),p(r,0,-102+32*cos(j*19)),p(19,.6,-22),'#ffc249',lit);
    face(p(1,0,4),p(12,-.56,-8),p(r*.74,0,-82+32*cos(j*19)),p(12,.6,-8),'#fff5b4',lit);
  }
  tube([0,0,3],[0,0,-140],25,'#fffdec',lit,8,[[0,.54],[.23,1.1],[1,.06]]);
}
// Articulated gloves: swept forearms, leather palms, separate phalanges and hard guards.
function hands(g,s,kind) {
  const {tube,box}=g, {base,accent,trim}=s;
  const round=[[0,.64],[.16,1],[.77,.98],[1,.59]];
  function finger(a,b,c,r) {
    tube(a,b,r,base,fabric,8,round);
    tube(b,c,r*.93,carbon,rubber,8,round);
  }
  function sleeve(a,b) {
    const point=t=>a.map((v,i)=>v+(b[i]-v)*t);
    tube(a,b,49,'#303a47',fabric,10,[[0,1.42],[.46,1.23],[.68,1.18],[.8,1.04],[1,.76]]);
    for(const i of [0,.16,.28]){
      tube(point(.44+i),point(.58+i),62-31*i,'#34414e',fabric,10,[[0,.96],[.41,1.04],[.92,.94],[1,.78]]);
    }
    tube(point(.81),point(.986),47,black,rubber,10);
    tube(point(.834),point(.946),48,base,fabric,10);
    tube(point(.86),point(.887),48.8,accent,rubber,10);
    tube(point(.945),point(.962),47.8,trim,rubber,10);
    tube(point(.95),point(1.055),38,carbon,fabric,10);
  }
  function badge(origin,normal) {
    const n=unit(normal),u=unit(cross([0,1,0],n)),v=cross(n,u);
    const p=(a,b,h)=>origin.map((x,i)=>x+a*u[i]+b*v[i]+h*n[i]);
    tube(p(0,0,-13),p(0,0,1),20,black,rubber,6);
    tube(p(0,0,1),p(0,0,3),17,accent,rubber,6);
    tube(p(0,0,3),p(0,0,4),14,base,fabric,6);
    for(const j of [-1,1]){
      tube(p(9*j,-1,5),p(0,6,5),2,trim,rubber,5);
      tube(p(6*j,-6,5),p(0,-1,5),2,accent,rubber,5);
    }
  }
  if(kind==='front'){
    // Thumb-over support grip, left elbow below the sightline.
    const wrist=[-72,-53,-199];
    sleeve([-303,-211,80],wrist);
    tube(wrist,[-37,-31,-282],45,base,fabric,10,[[0,.88,.86],[.53,1.06,1],[.88,.97,.9],[1,.67,.67]]);
    tube([-67,-33,-207],[-59,-6,-261],28,carbon,rubber,9,round);
    tube([-74,-10,-240],[-46,6,-275],18,base,fabric,9);
    for(let i=0;i<4;i++){
      const z=-287+i*21,y=-24-i*5,x=-38-i*7;
      finger([x,y,z],[-8,-39,z],[26,-26,z-2],11);
      tube([x-9,y+8,z],[x-24,y-5,z],12,black,rubber,8,round);
      tube([x-10,y+11,z],[x-25,y-2,z],9.5,accent,rubber,8,round);
    }
    finger([-55,-5,-249],[-38,10,-286],[-22,19,-323],15);
    tube([-51,12,-274],[-39,18,-293],10,accent,rubber,8,round);
    tube([-60,-1,-228],[-59,3,-250],10,trim,rubber,6,round);
    // Analogue dial grounded in the wrist band, with luminous markers.
    const n=unit([-.54,.7,.42]),u=unit(cross([0,1,0],n)),v=cross(n,u);
    const p=(a,b,h)=>[-106,-34,-161].map((x,i)=>x+a*u[i]+b*v[i]+h*n[i]);
    tube(p(0,0,-10),p(0,0,13),24,black,rubber,16);
    tube(p(0,0,12),p(0,0,16),23,steel,metal,20);
    tube(p(0,0,16),p(0,0,17),20,slot,rubber,20);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      tube(p(14*cos(a),14*sin(a),17.6),p(18*cos(a),18*sin(a),17.6),.91,i%3===0?'#abf7df':trim,lit,4);
    }
    tube(p(0,0,18),p(7,6,18),1.25,'#b7fff5',lit,5);
    tube(p(0,0,18),p(-12,5,18),1.1,'#b7fff5',lit,5);
    tube(p(0,0,19),p(1,-15,19),.75,'#fe6d36',lit,4);
    return;
  }
  if(kind==='left'){
    // Left hand braces the pistol, thumb running beneath the controls.
    sleeve([-245,-209,202],[-54,-96,35]);
    tube([-54,-96,35],[-39,-78,-25],42,base,fabric,10,round);
    for(let i=0;i<4;i++){
      const y=-78-i*16;
      finger([-45,y,-16+i*7],[-23,y,-38+i*5],[18,y,-38+i*4],10.7);
      tube([-46,y,-17+i*5],[-57,y,3+i*5],9.3,carbon,rubber,8,round);
      tube([-53,y,-12+i*5],[-60,y,1+i*5],7,accent,rubber,8,round);
    }
    finger([-54,-73,15],[-41,-50,-15],[-25,-39,-60],14);
    tube([-48,-45,-16],[-40,-40,-35],9,accent,fabric,8,round);
    tube([-62,-67,21],[-51,-60,-5],8,trim,rubber,8,round);
    badge([-80,-56,21],[-.65,.64,.4]);
    return;
  }
  if(kind==='offhand'){
    sleeve([-181,-197,258],[-42,-28,36]);
    tube([-42,-28,36],[-11,3,-35],41,base,fabric,10,round);
    for(let i=0;i<4;i++){
      const x=-43+i*21;
      finger([x,10,-38],[x+12,8,-76+i*4],[x+17,-6,-95+i*4],11);
      tube([x,14,-42],[x-7,18,-6],11,black,rubber,8,round);
      tube([x,20,-42],[x-7,24,-17],8.3,accent,rubber,8,round);
    }
    finger([2,-13,13],[25,-7,-19],[56,-5,-46],14);
    badge([-3,19,17],[.57,.71,.4]);
    return;
  }
  const blade=kind==='blade';
  sleeve([212,-218,241],[49,-94,56]);
  tube([49,-94,56],[32,-68,-5],44,base,fabric,10,round);
  tube([28,-87,53],[8,-67,29],32,base,fabric,9,round);
  for(let i=0;i<4;i++){
    const y=-55-i*19,z=(i-1)*3;
    if(!blade&&!i){
      finger([26,-55,4],[22,-59,-31],[3,-59,-36],10);
    }else{
      finger([28,y,z],[4,y,z-29],[-20,y,z-10],11);
    }
    tube([38,y,-8],[52,y,25],11,black,rubber,8,round);
    tube([42,y,-8],[56,y,18],9,accent,rubber,8,round);
  }
  finger([7,-62,43],[-17,-54,16],[-28,-49,-23],14);
  tube([-10,-54,33],[-26,-47,4],10.5,accent,fabric,9,round);
  box(23,-61,56,28,5,6,trim,rubber,0,-.22);
  if(blade)badge([85,-72,40],[.95,.24,.14]);
}
function blade(g,s) {
  const {tube,box,face}=g;
  tube([0,-149,0],[0,-25,0],17,black,rubber,10);
  tube([0,-154,0],[0,-142,0],19,steel);
  for(let i=0;i<9;i++)tube([0,-136+i*12,0],[0,-132+i*12,0],18,s.base,rubber,10);
  tube([0,-37,0],[0,-25.5,0],21,s.accent);
  box(0,-21,0,17,12,79,carbon);
  box(0,-16,0,17.4,4,78,s.trim);
  box(0,-27,24,16,10,30,s.base,metal,-.32);
  // Knife bevel and swedge meet on a thin central ridge.
  for(const d of [-1,1]){
    const f=(a,b,c,e,color)=>d>0?face(a,b,c,e,color):face(e,c,b,a,color);
    const pt=(x,y,z)=>[d*x,y,z];
    const rows=[[-16,-26,-17,-5,18],[29,-26,-17,-5,18],[123,-21,-13,-2,18],[167,-11,-4,4,17],[218,17,17,17,17]]
      .map(([y,l,r,b,h])=>[pt(0,y,l),pt(3,y,r),pt(4.5,y,b),pt(2,y,h),pt(0,y,h)]);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const a=rows[j],b=rows[j+1];
      f(a[i],b[i],b[i+1],a[i+1],[j===3?'#edffff':'#bacbd6',s.accent,s.base,steel][i]);
    }
    for(let j=0;j<5;j++){
      const y=20+j*17;
      f(pt(5,y+4,-5),pt(5,y+10,-5),pt(3.2,y+22,15),pt(3.2,y+(j===2?9:16),15),j===2?s.trim:s.accent);
    }
  }
  for(let j=0;j<7;j++)box(0,11+j*7,18,5,3.8,5,black,metal,.31);
}
const fallback={base:'#364251',accent:'#19232e',trim:'#788b9b',pattern:0};
window.drawView8=function(state,part,aspect){
  const {type,skin=fallback,gloves=fallback,time=0,bob=0,kick=0,flash=0,reload=0,swing=0,equip=1}=state;
  const knife=type==='knife',side=type==='pistol'||type==='burst'||type==='heavy';
  if(!knife&&!Object.hasOwn(barrels,type))return false;
  const scope=type==='sniper'||type==='scout',pump=type==='shotgun';
  if(scope&&state.ads>.8)return false;
  const ads=knife?0:ease(state.ads||0);
  const sway=1-.96*ads,phase=state.phase??time*9;
  const width=Math.min(1,aspect/1.76);
  const moveX=sin(phase)*bob,moveY=cos(phase*2)*bob;
  const draw=1-ease(equip*1.25),catchUp=sin(PI*clamp((equip-.52)/.48));
  const cut=sin(PI*clamp(swing));
  const mag=ease((reload-.16)/.23)-ease((reload-.53)/.22);
  const pumpBack=pump?54*sin(PI*clamp((.9-kick)*1.23)):0;
  const lift=ease(reload/.22)-ease((reload-.72)/.28);
  const gun=type+stamp(skin),hand=stamp(gloves);
  let x=width*(knife?161:side?133:145)*(1-ads)+sway*moveX*7-46*draw-196*cut;
  const axis=side?44:pump?50:type==='smg'||type==='vector'?62:76;
  let y=(knife?-94:side?-94:scope?-146:-132)*(1-ads)-axis*ads+
        (sin(time*2.7)*1.6+moveY*3.4)*sway-167*draw+9*catchUp-25*lift;
  let z=(knife?-393:side?-304:-311)+(side?-77:-14)*ads+kick*14-draw*44-118*cut;
  let yaw=(knife?-1.35:side?.235:.115)*(1-ads)+lift*.36+cut*.49;
  let pitch=(knife?-.26:side?.025:.044)*(1-ads)+kick*(knife?0:side?.182:scope||pump?.137:.084)-
            draw*.48+catchUp*.054+(side?.26:.15)*lift;
  let roll=(knife?-.46:side?-.15:-.055)*(1-ads)+moveX*.027*sway+
           (knife?-1.17:.44)*draw-.06*catchUp-.88*lift+cut*1.54;
  const C=cos(roll),S=sin(roll),c=cos(pitch),s=sin(pitch),a=cos(yaw),b=sin(yaw);
  // Per-part offsets are in the animated weapon's local frame.
  function pose(key,fn,dx=0,dy=0,dz=0){
    const u=dx*C-dy*S,v=dx*S+dy*C,w=v*s+dz*c;
    part(key,m=>fn(tools(m)),.001*(x+u*a+w*b),.001*(y+v*c-dz*s),.001*(z+w*a-u*b),yaw,pitch,roll);
  }
  if(knife){
    pose(gun,g=>blade(g,skin));
    pose('blade'+hand,g=>hands(g,gloves,'blade'));
    part('off'+hand,m=>hands(tools(m),gloves,'offhand'),
      (-152*width+moveX*5-38*cut)*.001,(-137-moveY*5-50*cut-120*draw)*.001,-.368,-.19,-.01,-.32);
    return true;
  }
  if(side){
    pose(gun,g=>pistol(g,skin,type,false));
    pose(gun+'slide',g=>pistol(g,skin,type,true),0,0,31*kick*kick);
  }else pose(gun,g=>rifle(g,skin,type));
  pose('grip'+hand,g=>hands(g,gloves,'grip'));
  if(pump)pose('pump'+gun,g=>magazine(g,skin,type,side),0,0,pumpBack);
  else pose('mag'+gun,g=>magazine(g,skin,type,side),-24*mag,-230*mag,mag*(side?52:-27));
  pose((side?'left':'front')+hand,g=>hands(g,gloves,side?'left':'front'),
    -38*lift,-lift*(side?60:92)-mag*134,lift*(side?-25:143)+pumpBack);
  if(flash>0){
    const p=Math.floor(time*23)%3;
    pose('flash'+p,g=>muzzleFlash(g,p),0,side?2:0,barrels[type]);
  }
  return true;
};
})();
