<div align="center">

<img src="docs/cover.jpg" alt="一轮过千秋·作者 TUR1412 与 opus55 × astra 联合开发的音乐长卷封面" width="100%" />

# 一轮过千秋

### WHEEL THROUGH AGES

**一只鹈鹕，骑过千年的山河。**

**作者　[TUR1412](https://github.com/TUR1412)**　　**联合开发　opus55 × astra**

[![Project checks](https://github.com/TUR1412/wheel-through-ages/actions/workflows/ci.yml/badge.svg)](https://github.com/TUR1412/wheel-through-ages/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/原创代码-MIT-cdbb83?style=flat-square&labelColor=14343c)](LICENSE)
![Canvas 2D](https://img.shields.io/badge/Canvas-2D-9cb9a9?style=flat-square&labelColor=14343c)
![Runtime](https://img.shields.io/badge/Bun-1.3%2B-e8ddbe?style=flat-square&labelColor=14343c)

[在线观赏](https://tur1412.github.io/wheel-through-ages/)　·　[快速开始](#快速开始)　·　[十六章图录](#十六章图录)　·　[创作脉络](#创作脉络)　·　[项目结构](#项目结构)　·　[署名与许可](#署名与许可)

</div>

---

<div align="center">

> 车轮转过青铜与竹简，穿过长安与烟雨。<br />
> 一只白鸟一路向前，五千年的风仍吹在路上。

</div>

## 作品序

《一轮过千秋》是一部以**鹈鹕骑行**为主线的历史主题音乐动画。角色穿越十六段时代画卷，在各自的场景中换上不同造型与载具；动作、歌词、风景与音乐沿同一条行旅路线展开。

画面由原创 **TypeScript 与 Canvas 2D** 程序绘制。不是剪辑好的视频：镜头、鹈鹕骨架、载具、场景演员、歌词与特效，都在播放时依时间逐帧生成。

| 一卷 | 十六程 | 四十二句 | 同一条路 |
| --- | --- | --- | --- |
| **04:03** 全片 | **16** 章历史画卷 | **42** 句原词同步 | 连续跟随镜头与骑行动作 |
| 00:03 引卷 + 04:00 原曲 | 序章至尾声皆有场景 | 保留逐句文本与时间点 | 进度可拖动，时间可直接复现 |

## 快速开始

**在线观赏：[开卷 · 聆听《一轮过千秋》 →](https://tur1412.github.io/wheel-through-ages/)**

本地运行需要 [Bun 1.3+](https://bun.sh/)。克隆仓库后执行：

```bash
git clone https://github.com/TUR1412/wheel-through-ages.git
cd wheel-through-ages
bun install --frozen-lockfile
bun run dev
```

打开终端显示的 `http://127.0.0.1:4173/`，点击 **「开卷 · 聆听」**。请通过本地 HTTP 服务运行，不要直接双击 HTML。完整歌曲、字体与预生成绘画都已随仓库提供；首次访问先加载小型章节索引、缩略图和开篇素材，其余章节画层在播放或跳转时按需展开。

> [!TIP]
> 推荐桌面版 Chrome、Edge 或其他支持 Canvas 2D、WebP 与 Web Audio 的现代浏览器。项目播放不需要 API Key。

<details>
<summary><b>播放器与驾驶操作</b></summary>

<br />

| 操作 | 播放器 | 驾驶观察页 |
| --- | --- | --- |
| 空格／点击画面 | 播放或暂停 | — |
| `←` / `→` | 后退／前进 5 秒 | — |
| `F` / `M` | 全屏／静音 | — |
| 拖动进度条 | 跳到指定时间 | — |
| [`?inspect=drive&hero=dawn`](http://127.0.0.1:4173/?inspect=drive&hero=dawn) | — | 切换角色、暂停及拖动动作时间 |

</details>

## 十六章图录

以下画幅取自各章镜头焦点时刻。由文明初曙、钟鼎诸子到唐宋烟雨、青花远航，再来到当代与尾声；形象、车辆和场景随时代变化。

<img src="docs/时代图录.jpg" alt="《一轮过千秋》十六章视觉图录：序、文明初曙、钟鼎之声、百家行旅、山河一统、丝路长风、云水之间、长安花开、一城烟雨、驿路天涯、青花远航、月照人间、风雨新章、万家灯火、星河有约与灯火相传。" width="100%" />

<div align="center"><sub>按歌曲时间顺序排列 · A 为歌曲秒数 · 章图取自实际渲染帧</sub></div>

### 鹈鹕的十六套身段

每朝一形，每程一乘。鹈鹕的轮廓、羽色和载具一同变换，不是同一只静止剪影只更换服饰。

<img src="docs/hero-overview.jpg" alt="十六套时代鹈鹕形象与载具骨架总览" width="100%" />

<div align="center"><sub>每一造型均由独立的可动骨架与对应载具构成</sub></div>

### 行旅与材质

- **身体与机器相连**：腿部踏动对应的机构；翼尖与握把、索缆或控制点衔接。脚踏、棘轮、缰绳、桨、帆、阀门和平衡装置依形制动作。
- **场景不是静背景**：远中近画层、场景演员与行进路线分层，互动有起因、有动作，也有落点。
- **材质随时代而变**：陶纹、青铜、竹简、丝绢、水墨、青花、现代城市轨迹与当代晶体各有视觉语言。
- **高潮更成章法**：唐代鎏金花屏、宋代玉墨卷浪和当代晶体轨道分别展开；效果为歌词和主体留出阅读层次。
- **尾奏续行而非留白**：沿途时代画幅随原曲逐渐汇来，汇成图谱，聚轮之后再落下题名。

## 创作脉络

<img src="docs/创作脉络.svg" alt="从场景与鹈鹕绘画源码，经素材分章生成、Canvas 分层逐帧渲染，到 GitHub Pages 静态发布，并以统一音乐时钟推进歌词、镜头、动作和特效的项目流程图" width="100%" />

## 项目结构

<details>
<summary><b>展开源码索引</b></summary>

```text
wheel-through-ages/
├── src/
│   ├── scenes-early.ts / scenes-late.ts   场景绘画源码
│   ├── heroes-early.ts / heroes-late.ts   时代鹈鹕与载具
│   ├── creature-assets.ts                 角色可动骨架分片
│   ├── creatures.ts / driver-controls.ts  动作、驾驶与接触点
│   ├── world.ts / choreography.ts         画幅坐标、时间、镜头与调度
│   ├── renderer.ts                        Canvas 分层合成
│   ├── cinematic-fx.ts                    全片材质与场景特效
│   ├── chorus-materials.ts                高潮材质结构
│   ├── bookend-cinema.ts / coda-score.ts  开卷与尾声
│   ├── data.ts / kinetic-lyrics.ts        歌词、时间与动效排版
│   └── bootstrap.ts / player.ts           资源加载与浏览器播放器
├── assets/
│   ├── generated/                         可复现的预生成绘画素材
│   ├── song.mp3 / song.lrc                原曲与 42 句歌词
│   └── fonts/                              字体子集与 SIL OFL 许可
├── scripts/                                构建、图录生成与质量检查
├── docs/                                   封面、图录、结构与素材说明
└── LICENSE                                 原创代码／程序美术的 MIT 许可
```

</details>

## 构建 · 校验 · 再生成

| 命令 | 用途 |
| --- | --- |
| `bun run dev` | 构建并启动本地预览 |
| `bun run build` | 生成可发布的 `dist/` 静态站点 |
| `bun run preview` | 预览已构建的静态站点 |
| `bun run check` | 歌词、场景、镜头、交接与帧确定性校验 |
| `bun run check:heroes` | 检查 16 套角色骨架及脚部接触 |
| `bun run check:effects` | 检查开场、高潮、尾奏及 Canvas 状态恢复 |
| `bun run audit` | 扫描资源清单与敏感模式 |
| `bun run render --times=8,86.6,159.5,233` | 渲染指定影片时间的静帧 |
| `bun run art:build` | 从场景与角色源码重建绘画素材 |
| `bun run preview:image` / `bun run preview:atlas` | 生成 README 封面／十六章图录 |

修改动画逻辑后运行 `bun run build`；修改场景或角色绘画后先执行 `bun run art:build`，再构建站点。首次克隆不需要重建美术资源：源码与可直接播放的预生成素材一并保存。

构建与校验在 GitHub Actions 上自动运行；`dist/` 由构建生成，不纳入源文件版本控制。浏览器端章节以独立静态 JSON 分片按需加载，适合 GitHub Pages 的仓库子路径部署。

## 署名与许可

| 项目 | 署名与范围 |
| --- | --- |
| **作者** | **[TUR1412](https://github.com/TUR1412)** |
| **联合开发** | **opus55 × astra** |
| **原创程序与程序化美术** | **[MIT License](LICENSE)** |
| **字体子集** | Noto Serif SC；遵循 [SIL Open Font License 1.1](assets/fonts/OFL.txt) |
| **歌曲、录音与歌词** | 随项目提供，**不包含在 MIT 授权中**；来源及许可边界见 [素材说明](ATTRIBUTION.md) |

> MIT 开源范围仅限仓库原创源代码与原创程序化美术。音乐、歌词及第三方字体继续归各自权利人所有，使用时遵守各自许可。

[素材与署名](ATTRIBUTION.md)　·　[运行架构](docs/ARCHITECTURE.md)　·　[仓库整理记录](docs/CLEANUP.md)

---

<div align="center">

**山河仍在展开，下一程由我们来唱。**

<sub>Created by TUR1412 · Developed jointly with opus55 &amp; astra</sub>

</div>
