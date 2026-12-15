<div align="center">

<a href="https://tur1412.github.io/wheel-through-ages/">
<img src="docs/ornaments/frontispiece.svg" alt="在线观赏《一轮过千秋》。月下，白羽鹈鹕骑着黄铜自行车穿过拱桥，远处是青山与灯火。" width="100%" />
</a>

# 一轮过千秋 · Wheel Through Ages

作者 **[TUR1412](https://github.com/TUR1412)**　／　联合开发 **opus55 × astra**

### [开卷 · 聆听 →](https://tur1412.github.io/wheel-through-ages/)

[![Project checks](https://github.com/TUR1412/wheel-through-ages/actions/workflows/ci.yml/badge.svg)](https://github.com/TUR1412/wheel-through-ages/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/License-MIT-cdbb83?style=flat-square&labelColor=14343c)](LICENSE)

[作品序](#作品序)　·　[四时长卷](#四时长卷)　·　[十六章图录](#十六章图录)　·　[快速开始](#快速开始)　·　[创作脉络](#创作脉络)　·　[署名与许可](#署名与许可)

</div>

<img src="docs/ornaments/divider.svg" alt="" width="100%" />

## 作品序

> 泥土留住月光，青铜响过山川。<br />
> 一只白鸟穿过花与烟雨，骑向仍在展开的明天。

《一轮过千秋》以**鹈鹕骑行**串起十六段历史画卷。从文明初曙到当代，角色的身形、材质与载具依次变化，风景、歌词、音乐与动作沿同一条行旅路线展开。

全片由 **TypeScript 与 Canvas 2D** 逐帧绘制。R7 对 16 套鹈鹕与载具的活动关节、轮组、场景和活动物件作了高分辨率材质精修，同时保留原有转轴、接地和脚踏关系。车轮顺着桥面起伏；行至宋代，一盏灯从岸边传到它的翼尖；开卷时映在轮盘里的山河，到了尾奏又一幅幅聚拢。

<div align="center">

**04:03** 全片　／　**16** 段画卷　／　**16** 套角色与载具　／　**42 句**同步歌词

<sub>3 秒引卷 · 240 秒原曲 · 连续跟随镜头 · 可拖动时间</sub>

</div>

## 四时长卷

从陶土的暖赭到星河的冷蓝，沿着同一只鸟的羽色，可以看见时代变迁。

<picture>
  <source media="(max-width: 640px)" srcset="docs/四时长卷-窄屏.jpg" />
  <img src="docs/四时长卷.jpg" alt="山河四阕：陶火初明、长安花开、一城烟雨、星河有约。四幅影片画面配以陶纹、花纹、水纹和晶体纹样。" width="100%" />
</picture>

<div align="center"><sub>影片原帧 · A 为歌曲时间，播放器时间比它多 3 秒</sub></div>

### 形随时代，动有来处

**陶与金。** 陶纹落在圆润的鸟体上，青铜转为棱角与铆接。R7 为可动羽片、轮缘、轴承和车架分件绘制釉面、金属与木纹，而非贴上一张静态整车图。至长安，羽扇、花轮与鎏金纹样一同舒展。

**墨与瓷。** 宋代的长颈白鸟行于水边；青花沿船身与羽面铺开。水墨卷浪、近景遮挡与场景演员，让行进有深浅层次。

**灯与星。** 近现代的机械线条连接当代晶体轨道。尾奏继续沿河展开，时代画幅随音乐汇来，最终聚成轮盘与题名。

## 十六章图录

全片由序章至尾声按时间推进。图录给出每一章的画幅、题签与取帧时刻；角色册单独展示身形和载具。

<details>
<summary><b>展开 · 十六章山河画幅</b></summary>

<br />

<a href="docs/时代图录.jpg"><img src="docs/时代图录.jpg" alt="十六章图录：序、文明初曙、钟鼎之声、百家行旅、山河一统、丝路长风、云水之间、长安花开、一城烟雨、驿路天涯、青花远航、月照人间、风雨新章、万家灯火、星河有约与灯火相传。" width="100%" /></a>

[十六章原图](docs/时代图录.jpg)　·　[唐、宋与当代三幕剧照](docs/cover.jpg)　·　[星河有约单帧](docs/preview.jpg)

</details>

<details>
<summary><b>展开 · 鹈鹕与载具形制册</b></summary>

<br />

<a href="docs/hero-overview.jpg"><img src="docs/hero-overview.jpg" alt="十六套时代鹈鹕与载具：白羽、陶土、青铜、竹简、甲胄、玉石、唐彩、宋墨、青花和晶体等不同形制。" width="100%" /></a>

每套形象由可动骨架和对应载具构成。脚部与踏板、翼尖与操纵机构共享控制点，踏动、棘轮、缰绳、桨、帆、阀门和平衡动作随载具变化。

</details>

<img src="docs/ornaments/divider.svg" alt="" width="100%" />

## 快速开始

[**在线观赏完整作品 →**](https://tur1412.github.io/wheel-through-ages/)

本地运行需要 [Bun 1.3+](https://bun.sh/)：

```bash
git clone https://github.com/TUR1412/wheel-through-ages.git
cd wheel-through-ages
bun install --frozen-lockfile
bun run dev
```

打开 `http://127.0.0.1:4173/`，点击 **「开卷 · 聆听」**。歌曲、字体与预生成绘画均已包含，运行无需 API Key。通过 HTTP 服务打开页面；直接双击 HTML 无法完成资源请求。

<details>
<summary><b>播放器操作</b></summary>

| 操作 | 功能 |
| --- | --- |
| 空格／点击画面 | 播放或暂停 |
| `←` / `→` | 后退／前进 5 秒 |
| `F` / `M` | 全屏／静音 |
| 拖动进度条 | 跳转时间 |

[驾驶观察页](https://tur1412.github.io/wheel-through-ages/?inspect=drive&hero=dawn)可切换角色、暂停和拖动动作时间。推荐使用支持 Canvas 2D、WebP 与 Web Audio 的现代浏览器。

</details>

## 创作脉络

<picture>
  <source media="(max-width: 720px)" srcset="docs/创作脉络-窄屏.svg" />
  <img src="docs/创作脉络.svg" alt="手卷、彩陶、书印与花轮车串起四个步骤。原画和骨架生成分层素材，Bun 构建站点，GitHub Pages 发布，浏览器用 Canvas 2D 按音乐时间逐帧绘制。" width="100%" />
</picture>

<div align="center"><sub>手卷绘景　·　陶轮成形　·　钤印成册　·　花轮启程</sub></div>

同一只鹈鹕在卷首骑着黄铜自行车，在这里换上了唐代的花轮车。两幅插图都取用了影片的[角色绘画源码](src/heroes-early.ts)。播放时，车轮、脚踏和羽翼各自运动，镜头沿着道路跟随。

### 文档索引

- [**架构图卷**](docs/ARCHITECTURE.md) — 双时钟、世界坐标、骨架机构与浏览器播放。
- [**版本整理札记**](docs/CLEANUP.md) — 源文件收录范围、素材去重与可复现构建。
- [**署名与素材契约**](ATTRIBUTION.md) — 作者、联合开发与各类素材许可。

<details>
<summary><b>开发命令与目录</b></summary>

| 命令 | 用途 |
| --- | --- |
| `bun run dev` | 构建并启动本地预览 |
| `bun run build` / `bun run preview` | 构建静态站点／预览 `dist/` |
| `bun run check` | 歌词、章节、镜头、交接与帧确定性 |
| `bun run check:r7-assets` / `bun run check:heroes` / `bun run check:effects` | R7 图像资产完整性、角色动作／Canvas 特效检查 |
| `bun run check:docs` / `bun run audit` | 文档引用／敏感模式扫描 |
| `bun run art:build` | 从绘画源码重建素材 |
| `bun run preview:image` / `bun run preview:atlas` | 生成三幕剧照和十六章图录 |
| `bun run preview:four-scenes` | 生成《山河四阕》的双列和单列选页 |
| `bun run preview:ornaments` | 绘制卷首、三幅页眉和金羽分隔纹样 |
| `bun run preview:project-atlas` | 绘制横版和窄屏版创作流程图 |

```text
src/           绘画、动作、镜头、特效、歌词与播放器
assets/        歌曲、歌词、字体和预生成绘画资源
scripts/       构建、预览、图录生成与质量检查
docs/          图录、技术说明与版本记录
LICENSE        原创代码与程序化美术的 MIT 许可
```

修改逻辑后执行 `bun run build`；修改角色或场景绘画后先执行 `bun run art:build`。指定时间的静帧可用 `bun run render --times=8,86.6,159.5,233` 生成。

GitHub Actions 运行检查并发布静态站点。浏览器按需取得分章 JSON；`dist/`、依赖和本地报告不纳入源文件版本控制。

</details>

<img src="docs/ornaments/divider.svg" alt="" width="100%" />

## 署名与许可

**作者 [TUR1412](https://github.com/TUR1412)**　／　**联合开发 opus55 × astra**

原创源代码与原创程序化美术采用 **[MIT License](LICENSE)**。Noto Serif SC 字体子集采用 [SIL OFL 1.1](assets/fonts/OFL.txt)。歌曲、录音与歌词随项目保留，**不包含在 MIT 授权范围内**，详见 [素材契约](ATTRIBUTION.md)。

<div align="center">

**五千年的风，仍吹在路上。**

<sub>Created by TUR1412 · Developed jointly with opus55 &amp; astra</sub>

</div>
