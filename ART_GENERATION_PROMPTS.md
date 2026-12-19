# 《铃谷纪行》1.5.0 美术重绘提示词包（外部 AI 生图专用）

> **交付状态（2026-12-19 21:46）**：本提示词包已用于豆包生图；用户交付的 31 张新美术 + 3 张 HUD 头像特写已完成绿幕清洗/去底并接入项目，实机 QA 333/333 通过。素材清单与验收见 [ASSET_REQUIREMENTS.md](ASSET_REQUIREMENTS.md)、[DEVELOPMENT_PROGRESS.md](DEVELOPMENT_PROGRESS.md)；原始成图存档于工作区 `new_chat_assets/`，参考图/整合发送包在 `doubao_art_pack/` 与 `D:\astral-dragon-doubao-pack\`。本文件继续作为后续迭代提示词与参考图规范保留。
>
> 这份文件专门解决当前版本里“丑、平、像简笔画/几何图形拼的”美术。  
> 你拿去别的 AI 生图后，把图片按本文的**文件名与尺寸**放回 `art/`（或直接发我），我负责裁切、去底、接入、缓存、测试和发布。
>
> 当前最明显的两处“丑翅膀”：
> 1. **星龙化身**：`qa/shots/final_interact_avatar.png` 里那对平涂紫色大翅膀——它目前不是图片，而是 `js/rig.js` 的 `drawDragonAvatar()` 用几个贝塞尔色块画的。对应 **P0-1**。
> 2. **三/四/五阶养成与展示**：`qa/shots/final_390x844_hero_evolve.png` 里的月轮、星环、银河翼目前是 `js/rig.js` 的 `drawStageBackdrop()` 用月牙、圆环、几条光带和色块画的；3–5 阶横版立绘也是“原图 + 简单几何光效”。对应 **P0-2 / P0-3**。
>
> 另外这些也是“很简单的图型构成的”，建议一起换掉：镜渊星影 Boss、龙魂法阵、3 个进化材料、3 个天赋徽章、进化页背景；技能按钮和装备图标是可选 UI 升级。对应 **P0-4 ~ P2**。
>
> 参考：上一轮美术尝试过一套更高精度的 3–5 阶成稿，但整幅带浅色/金色光雾底，深色 UI 上出现亮方底，因此没有接入；它保存在工作区 `generated_stage_alt/`（`lumi_stage3-5.webp`、`stage_compare_generated.png`）。可以拿它当**画风/构图参考**，但重绘时请按本文件要求把背景做干净。

---

## 0. 重绘清单与优先级

| 优先级 | 目标文件 | 当前问题 | 目标规格 | 本文章节 |
| --- | --- | --- | --- | --- |
| **P0-1** | `art/lumi_dragon.webp` | 缺失；星龙化身用平涂紫色几何翅膀/色块龙身，最丑 | 560×440，透明 RGBA WebP | [P0-1](#p0-1-星龙化身真龙形态最重要) |
| **P0-2** | `art/lumi_stage3.webp` | 现有为衍生版，月轮/晶簇/翼只是简单光效；缺少真正华丽的龙翼 | 700×700，透明 RGBA WebP | [P0-2](#p0-2-三四五阶透明立绘重点重画翅膀) |
| **P0-2** | `art/lumi_stage4.webp` | 同上，金色星环/翼过于简单 | 700×700，透明 RGBA WebP | [P0-2](#p0-2-三四五阶透明立绘重点重画翅膀) |
| **P0-2** | `art/lumi_stage5.webp` | 同上，银河翼只是几条彩色光带，圣环是粗线条 | 700×700，透明 RGBA WebP | [P0-2](#p0-2-三四五阶透明立绘重点重画翅膀) |
| **P0-3** | `art/lumi_aura_stage3.webp` / `stage4` / `stage5` | 养成展示/战斗里三/四/五阶的“翼”是程序化光带与月牙，太简陋 | 900×700 透明 RGBA WebP | [P0-3](#p0-3-动态展示的月华星穹银河翼氛围层) |
| **P0-4** | `art/boss_mirror.webp` | 缺失；镜渊 Boss 是简单镜阵 + 通用怪物图 | 480×480，透明 RGBA WebP | [P0-4](#p0-4-镜渊星影-boss) |
| **P0-5** | `art/magic_circle.webp` | 缺失；法阵是 Canvas 画的几个同心圆/多角星 | 512×512，透明 RGBA WebP | [P0-5](#p0-5-龙魂觉醒法阵) |
| **P1-1** | `art/mat_starlight.webp` | 缺失；当前是简单的紫金多边形 SVG | 256×256，透明 RGBA WebP | [P1](#p1-道具图标与天赋徽章) |
| **P1-2** | `art/mat_moonscale.webp` | 缺失；当前是简单月牙鳞片 SVG | 256×256，透明 RGBA WebP | [P1](#p1-道具图标与天赋徽章) |
| **P1-3** | `art/mat_soulcore.webp` | 缺失；当前是简单圆环+星形 SVG | 256×256，透明 RGBA WebP | [P1](#p1-道具图标与天赋徽章) |
| **P1-4** | `art/talent_sword.webp` | 缺失；当前是圆+线条剑的 SVG | 256×256，透明 RGBA WebP | [P1](#p1-道具图标与天赋徽章) |
| **P1-5** | `art/talent_dragon.webp` | 缺失；当前是圆+简单龙形 SVG | 256×256，透明 RGBA WebP | [P1](#p1-道具图标与天赋徽章) |
| **P1-6** | `art/talent_guard.webp` | 缺失；当前是圆+盾牌 SVG | 256×256，透明 RGBA WebP | [P1](#p1-道具图标与天赋徽章) |
| **P1-7** | `art/bg_evolve.webp` | 缺失；进化页复用了 `bg_hero.webp` | 1280×720，不透明 JPG/WebP | [P1](#p1-7-进化页背景) |
| **P2-1** | `art/icon_fly.webp` 等 7 枚 | HUD 飞行/龙息/化身/合击/护盾/寒霜/突袭按钮是简单 inline SVG | 160×160，透明 WebP | [P2-1](#p2-1-hud-技能图标可选) |
| **P2-2** | `art/eq_weapon.webp` 等 8 枚 | 装备栏空槽/装备模型是 `gearModelSvg` 线框 SVG | 160×160，透明 WebP | [P2-2](#p2-2-装备图标可选) |

**不用重做、保留现有**：`art/portrait.webp`、`art/lumi_stage2.webp`、`art/lumi.webp`、`art/combat.webp`、`art/bg_hero.webp`、四张地图、`items.webp`、`folk.webp`、`combo_icons.webp`、`flare/blades/thrust/cleave/impacts/astral/oath/awaken.webp`、`duanye.mp4`。

> 如果只想先修最丑的：**P0-1 → P0-2（至少 5 阶）→ P0-3 的 5 阶 → P0-4 / P0-5 → P1**。  
> 如果你想要的是**普通形态露弥战斗中的翅膀**也全部重画：那需要重做 `lumi.webp` + `combat.webp` 两张 32 帧动作图集，工程量和一致性风险都大，建议先不做，先把上面这些换掉。

---

## 1. 生图前必读

### 1.1 参考图（保持角色一致性）

生成露弥时，**一定要上传参考图**，不要纯文字抽卡：

- 角色身份 / 脸 / 发型 / 龙角 / 服装：`art/portrait.webp`（700×700 透明，1 阶基准）
- 画风 / 上色 / 华丽度：`art/lumi_stage2.webp`（510×512 透明，2 阶）
- 露弥配色 / 动作图集：`art/lumi.webp`、`art/combat.webp`（仅用于颜色与气质参考，不要把 Q 版比例带进 3–5 阶立绘）

**三/四/五阶立绘最推荐的做法**：用支持“参考图编辑 / 局部重绘 / Inpaint”的工具（Nano Banana、Gemini 图像编辑、即梦局部重绘、Photoshop 生成式填充、SD/Flux Inpaint 等）：
1. 上传 `art/portrait.webp`；
2. **蒙版只涂双翼、背后光环/月轮、少量发梢与礼服细节**；脸、眼睛、前发、龙角主体不要涂；
3. 粘贴对应阶段的中文指令，强调“保留脸部与发型不变，只重画翅膀、光环与服装细节”；
4. 这样最不容易把露弥的脸换掉。

如果只能整图生成：把 `portrait.webp` 作为角色参考（权重 0.6–0.8），生成后重点检查**脸、银白长发、紫眸、龙角、玫瑰金饰、白紫礼服**是否还是露弥。

### 1.2 通用画风后缀（所有露弥立绘都加在指令末尾）

```text
日系高品质二次元幻想手游SSR立绘，精致赛璐璐厚涂，干净细腻的线稿，通透的宝石与金属质感，柔和紫色与香槟金星光，层次丰富，光影通透，主体清晰，完整构图，透明背景（RGBA，alpha通道），无文字，无水印。
```

English suffix:

```text
high-end Japanese fantasy gacha game SSR illustration, refined cel-shaded painterly rendering, clean delicate line art, luminous gemstones and gold filigree, soft violet and champagne-gold starlight, rich layered detail, translucent lighting, centered complete subject, transparent background (RGBA alpha), no text, no watermark
```

### 1.3 通用负面词（所有露弥立绘都加）

```text
简单几何图形，扁平矢量，简笔画，剪贴画，低多边形，色块拼接，光带当翅膀，彩虹弧线当翅膀，纯色平涂，粗糙描边，廉价页游风，低清晰度，模糊，噪点，JPEG压缩痕迹，白底，蓝底，纯色底，棋盘格，整幅渐变背景，矩形光雾底，圆形光晕底，暗角，边框，画框，地面投影，文字，水印，签名，logo，多余角色，多余四肢，多余翅膀，重复翅膀，多手多脚，头部畸形，翅膀被裁切，龙角被裁切，脸部崩坏，比例失调，3D渲染，写实照片，像素风，欧美卡通
```

English negative:

```text
flat vector, simple geometric shapes, clipart, low-poly, flat color blocks, light-streak wings, rainbow arc wings, cheap browser game art, flat shading, rough outline, low detail, blurry, jpeg artifacts, white background, blue background, solid background, checkerboard, full-frame gradient background, rectangular glow plate, circular glow backdrop, vignette, frame, border, ground shadow, text, watermark, signature, logo, extra character, extra limbs, extra wings, duplicate wings, deformed head, cropped wings, cropped horns, bad face, bad anatomy, 3D render, photorealistic, pixel art, western cartoon
```

### 1.4 透明底要求（这次必须卡死）

上一版高精度重绘稿最大的问题就是“画得很好但整张图带一层浅色/金色光雾底”，放进深色 UI 变成一块亮方底。这次请按下面做：

- 提示词里明确写“**透明背景、RGBA alpha**”；生成后检查四个角：`alpha=0`。
- 角色外、光环/翅膀/星屑以外的大片区域必须是**完全透明**；允许**紧贴装饰边缘**的 10–30px 局部辉光，但不能延伸成整幅渐变/圆形底/方形底。
- 如果工具不能直接出透明图：用**纯绿幕 `#00FF00` 或纯品红 `#FF00FF`** 生成，再用抠图工具去底（不要用带渐变的光雾背景生成，那样没法干净去背）。
- 生成尺寸建议 **1024×1024 或更大**，最后缩到 700×700 / 560×440 / 480×480；不要拿 512 直接放大。
- 去底后请分别在**深蓝底**和**浅灰底**上预览：深色底不能出现亮方框/亮圆底，浅色底不能有白色残边。
- 透明区不要保留“星云铺满画布”的效果；星云只能长在翅膀/光环附近，并向外自然消散。

