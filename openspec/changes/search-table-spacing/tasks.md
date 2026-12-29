## Tasks

- [x] 1. 定位搜索区与表格区粘连的共用样式/组件点
- [x] 2. 在共用 `DataGrid` 或全局样式中为搜索区与表格区增加稳定间距
- [x] 3. 抽查代表性列表页，确认间距一致且无回归
- [x] 4. 运行现有测试/构建检查，确认未引入结构或样式回归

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
