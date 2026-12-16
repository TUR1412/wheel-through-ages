import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { chapters, lyrics, PRE, DURATION } from '../src/data';
import { SCENES } from '../src/world';
import { ornaments } from './make-doc-ornaments';
import { atlas as projectAtlas } from './make-project-atlas';

const root = process.cwd();
const fail: string[] = [];
const read = (p: string) => readFileSync(resolve(root,p), 'utf8');
const has = (p: string) => existsSync(resolve(root,p));
const readme = read('README.md');
const docs = {
  'README.md': readme,
  'ATTRIBUTION.md': read('ATTRIBUTION.md'),
  'docs/ARCHITECTURE.md': read('docs/ARCHITECTURE.md'),
  'docs/CLEANUP.md': read('docs/CLEANUP.md'),
};
const json = JSON.parse(read('package.json')) as {scripts: Record<string,string>;license:string};
if (json.license !== 'MIT') fail.push('package.json license is not MIT');
if (PRE !== 3 || DURATION !== 243) fail.push(`timebase changed: PRE=${PRE}, DURATION=${DURATION}`);
if (chapters.length !== 16 || SCENES.length !== 16) fail.push(`expected 16 chapters: lyrics-data=${chapters.length}, render-scenes=${SCENES.length}`);
if (lyrics.length !== 42) fail.push(`expected 42 lyric lines, got ${lyrics.length}`);
for (const [label,re] of [
  ['README runtime',/TypeScript\s*(?:\+|·|与)\s*Canvas\s*2D/i],
  ['README duration',/04:03/],
  ['README lyric count',/42\s*(?:句|行)/],
  ['README author',/TUR1412/],
  ['README collaborator opus55',/opus55/i],
  ['README collaborator astra',/astra/i],
  ['README license',/MIT License/],
  ['README online site',/https:\/\/tur1412\.github\.io\/wheel-through-ages\//],
]) if (!re.test(readme)) fail.push(`${label} missing`);
for (const key of ['dev','build','preview','check','check:docs','check:heroes','check:effects','check:r7-assets','audit','preview:image','preview:atlas','preview:four-scenes','preview:ornaments','preview:project-atlas','render','art:build']) {
  if (!json.scripts[key]) fail.push(`package script missing: ${key}`);
}
for (const [scriptKey,script] of Object.entries(json.scripts)) {
  for (const m of script.matchAll(/(?:bun run |bun )((?:scripts\/)[\w./:-]+\.ts)/g))
    if (!has(m[1])) fail.push(`${scriptKey} points to a missing script: ${m[1]}`);
}
let imageReferences = 0;
const linkedImages = new Set<string>();
for (const [file, body] of Object.entries(docs)) {
  const images = [...body.matchAll(/<(?:img|source)\b[^>]*\b(?:src|srcset)=["']([^"']+)["']/gi)];
  for (const image of images) {
    imageReferences++;
    for (const candidate of image[1].split(',')) {
      const uri = candidate.trim().split(/\s+/)[0];
      if (/^(?:https?:|data:)/i.test(uri)) continue;
      const path = resolve(root, dirname(file), decodeURIComponent(uri));
      linkedImages.add(path);
      if (!existsSync(path)) fail.push(`${file} image missing: ${uri}`);
    }
  }
}
// Check every Markdown document, not only the README. Resolve relative paths from
// the containing file and verify local fragment links against that target's headings.
// GitHub turns the CJK middle dot into a hyphen (in addition to spacing).
// Preserve that slug shape so the checker matches the rendered Pages links.
const slug=(s:string)=>s.toLowerCase().replace(/<[^>]*>/g,'').replace(/[`*_~]/g,'').replace(/\s*[·•]\s*/g,'--').replace(/[^\p{L}\p{N}\s-]/gu,'').trim().replace(/\s+/g,'-');
const markdownFiles=Object.keys(docs); let checkedAnchors=0;
for (const file of markdownFiles) {
  const body=docs[file];
  for (const link of body.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
    let target=link[1]; if (/^(?:https?:|mailto:|data:)/i.test(target)) continue;
    try { target=decodeURIComponent(target); } catch { fail.push(`${file} has malformed URL encoding: ${link[1]}`); continue; }
    const hashIndex=target.indexOf('#'), pathPart=hashIndex<0?target:target.slice(0,hashIndex), anchor=hashIndex<0?'':target.slice(hashIndex+1);
    const targetPath=pathPart?resolve(root,dirname(file),pathPart):resolve(root,file);
    if (!existsSync(targetPath)) { fail.push(`${file} links to missing file: ${pathPart}`); continue; }
    if (anchor && targetPath.toLowerCase().endsWith('.md')) {
      const targetBody=readFileSync(targetPath,'utf8'), targetHeadings=new Set([...targetBody.matchAll(/^#{1,6}\s+(.+?)\s*#*$/gm)].map(m=>slug(m[1])));
      checkedAnchors++;
      if (!targetHeadings.has(anchor)) fail.push(`${file} links to missing heading: ${target}`);
    }
  }
}
// The visual atlas timestamps must point inside the matching rendered chapter.
const atlas=read('scripts/make-atlas.ts');
const focusBlock=atlas.match(/focusTime:Record<string,number>=\{([^}]+)\}/)?.[1]||'';
const focus=new Map([...focusBlock.matchAll(/([\w]+):([\d.]+)/g)].map(m=>[m[1],Number(m[2])]));
if (focus.size !== 16) fail.push(`atlas focus time count is ${focus.size}, expected 16`);
for (const c of SCENES) {
  const A=focus.get(c.id); if (A===undefined) { fail.push(`atlas focus time missing for ${c.id}`); continue; }
  if (A<c.start || A>c.end) fail.push(`atlas focus ${c.id}=${A}s outside chapter ${c.start}–${c.end}s`);
}
// Compare the published illustrations with fresh in-memory drawings. Importing
// a generator never writes into docs, so stale or missing files stay detectable.
const drawings = new Map(Object.entries(ornaments()).map(([name, svg]) =>
  [`docs/ornaments/${name}`, svg] as const));
const documents = new Map<string, string>(drawings);
documents.set('docs/创作脉络.svg', projectAtlas(false));
documents.set('docs/创作脉络-窄屏.svg', projectAtlas(true));
const expected = ['frontispiece','atelier','edition','credits','divider'].map(id => `docs/ornaments/${id}.svg`);
for (const path of expected) if (!documents.has(path)) fail.push(`No SVG generator for ${path}`);
let vectorReferences = 0;
for (const [path, generated] of documents) {
  if (!linkedImages.has(resolve(root,path))) fail.push(`No document displays ${path}`);
  if (!has(path)) { fail.push(`Missing SVG: ${path}`); continue; }
  const svg = read(path);
  if (svg.replaceAll('\r\n','\n') !== generated.replaceAll('\r\n','\n')) fail.push(`Rebuild ${path} with ${path.startsWith('docs/ornaments/') ? 'preview:ornaments' : 'preview:project-atlas'}`);
  if (/\b(?:NaN|Infinity|undefined)\b/.test(svg)) fail.push(`Invalid SVG value in ${path}`);
  const ids = new Set<string>();
  for (const [,id] of svg.matchAll(/\sid=["']([^"']+)["']/g)) {
    if (ids.has(id)) fail.push(`Duplicate SVG id ${id} in ${path}`);
    ids.add(id);
  }
  const refs = [...svg.matchAll(/(?:url\(\s*["']?#|(?:xlink:)?href=["']#)([^\s)"']+)/g)].map(m => m[1]);
  for (const [,names] of svg.matchAll(/aria-labelledby=["']([^"']+)["']/g)) refs.push(...names.split(/\s+/));
  for (const id of new Set(refs)) if (!ids.has(id)) fail.push(`Missing SVG target #${id} in ${path}`);
  vectorReferences += refs.length;
  if (path.startsWith('docs/创作脉络')) {
    const labels = [...svg.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g)].map(m => m[1]);
    for (const label of ['原画与骨架','素材生成','构建与发布','逐帧演出','04:03']) {
      if (!labels.includes(label)) fail.push(`Missing stage or end time ${label} in ${path}`);
    }
  }
}
const fourScenes = read('scripts/make-four-scenes.ts');
const plates = [...fourScenes.matchAll(/id:\s*'([^']+)',\s*A:\s*([\d.]+)/g)];
if (plates.length !== 4) fail.push(`four-scene plate count is ${plates.length}, expected 4`);
for (const [, id, seconds] of plates) {
  const scene = SCENES.find(c => c.id === id), A = Number(seconds);
  if (!scene || A < scene.start || A > scene.end) fail.push(`four-scene plate is outside chapter: ${id} at ${A}`);
}
const attribution=docs['ATTRIBUTION.md'];
if (!/TUR1412/.test(attribution) || !/opus55/.test(attribution) || !/astra/.test(attribution)) fail.push('author/collaborator attribution incomplete');
if (/鹈鹕.{0,16}(?:AI\s*助手|AI\s*工具)|使用[「“]鹈鹕[」”].{0,8}(?:助手|工具)/i.test(readme+attribution)) fail.push('outdated pelican-AI attribution remains');
for (const p of ['LICENSE','assets/fonts/OFL.txt','assets/song.mp3','assets/song.lrc','assets/generated/art.json','assets/generated/continuations.json','docs/cover.jpg','docs/preview.jpg','docs/hero-overview.jpg','docs/时代图录.jpg','docs/四时长卷.jpg','docs/四时长卷-窄屏.jpg','docs/创作脉络.svg']) if(!has(p)) fail.push(`required project/document file missing: ${p}`);
const ci=read('.github/workflows/ci.yml'); if(!/bun run check:docs/.test(ci)) fail.push('CI does not execute check:docs');
console.log(JSON.stringify({passed:fail.length===0,markdownFiles:Object.keys(docs).length,chapters:SCENES.length,lyrics:lyrics.length,checkedAnchors,imageReferences,svgFiles:documents.size,vectorReferences,atlasFocusEntries:focus.size,fourScenePlates:plates.length,issues:fail},null,2));
if(fail.length)process.exitCode=1;
