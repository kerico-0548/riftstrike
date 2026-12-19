// Cañon Radio Observatory. Geometry and collision brushes share coordinates.
window.buildCanyon = function buildCanyon(geo) {
  const walls = [], spawns = [[], []], pi = Math.PI;
  const stucco = '#ecd2a2', lime = '#f9e3b9', fired = '#c66943', ochre = '#d99054';
  const ink = '#263743', steel = '#50616a', bronze = '#815444', sand = '#dbb889';
  const blue = '#188587', pale = '#5ab6af', gold = '#ffae27', white = '#fff2d6';
  const shade = '#ab8d78', dark = '#876e5d';
  let side = 1, seed = 193;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const point = ([x,y,z]) => [x * side,y,z * side];
  const q = (a,b,c,d,col,tex=0) => geo.quad(point(a),point(b),point(c),point(d),col,tex);
  const b = (x,y,z,w,h,d,col,tex=0,yaw=0,pitch=0,roll=0) =>
    geo.box(x*side,y,z*side,w,h,d,col,yaw+(side===1?0:pi),pitch,roll,tex);
  function flat(x,z,w,d,col,y=.007,tex=0) {
    const l=x-w/2, r=x+w/2, f=z-d/2, a=z+d/2;
    q([l,y,f],[l,y,a],[r,y,a],[r,y,f],col,tex);
  }
  function beam([x,y,z],[X,Y,Z],w,col) {
    const dx=X-x,dy=Y-y,dz=Z-z;
    b((x+X)/2,(y+Y)/2,(z+Z)/2,w,w,Math.hypot(dx,dy,dz)+.015,col,0,
      Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)));
  }
  function collision(x,z,w,d,h) {
    walls.push({x:x*side,z:z*side,w,d,h});
  }
  function shadow(x,z,w,d,h) {
    const l=x-w/2,r=x+w/2,f=z-d/2,a=z+d/2;
    const u=h*.6*side,v=h*.4*side,y=.015;
    const X=side===1?r:l, Z=side===1?a:f;
    q([l,y,Z],[l+u,y,Z+v],[r+u,y,Z+v],[r,y,Z],shade,1);
    q([X,y,f],[X,y,a],[X+u,y,a+v],[X+u,y,f+v],shade,1);
    flat(x,z,w+.14,d+.14,dark,.019,1);
  }
  function solid(x,z,w,d,h,col,tex=1) {
    collision(x,z,w,d,h);
    shadow(x,z,w,d,h);
    b(x,h/2,z,w,h,d,col,tex);
  }

  // Hand-cut sandstone profiles, wider near the valley floor.
  function mesa(x,y,z,rx,rz,h,near=false) {
    const rings = near ? [[0,1],[.28,.97],[.35,.93],[.71,.89],[.76,.84],[1,.81]]
                       : [[0,1],[.32,.93],[.42,.74],[.68,.7],[.73,.65],[1,.59]];
    const colors = near ? ['#a75839','#d18656','#c0613c','#e49161','#cb7144','#eea970']
                        : ['#a24e35','#c46b48','#b76042','#d97f56','#bf5e3b','#eba274'];
    const rim = [[-.78,-1],[-1,-.68],[-.98,.61],[-.7,1],[.66,.97],[.99,.63],[1,-.66],[.67,-1]];
    const heights = rim.map(()=>.96 + rand()*.07);
    let prev;
    for(let i=0;i<rings.length;i++) {
      const [v,s]=rings[i];
      const loop=rim.map(([u,t],j)=>[x+rx*s*u,y+h*v*heights[j],z+rz*s*t]);
      if(i) for(let j=0;j<8;j++){
        const n=(j+1)%8;
        q(prev[j],prev[n],loop[n],loop[j],colors[i-1]);
      }
      prev=loop;
    }
    for(let j=1;j<7;j++) q(prev[0],prev[j],prev[j+1],prev[0],colors[5]);
  }
  function cactus(x,y,z,h,turn=0) {
    const w=h*.125, stalk='#547c51', glow='#8caa60';
    const px=u=>x+u*Math.cos(turn),pz=u=>z-u*Math.sin(turn);
    b(x,y+h*.49,z,w,h*.98,w,stalk,0,turn);
    b(x,y+h*.985,z,w*.74,h*.05,w*.74,glow,0,turn);
    b(px(-w*.37),y+h*.55,pz(-w*.37),w*.22,h*.84,w*1.04,glow,0,turn);
    for(const k of [-1,1]){
      const level=y+h*(k===1?.39:.57), u=k*h*.23;
      b(px(u/2),level,pz(u/2),h*.31,w*.78,w*.76,stalk,0,turn);
      b(px(u),level+h*.128,pz(u),w*.86,h*.31,w*.84,stalk,0,turn);
      b(px(u),level+h*.29,pz(u),w*.65,w*.25,w*.63,glow,0,turn);
    }
  }

  // Concave parabolic reflector with a raised feed on four spars.
  function dish(x,y,z,r,az) {
    const cx=Math.cos(az),sz=Math.sin(az),e=.62,ce=Math.cos(e),se=Math.sin(e);
    const P=(u,v,t)=>[x+r*(u*cx-v*sz*se+t*sz*ce),y+r*(v*ce+t*se),z+r*(-u*sz-v*cx*se+t*cx*ce)];
    const at=(i,k,t)=>P(k*Math.cos(i*pi/8),k*Math.sin(i*pi/8),t);
    b(x,y-r*.41,z,r*.35,r*.98,r*.34,steel,4);
    b(x,y-r*.79,z,r*.99,r*.27,r*.87,ink);
    const hub=P(0,0,-.17), feed=P(0,0,.92);
    beam(hub,P(0,0,.015),r*.24,steel);
    for(let i=0;i<16;i++){
      const j=i+1, rim=at(i,1,.28), rim2=at(j,1,.28);
      const p=at(i,.57,.09),p2=at(j,.57,.09);
      q(P(0,0,0),p,p2,P(0,0,0),i%4===0?'#d4d7cf':'#eae6d9');
      q(p,rim,rim2,p2,i%4===0?'#eef0e5':'#fff8e6');
      q(rim,at(i,1,.22),at(j,1,.22),rim2,'#90a2a4');
      q(hub,at(j,1,.22),at(i,1,.22),hub,i%2?'#9aa7a7':'#859598');
      if(i%4===1) beam(at(i,.85,.22),feed,.043*r,steel);
      if(i%2===0) beam(hub,at(i,.98,.18),r*.035,steel);
    }
    beam(P(0,0,.8),P(0,0,1.03),r*.15,ink);
    beam(P(0,0,1.03),P(0,0,1.09),r*.18,gold);
  }
  function antenna(x,y,z,h) {
    b(x,y+h*.45,z,.089,h*.91,.089,ink);
    for(let i=0;i<4;i++) b(x,y+h*(.68+i*.08),z,.92-i*.14,.06,.054,i%2?steel:white);
    b(x,y+h*.94,z,.115,.22,.115,'#ff5534',5);
  }
  function radioTower(x,z,h) {
    const leg=(k,t)=>[x+k*(1.16-.81*t),h*t,z];
    for (const k of [-1,1]) {
      beam(leg(k,0),leg(k,1),.18,steel);
      for (let i=0;i<7;i++) beam(leg(k,i/7),leg(-k,(i+1)/7),.088,steel);
    }
    for (let i=1;i<=7;i++) beam(leg(-1,i/7),leg(1,i/7),.104,steel);
    b(x,h,z,2.1,.23,1.98,bronze);
    b(x,h+.61,z,.17,1.33,.17,steel);
    b(x,h+1.31,z,.21,.23,.21,'#ff4535',5);
    for(const k of [-1,1]) b(x+k*.82,h*.77,z,.47,1.74,.34,white);
  }
  function wire(A,B,sag) {
    let p=A;
    for(let i=1;i<=6;i++){
      const t=i/6, v=A.map((a,k)=>a+(B[k]-a)*t);
      v[1]-=4*t*(1-t)*sag;
      beam(p,v,.036,ink); p=v;
    }
  }
  function door(x,z,w,h,col=blue) {
    b(x,h*.5,z,w+.26,h+.05,.07,ink);
    b(x,h*.49,z+.048,w,h*.98,.055,col,2);
    b(x,h+.08,z+.11,w+.49,.18,.38,bronze);
    b(x,.13,z+.107,w,.23,.05,steel);
    b(x,h*.51,z+.09,.07,h,.04,ink);
    for (const k of [-1,1]) {
      b(x+k*.14,1.08,z+.126,.055,.35,.08,white);
      b(x+k*w*.25,h*.75,z+.09,w*.31,.22,.04,ink);
    }
  }
  function vent(x,y,z,w) {
    b(x,y,z,w,.73,.11,ink);
    for(let i=0;i<4;i++) b(x,y-.22+i*.147,z+.066,w-.12,.067,.1,steel);
  }
  // The high parts of the arch are above the playable head height.
  function observatory() {
    const z=13, d=3.8, r=2.45, ledge=2.55, rise=1.48, top=5.1;
    for(const k of [-1,1]){
      const x=k*4.75;
      solid(x,z,4.6,d,top,stucco);
      b(x,.32,z,4.65,.64,d+.08,fired);
      b(x,.76,z,4.65,.15,d+.08,ochre);
      b(k*2.56,1.3,z,.29,2.6,d+.15,bronze);
      b(k*2.57,2.51,z,.45,.21,d+.34,ochre);
      b(k*6.86,2.41,z,.4,4.82,d+.19,'#cf8955');
      for (const s of [-1,1]) {
        const face=z+s*1.975;
        b(k*5.31,2.53,face,1.53,2.92,.17,blue,2);
        b(k*5.31,2.53,face+s*.1,1.25,2.62,.055,'#126568');
        // Stylised double mountain insignia.
        for(const m of [-1,1]) for(const i of [0,1]){
          b(k*5.31+m*.218,2.26+i*.47,face+s*.14,.676,.16,.03,i?white:gold,0,0,0,-m*.81);
        }
        b(k*5.31,4.08,face+s*.085,1.86,.13,.43,ink);
        b(k*5.31,4.002,face+s*.24,1.49,.045,.086,'#fff6b8',5);
        const x=k*2.92;
        b(x,1.19,face,.29,2.34,.097,ink);
        for(let i=0;i<7;i++){
          const y=.18+.315*i;
          const t=face+s*.052;
          q([x-.135,y,t],[x+.135,y+.14,t],[x+.135,y+.301,t],[x-.135,y+.161,t],gold);
        }
        b(x,2.54,face+s*.04,.29,.16,.17,steel);
        b(x,2.55,face+s*.143,.18,.064,.03,'#ffde85',5);
        // Alternating inset courses on the sandstone corner posts.
        for(let i=0;i<5;i++){
          const X=k*6.86, t=face+s*.028;
          q([X-.19,.9+i*.73,t],[X+.19,.9+i*.73,t],[X+.19,.94+i*.73,t],[X-.19,.94+i*.73,t],bronze);
        }
      }
    }
    for(let i=0;i<14;i++){
      const a=i*pi/14, b1=(i+1)*pi/14;
      const p=(u,depth,t=0)=>[(r+t)*Math.cos(u),ledge+(rise+t)*Math.sin(u),z+depth];
      q(p(a,-d/2),p(a,d/2),p(b1,d/2),p(b1,-d/2),bronze);
      for(const s of [-1,1]){
        const depth=s*d/2,f=depth+s*.04, A=p(a,depth),B=p(b1,depth);
        q(A,B,[B[0],top,B[2]],[A[0],top,A[2]],stucco);
        q(p(a,f),p(a,f,.285),p(b1,f,.285),p(b1,f),i%2?'#b86239':'#ce794b');
      }
    }
    b(0,4.48,z,.54,.93,d+.2,ochre);
    b(0,4.85,z,14.24,.15,d+.21,blue);
    b(0,5.15,z,14.46,.25,d+.42,lime);
    for(let i=-6;i<=6;i++) b(i,4.61,z,.145,.16,d+.6,bronze);
    b(-3.42,5.25,z-2.37,3.71,.25,2.65,steel,4);
    for(const k of [-1,1]) {
      const x=-3.42+k*1.51;
      beam([x,3.65,z-1.89],[x,5.19,z-3.52],.16,ink);
      beam([x,5.23,z-3.51],[x,5.23,z-.86],.16,ink);
    }
    dish(-3.42,7.37,z-2.5,2.4,.69);
    b(-3.46,5.43,z+1.34,6.63,.19,.09,steel);
    b(-3.46,5.85,z+1.34,6.63,.08,.08,gold);
    for(let i=0;i<5;i++) b(-6.73+i*1.636,5.57,z+1.34,.066,.57,.066,steel);
    b(4.29,5.66,z,2.9,.85,1.75,steel,4);
    vent(4.29,5.7,z+.89,2.39);
    antenna(5.58,5.27,z-.99,3.8);
    wire([5.58,7.1,z-.99],[11.56,6.39,13.89],1.28);
    wire([-6.73,5.85,z+1.34],[-11.12,5.39,15.1],.76);
    for(const x of [3.56,4.09]) b(x,2.98,z+2.01,.062,5.55,.079,steel);
    for(let i=0;i<15;i++) b(3.82,.38+i*.36,z+2.027,.61,.063,.071,gold);
    // Cast the crosspiece onto the sand beyond the opening.
    const dx=3.04*side,dz=2.04*side;
    flat(dx,z+dz,5.02,3.76,shade,.015,1);
  }
  function lab(x,z,w,d,h,col) {
    solid(x,z,w,d,h,col);
    b(x,.26,z,w+.09,.52,d+.09,bronze);
    b(x,h-.41,z,w+.08,.31,d+.09,blue);
    b(x,h,z,w+.39,.25,d+.4,white);
    door(x-.64,z+d*.5+.03,2.49,2.76);
    vent(x+w*.29,2.14,z+d*.5+.026,1.28);
    b(x,h*.68,z-d*.5-.028,w-.74,1.28,.12,ink);
    for(let i=-1;i<=1;i++) b(x+i*(w-.94)/3,h*.68,z-d*.5-.106,(w-1.3)/3,1,.04,'#3a7276');
    for (const k of [-1,1]) {
      b(x+k*(w*.5+.04),h*.61,z,.11,.93,d*.72,ink);
      for(let j=-1;j<2;j++) b(x+k*(w*.5+.115),h*.61,z+j*d*.236,.05,.71,d*.213,'#44858a');
      b(x+k*(w*.5+.18),h*.61+.66,z,.46,.13,d*.81,bronze);
      for(const s of [-1,1]){
        const u=x+k*(w*.5+.05),v=z+s*d*.342;
        beam([u,h*.61+.24,v],[u+k*.28,h*.61+.65,v],.067,steel);
        b(x+k*(w*.5-.24),h*.47,z+s*(d*.5+.061),.096,h*.91,.084,steel);
      }
    }
    b(x+.51,h+.35,z-.55,w*.53,.71,d*.43,'#a1a39a',4);
    b(x+.51,h+.74,z-.55,w*.56,.13,d*.45,steel);
    antenna(x-w*.37,h,z,2.41);
  }
  function crate(x,z,w,d,h,col) {
    solid(x,z,w,d,h,col,2);
    const rim='#544e43';
    for(const y of [.137,h-.137]){
      b(x,y,z,w+.069,.19,d+.071,rim,4);
      b(x,y+.01,z,w+.075,.054,d+.08,'#a49377');
    }
    for(const s of [-1,1]){
      for(const k of [-1,1]) b(x+s*(w/2-.084),h*.5,z+k*(d/2-.084),.235,h,.235,rim,4);
      const front=z+s*(d/2+.033), edge=x+s*(w/2+.036);
      beam([x-w*.44,.2,front],[x+w*.44,h-.2,front],.12,rim);
      beam([edge,h-.2,z-d*.43],[edge,.2,z+d*.43],.12,rim);
      b(x-w*.24,h*.68,front+s*.018,w*.21,.19,.04,white);
      b(x+w*.27,h*.32,front+s*.018,w*.18,.12,.04,gold);
    }
  }
  function outcrop(x,z,w,d,h) {
    collision(x,z,w,d,h);
    shadow(x,z,w*.96,d*.96,h*.82);
    mesa(x,0,z,w*.52,d*.52,h,true);
    cactus(x+w*.17,h*.98,z+d*.12,1.83,-.44);
    mesa(x-w*.16,h*.96,z-.07,w*.23,d*.22,h*.28,true);
  }
  function perimeter() {
    // Hangar at the rear of each spawn.
    solid(0,27,44,1,4.2,stucco);
    b(0,4.3,27,44,.27,1.33,bronze);
    b(0,.35,27,44,.72,1.09,ochre);
    b(0,2.1,26.39,7.34,4.19,.25,ink);
    b(0,1.94,26.21,6.83,3.85,.19,blue,2);
    b(0,3.08,26.09,6.82,.22,.09,gold);
    b(0,4.23,26.11,8.05,.28,1.07,bronze);
    for(let i=-2;i<=2;i++) b(i*1.27,4.1,25.79,.52,.11,.22,'#fff2c0',5);
    for(const k of [-1,1]){
      b(k*11,2.71,26.435,4.53,1.28,.21,ink);
      for(let i=-1;i<2;i++) b(k*11+i*1.46,2.71,26.299,1.36,1.03,.095,'#3c7378');
      for(let j=0;j<3;j++) b(k*(6+j*6.5),2.1,26.48,.57,4.3,.52,fired);
    }
    solid(22,0,1,54,3.02,ochre);
    b(22,3.04,0,1.26,.19,54,lime);
    b(22,.36,0,1.12,.73,54,'#b5633b');
    for(let i=-4;i<=4;i++) b(21.54,1.53,i*6,.46,3.23,.54,bronze);
    mesa(28,0,-15,6.4,11.3,7.75);
    mesa(26,0,6,5.1,10,5.21);
    mesa(29,0,20,7.53,9.54,9.74);
    mesa(35,0,1,7.8,11.75,16.9);
    mesa(11,0,35,10.45,8.49,15.77);
    mesa(-5,0,41,9.44,11.3,8.9);
    mesa(-23,0,34,11.1,8.08,27);
    mesa(-11,0,39,7.6,6.1,29.3);
    mesa(18,0,33,6.5,4.2,25);
    mesa(29,0,26,6.1,8,22);
    radioTower(25.5,24,18.75);
    mesa(23,0,43,5.47,6.77,20.31);
    for(const z of [-19.2,-4.53,10.2,17.1]) cactus(22.36,2.47,z,1.52+rand()*1.8,z*.26);
    antenna(-9.45,4.25,27,5);
  }
  flat(0,0,152,152,sand,0,1);
  // Main intersection, with the mobile power unit in the centre.
  flat(0,0,11.4,15.6,'#d1ab80',.004,1);
  for(let i=0;i<32;i++){
    const p=(t,r)=>[r*Math.cos(t*pi/16),.009,r*Math.sin(t*pi/16)];
    q(p(i,4.8),p(i+.87,4.8),p(i+.87,5.03),p(i,5.03),white);
  }
  solid(0,0,6.22,3.14,2.45,steel,4);
  b(0,.23,0,6.31,.45,3.24,ink);
  b(0,2.38,0,6.34,.19,3.26,gold);
  b(0,1.25,0,6.41,1.51,2.44,blue,2);
  for(side of [1,-1]){
    const team=side===1?0:1;
    spawns[team]=[[0,24],[-5,23.5],[5,23.5],[-11,24],[11,24]].map(([x,z])=>({x:x*side,z:z*side}));
    perimeter();
    b(0,1.41,1.597,5.72,1.51,.107,ink);
    for(let i=-2;i<=2;i++) {
      b(i*1.11,1.41,1.663,.97,1.34,.063,blue,2);
      b(i*1.11,1.8,1.702,.56,.11,.04,'#8eede9',5);
    }
    // Split the central lane into high-risk and sheltered routes.
    observatory();
    lab(-13.95,14.12,6.18,7.14,5.24,fired);
    lab(13.71,13.89,5.8,4.57,4.35,stucco);
    lab(8.82,0,3.74,7.54,4.21,ochre);
    outcrop(14.86,3.78,4.81,3.55,3.18);
    outcrop(-19.99,7.51,3.01,4.03,2.6);
    outcrop(19.45,19.65,4.16,4.57,3.79);
    crate(-6.48,19.89,2.5,2.21,2.22,blue);
    crate(7.21,18.43,2.93,2.25,1.18,ochre);
    crate(-3.51,7.46,2.54,2.14,2.36,ochre);
    crate(11.13,8,2.78,1.96,2.29,blue);
    crate(-15.53,22.58,2.41,2.66,1.12,ochre);
    // Paint on the central approach, kept low for proper occlusion by shadows.
    for(const k of [-1,1]){
      flat(k*1.67,15.5,.12,16,white,.009);
      flat(k*1.85,15.5,.15,16,'#ae774c',.008);
      for(let i=0;i<8;i++) flat(k*1.37,8.5+i*2,.19,.78,white,.009);
      for(let j=0;j<2;j++){
        const z=17.87+j*.84;
        q([0,.01,z],[k*.82,.01,z+.47],[k*.82,.01,z+.79],[0,.01,z+.32],white);
      }
    }
    for(const k of [-1,1]) for(let i=0;i<4;i++){
      flat(k*(4.9+i*3.48),21.54,2.35,.078,'#f8db9c',.009);
    }
  }
  return {walls,spawns};
};
