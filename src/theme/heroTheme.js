// heroTheme.js — HeroUI 3.2.9 主题 token（墨黑商务）
// HeroUI 3.2.9 无 createTheme/ThemeProvider（require('@heroui/react') 仅导出 useTheme），
// 主题覆盖走 CSS variables（app/globals.css 的 --primary-* 系列）+ 本模块导出 token 常量。
// 57 页重写时高频组件颜色统一引用本模块 token，不写死色值。

// 主色：墨黑（替代 antd #1677ff）
export const HERO_THEME = {
  // 主色阶（映射 globals.css --primary-*）
  primary: {
    50: '#f5f5f5',
    100: '#e8e8e8',
    200: '#cccccc',
    300: '#999999',
    400: '#666666',
    500: '#4d4d4d',
    600: '#333333',
    700: '#1a1a1a', // 主色实底（主按钮/链接）
    800: '#141414',
    900: '#0a0a0a',
    foreground: '#fafafa',
    hover: '#333333',
  },

  // 中性色阶
  neutral: {
    text: '#171717',
    textSecondary: '#525252',
    textTertiary: '#737373',
    border: '#d4d4d4',
    bg: '#ffffff',
    bgSecondary: '#fafafa',
    bgTertiary: '#f5f5f5',
  },

  // 语义色
  semantic: {
    success: '#16a34a',
    warning: '#d97706',
    danger: '#dc2626',
    info: '#2563eb',
  },

  // 间距（4px 基线）
  space: { xs: 4, sm: 8, md: 16, lg: 24, xl: 40 },

  // 圆角（克制，最大 8px）
  radius: { sm: 4, md: 6, lg: 8 },

  // 阴影（克制，避免发光）
  shadow: {
    sm: '0 1px 2px rgba(0,0,0,0.04)',
    md: '0 4px 8px rgba(0,0,0,0.08)',
    lg: '0 8px 24px rgba(0,0,0,0.12)',
  },

  // 字号
  fontSize: { sm: 12, md: 14, lg: 16, xl: 20 },
};

// HeroUI 组件 color 属性映射（antd → HeroUI）
// antd Button type="primary" → HeroUI Button color="primary"（CSS var 覆盖为墨黑）
// antd 主色 #1677ff → 全局 CSS var --primary-* 已覆盖，HeroUI 组件经 CSS 继承
export const HERO_COLOR_MAP = {
  // 主按钮/链接：HeroUI color="primary"，经 globals.css --primary-* 渲染为墨黑
  primary: 'primary',
  // 次级：HeroUI color="secondary" 或 variant="flat"
  default: 'default',
  // 危险操作：color="danger"
  danger: 'danger',
  // 成功：color="success"
  success: 'success',
};

export default HERO_THEME;
