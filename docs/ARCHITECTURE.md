<div align="center">

<img src="ornaments/atelier.svg" alt="帧间有山河。月下楼阁前，金羽环抱一面嵌玉轮盘。" width="100%" />

# 架构图卷

<sub>一条路、两套时钟、745 件 R7 画面部件，共同把长卷推入时间。</sub>

**《一轮过千秋》　/　技术结构与时间设计**

作者 **TUR1412**　·　联合开发 **opus55 × astra**

> **发布边界：**线上无参数地址与 `main` 同步；`bun run build` 从这条主线生成完整静态站。`dist/` 只是被忽略的构建输出，不是另一个“工程版”或“预览版”。

[返回作品](../README.md)　·　[构建与校验](#07--给贡献者的构建地图)　·　[素材与署名](../ATTRIBUTION.md)

</div>

## 01 · 先看电影：两套时钟与一条路

片长由两套有关联的时间坐标构成：

```text
影片时间 T： 0 ───── 3s 引卷 ─────────────────────────────── 243s
歌曲时间 A：       0 ───────────────────────────────────── 240s
                 A = T − 3              T = A + 3
```

`PRE = 3`、`DURATION = 243` 定义在 `src/data.ts`。歌曲时间 `A` 驱动章节与歌词，影片时间 `T` 驱动播放器与渲染入口。歌词、镜头、鹈鹕姿态、交互和特效都由绝对时刻计算；拖动进度或倒序采样可直接得到目标帧，不需要从影片开头重放模拟。

### 路线节奏

- 路线常规速度约为 **220 世界坐标单位／秒**；若干短章节按乐曲需要加速，受控上限约 **380**。
- 镜头在骑行期间连续跟随，主角地面参照约位于画面 `x ≈ 775`；不以画页中心逐章跳切。
- 每一段都有源画坐标、展示边界与接触面。长画幅由延展山水续接；短画幅跟随章节时长取景。
- `artX / artY` 描述原画落点；`x / right / W` 描述世界中的展示画框。两套坐标不能互换。

## 02 · 一帧如何从源码抵达屏幕

<picture>
  <source media="(max-width: 720px)" srcset="创作脉络-窄屏.svg" />
  <img src="创作脉络.svg" alt="从原画与骨架到逐帧演出。绘画源码生成素材，Bun 构建静态站点，GitHub Pages 发布，浏览器按音乐时间绘制画面。" width="100%" />
</picture>

卷中的四件器物依次对应原画、素材、发布和演出。时间轴以影片时间 `T` 标刻度，歌曲开始时 `T = 3`。

<details>
<summary><b>展开数据流：构建阶段与浏览器运行阶段</b></summary>

```mermaid
flowchart TD
  subgraph build[构建阶段]
    A[场景与角色绘画源码] --> C[art:build]
    C --> D[预生成画卷 assets/generated]
    B[播放器与动画源码] --> E[bun run build]
    D --> E
    E --> G[dist：脚本、索引、分章素材、歌曲与字体]
  end
  G --> P[GitHub Pages 静态发布]
  subgraph runtime[浏览器运行阶段]
    P --> H[按需加载章节素材]
    P --> M[歌曲与歌词]
    M --> T[绝对时间 A、T]
    T --> J[镜头、动作、歌词与特效]
    H --> R[Canvas 2D 分层绘制]
    J --> R
  end
```

</details>

### 素材分层

| 层 | 文件／职责 |
| --- | --- |
| **原画定义** | `scenes-early.ts`、`scenes-late.ts`、`heroes-early.ts`、`heroes-late.ts` 描绘场景、时代角色及载具。 |
| **行为定义** | `creature-profiles.ts`、`driver-controls.ts`、`world.ts`、`choreography.ts` 定义骨架、接触、行程与相机。 |
| **预生成资源** | `assets/generated/art.json` 保存场景画层、演员、角色骨架与缩略图；`continuations.json` 保存长画幅延展；`assets/r7/` 保存 745 张 R7 高分辨率关节、轮组、活动物件和场景层 WebP。 |
| **发布索引** | `bun run build` 先绑定 R7 图像、再处理场景延展与宋代交灯，输出小型 `art.json`、`thumbs.json`、16 份场景 JSON、16 份角色 JSON，并复制相对路径的 `assets/r7/`。 |
| **运行时** | `bootstrap.ts` 载入小索引及延展；`player.ts` 按可见章节取得画层与角色骨架，不先下载整本约 9 MB 的资源 JSON，也不下载 R7 没有使用的全身底图。 |

浏览器以懒加载展开章节，所以 GitHub Pages 不必先等待一个巨型 JSON 完整传输。未重新精绘的基础画层仍可使用 WebP data URL；R7 独立关节和场景资源使用相对 URL，适配 GitHub Pages 子路径，不需要额外图像服务器或密钥。

## 03 · 一帧的五层舞台

每个影片时间 `T` 进入 `renderer.ts` 的同一条确定性绘制路径；电影版由 `cinema-renderer.ts` 分层编排 R7 灯光、船只、近岸、角色与前景遮挡：

| 顺序 | 画层 | 主要模块 |
| :---: | --- | --- |
| 01 | 底色、远／中景、对岸布景与道路连接 | `cinema-renderer.ts`、`film-landscape.ts`、`film-direction.ts` |
| 02 | 远层群演、鱼灯/船灯与场景互动、章节编排、岸景特效 | `living-scenes.ts`、`scene-ensemble.ts`、`film-tang.ts`、`film-song.ts`、`film-city.ts` |
| 03 | 接触阴影、按真实 alpha 受光的活动鹈鹕与载具、近景遮挡 | `creatures.ts`、`r7-light.ts`、场景裁切 |
| 04 | 前层互动、高潮构图、活动光效、歌词与章节题签 | `film-events.ts`、`film-lyrics.ts`、`film-bookends.ts` |
| 05 | 开卷／尾奏、柔光倒影、暗角与首尾淡变 | `film-bookends.ts`、`coda-score.ts` |

绘画状态以 Canvas `save / restore` 隔离；后景与前景分阶段绘制，使主体可以被场景遮挡，也能越出画框进入下一章。

<img src="ornaments/divider.svg" alt="" width="100%" />

## 04 · 让每一只鹈鹕站得住、动得起来

```text
原始鸟形与车体 SVG
        │  creature-assets.ts：分配图层并裁出活动部件
        ▼
身体 / 颈首 / 下颌 / 眼睛 / 羽翼 / 尾羽 / 车体 / 轮组
        │  creatures.ts：依 pose 和绝对时间逐层绘制
        ▼
脚部 IK ─── 驱动机构控制点 ─── 接触阴影与场景地面
```

各朝代使用各自的 `creature-profiles.ts` 轮廓和机械关系。脚的位置与脚踏／控制垫共享终点；翼尖与握把、索缆或桨位衔接；轮缘依路面坡度校正。不同载具各有踏动、棘轮、缰绳、桨、帆、阀门或平衡机构，而不是共用一套外观动画。

## 05 · 歌词、强拍与最后一盏灯

`kinetic-lyrics.ts` 根据 `lyrics[]` 中的歌曲时间、原句和角色映射确定字形布局。歌词仍保持原始文本与时间点；前层绘制优先级高于背景材质，主体周围留出阅读空间。

高潮沿两个时间域展开：唐宋各自的鎏金／水墨材质结构，当代章节使用晶体轨道。构图的密度随节奏增加，之后回到普通章节的尺度。

片尾不是静止字幕页：`coda-score.ts` 按尾奏节奏组织时代画幅，`bookend-cinema.ts` 将它们聚拢至轮盘与题名。结尾持续覆盖原曲的渐弱段。

## 06 · 浏览器如何把它变成电影

`player.ts` 以原曲时钟为主要播放参考，管理播放、暂停、buffer、seek、静音和全屏。目标章节及相邻章节按可见范围准备；页面打开时先准备开篇角色与当前场景，跳转后的目标章节再按需加载。

浏览器调试对象 `window.SCROLL` 提供：

| 方法 | 作用 |
| --- | --- |
| `seek(T)` | 异步跳到影片时刻 `T`，并加载目标所需资源。 |
| `play()` / `pause()` | 播放或暂停影片与歌曲同步时钟。 |
| `status()` | 查看播放状态、影片时间、音频时间与已加载章节。 |
| `metrics()` / `resetMetrics()` | 读取或重置运行时渲染与缓冲统计。 |
| `renderFrame(T)` | 按影片时间直接绘制一帧。 |

`?inspect=drive&hero=dawn` 可在页面查询参数中打开驾驶检查界面；控制对象为 `window.DRIVE_DEBUG`。

## 07 · 给贡献者的构建地图

```bash
bun install --frozen-lockfile
bun run dev
```

| 命令 | 构建路径 |
| --- | --- |
| `bun run build` | 打包浏览器脚本、索引和逐章素材至被忽略的 `dist/`。 |
| `bun run preview` | 通过带音频 Range 支持的本地 HTTP 服务预览 `dist/`。 |
| `bun run art:build` | 由场景与角色程序重建基底资源、延展及 745 张 R7 WebP；中间 SVG 位于被忽略的 `reports/art/`。 |
| `bun run preview:image` / `bun run preview:atlas` | 取影片原帧生成三幕剧照和十六章图录。 |
| `bun run preview:four-scenes` | 生成桌面双列、窄屏单列的四幅选页，保持原画比例。 |
| `bun run preview:ornaments` | 生成月下骑行卷首、三幅页眉与金羽分隔纹样。 |
| `bun run preview:project-atlas` | 用同一组插画生成横版和窄屏版创作流程图。 |
| `bun run render --times=8,86.6,159.5,233` | 在 `reports/frames/` 写出指定影片时刻的静帧。 |

`dist/` 以相对路径引用音乐、字体、缩略图与分章 JSON，适用于 GitHub Pages 子路径。Pages 工作流在推送至 `main` 后自动构建和发布；站点入口为 [tur1412.github.io/wheel-through-ages](https://tur1412.github.io/wheel-through-ages/)。

## 08 · 质量门：通过什么，没声称什么

| 命令 | 检验范围 |
| --- | --- |
| `bun run check` | 42 句歌词的原词与时间、章节映射、16 章覆盖、49 个关键帧、镜头连续、倒序 seek、宋代交接灯与脚部接触。 |
| `bun run check:r7-assets` | 745 张 R7 WebP 签名、体积、引用完整性与准确数量。 |
| `bun run check:heroes` | 16 套角色骨架与载具，及多相位脚部接触。 |
| `bun run check:effects` | 开卷、高潮、尾声、Canvas 状态恢复与倒序图像确定性。 |
| `bun run check:docs` | 文档链接、锚点、图片引用、SVG 内部引用与再生成一致性、署名与图录取帧范围。 |
| `bun run audit` | 仓库文件清单及已配置的敏感模式扫描。 |

上述脚本验证的是确定性与结构，不替代对连续播放、歌词可读性及艺术节奏的实际审看。

## 09 · 署名、许可与边界

- **作者：** [TUR1412](https://github.com/TUR1412)
- **联合开发：** **opus55 × astra**
- **原创代码与原创程序化美术：** 根目录 [MIT License](../LICENSE)
- **字体：** Noto Serif SC 子集，使用时遵循 `assets/fonts/OFL.txt` 中的 SIL OFL 1.1。
- **歌曲与歌词：** 不包含在 MIT 授权中；单独确认来源及授权后再使用或再发布。

<img src="ornaments/divider.svg" alt="" width="100%" />

<div align="center">

[返回作品](../README.md)　·　[版本整理](CLEANUP.md)　·　[素材契约](../ATTRIBUTION.md)

<sub>绘画由源码逐帧展开 · 时间驱动每一段行旅</sub>

</div>
