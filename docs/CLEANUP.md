<div align="center">

<img src="ornaments/edition.svg" alt="留其本，去其繁。江上帆影映入展开的山水手卷，卷下是青绢线装书。" width="100%" />

# 版本整理札记 · R7 的可重建边界

<sub>把能重建的源头留下，把会混淆版本的残影删掉</sub>

[返回作品](../README.md)　·　[架构图卷](ARCHITECTURE.md)　·　[素材与署名](../ATTRIBUTION.md)

</div>

## 这份仓库现在保留什么

仓库同时保留绘画源码与预生成素材。首次运行直接使用现有素材，改画后可从源码重新生成。

| 项目 | 纳入版本控制 | 本地产生／忽略 |
| --- | --- | --- |
| 动画代码 | TypeScript 源码 | `dist/` 发布构建 |
| 美术素材 | 场景与角色原画源码、745 件 R7 WebP 运行资源、预生成索引 | `reports/art/` SVG／WebP 中间文件 |
| 媒体与字体 | 原曲、LRC、字体子集及许可证 | 临时截图、运行日志、缓存 |
| 工具 | 构建、预览、生成与 QA 脚本 | `node_modules/`、压缩包与录像 |

## 删除什么、为什么删除

- 移除 **25 张**运行时未使用的整幅鸟体／前景贴图。播放时所需的独立骨架分片、车轮、场景层和演员保持完整。
- 保留已去除 25 张未用整幅贴图的 `assets/generated/art.json`（**9,021,810 B**）。R7 的 421 件关节、31 件轮组、241 件活动图像及 52 张场景图层独立存于 `assets/r7/`；不再把整套图像内嵌重复到每个章节 JSON。
- 从有效渲染入口删除弃用的旧歌词布局、旧轮盘、旧尾声和未使用场景 helper；现用的 `kinetic-lyrics.ts`、`bookend-cinema.ts`、`coda-score.ts` 与材质模块继续保留。
- 静态站构建先绑定 R7 图像，再执行唯一交接灯和场景延展修正；输出小型 manifest、缩略图索引、16 份场景 JSON、16 份角色 JSON，并复制相对路径的 `assets/r7/*.webp`。运行时按可见章节取材，不把 9 MB 的源素材 JSON 作为首屏请求。
- 完整 `bun run art:build` 从场景、角色 SVG 源码重建基底画作、延展、关节／轮组与活动场景图。所提交的 745 张 WebP 与再生成结果逐文件 SHA-256 一致；额外的全身底图不进入 R7 运行章节，因为逐关节部件已独立绘制。
- `.gitignore` 排除站点构建、依赖、检查报告、临时截图、日志、压缩包、录像及本地环境文件。

<img src="ornaments/divider.svg" alt="" width="100%" />

## 从源码重新长出同一部作品

场景与角色绘画源码随仓库保留。执行 `bun run art:build` 可从这些源码重建预生成素材；`bun run build` 随后输出可部署到 `dist/` 的完整静态站。

在同一构建环境中，两份预生成素材重建前后的 SHA-256 一致。

### 文档插画

卷首、页眉和分隔纹样由 `bun run preview:ornaments` 生成，双版流程图由 `bun run preview:project-atlas` 生成。两条命令共用[山水与角色](../scripts/doc-landscape.ts)和[器物材质](../scripts/doc-svg-art.ts)的矢量图层。

## 质量门与观看边界

| 脚本 | 核验内容 |
| --- | --- |
| `bun run build` | 浏览器脚本、静态索引、章节与角色资源输出 |
| `bun run check` | 42 句原词与时间映射、16 章、49 个关键影片时间、镜头跟随、8 次倒序 seek、宋代交接灯与脚部接触 |
| `bun run check:r7-assets` | 验证 745 个 R7 WebP 的签名、体积、引用完整性及 421／31／241／52 件数 |
| `bun run check:heroes` | 16 套骨架与载具、多个动作相位的接触误差 |
| `bun run check:effects` | Canvas 状态恢复与 11 组倒序像素哈希；默认只作内存校验，`--visual` 才写审查拼图 |
| `bun run check:docs` | 文档链接与锚点、SVG 引用及再生成一致性、图录取帧与章节范围 |
| `bun run audit` | 仓库文件清单、常见凭据模式及本机标识模式 |

代码检查验证构建、确定性、资产引用与几何接触；它不代替整片原速观赏和艺术审稿。R7 自动回归与关键时码静帧检查已通过；连续 243 秒播放仍应由一个持续可见的前台浏览器窗口完成，不能把自动化返回后台后的暂停记录伪装成全片验收。

## 内容边界：代码、美术、音乐

- **原创 TypeScript 与程序生成美术：** MIT，见根目录 `LICENSE`。
- **字体子集：** SIL OFL 1.1，见 `assets/fonts/OFL.txt`。
- **歌曲与歌词** 随项目提供，授权范围见[素材契约](../ATTRIBUTION.md)。

作者 **TUR1412**；联合开发 **opus55 × astra**。细项见 [`ATTRIBUTION.md`](../ATTRIBUTION.md)。

<img src="ornaments/divider.svg" alt="" width="100%" />

<div align="center"><sub>保留可以重建的创作源头</sub></div>
