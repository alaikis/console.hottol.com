---
change: fix-residual-accepted-deviations
design-doc: docs/superpowers/specs/2026-12-29-fix-residual-accepted-deviations-design.md
base-ref: bb7fc60cb37784c76bf532665e5ac3f10bbf3463
archived-with: 2026-12-30-fix-residual-accepted-deviations
---

# Fix Residual Accepted Deviations — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 闭环两个已归档 change 的遗留接受偏差：relocate-user-center 的 #4（测试 icon 断言缺口）+ #6（孤立 CSS），improve-login-verification 的 I-5（SlideCaptcha 接后端核验）+ I-11/12/13。

**Architecture:** 单 change 内三组改动——A 组 Next.js `src/`（测试断言 + CSS）、B 组 v1 `v1/src/`（SlideCaptcha 接 `/graph/slide`+`/graph/slide/verify` 后端核验 + SSO.js 去重/注释）、后端 apigate（`/graph/slide` 加 POST 路由）。按组执行，每组独立可验证。

**Tech Stack:** Next.js 14 + React 18、HeroUI、lucide-react、vitest + Testing Library、antd（v1 代）、Beego（apigate 后端）。

## Global Constraints

- Next.js 代只改 `src/`、`app/`，**不动 `v1/`**；v1 代只改 `v1/`，两者互不混入。
- apigate 改动限于 `controllers/base/GraphController.go` 的 `@router` 注解 + `routers/commentsRouter.go` 路由表，不改 `SlideCaptcha()` 方法体。
- 新增代码注释用中文（跟随仓库规范）。
- 不引入第三方依赖（SlideCaptcha 自建 + 后端核验，用现有 `HttpPost`）。
- 每个 task 末尾**不**做 git commit（Impetus 提交策略覆盖 writing-plans 默认），全部 task + Review 窗口通过后才做一次 change 级 build 提交（见文末）。

archived-with: 2026-12-30-fix-residual-accepted-deviations
---

### Task 1: A1 — portal-header 测试补强 icon 断言（Next.js）

**Files:**
- Modify: `src/__tests__/portal-header.test.jsx`（「渲染财务/团队/个人 3 icon」用例，约 L90-100）

**Interfaces:**
- Consumes: 现有 `wrap(React.createElement(PortalHeader))` + `queryByLabelText` 断言
- Produces: 该用例额外断言 `.portal-user-group-btn` 数量 3 + 各 trigger 内 `svg` 非空

- [ ] **Step 1: 在该用例现有 `queryByLabelText('个人')` 断言后追加 icon 渲染断言**

```jsx
    expect(utils.queryByLabelText('财务')).toBeTruthy();
    expect(utils.queryByLabelText('团队')).toBeTruthy();
    expect(utils.queryByLabelText('个人')).toBeTruthy();
    var groupBtns = utils.container.querySelectorAll('.portal-user-group-btn');
    expect(groupBtns).toHaveLength(3);
    groupBtns.forEach(function (btn) {
      expect(btn.querySelector('svg')).not.toBeNull();
    });
```

- [ ] **Step 2: 运行确认通过**

Run: `npx vitest run src/__tests__/portal-header.test.jsx -v`
Expected: PASS（3 用例全绿，含新增 icon 断言）

- [ ] **Step 3: 标记 tasks.md A1.1/A1.2 勾选**

archived-with: 2026-12-30-fix-residual-accepted-deviations
---

### Task 2: A2 — globals.css 删孤立类 + 加用户组样式（Next.js）

**Files:**
- Modify: `app/globals.css`（L295-299 `.portal-admin-btn` 块；新增 `.portal-user-group-btn`）

**Interfaces:**
- Consumes: `.portal-header-btn` 基类
- Produces: 删除 `.portal-admin-btn`；新增 `.portal-user-group-btn` icon-only 紧凑样式

- [ ] **Step 1: 删除孤立 `.portal-admin-btn` 块**

删除 `app/globals.css` 中：
```css
.portal-admin-btn {
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
}
```

- [ ] **Step 2: 新增 `.portal-user-group-btn` 样式（紧随 `.portal-header-btn` 基类附近）**

```css
.portal-user-group-btn {
  padding: 2px 4px !important;
  min-width: 28px;
  justify-content: center;
}
```

- [ ] **Step 3: 运行构建确认无回归**

Run: `npm run build`
Expected: PASS（next build 通过，无样式/编译错误）

- [ ] **Step 4: 标记 tasks.md A2.1/A2.2/A2.3 勾选**

archived-with: 2026-12-30-fix-residual-accepted-deviations
---

