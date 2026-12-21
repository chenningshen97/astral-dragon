# 《铃谷纪行 · 失声的星钟》1.5.3「剑影交响」战斗视听品质重构进度追踪

- **当前版本**：`1.5.3`「剑影交响」（基线 `1.5.2` `2f668b7`，`backup/v1.5.2` 保留完整恢复点）
- **开发分支**：`feature/bellvale-1.5.3`（合并发布至 `main`）
- **远程仓库**：`origin` → `https://github.com/chenningshen97/astral-dragon.git`
- **自动化验证**：`node --test tests/*.test.js` **142 / 142 全部通过**（保留 1.5.2 全部 135 项 + 新增 7 组 `tests/combat153.test.js`，含全武器 × 全品质 × 全五段 × 护甲格挡 `StageFX` 渲染管线空图防呆测试）；`node --check js/*.js sw.js` **30 / 30 全部通过**；`git diff --check` 通过；`python scripts/cache.py` 同步 **160 个离线文件**
- **热修记录（2026-12-21 晚）**：修复用户反馈的守夜星剑/月华龙刃高阶第五刀或蓄力斩以及护甲格挡时，因未预烘焙色值传入 `beam()` 导致 `drawImage(undefined)` 抛错并中断实体渲染及触发过期雪地脚印负寿命膨胀的严重问题；补全 `bakeEffects()` 色表、`beam()`/`stamp()`/`element()`/`pillar` 安全回退、`ground()`/`behind()` 负寿命钳制与 `view.draw()` 帧首状态重置，并经自动化与浏览器实机复验通过。
- **实机浏览器验证**：`battle.html` 与 `play.html` 实机覆盖桌面 1280×720、手机竖屏 390×844、手机横屏 844×390、四种武器 × 普通/神话品质、五段连击、空中追击、破韧处决、Wave 3 噬音星龙 Boss 战、精简特效、独立音乐/音效滑块以及 SW 旧缓存版本自动升级（`6852785b03ccac` → 新版）；全程 **0 控制台报错 / 0 请求失败**，音频文件全部 HTTP 200 加载；依据首轮截图修复 4 处视觉与交互细节（弯月锋芒去圆头、冻结/处决头顶标签分层、`musicVolume` 步进对齐 80%、试剑面板增加音量滑块）并完成二轮复验。
- **未验证/受限说明（如实记录）**：浏览器自动化工具沙箱禁用 `page.evaluate` 与客户端离线网络拦截，因此无法脚本读取运行态 `AudioContext.state` 内部缓冲指针、无法实机硬件听音评定或强行断网测离线刷新，也未在高刷屏设备上实测 120 FPS 硬件帧率（120Hz 逻辑步长一致性由自动化测试校验）。
- **核心保护**：完整保留 1.5.2 破韧/处决/空中追击/瞬身反击、动态龙翼（`js/wings.js`）、`art/duanye.mp4` 2.5 秒星龙·断夜大招视频、`art/impacts.wav`、旧存档兼容、四档画质与减弱特效、手机摇杆/多指触控/防复制、1/120 秒固定步长与零 npm 依赖

