import {fitRestLook} from "./restLook.js";
import {prepareBond} from "./bondArt.js";
import {fitActor} from "./atelier.js";
// A costume is independent of equipped gear, weapon effects and evolution.
// Indices are stable save IDs. Index zero always refers to the authored look.
export const SUITS = ["初见","花朝","潮汐","锦鲤迎春","青瓷映雪"];
export const OUTFITS = {
  hair: [
    { name: "铃兰长卷", color: "#e0cbf8" },
    { name: "春樱花髻", color: "#f785a3" },
    { name: "潮歌珠辫", color: "#64cdd6" },
    { name: "红梅步摇", color: "#c91435" },
    { name: "玉兰垂珠", color: "#278372" },
  ],
  dress: [
    { name: "月白层纱", color: "#e9ddfb" },
    { name: "花朝锦裙", color: "#ee6678" },
    { name: "深海星纱", color: "#587ad4" },
    { name: "锦鲤霞衣", color: "#cc1724" },
    { name: "青瓷襦裙", color: "#138984" },
  ],
  wings: [
    { name: "龙族本相", color: "#b492f2" },
    { name: "春庭蝶翅", color: "#ff9a80" },
    { name: "潮汐冰羽", color: "#6cccf9" },
    { name: "丹凤流金", color: "#f27126" },
    { name: "碧云鹤翎", color: "#63cdbc" },
  ],
  weapon: [
    { name: "原本剑装", color: "#dec98d" },
    { name: "绯花折枝", color: "#ec5977" },
    { name: "海月晶锋", color: "#4bd9e6" },
    { name: "赤霄鎏金", color: "#ec4819" },
    { name: "霜华玉剑", color: "#56dfc8" },
  ],
};

export function normalizeOutfit(raw) {
  const out = { hair: 0, dress: 0, wings: 0, weapon: 0 };
  for (const key of Object.keys(out)) {
    const value = raw?.[key];
    if (Number.isInteger(value) && value > 0 && value < OUTFITS[key].length) out[key] = value;
  }
  return out;
}

const sheets = ["lumi", "combat", "follow"];
const costumes = new Map();
const worn=new WeakMap();
const mirrorOutfits=new WeakMap(),frostLooks=new WeakMap();
export function bindFrostLook(s){
  if(s.life?.outfit&&s.frost222)frostLooks.set(s.life.outfit,s.frost222);
}
export function toggleFrostLook(s,key){
  const ice=s.frost222;
  if(!ice?.wins||(key!=="wings"&&key!=="saddle"))return false;
  ice[key]=!ice[key];
  bindFrostLook(s);
  return true;
}
export function frostLook(o){
  const f=frostLooks.get(o);
  return !!(f?.wins&&f.wings);
}
const tideFit=Object.freeze({suit:-1,ornament:2,cape:0,tide:true});
const glassFit=Object.freeze({suit:-1,ornament:0,cape:0,mirror:true});
export function setMirrorLook(assets,s){
  bindFrostLook(s);
  const o=s.life.outfit;
  prepareOutfit(assets,o,s.sky,s.soundscape?.mirror);
}
export const coutureFit = o => worn.get(o);
export const sockets = sp => marks[sp.sheet]?.[sp.index];
const signature = o => o ? (worn.get(o)?.tide?200000:worn.get(o)?.mirror?100000:0)+((worn.get(o)?.suit??-1)+1)*200+(worn.get(o)?.ornament||0)*5000+o.hair + (o.dress + o.wings * SUITS.length) * SUITS.length : 0;

// Keep only one tinted copy of each sheet. Prepare on slot change / fitting,
// never from update() or draw(). Original files and atlas references stay intact.
export function prepareOutfit(assets, raw, sky, mirror) {
  // A deliberate costume change in the cottage or boutique replaces
  // the mirror or eclipse overlay. A loaded save supplies its mirror state.
  if(raw&&sky){
    const previous=mirrorOutfits.get(raw);
    if(previous&&!mirror)previous.worn=false;
    if(sky.battle?.eclipse && (!mirror || mirror.worn))sky.battle.eclipse.worn=false;
    if(sky.battle?.tide && (!mirror || mirror.worn || sky.battle.eclipse?.worn))sky.battle.tide.worn=false;
    if(mirror?.worn)mirrorOutfits.set(raw,mirror);
    else mirrorOutfits.delete(raw);
  }
  if (!assets || typeof document === "undefined") return;
  const outfit = normalizeOutfit(raw);
  if(raw&&sky)worn.set(raw,mirrorOutfits.has(raw)?glassFit:sky.battle?.tide?.worn?tideFit:sky);
  const mode=worn.get(raw);
  if(mode)worn.set(outfit,mode);
  const id=signature(outfit);
  prepareBond(assets,outfit);
  if(assets.hearthPose)assets.resting=fitRestLook(assets.hearthPose,outfit);
  if (!id) return;
  for (const sheet of sheets) {
    const src = assets[sheet];
    if (!src?.width || !src.height) continue;
    let entry = costumes.get(sheet);
    if (entry && entry.src === src && entry.id === id) continue;
    if (!entry) {
      const cv = document.createElement("canvas");
      entry = { cv, src: null, id: 0 };
      costumes.set(sheet, entry);
    }
    decorate(entry, sheet, src, outfit);
    if(sheet==="lumi")fitActor(entry.cv,outfit.hair);
    entry.src = src;
    entry.id = id;
  }
}

export function costumeSheet(sheet, original, outfit) {
  const entry = costumes.get(sheet);
  return entry && entry.src === original && entry.id === signature(outfit) ? entry.cv : original;
}


