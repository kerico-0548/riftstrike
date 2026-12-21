// Cañon Radio Observatory. Geometry and collision brushes share coordinates.
window.buildCanyon = function buildCanyon(geo) {
  const walls = [], spawns = [[], []], pi = Math.PI;
  // Keep the hangars at their original scale. Extend both staging areas,
  // with room for a service road to the east and a rock cut to the west.
  const width=80, depth=112, sx=1.6, sz=1.6;
  const sites=[{id:'A',x:-23,z:12.5,r:3.55},{id:'B',x:22,z:21.5,r:4.15}];
  const stucco = '#ecd2a2', lime = '#f9e3b9', fired = '#c66943', ochre = '#d99054';
  const ink = '#263743', steel = '#50616a', bronze = '#815444', sand = '#dbb889';
  const blue = '#188587', pale = '#5ab6af', gold = '#ffae27', white = '#fff2d6';
  const shade = '#ab8d78', dark = '#876e5d';
  let side = 1, seed = 193;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // Convert all horizontal dimensions to world metres; preserve cover heights.
  const point = ([x,y,z]) => [x * side * sx,y,z * side * sz];
  const q = (a,b,c,d,col,tex=0) => geo.quad(point(a),point(b),point(c),point(d),col,tex);
  const b = (x,y,z,w,h,d,col,tex=0,yaw=0,pitch=0,roll=0) =>
    geo.box(x*side*sx,y,z*side*sz,w*sx,h,d*sz,col,yaw+(side===1?0:pi),pitch,roll,tex);
  function flat(x,z,w,d,col,y=.007,tex=0) {
    const l=x-w/2, r=x+w/2, f=z-d/2, a=z+d/2;
    q([l,y,f],[l,y,a],[r,y,a],[r,y,f],col,tex);
  }
  function beam([x,y,z],[X,Y,Z],w,col) {
    const dx=(X-x)*side*sx,dy=Y-y,dz=(Z-z)*side*sz;
    geo.box((x+X)*side*sx/2,(y+Y)/2,(z+Z)*side*sz/2,w*1.1,w*1.1,Math.hypot(dx,dy,dz)+.015,
      col,Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)),0);
  }
  function collision(x,z,w,d,h) {
    walls.push({x:x*side*sx,z:z*side*sz,w:w*sx,d:d*sz,h});
  }
  function shadow(x,z,w,d,h) {
    if(geo.dynamicShadows)return;
    const l=x-w/2,r=x+w/2,f=z-d/2,a=z+d/2;
    const u=h*.6*side/sx,v=h*.4*side/sz,y=.015;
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
      if(!i&&near&&y>0)for(let j=1;j<7;j++) q(loop[0],loop[j+1],loop[j],loop[0],'#9c5035',10);
      if(i) for(let j=0;j<8;j++){
        const n=(j+1)%8;
        q(prev[j],prev[n],loop[n],loop[j],colors[i-1],near?10:0);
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
    const cx=Math.cos(az),sn=Math.sin(az),e=.62,ce=Math.cos(e),se=Math.sin(e);
    const P=(u,v,t)=>[x+r*(u*cx-v*sn*se+t*sn*ce),y+1.35*r*(v*ce+t*se),z+r*(-u*sn-v*cx*se+t*cx*ce)];
    const at=(i,k,t)=>P(k*Math.cos(i*pi/8),k*Math.sin(i*pi/8),t);
    b(x,y-r*.6,z,r*.35,r*1.35,r*.34,steel,4);
    b(x,y-r*1.1,z,r*.99,r*.38,r*.87,ink);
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
    const z=19.3, d=3.8, r=2.45, ledge=2.55, rise=1.48, top=5.1;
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
    dish(-3.42,8.35,z-2.5,2.63,.69);
    b(-3.46,5.43,z+1.34,6.63,.19,.09,steel);
    b(-3.46,5.85,z+1.34,6.63,.08,.08,gold);
    for(let i=0;i<5;i++) b(-6.73+i*1.636,5.57,z+1.34,.066,.57,.066,steel);
    b(4.29,5.66,z,2.9,.85,1.75,steel,4);
    vent(4.29,5.7,z+.89,2.39);
    antenna(5.58,5.27,z-.99,3.8);
    b(12.15,5.53,10.7,.084,1.56,.084,ink);
    b(-14.99,5.14,23.1,.084,1.22,.084,ink);
    wire([5.58,7.1,z-.99],[12.15,6.24,10.7],1.28);
    wire([-6.73,5.85,z+1.34],[-14.99,5.61,23.1],.76);
    for(const x of [3.56,4.09]) b(x,2.98,z+2.01,.062,5.55,.079,steel);
    for(let i=0;i<15;i++) b(3.82,.38+i*.36,z+2.027,.61,.063,.071,gold);
    // Cast the crosspiece onto the sand beyond the opening.
    const dx=3.04*side/sx,dz=2.04*side/sz;
    if(!geo.dynamicShadows)flat(dx,z+dz,5.02,3.76,shade,.015,1);
  }
  function lab(x,z,w,d,h,col) {
    solid(x,z,w,d,h,col);
    b(x,.26,z,w+.09,.52,d+.09,bronze);
    b(x,h-.41,z,w+.08,.31,d+.09,blue);
    b(x,h,z,w+.39,.25,d+.4,white);
    door(x-.64,z+d*.5+.03,2.49,2.76);
    vent(x+w*.29,2.14,z+d*.5+.026,1.28);
    b(x,h*.68,z-d*.5-.028,w-.74,1.28,.12,ink);
    for(let i=-1;i<=1;i++) b(x+i*(w-.94)/3,h*.68,z-d*.5-.106,(w-1.3)/3,1,.04,'#3a7276',6);
    for (const k of [-1,1]) {
      b(x+k*(w*.5+.04),h*.61,z,.11,.93,d*.72,ink);
      for(let j=-1;j<2;j++) b(x+k*(w*.5+.115),h*.61,z+j*d*.236,.05,.71,d*.213,'#44858a',6);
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
  // A single service tunnel joins the western courtyard and the hangars.
  // Only the piers touch the floor, leaving a continuous 3.5 m passage.
  function transitHall() {
    const z=14.81, x=-14.79, signal='#55d8ff';
    const Z=z-3.57, F=z+3.57;
    solid(-16.465,z,1.15,7.14,5.25,fired);
    solid(-12.275,z,2.83,7.14,5.25,fired);
    b(x,4.32,z,2.2,1.86,7.14,bronze);
    b(-13.95,5.32,z,6.42,.24,7.43,stucco);
    b(-13.95,5.5,z,6.21,.13,7.17,ink);
    b(-12.53,5.91,z,2.22,.81,4.87,steel,4);
    b(-12.53,6.34,z,2.33,.16,5.01,white);
    vent(-12.53,5.93,z+2.49,1.68);
    antenna(-11.74,6.4,z+1.21,3.54);
    flat(x,z,2.26,7.13,'#a08872',.008,1);
    for (const k of [-1,1]) {
      const e=z+k*3.615;
      b(-13.95,3.96,e,6.23,.86,.14,ink);
      b(-13.95,3.97,e+k*.11,6.22,.49,.11,signal);
      b(x,3.36,e,2.45,.21,.53,steel);
      b(x,3.22,e+k*.23,1.73,.093,.11,'#ffecaf',5);
      b(-12.23,1.73,e,1.78,1.1,.14,ink);
      b(-12.23,1.72,e+.083*k,1.52,.88,.05,'#567678',6);
      const p=x+k*1.14;
      b(p,1.64,z,.17,3.28,7.42,ink);
      b(p,.83,z,.186,.29,7.45,signal);
      b(p,1.15,z,.189,.087,7.45,white);
      flat(x+k*.87,z,.083,8.52,white,.01);
      const outer=k===1?-10.84:-17.07;
      b(outer,.46,z,.128,.86,7.13,bronze);
      b(outer,2.97,z,.14,1.25,5.98,ink);
      b(outer+k*.084,2.98,z,.073,1.05,5.84,'#67babb',6);
      b(outer+k*.18,3.71,z,.54,.11,6.16,signal);
    }
    for(let i=0;i<3;i++) {
      const t=Z+1.05+2.54*i;
      b(x,3.22,t,2.15,.22,.21,steel);
      b(x,3.07,t,1.6,.074,.11,'#ccfbff',5);
    }
    for(const n of [Z-.38,F+.38]) flat(x,n,1.53,.145,signal,.01);
    wire([-11.74,9.08,z+1.21],[-9.45,8.8,35],2.42);
  }
  // A glazed control room overlooks each end of the central truss.
  function skywalk() {
    b(8.82,5.82,-.43,2.66,3.13,3.56,ink,4);
    b(8.82,5.97,-.43,2.73,2.29,3.61,'#40808e',6);
    b(8.82,7.28,-.43,3.02,.29,3.96,white);
    b(8.82,7.5,-.43,2.95,.16,3.91,side===1?gold:blue);
    for(const k of [-1,1]) for(const m of [-1,1])
      b(8.82+1.37*k,5.95,-.43+1.81*m,.13,2.48,.13,ink);
    b(8.82,7.79,-.56,1.85,.54,1.53,steel,4);
    antenna(8.82,8.06,-.6,4.76);
    b(3.65,4.44,0,7.31,.38,1.48,ink);
    b(3.65,4.68,0,7.31,.14,1.55,side===1?gold:pale);
    b(3.65,5.06,0,7.33,.45,.53,'#bf5c31',4);
    for(const k of [-1,1]){
      const z=k*.68;
      b(3.65,5.99,z,7.3,.145,.12,ink);
      for(let i=0;i<6;i++) {
        const u=7.3*i/6,v=7.3*(i+1)/6;
        beam([u,i%2?5.95:4.7,z],[v,i%2?4.7:5.95,z],.116,steel);
      }
      for(const x of [0,2.43,4.86,7.3]) b(x,5.34,z,.081,1.42,.085,ink);
      beam([6.9,3.09,z],[5.29,4.35,z],.19,steel);
    }
    if(!geo.dynamicShadows)flat(3.65+1.56*side,side*1.19,7.32,1.74,shade,.011);
  }
  // Armoured service rover. A solid chassis blocks the same envelope as its
  // collision brush; wheels are lightweight radial faces on either side.
  function serviceVehicle(x,z,shell){
    solid(x,z,2.06,3.48,2.16,shell,4);
    b(x,.46,z,2.12,.92,3.55,ink);
    b(x,2.11,z,2.14,.19,3.52,steel);
    b(x,1.74,z-1.752,1.92,.61,.087,'#29546a');
    b(x,1.74,z-1.812,.072,.69,.07,ink);
    b(x,1.11,z-1.76,.92,.35,.081,ink);
    b(x,2.32,z-.51,1.36,.19,.26,ink);
    b(x,2.33,z-.51,1.2,.15,.29,'#ffa134',5);
    b(x,.69,z-1.78,2.19,.25,.135,'#566370');
    b(x,1.53,z+1.754,1.53,1.03,.095,steel,2);
    for(const k of [-1,1]) {
      b(x+k*.73,1.19,z-1.78,.41,.186,.14,'#ffedb9',5);
      b(x+k*.93,1.28,z+1.78,.104,.39,.11,'#db4436',5);
      const X=x+1.045*k;
      b(X,1.82,z-1.06,.08,.54,1.12,'#29546a');
      b(X,1.35,z,.084,.173,3.39,white);
      b(X,1.79,z+.75,.09,.38,1.48,steel,2);
      for (const u of [-1.12,1.12]){
        const at=(i,r)=>[X+.084*k,.63+r*Math.sin(i*pi/5),z+u+r/sz*Math.cos(i*pi/5)];
        for(let i=0;i<10;i++){
          q(at(i,.64),at(i+1,.64),at(i+1,.329),at(i,.329),'#24252a');
          q(at(i,.329),at(i+1,.329),at(i,0),at(i,0),i%2?'#929c9c':'#62717a');
        }
      }
    }
  }
  // The western generator court has a tall shield and two narrow approaches.
  // A low instrument case gives the defender partial cover towards mid.
  function generatorCourt() {
    const x=-14.41,z=2.98;
    solid(x,z,3.15,2.06,2.85,ink,4);
    b(x,1.43,z,3.21,2.43,2.11,'#eb8627',4);
    b(x,2.63,z,3.29,.21,2.15,steel);
    b(x,.27,z,3.24,.12,2.16,gold);
    for (const k of [-1,1]) {
      const e=x+1.53*k;
      b(e,1.45,z,.17,2.83,2.18,ink);
      b(e,3,z,.21,.36,.23,steel);
      b(e,3.24,z,.19,.15,.19,'#ff401d',5);
      for (let i=-1;i<=1;i++) {
        const u=x+.93*i,f=z+1.065*k;
        b(u,1.54,f,.79,1.72,.09,'#f3a229',4);
        b(u,1.77,f+.064*k,.59,.79,.048,ink);
        for(let j=0;j<4;j++) b(u,1.52+j*.152,f+.095*k,.55,.049,.043,steel);
        b(u,.95,f+.065*k,.25,.088,.055,white,5);
      }
    }
    const t=-15.82;
    b(t,3.89,z,.118,2.14,.118,steel);
    b(t,4.76,z,.15,.13,.91,ink);
    b(-18.91,3.11,6.73,.11,1.29,.11,steel);
    b(-18.91,3.59,6.73,.1,.11,.86,ink);
    for(const k of [-1,1]) {
      wire([t,4.83,z+k*.32],[-16.4+k*.34,5.25,11.24],1.19);
      wire([t,4.83,z+k*.32],[-18.91,3.59,6.73+k*.33],.46);
    }
    crate(-9.93,8.05,1.82,1.57,1.12,'#e29836');
    b(-13.95,4.6,11.14,5.95,.38,.16,'#ea872d');
  }
  // The eastern coolant plant has a wide opening from the canyon and a
  // return lane behind the water tower, beneath a striped sun sail.
  function coolantCourt() {
    const x=18.55,z=13.6;
    solid(x,z,2.67,3.18,3.01,stucco,1);
    b(x,.49,z,2.73,.79,3.24,blue,2);
    b(x,2.97,z,2.94,.26,3.39,ink,4);
    b(x,3.14,z,2.94,.11,3.39,pale);
    for(const k of [-1,1]) {
      b(x-1.383,1.94,z+k*.77,.09,1.56,1.27,'#34797d',2);
      b(x-1.48,1.97,z+k*.74,.099,.23,.081,white);
      b(x+1.1*k,1.57,z+.14,.12,2.9,3.26,steel);
    }
    vent(x,1.98,z+1.6,1.56);
    const at=(i,y,r=1.179)=>[x+r*Math.cos(i*pi/7),y,z+r*Math.sin(i*pi/7)];
    for(let i=0;i<14;i++){
      const j=i+1;
      q(at(i,3.23),at(i,5.59),at(j,5.59),at(j,3.23),i%2?'#b3cfcd':'#ceded5',4);
      q(at(i,5.59),at(i,5.91,.37),at(j,5.91,.37),at(j,5.59),steel);
      for(const h of [3.39,4.41,5.27]) q(at(i,h,1.2),at(i,h+.17,1.2),at(j,h+.17,1.2),at(j,h,1.2),blue);
      q(at(i,5.92,.38),[x,5.92,z],[x,5.92,z],at(j,5.92,.38),ink);
    }
    b(x,6.16,z,.1,.61,.1,steel);
    b(x,6.49,z,.13,.14,.13,'#ff6442',5);
    const sail=(u,v)=>[10.97+6.46*u+.37*v,4.56+.31*v-.58*Math.sin(u*pi)+.14*v*u,17.58-v*(5.83-1.68*u)];
    const cast=(u,v)=>{
      const [x,y,z]=sail(u,v);
      return [x+.6*y/sx,.013,z+.4*y/sz];
    };
    for(let i=0;i<10;i++){
      const u=i/10,U=(i+1)/10;
      if(!geo.dynamicShadows)q(cast(u,0),cast(u,1),cast(U,1),cast(U,0),'#b89f86',1);
      for(let j=0;j<2;j++){
        const v=j*.5,V=v+.5;
        q(sail(u,v),sail(u,V),sail(U,V),sail(U,v),i%3===0?white:'#22a8a6');
      }
      beam(sail(u,1),sail(U,1),.061,ink);
    }
    beam(sail(0,1),[9.41,4.75,12.1],.077,steel);
    beam([9.41,4.22,12.1],[9.41,4.75,12.1],.11,steel);
    beam(sail(1,1),[18.34,4.9,z],.081,steel);
    beam(sail(1,0),[16.39,4.37,17.69],.094,ink);
    crate(10.3,8.8,2.41,1.96,2.29,blue);
    crate(19.72,18.8,1.98,2.1,1.22,'#76b6b5');
  }
  function perimeter() {
    // Recessed loading shutters on the two rear walls.
    const bay=side===1?blue:'#b65533';
    solid(0,35,50,1,4.2,stucco);
    b(0,4.3,35,50,.27,1.33,bronze);
    b(0,.35,35,50,.72,1.09,ochre);
    b(0,2.1,34.39,7.34,4.19,.25,ink);
    b(0,1.94,34.21,6.83,3.85,.19,bay,2);
    b(0,3.08,34.09,6.82,.22,.09,gold);
    b(0,4.23,34.11,8.05,.28,1.07,bronze);
    for(let i=-2;i<=2;i++) b(i*1.27,4.1,33.79,.52,.11,.22,'#fff2c0',5);
    for(const k of [-1,1]){
      b(k*11,2.71,34.435,4.53,1.28,.21,ink);
      for(let i=-1;i<2;i++) b(k*11+i*1.46,2.71,34.299,1.36,1.03,.095,'#3c7378',6);
      for(let j=0;j<3;j++) b(k*(6+j*6.5),2.1,34.48,.57,4.3,.52,fired);
    }
    solid(25,0,1,70,3.02,ochre);
    b(25,3.04,0,1.26,.19,70,lime);
    b(25,.36,0,1.12,.73,70,'#b5633b');
    for(let i=-5;i<=5;i++) b(24.54,1.53,i*6,.46,3.23,.54,bronze);
    const u=side===1?1:.66;
    mesa(31,0,-15,6.4,11.3,7.75/u);
    mesa(30,0,6,5.1,10,5.21*u);
    mesa(32,0,20,7.53,9.54,9.74/u);
    mesa(36,0,side*3,9,13,22.9*u);
    mesa(11,0,44,10.45,8.49,15.77/u);
    mesa(-5,0,49,9.44,11.3,8.9);
    mesa(-23,0,43,11.1,8.08,32*u);
    mesa(-11,0,47,7.6,6.1,35.3*u);
    mesa(18,0,41,6.5,4.2,31*u);
    mesa(32,0,31,6.1,8,25);
    radioTower(27.5,side===1?18:-12,25*u);
    for(const z of [-27,-19.2,-4.53,10.2,17.1,26]) cactus(25.15,2.47,z,1.52+rand()*1.8,z*.26);
    antenna(-9.45,4.25,35,5);
  }
  // Wayfinding plates on the front and back faces. Lettering is made of
  // flat strips to keep the smaller mobile meshes and CPU fallback identical.
  function plate(x,y,z,id,face=1,dir=0){
    const tint=id==='A'?'#55d8ff':'#ff9b36';
    const panel=(l,b,r,t,c,d=0)=>{
      const p=(u,v)=>[x+u*face,y+v,z+face*d];
      q(p(l,b),p(r,b),p(r,t),p(l,t),c,5);
    };
    const stroke=(u,v,U,V,w,col=white)=>{
      const f=w/Math.hypot((U-u)*sx,V-v),a=(v-V)*f/sx,c=(U-u)*sx*f;
      const p=(x0,y0,j)=>[x+(x0+j*a)*face,y+y0+j*c,z+.012*face];
      q(p(u,v,1),p(U,V,1),p(U,V,-1),p(u,v,-1),col,5);
    };
    const offset=-dir*.31;
    panel(-.7,-.81,.7,.81,ink);
    panel(-.7,-.81,.7,-.68,tint,.006);
    if(id==='A'){
      stroke(offset-.31,-.48,offset,.58,.103);
      stroke(offset+.31,-.48,offset,.58,.103);
      stroke(offset-.21,-.19,offset+.21,-.19,.078);
    }else{
      const path=[[-.24,-.52],[-.24,.54],[.13,.54],[.25,.4],[.25,.16],[.14,.02],[.26,-.1],[.26,-.35],[.14,-.5],[-.24,-.5]];
      for(let j=1;j<path.length;j++){
        const [u,v]=path[j-1],[U,V]=path[j];
        stroke(offset+u,v,offset+U,V,.093);
        panel(offset+u-.049,v-.076,offset+u+.049,v+.076,white,.014);
      }
      stroke(offset-.22,.02,offset+.18,.02,.08);
    }
    if(dir){
      stroke(.09*dir,.03,.53*dir,.03,.095,tint);
      for(const k of [-1,1])stroke(.32*dir,.03+.34*k,.54*dir,.03,.095,tint);
    }
  }
  // Low concrete barriers hold cargo in the turnouts. The cast lines on the
  // shoulders are visual cues, while the central mass blocks movement and fire.
  function barricade(x,z,w,d,h,col){
    solid(x,z,w,d,h,'#b39a79');
    b(x,h*.63,z,w+.055,h*.48,d+.055,col,2);
    b(x,h-.056,z,w+.068,.14,d+.068,'#e3cfad');
    const horizontal=w>d;
    for(const sign of [-1,1])for(let i=-2;i<=2;i++){
      const point=(u,y)=>horizontal?[x+u*w,y,z+sign*(d/2+.033)]:[x+sign*(w/2+.033),y,z+u*d];
      const v=i*.183;
      q(point(v-.07,h*.4),point(v,h*.4),point(v+.07,h*.87),point(v,h*.87),white);
    }
  }
  // A stone arch pinches the western flank. The roof only spans the gap
  // above the jump apex. A sharp turn keeps the far end of the cut hidden.
  function wash(){
    outcrop(-22,-7.2,5.02,8.8,7.4);
    outcrop(-13.34,-5.64,5.4,6.06,6.3);
    mesa(-17.94,4.38,-6.27,4.67,1.77,2.42,true);
    mesa(-19.1,3.52,-6.34,1.93,1.48,1.61,true);
    mesa(-16.21,3.77,-6.34,1.56,1.52,1.43,true);
    outcrop(-17.06,-15.27,5.62,3.28,4.4);
    crate(-19.13,-.36,2.63,2.01,2.65,'#bf6943');
    outcrop(-23.3,2.49,2.43,6.32,3.82);
    // Sandstone chips, in small clusters near the foot of the channel.
    for(let i=0;i<58;i++){
      const x=(i%2?-19.49:-15.95)+.91*(rand()-.5),z=-9.45+rand()*6.2,s=.045+rand()*.16;
      q([x,.022,z],[x+s,.022,z+.6*s],[x+s*1.6,.022,z],[x+s*.76,.022,z-.92*s],i%3?'#bd9265':'#eec78f',10);
    }
  }
  // Maintenance line above the open eastern access road. The bridge heads
  // form two offset angles at ground level instead of a second central gate.
  function pipeline(){
    solid(15.09,4.83,4.14,2.23,3.32,stucco);
    b(15.09,2.85,4.83,4.21,.55,2.29,blue,2);
    b(15.09,.45,4.83,4.23,.82,2.35,bronze,4);
    vent(14,1.76,3.56,1.3);
    plate(15.96,1.62,3.62,'B',-1,-1);
    solid(23.23,4.83,2.56,2.22,3.72,fired);
    for(let i=0;i<2;i++){
      const z=4.4+.84*i;
      b(19.51,3.83,z,8.06,.54,.39,i?pale:'#db6636',9);
      for(const x of [15.55,16.79,18.95,21.08,22.4,23.33])b(x,3.84,z,.128,.64,.454,steel);
    }
    for(const x of [16.4,22.45]){
      b(x,3.48,4.83,1.55,.31,2.36,ink);
      b(x,3.35,4.83,1.65,.17,2.41,gold);
    }
    for(let i=0;i<3;i++)flat(19.55,3.18+i*.34,3.46,.11,white,.009);
    flat(19.55,4.85,4.73,2,'#b39e80',.006,9);
  }
  flat(0,0,152,152,sand,0,3);
  flat(0,0,11.4,15.6,'#d1ab80',.004,1);
  flat(13.71,13.43,10.6,8.12,'#b3a68d',.004,1);
  flat(-14.35,7.86,7.4,6.51,'#c19264',.004,3);
  for(let i=0;i<32;i++){
    const p=(t,r)=>[r*Math.cos(t*pi/16),.009,r*Math.sin(t*pi/16)];
    q(p(i,4.8),p(i+.87,4.8),p(i+.87,5.03),p(i,5.03),white);
  }
  solid(0,0,6.22,3.14,2.45,steel,4);
  b(0,.23,0,6.31,.45,3.24,ink);
  b(0,2.38,0,6.34,.19,3.26,gold);
  b(0,1.25,0,6.41,1.51,2.44,blue,2);
  // Only the truss, rear hangars and boundary walls share geometry.
  for(side of [1,-1]){
    perimeter();
    b(0,1.41,1.597,5.72,1.51,.107,ink);
    for(let i=-2;i<=2;i++){
      b(i*1.11,1.41,1.663,.97,1.34,.063,blue,2);
      b(i*1.11,1.8,1.702,.56,.11,.04,'#8eede9',5);
    }
    lab(8.82,0,3.74,7.54,4.21,ochre);
    skywalk();
  }

  // South: the dish is an early landmark. Approach A through the wash or
  // follow the long pipe road to B. The centre exits offset behind a rover.
  side=-1;
  observatory();
  lab(-12.4,23.1,6.85,3.88,4.57,stucco);
  lab(12.15,10.7,5.95,3.1,4.84,stucco);
  crate(9.54,22.64,1.96,2.87,2.57,'#b76541');
  crate(-4.77,14.8,2.79,1.92,1.22,'#76aeb1');
  outcrop(-17.2,15.62,5.47,5.08,4.27);
  outcrop(20.24,23.78,4.55,5.37,5.88);
  outcrop(-22.8,26.8,3.53,4.51,3.89);
  barricade(.42,26.72,5.72,1.28,2.5,ink);
  plate(2.07,1.39,27.45,'A',1,1);
  plate(-1.21,1.39,27.45,'B',1,-1);
  serviceVehicle(-1.59,9.23,'#4e8d90');
  crate(4.89,6.27,2.78,1.96,2.29,blue);
  for(const k of [-1,1]){
    flat(k*1.67,16.3,.12,17.4,white,.009);
    flat(k*1.85,16.3,.15,17.4,'#ae774c',.008);
    for(let i=0;i<9;i++) flat(k*1.37,8.35+i*2,.19,.78,white,.009);
    for(let j=0;j<2;j++){
      const z=21.93+j*.84;
      q([0,.01,z],[k*.82,.01,z+.47],[k*.82,.01,z+.79],[0,.01,z+.32],white);
    }
    for(let i=0;i<4;i++)flat(k*(4.9+i*3.48),28.54,2.35,.078,'#f8db9c',.009);
  }
  side=1;
  wash();
  // West: a close-range generator yard with a deep service tunnel, a
  // generator for hard cover and a narrow back route beside the sandstone.
  transitHall();
  generatorCourt();
  plate(-14.79,4.24,11.015,'A',-1);
  plate(-14.79,4.24,18.57,'A');
  outcrop(-20.24,7.68,4.63,4.92,2.65);
  outcrop(-22.57,16.66,4.13,5.12,4.98);
  barricade(-7.82,11.41,2.43,5.89,2.47,fired);
  crate(-9.65,20.87,2.58,2.36,2.34,blue);
  // East: attack from a wide exposed road, cross behind the pump, or
  // push the switchbacks via the two old concrete instrument plinths.
  pipeline();
  coolantCourt();
  serviceVehicle(20.79,-3.36,'#db8733');
  barricade(13.95,-5.37,2.36,5.38,2.57,blue);
  outcrop(10.73,-14.92,4.44,3.93,3.61);
  barricade(21.86,-10.51,5.32,1.77,2.31,ink);
  barricade(5.43,-11.03,1.79,2.93,2.27,blue);
  lab(7.46,12.37,4.44,5.21,4.34,stucco);
  lab(13.71,19.8,5.8,4.42,4.35,stucco);
  plate(13.71,1.65,17.41,'B',-1);
  plate(15.42,1.32,22.18,'B');
  outcrop(22.84,22.12,3.62,6.47,3.69);
  // Defense: dog-leg supply road between a receiver station, the loading
  // cages and the laboratory. Its two entrances support a covered A-B rotation.
  crate(4.13,4.95,2.13,1.92,2.47,'#d27638');
  crate(-2.87,8.92,3.18,2.7,2.45,'#528489');
  outcrop(.59,17.23,5.75,4.1,3.75);
  lab(-2.55,25.49,6.15,3.74,5.06,stucco);
  plate(-4.49,3.63,27.47,'A',1,-1);
  plate(-.41,3.63,27.47,'B',1,1);
  crate(5.67,25.86,3.35,2.56,2.79,blue);
  barricade(16.05,27.46,6.28,1.65,2.36,blue);
  lab(-16.15,24.35,6.86,4.25,4.18,fired);
  dish(-16.76,7.94,24.65,3.12,-.72);
  for(const k of [-1,1]) {
    flat(k*9.41,30.23,13.2,.085,white);
    flat(k*9.41,29.88,13.2,.17,ochre);
  }
  spawns[0]=[[2.17,31.76],[-6.93,32.31],[8.95,31.57],[-12.42,31.35],[13.62,32.09]]
    .map(([x,z])=>({x:x*sx,z:z*sz}));
  spawns[1]=[[-2.93,-31.66],[7.32,-30.99],[-8.23,-30.61],[12.68,-31.63],[-14.09,-32.1]]
    .map(([x,z])=>({x:x*sx,z:z*sz}));
  return {walls,spawns,sites,width,depth};
};
