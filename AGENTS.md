# 简账（JiZhang）项目开发规范

本项目是基于 **React Native 0.88.1（Community CLI）+ TypeScript + NativeWind v4 + Zustand** 的个人记账应用。

## 1. 设计唯一事实来源（Single Source of Truth）

开发任何页面、组件或交互前，必须先遵循 `design/` 目录的设计交付包，**禁止自行编造色值、间距、圆角或图标风格**：

1. `design/SPEC.md` — 完整视觉与交互规范（v3 定稿）
2. `design/tokens.json` — 设计 Token（已 1:1 映射到 `tailwind.config.js` 与 `src/theme/tokens.ts`）
3. `design/theme.js` — 分类元数据、手势阈值与状态函数（TS 版本见 `src/domain/` 与 `src/theme/tokens.ts`）
4. `design/prototype/` — 高保真交互原型，全部自绘 SVG 图标路径见 `design/prototype/js/icons.js`

## 2. 不可违反的核心约束

- **样式写法（NativeWind 唯一入口）**：
  - 静态布局、颜色、字号、字重、圆角、间距一律使用 `className`（Tailwind，Token 见 `tailwind.config.js`），优先用 `s1..s8`、`rounded-card`、`text-body` 等语义类。
  - `style` 只用于动态值：进度条宽度、分类色、图表几何、Reanimated 动画、平台阴影（`src/theme/tokens.ts` 的 `shadows`）。
  - `Animated.View` / `Animated.Image` / `Animated.createAnimatedComponent(...)` 与 `react-native-linear-gradient` **不经过 NativeWind 的 jsx-runtime**，其静态样式继续使用 `StyleSheet`（或在包装组件内显式透传）。
  - 自定义组件必须显式透传 `className`（参考 `Card`、`NumText`、`AppPressable`）。
- **语义色唯一**：支出 = 青绿 `#16a394`（`text-expense` / `bg-expense`），收入 = 红橙 `#ef5b2e`（`text-income` / `bg-income`），品牌强调 = 珊瑚 `#e2653a` / 蜜桃渐变 `#ffb38a → #f08150`，**全站不得反用**。
- **数字字体与字重**：
  - 所有金额/数字必须使用 `<NumText>`（`Barlow Semi Condensed` + `fontVariant: ['tabular-nums']`）。
  - 选中态只切换颜色或底色，**不切换字重**。
- **金额与日期数据格式**：
  - 所有金额必须以**分（整数）**存储与计算，禁止浮点金额运算；展示统一使用 `src/utils/format.ts` 的 `fmtMoney` / `fmtShort`。
  - 日期统一格式 `YYYY-MM-DD`，日期计算使用 `dayjs`。
  - 本地持久化键名保持 `jz-proto-v1`（`src/store/useLedgerStore.ts`）。
- **图标规范**：
  - 全部图标必须使用 `react-native-svg` 复用 `design/prototype/js/icons.js` 中的自绘路径（分类图标 `viewBox="0 0 48"` 双色手绘风，UI 图标 `viewBox="0 0 24"` 单色 2px 圆头描边）。
  - **禁止混用第三方图标库（如 Vector Icons / Lucide）或 Emoji**。
  - 分类图标渲染尺寸 `≤ 24px` 时隐藏白色高光线 `.hl`。
- **隐私打码规范**：
  - 不使用全角 `＊` 或 `*`；UI 金额使用四枚等比光学圆点（列表与排行带语义色浅底胶囊），保证零换行、零高度抖动；SVG / 纯文本场景使用紧凑 `••••`。
- **列表与动效**：
  - 长账单列表（流水页按日分组）使用 `@shopify/flash-list`。
  - 动效统一使用 `react-native-reanimated` v4（时长取 `motion.dur1=150ms` / `dur2=250ms` / `dur3=350ms`），并尊重系统 `useReducedMotion()`。
  - 圆形小按钮视觉 `36px`，通过 `hitSlop: { top: 4, bottom: 4, left: 4, right: 4 }` 补足 `44×44` 触控目标。

