import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { ART_STYLE_CATEGORIES, ART_STYLES, ART_STYLE_ASSET_VERSION } from '../shared/patterns/catalog.mjs';
import { resolve } from 'node:path';
import { createShowcaseProjects } from '../shared/showcases/index.mjs';
import {
  SITE_ORIGIN,
  SEARCH_BOTS,
  TRAINING_BOTS,
  SHOWCASE_SLUGS,
  buildRobotsTxt,
  buildSitemapXml,
  buildLlmsTxt,
  buildLlmsFullTxt,
  buildHomeJsonLd,
  getShowcaseSlug,
} from '../shared/seo.mjs';

const ROOT = process.cwd();
const showcases = createShowcaseProjects();

test('robots.txt が純ASCIIで検索・AI検索ボットを許可しAI学習ボットを拒否する', () => {
  const txt = buildRobotsTxt();
  assert.match(txt, /^[\x00-\x7F]*$/, 'robots.txt は ASCII のみである必要があります');
  for (const bot of SEARCH_BOTS) {
    assert.ok(txt.includes(`User-agent: ${bot}`), `SEARCH_BOT ${bot} が含まれていません`);
  }
  for (const bot of TRAINING_BOTS) {
    assert.ok(txt.includes(`User-agent: ${bot}`), `TRAINING_BOT ${bot} が含まれていません`);
  }
  assert.ok(txt.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`));
  assert.ok(txt.includes(`# llms.txt: ${SITE_ORIGIN}/llms.txt`));
  // TRAINING_BOTS ブロックが Disallow: / を持つこと
  const trainBlock = txt.split('# AI training crawlers: disallowed.')[1]?.split('# Default crawlers.')[0] || '';
  assert.ok(trainBlock.includes('Disallow: /'));
});

test('sitemap.xml が / と /guide/ と全9作品の計11URLを網羅している', () => {
  const xml = buildSitemapXml(showcases);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 11);
  assert.ok(locs.includes(`${SITE_ORIGIN}/`));
  assert.ok(locs.includes(`${SITE_ORIGIN}/guide/`));
  for (const p of showcases) {
    assert.ok(locs.includes(`${SITE_ORIGIN}/works/${getShowcaseSlug(p)}/`));
  }
});

test('llms.txt / llms-full.txt が全9作品を網羅し退役見本を含まない', () => {
  const shortTxt = buildLlmsTxt(showcases);
  const fullTxt = buildLlmsFullTxt(showcases);
  for (const p of showcases) {
    assert.ok(shortTxt.includes(p.title), `llms.txt に ${p.title} がありません`);
    assert.ok(fullTxt.includes(p.title), `llms-full.txt に ${p.title} がありません`);
    assert.ok(fullTxt.includes(`${SITE_ORIGIN}/works/${getShowcaseSlug(p)}/`));
  }
  for (const retired of ['snow-tuner', 'rare-book', '雪山', '稀覯本']) {
    assert.ok(!shortTxt.includes(retired), `llms.txt に退役見本 ${retired} が混入しています`);
    assert.ok(!fullTxt.includes(retired), `llms-full.txt に退役見本 ${retired} が混入しています`);
  }
});

test('buildHomeJsonLd が SoftwareApplication / ItemList / FAQPage を正しく出力する', () => {
  const ld = buildHomeJsonLd(showcases);
  assert.equal(ld['@context'], 'https://schema.org');
  const types = ld['@graph'].map((n) => n['@type']);
  assert.deepEqual(types, ['SoftwareApplication', 'ItemList', 'FAQPage']);
  const list = ld['@graph'].find((n) => n['@type'] === 'ItemList');
  assert.equal(list.itemListElement.length, 9);
  const faq = ld['@graph'].find((n) => n['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 6);
});

test('dist/ ビルド成果物（index・guide・works 9本・_headers）が単一h1・canonical・有効JSON-LDを満たす', async () => {
  const htmlTargets = [
    'dist/index.html',
    'dist/guide/index.html',
    ...Object.values(SHOWCASE_SLUGS).map((slug) => `dist/works/${slug}/index.html`),
  ];
  for (const rel of htmlTargets) {
    const html = await readFile(resolve(ROOT, rel), 'utf8');
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    assert.equal(h1Count, 1, `${rel} の <h1> は1つである必要があります (actual=${h1Count})`);
    assert.ok(html.includes('<link rel="canonical" href="https://story-graph.srapps.us/'), `${rel} に canonical がありません`);
    assert.ok(html.includes('name="apple-itunes-app" content="app-id=6851334432"'), `${rel} に Smart App Banner メタがありません`);
    const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.ok(ldMatches.length >= 1, `${rel} に JSON-LD がありません`);
    for (const m of ldMatches) {
      const parsed = JSON.parse(m[1]);
      assert.equal(parsed['@context'], 'https://schema.org', `${rel} の JSON-LD context が不正です`);
    }
  }

  const headers = await readFile(resolve(ROOT, 'dist/_headers'), 'utf8');
  assert.ok(headers.includes('/shared/*'));
  assert.ok(headers.includes('/js/*'));
  assert.ok(headers.includes('X-Robots-Tag: noindex'));

  // ヘッダー右側（.topbar-right）に構成ガイドへのリンクがあること
  const indexHtml = await readFile(resolve(ROOT, 'dist/index.html'), 'utf8');
  const topbarRightMatch = /<div class="topbar-right">([\s\S]*?)<\/div>/.exec(indexHtml);
  assert.ok(topbarRightMatch, 'dist/index.html に .topbar-right がありません');
  assert.ok(topbarRightMatch[1].includes('id="link-guide"'), '.topbar-right に id="link-guide" がありません');
  assert.ok(topbarRightMatch[1].includes('href="/guide/"'), '.topbar-right に href="/guide/" がありません');

  // /guide/ に全12アートスタイルの名称・サンプル画像が掲載され、実ファイルも dist/ に存在すること
  const guideHtml = await readFile(resolve(ROOT, 'dist/guide/index.html'), 'utf8');
  assert.equal(ART_STYLE_CATEGORIES.length, 4);
  for (const cat of ART_STYLE_CATEGORIES) {
    assert.ok(guideHtml.includes(cat.label), `/guide/ にカテゴリ ${cat.label} がありません`);
  }
  assert.equal(ART_STYLES.length, 12);
  for (const st of ART_STYLES) {
    assert.ok(guideHtml.includes(st.label), `/guide/ に ${st.label} がありません`);
    assert.ok(guideHtml.includes(`src="${st.sampleImage}?v=${ART_STYLE_ASSET_VERSION}"`), `/guide/ に ${st.sampleImage}?v=${ART_STYLE_ASSET_VERSION} の画像がありません`);
    assert.ok(existsSync(resolve(ROOT, 'dist', st.sampleImage.slice(1))), `dist${st.sampleImage} が存在しません`);
  }
});
