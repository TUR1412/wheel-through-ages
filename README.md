<div align="center">

<a href="https://tur1412.github.io/wheel-through-ages/">
<img src="docs/cover.jpg" alt="一轮过千秋：鹈鹕行经唐、宋与当代的音乐画卷。点击在线观赏。" width="100%" />
</a>

# 一轮过千秋

<sub>W H E E L　T H R O U G H　A G E S</sub>

**一只鹈鹕，骑过千年的山河。**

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

全片由 **TypeScript 与 Canvas 2D** 逐帧绘制。车轮接着地面，双足带动机构；风掠过远山与衣羽，灯火在角色之间传递。开卷时轮盘映出沿途山河，尾奏中画幅重新汇拢，成为旅程的回声。

<div align="center">

**04:03** 全片　／　**16** 段画卷　／　**16** 套角色与载具　／　**42 句**同步歌词

<sub>3 秒引卷 · 240 秒原曲 · 连续跟随镜头 · 可拖动时间</sub>

</div>

## 四时长卷

四幅选页，四种材质。陶火的温度、长安的金色、宋雨的清润与星河的微光，取自影片中的真实时刻。纸色衬底与页边纹样用于图录排版，画面保留原始 16:9 比例。

<picture>
  <source media="(max-width: 640px)" srcset="docs/四时长卷-窄屏.jpg" />
  <img src="docs/四时长卷.jpg" alt="山河四阕：陶火初明、长安花开、一城烟雨、星河有约。四幅影片画面配以陶纹、花纹、水纹和晶体纹样。" width="100%" />
</picture>

<div align="center"><sub>实际渲染帧 · A 表示歌曲时间 · 窄屏按单列展卷</sub></div>

### 形随时代，动有来处

**陶与金。** 陶纹落在圆润的鸟体上，青铜转为棱角与铆接。至长安，羽扇、花轮与鎏金纹样一同舒展。

**墨与瓷。** 宋代的长颈白鸟行于水边；青花沿船身与羽面铺开。水墨卷浪、近景遮挡与场景演员，让行进有深浅层次。

**灯与星。** 近现代的机械线条连接当代晶体轨道。尾奏继续沿河展开，时代画幅随音乐汇来，最终聚成轮盘与题名。

## 十六章图录

全片由序章至尾声按时间推进。图录给出每一章的画幅、题签与取帧时刻；角色册单独展示身形和载具。

<details>
<summary><b>展开 · 十六章山河画幅</b></summary>

<br />

<a href="docs/时代图录.jpg"><img src="docs/时代图录.jpg" alt="十六章图录：序、文明初曙、钟鼎之声、百家行旅、山河一统、丝路长风、云水之间、长安花开、一城烟雨、驿路天涯、青花远航、月照人间、风雨新章、万家灯火、星河有约与灯火相传。" width="100%" /></a>

按歌曲时间排列。点击图片可查看原尺寸。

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

<img src="docs/ornaments/atelier.svg" alt="帧间有山河：绘画、骨架、镜头与音乐。" width="100%" />

场景绘画、活动骨架、镜头和歌词从源码生成；播放器按章节取得素材，并在同一音乐时间上合成画面。美术源文件与预生成资源同时保留，能直接播放，也能重新构建。

<details>
<summary><b>展开 · 从源码到画面的流程图</b></summary>

<br />

<img src="docs/创作脉络.svg" alt="原创绘画经过素材构建和静态发布，由浏览器按需加载，以 Canvas 2D 与音乐时间逐帧合成画面。" width="100%" />

详细时间关系、加载路径、渲染层次与调试 API 见 [架构图卷](docs/ARCHITECTURE.md)。

</details>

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
| `bun run check:heroes` / `bun run check:effects` | 角色动作／Canvas 特效检查 |
| `bun run check:docs` / `bun run audit` | 文档引用／敏感模式扫描 |
| `bun run art:build` | 从绘画源码重建素材 |
| `bun run preview:image` / `bun run preview:atlas` | 生成封面／十六章图录 |
| `bun run preview:four-scenes` / `bun run preview:ornaments` | 生成四幅选页／羽纹页眉与分隔纹样 |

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
