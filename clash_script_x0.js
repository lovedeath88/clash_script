// Clash Verge 订阅扩展脚本。机场节点由当前订阅提供，不填写机场链接或固定节点名。
// 倍率过滤版：地区组排除名称含“倍”“流量”“x”的节点；“全部节点”仍显示所有节点。
// 规则订阅完整展开：用途、类型、格式、更新间隔、URL 和缓存路径均在对应条目中列明。
function main(config) {
  // 1. 基础设置。
  config["ipv6"] = false;
  config["find-process-mode"] = "strict";
  config["geodata-mode"] = true;

  // 2. 日常 DNS。国外默认经“开启代理”，GPT/Google 解析跟随各自组；直连使用国内 DNS。
  // 节点和直连解析使用 IP 地址的直连 DoH，避免解析依赖代理而形成循环。
  config["dns"] = {
    "enable": true,
    "listen": "127.0.0.1:1053",
    "ipv6": false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter-mode": "blacklist",
    "fake-ip-filter": [
      "stun.*.*",
      "+.lan",
      "+.local",
      "*.microsoft.com",
      "*.windows.com",
      "*.xboxlive.com",
      "dns.msftncsi.com",
      "www.gstatic.com",
      "*.nvidia.com",
      "*.steamcontent.com",
      "*.steamcommunity.com",
      "*.steampowered.com",
      "*.steamstatic.com",
      "+.msftconnecttest.com",
      "+.msftncsi.com",
      "localhost.ptlogin2.qq.com",
      "localhost.sec.qq.com",
      "+.in-addr.arpa",
      "+.ip6.arpa",
      "time.*.com",
      "time.*.gov",
      "pool.ntp.org",
      "localhost.work.weixin.qq.com",
    ],
    "default-nameserver": ["223.5.5.5", "114.114.114.114"],
    "nameserver": ["https://1.1.1.1/dns-query#开启代理", "https://8.8.4.4/dns-query#开启代理"],
    "proxy-server-nameserver": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
    ],
    "direct-nameserver": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
    ],
    "direct-nameserver-follow-policy": false,
    "nameserver-policy": {
      "rule-set:GPT": ["https://1.1.1.1/dns-query#GPT", "https://8.8.4.4/dns-query#GPT"],
      "rule-set:Google": ["https://1.1.1.1/dns-query#Google", "https://8.8.4.4/dns-query#Google"],
      "geosite:private": [
        "https://223.5.5.5/dns-query#DIRECT",
        "https://1.12.12.12/dns-query#DIRECT",
      ],
    },
    "respect-rules": true,
  };

  // 3. TUN 接管参数。启用开关由客户端控制，不在脚本中强制打开。
  config["tun"] = {
    ...config["tun"],
    "strict-route": true,
    "dns-hijack": ["any:53", "tcp://any:53"],
  };

  // 4. 代理组。各组使用当前订阅的节点，地区筛选条件逐组展开。
  // DIRECT 保留供主动选择；空的节点组使用 REJECT，避免意外直连。
  config["proxy-groups"] = [
    // GPT：包括 Codex。
    {
      "name": "GPT",
      "type": "select",
      "proxies": [
        "开启代理",
        "🇭🇰香港测速⚡",
        "🇭🇰香港故障🔁",
        "🇭🇰香港手动",
        "🇯🇵日本测速⚡",
        "🇯🇵日本故障🔁",
        "🇯🇵日本手动",
        "🇸🇬新加坡测速⚡",
        "🇸🇬新加坡故障🔁",
        "🇸🇬新加坡手动",
        "🇺🇸美国测速⚡",
        "🇺🇸美国故障🔁",
        "🇺🇸美国手动",
        "全部节点",
      ],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/GPT.png",
    },
    // Google：包括 Gemini、Antigravity。
    {
      "name": "Google",
      "type": "select",
      "proxies": [
        "开启代理",
        "🇭🇰香港测速⚡",
        "🇭🇰香港故障🔁",
        "🇭🇰香港手动",
        "🇯🇵日本测速⚡",
        "🇯🇵日本故障🔁",
        "🇯🇵日本手动",
        "🇸🇬新加坡测速⚡",
        "🇸🇬新加坡故障🔁",
        "🇸🇬新加坡手动",
        "🇺🇸美国测速⚡",
        "🇺🇸美国故障🔁",
        "🇺🇸美国手动",
        "全部节点",
      ],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/Google.png",
    },
    // Ai智能
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "Ai智能",
      "type": "select",
      "proxies": [
        "开启代理",
        "🇭🇰香港测速⚡",
        "🇭🇰香港故障🔁",
        "🇭🇰香港手动",
        "🇯🇵日本测速⚡",
        "🇯🇵日本故障🔁",
        "🇯🇵日本手动",
        "🇸🇬新加坡测速⚡",
        "🇸🇬新加坡故障🔁",
        "🇸🇬新加坡手动",
        "🇺🇸美国测速⚡",
        "🇺🇸美国故障🔁",
        "🇺🇸美国手动",
        "关闭代理",
        "全部节点",
      ],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/Ai.png",
    },
    // 开启代理
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "开启代理",
      "type": "select",
      "proxies": [
        "全部节点",
        "🇭🇰香港测速⚡",
        "🇭🇰香港故障🔁",
        "🇭🇰香港手动",
        "🇯🇵日本测速⚡",
        "🇯🇵日本故障🔁",
        "🇯🇵日本手动",
        "🇸🇬新加坡测速⚡",
        "🇸🇬新加坡故障🔁",
        "🇸🇬新加坡手动",
        "🇺🇸美国测速⚡",
        "🇺🇸美国故障🔁",
        "🇺🇸美国手动",
        "🇹🇼台湾测速⚡",
        "🇹🇼台湾手动",
        "🇰🇷韩国测速⚡",
        "DIRECT",
      ],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/Airport.png",
    },
    // 广告拦截
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "广告拦截",
      "type": "select",
      "proxies": ["REJECT", "关闭代理"],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/adguard.png",
    },
    // 隐私保护
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "隐私保护",
      "type": "select",
      "proxies": ["REJECT", "关闭代理"],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/Ip.png",
    },
    // 关闭代理
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "关闭代理",
      "type": "select",
      "proxies": ["DIRECT", "开启代理"],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/China.png",
    },
    // 番剧出差
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "番剧出差",
      "type": "select",
      "proxies": ["关闭代理", "开启代理", "🇭🇰香港测速⚡", "🇹🇼台湾测速⚡"],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/bilibili.png",
    },
    // 番剧分流
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "番剧分流",
      "type": "select",
      "proxies": ["关闭代理", "开启代理", "🇭🇰香港测速⚡", "🇹🇼台湾测速⚡"],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/Fallback.png",
    },
    // 国内_Game
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "国内_Game",
      "type": "select",
      "proxies": ["关闭代理", "开启代理"],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/Game.png",
    },
    // 国外_Game：按分段筛选规则排列全部匹配节点，按阿根廷、土耳其、俄罗斯排列，不排除倍率。
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "国外_Game",
      "type": "select",
      "default-selected": "关闭代理",
      "include-all-providers": true,
      "filter":
        "(?i)阿根廷|🇦🇷|Argentina|(?:^|[^A-Za-z])(?:AR|ARG)(?:[^A-Za-z]|$)`(?i)土耳其|🇹🇷|Turkey|Türkiye|Turkiye|(?:^|[^A-Za-z])(?:TR|TUR)(?:[^A-Za-z]|$)`(?i)俄罗斯|🇷🇺|Russia|Россия|(?:^|[^A-Za-z])(?:RU|RUS)(?:[^A-Za-z]|$)",
      "proxies": [
        "关闭代理",
        "开启代理",
        "🇭🇰香港测速⚡",
        "🇸🇬新加坡测速⚡",
        // 平铺节点按国家规则分段收集；远程节点集合由上面的 filter 按相同顺序筛选。
        ...new Set(
          [
            /阿根廷|🇦🇷|Argentina|(?:^|[^A-Za-z])(?:AR|ARG)(?:[^A-Za-z]|$)/i,
            /土耳其|🇹🇷|Turkey|Türkiye|Turkiye|(?:^|[^A-Za-z])(?:TR|TUR)(?:[^A-Za-z]|$)/i,
            /俄罗斯|🇷🇺|Russia|Россия|(?:^|[^A-Za-z])(?:RU|RUS)(?:[^A-Za-z]|$)/i,
          ].flatMap((country) =>
            (config["proxies"] || [])
              .filter((proxy) => country.test(proxy.name))
              .map((proxy) => proxy.name),
          ),
        ),
      ],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/Steam.png",
    },
    // 黑白名单
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "黑白名单",
      "type": "select",
      "proxies": ["开启代理", "关闭代理", "🇭🇰香港测速⚡"],
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/Select.png",
    },
    // 全部节点
    {
      "name": "全部节点",
      "type": "select",
      "include-all": true,
      "empty-fallback": "REJECT",
      "icon": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/icon/AllNodes.svg",
    },
    // 🇭🇰香港测速⚡
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": true,
      "name": "🇭🇰香港测速⚡",
      "type": "url-test",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:HK|hk|🇭🇰|hongkong|港))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇯🇵日本测速⚡
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": true,
      "name": "🇯🇵日本测速⚡",
      "type": "url-test",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:JP|jp|🇯🇵|Japan|日本))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇸🇬新加坡测速⚡
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": true,
      "name": "🇸🇬新加坡测速⚡",
      "type": "url-test",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:SG|sg|🇸🇬|singapore|新加坡))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇺🇸美国测速⚡
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": true,
      "name": "🇺🇸美国测速⚡",
      "type": "url-test",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:US|us|🇺🇸|America|美国))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇹🇼台湾测速⚡
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": true,
      "name": "🇹🇼台湾测速⚡",
      "type": "url-test",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:TW|tw|🇹🇼|Taiwan|台湾))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇰🇷韩国测速⚡
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": true,
      "name": "🇰🇷韩国测速⚡",
      "type": "url-test",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:KR|kr|🇰🇷|korea|韩国))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇭🇰香港故障🔁：每 60 秒检查，超时 8 秒；拨号失败重检阈值为 5 次，按顺序选择可用节点。
    {
      "interval": 60,
      "timeout": 8000,
      "url": "https://www.google.com/generate_204",
      "expected-status": 204,
      "lazy": false,
      "max-failed-times": 5,
      "hidden": false,
      "name": "🇭🇰香港故障🔁",
      "type": "fallback",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:HK|hk|🇭🇰|hongkong|港))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇯🇵日本故障🔁：每 60 秒检查，超时 8 秒；拨号失败重检阈值为 5 次，按顺序选择可用节点。
    {
      "interval": 60,
      "timeout": 8000,
      "url": "https://www.google.com/generate_204",
      "expected-status": 204,
      "lazy": false,
      "max-failed-times": 5,
      "hidden": false,
      "name": "🇯🇵日本故障🔁",
      "type": "fallback",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:JP|jp|🇯🇵|Japan|日本))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇸🇬新加坡故障🔁：每 60 秒检查，超时 8 秒；拨号失败重检阈值为 5 次，按顺序选择可用节点。
    {
      "interval": 60,
      "timeout": 8000,
      "url": "https://www.google.com/generate_204",
      "expected-status": 204,
      "lazy": false,
      "max-failed-times": 5,
      "hidden": false,
      "name": "🇸🇬新加坡故障🔁",
      "type": "fallback",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:SG|sg|🇸🇬|singapore|新加坡))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇺🇸美国故障🔁：每 60 秒检查，超时 8 秒；拨号失败重检阈值为 5 次，按顺序选择可用节点。
    {
      "interval": 60,
      "timeout": 8000,
      "url": "https://www.google.com/generate_204",
      "expected-status": 204,
      "lazy": false,
      "max-failed-times": 5,
      "hidden": false,
      "name": "🇺🇸美国故障🔁",
      "type": "fallback",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:US|us|🇺🇸|America|美国))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇭🇰香港手动
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "🇭🇰香港手动",
      "type": "select",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:HK|hk|🇭🇰|hongkong|港))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇯🇵日本手动
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "🇯🇵日本手动",
      "type": "select",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:JP|jp|🇯🇵|Japan|日本))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇸🇬新加坡手动
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "🇸🇬新加坡手动",
      "type": "select",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:SG|sg|🇸🇬|singapore|新加坡))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇺🇸美国手动
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "🇺🇸美国手动",
      "type": "select",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:US|us|🇺🇸|America|美国))(?!.*(?:倍|流量|x)).*$",
    },
    // 🇹🇼台湾手动
    {
      "interval": 180,
      "timeout": 3000,
      "url": "https://www.google.com/generate_204",
      "lazy": true,
      "max-failed-times": 3,
      "hidden": false,
      "name": "🇹🇼台湾手动",
      "type": "select",
      "include-all": true,
      "empty-fallback": "REJECT",
      "filter": "(?i)^(?=.*(?:TW|tw|🇹🇼|Taiwan|台湾))(?!.*(?:倍|流量|x)).*$",
    },
  ];

  // 5. 远程规则订阅。每项明确用途、类型、格式及完整下载信息。
  // behavior 描述匹配条件类型；format 描述下载内容格式，不能只按缓存文件扩展名判断。
  config["rule-providers"] = {
    // OpenAI、ChatGPT、Codex：域名和专用进程；由 GPT 组选择出口。
    "GPT": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_GPT.yaml",
      "path": "./Rules/Baa_GPT.yaml",
    },
    // Google 登录、API、Gemini、Antigravity：域名和专用进程；由 Google 组选择出口。
    "Google": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_Google.yaml",
      "path": "./Rules/Baa_Google.yaml",
    },
    // 腾讯/微信等通信服务域名；DIRECT，不按整个进程直连。
    "Baa_Communication": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_Communication.yaml",
      "path": "./Rules/Baa_Communication.yaml",
    },
    // 常用 STUN/TURN 端口：不按服务器所在地放行；匹配后代理不可用则阻断。
    "Baa_STUN": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_STUN.yaml",
      "path": "./Rules/Baa_STUN.yaml",
    },
    // anti-AD 广告域名列表；domain 类型 YAML，使用“广告拦截”。
    "reject": {
      "type": "http",
      "behavior": "domain",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://raw.githubusercontent.com/privacy-protection-tools/anti-AD/master/anti-ad-clash.yaml",
      "path": "./ruleset/anti-AD/anti-ad-clash.yaml",
    },
    // Loyalsoldier GFW 域名列表；domain 类型 YAML，补充通用代理分流。
    "GFW": {
      "type": "http",
      "behavior": "domain",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/gfw.txt",
      "path": "./ruleset/loyalsoldier/GFW.yaml",
    },
    // Loyalsoldier 国外代理域名列表；domain 类型 YAML，补充通用代理分流。
    "Proxy": {
      "type": "http",
      "behavior": "domain",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/proxy.txt",
      "path": "./ruleset/loyalsoldier/Proxy.yaml",
    },
    // Loyalsoldier 非中国顶级域名列表；domain 类型 YAML，补充通用代理分流。
    "tld-not-cn": {
      "type": "http",
      "behavior": "domain",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/tld-not-cn.txt",
      "path": "./ruleset/loyalsoldier/tld-not-cn.yaml",
    },
    // Telegram 目的 IP 网段；ipcidr 类型 YAML，使用“开启代理”。
    "telegramcidr": {
      "type": "http",
      "behavior": "ipcidr",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/telegramcidr.txt",
      "path": "./ruleset/loyalsoldier/telegramcidr.yaml",
    },
    // blackmatrix7 隐私规则；classical 类型 YAML，使用“隐私保护”。
    "Privacy": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/Privacy/Privacy_Classical.yaml",
      "path": "./ruleset/blackmatrix7/Privacy.yaml",
    },
    // blackmatrix7 游戏规则；classical 类型 YAML，使用“国外_Game”。
    "Game": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/Game/Game.yaml",
      "path": "./ruleset/blackmatrix7/Game.yaml",
    },
    // Steam 客户端登录和下载例外；优先使用“国内_Game”。
    "Baa_SteamCN": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_SteamCN.yaml",
      "path": "./Rules/Baa_SteamCN.yaml",
    },
    // Steam 商店、社区及相关资源；使用“国外_Game”，优先于国内 IP 直连。
    "Baa_SteamStore": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_SteamStore.yaml",
      "path": "./Rules/Baa_SteamStore.yaml",
    },
    // blackmatrix7 Steam 国内服务补充；位于自定义 Steam 商店规则之后，使用“国内_Game”。
    "SteamCN": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/SteamCN/SteamCN.yaml",
      "path": "./ruleset/blackmatrix7/SteamCN.yaml",
    },
    // blackmatrix7 Epic 服务规则；classical 类型 YAML，使用“国内_Game”。
    "Epic": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/Epic/Epic.yaml",
      "path": "./ruleset/blackmatrix7/Epic.yaml",
    },
    // 爱奇艺、哔哩哔哩服务域名与指定 IP；使用“番剧出差”，优先于国内 IP 直连。
    "Baa_Streaming": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_Streaming.yaml",
      "path": "./Rules/Baa_Streaming.yaml",
    },
    // 自定义国内服务域名；使用“关闭代理”，默认 DIRECT。
    "Baa_CN": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_CN.yaml",
      "path": "./Rules/Baa_CN.yaml",
    },
    // Claude 等其他 AI、创作和开发服务；使用 Ai智能。GPT、Google 单独维护。
    "Baa_Agent": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_Agent.yaml",
      "path": "./Rules/Baa_Agent.yaml",
    },
    // 通用国外网站、DNS 服务、基础设施与工具；使用“开启代理”，不固定美国节点。
    "Baa_USA": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_USA.yaml",
      "path": "./Rules/Baa_USA.yaml",
    },
    // 本机、局域网与时间同步；DIRECT。
    "Baa_System": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url":
        "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_System.yaml",
      "path": "./Rules/Baa_System.yaml",
    },
    // 动画疯与番剧补充域名；使用“番剧分流”，优先于国内 IP 直连。
    "Baa_Final": {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "interval": 86400,
      "proxy": "开启代理",
      "header": {
        "User-Agent": ["Clash/1.17.0"],
        "Cache-Control": ["no-cache"],
      },
      "url": "https://raw.githubusercontent.com/lovedeath88/clash_script/main/Rules/Baa_Final.yaml",
      "path": "./Rules/Baa_Final.yaml",
    },
  };

  // 6. 匹配顺序。条件从上到下生效；策略在这里指定，规则文件只保存匹配条件。
  config["rules"] = [
    // 私有目标保留直连；常用 STUN/TURN 端口不区分应用，不能覆盖任意端口。
    "GEOSITE,private,DIRECT",
    "GEOIP,LAN,DIRECT,no-resolve",
    // 相同条件紧跟 REJECT：节点不支持 UDP 时，禁止继续落到国内直连或兜底规则。
    "RULE-SET,Baa_STUN,开启代理",
    "RULE-SET,Baa_STUN,REJECT",
    // 其余本机、时间同步和通信服务按日常规则处理。
    "RULE-SET,Baa_System,DIRECT",
    "RULE-SET,Baa_Communication,DIRECT",
    // 专用服务按 GPT、Google 的选择分流。
    "RULE-SET,GPT,GPT",
    "RULE-SET,Google,Google",
    // Steam：登录/下载例外 → 商店/社区 → 上游补充，全部优先于国内 IP 直连。
    "RULE-SET,Baa_SteamCN,国内_Game",
    "RULE-SET,Baa_SteamStore,国外_Game",
    "RULE-SET,SteamCN,国内_Game",
    // 番剧服务优先：爱奇艺/哔哩哔哩 → 番剧出差，动画疯等 → 番剧分流。
    "RULE-SET,Baa_Streaming,番剧出差",
    "RULE-SET,Baa_Final,番剧分流",
    // 国内目的 IP 直连，自定义国内业务由后面的 Baa_CN 补充。
    "GEOIP,CN,DIRECT",
    "DOMAIN-SUFFIX,raw.githubusercontent.com,开启代理",
    // 广告、隐私、国内业务及其他服务分类。
    "RULE-SET,reject,广告拦截",
    "RULE-SET,Privacy,隐私保护",
    "RULE-SET,Baa_CN,关闭代理",
    "RULE-SET,Baa_USA,开启代理",
    "RULE-SET,Baa_Agent,Ai智能",
    "RULE-SET,Epic,国内_Game",
    "RULE-SET,Game,国外_Game",
    // 公共代理规则补充分流，最后使用“黑白名单”的选择。
    "RULE-SET,Proxy,开启代理",
    "RULE-SET,GFW,开启代理",
    "RULE-SET,telegramcidr,开启代理",
    "RULE-SET,tld-not-cn,开启代理",
    "MATCH,黑白名单",
  ];

  return config;
}
