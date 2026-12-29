# Tasks — 修复两类已归档 change 接受的遗留偏差

## A. relocate-user-center-to-header-drop-admin-nav 遗留（Next.js `src/`）

- [x] A1.1 `src/__tests__/portal-header.test.jsx`：「渲染财务/团队/个人 3 icon」用例追加 `.portal-user-group-btn` 数量断言（3）+ 各 trigger 内 `svg` 存在断言
- [x] A1.2 跑 `npx vitest run src/__tests__/portal-header.test.jsx` 确认新断言通过

- [x] A2.1 `app/globals.css`：删除孤立 `.portal-admin-btn` 块（L295-299）
- [x] A2.2 `app/globals.css`：为 `.portal-user-group-btn` 新增 icon-only 紧凑样式
- [x] A2.3 跑 `npm run build` 确认无样式/构建回归

## B. improve-login-verification-and-context-docs 遗留（v1 `v1/src/`）

- [x] B1.1 `v1/src/components/Verify/SlideCaptcha.js`：`componentDidMount` 拉取 `graph/slide` 渲染真实缺口背景 + 拼图块（state 增 `captchaId`/`bg`/`piece`/`gapX`/`gapY`）
- [x] B1.2 `v1/src/components/Verify/SlideCaptcha.js`：`onDocEnd` 提交 `graph/slide/verify`（`{captchaId, userX}`），按 `res.data.data.valid` 决定 `onVerify`，失败刷新拼图
- [x] B1.3 `v1/src/__tests__/SlideCaptcha.test.js`：mock `graph/slide`/`graph/slide/verify`，断言成功/失败两路径
- [x] B1.4 跑 v1 侧 SlideCaptcha 测试确认通过

- [x] B2.1 `v1/src/pages/SSO.js`：`componentDidMount` 解析 URL 参数存 `this.state.code`，`handleExchange` 读 `this.state.code`，消除重复 `new URLSearchParams`
- [x] B2.2 跑 `v1/src/__tests__/SSO.verify.test.js` 确认仍全绿

- [x] B3.1 `v1/src/pages/SSO.js` `handleExchange` 补回 T7.2 双 claim 迁移注释
- [x] B3.2 跑 `v1/src/__tests__/SSO.verify.test.js` 确认无回归

- [x] B4.1 `docs/superpowers/specs/2026-12-25-improve-login-verification-and-context-docs-design.md` 回填 OQ-1（自建滑动拼图选型理由）
- [x] B4.2 同文档回填 OQ-2（token 阈值 / verify_type 触发条件策略）

## C. 全量验证

- [x] C.1 Next.js `npm test` 全绿（14 文件 / 53 tests）
- [x] C.2 Next.js `npm run build` 通过
- [x] C.3 v1 侧测试（SSO.verify + SlideCaptcha）全绿（9 文件 / 151 tests）
- [x] C.4 人工核对：门户 3 icon 渲染、CSS 无孤立类、v1 滑动验证经后端核验（apigate `/graph/slide` 加 POST 路由，`go build` 通过）