| 阶段 | 任务模块 | 状态 | 进度与要点 |
| --- | --- | --- | --- |
| 阶段 1 | 项目检查与基线建立 | 已完成 | 核验 `1.5.2` (`2f668b7`)、135/135 基线测试全绿、建立 `backup/v1.5.2` 与 `feature/bellvale-1.5.3`、通读战斗/渲染/音效/动作/输入全链路 |
| 阶段 2 | 彻底重构战斗音效与多层混音 | 已完成 | 基于 5 套 CC0 公有领域真实拟音包筛选叠层母带并转码生成 `art/audio/` 67 个 MP3（446 KB，覆盖全部 19 类战斗分类+武器共鸣，`art/audio/AUDIO_CREDITS.md` 详记授权与来源）；`js/audio.js` 实现 WebAudio 预解码缓冲、挥空/命中严格分层、防连复轮换、0.96–1.04 音高/±6% 音量微随机、StereoPanner 声像定位、重击平滑音乐压低、独立音乐/音效音量与防抢占并发上限（`3457ee8`） |
| 阶段 3 | 电影级动态剑气重构 | 已完成 | `js/swordMotion.js` 实现零分配 24 点 `Float32Array` 世界坐标剑柄/剑尖 80–140ms 历史轨迹、Catmull-Rom 平滑网格、速度动态宽度与收尖、瞬移/转身断轨保护与五层剑气渲染；`js/vfx.js` 移除巨大旋转圆盘贴图改为两头收尖锐利弯月剑锋，普攻遮挡面积大幅降低（`790f933` + 实机二轮精修） |
| 阶段 4 | 重新编排五段攻击 | 已完成 | 精修月影拔斩（20ms）、逆月上挑（25ms + 空追衔接）、流星贯穿（30ms + 短促残影）、星轮双旋（10/12ms 双命中 + `js/wings.js` 龙翼收展）与龙翼坠斩（74ms 落地判伤 + 裂纹碎石 + 姿态 31 收剑与 `sheathe` 音效） |
| 阶段 5 | 四种武器差异化与 6 阶品质递增 | 已完成 | `WEAPON_VISUAL_SPECS` + `RARITY_VISUAL_SPECS` 定义星霜（冰晶/局部冰裂）、铃谷（极细青银线/风铃波纹）、月华（琥珀金/绛紫龙焰与三阶蓄力）、守夜（深蓝紫空间裂隙与星剑）；0–5 品质逐级递增细节层次而非放大贴图 |
| 阶段 6 | 怪物打击反馈升级 | 已完成 | 受力方向偏移/压缩倾斜、轻重硬直、击飞地面阴影随高度缩放、撞墙碎石裂纹、护甲格挡火花、史莱姆弹性变形、大型 Boss 局部震动防无限硬直、破韧碎甲与错层 `✦ 处决 [J]` 提示、失衡消散死亡 |
| 阶段 7 | 镜头与战斗节奏调优 | 已完成 | 普攻无全屏闪白与高频震屏、暴击定向微震、重击短促冲击、处决聚焦、完美闪避慢放与音频压低、Boss 终结慢镜、单挥多敌单次主镜头反馈、挥空零顿帧零震屏，完整保留减弱特效 |
| 阶段 8 | 动作美术核验 | 已完成 | 逐帧核验 `art/combat.webp` + `art/follow.webp` 共 32 帧 10 类动作（拔剑/横斩/上挑/突刺/回旋/举剑/坠斩/缓冲/空追/收剑），透明背景四角 alpha=0，脚底与剑柄/剑尖锚点完整齐备，保留统一画风原画未以劣质生成替换 |
| 阶段 9 | 性能硬性要求审计 | 已完成 | 确认零 npm 依赖、单 rAF、1/120s 固定步长、30/60/90/120Hz 一致性、`Float32Array`/对象池复用、零帧内 Canvas/渐变/音频解码分配、新增 67 音效总计仅 446 KB |
| 阶段 10 | 全量测试、试剑场浏览器实测与发布 1.5.3 | 已完成 | 新增 `tests/combat153.test.js`（`f3c4674`），141/141 全绿；完成首轮+二轮实机浏览器试玩截图验收与 4 项精修；版本号升级至 `1.5.3`「剑影交响」，刷新 `sw.js` 并推送至 `main` 核验 GitHub Pages 部署 |

---

# 历史归档：《铃谷纪行 · 失声的星钟》1.5.0「龙魂觉醒」开发进度与交付记录

- **当前版本**：`1.5.0`
- **开发分支**：`feature/bellvale-1.5.0`（完成后合并进 `main`；1.4.0 备份分支 `backup/v1.4.0`、美术重构前备份分支 `backup/pre-art-refactor`）
- **远程仓库**：`origin` → `https://github.com/chenningshen97/astral-dragon.git`
- **日期**：2026-12-19
- **开发工具链**：Node.js `v24.21.0`（bundled）、Python `3.12.14`（Pillow `12.3.0`）、Chrome + Python Playwright（实机验收）
- **本地验证结果**：`node --test tests/*.test.js` **114 / 114 通过**；`node --check js/*.js sw.js` **26 / 26 通过**；`git diff --check` 通过；`python scripts/cache.py` 同步 **86 个离线文件**（缓存哈希 `5b8a62c52d6858`）。
- **核心保护资产**：`art/duanye.mp4`（5,266,429 B，2.5s 大招视频）、`art/lumi.webp` / `art/combat.webp`（1254×1254 RGBA 4×4 动作图集）、`art/portrait.webp`、`art/lumi_stage2.webp` 以及全部 1.4.0/1.5.0 既有系统均保留。
- **本晚追加**：接入用户用豆包生成的 **31 张新美术 + 3 张 HUD 头像脸部特写**；星龙化身/3–5 阶立绘/动态翼光/Boss/法阵/材料/天赋/进化背景/HUD 与装备图标全部由真实图片替换旧的程序化/SVG/线框回退；最终浏览器实机 QA **333 通过 / 0 失败 / 0 警告 / 0 问题**（73 张截图）。

