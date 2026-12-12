import { rand } from '../src/art';
import { frame, materials, fmt } from './doc-svg-art';
import { flock, landscapeDefs, moon, ridgeline, sprig, use, water } from './doc-landscape';

export const serif = "'Noto Serif SC','Songti SC','STSong','SimSun','Microsoft YaHei',serif";
export const heading = "'STKaiti','KaiTi','Kaiti SC','Noto Serif SC','Songti SC','Microsoft YaHei',serif";
export const xmlns = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';
const many = (n: number, fn: (i: number) => string) => Array.from({length: n}, (_, i) => fn(i)).join('');

function causeway() {
  const pavement = 'M0 561C288 635 490 484 783 482H1245Q1360 482 1440 511';
  const arcade = 'M0 574C288 648 490 497 783 495H1245Q1360 495 1440 524V660H1329C1303 504 1096 499 1070 660H1002C974 499 768 505 740 660H675C648 513 472 582 450 660H0Z';
  const wall = `${many(5, i=>`<path d="M689 ${504+i*7}Q1306 ${497+i*7} 1426 ${523+i*7}" stroke="#f7d18c" opacity=".25" stroke-width="1" fill="none"/>`)}
  ${many(17, i => `<path d="M${706+i*40} 502v29" stroke="#071e26" stroke-width="2" opacity=".35"/>`)}`;
  const pilasters = [701,1037,1362].map(x=>`<g transform="translate(${x} 0)">
    <path d="M-24 660L-18 528H18L24 660Z" fill="url(#stone)" stroke="#8b966e" stroke-width="1.3"/>
    <rect x="-25" y="521" width="50" height="11" fill="url(#goldV)"/><path d="M-22 535H22L14 550H-14Z" fill="url(#bronze)"/>
    <path d="M0 539l15 20L0 589l-15-30Z" fill="#123b40" stroke="#beab72"/><circle cy="558" r="6" fill="url(#gold)"/></g>`).join('');
  return `<path d="${arcade}" fill="url(#stone)" stroke="#e9c686" stroke-width="3"/>${wall}
  <path d="M711 660C751 455 985 480 1025 660M1048 660C1081 471 1316 469 1350 660" fill="none" stroke="#8da78b" stroke-width="7" opacity=".64"/>
  <path d="M718 660C749 468 991 492 1019 660M1055 660C1086 486 1311 477 1342 660" fill="none" stroke="#17373c" stroke-width="6"/>
  ${pilasters}<path d="${pavement}" stroke="#142f35" stroke-width="24" fill="none" transform="translate(0 11)"/>
  <path d="${pavement}" stroke="url(#gold)" stroke-width="8" fill="none" transform="translate(0 6)"/>
  <path d="${pavement}" stroke="#f8dd9e" stroke-width="2.2" fill="none"/>
  <path d="${pavement}" stroke="#c8aa65" stroke-width="1.2" transform="translate(0 19)" fill="none"/>`;
}

