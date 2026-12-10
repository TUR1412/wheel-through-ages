<div align="center">

<img src="ornaments/edition.svg" alt="留其本，去其繁：源文件、构建、校验与版本的书页纹样页眉。" width="100%" />

# 版本整理札记

<sub>原画与骨架仍在 · 构建可重现</sub>

[返回作品](../README.md)　·　[架构图卷](ARCHITECTURE.md)　·　[素材与署名](../ATTRIBUTION.md)

</div>

## 整理范围

当前仓库是一份能从源码构建、可直接运行的独立项目。清理限于项目副本；正式交付、旧包与动画工作区不属于本仓库版本控制内容。

| 项目 | 纳入版本控制 | 本地产生／忽略 |
| --- | --- | --- |
| 动画代码 | TypeScript 源码 | `dist/` 发布构建 |
| 美术素材 | 场景与角色原画源码、活动骨架、预生成资源 | `reports/art/` SVG／WebP 中间文件 |
| 媒体与字体 | 原曲、LRC、字体子集及许可证 | 临时截图、运行日志、缓存 |
| 工具 | 构建、预览、生成与 QA 脚本 | `node_modules/`、压缩包与录像 |

## 去重与精简

- 移除 **25 张**运行时未使用的整幅鸟体／前景贴图。播放时所需的独立骨架分片、车轮、场景层和演员保持完整。
- 生成的 `assets/generated/art.json` 从 **10,098,176 B** 降至 **9,021,810 B**，减少约 **1.08 MB**。
- 从有效渲染入口删除弃用的旧歌词布局、旧轮盘、旧尾声和未使用场景 helper；现用的 `kinetic-lyrics.ts`、`bookend-cinema.ts`、`coda-score.ts` 与材质模块继续保留。
- 静态站构建把全集资源拆为小型 manifest、缩略图索引、16 份场景 JSON、16 份角色 JSON。运行时按可见章节取材，不把 9 MB 的完整源素材 JSON 作为首屏请求。
- `.gitignore` 排除站点构建、依赖、检查报告、临时截图、日志、压缩包、录像及本地环境文件。

<img src="ornaments/divider.svg" alt="" width="100%" />

## 可重建性

场景与角色绘画源码随仓库保留。执行 `bun run art:build` 可从这些源码重建预生成素材；`bun run build` 随后输出可部署到 `dist/` 的完整静态站。

此前验证过两个预生成源文件：重建后 JSON 内容及 SHA-256 与构建前一致。这保证预生成文件不是不可复现的手工快照。

## QA 检查范围

| 脚本 | 核验内容 |
| --- | --- |
| `bun run build` | 浏览器脚本、静态索引、章节与角色资源输出 |
| `bun run check` | 42 句原词与时间映射、16 章、49 个关键影片时间、镜头跟随、8 次倒序 seek、宋代交接灯与脚部接触 |
| `bun run check:heroes` | 16 套骨架与载具、多个动作相位的接触误差 |
| `bun run check:effects` | Canvas 状态恢复与 11 组倒序像素哈希 |
| `bun run check:docs` | 文档引用、锚点、图片以及图录取帧与章节范围 |
| `bun run audit` | 仓库文件清单、常见凭据模式及本机标识模式 |

代码检查用于验证构建、确定性与几何接触，不代替整片原速观赏和艺术审稿。

## 内容边界

- **原创 TypeScript 与程序生成美术：** MIT，见根目录 `LICENSE`。
- **字体子集：** SIL OFL 1.1，见 `assets/fonts/OFL.txt`。
- **歌曲与歌词：** 随项目提供，不包含在 MIT 授权范围；未对来源或权利做超出资料的推断。

作者 **TUR1412**；联合开发 **opus55 × astra**。细项见 [`ATTRIBUTION.md`](../ATTRIBUTION.md)。

<img src="ornaments/divider.svg" alt="" width="100%" />

<div align="center"><sub>保留可以重建的创作源头</sub></div>
