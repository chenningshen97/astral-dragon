import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {Hearth} from "../js/hearth.js";
import {BAG_LIMIT,rollGear} from "../js/gear.js";
import {bindFrostLook,frostLook} from "../js/wardrobe.js";
import {FIXED_DT} from "../js/perf.js";
import {makeFrost,stepFrost,swapFrost,frostDanger,frostState,frostPrize,iceBridge} from "../js/frostBattle222.js";
const reload=s=>parseSave(JSON.stringify(s));

function clear(ride=0,difficulty=0,stop=false,save=null){
 const w=makeFrost(ride,difficulty,undefined,save),moves=new Set(),parts=w.targets;
 const keys={KeyJ:true,KeyK:true,ShiftLeft:true,KeyR:!stop};
 const seen=new Set();
 let mounted=false,warm=0;
 for(let i=0;i<120*106&&w.state==="battle";i++){
  seen.add(w.phase);
  const o=w.aim,h=w.hazard,dx=o.x-w.p.x,dy=o.y-w.p.y;
  keys.KeyA=dx<-42;keys.KeyD=dx>42;keys.KeyW=dy<-42;keys.KeyS=dy>42;
  if(h)moves.add(h.kind);
  keys.Space=h&&h.age<h.lead&&h.age+.07>h.lead;
  if(w.phase===2&&w.saddle.id===ride)mounted=true;
  if(w.phase===3&&w.radius<420)warm++;
  stepFrost(w,keys,FIXED_DT);
  if(stop&&w.phase===3&&!w.hp)break;
 }
 assert.deepEqual([...seen],[1,2,3]);assert.equal(parts.length,4);
 assert.ok(parts.every(p=>p.hp===0));assert.ok(mounted);assert.ok(warm>0);
 assert.deepEqual([...moves].sort(),["beam","gale","ice","meteor","tail"]);
 assert.equal(w.hp,0);assert.equal(w.state,stop?"battle":"won");
 return w;
}

test("霜龙 · 旧存档无首胜，消耗的蛋不会因重新载入而复制",()=>{
 const s=fresh();delete s.frost222;
 const defaults={wins:0,eggs:0,difficulty:0,best:[0,0,0],wings:false,saddle:false};
 assert.deepEqual(reload(s).frost222,defaults);
 assert.deepEqual(frostState({wins:-10,best:[1],eggs:NaN,saddle:true,wings:true}),defaults);
 s.frost222=frostState({wins:3,eggs:0,best:[-4,123,Infinity],difficulty:2});
 assert.deepEqual(reload(s).frost222,{wins:3,eggs:0,best:[0,123,0],difficulty:2,wings:true,saddle:true});
});

