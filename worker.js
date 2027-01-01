// 抖音解析接口（部署到 Cloudflare Workers）
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const ORIGIN = 'https://htofviola.github.io'; // 改成你的 GitHub Pages 站点域名
const HOSTS = /(^|\.)(douyin\.com|iesdouyin\.com|snssdk\.com|douyinpic\.com|douyinvod\.com|zjcdn\.com|byteimg\.com)$/;

export default {
  async fetch(req) {
    const u = new URL(req.url);
    const cors = {
      'Access-Control-Allow-Origin': ORIGIN,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Range, Content-Type',
      'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges',
      'Vary': 'Origin'
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'GET') return Response.json({ error: '仅支持 GET 请求。' }, { status: 405, headers: cors });
    const target = u.searchParams.get('url');
    try {
      if (!target) throw new Error('缺少 url 参数。');
      if (u.pathname === '/dl') return await proxy(req, target, cors);
      if (u.pathname !== '/') return Response.json({ error: '接口路径不存在。' }, { status: 404, headers: cors });
      return Response.json(await parse(target), { headers: cors });
    } catch (e) {
      return Response.json({ error: e.message }, { headers: cors });
    }
  }
};

// 跟随短链接，取作品编号
async function findId(link) {
  for (let i = 0; i < 5; i++) {
    const current = new URL(link);
    if (current.protocol !== 'https:' || !HOSTS.test(current.hostname)) {
      throw new Error('只支持 HTTPS 抖音分享链接。');
    }
    const m = link.match(/(video|note|slides)\/(\d+)|modal_id=(\d+)/);
    if (m) return { kind: m[1] && m[1] !== 'video' ? 'note' : 'video', id: m[2] || m[3] };
    if (!HOSTS.test(current.hostname)) break;
    const r = await fetch(link, { redirect: 'manual', headers: { 'User-Agent': UA } });
    const next = r.headers.get('Location');
    if (!next) break;
    link = new URL(next, link).href;
  }
  throw new Error('没找到作品编号，请检查分享链接。');
}

// 申请访客 Cookie
async function getCookie() {
  try {
    const r = await fetch('https://ttwid.bytedance.com/ttwid/union/register/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ region: 'cn', aid: 1768, needFid: false, service: 'www.ixigua.com', migrate_info: { ticket: '', source: 'node' }, cbUrlProtocol: 'https', union: true })
    });
    return r.headers.get('set-cookie')?.match(/ttwid=[^;]+/)?.[0] || '';
  } catch (e) {
    return '';
  }
}

async function parse(link) {
  const { kind, id } = await findId(link);
  const headers = { 'User-Agent': UA, Referer: 'https://www.douyin.com/', Cookie: await getCookie() };
  let item;
  for (const host of ['www.iesdouyin.com', 'm.douyin.com']) {
    const html = await (await fetch(`https://${host}/share/${kind}/${id}/`, { headers })).text();
    const json = html.match(/window\._ROUTER_DATA\s*=\s*([\s\S]*?)<\/script>/)?.[1];
    if (!json) continue;
    const data = JSON.parse(json.trim().replace(/;$/, ''));
    item = Object.values(data.loaderData || {}).find(v => v?.videoInfoRes)?.videoInfoRes.item_list?.[0];
    if (item) break;
  }
  if (!item) throw new Error('抖音没有返回作品数据（可能被风控，或作品不公开）。');
  const media = item.images?.length
    ? item.images.map(i => ({ type: 'photo', url: i.url_list.find(x => x.includes('.jpeg')) || i.url_list[0] }))
    : [{ type: 'video', url: item.video.play_addr.url_list[0].replace('playwm', 'play'), poster: item.video.cover?.url_list?.[0] || '' }];
  return { id, desc: item.desc, author: item.author?.nickname || '', media };
}

// 转发图片和视频，支持分段加载
async function proxy(req, target, cors) {
  if (!target) throw new Error('缺少媒体地址。');
  const t = new URL(target);
  if (t.protocol !== 'https:' || !HOSTS.test(t.hostname)) throw new Error('不支持的媒体地址。');
  const headers = { 'User-Agent': UA, Referer: 'https://www.douyin.com/' };
  if (req.headers.has('Range')) headers.Range = req.headers.get('Range');
  const r = await fetch(t, { headers });
  const out = new Headers(cors);
  for (const k of ['Content-Type', 'Content-Length', 'Content-Range', 'Accept-Ranges'])
    if (r.headers.has(k)) out.set(k, r.headers.get(k));
  return new Response(r.body, { status: r.status, headers: out });
}