---

## 一、本轮完成内容

### 1. 露弥角色美术重构（最高优先级）

#### 1.0 2026-12-19 晚 · 豆包重绘批次接入（31 张 + 3 张头像特写）

- **素材来源与清洗**：用户在豆包生成 31 张 WebP（绿幕/透明底）；接入前统一做了绿色溢色清理与去底：星龙化身/Boss/3–5 阶立绘去除绿色残边（stage4/5 的绿色圆弧/残片通过 alpha 收缩移除），3 张动态翼光图把绿幕溢色色相偏移到蓝紫（冷蓝月华/紫金星穹/深紫银河），保留原生成图的翼骨/羽片/星云细节。处理脚本与中间产物在工作区 `finalize_art.py`、`final_art_png/`；原始 31 张在 `new_chat_assets/`。
- **新增/替换文件**：
  - `art/lumi_dragon.webp`（560×440，真龙；替换 `drawDragonAvatar` 的平涂几何翅膀回退）
  - `art/lumi_stage3/4/5.webp`（700×700 完整重绘稿；替换 18:xx 的“原图+几何光效”衍生版）
  - `art/lumi_aura_stage3/4/5.webp`（900×700 动态翼光氛围层；替换 `drawStageBackdrop` 的程序化月轮/星环/银河光带）
  - `art/boss_mirror.webp`（480×480 镜渊星影）、`art/magic_circle.webp`（512×512 法阵）
  - `art/mat_starlight/moonscale/soulcore.webp`、`art/talent_sword/dragon/guard.webp`、`art/bg_evolve.webp`
  - `art/icon_fly/breath/avatar/combo/guard/frost/pierce.webp`（HUD 7 技能图标，替换 inline SVG）
  - `art/eq_weapon/head/body/boots/necklace/ring/wings/soul.webp`（装备 8 槽图标，替换线框 SVG；空槽同图低透明度）
  - `art/lumi_face3/4/5.webp`（256×256 HUD 头像脸部特写；3–5 阶专用，眼距 0.324/0.306/0.296，叠金边出血后四视口实测 0.301–0.305）
- **渲染接线**：
  - `js/rig.js`：`drawStageBackdrop(..., stageAura)` 在 3–5 阶用真实翼光图（`-94*s,-150*s,188*s,146.2*s`，source-over，preview 0.96 / 战斗 0.9）替换原程序化块，无图保留回退；`drawDragonAvatar` 用 232×182 真龙图，保留 hover/翼拍/攻击脉动/领域环/阴影。
  - `js/view.js`：战场 `rig.draw` 传 `stageAura`；Boss 立绘由 152 放大到 192px（脚底对齐/不越界）；法阵 512 图自动走图片分支。
  - `js/bell.js`：养成画布 `heroDrawOpts.stageAura` 接入；HUD 头像改用 `stageAvatarSrc`（3–5 阶脸部特写 + `data-face="1"` 出血铺满）；`gearModelSvg/emptySlotSvg` 图片化；进化页 `bg_evolve` 背景接入。
  - `js/ui150.js`：导出 `stageAvatarSrc`；装备/天赋/材料图标自动走图片；`bg_evolve` 与进化卡片样式由 `bell.css` 接管。
  - `js/assets150.js`：原 10 个缺失槽全部 `available: true`；新增 Aura/头像特写/图标/装备等登记项；新增 `stageAvatarUrl()`。
- **新增测试**：`tests/art170.test.js`（3 项：31 张新素材规格/透明标记、3–5 阶满幅成稿、注册表/头像映射/canvas 预载）；`tests/art160.test.js` 增加 2 项（aura 真实图片替换与回退、dragon 真龙图与回退）；`tests/gear140.test.js` 改为新 `<img>` 图标断言；全量 **114 项通过**。
- **旧说明更新**：18:xx 第一轮高精度稿（`generated_stage_alt/`）因整幅光雾底未接入；本晚豆包批次在完成绿幕清理/去底后正式接入，旧稿仅保留为历史参考。

#### 1.1 动作图集与动作状态机