// Masks are traced in the same 314-unit space as the grip and eye anchors.
// Pin x (negative = right temple), y, roll, eye x/y, bodice and skirt,
// folded wing edges, sash position, optional eye half-width. Back poses have
// no eye anchor. The dragon's arms frequently cross the fabric mid-strike.
const sideSkirt = "M154 163L184 154L213 169L231 177L231 202L208 210Q229 223 214 247L189 270L145 255L93 244L118 232L104 207L140 194Z";
const frontSkirt = "M131 147L188 146Q187 156 205 158L211 193L201 201L231 218L238 250L169 269L105 260L82 236L87 210L124 194L103 187L111 160Z";
const backSkirt = "M67 220L83 207L118 192L156 195L177 185L207 195L221 180L237 187L224 200L243 219L242 251L201 257L109 253L75 240Z";
// The fur covers a different part of the fabric at each stride. Trace it
// individually so turning away never dyes a triangular patch of the tail.
const tailFur = [
  "M139 195C100 191 99 249 137 246Q153 243 150 231Q136 237 136 222Q137 211 148 213Q155 215 156 204Q149 196 139 195Z",
  "M143 196C106 193 90 244 126 250Q145 254 146 236Q137 241 133 228C130 209 158 224 164 211Q166 207 166 199Q154 198 143 196Z",
  "M142 194C96 190 97 249 137 241Q149 237 146 227Q140 233 134 224C130 207 154 218 162 212Q167 207 166 198Q156 198 142 194Z",
  "M129 193C89 192 88 245 126 241Q135 238 136 228Q122 231 124 221C126 207 153 236 165 217L167 203Q151 207 129 193Z"
];
const sideWing = "M23 86L115 87L149 134L114 142L57 134Z";
const frontWing = "M24 80H92L118 125L92 138L32 132ZM217 122L243 76H300L274 140L233 138Z";
const backWing = "M25 90L95 90L123 144L90 148L24 150ZM196 139L235 96H274V136L222 155Z";
const marks = {
  lumi: [
    [167,98,-.21,224,129,sideSkirt,sideWing,200,190],
    [168,97,-.24,223,131,sideSkirt,sideWing,201,193],
    [166,99,-.21,227,132,sideSkirt,sideWing,194,199],
    [163,102,-.21,224,135,sideSkirt,sideWing,196,202],
    [-208,81,-.06,164,120,frontSkirt,frontWing,168,183,36],
    [-209,79,-.04,164,118,frontSkirt,frontWing,165,182,36],
    [-207,75,.01,164,116,frontSkirt,frontWing,171,183,36],
    [-206,79,.05,159,116,frontSkirt,frontWing,166,184,36],
    [110,88,0,0,0,backSkirt,backWing],
    [110,88,0,0,0,backSkirt,backWing],
    [111,88,0,0,0,backSkirt,backWing],
    [111,88,0,0,0,backSkirt,backWing],
    [150,78,-.23,202,114,"M84 68L115 52L151 124L182 143L215 159L260 171L253 200L220 187L259 244L210 265L126 270L68 252L105 211L150 167L110 135Z","M24 103L114 108L116 142L40 159ZM228 130L290 127L292 177L199 155Z",178,180,32],
    [135,109,.11,197,138,"M157 157L199 165L212 183L205 206L179 211L184 239L124 263L58 243L94 196L129 178Z","M18 98L99 99L145 142L41 150ZM199 173L255 137L285 153L206 185Z",160,209,32],
    [139,111,-.12,202,148,"M83 197L144 171L165 158L221 162L231 184L186 194L175 223L140 247L66 253L52 234Z","M16 97L93 99L136 144L65 158Z",150,197],
    [164,66,-.24,216,91,"M127 62L171 45L203 123L211 167L260 185L238 246L160 262L125 246L93 204L114 170L174 132L164 90Z","M24 62L115 65L140 123L72 130ZM212 118L268 69L300 81L286 146L221 150Z",193,153],
  ],
  combat: [
    [165,90,-.05,216,126,"M131 138L188 140L210 154L209 182L249 202L252 252L163 268L98 243L113 203L150 178L126 164Z","M191 186Q228 119 289 194L273 209L225 190L211 204Z",177,192],
    [169,89,-.1,212,125,"M140 142L180 141L212 166L213 186L192 189L232 231L184 259L65 252L96 211L135 195Z","M79 173Q103 134 159 166L134 198L82 214Z",179,195],
    [166,98,-.09,219,132,"M153 152L187 155L222 165L239 186L216 206L233 246L128 259L54 236L100 207L141 201Z","M81 170L114 141L170 170L149 209L65 189Z",179,187],
    [170,108,-.06,222,149,"M148 162L175 172L209 211L196 233L154 266L63 237L107 201L143 205Z","M77 206L98 151L142 165L150 200L86 215ZM184 190L214 176L244 201L238 223L186 212Z",145,218],
    [150,121,.11,206,160,"M144 175L200 187L188 226L218 245L199 278L103 285L58 236L84 200L133 212Z","M54 183L87 154L153 191L111 221L57 210ZM190 195L219 180L256 215L249 232L190 212Z",149,216],
    [136,107,-.13,192,131,"M156 149L211 159L222 186L188 206L217 235L87 273L63 234L112 195L150 190Z","M55 197L106 153L153 181L131 214L63 217Z",171,195],
    [108,104,-.3,155,109,"M130 126L161 124L184 80L204 103L188 172L224 177L247 220L166 249L69 233L88 205L141 179Z","M34 193L83 154L151 157L115 194L49 213ZM175 165L231 120L273 127L267 170L204 172Z",179,160],
    [124,79,-.38,177,86,"M155 113L189 99L207 34L240 43L202 145L256 146L257 210L129 234L93 213L118 171L173 150Z","M61 153L99 107L179 111L159 141L59 183ZM192 141L227 94L297 90L277 141L216 147Z",180,154],
    [131,84,-.18,219,85,"M133 49L173 37L202 132L235 132L245 174L221 184L259 223L196 270L97 243L71 207L148 184L188 147Z","M72 155L103 113L164 118L177 151L98 167ZM197 146L218 114L277 158L252 177L229 159Z",201,154,32],
    [136,76,0,0,0,"M201 109L219 98L231 117L211 135L196 137L251 201L217 240L104 238L75 192L120 164L181 166L211 147Z","M183 165L212 122L264 142L280 193L244 163L207 181Z"],
    [184,81,.18,207,130,"M159 117L194 149L214 176L194 211L217 225L185 248L67 225L77 162L126 150L148 149Z","M67 162L93 104L149 125L144 154L121 161ZM166 163L235 161L254 196L199 188Z",157,176],
    [148,125,.08,203,174,"M140 172L205 205L234 219L206 271L109 285L34 246L62 210L119 189Z","M41 191L71 141L154 148L133 187L81 192ZM167 205L230 178L263 197L269 227L235 217Z",153,218],
    [211,86,.49,236,133,"M121 97L188 150L224 190L236 230L209 281L117 252L64 207L102 162L143 157L115 131Z","M184 179L246 181L270 212L267 248L212 220Z",178,170,33],
    [202,130,.21,241,164,"M128 190L180 177L221 194L258 208L276 198L289 217L256 228L197 221L188 251L77 269L94 221Z","M63 159L81 119L152 138L188 176L148 167L79 180Z",199,205],
    [107,68,-.04,155,96,"M113 122L192 127L198 169L228 204L211 241L160 255L91 237L76 211L125 171Z","M28 135L67 102L121 126L114 168L34 174ZM187 126L254 99L290 152L218 171Z",155,176,36],
    [-207,57,.01,160,86,"M53 101L137 118L183 119L243 100L249 137L185 158L223 206L194 256L137 251L85 224L124 147L62 137Z","M11 67L87 73L114 113L23 146ZM195 111L249 64L304 81L267 127L212 141Z",163,145,36],
  ],
  follow: [
    [179,104,.04,232,140,"M109 151L206 153L230 173L206 193L256 230L221 274L69 257L80 216L151 195L111 185Z","M206 185L244 144L290 200L267 216L220 202Z",185,197],
    [120,90,.05,165,130,"M111 147L192 153L186 178L213 226L221 256L55 253L70 214L116 188L104 168Z","M38 205L81 150L120 160L101 193L59 213Z",143,196,38],
    [184,114,.12,220,165,"M151 153L179 157L210 206L202 249L179 271L65 256L58 211L125 186L149 190Z","M72 219L98 154L139 156L144 196L97 203ZM192 205L225 181L245 233L220 223Z",151,205],
    [133,76,-.17,182,94,"M146 109L173 107L190 79L214 96L194 158L229 194L158 239L73 216L82 164L141 151Z","M73 184L108 121L172 142L148 166ZM177 150L221 103L249 153L193 151Z",181,153],
    [155,124,-.04,201,171,"M128 183L185 193L212 196L218 226L182 233L174 275L56 265L56 218L91 214Z","M41 225L76 169L142 182L116 212L80 203Z",144,220],
    [133,89,-.12,183,118,"M152 128L213 130L207 156L173 176L192 196L147 231L48 204L61 176L112 158L136 167Z","M54 171L79 126L132 136L135 166Z",161,167],
    [99,95,0,0,0,"M196 123L229 112L241 136L206 160L250 197L173 248L77 218L85 197L140 177L179 185Z","M80 193L111 144L174 153L173 184L124 177ZM182 164L247 129L280 183L203 178Z"],
    [87,98,-.06,125,118,"M104 141L200 148L211 174L162 173L211 217L166 254L52 234L47 202L93 185L79 182L55 200L39 180Z","M3 148L59 125L109 162L69 187L27 163Z",126,178,33],
    [104,135,-.04,184,145,"M104 104L144 93L167 139L176 109L201 89L206 153L221 212L168 266L75 225L108 188L131 183Z","M36 193L70 148L157 148L135 183L47 222ZM194 177L246 123L286 175L257 172L225 194Z",184,185],
    [129,76,-.2,176,94,"M133 118L170 111L208 77L226 101L178 153L197 183L146 231L37 194L72 161L130 147Z","M40 171L80 111L149 127L129 159Z",162,144],
    [148,116,.08,198,159,"M126 178L189 183L202 244L163 268L48 250L48 196L100 186Z","M46 213L74 142L137 158L119 190L78 190ZM194 191L241 199L243 237L202 211Z",132,213],
    [160,105,.09,205,148,"M134 164L186 185L203 255L170 261L51 247L60 199L106 202Z","M50 198L97 140L154 170L125 194L74 186ZM170 196L231 177L253 216L203 211Z",141,216],
    [91,115,-.45,137,126,"M111 145L126 117L158 135L181 105L198 120L187 159L241 177L241 245L171 259L100 219L109 174Z","M58 181L106 184L130 222L105 239L68 220ZM100 221L149 177L180 216L142 249L108 254Z",186,164],
    [177,123,.23,224,157,"M112 165L168 163L203 174L221 187L243 189L239 216L191 208L179 236L85 265L71 216L109 194Z","M60 152L125 128L176 185L125 171L78 186Z",179,203],
    [122,78,.04,166,118,"M140 125L180 135L217 202L180 218L137 210L74 173L100 137Z","M29 111L75 85L132 110L116 152L50 149ZM186 110L216 83L276 106L249 150L200 156Z",158,155,34],
    [118,81,.01,160,110,"M93 140L125 123L196 144L200 193L222 213L194 254L82 238L47 209L108 166Z","M33 172L82 128L134 150L93 188L47 183ZM175 147L215 127L256 182L211 173Z",161,168,38],
  ],
};


