# Hand Gesture Mini Games Library - Design Plan

## Overview

A web-based interactive library showcasing 10+ mini games controlled entirely by hand gestures. Users explore games through a visual gallery and play using their webcam for gesture detection.

---

## Core Technology Stack

- **Hand Tracking**: MediaPipe Hands (browser-based, no backend needed)
- **Frontend**: React + TypeScript
- **Rendering**: Canvas API / HTML5
- **Styling**: Tailwind CSS
- **Gesture Recognition**: Custom gesture classifier on top of MediaPipe landmarks

---

## Gesture Types Supported

| Gesture | Detection Method |
|---------|------------------|
| Swipe Left/Right | Palm movement velocity + direction |
| Swipe Up/Down | Palm movement velocity + direction |
| Pinch | Thumb-index finger distance |
| Open Palm | All fingers extended |
| Closed Fist | All fingers curled |
| Point | Only index finger extended |
| Two-Finger Tap | Index + middle finger tap motion |
| Wave | Rapid left-right oscillation |

---

## 整体氛围 (Vibe & Atmosphere)

**主题**: 解压 · 冥想 · 禅意
**音乐**: Lofi hip-hop 持续播放，可切换曲目
**视觉**: 柔和色调、缓慢动画、粒子效果
**节奏**: 无时间压力，无失败惩罚

```
🎵 Lofi 音乐系统
├── 默认播放列表 (版权免费 lofi beats)
├── 音量滑块 (与音效分开控制)
├── 曲目切换 (手势：双手向外推)
└── 静音手势 (食指放嘴边 🤫)
```

---

## 9 个禅意手势体验 (Meditative Mini Experiences)

### 1. **沙画桌 (Zen Sand Garden)** ⭐ 简单
- 金色沙子铺满屏幕
- 手指划过留下痕迹，露出底下的曼陀罗图案
- 握拳摇晃可以重置沙子
- 纯粹玩沙，无目标

### 2. **锦鲤池塘 (Koi Pond)** ⭐ 简单
- 平静的水面，锦鲤游弋
- 手指点触产生涟漪
- 鱼会被吸引过来，也会被吓跑
- 撒下花瓣或鱼食

### 3. **吹蒲公英 (Dandelion Wishes)** ⭐⭐ 中等
- 蒲公英在风中摇曳
- 张开手掌向前推 = 吹气
- 种子缓缓飘散到远方
- 每颗种子代表一个心愿

### 4. **风铃 (Wind Chimes)** ⭐ 简单
- 屋檐下挂着一串风铃
- 挥手产生"风"，风铃摇晃发出声音
- 不同位置的风铃音调不同
- 可以演奏简单旋律

### 5. **捏泡泡纸 (Bubble Wrap)** ⭐ 简单
- 满屏泡泡纸
- 捏的手势 = 挤破泡泡
- 满足的"啵啵"音效
- 无限重生，永远捏不完

### 6. **抓萤火虫 (Firefly Garden)** ⭐⭐ 中等
- 夏夜森林，萤火虫飞舞
- 轻轻合拢手掌捕捉
- 放入玻璃瓶，越来越亮
- 动作太大会吓跑它们

### 7. **魔法火焰 (Candle Meditation)** ⭐⭐ 中等
- 一根蜡烛在黑暗中
- 手掌靠近，火焰随手晃动
- 张开手掌火焰变大，握拳熄灭
- 配合呼吸引导冥想

### 8. **打水漂 (Stone Skipping)** ⭐⭐ 中等
- 黄昏湖边场景
- 捏住石子，挥手扔出
- 物理模拟弹跳效果
- 涟漪消散的声音

### 9. **花瓣雨 (Petal Rain)** ⭐ 简单
- 樱花/玫瑰花瓣缓缓飘落
- 挥手改变风向，花瓣随之飘动
- 双手合拢收集花瓣
- 纯视觉享受

### 10. **雾气窗户 (Foggy Window)** ⭐ 简单
- 屏幕模拟起雾的玻璃窗
- 用手掌擦拭，露出窗外的风景（雨天街道、森林、星空）
- 雾气会慢慢重新覆盖
- 在雾气上画画

---

## 技术可行性分析 (Technical Feasibility)

| 体验 | 难度 | 核心技术 | 可行性 |
|------|------|----------|--------|
| 沙画桌 | ⭐ | Canvas 2D + 手指轨迹 | ✅ 简单 |
| 锦鲤池塘 | ⭐ | 涟漪效果 + 简单鱼AI | ✅ 简单 |
| 吹蒲公英 | ⭐⭐ | 粒子系统 + 手掌推动检测 | ✅ 可行 |
| 风铃 | ⭐ | 碰撞检测 + 音频播放 | ✅ 简单 |
| 泡泡纸 | ⭐ | 网格 + 捏合检测 | ✅ 最简单 |
| 萤火虫 | ⭐⭐ | 粒子 + 手掌开合 | ✅ 可行 |
| 蜡烛冥想 | ⭐⭐ | 火焰动画 + 手距离 | ✅ 可行 |
| 打水漂 | ⭐⭐ | 简单物理 + 挥手速度 | ✅ 可行 |
| 花瓣雨 | ⭐ | 粒子系统 | ✅ 简单 |
| 雾气窗户 | ⭐ | Canvas 遮罩擦除 | ✅ 简单 |

