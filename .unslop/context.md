# unslop 设计体系上下文

change: refactor-vite-oxc-heroui · Task 3.1
记录设计 token 落地决策（克制风格，去装饰性）

## 核心原则

unslop 风格：去装饰性渐变 / 发光 / 噪声 badge / 全篇粗体，统一 spacing / type / color 角色，克制圆角与阴影。

## 落地决策

### 1. 主色：墨黑 #1a1a1a（替代 antd #1677ff）

- `app/globals.css` 的 `--primary` 系列 CSS variables 映射 HeroUI 组件 primary 色阶
- **HeroUI 3.2.9 无 `ThemeProvider`/`createTheme`**（`require('@heroui/react')` 仅导出 `useTheme`）
- 主题覆盖走 **CSS variables**（`--primary-*`）而非 JS theme 对象
- 主按钮 / 链接墨黑实底，hover `#333333`，foreground `#fafafa`

### 2. 中性色阶（克制灰阶）

| token | 值 | 用途 |
|---|---|---|
| `--text-primary` | #171717 | 正文 |
| `--text-secondary` | #525252 | 次级文本 |
| `--text-tertiary` | #737373 | 占位/禁用 |
| `--border` | #d4d4d4 | 描边 |
| `--bg-primary` | #ffffff | 卡片底 |
| `--bg-secondary` | #fafafa | 页头底 |
| `--bg-tertiary` | #f5f5f5 | 表格交替行 |

### 3. 间距节奏（4px 基线）

`--space-xs/sm/md/lg/xl` = 4/8/16/24/40px。页面内容区 padding `--space-lg`（24px），卡片内 `--space-md`（16px）。

### 4. 圆角（克制，最大 8px）

`--radius-sm/md/lg` = 4/6/8px。按钮/输入框 `--radius-md`（6px），卡片 `--radius-lg`（8px）。避免大圆角。

### 5. 阴影（克制，避免发光）

`--shadow-sm/md/lg` 低透明度（0.04/0.08/0.12），仅卡片与弹层用 `--shadow-md`，避免全页发光。

### 6. 字体节奏（unslop：层级清晰）

- 避免全篇粗体：正文 `--font-weight-regular`（400），标题 `--font-weight-semibold`（600）
- `h1/h2/h3/h4` 统一 `font-weight: 600; letter-spacing: -0.01em`（`globals.css` 已设）
- 字号 `--font-size-sm/md/lg/xl` = 12/14/16/20px

## 落地文件

- `app/globals.css`：全部 token + 基础排版（`*` box-sizing、body 字体栈、h1-h4 权重、a 链接色）
- HeroUI 组件经 CSS variables 继承墨黑主色（无 JS theme 对象）

## 后续（Task 4 起）

- 57 页重写时统一用 `var(--space-*)` / `var(--radius-*)` / `var(--text-*)`，不写死色值
- 高频组件包装件（DataGrid/PageHeader/ConfirmDialog）props 贴近 antd 语义，颜色走 token
