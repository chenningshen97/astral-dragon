import {rollGear,addGearToBag} from "./gear.js";
import {award} from "./isles220.js";
export const passages=[
 {layer:0,x:231,y:316,name:"竹溪瀑布",i:0,index:20,hint:"瀑布后似乎有风铃声"},
 {layer:1,x:911,y:224,name:"圣林树洞",i:1,index:21,hint:"树洞里似乎有风铃声"},
 {layer:2,x:920,y:579,name:"沉船暗流",i:2}
];
export const gateRange=32;
export function hiddenGate(p){
 for(const o of passages)if(p.layer===o.layer&&Math.hypot(o.x-p.x,o.y-p.y)<gateRange)return o;
 return null;
}
export function hintGate(c,w){
 if(w.map||!w.assets.vendors220)return;
 const o=passages[w.p.layer];if(!o||Math.hypot(o.x-w.p.x,o.y-w.p.y)>295)return;
 const t=w.t,x=o.x,y=o.y-29;
 c.save();c.translate(x,y);
 const im=w.assets.vendors220;
 c.shadowColor="#214955";c.shadowBlur=w.lite?0:4;
 c.drawImage(im,4,419,410,386,-22,-13,44,42);
 c.fillStyle="#fffcd0";
 for(let j=0;j<7;j++){
  c.beginPath();c.arc(Math.cos(j*27)*17,22-(t*18+j*13)%46,1.1,0,Math.PI*2);c.fill();
 }
 c.restore();
}
export function runVault(s,id){
 const a=s.isles;
 // Only the reward advances the permutation. Quitting and reloading cannot reroll it.
 let n=(a.seed+1+id*103+811*a.dives)>>>0;
 const deck=[[388,443],[678,390],[977,467],[1237,593],[895,706],[464,678]];
 for(let i=5;i;i--){
  n=(Math.imul(n,1664525)+1013904223)>>>0;
  const j=n%(i+1),q=deck[i];deck[i]=deck[j];deck[j]=q;
 }
 return {id,deck,elapsed:0,index:0,started:false,won:false,limit:40-id*4};
}
export function claimVault(s,u){
 if(!u.started||u.won||u.index!==u.deck.length||u.elapsed>u.limit)return "";
 u.won=true;
 const a=s.isles,first=!(a.compass&1<<u.id),n=first?12:5;
 a.compass|=1<<u.id;a.dives++;award(s,n);
 const gear=rollGear(s,{rarity:first?4:u.elapsed<19?4:3,forceSet:true});
 const result=addGearToBag(s,gear);
 return "回廊用时 "+u.elapsed.toFixed(1)+" 秒　·　云羽 +"+n+"　「"+gear.name+"」已入"+(result.status==="mailbox"?"信箱":"包");
}
