import {LORDS,WORLD21,MODES,ENEMIES,COLORS} from "./duel2Lords.js";
import {TREES} from "./duel2Echo.js";
import {startDuel,BOONS} from "./duel2.js";
import {WEAPONS} from "./arsenal.js";

const tabs=["八相讨伐","武学流派","星塔秘境","锻星炉","异兽录","世界首领"];
const relics=[
  ["听风照雪","星剑","精准斩唤出回音剑，追加 45% 伤害"],
  ["蝶焰双生","双刀","每次终段斩留下焚烧之火"],
  ["碧海龙吟","长枪","命中枪尖回 6 龙息，触发冷却 0.4 秒"],
  ["月落云台","法杖","法术命中后拉回附近目标"],
  ["水月无尘","太刀","蓄力拔刀留下月光，追加回响。应龙与蝶后掉落"],
  ["沉山","巨剑","破韧后追加 60% 伤害。月狐与剑圣掉落"]
];
const button=(id,text,cls="",disabled=false)=>"<button class='d2-button "+cls+"' data-action='duel2:"+id+"' "+(disabled?"disabled":"")+">"+text+"</button>";
const hint=str=>"<p class='d2-hint'>"+str+"</p>";
const worlds=b=>"<div class='d2-bosses'>"+WORLD21.map(([name,art,rule],j)=>{
  const fastest=b.worldBest[j],wins=b.worldWins[j],mark=b.worldMarks[j]&(1<<b.rank);
  return "<div class='d2-lord d2-world' style='--d2:"+COLORS[j+8]+"'><div class='d2-world-pic' style='background-position:"+(j%2*100)+"% "+((j>>1)*100)+"%'></div>"+
    "<small>"+art+"　/　"+(mark?"已破":"待挑战")+"</small><h3>"+name+"</h3><span>"+rule+"</span>"+
    "<small>图谱 · "+relics[4+j%2][0]+"</small>"+ button("world:"+j,"迎战 · "+MODES[b.rank])+
    "<small>"+(wins?wins+" 胜　最快 "+(fastest/100).toFixed(2)+" 秒":"首次胜利 · 额外奖励 50%")+"</small></div>";
}).join("")+"</div>"+hint("在任一云岛迎战。按 [ 换太刀，K 迎击，受击前 0.175 秒纳刀可反制。按 ] 换巨剑，K 砸地，L 蓄力减伤。太刀 I 精准格挡可弹回远程攻击。");
const heroes=b=>"<div class='d2-bosses'>"+LORDS.map(([name,art,rule],i)=>{
  const won=b.bosses&(1<<i);
  const records=won?b.wins[i]+" 胜　最快 "+(b.best[i]/100).toFixed(2)+" 秒　"+(b.marks[i]&(1<<b.rank)?"已破":"未破"):"随故事开启";
  return "<div class='d2-lord' style='--d2:"+COLORS[i]+"'>"+
    "<div class='d2-pic' style='background-position:"+((i%4)*100/3)+"% "+(i<4?0:100)+"%'></div>"+
    "<small>"+art+"</small><h3>"+name+"</h3><span>"+rule+"</span>"+
    button("boss:"+i,won?"再战 · "+MODES[b.rank]:"尚未解锁","",!won)+
    "<small>"+records+"</small></div>";
}).join("")+"</div>"+hint("在故事中击败对应首领后可重战。正面重击能毁掉角与护甲，打空金色韧性条后贴近按 Y 处决。");
const branch=b=>"<div class='d2-branches'>"+TREES.map(([name,ele,...moves],i)=>{
  const w=i>>1,sel=b.path[w]===(i%2),n=b.ranks[i],cost=1+n;
  return "<div class='d2-school "+(sel?"d2-on":"")+"'><small>"+WEAPONS[w].name+"  /  "+ele+"系</small>"+
    "<h3>"+name+"</h3><ol>"+moves.map((m,j)=>"<li class='"+(j<n?"d2-known":"")+"'>"+m+"</li>").join("")+
    "</ol><div>"+button("select:"+i,sel?"已选用":"选用","",sel)+button("learn:"+i,n===3?"已圆满":"研习 · "+cost+" 墨","",b.ink<cost||n===3)+"</div></div>";
}).join("")+"</div>"+hint("每件武器激活一个流派，先研习再生效。四秒内用不同元素命中，触发融霜、雷缚、扩散或蚀月。巨剑按住 L，在满蓄后 0.16 秒内松开，获得 40% 额外伤害。");
const trials=b=>"<div class='d2-trials'>"+
  "<section><small>已突破 "+b.floor+" / 100</small><h3>无尽星塔</h3><span>每十层由一位首领镇守。每五层获得图谱与装备，胜利后保留层数。</span>"+
  button("tower",b.floor===100?"星塔之巅":"挑战第 "+(b.floor+1)+" 层","",b.floor===100)+"</section>"+
  "<section><small>通关 "+b.vault+" 次</small><h3>龙族秘境</h3><span>连续通过三间随机阵地与首领战。入场随机获得一种祝福，撤退不结算。</span>"+
  button("vault","踏入秘境")+"</section></div>"+hint("秘境祝福　"+BOONS.join("　/　"))+
  "<h3>异兽围猎</h3><div class='d2-options'>"+LORDS.map(([name],i)=>button("hunt:"+i,name+" · 眷族")).join("")+"</div>";
