---
impetus_change: fix-residual-accepted-deviations
role: technical-design
canonical_spec: openspec
archived-with: 2026-12-30-fix-residual-accepted-deviations
status: final
---

# Design — 修复两类已归档 change 接受的遗留偏差（技术设计）

## 1. 目标

在一个 change 内统一闭环两个已归档 change 在 verify 阶段记为「接受偏差」的非阻断遗留项：
- **relocate-user-center**：#4（测试未真实断言 3 个 lucide icon）、#6（孤立 `.portal-admin-btn` CSS + `.portal-user-group-btn` 无样式）
- **improve-login-verification**：I-5（SlideCaptcha 未接后端核验）、I-11（重复 `new URLSearchParams`）、I-12（T7.2 注释缺失）、I-13（设计文档开放问题未回填）

## 2. 关键决策（已与用户确认）

### 2.1 B1 SlideCaptcha 接后端：选「方案 B — 后端加 POST 路由」

- **apigate 改动**（跨仓库 `E:\workspace\apigate.hottol.com`）：
  - `controllers/base/GraphController.go:1123` 注释 `// @router /graph/slide [get]` → `// @router /graph/slide [get, post]`
  - 重新生成路由（`bee gen routers` 或手动同步 `routers/commentsRouter.go` L811-818 的 `AllowHTTPMethods` 为 `["get","post"]`）
  - `SlideCaptcha()` 方法体不变（不依赖请求体，POST 拉取时忽略 body）
- **v1 前端改动**（`E:\workspace\web.hottol.com\v1`）：
  - `v1/src/components/Verify/SlideCaptcha.js` 用现有 `HttpPost('graph/slide', {})` 拉素材（**无需新增 `HttpGet` 封装**），`onDocEnd` 用 `HttpPost('graph/slide/verify', {captchaId, userX})` 核验

> 取舍：方案 B 让前端保持单一 `HttpPost` 出口（与 `graph/captcha/verify` 一致），代价是改 apigate 路由。用户接受跨仓库改动。

### 2.2 跨代处理

两类遗留分属 Next.js 代（`src/`）与 Vite 代（`v1/src/`）+ apigate 后端，单 change 内按 A（Next.js）/ B（v1）/ 后端 三组组织，build 时按组执行。

## 3. 改动点明细

### 3.1 A1 — `src/__tests__/portal-header.test.jsx`（Next.js）

「渲染财务/团队/个人 3 个 icon」用例（L90-100）在现有 `queryByLabelText('财务/团队/个人')` 基础上追加：

```js
var groupBtns = utils.container.querySelectorAll('.portal-user-group-btn');
expect(groupBtns).toHaveLength(3);
groupBtns.forEach(function (btn) {
  expect(btn.querySelector('svg')).not.toBeNull();
});
```

防 `USER_GROUP_ICONS` 映射缺失退化为无 icon（Globe 也是 svg，故需结合 PortalHeader 实际 icon 组件确认——若退化也用 Globe，则补充断言每个 btn 的 `title` 与 group label 一致，作为更强信号）。

### 3.2 A2 — `app/globals.css`（Next.js）

- 删 L295-299 孤立 `.portal-admin-btn` 块
- 新增 `.portal-user-group-btn`：icon-only 紧凑触发器（与 `.portal-header-btn` 基类协调）：

```css
.portal-user-group-btn {
  padding: 2px 4px !important;
  min-width: 28px;
  justify-content: center;
}
```

### 3.3 B1 — `v1/src/components/Verify/SlideCaptcha.js` + apigate（v1 + 后端）

`SlideCaptcha.js` 改造（保留现有 document 级拖动监听与失败复位）：

```js
import HttpPost from "../../utils/request";
// state 增：captchaId / bg / piece / gapY / loading / loadError（gapX 不下发，仅 gapY 用于纵向定位）

componentDidMount() {
  var that = this;
  HttpPost("graph/slide", {}).then(function (res) {
    if (res.data && res.data.code === 200 && res.data.data) {
      var d = res.data.data;
      that.setState({ captchaId: d.captchaId, bg: d.bg, piece: d.piece, gapY: d.gapY, loading: false, loadError: false });
    } else {
      that.setState({ loading: false, loadError: true });
    }
  }).catch(function () {
    that.setState({ loading: false, loadError: true });
  });
}
```