- **彻底改用原动作图集**：重写 `js/rig.js` 的渲染管线，战斗/探索/养成展示均基于 `art/lumi.webp`（侧向奔跑、正面待机、背面奔跑、重击/突进/浮空动作）与 `art/combat.webp`（五段连击、格挡、闪避、蓄力、法术、胜利/休憩动作）两张 4×4 透明图集；不再使用旧的程序化几何人物。
- **零重复叠加**：每帧只绘制一张图集角色，只在周围叠加光晕、星屑、月轮、星环、光环与武器微光；不再叠加程序化头发、龙翼、四肢、龙尾或第二把武器。`RIG_LAYERS` 保留为 28 项语义层清单（供 UI/存档/测试兼容），实际渲染以图集为准。
- **脚底对齐与尺寸稳定**：为 32 帧逐一标定脚底锚点 `(ax, ay)`（0–314 参考格）；角色按锚点落到世界坐标 `(x, y)`，阴影同步落地；地面帧锚点高度差 ≤8px（背面奔跑的腾空帧自然抬脚），所有状态不做突然缩放；五阶外观在养成画布中使用同一 `cell = min(w×0.60, h×0.72)` 与 `baseline = h×0.89`，切换外观不跳大小、不裁切。
- **动作状态机（27 态，保留原 23 态索引并追加 4 态）**：
  - 原 23 态：Idle、Blink、Walk、Run、Start、Stop、Turn、Dash、Attack1–5、Charge、Guard、Counter、Hit、Knockback、Cast、Fly、Land、Victory、Rest。
  - 新增：Aerial（空中突袭）、ChargeAttack（蓄力重击）、Death（死亡倒地）、Interact（养成互动）。
  - 保留优先级状态机、平滑混合、六组夹紧弹簧阻尼、地形脚步反馈与 `pose` / `springs` 兼容字段。
- **完整动作表现**：
  - 待机：4 帧交替 + 呼吸缩放 + 轻微摇摆 + 自然眨眼（仅正面待机帧叠加眼睑与睫毛弧线，非整图摇晃）。
  - 八方向移动：东/西用侧向奔跑帧，南/东南/西南用正面帧，北/东北/西北用背面帧，按 `gait.phase` 与实际位移同步换帧。
  - 起步、奔跑、急停、转身：Start / Run / Stop / Turn 独立姿态。
  - 五段连击：每段均为多帧序列（起手→命中→收招），与 `strikes` 命中时序对齐；蓄力状态 `Charge` 使用祈祷/蓄势帧，释放后进入 `ChargeAttack` 重击序列（`lumi:12 → combat:8 → combat:10 → combat:11`）。
  - 闪避、瞬身反击、受击、击退、死亡：Dash / Counter / Hit / Knockback / Death；死亡含跌落与倒地姿态，KO 面板下仍继续播放。
  - 飞行、空中突袭、落地：Fly（`lumi:15 ↔ combat:7` 交替 + 悬浮高度/阴影收缩）、Aerial（`combat:7 → combat:12 → combat:13` + 俯冲抬升）、Land（落地缓冲）。
  - 胜利、休憩、养成互动：Victory / Rest / Interact；`triggerGesture` 提供 fixHair、yawn、lookPet、flapWings、playStarlight、lookAround 等互动与对白联动。
- **五阶龙娘外观（外观仅影响表现，不影响能力）**：
  - 战斗/探索内由同一图集叠加阶段光效：一阶初生幼龙（轻盈星点）、二阶星辉觉醒（紫色星尘）；三/四/五阶使用生成的翼光氛围层 `lumi_aura_stage3/4/5.webp`（月华晶翼 / 星穹翼光 / 银河翼光，替代原程序化月轮/星环/光带），保留 `drawStageFront` 星屑与手势特效。
  - 养成界面使用 1–5 阶独立立绘：`art/portrait.webp`、`art/lumi_stage2.webp`、`art/lumi_stage3.webp`、`art/lumi_stage4.webp`、`art/lumi_stage5.webp`（3–5 阶为 2026-12-19 豆包重绘的 700×700 RGBA 完整成稿；3–5 阶 HUD 头像使用专用 `lumi_face3/4/5.webp` 脸部特写；1–2 阶保留原 230% CSS 裁切）。
  - 说明：18:xx 第一轮高精度重绘稿（`generated_stage_alt/`）因整幅光雾底未接入；本晚豆包批次在去除绿幕溢色/去底后正式接入，19:11 与 21:46 两次 QA 均通过；旧稿仅作历史参考。新立绘为外部 AI 重绘，脸部与 1/2 阶存在细微画风差异，但保持银白长发/紫眸/龙角/白紫礼服身份。
