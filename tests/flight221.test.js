import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {FIXED_DT as h} from "../js/perf.js";
import {flightState,flightDeck,drifts,winds,heightTarget,canVisit,discoverDrift,toggleGlide,skyTrail,findDrift} from "../js/flight221.js";
import {mount219,stepRide219,bondRide221,rideSpeed219} from "../js/ride219.js";
import {airFrame,command220,cloudFoe,combat220} from "../js/skyFight220.js";

const calm={x:0,y:0};
function fly(d,keys,n,point=calm){
 let v;
 for(let i=0;i<n;i++)v=heightTarget(d,point,keys,h,false);
 return v;
}

test("航线只保存奇遇进度，旧档及异常值不带入危险天气和临时高度",()=>{
 const s=fresh();
 for(const value of [-1,16,1.2,"3",Infinity])assert.equal(flightState({found:value}).found,0);
 delete s.flight221;
 assert.deepEqual(parseSave(JSON.stringify(s)).flight221,{found:0});
 s.flight221={found:10,alt:842,glide:true,flash:1};
 assert.deepEqual(parseSave(JSON.stringify(s)).flight221,{found:10});
});
test("四处寻蛋点遵守高度、滑翔和单次领取规则，鲸群移动复用导航目标",()=>{
 const d=flightDeck(),s=fresh();
 assert.equal(d.drifts.length,4);
 const whale=d.drifts[3],oldX=whale.x;
 findDrift(d,4);
 assert.equal(d.drifts[3],whale);
 assert.notEqual(oldX,whale.x);
 for(let i=0;i<4;i++){
  d.alt=i===3?280:180;d.glide=false;
  assert.equal(discoverDrift(s,d,i),false);
  d.alt=drifts[i].lo;
  if(i===1)assert.equal(toggleGlide(d),true);
  assert.equal(canVisit(d,i),true);
  assert.equal(discoverDrift(s,d,i),true);
  assert.equal(discoverDrift(s,d,i),false);
 }
 assert.equal(s.flight221.found,15);
});
test("定步升降、龙卷吸引、上升气流、极光加速与雷暴计时",()=>{
 const d=flightDeck();
 fly(d,{KeyZ:true},300);assert.equal(d.alt,420);
 assert.ok(fly(d,{KeyX:true},92)>1.4);
 fly(d,{KeyX:true},300);assert.equal(d.alt,18);
 fly(d,{},70,winds[0]);assert.ok(d.alt>130);
 const edge={x:winds[1].x+20,y:winds[1].y};
 fly(d,{},1,edge);assert.ok(d.fx<0&&d.fy>0);
 d.alt=380;fly(d,{},1,edge);assert.equal(d.fx,0);assert.equal(d.fy,0);
 assert.ok(fly(d,{},210,winds[3])>1.12);assert.ok(d.veil>.99);
 const a=flightDeck();let zaps=0;
 for(let i=0;i<230;i++){
  heightTarget(a,winds[2],{},h,false);
  if(a.struck)zaps++;
 }
 assert.equal(zaps,1);a.alt=320;
 fly(a,{},300,winds[2]);assert.equal(a.storm,0);assert.equal(a.struck,false);
});
test("乘骑动作和离鞍滑翔互斥，急停与转身后鞍座可回稳",()=>{
 const d=flightDeck(),p={x:100,y:100,face:1},m=mount219();
 stepRide219(m,p,0,0);
 skyTrail(d,m,"boost");assert.ok(d.barrel>0);
 toggleGlide(d);assert.equal(d.barrel,0);
 stepRide219(m,p,0,2);
 skyTrail(d,m,"dive");assert.equal(d.flame,0);
 toggleGlide(d);skyTrail(d,m,"dive");assert.ok(d.flame>0);
 for(let i=0;i<150;i++){p.x+=i<80?3:-3;stepRide219(m,p,h,2);}
 const seat=m.saddle;assert.ok(Math.abs(seat.silk)>0);
 for(let i=0;i<320;i++)stepRide219(m,p,h,2);
 assert.equal(m.saddle,seat);assert.ok(Math.abs(seat.speed)<.001);
 for(const v of Object.values(seat))if(typeof v==="number")assert.ok(Number.isFinite(v));
});
test("异色与成长加成仅随指定的成年同类神兽上鞍，切换和下骑后清空",()=>{
 const m=mount219(),p={x:50,y:100},cub={id:0,stage:1,quality:3,talent:0,shiny:true};
 const s={nursery221:{pack:[cub],ride:0}};
 stepRide219(m,p,0,0);bondRide221(m,s);assert.equal(m.variant,0);
 cub.stage=3;bondRide221(m,s);
 assert.equal(m.variant,1);assert.equal(m.bright,1);assert.ok(m.strength>0);
 assert.ok(rideSpeed219(0,m)>rideSpeed219(0));
 stepRide219(m,p,h,1);bondRide221(m,s);
 assert.equal(m.variant,0);assert.equal(m.strength,0);assert.equal(m.swiftness,0);
 stepRide219(m,p,h,-1);bondRide221(m,s);assert.equal(rideSpeed219(-1,m),1);
});
test("雷羽护罩阻挡远射，贴近或俯冲能破盾，破盾窗结束重启",()=>{
 const s=fresh(),mount=mount219(),p={x:200,y:560,face:1};
 stepRide219(mount,p,0,0);
 const w={p,mount,s,a:s.isles,f:airFrame(),t:0,ax:1,ay:0,air:false,say(){},save(){},sound(){},enter(){assert.fail("premature defeat");}};
 cloudFoe(w.f,610,560,0,"thunder");const o=w.f.foes[0];
 function step(n){for(let i=0;i<n;i++){w.t+=h;combat220(w,h);}}
 assert.ok(command220(w,"slash"));step(90);assert.equal(o.hp,o.maxHp);assert.equal(o.ward,1);
 p.x=o.x-105;
 assert.ok(command220(w,"slash"));step(35);assert.equal(o.ward,0);assert.ok(o.hp<o.maxHp);
 p.x=-400;step(630);assert.equal(o.ward,1);
 p.x=o.x-104;p.y=o.y;
 assert.ok(command220(w,"dive"));step(42);assert.equal(o.ward,0);
});
