# Brainstorming Summary: search-table-spacing

> 恢复检查点（非最终 Design Doc）。最终 Design Doc：`docs/superpowers/specs/2026-12-28-search-table-spacing-design.md`

## Change

- `openspec/changes/search-table-spacing`
- 阶段：design（用户已确认设计方案）

## 已确认方案

- 在共用 `src/components/DataGrid.jsx` 外层（`<Card className="surface-panel">`）统一补顶部间距，复用现有 spacing token（`--space-sm` / `--space-md`）。
- 不逐页改 37+ 列表页搜索栏的内联 margin。
- 不改动筛选、分页、表格数据与 API 调用逻辑。

## 关键取舍

- 选方案 B（共用组件统一补间距）：一次覆盖所有 `DataGrid` 表格页，避免逐页漂移。
- 不选方案 A（逐页补 margin）：重复、易漏。
- 不选方案 C（新建“搜索区+表格区”布局容器）：超出最小修复边界，留作后续扩展。
- 风险：个别页面已有补偿 margin 可能双份间距 → 抽查 3-5 个代表页确认。

## 测试策略

- 运行现有 `DataGrid` 相关测试（`src/__tests__/data-grid.test.jsx`）与构建/lint 检查。
- 抽查 3-5 个“搜索栏 + DataGrid”列表页视觉核对间距一致。

## Spec Patches

- 无需回写 delta spec（本 change 未新增 `specs/*/spec.md`，属视觉修正）。
