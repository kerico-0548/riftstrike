// East River, Lower Manhattan. Units and collision brushes are in metres.
window.buildNewYork = function buildNewYork(geo) {
  const width=80,depth=116,walls=[];
  const sites=[{id:'A',x:-24,z:14,r:4},{id:'B',x:26,z:23,r:3.7}];
  // The park and bus terminal have separate exits onto the avenue.
  const spawns=[
    [[-4,53],[-13,51],[1,51],[-9,54],[8,52]],
    [[3,-53],[12,-51],[-6,-52],[8,-54],[-12,-50]]
  ].map(row=>row.map(([x,z])=>({x,z})));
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
  // Fifth Avenue runs north to south. The west street ends at the subway
  // square, while the east service road turns into a freight apron.
  flat(0,0,180,180,'#aca496',0,1);
  flat(0,0,14.4,116,asphalt,.003,3);
  flat(-25.5,-32,9,52,'#77777a',.003,3);
  flat(23,-31,10,54,'#78747b',.003,3);
  flat(28,19,24,32,'#898c8b',.003,1);
  flat(-25,13,28,30,'#c6bca7',.003,1);
  const crosses=[-33.5,-1,34];
  for(const s of [-1,1]){
    flat(s*7.08,0,.23,116,stone,.005);
    flat(s*.148,0,.115,116,'#ffc347',.006);
    for(let i=-10;i<=10;i++)flat(s*3.6,i*5.48,.115,2.42,white,.006);
    for(const [x,z] of [[-25.5,-32],[23,-31]])flat(x+4.37*s,z,.12,52,white,.005);
  }
  for(const z of crosses){
    flat(0,z,80,8.5,asphalt,.008,3);
    for(const s of [-1,1]){
      flat(23.6*s,z,32,.16,'#f3bb64',.009);
      for(let j=-7;j<=7;j++)flat(j*.88,z+s*5.43,.58,1.72,'#e2d9bf',.011);
      flat(0,z+s*6.86,13.43,.24,white,.011);
      for(let j=-4;j<=4;j++)flat(s*8.01,z+j*.86,1.65,.53,white,.011);
    }
  }
  for(const z of [-48,-28,-14,8,19,29,44,55]){
    const x=z%3===0?-6.65:6.65;
    flat(x,z,.49,1.28,iron,.012);
    for(let i=-3;i<=3;i++)flat(x,z+i*.15,.38,.07,ink,.013);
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
    flat(x,z,across?5.47:2.33,across?2.33:5.47,'#363a46',.015,3);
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
      for(const k of [-1,1])part(k*.93,.25,s*1.76,.36,.48,.52,'#191a22');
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
  // A city bus is tall solid cover. In contrast the cabs leave a shot over
  // the engine. A bus can be flanked at both ends or bypassed via a side lane.
  function bus(x,z,across=false){
    const w=across?11.2:2.75,d=across?2.75:11.2;
    solid(x,z,w,d,3.2);
    flat(x,z,w+.02,d+.02,'#353946',.015,3);
    b(x,1.77,z,w,2.9,d,'#e1e4d8',2);
    b(x,.46,z,w+.04,.51,d+.04,ink,2);
    b(x,3.26,z,w*.77,.32,d*.77,iron,2);
    for(let i=0;i<4;i++){
      const side=facade(x,z,w,d,i),l=side.span;
      side.panel(0,1.1,l,.62,'#116198');
      side.panel(0,1.48,l,.09,sun);
      side.panel(0,2.31,l-.12,1.43,ink);
      if(l<3){
        side.panel(0,2.23,l-.3,1.08,'#28485f',.03,6);
        label(side,'M15',0,2.92,.17,sun,.04);
        for(const s of [-1,1])side.panel(.99*s,.81,.41,.13,white,.04,5);
      }else{
        for(let k=-4;k<=4;k++)side.panel(k*1.22,2.31,1.12,1.19,k%3?'#3e5e74':'#6d899a',.03,6);
        side.panel(0,2.64,l-.15,.063,ink,.05);
        label(side,'CITY BUS',.2,1.09,.32,white,.06);
        side.panel(4.79,1.58,1.26,2.89,ink,.055);
        for(const k of [-1,1]){
          side.panel(4.79+.29*k,1.65,.48,2.34,'#354f5a',.073,6);
          side.panel(5.49*k,.66,.16,.24,k===1?white:'#fd5028',.08,5);
        }
        // Colour-coded route signs on the flanks are legible at spawn.
        // Local right on the south-facing side points toward world -X.
        if(across)for(const k of [-1,1]){
          const west=(i===0?k:-k)<0,tint=west?'#4ed3ff':'#ffa249';
          side.panel(k*3.13,2.3,1.83,.96,ink,.067,5);
          label(side,west?'A':'B',k*2.82,2.29,.73,tint,.083);
          const a=k*3.71,v=.083;
          q(side.p(a,2.29,v),side.p(a-k*.40,2.59,v),
            side.p(a-k*.40,2.28,v),side.p(a-k*.40,1.99,v),tint,5);
        }
        for(const u of [-3.53,3.47]){
          for(const [r,offset,c] of [[.59,.05,'#161e28'],[.32,.07,'#bfc4c0'],[.16,.09,iron]]){
            const rim=j=>side.p(u+r*Math.cos(j*Math.PI/6),.59+r*Math.sin(j*Math.PI/6),offset);
            for(let j=0;j<12;j+=2)q(side.p(u,.59,offset),rim(j),rim(j+1),rim(j+2),c);
          }
        }
      }
    }
  }
  function freight(x,z,across,col,stacked=false){
    const w=across?6.14:2.49,d=across?2.49:6.14;
    solid(x,z,w,d,stacked?5.18:2.59);
    for(let j=0;j<=(stacked?1:0);j++){
      const y=j*2.59+1.295;
      b(x,y,z,w,2.59,d,j?'#8f4637':col,2);
      for(let i=0;i<4;i++){
        const f=facade(x,z,w,d,i),l=f.span;
        for(const s of [-1,1])f.panel(0,y+s*1.24,l,.104,iron);
        if(l>3){
          for(let k=-8;k<=8;k++)f.panel(k*.33,y,.063,2.34,'#343f48',.026);
          f.panel(0,y,2.88,.8,ink,.031);
          label(f,'PIER 12',0,y,.34,white,.04);
        }else{
          f.panel(0,y,.064,2.44,ink);
          for(const u of [-.89,-.29,.29,.89])f.panel(u,y,.057,2.37,stone,.031);
          f.panel(.52,y+.73,.43,.28,sun,.041,5);
        }
      }
    }
  }
  function planter(x,z,w,d){
    solid(x,z,w,d,1.19,'#9b9281',1);
    b(x,1.17,z,w+.08,.14,d+.08,stone);
    b(x,1.28,z,w-.25,.23,d-.25,'#537457',10);
    b(x,1.39,z,w-.51,.13,d-.51,'#73934e',10);
  }
  function waymark(x,z,w,d,dir,id,y=3.03){
    const f=facade(x,z,w,d,dir),col=id==='A'?'#4ed3ff':'#ffa249';
    f.panel(0,y,2.45,2.45,ink,.21,5);
    f.panel(0,y-1.11,2.43,.17,col,.22,5);
    label(f,id,0,y+.06,1.67,col,.23);
  }
  // Masonry and shop fronts recede into the skyline beyond the play space.
  for(const s of [-1,1]){
    solid(0,s*58.5,80,1,2.35,'#b7b4a9',1);
    solid(s*40.5,0,1,118,s>0?1.32:2.35,'#b7b4a9',1);
    b(0,2.35,s*58.5,80,.16,1.13,iron);
    b(s*40.5,s>0?1.32:2.35,0,1.13,.16,118,iron);
    tower(17*s,-70,15,15,43,s>0);
    tower(s*34,-73,13,16,58);
    tower(-8*s,s*81,13,15,63,s<0);
    tower(-56,s*36,16,17,s>0?37:54);
    block(-47,s*14,12,26,4,s>0?'#b47761':'#bc654f',1,'HOTEL',true,true);
    block(s*22,s*65,19,12,3,'#af5a40',s>0?2:0,'HOTEL',false,true);
    tower(50,s*45,15,18,40);
    tank(-48,s*14,17.42);
    for(const z of crosses)signal(-7.74*s,z+s*4.77,s);
  }
  // South terminal. Two exits between the depot and a narrow pizza alley,
  // plus a longer waterside flank behind the haulage sheds.
  block(-34.8,-44,10.4,16,2,'#ac593a',1,'PIZZA');
  block(-13.7,-41.8,11.4,9.3,3,brick,0,'DELI',true);
  flag(facade(-13.7,-41.8,11.4,9.3,2),-1.3);
  taxi(-24,-34,true);
  block(16,-40.7,12.7,8.1,2,'#7c4944',2,'CAFE');
  bus(-.53,-42.6,true);
  kiosk(28.7,-46.8,6.17,4.52,green,'METRO');
  freight(35.6,-38.9,true,'#167678');
  taxi(21.3,-32.8,true);
  // West route bends around the newsstand. A short alley rejoins the
  // avenue behind the coffee shop, clear of the main intersection.
  block(-35.55,-18.5,8.9,17,3,'#984c38',1,'HOTEL',true);
  block(-13,-21.5,10.3,14.4,3,'#b48b6d',3,'CAFE');
  kiosk(-24.44,-20.4,7.27,3.76,'#3e5b70','NEWS');
  block(-14.1,-4.2,12.3,10.45,2,'#995138',1,'PIZZA');
  tank(-14.1,-4.2,10.72);
  taxi(-26.6,-7.7);
  kiosk(-35.3,1.6,4.92,4,'#bc4a33','DELI');
  // East loading alley. Three overlapping corners keep the bridge-side
  // run out of sight of the opposing spawn without closing the outer loop.
  block(12.1,-15,8.7,14.4,3,'#dc915d',3,'DELI',true);
  tank(12.1,-15,14.02);
  block(28.9,-22.6,11.8,10.1,2,'#a75238',2,'HOTEL');
  freight(36.8,-10.8,false,'#32677f');
  taxi(21.8,-12.1,true);
  block(26.8,1,10.45,12.53,3,'#76463c',1,'CAFE');
  flag(facade(26.8,1,10.45,12.53,2),.9);
  // Middle. Opposite sides of the buses and cabs provide staggered
  // peek positions, with two short side streets for switching sites.
  kiosk(3,-27.9,5.32,3.66,'#aa412b','HOT DOGS');
  taxi(-3.45,-18);
  kiosk(-5.3,-7,5.29,2.97,green,'METRO');
  bus(3.54,-3.3);
  kiosk(-.42,7.36,6.99,3.21,'#3e5b70','NEWS');
  taxi(-4.42,19.65);
  block(12.44,8.5,8.77,12.29,2,'#b76343',3,'PIZZA',true);
  kiosk(6.41,12.35,3.31,4.27,'#813b35','CAFE');
  block(11.9,26.8,8.1,9.68,3,'#805549',3,'DELI');
  taxi(4.68,27);
  bus(.7,34,true);
  // A: the covered subway ticket court. Two granite piers flank an open
  // passage under a vaulted glass arcade. Planters offer low sight lines.
  block(-35.5,16.3,9,14.7,3,'#b69674',1,'METRO');
  const station=facade(-35.5,16.3,9,14.7,1);
  station.panel(0,4.96,12.5,1.56,green,.24);
  label(station,'FIFTH AVENUE',0,4.96,.89,white,.29);
  for(const z of [8.52,20.54]){
    solid(-18.05,z,1.22,1.26,6.71,'#b3a896',1);
    b(-18.05,.34,z,1.38,.68,1.43,iron);
    b(-18.05,6.38,z,1.39,.51,1.47,green);
  }
  b(-18.05,6.67,14.53,.39,.39,13.4,green);
  for(let i=0;i<7;i++){
    const z=8.23+2.1*i;
    const p=(j,o=0)=>[-31.15+j*3.31,6.79+Math.sin(j*Math.PI/4)*1.6,z+o];
    for(let j=0;j<4;j++){
      beam(p(j),p(j+1),.126,green);
      if(i<6)q(p(j,.09),p(j+1,.09),p(j+1,2),p(j,2),'#70adc1',6);
    }
  }
  for(const s of [-1,1]){
    const f=facade(-24.47,14.53,12.7,12.7,s>0?0:2);
    f.panel(0,6.53,7.6,1.32,ink,.11);
    label(f,'SUBWAY A',0,6.53,.87,'#4ed3ff',.13);
  }
  kiosk(-23,4.08,5.58,2.78,green,'METRO');
  waymark(-23,4.08,5.58,2.78,2,'A',1.68);
  planter(-30.27,11.45,1.42,3.96);
  planter(-23.6,19.94,5.61,1.36);
  kiosk(-12.28,12.76,5.65,4.86,'#833c2b','DELI');
  block(-15.65,27.25,12.66,9.38,2,'#a65a42',0,'CAFE');
  waymark(-15.65,27.25,12.66,9.38,0,'A',6.32);
  taxi(-24.68,29);
  // B: the pier apron has a long sight line under the bridge and an
  // alternate close route through two stacks of shipping containers.
  freight(33.91,12.72,true,'#146e76',true);
  freight(20.64,16.43,true,'#c45d32');
  freight(34.15,21.64,false,'#20526e');
  freight(18.87,26.38,false,'#356680',true);
  freight(26.4,30.23,true,'#817052');
  waymark(33.91,12.72,6.14,2.49,2,'B',3.65);
  waymark(26.4,30.23,6.14,2.49,0,'B',1.35);
  for(const s of [-1,1]){
    const x=26+s*7.26;
    flat(x,22,.14,18.3,'#eca633',.012);
    for(let j=0;j<10;j++)flat(x+s*.43,13.6+j*1.84,.53,.73,'#dda12f',.012);
    b(x,7.48,22,.82,.59,18.4,'#b64722',2);
    for(const z of [13,31])b(x,7.48,z,.91,.92,1.26,iron);
  }
  for(const [x,z] of [[18.74,13.06],[33.26,31.08],[18.74,31.08]]){
    solid(x,z,1.15,1.21,7.41,'#c14722',2);
    b(x,1.16,z,1.23,2.32,1.28,iron);
    for(let j=0;j<4;j++)b(x,.46+j*.48,z,1.24,.16,1.29,sun);
  }
  b(33.26,6.3,13.06,1.15,2.28,1.21,'#c14722',2);
  for(const z of [13.1,31]){
    b(26,7.41,z,15.1,.69,.79,'#c14722',2);
    b(26,8.74,z,15.1,.29,.41,'#c14722',2);
    for(let i=0;i<12;i++)beam([18.74+i*1.21,7.66+i%2,z],[19.95+i*1.21,8.66-i%2,z],.152,'#c14722');
    const f=facade(26,z,15,.88,z>20?0:2);
    f.panel(0,7.84,7.84,1.37,ink,.04);
    label(f,'PIER 12 B',0,7.84,.74,'#ffa249',.06);
  }
  // North taxi rank and theatre square have three unequal passages to
  // the map centre. The direct cross street allows fast site rotations.
  block(-33.7,35,12.6,17.29,2,'#9a4239',1,'HOTEL',true);
  block(-15.8,41.54,11.7,9.14,3,'#a84c40',0,'CINEMA');
  flag(facade(-15.8,41.54,11.7,9.14,0),-2.43);
  kiosk(-26.26,49.05,6.4,3.46,'#3e5b70','NEWS');
  taxi(-4.64,43.2);
  kiosk(5.5,44.1,5.85,3.11,green,'METRO');
  block(17.33,46.6,10.68,16.21,3,brick,3,'PIZZA',true);
  taxi(27.5,40.5);
  kiosk(34,48,5.9,4.15,'#a64835','CAFE');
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
