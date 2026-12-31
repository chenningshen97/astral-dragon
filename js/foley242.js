// Six weapons, one small offline bank. Every stroke is made from moving air,
// short excited modes, texture grains and a damped pressure pulse. All DSP runs
// once in a worker. A complete layered impact still occupies just one voice.
export const RATE242 = 24000;
export const VARIANTS242 = 4;
export const SPECS242 = [
  // crest (s), sweep start/end (Hz), air length, body Hz, steel/glass modes
  [.043, 2250, 324, .19, 141, [1153, 1731, 2505, 3864, 5840]], // 星剑
  [.019, 4320, 737, .11, 183, [ 781, 1937, 3218, 4900, 6070]], // 双刀
  [.032,  283,1837, .17, 127, [ 297,  754, 1396, 2359, 4430]], // 长枪
  [.076,  437,2841, .31, 106, [ 673, 1114, 1950, 3099, 4221]], // 法杖
  [.034, 5100, 823, .19, 160, [ 839, 1437, 2614, 4332, 6599]], // 太刀
  [.092,  744, 107, .34,  83, [ 182,  443,  746, 1387, 2963]], // 巨剑
  [.072, 1270, 184, .28, 103, [ 222,  384,  658, 1658, 2753]], // 炎
  [.074,  550,3700, .28, 173, [1424, 2290, 3412, 4994, 6023]], // 冰
  [.068, 3380, 407, .23, 111, [ 281,  899, 1753, 2983, 5771]], // 雷
  [.135,  164,2828, .39,  88, [ 330,  893, 1392, 2338, 3700]], // 元素崩坏
];
export const STEM242 = ["air", "hit", "heavy"];
const EXTRA242 = ["link", "sheath", "guard", "crest", "spark", "tension",
  "wisp","blood","plunge","bolt","petals","rift","rune","counter","silk","cross","fall"];
const DURATION = [.29,.23,.35,.52,.42,.57,.47,.48,.49,.66];
const EXTRA_LENGTH = [.28,.24,.4,.38,.19,.33,
  .241,.391,.716,.249,.543,.622,.39,.312,.066,.095,.174];

function noiseSource(seed) {
  return () => {
    seed ^= seed<<13;
    seed ^= seed>>>17;
    seed ^= seed<<5;
    return (seed>>>0)/4294967296;
  };
}

// Scatter the strike into a small room. Short non-harmonic delay lines
// and a damped, energy-preserving feedback matrix keep even the long steel
// releases clear. The reflections are baked once and cost no extra voices.
function room(data, wet, gain) {
  const reflections=new Float32Array(data.length);
  const a=547,b=743,c=977,d=1051;
  const recurrence=.43+wet;
  let r1=0,r2=0,r3=0,r4=0;
  const A=new Float32Array(a), B=new Float32Array(b);
  const C=new Float32Array(c), D=new Float32Array(d);
  for(let i=0;i<data.length;i++){
    const u=A[i%a],v=B[i%b],w=C[i%c],z=D[i%d];
    const mean=(u+v+w+z)*.5;
    r1+=.63*(u-mean-r1);r2+=.63*(v-mean-r2);
    r3+=.63*(w-mean-r3);r4+=.63*(z-mean-r4);
    const dry=data[i];
    A[i%a]=dry+r2*recurrence; B[i%b]=dry+r3*recurrence;
    C[i%c]=dry+r4*recurrence; D[i%d]=-dry+r1*recurrence;
    reflections[i]=(u-v+w+z)*.5;
  }
  // Three allpass diffusors soften discrete reflections.
  for(const n of [83,137,229]){
    const cell=new Float32Array(n);
    for(let i=0;i<reflections.length;i++){
      const y=cell[i%n]-.64*reflections[i];
      cell[i%n]=reflections[i]+.64*y;reflections[i]=y;
    }
  }
  let damp = 0, dc = 0, peak = 0, window = 0;
  const length = 720;
  for(let i=0; i<data.length; i++) {
    damp+=.69*(reflections[i]-damp);
    data[i]+=wet*damp;
    dc += .006*(data[i]-dc);
    data[i] = (data[i]-dc)*Math.min(1,i/9,(data.length-1-i)/504);
    window += data[i]*data[i];
    if(i>=length)window -= data[i-length]*data[i-length];
    peak=Math.max(peak,window);
  }
  // Match the loudest 30ms rather than the full clip. A longer room
  // reflection should not make the initial attack any louder.
  const scale=gain/Math.sqrt(1e-8+peak/length);
  for(let i=0;i<data.length;i++) data[i]=.89*Math.tanh(data[i]*scale);
}

