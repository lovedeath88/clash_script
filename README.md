# Clash 订阅扩展脚本

机场订阅提供节点、流量和主页；扩展脚本配置策略组、DNS 和分流；远程规则集维护匹配条件。

## 使用

1. 在 Clash Verge Rev 中导入机场提供的 Clash/Mihomo 订阅链接。
2. 在这张订阅卡片的“订阅扩展脚本”中粘贴 `clash_script_x.js`，保存并应用。
3. 分别选择“开启代理”、GPT、Google 等组的节点。

机场链接不写入仓库。无需本机订阅合并服务。换机场时，为新机场卡片应用同一份脚本即可。

`clash_script_x0.js` 在地区组中排除名称含“倍”“流量”“x”的节点；按名称判断，可能误排除名字本身含 x 的节点。“全部节点”提供不按地区筛选的手动选择入口。

规则集每 24 小时检查更新。脚本自身逻辑更新时需重新粘贴；Clash Verge Rev 2.5.10 不支持在扩展脚本中直接订阅远程 JS。

## 脚本结构

两份脚本统一使用展开的配置对象，字段名使用双引号，2 空格缩进。没有规则订阅工厂函数、位置参数或运行后追加策略组的操作。

| 顺序 | 位置                       | 查看内容                                                                |
| ---- | -------------------------- | ----------------------------------------------------------------------- |
| 1    | 基础设置                   | IPv6、混合端口、进程识别等                                              |
| 2    | `config["dns"]`            | DNS 监听、Fake-IP、上游地址和各组解析策略                               |
| 3    | `config["tun"]`            | 严格路由和 DNS 接管参数                                                 |
| 4    | `config["proxy-groups"]`   | 每个组的全部选项、完整地区筛选表达式及显示顺序                          |
| 5    | `config["rule-providers"]` | 每个规则集的用途、type、behavior、format、interval、完整 URL 和缓存路径 |
| 6    | `config["rules"]`          | 实际匹配顺序与处理策略                                                  |

每个规则集上方的注释说明内容和策略，规则文件头说明用途及维护范围。文件内容仍以远程规则集为准，修改分流顺序在最后一段处理。

地区组动态收集当前订阅的节点，不引用某个机场的固定节点名。地区识别失败时，可在“全部节点”手动选择。原“轮转🔁”组使用 fallback，按顺序选择可用节点，30 秒是健康检查间隔，并非定时更换出口 IP。

## 分流规则

| 文件                           | 匹配内容                                   | 处理策略                  |
| ------------------------------ | ------------------------------------------ | ------------------------- |
| `Rules/Baa_System.yaml`        | 本机、局域网、时间同步                     | DIRECT                    |
| `Rules/Baa_Communication.yaml` | 腾讯/微信等通信服务域名                    | DIRECT                    |
| `Rules/Baa_GPT.yaml`           | OpenAI、ChatGPT、Codex 域名及专用进程      | GPT                       |
| `Rules/Baa_Google.yaml`        | Google、Gemini、Antigravity 域名及专用进程 | Google                    |
| `Rules/Baa_CN.yaml`            | 自定义国内服务与应用                       | 关闭代理，默认 DIRECT     |
| `Rules/Baa_USA.yaml`           | 通用国外服务，名称不代表固定美国出口       | 开启代理                  |
| `Rules/Baa_Agent.yaml`         | 其他 AI、创作及开发服务                    | Ai智能                    |
| `Rules/Baa_STUN.yaml`          | 常用 STUN/TURN 目的端口                    | 开启代理，不支持则 REJECT |
| `Rules/Baa_Final.yaml`         | 番剧补充                                   | 番剧分流                  |

优先级：私有目标 → 常用 STUN/TURN 端口补充分流 → 系统及国内通信 → GPT、Google → 国内目的 IP → 广告、隐私、自定义服务 → 公共代理分类 → 黑白名单。

国内直连使用目的 IP 的 GEOIP CN 和明确维护的 Baa_CN 规则，不再把“可在国内访问”的宽泛域名分类直接视为国内业务。移除了重复的国内域名/网段订阅入口；国内业务规则补充百度、阿里、京东、网易等常用根域名，避免这些服务使用海外 CDN 时误走代理。常用 STUN/TURN 端口优先于国内直连和 Google 等服务分类，统一走“开启代理”；其他端口的 TCP/UDP 流量继续按日常规则分流，不按浏览器进程改变出口。

GPT、Google 和“开启代理”分别保存自己的选择。GPT、Google 选“开启代理”时才继承通用出口。“开启代理”默认从“全部节点”选择，保留 DIRECT 供主动直连。地区组和全部节点组没有可用节点时使用 REJECT，不自动回退直连。通信服务按域名和目的 IP 直连，访问其他目标继续参与正常分流。Node、Python、Git、VS Code、通用浏览器及通信应用不按整个进程直接放行；移除了未经逐项审核的外部应用进程直连列表。GPT/Codex、Google/Antigravity 的专用进程策略按明确的服务需求保留。

