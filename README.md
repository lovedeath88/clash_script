# Clash 订阅扩展脚本

适用于使用 Mihomo 内核的 Clash Verge Rev。GPT、Google 分组独立选择节点；国内服务直连；国外检测和 WebRTC/STUN 请求跟随「开启代理」。

## 推荐：直接订阅远程配置

在 Clash Verge Rev 的“订阅”页面导入：

```text
https://raw.githubusercontent.com/lovedeath88/clash_script/main/config.yaml
```

开启该订阅的自动更新。代理组、DNS、TUN 接管参数和分流顺序由远程 `config.yaml` 提供；`Rules/` 下的规则集由内核按 URL 自动更新，图标也直接从仓库加载。更新这些内容无需重新粘贴完整扩展脚本。

机场链接只在这份订阅的“订阅扩展脚本”里绑定一次，不上传仓库：

```js
function main(config) {
  config["proxy-providers"] = {
    ...(config["proxy-providers"] || {}),
    "机场订阅": {
      type: "http",
      url: "在这里填写自己的 Clash/Mihomo 机场订阅链接",
      path: "./proxies/airport.yaml",
      interval: 3600,
      "health-check": {enable: true, url: "https://www.gstatic.com/generate_204", interval: 180, lazy: true}
    }
  };
  return config;
}
```

这是客户端内的一次性绑定，无需手工创建本地文件。机场节点每小时更新，地区分组会自动收集并筛选这些节点。个人添加的备用节点可继续放在该订阅的“编辑节点”中。导入公开配置本身不提供机场节点，绑定后再启用。

### 查看机场流量、到期时间和主页

GitHub 的远程配置不包含机场返回的 `Subscription-Userinfo`、`Profile-Web-Page-Url` 响应头，所以远程配置卡片不显示机场额度。请保留机场原始订阅卡片并开启自动更新：使用远程配置卡片负责分流，在原机场卡片查看已用/剩余流量、到期时间和“主页”。无需切换当前配置就能查看这些信息，内核的节点订阅更新与客户端卡片的流量信息更新是两个独立过程。

换机场时，除修改本机绑定脚本中的链接外，也要导入或更新对应的机场原始订阅卡片，保证查看的是新机场的额度与主页。仅更改节点绑定不会自动替换旧卡片的信息。

### 可选：本机单卡模式

Clash Verge 2.5.10 若需在同一张卡片上兼顾远程配置和机场额度，需要本机订阅合并服务：仅监听回环地址，从 GitHub 下载公开配置，从本机保存的机场链接下载节点及流量/主页响应头，再返回给客户端。机场链接、节点缓存和设置均放在本机用户目录，不写入本仓库。

本机设置页面可添加、保存和切换多个 Clash/Mihomo 机场链接。切换后刷新同一张订阅卡片，并确认 GPT、Google 和通用代理的节点选择；不需要修改远程分流配置或后台程序。不同机场提供的流量/主页信息以其实际响应头为准，未提供时不能凭空显示。桌面“Clash 机场设置”快捷方式用于打开本机设置页面。

“全部节点”组不按国家名称筛选，可在 GPT、Google、Ai智能、开启代理中选择它，兼容无法自动识别地区的节点。常规地区分组仍按节点名称匹配。手动添加的备用节点独立保留，切换机场后可按需处理。

公开配置适用于不同机场；单卡模式的回环订阅地址属于安装该服务的本机，换电脑需重新设置本机服务。它不依赖将机场链接上传到公共订阅转换服务器。

Clash Verge Rev 2.5.10 的扩展脚本不能联网拉取、执行远程 JS；本方案订阅的是客户端原生支持的远程 YAML。软件会自动维护配置、规则和节点缓存，使用者无需手工保存或同步这些文件。

## 兼容：继续使用扩展脚本

在 Clash Verge Rev 当前订阅的扩展脚本中粘贴 `clash_script_x.js` 的内容并保存。脚本入口是 `main(config)`，直接执行 `node clash_script_x.js` 不会转换订阅。

如果需要排除名称含「倍」「流量」「x」的地区节点，使用 `clash_script_x0.js`。这个过滤按名称判断，可能同时排除名字恰好含 x 的普通节点。

TUN 是否启用由客户端开关控制。脚本只配置严格路由及 UDP/TCP 53 端口的 DNS 接管，不强行打开 TUN。

## 分流与选择

| 流量 | 策略 |
| --- | --- |
| 微信、企业微信及其辅助进程 | 优先 DIRECT；程序内嵌网页同样直连 |
| ChatGPT、OpenAI、Codex、ChatGPT 桌面客户端 | GPT，优先于通用 AI 和国内规则 |
| Google 登录、Google API、Gemini、Antigravity | Google，优先于通用 AI 和国内规则 |
| BrowserLeaks、IPCheck、已知国外 STUN | 开启代理 |
| 局域网、国内域名及国内目的地址 | DIRECT |
| 其他常见 STUN 端口 | 国内目标 DIRECT，国外目标开启代理 |
| 其他 AI、游戏、影音服务 | 保留 Ai智能和各自的原有策略组 |

