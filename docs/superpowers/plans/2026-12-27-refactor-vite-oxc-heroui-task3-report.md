# Task 3 — 壳层 + 设计体系 + 高频组件映射表

change: refactor-vite-oxc-heroui · task: 3
状态: DONE · commit: （见 git log）

## 交付物清单

| 文件 | 职责 |
|---|---|
| `.unslop/context.md` | unslop 设计 token 落地决策（墨黑 #1a1a1a 主色、克制间距/圆角/阴影/字体节奏） |
| `app/globals.css` | 墨黑商务 design token（`--primary-*` 色阶、`--text-*`/`--bg-*`/`--space-*`/`--radius-*`/`--shadow-*`/`--font-*`）+ 基础排版 |
| `src/theme/heroTheme.js` | HeroUI 主题 token 模块（HERO_THEME 常量 + HERO_COLOR_MAP）；HeroUI 3.2.9 无 `createTheme`/`ThemeProvider`，主题经 CSS variables 覆盖 |
| `docs/superpowers/component-mapping.md` | antd → HeroUI 高频组件映射表（Button/Input/Select/Modal/Tag/Table/Form/Card 等）+ 5 大关键差异（受控模型、命令式改 hook、列定义、CSS 主题、图标替换） |
| `src/components/DataGrid.jsx` | 列表表格包装件：封装 HeroUI `TableRoot/TableHeader/TableBody/TableRow/TableCell` + `Pagination` + `Spinner`，props 贴近 antd（`dataSource`/`columns`/`pagination`/`loading`/`rowKey`/`onRow`） |
| `src/components/PageHeader.jsx` | 页头包装件：标题 + 副标题 + 操作区（替代 antd `@ant-design/pro-layout` 的 `PageHeader`，pro-layout 已移除） |
| `src/components/ConfirmDialog.jsx` | 确认框包装件：HeroUI `ModalRoot/ModalBody/ModalFooter` 受控 + `useConfirm` hook（替代 antd `Modal.confirm` 命令式） |

## HeroUI 3.2.9 实际 API（关键发现）

- **无 `createTheme`/`ThemeProvider`/`themes`**：`require('@heroui/react')` 仅导出 `useTheme`（hook 读当前主题），无 JS theme 对象
- 主题覆盖走 **CSS variables**（`app/globals.css` 的 `--primary-*`），HeroUI 组件自动继承
- **Radix 复合组件模式**：Modal 用 `ModalRoot`+`ModalBody`/`ModalFooter`（非 `<Modal isOpen>` 单一组件）；Table 用 `TableRoot`+`TableHeader`/`TableBody`；Select 用 `SelectRoot`+`SelectTrigger`/`SelectValue`/`SelectPopover`
- 顶层仍导出简写名 `Modal`/`Table`/`Button`/`Card`/`Spinner` 等（function 类型），但复合子组件（`ModalBody` 等）需显式 import

## 构建验证

`npx next build` 通过（8 路由，Middleware 34.1kB）：
```
Route (app)         Size  First Load JS
┌ ○ /               414 B  102 kB
├ ○ /_not-found     133 B  102 kB
├ ○ /login          599 B  103 kB
├ ○ /manage         396 B  102 kB
├ ○ /no-permission  1.3 kB 139 kB
└ ○ /sso            3.65 kB 143 kB
ƒ Middleware        34.1 kB
```
新组件（DataGrid/PageHeader/ConfirmDialog）引入后无新编译错误。

## 遗留风险 / 注意

1. **HeroUI `Modal` 顶层 vs `ModalRoot`**：`require('@heroui/react').Modal` 是 function（顶层简写），但 `ConfirmDialog` 用了 `ModalRoot`（复合根）。需后续在真实页面渲染时验证 `ModalRoot` 的 `isOpen`/`onOpenChange` 受控行为符合预期（Radix Dialog 语义）
2. **DataGrid 客户端分页**：当前是客户端切片分页（`dataSource` 全量 + `pageSize` 切片）；服务端分页场景（`useQuery` 按页码拉取）需在重写时把 `pagination` 改为受控 `page`/`total` 透传
3. **Icon 替换未覆盖**：antd `@ant-design/icons` 已移除，57 页图标需换 `@heroui/icons`（lucide）或 emoji——Task 4 各域重写时逐页处理
4. **`useConfirm` 返回的 `state` 可能为 null**：消费方需 `state && <ConfirmDialog {...state} />` 条件渲染

## 下一步（Task 4）

57 页按 8 域重写，每页：`'use client'` 函数组件 + hooks + HeroUI + React Query，
import `DataGrid`/`PageHeader`/`ConfirmDialog` 包装件（降低逐页心智负担），颜色走 `var(--*)` token。
