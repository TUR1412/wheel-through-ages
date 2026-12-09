# 一轮过千秋 · Wheel Through Ages

**一只鹈鹕，骑过千年的山河。**<br>
**制作方式：** 开发者构思与审看，使用「鹈鹕」AI 助手协作完成程序、动画与素材处理。

《一轮过千秋》是一部以**鹈鹕为主角**的历史主题音乐动画。鹈鹕沿着连续展开的画卷前行，从文明初曙走过青铜、诸子、秦汉、魏晋、隋唐、宋元明清，来到近现代与当下；每个时代有对应的角色造型、载具、场景和互动。这里的“鹈鹕”指作品中的鸟类角色。

画面由 TypeScript 与 Canvas 2D 在浏览器中逐帧绘制，配合完整歌曲、逐句歌词、连续镜头和材质特效。开场从镂刻轮盘展开；尾奏将沿途画幅汇成时代图谱，再聚轮、落题。

![《一轮过千秋》里的鹈鹕与穿越千年的时代长卷](docs/preview.jpg)

不同朝代的鹈鹕角色与载具设计：

![16 套时代鹈鹕角色与载具](docs/hero-overview.jpg)

## 作品内容

- **4 分 03 秒完整播放**：3 秒引入加 240 秒原曲，保留 42 句歌词及其时间点。
- **16 组场景与 16 套角色／载具形态**：包含序章与尾声，角色材质和运动方式随时代变化。
- **可见的驾驶动作**：脚踏、踏板、棘轮、缰绳、桨、帆、阀门与平衡控制；翅膀、双腿和载具有联系。
- **全片材质动画**：陶纹、青铜、竹简、丝绢、水墨、青花、城市轨迹与晶体结构；高潮使用更大规模的分层构图。
- **播放器**：播放／暂停、进度拖动、静音、全屏，支持键盘操作。

## 本地运行

需要 [Bun](https://bun.sh/) 1.3 或更高版本。项目包含运行所需的音乐、字体和绘画资源，不需要 API Key。

```sh
git clone https://github.com/TUR1412/wheel-through-ages.git
cd wheel-through-ages
bun install --frozen-lockfile
bun run dev
```

打开终端显示的 `http://127.0.0.1:4173/`，点击“开卷 · 聆听”。初次加载会解码绘画素材，稍等画卷展开。建议使用桌面版 Chrome、Edge 或支持 Canvas 2D、WebP 和 Web Audio 的现代浏览器。

| 操作 | 功能 |
| --- | --- |
| 空格或点击画面 | 播放／暂停 |
| 左／右方向键 | 后退／前进 5 秒 |
| `F` | 全屏 |
| `M` | 静音 |
| 拖动进度条 | 跳转时间 |

角色驾驶检查页：`http://127.0.0.1:4173/?inspect=drive&hero=dawn`。可切换角色、暂停和拖动动作时间。

## 构建与校验

```sh
bun run build         # 生成 dist/ 静态站点
bun run preview       # 在本地预览 dist/
bun run check         # 歌词、镜头、角色接触及跳转确定性
bun run check:effects # 开场、尾奏、高潮效果与 Canvas 状态检查
bun run audit         # 重复文件、敏感模式和资源清单检查
bun run render --times=8,86.6,159.5,233
```

`dist/` 可以部署到静态服务器，也支持 GitHub Pages 的仓库子路径。预览服务支持音频 Range 请求，拖动进度不会重新从歌首开始。直接双击 HTML 会受浏览器本地资源限制，请使用 HTTP 服务。生成站点、检查报告和截图均被 Git 忽略。

## 项目结构

```text
src/
  bootstrap.ts          入口与素材归一化
  player.ts             音频时钟、加载和播放控制
  renderer.ts           分层渲染流程
  world.ts              世界坐标、镜头、道路与角色姿态
  creatures.ts          角色骨架与动作
  driver-controls.ts    驾驶机构与接触点
  scenes-*.ts           场景绘画源码
  heroes-*.ts           角色和载具绘画源码
  cinematic-fx.ts       全片材质效果
  chorus-materials.ts   高潮材质结构
  bookend-cinema.ts     开场与结尾
  coda-score.ts         尾奏图谱与强拍
assets/
  song.mp3 / song.lrc   原曲与歌词
  fonts/                字体及 OFL 许可证
  generated/            已生成的绘画素材
scripts/                 构建、预览、重建素材与校验
docs/                    架构、清理记录和预览图
```

绘画源代码和可直接运行的已生成素材同时保留。通常修改动画逻辑只需重新执行 `bun run build`；修改场景或角色绘画后，先执行 `bun run art:build`，再构建站点。重建生成的 SVG、WebP 中间文件位于被忽略的 `reports/art/`。

## 制作与素材说明

作品由开发者构思和审看，使用「鹈鹕」AI 助手协作开发，包含角色和场景程序绘制、Canvas 动画、互动设计与多轮画面调整。这里的“鹈鹕”既指动画主角，也说明了本项目所用的 AI 协作工具；不是浏览器播放引擎、绘画素材库或音乐生成器。具体底层模型会随鹈鹕工具版本与配置变化，仓库不虚构固定型号。

字体为 Noto Serif SC 的作品用字符子集，许可证保留在 [assets/fonts/OFL.txt](assets/fonts/OFL.txt)。其他素材来源及许可状态见 [ATTRIBUTION.md](ATTRIBUTION.md)。

运行架构见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)，本次整理范围见 [docs/CLEANUP.md](docs/CLEANUP.md)。
