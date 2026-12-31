import {WEAPONS} from "./arsenal.js";
import {changeBuild} from "./story.js";
import {findGear} from "./gear.js";
import {paintSample217} from "./forgePanel217.js";
import {INLAYS,canInlay,setInlay} from "./forge217.js";
import {
 quality250 as grades,slots250 as slots,sets250 as sets,stones250 as stones,
 relicState250,relicStats250,relicCap250 as capacity,extra250,resonanceText250,relicName250,
 line250,primary250,traitText250,main250,gem250,hammer250,refine250,wash250,salvage250,
 alter250,craft250,recipes250,protected250,build250,spares250
} from "./relic250.js";

// Cursor state is transient, isolated by save. Never include dialog text
// or imported strings in markup. All labels come from the local catalog.
const cursors=new WeakMap(),pageSize=10;
const tabs=["神兵匣","定向锻造","配装方案","兵器幻化"];
const files=["blade240","eq_head","eq_body","icon_guard","eq_boots","eq_necklace","eq_ring","eq_soul","eq_wings","mat_soulcore"];
const inside=(n,length)=>Number.isInteger(n)&&n>=0&&n<length;
const item=(r,id)=>r.bag.find(i=>i.id===id);
const equipCount=r=>r.worn.filter(Boolean).length;
function open(s){
 const w=s.arsenal?.weapon||0;
 const r=s.relic250??=relicState250(null,w);
 const state={tab:0,tool:0,form:w,id:r.worn[0]||r.bag.at(-1)?.id||0,slot:0,grade:0,
  filter:-1,page:0,confirm:"",message:"",changed:false};
 select(r,state,state.id);
 cursors.set(s,state);
 return state;
}
function contents(r,a){
 return r.bag.filter(i=>a.filter===-1||i.slot===a.filter)
  .sort((a,b)=>b.rank-a.rank||b.id-a.id);
}
function select(r,a,id){
 a.id=id;a.tool=0;
 const target=item(r,id);
 if(target&&a.filter!==-1&&target.slot!==a.filter)a.filter=-1;
 a.page=Math.max(0,Math.floor(contents(r,a).findIndex(i=>i.id===id)/pageSize));
}
function cmd(a,r,op,k){
 const i=item(r,a.id);
 if(op==="tab"&&inside(k,4))a.tab=k;
 else if(op==="slot"&&inside(k,10))a.slot=k;
 else if(op==="form"&&inside(k,6))a.form=k;
 else if(op==="rank"&&inside(k,3))a.grade=k;
 else if(op==="tool"&&inside(k,3))a.tool=k;
 else if(op==="item"&&item(r,k)){select(r,a,k);a.tab=0;}
 else if(op==="filter"&&(k===-1||inside(k,10))){
  a.tab=0;a.filter=k;a.page=0;
  const match=contents(r,a)[0];
  if(match)select(r,a,match.id);
  else {a.id=0;a.slot=k<0?0:k;}
 }else if(op==="page"&&inside(k,Math.ceil(contents(r,a).length/pageSize)))a.page=k;
 else if(op==="order"&&inside(k,10)){a.slot=k;a.tab=1;}
 else return false;
 return true;
}
const messages={up:"强化成功",refine:"精炼升阶成功",pin:"封印状态已更新",wash:"未封印的词条已洗练",equip:"已穿戴",off:"已卸下",lock:"保护状态已更新",gem:"宝石已调整",salvage:"已回收神兵与宝石",save:"已保存配装",clear:"已清空方案，物品仍保留",apply:"已切换配装",skin:"幻化已生效"};
export function relicAction250(s,id){
 const a=cursors.get(s)||open(s),r=s.relic250;
 const [,op,v]=id.split(":"),k=Number(v),prior=a.confirm;
 a.changed=false;a.message=a.confirm="";
 if(!/^relic:[a-z]+(?::-?\d+)?$/.test(id)||cmd(a,r,op,k))return a;
 const i=item(r,a.id);
 if(op==="salvage"&&i&&!protected250(r,i)&&prior!=="salvage"){
  a.confirm="salvage";return a;
 }
 if((op==="clear"||op==="save")&&r.builds[k]&&prior!==op+k){
  a.confirm=op+k;return a;
 }
 if(op==="cancel")return a;
 if(op==="spares"){
  const list=spares250(r),key="spares:"+list.map(i=>i.id).join(",");
  if(!list.length)return a;
  if(prior!==key){a.confirm=key;return a;}
  const before=r.dust;
  for(const spare of list)alter250(s,spare.id,"salvage");
  select(r,a,item(r,a.id)?a.id:contents(r,a)[0]?.id||0);
  a.changed=true;a.message="回收 "+list.length+" 件，星砂 +"+(r.dust-before);
  return a;
 }
 if(op==="create"){
  const created=craft250(s,a.form,a.slot,a.grade);
  if(created){
   a.changed=true;a.message="锻成 "+relicName250(created);a.tab=0;select(r,a,created.id);
  }else a.message=r.bag.length>=capacity?"神兵匣已满，请先回收":"锻造材料不足";
  return a;
 }
 if(op==="save"||op==="apply"||op==="clear")
  a.changed=changeBuild(s,build250,k,op==="apply"?"equip":op);
 else if(op==="skin")a.changed=setInlay(s,a.form,k);
 else if(i&&["up","refine","pin","wash","equip","off","lock","gem","salvage"].includes(op)){
  a.changed=changeBuild(s,alter250,i.id,op,k);
  if(a.changed&&op==="salvage")select(r,a,contents(r,a)[0]?.id||0);
  if(a.changed&&op==="refine")select(r,a,i.id);
 }
 a.message=a.changed?messages[op]:"暂不可操作，请检查材料或穿戴状态";
 return a;
}
function btn(key,label,active=false,disabled=false,cls="",title=""){
 return `<button type="button" data-action="relic:${key}" aria-pressed="${active}" class="${cls}"${disabled?" disabled":""}${title?' title="'+title+'"':""}>${label}</button>`;
}
function art(slot,w){
 const pos=slot===0?`background-size:300% 200%;background-position:${(w%3)*50}% ${w>2?100:0}%;`:"";
 return `<i aria-hidden="true" style="background-image:url(./art/${files[slot]}.webp);${pos}"></i>`;
}
function tile(i,slot,w,selected,equipped=false){
 const q=grades[i?.rank??0],tone=i?q.color:"#898fb5";
 const hint=i?relicName250(i)+" · "+q.name+" · "+slots[slot]:"查看"+slots[slot];
 return btn(i?"item:"+i.id:"filter:"+slot,`<span style="--tint:${tone}" class="r250-tile${i?"":" r250-empty"}">
   ${art(slot,i?.form??w)}<b>${i?"+"+i.up:""}</b><em>${i?.locked?"锁":equipped?"装":""}</em><small>${i?WEAPONS[i.form].name:slots[slot]}</small></span>`,
  selected,false,"r250-cell",hint);
}
function preview(i,detail){
 const tone=grades[i.rank],w=i.form;
 return `<div class="r250-portrait r250-rank${i.rank}" style="--tint:${tone.color}">
  ${art(i.slot,w)}
  <div><small>${tone.badge} ${tone.name}　/　${sets[w]}　/　${slots[i.slot]}</small>
    <h3>${relicName250(i)}${detail?'　+'+i.up:""}</h3>
    <strong>${traitText250(main250(i),primary250(i))}</strong>　${i.stone>=0?gem250(i.stone):""}</div>
 </div>`;
}
function covenant(s,w){
 const n=relicStats250(s).counts[w];
 return `<div class="r250-cov"><strong>${sets[w]}　${n} 件</strong>　${WEAPONS[w].name}出战时生效
   ${[2,4,6].map(k=>`<div${k<=n?' class="on"':""}><b>${k} 件</b> ${resonanceText250(w,k)}</div>`).join("")}</div>`;
}
function worn(s,a){
 const r=s.relic250;
 return `<div class="r250-row"><strong>已穿戴　${equipCount(r)} / 10</strong>
  <span>与龙裔装备同时生效</span></div>
 <div class="r250-grid">${r.worn.map((id,k)=>tile(item(r,id),k,a.form,!!id&&a.id===id)).join("")}</div>`;
}
function bag(s,a){
 const r=s.relic250,all=contents(r,a),pages=Math.max(1,Math.ceil(all.length/pageSize)),from=a.page*pageSize;
 const spare=spares250(r);
 const clean=spare.length&&a.filter<0?btn("spares","回收重复品",false,a.confirm.startsWith("spares:")):"";
 const confirmation=a.confirm.startsWith("spares:")?`<div class="r250-line">
  仅回收普通、精良重复品，同套同部位保留最高品质。保留已锁定、已穿戴、已强化、已镶嵌及方案内物品。
  ${btn("cancel","取消")}${btn("spares","确认回收 "+spare.length+" 件　·　星砂 +"+spare.reduce((n,i)=>n+salvage250(i),0),false,false,"r250-danger")}
 </div>`:"";
 return `${worn(s,a)}<div class="r250-row"><strong>神兵匣　${r.bag.length} / ${capacity}</strong>
  ${clean}${btn("filter:-1",a.filter<0?"全部":slots[a.filter]+"　×",a.filter>=0)}
  ${btn("page:"+(a.page-1),"‹",false,a.page<1,"","上一页")}${a.page+1} / ${pages}
  ${btn("page:"+(a.page+1),"›",false,a.page+1>=pages,"","下一页")}</div>${confirmation}
 <div class="r250-grid">${all.slice(from,from+pageSize).map(i=>tile(i,i.slot,a.form,i.id===a.id,r.worn.includes(i.id))).join("")||
  '<div class="r250-blank">尚无藏品　'+btn("order:"+a.slot,"锻造"+slots[a.slot])+'</div>'}</div>
 <div class="r250-legend">${r.bag.length>=capacity?"已满 · 新掉落折为星砂，保底进度保留。":
  `再获 ${12-r.pity} 件内必出传说或以上　·　再胜 ${8-r.boss} 次首领内必得太古`}</div>`;
}
function tools(r,i,a){
 if(a.tool===2){
  return `<div class="r250-line">${stones.map((n,k)=>btn("gem:"+k,n+" ×"+r.stones[k]+"<small>"+gem250(k)+"</small>",k===i.stone,k===i.stone||!r.stones[k])).join("")}</div>
  <div class="r250-line">替换或取下会返还原石，击败首领可得宝石。${btn("gem:-1","取下",false,i.stone<0)}</div>`;
 }
 if(a.tool===1){
  const cost=wash250(i);
  return `<div class="r250-line">点击词条封印或解封，留一条可洗练。</div>
   <div class="r250-line">${btn("wash","洗练未封印词条　·　星砂 "+cost,false,r.dust<cost,"r250-primary")}</div>`;
 }
 const up=hammer250(i),next=refine250(i),limit=i.rank>=6;
 return `<div class="r250-line">
  ${btn("up",i.up>=10?"已强化 +10":"强化 +"+(i.up+1)+"　·　星砂 "+up,false,i.up>=10||up>r.dust)}
  ${btn("refine",limit?"已至太古":"精炼至"+grades[i.rank+1].name+"　·　星砂 "+next.dust+(next.flame?" 星焰 "+next.flame:""),
   false,limit||next.dust>r.dust||next.flame>r.flame)}</div>
  <div class="r250-line">强化提升主属性。精炼提升品质，保留原有词条。</div>`;
}
function details(s,a){
 const r=s.relic250,i=item(r,a.id);
 if(!i)return `<div class="r250-blank">击败敌人可获得神兵，也可指定部位锻造。${btn("order:"+a.slot,"前往锻造")}</div>`;
 const equipped=r.worn.includes(i.id),protectedBy=protected250(r,i);
 const unlocked=i.lines.filter(l=>!l.lock).length;
 return `${preview(i,true)}
  <div class="r250-line">${btn(equipped?"off":"equip",equipped?"卸下":"穿戴",false,false,"r250-primary")}
  ${btn("lock",i.locked?"解除保护":"锁定物品",i.locked)}${btn("salvage",protectedBy||"回收",false,!!protectedBy||a.confirm==="salvage")}</div>
  ${a.confirm==="salvage"?`<div class="r250-line">回收后获得 ${salvage250(i)} 星砂，无法撤回。${btn("cancel","取消")}${btn("salvage","确认回收",false,false,"r250-danger")}</div>`:""}
  ${i.slot===0?`<div class="r250-trait">${i.rank>=4?"✦ "+extra250[i.form]:"传说武器解锁　"+extra250[i.form]}</div>`:""}
  <div class="r250-affixes">${i.lines.map((l,k)=>btn("pin:"+k,(l.lock?"◆ ":"◇ ")+traitText250(l.t,line250(i,k)),l.lock,!l.lock&&unlocked===1,"",l.lock?"解封":"封印以保留词条")).join("")}</div>
  <div class="r250-line">${["强化与精炼","洗练","镶嵌"].map((t,k)=>btn("tool:"+k,t,a.tool===k)).join("")}</div>
  ${tools(r,i,a)}${covenant(s,i.form)}`;
}

