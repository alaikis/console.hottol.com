## Why

当前系统登录验证码（由后端生成）频繁出现数字显示不全的问题，导致用户无法识别或无法刷新，造成登录失败和用户体验下降。同时，开发团队在长会话中缺乏标准化的上下文压缩与保留机制，导致上下文丢失和开发规范执行不一致。

## What Changes

- 分析并实施更合适的登录验证方式：优先无感验证（如行为分析、设备指纹），仅在必要时要求最小程度的人机交互
- 将自动压缩上下文机制写入开发规范（AGENTS.md），并着重强调其使用时机与规范

## Capabilities

### New Capabilities
- `login-verification`: 改进登录验证系统，提升用户体验与安全性
- `context-compression`: 标准化上下文压缩机制并写入开发规范

### Modified Capabilities
（无现有能力变更）

## Impact

- 前端：SSO 登录流程、request.js 拦截器、AGENTS.md 开发规范
- 后端：apigate 登录验证码生成与校验接口
- 文档：AGENTS.md 编码规范章节
