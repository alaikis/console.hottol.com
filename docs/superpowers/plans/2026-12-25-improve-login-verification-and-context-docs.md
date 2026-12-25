# 登录验证与上下文压缩规范 · 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将登录验证从单一数字验证码升级为风险驱动的分层验证，并将上下文压缩机制固化为 AGENTS.md 强制规范。

**Architecture:** 后端 apigate 新增风险评分中间件，按风险分值返回 `verify_type`；前端 SSO.js 根据 `verify_type` 渲染对应验证组件；AGENTS.md 新增上下文压缩规范章节。

**Tech Stack:** React 19 类组件、Ant Design 6、Axios 1、Web Crypto HMAC（管理面不变）、pnpm

## Global Constraints

- 不得修改/删除任何存量 API 路径、请求体、响应信封或鉴权方式
- 存量 `var` / 类组件 / `HttpPost` 调用风格不得改写
- antd 全量导入：`import * as UI from 'antd'`
- 闭包捕获 `this`：`var that = this;` 用于回调里取组件实例
- 管理面调用仍用 `AdminPost`，普通登录流程用 `HttpPost`
- 新增依赖优先走 pnpm

---
```yaml
---
change: improve-login-verification-and-context-docs
design-doc: docs/superpowers/specs/2026-12-25-improve-login-verification-and-context-docs-design.md
base-ref: 66f8e5b63ba578b41567b9645cc107b74b7f8a88
---
```

### Task 1: 滑动拼图验证组件（前端）

**Files:**
- Create: `src/components/Verify/SlideCaptcha.js`
- Create: `src/components/Verify/SlideCaptcha.css`
- Test: `src/__tests__/SlideCaptcha.test.js`

**Interfaces:**
- Consumes: 无（独立组件）
- Produces: `renderSlideCaptcha({ onVerify })` 返回 Promise<boolean>

- [ ] **Step 1: 编写滑动拼图组件的单元测试**

在 `src/__tests__/SlideCaptcha.test.js` 中创建测试，验证：
- 组件渲染拼图轨道与滑块
- 用户拖拽滑块到正确位置后触发 `onVerify(true)`
- 用户未到达正确位置释放滑块后触发 `onVerify(false)`
- 支持 Touch 事件（移动端）

```javascript
import { render, fireEvent } from '@testing-library/react';
import SlideCaptcha from '../components/Verify/SlideCaptcha';

test('verifies on correct drag', async () => {
  const onVerify = jest.fn();
  const { container } = render(<SlideCaptcha onVerify={onVerify} />);
  const slider = container.querySelector('.slide-captcha-slider');
  // 模拟拖拽到正确位置
  fireEvent.mouseDown(slider, { clientX: 0, clientY: 0 });
  fireEvent.mouseMove(slider, { clientX: 200, clientY: 0 });
  fireEvent.mouseUp(slider, { clientX: 200, clientY: 0 });
  expect(onVerify).toHaveBeenCalledWith(true);
});
```

- [ ] **Step 2: 运行测试验证失败**

Run: `npx vitest run src/__tests__/SlideCaptcha.test.js`
Expected: FAIL（组件尚未实现）

- [ ] **Step 3: 实现滑动拼图组件**

创建 `src/components/Verify/SlideCaptcha.js`：
- 使用 antd 组件 + 内联样式（不引入新依赖）
- 渲染拼图轨道、滑块、验证提示
- 监听 `mouseDown`/`mouseMove`/`mouseUp` 和 `touchStart`/`touchMove`/`touchEnd`
- 正确位置阈值：滑块移动到轨道宽度的 85%-95% 之间（留 5% 容差）
- 验证通过调用 `onVerify(true)`，失败调用 `onVerify(false)`
- 验证后锁定滑块 2 秒，防止重复操作

```javascript
import React, { Component } from "react";
import * as UI from "antd";
import "./SlideCaptcha.css";

export default class SlideCaptcha extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dragging: false,
      startX: 0,
      currentX: 0,
      verified: false,
      success: null, // null | true | false
    };
    this.trackRef = null;
    this.sliderRef = null;
  }

  handleStart = (e) => {
    if (this.state.verified) return;
    var clientX = e.touches ? e.touches[0].clientX : e.clientX;
    this.setState({ dragging: true, startX: clientX, currentX: 0 });
  };

  handleMove = (e) => {
    if (!this.state.dragging) return;
    e.preventDefault();
    var clientX = e.touches ? e.touches[0].clientX : e.clientX;
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var moveX = Math.max(0, Math.min(clientX - this.state.startX, maxMove));
    this.setState({ currentX: moveX });
  };

  handleEnd = () => {
    if (!this.state.dragging) return;
    this.setState({ dragging: false });
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var threshold = trackWidth * 0.9;
    var success = this.state.currentX >= threshold;
    this.setState({ success: success, verified: success });
    if (success && this.props.onVerify) {
      this.props.onVerify(true);
    } else if (!success && this.props.onVerify) {
      this.props.onVerify(false);
    }
  };

  render() {
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var percent = maxMove > 0 ? (this.state.currentX / maxMove) * 100 : 0;
    var statusText = this.state.success === true ? "验证通过" : this.state.success === false ? "验证失败，请重试" : "向右滑动完成验证";

    return (
      <div className="slide-captcha">
        <div className="slide-captcha-track" ref={(el) => { this.trackRef = el; }}>
          <div className="slide-captcha-fill" style={{ width: percent + "%" }}></div>
          <div
            className="slide-captcha-slider"
            ref={(el) => { this.sliderRef = el; }}
            style={{ left: this.state.currentX + "px" }}
            onMouseDown={this.handleStart}
            onMouseMove={this.handleMove}
            onMouseUp={this.handleEnd}
            onTouchStart={this.handleStart}
            onTouchMove={this.handleMove}
            onTouchEnd={this.handleEnd}
          >
            <span className="slide-captcha-arrow">→</span>
          </div>
        </div>
        <div className={"slide-captcha-status " + (this.state.success === true ? "success" : this.state.success === false ? "error" : "")}>
          {statusText}
        </div>
      </div>
    );
  }
}
```

