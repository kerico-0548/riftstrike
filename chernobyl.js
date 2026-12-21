// Pripyat boulevard. Static geometry is generated once per match.
window.buildChernobyl = function buildChernobyl(geo) {
  const width=80,depth=116,walls=[],sites=[{id:'A',x:-22,z:13,r:4.15},{id:'B',x:24,z:23,r:3.75}];
  const spawns=[[[0,53],[-8,51],[9,53],[-16,50],[18,51]],
                [[0,-53],[9,-52],[-9,-53],[16,-51],[-17,-50]]].map(team=>team.map(([x,z])=>({x,z})));
  const ink='#192936',iron='#394956',stone='#b1ab98',white='#fff1d2',
    asphalt='#737267',shade='#4a4b46',glass='#495e6d',brick='#8d6654';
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

  const letters={A:'0040 0006 4046 0343',B:'0030 0006 0333 0636 3041 4142 4233 3344 4445 4536',
    'А':'0040 0006 4046 0343','П':'0040 0006 4046','Т':'0040 2026','Е':'0040 0006 0333 0646','К':'0006 0340 0346',
    'Ф':'2026 0141 0105 0545 4145','И':'0006 0640 4046','Р':'0040 0006 0343 4043','Я':'0040 0003 0343 4046 2306',
    'Ь':'0006 0343 4346 0646','С':'0040 0006 0646','О':'0040 0006 0646 4046','В':'0040 0006 0646 4046 0343',
    '8':'0040 0006 0646 4046 0343','6':'0040 0006 0646 4346 0343'};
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

  const rust='#9a5030', teal='#365555', warm='#dfb442', dark='#222c31', moss='#737532';
  let seed=68;
  function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  const signs=[-1,1], tau=2*Math.PI;
  function garden(x,z,y,h) {
    b(x,y+h*.32,z,.055*h,.64*h,.05*h,'#433829',9);
    for(let i=0;i<8;i++){
      const a=i*2.39, r=i?h*.20*rnd():0, X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
      const Y=y+h*(1-r/h*1.6-.11*rnd()),R=h*(.107+.083*rnd()),c=['#877938','#9a893e','#747b33','#8d8739','#667137','#576237'][i%6];
      if(i===2||i===5)beam([x,y+.32*h,z],[X,Y,Z],.035*h,'#544c3a');
      if(i&&r>h*.1)q([x,y+.51*h,z],[x+.045*h,y+.52*h,z],[X+.028*h,Y,Z],[X,Y,Z],'#5b472d',9);
      const p=j=>[X+R*Math.cos(j*tau/5+a),Y,Z+R*Math.sin(j*tau/5+a)];
      for(let j=0;j<5;j++)q([X,Y+R*1.4,Z],p(j+1),[X,Y-R*1.5,Z],p(j),c,10);
    }
  }
  function warning(f,x,y,h,v=.07){
    f.panel(x,y,h,h,dark,v,9);f.panel(x,y,.9*h,.9*h,warm,v+.01,9);
    const p=(a,r)=>f.p(x+Math.sin(a)*h*r,y+Math.cos(a)*h*r,v+.022);
    for(let j=0;j<3;j++){const a=j*tau/3;q(p(a-.53,.125),p(a-.53,.411),p(a+.53,.411),p(a+.53,.125),dark)}
    f.panel(x,y,h*.13,h*.13,dark,v+.03);
  }
  function block(x,z,w,d,n,factory,dir,name,far=false) {
    const h=3.63+n*2.9,c=factory?brick:'#afb2a7',t=factory?8:1,accent=factory?teal:z>0?'#377687':'#ac3b27';
    if(far)b(x,h/2,z,w,h,d,c,t);else solid(x,z,w,d,h,c,t);
    b(x,h,z,w+.31,.31,d+.31,iron,9);
    b(x,h+.24,z,w+.13,.22,d+.13,stone,1);
    b(x+w*.16,h+.88,z,w*.33,1.76,d*.37,c,t);
    for(const i of far?[dir]:[0,1,2,3]){
      const f=facade(x,z,w,d,i),L=f.span,m=Math.floor(L/(factory?1.9:2.55)),step=L/m;
      f.panel(0,.37,L,.74,iron,.018,1);
      f.panel(0,3.8,L,.13,stone,.03,1);
      if(!far)f.part(L*.47,h*.5,.13,h,.15,iron,.06,9);
      for(let j=0;j<m;j++) {
        const u=(j+.5)*step-L*.5;
        if(!far)f.panel(u,1.71,step-.12,2.1,iron,.03);
        if(!far)f.panel(u,1.77,step-.25,1.94,j===0?dark:glass,.044,6);
        for(let l=0;l<n;l++) {
          const y=5.1+l*2.9,a=factory?step-.07:step*.63;
          const balcony=!factory&&j%3===1;
          if(balcony)f.panel(u,y,step*.96,2.89,accent,.024,8);
          f.panel(u,y,a+.1,1.79,dark,.04);
          f.panel(u,y,a,1.62,[glass,'#34414a','#435059','#28353d','#2d383d'][Math.floor(rnd()*5)],.054,6);
          if(!far)f.panel(u+.17*a,y,.061,1.67,iron,.063);
          f.panel(u,y+.39,a,.069,iron,.072);
          if(far)continue;
          if(balcony){
            f.part(u,y-1.11,step-.12,.19,.86,stone,.38,1);
            f.part(u,y-.69,step-.16,.72,.084,accent,.8,2);
            f.part(u,y-.24,step-.1,.067,.1,dark,.8,9);
          }else if(!factory&&l<2){
            f.part(u,y-.9,a+.25,.091,.22,iron,.09,9);
            f.panel(u-.41*a,y-1.05,.082,.32,'#696756',.04);
          }
        }
      }
      if(name&&i===dir) {
        const u=name==='АПТЕКА'?2.31:0;
        f.part(u,3.16,L+.06-u*2,.84,.33,accent,.12,9);
        label(f,name,u,3.16,.54,white,.31);
      }
    }
  }
  function barricade(x,z,w=5,h=1.47) {
    solid(x,z,w,1.17,h);b(x,h*.24,z,w,h*.48,1.17,'#918d79',1);
    b(x,h*.72,z,w-.19,h*.56,.72,stone,1);
    for(const i of [0,2]) {
      const f=facade(x,z,w,.72,i),y=h*.754;
      f.panel(0,y,w-.36,.4,dark,.03,9);
      for(let k=-w/2+.24;k<w/2-.71;k+=.64)q(f.p(k,y-.2,.052),f.p(k+.32,y-.2,.052),f.p(k+.58,y+.2,.052),f.p(k+.26,y+.2,.052),warm,9);
    }
  }
  function guide(f,y,u,s,id,v) {
    const c=id==='A'?'#4ed3ff':'#ffa249';
    f.panel(u,y,1.66,.84,ink,v);
    label(f,id,u-.3*s,y,.61,c,v+.02);
    const p=(a,r)=>f.p(u+a*s,y+r,v+.02);
    for(const k of signs)q(p(.1,.26*k),p(.36,.26*k),p(.68,0),p(.42,0),c,5);
  }
  function shed(x,z,w,d,c,booth=false) {
    const h=booth?3.38:2.9;
    solid(x,z,w,d,h,c,booth?1:2);
    b(x,h,z,w+.32,.17,d+.32,iron,9);
    b(x,.13,z,w+.04,.26,d+.03,iron,9);
    for(const i of [0,2]){
      const f=facade(x,z,w,d,i);
      if(booth) {
        f.panel(0,1.81,w-.73,1.26,dark,.036);
        for(let j=-1;j<2;j++)f.panel(j*(w-.92)/3,1.81,(w-.92)/3-.08,1.08,glass,.05,6);
        f.panel(0,2.94,w,.63,teal,.036,9);
        label(f,'КАССА',0,2.94,.39);
        if(w>=8&&z>30&&i===0)for(const s of signs)guide(f,2.92,3.12*s,s,s<0?'A':'B',.053);
      }else{
        warning(f,0,1.66,.82);
        for(const s of signs)f.part(s*(w*.5-.19),1.46,.11,2.91,.094,iron,.06,9);
      }
    }
  }
  function bus(x,z,c) {
    solid(x,z,2.82,8.52,3.21);
    flat(x,z,2.9,8.71,dark,.022,3);
    b(x,1.79,z,2.82,2.77,8.52,c,9);
    b(x,3.16,z,2.69,.13,8.39,stone,9);
    for(let i=0;i<4;i++){
      const f=facade(x,z,2.82,8.52,i),L=f.span;
      f.panel(0,1.24,L,.27,'#953925',.021,9);
      f.panel(0,2.24,L-.13,1.38,dark,.023);
      const n=i%2?7:2;
      for(let j=0;j<n;j++)f.panel(((j+.5)/n-.5)*(L-.13),2.24,(L-.17)/n-.08,1.23,j%3===0?glass:'#344753',.04,6);
      if(i%2){
        for(const s of signs){
          const p=(j,r,y)=>f.p(2.78*s+r*Math.sin(tau*j/12),.51+r*Math.cos(tau*j/12),y);
          for(const [r,a,col] of [[.52,.04,dark],[.28,.06,iron]])for(let j=0;j<12;j+=2)q(p(j,r,a),p(j+1,r,a),p(j+2,r,a),p(0,0,a),col);
          if(i===1)f.part(s*2.78,.53,.73,.96,2.75,dark,-1.37);
        }
      } else {
        f.panel(0,2.96,1.28,.36,dark,.036);
        label(f,'86',0,2.96,.29);
        f.part(0,.45,L,.19,.15,iron,.09,9);
        f.panel(0,.83,1.26,.42,dark,.034);
        for(let j=-3;j<=3;j++)f.panel(j*.16,.83,.052,.38,iron,.06,9);
        for(const s of signs)f.panel(s*1,.82,.39,.27,i===0?'#ae4133':'#d6b582',.036,6);
      }
    }
  }

  // Park skyline
  function wheel(x,z){
    const R=14.5,Y=17.25,col='#955039',light='#dd9e43',N=24;
    const p=(j,r,y)=>[x+r*Math.cos(j*tau/N),Y+r*Math.sin(j*tau/N),z+y];
    for(const s of signs){
      for(const k of signs)beam([x,Y,z+s*1.35],[x+k*6.2,0,z+s*4.2],.54,col);
      for(let j=0;j<N;j++){
        beam(p(j,R,s),p(j+1,R,s),.18,col);
        beam(p(j,R-1.42,s),p(j+1,R-1.42,s),.13,col);
        beam(p(j,R-1.42,s),p(j+1,R,s),.12,col);
        beam(p(j,0,s),p(j,R,s),.102,col);
      }
    }
    b(x,Y,z,1.42,1.42,3.8,col,9);
    for(let j=0;j<N;j++){
      const [u,v]=p(j,R,0);beam(p(j,R,-1),p(j,R,1),.17,col);
      b(u,v-1.76,z,1.74,1.01,1.79,light,9);
      b(u,v-.13,z,1.96,.14,1.84,warm,9);
      b(u,v-1.28,z,1.86,.13,1.83,'#b37730',9);
      for(const k of signs)b(u+k*.67,v-.74,z,.082,1.18,.081,col,9);
    }
  }
  function tower(x,z,rows,N=16){
    for(let i=1;i<rows.length;i++){
      const p=(j,k)=>[x+rows[k][1]*Math.cos(tau*j/N),rows[k][0],z+rows[k][1]*Math.sin(tau*j/N)];
      for(let j=0;j<N;j++)q(p(j,i-1),p(j,i),p(j+1,i),p(j+1,i-1),rows[i][2]||stone,1);
    }
  }
  // Three non-parallel paths: residential courtyards, the bus station and
  // a service route under the district heating main. No shared mirror seam.
  function planter(x,z,w,d,h) {
    solid(x,z,w,d,.79,stone,1);
    flat(x,z,w-.25,d-.25,'#4e4b33',.797,10);
    garden(x,z,.79,h);
    for(const i of [1,3]){
      const f=facade(x,z,w,d,i);
      f.panel(0,.63,d,.09,iron,.02,9);
    }
  }
  function siteSign(x,z,w,d,i,id,u=0){
    const c=id==='A'?'#4ed3ff':'#ffa249',f=facade(x,z,w,d,i);
    f.panel(u,2.52,3.8,4,ink,.19,9);
    f.panel(u,4.45,3.8,.14,c,.2,5);
    label(f,id,u,2.47,2.73,c,.21);
  }
  function pipe(x1,x2,y,z,r,c){
    const p=(j,x)=>[x,y+Math.sin(j*tau/10)*r,z+Math.cos(j*tau/10)*r];
    for(let j=0;j<10;j++)q(p(j,x1),p(j,x2),p(j+1,x2),p(j+1,x1),c,9);
  }
  function pipeway(x1,x2,z,y){
    for(const s of signs){
      pipe(x1,x2,y,z+s*.48,.37,s>0?rust:teal);
      for(let x=x1+1.3;x<x2;x+=3.1)pipe(x,x+.14,y,z+s*.48,.431,'#b3a995');
    }
    for(const x of [x1+.5,(x1+x2)/2,x2-.5]){
      b(x,y-.49,z,.24,.25,2.14,iron,9);
      b(x,y-.86,z,.25,.58,.21,iron,9);
    }
    b((x1+x2)*.5,y-1.21,z,x2-x1,.27,.54,dark,9);
  }
  function exchanger(x,z){
    // Solid square plinth below the insulated vessel matches the collision footprint.
    solid(x,z,3.8,3.8,4.9);
    b(x,1.31,z,3.8,2.62,3.8,teal,2);
    b(x,2.61,z,3.93,.16,3.93,iron,9);
    tower(x,z,[[2.68,1.74],[3.14,1.74,stone],[3.39,1.74,rust],[4.63,1.74,stone],[4.91,1.13,iron],[5.01,.01,iron]],12);
    for(const i of [0,2])warning(facade(x,z,3.8,3.8,i),0,1.43,1.02);
  }
  // Opposite skyline silhouettes make it possible to orient without the radar.
  wheel(-2,-66);
  for(const [x,z] of [[3,77],[29,93]])tower(x,z,[[0,15],[6,13],[15,9.21],[24,7.83],[31,8.35],[34,8.88,rust],[34.6,8.88]],24);
  for(const [x,z] of [[17,-68],[20,65]]){
    tower(x,z,Array.from({length:10},(_,i)=>[i*4.9,1.79-i*.076,i%2?stone:rust]),10);
    for(const s of signs)for(const k of signs)b(x+2.35*s,21.8,z+2.35*k,.23,43.6,.23,iron,9);
    for(let j=0;j<7;j++){
      b(x,6*j,z,5.25,.25,5.25,iron,9);
      for(const s of signs)beam([x-2.31,j*6,z+2.31*s],[x+2.31,j*6+6,z+2.31*s],.18,iron);
    }
  }
  flat(0,0,180,180,'#807f6c',0,1);
  flat(0,0,14.4,116,asphalt,.003,3);
  flat(-22,-7.5,9.5,89,'#706e62',.004,3);
  flat(24,-7,9.2,90,'#686860',.004,3);
  flat(-19,1,42,10,asphalt,.005,3);
  flat(21,-30,37,8,asphalt,.005,3);
  flat(-17,28,44,9,asphalt,.005,3);
  flat(18,38,44,9,'#757468',.005,3);
  flat(-22,12,16,16,'#a5a18e',.007,1);
  flat(24,22,17,20,'#8e928a',.007,3);
  for(const s of signs) {
    flat(0,s*51,80,10,asphalt,.006,3);
    flat(s*7.27,0,.19,88,'#ede1be',.012);
    for(let j=-14;j<=14;j++)flat(s*.159,j*3.86,.13,2.38,warm,.011);
    solid(0,s*58.5,80,1,2.35,'#b7b4a9',1);
    solid(s*40.5,0,1,118,2.35,'#b7b4a9',1);
    b(0,2.35,s*58.5,80,.16,1.13,iron);
    b(s*40.5,2.35,0,1.13,.16,118,iron);
    block(-49,s*23,12,22,5,false,1,'',true);
    block(-26,s*67,20,11,6,false,s>0?2:0,'',true);
    block(53,s*22,16,29,2,true,3,'',true);
    for(let j=0;j<6;j++)garden(s*(6+j*5.1),61*(j%2?1:-1),0,7+rnd()*6);
    for(const t of signs){
      const x=7.6*s,y=6.9,z=29*t;
      b(x,y/2,z,.17,y,.17,iron,9);
      beam([x,y-.5,z],[x-s*2,y,z],.086,iron);
      b(x-s*2,y,z,.73,.19,.59,dark,9);
      b(x-s*2,y-.11,z,.58,.04,.47,'#fde1a0',5);
      beam([x,y,z],[x,y-.62,z*.53],.037,dark);
      beam([x,y-.62,z*.53],[x,y,0],.037,dark);
    }
  }
  for(const z of [-44,-25,7.8,30])for(let j=-6;j<=6;j++)flat(j*.97,z,.53,1.87,'#ddd5bd',.012);
  for(let j=0;j<14;j++){
    flat(-22,-45+j*3.3,.14,1.85,'#d7cdb1',.013);
    flat(24,-44+j*3.7,.14,1.85,'#e1ba54',.013);
  }

  // Park gate. Attackers can cut towards the cafe, hide behind the bus,
  // or follow the loading road to the right of the machine hall.
  for(const s of signs){
    solid(6.84*s,-42.35,.7,1.2,4.36,stone,1);
    b(6.84*s,1.24,-42.35,.81,2.48,1.24,'#ae4327',8);
  }
  b(0,4.88,-42.35,14.6,1.45,.67,stone,1);
  for(const i of [0,2]){
    const f=facade(0,-42.35,14.6,.67,i);
    label(f,'ПРИПЯТЬ',0,4.88,1.22,'#9b412a');
    for(const s of signs){
      warning(f,s*6.53,4.88,1.04);
      guide(f,4.88,s*4.97,s,(s<0)===(i===0)?'A':'B',.07);
    }
  }
  block(-13.8,-39.4,10,7,2,false,2,'КАФЕ');
  block(15.8,-35.2,12.9,16,2,true,2,'');
  bus(2.85,-34,'#557987');
  barricade(-3.1,-27.5,5.7,1.19);
  planter(-5.4,-36,2.5,3.6,6.37);
  // A low connecting gallery crossing the boulevard. It clears jumping players.
  block(-12.3,-16.8,9.4,15,3,false,2,'');
  block(12.85,-13.6,13.7,15.8,2,true,2,'');
  b(0,6.45,-16.4,16,2.9,2.8,'#979c96',1);
  b(0,7.95,-16.4,16,.22,3.12,iron,9);
  for(const i of [0,2]){
    const f=facade(0,-16.4,16,2.8,i);
    f.panel(0,6.52,15.12,1.94,dark);
    for(let j=-5;j<=5;j++)f.panel(j*1.35,6.54,1.22,1.68,j%4?glass:'#32454c',.035,6);
    f.panel(0,5.22,15.46,.22,rust,.038,9);
  }
  shed(-3.5,-8.6,8.2,4.45,'#8e958d',true);
  shed(3.55,3.3,7.6,5.36,'#7c3e24');
  bus(-3.3,16,'#d9b359');
  barricade(3.1,24.4,6.1,1.28);
  shed(2,38,8.6,4.3,teal,true);
  planter(-5.8,33,2.1,4.5,7.42);

  // A: apartments and a quiet, broad pharmacy courtyard. The west service
  // alley bypasses the ticket office; a bus shields a rotation from the back.
  block(-32,-31,10,23,3,false,1,'');
  shed(-22,-31,4.3,5.36,teal,true);
  shed(-35.6,-14,8.8,4.6,rust);
  shed(-32.4,-5.7,6.6,4.2,teal);
  planter(-23.5,-15.5,5.6,3.9,8.32);
  barricade(-22.8,-7.5,5,1.38);
  shed(-24.25,1.75,8.5,3.9,stone,true);
  block(-32,12.6,8,13.2,3,false,1,'АПТЕКА');
  siteSign(-32,12.6,8,13.2,1,'A',-3.85);
  block(-11,12,8,15,2,false,2,'');
  planter(-17,6.9,4,2.6,7.6);
  planter(-25.65,7,4.7,2,6.81);
  bus(-29.8,25.9,'#aba57c');
  shed(-19.33,23,6,3.3,teal);
  barricade(-34.2,33,5.1,1.53);
  block(-11.5,34.4,9.3,16,2,false,0,'');
  shed(-29,40,12,7.4,rust);
  planter(-22.1,47.5,3.5,3.2,7.54);
  planter(-36.5,52,4.2,5.2,9.49);
  planter(-32.5,-48.3,5.6,4.1,6.8);

  // B: tighter, offset turbine yard. Two doglegs in the eastern service
  // lane give short flanks; exposed centre exits trade distance for speed.
  shed(30.7,-43,12,4.7,rust);
  block(32,-25.7,10,16,1,true,3,'');
  exchanger(23.4,-21);
  shed(35.1,-11,9.8,5.2,teal);
  shed(23.8,-3.15,4,3.6,rust);
  block(14,8.2,10,14.4,1,true,0,'');
  shed(27.5,5.8,7.5,6.1,iron);
  pipeway(13,28,6.4,6);
  b(27.5,3.8,6.4,.46,1.85,.46,iron,9);
  barricade(34.4,0,6.8,1.17);
  block(31.5,23.5,5.5,13,2,true,3,'');
  siteSign(31.5,23.5,5.5,13,3,'B');
  block(13.1,27,10,14,1,true,1,'');
  exchanger(23.2,15);
  shed(24,30.5,6,3.3,'#b7633d');
  pipeway(13,32,25.8,6.45);
  shed(36,34,8,3.5,teal);
  shed(15.2,43,9,5.6,rust);
  block(30.5,41.8,11.9,7.8,1,true,0,'');
  barricade(20.4,38,3.8,1.12);
  for(const s of signs){
    flat(36.8+s*.76,1.3,.12,56.9,'#454e51',.014,9);
    for(let i=0;i<9;i++)flat(24+s*4.24,13.64+i*1.99,.18,1.2,'#d7962c',.011,9);
  }
  for(let j=0;j<54;j++)flat(36.8,-26.2+j*1.04,2.46,.27,'#65544b',.011,9);
  for(let j=0;j<221;j++){
    const x=(6.1+rnd()*1.04)*(j%2?1:-1),z=rnd()*100-50;
    flat(x,z,.1+rnd()*.12,.07+rnd()*.07,j%5?moss:warm,.025,10);
    if(j%3===0)q([x,.02,z],[x+.09,.02,z],[x+.14,.26,z],[x+.13,.25,z],moss,10);
  }
  return {walls,spawns,sites,width,depth};
};
