import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../js/story.js";
import { stamp21, hour21 } from "../js/calendar21.js";
import { bakeWeather, weatherAt, paintWeather, paintBackdropLight } from "../js/weather.js";
import { prepareRoom } from "../js/room.js";
import { landscape } from "../js/estateArt.js";
import { seasonWash } from "../js/homeAtlas21.js";

// Record the actual gradient colours and draw order, including whole-scene
// rectangle fills that would otherwise go unnoticed in a canvas stub.
const noop=()=>{};
function context(canvas={},calls=[]) {
  const gradient=()=>({stops:[],addColorStop(at,colour){
    this.stops.push(colour.slice(1).match(/../g).map(v=>parseInt(v,16)));
  }});
  return new Proxy({
    canvas,globalAlpha:1,
    createLinearGradient:gradient,createRadialGradient:gradient,
    fillRect(x,y,w,h) {
      if(this.fillStyle.stops)canvas.stops=this.fillStyle.stops;
      if(w>=900 && h>=600)calls.push("wash");
    },
    drawImage(image,...args) {
      if(image.stops && args.at(-2)>=900)calls.push(image);
      if(image.src?.endsWith("foxLight.webp"))calls.push("lantern");
      if(image.src?.endsWith("estate.webp"))calls.push("prop");
    },
    beginPath(){this.lines=0;},
    lineTo(){this.lines++;},
    stroke(){if(this.lines>50)calls.push("rain");},
  },{get:(obj,key)=>obj[key]??noop});
}
function prepare(t){
  for(const key of ["document","Image"]){
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
  }
  globalThis.Image=class {naturalWidth=1536;naturalHeight=1024;};
  globalThis.document={createElement:()=>({getContext(){return context(this);}})};
  prepareRoom();
  bakeWeather();
}

test("Storm at 17:00 in spring lights only the background, including the photo and reduced effects paths",t=>{
  prepare(t);
  const s=fresh();
  s.clock=30*240+123;
  assert.equal(stamp21(s),"第 2 年 · 春 3 日");
  assert.equal(hour21(s),17);
  const sky=weatherAt(s);
  assert.equal(sky.weather,"storm");
  const layers=[];
  paintBackdropLight(context({},layers),sky);
  assert.equal(layers.length,1);
  const light=layers[0];
  for(const [r,g,b,a] of light.stops)assert.ok(r<g && g<b && a>0 && a<128);
  for(const area of ["flowers","farm","yard","room","pasture","glass"]){
    for(const lite of [false,true])for(const photo of [false,true]){
      const calls=[],c=context({},calls);
      const actor={p:{x:472,y:360},t:1,playAt:-10,fx:{ground:noop},drawLumi(){calls.push("hero");}};
      landscape(c,area,s,1,lite,0,sky,photo?null:actor);
      assert.equal(calls.filter(item=>item===light).length,1,area);
      assert.ok(!calls.includes("wash"),area);
      assert.equal(calls.includes("hero"),!photo,area);
      if(!photo)assert.ok(calls.indexOf(light)<calls.indexOf("hero"),area);
      if(area==="flowers")assert.ok(calls.indexOf(light)<calls.indexOf("lantern"));
      if(area==="flowers"||area==="farm"){
        assert.ok(calls.indexOf(light)<calls.indexOf("prop"));
        assert.equal(calls.includes("rain"),!lite);
      }
    }
  }
});

test("Seasonal particles stay visible without a second full-scene tint",()=>{
  for(let season=0;season<4;season++)for(const lite of [false,true]){
    const calls=[],c=context({},calls);
    let particles=0;
    c.fill=()=>particles++;
    seasonWash(c,season,1,lite);
    assert.ok(particles>0);
    assert.deepEqual(calls,[]);
  }
});

test("Clouds replace warm sunlight on every map and clear daylight preserves the original art",t=>{
  prepare(t);
  for(let zone=0;zone<13;zone++)for(let clock=0;clock<1200;clock+=60){
    const s={zone,clock},sky=weatherAt(s);
    const calls=[],c=context({},calls);
    const v={c,vfx:{lite:true},preset:{weather:false},inView:()=>false,x:0,y:0,w:900,h:600};
    paintWeather(v,s,1);
    assert.equal(c.globalAlpha,1);
    if(sky.weather==="clear" && sky.phase==="day"){
      assert.deepEqual(calls,[]);
      continue;
    }
    assert.equal(calls.length,1);
    const [top,middle]=calls[0].stops;
    if(sky.weather!=="clear"||sky.night){
      for(const [r,,b] of calls[0].stops)assert.ok(r<=b);
    }else{
      assert.ok(top[0]>top[2] && top[3]<=64);
      assert.ok(middle[3]<20);
    }
  }
});