规则文件仅写匹配条件，出口由脚本指定。文件头注释说明用途和实际出口；服务分类使用分节注释，不保留未经核实的逐条宣传性描述。Adobe 等明确的国外服务移出国内直连，交由通用代理策略处理；没有新增拦截。

## DNS 与检测边界

保留日常 DNS 防泄漏配置：TUN 严格路由、UDP/TCP 53 接管、默认 DoH 经“开启代理”、GPT/Google 通过各自策略组连接 DoH。直连连接及代理节点域名使用国内 DoH；仅本地私有域名预先指定国内解析，不再根据宽泛 CN 域名分类把公共查询提前交给国内 DNS。脚本完整定义 DNS，不继承机场原文中未知的 fallback 上游。TUN 开关由客户端控制。

检测网站按同一套日常规则分流，没有 BrowserLeaks、IPCheck、every1dns 等检测域名专用规则，也没有为其单独指定解析器、排除 Fake-IP 或固定出口。常用 STUN/TURN 端口不分应用、不分国内外；命中这些端口后若所选节点不支持 UDP，紧随的同条件 REJECT 阻止继续匹配到直连规则。节点支持 UDP 但连接失败时，同样不会自动改用直连。这些条件只覆盖列出的端口，不对测试站列出的服务器单独放行或拦截。

泄漏检查应记录实际使用模式、命中规则、连接链路、DNS 与 WebRTC 结果。系统代理与 TUN 分别测试；失败、超时或回环地址保留为异常，不为得到“通过”结果更换出口或添加检测专属规则。多个服务组可使用不同代理出口，出口不一致本身不等于本机 IP 泄漏。

TUN 接管流量后仍执行分流规则，DIRECT 连接仍使用本机公网出口；仅开启 TUN 不等于所有连接都经代理。国内 TCP/UDP 继续按国内规则直连，不列举浏览器或其他通用应用进程，也不强制全部 UDP 代理。常用 STUN/TURN 端口是跨应用的有限补充，会影响这些端口上的其他业务，不能称为协议识别或完整防泄露。

当前官方 Mihomo 1.19.33 的嗅探器支持 HTTP、TLS、QUIC，不提供 STUN 协议识别和 PROTOCOL,STUN 规则。任意应用可向国内任意端口的 STUN 服务发送请求，这类请求仍可能命中国内直连并返回本机公网 IP。因此，在“保留国内正常直连、不枚举进程、不强制所有 UDP 代理”的约束下，当前扩展脚本无法保证任意应用、任意端口的 WebRTC 公网 IP 不暴露。要进一步按协议区分，需要具备相应识别能力的内核/客户端；浏览器本机网卡候选地址也不由网络脚本生成或改写。

能力依据：[Mihomo v1.19.33 嗅探器](https://github.com/MetaCubeX/mihomo/blob/v1.19.33/component/sniffer/dispatcher.go)、[规则解析器](https://github.com/MetaCubeX/mihomo/blob/v1.19.33/rules/parser.go)。检测页一次通过仅证明当次使用的服务器和路径，没有验证未覆盖的端口、应用与网络变化。

黑白名单只控制最终 MATCH 的漏网流量，三个选项保持不变。在 Clash Verge 的“代理”页切换时，旧连接的自动关闭由客户端设置“切换代理时自动关闭连接”（auto_close_connection）负责，扩展脚本只生成配置，不监听点击或操作连接 API。应保持该设置开启；无需额外后台服务。配置重载和订阅更新与代理页手动切换不同，已有连接不会因脚本内容变化自动迁移。

国内外分类可能误判；账号地区资格、节点可达性和线路 UDP 支持需单独验证。检测页通过不能代替所有应用和网络场景的验证。

## 规则更新

默认分支为 `main`。`.github/workflows/sync-rules.yml` 每天北京时间 10:00 检查上游 AI.list，新增候选规则写入独立分支并创建审核 PR；无变化不创建 PR，有更新复用同一 PR，不直接写入 main，不自动合并。

自动同步仅修改 `Baa_Agent.yaml`、`Baa_USA.yaml` 的固定补充区。GPT、Google、国内、系统和通信规则独立维护。仓库需要允许 GitHub Actions 创建 PR。

## 文件

仅保留两份扩展脚本、`Rules/`、`icon/`、说明及规则同步工作流。订阅链接、节点密码、运行配置、客户端备份和临时测试工具不提交到 Git。

## 规则来源

- [anti-AD](https://github.com/privacy-protection-tools/anti-AD)
- [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules)
- [blackmatrix7/ios_rule_script](https://github.com/blackmatrix7/ios_rule_script)
- [ACL4SSR](https://github.com/ACL4SSR/ACL4SSR)
- 本仓库 `Rules/Baa_*.yaml`