### 1.5 怎么把这些指令喂给不同 AI

- **Gemini / Nano Banana / ChatGPT 图像编辑**：上传 `portrait.webp`（+ `lumi_stage2.webp`），粘贴“中文指令 + 通用画风后缀 + 负面词”，并加一句：“保留参考图的角色脸部、发型、龙角与服装身份；只重画双翼、光环与背景装饰；输出透明背景 PNG，不要方形底雾。”
- **即梦 / 可灵 / 豆包 / 通义万相**：选“参考图/角色一致性/局部重绘”，比例 1:1（立绘）或 16:9（星龙化身/背景）；画质选最高/2K；开启透明背景（若有）或纯绿幕；中文指令直接粘贴。
- **Midjourney**：用每节英文 Prompt + `--cref <portrait 图片链接> --cw 70 --ar 1:1 --style raw --v 6`；MJ 不直接出透明图，生成后用 remove.bg / Photoshop 抠图，再检查光雾。
- **Stable Diffusion / Flux**：用 IP-Adapter/参考图 + 局部重绘；比纯文生图更能保持脸；透明底用绿幕或 alpha 模型。

### 1.6 透明底与文件交付规范

- 交付格式：PNG 或 WebP，带 alpha 通道；**不要给 JPG，不要给白底/棋盘格截图，不要给“透明”预览图**。
- 文件命名：严格按清单里的文件名（`lumi_dragon.webp` 等），不要加 `(1)`、`final`、`new` 后缀。
- 交付尺寸：按清单。若你只有大图，发大图也行，我来裁切/缩放；但**不要把翅膀或龙角裁掉**。
- 收到后我会统一做：透明边检查 → 主体居中/安全边 → 缩放到目标尺寸 → WebP 质量压缩 → 接入 `assets150.js` → `python scripts/cache.py` → 跑 109 项测试 + 浏览器实机 → 提交推送。

