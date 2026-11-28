import { test } from 'node:test';
import assert from 'node:assert/strict';
import yaml from 'js-yaml';
import worker from '../worker/src/index.js';

test('Worker rejects non-GET requests and missing subscription configuration', async () => {
  assert.equal((await worker.fetch(new Request('https://example.test', { method: 'POST' }), {})).status, 405);
  assert.equal((await worker.fetch(new Request('https://example.test'), {})).status, 500);
});

test('Worker uses the same domestic and foreign routing as the Verge extension', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(yaml.dump({ proxies: [{
    name: '日本 test', type: 'ss', server: '127.0.0.1', port: 1234,
    cipher: 'aes-128-gcm', password: 'test', udp: true,
  }] }));
  try {
    const response = await worker.fetch(new Request('https://example.test'), { SUB_URL: 'https://subscription.test' });
    assert.equal(response.status, 200);
    const config = yaml.load(await response.text());
    assert.ok(config.rules.includes('RULE-SET,Google,Google'));
    assert.ok(config.rules.includes('RULE-SET,GPT,GPT'));
    assert.ok(config.rules.includes('PROCESS-NAME,Weixin.exe,DIRECT'));
    assert.ok(!config['proxy-groups'].some(g => ['Google服务', 'DNS检测', 'WebRTC代理'].includes(g.name)));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
