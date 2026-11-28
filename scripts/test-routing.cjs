const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');

for (const file of ['clash_script_x.js', 'clash_script_x0.js']) {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx);
  const config = JSON.parse(JSON.stringify(ctx.main({ proxies: [
    { name: '日本 test', type: 'ss', server: '127.0.0.1', port: 1234, cipher: 'aes-128-gcm', password: 'test', udp: true },
    { name: '香港 test', type: 'ss', server: '127.0.0.1', port: 1235, cipher: 'aes-128-gcm', password: 'test', udp: true },
  ] })));
  const index = (rule) => { const i = config.rules.indexOf(rule); assert.ok(i >= 0, rule); return i; };
  test(`${file}: detection services follow the main proxy and AI services are separate`, () => {
    for (const domain of ['browserleaks.com', 'ipcheck.ing', 'every1dns.net']) {
      assert.ok(index(`DOMAIN-SUFFIX,${domain},开启代理`) < index('GEOSITE,CN,DIRECT'));
    }
    for (const host of ['stun.l.google.com', 'stun.voip.blackberry.com', 'global.stun.twilio.com', 'stun.cloudflare.com']) {
      assert.ok(index(`DOMAIN,${host},开启代理`) < index('GEOSITE,CN,DIRECT'));
    }
    assert.ok(config.rules.every(rule => !/,(Google服务|DNS检测|WebRTC代理)(,|$)/u.test(rule)));
    assert.ok(config.dns.nameserver.every(server => server.endsWith('#开启代理')));
    assert.deepEqual(config.dns['nameserver-policy']['+.every1dns.net'], ['https://8.8.4.4/dns-query#开启代理']);
    assert.ok(config.dns['fake-ip-filter'].includes('+.every1dns.net'));
    for (const name of ['GPT', 'Google']) {
      assert.ok(index(`RULE-SET,${name},${name}`) < index('GEOSITE,CN,DIRECT'));
      assert.ok(index(`RULE-SET,${name},${name}`) < index('RULE-SET,Baa_Agent,Ai智能'));
      assert.equal(config['rule-providers'][name].type, 'inline');
    }
    assert.ok(config['rule-providers'].GPT.payload.includes('DOMAIN-SUFFIX,chatgpt.com'));
    assert.ok(config['rule-providers'].Google.payload.includes('DOMAIN-SUFFIX,googleapis.com'));
    assert.ok(config.dns['nameserver-policy']['+.openai.com'].every(x => x.endsWith('#GPT')));
    assert.ok(config.dns['nameserver-policy']['+.google.com'].every(x => x.endsWith('#Google')));
    for (const [name, process] of [['GPT', 'Codex.exe'], ['GPT', 'ChatGPT.exe'], ['Google', 'Antigravity.exe']]) {
      const pattern = config['rule-providers'][name].payload.find(x => x.startsWith('PROCESS-NAME-REGEX,')).slice(19).replace('(?i)', '');
      assert.ok(new RegExp(pattern, 'i').test(process), `${name} must match ${process}`);
    }
    for (const servers of Object.values(config.dns['nameserver-policy'])) {
      assert.ok(servers.every(server => !/#(Google服务|DNS检测|WebRTC代理)$/u.test(server)));
    }
  });
  test(`${file}: domestic calling stays direct, STUN is not globally blocked`, () => {
    assert.ok(index('PROCESS-NAME,Weixin.exe,DIRECT') < index('GEOSITE,CN,DIRECT'));
    assert.ok(index('PROCESS-NAME,WXWork.exe,DIRECT') < index('GEOSITE,CN,DIRECT'));
    assert.ok(index('GEOIP,CN,DIRECT') < index('RULE-SET,tld-not-cn,开启代理'));
    assert.ok(config.rules.every(rule => !/DST-PORT,(3478|3479|19302|19305|443).*REJECT/u.test(rule)));
  });
  test(`${file}: groups stay portable, ordered and internally consistent`, () => {
    if (file === 'clash_script_x0.js') assert.equal(config['mixed-port'], undefined);
    else assert.equal(config['mixed-port'], 7897);
    const names = config['proxy-groups'].map(g => g.name);
    assert.deepEqual(names.slice(0, 2), ['GPT', 'Google']);
    assert.ok(['Google服务', 'DNS检测', 'WebRTC代理'].every(n => !names.includes(n)));
    const rotations = ['🇭🇰香港轮转🔁', '🇺🇸美国轮转🔁', '🇯🇵日本轮转🔁', '🇸🇬新加坡轮转🔁'];
    const first = names.indexOf(rotations[0]);
    assert.deepEqual(names.slice(first, first + 4), rotations);
    const enabled = config['proxy-groups'].find(g => g.name === '开启代理');
    assert.deepEqual(enabled.proxies.slice(0, 5), ['DIRECT', ...rotations]);
    const known = new Set([...names, ...config.proxies.map(p => p.name), 'DIRECT', 'REJECT']);
    for (const g of config['proxy-groups']) for (const target of g.proxies || []) assert.ok(known.has(target), target);
    assert.equal(config['rule-providers'].applications.behavior, 'classical');
    assert.equal(config['rule-providers'].SteamCN.behavior, 'classical');
    assert.equal(config['rule-providers'].Epic.behavior, 'classical');
  });
}
