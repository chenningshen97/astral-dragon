import {day21,hour21} from "./calendar21.js";
import {locations,residents} from "./estateMap.js";
import {where220,helped220,duties220,meeting220,venue220,outings220,labour220,attire220,action220} from "./homeCalendar220.js";
import {earn,FOUR} from "./spirits217.js";
import {cottageAction} from "./cottage.js";
import {CITIES} from "./saga2Story.js";
import {ALLIES} from "./saga2Friends.js";
import {weatherAt} from "./weather.js";

const stories=[
 ["廊下的第二只铃","璃音把一只素白的铃挂在门楣，另一只放进露弥手心。","「以前每次出门，我都对房子说一声我走啦。它从没回答过。」","第二天，她推开门时，两只铃同时响了。屋里有人说，路上小心。"],
 ["潮汐座椅","洛笙花了半天把椅脚磨成弧形，结果一坐下就滚到了地毯上。","「这不叫摔倒，这叫靠岸。」他一本正经地纠正。","后来，每逢想家的夜晚，他就把椅子搬到露弥身边，摇一整晚的海浪。"],
 ["靴子里的一封信","霜翎在旧靴里翻到一张皱巴巴的通行证，背面画着一座小屋。","「以前站岗时，我总在想，真的有窗户会为我亮着吗？」","露弥把那盏灯一直点到天明。骑士第一次睡过了晨号。"],
 ["半份糖","阿绒在食谱旁添了一行小字。露弥凑过去读，‘小龙的份，少半勺糖’。","「我没有偷吃！只是每次你回来，都会给我留半块饼嘛。」","这一次露弥把整块饼分成两只月亮。谁都没说哪一半比较大。"]
];
export const replies220=[
 ["别动，鱼线下是我昨晚丢的祈愿铃！","看，连天边都系上了红绳。","我许的愿？下次星星来的时候，还是你坐在这里。"],
 ["别拉得太急，让浪把它送回来。","今天的浪花尝起来像橘子汽水。","刚才那一颗往北飞了，肯定也在找回家的路。"],
 ["小一点声，这是我第一次钓鱼。","落日像营火。这次我不用守夜啦。","我把手甲摘了。这样牵手就不会凉了。"],
 ["鱼汤里添朵小花，连汤勺也香了。","一整盘烤得焦焦的红薯，得多大的炉子啊！","要是许愿能吃到星星，明天我就做一锅星星糖。"]
];
const hello=[
 "风吹过来的时候，把你袖子上的祝福也捎给了我。",
 "能陪我坐一会儿吗？我想听听陆地的潮声。",
 "今天守卫谁呢？我决定守着这只打瞌睡的猫。",
 "来，尝一口。这是锅底最后一块饼干。"
];
function grow(s,i,n){
 const bond=s.sky.saga.bond,k=Math.min(n,100-bond[i]);
 bond[i]+=k;
 return k?"　好感 +"+k:"";
}
export function greet220(s,i){
 const a=s.cottage.household,d=day21(s);
 if(!where220(s,i))return "";
 const first=a.spoke[i]!==d;a.spoke[i]=d;
 return residents[i]+"　「"+hello[i]+"」"+(first?grow(s,i,2):"");
}
// The date is consumed on a real catch or during the requested watch.
// Replays retain their scene but do not duplicate a first-time bonus.
export function finishDate220(s,i,area,caught=false){
 const q=s.cottage.household,k=meeting220(s,i);
 if(k<0||venue220[k]!==area)return "";
 if(k===0?!caught:weatherAt(s).phase!==(k===1?"dusk":"night"))return "";
 const first=!(q.seen[i]&(1<<k));
 q.seen[i]|=1<<k;q.meeting=-1;
 return residents[i]+"　「"+replies220[i][k]+"」"+(first?grow(s,i,6):"");
}
export function homeAction220(s,id){
 const hit=/^book:([0-3]):(stay|robe|break|tale|treat|cancel|[0-2])$/.exec(id);
 if(!hit)return "";
 const i=+hit[1],key=hit[2],mask=1<<i,h=s.cottage.household,b=s.sky?.saga;
 if(!(b?.bond?.[i]>0))return "";
 const bond=b.bond[i];
 if(key==="treat"){
  const day=day21(s),a=ALLIES[i],p=s.cottage.pantry;
  if(!(p[a.gift]>0)||h.treated[i]===day||bond>=100)return "";
  p[a.gift]--;h.treated[i]=day;
  return a.treat+grow(s,i,6);
 }
 if(bond<20)return "";
 if(key==="cancel"){
  if(meeting220(s,i)<0)return "";
  h.meeting=-1;return "把这次相约改到了下一回。";
 }
 if(/^[0-2]$/.test(key)){
  if(h.meeting>=0&&meeting220(s,Math.floor(h.meeting/3))>=0)return "";
  h.meeting=i*3+Number(key);
  return "约好啦，"+residents[i]+"会在"+locations[venue220[key]].title+"等你。";
 }
 if(bond<60)return "";
 if(key==="stay"){
  b.house[i]=!b.house[i];
  return residents[i]+(b.house[i]?"接过了家门钥匙。":"把钥匙留在窗台上了。");
 }
 if(key==="break"&&b.house[i]){
  h.away^=mask;return h.away&mask?"今天先歇歇吧。":"明白了，有活就交给我。";
 }
 if(key==="robe"&&bond>=80){
  h.robes^=mask;return h.robes&mask?"穿上了"+attire220[i]+"。":"换回了旅行装。";
 }
 if(key==="tale"&&bond>=90){
  h.stories^=mask;return h.stories&mask?stories[i][0]:"将手札合上。";
 }
 return "";
}
// A helper never spends a player's favourite dish or empties a field.
// Recheck the target at the exact instant the work animation completes.
export function work220(s,i,area,now=Date.now(),target=-1){
 if(!Number.isInteger(i)||i<0||i>3||where220(s,i)!==area||duties220[i]!==area||
    !s.sky.saga.house[i]||meeting220(s,i)>=0||helped220(s,i)||hour21(s)<8||hour21(s)>=17)return "";
 const a=s.cottage,h=a.household;
 if(h.away&(1<<i))return "";
 let line="";
 if(i===1){
   const k=target<0?a.plots.findIndex(p=>p&&!p.watered&&p.readyAt>now):target;
   if(k<0||!cottageAction(s,"water:"+k,now).ok)return "";
   line="浇好了第 "+(k+1)+" 块田。";
 }else if(i===2){
   const pet=s.spirits.pack.findIndex(p=>p.owned&&p.xp<300);
   if(pet<0)return "";
   const add=Math.min(4,300-s.spirits.pack[pet].xp);
   const message=earn(s,pet,add);line="带来一份鲜鱼，"+FOUR[pet].nick+" 灵契 +"+add+"。"+(message||"");
 }else{
   const key=i===0?"berry":"mint";
   if(a.pantry[key]>=999)return "";
   a.pantry[key]++;line="采回了"+(i===0?"一颗绯星莓。":"一枝月薄荷。");
 }
 h.helped[i]=day21(s);
 return residents[i]+line;
}
function card(s,i,h,b){
 const name=residents[i],region=where220(s,i),bond=b.bond[i],mask=1<<i;
 const destination=region?locations[region].title:CITIES[i+1],a=ALLIES[i];
 const k=meeting220(s,i),present=s.cottage.pantry[a.gift]>0;
 const button=(id,title,on=false,lock=false)=>'<button type="button" class="'+(on?"current":"")+'" data-action="home:book:'+i+':'+id+'"'+(lock?" disabled":"")+'>'+title+'</button>';
 const robes=bond>=80&&(h.robes&mask);
 const icon='<span style="display:block;flex:0 0 49px;height:55px;background:url(./art/'+(robes?'lodgers220.webp) '+(i%2)*100+'% '+(i>>1)*100+'%/200% 200%':'allies2.webp) '+(i*100/3)+'% center/400% 100%')+' no-repeat"></span>';
 let head='<div style="display:flex;align-items:center;gap:8px">'+icon+'<div><h4>'+name+'　'+bond+' / 100</h4><small>'+destination+(b.house[i]?" · 已入住":"")+'</small></div></div>';
 if(!bond)return head+'<p>先在'+destination+'与'+name+'相识。</p>';
 const notes=b.house[i]?(h.away&mask?"正在休假":helped220(s,i)?"今天已帮忙":"8 至 17 时去"+locations[duties220[i]].title+labour220[i]):"";
 let tools=bond<100?button("treat","赠"+a.crop,false,!present||h.treated[i]===day21(s)):"";
 if(bond>=60)tools+=button("stay",b.house[i]?"搬出":"入住",b.house[i]);
 if(b.house[i])tools+=button("break",h.away&mask?"恢复帮工":"放假");
 if(bond>=80)tools+=button("robe",robes?"旅行装":attire220[i],!!robes);
 if(bond>=90)tools+=button("tale",stories[i][0],!!(h.stories&mask));
 let dates="";
 if(k>=0)dates=button("cancel","取消"+outings220[k],true);
 else if(bond>=20)dates=outings220.map((title,j)=>button(j,title,false,h.meeting>=0&&meeting220(s,Math.floor(h.meeting/3))>=0)).join("");
 return head+(notes?"<p>"+notes+"</p>":"")+'<div class="rests" style="flex-wrap:wrap;gap:4px">'+tools+'</div>'+
 (dates?'<div class="rests" style="margin-top:5px">'+dates+'</div>':'')+
 (k>=0?"<p>"+(k===0?"去湖边钓台钓上一尾鱼。":"从小屋楼梯前往星空观景台，找我一起等到"+(k===1?"黄昏。":"夜晚。"))+"</p>":"")+
 (bond>=70?'<p>相见时会'+action220[i]+'。</p>':"")+
 (bond>=90&&(h.stories&mask)?stories[i].slice(1).map(t=>"<p>"+t+"</p>").join(""):"");
}
export function familyPage220(s){
 const b=s.sky?.saga,h=s.cottage?.household;
 if(!b||!h)return "";
 return '<h4>同住手札<small>家里的四把钥匙</small></h4>'+
 '<p>好感 20 可相约，60 可入住，70 解锁动作，80 换便装，90 读故事。白天到伙伴工作的地方看看，他们每天会主动帮一次忙。</p>'+
 residents.map((_,i)=>'<section style="border-top:1px solid #c69c6c77;padding:8px 0 10px">'+card(s,i,h,b)+'</section>').join("");
}
