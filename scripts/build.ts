import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

if (!Bun.file('assets/generated/art.json').size) throw new Error('Generated art missing: run bun run art:build');
if (!Bun.file('assets/generated/continuations.json').size) throw new Error('Continuations missing: run bun run art:build');
const result = await Bun.build({
  entrypoints: ['src/bootstrap.ts'],
  target: 'browser',
  format: 'iife',
  minify: true,
});
if (!result.success) throw new Error(result.logs.map(String).join('\n'));
mkdirSync('dist', { recursive: true });
writeFileSync('dist/.nojekyll', '');
writeFileSync('dist/player.js', await result.outputs[0].text());
writeFileSync('dist/index.html', readFileSync('src/index.html', 'utf8'));
for (const [source, target] of [
  ['assets/generated/art.json', 'art.json'],
  ['assets/generated/continuations.json', 'continuations.json'],
  ['assets/song.mp3', 'song.mp3'],
  ['assets/fonts/film-serif.woff2', 'font.woff2'],
  ['assets/fonts/OFL.txt', 'OFL.txt'],
]) cpSync(source, 'dist/' + target);
console.log('Built dist/ — run bun run preview, or serve dist/ with any static HTTP server.');
