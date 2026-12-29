import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {skyState} from "../js/sky2.js";
import {Game} from "../js/engine.js";
import {cloudAction} from "../js/cloud2.js";
import {hudScales,desktopHud,fighting217} from "../js/desktop217.js";

test("桌面界面 · 新档智能收起，三个旧版布局保留，缩放只接受预设值",()=>{
 const a=fresh().sky;
 assert.equal(a.hud,3);assert.equal(a.hudScale,100);
 for(const hud of [0,1,2])assert.equal(skyState({hud}).hud,hud);
 for(const bad of [-1,2.1,"110",5e7,NaN,Infinity]){
  const b=skyState({hudScale:bad,hud:bad});
  assert.equal(b.hud,3);assert.equal(b.hudScale,100);
 }
});

test("桌面界面 · 按键页允许独立切换布局与缩放，读档保留选择，无效值不写档",()=>{
 const s=fresh(),g=new Game(s);
 let html="",saved=0;
 const env={g,active:"sky",show(k,v){html=v;},save(){saved++;},btn:(k,v)=>v};
 cloudAction(env,"sky:keys");assert.match(html,/智能收起/);assert.match(html,/F9/);
 for(const v of hudScales){
  cloudAction(env,"sky:scale:"+v);
  assert.equal(parseSave(JSON.stringify(s)).sky.hudScale,v);
 }
 for(let j=0;j<4;j++){
  cloudAction(env,"sky:hud:"+j);
  assert.equal(parseSave(JSON.stringify(s)).sky.hud,j);
 }
 for(const id of ["sky:scale:0","sky:scale:90","sky:hud:4","sky:hud:.5"])cloudAction(env,id);
 assert.equal(saved,7);assert.equal(s.sky.hud,3);assert.equal(s.sky.hudScale,110);
});

test("桌面界面 · 靠近活怪即展开，脱战缓收；试剑、挑战、空挥均能显示战斗栏",()=>{
 const g=new Game(fresh()),body={dataset:{}};
 desktopHud(g,false,body);assert.equal(body.dataset.uiMode,"field");
 g.mobs=[{x:g.p.x+120,y:g.p.y,hp:10,max:10,type:0}];
 desktopHud(g,false,body);assert.equal(body.dataset.uiMode,"battle");
 g.mobs[0].hp=0;g.time+=.25;
 assert.ok(fighting217(g));
 g.time+=1;assert.ok(!fighting217(g));
 g.p.attack=.2;assert.ok(fighting217(g));
 for(const key of ["duel","run199","trial","evoTrial","nian"]){
  const h=new Game(fresh());h[key]={};
  assert.ok(fighting217(h),key);
 }
 const arena=new Game(fresh());arena.spar("dummy");
 assert.ok(fighting217(arena));
});
