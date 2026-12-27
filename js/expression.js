// The eyes are painted into the illustrated cels. These contours follow their
// lash lines right up to the fringe, in 314-unit atlas coordinates. In each
// row: outer corner, quadratic crest, inner corner, lower outline, mouth, pin.
const face = [
  [[126,117,139,105,156,116,"Q157 134 141 128L134 125Q130 123 126 117Z"],
   [202,108,188,100,172,115,"Q174 131 191 125L196 118Z"],166.4,135.5,208,81],
  [[125,112,142,100,156,115,"Q156 131 141 125L134 122Z"],
   [202.5,108,188,98,173,113,"Q172 130 192 124L198 118Z"],164.3,133,209,78],
  [[125,110,142,99,155,113,"Q157 130 140 124L133 121Z"],
   [202,106,188,96,172,111,"Q172 129 191 123L198 116Z"],164,131.6,207,74],
  [[125,109,140,96,155,111,"Q153 126 138 122L132 119Z"],
   [201,107,187,95,171.5,111,"Q171 126 190 122L197 118Z"],162.6,130.2,206,78],
];

const WIDTH=86, HEIGHT=53, STEPS=10, SCALE=2;
let cells;
const smooth=x=>x*x*(3-2*x);
const clamp=x=>Math.max(0,Math.min(1,x));

// Faster downstroke, brief hold, softer opening. Duration is in seconds,
// so the same pose lands at 30/60/120 Hz and in a paused photo.
export function blinkEnvelope(elapsed,duration=.18) {
  if (!(duration>0) || !(elapsed>0 && elapsed<duration)) return 0;
  const t=elapsed/duration;
  return t<.33 ? smooth(t/.33) : t<=.5 ? 1 : smooth((1-t)*2);
}

function paintEye(c,eye,k) {
  const [x,y,hx,hy,ex,ey,bottom]=eye;
  const slope=(ex>x?1:-1),cx=(x+ex)/2;
  const matte=new Path2D(`M${x} ${y}Q${hx} ${hy} ${ex} ${ey}${bottom}`);
  const outerX=x+slope*k*4,outerY=y+((ey+6)-y)*k;
  const innerX=ex-slope*k*1.5,innerY=ey+6.5*k;
  const mid=hy+(ey+12-hy)*k;
  const skin=c.createLinearGradient(0,y-3,0,130);
  skin.addColorStop(0,"#ffebdf");skin.addColorStop(.43,"#ffe9e2");skin.addColorStop(1,"#ffdfdc");
  c.save();
  c.clip(matte);
  c.fillStyle=skin;
  if(k<.98) {
    c.beginPath();c.moveTo(x-5*slope,outerY-1);
    c.lineTo(outerX,outerY);
    c.quadraticCurveTo(cx,mid,innerX,innerY);
    c.lineTo(ex+slope*4,innerY+3);
    c.lineTo(ex+slope*4,91);c.lineTo(x-slope*5,91);c.closePath();
    c.fill();
  } else c.fill(matte);
  c.restore();
  // Thin almond contour ending in a tapered wing with two short lashes.
  c.beginPath();c.moveTo(outerX-2*slope,outerY-3.4);
  c.quadraticCurveTo(cx,mid-3,innerX,innerY);
  c.quadraticCurveTo(cx,mid+2.5,outerX,outerY+.5);
  c.lineTo(outerX-slope*3,outerY-3.4);
  c.closePath();c.fillStyle="#532846";c.fill();
  c.beginPath();c.moveTo(outerX+slope*4,outerY);
  c.lineTo(outerX-slope*.7,outerY-4.9);
  c.lineTo(outerX+slope*1.3,outerY+.4);c.fill();
}

function paintMouth(c,x,y,yawn) {
  c.save();c.translate(x,y);
  c.beginPath();c.ellipse(0,0,9.5,6.9,0,0,Math.PI*2);
  c.fillStyle="#ffeae5";c.fill();
  if(yawn) {
    c.beginPath();c.ellipse(0,.2,3.8,4.6,0,0,Math.PI*2);
    c.fillStyle="#994661";c.fill();
    c.beginPath();c.ellipse(0,2,2.9,2.15,0,0,Math.PI*2);
    c.fillStyle="#fa939b";c.fill();
  } else {
    c.beginPath();c.moveTo(-5,-.8);c.quadraticCurveTo(0,3.9,5,-1);
    c.lineCap="round";c.lineWidth=1.5;c.strokeStyle="#91475d";c.stroke();
  }
  c.restore();
}

// One small shared overlay atlas. Never sample/read pixels from the active
// surface: the same sprite can be drawn in a photo and a menu in one frame.
export function prepareExpression() {
  if (cells || typeof document==="undefined") return;
  cells=document.createElement("canvas");
  cells.width=WIDTH*(STEPS+2)*SCALE;cells.height=HEIGHT*4*SCALE;
  const c=cells.getContext("2d");
  c.scale(SCALE,SCALE);
  for(let i=0;i<face.length;i++) {
    const row=face[i];
    for(let j=0;j<STEPS+2;j++) {
      c.save();c.translate(WIDTH*j-120,HEIGHT*i-94);
      if (j<STEPS) {
        paintEye(c,row[0],(j+1)/STEPS);
        paintEye(c,row[1],(j+1)/STEPS);
      } else paintMouth(c,row[2],row[3],j>STEPS);
      c.restore();
    }
  }
}