export function frontispiece() {
  const r = rand(718);
  const foil = many(180,()=>{
    const x=fmt(120+r()*1290), y=fmt(26+r()*407), w=fmt(.3+r()*1.6);
    return `<path d="M${x} ${y}l${w} ${-w}l${w} ${w}l${-w} ${w}Z" fill="#f9dea0" opacity="${fmt(.15+r()*.55)}"/>`;
  });
  const reeds = many(44,()=>{
    const x=fmt(290+r()*478), h=fmt(12+r()*52), dx=fmt((r()-.58)*49);
    return `<path d="M${x} 662q-4 -${fmt(h*.52)} ${dx} -${h}q${fmt(-dx*.6)} ${fmt(h*.55)} ${fmt(-dx+5)} ${h}Z" fill="${r()>.4?'#0b3033':'#214b44'}" stroke="#987341" stroke-width=".65"/>`;
  });
  return `<svg ${xmlns} width="1440" height="660" viewBox="0 0 1440 660" role="img" aria-labelledby="name scene">
<title id="name">一轮过千秋 · Wheel Through Ages</title><desc id="scene">月下，白羽鹈鹕骑着黄铜自行车穿过拱桥。山水之间，楼阁、松枝与朱红花影沿金色水岸铺开。</desc>
${materials()}${landscapeDefs(['default'])}
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#071e2e"/><stop offset=".34" stop-color="#164952"/><stop offset=".68" stop-color="#99b29a"/><stop offset=".92" stop-color="#c8ad77"/></linearGradient>
<linearGradient id="stone" x2="0" y2="1"><stop stop-color="#5c7663"/><stop offset=".33" stop-color="#284c48"/><stop offset="1" stop-color="#071d2c"/></linearGradient>
<linearGradient id="titleInk" x1="0%" y1="0%" x2="23%" y2="100%"><stop stop-color="#fff5d2"/><stop offset=".49" stop-color="#f1deaa"/><stop offset=".85" stop-color="#e8c287"/><stop offset="1" stop-color="#eccf99"/></linearGradient>
<clipPath id="sceneClip"><rect width="1440" height="660" rx="13"/></clipPath>
</defs>
<g clip-path="url(#sceneClip)">
<rect width="1440" height="660" fill="url(#sky)"/>${foil}
${moon(949,214,143,true)}
${use('cloud','translate(574 147) scale(.9 .63)',.49)}${use('cloud','translate(1035 112) scale(1.05 .9)',.56)}
${ridgeline(72,445,1440,157,'#8db19b',.45)}
${use('peak-a','translate(492 225) scale(2.38 2.18)',.52)}${use('peak-b','translate(1096 120) scale(2.37 3.16)',.72)}
${use('peak-b','translate(792 337) scale(2.97 1.04)',.84)}${use('peak-a','translate(236 309) scale(2.61 1.29)',.76)}
${use('cloud','translate(1190 256) scale(1.4 .91)',.68)}${use('cloud','translate(385 385) scale(1.8 .94)',.69)}
${water(1440,432,228,81,170)}
<path d="M1244 439Q1290 398 1337 411Q1394 394 1440 371V447Z" fill="#254541"/>
${use('tower','translate(1291 422) scale(1.18)')}${use('pine','translate(1375 421) scale(.98)')}${use('pine','translate(1405 412) scale(1.32)')}
${use('pine','translate(600 438) scale(.84)',.91)}${use('pine','translate(536 447) scale(.45)',.8)}
${flock(607,197,.84)}${use('cloud','translate(622 292) scale(.64 .51)',.58)}
<rect width="1440" height="660" fill="url(#veil)"/>
<path d="M-30 453Q107 419 230 467Q405 514 566 471T745 487Q479 472 221 579H0Z" fill="#1c4848" opacity=".89"/>
${use('peak-b','translate(-150 374) scale(2.18 2.05)',.63)}
${causeway()}
<ellipse cx="1038" cy="483" rx="191" ry="6" fill="#061d26" opacity=".48"/>
${use('rider-default','translate(1034 482) scale(.585) translate(-500 -690)')}
<path d="M0 514C171 467 235 599 404 590Q493 602 656 590L790 668H0ZM1104 676Q1270 566 1438 541V685Z" fill="#0b3037"/>
${use('pine','translate(70 583) scale(1.12)')}${reeds}
${sprig(-12,596,1.44,14)}${sprig(1462,570,1.14,-4,true)}${sprig(1448,114,1.18,12,true)}
${use('cloud','translate(336 467) scale(.8 .51)',.41)}
<rect width="1440" height="660" fill="url(#weave)" opacity=".38"/>
<g font-family="${serif}">
  <text x="100" y="159" font-size="24" fill="#dac697" font-family="Georgia,serif" letter-spacing="6">WHEEL THROUGH AGES</text>
  <path d="M102 182H271M306 182H489" stroke="#d1b879" stroke-width="1.5" opacity=".85"/>
  <path d="M277 182q12 -15 23 0q-12 15 -23 0Z" fill="url(#gold)"/><circle cx="288" cy="182" r="3.1" fill="#224443"/>
  <g font-family="${heading}" font-size="110" font-weight="600" letter-spacing="5">
    <text x="93" y="317" fill="#071d25" opacity=".5">一轮过千秋</text>
    <text x="90" y="313" fill="url(#titleInk)" stroke="#fff1bb" stroke-width=".65">一轮过千秋</text>
  </g>
  <text x="102" y="388" font-size="30" letter-spacing="3" fill="#e3e4c8">一只鹈鹕，骑过千年的山河。</text>
  <g transform="translate(683 235) rotate(-5)"><rect width="47" height="59" rx="4" fill="#a63c31"/><rect x="4" y="4" width="39" height="51" rx="2" fill="none" stroke="#fdcd94" stroke-width="1.7"/>
  <path d="M18 13l-7 8m9 1l-9 10m5-4v18m10-32h10m-13 11h15m-6 0v20h-6" fill="none" stroke="#ffe3ad" stroke-width="2.8"/></g>
</g>
${frame(1440,660)}
</g></svg>\n`;
}
