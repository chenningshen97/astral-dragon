// A winter journey is part of the current story slot. Transient hazards,
// input, actors and attack timers are rebuilt on each landing.
export const lands=["雪狐村","银白森林","霜月雪山","极寒冰窟","极光湖泊","永冬神殿"];
export const backdrops=["foxvale222","fir222","pass222","icewell222","boreal222","chancel222"];
export const stories=["消失的第十三声","雪下的小爪印","雪原上的猎手","月脊的风","冰封的摇篮","照亮冰湖","最后一缕极光","极寒霜龙","第一声春雷","长夜之后"];
export const goals=[
 [0,"eve","与伊芙琳交谈"],[1,"fox","救助雪狐幼崽"],[1,"pack","击退林中的冰狼"],
 [2,"peak","骑白虎攀上月脊"],[2,"cloud","乘青龙穿过风眼"],[3,"wall","用朱雀融化冰墙"],
 [4,"mirror","在极光下架起冰桥"],[4,"stars","找到隐门，敲响星铃"],[5,"door","前往神殿迎战霜龙"],
 [0,"eve","回雪狐村交还春铃"],[0,"eve","雪境巡游 · 寻找奇遇"]
];
export const relicNames=["星陨灯芯","银狐挂毯","白狐铃","月石罗盘","鹿角花冠","极光棱镜","旅行者信笺","苍狼冰牙"];
export const eventNames=["坠星余火","风雪货郎","受伤的小动物","雪中藏宝图","白鹿迁徙","极光之夜","雪山救援","陌生的脚印"];
export const hints=[
 "流星落在雪地里。沿金色火花找到陨落的星晶。","背着红布包的货郎，只肯用云羽交换家里的新摆设。",
 "循着雪地里的爪印，找出受伤的雪狐。","在有三块青石的地方，依照木牌、树、铃的顺序寻找宝藏。",
 "不要惊动雪白的鹿。跟在它身后，直到它停下。","在倒映星光的冰面等候，捡起极光留下的碎片。",
 "顶着风雪找到迷路的孩子，把他带到指路灯下。","调查脚印，击退守着宝物的冰狼。"
];
export const sites=[2,0,1,3,1,4,2,5];
const int=(x,m,d=0)=>Number.isSafeInteger(x)&&x>=0&&x<=m?x:d;
export const count=n=>{let i=0;for(;n;n>>>=1)i+=n&1;return i;};
export function snowState(r){
 const step=int(r?.step,10),met=step>0;
 const opened=(int(r?.opened,63)|1) & ((2<<unlocked(step))-1);
 const room=int(r?.room,5);
 const relics=int(r?.relics,255);
 return {step,room:opened&1<<room?room:0,inside:r?.inside===true,opened,
  companion:met&&r?.companion!==false,visits:met?int(r?.visits,7):0,bond:met?int(r?.bond,100):0,
  rescued:r?.rescued===true||step>=2,shop:r?.shop===true||!!(relics&2),relics,
  found:int(r?.found,63),stamp:int(r?.stamp,255),animals:int(r?.animals,15),fish:int(r?.fish,7),
  choice:int(r?.choice,2),prize:int(r?.prize,15),night:r?.night===true,round:int(r?.round,999999),
  camp:int(r?.camp,999999),track:int(r?.track,7,-1),hunt:int(r?.hunt,7,-1)};
}
export function unlocked(step){return step>=8?5:step>=6?4:step>=5?3:step>=3?2:step>=1?1:0;}
export function visitLand(a,r){
 if(!Number.isInteger(r)||r<0||r>unlocked(a.step))return false;
 a.room=r;a.opened|=1<<r;return true;
}
export const styles=["青龙","白虎","朱雀","玄武"];
export const treasures=["初雪图鉴","星湖信物","听雪的人","旅途尽头"];
export function reward(s,coins,ore,feathers){
 s.coins+=coins;s.ore+=ore;s.isles.tokens=Math.min(99999,s.isles.tokens+feathers);
 return "星币 +"+coins+"　星矿 +"+ore+"　云羽 +"+feathers;
}
export function stepStory(s,id){
 const a=s.snow222;
 if(a.step===10||goals[a.step][1]!==id||goals[a.step][0]!==a.room)return false;
 if(id==="door"&&!s.frost222.wins)return false;
 if((id==="stars"||id==="mirror")&&!a.night)return false;
 if(id==="fox"){a.rescued=true;a.animals|=1;}
 if(a.step===0)a.companion=true;
 a.step++;a.bond=Math.min(100,a.bond+5);
 if(id==="stars")a.night=true;
 return reward(s,a.step===10?500:65,a.step===10?30:4,a.step===10?10:1);
}
export function memory(s,index){
 const a=s.snow222;
 if(!a.step||int(index,2,-1)<0)return "";
 if(a.visits&1<<index)return "";
 a.visits|=1<<index;a.bond=Math.min(100,a.bond+17);return reward(s,120,4,2);
}
export function currentEvent(a,r=a.room){
 const t=a.track;
 if(t>=0&&sites[t]===r&&!(a.stamp&1<<t))return t;
 if(sites[a.hunt]===r&&!(a.stamp&1<<a.hunt))return a.hunt;
 return -1;
}
export function roll(a,r,rng=Math.random){
 const picks=[];
 for(let i=0;i<8;i++)if(sites[i]===r&&!(a.stamp&1<<i))picks.push(i);
 a.hunt=picks.length?picks[Math.floor(rng()*picks.length)]:-1;
 return currentEvent(a,r);
}
export function nextSeason(a){
 if(a.stamp!==255)return false;
 a.round=Math.min(999999,a.round+1);a.stamp=0;a.hunt=a.track=-1;return true;
}
export function finishEvent(s,i){
 const a=s.snow222;
 if(int(i,7,-1)<0||sites[i]!==a.room||a.stamp&1<<i||i===5&&!a.night)return "";
 if(i===1&&!a.shop){
  if(s.isles.tokens<3)return "";
  s.isles.tokens-=3;a.shop=true;
 }
 if(i===2){a.rescued=true;a.animals|=1;}
 if(i===4)a.animals|=2;
 if(i===7)a.animals|=4;
 a.relics|=1<<i;a.stamp|=1<<i;
 if(a.track===i)a.track=-1;
 return relicNames[i]+"　·　"+reward(s,95,7,i===1?0:3);
}
export function claim(s,i){
 const a=s.snow222;
 if(int(i,3,-1)<0||a.prize&1<<i)return "";
 const ok=[count(a.opened)===6,count(a.relics)===8,a.visits===7,a.fish===7&&a.found===63&&a.animals===15];
 if(!ok[i])return "";
 a.prize|=1<<i;return reward(s,300,16,6);
}
export const anthem=[2,0,1,2];
export function noteStep(n,index){return anthem[n]===index?n+1:0;}
export function hasIce(a){return a.room===4&&a.night&&a.step>=7;}
export function destination(a){return a.step===10?null:goals[a.step];}
export const epilogues=[
 ["雪狐村的钟十三年没响过了。爷爷说，最后一声被风叼走了。","我叫伊芙琳，负责替大家保管那些还没有落下的雪。你呢？","露弥呀。那……陪我找一找走丢的铃铛，好吗？听，林子里有小家伙在叫。"],
 ["它把一截红丝线塞进了你的手心。","它是送信的雪狐！这根线原来绑在春铃上。别怕，我们先帮你把爪子包好。","糟糕，冰狼追着它的脚印来了。我们得让它们离开林子。"],
 ["看，雪地上留下了一行字。『我把春天藏到了月脊。』","好奇怪，这明明是我的笔迹。我却想不起写过这封信。"],
 ["白虎的掌心很暖。很久以前，也有人带我这样爬过这面雪墙。","山顶连着一道上升的风眼。试着让青龙顺风而上吧。"],
 ["云海上面居然有一扇向下的门！","铃声是从下面传来的，像隔着一整片结冰的海。"],
 ["冰壁里有只小小的摇篮。原来是霜龙在保护最后一颗蛋。","十三年前，春铃响起会震碎薄薄的蛋壳。我亲手让冬天停住，也把这段记忆一并封进去了。","去极光湖吧。要让两种心跳同时被听见，我们需要湖底那首曲子。"],
 ["薄冰底下，三颗星星还在唱歌。","只有极光落下时，水中的门才会现身。去听听它们的次序吧。"],
 ["你听！原来多出来的一声，是小龙从蛋壳里敲出来的。","霜龙还以为我们会伤害它的孩子。帮我敲碎它身上的寒冰，让它听见。"],
 ["风停了。霜龙用鼻尖碰了碰露弥的额头，把春铃推回她的掌心。","村子里还等着我们呢。我想让所有人一起听见这一声。"],
 ["十三下。最后一下轻得像雪落在围巾上。","村里的钟又走动了。我也可以去看看下一个季节了吗？"]
];
export const trackPoints=[[486,603],[693,495],[898,410],[1100,345]];
export const eyePath=[[1014,352],[1239,357],[1200,562],[1360,350]];
