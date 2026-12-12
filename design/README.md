# 简账（JiZhang）设计交付包

> 本目录是「简账」全部 UI / 交互 / 视觉基准的**唯一事实来源（Single Source of Truth）**。开发 Agent 开始编码前请按以下顺序读取，勿自行编造色值、间距或图标风格。

## 给开发 Agent 的阅读顺序

1. **[SPEC.md](./SPEC.md)** — 完整设计规范（色板、五套刻度、页面结构、组件规格、交互与隐私打码规则、数据结构）
2. **[tokens.json](./tokens.json)** — W3C Design Tokens，与原型 CSS `:root` 一一对应（可直接转译为 CSS / Tailwind / RN StyleSheet / Flutter Theme）
3. **[theme.js](./theme.js)** — 与 v3 规范完全同步的 JS 主题常量、分类元数据、手势阈值与预算状态函数（React Native / Web 可直接引用）
4. **[prototype/](./prototype/index.html)** — 最终确认的高保真可交互基准：
   - 页面结构：[prototype/index.html](./prototype/index.html)
   - 样式与动效：[prototype/css/style.css](./prototype/css/style.css)
   - 交互逻辑、种子数据与图表：[prototype/js/app.js](./prototype/js/app.js)
   - 全部自绘双色分类图标 / 单色 UI 图标 / 空状态插画 SVG 路径：[prototype/js/icons.js](./prototype/js/icons.js)
   - 首页英雄卡静物图：[prototype/assets/ledger-cover.jpg](./prototype/assets/ledger-cover.jpg)

## 本地预览原型

```bash
python -m http.server 8765 -d design/prototype
# 浏览器打开 http://localhost:8765/（推荐手机视口 390×844 或 430×932）
```

## 开发关键约束速查

- **语义色唯一**：支出 = 青绿 `#16a394`，收入 = 红橙 `#ef5b2e`，品牌强调 = 珊瑚 `#e2653a` / 蜜桃渐变 `#ffb38a → #f08150`，全站不得反用。
- **字体**：数字 `"Barlow Semi Condensed"`（强制 `tabular-nums`），正文 `"Noto Sans SC"`（400/500/600/700）。选中态只换颜色或底色，**不换字重**。
- **金额存储**：所有金额以**分**（整数）存储，避免浮点误差；日期格式 `YYYY-MM-DD`；本地存储键 `jz-proto-v1`（RN 侧可用 AsyncStorage / SQLite 同构存储）。
- **图标复用**：全部图标已手工绘制在 `prototype/js/icons.js`（分类图标 `viewBox 48` 双色手绘风，UI 图标 `viewBox 24` 单色 2px 圆头描边），开发时直接复用该组 SVG 路径，禁止混用现成图标库或 emoji。
- **隐私打码**：切换隐私模式时，不使用全角 `＊` 或星号；使用四枚等比光学圆点（列表与排行带语义色浅底胶囊），保证零换行、零高度抖动；纯文本/SVG 场景使用紧凑 `••••`。