**结论：全部可行！零机器学习，零后端，纯前端实现。**

---

## 动画参考 (Animation References)

每个体验都有现成的 CodePen 参考，可以直接学习/改造：

### 1. 沙画桌 (Zen Sand Garden)
- [Canvas Particle Animation](https://codepen.io/JulianLaval/pen/KpLXOO/) - 粒子轨迹效果
- 技术：Canvas 2D + 手指位置追踪

### 2. 锦鲤池塘 (Koi Pond)
- [Koi Pond - Flocking Simulation](https://codepen.io/unicar/pen/LwbRbo) ⭐ 完美匹配！
- [Water Ripple Effect](https://codepen.io/Jordan141/pen/ooZdNM) - 涟漪效果
- [Koi Fish & Water Lily](https://codepen.io/elsemeow/pen/KKWzzpZ)

### 3. 吹蒲公英 (Dandelion Wishes)
- [particles.js](https://codepen.io/VincentGarreau/pen/bGxvQd) - 轻量粒子库
- [Canvas Particle Animation](https://codepen.io/JulianLaval/pen/KpLXOO/)
- 需要自己加"吹气"检测

### 4. 风铃 (Wind Chimes)
- [Bell Animation + Sound](https://codepen.io/TunayCVS/pen/GbLGNL) ⭐ 带声音！
- [Ringing Bell Animation](https://codepen.io/Mrshcom/pen/kNmBGm)
- [Interactive Notification With Sound](https://codepen.io/SJMDevelopers/pen/poBjpxN)

### 5. 泡泡纸 (Bubble Wrap)
- [Pop Some Bubbles with Sound](https://codepen.io/kitjenson/pen/OJvKryL) ⭐ 带啵啵声！
- [Pop All the Bubbles](https://codepen.io/jerry-the-bashful/pen/GRgMVry) - 带计分
- [50+ CSS Bubble Animations](https://frontendin.com/css-bubble-animations/)

### 6. 萤火虫 (Firefly Garden)
- [Fireflies by Travis Horn](https://codepen.io/travishorn/pen/OVzeqg) ⭐ 完美匹配！
- [Fire Flies JS Animation](https://codepen.io/Altometa/pen/EJvyLJ)
- [CSS Fireflies](https://codepen.io/mikegolus/pen/Jegvym) - 纯 CSS 版

### 7. 蜡烛冥想 (Candle Meditation)
- [Dynamic Flame with Smoke](https://codepen.io/ascoos/pen/MYWGeyN) ⭐ 超真实！
- [CSS Candle Flame](https://codepen.io/shorinamaria/pen/VbepBe)
- [Canvas Flames](https://codepen.io/Capse/pen/aNOeee)
- [30 CSS Fire Animations](https://freefrontend.com/css-fire-animations/)

### 8. 打水漂 (Stone Skipping)
- [2D Water Simulation](https://codepen.io/ymoussaba/pen/jRXrGq) - 水面物理
- [Water Ripple Animation](https://codepen.io/John_mpf/pen/MzXNwr)
- [Fluid Simulation](https://codepen.io/aecend/pen/WbONyK)
- 石头弹跳需自己写简单物理

### 9. 花瓣雨 (Petal Rain)
- [Canvas Cherry Blossom Falling](https://codepen.io/rudtjd2548/pen/qBpVzxP) ⭐ 完美！带触控
- [Sakura Petals CSS Only](https://codepen.io/BerylSky/pen/jOeMMXg)
- [sakura.js 库](https://github.com/jhammann/sakura)
- [Floaty Cherry Blossom](https://codepen.io/qqz/pen/GzyQVb)

### 10. 雾气窗户 (Foggy Window)
- [Canvas Erase Effect](https://codepen.io/jkiss/pen/JdJyve) ⭐ 正是我们要的！
- [Canvas Eraser](https://codepen.io/progrape/pen/XXBwWe)
- 配合 CSS frosted glass 背景效果

---

## 🎵 Lofi 音乐方案

音乐全站播放，不会因切换体验而中断：

```
音乐来源选项：
├── Pixabay (免费商用)
├── Uppbeat (免费+注明出处)
├── YouTube Audio Library
└── 自己制作/委托制作

实现方式：
├── 全局 AudioContext
├── 淡入淡出切换曲目
├── localStorage 记住音量设置
└── 每个体验可有额外环境音（水声、虫鸣等）
```

---

## Explorer UI 界面

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   ✨ 禅意手势乐园                        🎵 ━━●━━━ 🔊  📷 开启  │
│   Zen Gesture Garden                                            │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐│
│  │  ⏳沙画  │ │  🐟锦鲤  │ │ 🌼蒲公英 │ │  🐰影子  │ │ ◎泡泡 ││
│  │   Sand   │ │   Koi    │ │Dandelion │ │ Shadow   │ │  Wrap  ││
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └────────┘│
│                                                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐│
│  │ ✨萤火虫 │ │  🕯️蜡烛  │ │  🪨水漂  │ │ 🌸花瓣  │ │ 💨雾窗 ││
│  │ Firefly  │ │ Candle   │ │  Stone   │ │ Petals   │ │  Fog   ││
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                                                         │   │
│  │              [ 选中体验的动态预览区 ]                    │   │
│  │                                                         │   │
│  │      手势提示：张开手掌开始体验 👋                       │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌──────────────┐                                              │
│  │ 📷 你的手    │     用手势选择：指向卡片 → 张开手掌进入      │
│  │              │                                              │
│  └──────────────┘                                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 项目结构 (Project Structure)

```
/src
  /components
    /explorer
      ExperienceCard.tsx      # 体验卡片
      ExperienceGrid.tsx      # 卡片网格
      PreviewArea.tsx         # 动态预览区
      CameraFeed.tsx          # 摄像头画面
    /experiences
      /ZenSandGarden          # 沙画桌
      /KoiPond                # 锦鲤池塘
      /DandelionWishes        # 吹蒲公英
      /ShadowPuppets          # 影子戏
      /BubbleWrap             # 泡泡纸
      /FireflyGarden          # 萤火虫
      /CandleMeditation       # 蜡烛冥想
      /StoneSkipping          # 打水漂
      /PetalRain              # 花瓣雨
      /FoggyWindow            # 雾气窗户
    /shared
      ExperienceContainer.tsx
      BackButton.tsx
      GestureHint.tsx         # 手势提示
    /audio
      LofiPlayer.tsx          # 全局音乐播放器
      AmbientSound.tsx        # 环境音效
  /hooks
    useHandTracking.ts        # MediaPipe 封装
    useGestures.ts            # 手势识别
    useAudio.ts               # 音频控制
  /utils
    gestureClassifier.ts
    particleSystem.ts         # 粒子系统工具
    rippleEffect.ts           # 涟漪效果
  /assets
    /audio                    # lofi 音乐文件
    /images                   # 背景图片
  /types
    gestures.ts
    experiences.ts
  App.tsx
  main.tsx
```

---

## User Flow

1. **Landing** → User sees game grid + camera permission prompt
2. **Browse** → Hover/swipe through game cards to preview
3. **Select** → Click or pinch-hold on a game card
4. **Tutorial** → Brief gesture tutorial specific to that game
5. **Play** → Full-screen game mode
6. **Results** → Score screen with option to retry or go back
7. **Return** → Back to explorer

---

## Gesture Detection Architecture

```
Webcam Feed
    ↓
MediaPipe Hands (21 landmarks per hand)
    ↓
Landmark Processor (normalize, smooth)
    ↓
Gesture Classifier
    ├── Static Gestures (fist, palm, point, pinch)
    └── Dynamic Gestures (swipes, waves)
    ↓
Game Event Dispatcher
    ↓
Active Game Component
```

---

## 开发阶段 (Development Phases)

### Phase 1 - MVP (4个简单体验)
1. 项目搭建：React + TypeScript + Vite
2. MediaPipe Hands 集成
3. 基础手势检测（指向、张开、握拳、捏合）
4. Explorer UI 骨架 + Lofi 播放器
5. 实现最简单的4个：
   - 🫧 泡泡纸 (Bubble Wrap)
   - 💨 雾气窗户 (Foggy Window)
   - 🌸 花瓣雨 (Petal Rain)
   - ⏳ 沙画桌 (Zen Sand Garden)

### Phase 2 - 中等难度体验
6. 🐟 锦鲤池塘 (Koi Pond)
7. ✨ 萤火虫 (Firefly Garden)
8. 🕯️ 蜡烛冥想 (Candle Meditation)
9. 🌼 吹蒲公英 (Dandelion Wishes)
10. 🪨 打水漂 (Stone Skipping)
11. 各体验增加环境音效

### Phase 3 - 打磨
12. 更多背景场景选项
13. 手势校准教程
14. PWA 支持（离线使用）

---

## Technical Considerations

- **Performance**: Run MediaPipe at 30fps, games at 60fps
- **Latency**: Gesture smoothing window of ~3 frames
- **Accessibility**: Keyboard fallback for all games
- **Mobile**: Touch fallback, limited hand tracking support
- **Browser Support**: Chrome, Edge, Safari (WebRTC required)

---

## 下一步 (Next Steps)

准备好开始开发后：
1. `npm create vite@latest` 初始化项目
2. 安装依赖：`@mediapipe/hands`, `tailwindcss`
3. 先做一个最简单的体验验证技术：**泡泡纸**
4. 搞定手势检测后，快速迭代其他体验

**推荐先做泡泡纸的原因**：
- 不需要复杂物理
- 只需要"捏合"一个手势
- 视觉效果简单（圆形网格）
- 音效满足感强
- 5分钟内能看到效果