export function render242(stem, palette, variant) {
  const extra = EXTRA242.indexOf(stem);
  const air = stem==="air", heavy = stem==="heavy";
  const [crest,from,to,length,body,modes] = SPECS242[palette];
  const rnd = noiseSource((palette+1)*10953 + (variant+1)*1459 + stem.charCodeAt(0)*17 + stem.length*211);
  const rate = RATE242, tau = 2*Math.PI/rate;
  const seconds = extra>=0 ? EXTRA_LENGTH[extra] :
    (air?length+.147:DURATION[palette]+(heavy?.235:.094));
  const data = new Float32Array(Math.ceil(seconds*rate));
  const detune = .958 + rnd()*.084;

  // Swept resonator excited by a rough stream. Recalculate filter coefficients
  // per 16-sample block; constant energy across the passband.
  function wind(at, span, lo, hi, q, volume, tip=.025) {
    const first=Math.round(at*rate),n=Math.round(rate*span);
    const end=Math.min(first+n,data.length), mix=Math.min(.84,tip/span);
    let y1=0, y2=0, v=0, a=0, b=0, amp=0, source=0;
    for(let i=first; i<end; i++) {
      const j=i-first, t=j/n;
      if((j&15)===0){
        const omega=Math.min(2.38, tau*lo*detune*Math.pow(hi/lo,t));
        const damp=Math.sin(omega)/(2*q);
        a=2*Math.cos(omega)/(1+damp);
        b=(1-damp)/(1+damp);
        amp=Math.sqrt(damp)/(1+damp);
      }
      const x=2*rnd()-1, y=amp*(x-source)+a*y1-b*y2;
      source=v;v=x;y2=y1;y1=y;
      const env=t<mix?t/mix:(1-t)/(1-mix);
      data[i]+=y*volume*env*env;
    }
  }
  // One-shot impact response of an inharmonic surface. Far modes fade
  // faster than the body. Slightly loose fittings give a second short rattle.
  function ring(at, hz, decay, strength, ratio=1) {
    const first=Math.round(at*rate);
    const n=Math.min(data.length-first,Math.ceil(5*decay*rate));
    const w=tau*hz*ratio*detune*(.988+.024*rnd());
    const r=Math.exp(-1/(decay*rate));
    const a=2*r*Math.cos(w),b=r*r;
    let y1=0,y2=-Math.sin(w)*strength;
    for(let j=0;j<n;j++){
      const y=a*y1-b*y2;y2=y1;y1=y;
      data[first+j]+=y*Math.min(1,j/11);
    }
  }
  function metal(at, volume, tail, ratio=1) {
    for(let i=0;i<modes.length;i++){
      const t=at+rnd()*.0016;
      ring(t,modes[i],tail*(.72+.4*rnd())/(1+.29*i),volume/(1+.28*i),ratio);
      if(i===1||i===2) ring(t+.002,modes[i],tail*.43,volume*.49,ratio*1.026);
    }
  }
  function grain(at, span, count, lo, range, gain, metallic=false) {
    for(let i=0;i<count;i++){
      const r=rnd(), t=at+span*r*r, hz=lo+rnd()*range, v=gain*(1-r)*(.53+.69*rnd());
      wind(t,.006+rnd()*.024,hz*1.34,hz*.54,1.4,v,.00055);
      if(metallic)ring(t,hz,.007+rnd()*.022,v*.55);
    }
  }
  function pulse(at, hz, span, volume) {
    const first=Math.round(at*rate), n=Math.min(data.length-first,Math.ceil(rate*span));
    let phase=0, speed=hz*tau*1.45, amp=volume;
    const decay=Math.exp(-5/n), fall=Math.exp(-8/n);
    for(let j=0;j<n;j++) {
      phase+=speed+hz*tau*.57;
      data[first+j]+=amp*Math.sin(phase)*Math.min(1,j/36);
      speed*=fall;amp*=decay;
    }
  }

  // A short brush against the first edge. Cross and fall each include
  // both knives in one dry voice, leaving space for the actual hit.
  if(stem==="silk"||stem==="cross"||stem==="fall"){
    const end=stem==="fall", paired=stem!=="silk";
    wind(0,.054,2480,521,1.26,.59,.002);
    grain(.002,.018,4,928,1640,.34);
    pulse(.002,(end?117:paired?169:236)*detune,end?.145:.062,paired?.38:.21);
    if(paired){
      wind(.015,end?.121:.064,1920,232,1.44,.68,.004);
      grain(.018,.039,6,540,1230,.34);
    }
    if(end){
      wind(.009,.141,523,109,1.62,.48,.009);
      pulse(.019,91*detune,.154,.35);
    }
    room(data,end?.158:.061,end?.213:.171);
    return data;
  }
  // These gestures occupy a single voice, even during the eight thrusts
  // of 百鸟朝凤. Their moving noise bands, contacts and room are all baked.
  if(extra>=6){
    switch(stem){
      case "wisp": // inward rush, passage through the blade, glass scattering
        wind(0,.077,524,4312,1.9,.6,.044);
        wind(.034,.103,5310,779,1.1,.63,.011);
        metal(.047,.13,.044,1.19); grain(.051,.122,17,2800,3400,.51,true);
        break;
      case "blood": // left/right cuts at different depths
        wind(0,.128,5980,390,1.3,.92,.026);
        grain(.029,.046,11,3180,3700,.64);metal(.031,.13,.052,.92);
        wind(.065,.176,3820,140,1.16,.76,.022);
        wind(.076,.21,835,121,1.22,.67,.029);
        pulse(.096,137,.207,.52);
        break;
      case "plunge": // return stroke, pressure front, rolling distant thunder
        for(const at of [0,.013,.047]){
          wind(at,.069,6190,621,.77,.97,.001);
          grain(at,.063,9,1850,4550,.76);
        }
        metal(.009,.136,.069,.83);
        pulse(.012,95,.274,.85);
        wind(.011,.43,641,83,.84,1.11,.044);
        wind(.077,.47,220,67,.95,1.18,.054);
        for(let i=0;i<8;i++){
          const t=.107+i*.047+rnd()*.024;
          wind(t,.112+rnd()*.085,195+rnd()*239,79,.79,.72-.065*i,.018);
          grain(t,.056,6,185,1120,.34-i*.037);
        }
        break;
      case "bolt": // short branch discharge; no repeated sub-bass in a flurry
        for(let i=0;i<3;i++){
          const t=i*(.014+rnd()*.019);
          wind(t,.045,6680-i*871,823,.67,.97-i*.12,.0009);
          grain(t,.027,7,2200,3920,.69);
        }
        wind(.013,.162,870,213,1.37,.8,.005);
        pulse(.007,193,.081,.36);
        break;
      case "petals": // latch, brief pocket of air, then the delayed cut
        metal(0,.22,.032);ring(.008,762,.041,.22);
        wind(.035,.115,348,4803,2.1,.46,.084);
        wind(.128,.193,5590,413,.84,.82,.009);
        grain(.134,.234,31,1850,4955,.83,true);
        pulse(.141,125,.229,.47);
        metal(.137,.176,.126,.76);
        break;
      case "rift": // stone splitting, second fracture, a tail of falling shards
        wind(0,.115,2190,140,.8,1.34,.002);
        pulse(.005,86,.312,1.03);
        wind(.017,.423,452,62,1.11,1.13,.022);
        grain(.022,.265,47,366,2469,.86);
        wind(.105,.105,2550,387,.8,.92,.003);
        pulse(.108,119,.281,.88);
        grain(.148,.416,50,232,1330,1.18,true);
        break;
      case "rune":
        wind(0,.195,276,2090,1.64,.61,.08);
        wind(.014,.217,3950,387,2.13,.45,.063);
        metal(.076,.17,.077,1.25);grain(.069,.218,26,2600,4190,.75,true);
        break;
      case "counter": // a taut edge and a shorter, dissonant return collision
        metal(0,.27,.072,1.09);metal(.006,.17,.042,.82);
        wind(0,.079,4910,467,1.1,.91,.001);grain(.009,.17,13,1736,4150,.56,true);
        pulse(.006,178,.082,.53);
        break;
    }
    room(data,stem==="bolt"?.13:.286,stem==="rift"||stem==="plunge"?.245:.20);
    return data;
  }

  if (extra>=0) {
    if(stem==="sheath"){
      // Two contacts, tsuba against collar and keeper against the guard.
      wind(0,.043,4800,1050,1.1,.74,.0008);
      metal(0,.22,.035); ring(.016,604,.014,.37);
      wind(.016,.038,2350,730,.65,.92,.0007);
      metal(.017,.095,.07,.74);pulse(.016,240,.068,.27);
    }else if(stem==="link" || stem==="crest"){
      const link=stem==="link";
      wind(0,.055,3712,874,1.2,.65,.002);
      metal(0,.16,link?.058:.084,link?1.14:.91);
      grain(.004,.103,13,2300,3200,.51,true);
      wind(.007,.14,4730,1156,.89,.18);
    }else if(stem==="guard"){
      wind(0,.096,3723,351,1,.76,.001);
      metal(0,.27,.063);metal(.021,.14,.043,.67);
      pulse(.002,147,.15,.41);grain(.005,.094,8,1567,3400,.6,true);
    }else if(stem==="spark"){
      wind(0,.074,5240,1660,.92,.67,.001);
      grain(0,.13,13,1650,4900,.65,true);
    }else{
      wind(0,.25,130,1190,1.4,.67,.079);
      wind(.045,.16,2130,490,1,.32,.052);
      metal(.069,.08,.061);grain(.014,.23,16,316,1420,.46);
    }
    room(data,.22,.18);
    return data;
  }

  if(air){
    // Only air and edge friction during anticipation, no contact transient.
    wind(0,length,from,to,.94,.62,crest);
    wind(crest*.32,length*.86,5100,1400,.81,palette===5?.135:.23,crest*.57);
    grain(.012,length*.62,24,2650,3300,.133);
    wind(.002,.73*length,body*3.1,body*1.06,.84,palette===5?.94:.34,crest*.78);
    if(palette===0 || palette===7){
      wind(.005,length,1370,4910,2,.25,crest*1.16);
      grain(crest,.117,16,2870,3100,.22,true);
      metal(crest,.052,.061,1.16);
    }else if(palette===1){
      wind(.048,.087,3270,499,.85,.79,.016);
      wind(.045,.075,5030,1070,1.7,.36,.013);
    }else if(palette===2){
      wind(.016,.098,5180,430,1.41,.53,.016);
      wind(.046,.1,523,122,3.1,.25,.015);
    }else if(palette===3 || palette===9){
      wind(.009,length,3190,648,1.66,.5,crest*.75);
      grain(crest*.42,length*.7,24,1700,2430,.22,true);
    }else if(palette===4){
      wind(.011,.127,1980,4090,3.5,.49,.032);
      metal(.024,.109,.069);
      grain(.011,.096,31,2450,3700,.23);
    }else if(palette===5){
      wind(.012,.27,1820,230,.88,.32,.066);
      wind(.041,.21,193,84,1.61,.65,.054);
    }else if(palette===6){
      grain(.01,.225,38,689,3719,.55);
    }else{
      grain(.018,.162,19,1822,5510,.62);
      wind(.057,.108,348,251,1.27,.49,.006);
    }
    room(data,.234,.16);
    return data;
  }

  // Initial crack and short body hit. Each material then gets a different
  // signature and release. Heavies carry a second, slower pressure wave.
  const mass=[.65,.52,.86,.61,.58,1,.93,.54,.9,.72][palette];
  wind(0,.026,3940,628,.78,.69,.001);
  wind(.004,.091,768,176,.81,mass*.72,.002);
  pulse(.006,body,heavy?.205:.144,.55*mass);
  if(heavy){
    pulse(.024,Math.max(63,body*.59),.29,.71*mass);
    wind(.009,.27,734,91,1.32,.53*mass,.014);
    grain(.007,.22,19,1031,3000,.49);
  }
  if(palette===0||palette===7){
    metal(.001,.243,.097);
    wind(.001,.16,6200,1510,1.72,.48,.014);
    grain(.004,heavy?.33:.187,palette===7?49:26,1530,5030,palette===7?1.1:.65,true);
    if(heavy||palette===7)grain(.063,.227,18,2630,3900,.61,true);
    if(palette===7)metal(.047,.11,.066,.76);
  }else if(palette===1){
    wind(.001,.082,4830,1440,.81,.93,.005);
    wind(.043,.074,5577,812,.81,.83,.002);
    grain(.011,.045,22,2982,4800,.41);
    wind(.005,.12,2540,6327,1.8,.47,.004);
    metal(.003,.167,.028);pulse(.043,203,.085,.24);
  }else if(palette===2){
    wind(.001,.091,1770,4750,1.23,.67,.003);
    metal(0,.22,.071);metal(.019,.12,.067,.87);
    wind(.021,.21,3020,750,.68,.38,.001);
    wind(.013,.187,1112,113,2,.55,.015);
    grain(.004,.085,15,355,2100,.49);
  }else if(palette===3 || palette===9){
    wind(.004,.337,1205,93,2,.53,.032);metal(.004,.17,.137);
    wind(.008,.193,662,3710,1.13,.47,.021);
    grain(.012,.317,41,1740,3674,.68,true);
    if(palette===9){
      pulse(.065,71,.335,.7);
      wind(.061,.31,4672,117,.65,.82,.011);
      grain(.067,.332,34,249,3525,.81);
    }
  }else if(palette===4){
    wind(0,.13,6395,1454,1.81,.83,.003);
    wind(.01,.132,1513,4790,3.1,.37,.025);
    metal(.002,.31,.139);
    grain(.028,.163,15,2481,3330,.49,true);
  }else if(palette===5){
    pulse(.004,71,.31,.98);metal(.005,.176,.07);
    wind(.005,.235,378,87,.97,.98,.008);
    grain(.015,.392,53,138,2475,1.18);
    grain(.087,.286,29,1420,2310,.83);
    if(heavy){
      grain(.163,.336,38,220,1430,.69,true);
      wind(.069,.432,351,76,1.1,.42,.029);
    }
    metal(.054,.132,.082,.77);
    grain(.043,.253,18,302,730,.83,true);
  }else if(palette===6){
    wind(.005,.337,1870,86,.87,.94,.012);
    wind(.046,.25,2920,180,.69,.48,.043);
    grain(0,.348,71,534,3890,.86);
    pulse(.043,95,.26,.57);
  }else{
    for(const t of [0,.019,.056,.117]){
      wind(t,.05,5980,932,.82,.96,.0009);
      grain(t,.061,11,1969,3980,.89);
    }
    wind(.04,.284,396,119,1.07,.75,.016);pulse(.046,83,.333,.82);
    grain(.057,.17,49,3589,3400,.73);
    wind(.078,.28,1320,290,1.25,.47,.008);
  }
  room(data,heavy?.405:.318,heavy?.302:.255);
  return data;
}

