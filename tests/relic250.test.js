import test from "node:test";
import assert from "node:assert/strict";
import {fresh,stats,parseSave,needsMigration,preserveOriginal,backupKey,changeBuild} from "../js/story.js";
import {
 relicCap250,relicState250,relicStats250,relicFactor250,relicPerks250,relicDrop250,
 craft250,alter250,build250,primary250,salvage250,quality250,wash250,spares250
} from "../js/relic250.js";
import {relicPanel250,relicAction250} from "../js/relicPanel250.js";

const resume=s=>parseSave(JSON.stringify(s));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);
const unlucky=()=>.995;
function stocked(){
 const s=fresh();
 Object.assign(s.relic250,{dust:10000,flame:1000});
 return s;
}

test("万象神兵 · 三槽旧档先备份，赠品不自动改数值，不串档",()=>{
 const s=fresh();
 s.arsenal.weapon=4;s.hp=67;
 delete s.relic250;
 const raw=JSON.stringify(s),old=stats(s),map=new Map();
 assert.equal(needsMigration(raw),true);
 for(let n=1;n<=3;n++){
  const root=backupKey(n);map.set(root,"former");
  preserveOriginal({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},n,raw);
  assert.equal(map.get(root),"former");
  assert.equal(map.get(root+".pre250"),raw);
 }
 const a=parseSave(raw),b=parseSave(raw);
 assert.deepEqual(a.relic250,relicState250(null,4));
 assert.equal(a.hp,s.hp);assert.deepEqual(stats(a),old);
 assert.equal(needsMigration(JSON.stringify(a)),false);
 assert.ok(alter250(a,1,"equip"));
 assert.equal(b.relic250.worn[0],0);
 assert.deepEqual(resume(a).relic250,a.relic250);
});

test("万象神兵 · 导入仅保留唯一物品、有效词条和相符部位，空匣读档不重复赠送",()=>{
 const r=relicState250(),i=r.bag[0];
 r.bag.push(i,{...i,id:3,rank:8},{...i,id:4,slot:10},{...i,id:-1},null);
 r.stones=[-1,null,9];r.worn=[1,1,2,3];r.builds=[[2,2,2,3],null,"x"];
 i.lines=[{t:9,roll:1,lock:true},{t:0,roll:100,lock:true}];
 const z=relicState250(r);
 assert.equal(z.bag.length,2);
 assert.deepEqual(z.worn.slice(0,4),[1,0,0,0]);
 assert.deepEqual(z.stones,[0,0,9]);
 assert.deepEqual(z.builds[0].slice(0,4),[0,2,0,0]);
 assert.equal(z.builds[2],null);
 assert.deepEqual(z.bag[0].lines,[{t:0,roll:72,lock:true},{t:1,roll:100,lock:false}]);
 assert.deepEqual(relicState250(z),z);
 assert.deepEqual(relicState250({bag:[]}).bag,[]);
});

test("万象神兵 · 七击、十二件、八首领保底独立计数，满匣不挤掉装备也不消耗保底",()=>{
 const s=fresh(),r=s.relic250;
 for(let n=0;n<6;n++)assert.equal(relicDrop250(s,0,false,false,unlucky),"");
 assert.match(relicDrop250(s,0,false,false,unlucky),/普通/);
 for(let n=1;n<12;n++)relicDrop250(s,0,false,true,()=>.55);
 assert.equal(r.pity,0);assert.equal(r.bag.at(-1).rank,4);
 for(let n=1;n<=7;n++)assert.match(relicDrop250(s,0,true,false,unlucky),/星焰/);
 assert.deepEqual([r.flame,r.boss,r.stones[2]],[7,7,8]);
 assert.ok(alter250(s,1,"equip"));
 while(r.bag.length<relicCap250)relicDrop250(s,0,false,true,()=>.55);
 const before=JSON.stringify(r.bag),pity=r.pity,dust=r.dust;
 assert.match(relicDrop250(s,0,true,false,unlucky),/折为/);
 assert.equal(r.boss,7);assert.equal(r.pity,pity);assert.ok(r.dust>dust);
 assert.equal(JSON.stringify(r.bag),before);assert.equal(r.worn[0],1);
 assert.ok(alter250(s,2,"salvage"));
 assert.match(relicDrop250(s,0,true,false,unlucky),/太古/);
 assert.equal(r.bag.at(-1).rank,6);assert.equal(r.boss,0);
});

