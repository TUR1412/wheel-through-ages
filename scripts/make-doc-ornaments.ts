import { mkdirSync, writeFileSync } from 'node:fs';
import { materials, esc, frame, groundShadow, feather, wheel, ribbon, scroll, book, inkstone, sealStone, porcelainCup } from './doc-svg-art';
import { landscapeDefs, flock, moon, ridgeline, sprig, use, water } from './doc-landscape';
import { frontispiece, heading, serif, xmlns } from './doc-frontispiece';

const out = 'docs/ornaments';
const width = 1200, height = 340;
type Kind = 'wheel' | 'pages' | 'seal';

function stillLife(kind: Kind) {
  const floor = '<path d="M452 301Q657 269 841 268T1200 248V340H450Z" fill="url(#lacquer)"/><path d="M501 298Q667 274 843 267T1200 249" fill="none" stroke="#bda46b" opacity=".7"/>';
  const textile = ribbon(704, 264, 1.1);
  if (kind === 'wheel') return floor
    + groundShadow(944, 291, 175, 15)
    + feather(833, 264, -35, .92) + feather(832, 263, -13, 1.03,'jade')
    + feather(1053, 274, 27, 1.05) + feather(1050, 269, 12, 1.12,'gold')
    + wheel(948, 155, .95)
    + '<path d="M914 261L904 280Q948 292 991 280L981 261" fill="url(#jadeSide)" stroke="#92a38b" stroke-width=".8"/>'
    + textile + inkstone(797, 284, .56) + feather(873, 295, -68, .67) + sprig(1214,258,.68,-12,true);
  if (kind === 'pages') return floor
    + groundShadow(964, 290, 199, 16) + textile
    + book(946, 232, 1.12) + scroll(927, 149, 1.16)
    + inkstone(767, 272, .63) + porcelainCup(1110, 265, .8)
    + feather(842, 301, -66, .67) + sprig(1224,92,.64,-18,true);
  return floor
    + groundShadow(943, 285, 182, 16)
    + feather(1082, 277, 16, 1.08) + feather(1090, 267, 29, .75,'gold')
    + book(1016, 218, .98) + ribbon(690, 264, 1.13) + sealStone(899, 171, 1.1)
    + inkstone(767, 271, .7) + feather(855, 299, -69, .72)
    + porcelainCup(1052, 273, .7) + sprig(1190,283,.55,5,true);
}
function backdrop(kind: Kind, seed: number) {
  if (kind === 'pages') return `
    ${ridgeline(seed,229,1200,125,'#afc7a7',.34)}
    ${use('peak-b','translate(279 76) scale(1.98 1.47)',.77)}
    ${use('peak-a','translate(621 110) scale(2.2 1.15)',.73)}
    ${use('cloud','translate(513 128) scale(.93 .6)',.75)}
    ${use('cloud','translate(273 181) scale(1.2 .56)',.62)}
    ${water(1200,213,128,seed,132)}
    ${flock(534,90,.69)}
    <g transform="translate(601 244)">
      <path d="M-62 7Q4 1 54 6M-46 13Q5 9 39 13M-17 18L28 16" fill="none" stroke="#e9c78d" opacity=".68"/>
      <path d="M-48 -12Q-33 -8 44 -13L27 -1H-32Z" fill="#352a2b" stroke="#d19958"/>
      <path d="M-31 -4H34M-6 -12V-88M23 -11V-52" stroke="#715338" stroke-width="2"/>
      <path d="M-9 -84Q-38 -66 -45 -20L-9 -19Z" fill="url(#paperTop)" stroke="#ecdaa8"/>
      <path d="M-5 -82Q18 -61 12 -23L-4 -18ZM25 -50Q42 -41 40 -19H25Z" fill="url(#paper)"/>
      <path d="M-12 -74Q-29 -44 -29 -22M-26 -65L-9 -64M-36 -48H-9M-42 -33H-9M-5 -47L12 -49M-5 -32H12M24 -30H39" stroke="#835432" fill="none" opacity=".65"/>
      <path d="M-5 -89q12 -4 24 1l-24 5Z" fill="#ba5333"/>
    </g>`;
  if (kind === 'seal') return `
    <rect x="398" width="802" height="238" fill="url(#dusk)"/>
    ${moon(660,138,49)}${ridgeline(seed,235,1200,101,'#754846',.42)}
    ${use('peak-b','translate(612 158) scale(1.84 .84)',.82)}
    ${use('peak-a','translate(305 109) scale(1.81 1.45)',.94)}
    ${use('cloud','translate(541 128) scale(.85 .42)',.53)}
    ${water(1200,227,114,seed,75)}
    <path d="M614 230l96 -1l-47 4l-38 -1Zm12 7l68 1l-35 3l-29 -2Zm14 8h46l-28 3Zm-4 8h32l-14 3Z" fill="#eacd89" opacity=".72"/>
    <path d="M373 268Q455 251 495 232T573 242L640 258Z" fill="#113936"/>
    ${use('pine','translate(515 234) scale(1.34)')}${use('pine','translate(555 237) scale(.71)')}
    ${flock(644,67,.57)}`;
  return `
    ${moon(640,95,35)}${ridgeline(seed,238,1200,122,'#abb89b',.32)}
    ${use('peak-b','translate(332 147) scale(1.45 1.1)',.73)}${use('peak-a','translate(606 80) scale(1.7 1.77)',.83)}
    ${use('peak-b','translate(918 136) scale(1.95 1.3)',.86)}
    ${use('cloud','translate(435 96) scale(.91 .53)',.5)}${use('cloud','translate(578 180) scale(.99 .47)',.65)}
    ${water(1200,241,100,seed,82)}
    <path d="M504 251Q536 201 589 228Q629 217 680 251Z" fill="#264947"/>
    ${use('tower','translate(573 223) scale(.54)')}${use('pine','translate(526 241) scale(.55)')}${use('pine','translate(611 240) scale(.45)')}
    ${flock(499,117,.48)}`;
}
function header(title: string, subtitle: string, folio: string, kind: Kind, description: string) {
  const seed = kind === 'wheel' ? 88 : kind === 'seal' ? 99 : 44;
  const ambient = kind === 'pages' ? '#a6b197' : kind === 'seal' ? '#c78561' : '#719c8a';
  return `<svg ${xmlns} width="1200" height="340" viewBox="0 0 1200 340" role="img" aria-labelledby="title desc">
<title id="title">${esc(title)}</title><desc id="desc">${esc(description)}</desc>
${materials()}${landscapeDefs()}
<defs><clipPath id="frameClip"><rect width="1200" height="340" rx="12"/></clipPath>
<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#703f37" stop-opacity="0"/><stop offset=".76" stop-color="#db8a58" stop-opacity=".78"/><stop offset="1" stop-color="#e4b879"/></linearGradient></defs>
<g clip-path="url(#frameClip)">
<rect width="1200" height="340" fill="url(#wall)"/>
<rect width="1200" height="340" fill="${ambient}" opacity=".12"/>
<rect width="1200" height="340" fill="url(#light)"/>
${backdrop(kind,seed)}<rect width="1200" height="340" fill="url(#veil)"/>
<rect width="1200" height="340" fill="url(#weave)" opacity=".38"/>
${stillLife(kind)}
<g font-family="${serif}">
  <text x="60" y="80" fill="#d4ccaa" font-family="Georgia,serif" font-size="17" letter-spacing="3">${folio}　/　WHEEL THROUGH AGES</text>
  <text x="57" y="172" fill="#071e28" font-size="56" font-family="${heading}" transform="translate(1 2)" opacity=".55">${esc(title)}</text>
  <text x="57" y="172" fill="#f6e8c4" font-size="56" font-family="${heading}">${esc(title)}</text>
  <path d="M62 203H332M357 203H414" stroke="#cfbc83" stroke-width="1.25" opacity=".8"/>
  <path d="M339 203l6 -5l6 5l-6 5Z" fill="url(#gold)"/>
  <text x="61" y="254" fill="#d3e0cb" font-size="25">${esc(subtitle)}</text>
</g>
${frame(width,height)}
</g></svg>\n`;
}

