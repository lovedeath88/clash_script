import yaml from 'js-yaml';

import { main } from './transform.generated.mjs';

function parseSubscription(text) {
  let decoded = text;

  try {
    const base64Test = text.replace(/\s/g, '');
    if (/^[A-Za-z0-9+/=]+$/.test(base64Test) && base64Test.length > 50) {
      const bytes = Uint8Array.from(atob(base64Test), c => c.charCodeAt(0));
      decoded = new TextDecoder().decode(bytes);
    }
  } catch {}

  try {
    const parsed = yaml.load(decoded);
    if (parsed && typeof parsed === 'object') {
      return parsed;
    }
  } catch {}

  if (decoded.includes('ss://') || decoded.includes('vmess://') || decoded.includes('trojan://') || decoded.includes('vless://')) {
    throw new Error('订阅内容是代理链接格式（ss:///vmess://等），不是 Clash YAML 格式。请使用机场提供的 Clash 订阅链接');
  }

  throw new Error('无法解析订阅内容，请提供 Clash YAML 格式订阅');
}

export default {
  async fetch(request, env, ctx) {
    if (request.method !== 'GET') {
      return new Response('Method not allowed', { status: 405 });
    }

    const subUrl = env.SUB_URL;
    if (!subUrl) {
      return new Response('SUB_URL 未配置', { status: 500 });
    }

    try {
      const resp = await fetch(subUrl);
      if (!resp.ok) {
        return new Response(`拉取订阅失败: HTTP ${resp.status} ${resp.statusText}`, { status: 502 });
      }

      const text = await resp.text();
      if (!text || text.length < 50) {
        return new Response(`订阅内容为空或太短 (${text?.length || 0} 字节)`, { status: 502 });
      }

      let config = parseSubscription(text);

      config = main(config);

      const output = yaml.dump(config, {
        indent: 2,
        lineWidth: -1,
        noRefs: true,
        sortKeys: false,
      });

      return new Response(output, {
        headers: {
          'Content-Type': 'text/yaml; charset=utf-8',
          'Content-Disposition': 'attachment; filename="config.yaml"',
          'Cache-Control': 'no-cache',
        },
      });
    } catch (err) {
      return new Response(`转换失败: ${err.message}\n\n请检查订阅地址是否有效，或机场是否支持 Clash 订阅格式`, { status: 502 });
    }
  },
};
