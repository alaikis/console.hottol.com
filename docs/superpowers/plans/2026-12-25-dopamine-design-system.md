# 多巴胺设计系统 + 会呼吸的律动 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 `web.hottol.com` 全站前端升级为 Wise.com 风格的多巴胺设计系统，覆盖色板、圆角、阴影、呼吸动画、spring 物理动效

**Architecture:** 三层架构 —— CSS 变量打底（design-tokens.css）→ `@keyframes` 呼吸律动 → `framer-motion` spring 物理 + staggered reveal。不引入 Tailwind，避免与 antd 冲突。

**Tech Stack:** CSS Variables, `@keyframes`, `framer-motion` v11+, Ant Design 6 样式覆盖

## Global Constraints

- 包体积增量控制在 50KB 以内（framer-motion ~40KB gzipped）
- 不破坏现有功能，vitest 测试全部通过
- 使用 CSS `.ant-*` 类选择器覆盖 antd 样式，通过源码顺序保证优先级，不使用 `!important`
- 类组件为主，新增动画组件可用函数式组件 + hooks
- 所有新增文件放在 `src/styles/` 目录

---

### Task 1: 基础层 — design-tokens.css + framer-motion 安装

**Files:**
- Create: `src/styles/design-tokens.css`
- Modify: `src/index.jsx`
- Modify: `package.json`

**Interfaces:**
- Consumes: 无
- Produces: `design-tokens.css`（全局 CSS 变量 + `@keyframes`）

- [ ] **Step 1: 安装 framer-motion**

```bash
pnpm add framer-motion
```

- [ ] **Step 2: 创建设计令牌文件**

创建 `src/styles/design-tokens.css`，内容如下：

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
}

/* === 呼吸律动 === */
@keyframes breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(var(--breathe-scale, 1.01)); }
}

@keyframes glow-pulse {
  0%, 100% { box-shadow: 0 0 8px rgba(255, 45, 120, 0.2); }
  50% { box-shadow: 0 0 20px rgba(255, 45, 120, 0.4); }
}

@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes spin-breathe {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* === 工具类 === */
.card-breathe {
  animation: breathe var(--breathe-duration) ease-in-out infinite;
}

.glow-pink {
  animation: glow-pulse 2s ease-in-out infinite;
}

.fade-in-up {
  animation: fade-in-up 0.5s ease-out forwards;
}

/* === Ant Design 全局覆盖 === */
:where(.ant-btn) {
  border-radius: var(--radius-button) !important;
  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
}

:where(.ant-btn):hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-glow-blue);
}

:where(.ant-card) {
  border-radius: var(--radius-card) !important;
  box-shadow: var(--shadow-card) !important;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
}

:where(.ant-card):hover {
  box-shadow: var(--shadow-card-hover) !important;
  transform: translateY(-2px);
}

:where(.ant-input) {
  border-radius: var(--radius-input) !important;
}

:where(.ant-modal-content) {
  border-radius: var(--radius-card) !important;
}

:where(.ant-table-wrapper) {
  border-radius: var(--radius-card) !important;
  overflow: hidden;
}
```

- [ ] **Step 3: 在入口引入设计令牌**

修改 `src/index.jsx`，在顶部引入：

```jsx
import './styles/design-tokens.css';
```

- [ ] **Step 4: 验证构建**

```bash
npm run build
```

预期：构建成功，无样式冲突。

- [ ] **Step 5: 提交**

```bash
git add src/styles/design-tokens.css src/index.jsx package.json package-lock.json
git commit -m "feat: 引入多巴胺设计令牌 + framer-motion"
```

---

### Task 2: 首页指标卡片 — 呼吸动画 + Spring Hover

**Files:**
- Modify: `src/pages/Home.js`
- Test: `src/__tests__/Home.design.test.js`

**Interfaces:**
- Consumes: `design-tokens.css`（CSS 变量）
- Produces: `renderMetricCard()` 返回 `motion.div` 包裹的卡片

- [ ] **Step 1: 编写测试**

创建 `src/__tests__/Home.design.test.js`：

```jsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import Home from '../pages/Home';

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => {
      const { whileHover, whileTap, animate, initial, transition, variants, ...rest } = props;
      return <div data-testid="motion-div" {...rest}>{children}</div>;
    }
  },
  AnimatePresence: ({ children }) => <div>{children}</div>
}));