// Map the illustrated luminance to tinted silk, preserving the ink, specular
// highlights, warm skin and existing metal. Pixel reads happen only on change.
function ramp(values) {
  const lut = new Uint8ClampedArray(768);
  for (let i=1;i<values.length;i++) {
    const a=values[i-1], b=values[i];
    for (let j=a[0];j<=b[0];j++) {
      const f=(j-a[0])/(b[0]-a[0]);
      for (let k=0;k<3;k++) lut[j*3+k]=a[k+1]*(1-f)+b[k+1]*f;
    }
  }
  return lut;
}
const colors=[
  null,
  ramp([[0,19,10,30],[64,67,28,65],[140,160,62,94],[183,221,107,131],[220,255,177,174],[237,255,211,187],[255,255,247,231]]),
  ramp([[0,12,7,24],[64,32,30,71],[140,48,76,128],[183,65,148,174],[220,131,215,220],[237,188,241,239],[255,246,255,251]]),
  ramp([[0,18,16,45],[64,70,24,62],[140,139,33,71],[190,211,57,90],[220,246,101,117],[239,255,156,137],[255,255,239,200]]),
  ramp([[0,8,12,36],[64,29,19,62],[140,48,39,120],[190,61,74,175],[219,65,132,218],[239,100,201,240],[255,207,248,255]]),
  // Silk under winter sun, then the cooler shadows of glazed porcelain.
  ramp([[0,28,9,33],[64,78,11,46],[140,134,5,40],[184,176,16,34],[216,221,27,36],[237,255,75,49],[248,255,143,71],[255,255,227,146]]),
  ramp([[0,9,13,42],[64,16,44,57],[140,16,77,87],[184,12,112,111],[216,16,149,133],[235,95,204,174],[247,175,239,207],[255,250,255,238]]),
];
const tideSilk=ramp([[0,6,17,52],[92,8,45,76],[159,10,74,100],[195,4,133,150],[219,34,188,188],[229,171,234,227],[243,215,242,251],[250,255,220,138],[255,255,251,230]]);
const tideGlass=ramp([[0,9,24,55],[97,10,68,99],[145,10,139,161],[209,89,215,227],[239,171,249,254],[255,255,224,151]]);
const mirrorSilk=ramp([[0,7,10,41],[83,19,25,69],[155,57,42,134],[203,86,62,188],[224,102,149,222],[239,126,218,245],[251,222,231,255],[255,255,249,226]]);
const mirrorGlass=ramp([[0,21,30,67],[77,32,46,104],[134,36,116,164],[203,141,165,237],[231,116,236,237],[255,246,253,255]]);
const hairRamp = [
  null,colors[1],colors[2],
  ramp([[0,25,12,33],[64,76,31,64],[140,138,84,129],[186,205,149,170],[220,246,206,208],[241,255,233,224],[255,255,252,235]]),
  ramp([[0,14,14,43],[64,43,42,78],[140,70,97,141],[184,141,167,204],[220,204,222,248],[237,229,246,251],[255,253,254,255]]),
];
// Dye the original moving dress masks without tinting the skin, wings or blade.
const cloudSilk=[
 [197,190,238],[227,66,99],[60,27,116],[12,166,190],[226,125,186],[80,147,219],
 [21,137,87],[201,45,26],[53,64,127],[154,103,193],[207,108,40],[126,52,182],
 // Festival silks. The palette also tints the running and battle cels.
 [242,119,143],[165,154,228],[31,159,198],[209,149,73],
 [115,49,123],[182,162,231],[92,166,232],[106,22,55]
].map(([r,g,b])=>ramp([[0,16,10,29],[88,r*.32,g*.31,b*.41],[188,r*.83,g*.78,b*.84],
 [218,r,g,b],[241,112+r*.55,121+g*.52,134+b*.48],[255,255,247,238]]));
