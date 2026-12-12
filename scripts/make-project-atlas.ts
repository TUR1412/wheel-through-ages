// Four objects share a landscape. Both layouts use the same drawing functions
// and stage descriptions, with separate positioning for narrow reading widths.
import { mkdirSync, writeFileSync } from 'node:fs';
import { DURATION, PRE, lyrics } from '../src/data';
import { fmt, frame, groundShadow, materials, scroll, inkstone, feather, book, sealStone, wheel } from './doc-svg-art';
import { landscapeDefs, moon, ridgeline, use, water, flock, sprig } from './doc-landscape';
import { heading, serif, xmlns } from './doc-frontispiece';

const stages = [
  ['壹', '原画与骨架', '分层绘制场景与角色', 'TypeScript · SVG'],
  ['贰', '素材生成', '裁出画层与可动部件', 'bun run art:build'],
  ['叁', '构建与发布', '分章构建静态站点', 'Bun · GitHub Pages'],
  ['肆', '逐帧演出', '按音乐时间合成画面', 'Canvas 2D'],
];
const nTimes = (n: number, fn: (i: number) => string) => Array.from({length:n},(_,i)=>fn(i)).join('');
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function ceramic() {
  const belly = 'M-55 -73Q-51 -58 -69 -51C-113 -33 -105 26 -68 70L-62 82Q0 100 62 82L68 70C105 26 113 -33 69 -51Q51 -58 55 -73Z';
  const band = 'M-102 -23Q0 17 102 -23L100 23Q0 65 -100 23Z';
  const trim = nTimes(13, i => {
    const x=(i-6)*15, y=fmt(18-x*x*.0021);
    return `<g transform="translate(${x} ${y}) rotate(${fmt(-x*.24)})"><path d="M-7 -9L7 -9L0 2ZM-7 10H7L0 4Z" fill="#b85838" stroke="#743924" stroke-width=".65"/><circle cy="-5" r="1.55" fill="#f6d6a0"/></g>`;
  });
  return `<defs><radialGradient id="pot" cx="27%" cy="23%" r="82%"><stop stop-color="#ffdfa0"/><stop offset=".26" stop-color="#ec9857"/><stop offset=".63" stop-color="#b45535"/><stop offset=".9" stop-color="#71372d"/><stop offset="1" stop-color="#44242b"/></radialGradient>
  <clipPath id="belly"><path d="${belly}"/></clipPath></defs>
  <g transform="translate(-15 -101)">
    <ellipse cy="84" rx="65" ry="15" fill="url(#redSide)" stroke="#d78054"/>
    ${[-1,1].map(side=>`<g transform="scale(${side} 1)"><path d="M51 -60C111 -94 126 -21 85 -7" stroke="#763a2b" stroke-width="19" fill="none"/><path d="M54 -63C110 -92 119 -26 89 -12" stroke="url(#red)" stroke-width="13" fill="none"/><path d="M61 -68Q100 -81 105 -47" stroke="#ffd48b" fill="none" stroke-width="2"/></g>`).join('')}
    <path d="${belly}" fill="url(#pot)" stroke="#e2a972" stroke-width="1.4"/>
    <g clip-path="url(#belly)">
      <path d="${band}" fill="#48282a" stroke="#f4b375" stroke-width="2.3"/>
      <path d="M-102 -13Q0 27 102 -13V13Q0 55 -102 13Z" fill="#e7ae6d"/>${trim}
      <path d="M-97 -34Q0 9 97 -34M-80 41Q0 75 80 41M-80 48Q0 81 80 48" stroke="#542d28" stroke-width="4" fill="none"/>
      <path d="M-87 53Q0 89 87 53M-83 -40Q0 -5 83 -40" fill="none" stroke="#ffd691" opacity=".85" stroke-width="2"/>
      <ellipse cx="-50" cy="-15" rx="24" ry="65" transform="rotate(17 -50 -15)" fill="url(#glaze)" opacity=".48"/>
      <path d="M71 -41C102 -12 75 58 58 73" fill="none" stroke="#ffb87a" opacity=".38" stroke-width="5"/>
      <rect x="-110" y="-80" width="220" height="180" fill="url(#paperFibres)"/>
    </g>
    <path d="M-57 -87H57V-65Q0 -45 -57 -65Z" fill="url(#red)" stroke="#d89a5d"/>
    <ellipse cy="-87" rx="60" ry="14" fill="#be653e" stroke="#ffd496" stroke-width="3"/>
    <ellipse cy="-87" rx="49" ry="9" fill="#482227" stroke="#7b3d31" stroke-width="2"/>
    <path d="M-56 -70Q0 -52 56 -70" stroke="#422529" stroke-width="4" fill="none"/>
  </g>${wheel(79,-45,.38)}`;
}

