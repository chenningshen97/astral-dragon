import {CITIES} from "./saga2Story.js";

// The fifth letter closes a character arc. Replies alter the text in the
// keepsake drawer and stay available to reread in future playthroughs.
export const ALLIES = [
  {
    name:"璃音",title:"神社巫女",gift:"berry",crop:"绯星莓",skill:"狐火渡 · 灼烧",dress:"樱雪巫女",
    meet:"我负责替人记住承诺。你要是怕忘记什么，就在我这里系一条红绳。",
    treat:"神社的狐狸都喜欢这味道。嗯，我也算一只。",
    trips:["铃都的早餐店有个习惯。给每只狐狸都多盛一勺甜汤。","别追那片花瓣，那是我最喜欢的书签！","听听，海螺也能把我吹过的笛声还回来。","来，踩着我的脚印，雪地上就会留下一串奇怪的狐爪。","上次来这里时，这棵大树才刚长到我的耳朵。","走廊里连脚步声也没有。我们把手牵好，别走散。"],
    letters:[
      ["系在树上的名字","我的袖子里装着神社所有许愿人的名字。今天我在最下面看见一张空白的，是留给我的。","写自己的愿望","第一回落笔，字有点歪。我写的是「有天可以睡个懒觉」。","暂时空着","那张纸现在是我的了。什么时候写，由我自己决定。"],
      ["第三天的花","每逢有人忘记誓言，神社就会落下一场花雨。春天从来没停过，我想知道，夏天有什么？","告诉她蝉鸣","请你先别模仿了。你一叫，狐狸全跑掉了。","告诉她西瓜","原来夏天是装在绿色的壳里，要切给别人一起吃的。"],
      ["空屋的钥匙","我常常在送走最后一位香客后，拎着灯绕空房子走三遍。听见自己的铃声，就像有人迎接。","留一盏廊灯","那我来添灯油。夜再长，我们也认得这扇门。","给她一把钥匙","我会在你门口挂个铃，出门就知道几时有人想你。"],
      ["巫女的假期","山下的裁缝给我做了件新衣裳。说来也巧，给你也留了一件。咱们穿上它去哪里呢？","一起去散步","如果有人问起，就说是两朵樱花自己跑下了山。","回神社许愿","我总算在自己的绘马上写下了第二个愿望。希望我们还有很多很多假期。"],
      ["红绳的另一头","你来以前，我以为承诺是绝不许剪断的红绳。可绳子扎进肉里，手也会疼。","帮她松一松结","现在我伸开手也能牵住你了。","把它做成两只手环","一个你戴，一个我戴。分别也不会把它扯断。"]
    ]},
  {
    name:"洛笙",title:"潮汐弓手",gift:"mint",crop:"月薄荷",skill:"冰弦回潮 · 减速",dress:"碧海人鱼",
    meet:"洛笙，守潮人。这里的船认得我的哨音。下次出海，记得带上我。",
    treat:"把叶子夹在弓弦上。拉开弓的时候，像海风从面前经过。",
    trips:["隔着城里的每一口井，我都能听见海。","有朵花落在你角上。别动，我帮你摘。","退潮后礁石会露出一个小水洼。我小时候在里面学的游泳。","听说雪是迷路的海水。那我得带几片回去。","这里的弓材实在太好。捡根树枝都想拿来试试。","把贝壳贴着墙。嗯，里面还有人的心跳。"],
    letters:[
      ["落空的第一箭","小时候我连射了九次，每一箭都差了一点。师父说那就留着第十箭，等到真有想守住的东西。","先教我拉弓","肩放松。很好，你把我烤鱼的叉子射断了。","陪他去找旧箭","沙堆里那九根木头还在。原来小螃蟹拿它们盖了房子。"],
      ["退潮以后","潮水退去的第一天，我总想着去追它。它要是永远不回来，船就得停在石头上了。","陪他等到涨潮","你睡着后，第一道浪悄悄亲了你的鞋尖。","请他修好船","新船的第一位客人已经约好了。到时不许迟到。"],
      ["甲板之外","我连做梦都在摇晃。昨晚真的睡在岸上，反倒睡不着。你的家里有能挂吊床的地方吗？","挂在窗边","就这里。夜里一开窗，是满满一船星光。","改成摇椅","试坐的时候不许笑。我打算把它当船来划。"],
      ["鱼鳞做的礼服","收集换下来的鳞片是海底的旧习俗。我做了一件会发光的裙子，你喜欢带点什么花纹？","绘上浪花","转个圈试试。现在海会跟着你跳舞了。","绘上航线","要是走散了，只要展开裙摆，就知道怎么回去。"],
      ["第十箭","那一箭，我终于知道该射向哪儿了。海边的求救钟坏了，谁都敲不响。","看他挽弓","响了。箭从钟口穿过，隔岸的小船一个接一个亮起灯来。","和他一起瞄准","两个人居然都没射偏。今晚，无论多远的船，都能听见那一声。"]
    ]},
  {
    name:"霜翎",title:"冰翼骑士",gift:"wheat",crop:"金铃麦",skill:"岚翼破阵 · 破韧",dress:"冰雪女王",
    meet:"我是北境最后一名巡山骑士。想去风雪之外看看，我的翅膀还认不认得晴天。",
    treat:"边境的小麦长不高。我小时候总梦到麦穗在风里，像这串铃铛一样响。",
    trips:["士兵休息日也可以逛街吗？那咱们先去那家甜食店。","樱花落得比雪慢。我能在它落地前把剑收回去。","海鸥正偷吃你的早餐。要我把它追回来吗？","山口的风弱了许多。我很久没这样慢慢走过了。","蝴蝶飞到我手上了。请帮我拿一下头盔。","要是看见这里的我做了傻事，答应我，先拉住我。"],
    letters:[
      ["盔甲里的掌印","盔甲里缝着一块布。每有一名同袍离队，就把手按在上面。最后剩下的空位是我的。","把布摊开","你看这枚小小的印子，是驻地那只猫留下的。","替她收好针线","我第一次知道，能把针穿过去，也得有同伴帮忙。"],
      ["一次失约","本该轮到我值守的那晚，我睡着了。第二天路口多了两行脚印。有人替我走完了整夜。","陪她补上巡夜","别走太快。到天亮，还有一段很长的路。","让她好好休息","原来可以安心睡着，醒来时身边的灯还亮着。"],
      ["门内的鞋子","我习惯把靴子朝门外放，听到号角能马上出门。今天想试试……把它们朝里面放。","准备一双拖鞋","软得像雪。踩下去，我听不见自己在行军了。","请她在壁炉旁坐下","我把盔甲放在门口了。今晚，轮到它替我守门。"],
      ["冬之冠","我去见了最后一位造冠的工匠。你猜，王冠上最重的是什么？","是宝石吗","是最后那枚很小的扣子。戴上它，你就要低下头听人说话。","是誓言吗","你说中了。所以我把王冠改成了发带，出门散步也能戴。"],
      ["无须宣誓","我练习了很久，想说一句不带『遵命』和『保证』的话。","等她说完","露弥。明天天气好，我们一起去放风筝吧。","伸出手","我想留下来。没有人命令我，是我自己的决定。"]
    ]},
  {
    name:"阿绒",title:"林间料理师",gift:"pumpkin",crop:"南瓜",skill:"春日宴 · 治疗",dress:"森林精灵",
    meet:"有没有人告诉过你，龙的肚子饿起来像打雷？走吧，阿绒给你煮碗汤。",
    treat:"这只南瓜的形状真好，挖空以后还能当帽子。我先戴给你看看。",
    trips:["他们说这里的云能吃。我咬了一口，原来叫棉花糖。","花瓣得等汤凉一点再放，不然会发苦。","螃蟹排队进了我的锅。我保证，还没点火呢！","雪地里背风的地方最适合放冰淇淋。","树都叫得出我的名字。你要不要也跟它们打声招呼？","我带了很脆的饼干。安静的时候咬一口，能吓跑一个营。"],
    letters:[
      ["第七把汤勺","每次出门都丢汤勺。我的行李里只剩一把木头的，还是小时候父亲给我刻的。","给木勺系个铃","走起路来叮叮当当。现在没人敢说我的饭点不准了。","刻上阿绒的名字","连迷路的勺子也能回家啦。"],
      ["一人份的晚饭","煮给别人吃的时候，我从不忘记尝尝咸淡。一个人吃就总忘记，锅都不知道我喜欢什么。","问她最想吃什么","生煎蘑菇和一点点烤糊的面包边。真的可以点两样吗？","递给她第一碗汤","等我把这一碗慢慢喝完，再告诉你藏了什么秘密配料。"],
      ["空罐子","可以把这些种子带回家吗？它们小时候爱到处乱跑，清晨记得关窗。","给它们腾出窗台","第二天，所有空罐都开了花。","把种子种进花园","跑得最快的种子已经找到了新朋友。"],
      ["衣裙上的菜园","我把草籽一颗颗绣在裙角了。你走得够远，花也会一路跟着开。","试着转一圈","你看，蜜蜂已经追过来了。","蹲下来看看","最下面还有颗小小的南瓜。那是我偷偷给你留的。"],
      ["不会冷的汤","其实没有什么魔法。只要一碗汤冷掉，就得有人端去炉上再热一次。","接过她的汤勺","今天的汤有一点点咸。嗯，是我最喜欢的味道。","请她坐下吃饭","原来大家一起喝的时候，最后一口也是热的。"]
    ]}
];


