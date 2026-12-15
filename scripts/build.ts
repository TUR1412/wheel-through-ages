import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { normalizeR7Source } from '../src/asset-normalize';
import { attachR7Assets } from '../src/r7-assets';

if (!Bun.file('assets/generated/art.json').size) throw new Error('Generated art missing: run bun run art:build');
if (!Bun.file('assets/generated/continuations.json').size) throw new Error('Continuations missing: run bun run art:build');
const result = await Bun.build({
  entrypoints: ['src/bootstrap.ts'],
  target: 'browser',
  format: 'iife',
  minify: true,
});
if (!result.success) throw new Error(result.logs.map(String).join('\n'));
mkdirSync('dist/assets/scenes', { recursive: true });
mkdirSync('dist/assets/heroes', { recursive: true });
writeFileSync('dist/.nojekyll', '');
writeFileSync('dist/player.js', await result.outputs[0].text());
writeFileSync('dist/index.html', readFileSync('src/index.html', 'utf8'));

// The source bundle is convenient for editing and headless QA, but a single
// 9 MB JSON response stalls some public CDNs. Publish a tiny manifest plus
// independently cacheable scene/hero chapters; the player fetches on demand.
// Bind the authored R7 images before the single-owner song-light handoff patch changes scene indexes.
const source = normalizeR7Source(attachR7Assets(JSON.parse(readFileSync('assets/generated/art.json', 'utf8'))));
const scenes: Record<string, { __asset: string }> = {};
const heroes: Record<string, { __asset: string }> = {};
const thumbs: Record<string, string> = {};
for (const [id, scene] of Object.entries(source.scenes) as any) {
  const path = `./assets/scenes/${id}.json`;
  scenes[id] = { __asset: path };
  thumbs[id] = scene.thumb;
  writeFileSync(`dist/assets/scenes/${id}.json`, JSON.stringify(scene));
}
for (const [id, hero] of Object.entries(source.heroes) as any) {
  const path = `./assets/heroes/${id}.json`;
  heroes[id] = { __asset: path };
  writeFileSync(`dist/assets/heroes/${id}.json`, JSON.stringify(hero));
}
writeFileSync('dist/art.json', JSON.stringify({ r7Schema: 1, scenes, heroes }));
writeFileSync('dist/thumbs.json', JSON.stringify(thumbs));
for (const [src, dest] of [
  ['assets/generated/continuations.json', 'continuations.json'],
  ['assets/song.mp3', 'song.mp3'],
  ['assets/fonts/film-serif.woff2', 'font.woff2'],
  ['assets/fonts/OFL.txt', 'OFL.txt'],
]) cpSync(src, 'dist/' + dest);
cpSync('assets/r7', 'dist/assets/r7', { recursive: true });
const artBytes = (await Bun.file('dist/art.json').bytes()).length;
const thumbBytes = (await Bun.file('dist/thumbs.json').bytes()).length;
console.log({
  built: 'dist/',
  packaged: false,
  pageManifestBytes: artBytes,
  thumbnailsBytes: thumbBytes,
  sceneFiles: Object.keys(scenes).length,
  heroFiles: Object.keys(heroes).length,
});
