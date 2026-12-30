---
impetus_change: i18n-portal-home-and-brand
role: technical-design
canonical_spec: openspec
archived-with: 2026-12-30-i18n-portal-home-and-brand
status: final
---

# 门户品牌字 i18n 白名单 — 技术设计

## 1. 背景与现状

门户已接入 Laker 多语言机制（`src/lib/i18n/i18n.js`：`t()`/`useT()` + `public/vendor/laker-translation.iife.js` +
DOM 桥接 `src/lib/i18n/domTranslator.js`）。探索确认：

- **首页 `app/(portal)/page.jsx` 静态文案已全部接 `i18nText()`**（= `t()` 别名，`:2` import）：
  问候语（`:118-127`）、指标卡（`:233-266`）、快捷操作（`:268-273`）、面板标题、空态、订单/交易行。
  动态数据已正确分离：用户名 `userName`（`:114`，`staf.nickName`/JWT claims）、订单号、金额不进 `t()`。
  → **首页无需改动**。
- **品牌字无白名单**，会被 DOM 桥接 `LETTER_RE`（`domTranslator.js:19`）匹配进翻译扫描：
  - `src/components/PortalHeader.jsx:140-142`：`H` / `HOTTOL` / `IAM Portal`
  - `app/(public)/sso/page.jsx:205-206`：`H` 方块 / `HOTTOL` h1
  - `app/(portal)/(grant)/developer/page.jsx:204`：`HOTTOL OPEN PLATFORM`

## 2. 机制：DOM 桥接白名单（零新增代码路径）

`domTranslator.js:28-36` `shouldSkipNode` 已实现白名单：

```js
function shouldSkipNode(node) {
  var el = node && node.nodeType === 1 ? node : node && node.parentNode;
  while (el && el.nodeType === 1) {
    if (SKIP_TAGS[el.tagName]) return true;
    if (el.getAttribute && (el.getAttribute('translate') === 'no' || el.hasAttribute('data-no-translate'))) return true;
    el = el.parentNode;
  }
  return false;
}
```

- 沿父链向上遍历，节点**或其祖先**携带 `translate="no"` **或** `data-no-translate` 即整棵子树跳过。
- 因此白名单**打在品牌容器**上即可覆盖内部所有文字节点，无需逐节点标记。

## 3. 改动点位（3 处，容器级双标记）

| 文件 | 行 | 容器 | 覆盖 | 容器内是否含待翻译文案 |
|------|----|----|------|------------------|
| `src/components/PortalHeader.jsx` | 139 | `<a className="portal-brand" ...>` | `H`/`HOTTOL`/`IAM Portal` span（140-142） | 否（纯品牌） |
| `app/(public)/sso/page.jsx` | 204 | 品牌区 `<div style={{textAlign:'center'...}}>` | `H` 方块 + `HOTTOL` h1（205-206） | 否（「河图洛书 · 云平台管理控制台」在品牌区**外**，207 已 `i18nText()`） |
| `app/(portal)/(grant)/developer/page.jsx` | 204 | hero eyebrow 容器内的品牌 `<span>` | `HOTTOL OPEN PLATFORM`（204） | 否（Code2 图标在 SKIP_TAGS 的 SVG 内本已跳过；`开放平台 · 开发者中心` 在 206 已 `i18nText()`） |

每处加：`translate="no"` + `data-no-translate`（W3C 标准属性 + 项目 `data-*` 约定，双标记保证语义完整）。

## 4. 测试策略

- `npm test`：PortalHeader 既有用例不回归（白名单不改变 `t()` 显式路径行为）。
- `npm run build`：Next.js 构建通过。
- 人工：切英文 → `HOTTOL`/`IAM Portal`/`HOTTOL OPEN PLATFORM` 原样，其余文案随语言；切回中文恢复。

## 5. 风险

- 白名单若误加到含待翻译文案的容器会导致该容器不被翻译。已逐点核实容器内无待翻译文案。
- `translate="no"` 为 W3C 标准，浏览器原生翻译引擎同样尊重，无副作用。
- 不影响 `t()` 显式调用路径（显式 `i18nText()` 不经过 DOM 桥接）。

## 6. 非目标

- 不修改 `v1/`（已死备份）。
- 不引入本地翻译字典 / 新 i18n 依赖。
- 不改 `domTranslator.js` 逻辑（只加属性）。
- 不翻译用户名、订单号、金额等动态数据。
- 不改 Laker 后端与 `/op/open/language/list`。
