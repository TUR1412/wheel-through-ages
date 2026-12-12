// Shared, self-contained vector materials for the documentation illustrations.
// All imagery is paths, gradients and patterns: no network fonts or raster links.
import { paintedValley } from './doc-landscape';

export const fmt = (n: number) => Number(n.toFixed(2));
export const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const hash = (n: number) => { const v = Math.sin(n * 127.13 + 17.91) * 43758.54; return v - Math.floor(v); };
export function materials() {
  const linear = (id: string, colors: string[], axis = 'x1="0%" y1="0%" x2="100%" y2="65%"') => `<linearGradient id="${id}" ${axis}>${colors.map((c,i)=>`<stop offset="${fmt(i/(colors.length-1)*100)}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const vertical = 'x1="0%" y1="0%" x2="0%" y2="100%"';
  return `<defs>
${linear('wall',['#102d36','#285450','#0c2934'])}
${linear('lacquer',['#42635c','#1a3b40','#112d35','#233d3c'])}
${linear('gold',['#685233','#e5c98d','#fff0c3','#ac8246','#dfbb77','#655132'])}
${linear('goldV',['#fff0c3','#cba460','#917143','#efdaa3','#a17a40','#4d402c'],vertical)}
${linear('bronze',['#314c49','#8f9469','#dcc795','#6a805f','#253e40'])}
${linear('jade',['#d8ddbd','#92b7a0','#477d76','#214d52','#709787','#173d43'])}
${linear('jadeSide',['#315657','#183a40','#081f2b'],vertical)}
${linear('porcelain',['#fff3d8','#d4dcc7','#a0c0b1','#427671','#1d4c52'])}
${linear('ivory',['#657f73','#b5c5aa','#f7edcc','#d0d4b3','#779786','#46665e'])}
${linear('paper',['#8b7956','#d3c39b','#fbefd1','#eee3bd','#ab976c'],vertical)}
${linear('paperTop',['#f3e8c9','#ddd1ad','#f9edce','#c6b58a'])}
${linear('red',['#f1c39b','#ce7b57','#983f35','#6b302f','#a85c48','#3c2428'])}
${linear('redSide',['#9c4d3a','#5f2c29','#301e23'],vertical)}
${linear('silk',['#a98c51','#e0c380','#f2d69b','#a08a55','#4b5b50'],vertical)}
${linear('blueSilk',['#537b7c','#a2b4a3','#507c7b','#214d54','#132f3c'],vertical)}
${linear('ink',['#071923','#23464c','#0a202c'],vertical)}
<radialGradient id="light" cx="69%" cy="25%" r="76%"><stop stop-color="#d5ce97" stop-opacity=".24"/><stop offset="1" stop-color="#08232e" stop-opacity="0"/></radialGradient>
<radialGradient id="glaze" cx="29%" cy="23%" r="78%"><stop stop-color="#fff8de" stop-opacity=".82"/><stop offset=".3" stop-color="#e4ebca" stop-opacity=".22"/><stop offset=".7" stop-color="#72aaa0" stop-opacity=".05"/><stop offset="1" stop-color="#153d44" stop-opacity=".48"/></radialGradient>
<radialGradient id="pearl" cx="31%" cy="25%" r="75%"><stop stop-color="#fff7d9"/><stop offset=".4" stop-color="#e3dbb3"/><stop offset=".8" stop-color="#819d85"/><stop offset="1" stop-color="#36585c"/></radialGradient>
<pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 1H6M1 0V6" stroke="#f6e5bc" stroke-opacity=".07" stroke-width=".55"/><path d="M0 4H6M4 0V6" stroke="#102d35" stroke-opacity=".11" stroke-width=".6"/></pattern>
<pattern id="paperFibres" width="61" height="49" patternUnits="userSpaceOnUse"><path d="M3 6l7-2m9 9l13-1m20 28l7-1m-47-4l12-2m10 8l6-2" stroke="#76684d" stroke-opacity=".13" stroke-width=".45"/><path d="M6 20l9-1m20-9l14-1m-27 35l6-1" stroke="#fff8e1" stroke-opacity=".5" stroke-width=".55"/></pattern>
<filter id="ground" x="-30%" y="-120%" width="160%" height="340%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="smallShadow" x="-20%" y="-30%" width="150%" height="180%"><feGaussianBlur in="SourceAlpha" stdDeviation="2"/><feOffset dx="1.5" dy="3"/><feComponentTransfer><feFuncA type="linear" slope=".4"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>`;
}
export function flecks(x:number,y:number,w:number,h:number,n=65,seed=0,color='#d7d9b4') {
  return Array.from({length:n},(_,i)=>{const xx=x+hash(seed+i*2)*w,yy=y+hash(seed+i*2+1)*h;return `<path d="M${fmt(xx)} ${fmt(yy)}l${fmt(1+hash(i+71)*3)} ${fmt(-.7+hash(i+12)*1.4)}" stroke="${color}" stroke-opacity="${fmt(.12+hash(i+4)*.15)}" stroke-width=".5"/>`;}).join('');
}
export function groundShadow(x:number,y:number,rx:number,ry:number) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#02131c" opacity=".64" filter="url(#ground)"/>`;
}
export function frame(width:number,height:number) {
  return `<rect x="10" y="10" width="${width-20}" height="${height-20}" rx="9" fill="none" stroke="url(#gold)" stroke-width="1.8" opacity=".7"/><rect x="16" y="16" width="${width-32}" height="${height-32}" rx="6" fill="none" stroke="#c7c79a" stroke-opacity=".22" stroke-width=".6"/>${[26,width-26].flatMap(x=>[26,height-26].map(y=>`<g transform="translate(${x} ${y}) scale(${x===26?1:-1} ${y===26?1:-1})"><path d="M-9 5V-9H5M-5 9V-5H9" fill="none" stroke="url(#goldV)" stroke-width="1.1"/><circle r="1.5" fill="#e0c68d"/></g>`)).join('')}`;
}
export function feather(x:number,y:number,angle:number,scale=1,tone='ivory') {
  const left='M0 0C-24 -34 -33 -105 -6 -169Q1 -184 8 -194C14 -143 36 -83 0 0Z';
  let vanes='';
  for(let i=0;i<52;i++){
    const t=(i+1)/54,yy=-186*t,bend=7*t*t,w=Math.sin(t*Math.PI)*24*(1-.3*t);
    for(const side of [-1,1]){
      const endX=bend+side*w,endY=yy-10+Math.sin(i*.6)*1.3;
      vanes+=`<path d="M${fmt(bend)} ${fmt(yy+4)}Q${fmt(bend+side*w*.5)} ${fmt(yy-4)} ${fmt(endX)} ${fmt(endY)}l${fmt(-side*.8)} -1.5Q${fmt(bend+side*w*.48)} ${fmt(yy-6)} ${fmt(bend)} ${fmt(yy+2)}Z" fill="${i%3===0?'#edf1d2':i%3===1?'#6b8c79':'#ced7b8'}" opacity="${i%3===1?.42:.55}"/>`;
    }
  }
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"><path d="${left}" fill="#071a23" opacity=".35" transform="translate(2.5 5)"/><path d="${left}" fill="url(#${tone})" stroke="#e3d9af" stroke-width=".7"/>${vanes}<path d="M0 9Q5 -71 8 -193" fill="none" stroke="#476858" stroke-width="3.2"/><path d="M-.5 6Q3.5 -77 7 -191" fill="none" stroke="#eee7c7" stroke-width="1.4"/><path d="M-5 -17Q-17 -80 -2 -140" fill="none" stroke="#fff8da" stroke-opacity=".22" stroke-width="2.5"/></g>`;
}
export function wheel(x:number,y:number,scale=1) {
  let petals='',inlay='',beads='';
  for(let i=0;i<12;i++) {
    const angle=i*30;
    petals+=`<g transform="rotate(${angle})"><path d="M-8 -34C-20 -52 -27 -83 -9 -93Q1 -96 9 -93C27 -83 20 -52 8 -34Z" fill="url(#jade)" stroke="url(#goldV)" stroke-width="1.2"/><path d="M0 -40C-10 -56 -15 -77 -2 -86C10 -80 13 -59 0 -40Z" fill="url(#glaze)"/><path d="M0 -41Q-1 -66 0 -86M0 -58l-8 -8M0 -65l8 -9" stroke="#d3d1aa" stroke-opacity=".65" stroke-width=".75" fill="none"/></g>`;
    inlay+=`<g transform="rotate(${angle})"><path d="M-5 -106q5-6 10 0q-5 6-10 0" fill="#345b54" stroke="#f4dfab" stroke-width=".8"/></g>`;
  }
  for(let i=0;i<64;i++){const a=i*Math.PI/32;beads+=`<circle cx="${fmt(Math.cos(a)*114)}" cy="${fmt(Math.sin(a)*114)}" r="${i%4===0?1.8:1.1}" fill="url(#pearl)"/>`;}
  return `<g transform="translate(${x} ${y}) scale(${scale})"><circle cy="8" r="122" fill="#071d27"/><circle cy="4" r="122" fill="url(#bronze)"/><circle r="122" fill="url(#gold)"/><circle r="118" fill="#173a42" stroke="#f0e0b2" stroke-width=".9"/>${beads}<circle r="110" fill="url(#goldV)"/><circle r="100" fill="#102e39" stroke="#e1cd96" stroke-width="1.1"/>${inlay}${petals}<circle r="36" fill="url(#gold)"/><circle r="29" fill="url(#jade)" stroke="#ede2ba" stroke-width="1.5"/><circle r="24" fill="url(#glaze)"/>${[0,60,120,180,240,300].map(a=>`<g transform="rotate(${a})"><path d="M0 -5C-13 -10 -13 -23 0 -25C13 -23 13 -10 0 -5Z" fill="url(#goldV)" stroke="#ac9668" stroke-width=".4"/></g>`).join('')}<circle r="8" fill="url(#pearl)"/><path d="M-109 -43A117 117 0 0 1 39 -110" stroke="#fff1c7" stroke-width="2.1" fill="none" opacity=".85"/><path d="M110 39A117 117 0 0 1 -38 110" stroke="#0d2b33" stroke-width="2.2" fill="none" opacity=".8"/></g>`;
}
export function ribbon(x:number,y:number,scale=1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0 20C83 -18 152 58 246 15C301 -9 353 -10 406 14L398 32C342 6 303 10 249 35C153 75 82 0 7 43Z" fill="#071d25" opacity=".34" transform="translate(0 5)"/><path d="M0 20C83 -18 152 58 246 15C301 -9 353 -10 406 14L398 32C342 6 303 10 249 35C153 75 82 0 7 43Z" fill="url(#blueSilk)"/><path d="M2 22C83 -15 153 60 247 17C300 -6 352 -8 404 16M7 40C83 0 153 72 249 32C300 10 352 6 399 30" stroke="#d6cca3" stroke-width="1" opacity=".7" fill="none"/><path d="M8 29C84 -7 154 66 249 24C300 0 353 0 402 22" stroke="#dce5be" stroke-width="2" opacity=".2" fill="none"/></g>`;
}
export function scroll(x:number,y:number,scale=1) {
  const face='M-151 -62Q-127 -84 -104 -62L123 -46Q141 -60 159 -37L151 70Q131 50 109 68L-127 57Q-147 68 -162 45Z';
  const fibres=Array.from({length:7},(_,i)=>`<path d="M-132 ${56+i*.9}Q-8 ${59+i*.9} 111 ${67+i*.8}" fill="none" stroke="${i%2?'#77674b':'#f0e5c4'}" stroke-width=".65"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="${face}" fill="#061f29" opacity=".5" transform="translate(4 9)"/><path d="${face}" fill="url(#paper)" stroke="#cdb67e" stroke-width="1"/>${fibres}<path d="M-134 -60L123 -42L111 57L-141 47Z" fill="url(#paperTop)"/><g transform="translate(-129 -55) skewY(4) scale(.88 .94)">${paintedValley()}<rect width="282" height="96" fill="url(#paperFibres)"/></g><path d="M-146 -69Q-165 -70 -163 -47L-175 40Q-169 64 -150 58Q-132 50 -140 28L-129 -50Q-128 -68 -146 -69Z" fill="url(#paperTop)" stroke="#d8c49a"/><path d="M-149 -62L-161 34Q-159 49 -149 49" fill="none" stroke="#f9efd0" stroke-width="4" opacity=".7"/><path d="M-141 -56L-151 31Q-146 46 -153 56" fill="none" stroke="#877653" stroke-width="1.2"/><ellipse cx="-153" cy="56" rx="13" ry="5" fill="#8b7652" transform="rotate(-12 -153 56)"/><ellipse cx="-153" cy="55" rx="8" ry="3" fill="#eadcb4"/><g transform="rotate(6 149 13)"><rect x="146" y="-64" width="11" height="139" rx="5" fill="url(#gold)"/><ellipse cx="151" cy="-61" rx="10" ry="6" fill="url(#jade)" stroke="#e1c587"/><ellipse cx="151" cy="75" rx="10" ry="6" fill="url(#jade)" stroke="#e1c587"/></g><path d="M-131 -61L120 -44" stroke="#fff5da" stroke-width="2" opacity=".72"/><path d="M-140 48L109 65" stroke="#584b36" stroke-width="1.1" opacity=".6"/></g>`;
}
export function book(x:number,y:number,scale=1) {
  let pages='';for(let i=0;i<9;i++)pages+=`<path d="M-105 ${21+i*1.35}L63 ${45+i*1.05}L105 ${27+i*1.1}" stroke="${i%2?'#a08d65':'#eee2bb'}" fill="none" stroke-width=".8"/>`;
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-113 14L62 41L111 20L112 46L62 67L-115 38Z" fill="#122f37" stroke="#789082"/><path d="M-106 13L61 38L104 22L105 43L62 60L-107 35Z" fill="url(#paper)"/>${pages}<path d="M-116 -11L54 13L116 -7L112 23L63 44L-113 18Z" fill="url(#blueSilk)" stroke="#a0b4a0" stroke-width="1.2"/><path d="M-116 -11L54 13L116 -7L-52 -31Z" fill="url(#jadeSide)"/><path d="M-116 -11L54 13L116 -7L-52 -31Z" fill="url(#weave)"/><path d="M-104 -13L53 9L101 -7L-52 -27Z" fill="none" stroke="#b7b48d" stroke-width=".65"/><path d="M-111 -9L-108 13L65 39" fill="none" stroke="#e2d4a6" stroke-opacity=".45"/><path d="M26 -13L70 -7L51 0L6 -6Z" fill="url(#paperTop)" stroke="#b2a27a" stroke-width=".5"/><path d="M16 -8L51 -3M26 -11L61 -6" stroke="#516d5f" stroke-width=".6"/>${[-84,-51,-18].map(q=>`<path d="M${q} ${fmt(-6+(q+84)*.15)}q-3 5 0 12" stroke="#d3c194" stroke-width="1.8" fill="none"/>`).join('')}</g>`;
}
export function inkstone(x:number,y:number,scale=1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cy="9" rx="83" ry="33" fill="#05151e" opacity=".55"/><path d="M-83 -4Q-78 -34 0 -34Q78 -34 83 -4V12Q78 40 0 40Q-78 40 -83 12Z" fill="url(#jadeSide)"/><ellipse rx="83" ry="32" fill="url(#jade)" stroke="#9eb295" stroke-width=".9"/><ellipse cy="-1" rx="68" ry="24" fill="#102e37" stroke="#d8d3a6" stroke-width=".9"/><ellipse cy="1" rx="61" ry="19" fill="url(#ink)"/><path d="M-53 1Q-16 -15 33 -3M-42 7Q-13 -2 17 6" fill="none" stroke="#99b5a3" stroke-opacity=".25" stroke-width="1"/><path d="M-71 -8Q-44 -31 30 -25" stroke="#e6e4bd" stroke-opacity=".7" stroke-width="1.8" fill="none"/>${[-55,0,55].map(q=>`<path d="M${q-7} 26q7 5 14 0" fill="none" stroke="#e4c887" stroke-width="1"/>`).join('')}</g>`;
}
export function sealStone(x:number,y:number,scale=1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-49 -16L26 -37L66 -11L67 82L-6 105L-50 76Z" fill="#0a1d25" opacity=".45" transform="translate(5 7)"/><path d="M-49 -16L-6 8L-6 99L-50 72Z" fill="url(#redSide)"/><path d="M-6 8L65 -11L66 77L-6 99Z" fill="url(#red)"/><path d="M-49 -16L23 -38L65 -11L-6 8Z" fill="url(#red)" stroke="#d49c6e" stroke-width=".8"/><path d="M-49 -16L-6 8L65 -11" fill="none" stroke="#f1cd9e" stroke-width="1.8"/><path d="M-2 16L58 0L59 68L-2 87Z" fill="none" stroke="#e5c294" stroke-width="1"/><path d="M-41 -6L-14 12L-14 79L-42 61Z" fill="none" stroke="#c88563" stroke-width=".7"/><path d="M22 18L8 34M24 33L9 51M18 42V71M33 21L51 16M30 37L53 31M44 34V61L35 63" fill="none" stroke="#f0d5a9" stroke-width="3"/>
<path d="M-30 -18Q-40 -27 -33 -44Q-21 -60 2 -46Q13 -38 16 -45C23 -56 6 -86 22 -93Q41 -99 48 -85L47 -73L34 -70Q39 -54 36 -35Q39 -19 13 -11Q-11 -5 -30 -18Z" fill="url(#jade)" stroke="#d6d9b4" stroke-width=".8"/><path d="M-24 -29Q-9 -53 11 -26Q2 -12 -24 -23Z" fill="url(#ivory)"/><path d="M-20 -27l21 7m-20-12l22 8m-17-14l18 10" stroke="#456c61" stroke-opacity=".65" stroke-width=".8"/><path d="M13 -62Q10 -83 24 -89Q38 -93 44 -82" fill="none" stroke="#f3e9c4" stroke-width="2" opacity=".6"/><path d="M44 -85Q69 -82 81 -76Q79 -71 67 -68Q51 -60 41 -67Q36 -72 44 -85Z" fill="url(#gold)"/><path d="M44 -80L79 -76Q52 -77 42 -73Z" fill="#fff0bc"/><path d="M50 -68Q63 -67 75 -74" fill="none" stroke="#78593d" stroke-width=".8"/><circle cx="38" cy="-83" r="2.4" fill="#173d45"/><circle cx="37.3" cy="-83.5" r=".65" fill="#fff3d3"/><path d="M-28 -24L-42 -38L-35 -15Z" fill="url(#ivory)"/>
${flecks(-4,12,58,65,27,91,'#ffd2a0')}<path d="M6 22Q21 35 16 47T36 75M-36 -4Q-23 26 -33 39T-22 67" stroke="#5f302a" stroke-opacity=".3" stroke-width="1.4" fill="none"/></g>`;
}
export function porcelainCup(x:number,y:number,scale=1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cy="34" rx="38" ry="10" fill="#0a232a" opacity=".5"/><path d="M-46 -7Q-43 25 -22 34Q0 44 23 34Q44 22 46 -7Z" fill="url(#porcelain)" stroke="#afc6b0" stroke-width=".8"/><ellipse cy="-7" rx="46" ry="15" fill="url(#ivory)" stroke="#eee7c5"/><ellipse cy="-7" rx="38" ry="10" fill="url(#ink)"/><path d="M-31 -8Q-12 -14 13 -12" stroke="#a4c2b1" stroke-opacity=".4" fill="none"/><path d="M-36 4Q-34 21 -24 25" stroke="#fff7db" stroke-width="3" opacity=".55" fill="none"/><path d="M-24 17Q-10 5 1 18Q13 29 28 12" stroke="#527e78" stroke-width="1.4" fill="none"/><path d="M-10 9q8 13 16 13" stroke="#99b7a2" stroke-width="1" fill="none"/></g>`;
}
