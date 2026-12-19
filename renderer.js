// World units are metres. Static geometry is uploaded once per map.
(() => {
const {sin,cos,hypot}=Math;
const parse=c=>parseInt(c.slice(1),16);
class Mesh {
 constructor(){this.buf=[];}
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
const vert=`
precision highp float;
attribute vec3 pos,col,norm;
attribute float tex;
uniform vec3 eye,offset;
uniform vec4 angles,view;
uniform vec2 rot;
varying vec3 color,loc;
varying float distanceToEye,mode;
vec3 turn(vec3 v){return vec3(v.x*rot.x-v.z*rot.y,v.y,v.z*rot.x+v.x*rot.y);}
void main(){
 vec3 world=turn(pos)+offset;
 vec3 q=world-eye;
 vec3 n=turn(norm);
 float f=q.x*angles.y-q.z*angles.x;
 float z=f*angles.z+q.y*angles.w;
 gl_Position=vec4((q.x*angles.x+q.z*angles.y)*view.x,(q.y*angles.z-f*angles.w)*view.y,z*1.0008-.12005,z);
 vec3 light=vec3(.69,.75,.84)+max(0.,dot(n,normalize(vec3(-.6,1.,-.4))))*vec3(.52,.425,.30);
 color=col*(tex>4.5?vec3(1.):light+0.07*n.y);
 loc=world; distanceToEye=z; mode=tex;
}`;
const frag=`
precision highp float;
varying vec3 color,loc;
varying float distanceToEye,mode;
uniform sampler2D noiseMap;
uniform vec3 mist;
float seam(float x){return smoothstep(.49,.5,abs(fract(x)-.5));}
void main(){
 vec3 c=color;
 if(mode>.5&&mode<4.5){
 vec2 uv=vec2(loc.x+loc.z,loc.y);
 if(abs(loc.y)<.06)uv=loc.xz;
 float v=texture2D(noiseMap,uv*.28).r-.5;
 float m=texture2D(noiseMap,uv*.043).r-.5;
 float fade=clamp(1.18-distanceToEye*.029,0.,1.);
 if(mode<1.5)c*=1.+v*.16+m*.125-.114*max(seam(uv.x/3.),seam(uv.y/3.))*fade;
 else if(mode<2.5)c*=1.+.043*v+(.086*sin(uv.x*21.)-.09*smoothstep(.70,.94,sin(uv.x*21.+1.9)))*fade+m*.12;
 else if(mode<3.5)c*=1.+v*.33+m*.125;
 else c*=1.+v*.067+m*.095-.062*max(seam(uv.x/1.5),seam(uv.y/1.5))*fade;
 }
 float haze=smoothstep(5.,112.,distanceToEye)*.83;
 gl_FragColor=vec4(mix(c,mist,haze),1.);
}`;
const skyV=`attribute vec2 p; varying vec2 uv;void main(){uv=p;gl_Position=vec4(p,.99999,1.);}`;
const skyF=`
precision highp float;varying vec2 uv;
uniform vec4 angles,view;uniform sampler2D noiseMap;uniform vec3 mist;
void main(){
 float fy=uv.y/view.y, fx=uv.x/view.x;
 float z=angles.z-fy*angles.w;
 vec3 dir=normalize(vec3(fx*angles.x+z*angles.y,fy*angles.z+angles.w,fx*angles.y-z*angles.x));
 vec3 c=mix(mist,vec3(.126,.478,.781),smoothstep(.0,.68,dir.y));
 vec2 q=dir.xz/max(.06,dir.y+.08);
 float a=texture2D(noiseMap,q*.009).r*.68+texture2D(noiseMap,q*.022).r*.25+texture2D(noiseMap,q*.084).r*.07;
 c=mix(c,vec3(1.,.992,.958),smoothstep(.54,.79,a)*smoothstep(.0,.27,dir.y)*.87);
 float s=max(0.,dot(dir,normalize(vec3(-.64,.72,-.54))));
 gl_FragColor=vec4(c+vec3(1.,.78,.53)*(.34*pow(s,9.)+.52*pow(s,240.)+smoothstep(.9992,.9996,s)),1.);
}`;
window.createArena=(canvas,name)=>{
 const mesh=new Mesh(),map=(name==='port'?buildPort:buildCanyon)(mesh);
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!gl) return window.cpuArena(canvas,map,mesh,Mesh,name);
 const buffers=[],cache=new Map();
 function program(vs,fs){
   const p=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
     const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
     gl.attachShader(p,s);gl.deleteShader(s);
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   const u={};for(const k of ['angles','view','offset','eye','rot','mist'])u[k]=gl.getUniformLocation(p,k);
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
 const data=new Uint8Array(256*256);for(let i=0;i<data.length;i++)data[i]=Math.random()*256;
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,data);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 function draw(m,x=0,y=0,z=0,r=0){
   gl.uniform3f(main.u.offset,x,y,z);gl.uniform2f(main.u.rot,cos(r),sin(r));
   gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);
   const {pos,col,norm,tex}=main.a;
   gl.vertexAttribPointer(pos,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(col,3,gl.FLOAT,false,40,12);
   gl.vertexAttribPointer(norm,3,gl.FLOAT,false,40,24);gl.vertexAttribPointer(tex,1,gl.FLOAT,false,40,36);
   gl.drawArrays(gl.TRIANGLES,0,m.count);
 }
 const fog=name==='port'?[.86,.896,.947]:[.969,.884,.78];
 function render(camera,actors){
   const {x,y,z,yaw,pitch,fov}=camera;
   gl.viewport(0,0,canvas.width,canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
   const fy=1/Math.tan(fov*.5);
   function use({p,u}){
     gl.useProgram(p); gl.uniform4f(u.angles,cos(yaw),sin(yaw),cos(pitch),sin(pitch));
     gl.uniform4f(u.view,fy*canvas.height/canvas.width,fy,0,0);gl.uniform3fv(u.mist,fog);
   }
   use(sky);gl.disable(gl.DEPTH_TEST);
   gl.bindBuffer(gl.ARRAY_BUFFER,bg.buffer);
   gl.enableVertexAttribArray(sky.a.p);gl.vertexAttribPointer(sky.a.p,2,gl.FLOAT,false,0,0);
   gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(sky.a.p);
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);use(main);
   gl.uniform3f(main.u.eye,x,y,z);
   for(const a of Object.values(main.a))if(a>=0)gl.enableVertexAttribArray(a);
   draw(level);
   for(const b of actors){
      if((b.x-x)*sin(yaw)-(b.z-z)*cos(yaw)<-2)continue;
      const k=Math.round(b.stride*3),fire=b.flash>0;
      const key=[b.team,b.slot,k,fire].join('/');
      if(!cache.has(key)){
         const actor=new Mesh();soldier(actor,b.team,k/3,fire,b.slot);
         cache.set(key,upload(actor.buf));
      }
      draw(cache.get(key),b.x,b.y||0,b.z,b.yaw);
   }
   for(const a of Object.values(main.a))if(a>=0)gl.disableVertexAttribArray(a);
 }
 function dispose(){
   buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteTexture(tex);gl.deleteProgram(main.p);gl.deleteProgram(sky.p);
 }
 return {map,render,dispose};
};
})();

