import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,backupKey,needsMigration,preserveOriginal} from "../js/story.js";
import {nianState,stageOf,finishNian,petCub,feedCub,stroll,BellLesson} from "../js/nian.js";
import {followCub,paintCub} from "../js/nianArt.js";
import {FIXED_DT} from "../js/perf.js";

const win=(elapsed=18,hard=false)=>({won:true,hard,elapsed});
const reload=s=>parseSave(JSON.stringify(s));

test("1.9.0 春节装扮、福印及多槽备份保留，年兽进度首次补齐",()=>{
  const s=fresh(),data=new Map(),root=backupKey(3);
  s.life.outfit.dress=3;s.spring.puzzles=9;s.spring.fu=true;
  s.cottage.pantry.berry=22;delete s.nian;
  const raw=JSON.stringify(s);
  assert.ok(needsMigration(raw));
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  data.set(root,"very old");data.set(root+".pre190","older");
  preserveOriginal(storage,3,raw);preserveOriginal(storage,3,raw);
  assert.equal(data.get(root+".pre195"),raw);
  assert.equal(data.get(root+".pre190"),"older");
  assert.equal(data.get(root),"very old");assert.equal(data.size,3);
  const updated=parseSave(raw);
  assert.deepEqual(updated.nian,nianState());
  assert.equal(updated.spring.puzzles,9);
  assert.equal(updated.life.outfit.dress,3);
  assert.equal(updated.spring.fu,true);
  assert.equal(updated.cottage.pantry.berry,22);
  assert.equal(needsMigration(JSON.stringify(updated)),false);
});

test("无战绩不解锁，畸形记录不能越级、写入负数或污染另一槽",()=>{
  const a=nianState({wins:-1,bond:90,name:180,hardWins:1,follow:true,trail:Infinity,best:10});
  assert.deepEqual(a,nianState());
  const s=fresh(),other=fresh();
  assert.equal(feedCub(s,0),0);
  assert.equal(petCub(s.nian),0);
  assert.equal(finishNian(s,{won:false,elapsed:11}),null);
  assert.equal(finishNian(s,win(NaN)),null);
  assert.deepEqual(s,other);
  finishNian(s,win());
  assert.equal(other.nian.wins,0);
  assert.deepEqual(reload(s).nian,s.nian);
});

test("守岁和劫火分开计时，首次奖励各一次，结算幂等且不改血量与主线",()=>{
  const s=fresh(),r=win(31.123),{coins,ore,hp,stage}=s;
  assert.equal(finishNian(s,r).coins,268);
  assert.equal(finishNian(s,r),null);
  assert.equal(finishNian(s,win(35)).record,false);
  assert.equal(finishNian(s,win(73,true)).coins,388);
  assert.equal(finishNian(s,win(70,true)).coins,80);
  assert.equal(s.coins,coins+268+32+388+80);assert.equal(s.ore,ore+24);
  assert.equal(s.stage,stage);assert.equal(s.hp,hp);
  const a=reload(s).nian;
  assert.equal(a.record,3112);assert.equal(a.hardRecord,7000);
  assert.equal(a.wins,4);assert.equal(a.hardWins,2);assert.equal(a.follow,true);
});

test("抚摸、轮换偏好与两次成长，满亲密不会再吞作物",()=>{
  const s=fresh(),a=s.nian,p=s.cottage.pantry;
  finishNian(s,win());
  assert.equal(petCub(a),4);assert.equal(petCub(a),0);
  p.berry=0;
  assert.equal(feedCub(s,0),0);assert.equal(feedCub(s,3),0);
  Object.assign(p,{berry:2,pumpkin:9,wheat:3});
  assert.equal(feedCub(s,0),12);
  assert.equal(stageOf(a),0);
  assert.equal(feedCub(s,1),12);
  assert.equal(stageOf(a),1);
  assert.equal(feedCub(s,0),7);
  a.bond=89;
  assert.equal(feedCub(s,2),1);assert.equal(stageOf(a),2);
  assert.equal(feedCub(s,1),0);assert.equal(p.pumpkin,8);
  assert.equal(p.wheat,2);assert.equal(p.berry,0);
  assert.deepEqual(reload(s).nian,a);
});

test("小年兽听铃游戏支持重播、连音、错后重试，且每局只奖一次",()=>{
  for(const [i,xp] of [6,30,90].entries()){
    const a=nianState({wins:1,bond:xp}),l=new BellLesson(a,()=>.46);
    const hear=()=>{
      let last=-1,lights=0;
      for(let n=0;n<670&&!l.ready;n++){
        l.tick(FIXED_DT);
        if(l.lit>=0&&last<0)lights++;
        last=l.lit;
      }
      assert.ok(l.ready);
      assert.equal(lights,3+i);
    };
    assert.equal(l.press(a,1),"wait");hear();
    assert.equal(l.press(a,1),"hit");
    assert.equal(l.press(a,0),"retry");
    assert.equal(l.pos,0);assert.equal(a.bond,xp);
    hear();
    for(let n=0;n<3+i;n++)assert.equal(l.press(a,1),n===2+i?"win":"hit");
    l.replay();assert.equal(l.press(a,1),"wait");
    assert.equal(a.games,1);assert.equal(a.bond,Math.min(90,xp+10+i*2));
  }
});

test("自然移动增进感情，跨图、传送、演武和年兽战不计距离",()=>{
  const g={s:fresh(),p:{x:30,y:700},emit(){}};
  finishNian(g.s,win());
  const a=g.s.nian;
  assert.equal(stroll(a,Infinity),0);
  const tick=()=>followCub(g,FIXED_DT);
  tick();const cub=g.cub;
  g.p.x+=750;tick();assert.notEqual(cub,g.cub);
  g.s.zone=2;tick();assert.equal(a.trail,0);
  for(let i=0;i<750;i++){g.p.x+=3;tick();}
  assert.equal(a.bond,10);assert.equal(a.trail,0);
  for(let i=0;i<1300;i++)tick();
  assert.equal(g.cub.pose,2);assert.equal(a.bond,10);
  g.arena={};tick();assert.equal(g.cub,null);
  g.arena=null;g.nian={};tick();assert.equal(g.cub,null);
  g.nian=null;a.follow=false;tick();assert.equal(g.cub,null);
});

test("两套年兽图集六姿态都在源图内，减弱效果关闭光星",()=>{
  const assets={nianGuard:"guard",nianCub:"cub"};
  let draws=0;
  const noop=()=>{};
  const ctx={save:noop,restore:noop,beginPath:noop,ellipse:noop,fill:noop,translate:noop,rotate:noop,scale:noop,
    drawImage(img,x,y,w,h){assert.equal(img,draws<6?"cub":"guard");assert.ok(x>=0&&x+w<=1536&&y>=0&&y+h<=1024);draws++;}};
  for(const t of [0,2])for(let i=0;i<6;i++)paintCub(ctx,assets,t,i,0,0,50,-1,7,true);
  assert.equal(draws,12);
});

test("折返停步后与露弥分开，出战伙伴和小年兽各在一侧",()=>{
  const g={s:fresh(),p:{x:760,y:490,face:1},emit(){}};
  finishNian(g.s,win());
  const a=g.s.nian;
  const tick=()=>followCub(g,FIXED_DT);
  tick();
  for(let i=0;i<25;i++){g.p.x+=3;tick();}
  for(let i=0;i<120;i++)tick();
  assert.ok(g.cub.x<g.p.x-60);
  g.s.stage=3;
  for(let i=0;i<180;i++)tick();
  assert.ok(g.cub.x>g.p.x+60);
  assert.equal(a.trail,75);
});
