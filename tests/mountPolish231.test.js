import test from "node:test";
import assert from "node:assert/strict";
// Mock canvases must not escape to the other mount suites in a shared process.
import {bakeWake231,contact231,wake220,strike220} from "../js/rideAura220.js?mountPolish231";
import {mount219,stepRide219,rideAction220} from "../js/ride219.js";
import {FIXED_DT as dt} from "../js/perf.js";

function drawing(){
 const state={alpha:1,depth:0,images:[],paths:0,surfaces:0,gradients:0};
 const gradient=()=>{state.gradients++;return {addColorStop(){}};};
 const c=new Proxy({
  save(){state.depth++;},restore(){state.depth--;},
  drawImage(image,...args){
   assert.ok(args.every(Number.isFinite));
   state.images.push({image,alpha:c.globalAlpha,width:args[2]});
  },
  createRadialGradient:gradient,createLinearGradient:gradient,
  fill(){state.paths++;}
 },{get:(o,k)=>o[k]??((...args)=>assert.ok(args.every(Number.isFinite)))});
 return {c,state,document:{createElement(){
  state.surfaces++;return {getContext:()=>c};
 }}};
}
test("231 · soft shadows compress on launch and the mount brushes are baked only once",()=>{
 const {c,state,document}=drawing(),before=globalThis.document;
 try{
  globalThis.document=document;
  bakeWake231();
  const {surfaces,gradients}=state;
  assert.ok(surfaces>0&&gradients>0);
  bakeWake231();
  const m=mount219(),p={face:1,x:120,y:240};
  stepRide219(m,p,0,1);
  contact231(c,m,1,false,false,false);
  assert.equal(state.images.length,2);
  m.jump=1;
  contact231(c,m,1,false,false,false);
  const [ground,,leap]=state.images;
  assert.ok(leap.alpha<ground.alpha&&leap.width<ground.width);
  assert.equal(leap.image,ground.image);
  for(let id=0;id<4;id++){
   stepRide219(m,p,0,id);
   rideAction220(m,"skill",1,0);
   for(let i=0;i<60;i++){
    p.x+=3;stepRide219(m,p,dt,id);
    wake220(c,m,p.x,p.y,1,id===3,false);
    strike220(c,m,false);
   }
  }
  assert.equal(state.depth,0);
  assert.equal(state.surfaces,surfaces);
  assert.equal(state.gradients,gradients);
 }finally{
  if(before===undefined)delete globalThis.document;
  else globalThis.document=before;
 }
});
test("231 · aerial silk wakes cannot stretch across a reversal, a stop, or a warp",()=>{
 const m=mount219(),p={face:1,x:120,y:240};
 stepRide219(m,p,0,0);
 function move(n,dx){
  for(let i=0;i<n;i++){p.x+=dx;stepRide219(m,p,dt,0);}
 }
 function paint(){
  const {c,state}=drawing();
  wake220(c,m,p.x,p.y,1,false,false);
  assert.equal(state.depth,0);
  return state.paths;
 }
 move(64,3);
 assert.ok(paint()>0);
 move(3,-3);
 // The single new point has no trailing segment to connect.
 assert.ok(paint()<=1);
 move(60,0);
 assert.equal(paint(),0);
 move(64,-3);assert.ok(paint()>0);
 move(1,110);
 assert.equal(paint(),0);
});
