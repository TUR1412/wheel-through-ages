import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { attachR7Assets } from '../src/r7-assets';
import { normalizeR7Source } from '../src/asset-normalize';
import { DURATION, PRE, lyrics } from '../src/data';

// Use the same normalized chapters and player as the web film. No site bootstrap,
// development server, image fallback, file permission or network request is needed.
const read = (p: string) => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const version = JSON.parse(read('package.json')).version;
assert.match(version, /^\d+\.\d+\.\d+$/);
const out = `reports/release/v${version}`;
const name = `Wheel-Through-Ages-v${version}-offline.html`;
const digest = (bytes: Uint8Array | string) => createHash('sha256').update(bytes).digest('hex');
const dataUrl = (mime: string, bytes: Buffer) => `data:${mime};base64,${bytes.toString('base64')}`;
const audio = readFileSync('assets/song.mp3');
const font = readFileSync('assets/fonts/film-serif.woff2');
const data = normalizeR7Source(attachR7Assets(JSON.parse(read('assets/generated/art.json'))));
const extra = JSON.parse(read('assets/generated/continuations.json'));
const referenced = new Set<string>();
function inline(path: string) {
  assert.match(path, /^\.\/assets\/r7\/[a-z]+-(?:far|mid|near|occlusion|actor|rig|wheel)-\d+\.webp$/);
  assert(!referenced.has(path), `Two owners for ${path}`);
  referenced.add(path);
  const bytes = readFileSync(path);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', path);
  return dataUrl('image/webp', bytes);
}
for (const [id, scene] of Object.entries(data.scenes) as [string, any][]) {
  delete scene.thumb; // The gallery thumbnail reel does not appear in the film.
  if (extra[id]) {
    assert(extra[id].startsWith('data:image/webp;base64,'));
    scene.continuation = extra[id];
  }
  for (const layer of ['far', 'mid', 'near', 'occlusion']) if (scene[layer]) scene[layer] = inline(scene[layer]);
  for (const actor of scene.actors) if (actor.image) actor.image = inline(actor.image);
}
for (const hero of Object.values(data.heroes) as any[]) {
  assert.equal(hero.surfaceEdition, 7);
  for (const item of [...hero.rigSVG, ...hero.wheels]) item.image = inline(item.image);
}
assert.equal(Object.keys(data.heroes).length, 16);
assert.equal(Object.keys(data.scenes).length, 16);
assert.equal(referenced.size, 745);
assert.deepEqual(referenced, new Set(readdirSync('assets/r7').map(file => `./assets/r7/${file}`)));
assert.deepEqual([PRE, DURATION, lyrics.length], [3, 243, 42]);
const json = JSON.stringify(data).replaceAll('<', '\\u003c');
assert(!json.includes('__asset') && !json.includes('./assets/'));

const build = await Bun.build({ entrypoints: ['src/player.ts'], target: 'browser', format: 'iife', minify: true });
if (!build.success) throw new Error(build.logs.map(String).join('\n'));
assert.equal(build.outputs.length, 1);
const player = 'window.FILM_MODE=true;\n' + (await build.outputs[0].text()).replaceAll('\r\n', '\n');
const hash = createHash('sha256').update(player).digest('base64');
const policy = `default-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'; img-src data:; font-src data:; media-src data:; style-src 'unsafe-inline'; script-src 'sha256-${hash}'`;
const license = ['《一轮过千秋》· 山河长镜   v'+version, '作者 TUR1412   联合开发 opus55 × astra',
  '原创代码及程序化美术采用 MIT 许可。音乐、录音与歌词的权利归相应权利人，不在 MIT 许可范围内。',
  read('LICENSE'), 'Noto Serif SC · SIL Open Font License 1.1', read('assets/fonts/OFL.txt')].join('\n\n');
assert(!/<\/script/i.test(player + license));
const page = read('src/index.html');
const split = page.indexOf('<script id="art-data"');
assert(split > 0 && page.includes('url(./font.woff2)') && page.includes('src="./song.mp3"'));
const html = page.slice(0, split)
  .replace('<meta charset="utf-8">', `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="author" content="TUR1412"><link rel="icon" href="data:,">`)
  .replace('</title>', ` · v${version} 离线版</title>`)
  .replace('山河长镜电影预览', '山河长镜音乐动画')
  .replace('url(./font.woff2)', () => `url(${dataUrl('font/woff2', font)})`)
  .replace('src="./song.mp3"', () => `src="${dataUrl('audio/mpeg', audio)}"`)
  + `<script type="text/plain" id="licenses">${license}</script>`
  + `<script id="art-data" type="application/json">${json}</script>`
  + `<script>${player}</script></body></html>\n`;
assert(!/\b(?:src|href)="(?!data:)/i.test(html.slice(0, html.indexOf('<script'))));
assert(!/\b(?:WORK_REVIEW|FILM_REVIEW_RUN|DRIVE_DEBUG|FILM_QA_KEEP_PLAYING)\b|\/capture\//.test(player));
mkdirSync(out, {recursive:true});
writeFileSync(`${out}/${name}`, html);
console.log({name, bytes:Buffer.byteLength(html), sha256:digest(html), audioSHA256:digest(audio), images:referenced.size, continuations:Object.keys(extra).length, chapters:Object.keys(data.scenes).length, lyrics:lyrics.length, seconds:DURATION});
