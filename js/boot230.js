export async function boot(start){
 if(location.hash||location.pathname.endsWith("/battle.html"))return start();
 // An installed player should get updates even when they leave the title open.
 const sw=navigator.serviceWorker;
 if(sw?.controller){
  sw.addEventListener("controllerchange",()=>{
   if(document.querySelector("#dawn230[data-page=home]"))location.reload();
  });
  sw.getRegistration().then(r=>r?.update()).catch(()=>{});
 }
 try {const {title}=await import("./title230.js");title(start);}
 catch(e){console.error(e);document.getElementById("loading").textContent="无法载入标题，请联网刷新";}
}
