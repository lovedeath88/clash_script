# Clash 订阅扩展脚本

给 Clash Verge Rev 用的分流配置，帮你整理节点、建立分组，按规则选择直连或代理。节点来自你自己的机场订阅。

## 怎么用

1. 在 Clash Verge Rev 中导入 Clash/Mihomo 订阅。
2. 选一份脚本，复制完整内容到该订阅的“订阅扩展脚本”，保存并应用。
3. 切到**规则模式**，开启系统代理，给“开启代理”选一个可用节点。
4. GPT、Google、Ai智能可以单独选出口；在这些分组里选“开启代理”，就会跟随通用出口。

换机场时，给新订阅应用同一份脚本即可。机场链接和节点密码保留在本机。

| 脚本 | 地区分组的节点筛选 | 代理端口 |
| --- | --- | --- |
| [clash_script_x.js](clash_script_x.js) | 保留带倍率标记的节点 | `7897` |
| [clash_script_x0.js](clash_script_x0.js) | 排除名字含“倍”“流量”“x”的节点，不区分大小写 | 沿用订阅设置 |

筛选只看名字，不读取实际倍率，可能误排除名字里含 x 的普通节点。“全部节点”可选择当前配置里的全部节点，不受地区和倍率筛选限制，也不合并其他未启用的订阅。地区组没有可用节点时会拒绝连接。

## 分组和规则

规则从上往下检查，**先匹配到哪条，就按哪条走**。下表方便查用途，具体顺序以脚本中的 `config["rules"]` 为准。

| 分组或出口 | 负责的连接 | 对应规则文件 |
| --- | --- | --- |
| 直连 | 时间同步；腾讯、微信等通信服务 | [Baa_System](Rules/Baa_System.yaml)、[Baa_Communication](Rules/Baa_Communication.yaml) |
| GPT | OpenAI、ChatGPT、Codex 的域名和专用进程 | [Baa_GPT](Rules/Baa_GPT.yaml) |
| Google | Google、Gemini、Antigravity 的域名和专用进程 | [Baa_Google](Rules/Baa_Google.yaml) |
| Ai智能 | 其他 AI、创作及开发服务 | [Baa_Agent](Rules/Baa_Agent.yaml) |
| 开启代理 | 通用国外服务、部分社交服务、微软商店更新 | [Baa_USA](Rules/Baa_USA.yaml) |
| 关闭代理 | 自定义国内服务，默认直连 | [Baa_CN](Rules/Baa_CN.yaml) |
| 国内_Game | Steam 登录、下载、更新及蒸汽平台，默认直连 | [Baa_SteamCN](Rules/Baa_SteamCN.yaml) |
| 国外_Game | Steam 商店、社区及其他游戏分类，默认直连，可改选代理 | [Baa_SteamStore](Rules/Baa_SteamStore.yaml) 及上游游戏规则 |
| 番剧出差 | 爱奇艺、哔哩哔哩 | [Baa_Streaming](Rules/Baa_Streaming.yaml) |
| 番剧分流 | 动画疯及番剧补充 | [Baa_Final](Rules/Baa_Final.yaml) |
| 开启代理 | 部分通话端口；节点不支持相应 UDP 流量时拒绝连接 | [Baa_STUN](Rules/Baa_STUN.yaml) |
| 广告拦截、隐私保护 | 默认拦截，可改选“关闭代理” | 上游广告、隐私规则 |
| 黑白名单 | 前面都没匹配到的连接 | 脚本最后一条规则 |

“开启代理”“关闭代理”都是可选出口的分组，实际走向取决于组内的选择。`Baa_USA` 的名字不代表固定走美国。

GPT、Google、Ai智能都有香港、日本、新加坡、美国的地区入口。地区节点按订阅名称自动归类；“国外_Game”另外提供阿根廷、土耳其手动组，两份脚本都不对这两个地区做倍率过滤。

| 选节点的方式 | 行为 |
| --- | --- |
| 测速 ⚡ | 按测试延迟自动选择，每 180 秒检查一次 |
| 故障 🔁 | 按列表顺序使用，不可用时尝试后面的节点，每 60 秒检查一次 |
| 手动 | 自己指定节点 |

匹配顺序中，局域网、系统、GPT、Google、Steam 和番剧等规则靠前；国内 IP 直连也在 `Baa_USA` 和 `Baa_Agent` 前面。这两个规则集同时匹配时，先用 `Baa_USA`。“黑白名单”只接手剩余连接，不能覆盖前面的结果。

## 怎么更新和修改

| 改了什么 | 修改位置 | 客户端怎么生效 |
| --- | --- | --- |
| 域名、IP 等匹配条件 | `Rules/` 对应文件 | 发布后刷新对应规则集 |
| 分组、出口、匹配顺序、DNS | 两份 `.js` 脚本 | 重新复制完整脚本，保存并应用 |
| 图标 | `icon/` | 按引用地址加载 |

远程规则集通过“开启代理”下载，每 24 小时检查一次，失败时保留上一次成功下载的版本。外部来源包括 anti-AD、Loyalsoldier 和 blackmatrix7。

[自动同步工作流](.github/workflows/sync-rules.yml)每天北京时间 10:00 检查上游 `AI.list`，只补充 `Baa_Agent`、`Baa_USA`，并检查重复覆盖。有变化时创建或更新 PR，审核后再合并；无变化不创建，不自动合并。日常保留 `main`，有新候选时会临时创建分支。GPT、Google、国内、系统和通信规则单独维护。

## 网络设置

脚本使用 Fake-IP，关闭配置中的 IPv6。默认 DNS 查询跟随“开启代理”，GPT、Google 的查询跟随各自分组；直连和代理节点本身的域名使用直连 DNS。

TUN 开关由客户端控制，可接管更多应用和后台服务的流量；接管后仍按上述规则选择出口。
