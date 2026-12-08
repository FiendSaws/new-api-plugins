---
changelogVersion: 1
plugin: "bf16"
version: "1.0.0"
locale: "en"
translations:
  zh-CN: "CHANGELOG.zh-CN.md"
---
# Changelog

## [1.0.0]

### Added

- Route `POST /v1/chat/completions`, `POST /v1/responses`, and `POST /v1/messages` natively to `https://api.bf16.ai` without payload conversion, using Bearer authentication on OpenAI routes and `x-api-key` on Anthropic Messages.
- Fetch the live bf16.ai model catalog on Task Plugin (61) channels through `GET /v1/models`, with fallback declarations for the 4 smart routers (`bf16/auto`, `bf16/auto:fast`, `bf16/auto:coding`, `bf16/auto:reasoning`) and 7 concrete models.
- Report spendable account credit (`balance.available_usd` in `USD`) and active request concurrency (`concurrency.in_use` / `concurrency.limit`) from `GET /v1/me`.
- Validate channel API keys on save to reject whitespace and keys that do not begin with `sk-bf16-`.
