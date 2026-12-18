import { strict as assert } from 'node:assert';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { binaries, checkPlaybackHash, download, film, notesName, plates, rawDocs,
  read, repo, root, sha, site, sums, tag } from './release-edition';

checkPlaybackHash();
for (const p of plates) {
  assert.equal(sha(readFileSync(p.source)), p.digest, `Reviewed illustration changed: ${p.source}`);
  copyFileSync(p.source, `${root}/${p.name}`);
}
const [poster, atlas, scenes] = plates.map(p => `${download}/${p.name}`);
const source = `${repo}/blob/${tag}`;
const mb = (read(film).length / 1024 / 1024).toFixed(1);
const notes = `### 一轮过千秋 · 山河长镜

**作者 TUR1412**　／　**联合开发 opus55 × astra**

[![长安灯市、宋代交灯与当代星河桥面，三幅 R7 电影实帧](${rawDocs}/cover.jpg)](${site})

**[开卷 · 在线聆听](${site})**　·　**[下载单文件电影 · ${mb} MiB](${download}/${film})**　·　[收藏首发海报](${poster})

> 陶火映上白羽，长安的鱼灯游过街市。到烟雨江南，岸边的人把一盏灯交到鹈鹕翼尖。再往前，桥上的灯一盏盏亮起来。

车轮把十六段山河连成一条路。时代更迭，鹈鹕换上新的羽饰和载具，镜头始终跟着它往前走。全片 **04:03**，从 3 秒引卷进入 240 秒原曲，42 行歌词随歌声展开。

### 怎么看

将上面的 HTML 保存到本地，双击用现代浏览器打开，点 **「开卷 · 聆听」**。画面、播放器、MP3、歌词与字体都已内嵌，断网也能看。

- 按空格播放或暂停，拖动进度条可从任意一幕看起。按 \`F\` 全屏，按 \`M\` 静音。
- 在画面上按 \`←\` 或 \`→\` 跳转 5 秒。进度条获得焦点时，方向键可微调位置。

### 图录与海报

| 藏品 | 画面 | 尺寸 |
| --- | --- | --- |
| [首发海报 · 月下骑行](${poster}) | 以片中白羽鹈鹕和铜轮车绘制的竖版插画 | 2400 × 3360 |
| [十六章图录](${atlas}) | 每章选一帧，沿时间轴读完整部影片 | 1600 × 1432 |
| [四幕画卷](${scenes}) | 陶火初明、长安花开、一城烟雨、星河有约 | 1600 × 1544 |

<details>
<summary>展开十六章图录与鹈鹕载具形制册</summary>

[![十六章电影实帧](${rawDocs}/${encodeURIComponent('时代图录.jpg')})](${atlas})

![不同时代的鹈鹕与载具](${rawDocs}/hero-overview.jpg)

</details>

### 画面是怎么动起来的

TypeScript 和 Canvas 2D 按歌曲时间绘制每一帧。车轮的转角取决于走过的路程，腿部关节跟随脚踏，近景在镜头经过时遮住车身。R7 单文件包含 745 张 WebP 素材和 5 张延展景，支持倒回宋代重看交灯的一瞬。

[版本源码](${repo}/tree/${tag})　·　[架构图卷](${source}/docs/ARCHITECTURE.md)　·　[发行说明下载](${download}/${notesName})

<details>
<summary>文件校验与播放测试</summary>

把 [SHA256SUMS.txt](${download}/${sums}) 与 HTML、三张 JPG 放在同一目录，在支持 sha256sum 的终端运行 \`sha256sum -c SHA256SUMS.txt\`。只下载电影时，可在 PowerShell 运行 \`Get-FileHash ./${film} -Algorithm SHA256\`，对照清单第一行。

这份 HTML 通过了 Chromium 本地文件静音测试。按 1 倍速播放 243 秒，覆盖 16 章与 42 行歌词，音轨到达 240 秒，未观察到外部请求、缓冲事件或播放器报错。重播和五次跳转通过。无头浏览器测试时画面有明显卡顿，实际流畅度取决于设备与浏览器。本次测试未评估听感。

</details>

### 署名与许可

作者 TUR1412　·　联合开发 opus55 × astra

原创 TypeScript 代码与程序化美术采用 [MIT](${source}/LICENSE)。内嵌的 Noto Serif SC 字体子集适用 [SIL Open Font License 1.1](${source}/assets/fonts/OFL.txt)。两份许可原文都在离线 HTML 中。

离线版内嵌仓库原始 MP3 和同步歌词。[原始 LRC](${source}/assets/song.lrc) 随版本源码提供，元数据标注「原创中文演唱 · ACE-Step」「一轮过千秋制作组」。**歌曲、录音与歌词不在 MIT 授权范围内**，相关权利归相应权利人。本次发行不授予额外的音乐或歌词使用许可。详见[署名与素材契约](${source}/ATTRIBUTION.md)。
`;
writeFileSync(`${root}/${notesName}`, notes);
writeFileSync(`${root}/${sums}`, binaries.map(name => `${sha(read(name))}  ${name}\n`).join(''));
console.log({ tag, offlineMiB: mb, artwork: plates.length, playbackHashMatched: true });