- **引擎最小接线**：
  - `PLAYER_TIMERS` 新增 `airRaid`、`chargeRelease`；`performAirRaid()` 设置 `airRaid = 0.34`；`releaseCharge()` 设置 `chargeRelease = 0.30`。
  - `view.draw()` 传入 `atlas`、死亡标志 `s.hp <= 0`，角色缩放 1.08；飞行体力条上移避开新光效。
  - `frame()` 在 KO 面板显示时仍向视图传入 `dt`，让死亡动作推进；其余弹窗打开时保持冻结。
  - 战斗判定、伤害、命中、技能冷却、闪避/反击、飞行/龙息/化身/合击数值均未改动；新增测试验证空袭伤害、蓄力释放字段与 KO 流程不变。

### 2. 养成界面与移动端体验

- **高清展示画布**：`#hero-stage` 按 CSS 尺寸 × `min(devicePixelRatio, 2.5)` 设置 backing store（390×844 下为 600×380，1920 下 282×280），`ResizeObserver` + `visualViewport` + 旋转事件自适应；使用图集 `previewRig` 实时渲染 + 五阶光效，实测四视口 alpha 边界留白均 ≥19 backing px（1–5 阶统一尺寸）。
- **点击互动**：点击展示区随机触发 6 类互动姿态 + 手势专属/当前外观专属/通用对白池；互动期间画布播放对应动作，对白仅在当前外观下保留。
- **五阶外观切换**：总览徽标/标题/当前外观文案均按 `d.appearance` 显示，五阶已解锁形态在总览与进化轨道中均可点击切换；切换只改外观，`stage`、属性与已解锁能力不变；旧档外观默认一阶并持久化。
- **头像脸部裁切**：1–2 阶保留 `.avatar img` 230% 脸部裁切；3–5 阶改用 `lumi_face3/4/5.webp` 256×256 专用脸部特写，`data-face="1"` 时以 `calc(100% + 6px)` 出血铺满金边内框，避免 2px 金边稀释眼距。四视口 5 阶头像眼距/直径 0.301–0.305；1→5 阶切外观实测 0.409 / 0.392 / 0.339 / 0.320 / 0.305（目标 ≥0.28），双眼完整居中。
- **新美术图标与背景**：HUD 7 技能按钮换 `icon_*.webp`（透明圆徽章，冷却/半透明/hungry/ready 状态保留，位置与命中区不变）；装备 8 槽 + 空槽换 `eq_*.webp`（4 种武器风格以 `data-style` 边框/光效/hue 区分）；天赋页 3 徽章 18×18；进化页 `.evo-max`/`.evo-compare` 接入 `bg_evolve.webp` 深色遮罩；修复旧 `.dialog img{width:100px}` 误伤新图标导致的 100×18 拉伸与越界问题（统一排除 `.gear-art/.talent-tab-icon/.mat-img/.evo-thumb/.evo-step-thumb/.combo-crest-img`）。
- **排版优化**：
  - 进化页：五阶缩略图轨道（当前阶位/当前外观/已解锁可切换）+ 对比卡（当前阶位 vs 下一阶）+ 材料/条件/操作区；窄屏压缩间距后 360×800 与 390×844 的终极觉醒卡完整落在首屏。
  - 天赋页：三系路线标签双行标题、与 3×6 节点网格对齐的 SVG 连线、节点防溢出。
  - 伙伴/装备页：赠礼卡、羁绊/合击卡、8 部位 4 列（横向）/2 列（纵向）装备格与快捷配装按钮；实测无横向溢出、按钮重叠或文字截断。
  - HUD 四技能键（飞行/龙息/化身/合击）：改为 2×2 弧形布局置于原有技能轮上方，与原 `#guard/#frost/#pierce/#heal/#dash/#skill/#attack` 完全分离；四视口实测两两重叠面积为 0。
  - 弹窗内提示：`body.modal #toast` 隐藏，改在标题下方显示 `.dialog-note`，不再遮挡标签/五阶轨道/按钮。
- **保留原有逻辑**：养成、进化、天赋、伙伴、装备、觉醒、回响、任务与存档代码未删改（仅布局与新展示接线）；旧档备份键与迁移逻辑保留。

