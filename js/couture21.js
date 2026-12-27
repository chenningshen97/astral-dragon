// The first 12 suit IDs are the original second-volume unlocks. Festival
// collections start at 12. A custom mix keeps the cut of the last dress.
import { normalizeOutfit, OUTFITS } from "./wardrobe.js";

export const seasonLooks=["花间狐语","月夜神女","幽蝶梦境","龙皇降临","夏日花火","云朵睡衣","深海公主","暗夜女王"];
export const seasonHues=["#ffa7aa","#fff4ae","#dcb6ff","#ff994a","#ff848b","#f3cffc","#7ef7fb","#ec738a"];
const lines=["风过九尾，樱瓣落满衣襟。","借月光织一层纱，星星坠在纱边。","紫蝶在衣角打了一个结。","山海凝作甲片，金鳞间有一线火。","把河畔的烟花和金鱼画在袖口。","再睡五分钟。梦里还有一朵云。","潮汐托起水母，也托起一串珍珠。","夜幕垂落，蔷薇只开给你看。"];
const head=["无头饰","星簪","双铃","梅花钿","月冠","樱狐耳","弦月轮","梦蝶簪","金龙冠","金鱼结","软云帽","珍珠冠","暮色蔷薇"];
const back=["无背饰","流苏","云绫","星纱","火羽","霜绮","九尾幻影","望月披帛","绮梦蝶翅","金鳞披风","川流金鱼","绵云抱枕","水母流光","暗红羽翼"];
const cuts=[0,1,2,2,1,4,4,3,2,0,3,1,1,0,2,3,1,0,4,3];
const hair=[0,1,0,2,3,4,4,3,0,0,3,0,3,0,0,0,0,0,2,0];
const wings=[0,1,2,2,1,4,4,3,2,0,3,1,1,0,1,3,3,0,2,3];
const weapon=[0,1,2,2,1,4,4,3,2,0,3,1,1,4,1,3,3,0,2,3];
const groups=["hair","dress","wings","weapon","ornament","cape"];
const groupNames=["发型","衣装","羽翼","武器","头饰","背饰"];

const bounded=(v,len)=>Number.isInteger(v)&&v>=0&&v<len?v:0;
const cleanLook=o=>!o||typeof o!=="object"||!o.outfit||typeof o.outfit!=="object"||Array.isArray(o.outfit)?null:{
  outfit:normalizeOutfit(o.outfit), suit:Number.isInteger(o.suit)?bounded(o.suit+1,cuts.length+1)-1:-1,
  ornament:bounded(o.ornament,head.length),cape:bounded(o.cape,back.length)
};
export const fittingSlots=raw=>[cleanLook(raw?.[0]),cleanLook(raw?.[1]),cleanLook(raw?.[2])];

export function fit21(s,op,id,unlocked) {
  const a=s.sky,o=s.life.outfit,n=Number(id);
  if(op==="suit"){
    if(!Number.isInteger(n)||n< -1||n>=cuts.length||(n>=0&&n<12&&!unlocked(s,n)))return "";
    a.suit=n;
    a.ornament=n<0?0:n<12?n%4+1:n-7;
    a.cape=n<0?0:n<12?n%5+1:n-6;
    Object.assign(o,{hair:hair[n]??0,dress:cuts[n]??0,wings:wings[n]??0,weapon:weapon[n]??0});
  }else if(op==="remember"||op==="recall"){
    if(!Number.isInteger(n)||n<0||n>=3)return "";
    if(op==="remember"){
      a.fittings[n]=cleanLook({outfit:o,suit:a.suit,ornament:a.ornament,cape:a.cape});
      return "已记录搭配 "+(n+1);
    }
    const v=a.fittings[n];
    if(!v||(v.suit>=0&&v.suit<12&&!unlocked(s,v.suit)))return "";
    Object.assign(o,v.outfit);
    Object.assign(a,{suit:v.suit,ornament:v.ornament,cape:v.cape});
    return "已穿上搭配 "+(n+1);
  }else if(op==="piece"||op==="prev"){
    if(!groups.includes(id))return "";
    const step=op==="piece"?1:-1;
    if(id==="cape"||id==="ornament"){
      const max=id==="cape"?back.length:head.length;
      a[id]=(a[id]+max+step)%max;
    }else if(id==="dress"){
      const max=OUTFITS.dress.length;
      let i=(a.suit<0?o.dress:a.suit+max);
      do {i=(i+step+max+cuts.length)%(max+cuts.length);}
      while(i>=max&&i<max+12&&!unlocked(s,i-max));
      a.suit=i<max?-1:i-max;
      o.dress=a.suit<0?i:cuts[a.suit];
    }else{
      const count=OUTFITS[id].length;
      o[id]=(o[id]+count+step)%count;
      // A wing-shaped back ornament occupies both wing sockets. Switching
      // back to a fitted wing style must restore its own articulated pair.
      if(id==="wings"&&(a.cape===6||a.cape===8||a.cape===9||a.cape===13))a.cape=0;
    }
  }else return "";
  return "changed";
}

