# Tasks: Fix SSO Redirect & Reimplement SSO Page

## Task List

- [ ] 1. 创建 `src/utils/ssoConfig.js` 集中配置文件
- [ ] 2. 修改 `src/utils/request.js` 使用 ssoConfig
- [ ] 3. 修改 `src/pages/SSO.js` 清理 import 并使用配置
- [ ] 4. 验证重定向逻辑正确
- [ ] 5. 验证 SSO 页面渲染正常

## Task Details

### 1. 创建 `src/utils/ssoConfig.js` 集中配置文件

**描述**: 创建 SSO 配置模块，统一管理登录页和回调页 URL

**文件**: `src/utils/ssoConfig.js`

**验收标准**:
- 导出 `SSO_CONFIG` 对象包含 `GRAPH_URL` 和 `CALLBACK_URL`
- 生产环境使用硬编码值
- 开发环境支持环境变量覆盖

---

### 2. 修改 `src/utils/request.js` 使用 ssoConfig

**描述**: 修改请求拦截器，使用 ssoConfig 替换硬编码 URL

**文件**: `src/utils/request.js`

**修改内容**:
- 导入 `SSO_CONFIG`
- 删除硬编码的 `ssoGraphUrl` 和 `ssoUrl`
- 修改 `getSignUrl()` 使用 `SSO_CONFIG.GRAPH_URL`
- 修改 `BaseUrl` 使用 `SSO_CONFIG`

**验收标准**:
- 无硬编码 URL
- 重定向使用正确的登录页 URL

---

### 3. 修改 `src/pages/SSO.js` 清理 import 并使用配置

**描述**: 清理 SSO 页面，移除未使用的 import，使用 ssoConfig

**文件**: `src/pages/SSO.js`

**修改内容**:
- 移除未使用的 `useState`, `useEffect` import
- 导入 `SSO_CONFIG`
- 替换硬编码 URL 为 `SSO_CONFIG` 引用

**验收标准**:
- 无未使用的 import
- 使用配置文件中的 URL

---

### 4. 验证重定向逻辑正确

**描述**: 确认未登录用户访问受保护页面时正确跳转到 graph 登录页

**验收标准**:
- 访问受保护页面自动跳转到 `https://graph.hottol.com/sign`
- redirectUrl 参数正确传递

---

### 5. 验证 SSO 页面渲染正常

**描述**: 确认 `/sso` 页面正确渲染，无样式冲突

**验收标准**:
- 页面正确显示浅色渐变背景和居中卡片
- 与 Layout 无样式冲突
- 登录成功/失败状态正确显示