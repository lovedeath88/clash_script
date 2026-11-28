# Clash 订阅扩展脚本

适用于使用 Mihomo 内核的 Clash Verge Rev。GPT、Google 分组独立选择节点；国内服务直连；国外检测和 WebRTC/STUN 请求跟随「开启代理」。

## 使用

在 Clash Verge Rev 中导入机场提供的 Clash/Mihomo 订阅链接，并在这张机场订阅卡片的“订阅扩展脚本”中粘贴 `clash_script_x.js` 的完整内容并保存。机场链接只保存在客户端，不需要填写到仓库脚本中。

同一张机场卡片显示已用/剩余流量、到期时间和主页，信息来自机场订阅的响应头。机场订阅更新节点及账户信息；扩展脚本在配置合成时应用代理组、DNS 和分流；`Rules/` 下的规则集由 Mihomo 按远程 URL 每 24 小时检查更新。无需本机后台服务或订阅转换服务器。

换机场时，导入新机场的 Clash/Mihomo 订阅链接，并给新卡片应用同一份扩展脚本，再重新选择 GPT、Google 和通用代理的节点。地区名称无法识别的节点，可在“全部节点”组手动选择。

如果需要排除名称含“倍”“流量”“x”的地区节点，使用 `clash_script_x0.js`。该过滤按名称判断，可能同时排除名字恰好含 x 的普通节点。“全部节点”用于手动查看所有节点。

TUN 是否启用由客户端开关控制。脚本仅配置严格路由及 UDP/TCP 53 端口的 DNS 接管，不强行打开 TUN。

规则文件更新会自动拉取；扩展脚本自身的逻辑有改动时，需重新粘贴新版脚本。Clash Verge Rev 2.5.10 不支持订阅远程 JS。

## 分流与选择

| 流量                                         | 策略                              |
| -------------------------------------------- | --------------------------------- |
| 微信、企业微信及其辅助进程                   | 优先 DIRECT；程序内嵌网页同样直连 |
| ChatGPT、OpenAI、Codex、ChatGPT 桌面客户端   | GPT，优先于通用 AI 和国内规则     |
| Google 登录、Google API、Gemini、Antigravity | Google，优先于通用 AI 和国内规则  |
| BrowserLeaks、IPCheck、已知国外 STUN         | 开启代理                          |
| 局域网、国内域名及国内目的地址               | DIRECT                            |
| 其他常见 STUN 端口                           | 国内目标 DIRECT，国外目标开启代理 |
| 其他 AI、游戏、影音服务                      | 保留 Ai智能和各自的原有策略组     |

代理页顶部为 GPT、Google 两个组。两组可分别选择地区，也可选择「开启代理」来继承通用出口。不再创建「Google服务」「DNS检测」「WebRTC代理」三个旧组。切换后新连接使用新选择，现有长连接可能仍使用原出口，必要时关闭对应连接并重新访问。

「开启代理」保留 DIRECT 选项。选择 DIRECT 就表示要求通用国外流量直连；GPT、Google 只有在选择继承「开启代理」时才跟随它。国外 WebRTC/STUN 仍跟随通用出口，需要该节点支持 UDP；脚本不全局封禁 STUN 或 QUIC。

四个轮转组按香港、美国、日本、新加坡连续排列，保留国旗和 🔁。轮转组的实际类型为 fallback：每 30 秒健康检查，优先选用顺序靠前的可用节点，并非定时更换 IP。Ai智能中也包含日本、新加坡轮转选项。

DNS 默认使用通过「开启代理」连接的国际 DoH，国内域名和节点域名使用国内 DoH。GPT、Google 的登录/API/资源域名各自使用通过同名组连接的 DoH，避免两个服务交叉使用出口；已知 STUN 的精确域名例外继续跟随「开启代理」。

GPT 与 Google 的域名和进程规则分别维护在 `Rules/Baa_GPT.yaml`、`Rules/Baa_Google.yaml`，两份扩展脚本通过 HTTP classical 规则集加载，每 24 小时检查更新。DNS 使用 `rule-set:GPT`、`rule-set:Google` 引用同一份域名规则，新增域名无需再复制到脚本。规则集中的进程规则用于流量分流，不参与域名解析匹配。通用 `Baa_Agent` 只维护其他 AI 和创作开发服务。

GPT 包括 OpenAI、ChatGPT、Codex 的登录、API、资源和后端域名，以及 Codex 桌面端、CLI、扩展后端的 `codex.exe`、`ChatGPT.exe` 和已知 Codex 辅助进程。通用 `node.exe` 不整体划入 GPT，其他应用不因使用 Node.js 而被迫走 GPT 节点。

`every1dns.net` 探针在 Cloudflare 解析链路下可能报告 `127.0.0.1` 或 `::1`。该域名单独使用经「开启代理」连接的 Google DoH，并排除 Fake-IP，让探针域名在本机按指定解析器完成真实解析，避免代理节点再次解析；这不是额外代理组，也不改变国内 DNS 策略。

国内外分类依赖域名规则和 IP 数据库，可能有误判。账号关联地区、服务资格以及出口 IP 的地区归属由服务商决定；切换节点不等于修改 Google 账号地区。规则也无法修复节点运营商对目标网站的限制。

