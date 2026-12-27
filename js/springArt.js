// Stroke order for the two components of 福. The same skeleton guides
// the brush at the stall and the golden firework over the river.
export const strokes=[
  [[47,27],[65,44]],
  [[24,70],[76,60],[53,99],[22,130]],
  [[54,100],[54,173]],
  [[58,102],[82,124]],
  [[94,37],[174,30]],
  [[101,59],[104,86]],
  [[101,59],[164,53],[160,83]],
  [[104,86],[160,83]],
  [[92,107],[96,171]],
  [[92,107],[177,100],[173,169]],
  [[133,104],[132,166]],
  [[94,138],[174,132]],
  [[96,168],[173,165]]
];
export const mono="stroke='currentColor' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round' fill='none'";
const shapes={
  riddle:`<path d="M40 3v9M27 12h26v6H27zM28 59h24v5H28zM40 64v11m-5-11-2 12m12-12 2 12"/>
  <rect x="10" y="18" width="60" height="41" rx="20" fill="#e64428" fill-opacity=".64"/>
  <ellipse cx="40" cy="38.5" rx="20" ry="20.5"/><ellipse cx="40" cy="38.5" rx="8" ry="20.5"/>
  <path d="m40 26 11 12-11 12-11-12z" fill="#fff1a7"/> `,
  brush:`<path d="m34 11 31 29-30 30L5 41Z" fill="#cf271b"/>
  <path d="M12 41 34 18 53 37M16 46l19 17 18-17M32 32l4 6m-9 5 16-6m-19 9c7 2 16 0 20-4m-10 9 7-1"/>
  <path d="m43 41 23-33q6-6 7 3l-23 35z" fill="#e9aa50"/><path d="M43 41q-7 3-9 15 14-1 16-10Z" fill="#ffedb4"/>`,
  meal:`<path d="M8 44q28 9 64 0-5 19-21 21v5H29v-5Q16 64 8 44Z" fill="#df5641"/>
  <path d="M9 50q28 9 61-1M30 65h21M11 42q3-6 5-7 1-9 8-6 4-9 9-2 8-8 10 0 8-4 11 3 7-3 9 5l5 7q-26 6-57 0Z" fill="#ffe5ac" fill-opacity=".72"/>
  <path d="m23 29 4 5m6-7 2 6m8-6v6m11-3-3 5M32 17q-6-4-1-10m12 12q6-4 1-13M51 23 77 7M56 27l22-12"/>`,
  lion:`<path d="M18 26Q-1 4 22 14l8 6q10-18 20 0l8-6q23-10 4 12M11 46q-9 12 9 12 0 12 20 12T60 58q18 0 9-12" fill="#ed4835"/>
  <circle cx="40" cy="26" r="9"/><path d="m40 20 5 6-5 6-5-6z" fill="#ffec9f"/>
  <circle cx="20" cy="37" r="14" fill="#ffca6e"/><circle cx="60" cy="37" r="14" fill="#ffca6e"/>
  <circle cx="22" cy="37" r="8" fill="#511525"/><circle cx="58" cy="37" r="8" fill="#511525"/>
  <path d="m19 35 2-1m34 1 2-1M26 52q14 5 28 0-14 20-28 0ZM32 44q8-12 16 0-8 9-16 0Z" fill="#f85631"/>`,
  sky:`<path d="M37 74q-9-23 2-35M43 72q2-19 13-22M34 67Q25 51 13 55M20 38q3-11 13-11M31 35q-9 0-11 10M37 27q-6-15-21-12M41 25q5-18 22-14M46 28q15-4 21 5M46 32q12 1 12 9M39 18V4M16 24l-6-2m58 20 5 2M23 62l-6 5M61 54l6 6" />
  <path d="m39 24 3 6 7 2-7 3-3 8-3-8-7-3 7-2z" fill="#ffdfa7"/>`,
  envelope:`<rect x="17" y="6" width="46" height="68" rx="5" fill="#c12324"/><path d="M17 18q23 18 46 0M22 68h36"/><circle cx="40" cy="27" r="6" fill="#ffe590"/><path d="m40 37 12 12-12 12-12-12z"/>`
};
export const glyph=k=>`<svg aria-hidden="true" viewBox="0 0 80 80" ${mono}>${shapes[k]}</svg>`;
export const brushSheet=(n)=>`<svg viewBox="0 0 200 200" id="sp-ink" role="img" aria-label="按笔顺写福字">
  ${strokes.map((points,j)=>`<polyline points="${points.join(" ")}" class="${j<n?"inked":j===n?"lit":""}"/>`).join("")}
  ${strokes[n]?`<circle cx="${strokes[n][0][0]}" cy="${strokes[n][0][1]}" r="5"/>`:""}
</svg>`;
export function dumpling(n) {
  const pleats=Array.from({length:5},(_,i)=>{
    const x=44+28*i,y=23+2.7*(i-2)**2;
    return `<path d="M${x-15},${y+27}q-5-26 8-24t10 20q-1-16 7-22t11 7l-7 22" fill="${i<n?"#ffe8a9":"#865040"}" stroke="${i<n?"#df9e50":"#dfa177"}"/>`;
  }).join("");
  return `<svg class="sp-pleats" viewBox="0 0 200 100" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
  <ellipse cx="100" cy="82" rx="91" ry="10" fill="#451724"/>
  <path d="M16 65Q100 -42 184 65Z" fill="#e8ad5e"/>${pleats}
  <path fill="#fff1c7" stroke="#e0a050" d="M19 57Q33 33 46 49q7-16 24-8 19-16 30-4 18-13 30 3 19-8 26 8 17-7 26 9 21 31-81 29Q-6 88 19 57Z"/>
  <path fill="#f0aa66" d="M15 66Q98 85 185 64Q165 98 40 82Q19 80 15 66Z"/></svg>`;
}