`onDocEnd` 改：把当前 `currentX` 按轨道宽度换算为 300 基准的 `userX`（`round(currentX / trackWidth * 300)`），调 `HttpPost("graph/slide/verify", { captchaId, userX: String(userX) })`；`res.data.data.valid === true` → `onVerify(true)`；失败时不立即重拉素材，保留「验证失败，点击重试」文案，用户点击状态文案才重新 `loadSlide`（避免失败瞬间覆盖素材造成视觉跳变）。**userX 必须为字符串**（后端 `SlideVerify` 用 `params["userX"].(string)` 断言）。未真正拖动（`currentX=0`）不提交核验、不消费 captchaId。

`render()` 用 `state.bg`/`state.piece` 渲染真实缺口背景图 + 拼图块 `<img>`（拼图块随 `currentX` 移动、`top` 按 `gapY/160` 定位），轨道高度 160px 与 300x160 画布等比（`backgroundSize: "100% 100%"`），替换现有纯占位轨道。

**apigate**：`GraphController.go:1123` `@router` 注解 `[get]` → `[get, post]`；同步 `routers/commentsRouter.go` L815 `AllowHTTPMethods` 为 `[]string{"get","post"}`。`SlideCaptcha()` 响应**不下发 `gapX`**（答案），仅返回 `captchaId`/`bg`/`piece`/`gapY`；`SlideVerify()` 无论成功或失败都 `Del(captchaId)` + `Del(slide_piece_y:…)` 一次性消费缺口坐标（防同一 captchaId 枚举 userX / 成功后重放），成功后另签发 `captcha_verified:{captchaId}`。`views/sign.tpl` 同步去掉 gapX 依赖（改为后端核验判定，未拖动过不允许提交）。

### 3.4 B2 — `v1/src/pages/SSO.js`（I-11）

URL 参数只在构造函数解析一次（`new URLSearchParams(window.location.search)`），`code`/`verify_type`/`redirectUrl` 全部进 `this.state`；`componentDidMount` 与 `handleExchange` 只读 state，不再重复解析。

### 3.5 B3 — `v1/src/pages/SSO.js`（I-12）

`handleExchange` 的 `system/user/current` / 租户 claim 分支补回 T7.2 双 claim 迁移注释（`tenant_id` 优先、`merchant_id` 兜底、已切换租户不覆盖）。

### 3.6 B4 — 设计文档回填（I-13）

`docs/superpowers/specs/2026-12-25-improve-login-verification-and-context-docs-design.md` 追加「开放问题回填」节：
- OQ-1：已选定**自建滑动拼图**（`SlideCaptcha.js`，DOM `<img>`/CSS 背景渲染后端 base64 拼图 + 后端 Redis 存 gapX 比对），未引开源库，理由：零依赖、与现有 SSO 流程集成、可控阈值（误差 ≤12px）
- OQ-2：token 阈值策略 — `verify_type` 由后端按风险评分下发（none/slide/captcha）；slide 成功签发 `captcha_verified:{captchaId}`（60s 有效）供 `graph/auth/getjwt` 校验；token 兑换失败 3 秒倒计时跳回目标页

## 4. 测试策略

| 范围 | 命令 | 预期 |
|------|------|------|
| Next.js | `npm test` | 全绿，含 portal-header 3 icon 用例新增 icon 断言 |
| Next.js | `npm run build` | 通过 |
| v1 | `npx vitest run`（v1 侧，若独立配置） | `SlideCaptcha.test.js` 改 mock 后端后全绿；`SSO.verify.test.js` 仍全绿 |
| apigate | `go build ./...` + 相关 controller 测试 | 路由改动不破坏现有 `/graph/slide` GET 行为 |

**B1 测试重写要点**：mock `HttpPost('graph/slide', {})` 返回 `{captchaId,bg,piece,gapY}`（响应不含 gapX，答案不下发）、mock `HttpPost('graph/slide/verify', …)` 按 `userX` 与 `gapX` 误差返回 `valid`，断言成功/失败两路径；失败路径断言保留「验证失败，点击重试」文案，点击后重新拉取素材。

## 5. 风险与回退

- **apigate 路由改动**：`commentsRouter.go` 是生成文件，若团队用 `bee gen routers` 统一生成，须改 `@router` 注解后重新生成，避免手改被覆盖。回退：还原注解为 `[get]`。
- **B1 跨组件**：`SlideCaptcha` 改动较大（state 扩展 + 后端核验 + 渲染真实拼图），若 v1 测试体系与 Next.js 分离，需分别跑；测试 mock 需注意 `HttpPost` 默认导出（`v1/src/utils/request.js` L367 `export default HttpPost`）。
- **A1 类名对齐**：`.portal-user-group-btn` 须与 `PortalHeader.jsx` 实际 className 一致，否则断言落空。
