'use client';
import { useT as useI18nTick } from '@/lib/i18n/i18n';

// 统一搜索/筛选 Card 容器：
// - marginBottom 与下方 DataGrid 留间距（★ 核心诉求）
// - 样式走 CSS 变量（对齐暗色主题），替换历史浅色 fallback
// - children 为各页原有 Input/SelectRoot/Button，事件逻辑不动
// - 透传 style / className（各页可覆盖默认，如更宽输入框、alignItems）
export function SearchForm({ children, style, className }) { useI18nTick();
  return (
    <div
      className={className ? 'search-form-card ' + className : 'search-form-card'}
      style={Object.assign({
        display: 'flex',
        gap: 'var(--space-sm, 8px)',
        flexWrap: 'wrap',
        alignItems: 'center',
        marginTop: 'var(--space-md, 16px)',
        marginBottom: 'var(--space-md, 16px)',
        padding: 'var(--space-md, 16px)',
        border: '1px solid var(--border, #e8e8e8)',
        borderRadius: 'var(--radius, 8px)',
        background: 'var(--surface, var(--bg-secondary, #fafafa))',
      }, style)}
    >
      {children}
    </div>
  );
}
export default SearchForm;
