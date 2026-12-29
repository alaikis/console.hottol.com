---
change: search-table-spacing
design-doc: docs/superpowers/specs/2026-12-28-search-table-spacing-design.md
base-ref: 7b91051b6699d5eb10b0800557843050abb9c092
archived-with: 2026-12-29-search-table-spacing
---

# search-table-spacing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为列表页搜索/筛选区与表格区之间增加统一垂直间距，消除两个边框块“粘一起”的视觉问题。

**Architecture:** 在共用 `src/components/DataGrid.jsx` 的表格卡片外层统一补顶部间距，复用现有 spacing token；不逐页改 37+ 列表页搜索栏内联 margin。

**Tech Stack:** React 19、HeroUI（`@heroui/react` Card）、现有 CSS spacing token（`--space-sm` / `--space-md`）。

## Global Constraints

- 间距必须复用现有 spacing token，不新造硬编码节奏。
- 不改变表格数据、筛选、分页、操作列与 API 调用逻辑。
- 不重做列表页布局，不替换 `DataGrid`/`PageHeader`。
- 注释与说明跟随项目中文规范。

archived-with: 2026-12-29-search-table-spacing
---

### Task 1: 在 `DataGrid` 外层补统一顶部间距

**Files:**
- Modify: `src/components/DataGrid.jsx:61`（`<Card className="surface-panel" {...rest}>`）
- Test: `src/__tests__/data-grid.test.jsx`

**Interfaces:**
- Consumes: 现有 spacing token（`--space-sm` / `--space-md`），`Card` 外层可加 `style`。
- Produces: `DataGrid` 渲染的表格卡片带统一顶部间距，供所有列表页复用。

- [ ] **Step 1: 明确当前间距缺失**

`DataGrid.jsx:61` 的 `<Card className="surface-panel" {...rest}>` 无顶部 margin；其上方搜索栏多由页面内联 `style` 控制 `marginTop`，无 `marginBottom`，导致搜索栏下边框与表格上边框相邻。

- [ ] **Step 2: 在 `DataGrid` 外层补顶部间距**

在 `src/components/DataGrid.jsx:61` 的 `Card` 上追加统一顶部间距（复用 spacing token），例如：

```jsx
<Card className="surface-panel" style={{ marginTop: 'var(--space-sm, 8px)' }} {...rest}>
```

若 `--space-sm` 视觉仍偏紧，可改用 `var(--space-md, 16px)`，以站点整体节奏为准；二选一后保持不变，不逐页微调。

- [ ] **Step 3: 运行 DataGrid 现有测试**

Run: `pnpm test src/__tests__/data-grid.test.jsx`
Expected: PASS（仅外层间距变化，不影响表格结构断言）。

- [ ] **Step 4: 抽查 3-5 个“搜索栏 + DataGrid”列表页**

打开代表性页面（如 manage/tenant、grant/list、devops/storage/buckets），确认搜索区与表格区之间出现稳定 gap，搜索栏内部布局未破坏。

archived-with: 2026-12-29-search-table-spacing
---

### Task 2: 运行构建/lint 检查确认无回归

**Files:**
- 项目脚本（`pnpm lint` / `pnpm build` 或等价命令）

**Interfaces:**
- Consumes: Task 1 的 `DataGrid` 改动。
- Produces: 构建/lint 通过的证据。

- [ ] **Step 1: 运行 lint**

Run: `pnpm lint`
Expected: 通过，或仅存在与本次改动无关的既有告警。

- [ ] **Step 2: 运行构建**

Run: `pnpm build`
Expected: 构建成功，无新增错误。

archived-with: 2026-12-29-search-table-spacing
---

## 最终 build 提交

完成全部 task、通过实现 Review 窗口并获用户确认后，按 `impetus/reference/commit-convention.md` 执行一次 change 级 build 提交（`issue_id` 为 null 时改动可保留工作区由用户手动处理）。