代理页顶部为 GPT、Google 两个组。两组可分别选择地区，也可选择「开启代理」来继承通用出口。不再创建「Google服务」「DNS检测」「WebRTC代理」三个旧组。切换后新连接使用新选择，现有长连接可能仍使用原出口，必要时关闭对应连接并重新访问。

「开启代理」保留 DIRECT 选项。选择 DIRECT 就表示要求通用国外流量直连；GPT、Google 只有在选择继承「开启代理」时才跟随它。国外 WebRTC/STUN 仍跟随通用出口，需要该节点支持 UDP；脚本不全局封禁 STUN 或 QUIC。

四个轮转组按香港、美国、日本、新加坡连续排列，保留国旗和 🔁。轮转组的实际类型为 fallback：每 30 秒健康检查，优先选用顺序靠前的可用节点，并非定时更换 IP。Ai智能中也包含日本、新加坡轮转选项。

DNS 默认使用通过「开启代理」连接的国际 DoH，国内域名和节点域名使用国内 DoH。GPT、Google 的登录/API/资源域名各自使用通过同名组连接的 DoH，避免两个服务交叉使用出口；已知 STUN 的精确域名例外继续跟随「开启代理」。

GPT 与 Google 的域名和进程规则分别维护在 `Rules/Baa_GPT.yaml`、`Rules/Baa_Google.yaml`，两份扩展脚本通过 HTTP classical 规则集加载，每 24 小时检查更新。DNS 使用 `rule-set:GPT`、`rule-set:Google` 引用同一份域名规则，新增域名无需再复制到脚本。规则集中的进程规则用于流量分流，不参与域名解析匹配。通用 `Baa_Agent` 只维护其他 AI 和创作开发服务。

GPT 包括 OpenAI、ChatGPT、Codex 的登录、API、资源和后端域名，以及 Codex 桌面端、CLI、扩展后端的 `codex.exe`、`ChatGPT.exe` 和已知 Codex 辅助进程。通用 `node.exe` 不整体划入 GPT，其他应用不因使用 Node.js 而被迫走 GPT 节点。

`every1dns.net` 探针在 Cloudflare 解析链路下可能报告 `127.0.0.1` 或 `::1`。该域名单独使用经「开启代理」连接的 Google DoH，并排除 Fake-IP，让探针域名在本机按指定解析器完成真实解析，避免代理节点再次解析；这不是额外代理组，也不改变国内 DNS 策略。

国内外分类依赖域名规则和 IP 数据库，可能有误判。账号关联地区、服务资格以及出口 IP 的地区归属由服务商决定；切换节点不等于修改 Google 账号地区。规则也无法修复节点运营商对目标网站的限制。

## 目录

| 路径 | 用途 |
| --- | --- |
| `config.yaml` | 推荐入口：可直接导入的远程配置订阅 |
| `clash_script_x.js` | 兼容入口：标准扩展脚本，需要粘贴内容 |
| `clash_script_x0.js` | 兼容入口：排除倍率标记节点的扩展脚本，需要粘贴内容 |
| `Rules/` | 自定义 Baa 规则集，保留原下载地址 |
| `icon/` | 图标，保留原下载地址 |
| `.github/workflows/sync-rules.yml` | 自动检查规则更新并创建审核 PR |

项目仅保留远程配置、兼容扩展脚本、关联规则、图标和使用说明。订阅链接、节点密码、本机运行配置和客户端备份不应提交到 Git。

## 规则文件归属

| 文件 | 内容 | 扩展脚本指定的策略 |
| --- | --- | --- |
| `Rules/Baa_GPT.yaml` | OpenAI、ChatGPT、Codex 及依赖服务 | GPT |
| `Rules/Baa_Google.yaml` | Google、Gemini、Antigravity 及依赖服务 | Google |
| `Rules/Baa_Agent.yaml` | 其他 AI、创作与开发服务 | Ai智能 |
| `Rules/Baa_CN.yaml` | 自定义国内域名、应用及直连例外 | 关闭代理，默认 DIRECT |
| `Rules/Baa_USA.yaml` | 通用国外网站、基础设施和工具；名称不限制美国节点 | 开启代理 |
| `Rules/Baa_System.yaml` | 本机、局域网和时间同步 | DIRECT |
| `Rules/Baa_Final.yaml` | 番剧补充域名 | 番剧分流 |

规则文件只写匹配条件，不在条目末尾混写 `DIRECT`、`REJECT`；处理动作统一由脚本的 `RULE-SET` 决定。同文件内已去重，并移除已被同组域名后缀覆盖的精确域名和子域名。跨文件的重复项按既有优先级保留一份。旧文件名保持兼容，历史同步记录改为按服务分类。

路由优先级为：本机与系统直连 → 微信等进程直连 → 已知国外 STUN → GPT / Google → 检测网站 → 国内地区与目的 IP → 一般 UDP STUN 分流 → 广告、隐私和自定义服务规则 → 通用代理与最终选择。时间同步不再混入 AI 代理，系统规则不包含全局 STUN 拦截。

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