## 目录

| 路径                               | 用途                              |
| ---------------------------------- | --------------------------------- |
| `clash_script_x.js`                | 标准订阅扩展脚本                  |
| `clash_script_x0.js`               | 排除倍率标记节点的扩展脚本        |
| `Rules/`                           | 自定义 Baa 规则集，保留原下载地址 |
| `icon/`                            | 图标，保留原下载地址              |
| `.github/workflows/sync-rules.yml` | 自动检查规则更新并创建审核 PR     |

项目仅保留扩展脚本、关联规则、图标和使用说明。订阅链接、节点密码、本机运行配置和客户端备份不应提交到 Git。

## 规则文件归属

| 文件                           | 内容                                             | 扩展脚本指定的策略                |
| ------------------------------ | ------------------------------------------------ | --------------------------------- |
| `Rules/Baa_GPT.yaml`           | OpenAI、ChatGPT、Codex 及依赖服务                | GPT                               |
| `Rules/Baa_Google.yaml`        | Google、Gemini、Antigravity 及依赖服务           | Google                            |
| `Rules/Baa_Agent.yaml`         | 其他 AI、创作与开发服务                          | Ai智能                            |
| `Rules/Baa_CN.yaml`            | 自定义国内域名、应用及直连例外                   | 关闭代理，默认 DIRECT             |
| `Rules/Baa_USA.yaml`           | 通用国外网站、基础设施和工具；名称不限制美国节点 | 开启代理                          |
| `Rules/Baa_System.yaml`        | 本机、局域网和时间同步                           | DIRECT                            |
| `Rules/Baa_Communication.yaml` | 微信、企业微信等国内通信进程                     | DIRECT                            |
| `Rules/Baa_WebRTC.yaml`        | 已知国外 STUN 服务的精确域名                     | 开启代理，优先于 Google           |
| `Rules/Baa_Detection.yaml`     | BrowserLeaks、IPCheck 等检测域名                 | 开启代理                          |
| `Rules/Baa_STUN.yaml`          | 常见 UDP STUN 端口的匹配条件                     | 国内目的地址 DIRECT，其他开启代理 |
| `Rules/Baa_Final.yaml`         | 番剧补充域名                                     | 番剧分流                          |

规则文件只写匹配条件，不在条目末尾混写 `DIRECT`、`REJECT`；处理动作统一由脚本的 `RULE-SET` 决定。同文件内已去重，并移除已被同组域名后缀覆盖的精确域名和子域名。跨文件的重复项按既有优先级保留一份。旧文件名保持兼容，历史同步记录改为按服务分类。

路由优先级为：本机与系统直连 → 微信等进程直连 → 已知国外 STUN → GPT / Google → 检测网站 → 国内地区与目的 IP → 一般 UDP STUN 分流 → 广告、隐私和自定义服务规则 → 通用代理与最终选择。时间同步不再混入 AI 代理，系统规则不包含全局 STUN 拦截。

脚本主规则列表从 54 项缩减为 31 项。微信进程、国外 STUN、检测网站和 UDP STUN 端口分别放入远程规则集，保留各自原有优先级；DNS 对国外 STUN、检测网站、GPT、Google 直接引用同名规则集，域名无需在脚本中重复列出。新增的是规则文件，不增加策略组。用于不同上游分类的国内/国外公共规则继续保留，避免因删除来源而改变现有覆盖范围。

国内文件原有 Adobe 条目归入“自定义直连”，按该规则集的直连策略处理；历史注释和条目里混写的 `REJECT` 已清理，本次不新增 Adobe 拦截。

## 规则更新

默认分支为 `main`，本仓库图标和规则的拉取地址均使用 `main`。

自动同步每天北京时间 10:00 检查上游 AI.list，也可在 GitHub Actions 手动运行。发现新增规则后，仅在 `codex/auto-sync-ai-rules` 分支提交 `Baa_Agent.yaml`、`Baa_USA.yaml` 的候选更新并创建 PR；已有 PR 会继续更新，无变化不创建 PR。审核分类和分流影响后手动合并，不直接写入 `main`，不自动合并。

`Rules/Baa_GPT.yaml` 和 `Rules/Baa_Google.yaml` 独立维护，自动同步不会改动这两份文件，也会跳过已被专用规则覆盖或识别为 GPT、Google 的候选规则。国内和系统规则不由自动同步修改。新增候选规则合并排序到固定补充区，不再按日期重复追加历史区块。规则文件合并后，客户端在规则集更新时加载；首次使用 HTTP 规则集需要能访问 GitHub 拉取地址。

仓库需允许 GitHub Actions 创建 PR（Settings → Actions → General → Workflow permissions）。

## 规则来源

- [anti-AD](https://github.com/privacy-protection-tools/anti-AD)
- [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules)
- [blackmatrix7/ios_rule_script](https://github.com/blackmatrix7/ios_rule_script)
- [ACL4SSR](https://github.com/ACL4SSR/ACL4SSR)
- 本仓库 `Rules/Baa_*.yaml`
