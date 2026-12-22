// World units are metres. Static geometry is uploaded once per map.
(() => {
const {sin,cos,hypot}=Math;
const parse=c=>parseInt(c.slice(1),16);
class Mesh {
 constructor(name){this.buf=[];this.dynamicShadows=true;this.city=name==='newyork';}
 // Every actor pose, pack and case is cached once in the active backend.
 static movingObjects(cache,upload,draw){
   function get(key,make){
     if(!cache.has(key)){
       const mesh=new Mesh();make(mesh);cache.set(key,upload(mesh));
     }
     return cache.get(key);
   }
   return (camera,actors,bomb,aspect)=>{
     const sa=sin(camera.yaw),ca=cos(camera.yaw),sp=sin(camera.pitch),cp=cos(camera.pitch);
     const sy=Math.tan(camera.fov*.5),sx=sy*aspect;
     for(const b of actors){
       const dx=b.x-camera.x,dz=b.z-camera.z,dy=(b.y||0)+.9-camera.y;
       const f=dx*sa-dz*ca,depth=f*cp+dy*sp;
       if(depth < -2 || Math.abs(dx*ca+dz*sa)>(depth+2)*sx+2 ||
          Math.abs(dy*cp-f*sp)>(depth+2)*sy+2)continue;
       // Cache legs, torsos and arms independently. Firing only adds the tiny
       // muzzle mesh. No combinations of pose × weapon × variant × flash.
       const near=depth*sy<7.5;
       const steps=near?12:6,stance=(b.motion||0)>.12 ? 1+((Math.round((b.phase||0)*steps/(2*Math.PI))%steps)+steps)%steps : 0;
       const kit=soldier.rig(b.type),team=b.team,baseY=b.y||0;
       const id=near?b.slot||0:0;
       const q=team*2+Number(near),motion=b.motion||0,phase=b.phase||0;
       const dyMove=-.032*Math.abs(b.stride||0),sway=.024*motion*sin(phase);
       const chest=baseY+dyMove;
       const tilt=Math.max(-.62,Math.min(.62,(b.pitch||0)*.8));
       const slash=kit==='knife'&&b.swing>0?sin((1-Math.min(1,b.swing/.38))*Math.PI):0;
       const tiltGun=tilt+(b.kick||0)*.073-(b.reload>0?.36:0)+motion*.019*cos(phase*2)-.58*slash;
       const yaw=b.yaw+sway;
       const armYaw=yaw+.25*slash;
       const legs=get(100+q*16+stance,m=>soldier.cycle(m,team,stance,steps,near));
       const torso=get(200+q*12+id,m=>soldier.upper(m,team,id,near));
       const hands=get(kit+q,m=>soldier.arms(m,team,kit,near));
       draw(legs,b.x,baseY,b.z,b.yaw);
       draw(torso,b.x,chest,b.z,yaw,tilt*.23);
       draw(hands,b.x,chest,b.z,armYaw,tiltGun);
       if(b.flash>0&&kit!=='knife')draw(get('flash'+kit,m=>soldier.spark(m,kit)),b.x,chest,b.z,armYaw,tiltGun);
       if(b.carrying)draw(get('pack',backpack),b.x,chest,b.z,yaw,tilt*.23);
     }
     if(bomb){
       const key='case'+(bomb.planted?'P':'D')+(bomb.blink?'1':'0');
       draw(get(key,m=>objective(m,bomb.planted,bomb.blink)),bomb.x,0,bomb.z);
     }
   };
 }
 quad(a,b,c,d,col,tex=0,n=null){
   if(!n){
     const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
     n=[y*w-z*v,z*u-x*w,x*v-y*u];let l=hypot(...n)||1;
     n=n.map(i=>i/l); if(n[1]<-.96)n[1]=1;
   }
   const x=parse(col);
   // Masonry on warm brick façades, retaining stone trim and glazed towers.
   if(this.city&&tex===4&&Math.abs(n[1])<.1&&(x>>16)>(x&255)*1.45)tex=8;
   for(const v of [a,b,c,a,c,d])this.buf.push(...v,((x>>16)&255)/255,((x>>8)&255)/255,(x&255)/255,...n,tex);
 }
 box(x,y,z,w,h,d,col,ay=0,ax=0,az=0,tex=0){
   const cr=cos(az),sr=sin(az),cx=cos(ax),sx=sin(ax),cy=cos(ay),sy=sin(ay);
   const p=(u,v,t)=>{
     const i=u*cr-v*sr,j=u*sr+v*cr,k=t*cx+j*sx;
     return [x+i*cy+k*sy,y+j*cx-t*sx,z+k*cy-i*sy];
   };
   w*=.5;h*=.5;d*=.5;
   const a=p(-w,-h,-d),b=p(w,-h,-d),c=p(w,h,-d),e=p(-w,h,-d),f=p(-w,-h,d),g=p(w,-h,d),i=p(w,h,d),j=p(-w,h,d);
   this.quad(a,e,c,b,col,tex);this.quad(f,g,i,j,col,tex);
   this.quad(a,f,j,e,col,tex);this.quad(b,c,i,g,col,tex);
   this.quad(e,j,i,c,col,tex);this.quad(a,b,g,f,col,tex,[0,-1,0]);
 }
}
// Ground markings are part of the level, so walls, actors and perspective
// naturally occlude them. A stencil faces each approach to the site.
function markSite(m,{x,z,r=3.7,id}){
 const ink='#192836', color=id==='A'?'#4ed3ff':'#ffa249';
 function arc(a,b,low,high,tint,y){
   const at=(angle,rad)=>[x+cos(angle)*rad,y,z+sin(angle)*rad];
   m.quad(at(a,low),at(b,low),at(b,high),at(a,high),tint,5);
 }
 for(let i=0;i<64;i++){
   const theta=Math.PI/32, a=i*theta;
   arc(a,a+theta,r-.195,r+.038,ink,.028);
   arc(a,a+theta*(i%4===3 ? .64 : 1),r-.153,r,color,.035);
   if(i%2===0)arc(a,a+theta*.35,r-(i%8 ? .34 : .53),r-.235,i%8?color:'#f9f8ee',.033);
 }
 for(const side of [-1,1]){
   const p=(u,v,y)=>[x+side*u*r,y,z+side*(v+.407)*r];
   const quad=(a,b,c,d,col=color,y=.036)=>m.quad(p(...a,y),p(...b,y),p(...c,y),p(...d,y),col,5);
   const bar=(l,t,h,b,col,y)=>quad([l,t],[h,t],[h,b],[l,b],col,y);
   const panel=id==='A' ? .247 : .239;
   bar(-panel,-.316,panel,.316,ink,.029);
   for(const i of [-1,1]){
     for(let j=0;j<4;j++){
       const u=i*(panel+.045+j*.072);
       quad([u,.205],[u+i*.038,.205],[u+i*.134,.316],[u+i*.096,.316]);
     }
   }
   if(id==='A'){
     for(const i of [-1,1])quad([0,-.275],[i*.075,-.275],[i*.215,.275],[i*.107,.275]);
     bar(-.118,.055,.118,.141);
   }else{
     bar(-.176,-.275,-.073,.275);
     bar(-.073,-.275,.111,-.184);
     bar(-.073,-.045,.111,.045);
     bar(-.073,.184,.111,.275);
     for(const i of [-1,1]){
       const u=i<0 ? .172 : .191;
       quad([.111,i*.275],[.111,i*.184],[u,i*.184],[u,i*.201]);
       bar(.07,i*.184,u,i*.065);
       quad([.111,i*.045],[.07,i*.045],[.07,i*.067],[u,i*.067]);
     }
   }
 }
}
function backpack(m){
 m.box(0,1.229,.284,.355,.388,.149,'#222934');
 m.box(0,1.23,.307,.36,.302,.163,'#ffd13c',0,0,0,5);
 for(const s of [-1,1]){
   m.box(.127*s,1.231,.322,.032,.359,.161,'#2b3341');
   m.box(.039*s,1.232,.393,.103,.04,.019,'#2d3340',0,0,s*.60);
   m.box(.13*s,1.41,-.057,.042,.044,.243,'#ffd13c',0,0,0,5);
 }
 m.box(0,1.432,.294,.133,.038,.053,'#ffb52e');
}
function objective(m,planted,blink){
 const shell='#202b3c', trim=planted?'#ff633b':'#ffd13c', core=blink?'#fffbd9':trim;
 const b=(x,y,z,w,h,d,c,lit=false,ay=0)=>m.box(x,y,z,w,h,d,c,ay,0,0,lit?5:0);
 const pad=(r,d,y,c)=>m.quad([-r,y,-d],[r,y,-d],[r,y,d],[-r,y,d],c,5);
 pad(.379,.281,.043,'#51535a');pad(.312,.226,.047,'#282e3a');
 b(0,.153,0,.572,.224,.414,shell);
 b(0,.162,0,.585,.125,.426,trim,true);
 b(0,.277,0,.475,.058,.34,'#3f505c');
 for(const s of [-1,1]){
   b(s*.201,.173,0,.061,.28,.451,shell);
   b(0,.16,s*.215,.094,.084,.017,core,true);
   b(s*.291,.16,0,.017,.087,.088,core,true);
 }
 b(0,.315,0,.203,.03,.203,shell,false,Math.PI*.25);
 b(0,.339,0,.137,.03,.137,core,true,Math.PI*.25);
 if(planted){
   for(const s of [-1,1])for(const t of [-1,1]){
     b(s*.288,.087,t*.207,.11,.102,.107,'#37405c');
     b(s*.288,.146,t*.207,.091,.022,.091,core,true);
   }
   b(0,.39,0,.085,.089,.085,'#293348');
   b(0,.47,0,.119,.119,.119,blink?'#fff5b4':'#ff343a',true,Math.PI*.25);
 }
}
// Bake a small shared surface atlas. R is detail grain, G is floor contact
// lighting around solid cover, B is a tileable four-octave cloud field.
function surfaceAtlas(walls,span){
 const data=new Uint8Array(256*256*4);
 let seed=8731;
 for(let i=0;i<data.length;i+=4){
   data[i]=(seed=seed*16807%2147483647)/2147483647*256;data[i+3]=255;
 }
 const cubic=t=>t*t*(3-2*t);
 for(let size=8;size<=64;size*=2){
   const sample=(x,y)=>data[((y%size)*256+(x%size))*4];
   for(let j=0;j<256;j++){
     const v=j*size/256,y=v|0,t=cubic(v-y);
     for(let i=0;i<256;i++){
       const u=i*size/256,x=u|0,s=cubic(u-x);
       const a=sample(x,y)*(1-s)+sample(x+1,y)*s;
       const b=sample(x,y+1)*(1-s)+sample(x+1,y+1)*s;
       data[(j*256+i)*4+2]+=(a*(1-t)+b*t)*(4.21/size);
     }
   }
 }
 // Alpha stores periodic chipped edges and hairline fractures. Sampling the
 // same texel as the medium-scale noise adds no extra material texture.
 const rng=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<36;i++){
   let x=rng()*256,y=rng()*256,theta=rng()*Math.PI*2;
   const n=14+rng()*84;
   for(let j=0;j<n;j++){
     const ix=Math.floor(x)&255,iy=Math.floor(y)&255;
     const at=4*(ix+iy*256)+3;
     data[at]=Math.min(data[at],(rng()*.52+Math.abs(j/n-.5)*.8)*255);
     if(j%5===0)theta+=(rng()-.5)*1.87;
     x+=cos(theta)+(rng()-.5)*.84;y+=sin(theta)+(rng()-.5)*.84;
   }
 }
 for(const {x,z,w,d,h} of walls){
   const left=x-w/2,right=x+w/2,back=z-d/2,front=z+d/2;
   const pixel=v=>Math.min(255,Math.max(0,Math.floor(v*256/span+128)));
   const a=pixel(left-2),b=pixel(right+2+h*.6),c=pixel(back-2),f=pixel(front+2+h*.4);
   for(let j=c;j<=f;j++)for(let i=a;i<=b;i++){
     const u=(i-127.5)*span/256,v=(j-127.5)*span/256;
     const dx=Math.max(0,left-u,u-right),dz=Math.max(0,back-v,v-front);
     const proximity=Math.max(0,1-.56*hypot(dx,dz));
     const entry=Math.max((u-right)/.6,(v-front)/.4,0);
     const exit=Math.min((u-left)/.6,(v-back)/.4,h);
     const shade=proximity*proximity*.24+.044*Math.min(1,Math.max(0,(exit-entry)*1.3));
     const k=(j*256+i)*4+1;
     data[k]=Math.max(data[k],shade*255);
   }
 }
 return data;
}
// Orthographic light-space depth. The sun projects one metre of height
// .6 m east and .4 m south. Bake once for both backends, including roof
// beams, cranes, signs and other objects outside the collision mesh.
function sunlight(src,span,res,foliage){
 const dst=new Uint8Array(res*res), unit=res/span,mid=res*.5-.5;
 function tri(i,j,k){
   const a=src[i+1],b=src[j+1],c=src[k+1];
   if(Math.max(a,b,c)<.1)return;
   const xx=(src[i]+a*.6)*unit+mid,yy=(src[i+2]+a*.4)*unit+mid;
   const bx=(src[j]+b*.6)*unit+mid,by=(src[j+2]+b*.4)*unit+mid;
   const cx=(src[k]+c*.6)*unit+mid,cy=(src[k+2]+c*.4)*unit+mid;
   const l=Math.max(1,Math.ceil(Math.min(xx,bx,cx))),r=Math.min(res-2,Math.floor(Math.max(xx,bx,cx)));
   const t=Math.max(1,Math.ceil(Math.min(yy,by,cy))),end=Math.min(res-2,Math.floor(Math.max(yy,by,cy)));
   if(l>r||t>end)return;
   const u=bx-xx,v=by-yy,s=cx-xx,w=cy-yy,det=u*w-v*s;
   if(Math.abs(det)<.001)return;
   const du=w/det,dv=-v/det;
   for(let y=t;y<=end;y++){
     let p=((l-xx)*w-(y-yy)*s)/det,q=((y-yy)*u-(l-xx)*v)/det;
     for(let x=l;x<=r;x++,p+=du,q+=dv){
       if(p<-.00001||q<-.00001||p+q>1.00001)continue;
       if(src[i+9]===14&&foliage){
         const U=(src[i+6]*(1-p-q)+src[j+6]*p+src[k+6]*q)*1024|0;
         const V=(src[i+7]*(1-p-q)+src[j+7]*p+src[k+7]*q)*1024|0;
         if(foliage.data[(V*1024+U)*4+3]<136)continue;
       }
       const index=y*res+x,height=Math.round((a+(b-a)*p+(c-a)*q)*6);
       if(height>dst[index])dst[index]=Math.min(255,height);
     }
   }
 }
 for(let i=0;i<src.length;i+=30)tri(i,i+10,i+20);
 return dst;
}
// Weather = cloud cover, dampness, direct sunlight, reflected warmth.
const climates={
 port:{mist:[.864,.902,.951],sky:[.064,.394,.726],shade:[.373,.412,.45],range:118,weather:[.036,.39,1.,.32]},
 canyon:{mist:[.98,.852,.714],sky:[.105,.439,.739],shade:[.64,.52,.423],range:128,weather:[-.021,0,1.08,.72]},
 newyork:{mist:[.956,.884,.802],sky:[.105,.407,.731],shade:[.30,.363,.447],range:127,weather:[.013,.61,1.,.61]},
 chernobyl:{mist:[.87,.852,.764],sky:[.135,.338,.49],shade:[.197,.218,.221],range:148,weather:[.038,.78,1.08,.75]}
};
const vert=`
precision highp float;
attribute vec3 pos,col,norm;
attribute float tex;
uniform vec3 eye,offset,actorShade;
uniform vec4 angles,view;
uniform vec4 rot,weather;
uniform float breeze;
varying vec3 color,loc,normal;
varying float distanceToEye,mode;
vec3 turn(vec3 v){v.yz=vec2(v.y*rot.z-v.z*rot.w,v.z*rot.z+v.y*rot.w);return vec3(v.x*rot.x-v.z*rot.y,v.y,v.z*rot.x+v.x*rot.y);}
void main(){
 vec3 world=turn(pos)+offset;
 if(abs(tex-14.)<.1){
   float high=1.-fract(norm.y*2.);
   float bend=high*high*(norm.x>.5&&norm.y>.5?.026:.115);
   world.x+=bend*sin(breeze+world.z*.41+world.x*.13);
   world.z+=bend*.37*cos(breeze*1.35+world.z*.41);
 }
 bool projected=tex>6.5&&tex<7.5;
 if(projected)world=vec3(world.x+.6*world.y,.021,world.z+.4*world.y);
 vec3 q=world-eye;
 vec3 n=turn(norm);
 normal=n;
 float f=q.x*angles.y-q.z*angles.x;
 float z=f*angles.z+q.y*angles.w;
 gl_Position=vec4((q.x*angles.x+q.z*angles.y)*view.x,(q.y*angles.z-f*angles.w)*view.y,z*1.00048-.12003,z);
 float sun=max(0.,dot(n,normalize(vec3(-.6,1.,-.4))));
 vec3 light=vec3(.672,.746,.848)+sun*vec3(.57,.449,.309)*weather.z+.037*n.y;
 light+=vec3(.065,.021,-.024)*weather.w*(1.-max(0.,n.y));
 float edge=clamp(1.-abs(dot(n,normalize(q))),0.,1.);
 vec3 rim=vec3(.073,.104,.129)*(edge*edge*edge)*(.55+sun);
 bool unlit=tex>4.5&&tex<6.5;
 color=projected?actorShade:(unlit?col:col*light+((tex<.5||tex>3.5)?rim:vec3(0.)));
 if(tex>10.5&&tex<13.5)color+=rim*.68+vec3(.074,.093,.1)*max(0.,n.y);
 if(abs(tex-14.)<.1)color=col;
 loc=world; distanceToEye=z; mode=tex;
}`;
const frag=`
precision highp float;
varying vec3 color,loc,normal;
varying float distanceToEye,mode;
uniform sampler2D noiseMap,sunMap,botany,roofMap;
uniform vec4 view;
uniform vec3 mist,eye,skyTint;
uniform vec4 weather;
uniform float fogRange;
float seam(float x){return smoothstep(.49,.5,abs(fract(x)-.5));}
void main(){
 vec3 c=color;
 bool zone=view.w>.5;
 if(abs(mode-14.)<.1){
   vec4 leaf=texture2D(botany,normal.xy);
   if(leaf.a<.32)discard;
   c=leaf.rgb*c;
 }
 bool horizontal=abs(normal.y)>.82;
 vec2 uv=horizontal?loc.xz:vec2(loc.x+loc.z,loc.y);
 float fade=clamp(1.18-distanceToEye*.029,0.,1.);
 if((mode>.5&&mode<4.5)||(mode>7.5&&mode<10.5)){
   vec4 fine=texture2D(noiseMap,uv*.28);
   vec4 wear=texture2D(noiseMap,uv*.075);
   float v=fine.r-.5,m=wear.r-.5,g=wear.b-.5;
   float chip=(1.-wear.a)*fade;
   float soot=(1.-smoothstep(.0,1.12+g,loc.y))*(horizontal?0.:1.);
   float weathering=(.89+.44*weather.y);
   c*=1.+v*.15+m*.13+g*.23-soot*.24*weathering;
   if(zone){
     // Scale the grit and streaks separately so the concrete stays readable up close.
     vec4 patina=texture2D(noiseMap,uv*vec2(.031,.023));
     vec4 scuff=texture2D(noiseMap,uv*vec2(.146,.125)+.3);
     float damp=smoothstep(.57,.74,patina.b+g*.29+scuff.b*.08);
     float edge=1.-smoothstep(.006,.076,abs(patina.b+g*.29-.57));
     float fracture=(1.-scuff.a)*fade;
     c*=1.+(patina.b-.49)*.28+(scuff.b-.5)*.21-.129*damp-.235*fracture-.05*edge;
     if(!horizontal){
       float streak=texture2D(noiseMap,uv*vec2(.285,.009)).b-.48;
       c*=1.-.56*max(0.,streak)*(.55+soot+damp);
       c=mix(c,c*vec3(.69,.75,.53),smoothstep(.18,.62,g+streak+soot*.35));
     }
   }
   if(!horizontal){
     // Rain streaks follow gravity. Dust accumulates on the lowest courses.
     float run=texture2D(noiseMap,uv*vec2(.085,.0031)).b;
     c*=1.-(.10+.11*weather.y)*smoothstep(.495,.73,run)*fade;
     c=mix(c,vec3(.385,.31,.217),soot*weather.w*.19);
   }
   if(mode<1.5){
     vec2 panel=fract(uv/3.);
     float spot=step(length(abs(panel-.5)-.443),.012);
     float joint=max(seam(panel.x),seam(panel.y));
     c*=1.-(.18*joint+.19*spot)*fade-chip*.39;
     c+=.041*fade*max(seam(panel.x+.009),seam(panel.y+.009));
   }else if(mode<2.5){
     float rib=sin(uv.x*21.);
     float rust=smoothstep(.43,.64,g+.51*m+.61*soot);
     c*=1.+(.108*rib-.17*smoothstep(.70,.94,sin(uv.x*21.+1.9)))*fade;
     c=mix(c,vec3(.39,.187,.086),rust*.55+chip*.33);
   }else if(mode<3.5){
     c*=1.+v*.154+g*.16-chip*.57;
     if(horizontal&&weather.y>0.){
       float puddle=smoothstep(.051,.144,g+.145*m+v*.028);
       float grazing=1.-clamp((eye.y-loc.y)/max(1.,distanceToEye),.0,1.);
       vec3 sky=mix(skyTint,mist,.51+g*.22);
       float sheen=puddle*weather.y*fade;
       c=mix(c,c*.46+sky*(.16+.42*grazing*grazing),sheen);
       vec3 reflected=reflect(normalize(loc-eye),vec3(v*.035,1.,m*.045));
       if(zone){
         vec4 wet=texture2D(noiseMap,uv*.032+vec2(.02,.53));
         float pool=smoothstep(.615,.68,wet.b+.53*g+.021*m);
         vec3 skyRefl=mix(mist,skyTint,smoothstep(.07,.67,reflected.y));
         vec2 ray=reflected.xz+vec2(g,v*.09)*.15;
         float cover=0.;
         for(int j=1;j<=4;j++){
           float t=float(j*j)*1.1;
           float y=texture2D(roofMap,.5+(loc.xz+t*ray)*view.z).r*28.33;
           cover=max(cover,smoothstep(.04,1.3,y-t*reflected.y));
         }
         vec3 reflection=mix(skyRefl,vec3(.15,.19,.207)+.15*skyRefl,cover);
         c=mix(c,c*.34+reflection*(.17+.47*grazing*grazing),pool*weather.y*fade);
         float tracks=abs(abs(mod(uv.x+.21*wet.b+3.45,7.)-3.5)-.86);
         c*=1.-.118*(1.-smoothstep(.036,.265,tracks))*fade;
       }
       float gleam=max(0.,dot(reflected,normalize(vec3(-.6,1.,-.4))));
       c+=vec3(.58,.50,.36)*pow(gleam,24.)*sheen*weather.z;
     }
   }else if(mode<4.5){
     float seamline=max(seam(uv.x/1.5),seam(uv.y/1.5));
     vec3 refl=reflect(normalize(loc-eye),normal);
     c*=1.-.14*seamline*fade-chip*.19;
     c+=vec3(.056,.076,.099)*max(0.,refl.y);
   }else if(mode<8.5){
     vec2 brick=uv*vec2(2.17,5.4);
     brick.x+=.5*mod(floor(brick.y),2.);
     vec2 a=abs(fract(brick)-.5);
     float lime=smoothstep(.438,.496,max(a.x*.96,a.y));
     float tone=texture2D(noiseMap,(floor(brick)+.5)/256.).r;
     c*=1.+(tone-.5)*.24*fade;
     c=mix(c,vec3(.558,.535,.468),lime*.81*fade);
     c*=1.-.19*step(.844,fract(brick.y))*fade-.35*chip;
   }else if(mode<9.5){
     float rust=smoothstep(.035,.22,g+v*.085+soot*.28+m*.36);
     c=mix(c,mix(vec3(.248,.104,.053),vec3(.59,.274,.129),.5+v),.79*rust);
     c+=vec3(.138,.124,.091)*chip;
   }else{
     c*=1.02+g*.36+v*.18+(fine.b-.5)*.32;
     c+=max(0.,normal.y)*vec3(.041,.062,.015);
   }
 }
 if(mode>5.5&&mode<6.5){
   vec3 refl=reflect(normalize(loc-eye),normal);
   vec2 pane=uv/vec2(1.4,2.7),g=fract(pane);
   float paneLight=texture2D(noiseMap,(floor(pane)+.5)/256.).r;
   float frame=step(.024,min(g.x,1.-g.x))*step(.022,min(g.y,1.-g.y));
   vec3 glass=mix(mist,skyTint,smoothstep(-.4,.85,refl.y));
   float cloud=texture2D(noiseMap,refl.xz*.17/max(.12,refl.y+.18)).b;
   glass=mix(glass,mist,smoothstep(.428,.655,cloud)*.69);
   float block=texture2D(noiseMap,vec2(floor((refl.x+refl.z)*24.),16.)/256.).r;
   glass*=.65+.35*smoothstep(.024,.068,refl.y-block*.21);
   c=mix(c*.41,mix(c,glass,.46+.11*refl.y)*(.74+paneLight*.38+g.y*.13),frame);
   c+=vec3(.116,.096,.051)*step(.914,paneLight)*frame;
   if(zone){
     float streak=texture2D(noiseMap,uv*vec2(.131,.017)).b;
     c=mix(c,vec3(.14,.155,.14),.25*smoothstep(.52,.65,streak));
     c*=.93+.13*streak;
   }
 }
 if(zone&&mode<.5){
   float grime=texture2D(noiseMap,uv*vec2(.13,.027)).b;
   c*=1.+.45*(grime-.5);
 }
 if(mode>14.5){
   vec4 wear=texture2D(noiseMap,uv*.161);
   float streak=texture2D(noiseMap,uv*vec2(.245,.03)).b;
   float base=1.-smoothstep(.42,1.56,loc.y);
   float flake=smoothstep(.71,.81,wear.b*.75+streak*.32+wear.r*.09+.071*base);
   c*=1.+(wear.r-.5)*.11-(streak-.47)*.33-base*.16;
   c=mix(c,vec3(.45,.228,.105),.79*flake);
 }
 if(mode<4.5||(mode>5.5&&mode<6.5)||mode>7.5){
   vec2 proj=.5+(loc.xz+loc.y*vec2(.6,.4))*view.z;
   vec2 bounds=abs(proj-.5);
   float blocker=texture2D(sunMap,clamp(proj,.001,.999)).r*42.5-loc.y;
   float occ=smoothstep(.28,.85,blocker);
   if(horizontal&&distanceToEye<32.){
     vec2 halfStep=vec2(.00087,.00055)*(zone?.59:1.);
     float a=texture2D(sunMap,proj+halfStep).r*42.5-loc.y;
     float b=texture2D(sunMap,proj-halfStep).r*42.5-loc.y;
     occ=.5*occ+.25*(smoothstep(.28,.85,a)+smoothstep(.28,.85,b));
   }
   occ*=1.-smoothstep(.47,.5,max(bounds.x,bounds.y));
   if(loc.y<1.65){
     float contact=texture2D(noiseMap,clamp(.5+loc.xz*view.z,.005,.995)).g;
     occ+=contact*(1.-smoothstep(.02,1.65,loc.y))*2.;
   }
   c*=1.-min(occ,1.38)*vec3(.406,.331,.236)*(.48+.52*weather.z)*(abs(mode-14.)<.1?.6:1.);
   c+=skyTint*.035*min(1.,occ);
 }
 float haze=smoothstep(3.,fogRange,distanceToEye)*.82;
 if(zone){
   float d=max(0.,distanceToEye);
   haze=1.-exp(-d*(.0054+.0038*(1.-smoothstep(.0,7.,loc.y))));
   haze+=.32*smoothstep(78.,159.,d);
   c=(c-.28)*1.066+vec3(.289,.286,.274);
 }
 c+=.083*(c-.39)*clamp(1.-distanceToEye*.016,0.,1.);
 gl_FragColor=vec4(mix(c,mist,min(1.,haze)),1.);
}`;
const skyV=`attribute vec2 p; varying vec2 uv;void main(){uv=p;gl_Position=vec4(p,.99999,1.);}`;
const skyF=`
precision highp float;varying vec2 uv;
uniform vec4 angles,view,weather;uniform sampler2D noiseMap;uniform vec3 mist,skyTint;
void main(){
 float fy=uv.y/view.y, fx=uv.x/view.x;
 float z=angles.z-fy*angles.w;
 vec3 dir=normalize(vec3(fx*angles.x+z*angles.y,fy*angles.z+angles.w,fx*angles.y-z*angles.x));
 vec3 c=mix(mist,skyTint,smoothstep(.0,.76,dir.y));
 vec2 q=dir.xz/max(.11,dir.y+.14);
 float a=texture2D(noiseMap,q*.185).b*.82+texture2D(noiseMap,q*.63+.11).b*.18+weather.x;
 float s=max(0.,dot(dir,normalize(vec3(-.6,1.,-.4))));
 float density=smoothstep(.459,.66,a)*smoothstep(0.,.26,dir.y);
 float lining=smoothstep(.44,.55,a)*(1.-smoothstep(.55,.65,a));
 vec3 base=mix(vec3(.698,.789,.871),vec3(.97,.969,.932),smoothstep(.49,.72,a));
 c=mix(c,base+vec3(.15,.118,.074)*lining,density*.93);
 c+=vec3(.175,.089,.033)*weather.w*(1.-smoothstep(.01,.332,dir.y));
 float disc=smoothstep(.99987,.999971,s);
 float glow=(.315*pow(s,8.)+.53*pow(s,218.)+.89*disc)*weather.z;
 gl_FragColor=vec4(c+vec3(1.,.803,.552)*glow*(1.-.62*density),1.);
}`;
// First person geometry has its own near plane, projection and lighting.
// Clearing just depth keeps the street visible but stops walls cutting the barrel.
const handV=`
precision highp float;
attribute vec3 pos,col,norm;
attribute float tex;
uniform vec3 offset;
uniform vec4 rot,view;
uniform vec2 roll;
varying vec3 pigment,normal,point,objectPos;
varying float mode;
vec3 local(vec3 p){
 p.xy=vec2(roll.x*p.x-roll.y*p.y,roll.y*p.x+roll.x*p.y);
 p.yz=vec2(p.y*rot.z-p.z*rot.w,p.y*rot.w+p.z*rot.z);
 p.xz=vec2(p.x*rot.x+p.z*rot.y,p.z*rot.x-p.x*rot.y);
 return p;
}
void main(){
 vec3 p=local(pos)+offset;
 gl_Position=vec4(p.xy*view.xy,-p.z*1.0114-.0342,-p.z);
 pigment=col;normal=local(norm);point=p;objectPos=pos;mode=tex;
}`;
const handF=`
precision highp float;
varying vec3 pigment,normal,point,objectPos;
varying float mode;
uniform sampler2D noiseMap;
uniform vec3 eye;
void main(){
 vec3 n=normalize(normal),v=normalize(-point);
 if(dot(n,v)<0.)n=-n;
 vec3 l=normalize(eye);
 float diffuse=max(0.,dot(n,l));
 float rim=pow(1.-clamp(dot(n,v),.0,1.),3.);
 float up=.5+.5*n.y;
 vec3 bounce=mix(vec3(.33,.36,.385),vec3(.817,.87,.976),up);
 float metal=1.-step(.45,abs(mode-11.));
 float cloth=1.-step(.45,abs(mode-13.));
 float spec=pow(max(0.,dot(normalize(v+l),n)),mix(22.,64.,metal));
 vec3 r=reflect(-v,n);
 float stripe=smoothstep(.72,.79,r.y)*(1.-smoothstep(.85,.89,r.y));
 vec3 p=objectPos*9.;
 vec2 uv=vec2(p.x+.41*p.y+p.z,p.y-p.x*.8);
 vec4 micro=texture2D(noiseMap,uv*.41);
 float grit=.17*(micro.r-.5)+.07*(micro.b-.5);
 float weave=.033*cloth*sin(uv.x*137.)*sin(uv.y*166.);
 vec3 rgb=pigment*(bounce+vec3(.69,.568,.413)*diffuse+weave+grit);
 rgb+=vec3(.82,.9,1.)*((.085+.24*metal)*rim+metal*(.096*stripe+.042*up));
 rgb+=vec3(1.,.927,.772)*spec*(.07+.32*metal-.046*cloth);
 rgb+=vec3(.04,.053,.08)*max(0.,-n.x);
 if(abs(mode-5.)<.48)rgb=pigment;
 gl_FragColor=vec4(rgb,1.);
}`;
window.createArena=(canvas,name,demolition=false)=>{
 const builder=name==='chernobyl'?buildChernobyl:name==='newyork'?buildNewYork:name==='port'?buildPort:buildCanyon;
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 const mesh=new Mesh(name),zone=name==='chernobyl',art=zone&&window.ZoneArt;
 if(art){
   mesh.foliage=!!gl;
   mesh.asset=(...args)=>art.place(mesh,...args);
 }
 const map=builder(mesh),climate=climates[name]||climates.port;
 if(art)art.verge(mesh,map);
 const foliage=mesh.foliage?art.flora():null;
 const span=zone?208:128,res=zone&&gl?1024:512;
 const sun=sunlight(mesh.buf,span,res,foliage);
 if(demolition)for(const site of map.sites||[])markSite(mesh,site);
 const data=surfaceAtlas(map.walls,span);
 if(!gl) return window.cpuArena(canvas,map,mesh,Mesh,name,data,sun,climate,span);
 const buffers=[],cache=new Map();
 function program(vs,fs){
   const p=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
     const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
     gl.attachShader(p,s);gl.deleteShader(s);
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   const u={};for(const k of ['angles','view','offset','eye','rot','mist','sunMap','skyTint','actorShade','fogRange','weather','botany','roll','roofMap','breeze'])u[k]=gl.getUniformLocation(p,k);
   const a={};for(const k of ['pos','col','norm','tex','p'])a[k]=gl.getAttribLocation(p,k);
   return {p,u,a};
 }
 const main=program(vert,frag),sky=program(skyV,skyF);
 function upload(arr){
   const buffer=gl.createBuffer();buffers.push(buffer);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return {buffer,count:arr.length/10};
 }
 // Group complete faces in city blocks. Keep large ground planes separate,
 // and submit them after buildings so hidden pavement doesn't need shading.
 function staticBatches(src){
   if(!zone)return [{...upload(src),always:true}];
   const bins=new Map();
   for(let i=0;i<src.length;i+=60){
     const x=src[i],z=src[i+2];
     const key=src[i+1]<.04&&src[i+11]<.04&&src[i+21]<.04&&src[i+51]<.04?
       'floor':Math.floor(x/26)+Math.floor(z/28)*128;
     if(!bins.has(key))bins.set(key,[]);
     bins.get(key).push(i);
   }
   const list=[];
   for(const [key,indices] of bins){
     let x0=1e5,y0=1e5,z0=1e5,x1=-1e5,y1=-1e5,z1=-1e5,j=0;
     const raw=new Float32Array(indices.length*60);
     for(const i of indices){
       for(let p=i;p<i+60;p+=10){
         const x=src[p],y=src[p+1],z=src[p+2];
         x0=Math.min(x,x0);x1=Math.max(x,x1);
         y0=Math.min(y,y0);y1=Math.max(y,y1);
         z0=Math.min(z,z0);z1=Math.max(z,z1);
         for(let t=0;t<10;t++)raw[j++]=src[p+t];
       }
     }
     list.push({...upload(raw),always:key==='floor',x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,
       rx:(x1-x0)/2+.35,ry:(y1-y0)/2+.35,rz:(z1-z0)/2+.35,d:0});
   }
   return list;
 }
 const bg=upload([-1,-1,3,-1,-1,3]),blocks=staticBatches(mesh.buf),visible=[];mesh.buf=null;
 function city(camera,fy){
   const {x,y,z,yaw,pitch}=camera,cs=cos(yaw),sn=sin(yaw),c=cos(pitch),s=sin(pitch);
   const fx=fy*canvas.height/canvas.width;
   visible.length=0;
   for(const block of blocks){
     if(block.always){block.d=1e6;visible.push(block);continue}
     const X=block.x-x,Y=block.y-y,Z=block.z-z;
     const dx=X*cs+Z*sn,dz=X*sn-Z*cs,depth=dz*c+Y*s;
     const ex=block.rx*Math.abs(cs)+block.rz*Math.abs(sn);
     const ez=block.rx*Math.abs(sn)+block.rz*Math.abs(cs);
     const far=depth+ez*c+block.ry*Math.abs(s);
     if(far<=0||(Math.abs(dx)-ex)*fx>far||
       (Math.abs(Y*c-dz*s)-block.ry*c-ez*Math.abs(s))*fy>far)continue;
     block.d=depth;visible.push(block);
   }
   visible.sort((a,b)=>a.d-b.d);
   for(const block of visible)draw(block);
 }
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const lightMap=gl.createTexture();
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,lightMap);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,res,res,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,sun);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 let leaves=null,roofs=null;
 if(foliage){
   leaves=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,leaves);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,foliage);
   gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   roofs=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,roofs);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,art.skyline(map.walls));
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 }
 gl.activeTexture(gl.TEXTURE0);gl.useProgram(main.p);
 gl.uniform1i(main.u.botany,leaves?2:0);
 gl.uniform1i(main.u.roofMap,roofs?3:0);
 gl.uniform1i(main.u.sunMap,1);gl.uniform3fv(main.u.actorShade,climate.shade);
 gl.uniform1f(main.u.fogRange,climate.range);
 function draw(m,x=0,y=0,z=0,r=0,pitch=0){
   const a=cos(r),b=sin(r),c=cos(pitch),s=sin(pitch),pivot=1.35;
   gl.uniform3f(main.u.offset,x+pivot*s*b,y+pivot*(1-c),z-pivot*s*a);
   gl.uniform4f(main.u.rot,a,b,c,s);
   submit(m,main.a);
 }
 function submit(m,{pos,col,norm,tex}){
   gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);
   gl.vertexAttribPointer(pos,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(col,3,gl.FLOAT,false,40,12);
   gl.vertexAttribPointer(norm,3,gl.FLOAT,false,40,24);gl.vertexAttribPointer(tex,1,gl.FLOAT,false,40,36);
   gl.drawArrays(gl.TRIANGLES,0,m.count);
 }
 const objects=Mesh.movingObjects(cache,m=>upload(m.buf),draw);
 const parts=new Map(),hands=program(handV,handF);
 let light=[-.55,.82,.22];
 function viewModel(state){
   if(!window.drawView8)return false;
   const aspect=canvas.width/canvas.height;
   let started=false;
   const {a,u,p}=hands;
   function part(key,build,x=0,y=0,z=0,yaw=0,pitch=0,roll=0){
     if(!started){
       gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(p);
       gl.uniform4f(u.view,Math.sqrt(3)/aspect,Math.sqrt(3),0,0);
       gl.uniform3fv(u.eye,light);
       for(const loc of Object.values(a))if(loc>=0)gl.enableVertexAttribArray(loc);
       started=true;
     }
     if(!parts.has(key)){
       if(parts.size>=80){
         const first=parts.keys().next().value,buf=parts.get(first).buffer;
         gl.deleteBuffer(buf);buffers.splice(buffers.indexOf(buf),1);parts.delete(first);
       }
       const m=new Mesh();build(m);parts.set(key,upload(m.buf));
     }
     gl.uniform4f(u.rot,cos(yaw),sin(yaw),cos(pitch),sin(pitch));
     gl.uniform2f(u.roll,cos(roll),sin(roll));gl.uniform3f(u.offset,x,y,z);
     submit(parts.get(key),a);
   }
   const shown=window.drawView8(state,part,aspect);
   if(started)for(const loc of Object.values(a))if(loc>=0)gl.disableVertexAttribArray(loc);
   return shown;
 }
 function render(camera,actors,bomb=null){
   const {x,y,z,yaw,pitch,fov}=camera;
   light[0]=-.49-.36*cos(yaw)-.24*sin(yaw);
   light[1]=.9+.08*sin(pitch);
   light[2]=.22+.24*cos(yaw)-.36*sin(yaw);
   gl.viewport(0,0,canvas.width,canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
   const fy=1/Math.tan(fov*.5);
   function use({p,u}){
     gl.useProgram(p); gl.uniform4f(u.angles,cos(yaw),sin(yaw),cos(pitch),sin(pitch));
     gl.uniform4f(u.view,fy*canvas.height/canvas.width,fy,1/span,zone?1:0);gl.uniform3fv(u.mist,climate.mist);
     gl.uniform3fv(u.skyTint,climate.sky);gl.uniform4fv(u.weather,climate.weather);
   }

   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);use(main);
   if(zone)gl.uniform1f(main.u.breeze,performance.now()*.00145);
   gl.uniform3f(main.u.eye,x,y,z);
   for(const a of Object.values(main.a))if(a>=0)gl.enableVertexAttribArray(a);
   city(camera,fy);
   objects(camera,actors,bomb,canvas.width/canvas.height);
   for(const a of Object.values(main.a))if(a>=0)gl.disableVertexAttribArray(a);
   // Draw sky last, behind depth-tested geometry, to spare fragment work.
   use(sky);
   gl.bindBuffer(gl.ARRAY_BUFFER,bg.buffer);
   gl.enableVertexAttribArray(sky.a.p);gl.vertexAttribPointer(sky.a.p,2,gl.FLOAT,false,0,0);
   gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(sky.a.p);
 }
 function dispose(){
   buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteTexture(tex);gl.deleteTexture(lightMap);
   if(leaves)gl.deleteTexture(leaves);
   if(roofs)gl.deleteTexture(roofs);
   gl.deleteProgram(main.p);gl.deleteProgram(sky.p);gl.deleteProgram(hands.p);
   parts.clear();cache.clear();
 }
 return {map,render,viewModel,dispose};
};
})();

