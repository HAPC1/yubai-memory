# 部署说明（site/）

## 线上地址

| 项目 | 值 |
|---|---|
| 域名 | https://yubai.hapc.store |
| 服务器 | HK UCloud 165.154.70.125（Ubuntu 24.04） |
| 站点根目录 | `/var/www/yubai`（不是 `/dist` 子目录，已去掉一层） |
| 回源链路 | Cloudflare → cloudflared tunnel `airp` → `http://127.0.0.1:80`（Caddy `caddy-direct` 按 Host 路由） |
| Caddy 配置 | `/etc/caddy/Caddyfile` 末尾 `http://yubai.hapc.store { ... }` 块 |

子页面：`/story/`、`/recruiter/`、`/comic-proto/`、`/cube-proto/`、`/mode2-proto/`、`/compare/`、`/type-specimen/`

## 构建

本机系统 Node 是 v22.23.2，**低于 Astro 要求的 >=22.23.4**，会直接报错退出。用随附的便携 Node：

```bash
export PATH="/c/Users/24764/AppData/Local/hermes/cache/scratch/node-v22.23.5-win-x64:$PATH"
cd /d/yubai-memory/site && node -v && npm run build
```

产物在 `site/dist/`，8 个静态页，约 26 MB（`assets/` 占 22 MB 图）。

已知无害警告：`/assets/walker-sprite-walk.png` 未解析——该组件设计为「图存在才切序列帧，否则回退 SVG 小人」，不补也能跑。

## 上传（原子发布，零停机 + 自动清理旧产物）

不要直接 `tar -xf` 原地覆盖线上目录（会导致旧哈希文件堆积，且覆盖瞬间可能出现新 HTML 引用旧 JS 的白屏）。改为解压到带时间戳的新版本目录，再原子切换软链 `current`（Caddy `root * /var/www/yubai/current`）：

```bash
REL=$(date +%Y%m%d-%H%M%S)
cd /d/yubai-memory/site/dist && tar -cf - . | ssh -i ~/.ssh/airp_cloud ubuntu@165.154.70.125 "
  set -e
  mkdir -p /var/www/yubai/releases/$REL
  tar -xf - -C /var/www/yubai/releases/$REL
  ln -sfn /var/www/yubai/releases/$REL /var/www/yubai/current
  # 仅保留最近 5 个版本，自动清理历史旧目录
  ls -1dt /var/www/yubai/releases/* | tail -n +6 | xargs -r rm -rf
"
```

## Caddy（含压缩 + 静态缓存策略）

建议 `/etc/caddy/Caddyfile` 对应站点块配置压缩与分级缓存：

```caddyfile
http://yubai.hapc.store {
  root * /var/www/yubai/current
  encode zstd gzip

  # 带内容哈希的构建产物：强缓存 1 年 + immutable
  @immutable path /_astro/* /fonts/*
  header @immutable Cache-Control "public, max-age=31536000, immutable"

  # 图片资源：缓存 30 天
  @media path /assets/*
  header @media Cache-Control "public, max-age=2592000"

  # HTML 页面：协商缓存，确保发布后立即生效
  @html path / *.html */
  header @html Cache-Control "no-cache"

  file_server
  handle_errors {
    @404 expression {http.error.status_code} == 404
    rewrite @404 /404.html
    file_server
  }
}
```

校验并热重载：

```bash
sudo caddy validate --config /etc/caddy/Caddyfile   # 必须 Valid
sudo systemctl reload caddy-direct                  # 注意单元名不是 caddy.service
```

## 隧道

`yubai.hapc.store` 挂在既有 tunnel `airp`（`/home/ubuntu/.cloudflared/config.yml`）上，插入位置在 `http_status:404` 兜底之前。
改完必须 `sudo systemctl restart cloudflared`。

**坑**：曾有一个 12 月 2 日手工起的 `cloudflared tunnel run airp` 残留进程（PID 1870177），与 systemd 实例同时在线，导致同一 URL 随机 404/200。排查方式：

```bash
ps aux | grep 'tunnel run airp' | grep -v grep   # 只应有一条
cloudflared tunnel info airp                       # 只应有一个 connector
```

## 验证（在 VPS 上跑，别用本机 curl）

```bash
for p in / /story/ /recruiter/ /comic-proto/ /type-specimen/; do
  printf '%-18s ' $p; curl -s -o /dev/null -w '%{http_code} %{size_download}b\n' https://yubai.hapc.store$p
done
```

本机 curl 会走本地代理（DNS 返回 198.18.x 假地址），状态码不可信。