function object(i: number) {
  switch (i) {
    case 0: return scroll(2,-102,.84) + inkstone(49,-18,.58) + feather(27,-12,-69,.74);
    case 1: return ceramic();
    case 2: return book(0,-63,1.06) + book(-9,-103,.94) + sealStone(16,-170,.61);
    case 3: return `<path d="M-140 -4Q10 -16 144 -4L142 1Q0 4 -140 0Z" fill="url(#gold)"/>${use('rider-tang','translate(1 -7) scale(.346) translate(-500 -690)')}`;
    default: throw new Error('Unknown atlas stage');
  }
}
function scene(width:number, y:number, start:number, count:number) {
  const step=(width-72)/count;
  const center=(i:number)=>36+step*(i+.5);
  const hasRider=start+count===4;
  const labels=nTimes(count,i=>{
    const [no,title,line,tool]=stages[i+start];
    return `<g transform="translate(${center(i)} 0)" text-anchor="middle">
    <g transform="translate(0 305)">${groundShadow(0,1,129,11)}${object(i+start)}</g>
    <circle cy="346" r="22" fill="url(#gold)"/><circle cy="346" r="18" fill="#163c42" stroke="#482c2a"/>
    <text y="354" fill="#f4dfaa" font-family="${heading}" font-size="24">${no}</text>
    <text y="421" fill="#fff0c9" font-size="42" letter-spacing="2" font-family="${heading}">${title}</text>
    <text y="466" fill="#d0decd" font-size="25">${line}</text>
    <text y="503" fill="#ddbe82" font-size="21" font-family="Georgia,serif">${tool}</text>
    </g>`;
  });
  return `<g transform="translate(0 ${y})">
  <rect width="${width}" height="320" fill="url(#mist)"/>
  ${moon(center(count-1)+(hasRider?-12:34),117,hasRider?78:51,true)}
  ${ridgeline(106+start,214,width,138,'#c6c299',.38)}
  ${nTimes(count+1,i=>use(i%2?'peak-b':'peak-a',`translate(${fmt(i*step-131)} ${i%2?46:94}) scale(2 ${i%2?1.8:1.25})`,.68))}
  ${use('cloud','translate(62 78) scale(1.34 .86)',.72)}${flock(224,82,.67)}
  ${use('cloud',`translate(${width-277} 94) scale(1.08 .65)`,.46)}
  ${use('tower',`translate(${fmt(center(0)+133)} 209) scale(.68)`)}
  ${water(width,211,103,52+start,122)}
  <path d="M0 294Q${width*.25} 259 ${width*.5} 286T${width} 273V333H0Z" fill="url(#lacquer)"/>
  <rect y="275" width="${width}" height="67" fill="url(#silkHaze)"/>
  <path d="M38 346H${width-38}" stroke="#816c44" stroke-width="5"/><path d="M38 345H${width-38}" stroke="#efd99c" stroke-width="1.4"/>
  ${nTimes(count-1,i=>`<path transform="translate(${36+(i+1)*step} 346)" d="M-14 -9L8 0L-14 9L-7 0Z" fill="url(#goldV)" stroke="#ebd39a" stroke-width="1.1"/>`)}
  ${labels}
  ${sprig(-16,256,.53,12)}${sprig(width+4,260,.4,-4,true)}
  </g>`;
}

export function atlas(narrow:boolean) {
  const W=narrow?780:1440, H=narrow?1380:850;
  const lines=narrow?scene(W,107,0,2)+scene(W,662,2,2):scene(W,112,0,4);
  const base=H-163, span=W-156;
  return `<svg ${xmlns} width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="atlas-title atlas-desc">
<title id="atlas-title">一轮过千秋 · 创作脉络</title>
<desc id="atlas-desc">山水手卷、彩陶与轮盘、钤印的书册、骑花轮车的鹈鹕。四景依次表示绘画、素材生成、构建与发布、浏览器逐帧演出。影片时间 T 比歌曲时间 A 多三秒。</desc>
${materials()}${landscapeDefs(['tang'])}
<defs>
  <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#123641" stop-opacity="0"/><stop offset=".65" stop-color="#91ac95"/><stop offset="1" stop-color="#225458"/></linearGradient>
  <linearGradient id="silkHaze" x2="0" y2="1"><stop stop-color="#0b2834" stop-opacity="0"/><stop offset=".8" stop-color="#0b2834"/></linearGradient>
  <clipPath id="atlas-area"><rect x="14" y="14" width="${W-28}" height="${H-28}" rx="8"/></clipPath>
</defs>
<rect width="${W}" height="${H}" rx="12" fill="#0b2834"/>
<g font-family="${serif}" clip-path="url(#atlas-area)">
<rect width="${W}" height="${H}" fill="url(#weave)" opacity=".45"/>
<text x="${W/2}" y="58" font-family="Georgia,serif" letter-spacing="4" font-size="17" text-anchor="middle" fill="#d6bd88">WHEEL THROUGH AGES</text>
<text x="${W/2}" y="116" font-size="45" font-family="${heading}" text-anchor="middle" fill="#ffedc0">从一笔山河，到一场行旅</text>
${lines}
<g transform="translate(0 ${base})">
  <path d="M48 0H${W-48}" stroke="#7d8b76" stroke-width="1" opacity=".65"/>
  <text x="${W/2}" y="47" font-size="${narrow?23:27}" fill="#ecd4a0" text-anchor="middle">引卷 ${PRE} 秒　·　原曲 ${DURATION-PRE} 秒　·　歌词 ${lyrics.length} 句　·　T = A + ${PRE}</text>
  <path d="M78 85H${W-78}" fill="none" stroke="#d1af76" stroke-width="2"/>
  ${nTimes(4,i=>`<g transform="translate(${fmt(78+i*span/3)} 85)"><circle r="9" fill="url(#gold)"/><circle r="5" fill="url(#pearl)"/>
  <text y="37" fill="#d0decd" font-family="Georgia,serif" font-size="21" text-anchor="middle">${clock(i*DURATION/3)}</text></g>`)}
</g></g>${frame(W,H)}</svg>\n`;
}
if (import.meta.main) {
  mkdirSync('docs',{recursive:true});
  for (const [file, narrow] of [['docs/创作脉络.svg',false],['docs/创作脉络-窄屏.svg',true]] as const) {
    const source = atlas(narrow);
    writeFileSync(file,source);
    console.log(`${file}: ${Buffer.byteLength(source)} bytes`);
  }
}
