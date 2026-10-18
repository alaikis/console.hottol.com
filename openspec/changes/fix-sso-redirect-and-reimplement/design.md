# Design: Fix SSO Redirect & Reimplement SSO Page

## 架构决策

### 1. 集中式 SSO 配置

创建 `src/utils/ssoConfig.js` 统一管理 SSO 相关 URL：

```javascript
// 生产环境使用硬编码（.env 不参与构建），开发环境支持覆盖
export const SSO_CONFIG = {
  // 登录表单页（graph.hottol.com）
  GRAPH_URL: import.meta.env.VITE_SSO_GRAPH_URL || "https://graph.hottol.com/sign",
  // SSO 回调页（devhub.hottol.com/sso）
  CALLBACK_URL: import.meta.env.VITE_SSO_URL || "https://devhub.hottol.com/sso",
};
```

### 2. 重定向流程

```
用户访问受保护页面
    │
    ▼
请求拦截器检测无 token
    │
    ▼
getSignUrl() → 读取 SSO_CONFIG.GRAPH_URL
    │
    ▼
window.location.href = https://graph.hottol.com/sign?redirectUrl=...
    │
    ▼
用户登录成功
    │
    ▼
graph 回跳 CALLBACK_URL?code=xxx&redirectUrl=...
    │
    ▼
SSO 页面用 code 兑换 token
    │
    ▼
跳转原始目标页面
```

### 3. SSO 页面实现

- 纯类组件：`class SSO extends Component`
- 移除未使用的 `useState`, `useEffect` import
- 使用 `SSO_CONFIG` 替代硬编码 URL
- 保持现有的浅色渐变卡片样式

### 4. 文件变更清单

| 文件 | 操作 |
|------|------|
| `src/utils/ssoConfig.js` | 新建 - 集中配置 |
| `src/utils/request.js` | 修改 - 使用 ssoConfig |
| `src/pages/SSO.js` | 修改 - 清理 import，使用配置 |
| `src/pages/sso.css` | 保持现有 |

## 数据流

1. **未登录重定向**：
   - `request.js` 拦截器 → `getSignUrl()` → `SSO_CONFIG.GRAPH_URL`

2. **SSO 页面回跳**：
   - `SSO.js` 检测无 code → 跳转 `SSO_CONFIG.GRAPH_URL`

3. **Token 兑换**：
   - `SSO.js` 持有 code → 调用 `graph/exchangetoken` → 存储 token → 跳转目标

## 关键代码变更

### ssoConfig.js (新建)

```javascript
const isDev = import.meta.env.DEV;

export const SSO_CONFIG = {
  GRAPH_URL: isDev
    ? (import.meta.env.VITE_SSO_GRAPH_URL || "https://graph.hottol.com/sign")
    : "https://graph.hottol.com/sign",
  CALLBACK_URL: isDev
    ? (import.meta.env.VITE_SSO_URL || "https://devhub.hottol.com/sso")
    : "https://devhub.hottol.com/sso",
};
```

### request.js (修改)

```javascript
import { SSO_CONFIG } from './ssoConfig';

function getSignUrl() {
  var redirectPath = window.location.pathname;
  return `${SSO_CONFIG.GRAPH_URL}?redirectUrl=${encodeURI(redirectPath)}`;
}
```

### SSO.js (修改)

```javascript
import { SSO_CONFIG } from "../utils/ssoConfig";

// 跳转登录页
var target = SSO_CONFIG.GRAPH_URL;
```

## 兼容性

- 保持与现有后端 OAuth 流程兼容
- 不修改 token 兑换 API
- 不修改路由守卫逻辑