test("万象神兵 · 六流派 2/4/6 件与传说专属按出战武器计算，不重复叠加四件效果",()=>{
 for(let w=0;w<6;w++){
  const s=stocked(),p=w===1?"leech":w===5?"ward":"extra";
  const special=[.08,.10,.12,.10,.15,.18][w];
  for(let n=1;n<=6;n++){
   const i=craft250(s,w,n-1,1,unlucky);
   const earlier=relicStats250(s);
   assert.ok(alter250(s,i.id,"equip"));
   assert.notEqual(relicStats250(s),earlier);
   assert.equal(relicStats250(s),relicStats250(s));
   assert.equal(relicStats250(s).counts[w],n);
   const base=n===6?1.18:n>=2?1.06:1;
   near(relicFactor250(s,w,false,false,false),base);
   near(relicFactor250(s,w,true,true,true,24),base+special);
   near(relicFactor250(s,(w+1)%6,true,true,true,24),1);
   const power=n===6?(w===1?.04:w===5?.2:.35):n>=4?(w===1?.025:w===5?.12:.2):0;
   near(relicPerks250(s,w)[p],power);
  }
  const restored=resume(s);
  assert.deepEqual(relicStats250(restored),relicStats250(s));
 }
});

test("万象神兵 · 首领材料锻造，十部位加成进入面板属性，资源不足不扣费",()=>{
 const s=fresh(),r=s.relic250,pre=stats(s),dust=r.dust;
 assert.equal(craft250(s,2,0,1),null);
 assert.equal(r.dust,dust);
 relicDrop250(s,2,true,false,unlucky);
 relicDrop250(s,2,true,false,unlucky);
 const spear=craft250(s,2,0,1);
 assert.deepEqual([spear.form,spear.slot,spear.rank,r.flame,r.dust],[2,0,4,0,3]);
 assert.ok(alter250(s,spear.id,"equip"));
 r.dust=200;
 for(let k=1;k<10;k++){
  const i=craft250(s,2,k,0);
  assert.ok(alter250(s,i.id,"equip"));
 }
 assert.equal(new Set(r.worn).size,10);
 const post=stats(s);
 for(const k of ["atk","max","critRate","critMult","healMult","power","speedMult"])assert.ok(post[k]>pre[k],k);
 for(const k of ["cool","artCoolMult"])assert.ok(post[k]<pre[k],k);
});

test("万象神兵 · 强化、精炼、锁词条、洗练与宝石替换均尊重上限，回收返还宝石",()=>{
 const s=stocked(),r=s.relic250;
 r.miss=6;relicDrop250(s,0,false,false,unlucky);
 const i=r.bag.at(-1),alter=(op,k)=>alter250(s,i.id,op,k,unlucky);
 assert.equal(i.rank,0);assert.equal(alter("pin",0),false);
 for(let q=0;q<7;q++){
  assert.equal(i.rank,q);
  assert.equal(i.lines.length,quality250[q].affixes);
  if(q<6)assert.ok(alter("refine"));
 }
 assert.equal(alter("refine"),false);
 assert.ok(alter("pin",0));
 const pin={...i.lines[0]},unlocked={...i.lines[1]},cost=wash250(i),before=r.dust;
 assert.ok(alter("wash"));
 assert.equal(before-r.dust,cost);
 assert.deepEqual(pin,i.lines[0]);assert.notDeepEqual(unlocked,i.lines[1]);
 assert.equal(new Set(i.lines.map(l=>l.t)).size,i.lines.length);
 for(let k=1;k<=10;k++){
  const was=primary250(i);
  assert.ok(alter("up"));assert.ok(primary250(i)>was);
 }
 assert.equal(alter("up"),false);
 assert.ok(alter("gem",0));assert.equal(alter250(s,2,"gem",0),false);
 assert.ok(alter("gem",1));assert.deepEqual(r.stones,[1,0,1]);
 assert.ok(alter("lock"));assert.equal(alter("salvage"),false);
 assert.ok(alter("lock"));const dust=r.dust;
 assert.ok(alter("salvage"));assert.equal(r.dust,dust+salvage250(i));
 assert.deepEqual(r.stones,[1,1,1]);assert.equal(alter("salvage"),false);
});

