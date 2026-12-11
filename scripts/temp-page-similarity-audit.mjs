#!/usr/bin/env node
/**
 * temp-page-similarity-audit.mjs — 温度页重复度审计（退场名单的唯一判据来源）
 *
 * 口径（2026-12-11 定稿，四条约束）：
 *   ① 比正文不比文件：取线上 SSR 输出的 <main> 可见正文（rendered strip），不用 locales/*.json
 *   ② 阈值先定死：words < 800 且 数字归一化后 3-gram Jaccard >= 0.95 才进退场名单
 *   ③ 只抹数字不抹场景词：把 [0-9]+ 全部丢弃，保留单位（°C/°F/Gas Mark）与场景词
 *   ④ 只出名单，不改 sitemap、不改内链（那两步单独做，且必须一起做）
 *
 * 用法：
 *   HTTPS_PROXY=http://127.0.0.1:20890 node scripts/temp-page-similarity-audit.mjs
 *   ... --limit 8     # 只跑前 8 条，先看分布
 *   ... --dry-run     # 只列目标 URL，不联网
 */
import fs from 'fs';
import path from 'path';
import https from 'https';
import { HttpsProxyAgent } from 'https-proxy-agent';

const argv = process.argv.slice(2);
const has = n => argv.includes('--' + n);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };

const SITE = 'https://ctofconverter.com';
const PROXY = opt('proxy', process.env.HTTPS_PROXY || process.env.https_proxy || '');
const LIMIT = parseInt(opt('limit', '0'), 10);
const WORD_MAX = 800;      // 约束②：词数阈值
const SIM_MIN = 0.95;      // 约束②：相似度阈值
const agent = PROXY ? new HttpsProxyAgent(PROXY) : undefined;

// ---------- 目标清单：sitemap 里所有数字型温度页 ----------
const sitemap = fs.readFileSync(path.join('public', 'sitemap.xml'), 'utf8');
const slugs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(m => m[1].replace(SITE, '').replace(/^\//, ''))
  .filter(s => /^\d[\d.-]*(?:c|f)-to-[cf]$/.test(s));
const targets = (LIMIT > 0 ? slugs.slice(0, LIMIT) : slugs).map(s => SITE + '/' + s);
console.log(`目标页：${targets.length} 条（sitemap 数字型温度页）`);
if (has('dry-run')) { targets.forEach(u => console.log('  ' + u)); process.exit(0); }

// ---------- 抓取 ----------
function get(url, hop = 0) {
  return new Promise((resolve, reject) => {
    https.get(url, { agent, timeout: 40000, headers: { 'user-agent': 'ctofconverter-audit/1.0' } }, r => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location && hop < 3) {
        r.resume();
        return resolve(get(new URL(r.headers.location, url).href, hop + 1));
      }
      let d = '';
      r.setEncoding('utf8');
      r.on('data', c => (d += c));
      r.on('end', () => resolve({ status: r.statusCode, body: d }));
    }).on('error', reject).on('timeout', function () { this.destroy(new Error('timeout')); });
  });
}

// ---------- rendered strip ----------
function stripMain(html) {
  let h = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<head[\s\S]*?<\/head>/gi, ' ');
  const s = h.indexOf('<main');
  const e = h.lastIndexOf('</main>');
  if (s >= 0 && e > s) h = h.slice(s, e);
  return h
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------- 约束③：只抹数字 ----------
const tokensOf = text =>
  (text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || []);   // 纯数字不匹配 → 被丢弃；单位/场景词保留

const shinglesOf = (toks, n = 3) => {
  const set = new Set();
  for (let i = 0; i + n <= toks.length; i++) set.add(toks.slice(i, i + n).join(' '));
  return set;
};
const jaccard = (a, b) => {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
};

// ---------- 主流程 ----------
const pages = [];
const CONC = 4;
let idx = 0;
async function worker() {
  while (idx < targets.length) {
    const url = targets[idx++];
    try {
      const { status, body } = await get(url);
      const text = stripMain(body);
      const toks = tokensOf(text);
      pages.push({ url, slug: url.replace(SITE + '/', ''), status, words: toks.length, sh: shinglesOf(toks), bag: new Set(toks) });
      process.stdout.write(`\r  抓取 ${pages.length}/${targets.length} …`);
    } catch (e) {
      pages.push({ url, slug: url.replace(SITE + '/', ''), error: e.message });
    }
  }
}
await Promise.all(Array.from({ length: CONC }, worker));
console.log('');

const ok = pages.filter(p => !p.error);
const rows = ok.map(p => {
  let best = { sim: 0, slug: '' };
  let best1 = { sim: 0, slug: '' };   // 诊断用：1-gram 词袋相似度（不判名单，只用来排除「3-gram 低估」）
  for (const q of ok) {
    if (q === p) continue;
    const s = jaccard(p.sh, q.sh);
    if (s > best.sim) best = { sim: s, slug: q.slug };
    const s1 = jaccard(p.bag, q.bag);
    if (s1 > best1.sim) best1 = { sim: s1, slug: q.slug };
  }
  return { slug: p.slug, words: p.words, maxSim: +best.sim.toFixed(4), nearest: best.slug,
           maxSim1: +best1.sim.toFixed(4), nearest1: best1.slug };
}).sort((a, b) => b.maxSim - a.maxSim);

const exitList = rows.filter(r => r.words < WORD_MAX && r.maxSim >= SIM_MIN);

console.log('\n=== 全部温度页（按最近邻 3-gram 相似度降序）===');
console.log('words  3gram  1gram  slug                          nearest(3gram)');
for (const r of rows) {
  console.log(String(r.words).padStart(5), ' ', r.maxSim.toFixed(3), ' ', r.maxSim1.toFixed(3), '  ', r.slug.padEnd(28), r.nearest);
}
console.log(`\n=== 退场名单（words<${WORD_MAX} 且 maxSim>=${SIM_MIN}）：${exitList.length} 条 ===`);
exitList.forEach(r => console.log(`  ${r.slug}  words=${r.words} sim=${r.maxSim} ≈ ${r.nearest}`));

const outPath = path.join('docs', 'data', new Date().toISOString().slice(0, 10).replace(/-/g, '') + '__temp-page-similarity.json');
fs.writeFileSync(outPath, JSON.stringify({
  generated_at: new Date().toISOString(),
  thresholds: { word_max: WORD_MAX, sim_min: SIM_MIN, metric: 'jaccard-3gram-normalized', strip: 'main-tag' },
  total: rows.length,
  exit_list: exitList,
  rows,
  errors: pages.filter(p => p.error),
}, null, 2));
console.log(`\n归档：${outPath}`);
