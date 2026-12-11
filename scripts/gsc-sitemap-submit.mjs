#!/usr/bin/env node
/**
 * gsc-sitemap-submit.mjs — 通过 GSC API 重新提交 sitemap（PUT /sitemaps/submit）
 *
 * 为什么要这个脚本：sitemap 改了之后 GSC 不会自己重读，必须再提交一次；
 * 而 GSC 界面提交要点三次，脚本化后可进闸门流程复用。
 *
 * 关键口径（2026-10-30 实测）：
 *   - sitemaps.submit 是 **PUT**，成功返回 **204**（不是 200；用 POST 会 404）
 *   - SA 必须是该站点的 Full 或 Owner，否则 403
 *
 * 用法（仓库根目录）：
 *   HTTPS_PROXY=http://127.0.0.1:20890 node scripts/gsc-sitemap-submit.mjs
 *   node scripts/gsc-sitemap-submit.mjs --sitemap https://ctofconverter.com/sitemap.xml --dry-run
 *
 * 代理优先级：--proxy > HTTPS_PROXY > https_proxy > 无（Node fetch 不读环境变量，这里显式挂 agent）。
 */
import fs from 'fs';
import path from 'path';
import { google } from 'googleapis';
import { HttpsProxyAgent } from 'https-proxy-agent';

const argv = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = argv.indexOf('--' + name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : dflt;
};
const has = name => argv.includes('--' + name);

const SITE = opt('site', 'https://ctofconverter.com/');           // 必须带尾斜杠，GSC 属性就是带斜杠的
const SITEMAP = opt('sitemap', 'https://ctofconverter.com/sitemap.xml');
const SA_PATH = opt('sa', 'ctofconverter-com-analytics-4f490974795a.json');
const PROXY = opt('proxy', process.env.HTTPS_PROXY || process.env.https_proxy || '');

if (!fs.existsSync(SA_PATH)) {
  console.error(`❌ 找不到 SA 文件：${SA_PATH}`);
  process.exit(1);
}
if (!SITEMAP.startsWith('https://') || !SITEMAP.includes('/sitemap')) {
  console.error(`❌ sitemap 地址不像 sitemap：${SITEMAP}`);
  process.exit(1);
}
if (has('dry-run')) {
  console.log('✅ dry-run 通过');
  console.log(`   site    = ${SITE}`);
  console.log(`   sitemap = ${SITEMAP}`);
  console.log(`   proxy   = ${PROXY || '(直连)'}`);
  process.exit(0);
}

const auth = new google.auth.GoogleAuth({
  keyFile: SA_PATH,
  scopes: ['https://www.googleapis.com/auth/webmasters'],
});
const client = await auth.getClient();
const sc = google.webmasters({ version: 'v3', auth: client });

if (PROXY) {
  sc.context._options.agent = new HttpsProxyAgent(PROXY);
  console.log(`🔌 代理：${PROXY}`);
}

try {
  await sc.sitemaps.submit({ siteUrl: SITE, feedpath: SITEMAP });
  console.log(`✅ 已提交：${SITEMAP}`);
  const r = await sc.sitemaps.list({ siteUrl: SITE });
  const sm = (r.data.sitemap || []).find(s => s.path === SITEMAP) || {};
  console.log('   回读：submitted=' + sm.contents?.[0]?.submitted + '  errors=' + (sm.errors ?? 0) +
              '  warnings=' + (sm.warnings ?? 0) + '  lastDownloaded=' + sm.lastDownloaded);
} catch (e) {
  const code = e?.response?.status;
  console.error(`❌ 提交失败（HTTP ${code ?? '?'}）：${e.message}`);
  if (code === 403) console.error('   403 = 该 SA 在站点上不是 Full/Owner');
  process.exit(1);
}