let scratch;
function decorate(entry, sheet, img, o) {
  const canvas=entry.cv;
  if (!scratch) scratch=document.createElement("canvas");
  const w=img.width, h=img.height;
  if (scratch.width!==w || scratch.height!==h) {
    scratch.width=w;
    scratch.height=h;
  }
  const m=scratch.getContext("2d",{willReadFrequently:true});
  if (canvas.width!==w || canvas.height!==h) {
    canvas.width=w;
    canvas.height=h;
  }
  const c=canvas.getContext("2d");
  m.clearRect(0,0,w,h);
  m.drawImage(img,0,0);
  const data=m.getImageData(0,0,w,h), rgba=data.data;
  const frames=marks[sheet];
  // At most one byte per texel. Trace once even if the wardrobe is opened
  // again later. Weapon changes never touch the sprite atlases.
  if (entry.src!==img || entry.regions?.length!==w*h)
    entry.regions=traceRegions(m,w,h,frames,rgba);
  const regions=entry.regions;
  const cut=worn.get(o);
  const palette=cut?.tide?[null,hairRamp[o.hair],tideSilk,tideGlass]:cut?.mirror?[null,hairRamp[o.hair],mirrorSilk,mirrorGlass]:[null,hairRamp[o.hair],cloudSilk[cut?.suit]||(o.dress && colors[o.dress+2]),o.wings && colors[o.wings+2]];
  for (let n=0;n<regions.length;n++) {
    const lut=palette[regions[n]];
    if (!lut) continue;
    const i=n*4;
    const l=((rgba[i]*2+rgba[i+1]+rgba[i+2])>>2)*3;
    rgba[i]=lut[l];
    rgba[i+1]=lut[l+1];
    rgba[i+2]=lut[l+2];
  }
  c.putImageData(data,0,0);
  for (let i=0;i<frames.length;i++) {
    const a=frames[i];
    c.save();
    c.scale(w/1256,h/1256);
    c.translate((i%4)*314,(i>>2)*314);
    if ((o.hair||cut?.ornament)&&!(cut?.ornament>=5)) {
      c.save();
      c.translate(Math.abs(a[0]),a[1]);
      c.rotate(a[2]);
      c.scale(a[0]<0?-1:1,1);
      if (cut?.ornament) {
        const n=cut.ornament;
        if(n===3)sakura(c);
        else if(n===2)tide(c);
        else hairpin(c,n===4);
        c.strokeStyle="#fff0b3";c.lineWidth=1.6;
        for(let j=0;j<3;j++){
          c.beginPath();c.arc(-4+j*6,-13-(j%2)*4,2.1,0,Math.PI*2);c.stroke();
        }
      }
      else if (o.hair===1) sakura(c);
      else if (o.hair===2) tide(c);
      else hairpin(c,o.hair===4);
      c.restore();
    }
    if(cut?.tide && a[7]){
      c.translate(a[7],a[8]);c.rotate(a[2]);
      for(let i=-1;i<=1;i++){
        c.save();c.rotate(i*.69);
        shape(c,"M0 0 Q-10 -8 0 -13 Q10 -8 0 0Z","#64f2ed","#fbd285",2);c.restore();
      }
      bead(c,0,1,5,"#fffbe2","#c38445");bead(c,0,10,2,"#fff9db","#ce984f");
    }
    if(cut?.mirror && a[7]){
      c.translate(a[7],a[8]);c.fillStyle="#fff6c9";c.strokeStyle="#533573";c.lineWidth=1.5;
      c.beginPath();c.moveTo(0,-10);c.lineTo(6,0);c.lineTo(0,10);c.lineTo(-6,0);c.closePath();c.fill();c.stroke();
      c.fillStyle="#41b3cb";c.beginPath();c.moveTo(0,-6);c.lineTo(3,0);c.lineTo(0,6);c.lineTo(-3,0);c.fill();
    }
    if(cut?.tide||cut?.mirror||cut?.suit>=12) { c.restore();continue; }
    if (o.dress>=3) {
      if (sheet==="lumi" && i<12) hanfu(c,i,o.dress===4);
      else if(a[7]) {
        c.translate(a[7],a[8]);
        c.rotate(a[2]);
        knot(c,o.dress===4,.78);
      }
    } else if (o.dress && a[7]) {
      c.translate(a[7],a[8]);
      c.rotate(a[2]);
      sash(c,o.dress,sheet==="lumi" && i>=4 && i<8);
    }
    c.restore();
  }
}
function traceRegions(m,w,h,frames,rgba) {
  m.fillStyle="#110000";
  m.fillRect(0,0,w,h);
  for (let i=0;i<frames.length;i++) {
    const a=frames[i];
    m.save();
    m.scale(w/1256,h/1256);
    m.translate((i%4)*314,(i>>2)*314);
    m.fillStyle="#220000";
    m.fillRect(0,259,314,55);
    m.fill(new Path2D(a[5]));
    if(frames===marks.lumi && i>=8 && i<12){
      m.fillStyle="#110000";
      m.fill(new Path2D(tailFur[i-8]));
    }
    m.fillStyle="#330000";
    m.fill(new Path2D(a[6]));
    if (a[3]) {
      m.fillStyle="#000";
      m.beginPath();
      m.ellipse(a[3],a[4]+5,a[9]||19,17,a[2],0,Math.PI*2);
      m.fill();
    }
    m.restore();
  }
  const masks=m.getImageData(0,0,w,h).data;
  const regions=new Uint8Array(w*h);
  for (let i=0;i<rgba.length;i+=4) {
    if (rgba[i+3]<120) continue;
    const r=rgba[i], g=rgba[i+1], b=rgba[i+2];
    if (b+5<r || g>r+5 || b<55) continue;
    regions[i>>2]=Math.round(masks[i]/17);
  }
  return regions;
}
function shape(c, path, fill, edge, width=1.5) {
  const p=new Path2D(path);
  c.fillStyle=fill;
  c.fill(p);
  if (edge) {
    c.lineWidth=width;
    c.strokeStyle=edge;
    c.stroke(p);
  }
}
function bead(c,x,y,r,fill,edge) {
  c.beginPath();
  c.arc(x,y,r,0,2*Math.PI);
  c.fillStyle=fill;
  c.fill();
  if (edge) {
    c.strokeStyle=edge;
    c.lineWidth=1;
    c.stroke();
  }
}
function sakura(c) {
  const f=c.createLinearGradient(0,-37,0,12);
  f.addColorStop(0,"#ffc7b2");
  f.addColorStop(.27,"#ffe9d6");
  f.addColorStop(.5,"#ff98a0");
  f.addColorStop(.84,"#be4a71");
  f.addColorStop(1,"#850d44");
  shape(c,"M-5 -3C-36 -10 -35 -34 -17 -34C-2 -39 10 -19 5 -4Z",f,"#70305d",2.3);
  shape(c,"M-23 -14C-25 -30 -3 -34 1 -19C-7 -29 -22 -17 -15 -6Z","#e66c88","#8d385e",1);
  shape(c,"M-24 -23Q-19 -36 -11 -31Q-19 -30 -24 -23Z","#fff9e8");
  for (let k=0;k<5;k++) {
    c.rotate(Math.PI*2/5);
    shape(c,"M0 0Q-15 -11 -7 -19Q-3 -23 0 -18Q5 -24 9 -18Q14 -10 0 0Z",k%2?"#ff8d8e":"#fff1d4","#af395b",1.8);
    shape(c,"M0 0L-3 -10L1 -7L5 -13L4 -5Z","#ee5173");
  }
  bead(c,0,0,6,"#ffcd56","#9e442d");
  bead(c,1,-2,3,"#fff7c4");
  bead(c,-17,14,3.2,"#ffdb70","#803758");
}
function tide(c) {
  shape(c,"M4 2Q-23 -10 -22 -33L-10 -22L-8 -38Q4 -26 3 -10L13 -20L12 -6Z","#24498c","#e6b452",2.4);
  shape(c,"M-1 -3L-16 -23L-8 -17L-6 -28L-1 -14L8 -15Z","#79f5ec");
  shape(c,"M0 15L-8 0L-2 -11L10 0Z","#2179a8","#ffe29b",2.6);
  shape(c,"M0 9L-3 0L-1 -6L4 0Z","#f7fffe");
  bead(c,-13,-3,4,"#fff4bf","#8e5e42");
}
function sash(c,id,front) {
  const edge=id===1?"#752547":"#273469", light=id===1?"#ffd58c":"#b7ffff";
  if (front) {
    shape(c,"M-24 -6Q-3 -2 21 -9L22 1Q-2 7 -23 3Z",edge,light);
    shape(c,"M-4 2Q-17 20 -44 22L-33 29L-38 36Q-11 30 2 5Q17 13 25 31L30 24L39 26Q27 7 5 0Z",id===1?"#feaa49":"#36afce",edge,1.6);
    shape(c,"M-7 7Q-15 23 -36 25Q-22 26 -7 7ZM7 5Q25 13 29 22L30 19Z","#fff6cb");
  }
  shape(c,"M0 0L-13 -12Q-19 2 -12 8ZM0 0L13 -12Q19 2 12 8Z",edge,light);
  shape(c,id===1?"M-7 -1Q-8 -9 0 -5Q8 -9 7 -1L0 8Z":"M0 -12L8 0L0 11L-7 0Z",id===1?"#e72546":"#2dcdd5","#fff2b0",2.5);
  bead(c,-1,-2,2,"#fffed8");
}

