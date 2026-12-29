import test from "node:test";
import assert from "node:assert/strict";
import {
  STOPS, ports, LIMIT, dist211, nearestStop, snap211, ground211, path211,
  remaining211, follow211, lock211, recorded, trailState,
} from "../js/roads211.js";
import {fresh, parseSave, needsMigration, preserveOriginal, backupKey} from "../js/story.js";
import {cottageAction} from "../js/cottage.js";

const point = ({x,y,layer}) => ({x,y,layer});
const tripTo = (from,to) => ({path:path211(from,to),step:1,wait:0});
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-7,`${a} ≠ ${b}`);

test("两层行旅图 · 27 处落点各有独立坐标、编号及可走的路",()=>{
  const ids = [
    ...Array.from({length:13},(_,i)=>"zone"+i),
    "room","farm","flowers","pasture","yard","glass","springhouse","pier","hanabi","dock","ship","ancient","coast","heaven",
  ];
  assert.deepEqual(STOPS.map(o=>o.id),ids);
  assert.equal(LIMIT,0x7ffffff);
  for(const [index,o] of STOPS.entries()){
    assert.equal(o.index,index);
    assert.equal(ports[o.id],o);
    assert.equal(o.layer, index>=7&&index<=12||o.id==="ship"?1:0);
    assert.equal(nearestStop(point(o),0),o);
    assert.equal(nearestStop({...point(o),layer:1-o.layer},0),null);
    close(snap211(o.layer,o.x,o.y).offset,0);
    assert.ok(o.lx>=0 && o.lx<=1536 && o.ly>=0 && o.ly<=1024);
    // Even at the edge of the walkable lane, F should prefer our landing
    // to a nearby stop such as the bay's fishing pier.
    for(const v of STOPS)if(v!==o&&o.layer===v.layer){
      const t=(o.layer?15:24)/dist211(o,v);
      const p={x:o.x+(v.x-o.x)*t,y:o.y+(v.y-o.y)*t,layer:o.layer};
      assert.equal(nearestStop(p,34),o,o.id+" / "+v.id);
    }
  }
});

test("729 组双向导航 · 不穿山越海、跨层必经双码头、起终点相同也能结束",()=>{
  const checked = new Set();
  for(const a of STOPS)for(const b of STOPS){
    const trip=tripTo(a,b),route=trip.path,label=a.id+" → "+b.id;
    assert.deepEqual(route[0],point(a),label);
    assert.deepEqual(route.at(-1),point(b),label);
    const length=remaining211(route);
    assert.equal(length===0,a===b,label);
    assert.equal(length,remaining211(path211(b,a)),label);
    let changes=0,distance=0;
    for(let i=1;i<route.length;i++){
      const u=route[i-1],v=route[i];
      if(u.layer!==v.layer){
        assert.deepEqual([u,v],(u.layer?[ports.ship,ports.dock]:[ports.dock,ports.ship]).map(point));
        changes++;
        distance+=130;
      }else{
        const d=dist211(u,v);
        assert.ok(d>0,label);
        distance+=d;
        // Verify every distinct leg on the painted road, including the bends.
        const key=JSON.stringify([u,v]);
        if(checked.has(key))continue;
        checked.add(key);
        for(const t of [.25,.5,.75]){
          close(snap211(u.layer,u.x+(v.x-u.x)*t,u.y+(v.y-u.y)*t).offset,0);
        }
      }
    }
    assert.equal(changes,a.layer===b.layer?0:1,label);
    assert.equal(length,Math.ceil(distance),label);
    const actor=point(a);
    assert.equal(follow211(actor,trip,length+1),"done",label);
    assert.deepEqual(actor,point(b),label);
    assert.equal(remaining211(route,trip.step,actor),0);
  }
});

test("云舟 · 往返途中持续等待，跨帧多余步数接续步行，落地不重复过渡",()=>{
  for(const [a,b] of [[ports.dock,ports.ship],[ports.ship,ports.dock]]){
    const actor=point(a),trip=tripTo(a,b);
    for(const d of [0,37.5,91.5]){
      assert.equal(follow211(actor,trip,d),"sail");
      assert.deepEqual(actor,point(a));
      assert.equal(trip.step,1);
    }
    assert.equal(trip.wait,129);
    assert.equal(follow211(actor,trip,1),"done");
    assert.deepEqual(actor,point(b));
    assert.equal(trip.wait,0);
    assert.equal(follow211(actor,trip,200),"done");
    assert.deepEqual(actor,point(b));
  }
  const trip=tripTo(ports.dock,ports.zone7),p=point(ports.dock);
  assert.equal(follow211(p,trip,123),"sail");
  assert.equal(follow211(p,trip,27),"walk");
  assert.equal(p.layer,1);
  close(dist211(p,ports.ship),20);
  assert.equal(remaining211(trip.path,trip.step,p),remaining211(trip.path)-150);
  const left=remaining211(trip.path,trip.step,p);
  assert.equal(follow211(p,trip,left),"done");
  assert.deepEqual(p,point(ports.zone7));
});