---

## P0-1 星龙化身·真龙形态（最重要）

- **替换文件**：`art/lumi_dragon.webp`（当前缺失，游戏里用 `drawDragonAvatar()` 的平涂紫色几何翅膀/色块龙身）
- **尺寸 / 格式**：560×440（约 14:11 横版），透明 RGBA WebP；建议生成 1280×1024 或 1024×1024 再裁成 14:11。
- **游戏内位置**：`js/rig.js` 的 `drawDragonAvatar()` 会在角色位置以约 216×180 显示；战斗中会自动加领域光环/阴影，所以**不要画地面、法阵、UI、文字**。
- **朝向**：**严格面向画面右侧**（游戏内向左会水平翻转）。
- **构图**：全身龙 + 双翼 + 尾尖完整；主体占画面 82–88%，四周留 6–8% 透明安全边；不要裁翼尖/尾尖。
- **参考图**：不需要人物参考；可上传 `art/lumi.webp` / `art/combat.webp` 仅作为“银白/淡紫/金色/星光”配色参考。不要画成人类少女，不要画成龙娘。

### 中文生图指令（直接复制）

```text
日系高品质二次元幻想RPG战斗精灵，原创星界神龙「星龙化身」全身像，严格面向画面右侧，四爪舒展、昂首展翼的凌空蓄势姿态。它是真正的东方幻想星龙，不是人类少女、不是龙娘、不是Q版。修长流线型龙躯覆银白与星夜紫渐变鳞片，脊背与尾侧有香槟金星光纹路；头部有弯月形水晶龙角、紫色星辰龙眸、银白星辉鬃毛；一对巨大而结构完整的龙翼完全展开：翼骨分节清晰、翼膜半透明如星云薄纱、层叠羽状晶鳞与银河星尘纹理、翼膜内可见星轨与星座暗纹、翼缘镶嵌金紫色发光晶羽，翼尖完整；长尾末端绽放星晶簇，龙爪有力，神态优雅威严。紫金 + 星夜蓝 + 银白配色，干净的日系手游精灵线稿与厚涂上色，轮廓光，细节丰富。主体居中，完整展示头、双翼、四爪与尾尖，四周保留透明安全边。透明背景（RGBA alpha通道），无任何底色、无光雾背景、无矩形底板、无圆形底、无地面、无法阵、无阴影、无文字、无水印。
```

### 负面词（在通用负面词基础上再加）

```text
人类少女，动漫女孩，龙娘，Q版，大头娃娃，简单几何翅膀，平涂紫色翅膀，色块翅膀，光带翅膀，折线翅膀，单色翅膀，扁平矢量，简笔画，低多边形，翅膀被裁切，尾尖被裁切，身体不完整，多余翅膀，多余腿，多头，文字，水印，白底，蓝底，整幅光雾底
```

### English Prompt

```text
Japanese high-end fantasy RPG 2D battle sprite, original celestial astral dragon "Astral Dragon Avatar" in full body, strictly facing right, soaring pose with all four claws extended and wings spread. A true eastern fantasy dragon, not a human girl, not a dragon girl, not chibi. Slender serpentine body covered in silver-white and night-violet scales with champagne-gold starlight veins along the spine and tail; crescent crystal dragon horns, purple starry eyes, silver starlight mane; a pair of huge anatomically detailed dragon wings fully spread: articulated wing bones, translucent nebula-membrane wings, layered feather-like crystal scales, galaxy dust and constellation patterns inside the membranes, gold-violet luminous crystal feathers along the wing edges, complete wing tips; tail tip blooming with star crystals, powerful claws, elegant majestic expression. Purple-gold, night-blue and silver-white palette, clean Japanese mobile game sprite line art and painterly shading, rim light, rich detail. Centered, full dragon with head, both wings, claws and tail tip completely visible, safe transparent margins. Transparent background (RGBA alpha), no backdrop, no glow haze, no rectangular plate, no ground, no magic circle, no shadow, no text, no watermark.
```

**English negative:** `human girl, anime girl, dragon girl, chibi, flat vector, simple geometric wings, flat purple blob wings, light-streak wings, single-color wings, low-poly, flat shading, cropped wings, cropped tail, incomplete body, extra wings, extra legs, multiple heads, text, watermark, white background, blue background, full-frame glow haze`

**验收要点**：第一眼是“真的龙”，不是色块拼的；双翼有翼骨+翼膜+羽片/晶鳞；深色浅色底都不出现方底；152–180px 小尺寸下也能看清翼展轮廓。

---

## P0-2 三/四/五阶透明立绘（重点重画翅膀）

- **替换文件**：
  - `art/lumi_stage3.webp` — 三阶「月华翼龙」
  - `art/lumi_stage4.webp` — 四阶「星穹龙姬」
  - `art/lumi_stage5.webp` — 五阶「永夜星神」
- **尺寸 / 格式**：700×700，透明 RGBA WebP；建议生成 1024×1024 或 1536×1536 再缩。
- **用途**：养成总览展示、五阶轨道缩略图、hud 头像、进化页/终极觉醒卡；头像会脸部裁切，所以**脸和眼睛必须清晰、居中、占画面约 28–35%**。
- **共同规则**：
  - 保持露弥身份：银白蓬松长卷发、发梢淡紫、紫色星眸、淡紫卷曲龙角 + 玫瑰/金色花饰、精灵耳、白紫多层荷叶边幻想礼服、金色星芒胸针与紫色缎带、龙翼、龙尾。
  - 半身/腰以上立绘，双翼在背后**完整展开**；翼展占画面约 78–88%，翼尖、龙角、头饰不裁切；四边留 6–8% 透明安全边。
  - **双翼必须是真正有结构的龙翼/羽翼**：分节翼骨、半透明翼膜、层叠羽片/晶鳞、翼缘细节、翼膜内星云/星轨纹理；不要光带、折线、月牙贴片、简单几何形状。
  - 背景只允许**紧贴主体的局部光效**（月轮/星环/星屑/贴翼辉光）；不允许整幅渐变、圆形光晕底、矩形光雾底。
  - 3–5 阶是渐进的“更华丽、更成熟”，但不要换脸、不要改成御姐或幼态 Q 版；保持 `portrait.webp` 的角色气质与五官。
