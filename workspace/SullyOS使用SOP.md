# 余白 SullyOS 使用 SOP（从关机到稳定链接）

> 更新：2026-08-30 · 链路：Hermes gateway(8642) ← Cloudflared隧道 → api.hapc.store → SullyOS前端

## 一、开机后（全自动，无需操作）

开机会自动启动两样：

1. **Cloudflared 隧道服务** — Windows 服务，AUTO_START，已开机自启
2. **Hermes gateway** — 通过「启动文件夹」里的 `yubai_gateway_autostart.bat` 延迟 15 秒自启

## 二、确认链路（推荐，约 30 秒）

双击运行：

```
D:\hermers\hermes_portable\.hermes\workspace\sullyos_boot_check.bat
```

它会依次检查 4 项并给出结果：

1. Hermes gateway 是否运行（未运行会自动拉起）
2. Cloudflared 服务是否运行（未运行会自动拉起）
3. 公网隧道 api.hapc.store 是否通
4. 真实发送一条测试消息，验证模型链路

**看到「✓ 全链路正常，可以打开 SullyOS 使用了」**，就说明一切就绪。

## 三、打开 SullyOS 使用

手机浏览器打开 SullyOS 前端（GitHub Pages 地址），直接发消息即可。

## 四、常见问题排查

| 现象 | 原因 | 处理 |
|------|------|------|
| 发消息一直转圈，最后 Load failed | 请求体太大(历史太长)或隧道抖动 | ① 新开一个会话；② 确认没开代理/梯子拦 api.hapc.store |
| 秒回 400 / missing input.content | 历史里有空消息(已修复，源码补丁) | 重启 gateway 后再试；升级 Hermes 后需重打补丁 |
| 提示 502 | 网关刚重启，隧道健康检查没跟上 | 等 10 秒再发 |
| 反复 Load failed 超时（127s左右） | Cloudflared 隧道假死（进程在但连接断） | 双击 sullyos_boot_check.bat，第 3 步会自动检测并提权重启 Cloudflared（弹 UAC 点"是"） |
| 打开页面但发不出去 | gateway 没起来 | 双击 sullyos_boot_check.bat 自动拉起 |

## 五、手动启动 gateway（兜底）

如果自启失效，手动跑：

```
D:\hermers\hermes_portable\hermes-agent\venv\Scripts\hermes.exe gateway start
```

## 六、网络注意事项

- **不要开代理/梯子**访问 api.hapc.store，会被拦截
- 电脑和手机最好在同一网络环境下，隧道延迟更低
- 若隧道反复超时：重启 Cloudflared 服务（check_tunnel.bat 可做）

## 七、已知限制

- 单次请求上下文别积累太长（历史十几万字会撞 Cloudflare 隧道 ~128 秒超时），**聊久了开新会话**
- 空消息补丁在 api_server.py 里，Hermes 升级后需要重新打补丁