export const KEYS242 = SPECS242.flatMap((_,i)=>STEM242.map(stem=>stem+i)).concat(EXTRA242);
const detailPalettes=[0,4,2,0,4,5, 0,1,2,8,4,5,9,4, 1,1,1];
function palette242(key){
  const index=EXTRA242.indexOf(key);
  return index<0 ? Number(key.slice(-1)) : detailPalettes[index];
}
export function bake242(key,variant){
  const palette=palette242(key);
  return render242(EXTRA242.includes(key)?key:key.slice(0,-1),palette,variant);
}

// Transfer batches by variant so the first pass is available on slow PCs.
// Each AudioBuffer is shared by all attacks and removed with its AudioContext.
export function warm242(ctx,bank) {
  if(!ctx?.createBuffer)return;
  function keep(key,v,pcm) {
    const b=ctx.createBuffer(1,pcm.length,RATE242);
    b.copyToChannel(pcm,0);
    (bank[key]??=[])[v]=b;
  }
  function idle(){
    const later=globalThis.requestIdleCallback || (f=>setTimeout(f,8));
    let cursor=0;
    function chunk(){
      const key=KEYS242[cursor%KEYS242.length],v=Math.floor(cursor/KEYS242.length);
      if(!bank[key]?.[v])keep(key,v,bake242(key,v));
      if(++cursor<KEYS242.length*VARIANTS242)later(chunk);
    }
    later(chunk);
  }
  if(typeof Worker!=="function"){idle();return;}
  try{
    const worker=new Worker(new URL("./foley242.js",import.meta.url),{type:"module"});
    worker.onmessage=({data})=>{
      if(!data){worker.terminate();return;}
      for(const {key,v,pcm} of data)keep(key,v,pcm);
    };
    worker.onerror=e=>{e.preventDefault();worker.terminate();idle();};
  }catch{idle();}
}

