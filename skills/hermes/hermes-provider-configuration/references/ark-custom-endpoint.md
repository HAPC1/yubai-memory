# Ark Custom Endpoint Reference

## Verified configuration shape

In the originating Windows portable installation, Hermes resolved its active files to:

- `D:/hermers/hermes_portable/.hermes/config.yaml`
- `D:/hermers/hermes_portable/.hermes/.env`

The persisted model block was:

```yaml
model:
  provider: custom
  base_url: https://ark.cn-beijing.volces.com/api/plan/v3
  default: ark-code-latest
  api_mode: codex_responses
```

The credential was stored in `.env` under the vendor-specific key `VOLCENGINE_API_KEY`. The key value must never be copied into this reference or displayed in verification output.

## Commands used successfully

```bash
hermes config set model.provider custom
hermes config set model.base_url https://ark.cn-beijing.volces.com/api/plan/v3
hermes config set model.default ark-code-latest
hermes config set model.api_mode codex_responses
hermes gateway restart
hermes config
hermes status
hermes logs errors
```

## What was actually verified

`hermes config` reported the custom provider, Ark base URL, `ark-code-latest`, and `codex_responses`. `hermes status` reported `Custom endpoint` and a running gateway after restart.

A later session completed **successful live inference** against Ark through the public tunnel (`https://api.hapc.store/v1/chat/completions`, model field `hermes-agent`, `Authorization: Bearer <API_SERVER_KEY>`). Verified cases: short single-turn (1.5-16s), system-last ordering, missing-content assistant message, empty-content user message, and stream=true multi-turn — all returned 200 with real model output. So the endpoint, key, entitlement, and `codex_responses` transport are all proven working.

## Named provider entry (model picker visibility)

An anonymous `model.provider: custom` block works at runtime but does NOT create a switchable entry in `hermes model` / client provider lists. To make the provider appear as a named option (verified: picker shows `volcengine (ark.cn-beijing.volces.com/api/plan/v3) — ark-code-latest` as active):

1. Add a named entry to the `custom_providers` list in `config.yaml` (e.g. `name: volcengine`, same `base_url` / `model` / `api_mode`, inline `api_key`, plus a `models` metadata map with `context_length`). Insert alongside existing entries like `juziapi`.
2. Add a matching `custom:<name>` entry to `auth.json` credential_pool with:
   - `label`: the provider name
   - `source`: `config:<name>`
   - `auth_type`: `api_key`
   - `fingerprint`: `sha256:` + first 16 hex chars of SHA-256 of the secret value (verified against `agent/credential_persistence.py`)
3. Restart the gateway. Verify with `hermes status` (model + provider) and the picker listing the named entry.

The provider is a named custom endpoint, not a first-class built-in provider; runtime context reports it as `custom:volcengine`.

## Known pitfall: empty-content messages → 400 `missing input.content`

Large client histories (e.g. SullyOS sending 351 messages / 166KB, including an empty assistant turn saved from an interrupted stream) trigger Volcengine `HTTP 400 MissingParameter: missing input.content` when Hermes converts OpenAI `messages` to the Responses `input` array. It is a request-body problem, not a config problem — do not chase api_mode/base_url (external AI pasted analyses claiming this are wrong). Hermes self-heals via `repair_empty_non_final_messages` (logs show `Pre-call sanitizer: healed N empty non-final message(s)`); otherwise clear the client session or filter empty-content messages in `_handle_chat_completions`.

## Known pitfall: 429 quota exhaustion → client sees ~127s "Load failed" (2026-08-30)

The Volcengine Agent Plan enforces a **5-hour rolling usage quota**. When exhausted, every request (regardless of size) returns `HTTP 429 AccountQuotaExceeded: You have exceeded the 5-hour usage quota. It will reset at <timestamp>`. Hermes then retries per `agent.api_max_retries: 3`; initial + 3 retries with backoff drag the call to ~127-128s before failing — **indistinguishable from a network/tunnel timeout from the client's view** (SullyOS reports `TypeError: Load failed`, 0 bytes, ~127s).

Diagnosis:
1. Grep `logs/errors.log` for `429|usage quota|AccountQuotaExceeded` — the reset timestamp is in the message. Quota clears on its own; no config change needed.
2. Do NOT misattribute to tunnel jitter / context size / session sharing — check logs first.
3. The 429 also stamps the provider's `auth.json` credential_pool entry with `last_status: exhausted` — a stale marker that can cause persistent 401s after quota resets (see next pitfall).

## Known pitfall: valid key still 401 "API key format is incorrect" after quota reset (2026-08-30)

Symptom: direct provider probe returns 200 with the same key, but requests through Hermes return `HTTP 401 AuthenticationError: The API key format is incorrect`.

Root cause (Hermes 0.20.0): `hermes_cli/runtime_provider.py::_resolve_plain_custom_api_mode` clears an explicitly configured `api_mode: codex_responses` whenever `_detect_api_mode_for_url(base_url)` returns anything other than `codex_responses`. That detector only knows api.openai.com / api.x.ai / Anthropic hosts — `ark.cn-beijing.volces.com` is unrecognized (returns None), so the config is dropped and the request silently falls back to `chat_completions`, which Volcengine rejects for that key → 401.

Diagnosis/fix:
1. Grep `logs/agent.log` for `Ignoring persisted custom api_mode` — presence = downgrade happened.
2. Direct probe to isolate: `curl -X POST https://ark.cn-beijing.volces.com/api/plan/v3/responses -H "Authorization: Bearer $KEY" -d '{"model":"ark-code-latest","input":"say OK","max_output_tokens":20}'` → 200 means key is fine and the problem is Hermes-side transport.
3. Source patch (verified, unit-tested 3/3; **overwritten by Hermes upgrades — reapply or upstream**): change the downgrade condition to only fire when detection yields a *conflicting* explicit mode — `if configured_mode and detected_mode and detected_mode != configured_mode:` — so unknown hosts keep the explicit config.
4. If 401 persists after the patch: reset the stale `last_status: exhausted` on the `custom:volcengine` credential-pool entry in `auth.json` and restart the gateway.

## Probe tool selection per layer (learned the hard way)

- **Public tunnel (Cloudflare in front):** Python `urllib` gets blocked with HTTP 403 `error code: 1010` (Bot Fight Mode flags non-browser TLS/fingerprint); `curl` passes (default UA works, browser UA safest). Use curl for tunnel tests.
- **Direct provider probe (bypassing Cloudflare/Hermes):** git-bash `curl` mangles Chinese payloads → false `InvalidParameter.NonUTF8Body` (400) or `InternalServiceError` (500). Use Python (`execute_code` + `json.dumps`) for Chinese payloads.
- Health-check endpoints (`/health`) pass through fine either way; the difference only bites on real POST bodies with non-browser fingerprints.