function picker(a){
 return `<div class="r250-row"><strong>选择武器流派</strong></div><div class="r250-forms">${WEAPONS.map((w,k)=>btn("form:"+k,art(0,k)+w.name,a.form===k)).join("")}</div>`;
}
function smith(s,a){
 const w=a.form,p=recipes250[a.grade],r=s.relic250,i={slot:a.slot,form:w,rank:p.rank,up:0,stone:-1};
 const full=r.bag.length>=capacity,poor=r.dust<p.dust||r.flame<p.flame;
 const list=`${picker(a)}<div class="r250-row"><strong>选择部位</strong>　共 ${slots.length} 种</div>
  <div class="r250-grid">${slots.map((name,k)=>btn("slot:"+k,art(k,w)+name,k===a.slot)).join("")}</div>
  <div class="r250-row"><strong>选择品质</strong></div>
  <div class="r250-line">${recipes250.map((v,k)=>btn("rank:"+k,grades[v.rank].name,a.grade===k)).join("")}</div>
  <div class="r250-legend">每次锻造必定获得指定套装和部位，词条随机。</div>`;
 const cost="星砂 "+p.dust+(p.flame?"　星焰 "+p.flame:"");
 const detail=`${preview(i,false)}<div class="r250-row"><strong>锻造预览</strong>　随机 ${grades[i.rank].affixes} 条附加属性</div>
  ${i.slot===0&&p.rank>=4?`<div class="r250-trait">✦ ${extra250[w]}</div>`:""}
  ${covenant(s,w)}
  <div class="r250-legend">回收神兵获得星砂。击败首领可获得星焰和宝石。</div>
  <div class="r250-line">${btn("create",(full?"匣子已满":poor?"材料不足":"锻造")+ "　·　"+cost,false,full||poor,"r250-primary")}</div>`;
 return [list,detail];
}
function builds(s,a){
 const r=s.relic250,b=relicStats250(s);
 const summary=worn(s,a)+`<div class="r250-row"><strong>当前神兵总加成</strong></div><div class="r250-totals">${["atk","hp","crit","critical","skill","speed","cool","heal"].map((n,k)=>`<span>${traitText250(k,Math.round(b[n]*10000))}</span>`).join("")}</div>
  <div class="r250-legend">${sets.map((name,k)=>b.counts[k]>=2?name+" "+b.counts[k]+" 件":"").filter(Boolean).join("　·　")||"同套装 2 / 4 / 6 件依次激活加成。"}</div>`;
 const cards=r.builds.map((v,k)=>{
  const n=v?.filter(Boolean).length||0;
  const confirm=a.confirm==="clear"+k||a.confirm==="save"+k;
  return `<div class="r250-build"><strong>方案 ${["一","二","三"][k]}</strong>　${n?n+" 件 · "+(item(r,v[0])?relicName250(item(r,v[0])):"未选神兵武器"):"空位"}
  <div class="r250-mini">${v?v.map(id=>{const i=item(r,id);return i?art(i.slot,i.form):"<i></i>";}).join(""):""}</div>
  <div class="r250-line">${confirm?"原方案将被"+(a.confirm==="save"+k?"覆盖":"清空")+btn("cancel","取消")+btn(a.confirm.startsWith("save")?"save:"+k:"clear:"+k,"确认",false,false,"r250-danger"):
   btn("save:"+k,n?"覆盖方案":"保存当前",false,!equipCount(r))+btn("apply:"+k,"切换",false,!n,"r250-primary")+btn("clear:"+k,"清空",false,!n)}</div></div>`;
 }).join("");
 return [summary,cards+'<div class="r250-legend">方案只保存神兵搭配，强化与洗练会同步到所有方案。被引用的物品不能回收。</div>'];
}
function looks(s,a){
 const w=a.form,skin=s.forge217?.skins?.[w]||0;
 const choices=INLAYS.map((v,k)=>{
  const unlocked=canInlay(s,k);
  return btn("skin:"+k,`<span style="color:${v.hue}">◆ ${v.name}</span><small>${k===skin?"使用中":unlocked?"点击应用":v.hint}</small>`,k===skin,!unlocked);
 }).join("");
 return [picker(a)+`<div class="r250-row"><strong>选择幻化</strong></div><div class="r250-affixes">${choices}</div>`,
  `<div class="r250-skin" style="--tint:${INLAYS[skin].hue}"><canvas data-relic-form="${w}" width="768" height="480" aria-label="${WEAPONS[w].name} · ${INLAYS[skin].name}"></canvas><h3>${WEAPONS[w].name} · ${INLAYS[skin].name}</h3></div>
   <div class="r250-legend">与六兵器工坊共用幻化收藏。外观独立于神兵配装，切换时保留所选幻化。</div>
   <div class="r250-line"><button data-action="forge217">前往六兵器工坊查看动态演示　›</button></div>`];
}

