// RIFTSTRIKE | procedural finish sheets, side plates & first-person weapon rig.
(() => {
  'use strict';
  const BLACK = '#10141b', GUN = '#303947', EDGE = '#657386', SHADOW = '#060b11';
  const fallback = {base:'#263244',accent:'#ff6727',trim:'#ccd4df',pattern:0};
  function tone(c,k) {
    let rgb = parseInt(c.slice(1),16);
    const channel = s => Math.max(0,Math.min(255, ((rgb>>s)&255) + k | 0));
    return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
  }
  const rep = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');

  // Motifs are shared between the flat art and projected 3D surfaces.
  function finish(s, paint) {
    const {base:b,accent:a,trim:t} = s;
    switch(s.pattern%8) {
      case 1:
        paint(a, [-8,40, 24,0, 64,0, 32,40]); paint(t,[0,40, 32,0, 38,0, 6,40]);
        paint(b,[18,40,38,10,42,10,24,40]); break;
      case 2:
        paint(a, [0,0, 21,0, 37,12, 14,23, 0,17]); paint(t,[21,0, 56,0,37,12]);
        paint(a,[37,12,70,26,47,45,21,34]); paint(t,[8,40,19,21,37,40]);
        paint(b,[56,0,69,26,30,18]); break;
      case 3:
        for (let i=0;i<5;i++) {
          let y=i*10-6;
          paint(i%2?t:a,[0,y,16,y-5,46,y+6,64,y,64,y+5,46,y+11,16,y,0,y+5]);
        } break;
      case 4:
        for(let i=0;i<15;i++) {
          const x=i*31%61, y=i*i*11%40;
          paint(i%3?a:t,[x,y,x+12,y,x+12,y+5,x+7,y+5,x+7,y+11,x-4,y+11,x-4,y+4,x,y+4]);
        } break;
      case 5:
        paint(a,[0,0, 17,0, 30,16, 50,16, 64,36, 64,40,50,40,38,25, 16,25]);
        paint(t,[23,0,32,0,40,8,64,8,64,12,36,12]); paint(t,[0,24,12,40,1,40]); break;
      case 6:
        paint(a,[0,0,64,0,64,40,0,40]);
        for(let i=-1;i<4;i++) {
          const x=i*22; paint(i%2?t:b,[x,0,x+19,0,x-3,33,x+1,13,x-8,20]);
          paint(b,[x,40,x+6,21,x+13,40]);
        } break;
      case 7:
        paint(a, [0,20,16,0,48,0,64,20,48,40,16,40]);
        paint(b,[4,20,18,3,46,3,60,20,46,37,18,37]);
        paint(t,[14,20,32,7,50,20,32,33]); paint(a,[20,20,32,12,44,20,32,28]); break;
      default:
        paint(a,[0,40,22,0,39,0,23,24,60,13,31,40]);
        paint(t,[39,27,64,13,60,20,31,40]);
    }
  }
  let serial = 0;
  function icon(type,s=fallback) {
    const {base:b,accent:a,trim:t}=s;
    const id='rf'+(++serial), plate='url(#'+id+'p)',metal='url(#'+id+'m)', bevel='url(#'+id+'v)';
    const path=(d,c=BLACK,other='')=>'<path d="'+d+'" fill="'+c+'" '+other+'/>';
    const rect=(x,y,w,h,c=BLACK,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
    const dot=(x,y,r,c=GUN)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
    const screw=(x,y,r=2.4)=>dot(x,y,r,SHADOW)+dot(x+.4,y-.5,r*.68,EDGE)+rect(x-r*.44,y-.9,r*.9,.9,BLACK);
    const platePart=d=>path(d,plate)+path(d,bevel);
    const rail=(x,y,n)=>rect(x,y+3,n*6,4,GUN)+rep(n,i=>rect(x+i*6,y,4.5,4,metal));
    let paint='', body='', trans='rotate(5 210 90)';
    finish(s,(c,points)=>paint+=path('M'+points.join(' ')+'Z',c));
    const defs='<defs><pattern id="'+id+'p" patternUnits="userSpaceOnUse" width="64" height="40">'+
      rect(0,0,64,40,b)+paint+'</pattern><linearGradient id="'+id+'v" x2="0" y2="1">'+
      '<stop stop-color="#fff" stop-opacity=".52"/><stop offset=".18" stop-color="#fff" stop-opacity="0"/>'+
      '<stop offset=".58" stop-color="#020614" stop-opacity=".04"/><stop offset="1" stop-color="#020614" stop-opacity=".66"/></linearGradient>'+
      '<linearGradient id="'+id+'m" x2="0" y2="1"><stop stop-color="#9caab5"/><stop offset=".26" stop-color="#43505d"/>'+
      '<stop offset=".52" stop-color="#252e39"/><stop offset="1" stop-color="#0d131b"/></linearGradient></defs>';

    if(type==='gloves') {
      const glove=
        rep(4,i=>{
          let x=9+22*i,y=[18,8,11,26][i];
          return rect(x,y,21,70,BLACK,10)+rect(x+1,y+1,18,58,plate,8)+rect(x+1,y+1,18,58,bevel,8)+
            rect(x+2,y+3,16,16,GUN,6)+rect(x+2,y+23,16,5,BLACK,2)+rect(x+2,y+35,16,4,BLACK,2);
        })+
        path('M7 56L97 60L98 94L115 69Q120 62 130 67Q137 72 130 84L87 139L87 162H18L10 123Z')+
        platePart('M10 58L93 60L95 99L112 78L125 87L84 138L29 149L13 116Z')+
        path('M19 93L39 84L81 93L78 111L52 132L26 119Z',GUN)+
        path('M29 97L70 98L58 106L42 106L50 119Z',a)+
        rep(4,i=>rect(11+i*21,60+Math.abs(i-1)*3,20,21,BLACK,6)+rect(13+i*21,61+Math.abs(i-1)*3,16,16,metal,4))+
        rect(15,130,78,32,BLACK,6)+rect(19,135,70,19,plate,2)+rect(41,132,34,25,GUN,3)+rect(45,136,26,16,a,1)+rect(49,139,18,10,BLACK,1);
      body='<g transform="translate(78 4) rotate(-12 55 90)">'+glove+'</g><g transform="translate(342 0) scale(-1 1) rotate(-10 55 90)">'+glove+'</g>';
      trans='translate(0 0)';
    } else if(type==='knife') {
      trans='rotate(-12 210 90)';
      body=platePart('M27 60L78 62L125 76L230 66L236 112L114 117L70 96Z')+
        path('M27 60L112 101L207 99L229 88L229 111L115 117L70 96Z','#e7eff8','opacity=".55"')+
        path('M27 60L115 114L232 108L231 112L114 118L70 97Z','#f1f8ff')+
        path('M112 83L222 76L209 86L128 91Z',SHADOW,'opacity=".68"')+
        rep(6,i=>path('M'+(154+i*10)+' 74l4 -6l5 4v5Z',GUN))+
        rect(230,74,144,36,BLACK,9)+rect(223,53,17,76,metal,4)+rect(237,69,134,41,GUN,5)+
        platePart('M247 73L356 71L362 102L254 108L242 97Z')+
        rep(7,i=>path('M'+(264+i*11)+' 73l5 0l-11 34l-5 0Z',BLACK,'opacity=".64"'))+
        screw(252,88,5)+screw(348,86,5)+rect(362,69,14,39,metal,3)+rect(366,72,5,33,a);
    } else if(type==='pistol') {
      trans='translate(65 13) rotate(7 140 70) scale(1.05)';
      body=path('M95 65L204 69L178 105H127Q98 98 95 65Z',GUN)+
        path('M105 73L172 78L163 99H130Q107 96 105 73Z','#0a121b','opacity=".52"')+
        path('M151 72Q130 90 152 98L157 94Q145 86 165 74Z',EDGE)+
        path('M37 50L230 57L224 83L211 86L239 139L183 152L158 95L162 79L41 73Z',BLACK)+
        platePart('M155 65L231 62L216 78L198 85L225 137L187 143L169 92L176 76L147 73Z')+
        path('M180 87L196 83L219 131L193 136Z',GUN)+
        rep(6,i=>path('M'+(180+i*4)+' '+(90+i*7)+'l15 -4l2 4l-15 4Z',BLACK))+
        path('M179 145L237 133L243 144L186 156Z',metal)+
        rect(20,33,45,23,metal,2)+rect(36,20,194,41,BLACK,4)+rect(38,21,191,37,plate,3)+rect(38,21,191,37,bevel,3)+
        rect(36,30,192,3,t)+rect(47,15,12,7,GUN)+rect(203,13,22,9,GUN)+rect(51,63,74,5,metal)+
        rep(7,i=>path('M'+(182+i*6)+' 26l4 0l-7 27l-4 0Z',BLACK))+
        rep(4,i=>rect(51+i*10,36,5,14,BLACK,2))+
        rect(112,23,54,16,BLACK,2)+rect(118,25,45,10,metal,1)+screw(144,66)+screw(188,74);
    } else {
      let long=type==='sniper',compact=type==='smg';
      let mag=compact?'M179 89L204 89L202 164L177 164Z':long?'M185 92L222 92L221 128L184 127Z':'M171 92L212 94Q209 130 187 159L146 144Q164 126 171 92Z';
      const grip=path('M246 95H277L270 108L292 150L264 157L244 115Z',BLACK)+
        platePart('M251 99H270L263 107L283 146L266 150L251 117Z')+
        rep(5,i=>path('M'+(254+i*3)+' '+(118+i*6)+'l10 -3l3 3l-11 4Z',BLACK));
      const trigger=path('M209 92L214 118H249L263 94H256L245 113H218L216 92Z')+path('M235 95Q224 104 233 111Q228 103 243 96Z',GUN);
      let barrel=rect(21,72,138,8,metal)+rect(15,67,long?45:26,18,metal,2)+
        rep(3,i=>rect(18+i*6,69,3,12,BLACK,1))+rect(41,68,4,16,a);
      let butt=rect(268,65,123,18,metal,2)+
        path('M309 69L389 68L392 121L374 119L329 93L307 90Z',BLACK)+
        platePart('M311 63L382 63L384 108L334 86L312 85Z')+
        rect(385,63,10,58,metal,2)+rect(335,69,21,7,BLACK,2)+screw(371,80)+rect(300,66,8,18,BLACK);
      if(long) butt=rect(268,71,120,18,metal)+platePart('M287 61L362 62L381 79L383 112L350 111L312 88L288 95Z')+
        rect(302,51,60,13,metal,3)+rect(356,77,30,8,GUN)+rect(379,67,13,50,metal,2)+
        screw(315,74)+screw(367,95);
      if(compact) {
        trans='translate(-10 -2) rotate(6 210 90)';
        barrel=rect(46,66,76,21,metal,2)+rep(5,i=>rect(49+i*5,67,2,18,BLACK))+rect(88,66,6,21,a);
        butt=rect(284,63,94,12,metal)+rect(284,83,94,10,GUN)+platePart('M341 61L376 62L379 123L368 122L344 87Z')+
          rect(376,61,8,63,metal,3)+screw(360,75);
      }
      let x=compact?99:long?120:73;
      body=barrel+butt+grip+trigger+path(mag,metal)+path(mag,plate,'opacity=".65"')+path(mag,bevel)+
        (compact?rep(3,i=>rect(181+i*7,108,3,48,BLACK,1))+rect(174,158,31,8,GUN):
          long?rep(5,i=>rect(190+i*6,103,3,20,BLACK)):
          rep(5,i=>path('M'+(174+i*7)+' 104q-4 25 -21 42l4 2q17 -19 20 -44Z',BLACK,'opacity=".72"')))+
        rect(x-3,59,288-x,34,BLACK,2)+rect(x,59,288-x,31,plate,3)+rect(x,59,288-x,31,bevel,3)+
        platePart('M162 85H291L287 99H222L216 106L164 101Z')+
        rect(x,62,281-x,2.4,t)+rail(x,53,Math.floor((280-x)/6))+
        rect(x,83,166-x,9,metal)+rep(Math.floor((163-x)/13),i=>rect(x+4+i*13,68,10,7,BLACK,2))+
        rep(Math.floor((163-x)/7),i=>rect(x+2+i*7,84,5,8,BLACK))+
        rect(164,57,6,35,metal)+rect(185,68,59,12,BLACK,3)+rect(188,69,37,8,metal,2)+
        rect(193,71,8,11,GUN,1)+rect(250,61,28,5,metal,1)+rect(275,67,9,21,GUN,1)+
        screw(177,77)+screw(210,94)+screw(249,91)+screw(271,75)+rect(249,84,18,4,BLACK,2)+
        path('M'+x+' 63v-22h6l6 22Z',GUN)+rect(x+1,39,4,3,a);
      if(long) body+=rect(172,33,16,21,GUN)+rect(228,33,16,21,GUN)+
        rect(135,21,139,18,metal)+path('M121 12L152 12L175 22V37L152 47H121Z',metal)+
        rect(119,11,9,37,BLACK,2)+rect(132,12,5,35,a)+rect(247,17,37,25,metal,2)+
        rep(3,i=>rect(262+i*6,16,3,27,BLACK))+rect(192,13,20,29,GUN)+dot(202,29,12,BLACK)+dot(202,29,7,EDGE)+
        rect(217,21,6,18,a)+rect(263,78,32,5,GUN)+dot(294,81,6,metal);
      else body+=rect(214,47,51,8,BLACK,1)+rect(221,41,39,8,metal,1)+
        path('M217 47L218 28H232L251 41V47Z',GUN)+rect(216,28,4,15,a)+dot(238,42,5,BLACK)+dot(238,42,3,EDGE);
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 420 180" aria-hidden="true">'+defs+'<g transform="'+trans+'">'+body+'</g></svg>';
  }

  // The weapon is a separate, short-range perspective pass. Rasterize the
  // static parts only when a skin, aim position, or render resolution changes.
  let buffer, previous = '', muzzle;
  const left=-475, top=-60, width=1275, height=672;
  function model(g,type,skin,gloves,ads) {
    const {base:b,accent:a,trim:t}=skin;
    function poly(color,...pts) {
      g.beginPath();
      for (let i=0;i<pts.length;i+=2) i ? g.lineTo(pts[i],pts[i+1]) : g.moveTo(pts[0],pts[1]);
      g.closePath(); g.fillStyle=color; g.fill();
    }
    function fade(x,y,u,v,...colors) {
      const gradient=g.createLinearGradient(x,y,u,v);
      colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
      return gradient;
    }
    function pattern(s) {
      let tile=document.createElement('canvas');tile.width=128;tile.height=80;
      const q=tile.getContext('2d');q.scale(2,2);
      q.fillStyle=s.base;q.fillRect(0,0,64,40);
      finish(s,(c,v)=>{
        q.fillStyle=c;q.beginPath();
        for(let i=0;i<v.length;i+=2)q.lineTo(v[i],v[i+1]);
        q.closePath();q.fill();
      });
      return g.createPattern(tile,'repeat');
    }
    const print=pattern(skin),handPrint=pattern(gloves);
    function stud(x,y,r,color=EDGE) {
      g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    }
    function screw(x,y,r) {
      stud(x,y,r+1.5,SHADOW);stud(x,y-1,r,EDGE);stud(x,y,r*.79,GUN);
      poly(SHADOW,x-r*.7,y-r*.25,x+r*.35,y+r*.65,x+r*.6,y+r*.39,x-r*.46,y-r*.6);
    }
    function glove(x,y,size,rot,mirror=false) {
      g.save(); g.translate(x,y);g.rotate(rot);g.scale(mirror?-size:size,size);
      const c=gloves.base,d=gloves.accent,e=gloves.trim;
      // Angled ripstop sleeve, wrist fastener and floating knuckle paddings.
      poly(fade(-73,100,16,165,'#566271','#313945','#151922','#080f16'), -34,35,34,41,20,131,12,270,-56,500,-203,489,-79,170);
      for(let i=0;i<6;i++) {
        g.save();g.translate(-i*11,82+i*33);
        poly('#ffffff18',-61,17,-22,0,22,10,-29,7);
        poly('#060a1260',-58,21,-24,8,2,10,-23,18);g.restore();
      }
      poly(BLACK,-51,44,-30,18,42,30,39,70,23,85,-53,73);
      poly(handPrint,-49,48,-34,27,42,35,30,76,-53,66);
      poly('#040a1266',-49,48,-34,27,42,35,30,76,-53,66);
      poly(GUN,-33,34,-1,37,-3,74,-41,70);
      poly(d,-28,39,-6,42,-9,61,-33,57);
      poly(BLACK,-24,42,-10,44,-12,56,-29,54);
      poly(SHADOW,-43,26,-46,-22,-22,-60,18,-70,50,-39,53,7,30,45,-8,50);
      poly(handPrint,-39,24,-41,-21,-21,-54,17,-67,46,-36,46,6,25,40,-9,43);
      poly(fade(-29,-54,25,32,'#ffffff2e','#0f131630','#080b18ab'),-39,24,-41,-21,-21,-54,17,-67,46,-36,46,6,25,40,-9,43);
      for(let j=0;j<4;j++) {
        g.save();g.translate(-38+19*j,-23-Math.sin(j*.9)*13);g.rotate(.15);
        poly(BLACK,-2,7,-4,-27,6,-34,17,-31,20,9,10,13);
        poly(c,0,4,-2,-24,5,-30,13,-29,18,7,10,11);
        poly(fade(-1,-18,18,-14,EDGE,GUN,BLACK),0,-4,0,-15,5,-20,13,-20,16,-14,16,-4,10,0);
        poly(d,1,-22,1,-26,13,-26,15,-24,13,-22);
        g.restore();
      }
      poly(GUN,-27,-7,4,-17,27,-4,14,24,-22,20);
      poly(e,-18,2,1,-9,19,0,-2,-3);
      poly(d,-14,8,0,0,15,7,1,6,-6,15);
      poly(BLACK,17,7,20,-18,40,-45,60,-53,67,-40,48,-15,44,3,33,12);
      poly(fade(23,-36,58,-16,tone(c,42),c,tone(c,-44)),21,2,24,-18,42,-44,58,-50,64,-40,44,-17,41,0,33,8);
      poly(d,37,-35,41,-43,58,-32,53,-26);
      g.restore();
    }
    if(type==='knife'||type==='gloves') {
      glove(-208,256,1.08,.39);
      if(type==='knife') {
        g.save();g.translate(282,212);g.rotate(.58);
        poly(BLACK,-16,-18,16,-18,18,127,-15,133);
        poly(print,-10,-15,12,-16,11,127,-9,131);
        poly(print,-25,-33,-29,-172,10,-259,23,-214,19,-34);
        poly(fade(-30,-200,20,-64,'#e6f4ff99','#fff1','#080d1b66','#131c2cbb'),-25,-33,-29,-172,10,-259,23,-214,19,-34);
        poly(fade(-24,-221,-5,-47,'#ffffff','#7f91acaa','#f1f8ff','#718295'),-25,-33,-29,-172,10,-259,-15,-161,-10,-43);
        poly('#08102387',2,-185,10,-160,9,-53,1,-66);
        poly('#ffffffbe',1,-185,3,-181,3,-66,10,-52,0,-63);
        for(let i=0;i<6;i++)poly(BLACK,12,-114+i*10,20,-117+i*10,20,-111+i*10);
        poly(GUN,-53,-52,49,-49,48,-31,-42,-37);
        poly(EDGE,-53,-52,49,-49,42,-44,-47,-45);
        poly(a,-42,-44,31,-41,26,-38,-38,-40);
        screw(4,-42,5);
        g.restore();
      }
      glove(273,239,1.36,-.36,true); return;
    }

    const side=type==='pistol',scope=type==='sniper',short=type==='smg';
    const X=(side?73:short?81:94)*(1-ads),Y=(side?68:short?82:74)+ads*(scope?44:0);
    // x runs from muzzle to shoulder, y is down, z is right.
    const project=(x,y,z)=>[(X+z)*330/(330-x),(Y+y)*330/(330-x)];
    muzzle=project(side?112:short?47:0,0,0);
    function tube(x,end,y,r,c) {
      const [x0,y0]=project(x,y,0),[x1,y1]=project(end,y,0);
      let r0=330*r/(330-x),r1=330*r/(330-end);
      let dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
      const nx=dy/len,ny=-dx/len;
      if(!len)return;
      stud(x0,y0,r0,c);
      const p=[x0+nx*r0,y0+ny*r0,x1+nx*r1,y1+ny*r1,x1-nx*r1,y1-ny*r1,x0-nx*r0,y0-ny*r0];
      poly(c,...p);
      poly(fade(p[2],p[3],p[4],p[5],'#ffffff30','#ffffff76','#dce9ff14','#08122a20','#02091cb0'),...p);
      stud(x1,y1,r1,BLACK);
    }
    // Project the same finish used by the inventory onto the receiver side.
    // Clip each tile to its panel so the texture stays on the gun during ADS.
    function finishSide(x,end,y,h,z,outline) {
      poly(b,...outline);
      g.save();g.clip();
      for(let u=x;u<end;u+=54) for(let v=y;v<y+h;v+=36) {
        finish(skin,(c,coords)=>{
          const pts=[];
          for(let i=0;i<coords.length;i+=2)
            pts.push(...project(Math.min(u+coords[i]*.842,310),v+coords[i+1]*.9,z));
          poly(c,...pts);
        });
      }
      g.restore();
    }
    function prism(x,end,y,h,r,paint,off=0) {
      const l=off-r,rr=off+r;
      const p=project(x,y,l),q=project(x,y,rr),u=project(end,y,l),v=project(end,y,rr);
      const a1=project(x,y+h,l),b1=project(end,y+h,l),c1=project(end,y+h,rr);
      const colored=paint===print;
      if(X+l>0) {
        const face=[...p,...u,...b1,...a1];
        if(colored)finishSide(x,end,y,h,l,face);
        else poly(tone(paint,-10),...face);
        poly(fade(...p,...a1,'#ffffff12','#09111d24','#050c1f55'),...face);
      }
      const cap=[...p,...q,...v,...u];
      poly(colored?paint:tone(paint,31),...cap);
      poly(fade(...p,...q,'#ffffff6e','#fff1','#0001'),...cap);
      poly(colored?paint:tone(paint,-29),...u,...v,...c1,...b1);
      if(colored) poly('#02091b72',...u,...v,...c1,...b1);
      if(r>3) {
        poly('#ffffff50',...p,...u,...project(end,y+.45,l),...project(x,y+.45,l));
        poly('#ffffff30',...u,...v,...project(end,y+.4,rr),...project(end,y+.4,l));
      }
    }
    if(side) {
      glove(X*2.9+56,282,1.56,-.44,true);
      prism(112,128,-5,10,5,GUN);
      prism(121,222,-5,25,11,GUN);
      prism(158,239,9,38,11,BLACK);
      prism(186,239,10,26,12,print);
      prism(206,240,12,13,12,GUN);
      for(let i=0;i<4;i++) prism(225,241,13+3*i,1.7,11,BLACK);
      glove(X*2.7-45,276,1.28,.45);
      prism(119,242,-12,22,12,print);
      prism(119,243,-14,6,9,print);
      prism(152,193,-14.5,2,7,BLACK);
      prism(155,191,-15,2,6,GUN);
      for(let i=0;i<4;i++)prism(159+i*7,162+i*7,-15.2,.6,5,BLACK);
      for(let j=0;j<7;j++) prism(210+j*4,212+j*4,-10,15,1,BLACK,-12);
      prism(124,130,-19,7,1.8,GUN);prism(129,131,-18,3,1.2,a);
      prism(230,239,-17,3,9,BLACK);
      for(let i of [-6,6]) {
        prism(231,239,-21,5,3,GUN,i);stud(...project(239,-19,i),2.6,t);
      }
      prism(239,244,-8,15,8,BLACK);
      prism(242,245,-7,13,7,GUN);screw(...project(245,-1,0),7);
      for(let i=0;i<2;i++)prism(243,245,-6+i*9,2,6,BLACK);
      return;
    }
    // Long guns. A sleeve sits behind the barrel. The supporting hand is
    // inserted after the guard and before the receiver to preserve occlusion.
    const start=short?47:0,guard=scope?101:short?93:64;
    tube(start,start+20,0,7,GUN);
    for(let i=0;i<3;i++)tube(start+3+i*5,start+5+i*5,0,7.2,BLACK);
    tube(start+20,start+23,0,7.3,a);
    tube(start+23,start+(scope?52:24),0,7,GUN);
    tube(start+(scope?52:24),guard+8,0,4,BLACK);
    prism(guard-6,guard+4,-13,28,12,BLACK);
    prism(guard,165,-14,32,12,print);
    prism(guard,165,10,5,1.1,GUN,-12);
    prism(guard+1,165,-16,4,6,BLACK);
    for(let i=guard+4;i<157;i+=8) {
      prism(i,i+4,-18,4,7,GUN);
      prism(i,i+4,-7,8,.7,BLACK,-12);
    }
    if(!scope) {
      prism(guard+1,guard+5,-30,14,1.4,GUN);
      for(let j of [-7,7])prism(guard+1,guard+5,-31,16,1.5,GUN,j);
      stud(...project(guard+5,-28,0),2,a);
    }
    glove(X*1.65-43,short?216:196,1.12,.54);
    prism(155,200,11,70,9,BLACK);
    prism(157,195,23,63,10,print);
    for(let i=0;i<3;i++)prism(163+i*10,167+i*10,28,52,1,BLACK,-10);
    prism(158,299,-15,41,15,print);
    prism(159,168,-16,42,15.7,GUN);
    prism(170,274,11,6,1,GUN,-15.5);
    prism(174,217,-9,13,1,BLACK,-15);
    prism(179,210,-6,6,1.3,EDGE,-16);
    prism(198,205,-4,5,7,GUN,-22);
    prism(196,207,-5,7,3,BLACK,-29);
    prism(222,251,-9,4,1,t,-15);
    prism(229,247,-2,8,1,BLACK,-15);
    prism(233,237,-1,5,1.4,a,-15.5);
    for(const x of [165,184,218,246,251]) screw(...project(x,x===184?7:-9,-16.3),1.2*330/(330-x));
    prism(161,299,-18,7,10,GUN);
    for(let i=163;i<246;i+=6)prism(i,i+3.8,-20,4,10,BLACK);
    if(scope) {
      prism(160,226,-26,9,9,BLACK);
      tube(128,129,-36,18,print);
      tube(129,133,-36,18.3,BLACK);
      tube(133,154,-36,18,print);
      tube(154,159,-36,17,BLACK);
      tube(159,161,-36,12,GUN);
      tube(161,165,-36,14,a);
      tube(165,175,-36,12,GUN);
      tube(175,200,-36,14,BLACK);
      prism(181,196,-58,11,8,GUN);
      for(let i=0;i<5;i++)prism(181+i*3,182+i*3,-58.5,9,8.3,BLACK);
      let [nx,ny]=project(189,-36,-16);
      stud(nx,ny,20,BLACK);stud(nx-1,ny-1,17,EDGE);stud(nx,ny,15,GUN);screw(nx,ny,8);
      tube(200,205,-36,12,GUN);
      tube(205,209,-36,18,print);
      tube(209,215,-36,18.5,BLACK);
      tube(215,232,-36,18,print);
      tube(232,236,-36,18.3,BLACK);
      tube(236,239,-36,18,GUN);
      let [cx,cy]=project(239,-36,0);
      stud(cx,cy,67,SHADOW);stud(cx,cy-2,64,EDGE);stud(cx,cy,61,BLACK);
      stud(cx,cy,54,SHADOW);stud(cx,cy,50,fade(cx-25,cy-45,cx+20,cy+45,'#769bb6','#172235','#081024','#346780'));
      stud(cx-17,cy-25,11,'#ffffff28'); stud(cx-1,cy-14,4,'#ffffff45');
      stud(cx,cy,2,a);
    } else if(short) {
      prism(207,227,-25,7,12,BLACK);
      for(let i of [-10,10]) {
        prism(214,221,-37,14,2,GUN,i);
        stud(...project(221,-33,i),3.7,t);
      }
      prism(223,226,-24,3,7,a);
    } else {
      const x=218;
      prism(x-25,x+2,-25,7,14,BLACK);
      prism(x-22,x-15,-44,19,13,GUN);
      const [cx,cy]=project(x,-37,0);
      let optics=[cx-42,cy+34,cx-42,cy-19,cx-28,cy-35,cx+28,cy-35,cx+42,cy-19,cx+42,cy+34];
      poly(fade(cx-45,cy-30,cx+45,cy+35,'#93ddf4a8','#182639cd','#20506c99'),...optics);
      g.lineWidth=10;g.strokeStyle=SHADOW;g.stroke();g.lineWidth=4;g.strokeStyle=GUN;g.stroke();
      poly('#ffffff99',cx-34,cy-15,cx-24,cy-27,cx+18,cy-27,cx-20,cy-23);
      stud(cx,cy,4,'#f741317e');stud(cx,cy,1.6,'#ffbca4');
      prism(x-8,x+4,-27,4,15,GUN);prism(x-4,x+5,-26,3,6,a);
    }
    prism(248,297,-14,27,16,print);
    prism(249,254,-17,30,16.3,BLACK);
    prism(255,296,-18,9,11,short?print:GUN);
    for(let i=0;i<8;i++)prism(256+i*5,259+i*5,-20,3,10,BLACK);
    for(const z of [-1,1]) {
      const bevel=[...project(254,-14,z*16),...project(295,-14,z*16),...project(295,-18,z*11),...project(254,-18,z*11)];
      poly(z<0?EDGE:GUN,...bevel);
      for(let i=0;i<5;i++){
        let u=257+i*8;
        poly(z<0?t:BLACK,...project(u,-14.5,z*15.4),...project(u+4,-14.5,z*15.4),...project(u+4,-17.5,z*11.6),...project(u,-17.5,z*11.6));
      }
    }
    for(let j=0;j<5;j++)prism(256+j*6,259+j*6,-10,14,.8,BLACK,-16);
    screw(...project(252,-6,-16.3),6);
  }

  function draw(ctx,w,h,state) {
    if(!w||!h) return;
    const {type='rifle',time=0,bob=0,kick=0,flash=0,reload=0,swing=0,skin=fallback,gloves=fallback}=state;
    const ads=Math.max(0,Math.min(1,state.ads||0));
    const unit=h/720,scale=Math.max(.7,Math.min(2,Math.ceil(unit*4)/4));
    const stamp=s=>s.base+s.accent+s.trim+s.pattern;
    const key=type+stamp(skin)+stamp(gloves)+scale+'_'+Math.round(ads*50);
    if(key!==previous) {
      if(!buffer)buffer=document.createElement('canvas');
      const W=Math.ceil(width*scale),H=Math.ceil(height*scale);
      if(buffer.width!==W||buffer.height!==H) { buffer.width=W;buffer.height=H; }
      const g=buffer.getContext('2d');
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
      g.scale(scale,scale);g.translate(-left,-top);
      muzzle=null;model(g,type,skin,gloves,ads); previous=key;
    }
    const dip=Math.sin(Math.PI*reload), slash=Math.sin(Math.PI*swing), wave=(1-.84*ads);
    const dx=Math.sin(time*8)*11*bob*wave+kick*7-305*slash;
    const dy=(Math.sin(time*2.1)*2.1+Math.cos(time*16)*6*bob)*wave+dip*133+kick*10-63*slash;
    ctx.save();ctx.translate(w*.5+dx*unit,h*.5+dy*unit);ctx.scale(unit,unit);
    ctx.translate(200,280);ctx.rotate(kick*.062+dip*.46-.34*slash);ctx.translate(-200,-280);
    if(flash>0&&muzzle) {
      ctx.save();ctx.translate(...muzzle);
      const f=flash*(type==='pistol'?52:76);
      let light=ctx.createRadialGradient(0,0,0,0,0,f*1.7);
      light.addColorStop(0,'#fffada');light.addColorStop(.21,'#ffd768d0');light.addColorStop(.52,'#ff883d72');light.addColorStop(1,'#ff611700');
      ctx.fillStyle=light;ctx.fillRect(-2*f,-2*f,4*f,4*f);
      ctx.rotate(time*13);ctx.beginPath();
      for(let i=0;i<20;i++) {
        let r=i%2?.13*f:f*(.5+.6*Math.random());
        ctx.lineTo(Math.cos(i*Math.PI/10)*r,Math.sin(i*Math.PI/10)*r);
      }
      ctx.fillStyle='#ffecacdf';ctx.fill();ctx.restore();
    }
    ctx.drawImage(buffer,left,top,width,height);ctx.restore();
  }
  window.Armory={icon,draw};
})();
