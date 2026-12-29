# Tasks: 结合数据库信息修复侧边栏菜单图标

## A. 图标解析修复（icons.js）

- [x] 1. `src/utils/icons.js`：map 增加 `faFileExcelO: L.FileSpreadsheet`
- [x] 2. `src/utils/icons.js`：`toPascal` 丢弃结尾 `-o` 段（FA4 outline 变体归一化）
- [x] 3. `src/utils/icons.js`：`resolveMenuIcon` 中文名启发式扩充（订阅提前至用户前；新增 内网/域名/端口/客户端/终端/发信/帐户/计划/任务/执行/节点/权限/字典/模型/生成/同步/服务/小程序/公众号/eiam/文件 规则）
- [x] 4. `src/utils/icons.js`：`resolveMenuIcon` 增加 `menu.code` 兜底提示（inp/scheduler/sms/ses/eiam/crawler/file/generate/subscribe/model/client/miniprogram/mp/sync/logis/report/task）

## B. 登出与 SSO 回跳修复

- [x] 5. `src/layout/Layout.js`：登出 onClick 补 `clearSsoRedirectGuard()`（从 `../utils/request` 导入）
- [x] 6. `src/utils/ssoConfig.js`：新增 `appendSsoCode(url, code)` 纯函数（仅绝对 URL 补 code，相对路径/code 为空原样返回）
- [x] 7. `src/pages/SSO.js`：state 增存 `code`，`handleRedirect` 出口过 `appendSsoCode(redirectUrl, code)`
- [x] 8. `src/utils/request.js`：`/sso`+token 分支（request.js:172-181）对绝对 URL redirectUrl 补带 URL 上的 `code`

## C. 测试与验证

- [x] 9. 新增 `src/__tests__/icons.test.js`：以 DB 83 条菜单全量取值为 fixture
  - [x] 9a. 24 个图标取值菜单：断言解析到具体组件（`fa-file-excel-o` → FileSpreadsheet，不再为 HelpCircle）
  - [x] 9b. 22 个原问号菜单：逐一断言目标图标（见 design.md §3 映射表）
  - [x] 9c. 回归锁定：既有 60 个菜单解析结果不变（含 工作流日志→List、翻译记录→List、采集模型→Bug 等现状语义）
  - [x] 9d. 边界：`icon` 为占位值（fa-cube/fa-cubes/fa/77/空）与 `menu` 为 null 时的行为不变
- [x] 10. `src/__tests__/` 增补 `appendSsoCode` 单测：绝对 URL 补 code、相对路径原样、已带 query 用 `&`、code 为空原样
- [x] 11. 验证：`npm test`（vitest 全量通过）+ `npm run build`（构建通过）
- [x] 12. 人工核对：构建产物部署前，本地 dev 或预览环境对照 design.md §3 表格逐项目视确认图标
