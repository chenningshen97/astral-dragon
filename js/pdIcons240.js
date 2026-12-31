// Tiny engraved stamps on each care button. Paths are prepared once.
const data=[
 "M-6 12L-16 0Q-17 -6 -12 -4L-8 1V-13Q-6 -17 -3 -13V-4V-15Q0 -20 2 -15V-4V-13Q6 -17 7 -11V-2L8 -7Q11 -11 12 -5V3Q11 17 0 17Q-5 16 -6 12Z",
 "M-14 0L-15 -13L-6 -8Q0 -11 6 -8L15 -13L14 0Q19 15 0 15Q-19 15 -14 0ZM-10 2L-6 0L-4 2M4 2L7 0L10 2M-3 8Q0 12 3 8",
 "M-16 6Q0 22 16 6M-9 0Q-7 -9 -11 -14M-2 -1Q0 -10 -4 -15M5 -1Q7 -10 3 -15M11 0Q13 -8 9 -13",
 "M0 13Q-25 -3 -13 -12Q-6 -16 0 -8Q6 -16 13 -12Q25 -3 0 13ZM-17 8Q-14 15 -4 18M17 8Q14 15 4 18",
 "M-18 1H18Q15 15 0 15Q-15 15 -18 1ZM-12 0Q-12 -11 -4 -9Q-11 -20 2 -13M-3 -1Q-3 -12 5 -9Q13 -9 13 0M-7 17H7",
 "M-5 -15C-29 1 -5 27 13 9C-1 15 -14 -1 -5 -15ZM2 -13H13L2 -2H13",
 "M-11 -2A9 9 0 1 0 7 -2A9 9 0 1 0 -11 -2M4 -11A5 5 0 1 0 14 -11A5 5 0 1 0 4 -11M10 9A3 3 0 1 0 16 9A3 3 0 1 0 10 9",
 "M-14 -5Q3 -21 12 -13Q15 -11 13 -8L-9 8Q-15 14 -17 9L-14 5L6 -10M0 5L5 12M4 2L9 9M8 -1L13 6M12 -4L17 3"
];
let symbols;
export function spirits(c,i,x,y,color){
 if(typeof Path2D==="undefined")return;
 if(!symbols)symbols=data.map(d=>new Path2D(d));
 c.save();c.translate(x,y);c.lineWidth=1.85;c.lineCap=c.lineJoin="round";
 c.fillStyle=color+"20";c.strokeStyle=color;c.fill(symbols[i]);c.stroke(symbols[i]);c.restore();
}
