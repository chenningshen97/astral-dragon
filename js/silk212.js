// The edge and the ink behind it travel on the same sampled sword path.
// Columns: shadow, pigment, reflected light, white point, contrasting silk.
const dyes = {
  frost: ["#142984","#087efb","#57eaff","#f5ffff","#ddbcff"],
  bell:  ["#085577","#0cb5ae","#53ffe0","#fffdec","#ffa1bd"],
  flame: ["#431479","#e51957","#ff9822","#fffad0","#e679ff"],
  night: ["#100e47","#4830d4","#7d9fff","#f7ffff","#eda1ff"],
  rose:  ["#721045","#eb124b","#ff8b78","#fff7ca","#ffb5e2"],
  moon:  ["#0a1647","#265adc","#74ecff","#f8ffff","#c3a1ff"],
  ember: ["#43112e","#ce2742","#ff8422","#fff2a2","#ffce41"]
};
const {sin,cos,PI,min,atan2}=Math;
const glow = Object.create(null);
export function bakeSilk(){
  if(glow.frost)return;
  for(const id in dyes){
    const cv=document.createElement("canvas");
    cv.width=cv.height=120;
    const c=cv.getContext("2d"),p=dyes[id];
    const g=c.createRadialGradient?.(60,60,0,60,60,60);
    if(!g)continue;
    g.addColorStop(0,p[3]);
    g.addColorStop(.09,p[2]+"f0");
    g.addColorStop(.28,p[1]+"b0");
    g.addColorStop(.58,p[1]+"42");
    g.addColorStop(1,p[1]+"00");
    c.fillStyle=g;c.fillRect(0,0,120,120);glow[id]=cv;
  }
}

// Only the normals are displaced. This keeps both points of a cut pinned,
// even where the path doubles back during a spinning strike.
const shifts=new Float32Array(49);
function band(c,x,y,dx,dy,l,r,col,a,outer,inner,wave=0,phase=0){
  c.globalAlpha=a;c.fillStyle=col;c.beginPath();
  for(let i=l;i<=r;i++){
    const t=(i-l)/(r-l);
    const z=outer+(wave?wave*sin(phase+t*6)*sin(t*PI):0);
    shifts[i]=z;
    c.lineTo(x[i]+dx[i]*z,y[i]+dy[i]*z);
  }
  for(let i=r;i>=l;i--){
    const z=shifts[i]+(inner-outer)*min(1,(i-l)/6,(r-i)/4);
    c.lineTo(x[i]+dx[i]*z,y[i]+dy[i]*z);
  }
  c.fill();
}
function point(c,x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.moveTo(x,y-h);
  c.quadraticCurveTo(x+.07*w,y-.1*h,x+w,y);
  c.quadraticCurveTo(x+.07*w,y+.1*h,x,y+h);
  c.quadraticCurveTo(x-.07*w,y+.1*h,x-w,y);
  c.quadraticCurveTo(x-.07*w,y-.1*h,x,y-h);c.fill();
}

function petal(c,x,y,angle,r,p){
  c.save();c.translate(x,y);c.rotate(angle);
  c.fillStyle=p[4];c.beginPath();c.moveTo(-r,0);
  c.quadraticCurveTo(-.2*r,-r,r,-.29*r);
  c.lineTo(.68*r,0);c.lineTo(r,.23*r);
  c.quadraticCurveTo(0,r,-r,0);c.fill();
  c.fillStyle=p[3];c.beginPath();c.moveTo(-r,0);
  c.quadraticCurveTo(-.12*r,-.72*r,r,-.29*r);
  c.quadraticCurveTo(.12*r,-.47*r,-r,0);c.fill();c.restore();
}

// Backwash from a moving edge curls into tapered, bifurcating flames.
function tongues(c,x,y,dx,dy,n,p,t,a,level){
  for(let j=0;j<level;j++){
    const i=n-3-(j*11%(n-15));
    const k=i-4-j%4,l=k-4;
    const f=.6+.6*sin(j*7+t*5)**2;
    const side=j%4===1?1:-1;
    const end=side*(1.1+.86*f);
    c.globalAlpha=a*(.52+.43*f/1.2);
    c.fillStyle=j%2?p[2]:p[1];c.beginPath();c.moveTo(x[i],y[i]);
    c.bezierCurveTo(x[i-2]+dx[i-2]*end,y[i-2]+dy[i-2]*end,
      x[k]+dx[k]*side*.54,y[k]+dy[k]*side*.54,x[l]+dx[l]*end,y[l]+dy[l]*end);
    c.quadraticCurveTo(x[k]+dx[k]*side*.32,y[k]+dy[k]*side*.32,x[k],y[k]);
    c.fill();
    c.fillStyle=p[3];c.beginPath();c.moveTo(x[i],y[i]);
    c.quadraticCurveTo(x[i-1]+dx[i-1]*side*.87,y[i-1]+dy[i-1]*side*.87,
      x[k]+dx[k]*side*.8,y[k]+dy[k]*side*.8);
    c.lineTo(x[i-1],y[i-1]);c.fill();
  }
}

