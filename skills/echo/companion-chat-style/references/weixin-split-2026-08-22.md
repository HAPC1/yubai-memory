# 微信多气泡拆分实验记录（2026-08-22）

## 根因结论（已确认）

**Hermes 桌面应用打包了自己独立的 runtime 代码副本**。编辑 `D:\hermers\hermes_portable\hermes-agent\gateway\platforms\weixin.py`（或其他 `.py` 源码）、删除 `__pycache__/*.pyc` 缓存，对桌面版 gateway 的运行时**完全无效**——源码目录只是源码，桌面二进制内部有自己的代码拷贝。

- `hermes logs` 显示的是旧代码路径的行为，debug 日志打印不出来
- `transform_llm_output` plugin hook（tidier）能生效，因为插件从 `~/.hermes/plugins/` 动态加载，不走打包代码
- `split_multiline_messages: true` 配置存在但 gateway 运行时不读——因为读配置的代码也在打包副本里，配置读取逻辑可能在 bundle 中版本不一致
- **只要用 Hermes 桌面版，就无法通过改源码修复气泡拆分问题**

## 验证关键证据

1. **源码 vs 日志对照**：在 `base.py` 和 `weixin.py` 分别插入 `logger.info("[SPLIT-DEBUG-BASE] ...")` 和 `logger.info("[SPLIT-DEBUG-CHUNK] ...")`，重启桌面版后发多条消息，gateway.log 中**从未出现**这两条 debug 记录——证明桌面版跑的代码不是 `hermes-agent/` 源码目录下的文件。

2. **发送链路对照**：日志里 `Sending response (567 chars)` 打印总字符数，没有 chunks 拆分痕迹。源码中 `send()` → `_split_text` → 逐 chunk 发送的链路确实存在且函数本地测试返回正确多 chunk，但桌面版运行时不走这段源码。

3. **rate limit 佐证**：12:17 发 567 字符消息后紧跟 `ERROR: iLink sendmessage rate limited; cooldown active for 30.0s`，说明 iLink 侧对高频发送有限流保护——即使拆分生效了，也可能被限流合并。这是第二层障碍。

4. **pycache 验证**：手动删除整个 `__pycache__/` 目录后重启，桌面版**依然**打印不出 debug 日志——证明它不重新编译源码目录，而是直接加载 bundle 内预编译代码。

## 已验证事实

### transform_llm_output 是 plugin hook，不是 shell hook

- `agent/turn_finalizer.py`：`_hook_result = _invoke_hook("transform_llm_output", response_text=final_response, ...)`
- `_invoke_hook` 来自 `hermes_cli.lifecycle`，最终调 `hermes_cli.plugins.invoke_hook()`
- shell hook 只接受 `{"context": "..."}` 格式，不能替换 response_text

### Plugin 注册方式

- 插件目录：`~/.hermes/plugins/<name>/`
- 清单文件 `plugin.yaml`，必须声明 `hooks: [transform_llm_output]`
- 入口 `__init__.py` 必须实现 `register(ctx)`，内部调 `ctx.register_hook("transform_llm_output", callback)`

### tidier 插件（已部署，生效）

- 位置：`D:\hermers\hermes_portable\.hermes\plugins\tidier\`
- 功能：用 regex 删除整行分隔线，保留行内符号
- 效果：已确认生效

### 函数本地测试

- `_split_text_for_weixin_delivery(test, 2000, True)` 对空行分隔文本返回 3 个正确 chunk ✓
- 但 gateway 实际发信仍合并为 1 条气泡 ✗（因为源码改了也进不了桌面版 bundle）

## 不可行路径

- Skill 层 `ctx.send_message()` 接口不存在，Agent 无法直接发微信消息
- 编辑 hermes-agent 源码目录：桌面版不读取
- 删除 __pycache__ 后重启：桌面版不重新编译，仍跑 bundle 内代码

## 替代方案

- **切换到 CLI 模式**启动 gateway（源码版）：`hermes gateway run`。源码目录下的修改（`weixin.py` 的 `_split_multiline_messages`、`base.py` 的 `send()` 链路）会真正生效。代价：桌面应用窗口不再作为 gateway 控制器使用，需额外配置 API Server 接收聊天输入。**用户已选择此方向。**
- 接受现状：tidier 去掉分隔线 + 空行变成气泡内换行，能用

## 注意事项

- 切换 CLI 前确保桌面版未启动 gateway，避免 iLink 会话冲突
- CLI gateway 与桌面版共享同一 config.yaml（`~/.hermes/config.yaml`），配置无需重复设置
- 切换 CLI 后 debug 打印可加回 `weixin.py`/`base.py` 验证 chunks 拆分生效
- iLink rate limit（30s cooldown）是独立问题，即使拆分生效也需注意 chunk 间隔（`send_chunk_delay_seconds` 默认 1.5s）