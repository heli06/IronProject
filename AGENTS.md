# AGENTS.md

本工程是《炮塔之下》序章的 Vite + React + TypeScript 实现，同时遵循幻光文游模板工程规范。

## 修改入口

- 剧情台词：`src/content/scripts.ts`
- 任务、观测数据、目标方格：`src/content/missions.ts`
- 地图地形、哨位、红蓝圈：`src/content/map.ts`
- 报纸与文件内容：`src/content/newspapers.ts`、`src/content/files.ts`
- 人物资料与头像：`src/content/characters.ts`
- 场景编排：`src/scenes/`
- 通用 UI：`src/components/`
- 存档：`src/game/save.ts`
- 音频：`src/game/audio.ts`、`src/game/audioAssets.ts`
- 几何计算：`src/game/geometry.ts`

## 硬性规则

1. **不要使用作者自己写的 `localStorage` / `sessionStorage` 保存游戏进度。** 幻光环境存档必须走 `@66rpg/lumimaker-sdk` 的 `writeSave` / `readSave` / `getSaveInfo`；爱奇艺轻互动环境必须走 `Storage.get` / `Storage.set` JSBridge（`src/game/iqiyi.ts`），低版本按官方规范降级 `localStorage`。
2. 只有一个存档位。设置、进度、预留 flags 存在同一份 JSON 中；不要再加多个存档槽。
3. 不使用 `<meta http-equiv="refresh">`；页面内换页只用链接或应用内状态。
4. 构建入口是 `dist/index.html`，Vite `base` 保持 `./`，保证子路径静态托管可用。
5. 不要在游戏代码里引入或下载 `lumimaker-game.js`；平台脚本由发布时注入。
6. 不要把音频素材站的列表地址或下载地址写进游戏、样式或数据；来源说明只写库名、曲名与作者标注。
7. 不要删除 `.codebuddy`、`.workbuddy` 或 `node_modules` 以外的工程资料。

## 内容校验

- `npm run validate` 会检查：
  - 每个任务的观测数据确实交会在目标方格；
  - 目标方格在地图范围内；
  - 剧情脚本的说话人、动作和下一段引用存在；
  - 存档 JSON 的解析、迁移和导出/导入格式可用。
- 修改任务方位、距离或哨位坐标后，必须重新运行 `npm run validate`。
- 地图比例：1 格 = 1 km，方格 8 列 × 6 行，列 A—H、行 1—6。

## 存档与平台

- 幻光初始化顺序：`configure({ namespace: 'beneath-the-turret' })` → `sdk.ready()` → `readSave()`；爱奇艺环境跳过登录门禁，直接读 `Storage`。
- 爱奇艺入口必须引入 `https://static-d.iqiyi.com/webplatform/jssdk/iqiyi.js`；存档键复用 `lumimaker-sdk:save:beneath-the-turret`，无 Bridge 或调用失败才降级 `localStorage`。
- 激励广告只在 `isIqiyiEnvironment()` 为真时调用；非爱奇艺环境保持原有交互，不显示次数、不拉广告。
- 读档完成前不要写新游戏，避免覆盖已有云端进度。
- 检查点存档：征召信、自由活动、医院任务前、当晚报纸、完成。
- 设置项也写入同一份存档；`progress: null` 表示只改过设置、没有开始游戏。
- 失败时不要写入空档覆盖云端；提示玩家重试或导出备份。

## 视觉与适配

- 横版：左侧文件架、中央舞台、底部/侧边角色条。
- 竖版：主舞台撑满，底部“文件 / 人 / 火控”入口，火控面板全屏。
- 所有交互必须可鼠标和触屏完成；长按提交要处理 `pointerdown` / `pointerup` / `pointercancel`。
- 尊重 `prefers-reduced-motion` 与设置中的减少动效。
- 字体使用系统字体栈；不依赖外链字体。

## 素材

- `assets/bgm/`、`assets/se/` 为本地音频，文件名使用 ASCII slug（如 `bgm-city.mp3`、`se-blast.mp3`）；中文曲名与来源写在 `CREDITS.md` 和“关于”页，不要写回网络地址。
- `raw/` 存放原始资料、AI 原图与 `第1章`，已被 `.gitignore` 忽略；`assets/images/` 是处理后的 WebP/PNG。
- 音频来源见 `CREDITS.md` 与“关于”页。
- 新增 AI 图时统一低饱和、暖暗光、颗粒与暗角，不生成文字或真实军徽。

## 验证

```bash
npm run validate
npm run build
```

发布前再按 `lumimaker` 技能检查内置攻略/内置提示，并确认 `npm run build` 产物为 `dist/index.html`。
