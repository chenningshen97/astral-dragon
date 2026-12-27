import {careState,care,readyMeal} from "./cubCare.js";
// Persistent New Year state. Actor / encounter and training clocks stay out of saves.
export const CUB_NAMES=["团岁","小焰","糖球","如意","灯芯","阿福"];
export const CUB_STAGES=["初遇","知心","守岁灵兽"];
export const FOOD=[["berry","绯星莓"],["pumpkin","南瓜"],["wheat","小麦"]];
export const MAX_BOND=90;
export const stageOf=a=>a.bond>=MAX_BOND?2:a.bond>=30?1:0;
const count=(v,max=1e7)=>Number.isSafeInteger(v)&&v>0&&v<=max?v:0;
export function nianState(raw){
  const a=raw||{},wins=count(a.wins), hardWins=count(a.hardWins,wins);
  const parades=count(a.parades);
  return {
    ...careState(a),parades,best:parades?count(a.best,10):0,
    wins,hardWins,record:wins>hardWins?count(a.record):0,hardRecord:hardWins?count(a.hardRecord):0,
    bond:wins?count(a.bond,MAX_BOND):0, name:count(a.name,CUB_NAMES.length-1),
    fed:wins?count(a.fed):0, games:wins?count(a.games):0,
    petted:!!wins&&a.petted===true, follow:!!wins&&a.follow!==false,
    trail:wins&&Number.isFinite(a.trail)&&a.trail>=0&&a.trail<2250?a.trail:0
  };
}
export function bond(a,n){
  const old=a.bond;
  if(a.wins && Number.isInteger(n)&&n>0)a.bond=Math.min(MAX_BOND,old+n);
  return a.bond-old;
}
export function finishNian(s,r){
  const a=s.nian;
  if(!r.won||!Number.isFinite(r.elapsed)||r.elapsed<=0||r.awarded)return null;
  r.awarded=true;
  const first=!a.wins, hard=!!r.hard;
  const firstHard=hard && !a.hardWins;
  const field=hard?"hardRecord":"record";
  const cs=Math.max(1,Math.round(r.elapsed*100));
  const record=!a[field]||cs<a[field];
  if(record)a[field]=cs;
  a.wins=Math.min(1e7,a.wins+1);
  if(hard)a.hardWins=Math.min(1e7,a.hardWins+1);
  if(first)a.follow=true;
  const xp=bond(a,first?6:hard?14:8);
  const coins=Math.min(1e14-s.coins,first?268:firstHard?388:hard?80:32);
  const ore=Math.min(1e14-s.ore,first?8:firstHard?12:hard?3:1);
  s.coins+=coins;
  s.ore+=ore;
  return {first,firstHard,coins,ore,record,xp};
}
export function petCub(a){
  if(!a.wins||a.petted)return 0;
  a.petted=true;
  return bond(a,4);
}
export function feedCub(s,id){
  const a=s.nian,p=s.cottage.pantry;
  if(!a.wins||!readyMeal(a)||!Number.isInteger(id)||!FOOD[id])return 0;
  const key=FOOD[id][0];
  if(!count(p[key],1e14))return 0;
  const favorite=a.fed%FOOD.length;
  p[key]--;
  care(a,id===favorite?"treat":"meal");
  a.fed++;
  return bond(a,id===favorite?12:7);
}
// Travel earns friendship by actual walking distance, never wall time or teleports.
export function stroll(a,distance){
  if(!a.follow||!a.wins||a.bond>=MAX_BOND||!(distance>0&&distance<8))return 0;
  a.trail+=distance;
  if(a.trail<2250)return 0;
  a.trail-=2250;
  return bond(a,4);
}

// Watch the cub touch the three bells, then repeat its sequence at your own pace.
export class BellLesson{
  constructor(a,random=Math.random){
    this.pattern=Array.from({length:3+stageOf(a)},()=>Math.min(2,Math.floor(random()*3)));
    this.replay();
  }
  replay(){
    if(this.done)return;
    this.pos=0;
    this.clock=-.48;
    this.ready=false;
    this.lit=-1;
  }
  tick(dt){
    if(this.ready||this.done)return;
    this.clock+=dt;
    const i=Math.floor(this.clock/.88);
    if(i>=this.pattern.length)this.ready=true;
    this.lit=this.ready||i<0||this.clock% .88>.58?-1:this.pattern[i];
  }
  press(a,id){
    if(!this.ready||this.done||!a.wins||!Number.isInteger(id)||id<0||id>2)return "wait";
    if(this.pattern[this.pos]!==id){this.replay();return "retry";}
    if(++this.pos<this.pattern.length)return "hit";
    this.done=true;
    a.games++;
    care(a,"play");
    this.xp=bond(a,10+2*(this.pattern.length-3));
    return "win";
  }
}
