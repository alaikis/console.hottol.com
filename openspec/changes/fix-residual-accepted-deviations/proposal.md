# Proposal — 修复两类已归档 change 接受的遗留偏差

## 问题背景

两个已归档 change 在 verify 阶段各遗留了一批「接受偏差」的非阻断项（impetus-review 门禁 WARN 中被记为可接受、留后续处理）：

- **`relocate-user-center-to-header-drop-admin-nav`**（verify 报告 #4/#6）
  - #4：`src/__tests__/portal-header.test.jsx` 的「渲染 3 个用户中心 icon 按钮」用例仅断言 3 个 `aria-label`（财务/团队/个人）存在，**未真实断言各 trigger 渲染的 lucide icon**（若 `USER_GROUP_ICONS` 映射缺失退化为 Globe 也捕获不到）
  - #6：`app/globals.css:295` 的 `.portal-admin-btn` 对应 DOM 类已随「管理区」dropdown 删除不复存在，成为**孤立样式**；新增 `.portal-user-group-btn` 无专属 CSS
- **`improve-login-verification-and-context-docs`**（verify 报告 I-5 + I-11/12/13）
  - I-5：`v1/src/components/Verify/SlideCaptcha.js` 滑动验证**纯前端阈值判定**（`currentX >= maxMove*0.9`），未对接后端 `/graph/slide`（GET，拉取拼图素材 + captchaId）+ `/graph/slide/verify`（POST，`{captchaId, userX}` 核验）；可被绕过
  - I-11：`v1/src/pages/SSO.js` 的 `componentDidMount` 与 `handleExchange` **重复 `new URLSearchParams` 解析**
  - I-12：`handleExchange` 中 **~6 行 T7.2 双 claim 迁移注释被删**（逻辑保留，注释丢失）
  - I-13：design 文档开放问题 **OQ-1（滑动验证码选型）/ OQ-2（token 阈值）未回填**

## 目标

在一个 change 内统一闭环这批非阻断遗留项，使两个已归档 change 的「接受偏差」可被后续变更正式关闭。

## 范围

### A. relocate-user-center 遗留（Next.js 代 `src/`）
- [A1] `src/__tests__/portal-header.test.jsx`：补强「渲染 3 icon」用例，真实断言 3 个 `.portal-user-group-btn` trigger 内的 lucide icon（`svg`）存在，而非仅 aria-label
- [A2] `app/globals.css`：删除孤立 `.portal-admin-btn` 块；为 `.portal-user-group-btn` 增加紧凑居中样式（icon-only 触发器）

### B. improve-login-verification 遗留（v1 代 `v1/src/`）
- [B1] `v1/src/components/Verify/SlideCaptcha.js`：接入后端核验 —— `componentDidMount` 拉取 `/graph/slide` 渲染真实缺口背景/拼图块；`onDocEnd` 将前端拖到的 `userX` 提交 `/graph/slide/verify`，按返回 `res.data.data.valid` 决定成功/失败（失败则刷新拼图重试）
- [B2] `v1/src/pages/SSO.js`：`componentDidMount` 解析 URL 参数后存到 `that.state.code`，`handleExchange` 直接读 `that.state.code`，消除重复 `new URLSearchParams`
- [B3] `v1/src/pages/SSO.js` `handleExchange` 的 `system/user/current` 分支补回 T7.2 双 claim 迁移注释（`tenant_id` 优先、`merchant_id` 兜底、已切换租户不覆盖）
- [B4] `docs/superpowers/specs/2026-12-25-improve-login-verification-and-context-docs-design.md`：回填开放问题 OQ-1（已选定自建滑动拼图，非开源组件）/ OQ-2（token 阈值策略）

## 非目标（Out of Scope）

- 不实现 `/manage/*` 路由级 superUser 守卫、不填 `/manage` 落地页占位（relocate 的后续项，本 change 不含）
- 不引入第三方滑动验证组件（自建 + 后端核验）
- 不改 apigate 后端 `/graph/slide` 契约（已存在，前端对齐即可）
- 不改租户/语言/头像 dropdown 行为

## 验收标准

1. [A1] `portal-header.test.jsx` 3 icon 用例新增 icon 渲染断言，`npm test` 全绿
2. [A2] `app/globals.css` 无 `.portal-admin-btn`；`.portal-user-group-btn` 有专属样式；`npm run build` 通过
3. [B1] `v1/src/components/Verify/SlideCaptcha.js` 经 `graph/slide` + `graph/slide/verify` 后端核验，`v1` 测试全绿
4. [B2/B3] `SSO.verify.test.js` 仍全绿；`handleExchange` 读 `state.code` 且含 T7.2 注释
5. [B4] design 文档含 OQ-1/OQ-2 回填段落
6. 全量 `npm test`（Next.js `src/`）与 `v1` 侧 `npm test`（若独立）均通过；`npm run build` 通过