- **参考图**：`art/portrait.webp` + `art/lumi_stage2.webp`。**强烈建议局部重绘**：只重画双翼、光环/月轮、发梢与礼服细节。

### P0-2a 三阶「月华翼龙」

```text
参考图：art/portrait.webp（角色身份）与 art/lumi_stage2.webp（画风）。保留参考图的脸型、五官、银白色蓬松长卷发、紫色星眸、淡紫卷曲龙角、玫瑰金饰、精灵耳与白紫礼服主体；只升级为三阶「月华翼龙」形态，重点重画双翼与月华装饰。
日系高品质二次元幻想手游SSR级角色半身立绘，露弥三阶「月华翼龙」。银白长卷发发梢晕染冷蓝紫月华渐变；紫色星眸清亮有神；淡紫龙角缠绕银色新月金丝与细月晶；白紫多层荷叶边幻想礼服升级为月华轻纱、银线刺绣、月晶坠饰与轻纱飘带。
背后一对完整、华丽、有真实结构的月华水晶龙翼：银蓝翼骨分节清晰，半透明翼膜像月光薄纱，带冰晶裂纹与月轨暗纹，翼缘层叠月牙形晶羽与水晶羽片，翼膜内隐约星屑；双翼自然展开，翼展占画面约 80–88%，翼尖完整不裁切；不要光带、折线、平涂色块或简单几何翅膀。
身后只保留一轮细弯月、少量水晶星屑与紧贴翅膀边缘的冷蓝局部辉光；不要整幅蓝色光雾、不要圆形光晕底、不要方形底板。整体清冷、轻盈、温柔。透明背景（RGBA alpha通道），700×700 构图，人物主体占 82–88%，四边至少 6% 透明安全边，不裁切龙角、翼尖与裙摆。无文字，无水印。
```

**负面词**：通用负面词 + `平涂翅膀，光带翅膀，月牙贴片，简单几何翅膀，粗线条圆环，整幅蓝色光雾，浅蓝方底，白色背景，脸被改，发型被改，金色头发，黑色头发，猫耳，翅膀被裁切，Q版，3D`

### P0-2b 四阶「星穹龙姬」

```text
参考图：art/portrait.webp（角色身份）与 art/lumi_stage2.webp（画风）。保留参考图的脸型、五官、银白色蓬松长卷发、紫色星眸、精灵耳与露弥的角色身份；升级为四阶「星穹龙姬」形态，重点重画双翼、星穹战甲与金色星环。
日系高品质二次元幻想手游SSR级角色半身立绘，露弥四阶「星穹龙姬」。紫晶龙角内部星云流转、外缠鎏金细丝；紫色星眸里有星芒高光；白紫鎏金星穹轻战甲与多层星纱裙摆，胸口金色星芒胸针与紫色缎带；发梢淡紫渐变更华丽。
背后一对真正有结构的星穹龙翼：深紫翼骨鎏金分节，翼膜为深紫星云与金紫星轨，层叠紫金羽片与晶鳞，翼缘金色星芒与星晶，翼展占画面约 80–88%，翼尖完整。背后悬浮一枚精致金色星盘星环：细密刻度、星芒节点、雕花与宝石，不是粗线条圆环；星环紧贴主体，不形成大面积圆底/方雾底。少量星尘环绕，紫金神性、温柔高贵。透明背景（RGBA alpha通道），700×700 构图，人物主体占 82–88%，四边至少 6% 透明安全边，不裁切龙角、翼尖与裙摆。无文字，无水印。
```

**负面词**：通用负面词 + `简单圆环，粗线条星环，光带翅膀，平涂紫色翅膀，简单几何翅膀，整幅金色光雾，方形亮底，白底，脸被改，发型被改，金色头发，黑色头发，Q版，3D，翅膀被裁切`

### P0-2c 五阶「永夜星神」

```text
参考图：art/portrait.webp（角色身份）与 art/lumi_stage2.webp（画风）。保留参考图的脸型、五官、银白色蓬松长卷发、紫色星眸、精灵耳与露弥的角色身份；升级为五阶「永夜星神」终极形态，重点重画双翼、神圣光环与星河神装。
日系高品质二次元幻想手游SSR级角色半身立绘，露弥五阶「永夜星神」。星辰深紫瞳孔，紫晶龙角配鎏金星冠与细链；银白长卷发发梢晕染深紫星河；多层白紫金神装礼服，星河纱摆、金线刺绣、星晶坠饰与飘带。
背后一对巨大而华丽的银河龙翼：翼骨暗紫鎏金分节，翼膜如银河星云与星座星轨，层叠紫金羽片与星晶鳞片，翼缘金紫星辉与星尘；双翼完全展开，翼展占画面约 82–90%，翼尖完整。头后多层鎏金神圣光环：细密雕花、星芒、宝石与月牙装饰，不是粗线条圆环；光环紧贴主体，不形成整幅光雾底。深蓝紫、银白与香槟金配色，神圣、温柔、浩瀚，紫眸有高光。透明背景（RGBA alpha通道），700×700 构图，主体占 82–88%，四边至少 6% 透明安全边，不裁切龙角、光环、翼尖与裙摆。无文字，无水印。
```

**负面词**：通用负面词 + `光带翅膀，彩虹弧线翅膀，平涂翅膀，简单几何翅膀，粗线条圆环，整幅紫色光雾，亮方底，圆形光晕底，白底，蓝底，脸被改，发型被改，金色头发，黑色头发，Q版，3D，翅膀被裁切，光环被裁切`

### P0-2 通用 English Prompt（Midjourney / SD / Flux）

把 `{STAGE}` 替换为下方对应描述；用 `--cref <portrait 图片链接> --cw 70 --ar 1:1 --style raw`（MJ）或 IP-Adapter/Inpaint（SD/Flux）。**保留参考图的脸、发型、龙角与服装身份；只重画双翼、光环与服装细节。**

