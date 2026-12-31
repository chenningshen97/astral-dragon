// The launcher never normalizes or writes a story on preview. The actual game
// still validates the full payload before making the first write.
export const slots = Object.freeze([1,2,3,4,5,6]);
export const intent = {slot:0, expected:null, route:"", guest:false};
export const saveKey = i => "bellvale.story.1."+i;
export const recoveryKey = i => "bellvale.recovery.1."+i;
export const backupRoot = i => "bellvale.backup.1."+i;
const zones = ["铃兰小镇","萤火月林","沉星王庭","风铃海湾","青篁溪","白鹿雪岭","沉星地宫","云上铃都","落樱神社","镜月海岸","永冬雪原","翡翠圣林","无声帝国"];
const shrines=["月下妖精村","深海龙宫","失落天空城","冰封古龙墓"];
const chapters=["没有声音的早晨","林间的回响","向黎明许愿","风吹过铃谷"];
export function place(s) {
 if (s.rail240?.inside) return "星落大陆 · "+(["樱铃古城","翡翠巨森","赤焰龙谷","月影沼泽","流沙王国","星陨圣城"][s.rail240.area]||"星轨车站");
 if (s.journey230?.intro<5) return "序章 · 月林";
 if (s.wild230?.inside) return shrines[s.wild230.site]||"四方秘境";
 if (s.hamlet230?.inside) return "云麦牧场";
 if (s.den222?.inside) return "雪狐小屋";
 if (s.snow222?.inside) return "永冬雪域";
 if (s.garden221?.inside) return "浮空家园";
 if (s.isles?.inside) return "浮空群岛";
 if (s.sea?.inside) return "海底世界";
 if (s.trail?.position) return "铃谷原野";
 return zones[s.zone];
}
export function duration(n) {
 const m=Math.floor(Math.max(0,n||0)/60);
 return (m>=60?Math.floor(m/60)+" 时 ":"")+m%60+" 分";
}
export function preview(raw,i) {
 if(raw===null)return {i,raw,empty:true};
 try {
  const s=JSON.parse(raw);
  if(s.version!==1 || !Number.isInteger(s.zone)|| !zones[s.zone] || !Number.isInteger(s.level) ||
    !Number.isInteger(s.stage)||s.stage<0||s.stage>11||!Array.isArray(s.fish)) throw Error();
  const j=s.journey230, time=Number.isSafeInteger(j?.savedAt)&&j.savedAt>0&&j.savedAt<864e13?j.savedAt:0;
  return {i,raw,valid:true,level:s.level,place:place(s),prologue:!s.rail240?.inside&&j?.intro<5,chapter:s.rail240?.inside?"星轨归乡":j?.intro<5?"消失的第十三声":chapters[s.stage<4?0:s.stage<7?1:s.stage<10?2:3],
    played:duration(Number.isFinite(j?.seconds)?j.seconds:s.clock),time};
 } catch {return {i,raw,broken:true};}
}
export function scan(store){
 const all=slots.map(i=>preview(store.getItem(saveKey(i)),i));
 const prev=all[Number(store.getItem("bellvale.current"))-1];
 const resume=prev?.valid?prev:all.filter(x=>x.valid).sort((a,b)=>b.time-a.time)[0];
 return {all,resume};
}
export function recoveries(store){
 const keys=[];
 for(let i=0;i<store.length;i++){
  const k=store.key(i);
  const m=/^bellvale\.(recovery|backup)\.1\.([1-6])(?:\.pre\d+(?:\.\d+)?)?$/.exec(k);
  if(m)keys.push({...preview(store.getItem(k),+m[2]),label:m[1]==="recovery"?"上次进入前":"升级前",key:k});
 }
 return keys.sort((a,b)=>b.time-a.time);
}
export function importEmpty(store,i,raw,validate){
 if(!slots.includes(i)||typeof raw!=="string"||raw.length>2500000)throw Error("无效的存档文件");
 const state=validate(raw);
 if(store.getItem(saveKey(i))!==null)throw Error("此位置已有存档，未覆盖");
 store.setItem(saveKey(i),JSON.stringify(state));
}
export function exportFile(raw,i){
 const a=document.createElement("a");
 a.download="铃谷纪行-存档"+i+"-"+Date.now()+".json";
 a.href=URL.createObjectURL(new Blob([raw],{type:"application/json"}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
