import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { Hunt240 } from "../js/hunt240.js";
import { planFoley242 } from "../js/foley242.js";
import { FIXED_DT } from "../js/perf.js";

function field(){
 const sounds=[],g=new Game(fresh(),(kind,...a)=>{if(kind==="flow241")sounds.push(a[0]);});
 g.spar("dummy");g.command("weapon1");
 const f=g.flow241,d=f.weave,m=g.mobs[0];
 const step=(n,held=false)=>{for(let j=0;j<n;j++)g.tick(FIXED_DT,{attack:held});};
 const gate=()=>{
  for(let t=0;t<85&&!d.open;t++)step(1);
  assert.ok(d.open,"missed gate, "+d.reason);
  return d.next;
 };
 const press=slot=>g.command(slot===-1?"attack":"flow"+slot);
 return {g,f,d,m,sounds,step,gate,press};
}

test("绯影连舞 · 双向起手，连过百次也不强制终止，每次可接招时间固定 1.2 秒",()=>{
 for(const start of [0,1]){
  const {f,d,step,gate,press,sounds}=field();
  press(start);
  const opener=f.cd[4+start];
  for(let i=0;i<=101;i++){
   const k=gate();
   assert.equal(d.count,i);assert.equal(k,i%2?(start+((i+1)>>1))%2:-1);
   assert.ok(Math.abs(d.duration*(1-d.gate)-1.2)<1e-8);
   step(i%7);assert.ok(d.open);
   if(i===4)assert.ok(f.cd[4+start]<opener&&f.cd[4+start]>0);
   if(i===101)break;
   const old=f.cd[4+k];
   press(k);
   if(k!==-1){
    assert.ok(f.cast.dance243);assert.equal(f.cd[4+k],old);
    assert.equal(f.defend(20),20);
   }
  }
  assert.equal(d.best,101);
  assert.equal(sounds.filter(s=>s==="beat243").length,101);
  assert.equal(sounds.filter(s=>s==="step243").length,102);
  assert.ok(!f.cd[4]&&!f.cd[5]);
  press(3);
  assert.equal(f.cast.bank243,101);assert.equal(d.count,0);assert.equal(d.end,0);
  step(130);
  assert.equal(d.last,101);assert.ok(d.end>0);
  assert.equal(sounds.filter(s=>s==="coda243").length,1);
  assert.ok(f.cd[7]>12);
 }
});

test("连舞只认新按键和本体命中，分身、长按、空挥不能代打，先按的有效键只记一次",()=>{
 const a=field();a.f.clone=4;a.press(0);a.step(260,true);
 assert.equal(a.d.best,0);
 const b=field();b.m.x+=630;b.press(0);b.step(90);
 assert.equal(b.d.next,-2);assert.equal(b.d.count,0);
 const c=field();c.press(0);c.press(-1);c.step(90);assert.equal(c.d.best,1);
 const h=field();h.press(0);h.press(h.gate());h.press(1);h.step(80);
 assert.equal(h.d.best,2);
 const r=field();r.press(0);r.press(r.gate());r.gate();
 r.press(1);r.m.x+=620;r.step(100);assert.equal(r.d.reason,"落空");assert.equal(r.d.count,0);
});

test("错键、超时、受击、换武和闪避都会断连，不改变正常冷却",()=>{
 for(const reason of ["错键","慢了","受击","换武","闪避"]){
  const {g,f,d,step,gate,press}=field();
  press(0);press(gate());
  gate();
  assert.equal(d.count,1);
  switch(reason){
   case "错键":press(0);break;
   case "慢了":step(151);break;
   case "受击":g.p.inv=0;g.hurt(8);break;
   case "换武":step(5);g.command("weapon0");step(1);break;
   case "闪避":g.command("dash");break;
  }
  assert.equal(d.count,0,reason);assert.equal(d.best,1);
  assert.ok(f.cd[4]>0&&f.cd[4]<3);
  if(reason!=="换武"&&reason!=="闪避")assert.equal(d.reason,reason);
 }
});

test("四接之后才可收尾，L 自身必须可用；普通 I 保留无敌，连舞 I 没有",()=>{
 const {g,f,d,press,gate}=field();
 press(1);for(let i=0;i<20;i++)g.tick(FIXED_DT,{});
 assert.equal(f.defend(20),0);
 press(gate());gate();press(3);
 assert.ok(!f.cast?.bank243);
 const a=field();a.press(0);
 for(let i=0;i<4;i++)a.press(a.gate());
 a.gate();a.f.cd[7]=5;a.press(3);
 assert.equal(a.f.cd[7],5);assert.equal(a.d.end,0);assert.equal(a.d.count,0);
 const b=field();b.press(0);b.press(b.gate());b.press(b.gate());b.step(16);
 assert.ok(b.f.cast.dance243);assert.equal(b.f.defend(20),20);
});

test("猎场实战的按键、顿帧和阶段切换共用连舞规则",()=>{
 const w=new Hunt240(2,{s:{level:13,hp:78,forge217:{hits:[0,0,0,0,0,0]}},
  d:{blade:1,pair:[0,1],hatched:0},difficulty:"hard"});
 w.p.x=723;w.p.y=455;w.next=w.petTimer=99;w.target();
 const f=w.flow241,d=f.weave,tap=code=>{w.key(code,true);w.key(code,false);};
 tap("KeyU");
 for(let i=0;i<=6;i++){
  for(let j=0;j<100&&!d.open;j++)w.step(FIXED_DT);
  assert.equal(d.count,i);assert.ok(d.open);
  if(i<6)tap(["KeyJ","KeyU","KeyI"][d.next+1]);
 }
 w.blur();assert.equal(d.count,0);assert.equal(d.best,6);
});