function scatter(c,id,x,y,dx,dy,n,t,a,count){
  const p=dyes[id];
  const cold=id==="frost",bloom=id==="rose"||id==="bell",stars=id==="night";
  let lastX=0,lastY=0;
  for(let j=0;j<count;j++){
    const i=stars?Math.round((j+1)*n/(count+1)):6+(j*17)%(n-10);
    const side=stars?1:j%3===1?-1:1;
    const z=side*(.68+(stars?.38+.26*cos(j*2.8):.66*sin(j*1.37)**2)+.84*t);
    const px=x[i]+dx[i]*z,py=y[i]+dy[i]*z;
    const r=(1-t*.64)*(2.9+3.8*sin(j*5.1)**2);
    c.globalAlpha=a*(.63+.35*sin(j+t*7)**2);
    if(stars){
      if(j){
        c.strokeStyle=p[4];c.lineWidth=.9;
        c.beginPath();c.moveTo(lastX,lastY);c.lineTo(px,py);c.stroke();
      }
      lastX=px;lastY=py;
      point(c,px,py,.82*r,1.22*r,p[3]);
    }else if(bloom){
      petal(c,px,py,j*2.71+3*t,r*1.2,p);
    }else{
      c.save();c.translate(px,py);
      c.rotate(atan2(y[i]-y[i-1],x[i]-x[i-1])+.62*sin(j*4+t*3));
      if(cold){
        c.fillStyle=p[2];c.beginPath();c.moveTo(-r*1.67,0);
        c.lineTo(0,-r*.69);c.lineTo(r*1.67,0);c.lineTo(0,.69*r);c.fill();
        c.fillStyle=p[3];c.beginPath();c.moveTo(-r*1.67,0);
        c.lineTo(0,-r*.69);c.lineTo(r*.95,0);c.fill();
      }else point(c,0,0,1.93*r,.38*r,j%2?p[3]:p[2]);
      c.restore();
    }
  }
}

// No animation-time bitmaps, gradients, RNG or node allocation. The near pass
// only draws a narrow reflection, so enemies still read through the slash.
export function silk(c,id,x,y,dx,dy,t,a,level,front=false){
  const n=x.length-1,p=dyes[id],light=glow[id];
  const moon=id==="moon",hot=id==="ember"||id==="flame",rose=id==="rose"||id==="bell";
  const phase=2.6*t+(rose?1.8:0),k=6+level;
  c.save();c.globalCompositeOperation="source-over";
  if(!front){
    if(light){
      c.globalAlpha=.35*a;
      for(let i=7;i<n;i+=4){
        const size=(id==="ember"?66:moon?44:37)*sin(i*PI/n)**.62;
        c.drawImage(light,x[i]-size,y[i]-size,2*size,2*size);
      }
    }
    band(c,x,y,dx,dy,0,n,p[1],a*.29,.72,-1.52,.31,phase);
    band(c,x,y,dx,dy,0,n,p[0],a*.83,.41,-.94,moon?.15:.28,phase);
    if(hot&&light)tongues(c,x,y,dx,dy,n,p,t,a,5+level);
    band(c,x,y,dx,dy,0,n,p[1],a*.85,.34,-.7,.16,phase);
    band(c,x,y,dx,dy,0,n,p[2],a*.89,.29,-.19,.09,phase);
    if(rose){
      // A pale gold thread weaves from one side of the red silk to the other.
      band(c,x,y,dx,dy,1,n-1,p[3],a*.85,-.68,-.78,.94,phase);
      band(c,x,y,dx,dy,1,n-3,p[4],a*.89,-1.12,-1.36,.64,phase);
    }else if(moon){
      band(c,x,y,dx,dy,0,n-8,p[0],a*.74,-1.02,-1.79,.23,phase);
      band(c,x,y,dx,dy,4,n-3,p[4],a*.82,-1.35,-1.52,.38,phase);
    }else{
      band(c,x,y,dx,dy,1,n-6,p[4],a*.93,-.92,-1.06,.42,phase);
      band(c,x,y,dx,dy,9,n-3,p[2],a*.77,-.56,-.71,.14,phase);
    }
    band(c,x,y,dx,dy,4,n-2,p[2],a*.79,.63,.69,.2,phase);
    if(level>1)band(c,x,y,dx,dy,12,n-1,p[3],a*.84,1.12,1.18,.18,t*4);
    if(light)scatter(c,id,x,y,dx,dy,n,t,a,k);
  }
  band(c,x,y,dx,dy,front?10:0,n,p[3],a,.22,moon?-.11:-.04,.05,phase);
  if(!front&&light){
    c.globalCompositeOperation="lighter";
    band(c,x,y,dx,dy,5,n,p[2],a*.34,.42,-.34,.1,phase);
    const f=(.56+.37*(1-(1-t)**2))*n,i=f|0;
    const px=x[i]+(x[i+1]-x[i])*(f-i),py=y[i]+(y[i+1]-y[i])*(f-i);
    const scale=(.82+.09*level)*(1-.4*t),r=(hot?62:45)*scale;
    c.globalAlpha=a*.94;
    c.drawImage(light,px-r,py-r,r*2,r*2);
    point(c,px,py,17*scale,10*scale,p[3]);
    point(c,px,py,4*scale,18*scale,p[2]);
  }
  c.restore();
}
