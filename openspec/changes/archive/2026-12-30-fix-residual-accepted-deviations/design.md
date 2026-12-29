# Design — 修复两类已归档 change 接受的遗留偏差（高层）

## 架构决策

### 决策 1：单 change 统一闭环跨代遗留

- 两类遗留分属 Next.js 代（`src/`）与 Vite 代（`v1/src/`），但都是「已归档 change 的接受偏差」，合并为一个 change 处理，归档时统一关闭。
- 不拆两个 change：工作量小（每项 1-20 行），单 change 内按 Next.js / v1 两组 task 组织即可。

### 决策 2：Next.js 侧改动（A1/A2）

- **A1 测试断言**：`portal-header.test.jsx` 的「渲染 3 icon」用例，在现有 `queryByLabelText('财务/团队/个人')` 基础上追加 `expect(utils.container.querySelectorAll('.portal-user-group-btn')).toHaveLength(3)`，对每个 trigger 断言 `aria-label` 与分组名一致、内含 `svg` 非空，并断言 3 个 `svg` 互不相同（映射缺失退化为 Globe 时三者会相同，故可捕获退化）。
- **A2 CSS**：`app/globals.css` 删除 L295-299 `.portal-admin-btn` 块；新增 `.portal-user-group-btn` 样式（icon-only 紧凑触发器，与 `.portal-header-btn` 基类协调，`padding` 收紧、icon 居中）。

### 决策 3：v1 侧改动（B1-B4）

- **B1 SlideCaptcha 后端核验**（I-5 核心）：
  - `componentDidMount` 调 `HttpPost('graph/slide', {})`（后端 `/graph/slide` 路由加 POST `[get, post]`）拉取 `{captchaId, bg, piece, gapY}`，渲染真实缺口背景图 + 拼图块图。**响应不下发 `gapX`（缺口坐标即答案）**，拼图块随 `currentX` 移动、`top` 按 `gapY/160` 定位。
  - `onDocEnd` 把当前 `currentX` 按轨道宽换算为 300 基准 `userX`（`round(currentX / trackWidth * 300)`），调 `HttpPost('graph/slide/verify', {captchaId, userX: String(userX)})`（**userX 必须为字符串**，后端 `params["userX"].(string)` 断言）；成功（`res.data.data.valid === true`）→ `onVerify(true)`，失败 → `onVerify(false)` 并保留失败文案（点击重试重新拉取）。
  - 保留现有拖动交互与 document 级监听，仅把「前端阈值判定」替换为「后端 valid 判定」。
- **B2 去重 URLSearchParams**（I-11）：URL 参数只在构造函数解析一次（`code`/`verify_type`/`redirectUrl` 全进 `this.state`），`componentDidMount` 与 `handleExchange` 只读 state。
- **B3 补 T7.2 注释**（I-12）：`handleExchange` 的 `system/user/current` 分支补回双 claim 注释。
- **B4 回填开放问题**（I-13）：design 文档追加「开放问题回填」节，说明 OQ-1（自建滑动拼图，未选开源库的理由）/ OQ-2（token 阈值与 verify_type 触发条件）。

## 数据流（B1 后端核验）

```
SlideCaptcha 挂载
   │ POST /graph/slide → {captchaId, bg(base64), piece(base64), gapY}（不含 gapX）
   ▼
渲染真实缺口背景 + 拼图块（拼图块随拖动移动）
   │ 用户拖动滑块到 userX（300 基准）
   ▼
POST /graph/slide/verify {captchaId, userX: "150"}（字符串）
   │ 后端比对缺口 x（误差≤12px 签发 captcha_verified；无论成败 Del captchaId 防枚举/重放）
   ▼
res.data.data.valid ? onVerify(true) : onVerify(false) + 保留失败文案，点击重试
```

## 验证策略

- Next.js：`npm test`（含 portal-header 3 用例，A1 新增 icon 断言）+ `npm run build`
- v1：`v1` 侧测试（`SSO.verify.test.js` + `SlideCaptcha` 相关，B1 需 mock `graph/slide`/`graph/slide/verify`）
- 人工核对（task 末）：dev 环境确认门户右上角 3 icon 渲染、CSS 无孤立类、v1 滑动验证经后端核验

## 风险

- B1 涉及 v1 `SlideCaptcha` 与 `SSO.js` 跨组件改动 + 测试 mock，需注意 `v1/src/utils/request.js` 的 `Https`/`HttpPost` 导出名与签名；若 `v1` 测试体系与 Next.js 分离，需分别跑。
- A1 若 `.portal-user-group-btn` 类名在实现中不一致会导致断言落空，需与 `PortalHeader.jsx` 实际 className 对齐。