function layer(c,f,i) {
  c.drawImage(cells,i*WIDTH*SCALE,f*HEIGHT*SCALE,WIDTH*SCALE,HEIGHT*SCALE,120,94,WIDTH,HEIGHT);
}

export function drawExpression(c,frame,blink,time,smile=0,yawn=0,gaze=0) {
  const index=frame-4,row=face[index];
  if(!row) return;
  const step=Math.round(clamp(blink)*STEPS);
  c.save();
  if (step && cells) layer(c,index,step-1);
  if (cells && (smile>.01 || yawn>.01)) {
    c.save();c.globalAlpha*=clamp(Math.max(smile,yawn));
    layer(c,index,yawn>.05?STEPS+1:STEPS);
    c.restore();
  }
  if(step<3) {
    // The tiny reflection shifts in the direction of the pet / starlight.
    c.fillStyle="#ffffffd9";
    c.beginPath();
    for(let i=0;i<2;i++) {
      const eye=row[i],x=eye[0]*.33+eye[4]*.67+gaze*2;
      const y=eye[5]+2+Math.sin(time*2.1)*.7;
      const r=1.2+Math.sin(time*4)*.38;
      c.moveTo(x+r,y);c.arc(x,y,r,0,2*Math.PI);
    }
    c.fill();
  }
  const k=Math.pow(Math.max(0,Math.sin(time*2.47)),8);
  if(k>.01) {
    c.globalAlpha*=k;c.fillStyle="#fff5d4";
    c.translate(row[4],row[5]);c.rotate(time*.25);
    c.beginPath();c.moveTo(0,-11);c.lineTo(2,-2);c.lineTo(8,0);
    c.lineTo(2,2);c.lineTo(0,11);c.lineTo(-2,2);c.lineTo(-8,0);
    c.lineTo(-2,-2);c.closePath();c.fill();
  }
  c.restore();
}

// The painted iris remains inside the original eyelash contour even at
// the limits of the look vector. Head, sight line and catch-light pivot
// at different speeds. These two masks are baked with the portrait.
let leftIris,rightIris;
export function eyeMasks(){
  if(leftIris||typeof Path2D==="undefined")return;
  leftIris=new Path2D("M132 112Q140 102 153 110Q156 127 143 124Q135 124 132 112Z");
  rightIris=new Path2D("M173 110Q184 101 193 109Q187 123 180 123Q171 123 173 110Z");
}
export function shiftEyes(c,src,x,y){
  if(!leftIris||Math.abs(x)+Math.abs(y)<.02)return;
  c.save();c.beginPath();c.clip(leftIris);
  c.drawImage(src,.75*src.width,.25*src.height,.25*src.width,.25*src.height,x*2.6,y*1.55,314,314);
  c.restore();c.save();c.clip(rightIris);
  c.drawImage(src,.75*src.width,.25*src.height,.25*src.width,.25*src.height,x*2.6,y*1.55,314,314);
  c.restore();
}
export function drawFeeling(c,a,t){
  if(!a.emotion||a.feel<.03)return;
  const mood=a.emotion,shy=mood==="shy",sad=mood==="sad",angry=mood==="angry",happy=mood==="happy";
  c.save();c.globalAlpha*=a.feel;
  c.lineCap="round";
  if(shy||happy){
    for(let j=-1;j<=1;j+=2){
      c.save();c.translate(162+j*24,127);c.rotate(-.15);
      c.fillStyle="#ff6c7f57";
      c.beginPath();c.ellipse(0,0,10,3.8,0,0,Math.PI*2);c.fill();
      c.strokeStyle="#e0537f98";c.lineWidth=1;
      for(let k=-1;k<=1;k++){
        c.beginPath();c.moveTo(k*4+1,-1.5);c.lineTo(k*4-1,1.9);c.stroke();
      }
      c.restore();
    }
  }
  if(sad||angry){
    c.strokeStyle=angry?"#74415e":"#a3657d";c.lineWidth=angry?2.4:1.65;
    for(let k=-1;k<=1;k+=2){
      c.beginPath();c.moveTo(162+k*13,angry?106:98);
      c.quadraticCurveTo(162+k*21,angry?100:104,162+k*27,angry?100:102);c.stroke();
    }
    c.beginPath();c.ellipse(162.7,130.6,9,6.6,0,0,Math.PI*2);
    c.fillStyle="#ffe9e2";c.fill();c.strokeStyle="#a25567";c.lineWidth=1.45;
    c.beginPath();c.moveTo(158,132);c.quadraticCurveTo(162,angry?130:126,167,132);c.stroke();
    if(sad){
      c.translate(185,123+Math.sin(t*4));
      c.beginPath();c.arc(0,0,2.8,0,Math.PI*2);
      c.fillStyle="#9adeffdc";c.fill();
      c.fillStyle="#fff";c.fillRect(-1,-1.5,1.7,1.7);
    }
  }
  if(mood==="surprise"){
    c.strokeStyle="#8b5571";c.lineWidth=1.5;
    c.beginPath();c.moveTo(130,98);c.quadraticCurveTo(138,92,145,95);c.stroke();
    c.beginPath();c.moveTo(179,95);c.quadraticCurveTo(186,91,192,97);c.stroke();
  }
  c.restore();
}