export function relicPanel250(s,key){
 const a=key&&key===cursors.get(s)?key:open(s),r=s.relic250;
 const [left,right]=a.tab===0?[bag(s,a),details(s,a)]:a.tab===1?smith(s,a):a.tab===2?builds(s,a):looks(s,a);
 const tip=a.message||(a.tab===0&&!equipCount(r)?"点选神兵后穿戴。穿上两件同套神兵，试试套装加成。":"");
 return `<div class="r250">
  <div class="r250-menu"><button data-action="gear">‹ 龙裔装备</button>
    ${tabs.map((t,k)=>btn("tab:"+k,t,k===a.tab)).join("")}
    <b>✦　星砂 ${r.dust}　<span>✧　星焰 ${r.flame}</span></b>
  </div>
  <div class="r250-content"><div class="r250-side">${left}</div><div class="r250-panel">${right}</div></div>
  <div class="r250-note" role="status">${tip||"同套神兵可以跨部位搭配。使用对应武器时，套装加成自动生效。"}</div>
 </div>`;
}

// The preview uses the same illustrated blade, outfit and inlays as combat.
// Paint just once when the dialog changes, without a second animation loop.
export function paintRelicSample250(host,s){
 const el=host.querySelector("[data-relic-form]");
 if(!el)return;
 const w=Number(el.dataset.relicForm),c=el.getContext("2d");
 c.save();
 if(w===1){
  // Give both rising blade tips breathing room inside the wide crop.
  c.translate(el.width/2,el.height/2);c.rotate(.24);c.scale(.92,.92);
  c.translate(-el.width/2,-el.height/2);
 }
 paintSample217(el,findGear(s,s.gear.equipped.weapon),w,s.forge217.skins[w],s.life?.outfit?.weapon||0);
 c.restore();
}