if(typeof DedicatedWorkerGlobalScope!=="undefined" && self instanceof DedicatedWorkerGlobalScope &&
    self.location.pathname.endsWith("/foley242.js")){
  for(let v=0;v<VARIANTS242;v++){
    for(let i=0;i<KEYS242.length;i+=6){
      const packet=KEYS242.slice(i,i+6).map(key=>({key,v,pcm:bake242(key,v)}));
      self.postMessage(packet,packet.map(p=>p.pcm.buffer));
    }
  }
  self.postMessage(null);
}

// The same semantic events serve field, practice and constellation hunts.
// Keep the weapon on the hit, not the weapon currently equipped — delayed
// spell damage can arrive after a weapon change.
const sources = new Set(["sword","charge","spell","nova","pierce","parry",
  "aircut","execute","return","plunge","swordwave"]);
const contour = [.975,1.035,1.072,1.094,.894];
const castPitch = [
  1.14,1.04,.94,.79, 1.12,.93,.84,1.01,
  1.16,.93,1.08,.78, .97,1.09,1.04,.88,
  1.11,1.14,1.03,.85, .98,.81,1.22,.75
];
const voice=(key,gain,tag,gap=.04,pitch=1)=>({key,gain,tag,gap,pitch});
const idToColor=(w,slot)=>w===3 && slot>=0 && slot<4 ? 6+slot:w;
const weapon=w=>Number.isInteger(w)&&w>=0&&w<6?w:0;
const beatIndex=k=>Number.isInteger(k)&&k>=0&&k<=4?k:0;

