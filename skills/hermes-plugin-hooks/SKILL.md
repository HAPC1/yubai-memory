---
name: hermes-plugin-hooks
description: "Use when writing Hermes plugins for lifecycle hook events."
version: 1.0.0
metadata:
  hermes:
    tags: [hermes, plugin, hook, transform_llm_output, gateway]
---

# Hermes Plugin Hooks

Use when you need to intercept or rewrite data at Hermes lifecycle events — especially `transform_llm_output` to rewrite the model's final text before it's delivered to the user.

## Shell hooks vs plugin hooks — the most important distinction

The `/hooks` docs list both under "hooks" and it's easy to conflate them. They're two different dispatch mechanisms:

| Event | Mechanism | Where configured |
|---|---|---|
| `pre_tool_call`, `post_tool_call`, `pre_llm_call`, `pre_verify` | **shell hook** | `config.yaml` → `hooks:` block |
| `transform_llm_output`, `post_llm_call` | **plugin hook** | `~/.hermes/plugins/<name>/plugin.yaml` |
| `on_session_end`, `on_session_finalize` | either | either |

If you're adding a callback for `transform_llm_output` and find yourself writing shell scripts or editing `config.yaml`, stop — that's the wrong mechanism. `transform_llm_output` is dispatched via `hermes_cli.lifecycle.invoke_hook` → `plugins.invoke_hook`, which only fires plugin callbacks registered via `ctx.register_hook()`.

## Quick recipe: transform_llm_output

Place a plugin at `~/.hermes/plugins/<name>/` with two files.

### `plugin.yaml`
```yaml
name: tidier
version: 1.0.0
description: "Strip stray separator lines from LLM output."
author: "you"
hooks:
  - transform_llm_output
```

### `__init__.py`
```python
def register(ctx):
    ctx.register_hook("transform_llm_output", _on_transform)

def _on_transform(response_text: str = "", **_: Any) -> str:
    if not response_text:
        return response_text
    return response_text  # return modified text to replace; unchanged to no-op
```

**Return-value contract**: the first plugin that returns a non-empty string wins — that string replaces the LLM output verbatim. Return `None` or empty to skip.

**Callback kwargs** (from `turn_finalizer.py`): `response_text`, `session_id`, `model`, `platform`. Use `**_: Any` to swallow future additions safely.

## Other useful plugin hook events

Register the same way via `ctx.register_hook("<event>", callback)`:

- `pre_llm_call` — inject context into the next prompt. Return `{"context": "..."}`.
- `pre_tool_call` / `post_tool_call` — inspect/alter tool calls.
- `post_llm_call` — persist data, sync to external systems.
- `on_session_end` / `on_session_finalize` — cleanup, state persistence.

## File layout

```
~/.hermes/plugins/
  <name>/
    plugin.yaml        # manifest; `hooks:` list declares which events this plugin handles
    __init__.py        # entry module; must export `register(ctx)`
```

`~/.hermes/plugins/` is auto-discovered. Project plugins at `./.hermes/plugins/` exist but require `HERMES_ENABLE_PROJECT_PLUGINS=1`. Bundled plugins in `hermes-agent/plugins/` are immutable — don't edit them.

## Verification

Don't run `hermes doctor` just to check plugin load — it's slow (~30s+). Instead test-load the module with `importlib.util.spec_from_file_location`. Avoid `python -c` — it triggers approval prompts that time out.

## Activation

Plugins are discovered at gateway start. To activate or reload a plugin, **restart the gateway**. There is no live-reload. The gateway serves WeChat — restarting drops the connection briefly (~15s).