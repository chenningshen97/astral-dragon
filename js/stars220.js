// Five independently editable constellation charts. Points are a budget derived
// from level and confirmed victories, never an inventory of spendable currencies.
const {min,max,floor,cos,sin,PI}=Math;
const paths=[
  ["剑神","流光贯日","#94e1ff","eq_weapon","剑击、空中连斩和蓄力的暴击伤害每星提高 5%。","连续四段命中，追加一道追星剑光。","相邻攻击间隔不超过 1.25 秒。每次挥剑只计一次。"],
  ["龙血","不熄心焰","#ffaaa3","icon_breath","近战命中汲取伤害的 1% / 星，每 0.48 秒最多回复生命上限的 2%。","生命低于 35% 时近战增伤 25%，受伤会向近身攻击者反震。","避开伤害依然重要，护盾完全吸收时不会触发反震。"],
  ["元素","万象交响","#cdb0ff","eq_soul","异属性反应额外增伤 6% / 星，元素印记延长 0.2 秒 / 星。","反应向 138 步内的其他目标迸发元素脉冲，使其减速。","试试星剑附冰，切换双刀融霜。脉冲最短间隔 1.2 秒。"],
  ["驭兽","四灵同心","#97eed0","icon_combo","伙伴、灵技、合体技伤害每星提高 7%，空中骑战伤害每星提高 4%。","神兽响应连携时额外缩短 2 秒接力间隔，返还 8 点共鸣。","青龙响应切武，白虎响应挑飞，朱雀追击空斩，玄武守护蓄力。"],
  ["时空","刹那永恒","#ffe2a1","icon_guard","完美闪避慢镜每星延长 0.06 秒，星落与武技额外回转 0.3 秒 / 星。","完美闪避后重置闪避并获得 1.5 秒的会心反击，近战增伤 25%。","迎着攻击闪避。完美格挡也能将来袭的飞弹原路送回。"],
];
const valid=(v,top)=>Number.isSafeInteger(v)&&v>=0&&v<=top?v:0;
function budget(level,marks){
  return 3+min(6,floor(valid(level,999999)/8))+min(5,floor(marks/6));
}
export function starState220(raw,level=1){
  const active=valid(raw?.active,4),marks=valid(raw?.marks,30);
  const decks=Array.from({length:5},(_,i)=>{
    let left=budget(level,marks);
    return Array.from({length:5},(_,j)=>{
      const n=min(left,valid(raw?.decks?.[i]?.[j],5));
      left-=n;
      return n;
    });
  });
  return {active,marks,decks};
}
export function rank220(s,i){
  const q=s?.stars220;
  return q?.decks?.[q.active]?.[i]||0;
}
export function free220(s){
  const q=s.stars220;
  return budget(s.level,q.marks)-q.decks[q.active].reduce((sum,n)=>sum+n,0);
}
export function earnStar220(g,m){
  const q=g.s.stars220;
  if(!q||q.marks>=30||m.hp>0||m.counted220||m.tutor||m.duel?.shade||m.isSplitChild||
     m.isMirrorClone||m.isDummy||g.run199||g.arena||g.evoTrial||g.nian||g.duel&&!m.duel?.boss)return;
  const marks=m.type===3||m.type===8?3:m.isElite?1:0;
  if(!marks)return;
  m.counted220=true;
  const was=q.marks;
  q.marks=min(30,was+marks);
  if(floor(q.marks/6)>floor(was/6))g.note("命星 +1 · 按 C 打开星座命盘");
}
const Roman=["Ⅰ","Ⅱ","Ⅲ","Ⅳ","Ⅴ"];
const button=(action,label,extra="")=>'<button type="button" data-action="star220:'+action+'" '+extra+'>'+label+'</button>';
const preferred=deck=>max(...deck)>0?paths[deck.indexOf(max(...deck))][0]:"未定";
export function starAction220(g,ui,id){
  if(!/^star220:(pick|set|plus|minus|clear|focus):[0-4]$/.test(id))return false;
  const [,act,index]=id.split(":"),i=+index;
  ui.heroTab="stars220";
  const s=g.s,q=s.stars220??=starState220();
  if(act==="pick"){ui.star220=i;ui.starMsg="";return true;}
  if(g.inCombat()||g.duel||g.run199||g.p.attack||g.p.charging||g.p.follow||g.p.art||g.p.cast){
    ui.starMsg="脱离战斗后，可以切换方案或调整命星。";return false;
  }
  const deck=q.decks[q.active];
  if(act==="set"){
    q.active=i;
    const target=q.decks[i];
    ui.star220=max(...target)>0?target.indexOf(max(...target)):i;
    ui.starMsg="已启用方案 "+Roman[i]+" · "+preferred(target);
  }else{
    const free=free220(s);
    if(act==="clear"){deck.fill(0);}
    else if(act==="plus"&&free>0&&deck[i]<5)deck[i]++;
    else if(act==="minus"&&deck[i]>0)deck[i]--;
    else if(act==="focus"&&free>0&&deck[i]<5)deck[i]+=min(free,5-deck[i]);
    else return false;
    ui.star220=i;
    ui.starMsg=act==="clear"?"本页命星已全部返还。":paths[i][0]+" · "+deck[i]+" 阶，已自动保存";
  }
  // All menu actions are persisted once by the shared panel dispatcher.
  return true;
}
// Five paths revolve around the fixed guide star. This SVG is built only when
// the panel opens. The in-game effects use the preallocated depth buffer.
function ring(deck,pick,free){
  let dots="",spokes="",controls="";
  for(let i=1;i<76;i++){
    const x=(i*67.76)%100,y=(i*31.56)%100;
    dots+='<circle cx="'+x+'" cy="'+y+'" r="'+(i%4?.17:.31)+'" fill="#e7f5ff" opacity="'+(.28+(i%7)*.1)+'"/>';
  }
  for(let j=0;j<5;j++){
    const theta=2*PI*j/5-PI/2,ink=paths[j][2],sel=j===pick;
    const x=50+cos(theta)*37,y=50+sin(theta)*37;
    const end=50+sin(theta)*34;
    const bend=cos(theta+.8)*16+50,turn=sin(theta+.8)*16+50;
    spokes+='<path d="M50 50Q'+bend+' '+turn+' '+x+' '+end+'" stroke="'+ink+'" opacity="'+(sel?.94:.43)+'" stroke-width="'+(sel?.6:.28)+'" fill="none"/>';
    for(let k=0;k<5;k++){
      const a=k*.145+.2,b=(1-a),px=50*b*b+2*a*b*bend+x*a*a,py=50*b*b+2*a*b*turn+end*a*a;
      spokes+='<circle cx="'+px+'" cy="'+py+'" r="'+(k<deck[j]?1.26:.89)+'" stroke="'+ink+'" stroke-width=".32" fill="'+(k<deck[j]?ink:"#142549")+'"/>';
    }
    controls+=button("pick:"+j,'<img src="./art/'+paths[j][3]+'.webp" draggable="false" alt=""><b>'+paths[j][0]+' '+deck[j]+'</b>','class="astral-node" aria-pressed="'+sel+'" style="left:'+x+'%;top:'+y+'%;--node:'+ink+'"');
  }
  return '<div class="astral-sky"><svg viewBox="0 0 100 100" aria-hidden="true">'+dots+
    '<g stroke="#fae9ba" fill="none" stroke-width=".2" opacity=".5"><circle cx="50" cy="50" r="41"/><circle cx="50" cy="50" r="25"/><circle cx="50" cy="50" r="43" stroke-dasharray=".3 1.2"/><path d="M50 9 74.1 83.2 11 37.3 89 37.3 25.9 83.2Z"/></g>'+
    spokes+'</svg>'+controls+'<div class="astral-core"><strong>'+free+'</strong>可用命星</div></div>';
}
export function starPanel220(s,ui){
  const q=s.stars220??=starState220();
  const i=valid(ui.star220??q.active,4),d=q.decks[q.active],a=paths[i],r=d[i],free=free220(s);
  return `<section class="astral220" style="--pick:${a[2]}">
    <div class="astral-books">${q.decks.map((deck,k)=>button("set:"+k,Roman[k]+"　"+preferred(deck),'aria-pressed="'+(k===q.active)+'"')).join("")}</div>
    <div class="astral-columns">${ring(d,i,free)}
      <div class="astral-detail">
        <small>命星 ${budget(s.level,q.marks)-free} / ${budget(s.level,q.marks)}　·　方案 ${Roman[q.active]}</small>
        <h3>${a[0]}流　${a[1]}</h3>
        <div class="astral-steps"><span>${"✦ ".repeat(r)}</span>${"✧ ".repeat(5-r)}</div>
        <p>${a[4]}</p>
        <p class="astral-cap ${r===5?"lit":""}"><b>五星 · ${r===5?"已觉醒":"尚未觉醒"}</b><br>${a[5]}</p>
        <small>${a[6]}</small>
        <div class="astral-edit">${button("minus:"+i,"− 返还",r?"":"disabled")}${button("plus:"+i,"＋ 点亮",r===5||!free?"disabled":"")}${button("focus:"+i,"尽量点满",r===5||!free?"disabled":"")}</div>
        <div role="status">${ui.starMsg||"点击星座分配命星。五套方案独立保存，返还免费。"}</div>
      </div>
    </div>
    <footer><span>每 8 级一星（${min(6,floor(s.level/8))}/6）　·　星辉 ${q.marks}/30　精英 +1、首领 +3，每 6 星辉一星</span>${button("clear:"+i,"重置本页",d.some(Boolean)?"":"disabled")}</footer>
    <details><summary>战技速查 · 蓄力、空追、切武</summary>
       <p>按住 L 为六种武器蓄力，在 0.35、0.75、1.2 秒依次进阶。松手前按住方向键，向前突进、侧向绕步、后退回斩。闪避可取消。</p>
       <p>命中后 0.8 秒内切换兵器，下一击触发连携。Shift + J 挑飞，J 追击，空中切双刀多斩，切巨剑重砸。下坠前按 K 消耗 15 龙息续斩一次，配合方向键可换目标。</p>
       <p>精准闪避后 0.65 秒内按 J 使首击对锁定目标增伤 26%。破韧倒地后靠近按 Y 处决。挑战星龙时正面蓄力断角、侧后重击碎甲裂翼，每破坏一个部位，处决增伤 12%。</p>
    </details>
  </section>`;
}
