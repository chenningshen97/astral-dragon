// Art and simulation share one cue sheet. The rehearsal only reads it.
export const MOODS=[
 ["活泼","会向前探路、绕圈追蝶，跑起来会雀跃。"],
 ["胆小","遇敌先退到身后，警戒时会悄悄探头。"],
 ["高冷","习惯独自巡视，站定时会望着远方。"],
 ["黏人","转身就会跟上，停下来会靠近你的手。"]
];
export const TRINKETS=[
 ["铃音金铃","灵契共鸣每次额外积累 2 点","结缘赠礼",0],
 ["绯绫项圈","灵技冷却缩短 10%","消耗 8 枚星矿",8],
 ["星纹护甲","护主结界额外抵挡 5% 生命上限","水晶地下城 · 藏宝匣",0],
 ["流光灵珠","灵技与合体技伤害提升 12%","四象神殿 · 藏宝匣",0]
];
export const UNIONS=[
 {name:"万雷归墟",mark:"雷",note:"雷龙追落三击，麻痹范围内的敌人。",hits:[.48,.59,.72],power:[1.62,1.62,3.3],radius:272,ink:"#72ffe2",night:"#072637"},
 {name:"白夜瞬狱",mark:"风",note:"交叉突袭，集中撕裂目标的韧性。",hits:[.42,.54,.71],power:[2.21,2.21,3.45],radius:182,ink:"#a9dcff",night:"#111844"},
 {name:"凤凰涅槃",mark:"火",note:"与朱雀俯冲，焚烧大片敌群并回复生命。",hits:[.59,.69,.79],power:[3.72,1.24,1.24],radius:322,ink:"#ffc267",night:"#3c0e2c"},
 {name:"星海镇岳",mark:"水",note:"镇压四周，凝结八秒玄甲护盾。",hits:[.54,.72],power:[2,3.12],radius:355,ink:"#bbadff",night:"#170d42"}
];
const {min,max,hypot,round}=Math;
export function wear(s,id,i){
 const q=s.spirits,v=q.pack[id],a=TRINKETS[i];
 if(!v?.owned||!a||!Number.isInteger(i))return "";
 if(!q.gear[i]){
  if(i===1&&s.ore>=a[3])s.ore-=a[3];
  else if(i>1&&s.sky?.battle?.eclipse?.scales>0)s.sky.battle.eclipse.scales--;
  else return i===1?"还需要 "+(a[3]-s.ore)+" 枚星矿":a[2];
  q.gear[i]=true;
 }
 v.gear^=1<<i;
 return (v.gear&(1<<i)?"已佩戴 · ":"已收起 · ")+a[0];
}
const eligible=g=>!g.ko&&!g.run199&&g.s.hp>0&&!g.trial&&!g.evoTrial&&!g.arena&&!g.parade&&!g.nian&&!g.room2&&!g.crossing&&!g.traverse2;
const valid=m=>m.hp>0&&m.type!==9&&!m.tutor&&!m.isDummy&&!m.phaseInv&&!m.spawnInv&&!m.coreShield&&!m.nightSeal&&!(m.duel?.wild&&!m.duel.awake);
export function gainBond(g,source,crit=false,linked=false){
 const q=g.s.spirits,v=q?.pack[q.active];
 if(!v?.owned||!eligible(g)||g.fusion218||q.resonance>=100)return;
 if(source!=="perfect"&&source!=="parry"){
   if(source==="burn"||source==="echo"||source==="enchant"||source==="wall"||source==="return"||g.gain218>0)return;
   g.gain218=.14;
 }
 const charge=source==="perfect"||source==="parry"?20:source==="pet"?13:crit?10:7;
 q.resonance=min(100,q.resonance+charge+((v.gear&1)?2:0)+(linked?3:0));
 if(q.resonance===100){g.note("灵契共鸣已满 · "+UNIONS[q.active].name);g.emit("fx","bellCall",g.p);}
}
export function protect(g,st){
 const q=g.s.spirits,v=q?.pack[q.active];
 if(!v?.owned||!eligible(g)||g.s.hp>=st.max*.32||q.ward>0||!g.spirit||g.spirit.id!==q.active)return;
 q.ward=40;
 g.shield218=Math.ceil(st.max*((v.gear&4)?.19:.14));g.guard218=5.5;
 g.emit("fx","block",g.p);g.note("护主 · 灵兽为你挡在前面");
}
export function defend(g,d){
 if(!eligible(g)||!(g.shield218>0&&g.guard218>0))return d;
 const n=min(d,g.shield218);
 g.shield218-=n;return d-n;
}
export function beginFusion(g,st,lite=false){
 const q=g.s.spirits,id=q?.active,v=q?.pack[id],p=g.p;
 if(!eligible(g)||!v?.owned||g.fusion218||p.flying||p.mounted||p.buddy?.pose||p.charging||p.cast||p.dash||p.art||p.enhanced&&p.pulse>0||p.follow||p.airRaid||p.executing||p.attack>.06){
   g.note("落地收势后再与灵兽共鸣");return false;
 }
 if(q.resonance<100){g.note("命中、完美闪避或灵技可积累共鸣 · "+q.resonance+"/100");return false;}
 let m=null,d=465;
 for(const o of g.mobs)if(valid(o)){
   const dist=hypot(o.x-p.x,o.y-p.y);
   if(dist<d){d=dist;m=o;}
 }
 if(!m){g.note("靠近可攻击的敌人再发动合体技");return false;}
 const quick=lite||q.short,form=UNIONS[id];
 const a=g.fusion218={id,t:0,duration:quick?1.03:2.55,quick,x:m.x,y:m.y,target:m,dir:m.x<p.x?-1:1,next:0,
   atk:max(1,st.atk*st.power)*(1+min(300,v.xp)*.0008)*(v.gear&8?1.12:1),max:st.max};
 q.resonance=0;g.care218=null;p.face=a.dir;
 g.emit("duet218",id,-1);g.note(form.name);g.save();return true;
}
// The world clock stands still for both cuts. Enemy timers, projectiles,
// cooldowns and damage-over-time cannot advance behind the cinematic.
export function advanceFusion(g,dt){
 const a=g.fusion218;
 if(!a)return false;
 if(!eligible(g)||g.s.spirits.active!==a.id){g.fusion218=null;return false;}
 const move=UNIONS[a.id],f=(a.t+=dt)/a.duration;
 while(a.next<move.hits.length&&f>=move.hits[a.next]){
  const k=a.next++,last=k===move.hits.length-1;
  g.emit("duet218",a.id,k);
  if(!k&&a.id===3){g.shield218=round(a.max*.26);g.guard218=8;}
  if(!k&&a.id===2){
   const heal=min(round(.09*a.max),max(0,a.max-g.s.hp));g.s.hp+=heal;
   if(heal>0)g.emit("fx","heal",g.p,heal);
  }
  for(let i=g.mobs.length-1;i>=0;i--){
   const m=g.mobs[i];
   if(!m||!valid(m)||hypot(a.x-m.x,a.y-m.y)>move.radius)continue;
   if(a.id===0)m.slow=max(m.slow||0,2.3);
   if(a.id===3&&!m.duel?.boss&&m.type!==3&&m.type!==8)m.stun=max(m.stun||0,1.2);
   g.damage(m,round(a.atk*move.power[k]),last,"pet",0,{spiritForce:a.id===1?24:8,union:true});
   if(g.fusion218!==a)return true;
  }
 }
 if(f>=1){g.fusion218=null;g.p.inv=max(g.p.inv||0,.25);g.save();}
 return true;
}
