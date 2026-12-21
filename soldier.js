// Models face -Z in metres. Only the legs change meshes during a stride.
// The renderer animates shoulders and weapons as independent rigid pieces.
(() => {
  const palettes=[
    ['#15243a','#354d65','#617c91','#1c779d','#11c4eb','#a3f7ff'],
    ['#261d24','#594339','#906452','#a33724','#ff612a','#ffce7e']
  ];
  const black='#0d131c', steel='#56616b', joint='#29303a', rubber='#151c25';
  const bevel=[[-.62,-1],[.62,-1],[1,-.58],[1,.58],[.62,1],[-.62,1],[-1,.58],[-1,-.58]];
  const hex=[[-.64,-1],[.64,-1],[1,0],[.64,1],[-.64,1],[-1,0]];
  const ring=(x,y,z,w,d)=>bevel.map(([a,c])=>[x+a*w*.5,y,z+c*d*.5]);
  function kit(geo) {
    const b=(x,y,z,w,h,d,c,ry=0,rx=0,rz=0,t=0)=>geo.box(x,y,z,w,h,d,c,ry,rx,rz,t);
    const q=(...a)=>geo.quad(...a);
    const led=(x,y,z,w,h,d,c)=>b(x,y,z,w,h,d,c,0,0,0,5);
    function skin(a,c,col,mat=0) {
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length;
        q(a[j],c[j],c[k],a[k],col,mat);
      }
    }
    function shell(x,y,z,w,h,d,col,narrow,cap=col,mat=0) {
      const low=ring(x,y-h*.5,z,w,d),high=ring(x,y+h*.5,z,w*narrow,d*narrow);
      skin(low,high,col,mat);
      for(let j=1;j<=5;j+=2)q(high[0],high[j],high[j+1],high[j+2],cap,mat);
    }
    // Orthogonal local axes keep tapered fabric segments centred on each joint.
    function limb(a,c,w,d,t,col) {
      const x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2],len=Math.hypot(x,y,z)||1;
      const r=Math.hypot(y,z)||1,vy=-z/r,vz=y/r;
      const ux=r/len,uy=-x*y/(r*len),uz=-x*z/(r*len);
      const section=(p,f)=>hex.map(([u,v])=>[p[0]+u*ux*f*w,
        p[1]+(u*uy*w+v*vy*d)*f,p[2]+(u*uz*w+v*vz*d)*f]);
      const near=section(a,.5),far=section(c,.5*t);
      skin(near,far,col);
      for(const p of [near,far]){
        q(p[0],p[1],p[2],p[3],col);q(p[0],p[3],p[4],p[5],col);
      }
    }
    const bar=(a,c,w,h,col)=>{
      const x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2];
      b((a[0]+c[0])*.5,(a[1]+c[1])*.5,(a[2]+c[2])*.5,w,h,Math.hypot(x,y,z)+.011,col,
          Math.atan2(x,z),-Math.atan2(y,Math.hypot(x,z)));
    };
    return {b,q,led,skin,shell,limb,bar};
  }

  function lower(geo,team,stride,detail=true) {
    const [dark,cloth,edge,panel]=palettes[team];
    const {q,limb,b,shell}=kit(geo);
    // Material 7 projects the silhouette onto the ground along the sunlight.
    function cast(a,c,w,d) {
      const p=(pt,s)=>[pt[0]+s*w,pt[1],pt[2]+s*d];
      q(p(a,-1),p(a,1),p(c,1),p(c,-1),black,7);
    }
    const step=Math.max(-1,Math.min(1,stride));
    for(const dir of [-1,1]){
      cast([0,.81,.02],[0,1.42,0],.22,.13*dir);
      cast([.026,1.35,-.08],[.026,1.8,-.08],.14,.095*dir);
    }
    cast([.132,1.386,-.21],[.132,1.386,-.98],.044,0);
    cast([-.216,1.36,-.03],[.1,1.303,-.65],.073,.048);
    for(const i of [-1,1]){
      const s=i*step,lift=.082*Math.max(0,s)*(1-s)*4;
      const footZ=.03+.289*s,footY=.114+lift;
      const hipX=.108*i,kneeX=.145*i,footX=.171*i;
      const dy=.876-footY,dz=footZ-.025;
      const span=Math.hypot(dy,dz);
      const bend=Math.sqrt(Math.max(.0005,.417**2-(span*.5)**2));
      const ky=(.876+footY)*.5-dz*bend/span,kz=(footZ+.025)*.5-dy*bend/span;
      const hip=[hipX,.876,.025],knee=[kneeX,ky,kz],foot=[footX,footY,footZ];
      for(const depth of [-.072,.072]){cast(hip,knee,.098,depth);cast(knee,foot,.08,depth)}
      limb(hip,knee,.205,.226,.84,cloth);
      limb(knee,foot,.168,.188,.77,dark);
      b(kneeX,ky,kz-.078,.146,.152,.083,edge,0,-.12);
      b(footX,footY-.017,footZ-.047,.163,.136,.285,black,-.085*i,.034*s);
      if(!detail)continue;
      b(kneeX,ky+.028,kz-.123,.103,.028,.012,panel);
      b(kneeX,ky-.017,kz-.12,.101,.016,.013,black);
      b(footX,footY-.076,footZ-.05,.17,.045,.30,joint,-.085*i,.034*s);
      shell(footX,footY+.065,footZ,.167,.105,.177,joint,.97,black);
      const ax=Math.atan2(.025-kz,.877-ky);
      b(i*.213,(.877+ky)*.5,(kz+.025)*.5,.068,.174,.151,i===1?black:edge,0,ax);
      b(i*.245,(.877+ky)*.5+.035,(kz+.025)*.5,.024,.044,.16,dark,0,ax);
      b(i*.127,ky*.63+.326,kz*.63+.009,.201,.039,.206,joint,0,ax);
      if(lift<.04)q([footX-.092,.023,footZ-.19],[footX+.092,.023,footZ-.19],
        [footX+.088,.023,footZ+.106],[footX-.088,.023,footZ+.106],'#43484d',5);
    }
  }

  function upper(geo,team,variant=0,detail=true) {
    const [dark,cloth,edge,panel,paint,light]=palettes[team];
    const {q,b,shell,skin,led,bar}=kit(geo);
    const accent=variant===2?light:paint;
    const scarf=team===1||variant===2||variant===4;
    const hood=team===1&&(variant===0||variant===2||variant===4);
    const visor=team===1?'#fb8d39':'#219af0';
    const vest=variant===3?cloth:dark,helmet=variant===3?panel:edge;
    shell(0,.881,.018,.382,.19,.236,dark,1.03);
    b(0,.974,.009,.43,.089,.269,black);
    shell(0,1.203,0,.368,.433,.261,cloth,1.18,edge);
    shell(0,1.235,-.013,.42,.338,.336,vest,1.07,edge,11);
    b(0,1.322,-.189,.292,.091,.026,panel);
    b(0,1.209,.151,.327,.352,.141,dark);
    b(0,1.251,.215,.297,.203,.044,panel);
    for(const i of [-1,1]){
      b(.164*i,1.307,-.135,.06,.265,.092,black,0,-.12,-.115*i);
      b(.154*i,1.372,-.184,.054,.072,.018,accent);
      b(.061*i,1.247,.24,.14,.048,.014,paint,0,0,.437*i,5);
      shell(i*.251,1.356,i===1?-.023:-.072,.178,.167,.219,panel,.8,accent,11);
      b(i*.251,1.357,i===1?-.023:-.072,.174,.046,.212,paint,0,0,.156*i,5);
      if(detail){
        b(.164*i,1.279,-.188,.064,.041,.019,steel);
        b(.206*i,1.084,.055,.092,.166,.126,dark);
        b(.206*i,1.13,.055,.096,.033,.129,edge);
        b(.189*i,1.29,.138,.047,.317,.055,black,0,-.13,-i*.033);
      }
    }
    if(detail){
      // Three mag pouches, fabric bindings, clasp and rank embroidery.
      b(0,.974,-.132,.109,.066,.025,steel);
      b(0,.974,-.148,.069,.042,.013,black);
      for(let i=-1;i<=1;i++){
        b(i*.109,1.139,-.19,.099,.149,.073,i?cloth:edge);
        b(i*.109,1.172,-.205,.108,.053,.064,vest);
        b(i*.109,1.147,-.239,.024,.046,.012,black);
        b(i*.109,1.125,-.239,.032,.019,.013,steel);
        b(0,1.075+i*.033,.234,.286,.018,.013,steel);
      }
      for(const i of [-1,1]){
        b(i*.053,1.32,-.205,.122,.022,.01,accent,0,0,.366*i,5);
        b(i*.114,1.412,.027,.063,.041,.271,black,0,-.1,.07*i);
      }
      const s=variant%2?1:-1;
      b(.179*s,1.274,.154,.094,.185,.092,black);
      b(.197*s,1.461,.161,.013,.222,.013,steel);
      b(.195*s,1.357,.211,.045,.023,.02,paint);
      bar([.193*s,1.351,.18],[.16*s,1.52,.055],.014,.016,black);
    }
    shell(0,1.444,-.031,.333,.113,.282,scarf?panel:dark,.76,cloth);
    if(scarf){
      shell(0,1.477,-.048,.309,.077,.288,team?paint:edge,.87,panel);
      q([-.148,1.46,.06],[.01,1.49,.12],[-.29,1.21,.245],[-.26,1.32,.224],paint);
      q([-.26,1.32,.224],[-.29,1.21,.245],[-.33,1.27,.241],[-.29,1.32,.211],panel);
    }
    // Three-part wraparound lens. Unlit strips stay legible in deep shadow.
    shell(.027,1.593,-.085,.202,.258,.216,dark,1.18);
    shell(.027,1.553,-.179,.136,.116,.074,black,1.27);
    b(.027,1.635,-.183,.239,.093,.074,black);
    for(const i of [-1,1]){
      const a=.027+i*.096,c=.027+i*.124,mid=.027;
      q([mid,1.655,-.237],[a,1.669,-.225],[a,1.608,-.225],[mid,1.615,-.237],visor,5);
      q([a,1.669,-.225],[c,1.651,-.165],[c,1.618,-.165],[a,1.608,-.225],panel,5);
      if(detail){
        q([mid,1.655,-.238],[a,1.669,-.226],[a,1.659,-.226],[mid,1.645,-.238],light,5);
        q([mid,1.628,-.238],[a,1.632,-.226],[a,1.607,-.226],[mid,1.615,-.238],panel);
        b(.027+i*.042,1.53,-.213,.049,.012,.011,joint,0,0,i*.41);
        b(.027+i*.044,1.555,-.215,.055,.016,.011,edge,0,0,i*.41);
        if(variant===3){
          shell(.027+i*.081,1.55,-.204,.077,.074,.082,steel,.95,black,11);
          b(.027+i*.08,1.55,-.246,.041,.023,.007,paint);
        }
      }
    }
    if(hood){
      skin(ring(.027,1.676,-.086,.278,.301),ring(.027,1.789,-.066,.237,.248),cloth);
      shell(.027,1.798,-.066,.237,.057,.248,dark,.72,cloth);
      for(const i of [-1,1]){
        bar([.027+i*.122,1.701,-.145],[.027+i*.099,1.486,-.077],.064,.099,cloth);
        bar([.027+i*.118,1.68,-.19],[.027+i*.104,1.503,-.113],.029,.056,dark);
      }
      b(.027,1.684,-.217,.25,.034,.058,black);
      b(.027,1.632,.047,.202,.19,.067,dark);
    }else{
      shell(.027,1.718,-.082,.283,.116,.292,helmet,.844,dark,11);
      shell(.027,1.79,-.077,.232,.065,.247,dark,.74,edge,11);
      b(.027,1.688,-.209,.271,.034,.072,paint);
      b(.027,1.713,.056,.208,.052,.016,paint);
      if(detail){
        for(const i of [-1,1]){
          b(.027+.128*i,1.622,-.059,.05,.126,.103,black);
          b(.027+.155*i,1.627,-.066,.017,.089,.063,panel);
          b(.027+.124*i,1.717,-.08,.044,.034,.175,black);
        }
        if(variant===1||variant===4){
          b(.027,1.759,-.218,.118,.089,.054,black);
          for(const i of [-1,1]){
            b(.027+.036*i,1.76,-.257,.058,.056,.045,steel);
            led(.027+.036*i,1.76,-.282,.036,.034,.009,light);
          }
        }else b(.027,1.78,-.083,.062,.078,.216,accent);
        bar([-.106,1.605,-.104],[-.041,1.542,-.224],.014,.014,steel);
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
    const {q,limb,b,led}=kit(geo);
    const [dark,cloth,edge,panel,paint,light]=palettes[team];
    const compact=type==='pistol'||type==='knife';
    const steelBlue='#657480',x=compact?.068:.132,y=1.386;
    const grip=compact?-.46:-.389,front=type==='smg'?-.576:-.651;
    const support=type==='knife'?[-.264,1.204,-.462]:type==='pistol'?[-.032,1.251,-.462]:[.104,1.303,front];
    limb([.221,1.367,-.007],[.337,1.115,-.092],.172,.18,.88,cloth);
    limb([.337,1.115,-.092],[x,1.255,grip],.149,.152,.8,dark);
    limb([-.207,1.366,-.018],[-.226,1.166,-.334],.172,.184,.91,cloth);
    limb([-.226,1.166,-.334],support,.147,.152,.84,dark);
    b(x,1.259,grip,.127,.144,.139,black,0,.203);
    b(...support,.144,.123,.14,black);
    if(detail){
      b(.335,1.123,-.092,.138,.113,.126,edge,0,.14);
      b(-.221,1.166,-.332,.134,.138,.117,panel,0,.16);
      b(support[0]-.066,support[1],support[2],.03,.076,.114,edge);
      b(x+.062,1.262,grip,.021,.065,.09,steel);
    }
    if(type==='knife'){
      b(x,1.28,grip,.047,.246,.056,dark,0,-.14);
      b(x,1.392,grip-.026,.071,.032,.168,panel,0,-.14);
      for(const i of [-1,1]){
        const mid=[x+.014*i,1.423,grip-.022],tip=[x,1.673,grip-.132];
        q([x,1.407,grip-.084],mid,tip,[x,1.55,grip-.106],light,11);
        q(mid,[x,1.404,grip+.013],[x,1.565,grip-.025],tip,steelBlue,11);
      }
      return;
    }
    const end=length[type];
    b(x,1.265,grip,.069,.153,.082,joint,0,.319);
    if(type==='pistol'){
      b(x,y-.025,-.534,.069,.113,.246,black);
      b(x,y+.005,-.535,.074,.061,.245,steelBlue,0,0,0,11);
      led(x,1.426,-.621,.028,.022,.028,paint);
      return;
    }
    const heavy=type==='lmg',scope=type==='sniper';
    const w=heavy?.122:.101;
    b(x,1.358,-.235,.092,.121,.213,joint);
    b(x,y,-.436,w,.137,.292,black);
    b(x,1.245,-.497,heavy?.144:.074,heavy?.198:.174,heavy?.187:.098,steel,0,-.196);
    b(x,y,front-.026,w,.102,type==='smg'?.169:.271,steelBlue,0,0,0,11);
    b(x,1.452,front+.066,.067,.026,.356,black);
    b(x,1.499,-.45,.077,.081,scope?.293:.099,joint);
    led(x,1.5,scope?-.601:-.503,.049,.048,.009,paint);
    b(x,y,-(end+.6)*.5,.036,.036,end-.6,black);
    b(x,y,-end+.052,.059,.059,.104,joint);
    if(!detail)return;
    b(x,1.455,front-.134,.028,.067,.024,black);
    b(x,y,front-.113,w+.009,.108,.023,paint);
    if(scope){
      b(x,1.502,-.565,.106,.106,.066,black);
      b(x,1.5,-.603,.078,.073,.008,panel);
      led(x,1.511,-.609,.056,.028,.008,light);
      b(x,1.543,-.416,.053,.041,.046,steel);
    }
    for(let i=0;i<3;i++)b(x,y,front-.041-i*.022,w+.006,.042,.011,rubber);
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
  Object.assign(soldier,{lower,upper,arms,spark,rig});
  window.soldier=soldier;
})();
