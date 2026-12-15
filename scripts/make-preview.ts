import { createCanvas } from '@napi-rs/canvas';
import { mkdirSync, writeFileSync } from 'node:fs';
import { harness } from './render';
import { metalTitle } from '../src/fx-kit';

// README artwork is composed from actual film frames, not a separate mockup.
const width = 1600, height = 800;
const film = createCanvas(1920, 1080), fg = film.getContext('2d');
const cover = createCanvas(width, height), g = cover.getContext('2d');
const runtime = await harness();
const background = g.createLinearGradient(0, 0, width, height);
background.addColorStop(0, '#0c222c');
background.addColorStop(0.55, '#153b41');
background.addColorStop(1, '#091f2b');
g.fillStyle = background;
g.fillRect(0, 0, width, height);

const light = g.createRadialGradient(800, 180, 30, 800, 180, 800);
light.addColorStop(0, '#c1b77a1a');
light.addColorStop(1, '#c1b77a00');
g.fillStyle = light;
g.fillRect(0, 0, width, height);

// Engraved concentric lines echo the film's opening wheel.
g.save();
g.strokeStyle = '#b8c4a41f';
g.lineWidth = 0.8;
for (let i = 0; i < 5; i++) {
  g.beginPath();
  g.ellipse(800, 183, 315 + i * 22, 315 + i * 22, 0, 0, Math.PI * 2);
  g.stroke();
}
g.restore();

g.textAlign = 'center';
g.fillStyle = '#b4c7b9';
g.font = '500 23px sans-serif';
g.fillText('W H E E L   T H R O U G H   A G E S', 800, 91);
metalTitle(g, '一轮过千秋', 800, 202, 126, 1, 17, 0.5);
g.fillStyle = '#e5dfc6';
g.font = '400 26px FilmSerif';
g.fillText('一只鹈鹕，骑过千年的山河。', 800, 293);
g.fillStyle = '#b4c7b9';
g.font = '500 20px sans-serif';
g.fillText('BY TUR1412   /   opus55 × astra', 800, 340);

const panels = [
  { time: 88.8, label: 'I  ·  TANG DYNASTY' },
  { time: 100.4, label: 'II  ·  SONG DYNASTY' },
  { time: 159.5, label: 'III  ·  THE PRESENT' },
];
const panelWidth = 488, panelHeight = 274.5, top = 404, left = 50, gap = 18;
for (const [i, panel] of panels.entries()) {
  await runtime.at(panel.time);
  runtime.render(fg, panel.time, runtime.assets);
  const x = left + i * (panelWidth + gap);
  g.save();
  g.shadowColor = '#03111c80';
  g.shadowBlur = 20;
  g.shadowOffsetY = 9;
  g.fillStyle = '#183942';
  g.fillRect(x, top, panelWidth, panelHeight);
  g.restore();
  g.drawImage(film, x, top, panelWidth, panelHeight);
  g.strokeStyle = '#d2bf854d';
  g.lineWidth = 1;
  g.strokeRect(x + 0.5, top + 0.5, panelWidth - 1, panelHeight - 1);
  g.fillStyle = '#c9cbb2';
  g.font = '500 15px sans-serif';
  g.fillText(panel.label, x + panelWidth / 2, top + panelHeight + 31);
}

g.strokeStyle = '#c2ba8b40';
g.beginPath();
g.moveTo(440, 752); g.lineTo(590, 752);
g.moveTo(1010, 752); g.lineTo(1160, 752);
g.stroke();
g.fillStyle = '#aebeb0';
g.font = '400 17px sans-serif';
g.fillText('04:03  /  16 CHAPTERS  /  42 LYRIC LINES', 800, 758);
mkdirSync('docs', { recursive: true });
const bytes = cover.encodeSync('jpeg', 90);
if (bytes.length > 790_000) throw new Error('README cover exceeds the image size budget.');
writeFileSync('docs/cover.jpg', bytes);

// A single current R7 frame for readers who want to inspect the present-day route.
await runtime.at(170.5);
runtime.render(fg, 170.5, runtime.assets);
const still = createCanvas(1600, 900), sg = still.getContext('2d');
sg.drawImage(film, 0, 0, 1920, 1080, 0, 0, 1600, 900);
const stillBytes = still.encodeSync('jpeg', 90);
if (stillBytes.length > 790_000) throw new Error('README still exceeds the image size budget.');
writeFileSync('docs/preview.jpg', stillBytes);
console.log({ path: 'docs/cover.jpg', width, height, bytes: bytes.length, still: { path: 'docs/preview.jpg', width: 1600, height: 900, bytes: stillBytes.length } });