## 3. 工程与构建注意事项

- **包管理**：统一使用 `pnpm`；`pnpm-workspace.yaml` 已配置 `nodeLinker: hoisted` 以兼容 Metro、Gradle 自动链接和 CocoaPods，请勿移除。
- **Babel 配置**：`babel.config.js` 中的 `nativewind/babel` 已内置 `react-native-css-interop` 和 `react-native-reanimated/plugin`（转发至 `react-native-worklets/plugin`），**切勿重复添加** Reanimated 或 Worklets 插件。
- **Tailwind 版本**：NativeWind v4 依赖 `tailwindcss@^3.4.x`，请勿升级到 Tailwind v4。
- **Android 15+ Edge-to-Edge**：RN 0.88 已移除 `StatusBar` 的 `backgroundColor` / `translucent` 属性，安全区统一交由 `react-native-safe-area-context` 处理。
- **Windows Android 构建 JDK**：本机编译 Android 时需确保 `JAVA_HOME` 指向 JDK 17/21（例如 `D:\software\jdk-21.0.12.1+1` 或 Android Studio 自带 JBR），避免落回 JDK 8。
- **常用命令**：
  - `pnpm typecheck` — TypeScript 类型检查
  - `pnpm start` / `pnpm start:reset` — 启动 Metro（改完 Babel/Tailwind 配置后用 `start:reset` 清缓存）
  - `pnpm android` — 编译并安装 Android 应用
  - `pnpm link-assets` — 新增字体后重新链接到 Android / iOS

## 4. 代码组织与模块化规范

- **单文件体量控制**：页面（Screen）与业务组件建议控制在 **300 行以内**；单个组件超过 ~350 行或包含 3 个以上独立业务区块时，必须主动拆分（纯图标路径表、设计 Token、静态种子数据除外）。
- **页面只做编排**：Screen 文件负责布局组合与导航串联；独立卡片/面板拆至同级 `components/`（如 `src/screens/home/` 或 `src/components/home/`），复杂的数据筛选/统计聚合逻辑抽离为自定义 Hook（`useXxxStats`）或 `src/utils/` 纯函数。
- **分层边界**：
  - `src/types/ledger.ts` 是**无依赖纯类型层**，禁止 import `theme` / `store` / `utils`。
  - `src/domain/categories.ts` 收敛内置分类、自定义分类配色与 `catOf` / `getCategoriesForType`。
  - `src/domain/ledger.ts` 收敛预算颜色与热力图档位等业务状态映射。
  - `src/theme/tokens.ts` 只保留纯设计 Token（色板、间距、圆角、字号、阴影、动效、布局常量），不再放分类数据或业务函数。
  - `src/utils/` 只放无状态纯函数（日期、金额格式化、聚合、导入导出）。
- **避免过度碎片化**：拆分以“高内聚的业务区块或清晰的数据边界”为准，不为凑行数把简单 JSX 拆成无意义的薄封装。

## 5. 编码必读 Skill 路由（按场景触发）

涉及以下编码任务时，先读取对应的本地 Skill（`.agents/skills/`）再动手：

- **常规新增/修改组件与页面**：`clean-code`、`vercel-react-native-skills`（组件变体或状态共享复杂时补读 `vercel-composition-patterns`）
- **重构、拆分大文件、理顺模块边界**：`refactoring-patterns`、`codebase-design`
- **列表/渲染性能排查与包体积优化**：`react-native-best-practices`、`vercel-react-best-practices`（仅参考通用 React/JS 规则，忽略 Next.js/SSR 条目）
- **动画与手势交互**：`creating-reanimated-animations`
- **导航、TabBar、弹窗与安全区**：`react-navigation`
- **全库架构巡检（仅用户显式要求时）**：`improve-codebase-architecture`
