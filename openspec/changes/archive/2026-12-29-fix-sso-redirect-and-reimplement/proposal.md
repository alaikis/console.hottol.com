# Proposal: Fix SSO Redirect & Reimplement SSO Page

## 问题 (Problem)

### 当前症状
1. 用户访问需要登录的页面时，重定向到 `https://devhub.hottol.com/sso?redirectUrl=/`（错误的 URL）
2. 期望重定向到 `https://graph.hottol.com/sign`（真正的登录页）
3. SSO 页面样式错乱，与 Layout 冲突

### 根因分析
1. `request.js` 中 `ssoGraphUrl` 是硬编码的 `"https://graph.hottol.com/sign"`，未使用环境变量
2. 登录重定向逻辑分散在 `request.js`（拦截器）和 `SSO.js`（页面）两处
3. `.env` 文件不参与生产构建（Vite 编译时内联 `VITE_*` 到产物，`.env.production` 不入库）
4. 当前 SSO 页面混合使用类组件和 hooks，样式与 Layout 冲突

## 目标 (Goal)

1. 创建集中式配置文件 `src/utils/ssoConfig.js`，用于管理 SSO 相关 URL
2. 修复重定向逻辑，确保正确跳转到 `graph.hottol.com/sign`
3. 重新实现 SSO 页面，移除不需要的 import，纯类组件实现
4. 解决与 Layout 的样式冲突

## 范围 (Scope)

- 修改 `src/utils/request.js`
- 修改 `src/pages/SSO.js`
- 创建 `src/utils/ssoConfig.js`
- 样式文件 `src/pages/sso.css` 保持现有样式（已重新实现）

## 非目标 (Out of Scope)

- 不修改后端 OAuth 配置
- 不修改登录成功后的 token 兑换逻辑
- 不修改路由守卫逻辑

## 验收标准 (Acceptance Criteria)

1. 未登录用户访问任意页面时，正确重定向到 `https://graph.hottol.com/sign`
2. SSO 页面在 `/sso` 路径正确渲染，无样式冲突
3. 登录成功后正确回跳到原始目标页面
4. 配置集中管理，易于维护