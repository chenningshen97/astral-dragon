import {refreshPark} from "./homePark218.js";
import {paintSite,paintRoom2,paintSky} from "./skyArt2.js";

import {backdropReady} from "./homeArt2.js";
import { furnishedRoom, setFrame, wallSnapshot } from "./decor.js";
import { loftSheet } from "./decorArt.js";
import { locations } from "./estateMap.js";
import { drawFestivalLamp, prepareLantern } from "./lantern.js";
import { drawFair, springTown } from "./springTown.js";
import { landscape } from "./estateArt.js";
import { prepareBotany } from "./homeBotany2.js";
import { prepareHarvest } from "./harvest.js";
import { W, H, clamp } from "./world.js";
import { Room, roomReady } from "./room.js";
import { LumiRig } from "./rig.js";
import { FIXED_DT } from "./perf.js";
import { lifeIcon, prepareLife } from "./lifeArt.js";
import { paintWeather, weatherAt } from "./weather.js";
import { drawShower, drawWild } from "./wildArt.js";
import { drawLandmark } from "./garden.js";
import { drawFriend } from "./actors.js";

export const frames = [[1620,1080],[1080,1350],[1280,1280]];
const labels = {
  scene:["旅途","小屋","花园","鱼缸","农场","厨房","卧室","书房","露台","收藏室","温泉","牧场","花房","钓台","展厅","庭院","灵兽乐园"],
  pose:["静立","拔剑","展翼","施法","凯旋","风景"],
  filter:["原色","暖阳","海盐","绯樱","银幕"],
  format:["横幅","竖照","方形"]
};
const tabs = ["","room","flowers","tank","farm","pantry","bedroom","study","orchard","vault","springhouse","pasture","glass","pier","gallery","yard","park"];
function row(key,title) {
  return `<div class="cam-row"><b>${title}</b><div>${labels[key].map((name,i)=>
    `<button data-option="${key}" data-value="${i}" data-action="photo:${key}:${i}">${name}</button>`).join("")}</div></div>`;
}
export const photoHtml = `<section id="studio" role="dialog" aria-label="星光留影">
  <div class="viewfinder"><canvas id="snapshot" aria-label="鼠标拖动构图，滚轮缩放"></canvas></div>
  <div class="photo-tools">
    <header>${lifeIcon("camera")}<h2>星光留影</h2><button data-action="photo:hide">净屏</button><button data-action="close" aria-label="关闭">×</button></header>
    <div class="photo-scroll">
      ${row("scene","场景")}${row("pose","动作")}${row("filter","滤镜")}${row("format","画幅")}
      <label class="cam-row"><b>镜头</b><input type="range" min="1" max="3.6" step="0.01" id="lens"><output></output></label>
      <small>拖动取景，滚轮缩放。H 隐藏界面，空格拍照。</small>
    </div>
    <footer><button data-action="photo:reset">居中</button><button data-action="photo:snap">拍摄</button><button data-action="photo:flip">转身</button></footer>
  </div>
  <div class="proof" hidden>
    <img alt="照片预览" id="proof-image">
    <div><button data-action="photo:again">重新取景</button><button data-action="photo:frame">装裱到墙上</button><a id="save-shot">保存 PNG</a><button data-action="photo:share" hidden>分享</button></div>
    <small role="status"></small>
  </div>
</section>`;

// Uniform source-pixel crop independent of the screen size and display density.
export function cameraRect(width,height,ratio,zoom,cx,cy) {
  const w=Math.min(width,height*ratio)/clamp(zoom,1,3.6);
  const h=w/ratio;
  return {w,h,x:clamp(cx-w/2,0,width-w),y:clamp(cy-h/2,0,height-h)};
}
const tint=["","#ffa151b0","#51c7edba","#ff77b691","#e3d6bc75"];
const mist=["","#f7b45221","#89ebfa14","#ff95c42a","#dccfc424"];
function finish(c,filter,w,h) {
  if (!filter) return;
  c.save();
  if (filter===4) {
    c.globalCompositeOperation="saturation";
    c.fillStyle="#888";
    c.fillRect(0,0,w,h);
  }
  c.globalCompositeOperation="soft-light";
  c.fillStyle=tint[filter];
  c.fillRect(0,0,w,h);
  c.globalCompositeOperation="screen";
  c.fillStyle=mist[filter];
  c.fillRect(0,0,w,h);
  c.restore();
}

