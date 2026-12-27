import { tintCloth } from "./bondArt.js";

// Trace the four illustrated silhouettes in 300×300 reference coordinates.
// Separate masks keep the hair, skin, fine seams and wing lining isolated.
// Only the current set of dyes is retained; no readback on the render path.
const seams=[
  [
    "M136 143L157 133L161 138L178 149L188 164L171 171L193 191L212 198L228 218L212 236L188 246L155 244L159 212L151 203L132 202L121 211L111 241L83 246L72 225L100 196L130 176L128 163L118 158Z M99 267L125 256L129 267L133 257L152 260L155 295L101 294Z",
    "M65 132Q85 103 120 117L125 147L81 145L103 134Q82 123 65 138ZM202 121Q250 98 276 134Q245 120 243 153L209 144Z",
    "M172 76Q178 61 194 69L204 91L189 94L175 86Z"
  ],[
    "M85 186L104 185L120 181L141 181L157 174L185 159L211 151L241 168L248 184L222 212L209 215L187 198L174 200L158 214L144 221L121 218L105 200L87 200Z M209 209L234 207L261 214L267 238L214 240Z",
    "M156 118Q210 75 238 115Q200 100 193 150L169 154Z",
    "M116 108Q127 90 144 113L151 128L128 128Z"
  ],[
    "M100 164L117 145L135 149L144 147L163 149L181 154L190 169L179 181L207 195L218 224L230 232L198 245L157 244L164 219L157 205L134 205L121 213L109 243L82 247L72 227L93 202L119 177Z M99 266L125 256L129 267L133 257L152 260L155 295L101 294Z",
    "M65 132Q85 103 120 117L125 147L81 145L103 134Q82 123 65 138ZM202 121Q250 98 276 134Q245 120 243 153L209 144Z",
    "M172 76Q178 61 194 69L204 91L189 94L175 86Z"
  ],[
    "M77 178L112 170L132 152L148 148L176 170L185 192L210 204L230 220L238 250L213 268L174 270L162 249L166 228L155 210L137 203L115 204L96 226L86 201L73 192Z M112 255L139 251L156 248L179 264L169 288L121 287Z",
    "M49 156Q67 129 89 134L94 149L70 158L75 147L49 161ZM188 133Q221 90 271 128Q242 113 227 154L195 150Z",
    "M146 84Q159 67 176 82L178 104L162 102L146 94Z"
  ]
];
let prepared;
export function fitRestLook(sheet,outfit){
  const dress=outfit?.dress,wings=outfit?.wings,hair=outfit?.hair;
  if(!sheet?.naturalWidth||typeof Path2D==="undefined"||(!dress&&!wings&&!hair))return sheet;
  if(prepared?.source===sheet&&prepared.dress===dress&&prepared.wings===wings&&prepared.hair===hair)return prepared.image;
  const image=document.createElement("canvas");
  const w=image.width=sheet.naturalWidth,h=image.height=sheet.naturalHeight;
  const c=image.getContext("2d",{willReadFrequently:true});
  c.drawImage(sheet,0,0);
  const art=c.getImageData(0,0,w,h);
  c.clearRect(0,0,w,h);
  for(let i=0;i<4;i++){
    c.setTransform(w/600,0,0,h/600,i%2*w/2,i>1?h/2:0);
    c.fillStyle="#f00";c.fill(new Path2D(seams[i][0]));
    c.fillStyle="#0f0";c.fill(new Path2D(seams[i][1]));
    c.fillStyle="#00f";c.fill(new Path2D(seams[i][2]));
  }
  const mask=c.getImageData(0,0,w,h).data;
  for(let i=0;i<mask.length;i+=4)if(mask[i+3]){
    const wing=mask[i+1]>0;
    tintCloth(art.data,i,wing?wings:mask[i+2]?hair:dress,(mask[i+3]/255)*(wing?.68:mask[i+2]?.9:.82));
  }
  c.putImageData(art,0,0);
  prepared={source:sheet,image,dress,wings,hair};
  return image;
}