function divider() {
  // Use a single linked half-wing so every taper touches the central setting.
  const quill = `<path d="M0 0C29 -26 68 -18 103 -30C78 -11 48 1 0 0Z" fill="url(#gold)" stroke="#94703c" stroke-width=".75"/>
    <path d="M0 0C34 -15 52 -6 103 -30C78 -11 48 1 0 0Z" fill="url(#jade)"/>
    <path d="M5 -1Q46 -10 89 -24" fill="none" stroke="#ffe6a3" stroke-width="1.5"/>
    ${Array.from({length:11},(_,i)=>`<path d="M${14+i*6} ${-3-i*1.45}l${7-i*.38} ${-6+i*.21}" stroke="#665a3a" opacity=".45" stroke-width=".65"/>`).join('')}`;
  const wing = `<path d="M0 0Q47 -8 110 0T279 0T492 0" fill="none" stroke="#7a653f" stroke-width="4"/>
    <path d="M0 -1Q47 -9 110 -1T279 -1T492 -1" fill="none" stroke="#e8ca85" stroke-width="2"/>
    <path d="M12 0C64 -12 118 -30 186 -9S277 21 405 1Q321 18 227 12T115 5Z" fill="url(#bronze)" stroke="url(#gold)" stroke-width="1.2"/>
    <path d="M79 0Q120 -40 166 -16Q183 -4 160 2Q146 2 151 -7Q158 -14 163 -6" stroke="url(#goldV)" stroke-width="4" fill="none"/>
    ${[[-9,-6,1.09],[-10,4,1.04],[-12,15,.91],[-7,29,.78],[-4,48,.63]].map(([a,b,c])=>use('quill',`translate(${a} 0) rotate(${b}) scale(${c})`)).join('')}
    ${[130,181,273,398,493].map((x,i)=>`<g transform="translate(${x} ${i===1?1:0})"><path d="M-13 0L0 -7L13 0L0 7Z" fill="url(#goldV)" stroke="#8b7242"/><circle r="4.5" fill="url(#${i%2?'red':'pearl'})"/></g>`).join('')}`;
  return `<svg ${xmlns} width="1200" height="108" viewBox="0 0 1200 108" role="img" aria-label="对称展翼的金羽、青玉与嵌珠花轮">
${materials()}<defs><g id="quill">${quill}</g><g id="wing">${wing}</g></defs>
${use('wing','translate(644 54)')}${use('wing','translate(556 54) scale(-1 1)')}
${wheel(600,53,.373)}</svg>\n`;
}
export function ornaments(): Record<string, string> {
  return {
    'frontispiece.svg': frontispiece(),
    'atelier.svg': header('帧间有山河', '绘画 · 骨架 · 镜头 · 音乐', 'I', 'wheel', '月色与远塔前，嵌玉轮盘立于锦带与羽片之间。'),
    'edition.svg': header('留其本，去其繁', '源文件 · 构建 · 校验 · 版本', 'II', 'pages', '江上帆影与手卷上的远帆相映，卷下叠着青绢线装书。'),
    'credits.svg': header('落款与传承', 'TUR1412 / opus55 × astra', 'III', 'seal', '松间夕照下，鹈鹕形玉钮立在刻有行字的朱红印石上。'),
    'divider.svg': divider(),
  };
}

if (import.meta.main) {
  mkdirSync(out, {recursive:true});
  for (const [name, svg] of Object.entries(ornaments())) {
    writeFileSync(`${out}/${name}`, svg);
    console.log(`${name}: ${Buffer.byteLength(svg)} bytes`);
  }
}