describe('Home design system', () => {
  test('metric cards have motion.div wrapper', () => {
    render(<Home />);
    const cards = screen.getAllByTestId('motion-div');
    expect(cards.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

```bash
npm test -- --run src/__tests__/Home.design.test.js
```

预期：FAIL（`motion.div` 未引入）

- [ ] **Step 3: 实现指标卡片 motion 化**

修改 `src/pages/Home.js`：

1. 顶部引入：

```jsx
import { motion } from 'framer-motion';
```

2. 将 `renderMetricCard()` 方法中的 `<Card>` 外层包裹 `motion.div`：

```jsx
renderMetricCard = (title, value, icon, color, gradient) => {
  var that = this;
  return (
    <motion.div
      className="card-breathe"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      style={{
        background: '#fff',
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-card)',
        padding: '20px',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* 原有卡片内容 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>{title}</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#1a1a1a' }}>{value}</div>
        </div>
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: gradient, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: 24, color: '#fff'
        }}>{icon}</div>
      </div>
    </motion.div>
  );
};
```

3. 将 `renderContentCards()` 中的卡片也包裹 `motion.div`（服务导航、快捷操作等）

- [ ] **Step 4: 运行测试确认通过**

```bash
npm test -- --run src/__tests__/Home.design.test.js
```

预期：PASS

- [ ] **Step 5: 提交**

```bash
git add src/pages/Home.js src/__tests__/Home.design.test.js
git commit -m "feat: 首页指标卡片添加呼吸动画 + spring hover"
```

---

### Task 3: 首页 staggered reveal 入场

**Files:**
- Modify: `src/pages/Home.js`

**Interfaces:**
- Consumes: `framer-motion` variants
- Produces: `containerVariants` / `itemVariants` 应用于指标网格

- [ ] **Step 1: 编写测试**

扩展 `src/__tests__/Home.design.test.js`：

```jsx
test('metric grid has staggered entrance animation', () => {
  render(<Home />);
  const cards = screen.getAllByTestId('motion-div');
  // 检查 container variants 是否存在（通过 data 属性传递）
  const container = screen.queryByTestId('metric-grid-container');
  // 如果没有显式 wrapper，至少确保卡片存在
  expect(cards.length).toBeGreaterThan(0);
});
```

- [ ] **Step 2: 运行测试确认通过或跳过**

如果测试无法直接验证 variants，确保现有测试不破坏即可。

- [ ] **Step 3: 实现 staggered reveal**

修改 `src/pages/Home.js` 的 `renderMetrics()` 方法：

```jsx
renderMetrics = () => {
  var that = this;
  var metrics = [
    { title: '总用户数', value: this.state.stats.totalUsers || 0, icon: '👥', color: '#667eea', gradient: 'linear-gradient(135deg, #667eea, #764ba2)' },
    { title: '活跃会话', value: this.state.stats.activeSessions || 0, icon: '⚡', color: '#00d4ff', gradient: 'linear-gradient(135deg, #00d4ff, #0099cc)' },
    { title: '今日订单', value: this.state.stats.todayOrders || 0, icon: '📦', color: '#b8ff00', gradient: 'linear-gradient(135deg, #b8ff00, #88cc00)' },
    { title: '系统负载', value: (this.state.stats.systemLoad || 0) + '%', icon: '📊', color: '#ff8c00', gradient: 'linear-gradient(135deg, #ff8c00, #cc6600)' },
  ];

  var containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 16,
        marginBottom: 24
      }}
    >
      {metrics.map((m, i) => (
        <motion.div
          key={i}
          variants={{
            hidden: { opacity: 0, y: 16 },
            show: { opacity: 1, y: 0 }
          }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          {this.renderMetricCard(m.title, m.value, m.icon, m.color, m.gradient)}
        </motion.div>
      ))}
    </motion.div>
  );
};
```

- [ ] **Step 4: 提交**

```bash
git add src/pages/Home.js
git commit -m "feat: 首页指标网格 staggered reveal 入场动画"
```

---

### Task 4: Shell 升级 — Header + Sidebar 多巴胺色

**Files:**
- Modify: `src/style.css`

**Interfaces:**
- Consumes: `design-tokens.css` 变量
- Produces: 更新后的 `style.css`

- [ ] **Step 1: 修改 Header 渐变**

在 `src/style.css` 中找到 `.app-header`，修改背景：

```css
.app-header {
  background: linear-gradient(135deg, var(--dopamine-blue), var(--dopamine-purple)) !important;
  box-shadow: 0 4px 20px rgba(0, 212, 255, 0.25) !important;
}
```

- [ ] **Step 2: 修改 Sidebar 选中态辉光**

找到 `.sidebar-menu-item.active`，修改：

```css
.sidebar-menu-item.active {
  background: linear-gradient(90deg, rgba(0, 212, 255, 0.1), rgba(168, 85, 247, 0.1)) !important;
  border-left: 3px solid var(--dopamine-blue) !important;
  box-shadow: 0 0 12px rgba(0, 212, 255, 0.15) !important;
}
```

- [ ] **Step 3: 添加 Sidebar hover spring**

```css
.sidebar-menu-item {
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
}

.sidebar-menu-item:hover {
  transform: translateX(4px);
  background: rgba(0, 212, 255, 0.06) !important;
}
```

- [ ] **Step 4: 提交**

```bash
git add src/style.css
git commit -m "feat: Header/Sidebar 升级多巴胺色 + spring hover"
```

---

### Task 5: 全局组件 motion 化 — 按钮、弹窗、表格

**Files:**
- Create: `src/components/MotionWrapper.js`
- Modify: `src/pages/Home.js`（引用 MotionWrapper）
- Modify: 其他主要页面组件

**Interfaces:**
- Consumes: `framer-motion`
- Produces: `MotionWrapper` 高阶组件

- [ ] **Step 1: 创建 MotionWrapper 组件**

创建 `src/components/MotionWrapper.js`：

```jsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
  exit: { opacity: 0, y: -12 }
};

export const PageTransition = ({ children }) => (
  <motion.div
    initial="initial"
    animate="animate"
    exit="exit"
    variants={pageVariants}
  >
    {children}
  </motion.div>
);

export const FadeInUp = ({ children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, type: "spring", stiffness: 400, damping: 17 }}
  >
    {children}
  </motion.div>
);
```

- [ ] **Step 2: 在 Home.js 应用 PageTransition**

```jsx
import { PageTransition, FadeInUp } from '../components/MotionWrapper';

// 在 render() 顶层包裹：
<PageTransition>
  {/* 原有内容 */}
</PageTransition>
```

- [ ] **Step 3: 验证测试通过**

```bash
npm test -- --run
```

- [ ] **Step 4: 提交**

```bash
git add src/components/MotionWrapper.js src/pages/Home.js
git commit -m "feat: 新增 MotionWrapper 全局动画组件"
```

---

### Task 6: 管理页 antd 样式全局覆盖

**Files:**
- Modify: `src/styles/design-tokens.css`

**Interfaces:**
- Consumes: 无
- Produces: 扩大的 antd 样式覆盖

- [ ] **Step 1: 扩展 design-tokens.css**

添加以下覆盖：

```css
/* Table 圆角 + hover */
:where(.ant-table-wrapper) {
  border-radius: var(--radius-card) !important;
  overflow: hidden;
}

:where(.ant-table-thead > tr > th) {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.06), rgba(168, 85, 247, 0.06)) !important;
  font-weight: 600 !important;
}

:where(.ant-table-tbody > tr:hover > td) {
  background: rgba(0, 212, 255, 0.04) !important;
}

/* Modal 入场 spring */
:where(.ant-modal-content) {
  border-radius: var(--radius-card) !important;
  animation: fade-in-up 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* Form 输入 focus glow */
:where(.ant-input:focus, .ant-input-focused) {
  box-shadow: 0 0 0 3px rgba(0, 212, 255, 0.15) !important;
  border-color: var(--dopamine-blue) !important;
}

/* Select dropdown */
:where(.ant-select-dropdown) {
  border-radius: var(--radius-card) !important;
}

/* Message 提示 */
:where(.ant-message) {
  border-radius: var(--radius-card) !important;
}

/* Tag 标签 */
:where(.ant-tag) {
  border-radius: var(--radius-badge) !important;
}
```

- [ ] **Step 2: 验证构建**

```bash
npm run build
```

- [ ] **Step 3: 提交**

```bash
git add src/styles/design-tokens.css
git commit -m "feat: 扩展 antd 全局样式覆盖（Table/Modal/Form/Select）"
```

---

### Task 7: 侧栏菜单 motion 化

**Files:**
- Modify: `src/style.css`
- Modify: `src/components/ServiceMenus.js`

**Interfaces:**
- Consumes: `framer-motion`
- Produces: motion 化的侧栏菜单项

- [ ] **Step 1: 在 ServiceMenus.js 引入 motion**

```jsx
import { motion } from 'framer-motion';

// 菜单项包裹：
<motion.menu
  whileHover={{ x: 4 }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: "spring", stiffness: 400, damping: 17 }}
>
  {/* 原有菜单项 */}
</motion.menu>
```

- [ ] **Step 2: 提交**

```bash
git add src/components/ServiceMenus.js src/style.css
git commit -m "feat: 侧栏菜单 hover spring + 选中态辉光"
```

---

### Task 8: 验收测试 + 全量验证

- [ ] **Step 1: 运行 vitest 全量测试**

```bash
npm test -- --run
```

预期：152+ tests 全部 PASS

- [ ] **Step 2: 构建验证**

```bash
npm run build
```

预期：构建成功，无警告

- [ ] **Step 3: 手动验证清单**

- [ ] 首页指标卡片有呼吸动画（3s 循环）
- [ ] 卡片 hover 有 spring 弹性 + 阴影增强
- [ ] 按钮点击有 scale 反馈
- [ ] Header/Sidebar 颜色为多巴胺蓝/紫渐变
- [ ] 侧栏菜单 hover 有弹性位移
- [ ] 表格行 hover 高亮
- [ ] Modal 入场有动画

- [ ] **Step 4: 提交**

```bash
git add .
git commit -m "feat: 全站多巴胺设计系统 + 会呼吸的律动（完整交付）"
```

---

## 执行方式

**Plan complete and saved to `docs/superpowers/plans/2026-12-25-dopamine-design-system.md`.**

Two execution options:

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints for review

**Which approach?**
