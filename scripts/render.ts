import { filmPlate, type FilmLayer } from '../src/film-planes';
import { normalizeR7Source } from '../src/asset-normalize';
import { attachR7Assets } from '../src/r7-assets';
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { render, wanted, SCENES, lyrics } from '../src/renderer';

(globalThis as any).window = { ...(globalThis as any).window, FILM_MODE: true };
GlobalFonts.registerFromPath('assets/fonts/film-serif.woff2', 'FilmSerif');

export async function harness() {
  const data = JSON.parse(readFileSync('assets/generated/art.json', 'utf8'));
  attachR7Assets(data);
  normalizeR7Source(data);
  const assets: any = { scenes: {}, heroes: {}, thumbs: {} };
  const image = (url: string) => loadImage(
    url.startsWith('./assets/r7/')
      ? readFileSync(url.slice(2))
      : Buffer.from(url.split(',')[1], 'base64'),
  );
  const extra = existsSync('assets/generated/continuations.json')
    ? JSON.parse(readFileSync('assets/generated/continuations.json', 'utf8'))
    : {};
  for (const [id, src] of Object.entries(extra)) if (data.scenes[id]) data.scenes[id].continuation = src;
  for (const [id, scene] of Object.entries(data.scenes) as any) {
    if (scene.thumb) assets.thumbs[id] = await image(scene.thumb);
  }
  const prepare = async (id: string) => {
    const scene = data.scenes[id], hero = data.heroes[id];
    if (scene && !assets.scenes[id]) {
      const feather = (source: any, layer: FilmLayer) => filmPlate(source, layer, createCanvas);
      assets.scenes[id] = {
        ...scene,
        far: feather(await image(scene.far), 'far'),
        mid: feather(await image(scene.mid), 'mid'),
        near: feather(await image(scene.near), 'near'),
        continuation: scene.continuation ? await image(scene.continuation) : null,
        occlusion: scene.occlusion ? feather(await image(scene.occlusion), 'occlusion') : null,
        actors: await Promise.all((scene.actors || []).map(async (actor: any) => ({
          ...actor, image: actor.image ? await image(actor.image) : null,
        }))),
      };
    }
    if (hero && !assets.heroes[id]) {
      assets.heroes[id] = {
        ...hero,
        filmContact: true,
        body: hero.body ? await image(hero.body) : null,
        front: hero.front ? await image(hero.front) : null,
        wheels: await Promise.all(hero.wheels.map(async (wheel: any) => ({
          ...wheel, image: await image(wheel.image),
        }))),
        parts: hero.parts ? await Promise.all(hero.parts.map(async (part: any) => ({
          ...part, image: await image(part.image),
        }))) : [],
        rigSVG: await Promise.all((hero.rigSVG || []).map(async (part: any) => ({
          ...part, image: await image(part.image),
        }))),
      };
    }
  };
  const at = async (T: number) => {
    await prepare('default');
    for (const id of wanted(T)) await prepare(id);
    for (const id of Object.keys(assets.scenes)) if (!wanted(T).includes(id)) delete assets.scenes[id];
  };
  return { assets, prepare, at, render, SCENES, lyrics };
}

export function save(canvas: any, path: string, width = 1280, quality = 85) {
  const output = createCanvas(width, Math.round(canvas.height * width / canvas.width));
  output.getContext('2d').drawImage(canvas, 0, 0, output.width, output.height);
  let bytes = output.encodeSync('jpeg', quality);
  while (bytes.length > 790000 && quality > 35) bytes = output.encodeSync('jpeg', quality -= 7);
  mkdirSync(path.slice(0, path.lastIndexOf('/')), { recursive: true });
  writeFileSync(path, bytes);
  return bytes.length;
}

if (import.meta.main) {
  const runtime = await harness(), canvas = createCanvas(1920, 1080), ctx = canvas.getContext('2d');
  const times = (process.argv.find((arg) => arg.startsWith('--times='))?.split('=')[1]
    || '9,28.4,41.07,55.5,78,87.06,98.1,112.65,122.5,141,160.5,170.5,187,203.1,217,239')
    .split(',').map(Number);
  for (const T of times) {
    const start = performance.now(); await runtime.at(T); const loaded = performance.now();
    runtime.render(ctx, T, runtime.assets);
    const path = `reports/frames/frame-${T.toFixed(2)}.jpg`;
    console.log({ T, load: Math.round(loaded - start), render: Math.round(performance.now() - loaded), bytes: save(canvas, path) });
  }
}
