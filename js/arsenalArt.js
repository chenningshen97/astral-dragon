// The blade, grip, tassel, projectile and impact share a five-colour enamel
// ramp. All metallic and atmospheric gradients are baked at preload.
const { PI,sin,cos,min,max,atan2 }=Math;
const turn=PI*2;
const palette=[
  ["#402265","#6656e9","#74d8ff","#fbf9ff","#cea2ff"],
  ["#471534","#c32248","#ff7458","#fff3ad","#ffb2db"],
  ["#0a3154","#087d89","#4be2d9","#e8fff5","#e8cf82"],
  ["#2f1661","#6837db","#bf8aff","#fff3fd","#6deeff"],
  ["#631032","#dc401f","#ffb341","#fffdc9","#ffe065"],
];
const cache=[];
function plate(w,h,x=0,y=0,scale=2){
  const canvas=document.createElement("canvas");
  canvas.width=w*scale;canvas.height=h*scale;
  const c=canvas.getContext("2d");
  c.setTransform(scale,0,0,scale,scale*x,scale*y);
  c.lineCap=c.lineJoin="round";
  return c;
}
function highlight(c,x,y,r){
  c.beginPath();c.moveTo(x,y-r);
  c.quadraticCurveTo(x+r*.07,y-r*.1,x+.73*r,y);
  c.quadraticCurveTo(x+r*.07,y+r*.1,x,y+r);
  c.quadraticCurveTo(x-r*.07,y+r*.1,x-.73*r,y);
  c.quadraticCurveTo(x-r*.07,y-r*.1,x,y-r);
  c.fill();
}
function enamel(c,p,fill,key,width=2){
  const shape=new Path2D(p);
  c.fillStyle=fill;c.fill(shape);
  if(key){c.lineWidth=width;c.strokeStyle=key;c.stroke(shape);}
}
function ramp(c,x,y,w,h,tones){
  const g=c.createLinearGradient(x,y,w,h);
  for(let i=0;i<tones.length;i++)g.addColorStop(i/(tones.length-1),tones[i]);
  return g;
}
function model(i){
  const c=plate(276,130,54,65,2.25);
  const [ink,deep,hue,shine,silk]=palette[i];
  const gold=ramp(c,0,-13,0,19,["#ffea9f","#c4793e","#fff1bf","#eb994b","#723e53"]);
  const blade=ramp(c,19,0,183,0,[deep,hue,shine,hue,deep,hue,shine]);
  const edge=ramp(c,0,-15,0,19,[shine,hue,deep,ink,silk]);
  const mount=(path,f=blade)=>{
    enamel(c,path,f,shine,5.5);
    enamel(c,path,f,ink,2.8);
  };
  const paint=(path,f=shine)=>enamel(c,path,f);
  if(i===1){
    // Twin swallow knives. The second foil has its own pivot and crosses
    // under the main edge on the return cut.
    mount("M-5 -8L22 -13L52 -14Q98 -14 134 -39Q126 -15 98 -1L107 -1Q86 15 55 13L60 18Q21 19 -5 8Z");
    paint("M8 2Q76 10 119 -23Q95 3 65 7L77 8Q49 14 8 6Z",deep);
    paint("M6 -4Q82 -2 129 -32Q85 3 32 1Z");
    paint("M44 11Q82 12 102 1Q86 15 44 11Z");
    mount("M1 -3Q13 -22 38 -21L21 -12L27 -6L17 -7L31 11L25 10L39 26Q15 22 1 4Z",gold);
    enamel(c,"M18 -3L45 -1L13 6L0 -3Z",hue,ink);
  }else if(i===2){
    mount("M-9 -7H126V7H-9L-2 0Z",edge);
    paint("M-2 -5H120V-1H-2Z",shine);
    for(let j=21;j<=96;j+=18){
      c.save();c.translate(j,0);
      paint("M-7 -6H2L9 0L2 6H-7L0 0Z",gold);
      c.restore();
    }
    mount("M81 0L108 -9L100 -17L125 -11L143 -17L138 -12L204 0L138 12L143 17L125 11L100 17L108 9Z");
    paint("M96 0L137 -10L200 0L139 10Z",edge);
    paint("M122 0L138 -8L200 0L139 2Z");
    paint("M103 -1L128 -20L119 -5L141 0L119 6L128 22Z",gold);
    enamel(c,"M99 0L114 -8L126 0L114 8Z",deep,ink);
    paint("M102 -2L113 -6L118 -1L113 1Z",shine);
    for(const sign of [-1,1]){
      c.save();c.scale(1,sign);
      mount("M102 -5Q84 -11 71 -21L76 -15L49 -21Q73 -4 99 -2Z",gold);
      c.restore();
    }
    paint("M79 8Q57 27 9 13Q53 21 56 11Q9 11 4 8Q53 30 86 7Z",silk);
  }else{
    mount("M-6 -8L74 -9L105 -14L123 0L105 14L74 9L-6 8Z",edge);
    paint("M-6 -5L92 -7L92 -3H-6Z");
    mount("M68 0C108 -8 88 -57 161 -45L136 -39Q154 -39 171 -31Q124 -37 117 0Q124 37 171 31Q154 39 136 39L161 45C88 57 108 8 68 0Z",gold);
    mount("M15 0Q71 -3 85 -32Q84 -14 111 -9L101 0L111 9Q84 14 85 32Q71 3 15 0Z",blade);
    paint("M40 -1L83 -17L79 -4L113 0L81 6L85 21Z",deep);
    paint("M55 0L81 -7L101 0L76 3Z");
    mount("M127 0L150 -24L174 0L150 24Z",edge);
    paint("M129 0L150 -23L153 3L150 20Z",hue);
    paint("M145 -13L150 -22L153 0L171 0L153 4L150 19L147 3L132 0L147 -2Z");
    mount("M172 0L186 -9L200 0L186 9Z",gold);
  }
  c.fillStyle=shine;
  highlight(c,i===1?83:i===2?113:142,i===3?-11:-4,8);
  return c.canvas;
}
function plume(i){
  const c=plate(370,280,82,140,1.25);
  const [ink,deep,hue,shine,silk]=palette[i];
  const body=ramp(c,2,-115,168,85,[deep+"00",deep+"5c",hue+"dd",shine,hue+"aa",silk+"1c"]);
  const light=ramp(c,-58,0,250,0,[deep+"00",hue+"80",shine,hue+"bb",silk+"10"]);
  c.shadowBlur=12;c.shadowColor=hue;
  if(i===2){
    enamel(c,"M-53 0Q69 -28 144 -12L116 -29L270 0L121 28L152 12Q51 24 -53 0Z",light);
    c.shadowBlur=5;
    enamel(c,"M-40 -38Q53 40 158 16Q119 49 10 7Q72 37 83 22Q26 17 -40 -38Z",shine);
    enamel(c,"M-7 37Q85 -36 148 -16L126 -26Q52 -36 -7 37Z",silk);
    enamel(c,"M9 -2L195 -5L271 0L190 5L9 2L146 1Z",shine);
    enamel(c,"M0 -45L109 -25L84 -43L217 -10L103 -27L132 -18Z M23 27L201 11L150 24Z",hue);
    enamel(c,"M151 -20L175 -24L193 -13L174 -15Z M71 50L119 39L97 49Z",shine);
    c.fillStyle=shine;
    highlight(c,148,-19,14);highlight(c,207,7,7);highlight(c,42,27,9);
  }else{
    enamel(c,"M-53 -122C154 -127 215 -23 108 74Q124 57 124 42Q66 122 -47 111C146 64 135 -81 -53 -122",body);
    enamel(c,"M-18 -123C169 -106 200 12 94 88L118 58Q151 12 129 -34Q98 -104 -18 -123",shine);
    enamel(c,"M5 -96Q115 -59 103 6Q99 52 18 99C135 37 131 -60 5 -96Z",silk);
    enamel(c,"M-13 -105Q90 -95 117 -54Q65 -97 -13 -105Z M129 80Q192 28 165 -32Q189 23 129 80Z",hue);
    enamel(c,"M89 68L112 57L80 81L87 69L40 97Z",shine);
  }
  return c.canvas;
}
function seal(i){
  const c=plate(320,320,160,160,1.5);
  const [ink,deep,hue,shine,silk]=palette[i];
  const shade=c.createRadialGradient?.(0,0,2,0,0,149);
  if(shade){
    shade.addColorStop(0,hue+"11");shade.addColorStop(.64,deep+"2e");
    shade.addColorStop(.87,hue+"66");shade.addColorStop(.96,deep+"34");shade.addColorStop(1,deep+"00");
    c.fillStyle=shade;c.fillRect(-150,-150,300,300);
  }
  for(let j=0;j<8;j++){
    c.rotate(PI/4);
    c.strokeStyle=hue;c.lineWidth=2.5;
    c.beginPath();c.arc(0,0,139,.078,.66);c.stroke();
    enamel(c,"M0 -147L9 -129L0 -113L-9 -129Z",deep,shine);
    c.fillStyle=shine;highlight(c,0,-133,8);
    enamel(c,"M-35 -129Q-21 -126 -6 -107Q-17 -115 -35 -129Z M35 -129Q21 -126 6 -107Q17 -115 35 -129Z",silk);
    c.strokeStyle=shine;c.lineWidth=1.25;
    c.beginPath();c.arc(0,0,123,.14,.64);c.stroke();
    c.beginPath();c.moveTo(0,-112);c.lineTo(78,-78);c.lineTo(41,-42);c.closePath();c.stroke();
  }
  return c.canvas;
}
function missile(i){
  const c=plate(120,72,78,36,1.5);
  const [ink,deep,hue,shine,silk]=palette[i];
  c.shadowColor=hue;c.shadowBlur=13;
  enamel(c,"M-71 5L-17 -6L4 -16L23 0L4 16L-16 7L-53 13L-27 4Z",ramp(c,-75,0,17,0,[deep+"00",deep,hue,shine]));
  c.fillStyle=shine;highlight(c,2,0,22);
  c.fillStyle=silk;highlight(c,-22,-7,8);
  return c.canvas;
}
// Floating bronze, lacquer and carnelian crest for the Nian companion.
function sunCrest(){
  const c=plate(172,110,86,46,1.5);
  const gold=ramp(c,0,-36,0,35,["#ffe6a7","#ffa844","#fff7c3","#d75926","#ffda81"]);
  const red=ramp(c,0,-29,0,34,["#ffcc3b","#ad182f","#ff5446","#fff77a"]);
  c.shadowBlur=8;c.shadowColor="#ff9933";
  for(let side=0;side<2;side++){
    c.save();if(side)c.scale(-1,1);
    enamel(c,"M2 12Q31 11 47 4Q73 -4 77 -24Q52 -7 41 -13Q26 -19 36 -28Q10 -26 19 -3Q5 -1 2 12Z",gold,"#a6313f",2);
    enamel(c,"M12 10Q51 2 65 -12Q32 3 26 -12Q30 -3 12 10Z",red);
    enamel(c,"M28 13Q46 7 67 9Q48 13 33 32Q36 16 28 13Z",gold,"#ab2542",1.6);
    c.fillStyle="#fffed2";highlight(c,49,13,6);
    enamel(c,"M58 18L62 30L58 45L54 30Z",red,"#ffdf96");
    c.restore();
  }
  enamel(c,"M0 -41Q6 -27 16 -18L12 -7L23 2Q3 17 0 30Q-3 17 -23 2L-12 -7L-16 -18Q-6 -27 0 -41Z",gold,"#a43843",2.5);
  enamel(c,"M0 -29L10 -1L0 16L-10 -1Z",red,"#a34931");
  c.fillStyle="#fffacd";highlight(c,0,-4,10);
  return c.canvas;
}
export function bakeArsenal(){
  if(cache.length||typeof Path2D==="undefined")return;
  for(let w=0;w<5;w++)cache.push({blade:w&&w!==4?model(w):null,plume:plume(w),seal:seal(w),bolt:missile(w)});
  cache[4].crest=sunCrest();
}
// Second hilt, measured independently from the dominant grip in each
// 314px source cell. Back-facing and two-handed poses hide the far knife.
const offGrips = {
  lumi:[[155,182,2.56],[181,193,2.44],[186,190,2.66],[187,188,2.43],
    [213,174,-.87],[208,176,-.84],[205,176,-.86],[208,180,-.84]],
  combat:[[156,165,.75],[173,180,2.58],[193,173,2.61],[182,190,2.72],
    [177,251,2.95],[189,175,2.45],null,null,null,null,
    [173,184,2.72],[165,243,2.86],[126,116,-2.7],[282,194,-.62]],
  follow:[[156,170,.86],[127,175,2.83],[169,229,2.63],[184,116,2.58],
    [171,202,2.77],[182,150,2.39],null,[80,200,2.3],null,null,
    [155,221,2.62],[164,249,2.68],null,[144,175,.49],null,[93,201,2.5]]
};
export function drawForm(c,pose,p,lite,sheet,index){
  const w=p?.ars?.weapon;
  if(!w||!cache[w]?.blade||pose.curved)return false;
  const model=cache[w].blade;
  const pulse=lite?0:sin(p.starAngle||0);
  const progress=p.attack?1-p.attack/p.total:0;
  if(w===1){
    const point=offGrips[sheet]?.[index];
    if(point){
      c.save();
      c.translate(point[0],point[1]);
      c.rotate(point[2]+(lite?0:.13*sin(turn*progress)));c.scale(.82,-.85);
      c.drawImage(model,-54,-65,276,130);c.restore();
    }
  }
  c.save();c.translate(pose.x,pose.y);c.rotate(pose.angle);
  const k=pose.short?.87:1;
  c.scale(k,k);
  c.drawImage(model,-54,-65,276,130);
  if(!lite&&w===3){
    c.fillStyle="#fffcef";highlight(c,150,0,11+4*pulse);
    c.fillStyle="#71f2ff";highlight(c,150+24*pulse,13*cos(p.starAngle||0),3);
  }
  c.restore();
  return true;
}

