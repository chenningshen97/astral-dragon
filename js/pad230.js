// One poll from the active screen's frame. Release all simulated keys on
// disconnect and on a lost window, including triggers held across menus.
const codes=["KeyF","Space","KeyJ","KeyK","KeyU","KeyO","KeyI","KeyL","KeyM","Escape","ShiftLeft","KeyY","KeyW","KeyS","KeyA","KeyD"];
export function padState(p) {
 if(!p)return 0;
 let mask=0;
 for(let i=0;i<16;i++)if(p.buttons[i]?.pressed)mask|=1<<i;
 const x=p.axes[0],y=p.axes[1];
 if(x<-.36)mask|=1<<14;
 if(x>.36)mask|=1<<15;
 if(y<-.36)mask|=1<<12;
 if(y>.36)mask|=1<<13;
 return mask;
}
export function focusStep(root,step){
 const list=Array.from(root.querySelectorAll("button:enabled,select,input:not([type=hidden])")).filter(e=>e.getClientRects().length);
 const i=list.indexOf(document.activeElement);
 if(list.length)list[i<0?0:(i+list.length+step)%list.length].focus();
}
export function makePad(){
 let last=0,blocked=false,owner=null;
 const held=Array(16).fill(null);
 function release(i){
  if(held[i])window.dispatchEvent(new KeyboardEvent("keyup",{code:held[i]}));
  held[i]=null;
 }
 function clear(){for(let i=0;i<16;i++)release(i);blocked=true;last=0;}
 window.addEventListener("blur",clear);
 function poll(root,back,mode){
  if(document.hidden||!navigator.getGamepads)return;
  let pads;
  try{pads=navigator.getGamepads();}catch{return;}
  let p;
  for(let i=0;i<pads.length;i++)if(pads[i]?.mapping==="standard"){p=pads[i];break;}
  const mask=padState(p);
  if(owner!==root){if(last)clear();owner=root;}
  if(!mask)blocked=false;
  if(blocked||mask===last)return;
  const change=mask^last;
  last=mask;
  for(let i=0;i<16;i++)if(change&(1<<i)){
   if(!(mask&(1<<i))){release(i);continue;}
   if(root){
    if(i>=12)focusStep(root,i===12||i===14?-1:1);
    else if(i===0){
     if(!root.contains(document.activeElement))focusStep(root,1);
     if(root.contains(document.activeElement))document.activeElement.click();
    }else if(i===1||i===9)back();
   }else{
    const code=mode==="intro"&&i===1?"Escape":mode==="road"&&i===8?"KeyM":codes[i];
    held[i]=code;
    window.dispatchEvent(new KeyboardEvent("keydown",{code,bubbles:true,cancelable:true}));
   }
  }
 }
 poll.stop=()=>{clear();window.removeEventListener("blur",clear);};
 return poll;
}
