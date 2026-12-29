// Save only per-slot preferences. F9 is a temporary shooting mode; saving
// without a visible HUD must never make a subsequent launch inaccessible.
export const hudScales=[85,100,110];
export const hudModes=["完整界面","精简界面","战时隐藏菜单","智能收起"];
export const hudScale=v=>hudScales.includes(v)?v:100;
export const hudMode=v=>Number.isInteger(v)&&v>=0&&v<hudModes.length?v:3;

export function hudOptions(a,cmd){
 return '<div class="hudOptions217"><div><strong>界面布局</strong>'+
  hudModes.map((name,i)=>cmd("hud:"+i,name,i===a.hud)).join("")+
  '</div><div><strong>界面缩放</strong>'+
  hudScales.map(v=>cmd("scale:"+v,v+"%",v===a.hudScale)).join("")+
  '<span><kbd>F9</kbd> 临时隐藏或恢复界面</span></div>'+
  (a.hud===3?'<small>闲逛时收起技能与兵器栏，靠近敌人、进入挑战或试剑时自动展开。战斗中收起生活菜单，快捷键仍然有效。</small>':"")+
  '</div>';
}

const transitions=new WeakMap();
export function fighting217(g,inCombat=false){
 // Keep skills visible through the short lull between attack strings.
 if(inCombat||g.arena||g.trial||g.evoTrial||g.run199||g.duel||g.nian||
  g.p.attack>0||g.p.charging||g.p.cast||g.p.follow||g.p.shield>0||
  g.p.dragonForm||g.inCombat()){
  transitions.set(g,g.time+.9);
  return true;
 }
 return g.time<(transitions.get(g)||0);
}

export function desktopHud(g,inCombat,body=document.body){
 const sky=g.s.sky,mode=String(sky.hud),scale=String(sky.hudScale);
 const attrs=body.dataset;
 if(attrs.cloudHud!==mode)attrs.cloudHud=mode;
 if(attrs.uiScale!==scale)attrs.uiScale=scale;
 const state=sky.hud>=2&&fighting217(g,inCombat)?"battle":"field";
 if(attrs.uiMode!==state)attrs.uiMode=state;
}
