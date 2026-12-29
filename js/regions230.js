// Delay decoding the high-resolution chapters until a player crosses a gate.
// Failed requests remain retryable and two quick taps share the same work.
const home=["island221","hatchery221","villas221","pals221","care221","denGifts222","denRoom222","denAnnex222","denItems222","denCare222","hamlet230","pasture230"];
const winter=["foxvale222","icewell222","pass222","boreal222","chancel222","fir222","stories222","frost222","frostBack222"];
const groups={
 home,hamlet:home,den:home,snow:winter,frost:winter,hunt:["wyrm221","wyrmBack221"],
 wild:[...home,"icewell222","vale230","abyss230","tempest230","tomb230"]
};
const inflight=new WeakMap();
export function prepareRegion(assets,group){
 const list=groups[group];
 if(!list||list.every(id=>assets[id]))return null;
 if(!inflight.has(assets))inflight.set(assets,new Map());
 const pending=inflight.get(assets);
 return Promise.all(list.map(id=>{
   if(assets[id])return;
   if(!pending.has(id)){
    const img=new Image();
    img.src="./art/"+id+".webp";
    pending.set(id,img.decode().then(()=>{assets[id]=img;}).finally(()=>pending.delete(id)));
   }
   return pending.get(id);
 }));
}
