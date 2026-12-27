# 高频组件映射表（antd → HeroUI 3.2.9）

change: refactor-vite-oxc-heroui · Task 3.3
57 页重写时的 UI 库等价替换参考。HeroUI 3.2.9 用 Radix 复合组件模式（Root/Trigger/Content），
与 antd 的单一 `<Table dataSource>` API 差异大——包装件（DataGrid/PageHeader/ConfirmDialog）
把差异收敛到一处，页面层 import 包装件即可，降低重写心智负担。

## 组件等价映射

| antd | HeroUI 3.2.9 等价 | 迁移注意 |
|---|---|---|
| `Button` | `Button`（`color`/`variant`） | antd `type="primary"` → HeroUI `color="primary"`（CSS var 渲染墨黑）；antd `danger` → `color="danger"`；antd `ghost` → `variant="light"` |
| `Input` | `Input` | 受控 `value`/`onChange`；antd `allowClear` 无直接等价，需组合 `Input` + 清除按钮 |
| `Input.TextArea` | `Textarea`（`@heroui/react` 导出） | 受控同 antd |
| `Select` | `SelectRoot` + `SelectTrigger` + `SelectValue` + `SelectPopover` | **受控**：`defaultValue`/`value` + `onSelect`；antd `options` 数组 → HeroUI `SelectItem` 子组件；antd `mode="multiple"` → `SelectRoot` 多选（`multiple` prop） |
| `Modal` | `ModalRoot` + `ModalTrigger` + `ModalBody` | **受控**：`isOpen`/`onClose`（非 antd `visible`/`onCancel`）；antd `Modal.confirm` 命令式 → 用 `ConfirmDialog` 包装件 |
| `message`（命令式提示） | `Toast`（`useToast` hook） | antd `message.success/error` → HeroUI `useToast().toast({title,type})`；需 `ToastProvider` 包裹（已在 `providers.jsx`） |
| `Table` | `DataGrid` 包装件（封装 HeroUI `Table` 系列） | antd `dataSource`/`columns`/`pagination` → 包装件 props 对齐（见 `DataGrid.jsx`）；HeroUI 原生 Table 是 Radix 受控 data 模型，列定义用 `TableColumn` 对象数组 |
| `Tag` | `Badge`（`@heroui/react` 导出 `BadgeRoot`/`Badge`） | antd `color` 预设 → HeroUI `color`（primary/success/warning/danger）；antd `bordered` → HeroUI `variant="outline"` |
| `Form`（888 处） | `FormRoot` + `FormField` + 受控 Input/Select | HeroUI Form 受控（`useFormState` 不存在，用 `useState` + 受控子组件）；antd `onFinish` 回调式 → HeroUI 受控 `onSubmit`；表单校验用受控 state + 错误提示 |
| `Card` | `CardRoot` + `CardHeader`/`CardContent`/`CardFooter` | 等价，antd `title`/`extra` → HeroUI `CardTitle` + `extra` 区 |
| `Spin` | `Spinner` | antd `size` → HeroUI `size`（sm/md/lg） |
| `Tabs` | `Tabs` + `TabsList`/`TabsTrigger`/`TabsContent` | 受控 `value`/`onValueChange`；antd `items` 数组 → HeroUI 子组件 |
| `Dropdown` | `DropdownRoot` + `DropdownTrigger` + `DropdownMenu` | antd `menu={{items}}` → HeroUI `DropdownItem` 子组件 |
| `Menu`（侧栏） | `Menu` + `MenuItem` | 侧栏导航用 `Menu`（非 `Tabs`）；antd `mode="inline"` 等价 |
| `Result`（404/403） | 自写（HeroUI `Card` + 图标） | antd `Result` 无 HeroUI 直接等价，`no-permission`/`not-found` 页已用 Card 实现 |
| `Skeleton` | `Skeleton` | 等价 |
| `Pagination` | `Pagination` + `PaginationItem`/`PaginationNext`/`PaginationPrevious` | 受控 `page`/`total`/`onPageChange`；antd `showSizeChanger` → 加 `Select` 切每页条数 |
| `Tooltip` | `Tooltip` + `TooltipTrigger`/`TooltipContent` | 等价 |
| `Switch` | `Switch` | 等价 |
| `Checkbox` | `Checkbox` + `CheckboxGroup` | 等价 |
| `Avatar` | `Avatar` | antd `src`/`icon` → HeroUI `AvatarImage`/`AvatarFallback` |

## 关键差异总结（重写时高频踩坑）

1. **受控模型**：HeroUI 的 Modal/Select/Form 全受控（`isOpen`/`value`/`onChange`），antd 半受控（`visible`/`onFinish`）。重写时先写 `useState` 再传 props。
2. **命令式 API 改 hook**：antd `message`/`Modal.confirm` 是命令式函数调用，HeroUI `useToast`/`ConfirmDialog` 是 React 组件/hook——必须在组件内调用，不能在模块顶层。
3. **列定义**：antd `columns` 是 `{title, dataIndex, render}` 数组，HeroUI `TableColumn` 是 `{id, title, cell}` + `TableCollection` 受控 data。`DataGrid` 包装件把 antd `columns` 映射到 HeroUI 列定义。
4. **CSS 主题**：HeroUI 3.2.9 无 `createTheme`，主色墨黑走 `globals.css` 的 `--primary-*` CSS variables，组件自动继承。
5. **Icon**：antd `@ant-design/icons` 已移除，HeroUI 用 `@heroui/icons`（lucide 风格）或 emoji。57 页图标需替换。

## 包装件（src/components/）

- `DataGrid.jsx`：封装 HeroUI `Table` 系列，props 贴近 antd `Table`（`dataSource`/`columns`/`pagination`/`loading`），让 57 页列表页替换成本低
- `PageHeader.jsx`：页面标题 + 操作区，替代 antd `PageHeader`（`@ant-design/pro-layout` 已移除）
- `ConfirmDialog.jsx`：HeroUI `Modal` 确认框，替代 antd `Modal.confirm` 命令式（`open`/`onOk`/`onCancel`/`title`/`content`）