- `{STAGE}` 三阶：`Stage 3 "Moonwing Dragon", cool blue-lavender moonlit palette; silver-blue crystal dragon wings with articulated wing bones, translucent moon-veil membranes, ice-crystal cracks, layered crescent crystal feathers, moon-orbit engravings and stardust; silver-white hair tips fading to cool violet-blue; moon-crystal horns with silver-gold filigree; layered moonlit white-violet gown with silver embroidery and moon-crystal pendants; one thin crescent moon and local cold-blue glow tight behind the wings.`
- `{STAGE}` 四阶：`Stage 4 "Astral Princess", violet-gold palette; deep-violet crystal horns with gold filigree and inner nebula; white-violet-gold lightweight star armor and layered star-silk gown; huge structured astral dragon wings with gold-jointed dark-violet bones, deep-violet nebula membranes, gold-violet star trails, layered purple-gold crystal feathers, gold starlight edges; an intricate floating golden astrolabe ring with fine engravings, star nodes and gems, tight behind the body; fine stardust.`
- `{STAGE}` 五阶：`Stage 5 "Eternal Night Star God", deep night-blue, violet, silver-white and champagne-gold palette; cosmic violet eyes; dark crystal horns with a gold star crown; layered divine white-violet-gold gown with galaxy train; enormous galaxy dragon wings with dark-violet gold-jointed bones, nebula and constellation membranes, layered purple-gold crystal feathers, gold-violet luminous edges; layered sacred golden halos with intricate filigree, star rays, gems and crescent motifs, tight behind the head; sacred, gentle, vast.`

```text
High-end Japanese fantasy gacha game SSR character half-body illustration of Lumi, {STAGE}. Uploaded portrait is the identity reference: keep the same face, silver-white long wavy hair, purple starry eyes, pale-violet curled dragon horns with rose-gold ornaments, pointed elf ears, white-violet frilled fantasy gown, gold star brooch and purple ribbons. Only upgrade the wings, halo, hair tips and costume details. The dragon wings must be anatomically detailed and gorgeous: articulated wing bones, translucent membranes, layered crystal/feather scales, constellation and star-orbit patterns, luminous edges, fully spread and uncropped, covering about 80-88% of the frame. Keep only a tight local halo/glow around the wings and head; no full-frame glow plate, no rectangular or circular backdrop. Transparent background (RGBA alpha), 700x700 square, subject 82-88%, at least 6% transparent safe margin, no text, no watermark.
```

**English negative:** `flat vector, simple geometric shapes, light-streak wings, rainbow arc wings, plain ring, crescent clipart, full-frame haze, rectangular glow plate, white background, blue background, checkerboard, changed face, changed hairstyle, gold hair, black hair, chibi, 3D render, extra wings, extra limbs, cropped horns, cropped wing tips, text, watermark`

> 若你用 Midjourney，核心关键词：`detailed celestial dragon wings, articulated wing bones, translucent nebula membrane, layered crystal feathers, constellation patterns, gold filigree, transparent background`，并加 `--cref <portrait> --cw 70 --ar 1:1 --style raw`。MJ 不生透明图，生成后务必抠图并检查光雾底。

---

## P0-3 动态展示的月华/星穹/银河翼（氛围层）

> 这是给**养成画面与战场里角色背后**用的叠层图，用来替换现在 `js/rig.js` 里用几条弧线/色带画出来的“光带翅膀”。  
> 它不需要画人物，也不建议画成解剖学上的第二对翅膀（否则会和图集角色自带的小龙翼重复）；推荐画成**星云/极光/光幕形态的巨大翼展氛围**，从角色背后升起。
>
> 如果你更想要“真翅膀叠加层”，也把 `lumi_aura_stage*` 画成真正的翼形也可以；发我后我会根据与图集小翼的遮挡关系决定放在背景还是隐藏图集小翼区域。

- **目标文件**：`art/lumi_aura_stage3.webp`、`art/lumi_aura_stage4.webp`、`art/lumi_aura_stage5.webp`
- **尺寸 / 格式**：建议 1024×768 横版，最终 900×700 透明 RGBA WebP；四周完全透明。
- **构图**：中心下方留出约 45% 宽 × 70% 高的空位放角色；光翼/星云向左右上方展开；不要人物、不要头、不要文字、不要地面、不要方框。
- **优先级**：先做 `stage5`（永夜星神）即可；3/4 阶可后补。

### 中文生图指令（三阶：月华版本）

```text
日系幻想手游背景特效叠层，横版透明PNG：一轮冷蓝紫月华从画面中央下方升起，向左右两侧舒展成巨大的光之翼展轮廓，如同月光薄纱与冰晶极光交织的云翼；内部有细密星轨、月牙晶片、细碎星屑、银蓝与淡紫柔光，边缘自然消散；中心下方留空可放置角色，不要画人物、不要画头、不要画明确羽毛或完整龙翼、不要画地面、不要画圆环边框、不要文字；细节丰富、通透、有层次，不是几条简单弧线/光带/几何色块；四周完全透明，无方底、无白色或蓝色光雾底。1024×768。
```

### 中文生图指令（四阶：星穹版本）

```text
日系幻想手游背景特效叠层，横版透明PNG：深紫与香槟金的星穹光幕从画面中央下方升起，向左右舒展成巨大的星云翼展，内部有旋转星轨、金色星芒节点、紫金星云薄纱、细碎星尘与宝石般的光点；中心下方留空放角色，不要人物、不要头、不要明确羽毛或完整龙翼、不要地面、不要粗线条圆环边框、不要文字；细节华丽通透，不是简单弧线/光带/几何图形；四周完全透明，无方底、无整幅金色光雾底。1024×768。
```

### 中文生图指令（五阶：银河版本，优先）

```text
日系幻想手游背景特效叠层，横版透明PNG：永夜银河从画面中央下方升起，向左右两侧铺展成巨大的星河光翼/极光翼展：深紫、靛蓝与星云紫的银河薄纱，内部有细密星座连线、星轨、金色星尘、青蓝与金紫辉光、细碎星晶；翼展边缘如星云般自然消散，中心下方留出角色空位；不要人物、不要头、不要明确羽毛或完整龙翼、不要地面、不要圆环/方框、不要文字；细节浩瀚通透，层次丰富，不是几条简单光带/彩虹弧线/几何色块；四周完全透明，无方形底、无整幅光雾底、无黑色背景。1024×768。
```

**通用负面词**：`简单弧线，彩虹光带，几条线，几何色块，扁平矢量，人物，女孩，头部，明确解剖翅膀，羽毛，地面，法阵，圆环边框，方框，整幅渐变背景，白色背景，黑色背景，蓝色背景，文字，水印，低清晰度，模糊`

---

## P0-4 镜渊星影 Boss