### Task 3: 后端 — apigate `/graph/slide` 加 POST 路由

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\controllers\base\GraphController.go`（L1123 `@router` 注解）
- Modify: `E:\workspace\apigate.hottol.com\routers\commentsRouter.go`（L811-818 路由表 `AllowHTTPMethods`）

**Interfaces:**
- Consumes: 现有 `SlideCaptcha()` 方法体（不变）
- Produces: `/graph/slide` 同时接受 GET 与 POST，前端可用 `HttpPost('graph/slide', {})` 拉素材

- [ ] **Step 1: 改 controller 注解**

`GraphController.go` L1123：
```go
// @router /graph/slide [get]
```
改为：
```go
// @router /graph/slide [get, post]
```

- [ ] **Step 2: 同步路由表（若团队用 `bee gen routers` 生成则重新生成；否则手改 `commentsRouter.go` L815）**

```go
AllowHTTPMethods: []string{"get", "post"},
```

- [ ] **Step 3: 编译验证**

Run（在 apigate 目录）: `go build ./...`
Expected: PASS（无编译错误）

- [ ] **Step 4: 回归确认 GET 仍可用**

Run: `go test ./controllers/base/... 2>/dev/null | head`（或项目实际 controller 测试命令）
Expected: 现有 `/graph/slide` GET 行为不回归

- [ ] **Step 5: 标记 tasks.md 后端项勾选**

archived-with: 2026-12-30-fix-residual-accepted-deviations
---

### Task 4: B1 — SlideCaptcha 接后端核验（v1 + 依赖 Task 3）

**Files:**
- Modify: `v1/src/components/Verify/SlideCaptcha.js`
- Test: `v1/src/__tests__/SlideCaptcha.test.js`

**Interfaces:**
- Consumes: `v1/src/utils/request.js` 的 `export default HttpPost`（`import HttpPost from "../../utils/request"`）；后端 `graph/slide`（Task 3 已加 POST）+ `graph/slide/verify`
- Produces: `SlideCaptcha` 经后端 `valid` 判定 `onVerify(true/false)`，渲染真实缺口背景 + 拼图块

- [ ] **Step 1: 写失败测试（先改测试断言后端路径）**

改写 `v1/src/__tests__/SlideCaptcha.test.js`：mock `../../utils/request` 的 `HttpPost`，`graph/slide` 返回 `{ code:200, data:{ captchaId:'c1', bg:'data:image/png;base64,AAA', piece:'data:image/png;base64,BBB', gapX:150, gapY:30 } }`；`graph/slide/verify` 按 `userX` 与 `gapX` 误差 ≤12 返回 `{ code:200, data:{valid:true} }`，否则 `{ code:200, data:{valid:false} }`。两个用例：
  - 拖到 userX≈gapX → `onVerify` 被调用 `true`
  - 拖到 userX 远离 gapX → `onVerify` 被调用 `false`

- [ ] **Step 2: 运行确认失败**

Run: `npx vitest run v1/src/__tests__/SlideCaptcha.test.js -v`（按 v1 实际测试命令）
Expected: FAIL（当前 SlideCaptcha 未接后端，`onVerify` 仍按前端阈值判定，mock 的 verify 未被调）

- [ ] **Step 3: 实现 SlideCaptcha 后端核验**

`SlideCaptcha.js` 改动：
```js
import React, { Component } from "react";
import * as UI from "antd";
import HttpPost from "../../utils/request";
import "./SlideCaptcha.css";