// An independent, paused portrait renderer. Nothing here advances game state,
// moves the real camera or includes HUD, nameplates or combat hit indicators.
export class PhotoStudio {
  constructor(popup,game,assets,view,tab,reduced,commit=()=>{}) {
    this.commit=commit;
    this.root=popup.querySelector("#studio");
    this.canvas=this.root.querySelector("#snapshot");
    this.proof=this.root.querySelector(".proof");
    this.lens=this.root.querySelector("#lens");
    this.game=game;
    this.assets=assets;
    this.room=new Room(this.canvas,game.s,assets,view.preset.id==="low",reduced);
    this.room.t=1.75;
    this.v=Object.assign(Object.create(view),{canvas:this.canvas,c:this.room.ctx,t:view.t});
    this.station=tab;
    this.now=Date.now();
    prepareHarvest();
    prepareBotany();
    const input=tab?.sheet==="tank"?"tank":tab?.area||tab;
    this.scene=input?Math.max(1,tabs.indexOf(input)):0;
    this.pose=this.scene===3?5:tab?.sheet==="closet"?1:0;
    this.filter=this.format=0;
    this.flip=1;
    this.bind();
    this.setPose();
    this.reset();
  }
  setPose() {
    const r=this.room,p=r.player;
    r.rig=new LumiRig();
    p.drawn=Number(this.pose===1||this.pose===4);
    p.victory=Number(this.pose===4);
    p.cast=Number(this.pose===3);
    r.rig.blinkTimer=80;
    if (this.pose===2) r.rig.triggerGesture("flapWings");
    for (let i=0;i<84;i++) r.rig.update(p,FIXED_DT,r.opts.appearance);
  }
  reset() {
    this.zoom=[2.05,1.04][this.scene]??1;
    this.cx=this.scene?450:this.game.p.x;
    this.cy=this.scene?300:this.game.p.y-66;
    this.sync();
  }
  sync() {
    const [w,h]=frames[this.format];
    this.canvas.style.setProperty("--ratio",w/h);
    for(const button of this.root.querySelectorAll("[data-option]")) {
      button.setAttribute("aria-pressed",this[button.dataset.option]===+button.dataset.value);
    }
    this.root.querySelector('[data-action="photo:flip"]').disabled=this.pose===5;
    this.mark();
  }
  mark() {
    this.lens.value=this.zoom;
    this.root.querySelector("output").textContent=this.zoom.toFixed(2)+"×";
    this.dirty=true;
  }
  world(c) {
    const {game,v}=this, s=game.s, climate=weatherAt(s);
    if(s.zone>=7){
      const img=this.assets.shops2;
      if(game.room2){
        const i=game.room2.i;
        c.drawImage(img,i%2*img.width/2,(i>>1)*img.height/2,img.width/2,img.height/2,0,0,W,H);
        paintRoom2(v,game,v.t,this.assets);
      }else{
        c.drawImage(this.assets["realm"+(s.zone-7)],0,0,W,H);
        paintWeather(v,s,v.t);
        paintSky(v,game,v.t,this.assets);
      }
      for(const o of game.objects)if(o.sky||o.saga)paintSite(v,o,v.t,game,this.assets);
      return;
    }
    c.drawImage(this.assets[["village","grove","palace","bay","jadeThicket","frostVale","vault"][s.zone]],0,0,W,H);
    paintWeather(v,s,v.t);
    v.drawEnvironment(s.zone,v.t,climate,s.soundscape?.unlocked);
    if (!s.zone && s.spring?.decor !== false) springTown(v,v.t,climate);
    drawShower(v,v.t,game);
    for (const o of game.objects) {
      if (!v.inView(o.x,o.y,136)) continue;
      if (o.id==="spring") drawFair(v,o,v.t,climate);
      else if (o.wild) drawWild(v,o,v.t,game);
      else if (o.sprite===-8 || o.sprite===-9) drawLandmark(v,o,v.t,climate);
    }
    if (this.pose!==5 && s.stage>=3 && !(s.sky?.saga?.party>=0)) {
      c.save();
      c.translate(game.p.x-91*this.flip,game.p.y+12);
      drawFriend(c,s.pet+1,87,v.t);
      c.restore();
    }
  }
  tick() {
    if (!this.dirty || this.disposed || !this.proof.hidden) return;
    const {scene,canvas,room:r,v,game:{s,p}}=this, c=r.ctx;
    const [w,h]=frames[this.format];
    if (canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;}
    const rect=cameraRect(scene?900:W,scene?600:H,w/h,this.zoom,this.cx,this.cy);
    this.cx=rect.x+rect.w/2;
    this.cy=rect.y+rect.h/2;
    Object.assign(v,rect);
    const k=w/rect.w;
    c.save();
    c.setTransform(k,0,0,k,-rect.x*k,-rect.y*k);
    c.imageSmoothingQuality="high";
    this.dirty=!prepareLife().naturalWidth;
    if (!scene) this.world(c);
    else {
      r.tab=tabs[scene];
      this.dirty ||= !prepareLife("estate").naturalWidth || (furnishedRoom(r.tab) ? !roomReady() || !loftSheet()?.naturalWidth :
        !prepareLife(scene===2?"meadow":scene===3?"lagoon":"farm").naturalWidth);
      this.dirty ||= !backdropReady(r.tab,s);
      if (scene===2 || scene===4) this.dirty ||= !prepareHarvest().naturalWidth;
      if(r.tab==="park"){
        // Stage the household for a still family portrait. No simulation ticks,
        // timers, earned bond or visitor claims can escape photo mode.
        if(!this.parkStill){
          const park={assets:this.assets,s,p:{y:601},drawLumi(){}};
          refreshPark(park);
          for(const a of park.pack218){
            a.nap=weatherAt(s).night;
            a.turn=a.x>450?-1:1;
          }
          this.parkStill=park;
        }
        landscape(c,r.tab,s,r.t,r.opts.lite,this.now,weatherAt(s),this.parkStill);
      }
      else if (scene===3) r.paint(c,true);
      else landscape(c,r.tab,s,r.t,r.opts.lite,this.now,weatherAt(s));
    }
    if(this.pose!==5) {
      const here=this.station?.area===tabs[scene] && scene!==1;
      c.translate(here?this.station.x:scene?450:p.x,here?this.station.y:scene?([0,452,379,437,469][scene]??435):p.y);
      c.scale(this.flip,1);
      r.opts.scale=[1.52,1.54,1.28,1.94,1.18][scene]??1.32;
      r.opts.drawShadow=scene!==3;
      const guest=s.sky?.saga?.party,img=this.assets.allies2;
      if(guest>=0&&img?.width){
        const h=88*r.opts.scale,w=img.width/img.height*h/4;
        c.drawImage(img,guest*img.width/4+2,0,img.width/4-4,img.height,-w-33,-h,w,h);
      }
      r.rig.draw(c,0,0,r.opts);
      if (s.festival?.equipped) {
        const lamp=prepareLantern();
        this.dirty ||= !lamp.complete;
        drawFestivalLamp(c,-77*r.opts.scale,-57*r.opts.scale,0,50*r.opts.scale,s.festival.wish);
      }
    }
    c.restore();
    finish(c,this.filter,w,h);
    this.root.querySelector('[data-action="photo:snap"]').disabled=this.dirty;
  }
  bind() {
    const cv=this.canvas, points=new Map(), zone=cv.parentElement;
    let tap=false;
    this.lens.oninput=()=>{ this.zoom=+this.lens.value;this.mark(); };
    zone.onpointerdown=e=>{
      if (e.button!==0 || points.size>=2) return;
      zone.setPointerCapture(e.pointerId);
      tap=!points.size;
      points.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0});
    };
    zone.onpointermove=e=>{
      const a=points.get(e.pointerId);
      if (!a) return;
      const dx=e.clientX-a.x, dy=e.clientY-a.y;
      a.d+=Math.abs(dx)+Math.abs(dy);
      if (a.d>6) tap=false;
      if (points.size===2) for(const b of points.values()) if(b!==a) {
        const old=Math.hypot(a.x-b.x,a.y-b.y);
        if(old>10) this.zoom=clamp(this.zoom*Math.hypot(e.clientX-b.x,e.clientY-b.y)/old,1,3.6);
      }
      this.cx-=dx*this.v.w/(Math.max(cv.clientWidth,1)*points.size);
      this.cy-=dy*this.v.h/(Math.max(cv.clientHeight,1)*points.size);
      a.x=e.clientX;
      a.y=e.clientY;
      this.mark();
    };
    zone.onpointerup=e=>{
      if (points.delete(e.pointerId) && tap) this.root.classList.remove("clean");
    };
    zone.onpointercancel=zone.onlostpointercapture=e=>points.delete(e.pointerId);
    zone.onwheel=e=>{
      e.preventDefault();
      this.zoom=clamp(this.zoom*Math.exp(-e.deltaY*.0014),1,3.6);
      this.mark();
    };
  }
  release() {
    if(this.url) URL.revokeObjectURL(this.url);
    this.url=this.file=null;
    this.proof.hidden=true;
    this.proof.querySelector("img").removeAttribute("src");
    this.proof.querySelector("a").removeAttribute("href");
    this.root.querySelector(".photo-tools").inert=false;
  }
  dispose() {
    this.disposed=true;
    this.release();
  }
  snap() {
    this.tick();
    if(this.shooting || this.dirty) return;
    this.shooting=true;
    this.canvas.toBlob(blob=>{
      this.shooting=false;
      if (this.disposed) return;
      if (!blob) {
        this.root.querySelector(".photo-scroll small").textContent="照片生成失败，请重试";
        return;
      }
      const name="铃谷纪行-"+Date.now()+".png";
      const link=this.proof.querySelector("a");
      this.url=URL.createObjectURL(blob);
      link.href=this.url;
      link.download=name;
      this.proof.querySelector("img").src=this.url;
      this.file=new File([blob],name,{type:"image/png"});
      this.proof.querySelector('[data-action="photo:share"]').hidden=!navigator.canShare?.({files:[this.file]});
      this.proof.querySelector("small").textContent=frames[this.format].join(" × ")+"　·　无界面原图";
      this.frameArea=furnishedRoom(tabs[this.scene])?tabs[this.scene]:
        (furnishedRoom(this.station?.area)?this.station.area:"room");
      this.proof.querySelector('[data-action="photo:frame"]').textContent="装裱到"+locations[this.frameArea].title;
      this.proof.hidden=false;
      this.root.querySelector(".photo-tools").inert=true;
    },"image/png");
  }
  act(id) {
    if (this.shooting) return;
    if (!this.proof.hidden) {
      if(id==="frame"){
        const note=this.proof.querySelector("small");
        try{
          if(!setFrame(this.game.s,this.frameArea,wallSnapshot(this.canvas)))throw Error();
          this.commit();
          note.textContent="已挂在"+locations[this.frameArea].title+"。可以继续保存原图。";
        }catch{
          note.textContent="无法制作墙面小照，请保存原图。";
        }
        return;
      }
      if (id==="again") this.release();
      if (id==="share" && this.file && navigator.share)
        navigator.share({files:[this.file]}).catch(err=>{
          if(err.name!=="AbortError") this.proof.querySelector("small").textContent="分享未成功，可选择保存 PNG";
        });
      return;
    }
    if (id==="snap") return this.snap();
    if (id==="hide") return this.root.classList.toggle("clean");
    if (id==="reset") return this.reset();
    if (id==="flip") {this.flip*=-1;this.dirty=true;return;}
    const [key,index]=id.split(":");
    if (!Object.hasOwn(labels,key) || !labels[key][+index]) return;
    this[key]=+index;
    if (key==="scene") return this.reset();
    if (key==="pose") this.setPose();
    this.sync();
  }
}
