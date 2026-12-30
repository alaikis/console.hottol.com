# Proposal — 门户品牌字 i18n 白名单

## 问题背景

门户已接入 Laker 多语言机制（`src/lib/i18n`：`t()`/`useT()` + DOM 桥接 MutationObserver
`domTranslator.js`）。**首页 `app/(portal)/page.jsx` 的静态文案已全部走 `i18nText()`（= `t()`），
用户名等动态数据已正确分离，无需改动**。

实际缺口只在**品牌字**：

1. **品牌字未加白名单**：`src/components/PortalHeader.jsx:140-142` 的 `H` / `HOTTOL` /
   `IAM Portal` 是字面量。DOM 桥接层（`domTranslator.js:19` `LETTER_RE` 匹配英文字母）会把
   它们当可翻译文本发给 Laker——查无译文时原样返回（行为正确），但产生无谓远程查询，
   且品牌名作为专有名词本不应进入翻译流。
2. **SSO 落地页品牌**：`app/(public)/sso/page.jsx:205-206` 的 `H` / `HOTTOL` 同样无白名单
   （「河图洛书 · 云平台管理控制台」已走 `i18nText()`）。
3. **开发者中心 hero 品牌**：`app/(portal)/(grant)/developer/page.jsx:204` 的
   `HOTTOL OPEN PLATFORM` 同样无白名单。

> 注：`v1/`（Vite 代）为已死备份，路由与渲染均不在当前 Next.js 应用内，本次不碰。
> 动态数据（用户名、订单号、金额）与静态文案的分离在首页已实现，本 change 不重复处理。

## 目标

- 品牌字（`H`、`HOTTOL`、`IAM Portal`、`HOTTOL OPEN PLATFORM`）加 `translate="no"` +
  `data-no-translate` 白名单（`domTranslator.js:32` 的 `shouldSkipNode` 已识别这两个标记），
  排除出 Laker 翻译范围，专有名词保持原样。
- 回归验证：`npm test` + `npm run build`；切换语言后品牌原样、页面其余文案随语言切换不变。

## 范围

- `src/components/PortalHeader.jsx`：品牌 `a.portal-brand` 加白名单属性（子节点 span 自动被
  `shouldSkipNode` 的父链检查覆盖）。
- `app/(public)/sso/page.jsx`：品牌区容器加白名单属性。
- `app/(portal)/(grant)/developer/page.jsx`：hero eyebrow 的品牌 span 加白名单属性。
- 回归验证：`npm test` + `npm run build`。

## 非目标

- 不修改 `v1/` 代（已死备份）。
- 不引入本地翻译字典或新 i18n 依赖；沿用现有 Laker 远程机制。
- 不改 `domTranslator.js` 的 `shouldSkipNode` 逻辑（白名单机制已存在，只加属性）。
- 不翻译用户名、订单号、金额等动态数据。
- 不改动 Laker 后端服务与 `/op/open/language/list` 接口。
