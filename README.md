<div align="center">

<a href="https://tur1412.github.io/wheel-through-ages/">
<img src="docs/ornaments/frontispiece.svg" alt="在线观赏《一轮过千秋》。月下，白羽鹈鹕骑着黄铜自行车穿过拱桥，远处是青山与灯火。" width="100%" />
</a>

# 一轮过千秋 · Wheel Through Ages

作者 **[TUR1412](https://github.com/TUR1412)**　／　联合开发 **opus55 × astra**

### [开卷 · 聆听 →](https://tur1412.github.io/wheel-through-ages/)

[![Project checks](https://github.com/TUR1412/wheel-through-ages/actions/workflows/ci.yml/badge.svg)](https://github.com/TUR1412/wheel-through-ages/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/License-MIT-cdbb83?style=flat-square&labelColor=14343c)](LICENSE)

[作品序](#一部可以打开的长卷)　·　[四时长卷](#四时长卷--四种观看入口)　·　[十六章图录](#十六章图录--一次看完山河的经纬)　·　[观看与运行](#观看与运行)　·　[创作脉络](#创作脉络--从笔触到逐帧)　·　[署名与许可](#署名与许可)

</div>

<img src="docs/ornaments/divider.svg" alt="" width="100%" />

<div align="center">
<img src="docs/cover.jpg" alt="R7 当前发布版的三幕实帧：长安灯市、宋代交灯与当代星河桥面。" width="100%" />
<br />
<sub>当前发布版 · main · R7 山河长镜 · 画面由影片实帧生成</sub>
</div>

## 一部可以打开的长卷

> 泥土留住月光，青铜响过山川。<br />
> 一只白鸟穿过花与烟雨，骑向仍在展开的明天。

《一轮过千秋》不是一张静态海报，而是一部 **TypeScript + Canvas 2D、04:03 的连续电影**：3 秒引卷，240 秒原曲，16 段时代画卷，42 行歌词，镜头沿同一条路从远古走到当代。

R7 将 16 套鹈鹕与载具的活动关节、轮组、场景和活动物件全部提升到高分辨率材质层，同时保留原有转轴、接地、脚踏 IK 与载具支撑。车轮顺着桥面起伏；宋代一盏灯从岸边传到翼尖；尾奏的河灯与远岸把一路的时间收束成一枚仍在转动的轮盘。

> **先看作品，再看结构。** 下面的四阕、十六章图录与形制册，都是从当前 R7 影片实帧生成的观看地图。

<div align="center">

**04:03** 全片　／　**16** 段画卷　／　**16** 套角色与载具　／　**42 句**同步歌词

<sub>3 秒引卷 · 240 秒原曲 · 连续跟随镜头 · 可拖动时间</sub>

</div>

## 四时长卷 · 四种观看入口

从陶土的暖赭到星河的冷蓝，沿着同一只鸟的羽色，可以看见时代变迁。每一格都对应影片中的真实时刻；点开长卷，先把整部作品的色温和节奏看懂。

<picture>
  <source media="(max-width: 640px)" srcset="docs/四时长卷-窄屏.jpg" />
  <img src="docs/四时长卷.jpg" alt="山河四阕：陶火初明、长安花开、一城烟雨、星河有约。四幅影片画面配以陶纹、花纹、水纹和晶体纹样。" width="100%" />
</picture>

<div align="center"><sub>影片原帧 · A 为歌曲时间，播放器时间为 T = A + 3 · 16:9 原比例保留</sub></div>

### 形随时代，动有来处

**陶与金。** 陶纹落在圆润的鸟体上，青铜转为棱角与铆接。R7 为可动羽片、轮缘、轴承和车架分件绘制釉面、金属与木纹，而非贴上一张静态整车图。至长安，羽扇、花轮与鎏金纹样一同舒展。

**墨与瓷。** 宋代的长颈白鸟行于水边；青花沿船身与羽面铺开。水墨卷浪、近景遮挡与场景演员，让行进有深浅层次。

**灯与星。** 近现代的机械线条连接当代晶体轨道。尾奏继续沿河展开，时代画幅随音乐汇来，最终聚成轮盘与题名。

## 十六章图录 · 一次看完山河的经纬

全片由序章至尾声按时间推进。图录把每一章放回它的歌曲时间 A，题签、色彩和取帧都来自当前 R7 版本；角色册单独展示十六套身形与载具。

<details>
<summary><b>展开 · 十六章山河画幅</b></summary>

<br />

<a href="docs/时代图录.jpg"><img src="docs/时代图录.jpg" alt="十六章图录：序、文明初曙、钟鼎之声、百家行旅、山河一统、丝路长风、云水之间、长安花开、一城烟雨、驿路天涯、青花远航、月照人间、风雨新章、万家灯火、星河有约与灯火相传。" width="100%" /></a>

[打开十六章图录](docs/时代图录.jpg)　·　[观看三幕副歌](docs/cover.jpg)　·　[查看当代桥面实帧](docs/preview.jpg)

</details>

<details>
<summary><b>展开 · 鹈鹕与载具形制册</b></summary>

<br />

<a href="docs/hero-overview.jpg"><img src="docs/hero-overview.jpg" alt="十六套时代鹈鹕与载具：白羽、陶土、青铜、竹简、甲胄、玉石、唐彩、宋墨、青花和晶体等不同形制。" width="100%" /></a>

每套形象由可动骨架和对应载具构成。脚部与踏板、翼尖与操纵机构共享控制点，踏动、棘轮、缰绳、桨、帆、阀门和平衡动作随载具变化。

</details>

<img src="docs/ornaments/divider.svg" alt="" width="100%" />

## 观看与运行

[**在线观赏完整 R7 作品 →**](https://tur1412.github.io/wheel-through-ages/)　·　[**下载最新离线版与图录 →**](https://github.com/TUR1412/wheel-through-ages/releases/latest)

### 离线观看

下载 [v1.0.0 单文件电影](https://github.com/TUR1412/wheel-through-ages/releases/download/v1.0.0/Wheel-Through-Ages-v1.0.0-offline.html)（30.0 MiB），保存到本地后双击 HTML，在浏览器里点击「开卷 · 聆听」。画面、原曲、歌词和字体都在这一个文件里，断网也能播放。[首发海报 · 月下骑行](docs/first-edition.jpg) 可单独收藏。

### 观众入口

- 点击 **「开卷 · 聆听」**，从片头开始观看；播放器总长 04:03，歌曲从第 3 秒进入。
- 页面焦点不在进度条上时，`←` / `→` 前后跳 5 秒；进度条获得焦点时方向键微调位置。拖动进度条可直接进入任一时代；`M` 静音，`F` 全屏。
- 想看结构时，可打开 [十六章图录](docs/时代图录.jpg)、[四阕长卷](docs/四时长卷.jpg) 或 [角色形制册](docs/hero-overview.jpg)。
- 线上无参数地址就是完整观众入口；开发者检查参数不属于主观影流程。

### 从源码运行网站

开发网站需要 [Bun 1.3+](https://bun.sh/)：

```bash
git clone https://github.com/TUR1412/wheel-through-ages.git
cd wheel-through-ages
bun install --frozen-lockfile
bun run dev
```

打开 `http://127.0.0.1:4173/`，点击 **「开卷 · 聆听」**。歌曲、字体、预生成绘画与 R7 关节资源均已包含，运行无需 API Key。网站构建产物通过 HTTP 加载各章资源。若要自行生成可以双击的单文件版，执行 `bun run build:offline`。使用 Bun 1.4.2 执行 `bun run release:prepare` 可在 `reports/release/v1.0.0/` 生成首发附件并核对实播版哈希。

<details>
<summary><b>播放器操作</b></summary>

| 操作 | 功能 |
| --- | --- |
| 空格／点击画面 | 播放或暂停 |
| `←` / `→` | 页面其他位置时后退／前进 5 秒；进度条聚焦时精细调整 |
| `F` / `M` | 全屏／静音 |
| 拖动进度条 | 跳转时间 |

推荐使用支持 Canvas 2D、WebP 与 Web Audio 的现代浏览器。技术检查入口和构建命令见[架构图卷](docs/ARCHITECTURE.md)。

</details>

## 创作脉络 · 从笔触到逐帧

<picture>
  <source media="(max-width: 720px)" srcset="docs/创作脉络-窄屏.svg" />
  <img src="docs/创作脉络.svg" alt="手卷、彩陶、书印与花轮车串起四个步骤。原画和骨架生成分层素材，Bun 构建站点，GitHub Pages 发布，浏览器用 Canvas 2D 按音乐时间逐帧绘制。" width="100%" />
</picture>

<div align="center"><sub>手卷绘景　·　陶轮成形　·　钤印成册　·　花轮启程</sub></div>

同一只鹈鹕在卷首骑着黄铜自行车，在影片中换上唐代花轮车，再沿宋代水路、近代车站和当代桥面继续前行。文档插画与影片均取自可重建的角色/场景源码；播放时，车轮、脚踏、羽翼、灯火和近景遮挡各自按绝对时间运动，镜头沿道路跟随。

### 文档索引

- [**架构图卷**](docs/ARCHITECTURE.md) — 双时钟、世界坐标、骨架机构、R7 分层与浏览器播放。
- [**版本整理札记**](docs/CLEANUP.md) — 745 张 R7 资源、去重、构建与质量门。
- [**署名与素材契约**](ATTRIBUTION.md) — 作者、联合开发与各类素材许可。

### 工作者入口

```bash
bun install --frozen-lockfile
bun run build             # 生成 dist/，验证完整发布入口
bun run check             # 时间轴、章节、镜头、交灯、确定性
bun run check:r7-assets   # 745 张 R7 WebP 的引用和签名
bun run check:heroes      # 16 套骨架与接触
bun run check:effects     # 特效状态与倒序像素
bun run check:docs        # 文档、图录与 SVG 引用
bun run audit             # 敏感模式与仓库清单
```

`dist/` 与 `reports/` 是构建/检查输出，不进入 Git；公开站点由 GitHub Actions 从 `main` 重建。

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

GitHub Actions 在 `main` 上运行完整检查并发布静态站点。浏览器按需取得 16 章 JSON 与 R7 资源；`dist/`、依赖和本地报告不纳入源文件版本控制。

</details>

<img src="docs/ornaments/divider.svg" alt="" width="100%" />

## 署名与许可

**作者 [TUR1412](https://github.com/TUR1412)**　／　**联合开发 opus55 × astra**

原创源代码与原创程序化美术采用 **[MIT License](LICENSE)**。Noto Serif SC 字体子集采用 [SIL OFL 1.1](assets/fonts/OFL.txt)。歌曲、录音与歌词随项目保留，**不包含在 MIT 授权范围内**，详见 [素材契约](ATTRIBUTION.md)。

<div align="center">

**五千年的风，仍吹在路上。**

<sub>Created by TUR1412 · Developed jointly with opus55 &amp; astra</sub>

</div>
