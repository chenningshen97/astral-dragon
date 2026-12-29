import {collect,badges,sections,hasBadge} from "./journey230.js";
import {duration} from "./slots230.js";
export function journal230(s,tab){
 collect(s);
 if(!Number.isInteger(tab)||tab<0||tab>=sections.length)tab=0;
 const j=s.journey230;
 const n=badges.filter((_,i)=>hasBadge(j,i)).length;
 return '<section class="journal230"><h3>旅行成就　'+n+' / '+badges.length+'</h3><progress max="50" value="'+n+'"></progress>'+
 '<p>冒险时长　'+duration(j.seconds)+'　 ·　击败 '+s.kills+'　 ·　幼崽 '+s.nursery221.pack.length+'　 ·　牧场交易 '+s.hamlet230.sales+'</p>'+
 '<nav>'+sections.map((name,i)=>'<button class="btn '+(i===tab?'primary':'')+'" data-action="journal:'+i+'">'+name+'</button>').join("")+'</nav><div>'+
 badges.slice(tab*10,tab*10+10).map(({name,goal},i)=>'<article class="'+(hasBadge(j,i+10*tab)?'lit':'')+'"><b>'+name+'</b><small>'+goal+'</small></article>').join("")+
 '</div><p>地面按 Shift + P 打开　·　装备页查看六兵精通　·　群岛按 U 探访秘境　·　浮空家园按 P 进入牧场</p></section>';
}
