import { readdirSync, readFileSync, statSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { attachR7Assets } from '../src/r7-assets';

const root = 'assets/r7';
const bundle = JSON.parse(readFileSync('assets/generated/art.json', 'utf8'));
attachR7Assets(bundle);
const expected = new Set<string>();
let rigs = 0, wheels = 0, actors = 0, scenePlates = 0;
function reference(url: string, owner: string) {
  assert(url.startsWith('./assets/r7/'), `${owner}: non-portable R7 asset URL ${url}`);
  const name = url.slice('./assets/r7/'.length);
  assert(!name.includes('..') && /^[a-z]+-(?:rig|wheel|actor|far|mid|near|occlusion)-\d+\.webp$/.test(name), `${owner}: invalid R7 asset path ${url}`);
  expected.add(name);
}
for (const [id, hero] of Object.entries(bundle.heroes) as [string, any][]) {
  assert.equal(hero.surfaceEdition, 7, `${id}: R7 edition marker missing`);
  assert.equal(hero.body, undefined, `${id}: redundant full-body texture retained`);
  assert.equal(hero.front, undefined, `${id}: redundant full-front texture retained`);
  for (const part of hero.rigSVG || []) { reference(part.image, `${id} rig`); rigs++; }
  for (const wheel of hero.wheels || []) { reference(wheel.image, `${id} wheel`); wheels++; }
}
for (const [id, scene] of Object.entries(bundle.scenes) as [string, any][]) {
  for (const key of ['far', 'mid', 'near', 'occlusion']) if (scene[key]) { reference(scene[key], `${id} ${key}`); scenePlates++; }
  for (const actor of scene.actors || []) if (actor.image) { reference(actor.image, `${id} ${actor.id}`); actors++; }
}
const present = new Set(readdirSync(root).filter((name) => name.endsWith('.webp')));
for (const name of expected) {
  assert(present.has(name), `R7 asset missing: ${name}`);
  const path = `${root}/${name}`, bytes = readFileSync(path), stat = statSync(path);
  assert(stat.size > 12 && stat.size < 800_000, `R7 WebP size out of range: ${name} (${stat.size})`);
  assert(bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP', `Invalid WebP signature: ${name}`);
}
for (const name of present) assert(expected.has(name), `Unreferenced R7 asset (remove it): ${name}`);
assert.equal(rigs, 421); assert.equal(wheels, 31); assert.equal(actors, 241); assert.equal(scenePlates, 52);
assert.equal(present.size, 745);
console.log({ passed: true, assets: present.size, rigParts: rigs, wheels, actorImages: actors, scenePlates, unreferenced: 0 });