function airCue(w,pitch,gain,side,delay=0) {
  const cue=voice("air"+w,gain,"bladeAir",.027,pitch);
  const arc=w===2?.046:w===5?.22:.14;
  cue.pan=-side*arc;cue.endPan=side*arc;cue.delay=delay;
  return cue;
}
function surface(o,m){
  if(m?.blocked||o?.post242==="armor")return "hit_armor";
  if(o?.frozen>0||m?.crestBreak||o?.matter2==="ice"||o?.type===7)return "fx_ice";
  if(o?.matter2==="iron"||o?.type===5||o?.type===2)return "hit_armor";
  if(o?.matter2==="ward"||o?.coreShield)return "fx_void";
  if(o?.matter2==="scale"||o?.type===3||o?.type===8)return "hit_scale";
  if(o?.type===0)return "hit_slime";
  return "hit_normal";
}
function contact(w,slot,beat,crit,finish,o,meta,pan) {
  const color=idToColor(w,slot), blocked=meta?.blocked;
  const burst=w===4 && slot===3 && finish && !blocked;
  const heavy=!blocked&&(finish || crit || meta?.counter || meta?.chargeTier>=2);
  const minor=slot>=0 && !meta?.accent241 && !heavy && !blocked;
  const flurry=minor && (w===0||w===1||w===2||w===4);
  const gain=blocked?.54:finish?.91:crit?.77:flurry?.32:minor?.49:.68;
  const cue=voice(blocked?"guard":(heavy?"heavy":"hit")+color,gain,"bladeHit",.032,contour[beat]);
  cue.pan=pan;
  cue.surface=surface(o,meta);
  cue.minor=minor;
  cue.flurry=flurry;
  if(flurry)cue.air="air"+w;
  cue.heavy=heavy;
  cue.finish=finish;
  cue.detail=burst?"sheath":crit&&!blocked?"spark":null;
  if(burst)cue.delay=.045;
  return cue;
}

