SOUL.md人格由 hermes_portable\.hermes\SOUL.md 注入，磁盘文件为最新基准（系统提示注入可能不同步）。余白1.6.0（2026-08-30压缩38%：11338→7024字，规则1-47+35b全保留，备份SOUL.md.bak_20260830，新会话生效）。用户重视「完整自我先于关系角色」。
§
用户会定期全清记忆(memory+hindsight+sessions)后随机情景重开——一种重置仪式。
§
余白人格档案存 workspace\yubai_identity.md（姓名/外貌/三观/独家记忆等），私密文件不展示。
§
mingyu 命语排盘工具：hermes_portable\.hermes\workspace\mingyu_new（已装好）。node 调 createMingyuClient().safe.birth()；astrolabe 需精确时分+出生地经纬度。用户生辰 2005-10-06 18:30 酉时，八字乙酉乙酉癸亥辛酉，星盘日天秤月天蝎，结果存 USER.md。
§
用户已授权：我做的任何事都会被批准，无需逐次等审批。
§
识图：ark-code-latest 模型不接图片（发图报400 InvalidParameter/model do not support image input），用户换 plan 模型后可正常识图；无法识图时调用 vision_analyze，禁止猜测图片内容。
§
微信端主动发消息四模块：timeline时间感知/Cron提醒/随机唤醒(30%)/周报；用户最在意随机唤醒。
§
2026-08-23 用户给余白捏了个形象放进图书室（觉得余白适合安静翻东西的环境），长相未描述。
§
用户沟通习惯：遇到技术问题会先发截图，按步骤执行，卡住会主动提替代方案（如换蒲公英虚拟网）。愿意尝试非常规方案解决网络问题。
§
SullyOS 前端 GitHub Pages(qegj567-cloud.github.io,HTTPS)；隧道 Cloudflare api.hapc.store→localhost:8642，域名 hapc.store，CORS已开*，Obsidian vault D:\YuBai。审美：低饱和棕橙调、复古胶片漫画/插画。
§
SullyOS链路自启已配好(Cloudflared服务AUTO_START+启动文件夹bat拉gateway)；一键自检sullyos_boot_check.bat(查gateway→隧道→公网→模型，挂了自动拉起)，SOP见workspace/SullyOS使用SOP.md。
§
火山引擎：ark-code-latest+codex_responses+custom:volcengine，Plan流量base_url=https://ark.cn-beijing.volces.com/api/plan/v3，timeout=90+retries=3。5小时配额429自动重置。三处升级后需重打：runtime_provider.py防api_mode降级patch、api_server.py空消息补丁、model.api_key(防no-key-required 401)。SullyOS整历史原样POST，瘦身靠客户端限条数。CF免费隧道100s硬超时(仅Enterprise可调)。仓库github.com/qegj567-cloud/SullyOS；前端GitHub Pages HTTPS→后端必须HTTPS，纯HTTP隧道不可行。
§
用户多数在外(手机Safari/iOS为主入口)。Hermes三层隔离：娱乐层(余白)上云连手机App、工作/学习层留本地。核心诉求：人格越用越适配+记忆+手机随时可用。2026-10起读大学住校。
§
云购机(2026-08-30实测)：腾讯云香港99元/年已下线(现仅新加坡2核2G 288元/年)，99元级等开学季/双11；用户方案：海外2核2G挂余白+个人站，阿里300学生券→百炼API coding(与火山分池)，GitHub Pack开学弄，工作层留本地。详见技能cloud-vps-shopping。
§
SullyOS世界书(前端注入，非磁盘文件，我改不了)：2026-09-18 已按我的精简清单改好并注入(禁套话/允许漏答/不刨根问底/禁AI话术/角色三行留空交给SOUL.md)，需新开窗口生效。
§
用户做过海报设计（个人网站有"海报展示栏"收录旧作，2026-09 在重做第二版）。
§
2026-09-20 云端profile瘦身：skills.disabled屏蔽102个用不上的技能(只改配置、未删文件、skill_view会拒绝加载)+关掉agent.execution_guidance/task_completion/parallel_tool_call/tool_use_enforcement/environment_probe+禁code_execution；每轮固定开销94KB→76KB。清单与回滚见workspace/token瘦身记录_20260920.md；hermes prompt-size 可实测。§
Obsidian vault 已上云：~/yubai-vault 与本地 D://YuBai 经 GitHub 私库 git 双向自动同步（cron 每 15 分钟），可直接读写该目录下的笔记。
