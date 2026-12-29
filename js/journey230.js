// Missing chapter metadata is a legacy adventure, never a request to replay.
const int=(v,limit,d=0)=>Number.isSafeInteger(v)&&v>=0&&v<=limit?v:d;
export function journeyState(v,clock=0){
 return {intro:int(v?.intro,5,5),choice:int(v?.choice,2),savedAt:int(v?.savedAt,864e13),
   seconds:Number.isFinite(v?.seconds)&&v.seconds>=0&&v.seconds<=1e14?v.seconds:clock,
   earned:[int(v?.earned?.[0],33554431),int(v?.earned?.[1],33554431)]};
}
export const sections=["小镇与回响","六兵修行","神兽同行","四方行旅","云端生活"];
const marks=[
 ["花香引路","完成铃光花的约定",s=>s.stage>=2],
 ["小狐狸醒了","唤醒桥边的狐狸",s=>s.stage>=3],
 ["踏过石桥","抵达萤火月林",s=>s.stage>=4],
 ["拨开梦雾","驱散林间梦魇",s=>s.stage>=5],
 ["星门之歌","重奏星门旋律",s=>s.stage>=7],
 ["王庭黎明","击败噬音星龙",s=>s.stage>=9],
 ["许下心愿","决定最后一声钟鸣",s=>s.stage>=10],
 ["风起铃谷","完成铃兰小镇篇",s=>s.stage>=11],
 ["听风者","收集三段区域回响",s=>Object.keys(s.soundscape.unlocked).length>=3],
 ["镜中人","战胜镜影露弥",s=>s.soundscape.mirror?.wins>0],
 ...["星剑","双刀","长枪","法杖","太刀","巨剑"].map((v,i)=>[v+"初成",v+"命中 6 次",s=>s.forge217.hits[i]>=6]),
 ["初悟","选择一个精通分支",s=>s.mastery230.paths.some(row=>row.some(Boolean))],
 ["融会贯通","为一件武器选满三层精通",s=>s.mastery230.paths.some(row=>row.every(Boolean))],
 ["百战","驱散百只梦魇",s=>s.kills>=100],
 ["六兵皆通","六件武器均命中 36 次",s=>s.forge217.hits.every(n=>n>=36)],
 ["暖暖的爪垫","与一只幼崽结缘",s=>s.nursery221.pack.length>0],
 ...["青龙","白虎","朱雀","玄武"].map((v,i)=>[v+"相伴","将"+v+"养至成年",s=>s.nursery221.pack.some(p=>p.id===i&&p.stage>=2)]),
 ["星光满怀","让一只神兽觉醒",s=>s.nursery221.pack.some(p=>p.stage>=3)],
 ["心心相印","任一幼崽亲密度达到 80",s=>s.nursery221.pack.some(p=>p.love>=80)],
 ["成双","同时拥有两只幼崽",s=>s.nursery221.pack.length>=2],
 ["小小骑士","指定一只成年坐骑",s=>s.nursery221.ride>=0],
 ["并肩","指定一只出战神兽",s=>s.nursery221.battle>=0],
 ["乘风而上","踏入浮空群岛",s=>!!s.isles.visited],
 ["雪下的脚印","在银白森林救下雪狐",s=>s.snow222.step>=2],
 ["极光倒影","用玄武搭起冰桥",s=>s.snow222.step>=7],
 ["吞星之夜","战胜噬星天龙",s=>s.wyrm221.wins>0],
 ["寒尽","在永冬神殿战胜霜龙",s=>s.frost222.wins>0],
 ["春铃回响","向伊芙琳交还春铃",s=>s.snow222.step>=10],
 ...["月下妖精村","深海龙宫","失落天空城","冰封古龙墓"].map((v,i)=>[v,"解开秘境的秘密",s=>s.wild230.solved&1<<i]),
 ["垂钓手","钓到第一条鱼",s=>s.fish.some(Boolean)],
 ["五色鳞","集齐五种鱼",s=>s.fish.every(Boolean)],
 ["小小主厨","品尝一道料理",s=>s.meals>0],
 ["新邻居","迎接第二只牧场动物",s=>s.hamlet230.flock.filter(p=>p.home).length>1],
 ["心意相通","与牧场动物好感达到 50",s=>s.hamlet230.flock.some(p=>p.love>=50)],
 ["开张大吉","完成一笔牧场买卖",s=>s.hamlet230.sales>=1],
 ["云间商会","完成 18 笔牧场买卖",s=>s.hamlet230.sales>=18],
 ["生日快乐","和伙伴过一次生日",s=>s.hamlet230.friends.some(p=>p.cakes>0)],
 ["四时花果","收齐四季珍品",s=>s.hamlet230.album===15],
 ["云上庄园","完成三处牧场改建",s=>s.hamlet230.built===7],
];
export const badges=marks.map(([name,goal])=>({name,goal}));
export const hasBadge=(j,i)=>!!(j.earned[i<25?0:1]&(1<<(i%25)));
export function collect(s){
 const j=s.journey230;
 let last=-1;
 for(let i=0;i<marks.length;i++)if(!hasBadge(j,i)&&marks[i][2](s)){
   j.earned[i<25?0:1]|=1<<(i%25);last=i;
 }
 return last;
}
