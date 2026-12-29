# Impetus Spec Projection

- Change: search-table-spacing
- Phase: design
- Mode: beta
- Context hash: 0492c1b73b8940037921b7500921df4b017823e401464816b0acf12c0bea28af

Generated-by: impetus-handoff.sh

OpenSpec delta specs remain canonical. This file is a deterministic full-text projection for lower-token Build handoff; regenerate it when source artifacts change.

## openspec/changes/search-table-spacing/proposal.md

- Role: proposal
- Source: openspec/changes/search-table-spacing/proposal.md
- Lines: 1-23
- SHA256: 6d4597e4892c29b42a3d0fd0a9c90540c88c8aba0043707a1aa30a2b54d71610

```md
## Why

当前多个列表页中，搜索/筛选区域与下方表格区域直接贴在一起，视觉上形成两个无间距的边框块，用户难以区分“筛选条件”和“结果表格”两个功能区。该问题影响多个基于相同布局模式的列表页，不只是单个页面。

## What Changes

- 为搜索/筛选区域与表格区域之间增加稳定间距，恢复清晰的视觉分组。
- 优先复用现有全局间距 token，避免在多个页面继续复制不同内联 margin。
- 对共用的表格包装组件做一次修正，降低后续同类页面再次粘连的概率。

## Capabilities

### Modified Capabilities

- `console-list-pages`：列表页搜索区与表格区的垂直间距与视觉层次。

## Impact

- 前端：`src/components/DataGrid.jsx`、全局样式 token，以及各列表页搜索栏的内联 margin。
- 视觉：搜索栏与表格卡片之间出现 8px/16px 级间距，避免边框互相粘连。
- 行为：不改变任何筛选、分页、表格数据或 API 调用逻辑。
- 非目标：不重构列表页结构、不替换现有表格组件、不改变路由或接口。

```

## openspec/changes/search-table-spacing/design.md

- Role: open-design-notes
- Source: openspec/changes/search-table-spacing/design.md
- Lines: 1-50
- SHA256: 2212daa1849cd95d2b07bb5b6a220e14f31aa452fe1003dc0d8eeb5371b8cad8

```md
## Context

当前列表页普遍使用同一套布局：`PageHeader` 下方先渲染搜索/筛选栏，再渲染 `DataGrid` 表格卡片。搜索栏多以页面内联 `style` 控制 `marginTop` 和内部 `gap`，`DataGrid` 的表格 `Card` 自身不带顶部 margin，因此搜索栏下边框与表格上边框直接相邻，视觉上像“粘一起”。

## Goals / Non-Goals

**Goals:**

- 在搜索区域与表格区域之间建立稳定的垂直间距。
- 让间距由全局样式或共用组件控制，避免多个列表页继续各自硬编码。
- 保持列表页数据、筛选、分页、操作逻辑不变。

**Non-Goals:**

- 不重做整个列表页布局。
- 不替换 `DataGrid`、`PageHeader` 或 HeroUI 组件。
- 不修改后端接口或 API 路径。

## Decisions

### 搜索区与表格区使用同一间距 token

**Decision:** 使用现有全局间距变量（如 `--space-sm` / `--space-md`）表达搜索区与表格区之间的 gap，而不是在每个页面继续追加新的内联 margin。

**Reason:** 当前仓库已定义 spacing variables，复用它们能保持全站节奏一致，也避免再次出现 12px/16px/20px 混用。

### 修正点在共用组件而非逐页改

**Decision:** 优先在 `DataGrid.jsx` 的表格卡片外层补上顶部间距，并让搜索栏不再承担“表格上方 margin”的职责。

**Reason:** 37+ 个列表页共享 `DataGrid`，共用组件修正可一次覆盖所有表格页；逐页改内联 style 容易漏页且后续会继续漂移。

### 搜索栏保留自身内部间距，不再额外贴表格

**Decision:** 搜索栏内部字段间距维持，仅移除或弱化它作为“表格间距来源”的角色。

**Reason:** 搜索区与表格区的 gap 应属于两个区块之间的关系，而不是由搜索栏的 bottom margin 临时补救。

## Risks / Trade-offs

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| 全局改 `DataGrid` 后，个别页面节奏略变 | 少数已有补偿 margin 的页面可能多出一点空隙 | 先只改共用组件，再抽查 3-5 个代表页面 |
| 不同页面搜索栏实现不一致 | 间距仍可能有局部偏差 | 以 `--space-sm` / `--space-md` 为唯一标准，避免自由取值 |
| 表格上方多出的间距在小屏显得松散 | 视觉密度下降 | 使用较小的 token（如 `--space-sm`）而非更大 gap |

## Open Questions

- 间距最终取 `--space-sm` 还是 `--space-md`，取决于希望“紧凑但仍可分组”还是“明显分区”。

```

## openspec/changes/search-table-spacing/tasks.md

- Role: tasks
- Source: openspec/changes/search-table-spacing/tasks.md
- Lines: 1-57
- SHA256: 727a3005114c08aedeb758b1c7facfdf46104b427bcf9b377e82d8c499af57f4

```md
## Tasks

- [ ] 1. 定位搜索区与表格区粘连的共用样式/组件点
- [ ] 2. 在共用 `DataGrid` 或全局样式中为搜索区与表格区增加稳定间距
- [ ] 3. 抽查代表性列表页，确认间距一致且无回归
- [ ] 4. 运行现有测试/构建检查，确认未引入结构或样式回归

## Task Details

### 1. 定位搜索区与表格区粘连的共用样式/组件点

**Description:** 找到搜索栏与表格卡片之间缺少 gap 的共享实现位置。

**Files:** `src/components/DataGrid.jsx`, `src/style.css`, 代表列表页

**Acceptance:**

- 能明确指出“搜索栏”和“表格卡片”之间当前为何没有间距。

---

### 2. 在共用 `DataGrid` 或全局样式中为搜索区与表格区增加稳定间距

**Description:** 通过共用组件或全局样式恢复垂直间距，优先复用现有 spacing token。

**Files:** `src/components/DataGrid.jsx`, `src/style.css`, 必要时相关列表页

**Acceptance:**

- 搜索区与表格区之间出现稳定 gap。
- 不改变表格数据、筛选、分页行为。

---

### 3. 抽查代表性列表页，确认间距一致且无回归

**Description:** 选择 3-5 个有搜索栏 + 表格的列表页做视觉核对。

**Files:** 相关 `src/pages/**` 列表页

**Acceptance:**

- 间距在代表性页面中一致。
- 搜索栏内部布局未被破坏。

---

### 4. 运行现有测试/构建检查，确认未引入结构或样式回归

**Description:** 执行仓库现有验证命令，确认改动没有影响构建与测试。

**Files:** 项目脚本

**Acceptance:**

- 相关检查通过，或仅存在与本次改动无关的既有问题。

```

