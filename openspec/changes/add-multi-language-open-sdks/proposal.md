# Proposal: 完成并验证 HOTTOL 多语言 Open SDK 封装

## Why

`public/sdk/hottol-open-sdk.js` 已在提交 `7b91051` 中上线，但仓库根目录新出现的 `sdk/` 目录包含 Python、JavaScript/TypeScript、PHP、Java、Go 五套语言 SDK，目前全部未跟踪、未验证，也未与浏览器 UMD 版本及开放平台文档形成一致的交付物。

该变更将补齐并验收多语言 SDK 封装，使其可被外部开发者直接安装、运行、签名并调用 HOTTOL 开放平台。

## What

- 验收并修复 `sdk/` 下各语言 SDK 的源码、签名逻辑、测试用例与文档
- 统一响应信封、错误类型、便捷方法与跨语言签名向量
- 补充缺失的测试、示例与发布说明
- 将 SDK 目录纳入版本控制并建立基础 CI 验证路径

## Scope

- `sdk/python`、`sdk/javascript`、`sdk/php`、`sdk/java`、`sdk/go`
- `sdk/README.md`
- 与 `public/sdk/hottol-open-sdk.js` 的接口一致性检查

## Non-goals

- 修改现有开放平台后端鉴权逻辑
- 修改浏览器 UMD SDK 的发布渠道
- 实施各语言 SDK 的发布流水线与版本号管理
- 扩展其他语言（.NET、Ruby 等）

## Issue / Task Tracking

- `issue_id`: null
- `issue_type`: story