### 3. 存档兼容与旧档迁移

- 1.4 及 1.1+ 旧档：保留 `pages/talents/bonds` 等既有字段，补齐 `dragon`、`talentTree`、`companion`、`awakening`、`soundscape` 新字段；旧天赋不双算；升级前自动写入 `bellvale.backup.1.<slot>` 与 `.pre150` 备份。
- 更早期缺少 `pages/talents/bonds` 数组的旧档：本次补充为**缺失数组按默认值补齐**，其余字段全部保留；已有但损坏的数组仍严格拒绝；原档不被修改、备份保留。
- 新增回归测试覆盖：旧档迁移、外观持久化、超出当前阶位的外观回退、锁定外观拒绝、外观切换不改变属性/能力、存档往返一致。

### 4. 测试补充

- 新增 `tests/art160.test.js`（11 项；1.0 轮新增 2 项：aura 真图替换/回退、dragon 真龙图/回退）：
  1. 两张图集尺寸/Alpha/每态锚点与边界校验；
  2. 五段连击与蓄力重击的多帧序列、各段差异与关键帧断言；
  3. 八方向行选择、步频帧循环、脚底锚点稳定性与尺寸不突变；
  4. 眨眼眼睑叠层、待机四帧循环、六类互动与持续时间、无整图摇晃；
  5. 27 态 × 5 外观假画布绘制：仅 1 次图集角色 `drawImage`、锚点平移正确、无 NaN；星龙化身仍走独立真龙渲染；
  6. 引擎接线：空中突袭进入 Aerial、蓄力释放进入 ChargeAttack、致死进入 Death，且伤害/计时/冷却行为保持；
  7. 外观切换仅表现、持久化、旧档迁移与更早期缺数组旧档安全迁移；
  8. 养成总览/进化页 HTML：当前外观、五阶可切换、锁定禁用、能力说明；
  9. 五阶立绘文件存在、700×700、透明标记、五张哈希互异、注册表零 404。
- 更新 `tests/rig150.test.js`：27 态、新增态优先级、Interact 生命周期、眨眼叠层量断言；原有弹簧/步态/待机互动测试保留。
- 新增 `tests/art170.test.js`（3 项）：31 张豆包新素材的 WebP 尺寸/Alpha 标记、3–5 阶满幅立绘、注册表全量激活 + `stageAvatarUrl()` 映射 + canvas 预载列表。
- 更新 `tests/gear140.test.js`：8 槽/4 武器风格改为 `eq_*.webp` `<img>` 断言（data-style 区分、空槽 `gear-svg-empty`、文件存在）。
- 全量测试：**114 / 114 通过**（约 1.2–1.6s）。

### 5. 浏览器实机验收（Playwright + Chrome）

- 四视口：390×844（DPR2 移动）、844×390（DPR2 移动）、360×800（DPR2 移动）、1920×1080（桌面）。
- 覆盖：首屏与 console/pageerror；HUD 全部按钮两两重叠与新图标渲染；弹窗横向溢出/控件重叠/文字裁切；键盘与触摸移动、五段连击、闪避、飞行、空中突袭、龙息、星落、化身、合击；养成总览/进化/天赋/伙伴/装备；五阶切换与头像/对白/画布更新；点击互动；旧档迁移；离线刷新；2.5 秒大招视频；新美术实机绘制（星龙化身/翼光/Boss/法阵/新图标/装备/新背景）。
- 视频验证方式：进入星庭试剑（`#spar`，龙息=100）后按 R，`#nightfall` `readyState=4`、`duration=2.5`、`paused=false`、`currentTime` 正常递增；离线缓存含 `art/duanye.mp4`。
- 新美术验证方式：通过只读包装 `CanvasRenderingContext2D.prototype.drawImage` 记录实际绘制文件/画布/尺寸/边界（`lumi_aura_stage*`→hero-stage/scene、`lumi_dragon`→scene、`boss_mirror`→scene、`magic_circle`→scene）；HUD/装备/天赋/背景检查 DOM 尺寸、加载、资源计时与 computed background；不修改项目源码。
- 最终 QA 结果：见下节「验收结果」。

---

## 二、验收结果

### 自动化

