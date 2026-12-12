// Panoramic inserts shared by the frontispiece, handscroll and technical plates.
// Integer seeds keep the rock strata, trees and brushwork reproducible.
import { rand } from '../src/art';
import { heroesEarly } from '../src/heroes-early';

const f = (n: number) => +n.toFixed(1);
const seq = (n: number, draw: (i: number) => string) => Array.from({length: n}, (_, i) => draw(i)).join('');
export const use = (id: string, transform: string, opacity = 1) =>
  `<use xlink:href="#${id}" transform="${transform}" opacity="${opacity}"/>`;
const stops = (colors: string[]) => colors.map((c, i) => `<stop offset="${f(i*100/(colors.length-1))}%" stop-color="${c}"/>`).join('');
const wash = (id: string, ...colors: string[]) => `<linearGradient id="${id}" x2="0" y2="1">${stops(colors)}</linearGradient>`;
const pool = (id: string, ...colors: string[]) => `<radialGradient id="${id}" cx="34%" cy="27%" r="79%">${stops(colors)}</radialGradient>`;

// The two riders are the film's own SVG drawings, assembled at their neutral pose.
// Body, hip cover and moving parts share definitions. Namespace each wheel separately.
export function riderArt(which: 'default' | 'tang') {
  const hero = heroesEarly().find(h => h.id === which)!;
  const inner = (s: string) => s.replace(/^<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/, '');
  const scope = (s: string, prefix: string) => s.replace(/\bid="([^"]+)"/g, `id="${prefix}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}$1)`);
  const overlay = (s: string) => inner(s).replace(/^<defs>[\s\S]*?<\/defs>/, '');
  const wheels = hero.wheels.map((w, i) => `<g transform="translate(${w.x-w.r} ${w.y-w.r})">${scope(inner(w.svg), `rim${i}-`)}</g>`).join('');
  const pieces = (hero.parts || []).map(p => overlay(p.svg)).join('');
  const body = inner(hero.body) + pieces + (hero.front ? overlay(hero.front) : '');
  return `<g id="rider-${which}" stroke-linecap="round" stroke-linejoin="round">${scope(wheels+body, `${which}-art-`)}</g>`;
}

// A pigment wash with a different outline at every depth. Individual buttresses
// share their foothill colour, so their brush tips dissolve into the river mist.
function rock(id: string, seed: number) {
  const r = rand(seed);
  const rise = (x: number) => 93 - 82 * Math.pow(Math.max(.01, Math.sin(Math.PI*x/186)), 1.95)
    + 6*Math.sin(x*.12+seed) + 3.2*Math.sin(x*.21+seed) + 1.7*Math.sin(x*.57);
  const ridge = Array.from({length: 63}, (_, i) => [i*3, f(rise(i*3)+r()*3-1.5)]);
  const outline = 'M'+ridge.map(p => p.join(' ')).join('L');
  const facets = seq(22, i => {
    const j = 3+i*2 + Math.floor(r()*9), [x,y] = ridge[j];
    const dx = f((x-93)*.38+r()*30-16), h = f((99-y)*(.6+r()*.4));
    return `<path d="M${x} ${y}q${f(dx*.2)} ${f(h*.52)} ${dx} ${h}l${f(5+r()*15)} 4Q${x+6} ${f(y+h*.23)} ${x+5} ${y}Z" fill="${i%3===0?'#efe0aa':'#072b39'}" opacity="${f(.08+r()*.18)}"/>`;
  });
  const wrinkles = seq(72, () => {
    const [x,y] = ridge[3+Math.floor(r()*56)];
    const dx = f((x-95)*.23+r()*16-8), h = f((94-y)*(.18+r()*.72));
    return `M${f(x+r()*3)} ${f(y+2+r()*8)}q${f(dx*.32)} ${f(h*.74)} ${dx} ${h}`;
  });
  const forest = seq(32, () => {
    const [x,y] = ridge[3+Math.floor(r()*56)];
    const h = f(1+r()*4); return `M${x} ${y+1}l1 -${h}l.85 ${h}Z`;
  });
  return `<g id="${id}"><clipPath id="${id}-silhouette"><path d="${outline}V104H0Z"/></clipPath>
  <path d="${outline}V104H0Z" fill="url(#crag)"/>
  <g clip-path="url(#${id}-silhouette)">${facets}<path d="${wrinkles}" fill="none" stroke="#ddce93" stroke-width=".47" opacity=".38"/>
  <path d="M-5 77Q50 91 115 67T191 81V105H-5Z" fill="url(#lowCloud)" opacity=".65"/></g>
  <path d="${outline}" fill="none" stroke="#e1c58c" stroke-width=".72" opacity=".85"/><path d="${forest}" fill="#123f42"/></g>`;
}

function pine() {
  const r=rand(8993);
  const branches=[[-37,-41,-1],[25,-53,1],[-19,-74,-1],[33,-88,1],[-31,-99,-1],[4,-115,1]];
  const tufts = branches.map(([x,y,dir],i) => {
    const needles = seq(30, () => {
      const dx=f((r()-.5)*37), dy=f(-3-r()*10+dx*dx*.021);
      return `M${f(dx*.68)} -1l${f(dx*.39)} ${dy}`;
    });
    return `<path d="M${i<2?-9:0} ${y+23}Q${-dir*4} ${y+7} ${x} ${y}" fill="none" stroke="#273e36" stroke-width="3"/>
    <g transform="translate(${x} ${y}) scale(${f(1.1-i*.06)})"><path d="M-24 1Q-18 -11 -12 -7Q-4 -19 5 -10Q15 -12 23 -1Q8 5 -24 1Z" fill="#143832"/><path d="${needles}" stroke="#6c926e" stroke-width="1.5"/><path d="M-20 -4Q-7 -12 4 -10T23 -2" fill="none" stroke="#ceba76" stroke-width=".9"/></g>`;
  }).join('');
  return `<g id="pine"><path d="M-11 0Q4 -13 -12 -38Q-20 -50 -6 -70L-5 -87L5 -118Q-2 -86 1 -62Q-10 -54 -6 -40Q11 -16 3 0Z" fill="#122e2e" stroke="#998861" stroke-width="1"/>${tufts}</g>`;
}

function pagoda() {
  return `<g id="tower">${seq(5, i => {
    const k=1-i*.112;
    return `<g transform="translate(0 ${-i*24}) scale(${k} 1)"><path d="M-30 0H30L27 -24H-27Z" fill="#754432"/>
      <path d="M-28 -1H28M-29 -20H29" stroke="#d1a965" stroke-width="2.5"/>
      ${seq(7,j=>`<rect x="${j*8-26}" y="-16" width="5" height="11" fill="${j%3?'#f2c378':'#451f23'}"/>`)}
      <path d="M-54 -23Q-25 -19 -15 -35H15Q25 -19 54 -23Q24 -11 -54 -23Z" fill="#1d3d40" stroke="#d5b370" stroke-width="1.1"/>
      <path d="M-54 -23Q-28 -12 0 -17Q26 -12 54 -23L45 -17Q0 -10 -45 -17Z" fill="#a1603c"/>
      <path d="M-54 -24Q-26 -19 -15 -35H15Q26 -19 54 -24M-37 -21Q0 -16 37 -21" stroke="#f6ce7e" stroke-width=".85" fill="none"/>
      <path d="M-41 -18v8m82-8v8" stroke="#d89c59" stroke-width="1"/><circle cx="-41" cy="-10" r="2" fill="#f8ce79"/><circle cx="41" cy="-10" r="2" fill="#f8ce79"/></g>`;
  })}<path d="M-10 -131L0 -146L10 -131Z" fill="#24494a" stroke="#daa960"/><path d="M0 -141V-157" stroke="#dbbe81" stroke-width="1.7"/><circle cy="-153" r="3" fill="#f6cd7c"/></g>`;
}

// Curved petals with a shaded underside, split lip, veins, stamens and pollen.
function bloom() {
  const r=rand(174);
  return `<g id="bloom">${[8,6,5].map((count,row) => seq(count, i => {
    const angle=f(i*360/count+row*19+r()*13-6), scale=f((1-row*.23)*(.94+r()*.17));
    return `<g transform="rotate(${angle}) scale(${scale})"><path d="M0 1C-9 -3 -18 -17 -12 -23Q-9 -27 -4 -26Q0 -29 6 -27Q13 -28 14 -19Q18 -9 0 1Z" fill="url(#petal${row})" stroke="#722e29" stroke-width=".45"/>
    <path d="M-12 -23Q-9 -27 -4 -26Q0 -29 6 -27Q13 -28 14 -19" stroke="#ffdd9b" fill="none" stroke-width="1.15"/>
    <path d="M0 -1Q-7 -8 -6 -19M1 -2Q4 -8 2 -22M1 -2Q9 -10 11 -17" stroke="#f5a47f" stroke-width=".65" opacity=".55" fill="none"/></g>`;
  })).join('')}<circle r="5" fill="#812f24"/>${seq(14,i=>`<g transform="rotate(${i*25.71})"><path d="M0 -2L2 -${5+i%3}" stroke="#e1ad50" stroke-width=".65"/><circle cx="2" cy="-${5+i%3}" r=".85" fill="#ffe19c"/></g>`)}</g>`;
}

function leaf() {
  return `<g id="leaf"><path d="M0 0Q4 -21 19 -26L22 -31L24 -29L40 -38Q37 -7 3 -1Z" fill="url(#foliage)" stroke="#8c9d69" stroke-width=".6"/><path d="M0 1Q18 -10 40 -38Q37 -7 3 -1Z" fill="#173c39" opacity=".48"/><path d="M0 0Q19 -11 40 -38M11 -8Q11 -15 15 -21M19 -15L22 -25M22 -18L31 -19M12 -9L23 -10" fill="none" stroke="#e2c575" stroke-opacity=".6" stroke-width=".75"/></g>`;
}

export function landscapeDefs(riders: ('default'|'tang')[] = []) {
  return `<defs>
  ${wash('crag','#3f7c71','#2b645f','#19494f','#1d4550')}
  ${wash('river','#8aa591','#457976','#204e59','#113843')}
  ${wash('petal0','#f4ad80','#da6548','#a13931','#5b262d')}
  ${wash('petal1','#ffcc8c','#e6875e','#b43f32','#6a2b29')}
  ${wash('petal2','#f5c385','#e99555','#bf5336','#842a27')}
  ${pool('foliage','#a5b577','#3f7961','#214c48','#0a2d32')}
  ${pool('moon','#fff3c5','#f6dba0','#e1af67','#b98144')}
  <radialGradient id="moonMist"><stop stop-color="#f8cb7d" stop-opacity=".67"/><stop offset=".6" stop-color="#d8b96f" stop-opacity=".22"/><stop offset="1" stop-color="#edad58" stop-opacity="0"/></radialGradient>
  <linearGradient id="lowCloud" x2="0" y2="1"><stop stop-color="#bbceac" stop-opacity="0"/><stop offset="1" stop-color="#b8c8a4" stop-opacity=".8"/></linearGradient>
  <linearGradient id="veil"><stop stop-color="#071f2b"/><stop offset=".3" stop-color="#092932" stop-opacity=".91"/><stop offset=".65" stop-color="#102f38" stop-opacity="0"/></linearGradient>
  ${rock('peak-a',72)}${rock('peak-b',119)}${pine()}${pagoda()}${bloom()}${leaf()}
  <g id="cloud"><path d="M0 28Q66 25 82 18Q108 4 127 13C142 -7 185 -3 188 14Q219 8 234 20Q250 26 290 23Q261 36 222 31T143 30Q105 35 0 28Z" fill="#dbc794" opacity=".65"/><path d="M36 26Q66 25 82 18Q108 4 127 13C142 -7 185 -3 188 14Q219 8 234 20Q250 26 290 23M131 17Q180 10 162 20Q149 26 149 19Q150 16 156 17M50 31Q90 39 183 35T302 29" fill="none" stroke="#f4e1a8" stroke-width="1.6"/></g>
