// East River, Lower Manhattan. Units and collision brushes are in metres.
window.buildNewYork = function buildNewYork(geo) {
  const width=70, depth=84, walls=[], sites=[{id:'A',x:-22,z:14,r:3.85},{id:'B',x:22,z:16,r:3.85}];
  const spawns=[1,-1].map(s=>[0,-8,8,-17,17].map(x=>({x:x*s,z:s*38})));
  const ink='#192936',iron='#394956',stone='#cbbaa6',white='#fff1d2',sun='#ffb51c',
    asphalt='#666977',shade='#414b60',glass='#477c98',green='#136b54',brick='#c06244';
  const q=(...args)=>geo.quad(...args);
  const b=(x,y,z,w,h,d,c,t=0)=>geo.box(x,y,z,w,h,d,c,0,0,0,t);
  const flat=(x,z,w,d,c,y=.008,t=0)=>q([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],c,t);
  function beam([x,y,z],[X,Y,Z],w,c) {
    const u=X-x,v=Y-y,r=Z-z;
    geo.box((x+X)/2,(y+Y)/2,(z+Z)/2,w,w,Math.hypot(u,v,r)+.01,c,Math.atan2(u,r),-Math.atan2(v,Math.hypot(u,r)),0);
  }
  function solid(x,z,w,d,h,c,t=0) {
    walls.push({x,z,w,d,h});
    if(c)b(x,h/2,z,w,h,d,c,t);
    if(geo.dynamicShadows)return;
    const l=x-w/2,r=x+w/2,f=z-d/2,k=z+d/2,u=h*.6,v=h*.4,y=.016;
    q([l,y,k],[l+u,y,k+v],[r+u,y,k+v],[r,y,k],shade,3);
    q([r,y,f],[r,y,k],[r+u,y,k+v],[r+u,y,f+v],shade,3);
    flat(x,z,w+.15,d+.15,'#343c49',.018,3);
  }
  // An outward-facing local coordinate system for architectural ornaments.
  function facade(x,z,w,d,i) {
    const s=[0,1,0,-1][i],c=[1,0,-1,0][i],span=s?d:w;
    const p=(u,y,v=.016)=>[x+u*c+s*((s?w:d)/2+v),y,z-u*s+c*((s?w:d)/2+v)];
    const panel=(u,y,l,h,col,v=.016,t=0)=>q(p(u-l/2,y-h/2,v),p(u+l/2,y-h/2,v),p(u+l/2,y+h/2,v),p(u-l/2,y+h/2,v),col,t);
    const part=(u,y,l,h,r,col,v=0,t=0)=>b(...p(u,y,v),s?r:l,h,s?l:r,col,t);
    return {p,panel,part,span};
  }
  // Compact sign painter. Letter strokes are quads, no runtime text rendering.
  const letters={A:'0040 0006 4046 0343',B:'0006 0040 0343 0646 4046',C:'0040 0006 0646',D:'0006 0030 0636 4145 3041 3645',
    E:'0006 0040 0333 0646',F:'0006 0040 0333',G:'0006 0040 0646 4346 2343',H:'0006 0343 4046',I:'2026 0040 0646',K:'0006 0340 0346',
    L:'0006 0646',M:'0006 0023 2340 4046',N:'0006 0046 4046',O:'0006 0040 0646 4046',P:'0006 0040 0343 4043',
    R:'0006 0040 0343 4043 2346',S:'0040 0003 0343 4346 0646',T:'0040 2026',U:'0006 0646 4046',
    V:'0026 2640',W:'0006 0623 2346 4046',X:'0046 4006',Y:'0023 4023 2326',Z:'0040 4006 0646',
    1:'1120 2026 0646',2:'0040 4043 0343 0306 0646',4:'0003 0343 4046',5:'0040 0003 0343 4346 0646'};
  function label(f,str,u,y,h,color=white,v=.061) {
    const m=h/7;
    for(let i=0;i<str.length;i++){
      if(!letters[str[i]])continue;
      const ox=u+(i-(str.length-1)/2)*m*6.6;
      for(const line of letters[str[i]].split(' ')){
        const [a,e,r,j]=line.split('').map(Number);
        const px=ox+(a-2)*m,py=y+(3-e)*m,rx=ox+(r-2)*m,ry=y+(3-j)*m;
        if(px===rx||py===ry)f.panel((px+rx)/2,(py+ry)/2,Math.abs(px-rx)+m*1.14,Math.abs(py-ry)+m*1.14,color,v,5);
        else q(f.p(px-m*.65,py,v),f.p(rx-m*.65,ry,v),f.p(rx+m*.65,ry,v),f.p(px+m*.65,py,v),color,5);
      }
    }
  }
  // Double yellow centre lines, worn zebra crossings, kerbs, paving and bays.
  flat(0,0,180,180,asphalt,0,3);
  for(const s of [-1,1]) {
    flat(20.8*s,0,27.8,84,'#ada79c',.002,1);
    flat(s*7,0,.32,84,white,.004);
    flat(0,s*35,70,12,asphalt,.005,3);
    flat(0,0,70,11,asphalt,.005,3);
    flat(.13*s,0,.12,84,'#ffc347');
    flat(0,.13*s,70,.12,'#ffc347');
    for(let j=-7;j<=7;j++)flat(s*3.65,j*5.34,.12,2.1,white);
    for(const z of [6.8,28.2]) {
      for(let j=-7;j<=7;j++)flat(j*.87,s*z,.53,1.98,'#eee8d4',.011);
      flat(0,s*(z+(z<10?1.5:-1.5)),13.18,.21,white);
    }
    for(let j=-5;j<=5;j++)flat(s*8.01,j*.86,1.65,.53,white,.01);
    for(const t of [-1,1]) {
      flat(s*22,t*17.27,9,23.5,'#7f8186',.005,3);
      for(const k of [-1,1])flat(s*22+k*4.44,t*17.27,.13,23.5,white);
      for(let j=0;j<6;j++)flat(22*s,t*(7.5+j*3.7),.12,1.7,white);
      if(s>0)flat(0,34*t,69,.15,white);
    }
  }
  function tank(x,z,y) {
    for(const s of [-1,1])for(const k of [-1,1])b(x+s,y+1,z+k,.13,2,.13,iron);
    for(const s of [-1,1])beam([x-s,y,z+s],[x+s,y+2,z+s],.09,iron);
    const p=(i,h,r=1.62)=>[x+r*Math.cos(i*Math.PI/6),y+h,z+r*Math.sin(i*Math.PI/6)];
    for(let j=0;j<12;j++){
      q(p(j,1.9),p(j,5.25),p(j+1,5.25),p(j+1,1.9),j%2?'#966345':'#ba8156',2);
      q(p(j,5.25,1.83),p(j,6.35,.09),p(j+1,6.35,.09),p(j+1,5.25,1.83),iron);
      for(const h of [2.13,3.54,4.92])q(p(j,h,1.65),p(j,h+.105,1.65),p(j+1,h+.105,1.65),p(j+1,h,1.65),ink);
    }
  }
  function stairs(f,n) {
    for(let j=0;j<n;j++){
      const y=4.62+j*3.3,k=j%2?1:-1;
      f.part(0,y,5.3,.14,1.27,ink,.6);
      f.part(0,y+1,5.3,.08,.08,ink,1.2);
      for(let i=-5;i<=5;i++)f.panel(i*.52,y+.5,.062,1,ink,1.2);
      if(j===n-1)break;
      for(const h of [.02,.95])beam(f.p(k*2,y+h,1.05),f.p(-k*2,y+3.3+h,1.05),h<.1?.18:.08,ink);
      for(let i=0;i<9;i++)f.panel(k*(1.8-i*.44),y+.21+i*.363,.48,.12,ink,1.06);
    }
  }
  // Angled brass flagstaffs outside the corner shops. The folds are shared
  // across all stripes to avoid depth fighting at distant viewing angles.
  function flag(f,x) {
    beam(f.p(x,4.52,.04),f.p(x,7.53,2.38),.081,'#e1c08e');
    const point=(u,v,offset=0)=>f.p(x+3.09*u,7.4-1.6*v-.48*u+.12*Math.sin(6*u),2.29-1.23*v+.26*Math.sin(7*u)+offset);
    for(let i=0;i<5;i++){
      const l=i/5,r=(i+1)/5;
      for(let j=0;j<13;j++){
        const t=j/13,h=(j+1)/13;
        const c=i<2&&j<7?'#263f76':j%2?'#fff9e3':'#d92f38';
        q(point(l,t),point(l,h),point(r,h),point(r,t),c);
      }
    }
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const u=.042+i*.079,v=.1+j*.16;
      for(const off of [-.09,.09])q(point(u-.011,v-.021,off),point(u-.011,v+.021,off),
        point(u+.011,v+.021,off),point(u+.011,v-.021,off),white,5);
    }
  }
  function block(x,z,w,d,n,col,dir,name,escape=false,outer=false) {
    const h=4.12+3.3*n;
    if(!outer)solid(x,z,w,d,h,col,4);else b(x,h/2,z,w,h,d,col,4);
    b(x,h,z,w+.5,.46,d+.5,stone);
    b(x,h-.41,z,w+.25,.22,d+.25,iron);
    b(x,3.96,z,w+.32,.26,d+.32,stone);
    b(x,h+.68,z,w*.41,1.26,d*.34,iron,2);
    for(const i of outer?[dir]:[0,1,2,3]) {
      const f=facade(x,z,w,d,i),l=f.span,count=Math.floor(l/2.5);
      const accent=name==='CAFE'?'#208a83':name==='DELI'?'#d34a36':name==='PIZZA'?'#c73a2a':'#2c475d';
      for(let j=0;j<n;j++)for(let k=0;k<count;k++){
        const u=(k+.5-count/2)*(l-.72)/count,y=5.77+j*3.3;
        f.panel(u,y,1.48,2.19,ink);
        f.panel(u,y+.19,1.23,1.56,(k+j+i)%4===1?'#8fbad1':'#4c6c80',.031,6);
        f.panel(u,y-.13,1.32,.1,iron,.043);
        f.panel(u,y-1.08,1.77,.16,stone,.045);
      }
      f.panel(0,1.87,l,3.73,'#655850');
      f.panel(0,1.51,l-.69,2.94,ink,.033);
      for(let j=0;j<count;j++){
        const u=(j+.5-count/2)*(l-.85)/count;
        f.panel(u,1.65,(l-.89)/count-.17,2.15,j===1?'#284457':'#496f87',.051,6);
        f.panel(u,1.3,(l-.93)/count-.14,.13,stone,.061);
      }
      f.panel(0,3.36,l-.42,.99,accent,.072);
      if(i===dir||i===(dir+2)%4){
        label(f,name,0,3.38,.68,white,.091);
        f.part(0,2.78,l-.42,.19,1.11,accent,.5);
        for(let j=0;j<10;j++)f.panel((j-4.5)*(l-.42)/10,2.76,(l-.42)/22,.27,white,1.067);
      }
      if(i===dir&&escape)stairs(f,n);
    }
  }
  // Curtain walls reflect strips of sky and silhouettes of nearby buildings.
  function tower(x,z,w,d,h,spike=false) {
    b(x,h/2,z,w,h,d,'#436f8f',6);
    for(const i of [x>0?3:1,z>0?2:0]) {
      const f=facade(x,z,w,d,i),l=f.span;
      f.panel(0,h/2,l-.4,h-.6,glass);
      for(let j=0;j<6;j++){
        const high=h*(.39+.29*Math.sin(j*.72+x*.45));
        f.panel((j-2.5)*(l-.5)/6,(h+high)/2-.2,(l-.5)/6-.17,h-high-.4,
          ['#70abcc','#7cc7e6','#b6e2f5','#7fd0ef','#659ac4','#569ac0'][j],.05,6);
        f.panel((j-2.5)*(l-.5)/6,high/2,(l-.5)/6-.17,high-.18,j%2?'#365d78':'#426e89',.053,6);
      }
      for(let y=3;y<h;y+=2.45)f.panel(0,y,l,.19,'#365775',.081);
      for(let j=1;j<6;j++)f.panel((j-3)*(l-.5)/6,h*.5,.135,h,'#b3d4dd',.084);
    }
    b(x,h,z,w+.12,.47,d+.13,'#c7e1e9');
    b(x,h+1.1,z,w*.59,2,d*.6,iron,2);
    if(spike){
      for(let k=0;k<4;k++)b(x,h+k*3+2,z,w*(.71-k*.15),3.7,d*(.7-k*.15),'#aec2cc',2);
      b(x,h+16,z,.31,11,.31,white);b(x,h+21.6,z,.6,.51,.6,'#ff5532',5);
    }
  }
  // Yellow cabs. The low hood and higher passenger compartment have separate
  // sight-line blockers, so the hood supports shooting across the roof line.
  function taxi(x,z,across=false) {
    const yellow='#ffb608',chrome='#c1d5db';
    const at=(u,y,v)=>across?[x+v,y,z-u]:[x+u,y,z+v];
    const part=(u,y,v,w,h,d,c,t=0)=>b(...at(u,y,v),across?d:w,h,across?w:d,c,t);
    solid(x,z,across?5.5:2.44,across?2.44:5.5,1.02);
    walls.push({x,z,w:across?2.96:2.32,d:across?2.32:2.96,h:1.75});
    part(0,.48,0,2.41,.4,5.56,ink);
    part(0,.74,0,2.42,.61,5.49,yellow);
    part(0,1.74,0,2.04,.115,2.37,yellow);
    part(0,1.9,0,1.19,.28,.46,'#fff6b8',5);
    const face=facade(x,z,across?.46:1.19,across?1.19:.46,across?1:0);
    label(face,'TAXI',0,1.9,.215,ink);
    for(const s of [-1,1]){
      q(at(-1.16,1.04,s*1.82),at(1.16,1.04,s*1.82),at(1.02,1.7,s*1.17),at(-1.02,1.7,s*1.17),'#31556d');
      part(0,.68,s*2.761,1.29,.34,.06,iron);
      part(0,.56,s*2.81,.51,.18,.042,sun);
      const side=facade(x,z,across?5.5:2.42,across?2.42:5.5,(across?0:1)+(s<0?2:0));
      side.panel(0,.82,1.94,.07,ink);
      side.panel(0,.65,.69,.41,ink);
      label(side,'T',0,.66,.28,sun,.026);
      for(const k of [-1,1]){
        q(at(1.16*s,1.04,k*.08),at(1.16*s,1.04,k*1.82),at(s*1.02,1.7,k*1.17),at(s*1.02,1.7,k*.08),'#27455e');
        beam(at(1.16*s,1.04,k*1.82),at(s*1.02,1.7,k*1.17),.087,yellow);
        part(1.09*s,1.37,0,.16,.68,.17,iron);
        part(.91*s,.76,k*2.75,.46,.21,.08,k>0?'#fff5cf':'#f32f21',5);
        const rim=(j,r,y)=>[k*1.75+r*Math.cos(j*Math.PI/5),.44+r*Math.sin(j*Math.PI/5),y];
        for(const [r,offset,c] of [[.45,.04,'#111923'],[.252,.055,chrome],[.131,.061,iron]]){
          for(let j=0;j<10;j+=2)q(side.p(k*1.75,.44,offset),side.p(...rim(j,r,offset)),side.p(...rim(j+1,r,offset)),side.p(...rim(j+2,r,offset)),c);
        }
      }
    }
  }
  function kiosk(x,z,w,d,c,name) {
    solid(x,z,w,d,2.97,c,4);
    b(x,.23,z,w+.09,.44,d+.09,iron);
    b(x,2.99,z,w+.35,.23,d+.35,ink);
    b(x,3.12,z,w+.27,.075,d+.27,white);
    for(let i=0;i<4;i++){
      const f=facade(x,z,w,d,i),l=f.span;
      f.panel(0,1.67,l-.31,1.43,ink);
      f.panel(0,1.7,l-.51,1.13,glass,.037,6);
      f.panel(0,1.7,.1,1.13,iron,.049);
      f.panel(0,1.08,l-.39,.12,white,.05);
      if(l>=3.9)label(f,name,0,2.63,.37);
    }
  }
  function signal(x,z,s) {
    b(x,3.36,z,.16,6.72,.16,iron);
    b(x+s*2.05,6.45,z,4.14,.135,.135,iron);
    beam([x,5.13,z],[x+s*2.11,6.44,z],.085,iron);
    b(x+s*3.8,5.55,z,.8,1.83,.56,sun);
    const f=facade(x+s*3.8,z,.8,.56,z>0?0:2);
    f.panel(0,5.55,.65,1.68,ink);
    for(let i=0;i<3;i++)f.panel(0,5.03+i*.53,.39,.39,i===(s>0?0:2)?(i?'#ff3e1a':'#1cff9a'):'#4a4134',.045,5);
    b(x+s*.87,4.46,z,2.66,.59,.19,green);
    const sign=facade(x+s*.87,z,2.66,.19,z>0?0:2);
    label(sign,s>0?'5 AVE':'12 ST',0,4.46,.39);
  }
  // Two lateral streets lead to the sites. The short approach through the
  // station plaza is exposed to both flanks, with split cover along Broadway.
  for(const s of [-1,1]){
    solid(0,s*42.5,70,1,2.35,'#b7b4a9',1);
    solid(s*35.5,0,1,86,2.35,'#b7b4a9',1);
    b(0,2.35,s*42.5,70,.16,1.13,iron);
    b(s*35.5,2.35,0,1.13,.16,86,iron);
    block(12.55*s,19*s,9.3,12,3,brick,s>0?0:2,'DELI',true);
    block(-12.55*s,19*s,9.3,12,2,'#d49564',s>0?0:2,'CAFE');
    flag(facade(-12.55*s,19*s,9.3,12,s>0?0:2),-.97);
    block(12.6*s,0,7.7,9.2,3,'#9b4e3f',s>0?3:1,'PIZZA',true);
    tank(s*12.6,0,14.05);
    tower(s*13.4,-54,16,15,37,s>0);
    tower(s*31,-56,16,17,51);
    tower(-5*s,s*62,16,14,57);
    tower(-51,s*24,17,17,s>0?42:60);
    block(-41,s*13,12,24,5,s>0?'#b47761':'#bc654f',1,'HOTEL',true,true);
    block(s*24,s*49,20,12,4,'#af5a40',s>0?2:0,'HOTEL',false,true);
    tower(48,s*38,16,18,40);
    tank(-40,s*13,20.62);
    kiosk(2.94*s,9*s,5.32,2.83,green,'METRO');
    kiosk(-3.13*s,28.49*s,5.51,2.92,'#3e5b70','NEWS');
    taxi(-3.4*s,17.42*s);
    taxi(21.54*s,22.58*s,true);
    taxi(-21.75*s,8.35*s,true);
    block(29.35*s,6.3*s,8.9,6.5,2,'#e1ac79',s>0?0:2,'CAFE');
    kiosk(-29.5*s,6.12*s,5.3,3.88,'#bc4a33','DELI');
    kiosk(28.6*s,26*s,6.5,4.7,green,'METRO');
    kiosk(-28.9*s,25*s,6.7,4.5,'#444757','NEWS');
    kiosk(21.4*s,-.79*s,4.2,3.7,'#12685c','CAFE');
    for(const t of [-1,1]){
      signal(-7.8*s,t*6.51,s);
      signal(-7.8*s,t*28.7,s);
    }
  }
  kiosk(0,0,5.17,3.28,'#b3312c','HOT DOGS');
  // Suspension bridge across the East River, seen through the east openings.
  const bridge='#796c61';
  b(59,7.1,0,6.7,1.76,160,iron);
  for(const k of [-1,1]){
    for(const x of [55.6,62.4])b(x,12.95,k*22,2.35,25.9,3.91,bridge,1);
    for(const y of [15.7,24.3])b(59,y,k*22,9,2,4.16,bridge,1);
    b(59,26,k*22,9.7,.71,4.54,stone);
    b(59,27,k*22,.25,1.91,.25,iron);
    for(let j=0;j<7;j++){
      const p=i=>[55.85,10.36+15.2*(i/7)**2,k*22*i/7];
      beam(p(j),p(j+1),.29,iron);
      b(55.85,(p(j)[1]+7.7)/2,p(j)[2],.109,p(j)[1]-7.7,.109,iron);
    }
    beam([55.85,25.5,k*22],[55.85,8.2,k*54],.31,iron);
  }
  return {walls,spawns,sites,width,depth};
};