test("连舞音效 · 提示、成功和终舞分层，超长连击音高有限",()=>{
 assert.ok(planFoley242("step243",0).gain<planFoley242("beat243",1).gain);
 assert.notEqual(planFoley242("beat243",4).key,planFoley242("beat243",3).key);
 assert.ok(planFoley242("beat243",500).pitch<1.3);
 assert.ok(planFoley242("coda243",6).gain<1);
});

test("按住 J 不会自动续舞，也不会在玩家松开之前抢掉下一次接招",()=>{
 const {g,f,d,step,press,gate}=field();
 press(0);press(gate());step(22,true);
 assert.ok(d.open);assert.equal(d.count,1);assert.equal(d.next,1);
 step(180,true);assert.equal(d.count,0);assert.equal(d.best,1);
 assert.ok(g.p.comboHits>5);assert.ok(!f.cast);
});

test("双刀终击加成从四接起算，十二接封顶，普通 L 伤害不变",()=>{
 const {f,m}=field();
 f.a.player().x=m.x+32;m.face=1;
 let power;
 f.a.strike=(target,n)=>{power=n;return true;};
 const hit=n=>{
  f.resources[1]=0;
  f.connect(m,{id:7,w:1,slot:3,beats:[1],hits:1,branch:0,bank243:n},1);
  return power;
 };
 assert.equal(hit(0),2.18);
 assert.equal(hit(4),2.18*1.5);
 assert.equal(hit(12),2.18*2.1);
 assert.equal(hit(900),hit(12));
});

test("双向起手未命中前可先按一整轮和终舞，四接必须依次实际命中",()=>{
 for(const start of [0,1]){
  const {f,d,press,step,sounds}=field();
  press(start);
  for(const k of [-1,1-start,-1,start]){
   assert.equal(d.prompt,k);
   assert.ok(!d.canEnd);
   press(k);
  }
  assert.equal(d.buffered,4);assert.equal(d.prompt,-2);
  assert.ok(d.canEnd);press(3);
  assert.equal(d.count,0);assert.equal(f.cd[7],0);
  assert.ok(!d.canEnd);
  for(let i=0;i<220&&!f.cast?.bank243;i++)step(1);
  assert.equal(f.cast?.bank243,4);assert.equal(d.best,4);
  assert.equal(d.buffered,0);assert.equal(d.prompt,-2);
  step(154);
  assert.equal(sounds.filter(s=>s==="beat243").length,4);
  assert.equal(sounds.filter(s=>s==="coda243").length,1);
  assert.ok(f.cd[7]>0);assert.equal(d.last,4);
 }
});

test("快慢混按，收招前、接招后等 1.1 秒或轮换节奏都能继续",()=>{
 const {press,step,d,gate}=field();
 press(0);
 for(let i=0;i<32;i++){
  for(let n=0;n<85&&(d.armed!==-2||d.buffered);n++)step(1);
  assert.equal(d.count,i);
  const key=d.prompt;
  assert.equal(key,[-1,1,-1,0][i%4]);
  if(i%3===0){assert.ok(!d.open);}
  else {gate();step(i%3===1?132:46);}
  press(key);
 }
 gate();assert.equal(d.best,32);
});

test("未命中、挨打、取消或输错后，排队的输入和末击不能自行出手",()=>{
 for(const reason of ["空挥","受击","取消","错键"]){
  const {g,m,press,d,step,f}=field();
  if(reason==="空挥")m.x+=620;
  press(0);press(-1);press(1);
  if(reason==="错键")press(0);
  else{
   press(-1);press(0);press(3);
   if(reason==="受击"){step(19);g.p.inv=0;g.hurt(12);}
   if(reason==="取消")g.command("dash");
  }
  step(250);
  assert.equal(d.best,0,reason);assert.equal(d.buffered,0,reason);
  assert.equal(f.cd[7],0,reason);assert.equal(d.prompt,-2,reason);
 }
});

test("星轨猎场同样接收提前输入，失焦时清除待执行指令",()=>{
 const h=new Hunt240(2,{s:{level:13,hp:78,forge217:{hits:[0,0,0,0,0,0]}},
  d:{blade:1,pair:[0,1],hatched:0},difficulty:"hard"});
 h.p.x=723;h.p.y=455;h.next=h.petTimer=99;h.target();
 const d=h.flow241.weave;
 const tap=code=>{h.key(code,true);h.key(code,false);};
 for(const c of "UJIJU")tap("Key"+c);
 assert.equal(d.buffered,4);
 for(let n=0;n<250&&d.count<4;n++)h.step(FIXED_DT);
 assert.equal(d.count,4);
 tap("KeyJ");tap("KeyI");h.blur();
 assert.equal(d.buffered,0);
 for(let n=0;n<120;n++)h.step(FIXED_DT);
 assert.equal(d.best,4);assert.equal(d.count,0);
});
