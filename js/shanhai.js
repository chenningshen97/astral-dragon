import {explored, SKY_NAMES} from "./sky2.js";
import {zones} from "./story.js";
import {walk} from "./world.js";
import {REGIONS, MEMORIES, canWarp, countRegion, regionStatus, remember} from "./travel.js";
import {BLESSINGS,chooseBlessing,abandon,followTrail,startRun,purchase,takeRelic,weatherGift} from "./expedition.js";
import {WEAPONS} from "./arsenal.js";
import {playTogether} from "./moments.js";

const art=["village","grove","palace","bay","jadeThicket","frostVale","vault",...SKY_NAMES.map((_,i)=>"realm"+i)];
const byId=id=>document.getElementById(id);
const click=(id,txt,css="",off=false)=>`<button class="${css}" data-action="${id}" ${off?"disabled":""}>${txt}</button>`;
function divider(txt){return `<div class="inlay">✧　${txt}　✧</div>`}
const timed=s=>s.moments.warmth>0?" · 汤泉 "+Math.ceil(s.moments.warmth)+" 秒":"";
const details=[
 "从东南角的山海古道，出发探寻三枚失落的铃。",
 "月林东侧有一条通往月隐温泉的小径。",
 "在星龙沉睡的宫殿里，发掘最后的钟声。",
 "沿栈桥往海上走，最远处能钓到珍稀鱼。",
 "从西岸泅水穿越竹影。东边的雪道通往白鹿雪岭。",
 "沿西侧攀上雪崖，从东侧抵达沉星地宫。",
 "从星门下方滑翔穿越断桥，寻找暗处会发光的星鳍灵。"
];
function marker(x,y,cls,body){
  return `<span class="landmark199 ${cls}" style="left:${x/15.36}%;top:${y/10.24}%">${body}</span>`;
}
export function atlas(root,g,sel,save,note){
  const s=g.s,a=s.odyssey,z=sel??s.zone,here=z===s.zone;
  const items=zones.map((name,i)=>click("region:"+i,`<i style="background-image:url(./art/${art[i]}.webp)"></i><span>${name}<small>${i===s.zone?"当前位置":i>=7?(canWarp(s,i)?"探索 "+explored(s,i)+" / 5":"云舟可达"):canWarp(s,i)?i>3?"探索 "+countRegion(s,i)+" / 5":"可传送":i>=4?"由"+zones[i===4?0:i-1]+"进入":"随主线开放"}</small></span>`,z===i?"current":"")).join("");
  const pins=z>=7?s.sky.pins:a.pins,pin=pins[z];
  const action=here?click("to-pin","前往标记","shine",!pin):canWarp(s,z)?click("travel:"+z,"传送到这里","shine"):z>=7?click("sky:travel:"+z,"乘云舟","shine"):z>=4?click("routeEast","前往古道入口","shine"):click("close","暂未开放","",true);
  const way=here?g.objects.filter(v=>v.sky||v.saga||v.road||v.home||v.sprite===-1).map(v=>marker(v.x,v.y,"gate",v.trail?.label || v.label)).join(""):"";
  root.innerHTML=`<section class="travelBook" aria-label="山海行纪">
  <div class="crest"><span>铃 谷 纪 行　 /　行 旅</span><b>山海行纪</b><div>${click(s.zone>=7?"sky:saga":"journal199","任务与寻路")}${click("memories","同行相册")}${click("close","×","end")}</div></div>
  <div class="atlasFlex"><nav>${items}</nav>
  <article><div class="canvasMap"><div class="panMap"><img src="./art/${art[z]}.webp" draggable="false" alt="${zones[z]}">
  ${way}${here?marker(g.p.x,g.p.y,"here","◆"):""}<div class="myPin">${pin?marker(pin.x,pin.y,"pin","✦"):""}</div></div>
  <div class="zoomBar"><button data-z="1">＋</button><button data-z="-1">−</button><button data-z="0">还原</button></div>
  <span class="mapTips">滚轮缩放　·　拖动查看　·　单击标记</span></div>
  <footer><div><strong>${zones[z]}</strong><small>${z>=7?"云上铃都　·　探索 "+explored(s,z)+" / 5":z>3?countRegion(s,z)+" / 5　·　"+regionStatus(s,z):details[z]}</small></div>${click("unpin:"+z,"清除标记","",!pin)}${action}</footer>
  </article></div></section>`;
  const pic=root.querySelector(".panMap"),area=pic.parentNode;
  let k=1,x=0,y=0,drag=null;
  function paint(){
    const dx=area.clientWidth*(k-1)*.5,dy=area.clientHeight*(k-1)*.5;
    x=Math.max(-dx,Math.min(dx,x));y=Math.max(-dy,Math.min(dy,y));
    pic.style.transform=`translate(${x}px,${y}px) scale(${k})`;
    pic.style.setProperty("--rev",1/k);
  }
  function zoom(d,cx=0,cy=0){
    const u=k;k=d===0?1:Math.min(3,Math.max(1,k+d*.25));
    x=cx-(cx-x)*k/u;y=cy-(cy-y)*k/u;paint();
  }
  area.onwheel=e=>{
    e.preventDefault();
    const r=area.getBoundingClientRect();
    zoom(Math.sign(-e.deltaY),e.clientX-r.left-r.width*.5,e.clientY-r.top-r.height*.5);
  };
  for(const b of area.querySelectorAll("[data-z]"))b.onclick=()=>zoom(+b.dataset.z);
  pic.onpointerdown=e=>{
    if(e.button||drag)return;
    pic.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:x,py:y,moved:false};
  };
  pic.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
    if(drag.moved){x=drag.px+dx;y=drag.py+dy;paint();}
  };
  pic.onpointercancel=pic.onlostpointercapture=()=>drag=null;
  pic.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const mark=!drag.moved;drag=null;
    if(!mark)return;
    const r=pic.getBoundingClientRect();
    const x=Math.round((e.clientX-r.left)*1536/r.width),y=Math.round((e.clientY-r.top)*1024/r.height);
    if(!walk(z,x,y)){note("请在能落脚的地方标记");return;}
    pins[z]={x,y};save();
    pic.querySelector(".myPin").innerHTML=marker(x,y,"pin","✦");
    for(const btn of root.querySelectorAll("footer button"))btn.disabled=false;
  };
}
const illustration=i=>{
  const [, , ,src,n]=MEMORIES[i];
  return `background-image:url(./art/${src}.webp);background-size:${n<0?"cover":"200% 200%"};background-position:${n<0?"center":(n%2)*100+"% "+Math.floor(n/2)*100+"%"}`;
};
export function album(s,index){
  remember(s);
  const mask=s.odyssey.memories;
  const unlocked=MEMORIES.filter((_,i)=>mask&1<<i).length;
  if(index>=0&&MEMORIES[index]&&(mask&1<<index)){
    const m=MEMORIES[index];
    return `<section class="memoryPage" style="${illustration(index)}"><div><small>铃谷纪行　 /　回忆　0${index+1}</small><h2>${m[0]}</h2><p>${m[2]}</p>${click("memories","‹　翻回相册")}${click("close","回到旅途")}</div></section>`;
  }
  return `<section class="travelBook album199"><div class="crest"><span>珍 藏　 /　${unlocked}　·　8</span><b>同行相册</b><div>${click("atlas","山海行纪")}${click("close","×","end")}</div></div><div class="polaroids">${MEMORIES.map(([name,condition],i)=>{
    const seen=mask&1<<i;
    return click("memo:"+i,`<i style="${illustration(i)}">${seen?"":"◇"}</i><small>第 0${i+1} 页</small><b>${name}</b><em>${seen?"点击看大图":condition}</em>`,"",!seen);
  }).join("")}</div></section>`;
}
function card(head,title,txt,body,source="vault"){
  return `<section class="mountCard" style="--view:url(${new URL("../art/"+source+".webp",import.meta.url).href})">${divider(head)}<h2>${title}</h2><p>${txt}</p><div>${body}</div></section>`;
}
export function roadPanel(g,kind,payload){
  const s=g.s,r=g.run199,src=art[s.zone];
  if(kind==="shop"){
    const sold=s.odyssey.shop===Math.floor(s.clock/60)+1;
    return card("路 边 奇 遇","狸掌柜的背篓",sold?"这一趟已经做成买卖，下次再见！":"每个时段限购一件　·　持有 "+s.coins+" 金币",
      ["药剂 ×2　12 金","星矿 ×4　18 金","稀有装备　40 金"].map((t,i)=>click("buy199:"+i,t,"",sold)).join("")+click("close","离开","shine"),src);
  }
  if(kind==="bless"){
    return card("百 变 星 窟　 /　第 "+(r.stage+1)+" 层","选一道祝福","祝福仅在本次星窟内生效。选择后进入下一间。",r.choices.map(i=>click("bless:"+i,"<b>"+BLESSINGS[i][0]+"</b><small>"+BLESSINGS[i][1]+"</small>","boon")).join(""));
  }
  if(kind==="result"){
    return card(payload.first?"初 次 达 成":"挑 战 完 成",payload.title,
      `用时 ${payload.seconds} 秒　·　经验 +${payload.xp}　·　金币 +${payload.coins}<br>${payload.kind==="flag"?"再次触碰旗帜，迎战此地龙君。":payload.kind==="boss"?"获得史诗或以上套装装备。":"获得传说或以上套装装备，新的记忆已经写进相册。"}`,
      click("memories","翻阅相册")+click("close","继续探索","shine"),src);
  }
  if(kind==="flee")return card("离 开 挑 战","要撤回营地吗？","已获得的物品会保留，本次挑战与临时祝福将结束。",click("drop199","撤出")+click("close","继续挑战","shine"));
  if(kind==="relic")return card("隐 窟　 ·　遗 珍","石壁后有一只宝箱","你听到箱子里传来细小的回声。一块残缺的星盘，正指向地下的钟楼。",click("take199","打开宝箱","shine")+click("close","稍后再来"));
  const info=kind==="flag"?["守卫旗阵","在金色光圈内守满 8 秒并击退敌人。离开光圈会损失进度。"]:kind==="boss"?[REGIONS[s.zone-4].boss,"避开冲锋，招架反击。命中头部破角，在破韧时按 Y 发动处决。"]:["百变星窟","三间随机战室，一场首领决战。每层选一道祝福。撤离、阵亡或刷新会结束本轮。"];
  return card("山 海 试 炼",info[0],info[1],click("close","整装再来")+click("begin199:"+kind,"迎战　›","shine"),kind==="dungeon"?"vault":src);
}
export function handleTrip(id,g,active,show,close,save,note,oldPanel){
  const [op,arg]=id.split(":");
  if(op==="map"||op==="atlas"||op==="region"){
    if(g.arena||g.nian||g.ko||g.duel||g.parade||g.run199||g.crossing){note("挑战结束后查看地图");return true;}
    show("atlas","");
    atlas(byId("popup"),g,op==="region"?+arg:g.s.zone,save,note);
    return true;
  }
  if(op==="memories"||op==="memo"){
    if(g.run199||g.arena||g.parade||g.nian||g.crossing||g.ko)return true;
    show("memories",album(g.s,op==="memo"?+arg:-1));return true;
  }
  if(op==="weapon199"){if(!active)g.command("weapon"+arg);return true;}
  if(op==="route199"&&!active){
    if(g.run199)show("journey",roadPanel(g,"flee"));
    else if(g.crossing)g.crossing=null;
    else followTrail(g);
    return true;
  }
  if(op==="play199"&&!active){if(!g.run199&&!g.crossing)playTogether(g,+arg);return true;}
  if(active==="atlas"){
    if(op==="unpin"){(arg>=7?g.s.sky:g.s.odyssey).pins[+arg]=null;save();atlas(byId("popup"),g,+arg,save,note);return true;}
    if(op==="journal199"){oldPanel("map");return true;}
    if(op==="to-pin"||op==="routeEast"||op==="travel"){
      if(g.journeyBlocked()||g.inCombat()){note("脱离战斗后再出发");return true;}
      close();
      if(op==="travel"&&canWarp(g.s,+arg))g.change(+arg);
      else if(op==="to-pin")g.go((g.s.zone>=7?g.s.sky:g.s.odyssey).pins[g.s.zone],false);
      else if(op==="routeEast"){
        const next=g.s.zone<4?0:g.s.zone;
        if(g.s.zone!==next)g.change(next);
        const path=g.objects.find(o=>o.road==="east");
        if(path)g.go(path);
      }
      return true;
    }
  }
  if(active==="journey"){
    if(op==="buy199"){if(purchase(g,+arg))close();return true;}
    if(op==="bless"){if(chooseBlessing(g,+arg))close();return true;}
    if(op==="take199"){close();takeRelic(g);return true;}
    if(op==="drop199"){close();abandon(g);return true;}
    if(op==="begin199"){close();startRun(g,arg);return true;}
  }
  return false;
}
const hidden=(el,b)=>{if(el.hidden!==!!b)el.hidden=!!b;};
export function journeyHud(g,combat){
  const s=g.s,p=g.p,r=g.run199,armed=byId("armed"),trail=byId("trailBar"),trek=byId("trek");
  if(!armed)return;
  const off=g.ko||g.nian||g.parade;
  document.body.classList.toggle("traversing",!!g.crossing);
  hidden(trail,off||combat||g.arena||r||g.crossing);
  hidden(trek,off||s.zone>=7||s.zone<4||g.arena||r?.kind==="boss"||r?.stage===3);
  if(!trek.hidden){
    const t=g.crossing?REGIONS[g.crossing.i].cross+"　/　W 前进　A、D 转向　·　退出 ×":r?(r.kind==="dungeon"?"第 "+(r.stage+1)+" / 4 层　":"")+r.name+"　·　撤出":regionStatus(s)+(weatherGift(s)?"　✦ "+REGIONS[s.zone-4].weather:"")+"　›";
    if(trek.textContent!==t)trek.textContent=t;
  }
  hidden(armed,off||g.crossing);
  if(armed.hidden)return;
  const w=p.ars?.weapon||0,isRide=p.mounted,evolved=p.ars?.evolve>0;
  const ready=p.energy>=100;
  const sig=w+":"+ready+":"+isRide+":"+evolved+":"+!!g.arena?.lesson+":"+Math.ceil(s.moments.warmth);
  if(armed.dataset.state===sig)return;
  armed.dataset.state=sig;
  armed.innerHTML=`<span>${evolved?"焰冠　":""}${isRide?"V 腾空　K 踏焰":ready?"R　"+WEAPONS[w].ultimate:"K　"+WEAPONS[w].skill}${timed(s)}</span>`+WEAPONS.map((a,i)=>`<button data-action="weapon199:${i}" style="--hue:${a.color}" title="${a.desc} · 满龙息 R ${a.ultimate}" aria-pressed="${i===w}"><kbd>${i<4?i+4:i===4?"[":"]"}</kbd>${a.name}</button>`).join("");
}
