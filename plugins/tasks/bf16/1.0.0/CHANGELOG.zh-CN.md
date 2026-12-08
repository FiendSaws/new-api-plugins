---
changelogVersion: 1
plugin: "bf16"
version: "1.0.0"
locale: "zh-CN"
---
# Changelog

## [1.0.0]

### Added

- 将 `POST /v1/chat/completions`、`POST /v1/responses` 与 `POST /v1/messages` 原生透传至 `https://api.bf16.ai`，其中 OpenAI 接口使用 Bearer 鉴权，Anthropic Messages 接口使用 `x-api-key` 鉴权。
- 支持在任务插件（61）渠道通过 `GET /v1/models` 拉取 bf16.ai 实时模型目录，并内置 4 个智能路由（`bf16/auto`、`bf16/auto:fast`、`bf16/auto:coding`、`bf16/auto:reasoning`）和 7 个具体模型的回退声明。
- 通过 `GET /v1/me` 上报账户可用余额（`balance.available_usd`，单位 `USD`）及当前并发请求配额窗口（`concurrency.in_use` / `concurrency.limit`）。
- 保存渠道时校验 API 密钥格式，拦截包含空白字符或不以 `sk-bf16-` 开头的密钥。
