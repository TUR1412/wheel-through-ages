import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const tag = 'v1.0.0';
assert.equal('v' + JSON.parse(readFileSync('package.json', 'utf8')).version, tag);
export const root = `reports/release/${tag}`;
export const repo = 'https://github.com/TUR1412/wheel-through-ages';
export const download = `${repo}/releases/download/${tag}`;
export const rawDocs = `https://raw.githubusercontent.com/TUR1412/wheel-through-ages/${tag}/docs`;
export const site = 'https://tur1412.github.io/wheel-through-ages/';
export const notesName = `Release-Notes-${tag}.md`;
export const sha = (data: Uint8Array | string) => createHash('sha256').update(data).digest('hex');
export const read = (name: string) => readFileSync(`${root}/${name}`);

// Full, muted Chromium file playback through T=243, replay and five seeks passed
// on this exact HTML. Repeat playback before accepting a new digest. No local
// test reports, browser data or machine configuration belong in a release.
export const film = `Wheel-Through-Ages-${tag}-offline.html`;
export const playedSha = 'b3eb52ecf3bba763d8b02c08d9f7bdfa5a5b654eeb278d80c740ea777872d837';
export const plates = [
  { name: `Wheel-Through-Ages-${tag}-poster.jpg`, source: 'docs/first-edition.jpg', size: [2400, 3360],
    digest: '200c130530ce32381cdac6f9c5384ec6842a8639a55326830d618a8f75f60cb9' },
  { name: `Wheel-Through-Ages-${tag}-chapter-atlas.jpg`, source: 'docs/时代图录.jpg', size: [1600, 1432],
    digest: 'e8614a20fb7aa1e6d4887711cb094644f0bf78fb51a78ce3deef059a0849b3aa' },
  { name: `Wheel-Through-Ages-${tag}-four-scenes.jpg`, source: 'docs/四时长卷.jpg', size: [1600, 1544],
    digest: '5931a9597fc983b8b8d9896ae143f16d49e0c29d25e8f0edfd503dbdb81b6db8' },
] as const;
export const binaries = [film, ...plates.map(p => p.name)];
export const sums = 'SHA256SUMS.txt';
export function checkPlaybackHash() {
  assert.equal(sha(read(film)), playedSha, 'Rebuilt HTML differs from the film tested through 04:03');
}
