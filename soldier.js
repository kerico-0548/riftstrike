// TemaRush field agents. Metres, facing -Z. The renderer caches each rig part
// separately and animates the chest and weapon about the shoulder pivot.
(() => {
  const squads=[
    {shell:'#293c4b',cloth:'#516a7b',edge:'#8394a0',web:'#24333e',tape:'#126296',id:'#30ccf1',glow:'#d6faff'},
    {shell:'#443831',cloth:'#927963',edge:'#bf9b76',web:'#392e2a',tape:'#ad321c',id:'#ff6739',glow:'#ffdf9a'}
  ];
  const black='#11171d', gunmetal='#37434d', strap='#1c232a', steel='#77838b', sole='#11141a';
  const rounded=[[-.42,-1],[.42,-1],[1,-.44],[1,.44],[.42,1],[-.42,1],[-1,.44],[-1,-.44]];
  const cut=[[-.72,-1],[.72,-1],[1,-.65],[1,.65],[.72,1],[-.72,1],[-1,.65],[-1,-.65]];
  const hex=[[-.57,-1],[.57,-1],[1,0],[.57,1],[-.57,1],[-1,0]];
  const plain=new Set([strap,black,...squads.flatMap(s=>[s.id,s.tape])]);
  const tones=new Map();
  function tone(c,k){
    if(k===1)return c;
    let key=c+k,r=tones.get(key);
    if(!r){
      let n=parseInt(c.slice(1),16);
      const byte=s=>Math.min(255,Math.round(((n>>s)&255)*k));
      r='#'+((byte(16)<<16)|(byte(8)<<8)|byte(0)).toString(16).padStart(6,'0');
      tones.set(key,r);
    }
    return r;
  }
  function tailor(geo,detail) {
    const q=(...a)=>geo.quad(...a);
    const b=(...a)=>geo.box(...a);
    // One polygon for a stitched label, not a closed box.
    function patch(x,y,z,w,h,color,angle=0,mat=0) {
      const c=Math.cos(angle),s=Math.sin(angle);
      const p=(u,v)=>[x+c*u*w-s*v*h,y+s*u*w+c*v*h,z];
      q(p(-.5,-.5),p(-.5,.5),p(.5,.5),p(.5,-.5),color,mat,[0,0,z>0?1:-1]);
    }
    // Apply a fragment of the printed textile within one triangle of the
    // fold. Interpolating on the original triangle prevents floating decals.
    function camo(a,d,k,col,j){
      const cross=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],edge=[k[0]-d[0],k[1]-d[1],k[2]-d[2]];
      const nx=cross[1]*edge[2]-cross[2]*edge[1],ny=cross[2]*edge[0]-cross[0]*edge[2],nz=cross[0]*edge[1]-cross[1]*edge[0];
      const area=Math.hypot(nx,ny,nz);
      if(area<.003)return;
      const h=.0013/area;
      const p=(u,v)=>[d[0]-cross[0]*u+edge[0]*v+nx*h,d[1]-cross[1]*u+edge[1]*v+ny*h,d[2]-cross[2]*u+edge[2]*v+nz*h];
      if(j&2)q(p(.04,.31),p(.61,.115),p(.37,.43),p(.071,.615),tone(col,.62));
      else q(p(.017,.13),p(.465,.04),p(.364,.505),p(.172,.307),tone(col,1.31));
    }
    function join(a,d,col,t=0,fold=0){
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length;
        const cloth=fold? tone(col,[1,.91,1,.84,1.04,.97,.86,1.11][(j+fold)&7]):col;
        q(a[j],d[j],d[k],a[k],cloth,t);
        if(fold&&(fold+j)%2&&!plain.has(col))
          camo(a[j],d[j],d[k],cloth,j+fold*3);
      }
    }
    function cap(p,col,t=0){
      for(let j=1;j<=p.length-3;j+=2)q(p[0],p[j+2],p[j+1],p[j],col,t);
    }
    // Successive horizontal cross sections. Each row colors the strip above it.
    function shape(rows,form=rounded,t=0,bottom=false,top=true){
      if(!detail)form=hex;
      let prev,paint;
      for(const [x,y,z,w,d,col,slope=0] of rows){
        const p=form.map(([u,v])=>[x+u*w*.5,y+u*slope,z+v*d*.5]);
        if(prev)join(prev,p,paint,t);else if(bottom)cap(p,col,t);
        prev=p;paint=col;
      }
      if(top)cap(prev,paint,t);
    }
    // Orthonormal frame along the joint. Local width stays transverse to
    // the leg throughout the gait, even when the shin passes vertical.
    function sweep(a,z,rows,form=rounded,t=0,ends=0,wrinkle=false) {
      if(!detail)form=hex;
      const x=z[0]-a[0],y=z[1]-a[1],d=z[2]-a[2];
      const len=Math.hypot(x,y,d)||1,r=Math.hypot(y,d)||1;
      const ux=r/len,uy=-x*y/(r*len),uz=-x*d/(r*len),vy=-d/r,vz=y/r;
      let prev,paint,j=0;
      for(const [v,w,h,c,tilt=0] of rows){
        const p=form.map(([s,k])=>{
          const f=v+s*tilt;
          return [a[0]+x*f+s*w*ux*.5,a[1]+y*f+(s*w*uy+k*h*vy)*.5,
            a[2]+d*f+(s*w*uz+k*h*vz)*.5];
        });
        if(prev)join(prev,p,paint,t,wrinkle?j:0);else if(ends&1)cap(p,c,t);
        prev=p;paint=c;j++;
      }
      if(ends&2)cap(prev,paint,t);
    }
    const bar=(a,z,w,h,c,t=0)=>{
      const x=z[0]-a[0],y=z[1]-a[1],d=z[2]-a[2];
      b((a[0]+z[0])/2,(a[1]+z[1])/2,(a[2]+z[2])/2,w,h,Math.hypot(x,y,d)+.003,
        c,Math.atan2(x,d),-Math.atan2(y,Math.hypot(x,d)),0,t);
    };
    return {q,b,patch,shape,sweep,bar};
  }

  // Phase advances 3.5 radians per metre. The planted foot moves back at
  // ground speed, the recovering foot lifts heel-first and rolls onto the toe.
  function cycle(geo,team,stance,steps,detail=true){
    lower(geo,team,0,detail,stance?(stance-1)/steps:null);
  }
  function lower(geo,team,stride,detail=true,phase=null){
    const {q,b,shape,sweep,patch}=tailor(geo,detail);
    const {cloth,shell,web,tape}=squads[team];
    // Ground silhouette. Material 7 is projected along the map's sun vector.
    function cast(a,z,w,d){
      const p=(v,i)=>[v[0]+i*w,v[1],v[2]+i*d];
      q(p(a,-1),p(a,1),p(z,1),p(z,-1),black,7);
    }
    for(const dir of [-1,1]){
      cast([0,.81,.02],[0,1.42,0],.22,.13*dir);
      cast([.017,1.35,-.08],[.017,1.81,-.08],.14,.095*dir);
    }
    cast([.115,1.386,-.21],[.115,1.386,-.96],.042,0);
    cast([-.216,1.36,-.03],[.1,1.303,-.65],.073,.048);
    const step=Math.max(-1,Math.min(1,stride));
    for(const i of [-1,1]){
      const s=i*step;
      let lift=.088*Math.max(0,s)*(1-s)*4,roll=0,z=.03+.324*s+.123*i*(1-Math.abs(s));
      if(phase!==null){
        const t=(phase+(i<0 ? .5 : 0))%1;
        if(t<=.4){
          z=.046+(t-.2)*(2*Math.PI/3.5);
        }else{
          const a=Math.PI*(t-.4)/.6,sa=Math.sin(a),ca=Math.cos(a);
          z=.046+.359*ca+.094*Math.sin(2*a);
          lift=.159*sa*(1+.42*ca);
          roll=-.36*sa*(1+1.79*ca);
        }
      }
      const y=.103+lift;
      const x=i*(phase===null ? .18-.057*Math.abs(s) : .122),ax=i*.093,kx=i*(phase===null ? .149-.019*Math.abs(s) : .124);
      const dy=.874-y,dz=z-.047,span=Math.hypot(dy,dz);
      const bend=Math.sqrt(Math.max(.0005,.427**2-(span*.5)**2));
      const ky=(.874+y)*.5-dz*bend/span,kz=(z+.047)*.5-dy*bend/span;
      const hip=[ax,.874,.047],knee=[kx,ky,kz],foot=[x,y,z];
      for(const depth of [-.072,.072]){cast(hip,knee,.098,depth);cast(knee,foot,.08,depth)}
      if(!detail){
        sweep(hip,knee,[[-.055,.213,.235,cloth],[1.08,.165,.184,shell]]);
        sweep(knee,foot,[[-.05,.159,.178,shell],[1,.128,.145,shell]]);
        b(kx,ky,kz-.068,.138,.152,.073,web);
        b(x,y-.025,z-.053,.16,.145,.29,black,0,roll);
        continue;
      }
      const mid=tone(cloth,.83);
      sweep(hip,knee,[[-.074,.211,.242,shell],[.205,.228,.255,cloth,-i*.033],
        [.418,.214,.219,mid,i*.067],[.50,.205,.211,cloth,-i*.012],
        [.712,.181,.198,mid,i*.057],[.797,.20,.205,shell,-i*.022],
        [.873,.179,.192,mid],[1.06,.169,.189,mid]],rounded,0,2,true);
      sweep(knee,foot,[[-.09,.17,.182,shell],[.23,.177,.192,mid],
        [.32,.161,.167,cloth,.035*i],[.412,.18,.196,mid,-.037*i],
        [.681,.148,.154,cloth,.044*i],[.735,.164,.177,shell,-.02*i],
        [.864,.125,.146,shell]],rounded,0,1,true);
      // Strapped shell sits over the bent knee. Its lower edge catches light.
      sweep(hip,knee,[[.632,.208,.218,web],[.712,.20,.214,web]],rounded,0,3);
      shape([[kx,ky-.093,kz-.073,.093,.069,web],[kx,ky-.053,kz-.078,.149,.095,gunmetal],
        [kx,ky+.048,kz-.076,.145,.098,web],[kx,ky+.084,kz-.069,.122,.075,gunmetal]],cut);
      patch(kx,ky+.021,kz-.128,.092,.008,black);
      patch(kx,ky+.006,kz-.129,.099,.009,black);
      patch(kx,ky-.027,kz-.129,.041,.013,tape);
      const az=Math.atan2(.047-kz,.874-ky);
      const hx=.46*kx+.54*ax+i*.101,hy=.46*ky+.54*.874,hz=.46*kz+.54*.047;
      b(hx,hy,hz,.077,.166,.146,i===1?web:mid,0,az);
      b(hx+.009*i,hy+.046,hz+.046*Math.sin(az),.086,.053,.155,i===1?black:cloth,0,az);
      b(hx+.046*i,hy+.017,hz+.017*Math.sin(az),.016,.043,.039,strap,0,az);
      // Rolled cuffs, reinforced toe and a treaded sole.
      const c=Math.cos(roll),r=Math.sin(roll);
      const boot=(u,v,w)=>[x+u,y+c*v-r*w,z+r*v+c*w];
      const shoe=tailor({quad:(a,d,e,f,col,t)=>q(boot(...a),boot(...d),boot(...e),boot(...f),col,t)},true);
      shoe.shape([[0,-.101,-.052,.164,.306,sole],[0,-.074,-.052,.164,.305,strap],
        [0,-.062,-.051,.158,.3,black],[0,-.011,-.047,.154,.286,web],
        [0,.036,-.007,.146,.19,strap],[0,.082,0,.15,.167,black]],cut,0,true);
      for(let n=0;n<3;n++)b(...boot(0,.004+n*.012,-.174+.013*n),.084,.01,.015,gunmetal,0,.49+roll);
      if(lift<.04)q([x-.091,.019,z-.212],[x+.091,.019,z-.212],
        [x+.088,.019,z+.106],[x-.088,.019,z+.106],'#343a42',5);
    }
  }

  function upper(geo,team,variant=0,detail=true){
    const suit=tailor(geo,detail);
    const {q,b,patch,shape,bar}=suit;
    const {shell,cloth,edge,web,tape,id,glow}=squads[team];
    const carrier=variant===3?tone(shell,1.22):shell;
    const backing=tone(carrier,.71);
    if(!detail){
      // At a distance the agent is only a few dozen pixels high. Preserve
      // the shoulders, scarf, head profile and the two team marks.
      shape([[0,.803,.037,.348,.236,web],[0,.986,.024,.386,.283,web],
        [0,1.34,-.022,.436,.342,shell],[0,1.437,-.036,.332,.278,web]],cut);
      b(0,1.23,.154,.284,.319,.136,carrier);
      for(const i of [-1,1]){
        patch(.039*i,1.286,.226,.103,.04,id,i*.52,5);
        patch(.089*i,1.308,-.198,.113,.048,id,0,5);
      }
      shape([[0,1.392,-.044,.325,.28,team?tape:shell],
        [.018,1.491,-.067,.288,.253,team?tape:shell],[.019,1.527,-.071,.202,.234,black]],hex);
      shape([[.024,1.493,-.105,.161,.218,black],[.024,1.666,-.091,.232,.262,team?web:cloth],
        [.024,1.733,-.081,.256,.285,team?shell:cloth],[.024,1.822,-.065,.149,.174,web]],hex);
      patch(.023,1.636,-.226,.184,.053,team?'#bc7f55':id,0,5);
      patch(.023,1.72,.068,.142,.037,id,0,5);
      return;
    }
    const right=variant%2?1:-1;
    // The operator leans into the stock. Shoulder straps extend around the
    // neck and fasten under the plate carrier rather than floating off it.
    shape([[0,.803,.037,.348,.236,web],[0,.917,.036,.4,.29,shell],
      [0,1.027,.023,.34,.241,cloth],[0,1.32,-.012,.439,.28,cloth],
      [0,1.409,-.026,.472,.226,cloth],[0,1.478,-.045,.207,.22,web]],rounded,0,true);
    shape([[0,1.014,.016,.371,.282,backing],[0,1.077,.006,.395,.317,carrier],
      [0,1.314,-.019,.442,.34,carrier],[0,1.405,-.03,.358,.268,web]],cut);
    shape([[0,.928,.035,.416,.298,web],[0,.997,.025,.401,.3,black]],cut);
    // Hydration pack, its contact shadow and the colour-coded team patch.
    b(0,1.226,.163,.304,.35,.129,backing,0,-.093);
    b(0,1.254,.202,.253,.235,.092,carrier,0,-.087);
    patch(0,1.293,.252,.199,.11,tape);
    for(const i of [-1,1]){
      patch(.038*i,1.288,.255,.089,.029,id,i*.498,5);
      b(.143*i,1.351,-.134,.064,.198,.072,strap,0,.13,.131*i);
      patch(.096*i,1.309,-.193,.12,.064,tape);
      patch(.101*i,1.313,-.195,.089,.024,id,0,5);
    }
    // Fastex belt buckle and holstered equipment.
    b(0,.961,-.116,.098,.053,.022,gunmetal);
    patch(0,.961,-.129,.064,.03,black);
    for(const i of [-1,1]){
      b(i*.196,1.064,.061,.084,.144,.139,backing);
      b(i*.199,1.1,.061,.089,.055,.143,carrier);
      b(i*.169,.962,.117,.071,.11,.102,black,0,0,i*.104);
      b(.145*i,1.405,-.005,.074,.082,.256,web,0,-.114,i*.318);
      b(.145*i,1.389,-.15,.064,.044,.027,gunmetal,0,0,i*.088);
      patch(.147*i,1.393,-.166,.037,.021,black,.088*i);
      b(.108*i,.959,-.122,.023,.081,.018,carrier);
      for(let j=0;j<3;j++)
        b(.199*i,1.164+j*.042,-.01,.021,.022,.154,web);
      bar([.142*i,1.413,.094],[.143*i,1.068,.183],.037,.049,strap);
      b(i*.135,1.175,.212,.04,.054,.038,gunmetal);
      b(i*.119,1.057,.211,.026,.057,.032,strap);
      // Angular vest panels sit inside the sloped neckline.
      q([i*.096,1.366,-.182],[i*.075,1.396,-.169],[i*.037,1.352,-.183],[0,1.329,-.193],edge);
    }
    b(0,1.152,-.171,.336,.182,.047,backing,0,-.056);
    for(let j=-1;j<=1;j++){
      const x=j*.105;
      b(x,1.163,-.196,.094,.162,.062,cloth,0,-.082);
      b(x,1.237,-.203,.082,.062,.047,black,0,-.082);
      b(x,1.203,-.21,.097,.058,.068,carrier,0,-.082);
      patch(x,1.173,-.248,.021,.065,strap);
      patch(x,1.143,-.249,.032,.019,steel);
      patch(x,1.107,-.229,.081,.013,web);
      patch(0,1.091+j*.031,.238,.246,.018,web);
    }
    b(0,1.087,.217,.27,.112,.037,cloth,0,-.016);
    patch(0,1.193,.26,.217,.014,web);
    for(let j=-3;j<=3;j++)patch(.032*j,1.17,.26,.026,.018,web);
    // A broken diagonal on the strap is the same colour as the arm bands.
    patch(0,1.318,.256,.078,.008,glow,0,5);
    b(.176*right,1.288,.142,.077,.178,.105,black,0,-.067);
    b(.197*right,1.466,.151,.012,.212,.012,gunmetal);
    b(.185*right,1.355,.204,.039,.025,.02,tape);
    bar([.19*right,1.35,.174],[.125*right,1.516,.044],.013,.018,black);
    const scarf=team===1;
    if(scarf){
      // Folded, asymmetric neck wrap, trailing end pinned under the rig.
      shape([[0,1.38,-.045,.256,.28,web,.021],[0,1.409,-.046,.39,.306,tape,-.012],
        [.016,1.446,-.057,.365,.325,tone(tape,.74),.017],
        [.013,1.465,-.064,.319,.304,tone(tape,1.24),.012],
        [.016,1.503,-.061,.301,.282,tape,-.015],[.021,1.513,-.06,.245,.263,shell]],rounded);
      const x=right*.14;
      q([x,1.474,.008],[x*.33,1.463,.066],[1.02*x,1.345,.236],[1.42*x,1.395,.185],tape);
      q([1.42*x,1.395,.185],[1.02*x,1.345,.236],[1.26*x,1.192,.229],[1.58*x,1.246,.188],tone(tape,.94));
      q([1.42*x,1.395,.185],[1.57*x,1.35,.168],[1.58*x,1.217,.179],[1.58*x,1.246,.188],tone(tape,.64));

      mask(suit,variant);
    }else{
      shape([[0,1.402,-.036,.332,.267,web],[.012,1.449,-.043,.292,.289,shell],
        [.015,1.491,-.059,.238,.245,strap],[.021,1.531,-.067,.191,.209,black]],rounded);
      helmet(suit,variant);
    }
  }

  function helmet({q,b,shape,patch,bar},variant){
    const {shell,cloth,web,tape,id,glow}=squads[0];
    const x=.023,crown=variant===3?'#335477':cloth;
    // Rounded ballistic shell, rubber lower rim and sealed respirator.
    shape([[x,1.482,-.099,.123,.149,black],[x,1.53,-.093,.182,.194,web],
      [x,1.606,-.088,.207,.219,black],[x,1.705,-.081,.213,.231,black]],rounded);
    shape([[x,1.49,-.164,.09,.121,black],[x,1.548,-.173,.14,.121,shell],
      [x,1.61,-.177,.164,.097,web],[x,1.635,-.167,.135,.093,black]],cut);
    shape([[x,1.661,-.082,.253,.276,black],[x,1.681,-.082,.269,.306,crown],
      [x,1.734,-.076,.259,.297,crown],[x,1.792,-.076,.221,.246,tone(crown,1.12)],
      [x,1.822,-.075,.146,.168,crown],[x,1.83,-.075,.093,.091,crown]],rounded,0,true);
    b(x,1.673,-.214,.239,.028,.065,black,0,.06);
    patch(x,1.712,.082,.141,.032,id,0,5);
    b(x,1.631,-.194,.197,.082,.061,black);
    for(const i of [-1,1]){
      const a=x+i*.086,m=x+i*.015,c=x+i*.109;
      q([m,1.605,-.237],[x,1.659,-.234],[a,1.661,-.221],[a,1.6,-.223],tape,5);
      q([a,1.6,-.223],[a,1.661,-.221],[c,1.648,-.164],[c,1.611,-.163],'#103964',5);
      q([m,1.618,-.24],[x,1.655,-.237],[a,1.657,-.224],[a,1.632,-.226],'#2cb2e0',5);
      q([x,1.651,-.239],[x,1.657,-.239],[a,1.659,-.226],[a,1.65,-.226],glow,5);
      q([a,1.65,-.226],[a,1.659,-.226],[c,1.647,-.166],[c,1.642,-.166],id,5);
      patch(x+i*.036,1.555,-.237,.041,.009,black,i*.428);
      patch(x+i*.033,1.538,-.237,.04,.007,black,i*.428);
      shape([[x+i*.117,1.56,-.075,.043,.071,black],
        [x+i*.119,1.582,-.075,.059,.101,shell],[x+i*.119,1.656,-.078,.06,.107,web],
        [x+i*.116,1.689,-.078,.052,.084,black]],cut);
      b(x+i*.148,1.62,-.078,.014,.048,.077,tape);
      b(x+i*.148,1.619,-.078,.016,.011,.037,id,0,0,0,5);
      b(x+i*.128,1.711,-.079,.024,.035,.151,web,0,.142);
      b(x+i*.142,1.71,-.11,.012,.015,.065,steel,0,.142);
      b(x+i*.084,1.569,-.174,.038,.045,.086,black,0,.34,-i*.23);
    }
    bar([x-.135,1.593,-.115],[x-.071,1.541,-.236],.009,.011,steel);
    b(x-.059,1.543,-.234,.049,.021,.023,strap);
    b(x,1.715,-.225,.083,.065,.028,web,0,-.15);
    if(variant===3){
      for(const i of [-1,1]){
        shape([[x+.068*i,1.511,-.202,.057,.068,black],
          [x+.068*i,1.527,-.204,.075,.09,gunmetal],
          [x+.068*i,1.57,-.204,.072,.089,strap]],cut,0,true);
        for(let j=0;j<3;j++)patch(x+.068*i,1.532+j*.013,-.252,.046,.006,black);
      }
    }
    if(variant===1||variant===4){
      b(x,1.768,-.208,.113,.067,.042,black,0,-.12);
      for(const i of [-1,1]){
        b(x+.033*i,1.776,-.245,.051,.056,.084,gunmetal);
        patch(x+.033*i,1.776,-.289,.039,.039,black);
        patch(x+.033*i,1.776,-.29,.026,.026,id,0,5);
      }
    }else{
      patch(x,1.714,-.246,.042,.034,black);
      patch(x,1.717,-.247,.026,.009,id,0,5);
      b(x,1.811,-.084,.028,.031,.173,tape,0,.02);
    }
  }

  function mask({q,b,patch,shape,bar},variant){
    const {shell,web,tape,id}=squads[1];
    const x=.023,hood=variant===0||variant===4;
    const wool=variant===3?'#443d37':'#292829',light='#534338';
    const skin=variant===2?'#935b3b':'#c18052';
    // Balaclava follows jaw to cheekbones, separate brow and chin seam.
    shape([[x,1.477,-.083,.144,.158,black],[x,1.516,-.105,.153,.215,wool],
      [x,1.614,-.097,.205,.226,wool],[x,1.705,-.088,.218,.242,wool],
      [x,1.768,-.08,.192,.208,wool],[x,1.802,-.074,.12,.143,wool],
      [x,1.811,-.074,.066,.074,wool]],rounded);
    b(x,1.637,-.192,.174,.071,.044,black);
    for(const i of [-1,1]){
      const a=x+i*.075,l=x+i*.013;
      q([x,1.604,-.217],[x,1.649,-.217],[a,1.658,-.216],[a,1.613,-.216],skin);
      q([x,1.628,-.219],[x,1.648,-.22],[a,1.657,-.22],[a,1.642,-.219],'#90513a');
      q([x,1.595,-.234],[x,1.64,-.227],[l,1.616,-.221],[l,1.59,-.221],tone(skin,1.11));
      q([x,1.602,-.234],[x,1.62,-.235],[x+.062*i,1.597,-.223],[x+.052*i,1.558,-.22],light);
      q([x,1.598,-.234],[x,1.617,-.236],[a,1.606,-.216],[x+.036*i,1.542,-.222],wool);
      patch(x+.041*i,1.645,-.223,.065,.009,black,.119*i);
      patch(x+.038*i,1.634,-.224,.043,.012,'#271b19',.09*i);
      patch(x+.038*i,1.634,-.225,.031,.007,'#dfcfb4',.09*i);
      patch(x+.037*i,1.634,-.226,.012,.012,'#241711');
      patch(x+.033*i,1.637,-.227,.003,.003,'#fdedd1',0,5);
      patch(x+.037*i,1.616,-.219,.05,.006,light,-.032*i);
      q([x,1.53,-.216],[x,1.545,-.222],[a,1.577,-.184],[a,1.564,-.183],black);
      q([x,1.547,-.219],[x,1.553,-.223],[a,1.588,-.186],[a,1.582,-.185],shell);

    }
    if(hood){
      // Open hood drapes over the shoulders. Rear folds are wider than the mask.
      shape([[x,1.454,.028,.284,.221,web],[x,1.53,.042,.243,.18,shell],
        [x,1.69,.019,.237,.157,shell],[x,1.749,.007,.221,.111,shell]],rounded);
      shape([[x,1.684,-.085,.257,.292,web,-.016],[x,1.731,-.079,.268,.303,shell,-.011],
        [x,1.802,-.062,.224,.251,shell],[x,1.837,-.055,.122,.147,web,-.009]],rounded,0,true);
      for(const i of [-1,1]){
        bar([x+.096*i,1.714,-.144],[x+.123*i,1.49,-.072],.065,.128,shell);
        bar([x+.089*i,1.709,-.191],[x+.12*i,1.473,-.13],.033,.061,web);
      }
    }else{
      // Ribbed cap and ear protection.
      shape([[x,1.676,-.086,.226,.255,web],[x,1.704,-.084,.238,.257,tape],
        [x,1.721,-.083,.236,.253,shell],[x,1.768,-.076,.221,.245,wool],
        [x,1.807,-.069,.159,.178,wool],[x,1.82,-.068,.089,.092,web]],rounded);
      patch(x,1.71,-.214,.062,.032,black);
      patch(x,1.708,-.216,.042,.008,id,0,5);
      for(const i of [-1,1]){
        b(x+.111*i,1.625,-.073,.043,.11,.087,black,0,.1);
        b(x+.131*i,1.624,-.07,.014,.078,.058,shell,0,.1);
      }

    }
  }
  // A common pivot at shoulder height supports a continuous vertical aim,
  // breathing, recoil, reload tilt and melee swings without rebuilding geometry.
  const length={knife:.41,pistol:.658,smg:.861,rifle:1.021,sniper:1.223,lmg:1.086};
  function rig(t){
    switch(t){
      case 'knife':return 'knife';
      case 'pistol':case 'heavy':case 'burst':return 'pistol';
      case 'vector':case 'smg':return 'smg';
      case 'scout':case 'sniper':case 'dmr':return 'sniper';
      case 'lmg':case 'shotgun':return 'lmg';
      default:return 'rifle';
    }
  }

  function arms(geo,team,type,detail=true){
    const {q,b,patch,sweep,shape}=tailor(geo,detail);
    const {shell,cloth,web,tape,id,glow}=squads[team];
    const compact=type==='pistol'||type==='knife';
    const x=compact?.068:.132,y=1.386;
    const grip=compact?-.46:-.389,front=type==='smg'?-.576:-.651;
    const support=type==='knife'?[-.264,1.204,-.462]:type==='pistol'?[-.032,1.251,-.462]:[.104,1.303,front];
    const trigger=[x,1.255,grip];
    for(const i of [-1,1]){
      const arm=i===1,hand=arm?trigger:support;
      const shoulder=[i*.219,1.376,arm?-.038:-.084];
      const elbow=arm?[.312,1.124,-.137]:[-.228,1.145,-.321];
      if(!detail){
        sweep(shoulder,elbow,[[-.183,.149,.158,tape],[.34,.186,.182,id],
          [.59,.164,.161,cloth],[1.13,.124,.144,web]],hex,0,1);
        sweep(elbow,hand,[[-.073,.143,.152,web],[.82,.095,.104,black],[1.12,.116,.122,black]],hex,0,2);
        continue;
      }
      sweep(shoulder,elbow,[[-.242,.086,.129,cloth],[-.139,.166,.183,cloth],
        [.057,.19,.207,cloth],[.251,.182,.199,tape],[.321,.187,.2,id],
        [.452,.179,.192,tape],[.524,.176,.175,cloth],[.643,.156,.159,web,i*.05],
        [.69,.14,.151,cloth,i*.026],[.78,.163,.163,shell,-i*.017],
        [.98,.139,.149,web],[1.157,.112,.12,web]],rounded,0,3,true);
      // Hard elbow cap, forearm folds, watch and gloves follow the same pivot.
      shape([[elbow[0],elbow[1]-.074,elbow[2],.101,.103,web],
        [elbow[0],elbow[1]-.026,elbow[2],.154,.159,gunmetal],
        [elbow[0],elbow[1]+.021,elbow[2],.147,.169,web]],cut,0,true);
      sweep(elbow,hand,[[.02,.131,.149,cloth],[.183,.157,.147,shell,.052*i],
        [.262,.13,.14,cloth,.02*i],[.342,.15,.152,cloth,-i*.039],
        [.555,.114,.125,shell],[.603,.128,.132,web],
        [.649,.108,.122,strap],[.756,.104,.11,web],[.84,.099,.108,black]],rounded,0,1,true);
      sweep(elbow,hand,[[.727,.123,.123,strap],[.787,.118,.116,strap]],rounded,0,3);
      const [u,v,w]=hand;
      shape([[u,v-.07,w,.075,.09,black],[u,v-.045,w,.114,.132,web],
        [u,v+.031,w,.115,.141,black],[u,v+.066,w-.011,.089,.129,strap]],cut,0,true);
      b(u+.05*i,v,w,.02,.067,.081,gunmetal,0,.17);
      if(arm){
        for(let j=0;j<3;j++)b(u-.038,v-.04+j*.028,w-.044,.052,.022,.061,strap,0,.094,-.054);
        b(u+.026,v+.045,w-.072,.033,.026,.097,web,0,-.2);
      }else{
        for(let j=0;j<4;j++)b(u+.034,v+.035,w+.042-j*.03,.047,.097,.026,strap,.064,0,.196);
        b(u-.044,v+.054,w+.044,.041,.086,.044,web,0,.224,.098);
      }
    }
    if(type==='knife'){
      b(x,1.28,grip,.042,.237,.051,web,0,-.14);
      b(x,1.392,grip-.026,.063,.029,.139,tape,0,-.14);
      for(const i of [-1,1]){
        const mid=[x+.014*i,1.423,grip-.022],tip=[x,1.673,grip-.132];
        q([x,1.407,grip-.084],mid,tip,[x,1.55,grip-.106],glow,11);
        q(mid,[x,1.404,grip+.013],[x,1.565,grip-.025],tip,steel,11);
      }
      return;
    }
    const end=length[type];
    b(x,1.265,grip,.057,.166,.067,gunmetal,0,.319);
    if(type==='pistol'){
      b(x,y-.025,-.534,.061,.084,.246,black);
      b(x,y+.005,-.535,.062,.047,.245,gunmetal,0,0,0,11);
      b(x,1.416,-.621,.016,.018,.02,id,0,0,0,5);
      if(detail){
        patch(x,y,-.66,.034,.033,black);
        for(let j=0;j<4;j++)b(x,y,-.427-j*.012,.065,.028,.005,strap,0,.25);
      }
      return;
    }
    const heavy=type==='lmg',scope=type==='sniper',w=heavy?.101:.081;
    b(x,1.358,-.235,.074,.11,.214,gunmetal);
    b(x,y,-.436,w,.119,.292,black);
    b(x,1.245,-.497,heavy?.144:.064,heavy?.198:.174,heavy?.187:.098,gunmetal,0,-.196);
    b(x,y,front-.026,w-.006,.087,type==='smg'?.169:.271,gunmetal,0,0,0,11);
    b(x,1.449,front+.066,.067,.026,.356,black);
    b(x,1.499,-.45,.077,.081,scope?.293:.099,gunmetal);
    patch(x,1.5,scope?-.601:-.503,.049,.048,id,0,5);
    if(!detail){
      b(x,y,-(end+.6)*.5,.04,.04,end-.6,black);
      return;
    }
    sweep([x,y,-.6],[x,y,-end],[[0,.03,.03,black],[.75,.031,.031,gunmetal],[.76,.051,.051,gunmetal],
      [.91,.053,.053,strap],[.93,.054,.054,gunmetal],[1,.051,.051,black]],rounded,0,2);
    patch(x,y,-end-.001,.024,.024,black);
    b(x,1.455,front-.104,.026,.071,.023,black);
    b(x,y,front-.103,w+.009,.092,.019,tape);
    if(scope){
      b(x,1.502,-.565,.106,.106,.066,black);
      patch(x,1.5,-.603,.078,.073,tape);
      patch(x,1.511,-.604,.056,.028,glow,0,5);
      b(x,1.543,-.416,.053,.041,.046,steel);
    }
    for(let i=0;i<3;i++)b(x,y,front-.041-i*.022,w+.006,.042,.011,black);
    b(x+w*.5,y,-.384,.016,.041,.096,gunmetal);
  }
  function spark(geo,type){
    const x=type==='pistol'?.068:.132,y=1.386,end=length[type]||1;
    const fleck=(X,Y,Z)=>[x+X,y+Y,-end-Z];
    for(let i=0;i<3;i++){
      const dx=.065*Math.sin(i*Math.PI/3),dy=.065*Math.cos(i*Math.PI/3);
      geo.quad(fleck(0,0,-.004),fleck(dx,dy,.068),fleck(0,0,.278),
        fleck(-dx,-dy,.068),'#ff952e',5);
    }
    geo.box(x,y,-end-.053,.081,.081,.117,'#fff6b8',0,0,0,5);
  }
  function soldier(geo,team,stride=0,fire=false,variant=0,weapon='rifle'){
    const type=rig(weapon);
    lower(geo,team,stride);upper(geo,team,variant);arms(geo,team,type);
    if(fire&&type!=='knife')spark(geo,type);
  }
  Object.assign(soldier,{cycle,lower,upper,arms,spark,rig});
  window.soldier=soldier;
})();