export function silkImage(i,size=154){
  return '<i aria-hidden="true" class="swatch21" style="--silk-size:'+size+'px;background-position:'+(i%4)*100/3+'% '+(i>>2)*100+'%"></i>';
}
function control(id,action,name,extra=""){
  return '<button type="button" data-action="sky:'+action+':'+id+'" '+extra+'>'+name+'</button>';
}
// A quiet inlaid mirror leaves space behind the jointed wings.
const dial='<svg aria-hidden="true" class="circlet21" viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-width=".66">'+
  '<circle cx="120" cy="120" r="112" opacity=".48"/><circle cx="120" cy="120" r="109" stroke-dasharray="1 4.34"/>'+
  '<circle cx="120" cy="120" r="96" opacity=".32"/><path d="M120 6Q137 50 149 21Q157 59 182 34M120 6Q103 50 91 21Q83 59 58 34"/>'+
  '<path d="M120 3L123 13L132 15L123 17L120 27L117 17L108 15L117 13Z" fill="currentColor"/>'+
  '<path d="M21 64L26 72L21 80L16 72Z M219 64L224 72L219 80L214 72Z M120 35L123 42L120 47L117 42Z" fill="currentColor"/>'+
  '<path d="M36 60V93L32 101L36 110L40 101L36 93 M204 60V93L200 101L204 110L208 101L204 93 M21 76V118 M219 76V118"/></svg>';
export function fittingPanel(s,legacy,colors,unlocked,tile){
  const a=s.sky,o=s.life.outfit;
  const label=(j,p)=>j>=12?seasonLooks[j-12]:j>=0?legacy[j]:OUTFITS.dress[p.dress].name;
  const outfitName=label(a.suit,o);
  const accent=seasonHues[a.suit-12]||colors[a.suit]||OUTFITS.dress[o.dress].color;
  const description=lines[a.suit-12]||"选一套喜欢的衣装，或自由组合六个部位。";
  const covered=a.cape===6||a.cape===8||a.cape===9||a.cape===13;
  const names=[OUTFITS.hair[o.hair].name,outfitName,covered?"随背饰":OUTFITS.wings[o.wings].name,OUTFITS.weapon[o.weapon].name,head[a.ornament],back[a.cape]];
  const swatch=(name,i)=>{
    const now=a.suit===i,ready=i>=12||unlocked(s,i);
    const art=i>=12?silkImage(i-12):tile("fashion",4,3,i,148);
    return control(i,"suit",art+'<span>'+name+'</span><small>'+(now?"◆ 当前衣装":ready?"换上整套":"第 "+i+" 章解锁")+'</small>',
      'aria-pressed="'+now+'" '+(ready?"":"disabled")+' style="--ink:'+(i<12?colors[i]:seasonHues[i-12])+'"');
  };
  return '<div class="mirror21" style="--glint:'+accent+'"><div class="dais21"><small>露弥　 /　 试衣镜</small><h3>'+outfitName+'</h3>'+
    '<button class="act21" data-action="heroPoke" aria-label="与露弥互动">'+dial+'<canvas id="hero-stage"></canvas></button><p>'+description+'</p>'+
    '<div class="cuts21">'+groups.map((id,i)=>'<div>'+control(id,"prev","‹",'aria-label="上一个'+groupNames[i]+'"')+
    control(id,"piece",'<small>'+groupNames[i]+'</small>'+names[i],'aria-label="下一个'+groupNames[i]+' · '+names[i]+'"')+'</div>').join("")+'</div>'+
    '<div class="hem21"><span>单击露弥互动</span>'+control(-1,"suit","恢复原装")+'</div></div>'+
    '<div class="catalog21"><div class="sets21">'+a.fittings.map((v,i)=>'<div>'+
     control(i,"recall",'<small>搭配 '+(i+1)+'</small>'+(v?label(v.suit,v.outfit):"空位"),v?"":"disabled")+
     control(i,"remember",v?"覆盖":"保存",'aria-label="保存至搭配 '+(i+1)+'"')+'</div>').join("")+'</div>'+
    '<h3>月下花火　<small>节庆赠礼 · 8 套</small></h3><div class="rail21">'+seasonLooks.map((v,i)=>swatch(v,i+12)).join("")+'</div>'+
    '<h3>云上拾锦　<small>故事推进或旅伴赠礼解锁</small></h3><div class="rail21">'+legacy.map(swatch).join("")+'</div></div></div>';
}