test("步行与自定路标 · 逐步沿路推进，离路投影限定在本层，复用运算缓存",()=>{
  const scratch={};
  for(const layer of [0,1]){
    const radius=layer?15:24;
    for(const [x,y] of [[0,0],[1536,1024]]){
      const mark=snap211(layer,x,y,scratch);
      assert.equal(mark,scratch);
      assert.equal(mark.layer,layer);
      const foot=point(mark);
      assert.ok(mark.offset>radius);
      const pos=ground211(layer,x,y,scratch);
      assert.equal(pos,scratch);
      close(dist211(foot,pos),radius);
      close(snap211(layer,pos.x,pos.y).offset,radius);
      assert.deepEqual(point(ground211(layer,foot.x+2,foot.y+1,scratch)),
        {x:foot.x+2,y:foot.y+1,layer});
    }
  }
  // Two marks on the same stretch should not detour through either endpoint.
  const u=point(snap211(1,770,745)),v=point(snap211(1,762,762));
  assert.deepEqual(path211(u,v),[u,v]);
  const p=point(ports.farm),trip=tripTo(p,ports.zone12);
  let before=remaining211(trip.path),status,seenBoat=false;
  for(let i=0;i<2000;i++){
    status=follow211(p,trip,3.25);
    const left=remaining211(trip.path,trip.step,p);
    assert.ok(left<=before);
    before=left;
    if(status==="sail")seenBoat=true;
    if(status==="done")break;
  }
  assert.ok(seenBoat);
  assert.equal(status,"done");
  assert.equal(before,0);
  assert.deepEqual(p,point(ports.zone12));
});

test("地点开放与足迹分别计算 · 章节、山海和云上进度独立，足迹不能绕过剧情",()=>{
  const s=fresh();
  s.trail.visited=LIMIT;
  assert.equal(recorded(s,ports.zone0),true);
  for(const [o,stage] of [[ports.zone1,3],[ports.zone2,7]]){
    s.stage=stage-1;
    assert.ok(lock211(s,o));
    assert.equal(recorded(s,o),false);
    s.stage++;
    assert.equal(lock211(s,o),"");
    assert.equal(recorded(s,o),false);
    s.stage++;
    assert.equal(recorded(s,o),true);
  }
  assert.equal(recorded(s,ports.zone3),false);
  s.bay=true;
  assert.equal(recorded(s,ports.zone3),true);
  for(let bits=0;bits<8;bits++){
    s.odyssey.visited=bits;
    assert.equal(lock211(s,ports.zone4),"");
    assert.equal(!!lock211(s,ports.zone5),!(bits&3));
    assert.equal(!!lock211(s,ports.zone6),!(bits&6));
    for(let i=0;i<3;i++)assert.equal(recorded(s,STOPS[4+i]),!!(bits&(1<<i)));
  }
  for(let i=0;i<6;i++){
    s.sky.visited=1<<i;
    assert.deepEqual(STOPS.slice(7,13).filter(o=>recorded(s,o)),[STOPS[7+i]]);
  }
  for(const o of STOPS.slice(13)){
    s.trail.visited=1<<o.index;
    assert.equal(lock211(s,o),"");
    assert.deepEqual(STOPS.slice(13).filter(v=>recorded(s,v)),[o]);
  }
});

test("三槽旧档迁移 · 保留原件、回退后新副本、田地与云上进度，再读地图位置和路标",()=>{
  const data=new Map(),db={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  for(const i of [1,2,3]){
    const s=fresh(),key=backupKey(i);
    s.coins=800*i;
    s.zone=i+7;
    s.sky.visited=1|(1<<i);
    s.summer.step=i;
    s.summer.side[i]=2;
    assert.ok(cottageAction(s,"plant:0:berry",1801116000000+i).ok);
    delete s.trail;
    const raw=JSON.stringify(s);
    assert.ok(needsMigration(raw));
    db.setItem(key,"original-"+i);
    db.setItem(key+".pre210","summer-"+i);
    preserveOriginal(db,i,raw);
    preserveOriginal(db,i,raw);
    assert.equal(db.getItem(key+".pre211.1"),null);
    const rollback=JSON.stringify({...s,coins:20+i});
    preserveOriginal(db,i,rollback);
    assert.equal(db.getItem(key),"original-"+i);
    assert.equal(db.getItem(key+".pre210"),"summer-"+i);
    assert.equal(db.getItem(key+".pre211"),raw);
    assert.equal(db.getItem(key+".pre211.1"),rollback);
    const migrated=parseSave(raw);
    assert.deepEqual(migrated.trail,{visited:0,mark:null,position:null});
    migrated.trail.visited=(1<<ports.ship.index)|(1<<ports.farm.index);
    migrated.trail.position=point(ground211(1,770,745,{}));
    migrated.trail.mark=point(snap211(0,470,520));
    const saved=JSON.stringify(migrated);
    assert.equal(needsMigration(saved),false);
    const loaded=parseSave(saved);
    assert.deepEqual(loaded.trail,migrated.trail);
    assert.equal(loaded.zone,s.zone);
    assert.equal(loaded.sky.visited,s.sky.visited);
    assert.equal(loaded.coins,s.coins);
    assert.deepEqual(loaded.cottage.plots,s.cottage.plots);
    assert.deepEqual(loaded.summer.side,s.summer.side);
    assert.equal(loaded.summer.step,i);
  }
  const raw=data.get(backupKey(1)+".pre211");
  assert.throws(()=>preserveOriginal({getItem:()=>null,setItem:()=>{throw Error("quota");}},1,raw),/quota/);
});

test("存档校验 · 越界、离路、错误层与伪造位图仅重置相关字段",()=>{
  const mark=point(ports.farm);
  for(const bad of [null,{}, {...mark,layer:2},{...mark,x:NaN},{...mark,y:-1},{x:0,y:0,layer:0}]){
    assert.deepEqual(trailState({visited:-1,position:bad,mark}),{visited:0,position:null,mark});
    assert.deepEqual(trailState({visited:2.5,mark:bad,position:mark}),{visited:0,position:mark,mark:null});
  }
  const p=point(ground211(0,0,0,{}));
  const s=fresh();
  s.trail={visited:LIMIT+2,mark:p,position:{...p,edge:{},offset:12}};
  assert.deepEqual(parseSave(JSON.stringify(s)).trail,{visited:1,mark:null,position:p});
});