创建 `src/components/Verify/SlideCaptcha.css`：
```css
.slide-captcha {
  width: 300px;
  user-select: none;
}
.slide-captcha-track {
  position: relative;
  width: 100%;
  height: 40px;
  background: #f5f5f5;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  overflow: hidden;
}
.slide-captcha-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: #91d5ff;
  transition: width 0.1s;
}
.slide-captcha-slider {
  position: absolute;
  top: 0;
  width: 40px;
  height: 40px;
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
.slide-captcha-arrow {
  color: #999;
  font-size: 16px;
}
.slide-captcha-status {
  margin-top: 8px;
  text-align: center;
  font-size: 14px;
  color: #999;
}
.slide-captcha-status.success {
  color: #52c41a;
}
.slide-captcha-status.error {
  color: #ff4d4f;
}
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npx vitest run src/__tests__/SlideCaptcha.test.js`
Expected: PASS

- [ ] **Step 5: 提交**

```bash
git add src/components/Verify/SlideCaptcha.js src/components/Verify/SlideCaptcha.css src/__tests__/SlideCaptcha.test.js
git commit -m "feat: add slide captcha verification component"
```

### Task 2: 后端风险评分中间件设计（文档）

**Files:**
- Create: `docs/superpowers/specs/2026-12-25-risk-score-middleware-design.md`

**Interfaces:**
- Consumes: 后端 apigate 登录接口路径
- Produces: 风险评分中间件设计文档

- [ ] **Step 1: 编写风险评分中间件设计文档**

创建 `docs/superpowers/specs/2026-12-25-risk-score-middleware-design.md`，定义：
- 评分因子与权重
- 阈值划分（`none`/`slide`/`captcha`）
- 设备指纹采集方式（前端 Canvas 指纹 + localStorage 标识）
- IP 信誉查询接口（本地缓存 + 外部威胁情报）
- 行为特征采集（鼠标轨迹采样、输入节奏统计）
- 响应格式：`{ verify_type, risk_score, factors }`

- [ ] **Step 2: 提交**

```bash
git add docs/superpowers/specs/2026-12-25-risk-score-middleware-design.md
git commit -m "docs: add risk score middleware design"
```

### Task 3: 前端 SSO.js 增加 verify_type 分支渲染

**Files:**
- Modify: `src/pages/SSO.js`
- Test: `src/__tests__/SSO.verify.test.js`

**Interfaces:**
- Consumes: `verify_type` 字段（`none`/`slide`/`captcha`）
- Produces: 根据 `verify_type` 渲染对应验证组件，验证通过后调用 `handleExchange`

- [ ] **Step 1: 编写 SSO verify_type 分支测试**

在 `src/__tests__/SSO.verify.test.js` 中创建测试：
- `verify_type = "none"` 时直接调用 `handleExchange`
- `verify_type = "slide"` 时渲染 `SlideCaptcha`，验证通过后调用 `handleExchange`
- `verify_type = "captcha"` 时渲染数字验证码输入框，验证通过后调用 `handleExchange`

```javascript
import { render, waitFor } from '@testing-library/react';
import SSO from '../pages/SSO';

test('renders slide captcha when verify_type is slide', async () => {
  // Mock HttpPost to return verify_type: 'slide'
  // Render SSO component
  // Assert SlideCaptcha is rendered
  // Simulate successful verification
  // Assert handleExchange is called
});
```

- [ ] **Step 2: 运行测试验证失败**

Run: `npx vitest run src/__tests__/SSO.verify.test.js`
Expected: FAIL

- [ ] **Step 3: 修改 SSO.js 增加 verify_type 分支**

修改 `src/pages/SSO.js`：
- 在 state 中新增 `verifyType`、`verifyRequired` 字段
- `handleExchange` 前增加 `renderVerifyComponent` 判断：
  - `verifyType === "none"`：直接调用 `handleExchange`
  - `verifyType === "slide"`：渲染 `SlideCaptcha`，验证通过后调用 `handleExchange`
  - `verifyType === "captcha"`：渲染数字验证码输入框，验证通过后调用 `handleExchange`
