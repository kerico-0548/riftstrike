// Pripyat · evacuation corridor. Metres, +Z towards the containment checkpoint.
// Keep collision footprints identical with and without the Blender models.
window.buildChernobyl = function buildChernobyl(geo) {
  const width=90,depth=176,walls=[],sites=[{id:'A',x:-25,z:15,r:4.4},{id:'B',x:26,z:24,r:4.15}];
  const spawns=[[[0,82],[-7,81],[8,81],[-15,82],[17,80]],
                [[0,-82],[8,-81],[-8,-81],[17,-80],[-16,-82]]].map(team=>team.map(([x,z])=>({x,z})));
  const ink='#152629',iron='#3d4b4d',stone='#b6ae99',white='#f3e7cb',
    asphalt='#626362',shade='#42443f',glass='#3c5960',brick='#985f47';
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
    '0':'0040 0006 4046 0646','1':'0220 2026 0646','4':'0003 0343 4046','6':'0040 0006 0343 4346 0646',
    '9':'0040 0003 0343 4046 0646','Н':'0006 0343 4046','Ч':'0003 0343 4046','Б':'0040 0006 0343 4346 0646',
    'Ы':'0006 0323 2326 0626 4046','Л':'0620 2040 4046','М':'0006 0023 2340 4046','Ц':'0005 3035 0545 4546',
    'Х':'0046 4006','У':'0023 4023 2306','Ш':'0006 2026 4046 0646','З':'0040 4046 0343 0646',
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

  const rust='#9a5030', teal='#365555', warm='#dfb442', dark='#222c31';
  let seed=68;
  function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  const signs=[-1,1], tau=2*Math.PI;
  function garden(x,z,y,h) {
    // Sample all random parameters before checking asset availability.
    const yaw=rnd()*tau;
    if(geo.asset?.('tree',x,y,z,yaw,h/8))return;
    b(x,y+h*.32,z,.055*h,.64*h,.05*h,'#433829',9);
    for(let i=0;i<5;i++){
      const a=yaw+i*2.39,r=i?h*(.145+.034*Math.cos(a)):0, X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
      const Y=y+h*(.92-r/h*1.7+.065*Math.sin(a)),R=h*(.144+.034*Math.cos(a)),c=['#877938','#9a893e','#747b33','#8d8739','#667137','#576237'][i%6];
      if(i===2||i===5)beam([x,y+.32*h,z],[X,Y,Z],.035*h,'#544c3a');
      if(i&&r>h*.1)q([x,y+.51*h,z],[x+.045*h,y+.52*h,z],[X+.028*h,Y,Z],[X,Y,Z],'#5b472d',9);
      const p=j=>[X+R*Math.cos(j*tau/4+a),Y,Z+R*Math.sin(j*tau/4+a)];
      for(let j=0;j<4;j++)q([X,Y+R*1.4,Z],p(j+1),[X,Y-R*1.5,Z],p(j),c,10);
    }
  }
  function warning(f,x,y,h,v=.07){
    f.panel(x,y,h,h,dark,v,9);f.panel(x,y,.9*h,.9*h,warm,v+.01,9);
    const p=(a,r)=>f.p(x+Math.sin(a)*h*r,y+Math.cos(a)*h*r,v+.022);
    for(let j=0;j<3;j++){const a=j*tau/3;q(p(a-.53,.125),p(a-.53,.411),p(a+.53,.411),p(a+.53,.125),dark)}
    f.panel(x,y,h*.13,h*.13,dark,v+.03);
  }
  // Crumbled paint, cracked glazing and stripped wall sections. Keep all
  // silhouettes within the building footprint at playable eye level.
  function scar(f,u,y,w,h,c,v=.038,t=8){
    const l=u-w/2,r=u+w/2;
    q(f.p(l,y,v),f.p(r,y,v),f.p(r-w*.17,y+h*.54,v),f.p(u-w*.28,y+h*.77,v),c,t);
    q(f.p(u-w*.28,y+h*.77,v),f.p(r-w*.17,y+h*.54,v),f.p(r-w*.43,y+h*.85,v),f.p(u-w*.33,y+h,v),c,t);
  }
  function block(x,z,w,d,n,factory,dir,name,far=false) {
    const h=3.63+n*2.9,c=factory?brick:['#a9aaa0','#c3b9a2','#b9b9ac'][Math.floor(rnd()*3)];
    const accent=factory?'#456261':x<-25?'#527269':z>0?'#377687':'#9b4b37';
    if(far)b(x,h/2,z,w,h,d,c,factory?8:1);else solid(x,z,w,d,h,c,factory?8:1);
    b(x,h,z,w+.31,.31,d+.31,iron,9);
    b(x,h+.24,z,w+.13,.22,d+.13,stone,1);
    b(x+w*.16,h+.88,z,w*.33,1.76,d*.37,c,factory?8:1);
    if(!far&&n>1){
      b(x-1,h+1.85,z-.8,.094,3.8,.094,iron,9);
      for(let j=0;j<3;j++)b(x-1,h+3.75-j*.36,z-.8,1.5-.22*j,.066,.074,dark);
    }
    for(const i of far?[dir]:[0,1,2,3]){
      const f=facade(x,z,w,d,i),L=f.span,m=Math.max(1,Math.floor(L/(factory?3.9:3.18))),step=L/m;
      if(!far){
        f.panel(0,.66,L,1.32,'#696b59',.018,1);
        f.part(0,3.54,L+.12,.24,.31,stone,.075,1);
        f.part(L*.47,h*.5,.13,h,.15,iron,.06,9);
      }
      for(let j=0;j<m;j++) {
        const u=(j+.5)*step-L*.5;
        if(!far){
          if(factory)f.part(u-step*.48,h/2,.27,h,.26,'#aea691',.07,1);
          if((factory&&j%3===0)||(!factory&&j===0)){
            f.panel(u,1.46,step*.79,2.88,dark,.047);
            f.panel(u,1.38,step*.73,2.68,accent,.052,2);
            f.panel(u,1.38,.043,2.68,ink,.06);
            f.panel(u,1.25,step*.73,.14,iron,.07,9);
            warning(f,u+.33,1.86,.52,.09);
          }else if(!factory&&j%2){
            f.panel(u,1.81,step*.72,1.64,dark,.04);
            f.panel(u,1.86,step*.67,1.42,glass,.054,6);
            for(const r of signs)f.panel(u+r*.27,1.84,.086,1.62,iron,.072);
            if(rnd()<.48){
              const p=(a,k)=>f.p(u+a,1.8+k,.088);
              q(p(-1,-.38),p(.96,.24),p(.96,.47),p(-1,-.15),'#816959',9);
            }
          }else{
            const dx=(rnd()-.5)*step*.23;
            if(rnd()<.6)scar(f,u+dx,.83+rnd()*.54,step*(.22+.46*rnd()),.28+rnd()*1.14,factory?'#98725c':'#937c62',.04,factory?1:8);
            if(rnd()<.78)scar(f,u-dx,.013,step*(.4+rnd()*.37),.19+rnd()*.72,'#555844',.042,10);
            if(factory&&j%3===2){
              f.panel(u,2.52,step*.81,.82,dark,.061);
              for(let k=0;k<4;k++)f.panel(u,2.24+.18*k,step*.78,.077,iron,.076,9);
            }
          }
        }
        for(let l=0;l<n;l++) {
          const y=5.1+l*2.9,a=factory?step*.84:step*.64;
          const balcony=!factory&&j%3===1;
          if(balcony)f.panel(u,y,step*.96,2.89,accent,.024,1);
          const intact=rnd()>.21;
          if(!far)f.panel(u,y,a+.17,1.82,'#1c2727',.04);
          const col=intact?[glass,'#34414a','#435059','#2d383d'][Math.floor(rnd()*4)]:'#142325';
          f.panel(u,y,a,1.62,col,.054,intact?6:0);
          if(far)continue;
          f.panel(u+(factory?0:.15)*a,y,.066,1.69,iron,.063);
          f.panel(u,y+.39,a,.069,iron,.072);
          if(!intact){
            const p=(x,z)=>f.p(u+a*x,y+z,.059);
            q(p(-.493,-.8),p(-.19,-.8),p(-.28,-.45),p(-.493,.35),glass,6);
          }
          if(balcony){
            f.part(u,y-1.11,step-.12,.19,.86,stone,.38,1);
            f.panel(u,y-.69,step-.23,.72,l%4?accent:'#8b7158',.8,2);
            f.panel(u,y-.24,step-.1,.067,dark,.812,9);
            for(const s of signs){
              const e=(step*.5-.115)*s,p=(r,k)=>f.p(u+e,y+k,r);
              q(p(0,-1.05),p(.8,-1.05),p(.8,-.34),p(0,-.34),iron,9);
            }
          }else if(!factory&&l<2){
            f.panel(u,y-.9,a+.25,.091,iron,.09,9);
            f.panel(u-.41*a,y-1.17,.085,.47,'#696756',.04);
          }
        }
      }
      if(name&&i===dir) {
        const u=name==='АПТЕКА'?2.31:0;
        f.part(u,3.13,L+.06-u*2,.88,.33,accent,.12,9);
        label(f,name,u,3.13,.53,white,.31);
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
        if(w>=8)for(const s of signs)guide(f,2.92,3.12*s,s,(s<0)===(i===0)?'A':'B',.053);
        f.part(0,1.14,w-.53,.09,.19,iron,.06,9);
      }else{
        if(w>6&&Math.abs(x)<7){
          for(const s of signs)guide(f,2.04,1.78*s,s,(s<0)===(i===0)?'A':'B',.053);
        }else warning(f,0,1.66,.82);
        for(const s of signs)f.part(s*(w*.5-.19),1.46,.11,2.91,.094,iron,.06,9);
      }
    }
    // Narrow end of a container or closed ticket hatch, as seen on flanks.
    for(const i of [1,3]){
      const f=facade(x,z,w,d,i);
      if(booth){
        f.panel(0,1.73,d*.65,1.41,dark,.025);
        f.panel(0,1.74,d*.62,1.31,teal,.036,2);
        f.panel(0,1.74,.073,1.31,iron,.052);
        f.part(0,1.04,d*.7,.11,.21,iron,.061);
      }else{
        f.panel(0,1.49,d-.4,2.37,iron,.025,9);
        for(const s of signs){
          const u=(d*.5-.23)*.5*s;
          f.panel(u,1.49,d*.5-.28,2.22,c,.041,2);
          f.panel(u*.65,1.46,.09,2.31,stone,.067,9);
          f.panel(u*.65,1.11,.41,.08,iron,.08,9);
        }
      }
    }
  }
  function bus(x,z,c,yaw=0) {
    solid(x,z,2.82,8.52,3.21);
    flat(x,z,2.9,8.71,dark,.022,3);
    if(geo.asset?.('bus',x,0,z,yaw,1))return;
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
    if(geo.asset?.('wheel',x,0,z,0,1))return;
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
    f.part(u,2.52,3.8,4,.32,ink,.16,9);
    f.panel(u,4.45,3.8,.14,c,.335,5);
    label(f,id,u,2.47,2.73,c,.342);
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
  // Radiator fins and a big striped funnel against the skyline.
  function chimney(x,z){
    tower(x,z,Array.from({length:11},(_,i)=>[i*4.04,1.79-i*.076,i%2?stone:'#bd4529']),14);
    for(const s of signs)for(const k of signs)b(x+2.35*s,17.8,z+2.35*k,.23,35.6,.23,iron,9);
    for(let j=0;j<7;j++){
      const y=j*5.9;
      b(x,y,z,5.25,.25,5.25,iron,9);
      if(j===6)break;
      for(const s of signs){
        beam([x-2.31,y,z+2.31*s],[x+2.31,y+5.9,z+2.31*s],.18,iron);
        beam([x+s*2.31,y,z-2.31],[x+s*2.31,y+5.9,z+2.31],.14,iron);
      }
    }
    b(x,40.44,z,2.24,.17,2.24,dark,9);
    for(const s of signs)b(x+s,40.67,z,.18,.31,.18,'#ff5534',5);
  }
  function cooling(x,z,scale) {
    const rows=[[3,15.9],[5,15.14],[13,11.86],[20,10.03],[25,9.21],[31,8.74],[38,8.94],[40,9.28,'#b05636'],[41,9.32,stone],[42,9.62,iron],[42,8.91,dark],[38,8.66,dark]];
    tower(x,z,rows.map(([y,r,c])=>[y*scale,r*scale,c]),32);
    for(let i=0;i<32;i++){
      const p=a=>[x+Math.sin(a*tau/32)*16.42*scale,0,z+Math.cos(a*tau/32)*16.42*scale];
      const u=p(i),v=p(i+1);
      beam(u,[v[0],3.7*scale,v[2]],.48,stone);
      beam(v,[u[0],3.7*scale,u[2]],.48,stone);
    }
  }
  // Old trolleybus lines, attached to insulators above the roadway.
  function wires(x,z,Z,n){
    const step=(Z-z)/n,y=7.6;
    for(let j=0;j<=n;j++){
      const start=z+step*j;
      b(x,3.8,start,.23,y,.23,iron,9);
      b(x,1.02,start,.33,2.04,.33,'#887a65',1);
      beam([x,y-1.11,start],[x-2.5,y-.23,start],.102,iron);
      b(x-2.49,y-.23,start,1.28,.2,.53,dark,9);
      b(x-2.61,y-.35,start,.91,.048,.42,'#ead2a4',5);
      if(j===n)continue;
      for(let k=0;k<2;k++){
        const p=t=>[x-k*.31,y-.14-k*.38-.98*Math.sin(t*Math.PI),start+step*t];
        for(let a=0;a<4;a++)beam(p(a/4),p((a+1)/4),.036,dark);
      }
    }
  }
  function crossing(x,z,X,w,y){
    b((x+X)/2,y,z,X-x,3,w,'#8e9b91',1);
    b((x+X)/2,y+1.55,z,X-x,.22,w+.31,iron,9);
    for(const i of [0,2]){
      const f=facade((x+X)/2,z,X-x,w,i);
      f.panel(0,y,X-x-.27,2.07,dark);
      const n=Math.floor((X-x)/1.31),a=(X-x)/n;
      for(let j=0;j<n;j++){
        const u=(j+.5)*a-(X-x)/2;
        if(j%7===2)continue;
        f.panel(u,y,a-.1,1.88,j%4?glass:'#32454c',.035,6);
      }
      f.panel(0,y-1.15,X-x,.19,rust,.038,9);
      f.panel(0,y+.42,X-x,.073,iron,.047);
    }
  }
  function roadMark(x,z,w,d,c=white){
    flat(x,z,w,d,c,.016,1);
    // Faded ends and chips in the lane paint.
    if(rnd()<.42)flat(x+rnd()*.12,z+d*.33,w*.58,d*.13,asphalt,.017,3);
  }
  function clearanceGate(){
    const z=-65;
    for(const s of signs){
      solid(8.42*s,z,1.12,2.2,5.55,stone,1);
      b(8.42*s,1.17,z,1.22,2.34,2.29,'#7c4136',8);
      b(8.42*s,4.18,z,1.1,.19,2.32,teal,9);
    }
    b(0,5.79,z,18.7,2.22,1.66,'#958e78',1);
    b(0,6.99,z,19.12,.19,2.12,iron,9);
    b(0,4.63,z,18.92,.17,1.89,dark,9);
    for(const i of [0,2]){
      const f=facade(0,z,18.7,1.66,i);
      f.panel(0,5.8,12.15,1.9,'#285257',.019,9);
      label(f,'ПРИПЯТЬ',0,5.79,1.42,dark,.061);
      label(f,'ПРИПЯТЬ',.045,5.864,1.42,white,.083);
      for(const s of signs){
        warning(f,s*8.46,5.81,1.22);
        guide(f,5.83,s*6.92,s,(s<0)===(i===0)?'A':'B',.07);
        const a=facade(8.42*s,z,1.12,2.29,i);
        a.panel(0,1.48,.76,1.02,dark,.044);
        for(let k=0;k<3;k++){
          const p=(u,v)=>a.p(u,1.11+k*.28+v,.07);
          q(p(-.36,-.09),p(.36,.09),p(.36,.24),p(-.36,.06),warm,5);
        }
      }
    }
  }
  function memorial(){
    const z=62;
    solid(1.11,z,10.18,2.74,2.68);
    b(0,.27,z,12.4,.54,2.74,'#9b9686',1);
    b(0,1.54,z,12.16,2.11,2.4,'#405e61',1);
    b(0,2.64,z,12.26,.12,2.54,'#baa780',9);
    // Two tapered concrete pylons, with a square base at ground level.
    const prism=(x,X,u,U,y,d,c)=>{
      const p=(a,h,s)=>[a,h,z+s*d/2];
      for(const s of signs)q(p(x,0,s),p(X,0,s),p(U,y,s),p(u,y,s),c,1);
      for(const [a,t] of [[x,u],[X,U]])q(p(a,0,-1),p(a,0,1),p(t,y,1),p(t,y,-1),c,1);
      q(p(u,y,-1),p(u,y,1),p(U,y,1),p(U,y,-1),c,1);
    };
    solid(-5.09,z,2.22,2.74,9.02);
    prism(-6.06,-3.98,-6.06,-4.73,9.02,2.74,stone);
    prism(-3.92,-2.14,-3.92,-3.63,6.38,1.5,'#954932');
    for(const i of [0,2]){
      const f=facade(0,z,12.16,2.4,i),s=i===0?1:-1;
      label(f,'ЧЕРНОБЫЛЬ',s*1.22,1.58,.99,dark,.027);
      label(f,'ЧЕРНОБЫЛЬ',s*1.26,1.63,.99,white,.05);
      const g=facade(0,z,12.4,2.74,i);
      g.panel(-s*5.36,5.51,.74,6.33,ink,.023);
      for(let j=0;j<4;j++)label(g,'1986'[j],-s*5.36,7.88-1.56*j,.95,warm,.043);
      g.part(-s*3.86,3.8,1.65,1.65,.69,iron,-.316,9);
      warning(g,-s*3.86,3.8,1.65,.054);
      for(const a of signs)guide(g,.6,s*(a*3.34+1.12),a*s,a<0?'A':'B',.055);
    }
  }
  function hall(){
    // Rusted lattice trusses span the B site. Missing panels leave strips
    // of sunlight, keeping sight-lines clear from the defenders' rotation.
    for(const z of [18,22,28,31.7]){
      b(26,7.6,z,19,.25,.34,iron,9);
      for(const s of signs){
        const p=(k,y)=>[26+s*k,y,z];
        beam(p(0,10.9),p(9.6,8.3),.25,rust);
        for(let j=0;j<5;j++){
          const k=j*1.9;
          beam(p(k,10.9-k*.27),p(k+1.9,7.6),.112,iron);
          beam(p(k,10.9-k*.27),p(k,7.6),.122,iron);
        }
        b(26+s*8.68,6.8,z,.41,3.47,.42,iron,9);
      }
    }
    for(const s of signs){
      for(let j=0;j<10;j++){
        if((j+2*s)%4===0)continue;
        const p=(u,k)=>[26+s*u,11-u*.27,15.3+2*j+k];
        const e=j===3?4.8:.35;
        q(p(e,0),p(9.52,0),p(9.52,1.97),p(e,1.97),j%3?'#71807e':'#8c5745',2);
      }
      b(26+s*3.9,9.82,25,.22,.21,20,iron,9);
    }
    b(26,7.29,28,8,.28,.31,'#b08833',9);
    b(27.5,6.52,28,.12,1.36,.12,iron);
    b(27.5,5.91,28,.38,.54,.42,'#cc8425',9);
  }
  function barrier(x,z,w,d,h=2.7,c=stone){
    solid(x,z,w,d,h,c,1);
    b(x,h,z,w+.14,.14,d+.08,iron,9);
    for(const i of (w>d?[0,2]:[1,3])){
      const f=facade(x,z,w,d,i);
      f.panel(0,.43,f.span,.86,'#605e4e',.016,10);
      scar(f,0,.81,f.span*.47,1.02,'#8a6857',.023);
      warning(f,f.span*.34,h*.64,.81,.047);
    }
  }
  // A pair of deliberately offset landmarks. The western amusement park
  // is visible from the Pripyat arch. The cooling towers face the checkpoint.
  wheel(-36,-44);
  cooling(62,1,1.19);cooling(84,-34,1.32);
  chimney(13,5.7);chimney(53,-51);
  flat(0,0,248,270,'#898779',0,1);
  flat(0,0,15.2,176,asphalt,.003,3);
  flat(-24,-12,10.6,122,'#727268',.004,3);
  flat(26,3,11.4,134,'#666966',.004,3);
  flat(-24,14,24,24,'#aaa894',.007,1);
  flat(26,25,18,24,'#81847d',.007,3);
  for(const [x,z,w,d] of [[-17,-57,46,9],[22,-43,44,9],[-18,-9,54,10],[24,-3,42,10],
    [-18,34,54,10],[23,40,44,9],[16,57,51,9],[-21,69,44,7]])flat(x,z,w,d,asphalt,.005,3);
  for(const s of signs) {
    flat(0,s*81,90,12,asphalt,.006,3);
    flat(s*7.61,0,.24,154,'#9d9684',.011,1);
    for(let j=-20;j<=20;j++)roadMark(s*.146,j*4,.106,2.38,'#d7bd77');
    solid(0,s*88.5,90,1,2.62,'#9b9b8c',1);
    solid(s*45.5,0,1,178,2.62,'#9b9b8c',1);
    b(0,2.62,s*88.5,90,.16,1.13,iron,9);
    b(s*45.5,2.62,0,1.13,.16,178,iron,9);
    for(let i=0;i<33;i++){
      const z=5.38*i-86;
      b(s*44.99,1.31,z,.26,2.62,.31,'#827e73',1);
      if(i%3===0)warning(facade(s*45.5,z,1,3,s>0?3:1),0,1.62,.71);
    }
    block(-53,s*56,12,21,s<0?4:6,false,1,'',true);
    block(-55,s*18,16,24,5,false,1,'',true);
    block(-24,s*100,30,11,6,false,s>0?2:0,'',true);
    block(54,s*29,12,27,2,true,3,'',true);
    block(57,s*73,12,23,4,true,3,'',true);
    block(21,s*101,29,12,3,true,s>0?2:0,'',true);
    for(let j=0;j<20;j++){
      const z=-84+j*8.9+rnd()*3;
      garden(s*(46+rnd()*1.8),z,0,6.4+rnd()*5.5);
      if(j%4===0)garden(s*46.1,z+2.7,0,4.95+rnd()*3.5);
    }
    for(let j=0;j<11;j++)garden(-41+8*j+rnd()*3,s*(91+rnd()*3.2),0,6.1+rnd()*5.7);
  }
  for(const z of [-71,-44,-10,8.35,32,55,72])for(let j=-6;j<=6;j++)roadMark(j*.98,z,.48,2.1,'#c7c3af');
  for(let j=0;j<24;j++){
    roadMark(-24,-66+j*4.48,.13,1.82,'#d7cdb1');
    roadMark(26,-56+j*5.31,.114,1.86,'#e1ba54');
  }
  wires(7.76,-62,61,6);
  wires(-30,-73,-55,1);
  // T side. A long civic forecourt opens onto the wheel, the central gate
  // and a side alley under the heating main. The wheel rests on a fenced pad.
  clearanceGate();
  block(19,-68,12,14,3,false,2,'КАФЕ');
  block(36,-67,11,18,1,true,2,'');
  planter(11.85,-72.6,2.3,4.1,10.74);
  planter(-27.6,-71.8,5.9,3.8,8.79);
  planter(-39,-78,5,4.5,10.2);
  barrier(-38,-63.5,14,1.5);
  barricade(-15.9,-65,8.8,1.24);
  bus(3.44,-56.1,'#b7b177');
  shed(-17,-52,7.3,4.4,'#748479',true);
  planter(-5.77,-58.28,2.54,4.32,8.66);
  block(15.7,-53.22,10,9.12,2,true,2,'');
  pipeway(16.1,35,-52.7,6.4);
  shed(34,-53,8.3,5.2,rust);
  solid(-36,-44,18,11,2.56,'#787269',1);
  for(const i of [0,2]){
    const f=facade(-36,-44,18,11,i);
    f.panel(0,1.58,18,1.96,'#335958',.024,2);
    for(let u=-8;u<9;u+=4){
      f.part(u,1.49,.14,2.28,.14,iron,.06,9);
      if(u!==8)warning(f,u+2,1.59,.78);
    }
  }
  for(const x of [-43.25,-29.3])garden(x,-51.8,0,8.27);
  // Midtown. The two overhead bridges round off the sheltered underpass,
  // with strips of light through broken panes above the ticket office.
  barricade(-3.52,-47.34,5.4,1.31);
  block(-13.7,-32.1,11,17.4,3,false,2,'');
  block(13.45,-28.76,10.85,16.3,2,true,2,'');
  crossing(-8.26,-30,8.06,3.61,6.38);
  barrier(-3.64,-36,9.12,1.37);
  shed(4.66,-24.71,6.73,4.61,'#78513d');
  planter(-3.78,-17,4.36,3.78,8.55);
  barricade(2.32,-12.59,6.88,1.32);
  shed(-4.83,-7.16,8.6,4.45,'#8e958d',true);
  shed(3.5,1.84,8.4,5.16,'#7c3e24');
  bus(-3.3,14.4,'#d9b359',Math.PI);
  barrier(3.64,23.14,8.92,1.33);
  crossing(-9,20.2,9.4,3.2,6.9);
  barricade(-5.25,28.42,5.75,1.33);
  shed(3.64,36.71,7.94,4.91,'#88604b');
  bus(-3.41,47.1,'#a5a079');
  barricade(3.12,53.01,6.1,1.31);
  // A: apartments, summer cinema and a broad pharmacy courtyard.
  // The park walk runs behind the cinema into the pharmacy's back lane.
  block(-35.6,-25.1,11.2,19.5,4,false,1,'КИНО');
  shed(-23.74,-30.72,4.88,6.6,teal,true);
  planter(-25.61,-18.54,4.1,3.8,9.26);
  barrier(-37.82,-8.54,14.36,1.58);
  shed(-27.8,-7.1,5.68,3.73,'#804227');
  barricade(-19.1,-.96,6.26,1.24);
  block(-38.7,3,7.81,10.77,2,false,1,'');
  block(-11.98,12.25,8.92,20.6,3,false,2,'');
  planter(-30.8,2.22,4.37,4.23,9.32);
  planter(-18.14,7.13,3.4,2.71,6.81);
  block(-36.36,18.19,7.62,13.42,4,false,1,'АПТЕКА');
  siteSign(-36.36,18.19,7.62,13.42,1,'A',-3.85);
  shed(-25.89,8.35,7.43,3.58,'#898675',true);
  shed(-19.41,24.36,5.94,3.62,'#5b635b');
  bus(-30.9,31.42,'#a6a07c',Math.PI);
  barrier(-40.43,30.5,9.14,1.41);
  block(-13.52,40.21,10.85,17.4,2,false,0,'');
  planter(-23.4,36.07,5.23,3.64,9.1);
  block(-34,47.86,12.58,18.1,3,false,1,'');
  shed(-19.3,56.35,11.1,6.27,teal);
  // B: an industrial spur and covered turbine hall with two staggered
  // entrances. An exposed rail siding bypasses its western control room.
  bus(36,-37.4,'#979674',Math.PI);
  shed(25.57,-29.85,7.29,5.31,'#7e5142');
  block(34.15,-19.35,13.3,12,2,true,3,'');
  exchanger(21.3,-17);
  barrier(37.8,-8,14.4,1.74);
  block(13,-8.33,9.7,10.1,1,true,3,'');
  shed(24.1,-7.61,7.05,4.61,teal);
  block(13,7.94,10.6,13.1,2,true,2,'');
  shed(29.5,5.56,8.22,5.55,iron);
  pipeway(13,30,6.4,6);
  b(29.5,3.8,6.4,.46,1.85,.46,iron,9);
  barricade(39.1,1.8,7.1,1.24);
  block(36.56,24.84,6.83,24.61,2,true,3,'');
  siteSign(36.56,24.84,6.83,24.61,3,'B');
  block(13.1,24.67,10,15.09,2,true,1,'ЦЕХ 04');
  exchanger(25.62,15.91);
  shed(27.5,32.27,6.24,3.58,'#ad6131');
  hall();
  barricade(20.64,38.01,3.8,1.29);
  barrier(39.82,44.92,10.36,1.56);
  block(27,48.87,9.61,13.33,1,true,3,'');
  shed(13.9,47.12,8.8,6.38,teal);
  for(const s of signs){
    flat(42.4+s*.76,3.2,.12,78,'#454e51',.014,9);
    for(let i=0;i<11;i++)roadMark(26+s*4.59,13.64+i*1.99,.18,1.2,'#d7962c');
  }
  for(let j=0;j<75;j++)flat(42.4,-35.28+j*1.04,2.46,.27,'#65544b',.011,9);
  // CT side. From the memorial, split at the post office or take a right
  // between the interchange's two steam condensers and the rail sidings.
  memorial();
  block(-35,69.92,13.83,16.9,4,false,1,'ПОЧТА');
  planter(-21,72.23,4.12,4.18,10.64);
  planter(-10.74,63.4,3.24,3.9,8.97);
  barricade(12.32,66.4,6.21,1.33);
  exchanger(18.9,61.78);
  exchanger(26.65,61.78);
  pipeway(18.92,26.64,61.8,5.83);
  planter(24.42,71.64,5.87,4.98,8.48);
  shed(36.84,71.66,10.66,5.45,'#705a3f');
  for(const [x,z] of [[-25,63],[-43,57],[-10,72],[24,-56],[41,-49],[37,58],[-34,-59]])
    planter(x,z,1.69,2.1,6.3+rnd()*5.3);
  // Windswept leaf litter and slivers of concrete collect on the edges of
  // the carriageway. Keep them out of the aiming plane and off both sites.
  const leaves=['#ba8b43','#746831','#80623e','#9a762e','#b3a36a','#676044'];
  for(let j=0;j<93;j++){
    const z=rnd()*159-79.5,x=(j%2?1:-1)*(6.6+rnd()*1.66);
    for(let i=0;i<6;i++){
      const X=x+(rnd()-.5)*2.1,Z=z+(rnd()-.5)*3.1,r=.043+rnd()*.113,a=tau*rnd();
      const p=t=>[X+Math.cos(a+t)*r,.018+rnd()*.012,Z+Math.sin(a+t)*r];
      q(p(0),p(.83),p(3.14),p(4.11),leaves[Math.floor(rnd()*6)],10);
    }
  }
  return {walls,spawns,sites,width,depth};
};
