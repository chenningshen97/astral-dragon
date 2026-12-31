import {loadSettings,saveSettings,QUALITY_PRESETS,FPS_LABELS} from "./settings.js";
import {WORLD_DIFFICULTIES} from "./difficulty.js";
import {intent,slots,preview,scan,saveKey,recoveries,importEmpty,exportFile} from "./slots230.js";
import {makePad,focusStep} from "./pad230.js";

const icons={
 continue:"M7 4l12 8-12 8z", new:"M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z",
 read:"M4 5h6l2 2h8v12H4z M4 11h16", settings:"M4 7h5m4 0h7M4 17h10m4 0h2 M9 5h4v4H9zM14 15h4v4h-4z",
 sound:"M9 17V6l11-3v11M9 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0m11-3a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0",
 muted:"M4 4l16 16 M9 17v-5m0-6 11-3v10M9 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0",
 full:"M3 9V4h6m6 0h6v5M3 15v5h6m6 0h6v-5",
 guide:"M12 4l8 16-8-4-8 4z", credits:"M12 4C8 2 6 3 3 4v15c3-1 5-2 9 0 4-2 6-1 9 0V4c-3-1-5-2-9 0v15"
};
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>';
const btn=(id,name,cl="",disabled=false)=>'<button type="button" data-go="'+id+'" class="'+cl+'" '+(disabled?"disabled":"")+'>'+name+'</button>';
const row=(id,name,hot=false,disabled=false)=>btn(id,icon(id)+name+'<span>›</span>',"choice230"+(hot?" gold230":""),disabled);
const stamp=t=>t?new Date(t).toLocaleString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}):"旧存档 · 时间未记录";
const select=(id,name,list,value)=>'<label>'+name+'<select data-opt="'+id+'">'+Object.entries(list).map(([v,k])=>'<option value="'+v+'" '+(v===value?"selected":"")+'>'+(k.label||k.name||k)+'</option>').join("")+'</select></label>';
const opt=(id,label,value)=>'<label>'+label+'<input data-opt="'+id+'" type="range" min="0" max="1" step="0.05" value="'+value+'"></label>';
const destinations=[
 ["rail","星轨归乡","sakura240"],
 ["wild","四方秘境","vale230"],["hamlet","云麦牧场","hamlet230"],["home","浮空家园","cover221"],
 ["isles","浮空群岛","cover220"],["sea","月光浅滩","cover219"],["ancient","龙眠古境","grove218"],
 ["snow","永冬雪域","cover222"],["den","云栖小屋","denRoom222"],["frost","霜龙演练","frostBack222"],
 ["hunt","噬星天龙","wyrmBack221"],["world","世界地图","valley211"]
];
const settings=loadSettings();
const pad=makePad();
export function title(start){
 const root=document.createElement("main");
 root.id="dawn230";
 root.setAttribute("aria-label","铃谷纪行");
 let store,db,backups=[],screen="",request=null,loading=false,x=0,y=0,px=0,py=0;
 const stop=new AbortController(),listen=(el,event,fn)=>el.addEventListener(event,fn,{signal:stop.signal});
 const hour=new Date().getHours();
 root.dataset.light=hour>=19||hour<5?"moon":hour<10?"morning":"day";
 root.classList.toggle("lite",settings.reducedFx);
 root.innerHTML=`<div class="vale230"></div><div class="mist230"></div>
 <div class="wings230" aria-hidden="true"><i></i><i></i><i></i></div><div class="star230"></div>
 <div class="embrace230" aria-hidden="true"><div><img alt="" draggable="false" src="./art/embrace230.webp">
 <svg viewBox="0 0 1254 1254" class="blink230"><g fill="#fbd7d0" stroke="none">
 <path d="M400 449Q388 414 439 399Q469 388 481 438L429 465Q405 466 400 449M533 370Q542 331 588 332Q626 332 629 373L570 401Q549 402 533 370"/>
 <path fill="none" stroke="#612f47" stroke-width="7" d="M401 439Q432 462 474 418M548 377Q580 391 627 348"/></g></svg></div></div>
 <div class="night230"></div><div class="dust230" aria-hidden="true">${Array.from({length:26},(_,i)=>'<i style="left:'+i*37%100+'%;bottom:'+i*19%78+'%;animation-delay:-'+i*.57+'s"></i>').join("")}</div>
 <div class="tools230">${btn("sound",icon("sound"))}${btn("full",icon("full"))}</div>
 <section class="page230"></section>
 <footer><span>万象神兵　·　Ver 2.5.0</span><span>↑ ↓　选择　　 Enter　确认　　 Esc　返回</span></footer>
 <input type="file" accept=".json,application/json" hidden><output role="status" hidden></output>`;
 document.body.append(root);
 const find=q=>root.querySelector(q),page=find(".page230"),msg=find("output"),file=find("input");
 const song=new Audio();song.preload="none";song.loop=true;song.src="./art/firstBell230.mp3";
 const sound=find('[data-go="sound"]');
 find('[data-go="full"]').title="切换全屏";
 find('[data-go="full"]').setAttribute("aria-label","切换全屏");
 let muted=false,started=false;
 try{muted=localStorage.getItem("bellvale.titleMute")==="1";}catch{}
 function soundtrack(){
  song.volume=.62*settings.masterVolume*settings.musicVolume;
  if(muted||document.hidden||loading)song.pause();
  else if(started&&song.paused)song.play().catch(()=>{started=false;});
  sound.innerHTML=icon(muted?"muted":"sound");
  sound.title=muted?"开启标题音乐":"关闭标题音乐";
  sound.setAttribute("aria-label",sound.title);
 }
 soundtrack();
 function wake(e){if(!started&&!e.target.closest?.('[data-go="sound"]')){started=true;soundtrack();}}
 listen(root,"pointerdown",wake);listen(document,"visibilitychange",soundtrack);
 listen(root,"contextmenu",e=>e.preventDefault());
 let timer=0;
 function tell(s){msg.hidden=false;msg.textContent=s;clearTimeout(timer);timer=setTimeout(()=>msg.hidden=true,4700);}
 function refresh(){
  try{store=localStorage;db=scan(store);}
  catch{store=null;db={all:[],resume:null};}
 }
 function header(name,tag,body){
  return '<article class="panel230"><header><div><small>'+tag+'</small><h2>'+name+'</h2></div>'+btn("back","返回　×")+'</header>'+body+'</article>';
 }
 function card(v,k){
  const isNew=screen==="new",isBackup=screen==="copies",num="0"+v.i;
  const top='<small>'+(isBackup?v.label+" · ":"")+'存档 '+num+(db.resume?.i===v.i&&!isBackup&&!v.empty?"　✦ 最近游玩":"")+'</small>';
  if(v.empty)return '<div class="folio230 empty230">'+btn("new:"+v.i,top+'<b>＋　开始新旅程</b><em>空存档位</em>')+'</div>';
  const details=v.broken?"<b>无法读取</b><em>原始数据仍在，可导出检查</em>":'<b>'+v.place+'　<i>Lv.'+v.level+'</i></b><em>'+v.chapter+' · '+v.played+'</em><em>'+stamp(v.time)+'</em>';
  return '<div class="folio230">'+btn((isBackup?"recover:":"read:")+k,top+details,"",isNew||!v.valid)+'<div>'+
    (isNew?"已占用":btn("export:"+k,"导出")+(v.valid?btn((isBackup?"recover:":"read:")+k,isBackup?"复制到空位":"读取　›","gold230"):""))+'</div></div>';
 }
 function draw(id="home"){
  refresh();screen=id;msg.hidden=true;
  root.dataset.page=id;
  const last=db.resume;
  if(id==="home"){
   page.innerHTML='<div class="menu230"><div class="logo230"><h1>铃谷纪行</h1><div>B E L L V A L E</div></div><nav>'+
    (last?row("continue","继续旅程",true):"")+row("new","开始新旅程",!last)+row("read","读取存档",false,!store)+
    '<div class="links230">'+btn("settings",icon("settings")+"设置")+btn("credits",icon("credits")+"制作人员")+(last&&!last.prologue?btn("guide",icon("guide")+"远行"):"")+'</div></nav>'+
    (last?'<div class="caption230">存档 0'+last.i+'　·　'+last.place+'　Lv.'+last.level+'</div>':'<div class="caption230">'+(store?"序章　·　消失的第十三声":"此浏览器禁止存储，仅可临时试玩")+'</div>')+'</div>';
  }else if(id==="read"||id==="new"||id==="copies"){
   if(!store){
    page.innerHTML=header("临时试玩","GUEST","<p>当前浏览器禁止本地存储。本次进度只能手动导出，离开页面后会消失。</p>"+btn("guest","仍要试玩","gold230"));return;
   }
   const copies=id==="copies",make=id==="new",free=db.all.some(v=>v.empty);
   const list=copies?(backups=recoveries(store)):db.all;
   page.innerHTML=header(copies?"恢复备份":make?"开始新旅程":"读取存档",copies?"ARCHIVE":make?"NEW JOURNEY":"LOAD GAME",
    '<p>'+(copies?"备份将复制到第一个空位，原档不变。":make?"请选择空位。已有旅程不会被覆盖。":"进度保存在当前浏览器。换电脑或清理浏览器前，请先导出存档。")+'</p>'+
    '<div class="grid230">'+list.map(card).join("")+'</div>'+
    (!list.length?"<p>还没有可恢复的备份。</p>":"")+
    (!free?"<p>存档已满。请先导出备份。新旅程和导入不会覆盖已有存档。</p>":"")+
    '<div class="actions230">'+(copies?btn("read","回到读取存档"):btn("import","导入到空位","",!free)+btn("copies","恢复备份")+btn(make?"read":"new",make?"读取存档":"开始新旅程","",!make&&!free))+'</div>');
  }else if(id==="guide"&&last){
   page.innerHTML=header("远行","TRAVEL",'<p>使用存档 0'+last.i+' · Lv.'+last.level+'　　演练不会消耗正式讨伐首胜。选择地点后会自动保存。</p><div class="ports230">'+destinations.map(([id,name,img])=>btn("visit:"+id,'<img src="./art/'+img+'.webp" alt=""><span>'+name+'</span>')).join("")+'</div>');
  }else if(id==="settings"){
   page.innerHTML=header("设置","PREFERENCES",'<div class="prefs230">'+select("difficulty","冒险难度",WORLD_DIFFICULTIES,settings.difficulty)+select("quality","画面质量",QUALITY_PRESETS,settings.quality)+select("fpsMode","帧率上限",FPS_LABELS,settings.fpsMode)+opt("masterVolume","主音量",settings.masterVolume)+opt("musicVolume","音乐",settings.musicVolume)+opt("sfxVolume","音效",settings.sfxVolume)+
   '<label>减弱特效<input type="checkbox" data-opt="reducedFx" '+(settings.reducedFx?"checked":"")+'></label></div><p>手柄移动用左摇杆，A 互动，B 闪避，X 普攻，Y 星落。更多操作在冒险中按 Esc 查看。</p>');
  }else if(id==="credits"){
   page.innerHTML=header("制作人员","BELLVALE",'<h3>铃谷纪行　·　万物有灵</h3><p>企划与制作　chenningshen97<br>开发与美术协作　Codex、Gemini、Antigravity<br>标题曲　《第一声钟》 · Sound</p><p>本作使用 AI 辅助制作部分美术、音频与程序。<br>感谢每一位陪伴露弥走到这里的旅行者。</p>');
  }else if(id==="confirm"){
   page.innerHTML=header("开启新的旅程","SLOT　0"+request.i,"<p>序章　·　消失的第十三声</p><p>露弥醒来时，整个小镇都失去了声音。月林深处，一只白虎幼崽正守着一枚裂开的铃铛。</p>"+btn("create","在存档 0"+request.i+" 开始","gold230"));
  }
 }
 function back(){if(screen!=="home")draw(screen==="copies"?"read":screen==="confirm"?"new":"home");}
 function enter(v,route=""){
  if(loading||!v||route==="new"&&!v.empty)return;
  if(route!=="guest"){
   try{if(!store||store.getItem(saveKey(v.i))!==v.raw){draw("read");return tell("存档已变化，请重新选择");}}
   catch{return tell("暂时无法访问存档");}
  }
  loading=true;Object.assign(intent,{slot:v.i,expected:v.raw,route,guest:route==="guest"});
  pad.stop();stop.abort();song.pause();
  root.dataset.page="loading";
  root.querySelector(".tools230").hidden=true;
  page.innerHTML='<div class="menu230 loading230"><h2>正在前往铃谷</h2><progress></progress><p>整理行囊中…</p></div>';
  intent.progress=(n,m)=>{const p=find("progress");p.max=m;p.value=n;find(".loading230 p").textContent="载入场景　"+n+" / "+m;};
  intent.done=()=>{root.remove();intent.progress=intent.done=null;};
  intent.error=()=>{page.innerHTML='<div class="menu230 loading230"><h2>旅程未能载入</h2><p>请检查网络，重试或重新选择存档。</p>'+btn("back","返回标题","gold230")+'</div>';find('[data-go="back"]').onclick=()=>location.reload();};
  start().catch(e=>{console.error(e);intent.error();});
 }
 async function copy(raw){
  try{
   const {parseSave}=await import("./story.js");
   if(loading)return;
   refresh();
   const empty=db.all.find(x=>x.empty);
   if(!empty)return tell("没有空位，已有进度未改动");
   importEmpty(store,empty.i,raw,parseSave);draw("read");tell("已复制到存档 0"+empty.i+"，请选择读取");
  }catch{tell("无法导入，请检查文件版本和浏览器空间");}
 }
 listen(file,"change",async()=>{
  const f=file.files[0];file.value="";
  if(f)try{if(f.size>2500000)throw Error();await copy(await f.text());}catch{tell("无法读取文件");}
 });
 listen(root,"input",e=>{
  const el=e.target,key=el.dataset.opt;
  if(!key)return;
  settings[key]=el.type==="checkbox"?el.checked:el.type==="range"?Number(el.value):el.value;
  saveSettings(settings);root.classList.toggle("lite",settings.reducedFx);soundtrack();
 });
 listen(root,"click",e=>{
  const b=e.target.closest("[data-go]");if(!b)return;
  const [op,k]=b.dataset.go.split(":"),v=(screen==="copies"?backups:db.all)[k];
  if(op==="back")return back();
  if(op==="sound"){started=true;muted=!muted;try{store?.setItem("bellvale.titleMute",muted?"1":"0");}catch{}soundtrack();return;}
  if(op==="full"){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>tell("此环境暂不支持全屏"));return;}
  if(op==="guest")return enter({i:1,raw:null},"guest");
  if(op==="create")return enter(request,"new");
  if(op==="continue"||op==="visit")return enter(db.resume,b.dataset.go);
  if(op==="new"&&k){request=db.all[Number(k)-1];return draw("confirm");}
  if(op==="read"&&k)return enter(v,"read");
  if(op==="export")return exportFile(v.raw,v.i);
  if(op==="recover")return copy(v.raw);
  if(op==="import")return file.click();
  draw(op);
 });
 listen(window,"storage",e=>{if(!e.key||e.key.startsWith("bellvale.story.")||e.key==="bellvale.current"){draw("read");tell("另一窗口更新了存档，请重新选择");}});
 listen(window,"keydown",e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  wake(e);
  if(e.key==="Escape"){e.preventDefault();back();}
  if(e.target.matches?.("select,input"))return;
  if(e.key.startsWith("Arrow")){e.preventDefault();focusStep(page,["ArrowUp","ArrowLeft"].includes(e.key)?-1:1);}
  if(e.key==="Enter"&&!root.contains(document.activeElement)){e.preventDefault();focusStep(page,1);}
 });
 listen(root,"pointermove",e=>{x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5;});
 function frame(){
  if(loading)return;
  pad(page,back);
  if(!settings.reducedFx&&(Math.abs(x-px)+Math.abs(y-py))>.002){
   px+=(x-px)*.085;py+=(y-py)*.085;
   root.style.setProperty("--px",px*16+"px");root.style.setProperty("--py",py*12+"px");
  }
  if(!loading)requestAnimationFrame(frame);
 }
 const params=new URLSearchParams(location.search);
 draw(params.get("menu")==="load"?"read":"home");
 request=db.all[Number(params.get("new"))-1];
 if(request?.empty)draw("confirm");
 frame();
}