test("万象神兵 · 配装引用实体，阻止误拆，连续换装生命比例不漂移，不复活",()=>{
 const s=stocked(),r=s.relic250;
 const set=id=>changeBuild(s,alter250,id,"equip");
 assert.ok(set(1));assert.ok(build250(s,0,"save"));
 const full=stats(s).max;
 assert.ok(set(2));assert.ok(build250(s,1,"save"));
 assert.ok(changeBuild(s,alter250,2,"up"));
 assert.equal(s.hp,stats(s).max);assert.ok(s.hp>full);
 const next=stats(s).max;
 assert.ok(changeBuild(s,build250,0,"equip"));assert.equal(s.hp,full);
 assert.equal(alter250(s,2,"salvage"),false);
 s.hp=53;
 for(let k=0;k<20;k++){
  changeBuild(s,build250,1,"equip");assert.equal(stats(s).max,next);
  changeBuild(s,build250,0,"equip");assert.equal(s.hp,53);
 }
 s.hp=0;changeBuild(s,build250,1,"equip");assert.equal(s.hp,0);
 assert.equal(r.bag.length,2);assert.deepEqual(resume(s).relic250,r);
});

test("万象神兵 · 面板锻造、方案、幻化切换与二次确认回收",()=>{
 const s=fresh(),r=s.relic250;
 const act=id=>relicAction250(s,"relic:"+id);
 assert.match(relicPanel250(s),/神兵匣/);
 act("tab:1");act("form:1");act("slot:3");
 assert.match(relicPanel250(s,act("rank:0")),/绯月修罗/);
 assert.equal(act("create").changed,true);
 assert.deepEqual([r.bag.at(-1).form,r.bag.at(-1).slot],[1,3]);
 assert.ok(act("equip").changed);act("tab:2");
 assert.ok(act("save:1").changed);
 assert.match(relicPanel250(s,act("clear:1")),/原方案将被清空/);
 assert.ok(act("clear:1").changed);
 act("tab:3");act("skin:1");
 assert.equal(s.forge217.skins[1],1);assert.equal(act("skin:5").changed,false);
 assert.equal(resume(s).forge217.skins[1],1);
 act("tab:0");act("off");
 assert.match(relicPanel250(s,act("salvage")),/确认回收/);
 act("cancel");assert.equal(r.bag.length,3);
 assert.equal(act("salvage").changed,false);assert.ok(act("salvage").changed);
 assert.equal(r.bag.length,2);
});

test("万象神兵 · 批量回收只处理闲置普通精良重复品，保留同套同部位最佳品和投入过的装备",()=>{
 const s=fresh(),r=s.relic250;
 for(let n=0;n<8;n++){r.miss=6;relicDrop250(s,0,false,false,unlucky);}
 r.bag[2].rank=1;
 assert.ok(alter250(s,4,"lock"));
 assert.ok(alter250(s,5,"up"));
 assert.ok(alter250(s,6,"gem",2));
 assert.ok(alter250(s,7,"equip"));assert.ok(build250(s,0,"save"));
 assert.ok(alter250(s,8,"equip"));
 assert.deepEqual(spares250(r).map(i=>i.id),[9,10]);
 const dust=r.dust;
 relicPanel250(s);
 assert.match(relicPanel250(s,relicAction250(s,"relic:spares")),/确认回收 2 件/);
 assert.equal(r.dust,dust);
 assert.ok(relicAction250(s,"relic:spares").changed);
 assert.equal(r.dust,dust+4);assert.equal(r.bag.length,8);
 assert.deepEqual(spares250(r),[]);
});