- **替换文件**：`art/boss_mirror.webp`（当前缺失；战斗里是程序化镜阵 + 通用小怪精灵）
- **尺寸 / 格式**：480×480 透明 RGBA WebP；建议生成 1024×1024 再缩。游戏内会缩到约 152px 显示，**剪影要清晰、细节不要碎到看不清**。
- **角色设定**：以露弥为“镜影原型”的宿敌，但**不能和露弥完全同脸**；更冷、更妖异、有镜面破碎感。
- **构图**：全身或七分身，正面略偏左面向玩家；背后 3 枚悬浮破碎星镜 + 一对暗紫星翼（真结构翅膀，不是简单几何片）；手持星渊光剑；暗夜蓝 + 镜面银 + 暗紫金；透明背景，无地面/法阵/文字。

### 中文生图指令

```text
日系高品质二次元幻想RPG Boss全身立绘「镜渊星影」，露弥的镜影宿敌，气质冷艳妖异，不要与露弥完全同脸。银灰泛紫的长卷发在暗星风中飞舞，金紫色异色星芒瞳，深紫水晶双角，暗夜蓝与镜面银交织的华丽幻想长袍，衣摆与袖口有碎镜片和银色星纹；背后一对有真实结构的暗紫星翼：翼骨深紫、翼膜如碎镜与星云、翼缘银紫晶片，翼展完整；背后悬浮三枚破碎星镜（镜面有星渊倒影与裂纹，金边雕花）；手持一柄凝结星渊之力的细长光剑，剑身如镜面折射紫金星光。周围少量暗紫星雾与镜面反光碎片，主体边缘紧贴局部辉光，不要大面积背景。俯视45度/正面全身，完整展示双翼、镜片、光剑与裙摆；剪影清晰，152px小尺寸下仍可辨认。日系手游Boss立绘，精致赛璐璐厚涂，金属与镜面质感，紫金暗夜配色。透明背景（RGBA alpha通道），480×480，主体占82–88%，四周透明安全边；无地面、无法阵、无文字、无水印。
```

**负面词**：通用负面词 + `完全照搬露弥脸，普通小怪，简单几何翅膀，平涂翅膀，圆环法阵，地面阴影，巨大背景，文字，Q版，低细节剪影`

**English Prompt (short)**: `Japanese fantasy RPG boss full-body illustration "Mirror Abyss Star Shadow", Lumi's mirror nemesis, cold and eerie, not identical face to Lumi; silver-grey violet long hair, gold-violet heterochromatic star eyes, dark crystal horns, night-blue and mirror-silver ornate robe, a pair of real structured dark-violet star wings with shattered-mirror membranes and crystal edges, three floating broken star mirrors with gold filigree, a slender abyss light sword; dark violet starlight mist tight around the body, clear silhouette, full wings and sword complete, transparent background (RGBA), 480x480, no ground, no magic circle, no text, no watermark.`

---

## P0-5 龙魂觉醒法阵

- **替换文件**：`art/magic_circle.webp`（当前缺失；由 Canvas 实时画同心圆、多角星与刻度）
- **尺寸 / 格式**：512×512 透明 RGBA WebP；建议生成 1024×1024 再缩。
- **用途**：进化/觉醒/领域特效叠层；**正圆完全对称、正俯视**，便于程序旋转；中心要留出较干净的发光区域，不要塞满文字。
- **构图**：整圆完整不裁切，四个角透明；可带紧贴外环的局部柔光，但不能铺满方形背景。

### 中文生图指令

```text
日系幻想RPG 2D魔法阵特效贴图，正俯视、完全对称的正圆星界龙魂法阵，整圆完整置于画面中央，四周透明。外环：鎏金星轨刻度、十二星宫符文章节、细密龙鳞与龙翼纹样；中环：交错的八芒星几何、星轨连线、月相与宝石节点；内环：龙瞳/星核徽记、柔和紫金与青蓝辉光；线条纤细锐利、层次繁复、金属雕花与宝石质感，发光通透但不糊成一团。正圆对称、可旋转，中心区域相对干净，不要文字，不要人物，不要黑色底，不要方形底板，不要简单同心圆加五角星，不要粗线条，不要扁平矢量。透明背景（RGBA alpha通道），1024×1024 生成后缩为512×512，圆环边缘完整不裁切。
```

**负面词**：通用负面词 + `简单同心圆，五角星，粗线条，扁平矢量，模糊光团，黑色背景，方形底，文字符文乱码，人物，裁切圆环`

**English Prompt (short)**: `Japanese fantasy RPG magic circle effect texture, top-down perfectly symmetrical circular astrolabe dragon-soul array, gold filigree outer ring with zodiac runes and dragon scale motifs, intertwined eight-point star geometry, moon phases and gem nodes, dragon-eye starcore in the center, fine sharp luminous linework, violet-gold-cyan glow, intricate metal engraving, clean center, full circle uncropped, transparent background (RGBA), 512x512, no text, no characters, no dark square background, no simple rings and pentagram, no flat vector.`

---

## P1 道具图标与天赋徽章

> 当前这 6 张全部缺失，界面在用的是 `js/assets150.js` 里手写的简单 SVG（圆、多边形、月牙、十字）。  
> 目标：**256×256 透明 RGBA WebP**，商业手游道具/徽章图标质感；主体占画面 84–90%，圆外/周围透明；不要白底、方底、简单几何拼贴、文字。  
> 交付时请按文件名分别生成；可以先只做 P1-1~3 材料，再做天赋。

### P1-1 `art/mat_starlight.webp` 星辉结晶

```text
日系二次元幻想手游精品道具图标「星辉结晶」：一簇通透的紫金色多面星辉水晶，主晶柱与数枚小晶簇错落生长，切面清晰，内部封存细密星尘、星芒与微型星轨；晶体根部和底部缠绕极细的鎏金幻想雕花托环与细链；紫、金、淡粉渐变，体积感强，宝石级通透质感，边缘带细碎星辉；商业手游UI图标，轮廓清晰、缩略图可辨，居中构图，主体占画面约88%。透明背景（RGBA alpha通道），256×256，无文字、无水印、无方框底板、无简单扁平多边形。
```

### P1-2 `art/mat_moonscale.webp` 月华龙鳞

```text
日系二次元幻想手游精品道具图标「月华龙鳞」：一枚优雅弯曲的龙鳞，蓝银与淡紫珍珠母贝光泽，鳞面浮现新月、星轨与极细龙纹暗刻；边缘流转冰蓝月辉与香槟金细边，根部和尖端有鎏金小链/月晶点缀；半透明宝石质感，体积与弧度优雅，柔和月华从鳞面散出；商业手游UI图标，轮廓清晰，居中构图，主体占画面约86%。透明背景（RGBA alpha通道），256×256，无文字、无水印、无方框底板、无简单扁平月牙。
```