function reply(who,line,info){
  const lines=[[who.name,line]];
  if(info)lines.push(["手记",info]);
  return {title:who.title+" · "+who.name,lines};
}
const nextLetter=(a,i)=>a.letters[i]<Math.floor(a.bond[i]/20);
const ready=i=>CITIES[i+1];
const visit=(a,i)=>a.party===i;
export function friendAction(s,id,choice){
  const m=/^(friend|team|offer|meal|stay|trip|letter|past)([0-3])(?:n([0-4]))?$/.exec(id);
  if(!m)return null;
  const a=s.sky.saga,k=m[1],i=Number(m[2]),who=ALLIES[i],bond=a.bond[i];
  const city=s.zone-7;
  const send=(line,info)=>reply(who,line,info);
  const grow=(n,line)=>{
    const diff=Math.min(100-bond,n);
    a.bond[i]+=diff;
    return send(line,"好感 +"+diff+"　·　"+a.bond[i]+" / 100"+(nextLetter(a,i)?"　旅伴手记里有一段新故事。":""));
  };
  if(k==="friend"){
    if(city!==i+1)return send("到"+ready(i)+"来找我吧。");
    if(!bond)return grow(8,who.meet);
    if(choice===0){
      a.party=i;
      return send("说好了，今天我陪你走。","出战 · "+who.skill);
    }
    return {...send(who.trips[city],"好感 "+bond+" / 100　·　旅伴手记里可以送礼、读信或邀请入住。"),choices:["一起出发"]};
  }
  if(!bond)return send("到"+ready(i)+"来找我吧。");
  if(k==="team"){
    a.party=visit(a,i)?-1:i;
    return visit(a,i)?send("走吧，这次换我替你看着身后。","出战 · "+who.skill):send("在"+ready(i)+"等你。","已回到小满或青羽的队伍。");
  }
  if(k==="stay"){
    if(bond<60)return send("等我们再熟一些吧。","好感到 60 后可入住。");
    a.house[i]=!a.house[i];
    return send(a.house[i]?"我会把屋子收拾好。记得早点回家！":"我把钥匙留在信箱里了。等你回来！",a.house[i]?"已入住铃谷的家。":"已搬回"+ready(i)+"。");
  }
  if(k==="letter"||k==="past"){
    const j=Number(m[3]);
    const letter=who.letters[j];
    if(!letter||j>a.letters[i]||j>=Math.floor(bond/20))return send("下一封信还在路上。");
    if(j<a.letters[i]){
      const n=2+(a.replies[i]>>j&1)*2;
      return {title:letter[0],lines:[[who.name,letter[1]],["露弥",letter[n]],[who.name,letter[n+1]]]};
    }
    if(choice!==0&&choice!==1)return {title:letter[0],lines:[[who.name,letter[1]]],choices:[letter[2],letter[4]]};
    a.letters[i]++;
    if(choice===1)a.replies[i]|=1<<j;
    const out=send(letter[3+choice*2],["初识纪念 · 星矿 +2","三人终结技已解锁 · 星矿 +2","可邀请入住 · 星矿 +2","衣橱解锁「"+who.dress+"」 · 星矿 +2","挚友 · 星矿 +2"][j]);
    s.ore=Math.min(1e14,s.ore+2);
    out.title=letter[0];
    return out;
  }
  if(k==="trip"){
    if(!visit(a,i)||city<0||city>=CITIES.length)return send("等我们一起去了云上六境，再聊聊路上的风景。");
    if(a.outings[i]&(1<<city))return send(who.trips[city],"去下一处风景看看吧。");
    a.outings[i]|=1<<city;
    return grow(9,who.trips[city]);
  }
  if(bond===100)return send("下次换我来准备礼物。");
  if(k==="offer"){
    const pantry=s.cottage.pantry;
    if(!(pantry[who.gift]>0))return send("下次有空种点"+who.crop+"吧。","需要自家收获的"+who.crop+" ×1");
    pantry[who.gift]--;
    return grow(12,who.treat);
  }
  if(k==="meal"){
    if(!s.meals)return send("要不要去钓点鱼？","需要餐食 ×1");
    s.meals--;
    return grow(8,["有点像神社里祭典的点心。尝一个！","把鱼烤到只剩一点点水分，就可以放到船上带好久。","上次吃热乎乎的饭，还是在新兵营。谢谢你。","原来有人下厨给我吃，是这么幸福的事！"][i]);
  }
}
export function friendCard(s,i,action){
  const a=s.sky.saga,w=ALLIES[i],bond=a.bond[i],index=a.letters[i];
  const title='<div class="threadHead2"><strong>'+w.name+'</strong><small>'+w.title+'　·　'+w.skill+'</small></div>';
  const face='<div class="threadFace2" style="--sprite:'+i*100/3+'%"></div>';
  const wrap=html=>'<section class="thread2">'+face+'<div class="threadBody2">'+title+html+'</div></section>';
  if(!bond)return wrap('<p>到'+ready(i)+'与我见面。</p>');
  const progress='<small>好感 '+bond+' / 100'+(a.house[i]?"　·　已入住":"")+(visit(a,i)?"　·　同行中":"")+'</small>'+
    '<div class="threadMeter2"><i style="width:'+bond+'%"></i></div>';
  const btn=(key,title)=>action(key+i,title);
  const controls=btn("team",visit(a,i)?"暂别":"同行")+
    (bond>=60?btn("stay",a.house[i]?"搬出":"入住"):"")+
    (bond<100?btn("offer","赠"+w.crop+" · "+(s.cottage.pantry[w.gift]||0))+btn("meal","用餐 · "+s.meals):"")+
    (visit(a,i)&&s.zone>=7?btn("trip","看风景"):"");
  const next=nextLetter(a,i)?action("letter"+i+"n"+index,"新信 · "+w.letters[index][0]):
    bond===100?"<small>挚友 · 五封信已集齐</small>":"<small>下一封信 · 好感 "+20*(index+1)+"</small>";
  const past=index?'<details><summary>往来书信　'+index+' / 5</summary>'+w.letters.slice(0,index).map((l,j)=>action("past"+i+"n"+j,l[0])).join("")+"</details>":"";
  return wrap(progress+'<div class="threadOps2">'+controls+'</div>'+next+past);
}