| 检查 | 结果 |
| --- | --- |
| `npm test` / `node --test tests/*.test.js` | **114 / 114 通过**（0 失败；环境无 npm CLI，使用等价 `node --test`） |
| `node --check js/*.js sw.js` | **26 / 26 通过** |
| `git diff --check` | 通过（仅 LF→CRLF 提示） |
| `python scripts/cache.py` | 通过，同步 **86 个文件**，缓存哈希 `5b8a62c52d6858` |
| 立绘透明核验 | stage3/4 四角 alpha=0；stage5 右上/右下为右翼与裙摆自然铺边（254/187，非方底），全透明像素 24.75%；均 700×700 RGBA |

### 浏览器实机

- **最终验收报告**：`qa/report_final.json`、`qa/issues_final.md`、截图 **73 张** `qa/shots/final_*.png`（工作区 `qa/`，不随项目发布；采集窗口 2026-12-19 21:44:02–21:46:34，采集前后源码无变化）。`qa/verify_outputs.py`：`RESULT: ALL OK`。
- **最终结果**：**通过 333 / 失败 0 / 警告 0 / 问题 0**（耗时 151.9s）；与基线相比修复 30 项、仍失败 0、回归 0、新增 58 项全通过、缺失 0；基线 10 条问题全部消失。
- **四视口**：390×844、844×390、360×800、1920×1080 各 **58/58** 全部通过；HUD 按钮两两重叠面积 0；弹窗横向溢出 0；首屏与运行期 console error / pageerror / 应用资源 404 / requestfailed 均为 0。
- **交互专项**：42 项全通过；键盘/触摸移动（114.2px / 112.3px）、五段连击（8 swings、combo 0–4）、闪避、飞行、空中突袭、龙息、星落、化身、伙伴合击、点击人物对白与姿态变化均经真实输入/触摸验证；养成总览/进化/天赋/伙伴/装备与五阶切换（头像、对白、画布、存档、属性保持一致）全部通过。
- **新美术实机**：7 个 HUD 新图标加载/铺满/无旧 SVG；3/4/5 阶 `hero-stage` 与 `scene` 实际绘制 `lumi_aura_stage3/4/5.webp`；星龙化身绘制 `lumi_dragon.webp` 232×182；Boss 绘制 `boss_mirror.webp` 192×192；法阵绘制 `magic_circle.webp` 245×245；装备 8 槽绘制 8 个不同 `eq_*.webp`（空槽低透明度）；天赋 3 徽章 18×18；进化页 `bg_evolve.webp` 生效；全部 inBounds/无裁切/无越界。
- **头像专项**：1–2 阶 `portrait/lumi_stage2` + 230% 裁切；3–5 阶 `lumi_face3/4/5.webp`；四视口 5 阶头像眼距/直径 0.301–0.305；1→5 阶切外观 0.409 / 0.392 / 0.339 / 0.320 / 0.305（目标 ≥0.28），双眼完整居中。
- **旧档迁移专项**：17 项全通过；1.4 旧档无损迁移（Lv.14、coins 950、sword 6、bonds [8,6]、talentTree 映射正确且旧天赋清零防双算）；`backup`、`.pre150`、`.pre130` 备份键保留；缺数组更早期档可安全迁移；损坏数组严格拒绝且原档保留。
- **离线专项**：18 项全通过；独立端口 SW 缓存 **86 项**（31 张新美术 + 3 头像特写 + 旧美术 + `duanye.mp4` + 全部 JS/CSS/HTML），在线装 SW 后关闭临时服务器并离线刷新，进入 Lv.50 游戏，HUD 新图标 7/7、装备 8 槽、`bg_evolve`、3–5 阶 aura、星龙化身/Boss/法阵、3–5 阶头像与视频 readyState=4 均正常，0 error/404。
- **大招视频专项**：5 项全通过；`art/duanye.mp4` HTTP 200 `video/mp4`、5,266,429 B；`#spar` 进入试炼后按 R，`#nightfall` readyState=4、duration=2.5、videoWidth=1344、currentTime 正常推进、paused=false、opacity=1。
- **素材专项**：19 项全通过；1–5 阶立绘规格（stage5 满幅透明判据）；31 张新美术规格/透明性/HTTP 200 与磁盘字节一致；10 个新美术分组全部通过。
- **KO 验证**：`rig.state=Death, dead=true, stateTime=0.7`，复活流程正常。
- 基线（改造前程序化角色）报告：`qa/report_baseline.json`、`qa/issues_baseline.md`（通过 244 / 失败 25 / 警告 5），用于对比修复项。

