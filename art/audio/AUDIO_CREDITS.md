# 《铃谷纪行》1.5.3「剑影交响」战斗音效素材来源与授权说明

`art/audio/` 目录下全部 **67 个**压缩 MP3 战斗音效均基于 **CC0 1.0 Universal（公有领域，可免费商用、可二次混音、无版权争议）** 的真实录制拟音与开放游戏音效包筛选、裁切、多轨叠层母带处理并转码制作而成，绝不包含任何商业游戏提取素材，亦不使用简单正弦波/三角波/电子蜂鸣充当主要攻击音效。

---

## 一、原始素材包来源与授权（全部 CC0）

| 素材包名称 | 作者 | 授权协议 | 来源页面 | 本项目主要取材 |
| --- | --- | --- | --- | --- |
| **20 Sword Sound Effects (Attacks and Clashes)** | StarNinjas | **CC0** | `https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes` | 真实钢刃挥切（`sword.1~10.ogg`）、真实刀剑碰撞与金属格挡（`sword_clash.1~10.ogg`） |
| **Swishes Sound Pack** | artisticdude | **CC0** | `https://opengameart.org/content/swishes-sound-pack` | 真实录制空气挥动破风（`swish-1~13.wav`） |
| **RPG Sound Pack** | artisticdude | **CC0** | `https://opengameart.org/content/rpg-sound-pack` | 拔剑/收剑金属摩擦（`sword-unsheathe1~5.wav`）、铠甲锁子甲（`armor-light/chainmail/metal-ringing`）、软体史莱姆（`slime1~10.wav`）、布料破风（`cloth/cloth-heavy`）、玻璃器皿（`bottle.wav`） |
| **80 CC0 RPG SFX** | rubberduck | **CC0** | `https://opengameart.org/content/80-cc0-rpg-sfx` | 锋刃气流（`blade_01~03.ogg`）、金属锁链（`metal/chain/lock`）、火焰法术爆发（`spell_fire_01~07.ogg`）、石块碎裂冲击（`stones/item_stone`）、晶石风铃（`item_gem_01~04.ogg`）、木材实体击打（`wood_01~05.ogg`）、软体命中（`creature_slime_01~04.ogg`）、空间法术（`spell_01~02.ogg`） |
| **Ice spells** | bart | **CC0** | `https://opengameart.org/content/ice-spells` | 真实冰晶冻结与碎裂（`ice.wav`、`coldsnap.wav`） |

---

## 二、母带加工与压缩流程

1. **解码与采样率统一**：使用 Python `soundfile` + `numpy` 将全部 CC0 源素材统一至 `44.1 kHz / 16-bit Mono`（左右声像定位由游戏运行时 WebAudio `StereoPannerNode` 根据敌人相对位置实时渲染）。
2. **瞬态裁剪**：去除源录音前端冗余静音（保留 `< 2 ms` 起音与 `1.5 ms` 防爆音淡入），确保剑锋接触敌人、伤害结算与音效起音严格同步。
3. **频段分层叠层**：按类别将真实录制的空气破风层、钢刃切割层、材质碰撞层（肉体/铠甲/龙鳞/软体/冰晶/石块）、短促低频物理冲击体（仅用于重击/暴击/下砸/破韧/处决）与轻量早期反射环境尾音（14/29/47 ms）进行母带合成与软限幅归一化（`-1.0 dBFS`）。
4. **移动端通用压缩编码**：使用 Windows Media Foundation 编码器批量转码为 `128 kbps MP3`（`.mp3`），兼容 iOS Safari、Android Chrome 及全部桌面现代浏览器。

---

## 三、目录资产清单（19 大战斗分类 + 2 项武器共鸣补充，共 67 项）

| 分类 | 文件命名 | 数量 | 主要用途 |
| --- | --- | --- | --- |
| 轻剑破风 | `whoosh_light_1~5.mp3` | 5 | 第一刀月影拔斩、轻型起手挥空/破风 |
| 中距离挥斩 | `slash_mid_1~4.mp3` | 4 | 第二刀逆月上挑、常规中段挥斩 |
| 重剑破风 | `whoosh_heavy_1~4.mp3` | 4 | 第五刀龙翼坠斩起势、月华龙刃重挥与蓄力斩 |
| 高速突刺 | `thrust_1~3.mp3` | 3 | 第三刀流星贯穿、龙影突袭高速突刺 |
| 旋转斩击 | `spin_1~3.mp3` | 3 | 第四刀星轮双旋（正反双段旋转挥斩） |
| 普通命中 | `hit_normal_1~5.mp3` | 5 | 常规肉体/中轻型敌人剑刃命中 |
| 暴击命中 | `hit_crit_1~4.mp3` | 4 | 暴击、瞬身反击与高权重大剑命中 |
| 铠甲碰撞 | `hit_armor_1~4.mp3` | 4 | 晶甲守卫、护甲格挡与硬甲受击 |
| 龙鳞撞击 | `hit_scale_1~4.mp3` | 4 | 噬音星龙、镜渊星影等巨龙/星界鳞甲受击 |
| 软体怪物命中 | `hit_slime_1~3.mp3` | 3 | 梦魇史莱姆等软体怪物弹性受击 |
| 冰晶碎裂 | `fx_ice_1~3.mp3` | 3 | 星霜短剑碎冰爆发、寒霜新星与晶核受击 |
| 龙焰爆发 | `fx_flame_1~3.mp3` | 3 | 月华龙刃龙焰爆发、蓄力释放、龙息与星火合击 |
| 完美闪避 | `fx_dodge_1~2.mp3` | 2 | 完美闪避瞬时抽离与星辉残影 |
| 金属格挡 | `fx_parry_1~3.mp3` | 3 | 星辉护盾完美弹反、金属清脆交锋 |
| 破韧碎裂 | `fx_rupture_1~3.mp3` | 3 | 精英/Boss 破韧碎甲与护盾击破 |
| 空中追击 | `fx_air_1~3.mp3` | 3 | 二段上挑后的空中连斩追击与腾空突进 |
| 下砸冲击 | `fx_slam_1~3.mp3` | 3 | 第五刀坠斩触地、空中追击收尾下砸、撞墙冲击 |
| 处决终结 | `fx_execute_1~2.mp3` | 2 | 破韧处决终结技与 Boss 终结一击 |
| 收剑 | `fx_sheathe_1~2.mp3` | 2 | 五段终结落地与连击结束后的优雅收剑入鞘 |
| 武器特色补充 | `fx_bell_1~2.mp3`、`fx_void_1~2.mp3` | 4 | 铃谷细剑风铃余音、守夜星剑空间裂隙撕裂 |

> 说明：根目录原有的 `art/impacts.wav` 保留不变以维持 1.5.2 历史兼容与旧测试断言；1.5.3 运行时战斗音效全面由 `art/audio/*.mp3` 预解码多轨管线驱动。
