// TemaRush | procedural finish sheets, side plates & first-person weapon rig.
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

  const premium=s=>s.neymris||s.atlas||s.franklin||s.exclusive;
  // Polished edges in platinum, gold, dark brass, and burnished copper.
  function alloy(s) {
    if(s.polar)return ['#fff',s.trim,'#5394c9','#12324b',s.accent,'#547295'];
    if(s.atlas)return ['#fff',s.trim,'#697ac3','#252345','#d0ceff','#4a5483'];
    if(s.exclusive)return ['#fff7dd',s.trim,'#d0572b','#531325',s.trim,'#bb5d26'];
    return ['#fff4c6',s.accent,'#a46420','#643109',s.accent,'#8f5214'];
  }

  // Neymris. A winged, faceted jewel is inset into each hero piece.
  // Keep the same facet geometry on the cards and the equipped items.
  function crest(s,paint) {
    const {base:b,accent:a,trim:t}=s;
    if(s.polar){
      paint(SHADOW,[0,-21,6,-6,20,0,6,6,0,21,-6,6,-20,0,-6,-6]);
      paint(a,[0,-19,4,-4,18,0,4,4,0,19,-4,4,-18,0,-4,-4]);
      paint(t,[-12,-12,0,-5,12,-12,5,0,12,12,0,5,-12,12,-5,0]);
      paint(b,[0,-7,7,0,0,7,-7,0]);paint('#fff',[0,-4,4,0,0,4,-4,0]);return;
    }
    if(s.atlas) {
      // North star cut in eight mirrored facets.
      paint(SHADOW,[0,-18,8,-9,16,0,8,9,0,18,-8,9,-16,0,-8,-9]);
      paint(a,[0,-16,14,0,0,16,-14,0]);
      paint(b,[0,-13,11,0,0,13,-11,0]);
      paint(t,[0,-19,4,-4,20,0,4,4,0,19,-4,4,-20,0,-4,-4]);
      paint('#fff',[0,-19,0,0,-4,-4]);
      paint('#6c77e3',[0,0,20,0,4,4,0,19]);
      paint(a,[0,-5,5,0,0,5,-5,0]);return;
    }
    if(s.franklin) {
      // A chiseled F monogram echoed on the grip and wrist plates.
      paint(SHADOW,[-20,-2,-10,-15,10,-15,20,-2,11,14,0,17,-11,14]);
      paint(a,[-18,-2,-9,-13,9,-13,18,-2,10,12,0,15,-10,12]);
      paint('#fff8ce',[-18,-2,-9,-13,9,-13,18,-2,9,-10,-8,-10]);
      paint(b,[-15,-2,-8,-10,8,-10,15,-2,8,10,0,12,-8,10]);
      paint(a,[-5,-8,10,-8,7,-4,-1,-4,-2,-1,5,-1,3,3,-3,3,-5,9,-10,9]);
      paint(t,[5,6,9,1,13,1,7,9]);return;
    }
    if(s.exclusive){
      paint(SHADOW,[0,-18,8,-8,20,-14,13,10,0,18,-13,10,-20,-14,-8,-8]);
      paint(t,[0,-15,7,-5,17,-11,11,8,0,15,-11,8,-17,-11,-7,-5]);
      paint(b,[0,-12,8,0,14,-7,9,6,0,12,-9,6,-14,-7,-8,0]);
      paint(a,[0,-11,8,2,0,11,-8,2]);
      paint('#ff9180',[0,-11,0,3,-8,2]);
      paint('#8d0921',[0,3,8,2,0,11]);
      paint('#ffe3af',[-2,-3,2,-3,0,3]);return;
    }
    paint(SHADOW,[-20,-13, -8,-10, 0,-16, 8,-10, 20,-13, 16,1, 0,17, -16,1]);
    paint(a,[-17,-10, 0,-5, 17,-10, 13,0, 0,14, -13,0]);
    paint('#fff2ba',[-17,-10, 0,-5, 17,-10, 11,-6, 0,-2, -13,-6]);
    paint(b,[-14,-5, 0,0, 14,-5, 0,10]);
    paint(a,[0,-14, 10,-4, 0,13, -10,-4]);
    paint('#fff3bc',[0,-14, -10,-4, 0,13, -6,-4]);
    paint(SHADOW,[0,-11, 8,-4, 0,10, -8,-4]);
    paint(t,[0,-9, 6,-4, 0,7, -6,-4]);
    paint('#ddfcff',[-6,-4, 0,-9, 0,-4, 0,7]);
    paint('#055782',[0,-4, 6,-4, 0,7]);
  }

  // Motifs are shared between the flat art and projected 3D surfaces.
  function finish(s, paint) {
    const {base:b,accent:a,trim:t} = s;
    if(s.polar){
      paint('#284e79',[0,0,64,0,64,7,34,27,22,18,0,35]);
      paint('#7660cc',[0,12,16,2,43,22,64,9,64,23,47,37,18,14,0,21]);
      paint(a,[0,8,15,0,38,26,64,4,64,13,39,33,13,9,0,17]);
      paint(t,[0,34,26,15,35,28,64,14,41,33,28,23,15,31]);
      paint('#fff',[47,3,48,8,53,9,48,10,47,15,46,10,41,9,46,8]);return;
    }
    if(s.atlas){
      // Carved amethyst and frosted cyan ridges.
      paint(tone(b,39),[0,0,64,0,38,19,29,39]);
      paint(a,[0,0,26,0,5,31,16,13,14,23,0,40]);
      paint(a,[28,0,64,0,25,40,44,9,31,16,38,4]);
      paint(t,[0,0,26,0,18,4,8,3,0,12]);
      paint(t,[64,0,64,17,35,34]);
      paint('#ebfeff',[35,34,64,0,61,7]);
      paint(tone(a,-56),[28,21,30,27,64,40,45,40,20,32]);
      paint('#fff',[22,5,24,17,35,19,24,21,22,32,20,21,10,19,20,17]);
      return;
    }
    if(s.franklin){
      // Interlocking banknote guilloches and gold borders.
      paint(tone(b,19),[0,4,15,0,49,0,64,4,64,36,49,40,15,40,0,36]);
      paint(a,[0,2,64,2,64,5,0,5]);paint(a,[0,35,64,35,64,38,0,38]);
      for(let j=0;j<3;j++){
        const d=4*j;
        paint(j===2?t:b,[0,9+d,14,5+d,50,33-d,64,29-d,64,31-d,50,35-d,14,7+d,0,11+d]);
        paint(j===2?t:b,[0,29-d,14,33-d,50,5+d,64,9+d,64,11+d,50,7+d,14,35-d,0,31-d]);
      }
      paint(a,[32,1,47,20,32,39,17,20]);paint(b,[32,6,42,20,32,34,22,20]);
      paint(a,[29,12,39,12,36,16,32,16,31,19,36,19,34,22,30,22,28,28,25,28]);
      paint('#fff5b4',[32,1,47,20,35,8,17,20]);return;
    }
    if(s.exclusive){
      // Warm gold veins in a black ruby finish.
      paint(a,[0,0,10,2,19,12,14,2,39,22,25,0,46,16,64,0,44,37,29,26,5,40,13,20]);
      paint('#900d2a',[6,0,42,22,64,0,48,35,19,18,14,35,0,40,21,24]);
      paint(t,[0,7,12,20,0,40,5,20]);paint(t,[17,0,44,25,64,3,64,8,44,31]);
      paint('#fff4ca',[44,25,64,3,64,4,44,28]);
      paint(a,[26,28,34,34,64,23,64,31,35,40]);return;
    }
    if(s.neymris) {
      // Repeating swept gold filigree and luminous enamel over blue-black.
      paint(tone(b,21),[0,0, 32,18, 64,0, 32,40]);
      paint(a,[0,0, 32,20, 64,0, 64,11, 32,31, 0,11]);
      paint('#fff3bd',[0,0, 32,20, 64,0, 64,3, 32,23, 0,3]);
      paint('#aa5d19',[0,7, 32,28, 64,7, 64,11, 32,31, 0,11]);
      paint(a,[0,15, 32,35, 64,15, 64,17, 32,37, 0,17]);
      paint(t,[0,23, 21,35, 0,29]);
      paint(t,[64,23, 43,35, 64,29]);
      paint(a,[32,1, 43,16, 32,32, 21,16]);
      paint(b,[32,4, 40,16, 32,28, 24,16]);
      paint(t,[32,8, 37,16, 32,24, 27,16]);
      paint('#e6ffff',[32,8, 32,16, 27,16]);
      return;
    }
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
    const emblem=(x,y,k=1)=>{
      if(!premium(s))return '';
      let mark='';
      crest(s,(c,v)=>mark+=path('M'+v.join(' ')+'Z',c));
      return '<g transform="translate('+x+' '+y+') scale('+k+')">'+mark+'</g>';
    };
    let paint='', body='', trans='rotate(5 210 90)';
    finish(s,(c,points)=>paint+=path('M'+points.join(' ')+'Z',c));
    const metalStops=premium(s)?alloy(s).map((v,i)=>'<stop offset="'+[0,.23,.5,.66,.91,1][i]+'" stop-color="'+v+'"/>').join(''):
      '<stop stop-color="#9caab5"/><stop offset=".26" stop-color="#43505d"/>'+
      '<stop offset=".52" stop-color="#252e39"/><stop offset="1" stop-color="#0d131b"/>';
    const defs='<defs><pattern id="'+id+'p" patternUnits="userSpaceOnUse" width="64" height="40">'+
      rect(0,0,64,40,b)+paint+'</pattern><linearGradient id="'+id+'v" x2="0" y2="1">'+
      '<stop stop-color="#fff" stop-opacity=".52"/><stop offset=".18" stop-color="#fff" stop-opacity="0"/>'+
      '<stop offset=".58" stop-color="#020614" stop-opacity=".04"/><stop offset="1" stop-color="#020614" stop-opacity=".66"/></linearGradient>'+
      '<linearGradient id="'+id+'m" x2="0" y2="1">'+metalStops+'</linearGradient></defs>';

    if(type==='frag'||type==='flash'||type==='smoke'){
      const he=type==='frag',flare=type==='flash';
      // Split ring and safety lever silhouette above three distinct shell profiles.
      body='<circle cx="48" cy="33" r="18" fill="none" stroke="'+EDGE+'" stroke-width="6"/>'+
        '<circle cx="48" cy="33" r="18" fill="none" stroke="#d2e0eb" stroke-width="2"/>'+
        rect(48,30,33,5,metal,2)+rect(61,14,40,31,BLACK,5)+
        rect(56,15,51,13,metal,4)+rect(58,18,45,2,t)+screw(69,22,6)+
        rect(68,29,30,27,metal,3)+rect(57,39,52,16,GUN,5)+rect(60,40,46,5,a,1);
      if(he){
        body+=platePart('M53 49H113L136 73L145 115L128 153L103 166H65L41 153L25 115L33 73Z')+
          path('M76 49H84L76 93V126L86 165H78L68 126V93Z',SHADOW,'opacity=".68"')+
          path('M103 49H110L121 94V126L106 163H100L113 125V95Z',SHADOW,'opacity=".68"')+
          path('M55 50H59L48 90V124L64 164H58L40 124V90Z',SHADOW,'opacity=".68"')+
          [77,104,132].map((y,i)=>rect(i===1?26:31,y,i===1?118:107,6,BLACK,2)).join('')+
          path('M60 51H107L117 59H52Z',t)+dot(89,105,24,BLACK)+dot(89,105,20,metal)+
          dot(89,105,16,b)+path('M89 91L100 114H78Z',a)+rect(87,99,4,8,b)+dot(89,111,2,b);
      }else if(flare){
        body+=rect(43,48,84,118,BLACK,12)+rect(46,45,78,122,plate,8)+rect(46,45,78,122,bevel,8)+
          rep(2,i=>rect(41,49+i*100,88,14,metal,5)+rect(43,51+i*100,84,4,t))+
          rep(2,i=>rect(44,63+i*79,82,7,a,2))+
          rep(5,i=>rep(2,j=>dot(54+i*15,79+j*53,6.4,metal)+dot(54+i*15,79+j*53,4.7,SHADOW)))+
          rect(41,90,88,31,GUN,4)+rect(43,92,84,26,metal,3)+rect(43,93,84,24,BLACK)+
          rep(4,i=>rect(48+20*i,94,5,22,a,1))+path('M84 83H100L89 101H101L73 129L80 108H68Z',t);
      }else{
        body+=rect(33,50,100,111,plate,9)+rect(33,50,100,111,bevel,9)+
          rep(2,i=>rect(30,46+i*107,106,13,metal,4)+rect(32,47+i*107,103,4,t))+
          rect(33,66,100,7,a)+rect(33,132,100,7,a)+rect(33,80,100,47,BLACK,1)+
          rect(33,81,100,45,b,1)+
          rep(3,i=>path('M'+(47+22*i)+' 117q14 -6 6 -16q-7 -10 8 -14q-4 8 3 14q7 12 -17 16Z',t))+
          rect(38,60,8,90,'#ffffff3b')+rect(118,58,14,95,'#0003');
      }
      body+=path('M92 13H116L146 48L156 113L144 115L133 51L108 25H92Z',metal)+
        path('M94 14H115L145 48L155 113H152L142 49L114 17H94Z',EDGE)+screw(104,20,4)+emblem(84,105,1.37);
      return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 180 180" aria-hidden="true">'+defs+'<g transform="rotate(13 90 90)">'+body+'</g></svg>';
    }
    if(type==='gloves') {
      const glove=
        rep(4,i=>{
          let x=9+22*i,y=[18,8,11,26][i];
          return rect(x,y,21,70,BLACK,10)+rect(x+1,y+1,18,58,plate,8)+rect(x+1,y+1,18,58,bevel,8)+
            rect(x+2,y+3,16,16,s.exclusive?metal:GUN,6)+rect(x+2,y+23,16,5,BLACK,2)+rect(x+2,y+35,16,4,BLACK,2);
        })+
        path('M7 56L97 60L98 94L115 69Q120 62 130 67Q137 72 130 84L87 139L87 162H18L10 123Z')+
        platePart('M10 58L93 60L95 99L112 78L125 87L84 138L29 149L13 116Z')+
        path('M19 93L39 84L81 93L78 111L52 132L26 119Z',GUN)+
        (premium(s)?emblem(50,105,1.52):path('M29 97L70 98L58 106L42 106L50 119Z',a))+
        rep(4,i=>rect(11+i*21,60+Math.abs(i-1)*3,20,21,BLACK,6)+rect(13+i*21,61+Math.abs(i-1)*3,16,16,metal,4))+
        rect(15,130,78,32,BLACK,6)+rect(19,135,70,19,plate,2)+rect(41,132,34,25,GUN,3)+rect(45,136,26,16,a,1)+rect(49,139,18,10,BLACK,1);
      body='<g transform="translate(78 4) rotate(-12 55 90)">'+glove+'</g><g transform="translate(342 0) scale(-1 1) rotate(-10 55 90)">'+glove+'</g>';
      trans='translate(0 0)';
    } else if(type==='knife') {
      trans='rotate(-12 210 90)';
      body=platePart('M27 60L78 62L125 76L230 66L236 112L114 117L70 96Z')+
        path('M27 60L112 101L207 99L229 88L229 111L115 117L70 96Z','#e7eff8','opacity=".55"')+
        path('M27 60L115 114L232 108L231 112L114 118L70 97Z',premium(s)?t:'#f1f8ff')+
        path('M112 83L222 76L209 86L128 91Z',SHADOW,'opacity=".68"')+
        rep(6,i=>path('M'+(154+i*10)+' 74l4 -6l5 4v5Z',GUN))+
        rect(230,74,144,36,BLACK,9)+rect(223,53,17,76,metal,4)+rect(237,69,134,41,GUN,5)+
        platePart('M247 73L356 71L362 102L254 108L242 97Z')+
        rep(7,i=>path('M'+(264+i*11)+' 73l5 0l-11 34l-5 0Z',BLACK,'opacity=".64"'))+
        screw(252,88,5)+screw(348,86,5)+rect(362,69,14,39,metal,3)+rect(366,72,5,33,a);
      if(s.exclusive)body+=path('M27 60L59 52L100 56L119 72L70 63Z',a)+
        path('M27 60L59 52L100 56L68 55L47 60Z',t)+
        path('M236 78L204 58L188 45L218 53L235 64ZM236 105L219 121L191 139L222 132L237 119Z',metal)+
        path('M373 71L399 89L373 108L381 90Z',metal);
      if(premium(s)) body+=path('M58 76L115 107L224 102V106L114 112Z',metal)+
        path('M116 85L216 78L204 84L132 89Z',t)+emblem(232,90,1.15);
    } else if(type==='shotgun') {
      trans='rotate(8 210 90)';
      body=rect(14,58,208,15,metal,3)+rect(26,74,175,12,metal,4)+rect(22,72,8,15,BLACK,2)+
        rect(32,56,8,32,GUN,2)+rect(33,49,6,9,BLACK)+rect(32,47,7,4,a)+rect(45,58,4,13,a)+
        platePart('M64 71H156L162 79V94L153 99H69L61 91Z')+
        rep(11,i=>rect(71+7*i,75,4,20,BLACK,1.9))+rect(60,70,7,25,GUN,2)+rect(154,70,7,25,GUN,2)+
        path('M201 86L204 114H239L249 95H242L235 108H210L208 90Z',GUN)+
        path('M227 92Q217 101 226 107L230 106Q223 101 235 95Z',EDGE)+
        platePart('M167 57H270L302 79L380 76L389 141L357 138L303 111L267 104L255 114L236 107L241 98L165 94Z')+
        path('M292 83L374 81L379 125L348 115L327 95L293 94Z',BLACK)+
        path('M314 86H367L372 108L353 104L345 92L314 90Z',a)+
        rect(380,74,13,70,metal,3)+rect(254,64,5,36,GUN)+rail(172,50,12)+
        rect(180,65,58,16,BLACK,4)+rect(185,67,41,9,metal,3)+rect(222,70,11,13,GUN,2)+
        path('M252 54V41H260L267 54Z',metal)+screw(173,84)+screw(245,86)+screw(301,98)+screw(372,122);
    } else if(type==='heavy') {
      trans='translate(43 1) rotate(5 158 80)';
      body=path('M119 63L135 104H203L212 73H204L197 98H140L133 64Z',GUN)+
        path('M182 66Q166 85 178 95L184 94Q172 82 193 71Z',EDGE)+
        path('M43 40L257 44L271 71L239 88L272 150L209 162L186 99L199 77H83L64 68H43Z',BLACK)+
        platePart('M38 31L60 17H151L170 28H251L267 46L254 63H53L38 53Z')+
        path('M43 37H256L259 45H43Z',metal)+rect(50,33,199,3,t)+
        rep(4,i=>path('M'+(60+i*15)+' 20h10l-7 11h-9Z',BLACK))+
        rep(7,i=>path('M'+(190+i*8)+' 47h5l-4 14h-5Z',BLACK))+
        path('M30 33L41 28V58H30Z',metal)+rect(47,11,10,9,GUN)+rect(232,19,17,11,GUN)+
        rect(78,66,79,6,metal,1)+rect(136,29,44,12,BLACK,2)+rect(141,31,34,8,metal,1)+
        platePart('M191 63H265L244 81L229 83L259 144L214 152L196 98L208 73Z')+
        path('M203 91L225 86L249 140L220 145Z',BLACK)+
        rep(7,i=>path('M'+(207+i*2.7)+' '+(95+i*7)+'l17 -4l3 4l-19 4Z',GUN))+
        path('M204 154L271 141L280 154L211 167Z',metal)+screw(228,116,7)+screw(197,70,3)+
        dot(259,33,9,GUN)+dot(259,33,5,BLACK);
    } else if(type==='lmg') {
      body=rect(20,65,100,10,metal,2)+rect(12,60,30,21,metal,3)+rect(42,62,7,17,a)+
        rep(4,i=>rect(17+i*5,63,3,14,BLACK))+rect(50,79,83,7,GUN)+
        path('M66 79L27 121L36 124L81 85L97 118L105 114L87 77Z',GUN)+
        rect(64,43,9,43,metal)+rect(65,40,7,5,a)+
        path('M219 89L224 119H257L274 94H266L253 114H231L227 92Z',BLACK)+
        path('M243 96Q233 107 242 112L247 111Q239 105 250 96Z',EDGE)+
        platePart('M252 99L278 95L274 110L292 146L266 153L245 115Z')+
        rect(265,62,82,21,metal,3)+rect(279,60,8,25,EDGE,1)+platePart('M296 57H379L390 112L363 116L338 94L290 89Z')+
        rect(379,57,14,61,metal,3)+rect(308,67,54,9,BLACK,3)+screw(363,91)+
        rect(81,55,193,44,BLACK,4)+rect(84,56,192,42,plate,3)+rect(84,56,192,42,bevel,3)+
        rect(83,77,64,14,GUN,3)+rep(6,i=>rect(88+i*9,61,6,12,BLACK,2))+
        path('M107 53L118 23H175L192 55H182L167 31H125L116 53Z',GUN)+
        rect(118,20,54,13,metal,3)+rail(186,47,13)+rect(249,36,17,12,metal,1)+
        rect(141,91,80,70,BLACK,5)+rect(146,96,70,60,plate,4)+rect(146,96,70,60,bevel,3)+
        rect(153,101,56,48,GUN,2)+rep(5,i=>rect(158+i*10,105,6,38,BLACK,1))+
        rect(142,90,81,10,metal,1)+rect(142,151,78,10,metal,2)+
        rect(146,63,75,17,BLACK)+rep(7,i=>rect(151+i*10,66,8,24,'#c38b37',3)+rect(151+i*10,72,8,9,metal)+rect(153+i*10,83,3,6,'#ffe294'))+
        rect(226,68,31,12,GUN,3)+rect(230,70,16,7,EDGE,1)+screw(233,92)+screw(264,68);
    } else if(type==='pistol'||type==='burst') {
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
      if(type==='burst'){
        body+=rect(15,21,34,39,BLACK,4)+rect(17,24,28,32,plate,3)+rep(3,i=>rect(21+i*7,28,4,21,BLACK,1))+
          rect(55,70,68,16,GUN,3)+rect(64,78,43,3,t)+rect(179,9,40,13,metal,3)+
          path('M181 143L241 130L247 154L185 165Z',plate)+path('M184 156L245 143L247 154L185 165Z',BLACK)+
          rep(3,i=>path('M'+(99+i*12)+' 47l8 0l-4 9l-8 0Z',a));
      }
    } else {
      const scout=type==='scout',vector=type==='vector',carbine=type==='carbine';
      let dmr=type==='dmr',long=type==='sniper'||dmr||scout,compact=type==='smg'||vector;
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
      if(dmr) {
        barrel=rect(17,70,110,10,metal)+rect(12,66,23,17,metal)+rect(39,70,5,10,a)+
          rep(3,i=>rect(16+i*6,68,3,12,BLACK))+rect(56,69,34,12,GUN,1);
        butt=rect(276,64,91,14,metal)+path('M282 85L358 102V111L280 92Z',GUN)+
          platePart('M292 56H377L387 114L356 115L357 77H305Z')+rect(378,55,13,62,metal,2)+
          rect(311,48,57,13,GUN,3)+screw(364,69)+screw(366,101);
      }
      if(scout){
        barrel=rect(9,72,133,9,metal)+rect(8,68,31,17,metal,2)+rect(36,68,4,17,t)+
          rect(73,71,68,11,GUN)+rep(3,i=>rect(10+6*i,69,3,14,BLACK));
        butt=rect(280,70,111,10,metal,1)+platePart('M293 61H373L389 78V115H371L365 82H292Z')+
          path('M293 89L371 110V116L290 97Z',GUN)+rect(301,54,60,10,metal,3)+
          rect(383,74,13,49,BLACK,2)+screw(375,91)+screw(307,74);
      }else if(vector){
        barrel=rect(51,66,78,21,metal,2)+rect(52,64,43,24,BLACK,3)+
          rep(5,i=>rect(56+i*7,66,3,20,EDGE))+rect(92,64,7,24,t);
        butt=rect(271,62,104,15,metal,4)+rect(283,66,62,4,a)+platePart('M341 61H372L385 74V123H358L345 91Z')+
          rect(375,70,10,56,metal,4)+screw(360,74)+screw(367,110);
        mag='M153 98L194 104L182 168H153L155 139Z';
      }else if(carbine){
        barrel=rect(29,70,83,12,metal,3)+rect(25,66,48,22,metal,3)+rect(67,66,4,22,t)+
          rep(3,i=>rect(30+7*i,68,4,18,BLACK,1));
        butt=rect(278,65,66,21,metal)+platePart('M295 60H375V119H361L329 93L296 87Z')+
          rect(372,59,12,65,metal,3)+rect(308,68,55,12,BLACK,3)+screw(351,95)+rect(286,62,7,28,GUN);
        mag='M174 91H210L200 152L157 146Z';
      }
      let x=scout?105:vector?117:carbine?93:dmr?81:compact?99:long?120:73;
      body=barrel+butt+grip+trigger+path(mag,metal)+path(mag,plate,'opacity=".65"')+path(mag,bevel)+
        (vector?rep(3,i=>rect(159+i*7,116,3,45,BLACK,1))+rect(151,161,33,6,GUN):
          carbine?rep(5,i=>path('M'+(178+i*6)+' 105l-10 34h4l10 -34Z',BLACK))+path('M157 141L201 147L199 153L155 147Z',metal):
          compact?rep(3,i=>rect(181+i*7,108,3,48,BLACK,1))+rect(174,158,31,8,GUN):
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
      if(vector) body+=platePart('M121 82H230L211 132L166 123L138 108Z')+
        path('M135 89H208L193 114L154 106Z',metal)+rep(5,i=>path('M'+(147+10*i)+' 92h5l-4 12h-5Z',BLACK))+
        path('M112 87H132L122 131H107Z',GUN)+rect(105,126,21,7,metal,1)+rect(174,49,66,9,BLACK)+
        path('M190 51V30H220L234 51Z',metal)+rect(189,30,6,18,t)+screw(212,41,5)+
        screw(207,106)+screw(162,112);
      else if(carbine)body+=rect(172,47,83,8,BLACK)+
        path('M190 49L195 18H230L246 32V48Z',metal)+path('M202 24H226L237 34V42H200Z','#78c2ee')+
        rect(191,19,4,22,a)+screw(225,45,4)+rect(108,91,36,9,metal)+platePart('M110 97L136 97L128 123L113 118Z')+
        rect(96,56,59,7,b)+rep(4,i=>rect(99+i*13,57,9,4,t,1));
      else if(scout)body+=rect(159,47,100,7,GUN,2)+rect(168,35,15,14,metal)+rect(231,35,15,14,metal)+
        rect(115,20,165,17,metal,4)+rect(123,14,40,29,plate,4)+rect(120,14,6,29,a)+rect(131,14,6,29,GUN)+
        rect(245,14,34,29,metal,3)+rect(245,15,6,27,t)+rect(195,8,15,20,metal)+screw(203,30,10)+
        path('M109 87H125L81 132H73Z',GUN)+path('M109 87H119L149 128H140Z',GUN)+screw(116,93,5);
      else if(dmr) body+=rect(172,44,87,10,GUN,2)+rect(189,35,49,12,metal,2)+
        rect(160,20,96,23,metal,4)+rect(150,16,25,31,plate,2)+rect(150,16,25,31,bevel,2)+
        rect(147,16,6,31,BLACK,1)+rect(243,17,21,29,metal,2)+rect(239,18,5,27,a)+
        rect(191,11,17,16,metal,2)+dot(200,31,12,GUN)+screw(200,31,7)+
        rect(102,90,36,9,GUN,3)+rect(110,97,9,24,metal,1)+screw(115,97);
      else if(long) body+=rect(172,33,16,21,GUN)+rect(228,33,16,21,GUN)+
        rect(135,21,139,18,metal)+path('M121 12L152 12L175 22V37L152 47H121Z',metal)+
        rect(119,11,9,37,BLACK,2)+rect(132,12,5,35,a)+rect(247,17,37,25,metal,2)+
        rep(3,i=>rect(262+i*6,16,3,27,BLACK))+rect(192,13,20,29,GUN)+dot(202,29,12,BLACK)+dot(202,29,7,EDGE)+
        rect(217,21,6,18,a)+rect(263,78,32,5,GUN)+dot(294,81,6,metal);
      else body+=rect(214,47,51,8,BLACK,1)+rect(221,41,39,8,metal,1)+
        path('M217 47L218 28H232L251 41V47Z',GUN)+rect(216,28,4,15,a)+dot(238,42,5,BLACK)+dot(238,42,3,EDGE);
    }
    if(premium(s)&&type!=='knife'&&type!=='gloves') {
      const positions={burst:[199,111,.8],heavy:[227,116,.83],pistol:[199,111,.78],shotgun:[356,98,.97],lmg:[181,126,1.26]};
      body+=emblem(...(positions[type]||[260,80,.92]));
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 420 180" aria-hidden="true">'+defs+'<g transform="'+trans+'">'+body+'</g></svg>';
  }

  // The weapon is a separate, short-range perspective pass. Rasterize the
  // static parts only when a skin, aim position, or render resolution changes.
  let buffer, previous = '', muzzle;
  const left=-475, top=-60, width=1275, height=672;
  function model(g,type,skin,gloves,ads,layer) {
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
    const gilt=(s,x,y,u,v)=>fade(x,y,u,v,...alloy(s));
    function emblem(s,x,y,k) {
      g.save();g.translate(x,y);g.scale(k,k);
      crest(s,(c,v)=>poly(c,...v));
      g.restore();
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
    const print=layer==='hand'?null:pattern(skin),handPrint=layer==='blade'?null:pattern(gloves);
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
      poly(premium(gloves)?gilt(gloves,-30,37,-40,69):GUN,-33,34,-1,37,-3,74,-41,70);
      poly(d,-28,39,-6,42,-9,61,-33,57);
      poly(BLACK,-24,42,-10,44,-12,56,-29,54);
      poly(SHADOW,-43,26,-46,-22,-22,-60,18,-70,50,-39,53,7,30,45,-8,50);
      poly(handPrint,-39,24,-41,-21,-21,-54,17,-67,46,-36,46,6,25,40,-9,43);
      poly(fade(-29,-54,25,32,'#ffffff2e','#0f131630','#080b18ab'),-39,24,-41,-21,-21,-54,17,-67,46,-36,46,6,25,40,-9,43);
      for(let j=0;j<4;j++) {
        g.save();g.translate(-38+19*j,-23-Math.sin(j*.9)*13);g.rotate(.15);
        poly(BLACK,-2,7,-4,-27,6,-34,17,-31,20,9,10,13);
        poly(c,0,4,-2,-24,5,-30,13,-29,18,7,10,11);
        poly(premium(gloves)?gilt(gloves,-1,-18,18,-14):fade(-1,-18,18,-14,EDGE,GUN,BLACK),0,-4,0,-15,5,-20,13,-20,16,-14,16,-4,10,0);
        poly(d,1,-22,1,-26,13,-26,15,-24,13,-22);
        g.restore();
      }
      poly(GUN,-27,-7,4,-17,27,-4,14,24,-22,20);
      if(premium(gloves)) emblem(gloves,-2,4,1.22);
      else {
        poly(e,-18,2,1,-9,19,0,-2,-3);
        poly(d,-14,8,0,0,15,7,1,6,-6,15);
      }
      poly(BLACK,17,7,20,-18,40,-45,60,-53,67,-40,48,-15,44,3,33,12);
      poly(fade(23,-36,58,-16,tone(c,42),c,tone(c,-44)),21,2,24,-18,42,-44,58,-50,64,-40,44,-17,41,0,33,8);
      poly(d,37,-35,41,-43,58,-32,53,-26);
      g.restore();
    }
    if(layer==='hand'){glove(0,0,1,0);return}
    if(layer==='blade'){
        // Draw the blade around the top of the handle. The live hand motion
        // controls the grip point independently from its orientation.
        poly(BLACK,-15,109,23,105,19,136,-14,139);
        poly(premium(skin)?gilt(skin,-16,116,22,131):EDGE,-14,115,21,111,19,133,-13,137);
        poly(BLACK,-16,-18,16,-18,18,127,-15,133);
        poly(print,-10,-15,12,-16,11,127,-9,131);
        for(let i=0;i<8;i++)poly('#04060999',-14,i*15-9,15,i*15-2,15,i*15+4,-14,i*15-3);
        poly(print,-25,-33,-29,-172,10,-259,23,-214,19,-34);
        poly(fade(-30,-200,20,-64,'#e6f4ff99','#fff1','#080d1b66','#131c2cbb'),-25,-33,-29,-172,10,-259,23,-214,19,-34);
        poly(premium(skin)?gilt(skin,-24,-221,-5,-47):fade(-24,-221,-5,-47,'#ffffff','#7f91acaa','#f1f8ff','#718295'),-25,-33,-29,-172,10,-259,-15,-161,-10,-43);
        poly('#08102387',2,-185,10,-160,9,-53,1,-66);
        poly('#ffffffbe',1,-185,3,-181,3,-66,10,-52,0,-63);
        for(let i=0;i<6;i++)poly(BLACK,12,-114+i*10,20,-117+i*10,20,-111+i*10);
        if(premium(skin)){
          poly(t,-25,-33,-29,-172,10,-259,-25,-170,-22,-48);
          poly(t,3,-170,7,-158,7,-64,3,-70);
        }
        poly(premium(skin)?gilt(skin,0,-52,0,-31):GUN,-53,-52,49,-49,48,-31,-42,-37);
        poly(EDGE,-53,-52,49,-49,42,-44,-47,-45);
        poly(a,-42,-44,31,-41,26,-38,-38,-40);
        if(skin.exclusive){
          poly(a,11,-248,29,-208,27,-146,19,-126,17,-188);
          poly(t,11,-248,30,-208,26,-199,24,-213);
          poly(gilt(skin,-32,-44,52,-42),-45,-48,-60,-85,-30,-57,29,-55,55,-69,44,-45);
        }
        if(premium(skin)) emblem(skin,0,-44,1.05);
        else screw(4,-42,5);
        return;
    }

    const scout=type==='scout',vector=type==='vector',carbine=type==='carbine';
    const burst=type==='burst',side=type==='pistol'||burst,scope=type==='sniper'||scout,short=type==='smg'||vector;
    const muzzleX=burst?90:side?112:type==='heavy'?72:vector?55:carbine?29:short?47:0;
    const pump=type==='shotgun',belt=type==='lmg',dmr=type==='dmr',heavy=type==='heavy';
    const X=(side?73:short?81:heavy?79:belt?99:94)*(1-ads),Y=(side?68:short?82:pump?69:74)+ads*(scope?44:0);
    // x runs from muzzle to shoulder, y is down, z is right.
    const project=(x,y,z)=>[(X+z)*330/(330-x),(Y+y)*330/(330-x)];
    muzzle=project(muzzleX,0,0);
    function tube(x,end,y,r,c) {
      const [x0,y0]=project(x,y,0),[x1,y1]=project(end,y,0);
      let r0=330*r/(330-x),r1=330*r/(330-end);
      let dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
      const nx=dy/len,ny=-dx/len;
      if(!len)return;
      if(premium(skin)&&c===GUN) c=gilt(skin,x1+nx*r1,y1+ny*r1,x1-nx*r1,y1-ny*r1);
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
      const gold=premium(skin)&&(paint===EDGE||paint===GUN&&r>4);
      if(X+l>0) {
        const face=[...p,...u,...b1,...a1];
        if(colored)finishSide(x,end,y,h,l,face);
        else poly(gold?gilt(skin,...p,...a1):tone(paint,-10),...face);
        poly(fade(...p,...a1,'#ffffff12','#09111d24','#050c1f55'),...face);
      }
      const cap=[...p,...q,...v,...u];
      poly(colored?paint:gold?gilt(skin,...p,...q):tone(paint,31),...cap);
      poly(fade(...p,...q,'#ffffff6e','#fff1','#0001'),...cap);
      poly(colored?paint:gold?gilt(skin,...u,...b1):tone(paint,-29),...u,...v,...c1,...b1);
      if(colored) poly('#02091b72',...u,...v,...c1,...b1);
      if(r>3) {
        poly('#ffffff50',...p,...u,...project(end,y+.45,l),...project(x,y+.45,l));
        poly('#ffffff30',...u,...v,...project(end,y+.4,rr),...project(end,y+.4,l));
      }
    }
    if(heavy) {
      glove(X*2.85+58,287,1.56,-.4,true);
      prism(97,231,3,17,12,GUN);
      prism(162,244,10,40,13,BLACK);
      prism(181,243,12,30,14,print);
      glove(X*2.7-39,285,1.44,.45);
      tube(72,91,0,10,GUN);
      prism(82,243,-13,26,15,print);
      prism(84,248,-15,6,12,GUN);
      prism(83,166,-20,8,8,print);
      prism(85,92,-24,5,2,BLACK);
      stud(...project(92,-23,0),2,a);
      for(let i=0;i<5;i++){
        prism(97+i*10,102+i*10,-20.4,1,7,BLACK);
        prism(97+i*10,102+i*10,-9,12,.9,BLACK,-15);
      }
      prism(163,194,-17,4,9,BLACK);
      tube(166,189,-11,6,EDGE);
      prism(191,245,-18,8,12,print);
      for(let i=0;i<6;i++)prism(209+i*5,212+i*5,-8,17,1,BLACK,-15);
      prism(237,247,-21,5,13,BLACK);
      for(let i of [-9,9]) {
        prism(238,247,-28,9,4,GUN,i);stud(...project(247,-24,i),4,t);
      }
      prism(241,245,-10,21,11,GUN);
      prism(243,246,-9,19,9,BLACK);
      let [cx,cy]=project(246,-1,0);
      stud(cx,cy,26,GUN);stud(cx,cy,21,EDGE);stud(cx,cy,15,BLACK);screw(cx,cy,9);
      if(premium(skin)) emblem(skin,cx,cy,1.33);
      for(let i=0;i<4;i++) prism(240,245,14+i*4,2,13,GUN);
      return;
    }
    if(pump) {
      tube(15,161,13,7,BLACK);
      tube(34,150,13,8,GUN);
      tube(0,164,-3,9,GUN);
      tube(11,15,-3,9.5,a);
      prism(23,30,-15,29,9,BLACK);
      prism(25,29,-22,8,2,EDGE);stud(...project(29,-21,0),2,a);
      prism(82,151,1,28,16,print);
      for(let j=0;j<8;j++)prism(85+j*8,89+j*8,2,26,16.3,BLACK);
      glove(X*1.52-35,184,1.17,.54);
      tube(145,299,2,14,print);
      prism(145,296,-8,37,15,print);
      prism(149,298,-12,7,10,GUN);
      prism(152,295,-13,3,7,print);
      prism(173,229,-14,3,8,BLACK);
      for(let j=0;j<8;j++)prism(175+j*7,178+j*7,-15,3,8,GUN);
      prism(154,183,-3,14,1.1,BLACK,-15);
      prism(157,176,0,7,1.5,EDGE,-16);
      prism(176,179,4,6,5,GUN,-20);
      prism(187,231,0,25,2,GUN,-15);
      for(let i=0;i<5;i++) {
        let u=188+i*9;
        prism(u,u+7,-1,25,3.8,premium(skin)?b:'#9b2518',-18);
        prism(u,u+7,-2,6,4,'#e5ad4a',-18);
        prism(u,u+7.5,10,7,4.2,BLACK,-18);
        if(premium(skin)) prism(u,u+7,17,1,4,t,-18);
        stud(...project(u+4,-2,-18),4.6,'#efca71');
        stud(...project(u+4,-2,-18),2.1,'#553420');
      }
      prism(224,233,-20,8,10,BLACK);
      for(const i of [-7,7])prism(224,232,-24,6,2.4,GUN,i);
      prism(236,294,-13,3,1.8,a);
      for(const x of [154,184,236,249])screw(...project(x,1,-15),4);
      return;
    }
    if(side) {
      glove(X*2.9+56,282,1.56,-.44,true);
      if(burst){
        prism(90,122,-11,19,11,print);
        for(let i=0;i<3;i++)prism(94+i*8,98+i*8,-11.8,1,8,BLACK);
        prism(118,170,11,11,9,EDGE);
      }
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
      if(burst){
        for(let i=0;i<3;i++)prism(193+i*6,196+i*6,-15,2,8,a);
        prism(152,188,-15.5,2,5,EDGE);prism(154,185,-16,1,3,BLACK);
        prism(201,226,-17,4,9,print);
      }
      prism(230,239,-17,3,9,BLACK);
      for(let i of [-6,6]) {
        prism(231,239,-21,5,3,GUN,i);stud(...project(239,-19,i),2.6,t);
      }
      prism(239,244,-8,15,8,BLACK);
      prism(242,245,-7,13,7,GUN);screw(...project(245,-1,0),7);
      for(let i=0;i<2;i++)prism(243,245,-6+i*9,2,6,BLACK);
      if(premium(skin)) emblem(skin,...project(245,-1,0),1.2);
      return;
    }
    // Long guns. A sleeve sits behind the barrel. The supporting hand is
    // inserted after the guard and before the receiver to preserve occlusion.
    const start=muzzleX,guard=scout?96:vector?109:carbine?82:scope?101:short?93:dmr?83:64;
    tube(start,start+20,0,7,GUN);
    for(let i=0;i<3;i++)tube(start+3+i*5,start+5+i*5,0,7.2,BLACK);
    tube(start+20,start+23,0,7.3,a);
    tube(start+23,start+(scope?52:24),0,7,GUN);
    tube(start+(scope?52:24),guard+8,0,4,BLACK);
    if(carbine||vector){
      tube(start,start+(vector?39:45),0,10,vector?BLACK:print);
      for(let j=0;j<4;j++)tube(start+j*6,start+j*6+2,0,10.4,GUN);
      tube(start+31,start+35,0,10.3,t);
    }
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
    if(scout){
      prism(92,99,5,39,2.4,GUN,-11);prism(92,99,41,6,3,BLACK,-11);
      prism(92,99,5,51,2.4,GUN,11);prism(92,99,53,6,3,BLACK,11);
    }
    if(vector||carbine){
      prism(guard+9,guard+35,14,9,13,GUN);
      prism(guard+18,guard+28,21,36,9,print);
      prism(guard+16,guard+30,52,6,10,BLACK);
    }
    glove(X*1.65-43,short?216:196,1.12,.54);
    if(vector){
      // Low receiver and vertical lower block.
      prism(149,173,29,60,8,GUN);
      prism(146,175,82,6,10,print);
      prism(147,196,7,48,17,print);
      prism(153,194,44,8,18,GUN);
      for(let j=0;j<4;j++)prism(155+j*8,159+j*8,27,13,1.2,BLACK,-17);
      prism(184,197,17,9,2,t,-17);
      screw(...project(153,21,-18),4);
    }
    if(belt) {
      prism(142,210,9,73,28,BLACK);
      prism(146,207,14,63,29,print);
      for(let j=0;j<6;j++)prism(150+j*9,155+j*9,24,51,1.5,GUN,-29);
      prism(141,210,10,10,30,GUN);
      prism(143,210,72,8,30,GUN);
      prism(150,296,-20,44,19,print);
      prism(150,296,-23,8,16,GUN);
      prism(155,294,-25,4,13,print);
      prism(163,203,-17,16,2,BLACK,-20);
      for(let i=0;i<8;i++){
        let x=170+i*5.5,z=-19-Math.sin(i*.22)*19,y=-7+i*i*.62;
        prism(x,x+5,y,6,12,'#b4843e',z);
        prism(x,x+5.4,y-.6,7,4,GUN,z);
        stud(...project(x+2,y+2,z-12),7,'#70512a');
        stud(...project(x+2,y+1,z-12.6),5.5,'#ecc777');
        stud(...project(x+2,y+1,z-13),2.2,'#674b2e');
      }
      prism(198,225,-30,6,16,BLACK);
      for(let i of [-12,12])prism(212,224,-44,16,3,GUN,i);
      let [cx,cy]=project(223,-37,0);
      stud(cx,cy,23,BLACK);stud(cx,cy,19,premium(skin)?a:EDGE);stud(cx,cy,15,'#152131');stud(cx,cy,4,premium(skin)?t:a);
      prism(236,260,-26,5,16,GUN);
      prism(238,258,-27,4,11,BLACK);
      for(let j=0;j<5;j++)prism(239+j*4,241+j*4,-28,2,9,GUN);
      for(let j=0;j<4;j++)prism(224+j*9,228+j*9,-15,21,1,GUN,-19);
      for(let x of [157,216,259])screw(...project(x,-12,-20),5);
      return;
    }
    if(!vector) {
      const length=scout?36:carbine?55:70;
      prism(155,200,11,length,9,BLACK);
      prism(157,195,23,length-7,10,print);
      for(let i=0;i<3;i++)prism(163+i*10,167+i*10,28,length-18,1,BLACK,-10);
      if(carbine)prism(155,197,65,6,11,GUN);
    }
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
    if(scout){
      // Short high-mounted illuminated scope with independent elevation drum.
      for(const x of [162,206])prism(x,x+10,-31,13,9,GUN);
      tube(119,149,-42,15,print);
      tube(121,126,-42,16,GUN);tube(137,141,-42,15.3,t);
      tube(149,201,-42,10,BLACK);tube(158,164,-42,11,GUN);
      prism(172,187,-62,15,8,GUN);
      for(let j=0;j<4;j++)prism(173+4*j,175+4*j,-62.5,4,8.5,BLACK);
      screw(...project(180,-42,-11),13);
      tube(201,218,-42,14,print);tube(210,214,-42,14.4,a);
      tube(218,222,-42,15,BLACK);
      const [cx,cy]=project(222,-42,0);
      stud(cx,cy,46,BLACK);stud(cx,cy,43,premium(skin)?t:EDGE);stud(cx,cy,40,GUN);
      stud(cx,cy,35,fade(cx-8,cy-33,cx+8,cy+34,'#afecf8','#3d5d73','#15192c','#456982'));
      poly('#ffffff66',cx-27,cy-13,cx-17,cy-25,cx+16,cy-22,cx-12,cy-19);
      poly('#eef9ff88',cx-32,cy-1,cx+32,cy-1,cx+32,cy+1,cx-32,cy+1);
      poly('#eef9ff88',cx-1,cy-32,cx+1,cy-32,cx+1,cy+32,cx-1,cy+32);
      stud(cx,cy,3,'#ff5534');
    }else if(carbine){
      // Arched reflex hood, tinted pane and segmented horseshoe reticle.
      prism(186,221,-25,7,14,print);
      for(const z of [-12,12])prism(190,201,-46,25,2.4,GUN,z);
      const [x,y]=project(217,-38,0);
      const hood=[x-35,y+32,x-35,y-30,x-27,y-38,x+27,y-38,x+35,y-30,x+35,y+32];
      poly(fade(x-24,y-31,x+29,y+31,'#f8f6e8aa','#63c7e686','#12364ec7'),...hood);
      g.lineWidth=12;g.strokeStyle=SHADOW;g.stroke();g.lineWidth=5;g.strokeStyle=premium(skin)?t:EDGE;g.stroke();
      poly('#f2ffff70',x-24,y-31,x+22,y-31,x-20,y-25,x-28,y-18);
      g.beginPath();g.arc(x,y,10,.4,Math.PI*2-.4);g.strokeStyle='#ff6553';g.lineWidth=2;g.stroke();
      stud(x,y,2,'#fff479');prism(207,222,-28,6,12,GUN);
      prism(223,235,-24,5,12,print);
    }else if(vector){
      prism(188,226,-25,7,13,print);
      prism(193,208,-37,14,10,GUN);
      const [x,y]=project(219,-34,0);
      stud(x,y,32,BLACK);stud(x,y-1,29,premium(skin)?a:EDGE);stud(x,y,26,GUN);
      stud(x,y,21,fade(x-10,y-19,x+13,y+20,'#ffe5ab','#9a504c','#1d2638'));
      poly('#fff4c980',x-17,y-5,x-8,y-16,x+6,y-16,x-7,y-12);
      stud(x,y,3,'#fc926c');stud(x,y,1.5,'#fff4bf');
      prism(218,227,-27,7,15,BLACK);
      for(const z of [-12,12])screw(...project(227,-25,z),4);
    }else if(dmr) {
      prism(164,224,-27,9,12,BLACK);
      tube(148,162,-36,14,print);
      tube(162,168,-36,14.4,GUN);
      tube(168,196,-36,11,BLACK);
      prism(177,191,-55,9,7,GUN);
      screw(...project(184,-36,-12),14);
      tube(196,215,-36,13,print);
      tube(215,218,-36,13.2,a);
      tube(218,225,-36,13,BLACK);
      const [cx,cy]=project(225,-36,0);
      stud(cx,cy,42,BLACK);stud(cx-1,cy-1,39,premium(skin)?a:EDGE);stud(cx,cy,36,SHADOW);
      stud(cx,cy,32,fade(cx-15,cy-32,cx+20,cy+32,'#d7c587','#634233','#2f2029','#a3613d'));
      poly('#eaeee79c',cx-23,cy-11,cx-13,cy-23,cx+9,cy-23,cx-15,cy-18);
      poly('#ffda61',cx-14,cy+6,cx,cy-4,cx+14,cy+6,cx,cy+1);
      prism(225,234,-24,5,12,BLACK);
    } else if(scope) {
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
      stud(cx,cy,67,SHADOW);stud(cx,cy-2,64,premium(skin)?a:EDGE);stud(cx,cy,61,BLACK);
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
      g.lineWidth=10;g.strokeStyle=SHADOW;g.stroke();g.lineWidth=4;g.strokeStyle=premium(skin)?a:GUN;g.stroke();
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
      poly(premium(skin)?a:z<0?EDGE:GUN,...bevel);
      for(let i=0;i<5;i++){
        let u=257+i*8;
        poly(z<0?t:BLACK,...project(u,-14.5,z*15.4),...project(u+4,-14.5,z*15.4),...project(u+4,-17.5,z*11.6),...project(u,-17.5,z*11.6));
      }
    }
    for(let j=0;j<5;j++)prism(256+j*6,259+j*6,-10,14,.8,BLACK,-16);
    if(scout) {
      prism(231,246,-9,4,10,BLACK,-18);
      stud(...project(246,-7,-29),16,GUN);stud(...project(246,-8,-29),13,EDGE);
      screw(...project(246,-6,-29),10);
    }else if(carbine||vector){
      prism(243,262,-16,11,2,BLACK,-16);
      for(let j=0;j<3;j++)prism(245+j*6,247+j*6,-15,8,1.3,a,-18);
    }
    screw(...project(252,-6,-16.3),6);
    if(premium(skin)&&!skin.neymris&&X>24)emblem(skin,...project(233,12,-16),Math.min(1.25,X/65));
  }

  // Cache the moving wrist and blade separately. A grip is shared by the two
  // hands. Only the light sweep is painted dynamically over the blade edge.
  const hand={x:-210,y:-76,w:284,h:580},blade={x:-65,y:-268,w:130,h:414};
  const sat=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{x=sat(x);return x*x*(3-2*x)};
  const stamp=s=>s.base+s.accent+s.trim+s.pattern+(s.neymris?'N':s.atlas?'A':s.franklin?'F':s.exclusive?'X':'');
  function prepare(part,layer,scale,skin,gloves){
    const id=stamp(layer==='hand'?gloves:skin)+'_'+scale;
    if(id===part.id)return;
    const c=part.canvas||(part.canvas=document.createElement('canvas'));
    c.width=Math.ceil(part.w*scale);c.height=Math.ceil(part.h*scale);
    const g=c.getContext('2d');
    g.scale(scale,scale);g.translate(-part.x,-part.y);
    model(g,'knife',skin,gloves,0,layer);
    part.id=id;
  }
  function drawBlade(ctx,scale,type,skin,gloves,age,bob,wave,swing,kick,dip){
    prepare(hand,'hand',Math.min(2,scale*1.35),skin,gloves);
    if(type==='knife')prepare(blade,'blade',scale,skin,gloves);
    const lift=1-ease(age/.32),turn=1-ease((age-.05)/.33);
    const catchPose=Math.sin(Math.PI*sat((age-.28)/.31));
    const arc=Math.sin(Math.PI*sat(age/.48)),cut=Math.sin(Math.PI*sat(swing));
    function wrist(x,y,angle,size){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      ctx.scale(size,Math.abs(size));ctx.drawImage(hand.canvas,hand.x,hand.y,hand.w,hand.h);ctx.restore();
    }
    wrist(-208-28*cut-17*arc-10*bob,256+26*cut+128*lift-22*arc+wave+100*dip,.39+.12*arc+.13*cut,1.08);
    // The wrist leads the blade and counter-rotates a little at the catch.
    const x=273-342*cut-48*lift-60*arc+13*catchPose+kick*14;
    const y=239+228*lift-64*arc+10*catchPose-45*cut-wave+147*dip;
    const roll=-.36-.61*turn+.13*catchPose-.57*cut+.4*dip+bob*.028;
    if(type==='knife'){
      ctx.save();
      ctx.translate(x,y);
      const angle=.58-turn*3.12+catchPose*.24-1.51*cut+dip*.25;
      ctx.rotate(angle);
      // The foreshortening is maximal when the thin spine points at the eye.
      ctx.scale(1-.48*Math.sin(Math.PI*turn),1);
      ctx.translate(-7,-27);
      ctx.drawImage(blade.canvas,blade.x,blade.y,blade.w,blade.h);
      const gleam=(age-.26)/.29;
      if(gleam>0&&gleam<1){
        const u=-20+20*gleam,v=-55-174*gleam;
        const shine=ctx.createRadialGradient(u,v,0,u,v,26);
        shine.addColorStop(0,'#ffffff');shine.addColorStop(.28,'#fff8d58a');shine.addColorStop(1,'#ffffff00');
        ctx.fillStyle=shine;ctx.fillRect(u-26,v-26,52,52);
        ctx.beginPath();ctx.moveTo(u-16,v);ctx.lineTo(u,v-3);ctx.lineTo(u+14,v);
        ctx.lineTo(u,v+3);ctx.closePath();ctx.fillStyle='#fffeeedd';ctx.fill();
      }
      ctx.restore();
    }
    wrist(x,y,roll,-1.36);
  }
  let equipped='',equippedAt=0,lastTime=-1;
  function equip(){equipped=''}
  function draw(ctx,w,h,state) {
    if(!w||!h) return;
    const {type='rifle',time=0,bob=0,kick=0,flash=0,reload=0,swing=0,skin=fallback,gloves=fallback}=state;
    const ads=Math.max(0,Math.min(1,state.ads||0));
    const unit=h/720,scale=Math.max(.7,Math.min(2,Math.ceil(unit*4)/4));
    const id=type+stamp(skin)+stamp(gloves), now=performance.now()/1000;
    if(id!==equipped||time<lastTime-.25){equipped=id;equippedAt=now}
    lastTime=time;
    // Keep movement and equip animation fluid even on a lower-rate remote simulation.
    const age=now-equippedAt;
    if((kick>0||swing>0||ads>.15||reload>0)&&age<.6)equippedAt=now-1;
    const elapsed=now-equippedAt;
    const dip=Math.sin(Math.PI*reload),wave=(1-.84*ads);
    const stride=Math.sin(now*8)*bob;
    const dx=stride*11*wave+kick*7;
    const dy=(Math.sin(now*2.1)*2.1+Math.cos(now*16)*6*bob)*wave;
    if(type==='knife'||type==='gloves'){
      ctx.save();ctx.translate(w*.5+dx*unit,h*.5+dy*unit);ctx.scale(unit,unit);
      drawBlade(ctx,scale,type,skin,gloves,elapsed,stride,Math.cos(now*8)*5*bob,swing,kick,dip);
      ctx.restore();return;
    }
    const key=id+scale+'_'+Math.round(ads*32);
    if(key!==previous) {
      if(!buffer)buffer=document.createElement('canvas');
      const W=Math.ceil(width*scale),H=Math.ceil(height*scale);
      if(buffer.width!==W||buffer.height!==H) { buffer.width=W;buffer.height=H; }
      const g=buffer.getContext('2d');
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
      g.scale(scale,scale);g.translate(-left,-top);
      muzzle=null;model(g,type,skin,gloves,ads); previous=key;
    }
    const light=type==='pistol'||type==='burst'||type==='vector'||type==='smg';
    const heavy=type==='lmg'||type==='sniper'||type==='shotgun';
    const t=elapsed/(light?.34:heavy?.51:.43);
    const rise=1-ease(t*1.38),arc=Math.sin(Math.PI*sat(t));
    const settle=Math.sin(Math.PI*sat((t-.45)/.55));
    const force=type==='heavy'||type==='shotgun'?1.75:1;
    const travelX=dx-53*rise-43*arc+18*settle-47*dip;
    const travelY=dy+dip*128+kick*10+rise*225-18*settle;
    ctx.save();ctx.translate(w*.5+travelX*unit,h*.5+travelY*unit);ctx.scale(unit,unit);
    // Pivot around the shoulder rather than the centre of the screen.
    const angle=kick*.062*force+dip*.46-.47*rise-.16*arc+.09*settle+stride*.016*wave;
    ctx.translate(200,280);ctx.rotate(angle);ctx.translate(-200,-280);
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
  window.Armory={icon,draw,equip};
})();