const forge=(b,s)=>"<div class='d2-forge'>"+relics.map(([name,form,skill],i)=>{
  const owned=b.forge&(1<<i),sel=b.relic===i+1,locked=b.patterns[i]===0||s.coins<300||s.ore<15;
  return "<section><small>"+form+" · 图谱 × "+b.patterns[i]+"</small><h3>"+name+"</h3><span>"+skill+"</span>"+
    button("forge:"+i,sel?"已共鸣":owned?"共鸣":"锻造 · 300 星币 + 15 星矿","",!!sel||(!owned&&locked))+"</section>";
}).join("")+"</div>"+hint("图谱由首领、星塔与秘境掉落。每次锻造消耗一张对应图谱。传说战技不替换原有装备，选择共鸣并切换至对应武器时生效。");
function archive(b){
  return "<div class='d2-list'>"+LORDS.map(([name],i)=>"<section><h3>"+name+"</h3>"+ENEMIES.slice(5*i,5*i+5).map((a,j)=>"<div class='d2-row'><span>"+(a.elite?"◆ ":"")+a.name+"</span><b>"+b.bestiary[i*5+j]+"</b></div>").join("")+"</section>").join("")+"</div>"+hint("◆ 标记精英。数字为击败数，分身、召唤物及未完成的挑战不计入记录。");
}
export function duelPanel(g){
  const b=g.s.sky.battle,i=g.duelTab??5;
  return "<section role='dialog' aria-label='星钟武殿' class='dialog d2-hall'><header><h2>星钟武殿</h2><button aria-label='关闭' data-action='close'>×</button></header>"+
    "<div class='d2-intro'><b>星墨 "+b.ink+"　星矿 "+g.s.ore+"　星币 "+g.s.coins+"</b><span>按 0 重放过去四秒的移动与命中。旧影只能击中仍在原处附近的敌人。</span></div>"+
    "<div class='d2-tabs'>"+tabs.map((t,j)=>button("tab:"+j,t,j===i?"d2-on":"")).join("")+"</div>"+
    (i===0||i===2||i===5?"<div class='d2-modes'>试炼难度 "+MODES.map((t,j)=>button("mode:"+j,t,b.rank===j?"d2-on":"")).join("")+"</div>":"")+
    (g.s.zone<7?hint("到达云上铃都后即可入场。"):"")+
    [heroes,branch,trials,forge,archive,worlds][i](b,g.s)+"</section>";
}
// Accept only the small, enumerated action set produced by this panel.
export function handleDuel(g,id){
  const b=g.s.sky.battle;
  const [,op,arg]=id.split(":"),j=Number(arg);
  if(g.duel||g.ko||g.nian||g.arena||g.crossing||g.run199||!id.startsWith("duel2:"))return false;
  if(op==="tower"||op==="vault")return startDuel(g,op);
  if(!Number.isInteger(j)||j<0||j>=TREES.length)return false;
  if(op==="tab"&&j<tabs.length){g.duelTab=j;return false;}
  if(op==="world"&&j<4)return startDuel(g,"world",j);
  if(op==="hunt"||op==="boss"&&b.bosses&(1<<j))return startDuel(g,op,j);
  if(op==="mode"&&j<4)b.rank=j;
  else if(op==="select")b.path[j>>1]=j%2;
  else if(op==="learn"&&b.ranks[j]<3&&b.ink>b.ranks[j]){
    b.ink-=++b.ranks[j];b.path[j>>1]=j%2;
  }else if(op==="forge"&&j<relics.length){
    if(!(b.forge&(1<<j))){
      if(!b.patterns[j]||g.s.coins<300||g.s.ore<15)return false;
      b.patterns[j]--;g.s.coins-=300;g.s.ore-=15;b.forge|=1<<j;
    }
    b.relic=j+1;
  }else return false;
  g.save();
  return false;
}