- 数字验证码兜底组件使用 antd `Input` + `Button`，保持与现有风格一致

```javascript
// 在 state 中新增
this.state = {
  // ... 现有字段
  verifyType: null,      // 'none' | 'slide' | 'captcha'
  verifyRequired: false,
};

// 新增方法
renderVerifyComponent = () => {
  var verifyType = this.state.verifyType;
  if (!verifyType || verifyType === 'none') {
    this.handleExchange();
    return null;
  }
  if (verifyType === 'slide') {
    return (
      <div className="sso-verify">
        <p>请完成安全验证</p>
        <SlideCaptcha onVerify={(success) => { if (success) this.handleExchange(); }} />
      </div>
    );
  }
  if (verifyType === 'captcha') {
    return (
      <div className="sso-verify">
        <p>请输入验证码</p>
        <div className="sso-captcha-input">
          <UI.Input placeholder="请输入验证码" maxLength={6} />
          <UI.Button type="primary" onClick={() => this.handleExchange()}>验证</UI.Button>
        </div>
      </div>
    );
  }
  return null;
};

// 在 render 中，loading 状态后增加 verifyRequired 判断
if (this.state.status === 'loading' && this.state.verifyRequired) {
  return <div className="sso-page">{this.renderVerifyComponent()}</div>;
}
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npx vitest run src/__tests__/SSO.verify.test.js`
Expected: PASS

- [ ] **Step 5: 提交**

```bash
git add src/pages/SSO.js src/__tests__/SSO.verify.test.js
git commit -m "feat: SSO.js add verify_type branch rendering"
```

### Task 4: 后端登录接口增加验证策略返回逻辑

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\controllers\GraphController.go`（需在关联后端仓库操作）
- Test: 后端 acceptance test

**Interfaces:**
- Consumes: 风险评分中间件
- Produces: 登录响应中增加 `verify_type`、`risk_score`、`factors` 字段

- [ ] **Step 1: 在 apigate 中增加风险评分中间件**

在 `E:\workspace\apigate.hottol.com\middleware\RiskScoreMiddleware.go` 中创建中间件：
- 采集设备指纹（从请求头 `X-Device-Fingerprint` 或前端传递的标识）
- 查询 IP 信誉（本地缓存 + 外部 API）
- 统计行为特征（需前端配合传递鼠标轨迹采样）
- 计算风险评分，返回 `verify_type`

- [ ] **Step 2: 修改 GraphController 登录接口**

在 `ExchangeToken` 或登录接口中：
- 调用风险评分中间件
- 将 `verify_type`、`risk_score`、`factors` 加入响应 JSON

- [ ] **Step 3: 编写后端验收测试**

在 `E:\workspace\apigate.hottol.com\models\services\acceptance_risk_score_test.go` 中：
- 模拟低风险请求，断言 `verify_type = "none"`
- 模拟中风险请求，断言 `verify_type = "slide"`
- 模拟高风险请求，断言 `verify_type = "captcha"`

- [ ] **Step 4: 提交**

```bash
git add controllers/GraphController.go middleware/RiskScoreMiddleware.go models/services/acceptance_risk_score_test.go
git commit -m "feat: add risk score middleware to login flow"
```

### Task 5: 测试低/中/高风险场景下的验证流程

**Files:**
- Test: `src/__tests__/SSO.verify.integration.test.js`
- Test: `E:\workspace\apigate.hottol.com\models\services\acceptance_risk_score_test.go`

**Interfaces:**
- Consumes: Task 1-4 的实现
- Produces: 端到端验证流程测试通过

- [ ] **Step 1: 编写前端集成测试**

在 `src/__tests__/SSO.verify.integration.test.js` 中：
- Mock 不同 `verify_type` 的响应
- 验证前端正确渲染对应组件
- 验证验证通过后正确调用 `graph/exchangetoken`

- [ ] **Step 2: 运行前端测试**

Run: `npx vitest run src/__tests__/SSO.verify.integration.test.js`
Expected: PASS

- [ ] **Step 3: 运行后端验收测试**

在 apigate 仓库执行：
```bash
cd E:\workspace\apigate.hottol.com
go test ./models/services -run AcceptanceRiskScore -v
```
Expected: PASS

- [ ] **Step 4: 提交**

```bash
git add src/__tests__/SSO.verify.integration.test.js
git commit -m "test: add login verification integration tests"
```

### Task 6: 团队宣讲与规范确认

**Files:**
- 无代码变更

**Interfaces:**
- Consumes: AGENTS.md 第 9 节已写入
- Produces: 团队确认规范执行

- [ ] **Step 1: 团队内宣讲 AGENTS.md 第 9 节**

向团队介绍：
- 上下文压缩的触发时机
- 恢复标准动作 `impetus-state check --recover`
- 强制要求与工具链集成

- [ ] **Step 2: 收集反馈并确认执行**

确认团队成员理解并同意遵守规范。

## 提交策略

完成所有 task、实现 Review 窗口通过后，按 `impetus/reference/commit-convention.md` 执行一次最终 build 提交。