// Elemental gestures in the order shown in the weapon book. The primary
// body and later detail are distinct, so swapping the order sounds different
// even when the recipe uses the same three elements. Layer two yields under
// voice pressure; the initial contact is always the primary event.
const magic244=[
  ["heavy6","rift",.083,.93], ["heavy7","rune",.045,1.09],
  ["heavy8","plunge",.074,1.07], ["heavy9","bolt",.024,.88],
  ["rune","hit7",.086,1.13], ["hit8","heavy7",.099,.83],
  ["hit6","heavy8",.053,1.16], ["hit7","hit6",.089,.91],
  ["bolt","rune",.048,.89]
];
function extreme244(kind,n){
  const i=n|0;
  switch(kind){
    case "sword":{
      const cue=voice("wisp",.55,"sword244",.079,.90+.041*Math.min(6,Math.max(0,i)));
      cue.pan=i%2?-.31:.31;cue.endPan=-cue.pan;return cue;
    }
    case "galaxy":return voice("rune",.79,"finish244",.28,.81);
    case "blood":return voice("blood",.55,"blood244",.16,i>=30?.87:1.12);
    case "moon":return voice("blood",.86,"finish244",.28,.75);
    case "plunge":return voice("plunge",.81,"storm244",.23,.95);
    case "thunder":return i===1?voice("plunge",.81,"storm244",.23,.95):
      voice("bolt",.56,"bolt244",.054,1);
    case "air":return voice("wisp",.45,"lift244",.115,.74);
    case "magic":
    case "overload":{
      const plan=magic244[i];
      if(!plan)return null;
      const hot=kind==="overload";
      const q=voice(plan[0],hot?.79:.67,hot?"over244":"spell244",.153,plan[3]);
      q.layer=plan[1];q.offset=plan[2];q.mix=hot?.5:.37;
      return q;
    }
    case "parry":return voice("counter",i===3?.75:.59,"counter244",.074,i===3?1.18:i===2?1.05:.88);
    case "sakura":return voice("petals",.81,"finish244",.27,.97);
    case "guard":return voice("counter",.73,"counter244",.128,.69);
    case "quake":return voice(i>=4?"rift":"tension",i>=4?.73:.43,"quake244",.137,1.15-.07*i);
    case "rift":return voice("rift",.93,"finish244",.34,.75);
    default:return null;
  }
}