function ring(c,w,x,y,r,a,f=.58){
  c.save();c.translate(x,y);c.scale(1,f);c.rotate(a);
  c.drawImage(cache[w].seal,-r,-r,2*r,2*r);
  c.restore();
}
export function drawResonance(c,p,t,cub,lite){
  if(!cache.length||!p.ars)return;
  const a=p.ars;
  if(a.guard>0||a.link>0){
    c.save();
    c.globalAlpha=min(1,max(a.guard,a.link)*4)*(lite?.45:.76);
    ring(c,a.weapon,p.x,p.y,55,lite?0:-t*2,.42);
    c.restore();
  }
  if(a.evolve>0&&(cub||p.mounted)){
    const x=p.mounted?p.x:cub.x,y=p.mounted?p.y:cub.y;
    c.save();c.globalAlpha=min(1,a.evolve*2);
    ring(c,4,x,y,p.mounted?86:54,lite?0:t*.7,.33);
    if(cub&&!p.mounted){
      const hop=(cub.hop||0)*14;
      const altitude=cub.pose===2?76:92;
      const float=lite?0:3*sin(t*3.4);
      c.drawImage(cache[4].crest,x-40+7*cub.face,y-altitude-23-hop-float,80,51);
    }
    if(!lite)for(let i=0;i<8;i++){
      const k=(t*.81+i/8)%1;
      c.fillStyle=i%2?"#ff8260":"#fff6a9";
      highlight(c,x+sin(i*7+t)*(p.mounted?77:46),y-93*k,6*sin(PI*k));
    }
    c.restore();
  }
  const s=a.skill;
  if(s.life<=0)return;
  c.save();
  c.globalAlpha=min(1,s.life*4)*(lite?.56:.9);
  if(s.weapon===3){
    ring(c,3,s.x,s.y,148,lite?0:-s.age*1.4);
    const phase=(s.age/.43)%1;
    if(!lite&&s.index<4){
      const x=s.x+50*cos(s.age*13),y=s.y-234*(1-min(1,phase/.38));
      c.save();c.translate(x,y-31);c.rotate(1.85);c.scale(1.45,1.45);
      c.drawImage(cache[3].bolt,-78,-36,120,72);c.restore();
    }
  } else if(s.weapon===1||s.weapon===4){
    ring(c,s.weapon,s.x,s.y,lerp(72,180,min(1,s.age*3)),lite?0:s.age*4.3);
  }else if(s.index===0){
    ring(c,2,s.x+80*s.dx,s.y-32+80*s.dy,58,s.age*4);
  }
  c.restore();
}
const lerp=(a,b,f)=>a+(b-a)*f;
function sweep(c,img,u,scale){
  c.save();c.rotate((u-.32)*.69);c.scale(scale,scale*.82);
  c.drawImage(img,-82,-140,370,280);
  c.restore();
}
function finisher(c,w,u,lite){
  const f=1-(1-u)**3;
  ring(c,w,0,27,108+295*f,lite?0:f*PI*.57);
  if(lite)return;
  // Beating fan, lance, constellations or twin crosses finish the clip at the
  // detonation frame. No video state changes or extra animation loop.
  for(let j=0;j<(w===2?3:6);j++){
    const a=turn*j/(w===2?3:6);
    c.save();c.rotate(a+f*.24);
    if(w===3)c.drawImage(cache[w].bolt,210*f,-36,120,72);
    else if(w===2)c.drawImage(cache[w].plume,80*f,-140,370,280);
    else {
      c.translate(114*f,0);
      if(w===1&&j%2)c.scale(1,-1);
      sweep(c,cache[w].plume,f,1.05);
    }
    c.restore();
  }
}
// Broad arcs are behind the actors. Only the thin travelling heads and
// short impact accents cross the silhouettes, keeping the windup readable.
export function drawArms(c,p,lite,back=false){
  if(!cache.length||!p.ars)return;
  const a=p.ars;
  if(!back)for(const b of a.bolts){
    if(b.life<=0)continue;
    c.save();
    c.translate(b.x,b.y-38-15*sin(PI*b.age/b.span));
    c.rotate(atan2(b.dy,b.dx));c.drawImage(cache[b.weapon].bolt,-78,-36,120,72);
    c.restore();
  }
  for(const v of a.blooms){
    if(v.life<=0)continue;
    const floor=v.kind===0||v.kind===3||v.kind===4||v.kind===9;
    if(floor?!back:back&&v.kind!==1&&v.kind!==2)continue;
    const u=1-v.life/v.span,f=1-(1-u)**2,w=v.weapon;
    c.save();c.translate(v.x,v.y-(v.kind===1||v.kind===2 ? 53 : 39));
    c.globalAlpha=(1-u*u)*(lite?.5:.83);
    if(v.kind===9){c.globalAlpha*=.72;finisher(c,w,u,lite);}
    else if(v.kind===0||v.kind===3||v.kind===4){
      const s=v.size*(44+96*f);
      ring(c,w,0,v.kind?34:6,s,lite?0:f*1.54,v.kind?.59:.85);
    }else if(v.kind===2){
      c.rotate(v.angle);c.translate(47,0);
      c.scale((.57+.27*f)*v.size,v.size*(.85-u*.36));
      if(back)c.drawImage(cache[2].plume,-82,-140,370,280);
      else{
        c.globalAlpha*=.72;
        c.drawImage(cache[2].plume,224,135,220,80,97,-32,176,64);
      }
    }else if(v.kind===1){
      c.rotate(v.angle);
      if(back)sweep(c,cache[1].plume,f,v.size*.89);
      else{
        c.globalAlpha*=v.size>1.3?.53:.7;
        c.scale(1,-1);
        sweep(c,cache[1].plume,f,v.size*.65);
      }
    }else{
      c.rotate(v.angle);c.scale(v.size*.73,v.size*.73);
      c.fillStyle=palette[w][2];
      c.save();c.scale(1.1,1.8);highlight(c,0,0,48*(1-u));c.restore();
      c.fillStyle=palette[w][3];highlight(c,0,0,38*(1-u));c.rotate(PI/2);highlight(c,0,0,44*(1-u));
    }
    if(!lite&&v.kind!==0&&(floor||!back)){
      for(let j=0;j<(v.kind===9?21:7);j++){
        const q=j*2.4+v.angle*.15;
        const d=f*(24+(j*63)%75)*(v.kind===9?3:v.size);
        c.fillStyle=palette[w][2+j%3];
        highlight(c,cos(q)*d,sin(q)*d*.75+(v.kind===8?u*u*82:0),sin(u*PI)*(4+j%6));
      }
    }
    c.restore();
  }
}
export function drawParts(v,m){
  if(!m.parts)return;
  const c=v.c,y=m.y+21;
  const x=m.x;
  c.save();
  c.fillStyle="#27172de8";
  c.beginPath();
  if(c.roundRect)c.roundRect(x-71,y-10,142,22,8);
  else c.rect(x-71,y-10,142,22);
  c.fill();
  c.textAlign="center";c.textBaseline="middle";c.font="bold 12px system-ui";
  for(let i=0;i<2;i++){
    const key=i?"mail":"horn",labels=i?"甲":"角";
    const n=m.parts[key],span=i?9:6;
    const sx=x+(i?4:-64);
    c.fillStyle=n?i?"#ffc28e":"#dfbbff":"#b5ffe4";
    if(!n)c.fillText(i?"甲碎":"断角",sx+32,y+1);
    else{
      c.fillText(labels,sx+7,y+1);
      for(let j=0;j<span;j++){
        c.fillStyle=j<n?i?"#ffc28e":"#dfbbff":"#635377";
        c.fillRect(sx+18+j*44/span,y-2.5,44/span-1,6);
      }
    }
  }
  c.restore();
}
