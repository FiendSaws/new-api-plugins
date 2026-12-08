---
locale: zh-CN
---
# bf16.ai

将任务插件渠道（类型 61）接入 [bf16.ai](https://bf16.ai)，原生透传 OpenAI Chat Completions、OpenAI Responses 与 Anthropic Messages 接口，支持在线拉取模型列表和账户余额查询。

注：“bf16” 为品牌名称，不代表数值精度声明。

## 渠道设置

1. 新建渠道，渠道类型选择 **任务插件（61）**，并绑定 `bf16` 插件。
2. 填入从 [bf16.ai 密钥控制台](https://bf16.ai/dashboard/keys) 获取的 API Key（`sk-bf16-v1-...`）。多密钥渠道每行填写一个密钥。
3. **API 地址（Base URL）** 留空即可自动使用默认值 `https://api.bf16.ai`（不要附带 `/v1`）。仅在通过内网代理或镜像转发时修改。
4. 点击 **获取模型列表** 从 `GET /v1/models` 拉取最新目录，或直接从内置回退列表中选择模型。

## 模型与接口

所有推理路由均按客户端原始协议格式直接透传（`converter: "none"`）。

| 网关接口 | 上游路径 | 鉴权请求头 |
| --- | --- | --- |
| `POST /v1/chat/completions` | `/v1/chat/completions` | `Authorization: Bearer <key>` |
| `POST /v1/responses` | `/v1/responses` | `Authorization: Bearer <key>` |
| `POST /v1/messages` | `/v1/messages` | `x-api-key: <key>` |
| `GET /v1/models` | `/v1/models` | `Authorization: Bearer <key>` |

插件清单内置的回退模型 ID（新增模型请使用 **获取模型列表** 同步）：

- 智能路由：`bf16/auto`、`bf16/auto:fast`、`bf16/auto:coding`、`bf16/auto:reasoning`
- 开源权重模型：`bf16/deepseek-v4.1-flash-1017-exl3-2.5bpw`、`deepseek/deepseek-v4.1-flash-uncensored`、`deepseek/deepseek-v4.1-flash-uncensored-fast`、`moonshotai/kimi-k3.1-pro-uncensored`、`qwen/qwen4-35b-a3b-uncensored`、`zai-org/glm-5.3-flash-uncensored`、`zai-org/glm-5.3-uncensored`

## 余额查询

余额查询会使用渠道密钥（`Authorization: Bearer <key>`）请求渠道 Base URL 下的 `GET /v1/me`。

- 余额 `amount` 上报 `balance.available_usd`（币种 `USD`，即扣除在途预占 `balance.reserved_usd` 后的可用余额）。
- 当接口返回 `concurrency` 字段时，插件会将 `concurrency.in_use` / `concurrency.limit` 作为并发配额窗口（单位 `requests`）展示。

## 计费

中转请求由 New API 按上游返回的 token 用量及管理员在网关中配置的模型价格结算。实时费率请参阅 [bf16.ai/pricing](https://bf16.ai/pricing)。

## 示例

```bash
curl https://gateway.example.com/v1/chat/completions \
  -H "Authorization: Bearer sk-..." \
  -H "Content-Type: application/json" \
  -d '{"model": "bf16/auto", "messages": [{"role": "user", "content": "你好"}]}'
```

## 限制与安全

- 未声明额外的 `allowedHosts`，所有请求仅发往渠道配置的 Base URL 主机（默认 `api.bf16.ai`）。
- 仅提供文本/多模态对话、Responses、Anthropic Messages 与 `/v1/models` 路由，不包含图片生成、音频或向量接口。
- `zai-org/glm-5.3-uncensored` 仅支持文本输入；其余已列模型与智能路由均支持文本和图像输入。
- 需要支持 Task Plugin API v1 供应商插件（`meta.relay`）的 New API 版本。
- 开发文档：[bf16.ai/docs](https://bf16.ai/docs)