### P1-3 `art/mat_soulcore.webp` 龙魂核心

```text
日系二次元幻想手游精品道具图标「龙魂核心」：一颗深紫与星蓝交织的龙魂宝珠，珠内封存旋转的银河星云、龙瞳状星核与细密龙影/星轨；外圈由鎏金雕花环、四枚星芒锁扣与月牙晶片包裹，金紫与青蓝辉光在宝珠内流转；玻璃/宝石通透质感，内部层次深邃，体积感强；商业手游UI图标，轮廓清晰、缩略图可辨，居中构图，主体占画面约88%。透明背景（RGBA alpha通道），256×256，无文字、无水印、无方框底板、无简单圆环加星形。
```

### P1-4 `art/talent_sword.webp` 剑术系徽章

```text
日系二次元幻想手游天赋徽章图标「剑术系」：一枚精致的圆形金属徽章，深蓝紫渐变珐琅底，外圈鎏金雕花与细密星轨刻度；中心为一柄斜向的银蓝细剑，剑身缠绕星芒与残影，剑格/剑柄有金饰与蓝宝石；剑侧交织细小的龙翼纹与星轨；徽章表面有金属高光、珐琅反光与宝石切面，细节丰富，非扁平矢量。主体占画面约90%，圆外透明；透明背景（RGBA alpha通道），256×256，无文字、无水印、无简单圆加线条。
```

### P1-5 `art/talent_dragon.webp` 龙魂系徽章

```text
日系二次元幻想手游天赋徽章图标「龙魂系」：一枚精致的圆形金属徽章，暗紫渐变珐琅底，外圈鎏金雕花与星轨刻度；中心为盘绕的紫金龙魂/龙瞳纹章，龙角弯月、龙身由星云与鳞片构成，周围有星芒与紫色火焰状魂光；金属浮雕、宝石切面、星尘微粒，细节丰富，非扁平矢量。主体占画面约90%，圆外透明；透明背景（RGBA alpha通道），256×256，无文字、无水印、无简单圆加龙剪影。
```

### P1-6 `art/talent_guard.webp` 守护系徽章

```text
日系二次元幻想手游天赋徽章图标「守护系」：一枚精致的圆形金属徽章，暗青绿渐变珐琅底，外圈鎏金雕花与细密星纹；中心为一枚青金守护龙盾/龙鳞翼盾，盾面有龙鳞浮雕、月牙与星辰宝石，盾后展开细小的青金龙翼与星辉，边缘镶嵌金饰与青蓝宝石；金属高光、珐琅反光、宝石切面，细节丰富，非扁平矢量。主体占画面约90%，圆外透明；透明背景（RGBA alpha通道），256×256，无文字、无水印、无简单圆加盾牌。
```

**P1 通用负面词**：通用负面词 + `简单圆环，几何图形拼贴，扁平图标，单色线稿，霓虹粗线，白色背景，黑色方底，文字，数字，方框`

**English keywords（如需）**：`high-end Japanese fantasy mobile game item icon / talent emblem, intricate gold filigree, faceted gemstone, enamel, luminous starlight, rich painted detail, clear silhouette, centered, transparent background (RGBA), 256x256, no text, no flat vector, no simple geometric shapes`.

### P1-7 进化页背景

- **替换文件**：`art/bg_evolve.webp`（当前缺失；进化/终极觉醒页复用了 `bg_hero.webp`）
- **尺寸 / 格式**：1280×720，不透明 WebP/JPG；与 `art/bg_hero.webp` 同画风但更宏大。
- **用途**：进化页、终极觉醒卡、五阶展示背景；中间需留出放卡片/立绘的空间，暗部要够暗，UI 文字可读。

```text
日系幻想RPG场景背景，1280×720：星夜中的观星露台/星穹神殿遗址，深蓝紫银河横贯夜空，双月与星环高悬；前景是白石露台、鎏金天文仪器/星盘栏杆与垂落薄纱，远处有云海、群山与星光瀑布；香槟金灯光与紫色星尘在空气中漂浮，氛围神圣、宁静、浩瀚；构图留出中央/上方较暗的空间给UI和立绘；高精度日系背景美术，层次深远，细节丰富，光影通透；无人物、无角色、无文字、无水印、无UI元素。
```

---

## P2-1 HUD 技能图标（可选）

当前 `index.html` 里 7 个技能按钮是 inline SVG 简笔图形（#fly 是一个小翅膀、#breath 是色块、#avatar 是五角星、#combo 是重叠圆、#guard 是盾+四角星、#frost 是雪花、#pierce 是折线）。如果你也觉得太简陋，可以换成 7 枚统一风格的精致徽章图标。

- **目标文件**（临时命名；交付后我改 `index.html` 接入）：
  - `art/icon_fly.webp` 飞行
  - `art/icon_breath.webp` 龙息
  - `art/icon_avatar.webp` 星龙化身
  - `art/icon_combo.webp` 伙伴合击
  - `art/icon_guard.webp` 星辉护盾
  - `art/icon_frost.webp` 寒霜新星
  - `art/icon_pierce.webp` 龙影突袭
- **规格**：160×160 透明 RGBA WebP，圆形徽章占画面约 90%，圆外透明；与现有 UI 的紫金/星夜主题一致；无文字；不要简单线框/扁平单色。
- **统一画风**：深蓝紫珐琅圆盘 + 鎏金雕花边 + 宝石切面 + 发光主体，缩到 44–56px 仍清晰。

可复用的统一提示词模板（把 `{主体}` 换成下方对应描述）：

```text
日系幻想手游UI技能图标，圆形徽章，深蓝紫珐琅圆盘，外圈精致鎏金雕花与细密星轨刻度，{主体}，宝石切面与金属高光，紫金星光，层次丰富，缩到48px仍清晰可辨，主体占画面约90%，圆外完全透明；无文字、无水印、无方框、无简单线框或单色扁平图标、无白底。透明背景（RGBA alpha通道），160×160。
```

