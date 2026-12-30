// A look is shared by the two scene actors for a single step. No link to the
// save, the portrait rig, the next scene, or a companion that just despawned.
const looks = new WeakMap();
const {max,min,cos,sin,exp,abs,PI}=Math;
export const ramp232=(x,a,b)=>{
  const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t);
};
export function meet232(p,o){
  const close=o&&(o.kind==="stroke"||o.kind==="shoulder"||o.kind==="splash"||o.kind==="chase");
  const line=looks.get(p);
  if(line)line.near=close?o:null;
  else if(close)looks.set(p,{near:o});
}

// The wings, long hair and hem have their own springs in LumiRig. Drive those
// joints with the lag of the upper body across changes of direction. Leaving
// a field, a dash or combat clears the travel impulse without a delayed kick.
export class Flow232 {
  constructor(){this.reset();}
  reset(){
    this.speaker=null;
    this.prevX=this.prevY=this.sway=this.drop=this.gust=this.heave=0;
    this.pull=this.hem=this.water=this.cold=this.touch=0;
  }
  step(p,dt,walk,rest,climate,t){
    const speed=walk?min(1.32,p.gait?.speed||0):0;
    const x=(p.dir?.x||0)*speed,y=(p.dir?.y||0)*speed,face=p.face||1;
    const stride=(p.gait?.phase||0)*PI;
    const beat=1-exp(-dt*13);
    const line=looks.get(p),companion=line?.near;
    if(line)line.near=null;
    if(!walk&&!rest||climate?.lite){this.reset();return;}
    // Split the recoil of a stop into a short weight transfer and a slower
    // settling wave. Clamp discontinuities on instant keyboard reversals.
    const kick=min(1,max(-1,(this.prevX-x)*face+(this.prevY-y)*.53));
    this.prevX=x;this.prevY=y;
    this.sway=min(1,max(-1,this.sway*exp(-dt*14)+kick));
    this.drop+=(this.sway-this.drop)*beat;
    this.water+=((climate?.weather==="rain"||climate?.weather==="storm"?1:0)-this.water)*(1-exp(-dt*3.8));
    this.cold+=((climate?.weather==="snow"?1:0)-this.cold)*(1-exp(-dt*4.8));
    const gust=climate?.weather==="storm"?.5+.5*cos(2.8*t):0;
    this.gust+=(gust-this.gust)*(1-exp(-dt*6));
    const flutter=sin(stride-.87)*speed;
    const step=sin(2*stride-.74)*speed;
    this.pull=(.16*this.drop+.054*flutter-.064*y+this.gust*face*.117)*(1-.22*this.water);
    this.hem=.115*(this.sway-this.drop)+.066*step-.063*flutter-.057*y+this.gust*face*.094;
    this.heave=.017*this.sway-.013*this.drop+.004*step;
    // Keep automatic gestures subordinate to explicit interactions.
    if(!companion||!rest||p.drawn||this.touch&&this.speaker!==companion)this.touch=0;
    else this.touch=ramp232(companion.motionTime||0,.15,.6);
    this.speaker=companion;
  }
  perform(p,sp,a,t,free){
    sp.squashY*=1-this.heave-.012*this.gust;
    sp.tilt+=this.gust*.025+(p.face||1)*(.022*this.sway-.016*this.drop);
    if(!free||a.reveal||a.fatigue>.3)return;
    const breathing=sin(t*2.53-.26)+.12*sin(t*5.06);
    a.nod+=breathing*.8;
    a.head+=.009*sin(t*2.53-.79);
    a.left+=.025*breathing;a.right+=.025*breathing;
    a.nod+=this.water*1.02+.54*this.cold*max(0,sin(t*2.27));
    const o=this.speaker;
    if(!this.touch||!o||a.shade||a.chill||a.warm||a.lookTime>0)return;
    const sign=(o.x>p.x?1:-1)*(sp.flip||1);
    const shoulder=o.kind==="shoulder",stroke=o.kind==="stroke";
    const f=this.touch;
    const nod=sin((o.motionTime||0)*5.7-.5);
    a.gaze+=sign*.74*f;
    a.head+=sign*f*(shoulder?-.066:.08);
    a.nod+=f*((shoulder?-1.9:3.3)+nod*1.03);
    if(shoulder||stroke){
      const reach=f*((shoulder?.77:.25)+.094*nod);
      if(sign>0){a.right-=reach;a.bendR-=.15*f;}
      else {a.left-=reach;a.bendL-=.15*f;}
      a.blink=max(a.blink,max(0,nod)**8*f*.98);
    }
  }
}

// A crouch, flight, landing and reset share the same clock for paws, shadow,
// and the insect. Age is the duration of this specific chase, never wall time.
export function pounce232(age){
  const cycle=age%1.85;
  if(cycle<.42||cycle>1.01)return 0;
  const u=(cycle-.42)/.59;
  return 4*u*(1-u);
}
export function napSite232(o,w){
  const site=w.list;
  // Favourites in the little house: tank, futon, hearth, wardrobe. Prefer
  // the player's placed bed to a preset spot, and stay clear of the stairs.
  let x=[528,285,730,211][o.id],y=[304,420,336,313][o.id];
  if(w.area!=="room"){x=[168,328,607,719][o.id];y=373;}
  if(site){
    const preferred=o.id===0?"tank":o.id===1?"use:bed":o.id===2?"rest:fire":"closet";
    for(const a of site)if(a.id===preferred || o.id===1&&(a.id==="rest:mat"||a.id==="rest:canopy")){
      x=a.x;y=a.y>486?a.y-49:a.y+52;break;
    }
    // Search once at the beginning of a nap, not every tick. Adapts to
    // configurable furniture slots while leaving the doors walkable.
    for(let i=0;i<33;i++){
      const angle=i*PI*.25,radius=48*Math.ceil(i/8);
      const tx=x+radius*cos(angle),ty=y+radius*.63*sin(angle);
      if(tx<92||tx>803||ty<278||ty>525||Math.hypot(tx-w.p.x,ty-w.p.y)<69)continue;
      let taken=false;
      for(const a of site){
        if(abs(a.x-tx)<a.w*.4+29&&abs(ty-a.y)<37){taken=true;break;}
      }
      if(!taken){x=tx;y=ty;break;}
    }
  }
  o.nestX=x;o.nestY=y;
}
