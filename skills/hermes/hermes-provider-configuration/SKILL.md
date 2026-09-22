---
name: hermes-provider-configuration
description: "Use when configuring a Hermes model provider."
version: 1.0.0
author: Hermes curator
license: MIT
platforms: [windows, linux, macos]
metadata:
  hermes:
    tags: [hermes, providers, models, custom-endpoint, api-key, gateway, configuration]
---

# Hermes Provider Configuration

Use this skill when connecting Hermes Agent to a new inference provider, especially one exposing an OpenAI-compatible endpoint. The deliverable is a working, inspectable configuration backed by Hermes output, not merely a YAML edit.

## Workflow

1. Load the `hermes-agent` skill and its provider reference first. Treat the live Hermes installation and official documentation as authoritative when they disagree with older examples.
2. Discover the active Hermes home and credential paths with `hermes config`. Do not assume the process uses the OS home directory; portable installations may resolve to a bundled `.hermes` directory.
3. Inspect the current model with `hermes config`, and inspect config structure without printing secrets. Preserve unrelated settings.
4. Check the current CLI and source for the provider's actual supported transport. Hermes custom endpoints use `provider: custom`, `model.base_url`, and `model.default`; `model.api_mode` may be set explicitly when the endpoint requires a non-default transport.
5. Store API credentials in Hermes' credential store or `.env`, never in chat, shell output, or committed config. Do not echo the secret during verification.
6. Apply changes using `hermes config set` where possible. A typical custom OpenAI-compatible endpoint is:
   ```yaml
   model:
     provider: custom
     base_url: https://provider.example/v1
     default: provider-model-id
     api_mode: chat_completions
   ```
   Use `codex_responses` only when the endpoint and Hermes transport explicitly support the Responses wire format.
7. Restart the gateway only after writing configuration. A restart can interrupt active agents; report that it occurred.
8. Verify with both `hermes config` and `hermes status`. Confirm provider, model, endpoint, and gateway state. Inspect `hermes logs errors` for fresh authentication, routing, quota, or protocol errors.
9. For a real integration claim, exercise an actual model request or provider model probe. Configuration and a running gateway alone do not prove inference works.
10. Check cron jobs after changing the global model. Hermes may warn that stored model snapshots differ; inspect jobs and pin intended provider/model values instead of assuming they follow the global setting.

## Custom endpoint decisions

Prefer `hermes model` when the endpoint needs model discovery, custom-provider registration, or API-mode selection. Prefer `hermes config set` for deterministic scripted changes when exact fields are known. Do not install a third-party provider plugin merely because a provider has one; first establish whether the built-in custom endpoint covers the requested path.

Vendor names such as `volcengine` or `ark` are not valid Hermes provider identifiers just because the vendor uses those words. Use the provider name Hermes actually registers. For Ark Agent Plan endpoints, verify base URL, model identifier, account entitlement, and transport independently before selecting `codex_responses`.

## Verification standard

Report these separately: configuration persisted; gateway restarted and running; credentials detected without revealing them; real inference succeeded or failed with the provider's reason.

If the key is present but inference fails with a quota or credit error, treat that as account, billing, or entitlement trouble, not proof that Hermes routing is wrong.

## Pitfalls

- Portable Hermes may use `D:/hermers/hermes_portable/.hermes/config.yaml` and `.env` rather than `C:/Users/<user>/.hermes`.
- `hermes config` summarizes credential state; direct `.env` reads may be blocked by safety tooling. Use Hermes commands for inspection and never print the key.
- A successful gateway restart does not validate the endpoint or model.
- Existing logs can contain unrelated historical failures. Compare timestamps and distinguish new errors from old quota, memory-service, or messaging warnings.
- Avoid rewriting the entire YAML with an unavailable parser or generic serializer; this can fail on missing dependencies or create unrelated formatting churn.
- **Quota exhaustion masquerades as network timeouts.** A provider 429 (e.g. Volcengine `AccountQuotaExceeded`, 5-hour rolling window) makes Hermes retry `api_max_retries` times; initial attempt + retries can drag a request to ~127s before failing, which looks exactly like a tunnel/network timeout from the client's perspective. Grep `logs/errors.log` for `429|usage quota|AccountQuotaExceeded` before blaming the network. The error message carries the reset time; quota clears on its own.
- **`api_mode: codex_responses` can be silently downgraded for non-OpenAI hosts.** In Hermes 0.20.0, `hermes_cli/runtime_provider.py::_resolve_plain_custom_api_mode` clears an explicitly configured `codex_responses` when `_detect_api_mode_for_url` doesn't recognize the host (it only knows api.openai.com / api.x.ai / Anthropic hosts) — ark.cn-beijing.volces.com is not recognized, so requests silently fall back to `chat_completions` and the provider 401s with "API key format is incorrect" even though the key is valid (direct provider probe returns 200). Grep `agent.log` for `Ignoring persisted custom api_mode`. Source patch (respect explicit config when detection is None) is an upgrade-overwritten workaround; upstream as a PR if possible.
- **After a 429, the credential pool may carry a stale `exhausted` status.** Check `auth.json` credential_pool entry (`last_status: exhausted`) for the affected provider after quota resets; reset the status and restart the gateway if 401s persist despite a valid key and correct api_mode.
- **Probe tools differ across the layers:** Python `urllib` is blocked by Cloudflare 1010 (Bot Fight Mode fingerprint) while `curl` passes — use curl (optionally with a browser UA) to test through the public tunnel. Conversely, git-bash curl mangles Chinese payloads (NonUTF8Body / false 500) when probing the provider directly — use Python for Chinese direct probes. Pick the probe tool per layer.

## Session-specific reference

See `references/ark-custom-endpoint.md` for the verified Ark/Volcengine configuration shape, live-inference results, the named-provider (custom_providers + auth.json credential-pool fingerprint) recipe for picker visibility, and the empty-content `missing input.content` pitfall.