| 文件 | `{主体}` 描述 |
| --- | --- |
| `icon_fly.webp` | 一只展翼的银白/冰蓝龙翼，羽片/翼膜带月光与星尘，翼尖向上扬，下方有细小风轨与星屑 |
| `icon_breath.webp` | 一道从龙首/星核喷出的紫金与青蓝星息，呈旋转星云吐息与星火粒子，带龙鳞光纹 |
| `icon_avatar.webp` | 一颗金色八芒星核中盘踞的紫色星龙剪影/龙瞳，外有金紫星环与羽翼光纹 |
| `icon_combo.webp` | 橙色狐火与青蓝羽翼交织成一颗双色星核，周围有狐尾/羽片与合击星环 |
| `icon_guard.webp` | 一面青金守护龙盾，盾面有龙鳞浮雕、星辰宝石与月牙，盾后展开细小光翼 |
| `icon_frost.webp` | 一枚冰蓝六芒霜晶/雪花核心，内嵌星辰与冰晶羽片，冷蓝辉光与细碎冰尘 |
| `icon_pierce.webp` | 一道紫金与橙红的龙影突刺，枪尖/剑锋带星焰与残影，周围有速度线与碎星 |

**接入说明**：这些图标目前是 inline SVG + CSS 圆底；替换后我会同时调整按钮背景/尺寸，确保与现有 HUD 一致。

---

## P2-2 装备图标（可选）

当前装备栏空槽/装备模型由 `js/gear.js` 的 `gearModelSvg()` 和 `emptySlotSvg()` 线框 SVG 绘制；如果你觉得“简单图型”也包括装备栏，可以生成 8 枚槽位图标：

- 目标（临时命名，交付后我改 `gear.js` 接入）：`art/eq_weapon.webp`、`eq_head.webp`、`eq_body.webp`、`eq_boots.webp`、`eq_necklace.webp`、`eq_ring.webp`、`eq_wings.webp`、`eq_soul.webp`
- 规格：160×160 透明 RGBA WebP；统一紫金/银蓝金属质感；无文字；圆角/无底；缩到 28–48px 仍清晰。
- 提示词模板：

```text
日系幻想手游装备图标，{主体}，银白与紫金金属、宝石切面、星纹雕花、柔和紫金高光，精致道具插画，清晰轮廓，体积感强，居中，主体占画面约85%，透明背景（RGBA alpha通道），160×160，无文字、无水印、无方框、无简单线稿、无扁平矢量。
```

| 文件 | `{主体}` |
| --- | --- |
| `eq_weapon.webp` | 一柄银白与紫金的长剑，剑身嵌星晶与星轨纹，剑格有龙翼/月牙装饰 |
| `eq_head.webp` | 一顶银紫龙角冠/额饰，嵌紫宝石与金月牙 |
| `eq_body.webp` | 一件白紫金幻想礼服轻甲，胸前星芒与荷叶边 |
| `eq_boots.webp` | 一双银白紫金长靴，带小翼/星纹与宝石扣 |
| `eq_necklace.webp` | 一条星月吊坠项链，紫晶与金链 |
| `eq_ring.webp` | 一枚龙翼/星环造型戒指，嵌紫金宝石 |
| `eq_wings.webp` | 一对精致的星辉龙翼饰品/翼骨徽记，银紫与金边 |
| `eq_soul.webp` | 一颗龙魂星核/星盘，紫金与青蓝星云 |

---

## 5. 交付清单（发我前对照）

| 文件 | 尺寸 | 透明 | 优先级 |
| --- | --- | --- | --- |
| `art/lumi_dragon.webp` | 560×440 | 是 | P0 最高 |
| `art/lumi_stage3.webp` | 700×700 | 是 | P0 |
| `art/lumi_stage4.webp` | 700×700 | 是 | P0 |
| `art/lumi_stage5.webp` | 700×700 | 是 | P0 |
| `art/lumi_aura_stage5.webp`（建议先做） | 900×700 | 是 | P0 |
| `art/lumi_aura_stage3.webp`、`stage4` | 900×700 | 是 | P0（可后补） |
| `art/boss_mirror.webp` | 480×480 | 是 | P0 |
| `art/magic_circle.webp` | 512×512 | 是 | P0 |
| `art/mat_starlight.webp`、`mat_moonscale.webp`、`mat_soulcore.webp` | 256×256 | 是 | P1 |
| `art/talent_sword.webp`、`talent_dragon.webp`、`talent_guard.webp` | 256×256 | 是 | P1 |
| `art/bg_evolve.webp` | 1280×720 | 否 | P1 |
| `art/icon_fly.webp` 等 7 枚 | 160×160 | 是 | P2 |
| `art/eq_*.webp` 8 枚 | 160×160 | 是 | P2 |

**交付方式（任选）**：
1. 把文件按上面文件名放到 `D:\astral-dragon\art\`，然后告诉我“图放好了”；
2. 或直接发我原图，我负责裁切/去底/缩放/命名。

**我收到后会做**：透明与边缘检查 → 裁切/缩放 → 接入 `js/assets150.js`（缺失项 `available: true`）→ 运行 `python scripts/cache.py` → `node --test tests/*.test.js` → 浏览器四视口实测 → 提交并推送 `main`，再核验 GitHub Pages。  
三/四/五阶新立绘会同时替换头像、五阶轨道缩略图、养成展示（动态画布仍使用动作图集 + 新的 `lumi_aura_stage*` 氛围层）。装备/HUD 图标需要额外改 `index.html` / `gear.js`，我会一起处理。

---

## 6. 最终自检清单（生成后逐项打勾）

- [ ] 深色底预览：没有亮方底、亮圆底、矩形光雾、白色残边。
- [ ] 浅色底预览：没有白边、没有棋盘格、没有半透明方框。
- [ ] 四角 alpha = 0；主体外大片区域透明；只有紧贴翅膀/光环的局部辉光。
- [ ] 翅膀有“翼骨 + 翼膜 + 羽片/晶鳞 + 边缘细节”，不是光带/折线/色块/月牙贴片。
- [ ] 龙角、翼尖、尾尖、裙摆完整不裁切。
- [ ] 露弥脸、银白长卷发、紫眸、龙角、玫瑰金饰、白紫礼服身份保持（3–5 阶）。
- [ ] 星龙化身是“真龙”，不是少女/龙娘/色块拼贴。
- [ ] 镜渊星影和露弥不是同一张脸，剪影在 152px 下可辨认。
- [ ] 法阵是真正的星盘/符文/龙纹，不是同心圆 + 五角星。
- [ ] 道具/徽章/技能图标是精细插画，不是圆 + 线条/多边形。
- [ ] 无文字、无水印、无签名、无多余肢体/翅膀、无多手多脚。
- [ ] 文件格式为 PNG/WebP 带 alpha；尺寸与文件名符合清单。