// Embroidery is rasterized once on the original traced atlas. The ornaments
// never float to a fixed screen location when a different pose is selected.
const gold="#ffcf63", silk="#fff1bc";
const cinnabar={ink:"#681534",fold:"#950822",cloth:"#e21b26",crest:"#ff6b3f",stone:"#34c5a6"};
const porcelain={ink:"#1c3557",fold:"#08495c",cloth:"#12847e",crest:"#72ded4",stone:"#29b6ac"};
function thread(c,d,color,width) {
  c.lineWidth=width;
  c.strokeStyle=color;
  c.stroke(new Path2D(d));
}
function plum(c,x,y,r,jade) {
  c.save();c.translate(x,y);c.scale(r/20,r/20);
  const petal=c.createLinearGradient(0,0,0,-20);
  petal.addColorStop(0,jade?"#a8dbcb":"#970027");
  petal.addColorStop(.58,jade?"#f2fff1":"#ee1228");
  petal.addColorStop(1,jade?"#ffffed":"#ff754c");
  for (let i=0;i<5;i++) {
    c.rotate(Math.PI*2/5);
    shape(c,"M0 1C-6 -2 -14 -18 -4 -20Q0 -22 1 -19C9 -24 14 -13 0 1Z",petal,jade?"#136369":"#92152e",1.7);
    thread(c,"M-4 -17Q-8 -14 -4 -10",silk,1.55);
    shape(c,"M0 0L-3 -10L0 -7L3 -13Z",gold);
    bead(c,-3,-8,1.45,silk);
  }
  bead(c,0,0,5.6,gold,"#933e2c");
  bead(c,1,-1,2.8,"#fffde7");
  c.restore();
}
function hairpin(c,jade) {
  const {ink,fold,cloth,crest}=jade?porcelain:cinnabar;
  c.lineJoin=c.lineCap="round";
  shape(c,"M-2 -1Q-42 -14 -40 -31L-30 -21L-34 -37Q-4 -31 -2 -1Z",fold,ink,2);
  shape(c,"M-7 -9Q-29 -20 -31 -33Q-12 -29 -7 -9Z",cloth,gold,2);
  shape(c,"M-10 -12Q-19 -24 -25 -27Q-14 -24 -10 -12Z",crest);
  shape(c,"M4 -4C-4 -15 -8 -29 10 -39Q13 -26 7 -22L18 -28Q17 -12 4 -4Z",fold,ink,2);
  shape(c,"M3 -15Q-3 -25 7 -35Q8 -28 3 -15ZM8 -14L14 -24Q17 -19 8 -14Z",gold);
  const sprig="M-6 -2Q-21 -22 -17 -42M-12 -21L-6 -29M-7 -1Q-22 4 -40 -8M-28 -3L-39 4";
  thread(c,sprig,ink,3.4);thread(c,sprig,gold,2.2);
  for(const [x,y] of [[-17,-42],[-6,-29],[-40,-8],[-39,4]]) {
    bead(c,x,y,4,gold,ink);
    bead(c,x-1,y-1,2.1,silk);
  }
  // Gold links sweep under the horn, never across the line of sight.
  thread(c,"M0 1Q24 -4 46 -24Q32 -2 5 9","#9d582f",1.8);
  thread(c,"M0 1Q24 -4 46 -24Q32 -2 5 9",gold,1);
  for (const [x,y] of [[10,7],[18,4],[26,1],[34,-6]]) {
    bead(c,x,y,2.6,gold,"#97542d");bead(c,x-1,y-1,1.1,"white");
  }
  plum(c,-19,-14,11,!jade);
  plum(c,-1,0,19,jade);
  plum(c,-19,7,9,jade);
}
function knot(c,jade,scale=1) {
  const {ink,fold,cloth,stone}=jade?porcelain:cinnabar;
  c.save();c.scale(scale,scale);c.lineJoin="round";
  shape(c,"M0 1Q-8 12 -17 12L-14 5L-24 5Q-14 -9 -3 0Q15 -9 20 -5L15 -1L22 4Q7 8 0 1Z",fold,gold,1.6);
  thread(c,"M-7 0L-15 2M7 0L16 -2",cloth,3);
  shape(c,"M-9 0L0 -10L9 0L0 11Z",ink,gold,2);
  bead(c,0,0,5,stone,silk);
  bead(c,-2,-2,1.9,"#fff");
  c.restore();
}
function hanfu(c,i,jade) {
  const {ink,fold,cloth,crest}=jade?porcelain:cinnabar;
  c.lineJoin=c.lineCap="round";
  if(i>=8) {
    c.translate(177,[207,204,206,208][i-8]);
    c.rotate(.12);
    // A gold knot at the side of the ponytail, above the two hems.
    shape(c,"M2 1Q22 9 38 0Q28 13 37 23Q16 19 2 1Z",fold,gold,2);
    shape(c,"M0 1Q3 14 11 26L17 19L22 23Q16 7 0 1Z",cloth,gold,1.4);
    knot(c,jade,.72);
    return;
  }
  if(i<4) {
    const a=marks.lumi[i];
    c.translate(a[7]-3,a[8]);
    c.rotate(-.16);
    shape(c,"M-6 -23Q10 -13 10 -3L16 -13Q8 -25 4 -22Z",fold,gold);
    shape(c,"M-7 2Q-22 12 -44 9Q-40 17 -31 19Q-8 16 1 7Z",cloth,gold);
    thread(c,"M-29 13Q-13 12 -8 9",silk,1.5);
    knot(c,jade,.72);
    return;
  }
  c.translate([166,165,166,161][i-4],[181,181,179,181][i-4]);
  c.rotate([-.035,-.015,.045,.05][i-4]);
  const dye=c.createLinearGradient(-25,-10,24,39);
  dye.addColorStop(0,fold);dye.addColorStop(.48,cloth);
  dye.addColorStop(.70,crest);dye.addColorStop(1,fold);
  // Crossed collar and gold-and-silk lapel, tailored to the front row.
  // A soft fur cape with a central floral clasp and the small gold piping
  // visible from both sides. Don't cover the hand at the end of each sleeve.
  const collar="M-1 -30C-16 -46 -19 -28 -36 -23Q-40 -17 -32 -16Q-23 -12 -20 -19Q-15 -15 -8 -21L0 -25L8 -21Q15 -15 20 -19Q23 -12 32 -16Q40 -17 36 -23C19 -28 16 -46 -1 -30Z";
  shape(c,collar,"#e5c8ce",ink,1.45);
  shape(c,"M-33 -22Q-24 -24 -20 -31Q-14 -36 -7 -30Q-18 -30 -15 -25Q-19 -22 -22 -24Q-26 -17 -33 -22ZM33 -22Q24 -24 20 -31Q14 -36 7 -30Q18 -30 15 -25Q19 -22 22 -24Q26 -17 33 -22Z","#fff7ee");
  shape(c,"M-16 -26L-23 -18Q-14 -9 -7 -2L10 0L22 -18L14 -28L0 -14Z",dye,ink);
  shape(c,"M-18 -25L-14 -29L7 -11L3 -6Z",silk,ink,1.3);
  shape(c,"M14 -29L20 -23L-5 -1L-14 -3Z",silk,ink,1.3);
  thread(c,"M16 -25L-7 -5M-14 -25L-3 -15","#d68a36",1.4);
  plum(c,0,-26,7.5,jade);
  // The hand-pleated apron stays above the knees in all four steps.
  shape(c,"M-13 0Q-20 12 -44 16Q-21 37 0 24Q22 37 42 15Q25 14 14 0Z",dye,ink,2);
  thread(c,"M-40 17Q-17 33 0 20Q18 33 38 17",gold,2);
  thread(c,"M-5 2Q-10 14 -22 19M4 0Q15 15 25 19",fold,2);
  for(const d of [-1,1]) {
    c.save();c.scale(d,1);
    shape(c,jade?"M19 14Q21 9 25 15Q20 15 19 14M20 16Q20 22 16 18Q14 15 20 16M22 17Q28 15 29 19Q26 22 22 17":
      "M12 9Q24 9 28 19Q18 19 12 9L6 11L10 8L8 3Z",silk);
    bead(c,jade?21:23,16,1.2,ink);
    c.restore();
  }
  shape(c,"M-19 -7Q0 -2 18 -7L19 1Q0 7 -18 2Z",fold,gold,1.8);
  knot(c,jade,.88);
  thread(c,"M0 8V19",gold,2);
  shape(c,"M0 11L5 18L0 25L-5 18Z",jade?"#8ef0e0":"#fc4d37",gold,1.6);
  bead(c,0,17,1.8,silk);
}

