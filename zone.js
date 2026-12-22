// Pripyat static art. Render instances share one offline Blender asset pack.
(() => {
 'use strict';
 const {cos,sin,PI}=Math;
 const decoded=new Map();
 function unpack(name){
   if(decoded.has(name))return decoded.get(name);
   const stream=Uint8Array.from(atob(ZoneKit[1][name]),c=>c.charCodeAt(0));
   const d=new DataView(stream.buffer);
   let i=0;
   const int=()=>{i+=2;return d.getInt16(i-2,true)};
   const n=int(),f=int(),verts=[],faces=[];
   for(let j=0;j<n;j++)verts.push([int()*.001,int()*.001,int()*.001]);
   for(let j=0;j<f;j++)faces.push([int(),int(),int(),int(),...ZoneKit[0][stream[i++]]]);
   decoded.set(name,{verts,faces});return decoded.get(name);
 }
 function place(m,kind,x,y,z,yaw=0,scale=1){
   if(kind==='tree'){
     if(!m.foliage)return false;
     const h=8*scale,lean=sin(yaw*21);
     const v=Math.floor(Math.abs(lean)*2.8);
     // Three crown planes at different angles, with a solid tapered core.
     for(let i=0;i<3;i++) {
       const a=yaw+i*PI/3;
       canopy(m,x,y,z,h*(v===1?.59:.79),h*(1+i*.019),a,v,.83+i*.087);
     }
     m.box(x,y+.135*h,z,h*.022,.27*h,h*.022,v===1?'#b4a997':'#544538',yaw,0,0,0);
     return true;
   }
   if(!window.ZoneKit)return false;
   const ca=cos(yaw)*scale,sa=sin(yaw)*scale;
   function stamp(name,ox=0,oy=0,roll=0,gold=null){
     const c=cos(roll),s=sin(roll);
     const {verts,faces}=unpack(name),p=verts.map(([a,b,d])=>{
       const u=a*c-b*s+ox;
       return [x+ca*u+sa*d,y+(a*s+b*c+oy)*scale,z+ca*d-sa*u];
     });
     for(const [a,b,c,d,col,tex] of faces){
       const color=gold&&col==='#e6ac3c'?gold:col;
       m.quad(p[a],p[b],p[c],p[d],color,tex);
     }
   }
   if(kind==='bus'){
     stamp('Last_service',0,0,0,z>10?'#648785':z<-40?'#bd6335':null);
     m.box(x,y+.019,z,2.7,.01,8.2,'#262526',yaw);
   }else if(kind==='wheel'){
     stamp('Footings');
     for(let i=0;i<24;i++){
       const a=i*PI/12;
       stamp('Truss_15deg',0,18.6,-a);
       stamp('Gondola',15.68*sin(a),18.6+15.68*cos(a),0,i%5===1?'#d58118':null);
     }
   }else return false;
   return true;
 }
 function canopy(m,x,y,z,w,h,ang,tile,light){
   const u=cos(ang)*w*.5,v=sin(ang)*w*.5;
   const l=(tile%2)*.5,t=(tile>>1)*.5;
   const put=(r,k)=>m.buf.push(x+u*r,y+h*k,z+v*r,light,light,light,l+(r>0?.498:.002),t+(k?.002:.498),0,14);
   put(-1,0);put(1,0);put(1,1);put(-1,0);put(1,1);put(-1,1);
 }
 function generator(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
 // Four transparent botanical textures generated only on entering the level.
 function flora(){
   const img=document.createElement('canvas');img.width=img.height=1024;
   const a=img.getContext('2d',{willReadFrequently:true}),r=generator(1986);
   function stroke(x,y,X,Y,w,color){
     a.lineWidth=w;a.strokeStyle=color;a.beginPath();a.moveTo(x,y);a.lineTo(X,Y);a.stroke();
   }
   const palettes=[['#2d3727','#50552c','#696c39','#899043','#a6ab52','#d0b960'],
    ['#414329','#7a5627','#9c732f','#c88e2b','#e2b13a','#ffd05a'],
    ['#28342a','#3e4d32','#5d6636','#778344','#a79c4f','#b4b766']];
   for(let tile=0;tile<4;tile++){
     a.save();a.translate((tile%2)*512,(tile>>1)*512);a.beginPath();a.rect(2,2,508,510);a.clip();
     if(tile===3){
       for(let i=0;i<485;i++){
         const x=88+r()*336,y=506+r()*13,s=(r()-.5)*162,h=34+r()**2*402*(1-.0049*Math.abs(x-256));
         const g=a.createLinearGradient(0,y,0,y-h);
         g.addColorStop(0,'#2d2c1d');g.addColorStop(.52,r()<.7?'#767436':'#94864c');g.addColorStop(1,r()<.6?'#debc6e':'#b0a756');
         a.fillStyle=g;a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(x+s*.18,y-.66*h,x+s,y-h);a.quadraticCurveTo(x+5+s*.18,y-.65*h,x+4,y);a.fill();
         if(i%11===0)stroke(x+s,y-h,x+s*1.18,y-h-25,3,'#c8af70');
       }
       a.restore();continue;
     }
     const pal=palettes[tile],birch=tile===1,leaves=[];
     const bark=birch?'#b5ad97':'#544532';
     function spray(x,y,s){
       const n=55+Math.floor(43*r()),t=s*(.76+.55*r());
       for(let j=0;j<n;j++){
         const rad=Math.sqrt(r()),b=r()*PI*2,dx=rad*cos(b)*s,dy=rad*sin(b)*t;
         const k=Math.max(0,Math.min(5,Math.round(1.48+(.5-r())*2.9-dy/t*1.67+(280-y)*.005)));
         leaves.push([x+dx,y+dy,2.3+r()*5.4,k]);
       }
     }
     function fork(x,y,rad,len,w,level){
       const X=x+sin(rad)*len,Y=y-cos(rad)*len;
       stroke(x,y,X,Y,w,w>4?bark:'#493f2c');
       if(level===0){spray(X,Y,11+r()*12);return}
       for(const side of [-1,1]){
         fork(X,Y,rad*.81+side*(.29+r()*.73),len*(.56+.31*r()),w*.63,level-1);
       }
       if(level===1&&r()<.65)spray(X,Y,15+r()*8);
     }
     let x=256,y=514;
     for(let i=0;i<14;i++){
       const w=17-i*.98,X=x+(r()-.52)*10,Y=y-33;
       stroke(x,y,X,Y,w+2,'#3a352c');stroke(x-2,y,X-2,Y,w*.74,bark);
       if(birch)for(let k=0;k<4;k++)stroke(x-w*.4,y-k*8,x-w*.4+w*r()*.86,y-k*8-2,2.7,'#483f33');
       if(i>=4&&i<13)for(let j=0;j<3;j++){
         const sign=(i+j)%2?1:-1;
         fork(X,Y,sign*(.68+r()*.65),(.64+r()*.48)*(67-3.8*(i-5)),w*.41,4);
       }
       x=X;y=Y;
     }
     spray(x,y,27);
     for(const [x,y,size,k] of leaves){
       a.fillStyle=pal[k];a.beginPath();
       a.moveTo(x-size*.6,y);a.lineTo(x-size*.12,y-size*.56);a.lineTo(x+size*.87,y+size*.3);a.lineTo(x+size*.38,y+size*.64);a.fill();
     }
     a.restore();
   }
   return a.getImageData(0,0,1024,1024);
 }
 function verge(m,map){
   if(!m.foliage)return;
   const r=generator(4441);
   // Broken clumps along fences, planters and the foundations only.
   for(const {x,z,w,d,h} of map.walls){
     if(h<.5||Math.abs(x)>46||Math.abs(z)>90)continue;
     for(let k=0;k<(w+d)*.57;k++){
       const side=k%4,dx=side===0?-1:side===1?1:r()*2-1,dz=side===2?-1:side===3?1:r()*2-1;
       const X=x+dx*(w*.5+.19),Z=z+dz*(d*.5+.19),size=.21+r()**2*.67,theta=r()*3.14;
       for(let j=0;j<2;j++)canopy(m,X,-.055,Z,size*1.66,size,theta+j*1.57,3,.67+r()*.43);
       if(k%2===0)for(let j=0;j<5;j++){
         const rx=X+(r()-.5)*1.6,rz=Z+(r()-.5)*1.6,h=.01+r()*.052;
         m.box(rx,h*.5+.01,rz,h*(2+r()),h,h*1.3,['#574b39','#827760','#afa68a','#544a40'][j%4],r()*3,0,.24,1);
       }
     }
   }
 }
 // The roof-height map also supplies a coarse reflected skyline for wet ground.
 function skyline(walls){
   const data=new Uint8Array(256*256);
   const pixel=v=>Math.min(255,Math.max(0,Math.floor(v*256/208+128)));
   for(const {x,z,w,d,h} of walls){
     const x0=pixel(x-w/2),z0=pixel(z-d/2),x1=pixel(x+w/2),z1=pixel(z+d/2);
     for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
       const k=j*256+i;data[k]=Math.max(data[k],Math.min(255,Math.round(h*9)));
     }
   }
   return data;
 }
 window.ZoneArt={place,flora,verge,skyline};
})();
