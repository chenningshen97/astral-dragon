// A rush reads an enemy's facing at takeoff so an AI turn during the dodge
// cannot erase an earned flank. No steering, teleports or extra damage calls.
import {kin230} from "./mastery230.js";
import {depthEvent} from "./depth219.js";
import {visible} from "./impact.js";
const {max,min,hypot,abs,round}=Math;
const delay=[.34,.37,.29,.47,.39,.43];
export const COUNTER222=["星剑 · 回锋","双刃 · 绞影","龙枪 · 贯月","星杖 · 逆陨","太刀 · 拔月","巨剑 · 山崩"];
function eligible(m){
 return m?.hp>0&&!m.coreShield&&!m.phaseInv&&!m.nightSeal&&!m.tutor&&!m.executionReserved&&m.type!==7;
}
export function dash222(g){
 const p=g.p;
 p.cross222=null;p.rear222=null;
 if(!p.dashEligible||g.arena?.lesson)return;
 const l=p.leap;
 let best=Infinity;
 for(const m of g.mobs){
  if(!eligible(m)||m.isDummy)continue;
  const x=m.x-p.x,y=m.y-p.y,forward=x*l.x+y*l.y;
  if(forward<12||forward>120)continue;
  const offset=abs(x*l.y-y*l.x);
  if(offset>26+m.size*.28||offset+forward*.22>=best)continue;
  const dir=m.wind&&m.aim?m.aim:m.shieldUp&&m.guardDir;
  const dx=dir?dir.x:m.face<0?1:-1,dy=dir?dir.y:0;
  if(x*dx+y*dy>-8||!visible(g.s.zone,p,m))continue;
  best=offset+forward*.22;
  p.cross222=m;p.fromX222=dx;p.fromY222=dy;
 }
}
export function behind222(g){
 const p=g.p,m=p.cross222;
 if(!eligible(m)||!g.mobs.includes(m))return false;
 const dx=p.x-m.x,dy=p.y-m.y,r=hypot(dx,dy);
 return r<160&&dx*p.fromX222+dy*p.fromY222<-max(9,.33*r)&&visible(g.s.zone,p,m);
}
// Remember the input, not the impact. This keeps heavy attacks and projectile
// travel from paying an extra timing tax while rejecting early buffered taps.
export function lock222(g,rush,marked){
 const p=g.p;
 p.rushSerial222=rush?g.swingSerial:-1;
 p.rear222=rush&&behind222(g)?p.cross222:null;
 p.cross222=null;
 p.perfectSerial222=marked&&p.perfect>0?g.swingSerial:-1;
}
export function edge222(g,m,d,src,meta){
 if(!(d>0)||!eligible(m)||g.arena?.lesson||m.nian||m.duel)return d;
 const p=g.p,serial=meta?.swingSerial;
 if(src==="sword"&&serial!=null&&serial===p.rushSerial222&&serial===g.swingSerial&&m===p.rear222){
  p.rear222=null;
  meta.backstab=true;
  // Guard enemies and dragons already have a large rear multiplier.
  if(m.type!==5&&m.type!==3)d=round(d*1.28);
 }
 if(m.crest222===0&&g.time<m.open222&&(src==="sword"||src==="charge"||src==="pierce"))d=round(d*1.15);
 return d;
}
export function crest222(g,m){
 // A physical three-facet brooch for wild elites, never a new damage gate.
 if(m.isElite&&m.type<7&&m.type!==3&&!m.isDummy&&!m.isSplitChild&&
  !g.trial&&!g.run199&&!g.arena&&!g.nian&&!g.evoTrial&&!g.parade&&!m.duel)m.crest222=3;
}
function fracture(g,m,meta,src,serial,id){
 if(!m.crest222||m.duel||m.crestBeat222===serial)return;
 const heavy=src!=="sword"||meta?.finisher||meta?.weight>=4;
 if(!heavy&&!meta?.counter&&!meta?.precise&&!meta?.backstab)return;
 m.crestBeat222=serial;
 const weight=meta?.counter||meta?.backstab||src==="parry"?2:1;
 m.crest222=max(0,m.crest222-weight);
 if(!m.crest222){
  m.open222=g.time+3.6;
  m.stun=max(m.stun||0,.44);
  depthEvent(g,"prism222",m,id,.55,"碎晶 · 易伤",1);
  return true;
 }
}
export function echo230(g,m){
 const i=m.resonance230,p=g.p;
 if(!(i>=0)||g.arena||g.trial||g.nian||g.evoTrial||g.run199||g.fusion218||g.ko||g.parade||g.room2||g.crossing||g.traverse2)return false;
 // One accent per cadence, even for area attacks against a crowded pack.
 if(!(p.resonance230>g.time)){
  p.resonance230=g.time+1.59;
  depthEvent(g,"pact230",m,i,.55,kin230[i]+" · 共鸣",.53);
 }
 return true;
}
export function contact222(g,m,src,meta){
 if(src!=="sword"&&src!=="charge"&&src!=="pierce"&&src!=="parry"&&src!=="plunge")return;
 // The O thrust advances the art clock rather than the sword clock.
 const p=g.p,serial=src==="pierce"?-2-g.artSerial:meta?.swingSerial??g.swingSerial;
 if(m.coreShield||m.phaseInv||m.nightSeal||m.tutor||m.type===7)return;
 const raw=meta?.form??p.ars.weapon,id=raw>=0&&raw<6?raw:p.ars.weapon;
 const rear=meta?.backstab,precision=meta?.precise||meta?.counter;
 const rush=src==="sword"&&p.rushSerial222===serial;
 const perfect=src==="sword"&&meta?.counter&&p.perfectSerial222===serial;
 const heavy=src!=="sword"||meta?.finisher||meta?.weight>=4;
 // One cut per enemy per swing; the twin blade's second contact has its
 // own delayed trail, so that the return stroke cannot shatter two facets.
 if(m.edgeSerial222===serial&&m.edgeSource222===src)return;
 m.edgeSerial222=serial;m.edgeSource222=src;
 const broke=m.hp>0&&fracture(g,m,meta,src,serial,id);
 m.contact222=g.time;m.edge222=id;
 if(g.arena?.lesson&&!heavy)return broke;
 if(!rear&&p.drawEdge222===serial&&src===p.edgeSource222)return broke;
 p.drawEdge222=serial;p.edgeSource222=src;
 const scale=rear||perfect?1.1:precision||heavy?.88:rush?.82:.55;
 const label=broke?"":rear?"穿身 · 背袭":perfect?COUNTER222[id]:"";
 depthEvent(g,"edge222",m,id,delay[id]+(label?.12:0),label,scale);
 if(meta)meta.edgeCue=rear?3:perfect?2:rush?1:0;
 return broke;
}
