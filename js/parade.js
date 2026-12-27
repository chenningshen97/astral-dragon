import { fxAudio, sound } from "./audio.js";
import { prepareParade, procession, foreground } from "./paradeArt.js";

// Positions are on the town's walkable cobbles. A branch leads to a plum
// blossom on each leg. The procession waits at the lamp, even for slow walkers.
export const STATIONS=[
  {x:456,y:502, name:"迎春", plum:{x:622,y:509}},
  {x:760,y:704, name:"纳福", plum:{x:627,y:610}},
  {x:943,y:594, name:"如意", plum:{x:814,y:754}},
  {x:1022,y:416,name:"安康", plum:{x:1128,y:561}},
  {x:705,y:297, name:"团圆", plum:{x:837,y:385}},
  {x:757,y:461, name:"龙珠"},
];
// On alternate runs the flower team weaves through the inner plaza.
// Keep the five main lamps in the same order so the guiding route is familiar.
const inner=STATIONS.map((o,i)=>i===5?o:{...o,plum:[
  {x:575,y:655},{x:675,y:495},{x:755,y:535},{x:815,y:395},{x:815,y:515}
][i]});
export const LEG_SECONDS=4.8;
const end=STATIONS.length-1;
const cap=1e14;

function near(p,q,r) {
  const x=p.x-q.x, y=p.y-q.y;
  return x*x+y*y<=r*r;
}
function hit(p,q) {
  return Math.abs(p.x-q.x)<33 && p.y>=q.y-75 && p.y<=q.y+20;
}
function accent() {
  sound(176,.36,.08,.52);
  sound(514,.064,.025,.45,0,"triangle");
}

// An in-world activity, never stored in the save. The existing game owns
// movement, pathfinding and pause boundaries, including the 120 Hz clock.
export class Parade {
  constructor(game,onFinish) {
    this.game=game;
    this.s=game.s;
    this.onFinish=onFinish;
    this.time=this.age=this.index=this.lamps=this.flowers=0;
    this.touched=this.picked=this.done=false;
    this.stations=game.s.nian?.parades%2===1?inner:STATIONS;
    this.stage=this.stations[0];
    this.finish=null;
    this.turn=0;
    this.mainBurst={age:10,x:0,y:0};
    this.plumBurst={age:10,x:0,y:0};
    this.aim=null;
    this.aimTarget=null;
    this.art=prepareParade();
    this.setText();
    game.stop();
    accent();
  }
  get valid() {
    const g=this.game;
    return !this.done && g.parade===this && g.s===this.s && this.s.zone===0 && !g.trial && !g.arena && !g.nian && !g.evoTrial && !g.ko;
  }
  get progress() { return Math.min(1,this.age/LEG_SECONDS); }
  get flower() {
    return !this.picked && this.age<LEG_SECONDS ? this.stage.plum : null;
  }
  setText(){
    this.score="亮灯 "+this.lamps+" / 5　梅花 "+this.flowers+" / 5";
    this.hint=this.finish ? "金币 +"+this.finish.coins+"　星矿 +"+this.finish.ore :
      this.index===end ? "回广场中央接龙珠" :
      this.touched ? (this.flower?"灯已点亮，快去拾梅花！":this.index===4?"花龙正在送来龙珠":"花龙点头后，下一盏灯就亮了") :
      "触碰「"+this.stage.name+"」灯"+(this.flower?"　·　顺路拾梅花":"");
  }
  cancel() {
    if(this.game.parade===this){
      this.clearAim();
      this.game.parade=null;
    }
    this.done=true;
  }
  clearAim(){
    if(this.aim && this.game.path===this.aim) this.game.stop();
    this.aim=null;
  }
  follow(target) {
    this.game.go(target,false);
    this.aim=this.game.path;
    this.aimTarget=target;
    return true;
  }
  pick(point) {
    if(!this.valid || this.finish) return false;
    if(this.flower && hit(point,this.flower)) return this.follow(this.flower);
    if(!this.touched && hit(point,this.stage)) return this.follow(this.stage);
    return false;
  }
  key(code) {
    if(!this.valid) return false;
    if(code==="Escape"){this.cancel();return true;}
    if(code!=="Enter" || this.finish) return false;
    if(!this.touched) this.follow(this.stage);
    else if(this.flower) this.follow(this.flower);
    return true;
  }
  burst(b,target) {
    b.x=target.x;b.y=target.y-26;b.age=0;
  }
  award() {
    if(!this.valid || this.finish || this.index!==end || this.lamps!==end || !near(this.game.p,this.stage,47)) return;
    const s=this.s,n=s.nian, count=this.lamps+this.flowers;
    const first=!n.parades, record=count>n.best;
    const coins=Math.max(0,Math.min(cap-s.coins,(first?88:10)+this.flowers*4));
    const ore=Math.max(0,Math.min(cap-s.ore,(first?3:0)+(count===10?1:0)));
    s.coins+=coins;
    s.ore+=ore;
    n.parades=Math.min(1e7,n.parades+1);
    n.best=Math.max(n.best,count);
    this.finish={count,coins,ore,record,first};
    this.clearAim();
    this.turn=Math.min(this.age,.92)*.25;
    this.age=0;
    this.setText();
    fxAudio("evolve");
    this.onFinish?.(this.finish);
  }
  tick(dt) {
    if(!this.valid) return this.cancel();
    this.time+=dt;
    const prev=this.age;
    this.age+=dt;
    this.mainBurst.age+=dt;
    this.plumBurst.age+=dt;
    if(this.finish) {
      if(this.age>6.4) this.cancel();
      return;
    }
    if(this.index!==end && prev<LEG_SECONDS && this.age>=LEG_SECONDS) {
      if(!this.picked && this.aimTarget===this.stage.plum) this.clearAim();
      this.setText();
    }
    const p=this.game.p,f=this.flower;
    if(f && near(p,f,42)) {
      this.burst(this.plumBurst,f);
      this.flowers++;
      this.picked=true;
      this.setText();
      fxAudio("starGain",null,this.flowers);
    }
    if(!this.touched && near(p,this.stage,47)) {
      this.burst(this.mainBurst,this.stage);
      if(this.index===end) return this.award();
      this.touched=true;
      this.lamps++;
      this.setText();
      fxAudio("loot");
    }
    if(this.touched && this.age>=LEG_SECONDS) {
      this.stage=this.stations[++this.index];
      this.age=0;
      this.touched=this.picked=false;
      this.setText();
      accent();
    }
  }
  paint(view,assets) {
    if(this.valid && this.art) procession(this,view,assets);
  }
  overlay(view) {
    if(this.valid && this.art) foreground(this,view);
  }
}