export default class SlideCaptcha extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dragging: false, startX: 0, currentX: 0,
      verified: false, success: null,
      // 后端拼图素材
      captchaId: "", bg: "", piece: "", gapX: 0, gapY: 0,
      loading: true,
    };
    this.trackRef = null;
    this.sliderRef = null;
  }

  componentDidMount() {
    this.onDocMove = this.onDocMove;
    this.onDocEnd = this.onDocEnd;
    this.loadSlide();
  }

  // 拉取滑动拼图素材（后端 /graph/slide，Task 3 已加 POST）
  loadSlide = () => {
    var that = this;
    HttpPost("graph/slide", {})
      .then(function (res) {
        if (res.data && res.data.code === 200 && res.data.data) {
          var d = res.data.data;
          that.setState({
            captchaId: d.captchaId || "",
            bg: d.bg || "",
            piece: d.piece || "",
            gapX: typeof d.gapX === "number" ? d.gapX : 0,
            gapY: typeof d.gapY === "number" ? d.gapY : 0,
            loading: false,
          });
        } else {
          that.setState({ loading: false });
        }
      })
      .catch(function () {
        that.setState({ loading: false });
      });
  };

  // ... componentWillUnmount / handleStart / onDocMove / detachDocListeners 保留现有 ...

  onDocEnd = (e) => {
    if (!this.state.dragging) return;
    this.detachDocListeners();
    var that = this;
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    // 把前端拖动 x 换算为 300 基准画布的 userX（后端 gapX 即 300 基准）
    var userX = Math.round((this.state.currentX / Math.max(maxMove, 1)) * 300);
    HttpPost("graph/slide/verify", {
      captchaId: this.state.captchaId,
      userX: userX,
    })
      .then(function (res) {
        var ok = !!(res.data && res.data.code === 200 && res.data.data && res.data.data.valid === true);
        that.setState({
          dragging: false,
          success: ok,
          verified: ok,
          currentX: ok ? that.state.currentX : 0,
        });
        if (that.props.onVerify) that.props.onVerify(ok);
        if (!ok) that.loadSlide(); // 失败刷新拼图重试
      })
      .catch(function () {
        that.setState({ dragging: false, success: false, verified: false, currentX: 0 });
        if (that.props.onVerify) that.props.onVerify(false);
        that.loadSlide();
      });
  };

  render() {
    var that = this;
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var percent = maxMove > 0 ? (that.state.currentX / maxMove) * 100 : 0;
    // 真实拼图背景（后端 base64），未加载时回退占位
    var trackBg = that.state.bg
      ? { backgroundImage: "url(" + that.state.bg + ")", backgroundSize: "cover" }
      : {};
    var pieceLeft = that.state.bg && that.state.gapX > 0
      ? (that.state.gapX / 300) * trackWidth
      : 0;
    var statusText =
      that.state.success === true ? "验证通过"
      : that.state.success === false ? "验证失败，请重试"
      : that.state.loading ? "加载拼图..." : "向右滑动完成验证";

    return (
      <div className="slide-captcha">
        <div className="slide-captcha-track" ref={(el) => { this.trackRef = el; }} style={trackBg}>
          {that.state.piece && (
            <img
              className="slide-captcha-piece"
              src={that.state.piece}
              alt="拼图块"
              style={{
                position: "absolute",
                left: pieceLeft + "px",
                top: 0,
                width: "44px",
                height: "40px",
                pointerEvents: "none",
              }}
            />
          )}
          <div className="slide-captcha-fill" style={{ width: percent + "%" }}></div>
          <div
            className={"slide-captcha-slider" + (that.state.success === true ? " success" : that.state.success === false ? " error" : "")}
            ref={(el) => { this.sliderRef = el; }}
            style={{ left: that.state.currentX + "px" }}
            onMouseDown={this.handleStart}
            onTouchStart={this.handleStart}
          >
            <span className="slide-captcha-arrow">→</span>
          </div>
        </div>
        <div className={"slide-captcha-status " + (that.state.success === true ? "success" : that.state.success === false ? "error" : "")}>
          {statusText}
        </div>
      </div>
    );
  }
}
```

> 注：`handleStart`/`onDocMove`/`detachDocListeners`/`componentWillUnmount` 保留现有实现（document 级监听），仅 `onDocEnd` 与 `render` 与 `componentDidMount` 变化。实现时以现有文件为准做最小 diff。

- [ ] **Step 4: 运行测试确认通过**

Run: `npx vitest run v1/src/__tests__/SlideCaptcha.test.js -v`
Expected: PASS（成功/失败两路径均按 mock 的 verify 结果断言）

- [ ] **Step 5: 标记 tasks.md B1.1/B1.2/B1.3/B1.4 勾选**

archived-with: 2026-12-30-fix-residual-accepted-deviations
---

### Task 5: B2 — SSO.js 去重 URLSearchParams（v1）

**Files:**
- Modify: `v1/src/pages/SSO.js`（`componentDidMount` L28-45 + `handleExchange` L54-58）

**Interfaces:**
- Consumes: 现有 `componentDidMount` 已解析 `params`
- Produces: `this.state.code` 供 `handleExchange` 读，消除重复 `new URLSearchParams`

- [ ] **Step 1: componentDidMount 存 code 到 state**

在 `componentDidMount` 的 `that.setState({ verifyType, redirectUrl, verifyRequired: true })` 中追加 `code: params.get("code") || ""`：
```js
that.setState({
  verifyType: verifyType,
  redirectUrl: redirectUrl,
  verifyRequired: true,
  code: params.get("code") || "",
});
```

- [ ] **Step 2: handleExchange 读 this.state.code**

`handleExchange` 开头（L55-58）改为：
```js
var code = that.state.code;
var redirectUrl = that.state.redirectUrl || "/";
```
删除原 `var params = new URLSearchParams(window.location.search); var code = params.get("code");`

- [ ] **Step 3: 运行确认仍全绿**

Run: `npx vitest run v1/src/__tests__/SSO.verify.test.js -v`
Expected: PASS

- [ ] **Step 4: 标记 tasks.md B2.1/B2.2 勾选**

archived-with: 2026-12-30-fix-residual-accepted-deviations
---

### Task 6: B3 — SSO.js handleExchange 补回 T7.2 双 claim 注释（v1）

**Files:**
- Modify: `v1/src/pages/SSO.js`（`handleExchange` 的 `graph/auth/getjwt` 成功分支，约 L76-95）

**Interfaces:**
- Consumes: 现有 token 兑换 + 租户 claim 处理逻辑
- Produces: 补回 ~6 行 T7.2 双 claim 迁移注释（`tenant_id` 优先、`merchant_id` 兜底、已切换租户不覆盖）

- [ ] **Step 1: 在 `localStorage.setItem("appToken", ...)` 附近补回注释**

在 token 写入与租户 claim 处理处补回形如：
```js
// T7.2 双 claim：优先 tenant_id（新），merchant_id 兜底（旧）；
// 仅当本地未手动切换租户（无 currentTenantId）时才用 claim 回填，避免覆盖用户选择
```

- [ ] **Step 2: 运行确认无回归**

Run: `npx vitest run v1/src/__tests__/SSO.verify.test.js -v`
Expected: PASS

- [ ] **Step 3: 标记 tasks.md B3.1/B3.2 勾选**

archived-with: 2026-12-30-fix-residual-accepted-deviations
---

### Task 7: B4 — 设计文档回填开放问题（v1 design doc）

**Files:**
- Modify: `docs/superpowers/specs/2026-12-25-improve-login-verification-and-context-docs-design.md`

**Interfaces:**
- Produces: 新增「开放问题回填」节，含 OQ-1/OQ-2

- [ ] **Step 1: 追加 OQ 回填节**

在该 design doc 末尾追加：
```md
## 开放问题回填（fix-residual-accepted-deviations）