test("霜龙 · 扇面会扩宽，尾扫中心无伤，冰锥按真实落点判断",()=>{
 const h={kind:"beam",x:47,y:118,angle:0,dir:-1,count:3,span:83};
 assert.ok(!frostDanger(h,10,118));assert.ok(!frostDanger(h,48,235));
 assert.ok(frostDanger(h,690,235));
 h.kind="tail";h.span=280;
 assert.ok(!frostDanger(h,47,118));assert.ok(frostDanger(h,47,398));assert.ok(!frostDanger(h,498,118));
 h.kind="ice";h.span=104;
 assert.ok(frostDanger(h,292,35));assert.ok(!frostDanger(h,171,118));
 const w=makeFrost();for(let i=0;i<160;i++)stepFrost(w,{},FIXED_DT);
 assert.equal(w.hazard.kind,"beam");
 const x=w.x,y=w.y,b=w.beat;
 for(let i=0;i<46;i++)stepFrost(w,{},FIXED_DT);
 assert.ok(Math.abs(w.x-x)<1e-6&&Math.abs(w.y-y)<1e-6);assert.notEqual(b,w.beat);
});
test("霜龙 · 四灵绝技共用冷却，闪避取消攻击，冰桥仅保护真实桥面",()=>{
 const w=makeFrost();
 stepFrost(w,{KeyK:true},FIXED_DT);assert.ok(w.current&&w.charge);
 assert.equal(swapFrost(w),false);
 stepFrost(w,{Space:true},FIXED_DT);
 assert.equal(w.charge,null);assert.ok(w.dash&&w.guard);
 assert.equal(swapFrost(w),true);assert.equal(w.ride,1);assert.ok(w.k>4);
 assert.equal(swapFrost(w),false);
 const tiger=makeFrost(1),start=tiger.distance;
 stepFrost(tiger,{KeyK:true},FIXED_DT);assert.ok(tiger.distance<start-300);
 const bird=makeFrost(2);bird.freeze=1.3;bird.life=38;
 stepFrost(bird,{KeyK:true},FIXED_DT);assert.ok(bird.burn);assert.equal(bird.freeze,0);assert.equal(bird.life,52);
 const turtle=makeFrost(3);
 stepFrost(turtle,{KeyK:true},FIXED_DT);
 assert.ok(iceBridge(turtle,(turtle.bx+turtle.ex)/2,(turtle.by+turtle.ey)/2));
 assert.ok(!iceBridge(turtle,200,315));
});
test("霜龙 · 120 Hz 键盘走完四骑与三档难度，末段需手动终结",()=>{
 assert.equal(FIXED_DT,1/120);
 for(let i=0;i<4;i++)clear(i);
 assert.ok(clear(0,2).elapsed>clear(0,1).elapsed);
 const w=clear(0,0,true);
 assert.equal(w.finish,0);assert.equal(frostPrize(fresh(),w),"");
 stepFrost(w,{KeyR:true},FIXED_DT);assert.ok(w.finish>0);
});
test("霜龙 · 站桩会失败，伊芙琳可救援一次，撤退不扣主线生命",()=>{
 const s=fresh(),hp=s.hp;
 s.snow222.companion=true;
 const w=makeFrost(2,1,undefined,s);
 let calls=0;
 for(let i=0;i<120*76&&w.state==="battle";i++){
  const prev=w.aid;stepFrost(w,{},FIXED_DT);
  if(w.aid&&!prev)calls++;
 }
 assert.equal(calls,1);assert.equal(w.state,"lost");assert.equal(w.life,0);
 assert.equal(frostPrize(s,w),"");assert.equal(s.hp,hp);
});
test("霜龙 · 太古首胜、满包信箱、难度纪录、双外观开关与独立存档",()=>{
 const s=fresh(),ore=s.ore;
 for(let i=0;i<BAG_LIMIT;i++)s.gear.bag.push(rollGear(s,{rng:()=>.25}));
 Object.assign(s.snow222,{step:8,room:5,opened:63,night:true});
 const w=clear(0,1,false,s);bindFrostLook(s);assert.ok(!frostLook(s.life.outfit));
 const first=frostPrize(s,w,()=>.96);
 assert.match(first,/冰龙蛋/);assert.match(first,/信箱/);assert.equal(frostPrize(s,w),"");
 assert.ok(frostLook(s.life.outfit));assert.ok(!frostLook(fresh().life.outfit));
 const a=reload(s);
 assert.equal(a.frost222.eggs,1);assert.ok(a.frost222.wings&&a.frost222.saddle);
 assert.equal(a.frost222.best[1],Math.round(w.elapsed*100));assert.equal(a.frost222.best[0],0);
 assert.equal(a.isles.tokens,41);assert.equal(a.ore,ore+30);
 const b=a.gear.mailbox[0];assert.equal(b.rarity,6);assert.equal(b.name,"霜月神裁");
 assert.equal(b.vfxStyle,"frost");assert.equal(b.set,"starfrost");
 a.frost222.wings=a.frost222.saddle=false;
 frostPrize(a,clear(0,0,false,a),()=>.96);
 const final=reload(a);assert.equal(final.frost222.wins,2);assert.equal(final.frost222.eggs,1);
 assert.equal(final.frost222.saddle,false);assert.equal(final.frost222.wings,false);
});

test("霜龙 · 衣橱可单独摘下翼和鞍，换发型不重置龙翼，常规翼可正常覆盖",()=>{
 const s=fresh();
 let saves=0;
 const home={s,room:{opts:{}},tip:{},tab:"closet",refresh(){},commit(){saves++;}};
 const fit=id=>Hearth.prototype.act.call(home,id);
 fit("frost:wings");assert.equal(saves,0);
 s.frost222.wins=1;
 fit("frost:wins");assert.equal(saves,0);assert.equal(s.frost222.wins,1);
 fit("frost:wings");fit("frost:saddle");fit("wear:hair:2");
 assert.ok(frostLook(s.life.outfit)&&s.frost222.saddle);
 fit("wear:wings:3");assert.equal(s.life.outfit.wings,3);
 assert.ok(!frostLook(s.life.outfit)&&s.frost222.saddle);
 fit("frost:wings");fit("frost:saddle");fit("suit:2");
 assert.ok(!frostLook(s.life.outfit)&&!s.frost222.saddle);
 assert.equal(saves,7);
});
