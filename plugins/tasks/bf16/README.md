---
locale: en
translations:
  zh-CN: README.zh-CN.md
---
# bf16.ai

Connects a Task Plugin (type 61) channel to [bf16.ai](https://bf16.ai) with native pass-through routing for OpenAI Chat Completions, OpenAI Responses, and Anthropic Messages, live model discovery, and account balance reporting.

"bf16" is a brand name, not a numeric precision claim.

## Channel setup

1. Create a channel with type **Task Plugin (61)** and bind it to the `bf16` plugin.
2. Paste an API key (`sk-bf16-v1-...`) from the [bf16.ai key console](https://bf16.ai/dashboard/keys). Put one key per line for multi-key channels.
3. Leave **Base URL** empty to use the default `https://api.bf16.ai` (do not append `/v1`). Change it only when routing through an internal proxy or mirror.
4. Click **Fetch Models** to load the live catalog from `GET /v1/models`, or select from the built-in fallback list.

## Models and endpoints

All inference routes pass the client wire format through unchanged (`converter: "none"`).

| Endpoint | Upstream path | Auth header |
| --- | --- | --- |
| `POST /v1/chat/completions` | `/v1/chat/completions` | `Authorization: Bearer <key>` |
| `POST /v1/responses` | `/v1/responses` | `Authorization: Bearer <key>` |
| `POST /v1/messages` | `/v1/messages` | `x-api-key: <key>` |
| `GET /v1/models` | `/v1/models` | `Authorization: Bearer <key>` |

Default fallback model IDs included in the manifest (use **Fetch Models** for newly added models):

- Smart routers: `bf16/auto`, `bf16/auto:fast`, `bf16/auto:coding`, `bf16/auto:reasoning`
- Open-weight models: `bf16/deepseek-v4.1-flash-1017-exl3-2.5bpw`, `deepseek/deepseek-v4.1-flash-uncensored`, `deepseek/deepseek-v4.1-flash-uncensored-fast`, `moonshotai/kimi-k3.1-pro-uncensored`, `qwen/qwen4-35b-a3b-uncensored`, `zai-org/glm-5.3-flash-uncensored`, `zai-org/glm-5.3-uncensored`

## Balance query

Channel balance checks call `GET /v1/me` on the configured Base URL using the channel key in `Authorization: Bearer <key>`.

- `amount` reports `balance.available_usd` in `USD` (spendable credit excluding `balance.reserved_usd` held for in-flight requests).
- When returned by `/v1/me`, active concurrency (`concurrency.in_use` / `concurrency.limit`) is shown as a quota window in `requests`.

## Billing

Relay token billing is handled by New API using the token usage reported by upstream responses and your gateway's model pricing settings. Current provider token rates are listed at [bf16.ai/pricing](https://bf16.ai/pricing).

## Example

```bash
curl https://gateway.example.com/v1/chat/completions \
  -H "Authorization: Bearer sk-..." \
  -H "Content-Type: application/json" \
  -d '{"model": "bf16/auto", "messages": [{"role": "user", "content": "Hello"}]}'
```

## Limits and security

- Declares no extra `allowedHosts`: every request is sent only to the channel's configured Base URL host (`api.bf16.ai` by default).
- Does not declare image, audio, or embedding routes; only text and multimodal chat/responses/messages routes and `/v1/models` are routed.
- `zai-org/glm-5.3-uncensored` accepts text input only; the other listed models and smart routers accept text and image input.
- Requires a New API release that supports provider plugins (`meta.relay`) in Task Plugin API v1.
- Documentation: [bf16.ai/docs](https://bf16.ai/docs)
