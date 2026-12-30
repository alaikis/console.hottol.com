# Design — 门户品牌字 i18n 白名单（高层）

## 架构决策

### 决策 1：复用已有 DOM 桥接白名单机制，零新增代码路径

`domTranslator.js:28-36` 的 `shouldSkipNode` 已实现：沿父链向上检查，节点或其祖先携带
`translate="no"` **或** `data-no-translate` 即整棵子树跳过翻译扫描。本 change 只需给品牌
容器节点加属性，不加任何新机制。

### 决策 2：白名单加在品牌**容器**而非每个文字节点

- `PortalHeader.jsx:139` 的 `a.portal-brand` 是品牌区根节点，在其上打标即可覆盖内部
  `H` / `HOTTOL` / `IAM Portal` 三个 span（`shouldSkipNode` 向上遍历祖先）。
- SSO 页 `app/(public)/sso/page.jsx:204` 的品牌区 `<div style={{textAlign:'center'...}}>` 打标，
  覆盖 `H` 方块与 `HOTTOL` h1（「河图洛书 · 云平台管理控制台」在品牌区**外**，已走
  `i18nText()`，不受影响）。
- 开发者中心 `app/(portal)/(grant)/developer/page.jsx:204` 的 eyebrow `<span>` 打标
  （hero eyebrow 容器 `dev-hero-eyebrow` 内含 Code2 图标 + 品牌文字，图标在 SKIP_TAGS
  的 SVG 内本就跳过，打 span 即可）。

### 决策 3：双标记（`translate="no"` + `data-no-translate`）

`shouldSkipNode` 两个都认（OR 关系），两个都加以保证语义完整（W3C `translate` 属性 +
项目自有 `data-*` 约定），与 `domTranslator.js` 注释的既有机制对齐。

## 数据流

```
React 渲染品牌节点（带 translate="no" + data-no-translate）
        │
        ▼
domTranslator.startDomTranslator() 的 MutationObserver 扫描 document.body
        │
        ▼
shouldSkipNode(品牌子树) → 命中 translate="no" / data-no-translate → 跳过
        │
        ▼
品牌字永不进入 Laker 翻译批处理队列（无远程查询、无自我触发循环）
```

## 风险

- 白名单若误加到普通文案容器 → 该容器内所有文案不被翻译。本次只加在纯品牌容器
  （PortalHeader 品牌区根 / SSO 品牌区 / dev eyebrow），均已核实容器内不含待翻译文案。
- `translate="no"` 是 W3C 标准属性，浏览器原生翻译引擎也会尊重，无副作用。
- 不影响 `t()` 显式调用路径（显式 `i18nText()` 不经过 DOM 桥接）。

## 测试策略

- `npm test`：现有 vitest 用例全绿（PortalHeader 既有测试不依赖品牌节点翻译行为）。
- `npm run build`：Next.js 构建通过。
- 人工核对：切英文后 `HOTTOL` / `IAM Portal` 原样，其余文案（Header 菜单、首页、SSO）
  正常切换；切回中文恢复。