// One transparent strip per hanging piece. The flower/crown is still part
// of the colored atlas. The loose end follows the exact same temple socket
// as that crown, including the rear, flying, strike and follow-through cels.
const drops = [];
function makeDrop(x,y,paint) {
  const cv=document.createElement("canvas");
  cv.width=144;cv.height=180;
  const c=cv.getContext("2d");
  c.scale(2,2);c.translate(50,4);
  c.lineCap=c.lineJoin="round";
  paint(c);
  return {cv,x,y};
}

export function prepareDrops() {
  if (drops.length || typeof document==="undefined") return;
  drops[0]=[makeDrop(-8,12,c=>{
    thread(c,"M0 1Q-6 9 -7 14L-8 22","#714271",3);
    thread(c,"M0 1Q-6 9 -7 14L-8 22",silk,1.7);
    bead(c,0,0,3.4,"#edeaff","#5a3969");
    bead(c,-7,14,3.7,"#bd87e9","#5a3969");
    bead(c,-8,13,1.6,"#fffbfd");
    shape(c,"M-8 18C-10 23 -17 30 -8 36C0 30 -6 23 -8 18Z","#aa7bd9","#563362",1.6);
    shape(c,"M-8 22Q-12 27 -10 31L-8 33L-6 30Z","#f1e4ff");
    bead(c,-9,27,1.2,"#fff");
  })];
  drops[1]=[makeDrop(-6,14,c=>{
    shape(c,"M-4 1Q-25 3 -31 38L-22 30L-18 36Q-20 18 0 5Q-14 32 2 48L5 38L10 41Q0 29 4 1Z","#bd1f4a","#631a4f");
    shape(c,"M-6 6Q-23 14 -25 28L-21 23Q-19 16 -6 6ZM-2 10Q-6 32 1 39L2 32Z","#ffc96c");
    bead(c,-2,2,3.5,silk,"#70305d");
  })];
  drops[2]=[makeDrop(-2,12,c=>{
    const f=c.createLinearGradient(-13,0,4,0);
    f.addColorStop(0,"#5482bc");
    f.addColorStop(.45,"#dafff5");
    f.addColorStop(1,"#55cdd4");
    c.save();
    c.rotate(.21);
    for (let j=0;j<6;j++) {
      c.scale(j%2?-1:1,1);
      shape(c,"M-6 -4C8 -1 13 7 1 15Q-13 6 -6 -4Z",f,"#284271",1.8);
      shape(c,"M3 3L6 4L3 10Z","#fff");
      c.scale(j%2?-1:1,1);
      c.translate(0,9);
      c.scale(.95,1);
    }
    bead(c,0,2,4,"#ffe793","#8e5e42");
    shape(c,"M-3 4Q-17 13 -5 25Q-6 17 5 14L3 8Z",f,"#214070");
    c.restore();
  })];
  for (const id of [3,4]) {
    const jade=id===4;
    const {ink,cloth,crest}=jade?porcelain:cinnabar;
    drops[id]=[];
    for (const long of [true,false]) {
      const cord=long ? "M0 0Q-12 6 -9 33" : "M0 0Q-4 9 -3 20";
      drops[id].push(makeDrop(long?-25:-14,long?11:14,c=>{
        thread(c,cord,ink,3.5);
        thread(c,cord,gold,2.1);
        bead(c,0,.2,2.8,gold,ink);
        if(long) bead(c,-8.2,13,3.1,crest,ink);
        c.translate(long?-9:-3,long?33:20);
        bead(c,0,0,4.5,silk,ink);
        if(jade) {
          shape(c,"M0 3Q-14 21 0 24Q13 21 0 3Z","#0d817f",gold,2.2);
          shape(c,"M0 10Q-7 19 0 21L4 17Z","#71fff0");
          bead(c,-2,15,2,"#fff");
        } else {
          shape(c,"M0 1C-8 7 -11 24 -3 28L-1 22L4 29Q8 11 0 1Z",cloth,ink);
          shape(c,"M0 5Q-5 10 -4 21L-1 13L1 21Z",crest);
          thread(c,"M-4 8L3 9",gold,3);
        }
      }));
    }
  }
}

export function drawDrops(c,sp,hair=0,bob=0,sway=0,lite=false) {
  const jewels=drops[hair], a=marks[sp.sheet]?.[sp.index];
  if(!jewels || !a) return;
  const mirror=a[0]<0 ? -1 : 1;
  c.save();
  c.translate(Math.abs(a[0]),a[1]);
  c.rotate(a[2]);c.scale(mirror,1);
  for(let i=0;i<jewels.length;i++) {
    const part=jewels[i];
    // Keep the inside chain on the outside of the eye, even at the
    // limit of an airborne slash. A shorter cord swings a beat sooner.
    const swing=lite?0:(i?bob*.51+sway*.14:sway*.65+bob*.26);
    const arc=Math.max(-.18,Math.min(.61, swing*mirror-a[2]*mirror*.62));
    c.save();
    c.translate(part.x,part.y);c.rotate(arc);
    c.drawImage(part.cv,-50,-4,72,90);
    c.restore();
  }
  c.restore();
}
