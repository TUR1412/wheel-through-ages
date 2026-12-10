import { mkdirSync, writeFileSync } from 'node:fs';

const out = 'docs/ornaments';
mkdirSync(out, { recursive: true });
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
function feather(x: number, y: number, angle: number, scale: number) {
  const veins = Array.from({ length: 19 }, (_, i) => {
    const t = (i + 1) / 21, yy = -t * 158, w = Math.sin(Math.PI * t) * 27;
    return `<path d="M0 ${yy}Q${-w*.5} ${yy-6} ${-w} ${yy-14}M0 ${yy}Q${w*.5} ${yy-5} ${w} ${yy-13}"/>`;
  }).join('');
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"><path d="M0 0C-30 -32 -34 -111 0 -158C29 -112 32 -36 0 0Z" fill="#b7c5a7" fill-opacity=".09" stroke="#c6bb8d" stroke-width=".85"/><g fill="none" stroke="#bdbd92" stroke-opacity=".4" stroke-width=".65"><path d="M0 8Q3 -74 0 -157"/>${veins}</g></g>`;
}
function header(id: string, title: string, sub: string, number: string, kind: 'wheel'|'leaves'|'seal') {
  let ornament = '';
  if (kind === 'wheel') {
    ornament += '<g transform="translate(1040 138)" fill="none" stroke="#c7b67f">';
    for (const r of [32, 49, 91, 100, 107]) ornament += `<circle r="${r}" stroke-opacity=".32" stroke-width="${r===100?1.8:.7}"/>`;
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      ornament += `<path d="M${Math.cos(a)*49} ${Math.sin(a)*49}L${Math.cos(a)*91} ${Math.sin(a)*91}" stroke-opacity=".3"/>`;
    }
    ornament += '</g>' + feather(941, 206, -36, .8) + feather(1141, 204, 34, .8);
  } else if (kind === 'leaves') {
    for (let i = 0; i < 4; i++) ornament += `<g transform="translate(${929+i*19} ${49+i*16}) rotate(${i*3-8})"><rect width="145" height="156" fill="#b8c4a3" fill-opacity=".035" stroke="#c3b58b" stroke-opacity=".3"/><path d="M16 29H129M16 41H129M16 69H104M16 81H119M16 109H98M16 121H120" stroke="#c3b58b" stroke-opacity=".15"/></g>`;
  } else {
    ornament += feather(1001, 240, -30, 1.15) + feather(1101, 224, 26, .95);
    ornament += '<g transform="translate(1027 85) rotate(-3)"><rect width="79" height="93" fill="#9d493b" fill-opacity=".85"/><rect x="6" y="6" width="67" height="81" fill="none" stroke="#d8aa7c"/><path d="M21 24H59M40 20V49M21 41H59M23 62H57V76H23ZM40 55V83" stroke="#e4ca99" stroke-width="2.8" fill="none"/></g>';
  }
  const waves = Array.from({ length: 7 }, (_, i) => `<path d="M0 ${204+i*8}C270 ${150+i*9} 479 ${267+i*3} 731 ${223+i*5}S1030 ${176+i*8} 1200 ${201+i*8}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="280" viewBox="0 0 1200 280" role="img" aria-labelledby="title desc">
<title id="title">${escape(title)}</title><desc id="desc">${escape(sub)}，与《一轮过千秋》画卷风格一致的羽纹页眉。</desc>
<defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#0d2933"/><stop offset=".6" stop-color="#244a4b"/><stop offset="1" stop-color="#102c37"/></linearGradient></defs>
<rect width="1200" height="280" fill="url(#bg)"/>
<g fill="none" stroke="#c7c295" stroke-width=".7" opacity=".15">${waves}</g>
<rect x="16" y="16" width="1168" height="248" fill="none" stroke="#cbb983" stroke-opacity=".25"/>
${ornament}
<g font-family="'Noto Serif SC','Songti SC','Microsoft YaHei',serif"><text x="62" y="70" fill="#bcbe9e" font-size="15" letter-spacing="4">${escape(number)}  /  WHEEL THROUGH AGES</text><text x="58" y="147" fill="#f0e5c6" font-size="52">${escape(title)}</text><path d="M62 176H395" stroke="#c7b786" stroke-opacity=".5"/><text x="62" y="216" fill="#bbccba" font-size="20">${escape(sub)}</text></g>
</svg>\n`;
  writeFileSync(`${out}/${id}.svg`, svg);
}
header('atelier', '帧间有山河', '绘画 · 骨架 · 镜头 · 音乐', 'I', 'wheel');
header('edition', '留其本，去其繁', '源文件 · 构建 · 校验 · 版本', 'II', 'leaves');
header('credits', '落款与传承', 'TUR1412  /  opus55 × astra', 'III', 'seal');
const divider = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="96" viewBox="0 0 1200 96" role="img" aria-label="金线羽纹分隔">
<g fill="none" stroke="#9d966c"><path d="M40 48H489M711 48H1160" stroke-opacity=".45"/><path d="M40 53H300M900 53H1160" stroke-opacity=".2"/><circle cx="600" cy="48" r="19" stroke-width="1.4"/><circle cx="600" cy="48" r="25" stroke-opacity=".4"/><path d="M510 48C530 25 556 28 574 48C556 67 530 71 510 48ZM626 48C644 27 670 26 690 48C670 70 644 68 626 48ZM510 48H574M626 48H690" stroke-opacity=".75"/><path d="M586 48H614M600 34V62" stroke-width=".8"/></g><g fill="#9d966c"><circle cx="600" cy="48" r="4"/><path d="M476 48l5 -4l5 4l-5 4ZM714 48l5 -4l5 4l-5 4Z"/></g></svg>\n`;
writeFileSync(`${out}/divider.svg`, divider);
console.log({ artwork: ['atelier.svg', 'edition.svg', 'credits.svg', 'divider.svg'].map(p => `${out}/${p}`) });