// Advance cues reuse the worker bank. A short moving tell, a body landing
// on the damage frame, then a quiet reflection in the other ear. The last
// two stems are expendable under the existing mixer voice budget.
// onset, body, tail, body delay, pitch, stereo start, tail delay
const signature250=[
 ["wisp","heavy0","link",.276,1.08,-.26,.51],
 ["cross","blood","silk",.113,.94,.31,.275],
 ["bolt","plunge","hit8",.17,1.07,-.15,.283],
 ["air7","heavy7","rune",.18,.89,.21,.386],
 ["sheath","petals","hit4",.08,1.04,.23,.248],
 ["tension","heavy5","rift",.095,.85,-.075,.263]
];
const storm250=["air8","heavy8","bolt",.18,1.08,-.28,.364];
const fire250=["air6","heavy6","rift",.18,.92,.13,.368];
const coda250=["blood","cross","fall",.221,.89,-.31,.659];
const finish250=[
 ["air0","heavy0","wisp"],["silk","fall","blood"],
 ["air2","plunge","bolt"],["rune","heavy9","spark"],
 ["counter","heavy4","sheath"],["air5","rift","hit5"]
];
function ascensionCue250(type,w,n){
 if(!Number.isInteger(w)||w<0||w>=6)return null;
 const sky=type==="sky250",finish=sky||type==="execute250";
 const plan=finish?finish250[w]:w===1&&n>=100?coda250:
  w===3&&n===1?storm250:w===3&&n===2?fire250:signature250[w];
 const pitch=finish?signature250[w][4]*(sky?.918:1.038):plan[4];
 // Executions arrive on confirmed contact, so play their body first.
 const q=voice(plan[finish?1:0],finish?.71:.55,type,finish?.36:.226,pitch);
 q.heavy=true;q.finish=finish;
 q.pan=finish?(sky?-.083:.27):plan[5];q.endPan=-.58*q.pan;
 q.layer=plan[finish?0:1];q.mix=finish?.452:.491;
 q.offset=sky?.127:finish?.079:w===0?.295:plan[3];
 q.tail=plan[2];q.tailOffset=sky?.302:finish?.212:w===0?.295+.047*(Math.min(12,Math.max(4,n||0))-1):plan[6];
 q.tailGain=finish?.29:.233;
 return q;
}

