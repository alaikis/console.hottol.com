# Tasks: HOTTOL 多语言 Open SDK 封装

## 1. 各语言 SDK 代码验证与修复

- [x] 1.1 运行 `sdk/python` 测试，修复签名/HTTP 问题
- [x] 1.2 运行 `sdk/javascript` 测试，修复签名/HTTP/类型定义问题
- [x] 1.3 运行 `sdk/go` 测试，修复签名/HTTP 问题
- [x] 1.4 运行 `sdk/java` 测试，修复签名/HTTP/JSON 问题
- [x] 1.5 运行 `sdk/php` 测试，修复签名/HTTP/cURL 问题

## 2. 跨语言一致性

- [x] 2.1 确认所有语言使用同一签名测试向量并输出同一 hex/Base64 值
- [x] 2.2 确认便捷方法名称、端点路径与 `public/sdk/hottol-open-sdk.js` 对齐
- [x] 2.3 确认响应信封解析与 `HottolError` 错误字段一致

## 3. 文档与发布说明

- [x] 3.1 完善 `sdk/README.md` 矩阵（语言/目录/运行环境/依赖/测试命令）
- [x] 3.2 为每语言 SDK 目录补充独立 README/快速示例
- [x] 3.3 补充版本策略、发布渠道建议与密钥安全建议

## 4. 纳入版本控制与 CI 钩子

- [x] 4.1 将 `sdk/` 目录加入 Git 跟踪
- [x] 4.2 在 `package.json`/`Makefile`/CI 脚本中添加各语言测试命令占位
- [x] 4.3 更新 `.gitignore`（如需要忽略各语言构建产物）

## 5. 验收

- [x] 5.1 全语言测试通过
- [x] 5.2 `public/openapi/hottol-openapi.json` 路径与 SDK 调用路径一致
- [x] 5.3 文档可被新开发者独立照做
