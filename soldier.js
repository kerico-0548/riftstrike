// Models face -Z. World placement and heading belong to the simulation.
(() => {
  const palettes = [
    ['#112037', '#243955', '#354e6b', '#106896', '#16c9f8', '#95faff'],
    ['#1b1b22', '#35323a', '#52484a', '#aa2a19', '#ff461a', '#ffbc55']
  ];

  window.soldier = (geo, team, stride = 0, fire = false, variant = 0) => {
    const [dark, cloth, edge, panel, paint, light] = palettes[team];
    const black = '#10141b', steel = '#4d5961', joint = '#272d37';
    const b = (x,y,z,w,h,d,c,ry=0,rx=0,rz=0,t=0) =>
      geo.box(x,y,z,w,h,d,c,ry,rx,rz,t);
    const led = (x,y,z,w,h,d,c) => b(x,y,z,w,h,d,c,0,0,0,5);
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
    shadow(.035,.024,.353,.229+Math.abs(step)*.156,.023,'#62646a');
    for(let i=-1;i<=1;i+=2) {
      const s=i*step, lift=.057*Math.max(0,s)*(1-s)*4;
      const footZ=.03+.289*s, footY=.114+lift;
      const hipX=.108*i, kneeX=.145*i, footX=.171*i;
      const dy=.876-footY, dz=footZ-.025;
      const span=Math.hypot(dy,dz);
      const bend=Math.sqrt(Math.max(.0005,.417**2-(span*.5)**2));
      const ky=(.876+footY)*.5-dz*bend/span, kz=(footZ+.025)*.5-dy*bend/span;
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
    b(0,1.203,0,.409,.433,.273,cloth,0,-.075);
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
    b(0,1.444,-.031,.312,.093,.256,variant===2?paint:dark,0,-.087);

    // Balaclava, tinted wraparound visor, helmet, ear defenders.
    b(.027,1.59,-.085,.211,.237,.202,dark,0,-.066,-.075);
    b(.027,1.547,-.179,.157,.111,.065,black,0,.171);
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
    b(.027,1.718,-.082,.27,.12,.274,variant===3?panel:edge,0,-.055);
    b(.027,1.786,-.077,.203,.064,.209,dark);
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
      b(i*.251,1.356,i===1?-.023:-.072,.166,.167,.208,paint,0,0,.156*i);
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
