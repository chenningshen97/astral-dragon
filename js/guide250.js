import {names250,executions250} from "./ascend250.js";
const lessons=[
 "以 {U} 起手，普攻或前两式继续攒剑。至少 4 柄时用 {L} 命中，最多 12 柄飞剑会依次追向敌人。",
 "按 {U} → {J} → {I} → {J} 循环。50 接展开血月，连舞期间伤害再提高 10%。100 接后用 {L} 收刀，绽放红莲。",
 "{L} 或 {K} 命中开启 6 秒天雷，接 {O} 连刺。每累计 6 次落雷，再唤出一条贯穿敌阵的雷龙。",
 "以 {U} → {I} → {O} 织法，亮起时点按 {J}。九种符序分别引发星陨、雪崩或雷狱，三枚相同符文也能成咒。",
 "用 {I} 接住攻击或完美闪避，在 3 秒内用 {J} 或任一攻击技命中，发动三段追斩。受击会失去机会。",
 "长按 {L} 进入霸体，蓄力至第二档再松开，裂地两次。也可以一直按住，让满蓄力重斩自动落下。"
];
export function lotus250(s){
 const n=Math.min(100,s.academy244?.best?.[1]?.peak||0);
 return '<div class="lotus250'+(n===100?' earned':'')+'"><b>✦　红莲不落</b>　'+(n===100?"百接达成":"单场连舞　"+n+" / 100")+'</div>';
}
export function guide250(s,w,label){
 const text=lessons[w].replace(/\{([JUIOKL])\}/g,(_,k)=>'<kbd>'+label(s,"Key"+k)+'</kbd>');
 return '<section class="guide250"><header><b>⁕　'+names250[w]+'</b><span>'+label(s,"KeyY")+'　终结技　·　'+executions250[w]+'</span></header><p>'+text+'</p>'+(w===1?lotus250(s):"")+'</section>';
}
