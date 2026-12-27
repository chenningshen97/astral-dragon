import {day21, SEASONS21} from "./calendar21.js";
import {CHAPTERS,ENDINGS} from "./tides21.js";

const art=["ending21","duets2","love21","war21"];
const pages=[
 ["没有邮戳的信","信上写着十年后的日期，字却是我自己的。拆信前，小家伙还认认真真地闻了闻封口。",0,0],
 ["一盏灯，两道影","我说，要在灯底写愿望。小年兽抬起爪子，往纸上摁了一朵梅花。",0,1],
 ["头顶的夏夜","我记不清最大的那朵是什么颜色了。倒是手里的爪子，一直都很暖。",0,2],
 ["会打呼噜的小家伙","小年兽靠着我睡着了。腿有点麻……算了，再坐一会儿。",2,7],
 ["第一口甜","今天的草莓我只吃到半颗。另外半颗呢？某只小年兽的嘴边，还留着一点红。",2,5],
 ["一起长大","上次抱它时，一只手还托得住。现在得伸出两只手，才刚刚好。",1,5],
 ["不一样的丰收","第一茬变色的作物熟了！我在篮子最上面给它留了一个位置。",1,3],
 ["举不动的果实","这颗果实比小年兽的脑袋还大。我们试着推它回家，结果先滚进了花田。",2,2],
 ["第一位房客","院里多了一串小小的脚印。从今天起，早饭要再多准备一份。",2,0],
 ["第一次并肩","清点战利品时，才发现自己握剑的手还在抖。小家伙倒好，已经要我陪它玩了。",1,1],
 ["云海之上","第一百层的风特别大。我把一路收来的图谱摊开，原来它们真能拼成一座塔。",0,2],
 ["最后一盏灯","我们绕着长街走了整整一圈。每扇窗后面，都有一个可以喊出名字的人了。",0,1],
 ...["云开见龙","辨出真身","蝴蝶醒来","收剑礼"].map((title,i)=>[title,["云里翻过一尾青龙。我第一次看清，闪电原来长在它的鳞片上。","最后一个幻影散了，地上只剩一根狐狸毛。","翅上的眼睛合拢，长夜也跟着结束了。","剑圣把刀收进鞘里，向我行了一个很慢的礼。我也学着他，还了一礼。"][i],3,i]),
 ...ENDINGS.map(([t,d])=>[t,d,0,3]),
 ["金鱼与月亮","网子里捞起了我和小年兽的倒影，还藏着一条小金鱼。",0,0],
 ["夜市常客","那位神秘商人说，每个人只能抽一次。我问他明天还算不算今天，他笑了。",0,1],
 ["云舟远行","雨滴往天上飞的那天，我终于学会了和昨天的自己打招呼。",0,0],
 ["摘下第一篮","把今天的收成摆在窗台，连刚醒的小家伙也忍不住凑过来。",1,3],
 ["抱紧一点","刚来时只肯让我摸摸头。现在听见我开门，就从三步外扑进怀里。",2,6],
 ...CHAPTERS.map((title,i)=>[title,["旧照片上的人去哪儿了？我把那行歪歪扭扭的字抄在手上，怕一觉起来就忘了。","原来水底也有星辰，鱼游过去就会亮。","花种终于开了。甜点的味道沾着木炭的香气。","十年前的脚铃还在，可谁来替它喊一声主人？","我们在河中央放了一盏灯。不知道它能漂到谁家。","写信是一件很奇妙的事。我落笔的时候，仿佛真的和未来的自己坐在一起。","河里的灯都在往回走。只有我们这盏，慢了一步，刚好等到彼此。","今晚回家的路上，每一扇窗都亮了。"][i],0,i<4?0:i<6?1:2])
];
export function chronicle(s){
 const a=s.summer;if(!a)return;
 const farm=s.cottage?.acre,b=s.sky?.battle;
 const flags=[a.visited,a.scores[1],a.scores[3],a.tricks[7],a.tricks[5],s.nian?.bond>=30,farm?.rare,farm?.giants,
 farm?.herd?.some(x=>x?.owned),b?.bosses||s.nian?.wins||s.ending,b?.floor>=100,a.side.every(x=>x===2),
 ...(b?.worldWins||[0,0,0,0]),a.ends&1,a.ends&2,a.ends&4,a.scores[0],a.lastRaffle,s.sky?.visited,farm?.harvests,a.tricks[6]];
 for(let j=0;j<8;j++)flags.push(a.step>=3*(j+1));
 for(let id=0;id<flags.length;id++)if(flags[id]&&!a.diary.some(r=>r.id===id))a.diary.push({id,day:day21(s)});
}
function entry(row){
 const [title,body,sheet,i]=pages[row.id]||pages[0],n=sheet===0||sheet===3?2:3;
 const date="第 "+(1+Math.floor((row.day-1)/28))+" 年 · "+SEASONS21[Math.floor((row.day-1)/7)%4]+"季 第 "+(1+(row.day-1)%7)+" 日";
 return {title,body,img:art[sheet],i,n,date};
}
export function diaryPage(a,j){
 const e=entry(a.diary[j]);
 return `<article class="paper21"><div class="snap21" style="background-image:url(./art/${e.img}.webp);background-size:${e.n*100}% ${e.img==="war21"?(e.i<2?224:188):e.n*100}%;background-position:${e.i%e.n*100/(e.n-1)}% ${Math.floor(e.i/e.n)*100/(e.n-1)}%;aspect-ratio:${e.img==="ending21"?"3/2":"1"}"></div><div><small>露弥的旅行日记　/　${e.date}</small><h2>${e.title}</h2><p>${e.body}</p><em>——　露弥</em></div></article>`;
}
// All picture data is embedded so a notebook can be opened offline on a different device.
export function bookFile(a,assets){
 const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
 const pictures=new Map();
 const chapters=a.diary.map(row=>{
  const e=entry(row),key=e.img+":"+e.i;
  if(!pictures.has(key)){
   const im=assets[e.img],war=e.img==="war21",w=war?625:im.width/e.n,h=war?(e.i<2?562:669):im.height/e.n;
   canvas.width=Math.min(740,Math.round(w));canvas.height=Math.round(canvas.width*h/w);
   ctx.fillStyle="#fff5db";ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(im,war?627*(e.i%2)+1:w*(e.i%e.n),war?(e.i<2?1:565):h*Math.floor(e.i/e.n),w,h,0,0,canvas.width,canvas.height);
   pictures.set(key,canvas.toDataURL("image/jpeg",.91));
  }
  return `<article><small>${e.date}</small><h2>${e.title}</h2><img src="${pictures.get(key)}" alt=""><p>${e.body}</p></article>`;
 }).join("");
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>露弥的旅行日记</title><style>body{background:#fff8e8;color:#503651;max-width:38em;margin:6vh auto;padding:1em;font:18px/2 serif}article{border-top:1px solid #cbad87;break-inside:avoid;padding:2em 0}img{display:block;margin:auto;max-width:100%;max-height:25em}small{color:#8a4b37}h1{letter-spacing:.12em}</style><h1>露弥的旅行日记</h1>${chapters}</html>`;
}
export function exportBook(a,assets){
 const url=URL.createObjectURL(new Blob([bookFile(a,assets)],{type:"text/html;charset=utf-8"}));
 const el=document.createElement("a");el.href=url;el.download="露弥的旅行日记-"+a.diary.length+"页.html";el.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
