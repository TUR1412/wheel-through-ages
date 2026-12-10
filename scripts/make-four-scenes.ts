import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { mkdirSync } from 'node:fs';
import { harness, save } from './render';
import { SCENES, PRE } from '../src/world';
import { petal, facet, hash } from '../src/fx-kit';

GlobalFonts.registerFromPath('assets/fonts/film-serif.woff2', 'FilmSerif');
const runtime = await harness();
const film = createCanvas(1920, 1080), fg = film.getContext('2d');
const ink = '#24494c', gold = '#9c8151';
const plates = [
  { id: 'dawn', A: 26.2, title: '陶火初明', era: '文明初曙', number: '01', mark: '陶', color: '#ac7753', lines: ['泥土捧起月光，', '白鸟自陶纹中醒来。'], motif: 'clay' },
  { id: 'tang', A: 85.8, title: '长安花开', era: '隋唐', number: '02', mark: '唐', color: '#b58e4e', lines: ['鎏金羽扇舒展，', '花轮载着春风而行。'], motif: 'flower' },
  { id: 'song', A: 97.4, title: '一城烟雨', era: '宋', number: '03', mark: '宋', color: '#658779', lines: ['青山入水，', '长卷在墨色里缓缓铺开。'], motif: 'water' },
  { id: 'today', A: 156.5, title: '星河有约', era: '当代', number: '04', mark: '星', color: '#6c91a2', lines: ['晶光沿轮廓回旋，', '山河向未来发亮。'], motif: 'crystal' },
];
for (const p of plates) {
  const c = SCENES.find(c => c.id === p.id);
  if (!c || p.A < c.start || p.A > c.end) throw new Error(`Plate outside chapter: ${p.id}`);
}

function rule(g: any, x: number, y: number, width: number) {
  g.strokeStyle = '#a08a5a66'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + width, y); g.stroke();
}
function text(g: any, value: string, x: number, y: number, size: number, color = ink, align = 'left') {
  g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = color;
  g.font = `400 ${size}px FilmSerif, serif`; g.fillText(value, x, y);
}
function paper(g: any, width: number, height: number) {
  const wash = g.createLinearGradient(0, 0, width, height);
  wash.addColorStop(0, '#f5efdf'); wash.addColorStop(.5, '#e9e3d0'); wash.addColorStop(1, '#eee8d8');
  g.fillStyle = wash; g.fillRect(0, 0, width, height);
  // Deterministic paper fibres and engraved borders remain below the artwork.
  g.lineWidth = .55;
  for (let i = 0; i < 1100; i++) {
    const x = hash(i + 31) * width, y = hash(i + 71) * height;
    g.strokeStyle = i % 2 ? '#8a755719' : '#ffffff36';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2 + hash(i + 99) * 15, y + hash(i + 13) * 2); g.stroke();
  }
  g.strokeStyle = '#6c7e6b60'; g.lineWidth = 1; g.strokeRect(21, 21, width - 42, height - 42);
  g.strokeStyle = '#ac956444'; g.strokeRect(27, 27, width - 54, height - 54);
  for (const x of [21, width - 21]) for (const y of [21, height - 21]) {
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = gold; g.fillRect(-3, -3, 6, 6); g.restore();
  }
}
function material(g: any, kind: string, x: number, y: number, color: string) {
  g.save(); g.translate(x, y); g.strokeStyle = color; g.lineWidth = 1.2;
  if (kind === 'clay') {
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(0, 0, 11 + k * 6, .1, Math.PI * 1.83); g.stroke(); }
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(Math.cos(a)*33, Math.sin(a)*33); g.lineTo(Math.cos(a)*37, Math.sin(a)*37); g.stroke(); }
  } else if (kind === 'flower') {
    for (let k = 0; k < 9; k++) petal(g, 0, 0, 31, 9, k * Math.PI * 2 / 9, ['#eee0ae', color, '#786542'], .8);
    g.fillStyle = '#eee0ae'; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI*2); g.fill();
  } else if (kind === 'water') {
    for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-37, -20 + k * 8); g.bezierCurveTo(-14, -35 + k*8, 7, 5 + k*8, 37, -20+k*8); g.stroke(); }
  } else {
    for (let k = 0; k < 6; k++) facet(g, 0, 0, 36, 8, k * Math.PI / 3, ['#e7edf0', color, '#455e69'], .8);
  }
  g.restore();
}
async function spread(mobile = false) {
  const width = mobile ? 800 : 1600, columns = mobile ? 1 : 2;
  const margin = mobile ? 54 : 72, gap = 48, top = 286;
  const panelWidth = (width - margin * 2 - gap * (columns - 1)) / columns;
  const imageHeight = panelWidth * 9 / 16, panelHeight = imageHeight + 154;
  const rows = plates.length / columns, height = Math.ceil(top + rows * panelHeight + (rows - 1) * 40 + 118);
  const canvas = createCanvas(width, height), g = canvas.getContext('2d'); paper(g, width, height);
  text(g, 'W H E E L   T H R O U G H   A G E S', width / 2, 74, mobile ? 16 : 19, '#64776a', 'center');
  text(g, '山河四阕', width / 2, 159, mobile ? 64 : 74, ink, 'center');
  text(g, '陶火 · 花影 · 烟雨 · 星河', width / 2, 207, 24, '#617467', 'center');
  rule(g, margin, 241, width - margin * 2);
  for (const [i, p] of plates.entries()) {
    const x = margin + i % columns * (panelWidth + gap), y = top + Math.floor(i / columns) * (panelHeight + 40);
    await runtime.at(p.A + PRE); runtime.render(fg, p.A + PRE, runtime.assets);
    g.save(); g.shadowColor = '#25383138'; g.shadowBlur = 14; g.shadowOffsetY = 5;
    g.fillStyle = '#bcc0ab'; g.fillRect(x - 5, y - 5, panelWidth + 10, imageHeight + 10); g.restore();
    // Preserve the film's exact 16:9 aspect ratio; no squeezing or retouching.
    g.drawImage(film, x, y, panelWidth, imageHeight);
    g.strokeStyle = '#5f756866'; g.lineWidth = 1; g.strokeRect(x - 5.5, y - 5.5, panelWidth + 11, imageHeight + 11);
    text(g, p.number, x + 2, y + imageHeight + 53, 20, gold);
    text(g, p.title, x + 50, y + imageHeight + 55, 34);
    text(g, p.era, x + 52, y + imageHeight + 88, 21, '#6a7c6d');
    text(g, p.lines[0] + p.lines[1], x + 2, y + imageHeight + 128, 23, '#52685e');
    material(g, p.motif, x + panelWidth - 27, y + imageHeight + 60, p.color);
    const m = Math.floor(p.A / 60), s = Math.floor(p.A % 60);
    text(g, `A  ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`, x + panelWidth - 79, y + imageHeight + 131, 14, '#788577');
  }
  const footY = height - 62; rule(g, margin, footY - 32, width - margin * 2);
  text(g, 'TUR1412  /  opus55 × astra', width / 2, footY, 21, '#627669', 'center');
  const path = mobile ? 'docs/四时长卷-窄屏.jpg' : 'docs/四时长卷.jpg';
  const bytes = save(canvas, path, width, 88);
  if (bytes > 790_000) throw new Error(`Image too large: ${path}`);
  console.log({ path, width, height, bytes, panels: plates.length, aspectRatio: '16:9, unaltered' });
}
mkdirSync('docs', { recursive: true });
await spread();
await spread(true);
