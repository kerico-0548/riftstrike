// Models face -Z. World placement and heading belong to the simulation.
(() => {
  const palettes = [
    ['#14263b', '#2c4760', '#50728a', '#0a7bad', '#16d3fb', '#95faff'],
    ['#211e25', '#463941', '#73564c', '#ba321f', '#ff5221', '#ffbc55']
  ];

  window.soldier = (geo, team, stride = 0, fire = false, variant = 0) => {
    const [dark, cloth, edge, panel, paint, light] = palettes[team];
    const black = '#10141b', steel = '#4d5961', joint = '#272d37';
    const b = (x,y,z,w,h,d,c,ry=0,rx=0,rz=0,t=0) =>
      geo.box(x,y,z,w,h,d,c,ry,rx,rz,t);
    const led = (x,y,z,w,h,d,c) => b(x,y,z,w,h,d,c,0,0,0,5);
    // Tapered eight-sided shells catch light from several directions without
    // the cost of a rigged, high-poly mesh. The lower surface is concealed.
    const shell=(x,y,z,w,h,d,col,narrow,cap=col)=>{
      const points=[[-.62,-1],[.62,-1],[1,-.58],[1,.58],[.62,1],[-.62,1],[-1,.58],[-1,-.58]];
      const layer=(v,s)=>points.map(([u,t])=>[x+u*w*.5*s,y+v*h,z+t*d*.5*s]);
      const low=layer(-.5,1),high=layer(.5,narrow);
      for(let j=0;j<8;j++){
        const k=(j+1)%8;
        geo.quad(low[j],high[j],high[k],low[k],col);
      }
      for(let j=1;j<=5;j+=2)geo.quad(high[0],high[j],high[j+1],high[j+2],cap);
    };
    // A segment uses its local depth axis, with a little overlap at joints.
    const bone = (x,y,z,X,Y,Z,w,h,c) => {
      const dx=X-x, dy=Y-y, dz=Z-z;
      b((x+X)/2,(y+Y)/2,(z+Z)/2,w,h,Math.hypot(dx,dy,dz)+.042,c,
        Math.atan2(dx,dz), -Math.atan2(dy,Math.hypot(dx,dz)));
    };
    const shadow = (x,z,w,d,y,c) => {
      const l=x-w, r=x+w, f=z-d, a=z+d;
      geo.quad([l,y,z-d*.52],[r,y,z-d*.52],[r,y,z+d*.52],[l,y,z+d*.52],c,5);
      geo.quad([x-w*.6,y,f],[x+w*.6,y,f],[r,y,z-d*.52],[l,y,z-d*.52],c,5);
      geo.quad([l,y,z+d*.52],[r,y,z+d*.52],[x+w*.6,y,a],[x-w*.6,y,a],c,5);
    };
    const step = Math.max(-1,Math.min(1,stride));
    const accent = variant === 2 ? light : paint;
    // A compact casting silhouette. Material 7 projects these strokes onto
    // the ground after actor rotation, so shadows follow the world sun.
    const cast=(a,b,w,d)=>{
      const point=(p,s)=>[p[0]+s*w,p[1],p[2]+s*d];
      geo.quad(point(a,-1),point(a,1),point(b,1),point(b,-1),black,7);
    };
    cast([0,.81,.02],[0,1.42,0],.22,.13);
    cast([0,.81,.02],[0,1.42,0],.22,-.13);
    cast([.026,1.35,-.08],[.026,1.8,-.08],.14,.095);
    cast([.026,1.35,-.08],[.026,1.8,-.08],.14,-.095);
    cast([.132,1.386,-.21],[.132,1.386,-1.02],.042,0);
    cast([-.216,1.36,-.03],[.1,1.303,-.65],.073,.048);
    shadow(.035,.024,.353,.229+Math.abs(step)*.156,.023,'#62646a');
    for(let i=-1;i<=1;i+=2) {
      const s=i*step, lift=.057*Math.max(0,s)*(1-s)*4;
      const footZ=.03+.289*s, footY=.114+lift;
      const hipX=.108*i, kneeX=.145*i, footX=.171*i;
      const dy=.876-footY, dz=footZ-.025;
      const span=Math.hypot(dy,dz);
      const bend=Math.sqrt(Math.max(.0005,.417**2-(span*.5)**2));
      const ky=(.876+footY)*.5-dz*bend/span, kz=(footZ+.025)*.5-dy*bend/span;
      for(const depth of [-.072,.072]){
        cast([hipX,.88,.025],[kneeX,ky,kz],.098,depth);
        cast([kneeX,ky,kz],[footX,.07,footZ],.08,depth);
      }
      shadow(footX,footZ-.04,.121,.192,.026,'#404650');
      bone(hipX,.876,.025,kneeX,ky,kz,.178,.19,cloth);
      bone(kneeX,ky,kz,footX,footY,footZ,.142,.156,dark);
      b(kneeX,ky,kz-.078,.146,.152,.083,edge,0,-.12);
      b(kneeX,ky+.028,kz-.123,.103,.028,.012,panel);
      b(kneeX,ky-.017,kz-.12,.101,.016,.013,black);
      b(footX,footY-.017,footZ-.047,.163,.136,.285,black,-.085*i,.034*s);
      b(footX,footY-.076,footZ-.05,.17,.045,.30,joint,-.085*i,.034*s);
      b(i*.213,(.877+ky)*.5,(kz+.025)*.5,.072,.191,.157,
        i===1?black:edge,0,Math.atan2(.025-kz,.877-ky));
    }

    // Load-bearing vest, utility belt and rear radio harness.
    b(0,.881,.018,.382,.19,.236,dark);
    b(0,.974,.009,.43,.089,.269,black);
    b(0,.974,-.132,.109,.066,.025,steel);
    shell(0,1.203,0,.368,.433,.261,cloth,1.18,edge);
    b(0,1.238,-.132,.371,.305,.093,panel,0,-.075);
    b(0,1.309,-.182,.272,.098,.029,paint);
    b(0,1.201,.147,.327,.357,.141,dark);
    b(0,1.251,.215,.297,.203,.044,panel);
    for(let i=-1;i<=1;i+=2) {
      b(.164*i,1.307,-.135,.06,.265,.092,black,0,-.12,-.115*i);
      b(.154*i,1.372,-.184,.054,.072,.018,accent);
      b(.164*i,1.279,-.188,.064,.041,.019,steel);
      b(.062*i,1.247,.24,.146,.056,.014,paint,0,0,.437*i,5);
    }
    for(let i=-1;i<=1;i++) b(i*.109,1.118,-.184,.099,.149,.073,i?dark:edge);
    const radioSide=variant%2?1:-1;
    b(.179*radioSide,1.274,.154,.094,.185,.092,black);
    b(.197*radioSide,1.459,.161,.013,.222,.013,steel);
    b(.195*radioSide,1.357,.211,.045,.023,.02,paint);
    shell(0,1.444,-.031,.333,.113,.282,variant===2?paint:dark,.76,cloth);
    if(variant===2 || variant===4){
      // Folded scarf trailing over one shoulder.
      geo.quad([-.148,1.46,.06],[.01,1.49,.12],[-.29,1.21,.245],[-.26,1.32,.224],paint);
      geo.quad([-.26,1.32,.224],[-.29,1.21,.245],[-.33,1.27,.241],[-.29,1.32,.211],panel);
    }

    // Balaclava, tinted wraparound visor, helmet, ear defenders.
    shell(.027,1.59,-.085,.188,.237,.199,dark,1.17);
    shell(.027,1.547,-.179,.131,.111,.069,black,1.24);
    b(.027,1.635,-.183,.234,.088,.071,black);
    led(.027,1.634,-.218,.203,.055,.013,paint);
    led(.01,1.65,-.226,.143,.014,.006,light);
    for(let i=-1;i<=1;i+=2){
      // Angled lens ends catch the team colour even at a glancing view.
      const a=.027+i*.096,c=.027+i*.124;
      geo.quad([a,1.662,-.224],[c,1.651,-.165],[c,1.618,-.165],[a,1.607,-.224],panel,5);
      b(.027+i*.044,1.555,-.215,.055,.016,.011,edge,0,0,i*.41);
      b(.027+i*.042,1.53,-.213,.049,.012,.011,joint,0,0,i*.41);
    }
    shell(.027,1.718,-.082,.28,.12,.29,variant===3?panel:edge,.84,dark);
    shell(.027,1.791,-.077,.228,.057,.237,dark,.72,edge);
    b(.027,1.688,-.209,.271,.034,.072,paint);
    b(.027,1.713,.056,.208,.052,.016,paint);
    for(let i=-1;i<=1;i+=2) {
      b(.027+.128*i,1.622,-.059,.05,.126,.103,black);
      b(.027+.155*i,1.627,-.066,.017,.089,.063,panel);
    }
    if(variant===1 || variant===4) {
      b(.027,1.759,-.218,.118,.089,.054,black);
      led(.027,1.772,-.247,.067,.017,.008,variant===1?light:paint);
    } else {
      b(.027,1.78,-.083,.062,.078,.216,accent);
    }
    if(variant===0 || variant===3) bone(-.106,1.605,-.104,-.041,1.542,-.224,.013,.013,steel);

    // Trigger arm on the right, left forearm supporting the handguard.
    bone(.221,1.367,-.007,.337,1.115,-.092,.147,.16,cloth);
    bone(.337,1.115,-.092,.152,1.239,-.384,.119,.131,dark);
    bone(-.207,1.366,-.018,-.226,1.166,-.334,.15,.166,cloth);
    bone(-.226,1.166,-.334,.073,1.293,-.644,.12,.139,dark);
    for(let i=-1;i<=1;i+=2) {
      shell(i*.251,1.356,i===1?-.023:-.072,.178,.167,.219,paint,.80,accent);
      b(i*.331,1.363,i===1?-.027:-.072,.03,.063,.133,variant===4?light:panel,0,0,.16*i);
      b(i*.251,1.357,i===1?-.023:-.072,.109,.047,.212,panel,0,0,.156*i);
    }
    b(.138,1.251,-.389,.127,.141,.129,black,0,.203);
    b(.104,1.303,-.651,.144,.123,.14,black);
    b(.04,1.303,-.651,.033,.081,.099,edge);
    if(variant===3) b(-.191,1.199,-.384,.173,.153,.157,panel,0,.205);

    // Carbine. The muzzle remains fixed at (.132, 1.386, -1.02).
    const x=.132, y=1.386;
    b(x,1.358,-.235,.092,.121,.213,joint);
    b(x,y,-.436,.101,.137,.292,black);
    b(x,1.245,-.497,.074,.174,.098,steel,0,-.196);
    b(x,1.265,-.392,.069,.153,.082,joint,0,.319);
    b(x,y,-.689,.095,.102,.261,steel);
    b(x,1.45,-.593,.067,.026,.419,black);
    b(x,1.499,-.45,.077,.081,variant===1 ? .176 : .099,joint);
    led(x,1.5,variant===1?-.541:-.503,.049,.048,.009,paint);
    b(x,1.455,-.791,.028,.067,.024,black);
    b(x,y,-.885,.036,.036,.168,black);
    b(x,y,-.981,.059,.059,.078,joint);
    b(x,y,-.766,.1,.108,.023,paint);
    for(let i=0;i<3;i++)b(x,y,-.689-i*.022,.099,.042,.011,black);
    if(fire) {
      const fleck=(X,Y,Z)=>[x+X,y+Y,-1.02-Z];
      for(let i=0;i<3;i++) {
        const dx=.065*Math.sin(i*Math.PI/3), dy=.065*Math.cos(i*Math.PI/3);
        geo.quad(fleck(0,0,-.004),fleck(dx,dy,.068),fleck(0,0,.278),
          fleck(-dx,-dy,.068),'#ff952e',5);
      }
      led(x,y,-1.073,.081,.081,.117,'#fff6b8');
    }
  };
})();