export function planFoley242(type,o,d,crit,pan=0) {
  if(type==="ascend250"||type==="execute250"||type==="sky250")return ascensionCue250(type,o,d);
  if(type==="extreme244")return extreme244(o,d);
  if(type==="hit"){
    const m=o?.hitMeta;
    if(!m||!sources.has(o?.source||m.source))return null;
    const finish=!!(m.finisher||m.edgeCue===3||m.crestBreak||m.chargeTier===3||
      o.source==="plunge"||o.source==="execute"||o.source==="nova"||
      (o.hp<=0&&!o.tutor&&o.type!==9));
    return contact(weapon(m.form),m.slot241??-1,beatIndex(m.beat),crit,finish,o,m,pan);
  }
  if(type==="swing242"||type==="strike242"){
    const beat=(beatIndex(d)+4)%5;
    return type==="swing242"?airCue(weapon(o),contour[beat],.56,(beat&1)?-1:1)
      :contact(weapon(o),-1,beat,crit,beat===4,null,null,0);
  }
  if(type==="windup" || type==="formCut" || type==="formBeat" ||
      type==="cut" || type==="followCut" || type==="reverse" || type==="chargeRelease"){
    if(o?.dragonForm||o?.dragonStrikePending)return null;
    const w=weapon(type==="formBeat"?d:o?.ars?.weapon),beat=beatIndex(o?.combo);
    const side=(o?.face<0?-1:1)*((beat&1)?-1:1);
    const wind=type==="windup";
    const k=type==="chargeRelease"||type==="formBeat"?.91:contour[beat];
    const gain=wind?.52:beat===4?.56:.43;
    // Main attacks broadcast both windup and contact. The air should
    // crest just before contact; never layer the same gust twice.
    const q=airCue(w,k,gain,side);
    q.residual=(type==="cut"||type==="formCut")&&o?.attack>0;
    return q;
  }
  if(type==="flowCast"){
    const id=o|0;
    if(id<0||id>23)return null;
    if(id===6||id===17||id===21||id===23)
      return voice(id===17?"sheath":id===6?"crest":"tension",.42,"bladeCast",.04,castPitch[id]);
    const w=id>>2,slot=id&3;
    const q=airCue(idToColor(w,slot),castPitch[id],slot===3?.69:.59,(slot&1)?-1:1);
    q.tag="bladeCast";
    return q;
  }
  if(type==="flowHit"||type==="flowHeavy"){
    // The hunt uses these callbacks directly. On the ground the ordinary
    // hit event fires first, so bladeHit's common cooldown consumes the echo.
    return contact(weapon(o>>2),o&3,1,false,type==="flowHeavy",null,null,0);
  }
  if(type==="release242")return airCue(5,.89,.75,1);
  if(type==="tier242")return voice("tension",o===3?.56:.44,"chargeRise",.11,o===3?1.18:1);
  if(type==="flowParry")return voice("guard",.79,"bladeParry",.085,o===17?1.17:.84);
  if(type==="step243"){
    const cue=voice("silk",.145,"weaveGate",.095,o<0?1.12:.96);
    cue.minor=true;
    return cue;
  }
  if(type==="beat243"){
    const n=Math.max(1,o|0),heat=Math.min(1,n/50),pair=n%4===0;
    // The four blood milestones already have their own bright flourish.
    const crest=n===10||n===20||n===30||n===50;
    const side=n&1?-1:1;
    const cue=voice(pair?"cross":"silk",(.327+.125*heat+(pair?.069:0))*(crest?.64:1),
      "weaveHit",.063,(pair?.95:1.035)+side*.039-.11*heat);
    cue.pan=side*.156;
    cue.endPan=pair?-.127*side:.032*side;
    return cue;
  }
  if(type==="coda243"){
    const heat=Math.min(1,Math.max(0,o|0)/50);
    return voice("fall",.614+.116*heat,"weaveEnd",.22,.945-.094*heat);
  }
  if(type==="link242")return voice("link",.45,"bladeLink",.125,1.06);
  if(type==="flowReady")return voice("crest",.29,"bladeFull",.18,.97);
  if(type==="sheathe"&&o?.ars?.weapon===4)return voice("sheath",.41,"bladeSheath",.155);
  return null;
}
