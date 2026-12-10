<div align="center">

<img src="docs/cover.jpg" alt="一轮过千秋：鹈鹕穿行于唐、宋与当代的音乐长卷。作者 TUR1412，opus55 × astra 联合开发。" width="100%" />

# 一轮过千秋

**Wheel Through Ages · 一只鹈鹕，骑过千年的山河。**

**作者：[TUR1412](https://github.com/TUR1412)**　｜　**联合开发：opus55 × astra**

[![Project checks](https://github.com/TUR1412/wheel-through-ages/actions/workflows/ci.yml/badge.svg)](https://github.com/TUR1412/wheel-through-ages/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-c9b47a?style=flat-square&labelColor=173942)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-Canvas_2D-9bb7ac?style=flat-square&labelColor=173942)
![Bun](https://img.shields.io/badge/Bun-%E2%89%A51.3-e5ddc1?style=flat-square&labelColor=173942)

[作品一览](#作品一览) · [快速开始](#快速开始) · [时代角色](#时代角色) · [开发指南](#开发指南) · [作者与开源](#作者与开源)

</div>

---

## 作品一览

> 车轮转过青铜与竹简，穿过长安与烟雨。五千年的风，仍吹在路上。

《一轮过千秋》是 **TUR1412** 创作并开源的历史主题音乐动画，由 **opus55 与 astra 联合开发**。一只鹈鹕沿着连续展开的画卷骑行，随时代改变造型、材质与载具，将场景、动作、歌词和音乐串成一段完整旅程。

整部动画使用 **TypeScript + Canvas 2D** 逐帧绘制，不依赖视频文件播放。开场从镂刻轮盘展开，途中有场景互动与材质特效，尾奏将沿途画幅汇成时代图谱，最终聚轮、落题。

| 04:03 完整影片 | 16 组时代场景 | 16 套角色与载具 | 42 句同步歌词 |
| :---: | :---: | :---: | :---: |
| 3 秒引入 + 240 秒歌曲 | 从文明初曙到当下 | 独立造型与驾驶机构 | 保留原文与时间点 |

- **连续镜头**：画卷随音乐推进，相机跟随同一条骑行路线，不是逐页切换的幻灯片。
- **真实动作联系**：脚与踏板、翼尖与操纵机构共享控制点；踏板、棘轮、缰绳、桨、帆等各有动作逻辑。
- **分时代材质**：陶纹、青铜、竹简、丝绢、水墨、青花、城市轨迹与晶体结构贯穿全片。
- **浏览器播放器**：播放／暂停、进度拖动、静音、全屏与键盘操作；运行不需要 API Key。

## 快速开始

准备 [Bun](https://bun.sh/) **1.3+**，然后执行：

```sh
git clone https://github.com/TUR1412/wheel-through-ages.git
cd wheel-through-ages
bun install --frozen-lockfile
bun run dev
```

打开 **[http://127.0.0.1:4173/](http://127.0.0.1:4173/)**，点击 **「开卷 · 聆听」**。

> [!TIP]
> 音乐、字体与绘画资源已包含在仓库中。初次加载需要解码素材；推荐使用桌面版 Chrome、Edge 或其他支持 Canvas 2D、WebP、Web Audio 的现代浏览器。请通过 HTTP 预览，不要直接双击 HTML。

<details>
<summary><b>播放器操作与驾驶检查页</b></summary>

<br>

| 操作 | 功能 |
| --- | --- |
| 空格／点击画面 | 播放或暂停 |
| ← / → | 后退或前进 5 秒 |
| `F` | 切换全屏 |
| `M` | 静音或恢复声音 |
| 拖动进度条 | 跳转至指定时间 |

驾驶检查页：[`?inspect=drive&hero=dawn`](http://127.0.0.1:4173/?inspect=drive&hero=dawn)。可以切换角色、暂停及拖动动作时间，单独观察驾驶机构。

</details>

## 时代角色

陶土的厚重、青铜的棱角、魏晋的清逸、唐代的繁丽、宋代的温润、青花与当代晶体——每一程都有自己的鹈鹕和载具。

<img src="docs/hero-overview.jpg" alt="16 套鹈鹕角色与载具：白羽原型、文明初曙、青铜、诸子、秦汉、魏晋、唐宋、元明清、近现代、当代与尾声。" width="100%" />

<div align="center">
<sub>实际角色骨架渲染图 · 并非仅替换服饰的同一个轮廓</sub>
</div>

## 开发指南

### 常用命令

| 命令 | 用途 |
| --- | --- |
| `bun run dev` | 构建并启动本地预览 |
| `bun run build` | 生成 `dist/` 静态站点 |
| `bun run preview` | 预览已生成的静态站点 |
| `bun run check` | 检查歌词、章节、镜头、接触与跳转确定性 |
| `bun run check:heroes` | 检查全部 16 套角色骨架与脚部接触 |
| `bun run check:effects` | 检查开场、尾奏、高潮及 Canvas 状态恢复 |
| `bun run art:build` | 从绘画源码重新生成场景与角色素材 |
| `bun run preview:image` | 从实际影片帧重新生成 README 封面 |
| `bun run audit` | 扫描敏感模式并生成资源清单 |

渲染指定时间的静帧：

```sh
bun run render --times=8,86.6,159.5,233
```

通常修改动画逻辑后重新运行 `bun run build` 即可；修改角色或场景绘画后，先执行 `bun run art:build`。绘画源码与预生成素材一并提供，首次克隆无需先重建美术资源。

<details>
<summary><b>项目结构</b></summary>

```text
wheel-through-ages/
├── src/                    TypeScript 绘画、动画与播放器
│   ├── bootstrap.ts        入口与素材准备
│   ├── player.ts           音频时钟、播放及加载控制
│   ├── renderer.ts         分层渲染流程
│   ├── world.ts            世界坐标、镜头、道路与角色姿态
│   ├── creatures.ts        角色骨架与动作
│   ├── driver-controls.ts  驾驶机构与接触点
│   ├── heroes-*.ts         角色及载具绘画
│   ├── scenes-*.ts         场景绘画
│   ├── cinematic-fx.ts     全片材质效果
│   ├── chorus-materials.ts 高潮材质结构
│   └── bookend-cinema.ts   开场与尾奏
├── assets/                 歌曲、歌词、字体与预生成绘画
├── scripts/                构建、预览、素材重建与检查
├── docs/                   封面、角色图、架构和整理记录
└── LICENSE                 MIT License
```

</details>

### 在线体验

[**开卷 · 聆听《一轮过千秋》 →**](https://tur1412.github.io/wheel-through-ages/)

GitHub Actions 持续构建与发布站点。项目代码、程序绘画及素材详见本仓库；部署文件由源码构建至 `dist/`，不额外维护手工复制的网页版本。

<div align="center">

[运行架构](docs/ARCHITECTURE.md)　·　[整理记录](docs/CLEANUP.md)　·　[素材与署名](ATTRIBUTION.md)

</div>

## 作者与开源

| 项目 | 署名／说明 |
| --- | --- |
| **作者** | **[TUR1412](https://github.com/TUR1412)** |
| **联合开发** | **opus55 × astra** |
| **项目技术** | TypeScript · Canvas 2D · Bun |
| **开源许可** | 原创代码与程序化美术资源使用 **[MIT License](LICENSE)** |
| **字体** | Noto Serif SC 子集，遵循 [SIL OFL 1.1](assets/fonts/OFL.txt) |
| **音乐与歌词** | 作者提供并随作品保留；不包含在 MIT 授权范围内，详见 [素材说明](ATTRIBUTION.md) |

欢迎学习、改进和复用本项目的实现。复用 MIT 范围内的内容时，请保留原始版权与许可证声明。

---

<div align="center">

**五千年的风，仍吹在路上。**

<sub>Created by TUR1412 · Developed jointly with opus55 &amp; astra</sub>

</div>
