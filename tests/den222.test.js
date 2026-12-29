import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {cubName,nurseryState,incubate,hatch,nurseryStep,assign,activeBeast} from "../js/nursery221.js";
import {day21,hour21} from "../js/calendar21.js";
import {DenVisit} from "../js/denVisit222.js";
import {rooms,furniture,denState,placeDen,exhibit,keepsakes,meal,fishAction,denPose,familiar,
        embrace,populateDen,stepCub,cubActor,nature} from "../js/den222.js";
const load=s=>parseSave(JSON.stringify(s));
const step=(w,o,count,inside=true)=>{
 for(let i=0;i<count;i++){w.t+=1/120;stepCub(w,o,0,1/120,inside);}
};
function chalet(){
 const s=fresh();
 const w={a:s.nursery221,s,watch:{weather:"clear"},p:{x:715,y:560},look:{},t:0,
  items:s.garden221.items,blur(){this.target=null;},populate(){populateDen(this)},save(){},sound(){},say(){}};
 w.den=new DenVisit(w);w.den.panel=()=>{};
 return w;
}
test("五室各自保存且兼容没有室内数据的老档，错误摆件不会拖垮整间家园",()=>{
 const s=fresh();delete s.den222;
 assert.deepEqual(load(s).den222,denState());assert.equal(rooms.length,5);
 const d=denState();assert.deepEqual(d,denState(d));assert.notEqual(d.rooms[0],denState().rooms[0]);
 const broken=denState({inside:1,room:9,rooms:[[[99,120,580],[9,300,700,42,0],null],[[]],[],[],[]]});
 assert.equal(broken.inside,false);assert.equal(broken.room,0);assert.deepEqual(broken.rooms[0],[[9,300,700,0,-1]]);
 assert.deepEqual(broken.rooms[2],[]);
});
test("家具独立旋转、移动与收纳，门口及已有家具不能叠放，旅行商人解锁音乐盒",()=>{
 const s=fresh(),d=s.den222;
 assert.equal(furniture.length,17);
 d.room=3;d.inside=true;d.rooms[3]=[];
 assert.notEqual(placeDen(s,[1,768,780,3]),"");
 assert.equal(placeDen(s,[1,332,570,4]),"");
 assert.notEqual(placeDen(s,[1,334,570,4]),"");
 assert.equal(placeDen(s,[1,386,577,7],0),"");
 assert.equal(placeDen(s,[8,386,624,1]),"");
 assert.notEqual(placeDen(s,[15,990,671,0]),"");s.snow222.shop=true;
 assert.equal(placeDen(s,[15,990,671,2]),"");
 assert.deepEqual(load(s).den222,d);
 assert.equal(placeDen(s,d.rooms[3][0],0,true),"");assert.equal(d.rooms[3].length,2);
});
test("八件雪境遗珍与五件异域藏品按进度解锁，改展不复制也不吞掉原收藏",()=>{
 const s=fresh(),d=s.den222;d.room=4;
 assert.ok(!exhibit(s,0,3));
 s.snow222.relics=255;s.isles.delivered=1;s.sky.battle.tide.wins=s.sky.battle.sun.wins=s.wyrm221.wins=s.frost222.wins=1;
 assert.equal(keepsakes(s),8191);
 for(let i=0;i<13;i++){
  assert.ok(exhibit(s,0,i));assert.ok(exhibit(s,1,i));assert.equal(d.rooms[4][0][4],-1);
  assert.equal(d.rooms[4][1][4],i);assert.equal(load(s).den222.rooms[4][1][4],i);
 }
 assert.ok(!exhibit(s,1,13));assert.ok(exhibit(s,1,-1));assert.equal(s.snow222.relics,255);
});
test("小屋鱼缸与露台同步，图鉴、日常厨房与可用鱼肉互不覆盖",()=>{
 const s=fresh(),now=Date.now();
 s.fish[2]=1;s.meals=2;s.cottage.pantry.mint=1;
 assert.equal(fishAction(s,2,now).ok,true);assert.equal(fishAction(s,1,now).ok,false);
 assert.equal(fishAction(s,5,now).ok,true);assert.equal(fishAction(s,5,now+1).ok,false);
 assert.ok(meal(s,0).ok);assert.equal(s.meals,1);assert.equal(s.cottage.refuge.dishes[0],1);
 assert.equal(s.fish[2],1);assert.ok(load(s).life.terrace.tank.includes(2));
 assert.ok(fishAction(s,2,now).ok);assert.ok(!s.life.terrace.tank.includes(2));
 assert.ok(meal(s,4).ok);assert.ok(!meal(s,4).ok);
 const day=day21(s);denPose(s,"wake");assert.equal(day21(s),day+1);assert.equal(hour21(s),7);
 denPose(s,"wake");assert.equal(day21(s),day+1);assert.ok(meal(s,4).ok);
 assert.notEqual(denPose(s,"read"),denPose(s,"read"));
});
test("冰龙蛋扣一次，温度、性格和专属羁绊跨存档保留，长大后能备鞍",()=>{
 const s=fresh();assert.ok(!incubate(s,16));s.frost222.eggs=1;
 assert.ok(incubate(s,16));assert.equal(s.frost222.eggs,0);assert.ok(!incubate(s,16));
 const data=load(s),a=data.nursery221;
 assert.equal(a.incubating,16);
 for(let i=0;i<3600;i++)nurseryStep(a);
 const p=hatch(a,()=>.93);assert.equal(cubName(p),"月冰龙");assert.equal(nature(p),4);assert.ok(p.frost);
 assert.equal(hatch(a),null);assert.equal(embrace(data,0),false);
 p.love=45;assert.ok(embrace(data,0));assert.equal(data.den222.bond,16);
 p.xp=72;p.stage=2;assign(data,0,"ride");
 const b=load(data);assert.deepEqual(activeBeast(b,0),p);
 assert.equal(nurseryState({pack:[{id:1,mood:3}]}).pack[0].trait,3);
});
test("方向换房、坐卧与离开，狐狸的相遇和幼崽行为都在已有庭院循环中",()=>{
 const w=chalet(),d=w.den;w.s.snow222.rescued=true;
 d.enter(0);assert.equal(w.cubs.length,1);assert.equal(w.cubs[0].idx,-1);
 assert.ok(familiar(w.s,-1));assert.equal(w.s.den222.foxLove,4);
 d.use(d.items.findIndex(o=>o[0]===1));assert.equal(d.pose.kind,"sit");d.click("close");
 w.t=2;w.p.x=1478;d.after(1/120);assert.equal(d.d.room,1);
 d.use(d.items.findIndex(o=>o[0]===0));assert.equal(d.pose.kind,"sleep");
 d.click("close");w.t=3;w.p.x=58;d.after(1/120);assert.equal(d.d.room,0);
 w.screen=m=>w.mode=m;w.t=4;w.p.x=768;w.p.y=801;d.after(1/120);
 assert.equal(w.mode,"island");assert.equal(d.d.inside,false);
});
test("高亲密回家迎接，雨中躲檐下，沙发起跳、雪团、两只追逐与睡眠",()=>{
 const w=chalet(),p={mood:3,trait:3,serial:1,love:75},o=cubActor(p,0,412,583);w.cubs=[o];
 step(w,o,1,false);assert.equal(o.act,"greet");
 w.watch.weather="rain";step(w,o,3,false);assert.equal(o.act,"shelter");
 w.watch.weather="snow";o.age=31-5.1;step(w,o,2,false);assert.equal(o.act,"pounce");
 w.watch.weather="clear";w.cubs.push(cubActor({...p,serial:2},1,812,625));o.age=31-5.1+13;
 step(w,o,5);assert.equal(o.act,"chase");
 const [,x,y]=w.den.items.find(v=>v[0]===1);
 o.age=31-5.1+22.2;o.x=x-42;o.y=y-13;step(w,o,12);
 assert.equal(o.act,"sofa");assert.ok(o.height>25&&o.jump>0);
 w.den.enter(3);w.den.pose={kind:"sleep"};w.cubs=[o];o.age=31-5.1+27;o.x=391;o.y=622;step(w,o,650);assert.equal(o.act,"nap");assert.equal(o.sleep,true);
});
