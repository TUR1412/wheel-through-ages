import { GlobalFonts, createCanvas } from '@napi-rs/canvas';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { harness } from './render';
import { creatureProfile } from '../src/creature-profiles';
import { drawCreature } from '../src/creatures';
import { SCENES } from '../src/world';

GlobalFonts.registerFromPath('assets/fonts/film-serif.woff2', 'FilmSerif');
const runtime = await harness();
// The harness keeps hero chapters lazy; read the authored manifest for the complete order first.
const ids = Object.keys(JSON.parse(readFileSync('assets/generated/art.json', 'utf8')).heroes);
const cols = 4, cellW = 400, cellH = 270;
const canvas = createCanvas(cols * cellW, Math.ceil(ids.length / cols) * cellH);
const g = canvas.getContext('2d');
const paper = g.createLinearGradient(0, 0, canvas.width, canvas.height);
paper.addColorStop(0, '#f5f0df'); paper.addColorStop(.5, '#ebe5d2'); paper.addColorStop(1, '#f1ead9');
g.fillStyle = paper; g.fillRect(0, 0, canvas.width, canvas.height);
g.strokeStyle = '#a58d5c28'; g.lineWidth = 1;
for (let x = cellW; x < canvas.width; x += cellW) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, canvas.height); g.stroke(); }
for (let y = cellH; y < canvas.height; y += cellH) { g.beginPath(); g.moveTo(0, y); g.lineTo(canvas.width, y); g.stroke(); }
for (let i = 0; i < ids.length; i++) {
  const id = ids[i];
  await runtime.prepare(id);
  const hero = runtime.assets.heroes[id];
  const row = Math.floor(i / cols), col = i % cols, x = col * cellW, y = row * cellH;
  const A = i * .61, pose = {
    x: x + cellW / 2, y: y + 216, angle: 0, distance: A * 220, speed: 220,
    scale: .27, sceneId: id, surface: 'road',
    reaction: { look: .12, wing: .2, lean: .1, effort: .65 },
  } as any;
  drawCreature(g, hero, pose, A + .8);
  g.fillStyle = '#315255'; g.font = '400 20px FilmSerif'; g.textAlign = 'center';
  g.fillText(SCENES.find(c => c.id === id)?.title || creatureProfile(id).id, x + cellW / 2, y + 253);
}
mkdirSync('docs', { recursive: true });
const bytes = canvas.encodeSync('jpeg', 88);
if (bytes.length > 790_000) throw new Error('Hero overview exceeds the image size budget.');
writeFileSync('docs/hero-overview.jpg', bytes);
console.log({ path: 'docs/hero-overview.jpg', width: canvas.width, height: canvas.height, bytes: bytes.length, heroes: ids.length });
