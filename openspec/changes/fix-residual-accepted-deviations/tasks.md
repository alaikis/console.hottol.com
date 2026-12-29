# Tasks — 修复两类已归档 change 接受的遗留偏差

## A. relocate-user-center-to-header-drop-admin-nav 遗留（Next.js `src/`）

- [x] A1.1 `src/__tests__/portal-header.test.jsx`：「渲染财务/团队/个人 3 icon」用例追加 `.portal-user-group-btn` 数量断言（3）+ 各 trigger 内 `svg` 存在断言
- [x] A1.2 跑 `npx vitest run src/__tests__/portal-header.test.jsx` 确认新断言通过

- [x] A2.1 `app/globals.css`：删除孤立 `.portal-admin-btn` 块（L295-299）
- [x] A2.2 `app/globals.css`：为 `.portal-user-group-btn` 新增 icon-only 紧凑样式
- [x] A2.3 跑 `npm run build` 确认无样式/构建回归

## B. improve-login-verification-and-context-docs 遗留（v1 `v1/src/`）

- [x] B1.1 `v1/src/components/Verify/SlideCaptcha.js`：`componentDidMount` 拉取 `graph/slide` 渲染真实缺口背景 + 拼图块（state 增 `captchaId`/`bg`/`piece`/`gapY`/`loading`/`loadError`；gapX 不下发）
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

## D. Review 修复（impetus-review FAIL → 回 build 修复）

- [x] D1（HIGH）`userX` 改字符串提交：`SlideCaptcha.js` 提交 `userX: String(userX)`；后端 `SlideVerify` 用 `params["userX"].(string)` 断言
- [x] D2（HIGH）`/graph/slide` 响应去掉 `gapX`（答案不下发）；`SlideVerify` 成功后 `Del(captchaId)` 消费缺口坐标防重放；`views/sign.tpl` 同步去掉 gapX 依赖（改后端核验判定）
- [x] D3（MEDIUM）`userX` 换算基准改为轨道宽（`currentX / trackWidth * 300`），与拼图定位一致
- [x] D4（MEDIUM）渲染几何：轨道高 160px（300x160 等比）、`backgroundSize: 100% 100%`、拼图块 `top` 按 `gapY/160` 定位、拼图块随 `currentX` 移动
- [x] D5（MEDIUM）A1 测试补 `aria-label` 断言 + 3 个 svg 互不相同断言（防 Globe 兜底退化）
- [x] D6（MEDIUM）B1 测试 mock 模拟后端字符串契约（非字符串返回 406）+ 无 gapX 响应 + 加载失败用例
- [x] D7（MEDIUM）I-11 真正去重：URL 参数只在构造函数解析一次（code/verify_type/redirectUrl 全进 state）
- [x] D8（MEDIUM）加载失败态 `loadError`：禁止拖动、不提交空 captchaId、可点击重试
- [x] D9（LOW）B4 文档措辞：Canvas → DOM `<img>`/CSS 背景渲染
- [x] D10（LOW）冗余清理：删未使用 `antd` 导入、自赋值；`gapY` 接入渲染
- [x] D11 全量验证：Next.js 53/53 + next build 通过；v1 152/152；apigate `go build` 通过

## E. Review 二次修复（第二次 FAIL → 回 build）

- [x] E1（HIGH）`views/sign.tpl` 提交 `userX: String(verifyState.slideUserX)`（补上次遗漏的同源点）
- [x] E2（HIGH）`SlideVerify` 失败也 `Del(captchaId)` + `Del(slide_piece_y:…)`（一次性消费，防同一 captchaId 枚举 userX）
- [x] E3（MEDIUM）`sign.tpl` `slideDrag.moved` 跟踪：未拖动不允许提交（提示「请先拖动滑块」），`aligned` 不再只写不读
- [x] E4（MEDIUM）新增后端回归测试 `controllers/base/slide_captcha_test.go`（响应不含 gapX / userX 字符串契约 / 容差判定）
- [x] E5（LOW）`SlideCaptcha.js` 失败后保留「验证失败，点击重试」文案（不再立即 loadSlide 覆盖）+ 点击重试
- [x] E6（LOW）`loadSlide` 加 `_unmounted` 卸载保护
- [x] E7（LOW）`GraphController` 注释改准确（DOM `<img>`/CSS，非 Canvas）+ 失败/成功都清理 `slide_piece_y`
- [x] E8（LOW）openspec `design.md` / 技术设计文档 §3.6 措辞同步（HttpPost、无 gapX、非 Canvas）
- [x] E9（LOW）`SlideCaptcha.test.js` 显式断言响应无 gapX + 拼图起点 0 + 点击重试路径
- [x] E10 全量验证：Next.js 53/53 + next build 通过；v1 152/152；apigate `go build` + `go test -vet=off ./controllers/base/` 通过

## F. Review 三次修复（第三次 WARN → 回 build）

- [x] F1（MEDIUM）一次性消费契约控制器级回归：抽出 `slideVerifyCore(userX, gapStored)` 纯函数，锁定「缺口过期/类型异常不消费；失败/成功路径必须 consumed」；新增 `TestSlideVerifyCoreConsumesCaptcha`
- [x] F2（MEDIUM）`/graph/slide` 与 `/graph/slide/verify` 按客户端 IP 滑动窗口限流（`slideRateLimited` + `RedisUtil.IncrEx`，每 IP 60s ≤10 次，Redis 异常 fail-open）
- [x] F3（LOW）`SlideCaptcha.js` `onDocEnd` 未真正拖动（`currentX<=0`）不提交核验、不消费 captchaId；新增测试用例锁定
- [x] F4（LOW）`loadSlide` 请求序号 `_slideReqId` 防竞态（快速重试时旧响应不覆盖新素材）
- [x] F5（LOW）`SlideVerify` 失败路径两次 `Del` 检查错误并 `logs.Error`（与成功路径一致）
- [x] F6（LOW）技术设计文档 L84/L88/L113 措辞与最终实现同步（失败保留文案点击重试、成功/失败均 Del 清理 piece_y、mock 响应无 gapX）
- [x] F7（LOW）`SlideCaptcha.test.js` gapX 断言由未 await 的浮空 Promise 改为直接断言 mock 构造的响应；新增「未拖动不提交」用例
- [x] F8（LOW）`sign.tpl` `stopSlideDrag`：`slideDrag.moved` 且 `slideUserX > 0` 才允许提交（拖回起点不消费 captchaId），`resetSlideSlider`/`loadSlidePuzzle` 复位 `moved`
- [x] F9 全量验证：Next.js 53/53 + next build 通过；v1 153/153；apigate `go build` + `go test -vet=off ./controllers/base/`（含新 TestSlideVerifyCoreConsumesCaptcha）通过