${riders.map(riderArt).join('')}
  </defs>`;
}

export function moon(x: number, y: number, radius: number, ornament = false) {
  const ring = ornament ? `<circle r="109" fill="none" stroke="#e9cc84" stroke-width="1" opacity=".8"/><circle r="115" fill="none" stroke="#e9cc84" stroke-width=".4" opacity=".7"/>
    ${seq(72,i=>`<path transform="rotate(${i*5})" d="M0 -110V-${i%6===0?120:113}" stroke="#f0d08c" stroke-width="${i%6===0?1:.55}" opacity=".9"/>`)}` : '';
  return `<g transform="translate(${x} ${y}) scale(${radius/100})"><circle r="240" fill="url(#moonMist)"/><circle r="100" fill="url(#moon)" stroke="#fff2bd" stroke-width="1.2"/>
   <circle r="99.5" fill="url(#paperFibres)" opacity=".7"/>${ring}</g>`;
}

export function ridgeline(seed:number, y:number, width:number, h:number, fill:string, opacity:number) {
  const r=rand(seed); let d=`M-10 ${y}`;
  for(let j=0;j<=14;j++) {
    const x=width*j/14, tip=f(y-h*(.16+r()*.8));
    d+=`Q${f(x-35)} ${tip+10} ${f(x)} ${tip}q25 -5 ${f(width/30)} ${f(h*.25)}`;
  }
  return `<path d="${d}L${width+55} ${y+40}H-10Z" fill="${fill}" opacity="${opacity}"/>`;
}
export function water(width:number, horizon:number, height:number, seed:number, count=100) {
  const r=rand(seed);
  const strokes=seq(count,()=>{
    const x=f(r()*width), y=f(horizon+r()*height), length=f(8+r()*width*.084);
    return `M${x} ${y}q${f(length*.45)} ${f(r()*2-1)} ${length} 0`;
  });
  return `<rect y="${horizon}" width="${width}" height="${height}" fill="url(#river)"/><path d="${strokes}" stroke="#e8ddad" opacity=".42" fill="none" stroke-width=".78"/>`;
}
export function sprig(x:number, y:number, scale:number, angle:number, flip=false) {
  const s=scale;
  const d='M-16 65C26 6 58 32 99 -3C131 -31 192 -9 229 -58M41 27Q67 -6 64 -57M96 1Q153 11 200 38M149 -22Q186 -51 183 -86M186 -30Q225 -19 274 -39';
  const leaves=[[29,32,-67],[52,-17,-87],[63,-34,30],[60,-48,-49],[85,9,62],[92,4,-94],[129,7,110],[142,12,25],[151,-24,-40],[157,-24,21],[183,-54,20],[183,-73,-30],[185,30,73],[210,27,24],[203,-42,112],[223,-27,20],[218,-48,-49],[242,-29,66],[237,-32,-8],[261,-35,15]];
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${flip?-s:s} ${s})">
    <path d="${d}" stroke="#34272a" fill="none" stroke-width="5.5" stroke-linecap="round"/><path d="${d}" stroke="#ad8250" opacity=".7" fill="none" stroke-width="1.5" transform="translate(0 -2)"/>
    ${leaves.map(([a,b,rot],i)=>use('leaf',`translate(${a} ${b}) rotate(${rot}) scale(${f(.5+i%4*.15)})`)).join('')}
    ${[[41,29,1.4],[76,-10,.88],[61,-57,.57],[110,-10,1.2],[161,14,.77],[204,33,.45],[202,-39,.92],[182,-86,.34],[236,-54,.45],[273,-39,.26]].map(([a,b,k],i)=>use('bloom',`translate(${a} ${b}) rotate(${i*43}) scale(${k})`)).join('')}</g>`;
}
export function flock(x:number,y:number,scale:number) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="#f1dfae">${[[5,24,.68],[87,-5,.85],[45,2,1.3],[125,12,.6],[171,-16,.38]].map(([a,b,k])=>`<path transform="translate(${a} ${b}) scale(${k})" d="M-14 -7Q-6 -6 0 -1Q7 -8 14 -4Q6 -5 1 2L6 3L-2 3Q-4 -3 -14 -7Z"/>`).join('')}</g>`;
}

// A continuous hand-painted insert; shared at large scale and under the scroll's gilt edge.
export function paintedValley() {
  return `<svg x="0" y="0" width="282" height="96" viewBox="0 0 846 288" overflow="hidden">
  <rect width="846" height="288" fill="#e2d8b4"/>${moon(232,80,43)}
  ${ridgeline(45,225,846,170,'#819a84',.4)}${ridgeline(12,243,846,139,'#507767',.45)}
  ${use('peak-b','translate(260 26) scale(1.9 2.04)',.76)}${use('peak-a','translate(45 129) scale(1.9 1.14)',.83)}
  ${use('cloud','translate(205 131) scale(.87)',.84)}${use('cloud','translate(480 171) scale(.73)',.6)}
  ${water(846,229,59,55,85)}${use('peak-b','translate(537 127) scale(2 1.22)')}
  <path d="M0 259Q82 193 173 235L312 269L0 285ZM846 247Q735 216 655 251Q591 268 485 271H846Z" fill="#20534d"/>
  ${use('tower','translate(677 237) scale(.74)')}${use('pine','translate(737 248) scale(.71)')}${use('pine','translate(777 235) scale(.55)')}
  ${use('pine','translate(87 246) scale(1.02)')}${use('pine','translate(137 244) scale(.7)')}
  ${flock(246,109,.6)}<path d="M348 260q20 4 57 -3l-8 9h-39Z" fill="#523831"/><path d="M372 260v-38l19 31h-19" fill="#efe0bf" stroke="#806042" stroke-width="1.3"/>
  <rect width="846" height="288" fill="url(#paperFibres)"/></svg>`;
}
