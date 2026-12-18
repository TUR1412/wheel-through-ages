import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { loadImage } from '@napi-rs/canvas';
import { binaries, checkPlaybackHash, download, film, notesName, plates, rawDocs,
  read, repo, root, sha, site, sums, tag } from './release-edition';

const expected = [...binaries, sums, notesName].sort();
const entries = readdirSync(root, { withFileTypes: true });
assert(entries.every(f => f.isFile()), 'Only regular files may be published');
assert.deepEqual(entries.map(f => f.name).sort(), expected, 'Unexpected release contents');
checkPlaybackHash();
const html = read(film).toString('utf8');
const notes = read(notesName).toString('utf8');
const clean = (path: string) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
assert(html.startsWith('<!doctype html>') && html.includes('一轮过千秋'));
assert(!html.includes('\r') && !/[\r\0]/.test(notes), 'Expected LF text');
assert(!/<(?:iframe|object|embed)\b|<script\b[^>]*\bsrc=/i.test(html));
assert(!/\b(?:WORK_REVIEW|FILM_REVIEW_RUN|DRIVE_DEBUG|FILM_QA_KEEP_PLAYING)\b|\/capture\//.test(html));
const text = html.replace(/data:[^,;]+;base64,[A-Za-z0-9+/=]+/g, '[binary]') + notes;
assert(!/(?:[A-Z]:\\Users\\|\\AppData\\Roaming\\|\/(?:Users|home|root)\/[^/ ]+\/|github_pat_[A-Za-z\d_]{20,}|gh[pousr]_[A-Za-z\d_]{20,}|AKIA[A-Z\d]{16}|-----BEGIN (?:RSA |OPENSSH |EC |DSA )?PRIVATE KEY-----)/i.test(text), 'Unexpected private data in release text');
const scripts = [...html.matchAll(/<script\b[^>]*>/gi)].map(match => match[0]);
assert.deepEqual(scripts, ['<script type="text/plain" id="licenses">', '<script id="art-data" type="application/json">', '<script>']);
const player = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
assert(player.startsWith('window.FILM_MODE=true;'));
const cspHash = createHash('sha256').update(player).digest('base64');
const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1];
assert(csp, 'Missing CSP');
assert.deepEqual(csp.split('; '), ["default-src 'none'", "base-uri 'none'", "form-action 'none'",
  "connect-src 'none'", 'img-src data:', 'font-src data:', 'media-src data:', "style-src 'unsafe-inline'", `script-src 'sha256-${cspHash}'`]);
for (const [type, path] of [['audio/mpeg', 'assets/song.mp3'], ['font/woff2', 'assets/fonts/film-serif.woff2']]) {
  const parts = html.split(`data:${type};base64,`);
  assert.equal(parts.length, 2, `Expected a single ${type}`);
  const data = parts[1].match(/^[A-Za-z0-9+/=]+/)?.[0];
  assert(data && Buffer.from(data, 'base64').equals(readFileSync(path)), `Embedded ${type} differs from source`);
}
for (const phrase of ['作者 TUR1412', '联合开发 opus55 × astra', clean('LICENSE'), clean('assets/fonts/OFL.txt')]) {
  assert(html.includes(phrase), 'Missing attribution or license text');
}
assert.equal(sha(readFileSync('assets/song.lrc')), '8e84cc4da75e173edd20f0c35d2827e18b53c622e299ce09e09b444eb2ce7828');
const json = html.split(scripts[1])[1].split('</script>')[0];
assert(!json.includes('__asset') && !json.includes('./assets/'));
const data = JSON.parse(json);
assert.equal(Object.keys(data.scenes).length, 16);
assert.equal(Object.keys(data.heroes).length, 16);
const embedded = [...json.matchAll(/data:image\/webp;base64,([a-zA-Z0-9+/=]+)/g)]
  .map(m => sha(Buffer.from(m[1], 'base64')));
const frames = readdirSync('assets/r7').map(name => sha(readFileSync(`assets/r7/${name}`)));
const extra = Object.values(JSON.parse(clean('assets/generated/continuations.json'))) as string[];
assert.deepEqual([embedded.length, frames.length, extra.length], [750, 745, 5]);
assert.deepEqual(embedded.sort(), [...frames, ...extra.map(src => sha(Buffer.from(src.split(',')[1], 'base64')))].sort());
for (const p of plates) {
  const bytes = read(p.name);
  assert.equal(sha(bytes), p.digest, p.name);
  assert(bytes.equals(readFileSync(p.source)) && bytes.length < 800000 && bytes.readUInt16BE() === 0xffd8);
  const image = await loadImage(bytes);
  assert.deepEqual([image.width, image.height], [...p.size]);
}
assert.equal(read(sums).toString('utf8'), binaries.map(name => `${sha(read(name))}  ${name}\n`).join(''), 'Invalid release manifest');
for (const name of expected) assert(notes.includes(`](${download}/${name})`), `No direct link to ${name}`);
for (const link of notes.matchAll(/\]\(([^)]+)\)/g)) {
  const url = link[1];
  assert(url === site || url === `${repo}/tree/${tag}` || url.startsWith(`${repo}/blob/${tag}/`) ||
    url.startsWith(`${rawDocs}/`) || expected.some(n => url === `${download}/${n}`), `Unversioned release link: ${url}`);
  if (url.startsWith(rawDocs)) readFileSync(`docs/${decodeURIComponent(url.slice(rawDocs.length + 1))}`);
  if (url.startsWith(`${repo}/blob/${tag}/`)) readFileSync(url.slice(`${repo}/blob/${tag}/`.length));
}
for (const phrase of ['作者 TUR1412', '联合开发 opus55 × astra', 'SIL Open Font License 1.1', 'ACE-Step', '不在 MIT 授权范围内',
  '原始 LRC', '静音测试', '243 秒', '未评估听感', '流畅度', '五次跳转']) assert(notes.includes(phrase), `Missing: ${phrase}`);
console.log({ passed: true, tag, attachments: expected.length, sha256: sha(read(film)),
  webp: embedded.length, sourceAudioAndFont: true, cspHashVerified: true, checksums: binaries.length });
