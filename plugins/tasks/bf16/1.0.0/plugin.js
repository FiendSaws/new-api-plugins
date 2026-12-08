// bf16.ai provider plugin for New API.
//
// Relays OpenAI Chat Completions, OpenAI Responses, and Anthropic Messages
// natively to https://api.bf16.ai without format conversion, supports live
// model discovery via GET /v1/models, and reports account USD balance and
// concurrency quota via GET /v1/me.
//
// Docs: https://bf16.ai/docs
// Note: "bf16" is a brand name, not a numeric precision claim.

export const meta = {
  apiVersion: 1,
  key: "bf16",
  name: "bf16.ai",
  version: "1.0.0",
  icon: "text:BF",
  author: {
    name: "BF16 Team",
    url: "https://bf16.ai",
  },
  website: "https://bf16.ai",
  description: {
    en: "1M-context open-weight models via OpenAI & Anthropic APIs with ZDR",
    zh: "1M 上下文开源权重模型，原生兼容 OpenAI 与 Anthropic 接口",
  },
  baseUrl: "https://api.bf16.ai",
  keyHint: {
    en: "sk-bf16-v1-...",
    zh: "sk-bf16-v1-...",
  },
  models: [
    "bf16/auto",
    "bf16/auto:fast",
    "bf16/auto:coding",
    "bf16/auto:reasoning",
    "bf16/deepseek-v4.1-flash-1017-exl3-2.5bpw",
    "deepseek/deepseek-v4.1-flash-uncensored",
    "deepseek/deepseek-v4.1-flash-uncensored-fast",
    "moonshotai/kimi-k3.1-pro-uncensored",
    "qwen/qwen4-35b-a3b-uncensored",
    "zai-org/glm-5.3-flash-uncensored",
    "zai-org/glm-5.3-uncensored",
  ],
  relay: [
    {
      incoming_path: "/v1/chat/completions",
      upstream_path: "/v1/chat/completions",
    },
    {
      incoming_path: "/v1/responses",
      upstream_path: "/v1/responses",
    },
    {
      incoming_path: "/v1/messages",
      upstream_path: "/v1/messages",
      auth: {
        type: "header",
        name: "x-api-key",
        value: "{api_key}",
      },
    },
    {
      incoming_path: "/v1/models",
      upstream_path: "/v1/models",
    },
  ],
};

function truncateMessage(text) {
  const value = String(text || "").trim();
  if (value.length <= 480) {
    return value;
  }
  return value.slice(0, 477) + "...";
}

// Validates that each static channel key line is a single bf16.ai API key.
export function checkKey(ctx, key) {
  if (typeof key !== "string" || !key || /\s/.test(key)) {
    return {
      error: {
        en: "A bf16.ai API key cannot contain whitespace. Put one key per line.",
        zh: "bf16.ai 密钥不能包含空白字符，请每行填写一个密钥。",
      },
    };
  }
  if (key.slice(0, 8) !== "sk-bf16-") {
    return {
      error: {
        en: "bf16.ai API keys start with sk-bf16- (for example sk-bf16-v1-...).",
        zh: "bf16.ai 密钥应以 sk-bf16- 开头（例如 sk-bf16-v1-...）。",
      },
    };
  }
}

// Queries GET /v1/me on the channel Base URL for available USD balance and concurrency.
export function buildBalanceRequest(ctx) {
  return {
    method: "GET",
    path: "/v1/me",
    headers: {
      Authorization: "Bearer " + ctx.apiKey,
      Accept: "application/json",
    },
  };
}

export function parseBalance(ctx, response) {
  let body = null;
  if (response && typeof response.body === "string" && response.body) {
    try {
      body = JSON.parse(response.body);
    } catch (e) {
      body = null;
    }
  }

  const status = response ? response.status : 0;
  if (status !== 200) {
    const upstreamMsg =
      body && body.error && typeof body.error.message === "string"
        ? body.error.message
        : body && typeof body.message === "string"
          ? body.message
          : "";
    if (upstreamMsg) {
      return {
        error: truncateMessage("HTTP " + status + ": " + upstreamMsg),
      };
    }
    return {
      error: "bf16.ai balance request failed with HTTP " + status,
    };
  }

  if (
    !body ||
    !body.balance ||
    typeof body.balance.available_usd !== "number" ||
    !isFinite(body.balance.available_usd)
  ) {
    return {
      error: "bf16.ai balance response missing numeric balance.available_usd",
    };
  }

  const result = {
    amount: body.balance.available_usd,
    currency: "USD",
  };

  if (
    body.concurrency &&
    typeof body.concurrency.in_use === "number" &&
    isFinite(body.concurrency.in_use) &&
    body.concurrency.in_use >= 0 &&
    typeof body.concurrency.limit === "number" &&
    isFinite(body.concurrency.limit) &&
    body.concurrency.limit > 0
  ) {
    result.windows = [
      {
        name: {
          en: "Concurrent requests",
          zh: "并发请求",
        },
        used: body.concurrency.in_use,
        limit: body.concurrency.limit,
        unit: "requests",
      },
    ];
  }

  return result;
}
