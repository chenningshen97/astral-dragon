import {guide250} from "./guide250.js";
import {hint250} from "./ascend250.js";
import {ready244,hint244} from "./extreme244.js";
import {styles244,completed244} from "./academyData244.js";
import {weaveKeys243,ready243} from "./veil243.js";
import {stats} from './story.js';
import {WEAPONS} from './arsenal.js';
import {codes241, skills241,meters241,tones241,level241,forms241,rank241,routes241} from './flowData241.js';

const titles=["星河剑主","绯夜蝶影","破云龙将","万象咏者","胧月剑圣","镇岳之锋"];
const paths=[
 ["轻身","U、I 冷却缩短 17%","凝气","U、I 伤害提高 18%"],
 ["回环","O 冷却缩短 20%","追击","O、L 伤害提高 16%"]
];
const combos=["UOIL","OUJL","IJOL","IOUL","IUOL","IUOL"];
const head250=routes241.map((route,i)=>route+' · '+meters241[i].name);
const pos=w=>[0,20,40,60,79.2,99][w];
const floor=l=>Math.ceil((l-1)**2/2);
const el=id=>document.getElementById(id);
const text=(n,s)=>{if(n.textContent!==s)n.textContent=s;};
const on=(n,k,v)=>{if(n.classList.contains(k)!==!!v)n.classList.toggle(k,!!v);};
function cooldown(q,s){
 const t=s.school241?.paths[q.w],lv=level241(s,q.w);
 return +(q.cd*stats(s).artCoolMult*(lv>=5&&t?.[0]===1&&q.slot<=1?.83:1)*(lv>=15&&t?.[1]===1&&q.slot===2?.8:1)).toFixed(2);
}
export function book241(s,w,label,practice){
 const l=level241(s,w),n=s.forge217?.hits?.[w]||0,max=l===30;
 const prog=max?100:Math.min(100,Math.round(100*(n-floor(l))/(floor(l+1)-floor(l))));
 const steps=[...combos[w]].map(k=>'<kbd>'+label(s,'Key'+k)+'</kbd>').join(' › ');
 const focus=[
  "连击末段会放出月牙剑气，连续命中可稳定削韧。",
  "贴身交替切入，绕到背后增伤。分身可追击破绽。",
  "枪尖命中额外削韧。必杀或天龙坠命中后引雷 6 秒，接连刺可密集落雷。首领免挑飞。",
  "冰雷破甲，三印引爆。完美衔接让前三式冷却各缩短 0.55 秒。",
  "架势前 0.32 秒精准反击，收刀时引爆斩痕。",
  "按住末式，听两次蓄力提示再松手，重击破甲。"
 ][w];
 const weave=w===1?'<div class="dance243"><strong>绯影连舞</strong>　'+[..."UJIJU"].map(k=>'<kbd>'+label(s,'Key'+k)+'</kbd>').join(' › ')+' ↻　'+
  '按脚下提示依次点按。粉色就能提前按，变金后还有 1.2 秒。连得再长也一样。'+
  '<p>每接中一招就增伤，10 接 +20%，20 接 +30%，50 接达到 +45%。终舞继承增伤。穿身后接普攻会就近回斩，菱形亮起表示已预输入。</p>'+
  '<p>鬼步与回旋交替，中间接一次普攻。连舞变招可在冷却中使用，没有无敌。每招都要命中，长按不会自动续连。接中四次后，按已冷却的 <kbd>'+label(s,"KeyL")+'</kbd> 施放绯影终舞。</p></div>':"";
 const info=meters241[w],list=skills241.slice(w*4,w*4+4);
 let html='<div class="book241" style="--tone:'+tones241[w]+';--row:'+pos(w)+'%"><nav>';
 WEAPONS.forEach((v,i)=>{html+='<button data-action="school241:'+i+'" aria-pressed="'+(i===w)+'">'+v.name+'</button>';});
 html+='</nav><button class="enter244" data-action="academy244:'+w+'"><b>✦　六武极境 · '+styles244[w]+'</b><span>进阶演示　·　修行 '+completed244(s.academy244?.medals?.[w]||0)+'/5　›</span></button><div class="summary241"><div><b>'+routes241[w]+' · '+info.name+'</b><span>'+info.desc+'</span></div><div><b>熟练度 Lv.'+l+'　'+(max?'✦ '+titles[w]:n+' / '+floor(l+1))+'</b><div><i style="width:'+prog+'%"></i></div></div></div>'+
 '<div class="quad241">';
 for(const q of list)html+='<article><i class="seal241" style="--col:'+q.slot*100/3+'%"></i><div><b><kbd>'+label(s,codes241[q.slot])+'</kbd> '+q.name+'</b><small>冷却 '+cooldown(q,s)+' 秒　·　'+q.hits.length+' 段</small><p>'+q.desc+'</p></div></article>';
 html+='</div><div class="try241"><b>起手推荐　'+steps+'</b><span>'+label(s,"KeyK")+'　'+WEAPONS[w].skill+' / '+WEAPONS[w].ultimate+'　　'+label(s,"KeyY")+'　星穹斩</span></div>'+
 guide250(s,w,label)+'<p class="tip242"><b>✧ 完美衔接</b>　命中后，武器栏亮金时点按普攻或下一式。接中可回能、增加评分与破韧。'+focus+'</p>'+weave+
 '<h3>招式研习 <small>'+ (practice?'试剑仅供预览，退出试剑后可选流派':'每行二选一 · 随时免费切换 · 实战命中可提升熟练度')+'</small></h3>';
 rank241.forEach((rank,k)=>{
  const choices=k===2?forms241[w]:paths[k],locked=l<rank;
  html+='<div class="path241"><b>Lv.'+rank+'</b>';
  for(let c=1;c<=2;c++)html+='<button aria-pressed="'+(!locked&&s.school241?.paths?.[w]?.[k]===c)+'" data-action="path241:'+w+':'+k+':'+c+'" '+(locked||practice?'disabled':'')+'><b>'+choices[c*2-2]+'</b><span>'+choices[c*2-1]+'</span></button>';
  html+='</div>';
 });
 return html+'<footer>Lv.10　四式威力 +8%　　　Lv.30　解锁称号与武器栏金饰「'+titles[w]+'」</footer></div>';
}
let prev,form=-1,level=-1,signature=null,btns,kbar,count,rail,mark,caption,tag;
function setup(){
 btns=[0,1,2,3].map(i=>{
  const b=el("flow"+i);
  return {b,cd:b.querySelector("strong"),shade:b.querySelector("u"),tip:b.querySelector(".tip241")};
 });
 kbar=el("flowMeter241");rail=el("rail241");count=el("amount241");mark=el("mark241");caption=el("caption241");tag=el("tag241");
}
export function hud241(g,label){
 const f=g.flow241;if(!f)return;
 if(!btns)setup();
 const s=g.s,w=g.p.ars.weapon,lv=level241(s,w),info=meters241[w];
 const path=s.school241?.paths[w],sig=path?path[0]*9+path[1]*3+path[2]:0;
 if(prev!==f||w!==form||lv!==level||signature!==sig||kbar.dataset.skill!==String(g.stats241?.artCoolMult??1)){
  prev=f;form=w;level=lv;signature=sig;kbar.dataset.skill=String(g.stats241?.artCoolMult??1);
  const root=el("pad");root.style.setProperty("--tone",tones241[w]);root.style.setProperty("--row",pos(w)+"%");
  tag.textContent=head250[w];
  on(kbar,"crown241",lv===30);
  kbar.title="武学谱　"+label(s,"KeyR")+"　·　"+info.desc;
  rail.innerHTML="<i></i>".repeat(info.max);
  for(let i=0;i<4;i++){
   const q=skills241[w*4+i],{b,tip}=btns[i],cd=cooldown(q,s);
   b.setAttribute("aria-label",q.name+"　冷却 "+cd+" 秒");
   tip.innerHTML='<b>'+q.name+'</b>　'+cd+' 秒<p>'+q.desc+'</p><small>'+info.name+' · '+info.desc+'</small>';
  }
  el("skill").title=WEAPONS[w].skill+"　·　龙息满时施放「"+WEAPONS[w].ultimate+"」";
 }
 if(w===1)weaveKeys243(s,label);
 const weave=w===1?f.weave:null,key=weave?.prompt??weave?.next,dancing=key>=-1;
 on(el("attack"),"weave243",ready243(f,-1)||ready244(f,-1));
 const m=f.resources[w],ready=m===info.max,c=f.cast;
 for(let i=0;i<info.max;i++)on(rail.children[i],"lit241",w===3?(f.markMask&(1<<i)):i<m);
 on(kbar,"full241",ready);
 text(count,m+"/"+info.max);
 const open=f.rhythm.window(c,g.p.attack,g.p.total,f.clock);
 on(kbar,"link242",dancing||open||g.p.link242>0);
 const plus=hint250(f);
 on(kbar,"empower250",!!plus||f.ascend?.glint>0);
 // Keep the original chase count, thunder time and parry chain visible
 // alongside the advanced meter. The next dual-blade input has priority.
 const secondary=w===0||w===2||w===4?hint244(f):"";
 text(tag,plus&&secondary?secondary:head250[w]);
 const cue=dancing?"":plus||hint244(f);
 text(caption,cue?cue:dancing?"接 · "+label(s,key===-1?"KeyJ":codes241[key]):weave?.buffered?"已预输入":weave?.end>0?"绯影终舞":weave?.count?"连舞 ×"+weave.count:g.p.link242>0?"完美衔接":open?"✧ 接招":c?.holding?"蓄力 "+Math.floor(c.charge*100)+"%":f.message>0?f.reaction:c?skills241[c.id].name:lv===30?titles[w]:"武学谱");
 for(let i=0;i<4;i++){
  const {b,cd,shade}=btns[i],id=w*4+i,link=ready243(f,i)||ready244(f,i),rem=link?0:f.cd[id];
  on(b,"weave243",link);
  const ratio=c?.id===id&&c.holding?1-c.charge:rem/(f.span[id]||1);
  const angle=Math.ceil(ratio*72);
  if(shade.angle!==angle){shade.style.setProperty("--dark",angle*5+"deg");shade.angle=angle;}
  on(b,"wait241",rem>0);on(b,"boost241",ready&&!rem&&(i===3||w===0||w===2));
  on(b,"cast241",c?.id===id);
  text(cd,c?.id===id&&c.holding?"蓄":rem?(Math.ceil(rem*10)/10).toFixed(1):"");
 }
 const rem=g.kLock241>0?g.kLock241:g.p.energy>=100?0:g.p.skill;
 const a=Math.ceil(72*rem/(g.kSpan241||1));
 if(mark.angle!==a){mark.style.setProperty("--dark",Math.min(a,72)*5+"deg");mark.angle=a;}
}
