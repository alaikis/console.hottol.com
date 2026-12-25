# 多巴胺设计系统 + 会呼吸的律动（Dopamine Design System + Breathing Motion）

> 日期：2026-12-25  
> 状态：已确认  
> 范围：`web.hottol.com` 全站前端组件  
> 技术栈：CSS 变量 + `@keyframes` + `framer-motion`

---

## 1. 背景与目标

当前 `web.hottol.com` 使用 Ant Design 6 默认视觉体系（柔和 indigo/purple 主色、静态卡片、基础 hover）。目标是将全站升级为 **Wise.com 风格的多巴胺设计语言**，核心特征：

- 高饱和多巴胺色板（neon pink、electric blue、lime、purple）
- 大圆角卡片（`16-24px`）+ 彩色辉光阴影
- 会呼吸的律动（subtle scale pulse，3s ease-in-out 循环）
- Spring 物理动效（弹性按钮、 staggered reveal 入场）
- 全局组件覆盖（首页、侧栏、管理页、弹窗、表格）

---

## 2. 技术方案：A + C 分层架构

### 2.1 基础层：`design-tokens.css`（纯 CSS 变量）

新增文件：`src/styles/design-tokens.css`

```css
:root {
  /* === 多巴胺色板 === */
  --dopamine-pink: #ff2d78;
  --dopamine-blue: #00d4ff;
  --dopamine-lime: #b8ff00;
  --dopamine-purple: #a855f7;
  --dopamine-orange: #ff8c00;

  /* === 语义色映射 === */
  --color-primary: var(--dopamine-blue);
  --color-primary-hover: #00b8e0;
  --color-success: var(--dopamine-lime);
  --color-warning: var(--dopamine-orange);
  --color-error: var(--dopamine-pink);
  --color-info: var(--dopamine-purple);

  /* === 圆角系统 === */
  --radius-card: 16px;
  --radius-button: 12px;
  --radius-input: 12px;
  --radius-badge: 8px;

  /* === 阴影系统 === */
  --shadow-card: 0 2px 12px rgba(0, 0, 0, 0.06);
  --shadow-card-hover: 0 8px 24px rgba(0, 0, 0, 0.12);
  --shadow-glow-pink: 0 4px 20px rgba(255, 45, 120, 0.15);
  --shadow-glow-blue: 0 4px 20px rgba(0, 212, 255, 0.15);
  --shadow-glow-lime: 0 4px 20px rgba(184, 255, 0, 0.12);

  /* === 呼吸动画 === */
  --breathe-duration: 3s;
  --breathe-scale: 1.01;

  /* === Spring 参数（CSS fallback） === */
  --spring-stiffness: 400;
  --spring-damping: 17;
}
```

### 2.2 动画层：`design-tokens.css` 中的 `@keyframes`

```css
/* 呼吸律动：卡片轻微缩放 */
@keyframes breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(var(--breathe-scale, 1.01)); }
}

/* 辉光脉冲：边框/阴影呼吸 */
@keyframes glow-pulse {
  0%, 100% { box-shadow: 0 0 8px rgba(255, 45, 120, 0.2); }
  50% { box-shadow: 0 0 20px rgba(255, 45, 120, 0.4); }
}

/* 渐显上浮：入场动画 */
@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 旋转加载：保留但优化 */
@keyframes spin-breathe {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
```

### 2.3 交互层：`framer-motion`（Spring 物理 + Staggered Reveal）

安装：`pnpm add framer-motion`

**全局引入**：在 `src/index.jsx` 顶层引入 `design-tokens.css`，在 `src/App.jsx` 用 `motion.div` 包裹路由出口。

```jsx
import { motion, AnimatePresence } from 'framer-motion';

// 页面切换动画
const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
  exit: { opacity: 0, y: -12 }
};

// 列表 staggered 入场
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 400, damping: 17 } }
};
```

---

## 3. 组件改造映射

| 组件/页面 | 改造内容 | 技术 |
|-----------|----------|------|
| **全局 Shell** | Header、Sidebar 背景渐变色、圆角、hover glow | CSS 变量 |
| **Home.js 指标卡片** | 圆角 `16px`、彩色辉光阴影、`breathe` 动画、`motion.div` hover spring | CSS + framer-motion |
| **Home.js 服务导航** | 图标渐变、`whileHover` scale + glow | framer-motion |
| **Ant Design 组件** | Button、Card、Input、Modal、Table 圆角/阴影覆盖 | CSS 覆盖（`:where(.ant-*)`） |
| **侧栏菜单** | 选中态辉光、hover 弹性、展开收起 spring | CSS + framer-motion |
| **表格/列表** | 行 hover 高亮、 striped 背景、staggered reveal | framer-motion `staggerChildren` |
| **弹窗/抽屉** | 入场 spring scale、backdrop blur | framer-motion `AnimatePresence` |
| **按钮全局** | `whileTap={{ scale: 0.95 }}`、hover glow | framer-motion |

---

## 4. 实施阶段

### Phase 1：基础层（1-2 小时）
- 创建 `src/styles/design-tokens.css`
- 在 `src/index.jsx` 引入
- 新增 `@keyframes breathe`、`glow-pulse`、`fade-in-up`
- 覆盖 antd 全局样式（Button、Card、Input、Modal 圆角/阴影）

### Phase 2：首页改造（2-3 小时）
- 重构 `Home.js` 指标卡片为 `motion.div`
- 服务导航添加 `whileHover` spring
- 快捷操作区 staggered reveal

### Phase 3：Shell + 全局组件（2-3 小时）
- `style.css` Header/Sidebar 升级为多巴胺色
- 侧栏菜单 motion 化
- 路由出口包裹 `AnimatePresence`

### Phase 4：管理页覆盖（2-3 小时）
- Table、Form、Modal 全局样式覆盖
- 所有页面 staggered reveal

**预估总工时**：7-11 小时

---

## 5. 包体积影响

| 依赖 | 大小（gzipped） | 说明 |
|------|----------------|------|
| `framer-motion` | ~40KB | 核心动画库 |
| `design-tokens.css` | ~2KB | 纯 CSS 变量 |
| **总计** | **~42KB** | 可接受范围 |

**无 Tailwind**：避免与 antd 样式冲突，保持现有类名体系。

---

## 6. 验收标准

1. **视觉**：首页卡片呈圆角 `16px` + 彩色辉光阴影，主色切换为多巴胺蓝 `#00d4ff`
2. **动画**：卡片有 `breathe` 呼吸动画（3s 循环），按钮 hover/tap 有 spring 弹性
3. **入场**：首页内容加载时有 staggered fade-in-up 效果
4. **全局**：侧栏、Header、所有 antd 组件（Button/Card/Modal/Table）统一新视觉
5. **兼容**：不破坏现有功能，测试全部通过

---

## 7. 风险与回退

- **风险 1**：`framer-motion` 与 React 19 兼容性 — v11+ 已支持 React 19，无已知问题
- **风险 2**：antd 样式覆盖脆弱 — 使用 `.ant-*` 类选择器，通过源码顺序覆盖，不使用 `!important` 和 `:where()`
- **风险 3**：首页性能 — `breathe` 动画仅作用于卡片容器，不涉及重排；`will-change: transform` 优化

**回退策略**：`design-tokens.css` 独立文件，删除引入即可回退；`framer-motion` 包裹在独立组件内，可逐文件移除。
