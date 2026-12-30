---
change: i18n-portal-home-and-brand
design-doc: docs/superpowers/specs/2026-12-30-i18n-portal-home-and-brand-design.md
base-ref: a743a9f8775876fee91774471fa8191e1c3e5a3b
archived-with: 2026-12-30-i18n-portal-home-and-brand
---

# i18n 品牌白名单 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 给门户 3 处品牌容器加 `translate="no"` + `data-no-translate` 双标记，使品牌字（H/HOTTOL/IAM Portal/HOTTOL OPEN PLATFORM）排除出 Laker DOM 桥接翻译范围。

**Architecture:** 复用 `domTranslator.js:28-36` 既有 `shouldSkipNode` 白名单机制（沿父链检查 `translate="no"`/`data-no-translate`），在品牌容器节点打标，覆盖内部所有文字子节点。零新增代码路径，不改 DOM 桥接逻辑。

**Tech Stack:** Next.js 15 App Router + React 19 + Laker i18n（`src/lib/i18n`）。

## Global Constraints

- 不改 `src/lib/i18n/domTranslator.js`（只加属性）。
- 不碰 `v1/` 代（已死备份）。
- 不翻译用户名、订单号、金额等动态数据；首页静态文案已全覆盖，不动。
- 白名单只打在**纯品牌容器**上（容器内无待翻译文案），避免误伤普通文案。

archived-with: 2026-12-30-i18n-portal-home-and-brand
---

### Task 1: PortalHeader 品牌白名单

**Files:**
- Modify: `src/components/PortalHeader.jsx:139`（`<a className="portal-brand" ...>`）

**Interfaces:**
- Consumes: 既有 `shouldSkipNode`（`domTranslator.js`）
- Produces: `a.portal-brand` 带 `translate="no"` + `data-no-translate`

- [ ] **Step 1: 给 `a.portal-brand` 加双标记**

```jsx
<a href="/" className="portal-brand" translate="no" data-no-translate>
  <span className="portal-brand-mark">H</span>
  <span className="portal-brand-name">HOTTOL</span>
  <span className="portal-brand-sub">IAM Portal</span>
</a>
```

- [ ] **Step 2: 跑测试确认不回归**

Run: `npm test`
Expected: PASS（PortalHeader 既有用例全绿）

- [ ] **Step 3: 勾选 tasks.md A1**

archived-with: 2026-12-30-i18n-portal-home-and-brand
---

### Task 2: SSO 落地页品牌白名单

**Files:**
- Modify: `app/(public)/sso/page.jsx:204`（品牌区 `<div style={{textAlign:'center'...}}>`）

**Interfaces:**
- Consumes: 既有 `shouldSkipNode`
- Produces: 品牌区 div 带双标记；「河图洛书 · 云平台管理控制台」在品牌区外（`:207` 已 `i18nText()`）不受影响

- [ ] **Step 1: 给品牌区 div 加双标记**

```jsx
<div style={{ textAlign: 'center', padding: 'var(--space-lg, 24px) var(--space-lg, 24px) 0' }} translate="no" data-no-translate>
  <div style={{ width: 48, height: 48, ... }}>H</div>
  <h1 style={{ margin: 0, fontSize: 'var(--font-size-xl, 20px)', ... }}>HOTTOL</h1>
</div>
```

> 注：`:207` 的 `<p>{i18nText("河图洛书 · 云平台管理控制台")}</p>` 保持在品牌区 div **外**（现状已在外，勿移入品牌区，否则该文案被白名单跳过）。

- [ ] **Step 2: 跑测试确认不回归**

Run: `npm test`
Expected: PASS

- [ ] **Step 3: 勾选 tasks.md A2**

archived-with: 2026-12-30-i18n-portal-home-and-brand
---

### Task 3: 开发者中心 hero 品牌白名单

**Files:**
- Modify: `app/(portal)/(grant)/developer/page.jsx:204`（hero eyebrow 内品牌 `<span>HOTTOL OPEN PLATFORM</span>`）

**Interfaces:**
- Consumes: 既有 `shouldSkipNode`
- Produces: eyebrow 品牌 span 带双标记；标题/描述（`:206-208`）已 `i18nText()` 不受影响

- [ ] **Step 1: 给 eyebrow 品牌 span 加双标记**

```jsx
<span translate="no" data-no-translate>HOTTOL OPEN PLATFORM</span>
```

- [ ] **Step 2: 跑构建确认无回归**

Run: `npm run build`
Expected: PASS（next build 通过）

- [ ] **Step 3: 勾选 tasks.md A3**

archived-with: 2026-12-30-i18n-portal-home-and-brand
---

### Task 4: 全量验证

**Files:**
- 无改动（纯验证）

- [ ] **Step 1: 跑 `npm test` 全绿**

Run: `npm test`
Expected: 全部用例通过

- [ ] **Step 2: 跑 `npm run build` 通过**

Run: `npm run build`
Expected: 构建成功

- [ ] **Step 3: 人工核对（切语言后品牌原样、其余随语言）**

勾选 tasks.md B1/B2/B3。

archived-with: 2026-12-30-i18n-portal-home-and-brand
---

## 最终 build 提交

完成所有 task、实现 Review 窗口（build_pause: review-pending）通过后，按 `impetus/reference/commit-convention.md` 做一次 change 级 build 提交（issue_id 为 null 时留在工作区由用户处理，不自动提交）。不得按 task 反复提交。
