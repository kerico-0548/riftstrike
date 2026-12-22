// Software path for embedded browsers without WebGL. Rasterize the same meshes
// into a reciprocal-depth buffer, then shade only the frontmost pixels.
(() => {
  const {min,max,ceil,cos,sin}=Math, near=.060001;
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const rgba=(r,g,b,a=255)=>(min(255,r)|0)|(min(255,g)<<8)|(min(255,b)<<16)|(a<<24);
  function shade(src,i,cr,sr) {
    const x=src[i+3],y=src[i+4],z=src[i+5],t=src[i+6];
    if(t===5)return rgba(src[i]*255,src[i+1]*255,src[i+2]*255);
    const d=max(0,(y-.6*(x*cr-z*sr)-.4*(x*sr+z*cr))*.811107);
    return rgba(src[i]*255*(.665+.61*d+.052*y),src[i+1]*255*(.739+.47*d+.052*y),
      src[i+2]*255*(.848+.30*d+.052*y), t);
  }
  function compile(mesh,dynamic=false) {
    const src=mesh.buf, n=src.length/60, pos=[], ids=new Map(),projected=[];
    const faces=new Uint32Array(5*n), materials=dynamic?new Float32Array(7*n):null;
    function point(i) {
      const shade=src[i+9]===7;
      const key=(shade?'s':'')+src[i]+','+src[i+1]+','+src[i+2];
      let j=ids.get(key);
      if(j===undefined){j=pos.length/3; ids.set(key,j);pos.push(src[i],src[i+1],src[i+2]);projected.push(+shade);}
      return j;
    }
    // Mesh.quad stores the triangle pair ABC and ACD consecutively.
    for(let i=0,k=0,j=0;i<src.length;i+=60,k+=5,j+=7) {
      faces[k]=point(i);faces[k+1]=point(i+10);faces[k+2]=point(i+20);faces[k+3]=point(i+50);
      if(dynamic) for(let d=0;d<7;d++) materials[j+d]=src[i+3+d];
      else faces[k+4]=shade(src,i+3,1,0);
    }
    mesh.buf=null;
    return {p:new Float32Array(pos),faces,materials,projected:new Uint8Array(projected)};
  }
  window.cpuArena=(canvas,map,mesh,Mesh,name,atlas,sunlight,climate,span=128)=>{
    const ctx=canvas.getContext('2d',{alpha:false}), actorsCache=new Map();
    const [fogR,fogG,fogB]=climate.mist.map(v=>255*v);
    const [skyR,skyG,skyB]=climate.sky.map(v=>255*v);
    const [cloudCover,damp,sunPower]=climate.weather||[0,0,1];
    const shadowGain=.48+.52*sunPower;
    const shadowColor=rgba(...climate.shade.map(v=>255*v));
    const noise=new Float32Array(65536),ribs=new Float32Array(256);
    for(let i=0;i<noise.length;i++)noise[i]=atlas[i*4]/255-.5;
    for(let i=0;i<256;i++)ribs[i]=.10*sin(i*Math.PI/128)-.12*smooth((sin(i*Math.PI/128+1.9)-.7)/.24);
    let level=compile(mesh), w=0,h=0,img,colors,depth;
    let size=max(level.p.length/3,4096)+4;
    let px,py,inv,tx,ty,tz,mask;
    function allocate() {
      px=new Float64Array(size);py=new Float64Array(size);inv=new Float64Array(size);
      tx=new Float64Array(size);ty=new Float64Array(size);tz=new Float64Array(size);
      mask=new Uint8Array(size);
    }
    allocate();
    let scale,cx,cy,cp,sp,ca,sa,eye;
    // Edge intersections on integer scanlines. The pixel-centre offset is
    // already included in the projection. Reciprocal depth is screen-linear.
    function triangle(a,b,c,col) {
      if(py[a]>py[b]){const k=a;a=b;b=k}
      if(py[b]>py[c]){const k=b;b=c;c=k}
      if(py[a]>py[b]){const k=a;a=b;b=k}
      const ya=py[a],yb=py[b],yc=py[c],start=max(0,ceil(ya)),end=min(h,ceil(yc));
      if(start>=end)return;
      const xa=px[a],xb=px[b],xc=px[c],za=inv[a];
      const long=(xc-xa)/(yc-ya),dz=(inv[c]-za)/(yc-ya);
      const span=xb-xa-(yb-ya)*long;
      if(Math.abs(span)<1e-8)return;
      const dx=(inv[b]-za-(yb-ya)*dz)/span;
      const upper=yb>ya?(xb-xa)/(yb-ya):0,lower=yc>yb?(xc-xb)/(yc-yb):0;
      for(let y=start;y<end;y++) {
        const x=xa+(y-ya)*long,other=y<yb?xa+(y-ya)*upper:xb+(y-yb)*lower;
        const left=max(0,ceil(min(x,other))), right=min(w,ceil(max(x,other)));
        let z=za+(y-ya)*dz+(left-x)*dx;
        for(let i=y*w+left,stop=y*w+right;i<stop;i++,z+=dx){
          if(z>=depth[i]){depth[i]=z;colors[i]=col;}
        }
      }
    }
    function intersection(a,b,out) {
      const f=(near-tz[a])/(tz[b]-tz[a]);
      px[out]=cx+(tx[a]+(tx[b]-tx[a])*f)*(scale/near);
      py[out]=cy-(ty[a]+(ty[b]-ty[a])*f)*(scale/near);
      inv[out]=1/near;
    }
    function clipped(a,b,c,col){
      // Rotate the vertex order so that A is the only vertex on its side.
      const i=tz[a]<near,j=tz[b]<near,k=tz[c]<near;
      if(i===j && j===k){ if(!i)triangle(a,b,c,col); return; }
      if(i===j){const t=c;c=b;b=a;a=t;}
      else if(i===k){const t=b;b=c;c=a;a=t;}
      const u=size-2,v=size-1;
      intersection(a,b,u);intersection(a,c,v);
      if(tz[a]>=near) triangle(a,u,v,col);
      else {triangle(u,b,c,col);triangle(u,c,v,col);}
    }
    function draw(model,x=0,y=0,z=0,rot=0,pitch=0){
      const ps=sin(pitch),pc=cos(pitch);
      const {p,faces,materials,projected}=model;
      if(p.length/3+2>size){size=p.length/3+4;allocate();}
      const cr=cos(rot),sr=sin(rot),u=ca*cr+sa*sr,v=sa*cr-ca*sr;
      const ox=(x-eye.x)*ca+(z-eye.z)*sa,oy=y-eye.y,oz=(x-eye.x)*sa-(z-eye.z)*ca;
      for(let i=0,k=0;i<p.length;i+=3,k++) {
        const X=p[i];
        let Z=p[i+2],Y=p[i+1]+oy;
        if(pitch!==0){
          Y=(p[i+1]-1.35)*pc-Z*ps+1.35+oy;
          Z=(p[i+1]-1.35)*ps+Z*pc;
        }
        let f=X*v-Z*u+oz,side=X*u+Z*v+ox;
        if(projected[k]){
          const height=p[i+1]+y;
          side+=height*(ca*.6+sa*.4);f+=height*(sa*.6-ca*.4);Y=.021-eye.y;
        }
        const a=tx[k]=side,b=ty[k]=Y*cp-f*sp,d=tz[k]=f*cp+Y*sp;
        if(d<near){mask[k]=16;continue;}
        const q=inv[k]=1/d;
        const l=px[k]=cx+a*scale*q,t=py[k]=cy-b*scale*q;
        mask[k]=(l<0?1:l>=w?2:0)|(t<0?4:t>=h?8:0);
      }
      for(let i=0,j=0;i<faces.length;i+=5,j+=7) {
        const a=faces[i],b=faces[i+1],c=faces[i+2],d=faces[i+3];
        if(mask[a]&mask[b]&mask[c]&mask[d])continue;
        const col=materials?(materials[j+6]===7?shadowColor:shade(materials,j,cr,sr)):faces[i+4];
        if((mask[a]|mask[b]|mask[c]|mask[d])&16){
          clipped(a,b,c,col);clipped(a,c,d,col);
        }else{
          triangle(a,b,c,col);triangle(a,c,d,col);
        }
      }
    }
    // Bilinear sampling for the slower-varying cloud and contact layers.
    function sample(u,v,ch){
      const x=Math.floor(u), y=Math.floor(v), a=u-x, b=v-y;
      const l=(x&255)*4+ch,r=((x+1)&255)*4+ch,t=(y&255)*1024,d=((y+1)&255)*1024;
      return ((atlas[t+l]*(1-a)+atlas[t+r]*a)*(1-b)+(atlas[d+l]*(1-a)+atlas[d+r]*a)*b)/255;
    }
    function blocker(u,v){
      const x=u|0,y=v|0,a=u-x,b=v-y,k=x+y*512;
      return ((sunlight[k]*(1-a)+sunlight[k+1]*a)*(1-b)+
              (sunlight[k+512]*(1-a)+sunlight[k+513]*a)*b)/6;
    }
    function finish(){
      const zx=ca/scale,zz=sa/scale;
      for(let y=0,index=0;y<h;y++) {
        const up=(cy-y)/scale, fy=up*cp+sp, f=cp-up*sp;
        const fx=sa*f-cx*zx,fz=-ca*f-cx*zz;
        for(let x=0;x<w;x++,index++) {
          const q=depth[index];
          if(q===0){
            const u=fx+x*zx,v=fz+x*zz,l=1/Math.sqrt(u*u+v*v+fy*fy);
            const h=fy*l,k=47.36*l/max(.11,h+.14);
            const cloud=.84*smooth((sample(u*k-.5,v*k-.5,2)+cloudCover-.487)*4.5)*smooth(h/.27);
            const haze=smooth(h/.77);
            const s=max(0,(-.64*u+.72*fy-.54*v)*l*.90566),s2=s*s,s4=s2*s2,s8=s4*s4;
            const sun=sunPower*(86*s8*s+132*smooth((s-.988)/.012)+255*smooth((s-.9992)/.0004));
            colors[index]=rgba((fogR+(skyR-fogR)*haze)*(1-cloud)+255*cloud+sun,
              (fogG+(skyG-fogG)*haze)*(1-cloud)+251*cloud+.78*sun,
              (fogB+(skyB-fogB)*haze)*(1-cloud)+241*cloud+.53*sun);
            continue;
          }
          const col=colors[index], t=col>>>24;
          if(t===255 && q>=1/3)continue;
          const d=1/q, mist=.82*smooth((d-3)/(climate.range-3));
          let light=1,shadow=0,r=col&255,g=(col>>8)&255,b=(col>>16)&255;
          if(t!==255){
            // Reconstruct world coordinates for the surface selected by depth.
            const X=eye.x+(fx+x*zx)*d,Z=eye.z+(fz+x*zz)*d,Y=eye.y+fy*d;
            const sx=X+Y*.6,sz=Z+Y*.4;
            if(Math.abs(sx)<span*.49&&Math.abs(sz)<span*.49)
              shadow=smooth((blocker(sx*512/span+255.5,sz*512/span+255.5)-Y-.28)/.57);
            if(Y<1.65 && Math.abs(X)<span*.49 && Math.abs(Z)<span*.49)
              shadow=min(1.38,shadow+2*sample(X*256/span+127.5,Z*256/span+127.5,1)*(1-smooth((Y-.02)/1.63)));
            if(t===6){
              const a=(X+Z)/1.4,j=Y/2.7,l=Math.floor(a),row=Math.floor(j),u=a-l,v=j-row;
              if(min(u,1-u)<.024||min(v,1-v)<.022)light=.44;
              else{
                const refl=(Y-eye.y)/d,fr=smooth((refl+.4)/1.25),w=.37+.16*refl;
                light=.93+noise[(l&255)+((row&255)<<8)]*.38+v*.13;
                r=r*(1-w)+(fogR+(skyR-fogR)*fr)*w;
                g=g*(1-w)+(fogG+(skyG-fogG)*fr)*w;
                b=b*(1-w)+(fogB+(skyB-fogB)*fr)*w;
              }
            }else if(t>0 && t<=10 && d<40){
              const floor=Math.abs(Y)<.06,u=floor?X:X+Z,v=floor?Z:Y;
              const fade=min(1,1.18-d*.029);
              const n=noise[((u*65)&255)+(((v*65)&255)<<8)]*fade;
              const m=noise[((u*9)&255)+(((v*9)&255)<<8)];
              const k=(((u*19)&255)+(((v*19)&255)<<8))*4;
              const wear=atlas[k+2]/255-.5,chip=(1-atlas[k+3]/255)*fade;
              if(t===2)light+=ribs[(u*855.62)&255]*fade+n*.056+m*.11+wear*.13-chip*.17;
              else if(t===3){
                light+=n*.19+m*.09+wear*.28-chip*.36;
                if(damp>0 && wear>.06){
                  const f=smooth((wear-.06)/.13)*damp;
                  light-=f*.5;r+=fogR*f*.34;g+=fogG*f*.34;b+=fogB*f*.34;
                }
              }else if(t===8){
                const row=Math.floor(v*5.4),a=u*2.17+(row&1)*.5;
                const line=Math.abs(a-Math.round(a))<.035||Math.abs(v*5.4-Math.round(v*5.4))<.052;
                light+=n*.09+wear*.14-chip*.18;
                if(line){
                  const f=.62*fade;r+=(142-r)*f;g+=(136-g)*f;b+=(119-b)*f;
                }
              }else if(t===9){
                const f=.72*smooth((wear+m*.34-.03)/.21);
                r+=(112-r)*f;g+=(51-g)*f;b+=(23-b)*f;light+=chip*.24+n*.17;
              }else if(t===10)light+=wear*.41+n*.32+m*.19;
              else {
                const s=t===1?3:1.5;
                const seam=Math.abs(u-Math.round(u/s)*s)<.013||Math.abs(v-Math.round(v/s)*s)<.013;
                light+=n*(t===1 ? .088 : .061)+m*.074+wear*.18-chip*.26-(seam ? .12*fade : 0);
              }
            }
          }
          shadow*=shadowGain;
          light*=1-mist;
          colors[index]=rgba(r*light*(1-.345*shadow)+fogR*mist,g*light*(1-.287*shadow)+fogG*mist,
            b*light*(1-.201*shadow)+fogB*mist);
        }
      }
      ctx.putImageData(img,0,0);
    }
    const objects=Mesh.movingObjects(actorsCache,m=>compile(m,true),draw);
    function render(camera,actors,bomb=null){
      if(!canvas.width||!canvas.height||!level)return;
      if(w!==canvas.width||h!==canvas.height){
        w=canvas.width;h=canvas.height;
        img=ctx.createImageData(w,h);colors=new Uint32Array(img.data.buffer);
        depth=new Float32Array(w*h);cx=(w-1)*.5;cy=(h-1)*.5;
      }
      eye=camera;cp=cos(eye.pitch);sp=sin(eye.pitch);ca=cos(eye.yaw);sa=sin(eye.yaw);
      scale=h*.5/Math.tan(eye.fov*.5);
      depth.fill(0);draw(level);
      objects(camera,actors,bomb,w/h);
      finish();
    }
    function dispose(){
      actorsCache.clear();level=img=colors=depth=px=py=inv=tx=ty=tz=mask=null;
    }
    return {map,render,dispose,cpu:true};
  };
})();
