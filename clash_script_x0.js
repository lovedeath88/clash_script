function main(config) {
  // 所有自定义匹配条件集中维护在 Rules/，DNS 也引用同一规则集。
  const repository = "https://raw.githubusercontent.com/lovedeath88/clash_script/main";
  const detectionDomains = ["browserleaks.com", "browserleaks.org", "browserleaks.net", "ipcheck.ing", "every1dns.net"];
  const foreignStunHosts = ["stun.l.google.com", "stun1.l.google.com", "stun2.l.google.com", "stun3.l.google.com", "stun4.l.google.com", "stun.voip.blackberry.com", "global.stun.twilio.com", "stun.cloudflare.com"];
  const internationalDns = (group) => ["https://1.1.1.1/dns-query#" + group, "https://8.8.4.4/dns-query#" + group];
  const domesticDns = ["https://223.5.5.5/dns-query", "https://doh.pub/dns-query"];

  // ====================== 基础配置 ======================
  config["ipv6"] = false;
  // 启用进程识别，确保桌面端 Codex/ChatGPT 流量命中 AI 规则集。
  config["find-process-mode"] = "strict";
  config["geodata-mode"] = true;

  // ====================== 国内外 DNS 分流 ======================
  if (!config["dns"]) config["dns"] = {};
  config["dns"]["enable"] = true;
  config["dns"]["listen"] = "127.0.0.1:1053";
  config["dns"]["ipv6"] = false;
  config["dns"]["enhanced-mode"] = "fake-ip";
  config["dns"]["fake-ip-range"] = "198.18.0.1/16";
  config["dns"]["fake-ip-filter-mode"] = "blacklist";
  config["dns"]["fake-ip-filter"] = [
    "+.every1dns.net",
    "stun.*.*","stun.l.google.com","+.lan","+.local",
    "*.microsoft.com","*.windows.com","*.xboxlive.com",
    "dns.msftncsi.com","www.gstatic.com","*.nvidia.com",
    "*.steamcontent.com","*.steamcommunity.com",
    "*.steampowered.com","*.steamstatic.com",
    "+.msftconnecttest.com","+.msftncsi.com",
    "localhost.ptlogin2.qq.com","localhost.sec.qq.com",
    "+.in-addr.arpa","+.ip6.arpa",
    "time.*.com","time.*.gov","pool.ntp.org",
    "localhost.work.weixin.qq.com"
  ];
  config["dns"]["default-nameserver"] = ["223.5.5.5","114.114.114.114"]; // 初始引导DNS（纯IP）
  config["dns"]["nameserver"] = internationalDns("开启代理"); // 默认DNS（国际，通过代理查询）
  config["dns"]["proxy-server-nameserver"] = domesticDns; // 代理域名解析DNS（国内DoH）
  config["dns"]["direct-nameserver"] = domesticDns; // 直连流量DNS（国内DoH）
  config["dns"]["nameserver-policy"] = {
    "geosite:private,cn": domesticDns,
    "rule-set:GPT": internationalDns("GPT"),
    "rule-set:Google": internationalDns("Google"),
    ...Object.fromEntries(detectionDomains.map(domain => ["+." + domain, internationalDns("开启代理")])),
    ...Object.fromEntries(foreignStunHosts.map(host => [host, internationalDns("开启代理")])),
    // 避免该探针经 Cloudflare 返回回环地址；仍跟随通用代理。
    "+.every1dns.net": ["https://8.8.4.4/dns-query#开启代理"]
  };
  config["dns"]["respect-rules"] = true;

  if (!config["rules"]) config["rules"] = [];

  // Windows TUN：同时接管 UDP/TCP DNS，限制多网卡 DNS 外发。
  config["tun"] = {...(config["tun"] || {}), "strict-route": true, "dns-hijack": ["any:53", "tcp://any:53"]};

  // ====================== 代理组配置 ======================
  // ==================== 不禁用倍率模式 ======================
  const groupBaseOption = {
    "interval": 180,
    "timeout": 3000,
    "url": "https://www.google.com/generate_204",
    "lazy": true,
    "max-failed-times": 3,
    "hidden": false,
  };

  config["proxy-groups"] = [
    {"name": "GPT", "type": "select", "proxies": ["开启代理", "🇺🇸美国测速⚡", "🇺🇸美国手动", "🇯🇵日本手动", "🇯🇵日本轮转🔁", "🇸🇬新加坡轮转🔁", "Ai智能"], "icon": repository + "/icon/GPT.png"},
    {"name": "Google", "type": "select", "proxies": ["开启代理", "🇯🇵日本手动", "🇯🇵日本轮转🔁", "🇸🇬新加坡轮转🔁", "🇺🇸美国手动", "🇺🇸美国测速⚡"], "icon": repository + "/icon/Google.png"},
    {
      ...groupBaseOption,
      "name": "Ai智能",
      "type": "select",
      "proxies": ["🇯🇵日本轮转🔁", "🇸🇬新加坡轮转🔁", "🇺🇸美国测速⚡", "🇺🇸美国手动", "🇯🇵日本测速⚡", "🇯🇵日本手动", "🇹🇼台湾测速⚡", "🇹🇼台湾手动", "🇸🇬新加坡测速⚡", "🇸🇬新加坡手动", "关闭代理", "开启代理"],
      "icon": repository + "/icon/Ai.png"
    },
    {
      ...groupBaseOption,
      "name": "开启代理",
      "type": "select",
      "proxies": ["DIRECT", "🇭🇰香港轮转🔁", "🇺🇸美国轮转🔁", "🇯🇵日本轮转🔁", "🇸🇬新加坡轮转🔁", "🇭🇰香港测速⚡", "🇭🇰香港手动", "🇯🇵日本测速⚡", "🇯🇵日本手动", "🇰🇷韩国测速⚡", "🇺🇸美国测速⚡", "🇺🇸美国手动", "🇸🇬新加坡测速⚡", "🇹🇼台湾测速⚡", "🇹🇼台湾手动"],
      "icon": repository + "/icon/Airport.png"
    },
    {
      ...groupBaseOption,
      "name": "广告拦截",
      "type": "select",
      "proxies": ["REJECT", "关闭代理"],
      "icon": repository + "/icon/adguard.png"
    },
    {
      ...groupBaseOption,
      "name": "隐私保护",
      "type": "select",
      "proxies": ["REJECT", "关闭代理"],
      "icon": repository + "/icon/Ip.png"
    },
    {
      ...groupBaseOption,
      "name": "关闭代理",
      "type": "select",
      "proxies": ["DIRECT", "开启代理"],
      "icon": repository + "/icon/China.png"
    },
    {
      ...groupBaseOption,
      "name": "番剧出差",
      "type": "select",
      "proxies": ["关闭代理", "🇭🇰香港测速⚡"],
      "icon": repository + "/icon/bilibili.png"
    },
    {
      ...groupBaseOption,
      "name": "番剧分流",
      "type": "select",
      "proxies": ["关闭代理", "🇭🇰香港测速⚡", "🇹🇼台湾测速⚡"],
      "icon": repository + "/icon/Fallback.png"
    },
    {
      ...groupBaseOption,
      "name": "国内_Game",
      "type": "select",
      "proxies": ["关闭代理", "开启代理"],
      "icon": repository + "/icon/Game.png"
    },
    {
      ...groupBaseOption,
      "name": "国外_Game",
      "type": "select",
      "proxies": ["关闭代理", "开启代理", "🇭🇰香港测速⚡", "🇸🇬新加坡测速⚡"],
      "icon": repository + "/icon/Steam.png"
    },
    {
      ...groupBaseOption,
      "name": "国外网站",
      "type": "select",
      "include-all": true,
      "filter": "(?i)^(?!.*(?:HK|hk|🇭🇰|hongkong|港|JP|jp|🇯🇵|Japan|日本|KR|kr|🇰🇷|korea|韩国|TW|tw|🇹🇼|Taiwan|台湾|US|us|🇺🇸|America|美国|SG|sg|🇸🇬|singapore|新加坡|🏷|t\\.me)).*",
      "proxies": ["开启代理", "关闭代理"],
      "icon": repository + "/icon/GitHub.png"
    },
    {
      ...groupBaseOption,
      "name": "黑白名单",
      "type": "select",
      "proxies": ["开启代理", "关闭代理", "🇭🇰香港测速⚡"],
      "icon": repository + "/icon/Select.png"
    },
    // 故障回退组：按顺序选择可用节点，30 秒为健康检查间隔，并非定时更换 IP。
    {
      ...groupBaseOption,
      "name": "🇭🇰香港轮转🔁",
      "type": "fallback",
      "interval": 30,
      "lazy": false,
      "include-all": true,
      "filter": "(?i)^(?=.*(?:HK|hk|🇭🇰|hongkong|港))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇺🇸美国轮转🔁",
      "type": "fallback",
      "interval": 30,
      "lazy": false,
      "include-all": true,
      "filter": "(?i)^(?=.*(?:US|us|🇺🇸|America|美国))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇯🇵日本轮转🔁",
      "type": "fallback",
      "interval": 30,
      "lazy": false,
      "include-all": true,
      "filter": "(?i)^(?=.*(?:JP|jp|🇯🇵|Japan|日本))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇸🇬新加坡轮转🔁",
      "type": "fallback",
      "interval": 30,
      "lazy": false,
      "include-all": true,
      "filter": "(?i)^(?=.*(?:SG|sg|🇸🇬|singapore|新加坡))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇭🇰香港测速⚡",
      "type": "url-test",
      "hidden": true,
      "include-all": true,
      "filter": "(?i)^(?=.*(?:HK|hk|🇭🇰|hongkong|港))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇯🇵日本测速⚡",
      "type": "url-test",
      "hidden": true,
      "include-all": true,
      "filter": "(?i)^(?=.*(?:JP|jp|🇯🇵|Japan|日本))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇰🇷韩国测速⚡",
      "type": "url-test",
      "hidden": true,
      "include-all": true,
      "filter": "(?i)^(?=.*(?:KR|kr|🇰🇷|korea|韩国))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇺🇸美国测速⚡",
      "type": "url-test",
      "hidden": true,
      "include-all": true,
      "filter": "(?i)^(?=.*(?:US|us|🇺🇸|America|美国))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇸🇬新加坡测速⚡",
      "type": "url-test",
      "hidden": true,
      "include-all": true,
      "filter": "(?i)^(?=.*(?:SG|sg|🇸🇬|singapore|新加坡))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇹🇼台湾测速⚡",
      "type": "url-test",
      "hidden": true,
      "include-all": true,
      "filter": "(?i)^(?=.*(?:TW|tw|🇹🇼|Taiwan|台湾))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇭🇰香港手动",
      "type": "select",
      "include-all": true,
      "hidden": false,
      "filter": "(?i)^(?=.*(?:HK|hk|🇭🇰|hongkong|港))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇺🇸美国手动",
      "type": "select",
      "include-all": true,
      "hidden": false,
      "filter": "(?i)^(?=.*(?:US|us|🇺🇸|America|美国))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇯🇵日本手动",
      "type": "select",
      "include-all": true,
      "hidden": false,
      "filter": "(?i)^(?=.*(?:JP|jp|🇯🇵|Japan|日本))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇹🇼台湾手动",
      "type": "select",
      "include-all": true,
      "hidden": false,
      "filter": "(?i)^(?=.*(?:TW|tw|🇹🇼|Taiwan|台湾))(?!.*(?:倍|流量|x)).*$"
    },
    {
      ...groupBaseOption,
      "name": "🇸🇬新加坡手动",
      "type": "select",
      "include-all": true,
      "hidden": false,
      "filter": "(?i)^(?=.*(?:SG|sg|🇸🇬|singapore|新加坡))(?!.*(?:倍|流量|x)).*$"
    },
  ];

  // 无法按地区识别的新机场节点，也可以直接手动选择。
  const allNodes = {name: "全部节点", type: "select", "include-all": true, icon: repository + "/icon/Select.png"};
  const firstRegion = config["proxy-groups"].findIndex(group => group.type === "fallback");
  config["proxy-groups"].splice(firstRegion, 0, allNodes);
  for (const name of ["开启代理", "GPT", "Google", "Ai智能"]) {
    config["proxy-groups"].find(group => group.name === name).proxies.push("全部节点");
  }

  // 规则集通用配置（统一更新频率与格式）
  const ruleProviderCommon = {
    "type": "http",
    "format": "yaml",
    "interval": 86400,
    "user-agent": "Clash/1.17.0"
  };

  // 本仓库规则统一入口；文件名和下载地址保持兼容。
  const localRuleProvider = (file) => ({
    ...ruleProviderCommon, behavior: "classical",
    url: repository + "/Rules/" + file + ".yaml", path: "./Rules/" + file + ".yaml"
  });
  // 规则集配置
  const ruleProviders = {
    GPT: localRuleProvider("Baa_GPT"),
    Google: localRuleProvider("Baa_Google"),
    "reject": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://raw.githubusercontent.com/privacy-protection-tools/anti-AD/master/anti-ad-clash.yaml",
      "path": "./ruleset/anti-AD/anti-ad-clash.yaml"
    },
    "applications": {
      ...ruleProviderCommon,
      "behavior": "classical",
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/applications.txt",
      "path": "./ruleset/loyalsoldier/applications.yaml"
    },
    "GFW": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/gfw.txt",
      "path": "./ruleset/loyalsoldier/GFW.yaml"
    },
    "Proxy": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/proxy.txt",
      "path": "./ruleset/loyalsoldier/Proxy.yaml"
    },
    "tld-not-cn": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/tld-not-cn.txt",
      "path": "./ruleset/loyalsoldier/tld-not-cn.yaml"
    },
    "telegramcidr": {
      ...ruleProviderCommon,
      "behavior": "ipcidr",
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/telegramcidr.txt",
      "path": "./ruleset/loyalsoldier/telegramcidr.yaml"
    },
    "cncidr": {
      ...ruleProviderCommon,
      "behavior": "ipcidr",
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/cncidr.txt",
      "path": "./ruleset/loyalsoldier/cncidr.yaml"
    },
    "direct": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/direct.txt",
      "path": "./ruleset/loyalsoldier/direct.yaml"
    },
    "Privacy": {
      ...ruleProviderCommon,
      "behavior": "classical",
      "url": "https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/Privacy/Privacy_Classical.yaml",
      "path": "./ruleset/blackmatrix7/Privacy.yaml"
    },
    "Game": {
      ...ruleProviderCommon,
      "behavior": "classical",
      "url": "https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/Game/Game.yaml",
      "path": "./ruleset/blackmatrix7/Game.yaml"
    },
    "SteamCN": {
      ...ruleProviderCommon,
      "behavior": "classical",
      "url": "https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/SteamCN/SteamCN.yaml",
      "path": "./ruleset/blackmatrix7/SteamCN.yaml"
    },
    "Epic": {
      ...ruleProviderCommon,
      "behavior": "classical",
      "url": "https://cdn.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/Epic/Epic.yaml",
      "path": "./ruleset/blackmatrix7/Epic.yaml"
    },
    "BilibiliHMT": {
      ...ruleProviderCommon,
      "behavior": "classical",
      "format": "text",
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/BilibiliHMT.list",
      "path": "./ruleset/ACL4SSR/BilibiliHMT.yaml"
    },
    "LAN": {
      ...ruleProviderCommon,
      "behavior": "classical",
      "format": "text",
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/LocalAreaNetwork.list",
      "path": "./ruleset/ACL4SSR/LAN.yaml"
    },
    "Baa_CN": localRuleProvider("Baa_CN"),
    "Baa_Agent": localRuleProvider("Baa_Agent"),
    "Baa_USA": localRuleProvider("Baa_USA"),
    "Baa_System": localRuleProvider("Baa_System"),
    "Baa_Final": localRuleProvider("Baa_Final"),
  };

  // 规则列表（按优先级排序）
  // GPT 与 Google 独立选组；国内直连，检测及国外 STUN 仍跟随“开启代理”。
  const rules = [
    "GEOSITE,private,DIRECT",
    "GEOIP,LAN,DIRECT,no-resolve",
    "RULE-SET,Baa_System,DIRECT",
    "PROCESS-NAME,Weixin.exe,DIRECT",
    "PROCESS-NAME,WeChat.exe,DIRECT",
    "PROCESS-NAME,WeChatAppEx.exe,DIRECT",
    "PROCESS-NAME,WXWork.exe,DIRECT",
    "PROCESS-NAME,WXWorkWeb.exe,DIRECT",
    "PROCESS-NAME,WeCom.exe,DIRECT",
    "PROCESS-NAME,wecom-agent.exe,DIRECT",
    // 已知国外 STUN 优先于 Google；微信进程直连优先于此。
    ...foreignStunHosts.map(host => "DOMAIN," + host + ",开启代理"),
    "RULE-SET,GPT,GPT",
    "RULE-SET,Google,Google",
    ...detectionDomains.map(domain => "DOMAIN-SUFFIX," + domain + ",开启代理"),
    "GEOSITE,CN,DIRECT",
    "RULE-SET,direct,DIRECT",
    "GEOIP,CN,DIRECT,no-resolve",
    "AND,((NETWORK,UDP),(DST-PORT,3478),(GEOIP,CN)),DIRECT",
    "AND,((NETWORK,UDP),(DST-PORT,3478)),开启代理",
    "AND,((NETWORK,UDP),(DST-PORT,3479),(GEOIP,CN)),DIRECT",
    "AND,((NETWORK,UDP),(DST-PORT,3479)),开启代理",
    "AND,((NETWORK,UDP),(DST-PORT,19302),(GEOIP,CN)),DIRECT",
    "AND,((NETWORK,UDP),(DST-PORT,19302)),开启代理",
    "AND,((NETWORK,UDP),(DST-PORT,19305),(GEOIP,CN)),DIRECT",
    "AND,((NETWORK,UDP),(DST-PORT,19305)),开启代理",
    "DOMAIN-SUFFIX,raw.githubusercontent.com,开启代理",
    "RULE-SET,reject,广告拦截",
    "RULE-SET,Privacy,隐私保护",
    "RULE-SET,Baa_CN,关闭代理",
    "RULE-SET,Baa_USA,开启代理",
    "RULE-SET,Baa_Agent,Ai智能",
    "RULE-SET,BilibiliHMT,番剧出差",
    "RULE-SET,SteamCN,国内_Game",
    "RULE-SET,Epic,国内_Game",
    "RULE-SET,Game,国外_Game",
    "RULE-SET,applications,关闭代理,no-resolve",
    "RULE-SET,Proxy,开启代理",
    "RULE-SET,GFW,开启代理",
    "RULE-SET,telegramcidr,开启代理",
    "RULE-SET,cncidr,关闭代理,no-resolve",
    "RULE-SET,Baa_Final,番剧分流",
    "RULE-SET,tld-not-cn,开启代理",
    "MATCH,黑白名单"
];

  config["rule-providers"] = ruleProviders;
  config["rules"] = rules;
  return config;
}
