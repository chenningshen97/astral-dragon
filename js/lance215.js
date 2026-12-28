// The dragon from the spear film becomes the jewel socket of the celestial
// lance. The plate includes the two flares and the engraved shock front.
const {sin,cos,PI,min,max}=Math;
function smooth(t,a,b) {
  const u=min(1,max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
}

function light(c,img,x,y,w,h,amber) {
  c.drawImage(img,amber?512:0,448,512,320,x-w,y-h,w*2,h*2);
}

function spark(c,x,y,w,h) {
  c.beginPath();
  c.moveTo(x-w,y);
  c.quadraticCurveTo(x,y,x,y-h);
  c.quadraticCurveTo(x,y,x+w,y);
  c.quadraticCurveTo(x,y,x,y+h);
  c.quadraticCurveTo(x,y,x-w,y);
  c.fill();
}

// Reuse the same projected cross sections for all four bands.
const xPos=new Float32Array(21), yPos=new Float32Array(21);
const depth=new Float32Array(21), width=new Float32Array(21);
// Both halves of the spiralling bow wave are under Lumi. The near
// ribbon passes over the lance and narrows as it crosses the dragon.
function stream(c,img,t,side,near,radius,travel,vivid) {
  const phase=side*3.42+6.4*t, turns=7.93;
  const start=near?0:PI;
  for(let lap=-2;lap<2;lap++){
    const lo=max(0,(start+phase+2*PI*lap)/turns);
    const hi=min(1,(start+PI+phase+2*PI*lap)/turns);
    if(hi<=lo)continue;
    for(let i=0;i<=20;i++){
      const f=lo+(hi-lo)*i/20;
      const a=f*turns-phase;
      const k=max(0,sin(f*PI));
      const r=(.21+.79*k**.65)*radius*(1-f*.52);
      xPos[i]=-404+f*732-.29*r*sin(a)+travel*f;
      depth[i]=cos(a);
      yPos[i]=r*depth[i];
      width[i]=(near?14:24)*sin(i*PI/20)*k;
    }
    for(let j=0;j<(vivid?4:2);j++){
      c.beginPath();
      const band=j===0?1:j===1 ? .36 : .1;
      for(let i=0;i<=40;i++){
        const k=i<=20?i:40-i;
        const spread=width[k]*((i>20?-band:band)-j*.47);
        c.lineTo(xPos[k],yPos[k]+j*5*depth[k]+spread);
      }
      c.fillStyle=j===0?(near?'#0a8f9ba9':'#045593b3'):j===1?'#26ffe6':j===2?'#eefff1':'#ffe79e';
      c.fill();
    }
    if(!vivid)continue;
    c.save();
    c.globalCompositeOperation='lighter';
    c.globalAlpha*=.58;
    for(let i=3;i<20;i+=3) {
      const x=xPos[i],y=yPos[i]+7*depth[i];
      const w=width[i]/(near?14:24)*min(1,(hi-lo)*3);
      light(c,img,x,y,77*w,61*w,false);
      if(i%2===0){
        c.fillStyle='#fffada';
        spark(c,x,y,9*w,10*w);
      }
    }
    c.restore();
  }
}
export function paintLance(c,art,t,front,detail,lite) {
  const img=art.lance215;
  if(!img || t<0 || t>=1)return;
  const vivid=!lite&&detail>.5;
  const thrust=smooth(t,0,.145);
  const fly=smooth(t,.42,.74);
  const travel=-170*(1-thrust)+t*90-24+fly*366;
  const fade=(1-smooth(t,.58,1))*(lite ? .66 : 1);
  const shimmer=fade*(1-smooth(t,.48,.76));
  const radius=(1.25-thrust*.17+fly*.5)*207;
  c.save();
  c.translate(0,-34+11*t);
  c.rotate(-.41+.067*t);
  if(!front){
    // At the strike the two sigils peel off the tip in the wake of the lance.
    c.globalAlpha=fade;
    light(c,img,0,0,470,204,false);
    light(c,img,156,0,245,142,false);
    if(vivid){
      for(let i=0;i<2;i++){
        const u=smooth(t,i*.08,.82+i*.1);
        const r=75+u*181;
        c.save();
        c.translate(90-u*(i?215:396),0);
        c.scale(.46,1);
        c.rotate(i?t*2:-t*2);
        c.globalAlpha=.83*fade*(1-u);
        c.drawImage(img,1120,448,320,320,-r,-r,r*2,r*2);
        c.restore();
      }
    }
    c.globalAlpha=fade;
    stream(c,img,t,0,false,radius,travel*.53,vivid);
    if(vivid)stream(c,img,t,1,false,radius*.88,travel*.53,vivid);
    c.globalAlpha=shimmer;
    c.drawImage(img,0,0,1536,448,travel-384,-112,768,224);
    c.globalAlpha=fade;
    stream(c,img,t,0,true,radius,travel*.53,vivid);
    if(vivid)stream(c,img,t,1,true,radius*.88,travel*.53,vivid);
    c.globalCompositeOperation="lighter";
    const x=travel+362;
    c.globalAlpha=shimmer;
    light(c,img,x,0,116,74,false);
    light(c,img,travel+127,-17,56,14,true);
    c.fillStyle='#ffffec';
    spark(c,x,0,133,18);
    c.save();
    c.translate(x,0);
    c.rotate(.72+1.89*t);
    spark(c,0,0,38,48);
    c.restore();
    if(!lite){
      c.globalAlpha=shimmer*.85;
      const s=6+33*(1-thrust);
      light(c,img,0,0,584,s,false);
      spark(c,0,0,541,s*.24);
    }
  }else{
    c.globalAlpha=fade;
    const n=lite?9:min(66,Math.ceil(detail*52));
    for(let i=0;i<n;i++){
      const u=(t*1.5+i*.61803)%1;
      const a=i*2.4+4*t;
      const x=770*u-385;
      const y=cos(a)*(53+164*(.5+.5*sin(i*1.41)))*(1.2-u*.52);
      const clear=smooth(x*x+y*y,45*45,92*92);
      if(!clear)continue;
      const p=sin(PI*u);
      c.globalAlpha=fade*p*clear;
      c.fillStyle=i%3?'#d5fffd':'#ffdd88';
      if(i%5===0){
        light(c,img,x,y,34,20,i%3===0);
        spark(c,x,y,16*p,10*p);
      }else if(i%3===1){
        const w=(20+19*cos(i))*p;
        c.beginPath();c.moveTo(x-w,y+6);
        c.lineTo(x-.18*w,y+.45);c.lineTo(x+w,y-7);
        c.lineTo(x+.4*w,y+1);c.closePath();
        c.fillStyle=i%2?'#05afbc':'#075694';c.fill();
        c.lineWidth=.9;c.strokeStyle=i%2?'#96fff2':'#ffe18e';c.stroke();
      }else spark(c,x,y,(27+23*cos(i))*p,1.45+.91*cos(i*9.23));
    }
  }
  c.restore();
}
