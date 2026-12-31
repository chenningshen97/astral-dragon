// Only choices and the record survive a visit. A departed player never owes a
// penalty for leaving a lantern, a fish or a round of archaeology unfinished.
export const fairNames=["樱灯夜市","风铃合奏","龙鳞锻造","镜湖夜钓","古井考古","绘星仪式"];
const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
export function fairState(old){
 return {locals:fairNames.map((_,i)=>{
  const v=old?.locals?.[i],choices=int(v?.choices,3);
  return {bond:int(v?.bond,100),choices,last:choices===2?1:choices===3?int(v?.last,1):0,best:int(v?.best,3)};
 })};
}
// Affection grows on return visits. Currency is for distinct endings only.
export function fairReward(d,i,choice,stars){
 if(!Number.isInteger(i)||i<0||i>=6||(choice!==0&&choice!==1)||!int(stars,3))return null;
 const a=d.fair.locals[i],first=!(a.choices&1<<choice);
 const tickets=first?12:0,gain=Math.min(100-a.bond,(first?18:2)+stars*(first?4:1));
 a.choices|=1<<choice;a.last=choice;a.bond+=gain;a.best=Math.max(a.best,stars);
 d.tickets=Math.min(99999,d.tickets+tickets);
 return {gain,tickets,first};
}