- **OQ-1 滑动验证码选型**：已选定**自建滑动拼图**（`v1/src/components/Verify/SlideCaptcha.js`，Canvas 渲染缺口 + 后端 Redis 存 gapX 比对，误差 ≤12px），未引入开源库。理由：零第三方依赖、与现有 SSO 流程集成、阈值可控；核验经后端 `/graph/slide`（拉素材）+ `/graph/slide/verify`（`captchaId`+`userX` 比对）完成，前端不再纯阈值判定。
- **OQ-2 token 阈值策略**：`verify_type` 由后端按风险评分下发（`none`/`slide`/`captcha`）；slide 成功签发 `captcha_verified:{captchaId}`（Redis 60s 有效）供 `graph/auth/getjwt` 校验；token 兑换失败 3 秒倒计时跳回目标页，避免死锁。
```

- [ ] **Step 2: 标记 tasks.md B4.1/B4.2 勾选**

archived-with: 2026-12-30-fix-residual-accepted-deviations
---

### Task 8: C — 全量验证

- [ ] **Step 1: Next.js 全量测试**

Run: `npm test`
Expected: 全绿（含 portal-header 3 用例新 icon 断言）

- [ ] **Step 2: Next.js 构建**

Run: `npm run build`
Expected: 通过

- [ ] **Step 3: v1 侧测试**

Run: `npx vitest run v1/src/__tests__/SlideCaptcha.test.js v1/src/__tests__/SSO.verify.test.js -v`（或 v1 侧实际 test 命令）
Expected: 全绿

- [ ] **Step 4: apigate 编译**

Run（apigate 目录）: `go build ./...`
Expected: 通过

- [ ] **Step 5: 人工核对（tasks.md C.4）**

dev 环境确认：门户右上角 3 icon 渲染、CSS 无孤立类、v1 滑动验证经后端 `/graph/slide`+`/graph/slide/verify` 核验。

- [ ] **Step 6: 标记 tasks.md C.1-C.4 勾选**

archived-with: 2026-12-30-fix-residual-accepted-deviations
---

## 最终 build 提交（Impetus 策略）

所有 task 完成、实现 Review 窗口用户确认「符合预期」后，按 `impetus/reference/commit-convention.md` 执行一次 change 级 build 提交。因 `issue_id=null`，默认改动保留在工作区由用户手动处理，不自动 commit。

> apigate 后端改动在独立仓库 `E:\workspace\apigate.hottol.com`，提交在该仓库单独进行（与本 web 仓库 change 提交解耦）。