### 发布

- 提交链：`12084c8`（角色美术重构）→ `8e6917c`（SW 缓存哈希）→ `b80cf5c`（提示词包文档）→ **`79ee1d6`（本批豆包重绘美术 31 张 + 头像特写 + 翼光/Boss/法阵/图标/背景 + 文档与测试）**；全部快进推送 `main`（`b80cf5c..79ee1d6`），未强推、未覆盖远程历史。
- GitHub Pages：Actions run `50497579169`（`79ee1d67`）**completed success**，2026-12-19T14:15:17Z（本地 22:15）；线上 `sw.js` 缓存哈希 `5b8a62c52d6858`（86 项），`play.html` 200（7822B，Last-Modified 14:15:03 GMT）；9 张抽检新图（真龙/翼光/头像/Boss/法阵/HUD/装备/背景/五阶立绘）全部 HTTP 200 且字节与磁盘一致。
- 线上实机冒烟（Playwright，390×844）：首屏加载完成、SW 缓存名 `bellvale:https://chenningshen97.github.io/astral-dragon/:5b8a62c52d6858`；7 个 HUD 新图标全部加载、无旧 SVG；五阶养成 `avatar=lumi_face5.webp`、`data-face=1`、画布 600×380；进化页 computed background 含 `bg_evolve.webp` 且五阶缩略图正确；装备页 8 槽 8 个 `eq_*.webp` 全部加载；console error 0、pageerror 0、应用资源 404/≥400 为 0。线上 CDN 在本机较慢（首屏资源加载需数分钟），但最终完整加载成功；产物与线上一致。

---

## 三、已知限制与说明

1. **3–5 阶立绘为外部 AI 重绘稿**：本批豆包成稿是完整重绘（真实龙翼/月华/星穹/银河/圣环），不再是“原图+局部光效”。脸部与 1/2 阶存在细微画风差异但仍为银白长卷发/紫眸/龙角/白紫礼服；stage5 右翼与右下裙摆自然铺到画布角（经清理后非方底）；stage4/5 的绿幕残留弧线与残片已清理，翼光图绿色溢色经色相偏移转为蓝紫。若需与 1/2 阶完全同脸，可继续用 `ART_GENERATION_PROMPTS.md` 局部重绘后覆盖。
2. **动态展示的“两层翼”**：养成/战场仍以动作图集表现角色（图集自带小翼），背后叠加 `lumi_aura_stage3/4/5.webp` 大翼光；这是本批素材的预期层次，不是程序化重复翅膀。若想要“单层大翼角色”，需要重做 32 帧动作图集（本轮未做）。
3. **星龙化身/ Boss / 法阵观感**：星龙化身倒计时文字会与新真龙翼尖轻微重叠（文字在最上层可读，未上移以免北侧路径触顶裁切）；Boss 放大到 192px 后原旋转星环大部分被立绘遮住（地面椭圆/紫辉/二阶段判定仍可见）；法阵按屏幕 0.52×min(w,h)、alpha 0.55 绘制。若需调整可单独改 view.js 参数。
4. **超早期旧档**：对完全缺少 `fish/level/...` 核心字段或数组损坏的存档仍按安全策略拒绝载入并保留原档/备份；1.1–1.4 正常旧档与缺 `pages/talents/bonds` 数组的更早期档均可迁移。
5. **测试数量**：原用户侧记录为 103 项；实际基线 100 项，首轮新增 `art160` 9 项并将 `rig150` 更新至 27 态（共 109），本晚新增 `art170` 3 项、`art160` +2 项并改造 `gear140`，共 **114 项**（无删减旧覆盖）。环境无 npm CLI，使用 `node --test tests/*.test.js` 等价执行。
6. **Git 网络**：本机 `github.com` 直连会被重置，发布时通过 `git -c http.curloptResolve=github.com:443:<可用IP>` 访问远端；未修改系统 hosts，也未使用强制推送。
7. **生图提示词与参考图**：本轮已将 [ART_GENERATION_PROMPTS.md](ART_GENERATION_PROMPTS.md) 的提示词用于豆包；工作区 `doubao_art_pack/` 与 `D:\astral-dragon-doubao-pack\`（含 ZIP）保存了参考图 A/B/C/D、全部提示词与自查截图，供后续迭代。原始 31 张成图存档于 `new_chat_assets/`，清洗脚本 `finalize_art.py`，中间 PNG `final_art_png/`。
