// Terminal 07: an exposed reefer yard, a sheltered inspection bay and a rail junction.
window.buildPort = function buildPort(geo) {
  // Retain the 1.4 metre dock module and extend the wharves around the old crane.
  // Game coordinates, navigation, radar and spawn positions are in world metres.
  const sx=1.4,sz=1.4,width=84,depth=112;
  const sites=[{id:'A',x:-25.2,z:23.1,r:3.85},{id:'B',x:20.3,z:12.46,r:3.75}];
  const walls=[];
  const spawns=[
    [[0,49],[-12,50],[11,47],[-18,47],[18,49]],
    [[-7,-50],[9,-49],[-20,-48],[17,-50],[0,-51]]
  ].map(team=>team.map(([x,z])=>({x,z})));
  const metre=([x,y,z])=>[x*sx,y,z*sz];
  const amber='#f0852c', dark='#263745', steel='#455863', ivory='#f3efda',
    light='#a8b4b1', sun='#ffcc6d', asphalt='#a1998a', shade='#656973',
    paint='#f4bf57', red='#d25332', sea='#248a91', blue='#33759d';
  const box = (x,y,z,w,h,d,c,t=0) => geo.box(x*sx,y,z*sz,w*sx,h,d*sz,c,0,0,0,t);
  const quad = (a,b,c,d,col,t=0) => geo.quad(metre(a),metre(b),metre(c),metre(d),col,t);
  const beam = (from,to,w,h,c) => {
    const a=metre(from),b=metre(to);
    const [dx,dy,dz]=b.map((v,i)=>v-a[i]);
    geo.box(a[0]+dx/2,a[1]+dy/2,a[2]+dz/2,w,h,
      Math.hypot(dx,dy,dz),c,Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)),0,0);
  };
  const flat = (x,z,w,d,c,y=.006,t=0) =>
    quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],c,t);
  // Front coordinates are local to each vertical wall, with u pointing right.
  function face(x,z,w,d,dir) {
    const s=[0,1,0,-1][dir], c=[1,0,-1,0][dir], span=s?d:w;
    const at = (u,y,off=.012) => [x+c*u+s*((s?w:d)/2+off),y,z-s*u+c*((s?w:d)/2+off)];
    function panel(u,y,l,h,col,off=.012,tex=0) {
      quad(at(u-l/2,y-h/2,off),at(u+l/2,y-h/2,off),at(u+l/2,y+h/2,off),at(u-l/2,y+h/2,off),col,tex);
    }
    function part(u,y,l,h,dep,col,off=0,tex=0) {
      const [a,b,v]=at(u,y,off);
      box(a,b,v,s?dep:l,h,s?l:dep,col,tex);
    }
    // A diagonal stripe in the plane of a wall.
    function slash(u,y,l,h,skew,col,off=.021,tex=0) {
      quad(at(u-l/2-skew/2,y-h/2,off),at(u+l/2-skew/2,y-h/2,off),
        at(u+l/2+skew/2,y+h/2,off),at(u-l/2+skew/2,y+h/2,off),col,tex);
    }
    return {panel,part,slash,span};
  }
  function solid(x,z,w,d,h) {
    walls.push({x:x*sx,z:z*sz,w:w*sx,d:d*sz,h});
    const l=x-w/2, r=x+w/2, f=z-d/2, n=z+d/2, dx=h*.6/sx, dz=h*.4/sz, yy=.015;
    // Project the two exposed edges onto the tarmac. The contact strip is darker.
    if(!geo.dynamicShadows){
      quad([l,yy,n],[l+dx,yy,n+dz],[r+dx,yy,n+dz],[r,yy,n],shade,3);
      quad([r,yy,n],[r+dx,yy,n+dz],[r+dx,yy,f+dz],[r,yy,f],shade,3);
    }
    flat(x,z,w+.14,d+.14,'#525962',.018,3);
  }
  function hazard(f,center,y,w,h,off=.02) {
    const n=Math.max(2,Math.floor(w/(h*1.52)));
    f.panel(center,y,w,h,'#23313a',off);
    for(let i=0;i<n;i++) f.slash(center+((i+.5)/n-.5)*w,y,w/n*.5,h,w/n*.42,paint,off+.01);
  }
  // Segmented stencils, used on the bay doors and crane.
  function stencil(f,g,u,y,h,color,offset=.032) {
    const line=(x,a,b,d)=>f.panel(u+x*h,y+a*h,b*h,d*h,color,offset);
    if(g==='0'){
      for(const s of [-1,1]) {line(s*.226,0,.145,.88); line(0,s*.422,.46,.156);}
    }else if(g==='7'){
      line(0,.424,.623,.152);
      f.slash(u,y-h*.07,h*.17,h*.86,h*.396,color,offset);
    }
  }
  let seed=127;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);

  // Road paint, crane rails and recessed service channels.
  flat(0,0,120,120,asphalt,0,3);
  for(const s of [-1,1]) {
    flat(s*23.6,0,12.6,80,'#b4b0a7',.002,1);
    flat(s*17.24,0,.12,80,paint);
    flat(s*28.63,0,.1,80,ivory);
    flat(s*8.15,0,.55,80,'#565b60',.004,4);
    flat(s*8.15,0,.22,80,'#969895',.007,4);
    flat(s*6.66,0,.13,80,paint);
    for (let z=-37;z<=37;z+=3.8) {
      flat(3.08*s,z,.099,1.87,'#e1ddc6');
      flat(12*s,z,.09,1.4,'#e1ddc6');
      flat(22*s,z,.09,1.27,paint);
    }
    flat(0,s*31.56,36,.12,ivory,.009);
    flat(0,s*31.96,36,.17,paint,.009);
    for(let i=-5;i<=5;i++) flat(.6*i,s*32.84,.34,1.1,'#e6ddc9',.01);
    for(const side of [-1,1]) {
      flat(side*15.3,s*32.65,2.4,.51,'#54585a',.009);
      for(let j=-7;j<=7;j++) flat(side*15.3+.155*j,s*32.65,.066,.49,'#858382',.012);
      flat(side*4.6,s*10.6,2.1,.1,paint,.007);
      flat(side*5.6,s*9.9,.1,1.42,paint,.007);
    }
    // Arrows on the central approach, pointing towards the break in the line.
    for(const side of [-1,1]) {
      const a=s*17.3,b=s*16.3;
      quad([side*1.13,.009,a],[side*1.13,.009,a-s*.34],[0,.009,b-s*.34],[0,.009,b],paint,5);
    }
  }
  function freight(x,z,w,d,colors) {
    const unit=2.84;
    solid(x,z,w,d,colors.length*unit);
    colors.forEach((col,level)=>{
      const base=level*unit, y=base+unit/2;
      box(x,y,z,w,unit-.026,d,col,2);
      for (let i=0;i<4;i++) {
        const f=face(x,z,w,d,i), l=f.span;
        // Heavy perimeter frame, corner castings and side livery.
        for(const s of [-1,1]) {
          f.part(0,y+s*(unit/2-.066),l,.125,.095,col);
          f.panel(s*(l/2-.091),y,.156,unit-.2,col,.018);
          for(const j of [-1,1]) f.panel(s*(l/2-.086),y+j*(unit/2-.098),.16,.16,steel,.052);
        }
        if(l>4) {
          f.panel(-l*.32,y,1.65,1.22,col,.019);
          for(const k of [-1,0,1]) f.slash(-l*.32+k*.365,y,.216,.878,.48,k===1?paint:ivory,.032);
          // Shipping labels and locking marks.
          f.panel(l*.362,y+.67,.96,.46,'#24393e',.021);
          f.panel(l*.344,y+.746,.566,.052,ivory,.034);
          f.panel(l*.344,y+.596,.414,.048,ivory,.034);
          f.panel(l*.401,y+.67,.18,.29,paint,.034);
          for (const u of [-.23,.23]) f.panel(u*l,y-1.28,.44,.102,dark,.026);
        }else{
          f.panel(0,y,.06,2.58,dark,.024);
          for (const s of [-1,1]) {
            for(const pos of [.215,.76]) {
              const u=l/2*s*pos;
              f.part(u,y,.061,2.51,.086,light,.041);
              f.panel(u,y-.67,.18,.183,steel,.094);
            }
            for(const v of [-.92,0,.92]) f.panel((l/2-.176)*s,y+v,.244,.082,steel,.061);
          }
          f.panel(-l*.238,y+.495,.474,.298,ivory,.042);
          f.panel(l*.24,y-.134,.334,.33,paint,.04);
          f.panel(l*.24,y-.134,.225,.046,dark,.052);
        }
      }
    });
  }
  function supply(x,z,w,d,h,v) {
    solid(x,z,w,d,h);
    const body=v?'#8a8367':'#aa8054',trim=v?'#bdb79a':'#d9b685';
    box(x,h/2,z,w,h,d,body,4);
    for(let i=0;i<4;i++) {
      const f=face(x,z,w,d,i),span=f.span;
      for(const s of [-1,1]) {
        f.part(0,h/2+s*(h/2-.099),span,.153,.095,trim);
        f.part(s*(span/2-.113),h/2,.154,h-.307,.08,trim);
        f.slash(0,h*.5,.135,h-.342,s*(span-.543),trim,.026);
        f.panel(s*(span*.326),h*.5,.066,h,steel,.064);
        f.panel(s*(span*.326),h-.207,.18,.3,dark,.075);
      }
      f.panel(0,h*.5,.51,.306,'#ece1be',.043);
      f.panel(0,h*.5,.337,.072,'#595443',.052);
    }
  }
  function dock(x,z,dir,mark) {
    const w=8.4,d=7.2,h=5.75,color=mark==='7'?'#217a8b':'#b85732';
    solid(x,z,w,d,h);
    box(x,h/2,z,w,h,d,'#c7c4b8',1);
    box(x,h-.16,z,w+.32,.322,d+.32,dark,4);
    box(x,h+.16,z,w-.3,.35,d-.3,steel,4);
    box(x-1.7,h+.78,z,2.13,.9,2.4,'#a1a8a4',2);
    box(x-1.7,h+1.23,z,2.24,.11,2.54,'#5d6e71',4);
    const mastX=x+2.6;
    box(mastX,h+1.81,z,.122,3.8,.122,dark);
    box(mastX,h+3.46,z,1.5,.075,.09,dark);
    box(mastX,h+3.88,z,.146,.196,.146,'#ffb34e',5);
    for(let i=0;i<4;i++){
      const f=face(x,z,w,d,i),span=f.span;
      f.panel(0,1.22,span,2.44,color,.016,2);
      f.panel(0,.197,span,.392,'#667073',.024,1);
      f.panel(0,4.66,span,1.44,'#52626c',.016,4);
      f.panel(0,4.66,span-.42,1.03,dark,.03);
      const count=Math.floor(span);
      for(let j=0;j<count;j++){
        const len=(span-.43)/count;
        f.panel((j+.5-count/2)*len,4.66,len-.076,.888,j%4===0?'#55757f':'#46656f',.04);
        f.panel((j+.5-count/2)*len,4.278,len-.076,.104,'#7f989a',.046);
      }
      for(const s of [-1,1]) f.part((span/2-.103)*s,h/2,.172,h,.124,steel,.005);
      if(i===dir || i===(dir+2)%4){
        f.panel(-1.61,1.789,4.31,3.579,dark,.041);
        f.panel(-1.61,1.695,3.885,3.387,'#778387',.053,4);
        for(let j=1;j<12;j++) f.panel(-1.61,j*.274,3.89,.034,'#526168',.063);
        f.part(-1.61,3.612,4.65,.183,.48,dark,.112);
        for(const s of [-1,1]) {
          f.part(-1.61+s*2.013,.704,.14,1.408,.156,paint,.103);
          f.panel(-1.61+s*2.013,1.106,.14,.208,dark,.189);
          f.panel(-1.61+s*2.013,.532,.14,.208,dark,.189);
        }
        f.panel(2.274,2.005,2.79,3.22,color,.031,4);
        stencil(f,mark,2.274,2.104,1.995,ivory,.049);
        hazard(f,2.274,.655,2.8,.26,.049);
      }else{
        f.panel(-1.86,1.42,1.67,2.84,dark,.046);
        f.panel(-1.86,1.377,1.472,2.72,'#536772',.058);
        f.panel(-2.358,1.18,.222,.082,ivory,.075);
        f.part(-1.86,2.98,.732,.134,.22,dark,.03);
        f.panel(-1.86,2.954,.601,.062,'#fff2b1',.153,5);
        f.panel(1.026,2.743,1.792,.9,dark,.05);
        for(let j=0;j<5;j++) f.panel(1.026,2.409+j*.163,1.71,.075,'#708589',.064);
        for(let j=0;j<2;j++) f.part(2.63+j*.205,h/2,.123,h,.123,'#a4a99e',.063);
      }
    }
  }
  // Match the colours of the floor stencils. Signs face incoming traffic.
  function sign(f,id,u,y,h){
    const c=id==='A'?'#4ed3ff':'#ffa249';
    f.part(u,y,1.22*h,1.27*h,.21,'#192b39',.08,4);
    for(const k of [-1,1])f.panel(u,y+k*.58*h,1.14*h,.047*h,c,.198,5);
    const bar=(x,v,w,d)=>f.panel(u+x*h,y+v*h,w*h,d*h,c,.2,5);
    if(id==='A'){
      for(const k of [-1,1])f.slash(u+k*.14*h,y,.164*h,.91*h,-k*.278*h,c,.2,5);
      bar(0,-.068,.43,.127);
    }else{
      bar(-.226,0,.16,.89);
      for(const k of [-1,0,1])bar(-.012,k*.38,.48,.136);
      for(const k of [-1,1])bar(.207,k*.187,.148,.317);
    }
  }
  // The attackers start on the customs apron behind three staggered screens.
  // At ground level the alleys fold in opposite directions, hiding both exits.
  dock(-14.8,-25.1,2,'0');
  freight(.8,-28,8.4,3.1,[sea,blue]);
  freight(13.6,-29.4,8.4,3.1,[red]);
  supply(-6.48,-30.24,2.4,2.76,1.19,false);
  freight(-3.9,-16.3,8.4,3.1,[amber]);
  freight(7.5,-18.7,3.2,8.4,[blue,'#a94b38']);
  supply(2.69,-13.23,2.48,2.1,2.15,false);
  freight(-16.8,-12.85,7.8,2.9,[sea]);
  freight(-9.24,-7.42,5.7,2.57,[red]);
  freight(10.27,4.35,5.7,2.7,[sea]);
  // Stagger the outer corridors around the west unloading ramp and east ship.
  freight(19.2,-19.8,8.4,3,[sea]);
  freight(13.5,-6.6,6,3.2,[amber]);
  freight(-20.9,-7.2,3.5,8.4,['#335e7c','#4b8591']);
  freight(-25.8,-17.4,8.4,3.1,[red]);

  supply(-13,0,2.6,3.6,1.89,true);
  supply(12.88,-.78,2.6,3.6,2.83,true);
  freight(-1.48,.73,5.05,2.99,[amber]);
  freight(2.27,10.05,8.4,3,[blue]);
  // The main CT gate splits into three lanes before meeting the cargo tracks.
  dock(10.3,17.92,0,'7');
  freight(-7.3,16.9,3.2,8.4,[blue,sea]);
  freight(-1.16,21.6,8.4,3,[red]);
  supply(16.74,24.2,2.14,2.55,2.18,false);
  supply(18.9,24.2,2.14,2.55,1.09,false);
  // A is a wide open apron. Narrow gaps between the blue stack, generator
  // and high chillers lead to the quay, the crane and a rear guard position.
  freight(-19.1,22.58,8.4,3,[red,'#b74427']);
  sign(face(-19.1,22.58,8.4,3,2),'A',0,4.24,1.92);
  freight(-12.9,6.3,5.5,3.1,[sea]);
  supply(-12.03,18.55,2.48,2.38,1.93,false);
  supply(-24.68,14.19,2.42,2.55,1.15,true);
  {
    const x=-19.08,z=9.36,w=2.24,d=3.12,h=2.27;
    solid(x,z,w,d,h);
    box(x,h/2,z,w,h,d,'#465b63',4);
    box(x,1.14,z,w+.02,1.64,d+.02,'#e4ad43',4);
    box(x,2.18,z,w+.1,.162,d+.1,dark);
    for(let i=0;i<4;i++) {
      const f=face(x,z,w,d,i), l=f.span;
      f.panel(0,1.22,l-.47,1.15,'#293943',.032,4);
      if(i%2){
        for(let k=0;k<8;k++) f.panel(0,.719+k*.14,l-.64,.057,'#859595',.058);
        for(let k=-1;k<=1;k+=2) f.part(k*(l/2-.157),1.144,.111,1.9,.095,steel,.034);
      }else{
        f.panel(-.34,1.287,.63,.54,'#87a5a9',.046);
        f.panel(-.34,1.287,.54,.472,'#244051',.067);
        for(let k=0;k<3;k++) f.panel(.166+k*.188,1.45,.107,.116,k===1?'#82eee8':'#ffce61',.06,5);
        f.panel(.369,1.085,.508,.09,ivory,.056);
      }
      hazard(f,0,.192,l,.144,.034);
    }
    // Two exhaust risers, with a manifold and protective caps.
    for(const k of [-1,1]){
      box(x-.66,2.926,z+k*.981,.196,1.43,.2,steel,4);
      box(x-.66,3.472,z+k*.981,.29,.12,.28,'#b1b8ae');
      box(x-.66,3.679,z+k*.981,.347,.085,.324,dark);
      box(x-.47,2.404,z+k*.981,.69,.31,.52,'#829490',4);
    }
    box(x+.26,2.565,z,.717,.638,2.726,'#516269',2);
    box(x+.26,2.887,z,.78,.092,2.823,light);
  }

  // Refrigerant tanks and service catwalk. Flush rectangular concrete plinths
  // match the collision hulls; the curved steel shells sit above waist level.
  for(const z of [21.64,30.64]){
    const x=-26.9,top=z<25?8.36:7.11;
    solid(x,z,4.76,4.76,top);
    box(x,.92,z,4.76,1.84,4.76,'#97a5a1',1);
    box(x,1.84,z,4.81,.145,4.81,dark,4);
    for(const dir of [0,1,2])hazard(face(x,z,4.76,4.76,dir),0,1.5,4.76,.29);
    const pt=(i,y,r)=>[x+r*Math.cos(i*Math.PI/6),y,z+r*Math.sin(i*Math.PI/6)];
    for(let i=0;i<12;i++){
      const band=(l,u,r,t,col,tex=4)=>quad(pt(i,l,r),pt(i,u,t),pt(i+1,u,t),pt(i+1,l,r),col,tex);
      band(1.91,2.36,2.28,2.28,steel);
      band(2.36,top-1.6,2.235,2.235,'#cacfca');
      band(top-1.6,top-.86,2.235,2.235,'#21738d');
      band(top-.86,top-.74,2.26,2.26,ivory);
      band(top-.74,top-.52,2.26,2.26,dark);
      band(top-.52,top,2.26,.66,'#91a7ab');
      if(i%2===0)beam(pt(i,2.5,2.24),pt(i,top-.64,2.24),.05,.05,'#768388');
    }
    const name=face(x,z,4.48,4.48,1);
    sign(name,'A',0,4.03,1.75);
    box(x,top,z,1.43,.34,1.43,steel);
    box(x,top+.23,z,.77,.24,.77,light);
    box(x,top+.67,z,.36,.78,.36,dark);
    box(x,top+1.068,z,.53,.116,.53,paint);
    for(const k of [-1,1]){
      const a=x+k*.58;
      box(a,(top+10.72)*.5,z,.171,10.72-top+.08,.176,k>0?amber:light);
      box(a,10.72,(z+26.14)*.5,.18,.18,4.71,k>0?amber:light);
    }
  }
  box(-26.9,5.9,26.14,1.57,.26,4.94,steel,4);
  for(const side of [-1,1]){
    const a=-26.9+side*.73;
    box(a,7.06,26.14,.067,.088,4.97,paint);
    for(const d of [-2,0,2])box(a,6.51,26.14+d,.065,1.08,.065,paint);
  }
  // White turn markers and drainage channels cut across the quay.
  for(const z of [-20,5.5,27.15]){
    flat(-25.8,z,8.35,.27,steel,.016,4);
    for(let i=-16;i<=16;i++)flat(-25.8+i*.245,z,.092,.218,dark,.02,4);
  }
  // East loading bay: open on three sides with a sheltered back route.
  // The cantilever is high enough for jumping players to cross underneath.
  freight(21.86,6.18,3.4,8.4,['#335e7c','#9c4937']);
  supply(17.91,2.84,3.68,2.14,2.78,false);
  supply(17.51,12.62,2.06,2.49,1.19,true);
  {
    const x=8.74,z=8.28,w=2.13,d=3.35,h=5.26;
    solid(x,z,w,d,h);
    box(x,1.014,z,w,2.028,d,'#acb7b3',1);
    box(x,3.625,z,w,3.232,d,'#276d7f',2);
    box(x,2.021,z,w+.08,.255,d+.08,dark,4);
    for(let i=0;i<4;i++){
      const f=face(x,z,w,d,i),l=f.span;
      hazard(f,0,1.803,l,.233,.021);
      for(const s of [-1,1])f.part(s*(l/2-.11),3.7,.148,3.254,.093,'#84b4b1',.025);
      f.panel(0,3.817,l-.564,1.299,'#204352',.03,4);
      for(let k=0;k<4;k++)f.panel(0,3.384+k*.265,l-.69,.091,'#729598',.05);
    }
    sign(face(x,z,w,d,1),'B',0,3.567,1.82);
    const roofX=13.865,roofZ=8.141;
    if(!geo.dynamicShadows)flat(roofX+2.56,roofZ+1.72,11.68,5.28,shade,.014,3);
    box(roofX,5.316,roofZ,11.68,.173,5.28,'#425f6d',4);
    for(let i=0;i<9;i++){
      const a=8.68+i*1.308;
      box(a,5.184,roofZ,.138,.25,5.33,'#8eaaab',4);
      if(i%2)box(a,5.035,roofZ,.176,.065,2.128,'#fff0c1',5);
    }
    for(const s of [-1,1]){
      const v=roofZ+2.573*s;
      box(roofX,5.307,v,11.77,.435,.169,'#197781',4);
      box(roofX,5.53,v,11.819,.061,.202,'#8dd0c9');
      box(roofX,5.083,v,11.732,.096,.194,dark);
      const f=face(roofX,roofZ,11.678,5.352,s===1?0:2);
      sign(f,'B',0,5.32,1.26);
      for(let i=-1;i<=1;i+=2) {
        f.panel(i*3.94,5.305,1.512,.106,'#fff5b4',.024,5);
        f.panel(i*2.365,5.305,1.213,.106,'#a5e3d4',.024,5);
      }
      beam([x+.91,3.775,z+s*1.21],[x+2.66,5.157,z+s*1.21],.205,.228,'#c3cdbf');
    }
  }

  // Rail-mounted bridge crane above the central crossroads.
  for(const s of [-1,1]) {
    const x=7.4*s;
    solid(x,0,3.4,6,9.4);
    box(x,.66,0,3.4,1.32,6,'#a3a39c',1);
    box(x,2.456,0,3.32,2.284,5.89,steel,4);
    box(x,3.656,0,3.4,.224,6,dark,4);
    for(let i=0;i<4;i++) {
      const f=face(x,0,3.4,6,i),len=f.span;
      hazard(f,0,1.09,len,.254);
      for(const j of [-1,1]) f.part((len/2-.13)*j,2.5,.25,2.46,.125,amber,.035);
      f.panel(0,2.481,len-.86,1.57,'#293943',.013,4);
      for(let j=0;j<7;j++) f.panel(0,1.906+j*.191,len-1.086,.096,'#52616a',.026);
    }
    for(const j of [-1,1]) {
      beam([x,3.55,j*2.14],[x,9.25,j*.68],1.66,1.148,amber);
      for(const k of [-1,1])
        beam([x+k*.794,3.55,j*2.06],[x+k*.794,9.17,j*.55],.153,1.252,'#b74b22');
      box(x,8.77,j*2.27,3.04,.207,1.268,dark);
      for(const l of [-1,1]) box(x+l*1.38,9.314,j*2.835,.094,1.135,.089,paint);
      box(x,9.84,j*2.835,2.871,.075,.089,paint);
    }
    box(x,9.395,0,3.03,1.416,3.33,amber,4);
    if(!geo.dynamicShadows)flat(x+4.57/sx,3.27/sz,2.6,4.2,shade,.015,3);
  }
  box(0,9.58,0,22.58,1.49,2.49,amber,4);
  box(0,8.82,0,22.79,.196,2.67,'#8f4229');
  box(0,10.38,0,22.9,.184,2.57,'#ffb644');
  if(!geo.dynamicShadows)flat(5.675/sx,3.79/sz,22.77,2.74,shade,.015,3);
  for(const s of [-1,1]) {
    const f=face(0,0,22.58,2.49,s>0?0:2);
    f.panel(0,9.574,3.47,1.423,'#233b47');
    stencil(f,'0',-.427,9.59,1.063,ivory);
    stencil(f,'7',.427,9.59,1.063,ivory);
    for(const j of [-1,1]) {
      for (let k=0;k<4;k++) f.slash((2.5+k*.732)*j,9.59,.316,1.172,-j*.437,'#ba4d22');
      f.part(j*10.62,10.82,.224,.71,.24,dark,.033);
      f.part(j*10.62,11.22,.222,.199,.216,'#ff701d',.033,5);
      f.part(j*4.46,8.561,1.02,.37,.45,dark,.022);
      f.panel(j*4.46,8.561,.828,.254,'#fff3c1',.278,5);
    }
    box(2.43*s,7.721,s*.718,.057,2.02,.06,dark);
    box(2.43*s,7.721,-s*.718,.057,2.02,.06,dark);
    box(0,6.738,s*.715,5.44,.37,.254,'#dc671c',4);
  }
  // North customs gate, visible from spawn. No copy of this structure on the south apron.
  {
    const color='#136d8c',lamp='#7ceaff',z=28.74;
    for(const k of [-1,1]){
      const x=5.86*k,w=2.1,d=2.51;
      solid(x,z,w,d,5.08);
      box(x,.66,z,w,1.32,d,'#9b9e99',1);
      box(x,2.52,z,w,2.44,d,color,4);
      box(x,4.24,z,w,1.09,d,steel,4);
      box(x,5,z,w+.14,.45,d+.19,dark);
      for(let i=0;i<4;i++){
        const f=face(x,z,w,d,i),l=f.span;
        f.panel(0,4.207,l-.13,.759,'#202f39',.017);
        for(const j of [-1,1]){
          f.panel(j*.232*l,4.22,.44*l,.582,'#69818a',.029);
          f.panel(j*.232*l,4.027,.44*l,.175,'#455969',.036);
          f.panel(j*.232*l,4.362,.44*l,.055,'#b1cecc',.036);
        }
        hazard(f,0,1.113,l,.222);
        f.panel(0,3.588,l,.083,lamp,.031,5);
        if(i%2){
          f.panel(0,2.38,l*.707,1.175,'#263946');
          for(let j=0;j<5;j++)f.panel(0,1.964+j*.208,l*.65,.063,'#7c909c',.037);
        }else{
          for(let j=-1;j<2;j++)f.slash(j*.35,2.475,.2,.9,.42,j===1?lamp:ivory);
          f.panel(0,1.742,1.39,.057,dark,.023);
        }
      }
      box(x,5.568,z,.139,.719,.141,steel);
      box(x,5.978,z,.202,.171,.201,lamp,5);
      // Shorter crash barriers allow a player to check the side exit.
      const u=k<0?-13.72:17.2,v=k<0?29.19:30.3;
      solid(u,v,3.152,1.3,1.267);
      box(u,.633,v,3.152,1.267,1.3,'#9fa49d',1);
      box(u,1.264,v,3.252,.121,1.392,color,4);
      for(const i of [0,2])hazard(face(u,v,3.152,1.3,i),0,.831,3.13,.379);
    }
    box(0,5.273,z,11.925,.224,1.544,dark);
    box(0,5.95,z,11.873,.164,1.47,color);
    for(let i=0;i<13;i++){
      const x=i*.861-5.167;
      beam([x-.423,5.623-(i%2?.29:-.29),z],[x+.423,5.623+(i%2?.29:-.29),z],.139,.149,steel);
    }
    for(let i=-1;i<=1;i++){
      box(i*3.48,5.105,z,1.397,.144,.36,steel);
      box(i*3.48,5.016,z,1.281,.049,.289,'#ffe9bf',5);
    }
  }
  // Service lanes run behind the original stacks. A staggered turn around
  // the quayside winches prevents an unobstructed line along either boundary.
  for(const s of [-1,1]){
    const x=s<0?-26.94:26.8,z=s<0?2.16:-8.32,w=s<0?6.12:6.4,d=2.7;
    solid(x,z,w,d,2.114);
    box(x,.621,z,w,1.242,d,'#828f93',1);
    box(x,1.33,z,w+.04,.191,d+.03,dark,4);
    box(x,1.694,z,w-.271,.629,d-.32,'#d57827',4);
    box(x,2.067,z,w-.173,.132,d-.182,steel,4);
    for(const i of [0,2]){
      const f=face(x,z,w,d,i);
      hazard(f,0,.996,w,.262);
      for(const k of [-1,1]) {
        f.panel(.935*k,.434,1.327,.344,'#46545d',.02);
        f.panel(.935*k,.478,1.101,.049,'#172c34',.035);
      }
    }
    for(const k of [-1,1]){
      const u=x+.943*k;
      box(u,2.15,z,.936,.147,1.108,dark);
      box(u,2.34,z,.611,.356,.69,steel);
      box(u,2.561,z,.897,.132,.983,'#b1aba0',4);
    }
    // The customs office at the shore is deep cover, with routes both
    // through the pier and around the loading bay.
    const a=s<0?-25.6:24.48,b=s<0?-6.34:17.09;
    solid(a,b,3.192,4.173,3.84);
    box(a,1.79,b,3.192,3.58,4.173,'#286774',2);
    box(a,3.725,b,3.419,.323,4.521,'#253745',4);
    box(a,4.314,b,1.922,.875,2.61,'#989d96',2);
    box(a,4.804,b,2.096,.154,2.851,steel);
    for(let i=0;i<4;i++){
      const f=face(a,b,3.192,4.173,i);
      f.panel(0,.37,f.span,.741,'#556169',.03,1);
      f.panel(0,2.654,f.span-.312,1.046,dark,.02);
      for(let k=-1;k<=1;k++) {
        const u=(f.span-.392)/3;
        f.panel(k*u,2.654,u-.093,.881,'#829ea1',.043);
        f.panel(k*u,2.902,u-.093,.29,'#536b7d',.053);
      }
      if(i%2===0)hazard(f,0,.88,f.span,.194);
    }
    // Low overhead service pipes link the two piers without blocking a route.
    const outer=29.972*s;
    for(const k of [-1,1]){
      const z=b+k*.871;
      box(outer,4.617,z,.185,4.343,.179,steel);
      box((outer+a)/2,6.732,z,Math.abs(outer-a)+.26,.239,.237,k>0?amber:light);
      box(a,5.674,z,.237,2.023,.237,k>0?amber:light);
      beam([outer,5.197,z],[outer-s*.973,6.606,z],.086,.092,dark);
    }
  }
  // The east quay bends around a single long trailer. The ribbed cargo box
  // screens the lane; axles, under-run guards and mudguards sit below it.
  {
    const x=25.26,z=-25.68;
    solid(x,z,2.83,10.16,4.12);
    box(x,2.61,z,2.83,3.02,10.16,'#d7dcd1',2);
    box(x,1.04,z,2.77,.27,10.11,dark,4);
    box(x,4.12,z,2.87,.115,10.19,light,4);
    box(x,.52,z,1.86,.99,9.28,'#384850',4);
    for(const d of [1,3]){
      const f=face(x,z,2.83,10.16,d);
      f.panel(0,1.62,10.16,.52,blue,.022,2);
      f.panel(0,1.94,10.16,.088,red,.024,4);
      for(let i=-4;i<=4;i++)f.panel(i*1.07,1.22,.78,.094,i%2?ivory:red,.028);
      for(let i=-1;i<=1;i++)f.slash(i*.735,2.93,.487,1.324,.845,i===1?red:blue,.038);
      for(const axle of [-3.88,-2.86,3.64]){
        const u=(d===1?1:-1)*axle;
        f.part(u,.5,.87,1.026,.536,'#1c2a35',-.214);
        f.panel(u,.5,.49,.59,light,.07);
        f.panel(u,.5,.32,.38,'#4c5c61',.074);
        f.panel(u,.5,.134,.161,steel,.084);
      }
    }
    for(const d of [0,2]){
      const f=face(x,z,2.83,10.16,d);
      f.panel(0,2.6,.062,2.95,steel,.02);
      hazard(f,0,1.245,2.81,.25,.02);
      for(const k of [-1,1]){
        f.part(k*.749,2.71,.064,2.58,.116,steel,.027);
        f.panel(k*.749,1.84,.274,.098,dark,.092);
        f.panel(k*1.12,1.04,.314,.144,'#ec4427',.038,5);
      }
    }
    if(!geo.dynamicShadows)flat(x,z,3.48,10.86,shade,.016,3);
  }
  // Perimeter walls, terminal sheds and wire railings.
  for(const s of [-1,1]) {
    solid(0,s*40.5,60,1,3.36);
    box(0,1.68,s*40.5,60,3.36,1,'#acada7',1);
    box(0,3.33,s*40.5,60,.143,1.14,dark);
    const f=face(0,s*40.5,60,1,s>0?2:0);
    f.panel(0,.62,60,1.24,steel);
    for(let j=-7;j<=7;j++) f.part(j*4,1.68,.22,3.36,.147,'#7a8789');
    f.panel(0,1.62,10.32,3.24,'#546469',.077,2);
    f.panel(0,1.62,.16,3.24,dark,.106);
    hazard(f,0,.3,10.32,.383,.119);
    box(0,4.41,s*43.6,18.3,4.51,5.1,'#7c9094',2);
    box(0,6.638,s*43.6,18.82,.264,5.62,dark);
    const u=face(0,s*43.6,18.3,5.1,s>0?2:0);
    u.panel(0,5.36,18.19,1.36,dark);
    for(let k=-6;k<=6;k++) u.panel(1.38*k,5.36,1.3,1.133,k%3?'#5c797e':'#799496',.032);
    for(let j=0;j<4;j++) box(-5.57+j*3.23,7.025,s*43.41,1.29,.79,1.87,light,2);
    solid(30.5*s,0,1,82,2.49);
    box(30.5*s,1.245,0,1,2.49,82,'#acaca4',1);
    box(30.5*s,2.465,0,1.116,.151,82,'#65757e');
    const g=face(30.5*s,0,1,82,s>0?3:1);
    g.panel(0,.376,82,.752,'#64757b');
    g.panel(0,1.807,82,.172,paint);
    for(let j=-10;j<=10;j++) g.part(4.02*j,2.944,.115,1.372,.14,steel,-.243);
    for(let j=0;j<2;j++) g.part(0,2.997+.429*j,81.94,.054,.072,steel,-.236);
    for (const z of [-29.2,-4.1,22.4]) {
      const x=29.5*s;
      box(29.817*s,2.423,z,.952,.258,.401,steel);
      beam([x,3.22,z],[30*s,2.499,z],.085,.102,dark);
      box(x,5.3,z,.144,5.85,.151,steel);
      box(x,8.255,z,.133,.163,2.55,dark);
      for(let j=-1;j<2;j++) {
        box(x,8.206,z+j*.809,.322,.52,.638,dark);
        box(x-.17*s,8.206,z+j*.809,.066,.369,.539,'#ffe9b0',5);
      }
    }
  }
  // The operator's cab and service rail make the bridge identifiable from
  // either spawn, even when the lower cargo lanes are obscured.
  box(-5.96,10.698,0,3.187,.435,2.877,dark,4);
  box(-5.96,11.346,0,2.738,.918,2.573,amber,4);
  box(-5.96,12.473,0,2.746,1.441,2.58,'#263f52',4);
  box(-5.96,13.269,0,3.06,.192,2.922,amber);
  for(let i=0;i<4;i++){
    const cab=face(-5.96,0,2.746,2.58,i);
    for(let k=-1;k<=1;k++){
      cab.panel(k*.765,12.489,.704,1.124,'#84aab5',.022);
      cab.panel(k*.765,12.195,.704,.546,'#365664',.036);
      cab.panel(k*.765,12.899,.704,.058,'#e2efe2',.04);
    }
  }
  box(-5.7,14.22,.42,.089,2.13,.089,dark);
  box(-5.7,15.371,.42,.155,.245,.149,'#ff632b',5);
  for(const s of [-1,1]){
    box(1.813,11.329,s*1.105,9.038,.082,.084,paint);
    box(1.813,10.95,s*1.105,9.038,.057,.061,paint);
    for(let i=0;i<7;i++)box(-2.659+i*1.489,10.878,s*1.105,.075,.94,.068,paint);
  }
  // A tapered harbour control tower to the west. Its overhanging glass
  // observation deck uses flat facets instead of a separate mesh asset.
  {
    const x=-33.834,z=-17.32,n=8;
    const ring=(i,y,r)=>[x+Math.cos(i*Math.PI*2/n)*r,y,z+Math.sin(i*Math.PI*2/n)*r];
    const band=(y1,y2,r1,r2,color,tex=0)=>{
      for(let i=0;i<n;i++)quad(ring(i,y1,r1),ring(i,y2,r2),ring(i+1,y2,r2),ring(i+1,y1,r1),color,tex);
    };
    band(0,16.9,1.596,1.22,'#adc0c0',1);
    band(16.9,18.72,1.22,2.63,'#354759',4);
    band(18.72,19.41,2.63,2.63,'#da652d',4);
    band(19.41,21.64,2.442,2.781,'#47677b',4);
    band(20.96,21.113,2.697,2.728,'#b4dce4',5);
    band(21.64,22.07,2.948,2.948,dark);
    band(22.07,22.59,2.948,1.108,'#8e9ba0',4);
    for(let i=0;i<n;i++){
      beam(ring(i,19.39,2.447),ring(i,21.67,2.819),.105,.137,dark);
      beam(ring(i,18.6,2.937),ring(i+1,18.6,2.937),.126,.434,'#63707b');
    }
    box(x,23.337,z,1.709,1.682,1.709,ivory,2);
    box(x,26.24,z,.135,4.261,.135,steel);
    box(x,28.511,z,.21,.338,.21,'#ff743e',5);
    box(x,25.126,z,2.014,.109,.125,steel);
    box(x,26.062,z,1.44,.096,.126,steel);
  }
  // The opposite quay has high, painted exhaust stacks. Their offset tops
  // give the two long routes very different silhouettes.
  for(let i=0;i<3;i++){
    const x=32.64+i*1.787,z=22.618-i*4.44,top=[18.75,24.8,20.36][i];
    box(x,top/2,z,1.235,top,1.237,'#9b9d96',1);
    box(x,4.64,z,3.87,9.28,3.876,'#49616a',2);
    for(let j=0;j<4;j++)box(x,top-.921-1.855*j,z,1.29,1.855,1.29,j%2?'#e7d8c4':'#c35535');
    box(x,top-7.612,z,1.77,.273,1.77,steel);
    box(x,top+.128,z,1.51,.262,1.51,dark);
    box(x,top+.401,z,.146,.271,.146,'#ff763a',5);
  }
  // High harbour cranes, wharf stacks and accommodation towers.
  function shipToShore(x,z,s,scale) {
    const p=(u,v,t)=>[x+u*s*scale,v*scale,z+t*scale];
    const b=(u,v,t,w,h,d,c)=>box(...p(u,v,t),w*scale,h*scale,d*scale,c);
    const strut=(a,a1,w,col)=>beam(p(...a),p(...a1),w*scale,w*scale,col);
    const iron='#374957', enamel='#ca5827';
    b(0,11.4,0,10,1.27,5,iron);
    for(const i of [-1,1]) {
      for(const j of [-1,1]) {
        strut([4.3*j,0,3.36*i],[2.98*j,11.34,1.78*i],.644,iron);
        strut([3*j,5.18,2.45*i],[0,11.21,1.84*i],.37,iron);
      }
      strut([2.57,11.3,i*1.81],[2.57,20.84,i*1.02],.58,enamel);
      strut([-3.77,11.2,i*1.68],[2.57,20.84,i*1.02],.422,enamel);
      strut([-9.66,12.17,1.26*i],[2.57,20.79,1.012*i],.113,iron);
      for(const length of [11,21.88]) strut([2.57,20.81,i*1.02],[length,12.51,i*1.007],.094,iron);
      b(6.78,12.07,1.022*i,34.06,1.101,.44,enamel);
      b(16.1,8.846,1.005*i,.091,5.34,.097,iron);
    }
    b(2.57,20.84,0,2.08,.72,3.04,iron);
    b(2.57,21.44,0,.26,.49,.26,sun);
    b(-7.3,13.22,0,4.463,1.64,4.15,iron);
    b(5.98,10.38,0,2.56,2.32,2.88,'#9badaf');
    b(6,10.65,0,2.625,.86,2.925,iron);
    b(16.1,6.24,0,2.77,.49,2.66,paint);
  }
  for(const s of [-1,1]) {
    shipToShore(-23*s,-46*s,s,1.24);
    shipToShore(43*s,-8*s,s,1.085);
    for(const k of [-1,1]) {
      for(let i=0;i<3;i++){
        const col=[blue,'#a3492e',sea,'#627e83','#bc6536'][Math.floor(random()*5)];
        box(s*(12.387+i*3.107),3.29,k*45.64,3.03,5.52,8.41,col,2);
        if(i!==2 && s===k) box(s*(12.387+i*3.107),7.466,k*45.64,3.03,2.78,8.41,'#436f83',2);
      }
    }
    box(39*s,1.683,0,13,5.77,39,'#435862',4);
    box(39*s,4.32,0,13.06,.47,39.02,red);
    for(let k=0;k<4;k++) box(36.48*s,5.949,(k*8.44-13.07)*s,4.22,2.81,8.245,[sea,blue,red,steel][k],2);
    box(39*s,8.21,12*s,5.53,7.706,8.32,'#d7d4be',1);
    box(39*s,11.1,12*s,6.354,.884,9.659,dark);
    box(39*s,12.108,12*s,6.48,.315,9.712,'#bbbcaf');
    box(39*s,14.422,12*s,.224,5.16,.216,steel);
    box(39*s,15.92,12*s,.244,.188,4.74,steel);
    for(let k=0;k<13;k++) {
      const h=4.2+random()*7.8;
      box(-44+k*7.26,h*.5,56*s,8.9,h,11.6,k%2?'#697f88':'#506873',2);
    }
  }
  // A folded ridge silhouette with alternating snow and shaded facets.
  const n=72;
  const peaks=Array.from({length:n},(_,i)=>{
    const a=2*Math.PI*i/n, r=79+random()*9;
    return [Math.sin(a)*r,13+random()*9+Math.sin(a*7)*5,Math.cos(a)*r];
  });
  const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
  for(let i=0;i<n;i++){
    const a=peaks[i],b=peaks[(i+1)%n];
    const f=[a[0]*.78,-2,a[2]*.78],g=[b[0]*.78,-2,b[2]*.78];
    const m=mix(f,g,.3+random()*.4);
    const snow=mix(a,f,.172+random()*.12),ice=mix(b,g,.14+random()*.12);
    const stone=i%2?'#587289':'#678295';
    if(Math.max(a[1],b[1])>15.9) {
      // Share the snow line with the rock faces rather than stacking coplanar faces.
      const u=mix(a,m,.078),v=mix(b,m,.21);
      quad(u,v,m,m,stone,5);
      quad(snow,u,m,f,stone,5);
      quad(ice,g,m,v,'#435d72',5);
      quad(a,b,v,u,'#bdcdd2',5);
      quad(a,u,snow,snow,'#819bab',5);
      quad(b,ice,v,v,'#a2b8c2',5);
    }else{
      quad(a,b,m,f,stone,5);
      quad(b,g,m,m,'#435d72',5);
    }
  }
  return {walls,spawns,sites,width,depth};
};
