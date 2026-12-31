import {zones,chapters,acts,errands,milestones,reads,speakers,endings} from "./book240.js";
import {shortcuts,labels,codes,count,goal,costs,hidden,jobWhere,puzzles} from "./railState240.js";
import {companions,stages,remain} from "./pdState240.js";
import {rites} from "./hunt240.js";
const weapons=["星剑","双刀","长枪","法杖","太刀","巨剑"];
const moves=["御剑追踪，六次穿透","疾闪穿行，连击背刺","直线贯穿，击飞追落","冰霜与炽焰持续交替","收刀蓄势，一瞬返斩","重斩碎甲，撼动大地"];
const poses=["自然","挥手","小坐","看书","打盹","施法"];
const numbers=["壹","贰","叁","肆","伍","陆"];
const tag=x=>'<kbd>'+x+'</kbd>';
const line=x=>'<p>'+x+'</p>';
const small=x=>'<small>'+x+'</small>';
const title=x=>'<h2>'+x+'</h2>';
const row=x=>'<div class="rrow">'+x+'</div>';
const btn=(cmd,body,cl="",key="",ok=false,tip="")=>'<button type="button" data-rail="'+cmd+'" class="'+cl+'"'+(ok?' data-ok':'')+(key?' data-n="'+key+'"':'')+(tip?' title="'+tip+'"':'')+'>'+(key?tag(key):'')+body+'</button>';
const proceed=(cmd,name)=>btn(cmd,name+tag("F"),"br","",true);
const close=()=>btn("return","返回"+tag("Esc"));
const digits=v=>String(v).padStart(2,"0");
const img=(key,cl="")=>'<img class="'+cl+'" src="./art/'+key+'.webp" alt="">';
const unlock=d=>!hidden(d)?"古城 "+d.city+"/5　·　秘藏 "+count(d.chests)+"/6　·　"+stages[d.hatched]:"隐藏结局已解锁";
const kw=(d,k)=>d.bind[k].slice(3);
const paged=(name,b,sub="星落大陆")=>'<section class="folioR"><div class="rrow rtop"><div>'+small("✧　"+sub)+title(name)+'</div>'+close()+'</div>'+b+'</section>';
export const frame240='<canvas width="1440" height="810" aria-label="星落大陆，按方向键或点击地面移动，F 互动"></canvas><div class="railHud"></div><div class="sheetR"></div><div class="sayR" role="status" hidden></div>';
function storyBox(name,text,action,sub="",actor=-1){
 return '<div class="rCaption">'+(actor>=0?'<aside style="background-position:'+(actor%4*100/3)+'% '+(actor>3?100:0)+'%"></aside>':'')+
  '<div>'+small(sub)+title(name)+line(text)+'</div>'+action+'</div>';
}
function actBar(d,node){
 let name=node?.title;
 if(node?.kind==="east"||node?.kind==="west")name="步行前往"+name;
 if(node?.kind==="boss")name=(d.signs&1<<d.area?"挑战":"前往机关")+" · "+name;
 if(node?.kind==="works"&&d.city>=5)name="查看复兴纪事";
 return name?btn("use",name+tag("F"),"br"):"";
}
export function hud240(w){
 const d=w.d,i=d.area,r=zones[i],a=d.job,active=w.pin&&a>=0,t=chapters[d.chapter],
  listen=d.job===5*i+1&&w.node("listen"),dist=listen?Math.round(Math.hypot(d.x-listen.x,d.y-listen.y)/48):0;
 const near=w.near?.kind||"",key=[i,w.clock,a,active,w.rain,near,d.chapter,d.city,dist,w.mount,!!w.route,d.hints].join("/");
 if(w.hudKey===key)return;
 w.hudKey=key;
 const button=(k,t,q)=>btn(k,t+tag(kw(d,k)),"","","",q);
 const task=active?zones[jobWhere(a)][0]+"  /  "+errands[a][1]:goal(d);
 const detail=listen&&active?"　·　"+(dist<2?"近在脚边":"相距约 "+dist+" 步"):"";
 w.bar.innerHTML='<div class="rPlace">'+small("星 落 大 陆　　"+digits(w.clock)+" 时　·　"+(w.rain?"阵雨":r[4]))+title(r[0])+'</div>'+
  '<div class="rNav">'+button("map","行旅图","跨区寻路、前往车站")+button("journal","手记","主线回顾、委托与收藏")+button("photo","拍照","动作、缩放与保存照片")+btn("settings","设置","","",false,"自定义快捷键和环境音")+btn("leave","离开","","",false,"保存并返回来处")+'</div>'+
  '<div class="rMission">'+btn("go",'<span>'+small(active?"委 托   /   "+errands[a][0]:t?"第 "+digits(d.chapter+1)+" 章   /   "+t[2]:"星 轨 归 乡")+line(task+detail)+'</span>'+tag(kw(d,"guide")),"","","","自动寻路，移动可取消")+'</div>'+
  '<div class="rQuick">'+button("pack","双灵","选择领队、支援及互动")+button("ride",w.mount<0?"骑乘":companions[w.mount].split(" · ")[0],"循环切换坐骑，再按可下骑")+button("gear",weapons[d.blade],"查看六种觉醒武器")+
  (d.chapter?button("care",stages[d.hatched],remain(d)):"")+'</div>'+
  '<div class="rAct">'+(w.route?btn("return","停止寻路"+tag("Esc")):actBar(d,w.near)||
  (d.hints?small("WASD 移动　·　Shift 奔跑　·　空格 跳跃　·　F 互动"):""))+'</div>';
}
function trips(w,rail){
 const d=w.d;
 return paged(rail?"乘坐星轨列车":"六站行旅图",line(rail?"已恢复通车　·　选择一站上车，沿途可与伙伴聊天。":"步行可抵达所有区域。"+(d.city>=2?"选择目的地会先导航到月台。":"修复车站后可乘车。"))+
  '<div class="stopsR">'+zones.map((z,i)=>btn((rail?"board:":"station:")+i,img(z[1])+
    '<span>'+small(i===d.area?"◆　所在区域":(d.visited&1<<i?"已到访":"未到访")+(d.chests&1<<i?"　✧ 已收集":""))+'<b>'+z[0]+'</b></span>',
    (i===w.itinerary||i===d.area?"selected":""),i+1,false,z[8])).join("")+'</div>'+
    row(btn("pin:0","追踪主线","br")+(d.job>=0?btn("pin:1","追踪委托"):"")+btn("link:host","拜访居民")+btn("link:fair","地方见闻")+
     (d.clears&1<<d.area?btn("link:chest","秘藏"):"")+(d.area===0?btn("link:home","星窗庄园")+btn("link:works","车站修复"):"")),
     "铁道手册　·　"+count(d.visited)+" / 6");
}
function journal(w){
 const d=w.d,n=d.job;
 return paged("旅途手记",row(btn("pin:0",goal(d),"br")+(n>=0?btn("pin:1","委托 · "+errands[n][0]):"")+btn("jobs","居民委托 "+count(d.side)+"/30"))+
 '<div class="memoriesR">'+chapters.map((q,i)=>btn(i<d.chapter?"read:"+i:"pin:0",small(digits(i+1))+(i<=d.chapter?q[2]:"未揭晓"),i===d.chapter?"selected":i>d.chapter?"fog":"")).join("")+'</div>'+
 line("点击已读章节重温剧情　·　建材 "+d.supply+"　·　星票 "+d.tickets+"　·　留影 "+count(d.photos)+"/6　·　结局 "+count(d.endings)+"/4")+
 row(btn("care","麒麟 · "+remain(d))+btn("map","站点地图")+(d.chapter===15&&d.area===5?btn("ending","重选结局"):""))+
 line(unlock(d)),"归乡笔记　·　"+d.chapter+" / 15");
}
function panels(w){
 const d=w.d,i=d.area,r=zones[i],n=d.job,c=chapters[w.n];
 switch(w.mode){
 case "load":return '<div class="waitR">'+title("星轨归乡")+line("正在准备旅程…")+btn("leave","返回")+'</div>';
 case "error":return paged("未能读取场景",line("网络或本地缓存暂不可用，进度已保留。")+row(proceed("retry","重试")+btn("leave","离开")));
 case "intro":return storyBox("最后一张车票","深夜，废弃了千年的车站传来汽笛声。四只神兽不约而同地抬起头，望向同一个地方。",proceed("return","去找岚舟"),"星 轨 归 乡　　/　　被遗忘的神兽之城");
 case "story":return storyBox(w.line===0?c[2]:speakers[c[3]],c[w.line+4],proceed("next",w.line+5===c.length?(w.replay?"合上手记":w.n===14?"拨动道岔":"收下回忆"):"继续"),"第 "+digits(w.n+1)+" 章　 /　 "+(w.line+1)+" · "+(c.length-4),c[3]);
 case "ending":return paged("最后一格燃料",line("回到月台可再次选择。第四条铁轨需要整个古城的灯光、六枚星印和太初星神的帮助。")+
 '<div class="chooseR">'+endings.map(([name,label],j)=>btn("decision:"+j,j===3&&!hidden(d)?"尚未解锁　·　"+unlock(d):name+((d.endings&1<<j)?"　·　"+label:""),j===3?"selected":"",j+1)).join("")+'</div>',"星轨尽头　·　"+count(d.endings)+"/4");
 case "finale":return storyBox(endings[d.last][1],endings[d.last][2],proceed("return","继续旅行"),"终 章　 / 　"+count(d.endings)+" · 4");
 case "exit":return paged("结束本次旅行？",line("当前车站、星契、家园与任务都会自动保存。下次按世界地图的「星落大陆」回来。")+row(proceed("return","继续探索")+btn("leave","保存并离开")));
 case "retreat":return paged("暂歇片刻",line("离开后，本次未完成的挑战需要重新开始。已获得的奖励保留。")+row(proceed("unpause","继续挑战")+btn("retreat","退回原地")));
 case "map":return trips(w,false);
 case "train":return trips(w,true);
 case "coach":return storyBox(["岚舟","露弥",speakers[w.dest+1],"旅伴"][w.chat],["下一站，"+zones[w.dest][0]+"。请收好小家伙的车票。","玻璃上有一串小脚印。是你刚刚趁我睡着，偷偷爬上去的吗？",reads[w.dest+1],d.hatched?"归星把额头贴上车窗，窗外那颗星也朝我们跑了过来。":"听澜把爪子搭在膝上，轻轻敲起车轮的节拍。"][w.chat],row(btn("talk","聊一聊","",1)+proceed("alight","下车")),"星轨快车　·　"+r[0]+" → "+zones[w.dest][0]);
 case "journal":return journal(w);
 case "jobs":return paged(r[2]+"的委托",line(reads[i+1])+
  (n>=0?row(btn("pin:1","继续 · "+errands[n][0],"br")+btn("drop","放下当前委托")):"")+
  '<div class="chooseR">'+Array.from({length:5},(_,j)=>{const k=i*5+j,a=errands[k],done=d.side&1<<k;
   return btn(done?"return":n>=0?"pin:1":"job:"+j,"<b>"+a[0]+"</b>"+small(done?a[2]:a[1])+"<em>"+(done?"已完成":k===n?"追踪":n>=0?"先完成当前委托":acts[j])+"</em>",k===n?"selected":done?"fog":"",j+1);}).join("")+'</div>'+
  (i===5&&d.chapter===15?row(btn("ending","回到结局月台","br")):""),"六地见闻　·　"+count(d.side)+" / 30");
 case "thanks":return paged(errands[w.jobId][0],line(errands[w.jobId][2])+line("金币 +125　·　星矿 +4　·　建材 +2　·　星票 +30")+row(proceed("return","收下心意")+btn("jobs","看看下一件事")),"委托完成");
 case "ruins":return paged("沉睡的铁轨",line("列车长指向古城的工匠。解开当地机关、打败守护者或完成居民委托都能获得建材。")+
  row(i?proceed("station:0","返回樱铃古城"):proceed("link:works","去找老晷")), "通车需要　二阶车站");
 case "works":return paged("樱铃古城",'<div class="worksR">'+milestones.map(([a,b],j)=>'<p class="'+(d.city===j?"bright":"")+'">'+numbers[j]+'　'+a+small(b)+'</p>').join("")+'</div>'+
  row((d.city<5?proceed("build","建设 · "+costs[d.city]+" 建材"):btn("link:festival","参加星辰庆典","br"))+btn("link:host","赚取建材")+(d.city>=2?btn("train","乘车"):"")),"旧城复兴　·　"+d.city+" / 5　　持有 "+d.supply+" 份建材");
 case "puzzle":{
  const [name,ask,tags,steps]=puzzles[i],words=tags.split(" ");
  const clue=(i<2||w.fails>=2?steps:i===3?steps.slice().reverse():[]).map(j=>words[j]).join("  ›  ");
  return paged(name+"机关",line(ask)+line((i===3&&w.fails<2?"镜面　":"")+clue)+
   '<div class="keysR">'+words.map((word,j)=>btn("pick:"+j,word,steps.slice(0,w.beat).includes(j)?"selected":"",j+1)).join("")+'</div>'+
   line("已连通　"+w.beat+" / "+steps.length+"　　·　　"+(w.fails>=2?"伙伴已标出正确顺序":"顺序出错会从头开始")),"第 "+numbers[i]+" 站　/　"+r[0]);
 }
 case "fight":return paged(r[3],line("打破弱点使它倒地。预警即将命中时闪避，积攒共鸣自动发动组合技。")+
   line("J 连击　 K 觉醒　 UIOL 专属技　 空格 闪避　 Y 处决")+line("1–6 切换武器　　双灵自动合击"+(d.hatched===3?"　　自动星辰领域":""))+
   row(proceed("hunt","迎战")+btn("pack","调整双灵")+btn("gear","更换武器")),companions[d.pair[0]]+"　×　"+companions[d.pair[1]]);
 case "gear":return paged("六兵觉醒",'<div class="weaponsR">'+weapons.map((z,j)=>btn("weapon:"+j,'<span style="background-position:'+(j%3*50)+'% '+(j>2?100:0)+'%"></span>'+z,j===d.blade?"selected":"",j+1)).join("")+'</div>'+
   title(rites[d.blade].name)+line(moves[d.blade]+"。讨伐时按 K 施展，切换武器保留冷却。")+row(proceed("return","携带"+weapons[d.blade])),"猎场兵器谱");
 case "photo":return '<div class="lensR">'+btn("pose","动作 · "+poses[w.pose.pose]+tag("R"))+small("滚轮 缩放　　H 隐藏面板")+proceed("snap","保存照片")+close()+'</div>';
 case "settings":return paged("旅行设置",'<div class="bindR">'+Object.keys(shortcuts).map((k,j)=>btn("bind:"+k,labels[j]+tag(w.capture===k?"输入…":kw(d,k)),w.capture===k?"selected":"")).join("")+'</div>'+
  line("点选后按新键，冲突时自动交换。适用于星落大陆漫步。")+line(codes.map(k=>k.slice(3)).join("　"))+
  row(btn("toggle:ambience","风声与脚步　"+(d.ambience?"开":"关"))+btn("toggle:hints","路标　"+(d.hints?"开":"关"))),"键鼠操作　·　WASD 移动　　F 互动");
 }
 return "";
}
export function refresh240(w){w.menu.innerHTML=panels(w);}
