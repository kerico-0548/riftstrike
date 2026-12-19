// World units are metres. Static geometry is uploaded once per map.
(() => {
const {sin,cos,hypot}=Math;
const parse=c=>parseInt(c.slice(1),16);
class Mesh {
 constructor(){this.buf=[];this.dynamicShadows=true;}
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
       const k=Math.round(b.stride*3),fire=b.flash>0;
       const key=[b.team,b.slot,k,fire].join('/');
       const pose=get(key,m=>soldier(m,b.team,k/3,fire,b.slot));
       draw(pose,b.x,b.y||0,b.z,b.yaw);
       if(b.carrying)draw(get('pack',backpack),b.x,b.y||0,b.z,b.yaw);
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
function surfaceAtlas(walls){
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
 for(const {x,z,w,d,h} of walls){
   const left=x-w/2,right=x+w/2,back=z-d/2,front=z+d/2;
   const pixel=v=>Math.min(255,Math.max(0,Math.floor(v*256/96+128)));
   const a=pixel(left-2),b=pixel(right+2+h*.6),c=pixel(back-2),f=pixel(front+2+h*.4);
   for(let j=c;j<=f;j++)for(let i=a;i<=b;i++){
     const u=(i-127.5)*.375,v=(j-127.5)*.375;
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
function sunlight(src){
 const dst=new Uint8Array(512*512), unit=512/96;
 function tri(i,j,k){
   const a=src[i+1],b=src[j+1],c=src[k+1];
   if(Math.max(a,b,c)<.1)return;
   const xx=(src[i]+a*.6)*unit+255.5,yy=(src[i+2]+a*.4)*unit+255.5;
   const bx=(src[j]+b*.6)*unit+255.5,by=(src[j+2]+b*.4)*unit+255.5;
   const cx=(src[k]+c*.6)*unit+255.5,cy=(src[k+2]+c*.4)*unit+255.5;
   const l=Math.max(1,Math.ceil(Math.min(xx,bx,cx))),r=Math.min(510,Math.floor(Math.max(xx,bx,cx)));
   const t=Math.max(1,Math.ceil(Math.min(yy,by,cy))),end=Math.min(510,Math.floor(Math.max(yy,by,cy)));
   if(l>r||t>end)return;
   const u=bx-xx,v=by-yy,s=cx-xx,w=cy-yy,det=u*w-v*s;
   if(Math.abs(det)<.001)return;
   const du=w/det,dv=-v/det;
   for(let y=t;y<=end;y++){
     let p=((l-xx)*w-(y-yy)*s)/det,q=((y-yy)*u-(l-xx)*v)/det;
     for(let x=l;x<=r;x++,p+=du,q+=dv){
       if(p<-.00001||q<-.00001||p+q>1.00001)continue;
       const index=y*512+x,height=Math.round((a+(b-a)*p+(c-a)*q)*6);
       if(height>dst[index])dst[index]=Math.min(255,height);
     }
   }
 }
 for(let i=0;i<src.length;i+=30)tri(i,i+10,i+20);
 return dst;
}
const climates={
 port:{mist:[.86,.896,.947],sky:[.08,.424,.754],shade:[.373,.412,.45],range:118},
 canyon:{mist:[.969,.884,.78],sky:[.147,.486,.761],shade:[.64,.52,.423],range:128},
 newyork:{mist:[.84,.9,.946],sky:[.124,.451,.816],shade:[.30,.363,.447],range:127}
};
const vert=`
precision highp float;
attribute vec3 pos,col,norm;
attribute float tex;
uniform vec3 eye,offset,actorShade;
uniform vec4 angles,view;
uniform vec2 rot;
varying vec3 color,loc,normal;
varying float distanceToEye,mode;
vec3 turn(vec3 v){return vec3(v.x*rot.x-v.z*rot.y,v.y,v.z*rot.x+v.x*rot.y);}
void main(){
 vec3 world=turn(pos)+offset;
 if(tex>6.5)world=vec3(world.x+.6*world.y,.021,world.z+.4*world.y);
 vec3 q=world-eye;
 vec3 n=turn(norm);
 normal=n;
 float f=q.x*angles.y-q.z*angles.x;
 float z=f*angles.z+q.y*angles.w;
 gl_Position=vec4((q.x*angles.x+q.z*angles.y)*view.x,(q.y*angles.z-f*angles.w)*view.y,z*1.0008-.12005,z);
 float sun=max(0.,dot(n,normalize(vec3(-.6,1.,-.4))));
 vec3 light=vec3(.665,.739,.848)+sun*vec3(.61,.47,.3)+.052*n.y;
 float edge=clamp(1.-abs(dot(n,normalize(q))),0.,1.);
 vec3 rim=vec3(.073,.104,.129)*(edge*edge*edge)*(.55+sun);
 color=tex>6.5?actorShade:(tex>4.5?col:col*light+((tex<.5||tex>3.5)?rim:vec3(0.)));
 loc=world; distanceToEye=z; mode=tex;
}`;
const frag=`
precision highp float;
varying vec3 color,loc,normal;
varying float distanceToEye,mode;
uniform sampler2D noiseMap,sunMap;
uniform vec3 mist,eye,skyTint;
uniform float fogRange;
float seam(float x){return smoothstep(.49,.5,abs(fract(x)-.5));}
void main(){
 vec3 c=color;
 vec2 uv=abs(normal.y)>.82?loc.xz:vec2(loc.x+loc.z,loc.y);
 float fade=clamp(1.18-distanceToEye*.029,0.,1.);
 if(mode>.5&&mode<4.5){
 float v=texture2D(noiseMap,uv*.28).r-.5;
 vec2 materialNoise=texture2D(noiseMap,uv*.043).rb-.5;
 float m=materialNoise.x,grain=materialNoise.y;
 if(mode<1.5){
   vec2 panel=fract(uv/3.);
   float spot=step(length(abs(panel-.5)-.443),.012);
   c*=1.+v*.14+m*.125+grain*.20-(.17*max(seam(panel.x),seam(panel.y))+.18*spot)*fade;
 }else if(mode<2.5)c*=1.+.043*v+(.122*sin(uv.x*21.)-.14*smoothstep(.70,.94,sin(uv.x*21.+1.9)))*fade+m*.12+grain*.105;
 else if(mode<3.5)c*=1.+v*.285+m*.13+grain*.22;
 else{
   float seamline=max(seam(uv.x/1.5),seam(uv.y/1.5));
   vec3 refl=reflect(normalize(loc-eye),normal);
   c*=1.+v*.067+m*.095-.14*seamline*fade;
   c+=vec3(.056,.076,.099)*max(0.,refl.y);
 }
 }
 if(mode>5.5&&mode<6.5){
   vec3 refl=reflect(normalize(loc-eye),normal);
   vec2 pane=uv/vec2(1.4,2.7),g=fract(pane);
   float paneLight=texture2D(noiseMap,(floor(pane)+.5)/256.).r;
   float frame=step(.024,min(g.x,1.-g.x))*step(.022,min(g.y,1.-g.y));
   vec3 glass=mix(mist,skyTint,smoothstep(-.4,.85,refl.y));
   c=mix(c*.44,mix(c,glass,.374+.16*refl.y)*(.74+paneLight*.38+g.y*.13),frame);
 }
 if(mode<4.5||(mode>5.5&&mode<6.5)){
   vec2 proj=clamp(.5+(loc.xz+loc.y*vec2(.6,.4))/96.,.001,.999);
   float blocker=texture2D(sunMap,proj).r*42.5-loc.y;
   float occ=smoothstep(.28,.85,blocker);
   if(loc.y<1.65){
     float contact=texture2D(noiseMap,clamp(.5+loc.xz/96.,.005,.995)).g;
     occ+=contact*(1.-smoothstep(.02,1.65,loc.y))*2.;
   }
   c*=1.-min(occ,1.38)*vec3(.345,.287,.201);
 }
 float haze=smoothstep(3.,fogRange,distanceToEye)*.82;
 gl_FragColor=vec4(mix(c,mist,haze),1.);
}`;
const skyV=`attribute vec2 p; varying vec2 uv;void main(){uv=p;gl_Position=vec4(p,.99999,1.);}`;
const skyF=`
precision highp float;varying vec2 uv;
uniform vec4 angles,view;uniform sampler2D noiseMap;uniform vec3 mist,skyTint;
void main(){
 float fy=uv.y/view.y, fx=uv.x/view.x;
 float z=angles.z-fy*angles.w;
 vec3 dir=normalize(vec3(fx*angles.x+z*angles.y,fy*angles.z+angles.w,fx*angles.y-z*angles.x));
 vec3 c=mix(mist,skyTint,smoothstep(.0,.76,dir.y));
 vec2 q=dir.xz/max(.11,dir.y+.14);
 float a=texture2D(noiseMap,q*.185).b*.82+texture2D(noiseMap,q*.63+.11).b*.18;
 c=mix(c,mix(vec3(.8,.87,.951),vec3(1.,.988,.954),smoothstep(.46,.64,a)),smoothstep(.485,.694,a)*smoothstep(0.,.27,dir.y)*.86);
 float s=max(0.,dot(dir,normalize(vec3(-.64,.72,-.54))));
 gl_FragColor=vec4(c+vec3(1.,.78,.53)*(.34*pow(s,9.)+.52*pow(s,240.)+smoothstep(.9992,.9996,s)),1.);
}`;
window.createArena=(canvas,name,demolition=false)=>{
 const builder=name==='newyork'?buildNewYork:name==='port'?buildPort:buildCanyon;
 const mesh=new Mesh(),map=builder(mesh),climate=climates[name]||climates.port;
 const sun=sunlight(mesh.buf);
 if(demolition)for(const site of map.sites||[])markSite(mesh,site);
 const data=surfaceAtlas(map.walls);
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!gl) return window.cpuArena(canvas,map,mesh,Mesh,name,data,sun,climate);
 const buffers=[],cache=new Map();
 function program(vs,fs){
   const p=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
     const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
     gl.attachShader(p,s);gl.deleteShader(s);
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   const u={};for(const k of ['angles','view','offset','eye','rot','mist','sunMap','skyTint','actorShade','fogRange'])u[k]=gl.getUniformLocation(p,k);
   const a={};for(const k of ['pos','col','norm','tex','p'])a[k]=gl.getAttribLocation(p,k);
   return {p,u,a};
 }
 const main=program(vert,frag),sky=program(skyV,skyF);
 function upload(arr){
   const buffer=gl.createBuffer();buffers.push(buffer);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return {buffer,count:arr.length/10};
 }
 const bg=upload([-1,-1,3,-1,-1,3]),level=upload(mesh.buf);mesh.buf=null;
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const lightMap=gl.createTexture();
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,lightMap);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,512,512,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,sun);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.activeTexture(gl.TEXTURE0);gl.useProgram(main.p);
 gl.uniform1i(main.u.sunMap,1);gl.uniform3fv(main.u.actorShade,climate.shade);
 gl.uniform1f(main.u.fogRange,climate.range);
 function draw(m,x=0,y=0,z=0,r=0){
   gl.uniform3f(main.u.offset,x,y,z);gl.uniform2f(main.u.rot,cos(r),sin(r));
   gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);
   const {pos,col,norm,tex}=main.a;
   gl.vertexAttribPointer(pos,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(col,3,gl.FLOAT,false,40,12);
   gl.vertexAttribPointer(norm,3,gl.FLOAT,false,40,24);gl.vertexAttribPointer(tex,1,gl.FLOAT,false,40,36);
   gl.drawArrays(gl.TRIANGLES,0,m.count);
 }
 const objects=Mesh.movingObjects(cache,m=>upload(m.buf),draw);
 function render(camera,actors,bomb=null){
   const {x,y,z,yaw,pitch,fov}=camera;
   gl.viewport(0,0,canvas.width,canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
   const fy=1/Math.tan(fov*.5);
   function use({p,u}){
     gl.useProgram(p); gl.uniform4f(u.angles,cos(yaw),sin(yaw),cos(pitch),sin(pitch));
     gl.uniform4f(u.view,fy*canvas.height/canvas.width,fy,0,0);gl.uniform3fv(u.mist,climate.mist);
     gl.uniform3fv(u.skyTint,climate.sky);
   }
   use(sky);gl.disable(gl.DEPTH_TEST);
   gl.bindBuffer(gl.ARRAY_BUFFER,bg.buffer);
   gl.enableVertexAttribArray(sky.a.p);gl.vertexAttribPointer(sky.a.p,2,gl.FLOAT,false,0,0);
   gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(sky.a.p);
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);use(main);
   gl.uniform3f(main.u.eye,x,y,z);
   for(const a of Object.values(main.a))if(a>=0)gl.enableVertexAttribArray(a);
   draw(level);
   objects(camera,actors,bomb,canvas.width/canvas.height);
   for(const a of Object.values(main.a))if(a>=0)gl.disableVertexAttribArray(a);
 }
 function dispose(){
   buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteTexture(tex);gl.deleteTexture(lightMap);
   gl.deleteProgram(main.p);gl.deleteProgram(sky.p);
 }
 return {map,render,dispose};
};
})();

