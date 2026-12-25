// StoryGraph 静的ビルドスクリプト（Cloudflare Pages 向け dist/ 生成・ゼロ依存 Node 22 ESM）
import { rm, mkdir, cp, readFile, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createShowcaseProjects } from '../shared/showcases/index.mjs';
import {
  getShowcaseSlug,
  buildRobotsTxt,
  buildSitemapXml,
  buildLlmsTxt,
  buildLlmsFullTxt,
  buildHomeJsonLd,
  buildHomeCrawlableFallbackHtml,
  buildGuideHtml,
  buildWorkPageHtml,
} from '../shared/seo.mjs';

const ROOT_DIR = fileURLToPath(new URL('../', import.meta.url));
const PUBLIC_DIR = resolve(ROOT_DIR, 'public');
const SHARED_DIR = resolve(ROOT_DIR, 'shared');
const DIST_DIR = resolve(ROOT_DIR, 'dist');

async function countFiles(dir) {
  let total = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) total += await countFiles(full);
    else total += 1;
  }
  return total;
}

async function build() {
  await rm(DIST_DIR, { recursive: true, force: true });
  await mkdir(DIST_DIR, { recursive: true });

  await cp(PUBLIC_DIR, DIST_DIR, { recursive: true });
  await cp(SHARED_DIR, join(DIST_DIR, 'shared'), { recursive: true });

  // 静的ビルドであることを index.html に明示し、初回ロード時の /api/status 404 をゼロにする
  // 併せて構造化データ（JSON-LD）と非JSクローラー向け初期HTMLを注入する
  const showcases = createShowcaseProjects();
  const htmlPath = join(DIST_DIR, 'index.html');
  let html = await readFile(htmlPath, 'utf8');
  if (!html.includes('name="storygraph-mode"')) {
    html = html.replace(
      '<meta name="theme-color" content="#E60012">',
      '<meta name="theme-color" content="#E60012">\n  <meta name="storygraph-mode" content="static">',
    );
  }
  const homeJsonLd = JSON.stringify(buildHomeJsonLd(showcases), null, 2).replace(/</g, '\\u003c');
  if (!html.includes('application/ld+json')) {
    html = html.replace(
      '</head>',
      `  <script type="application/ld+json">\n${homeJsonLd}\n  </script>\n</head>`,
    );
  }
  html = html.replace(
    '<section id="view-playground" class="page-shell"></section>',
    `<section id="view-playground" class="page-shell">\n${buildHomeCrawlableFallbackHtml(showcases)}\n    </section>`,
  );
  await writeFile(htmlPath, html, 'utf8');

  // SEO / AIO 静的ファイル生成（robots.txt / sitemap.xml / llms.txt / llms-full.txt / guide / works）
  await writeFile(join(DIST_DIR, 'robots.txt'), buildRobotsTxt(), 'utf8');
  await writeFile(join(DIST_DIR, 'sitemap.xml'), buildSitemapXml(showcases), 'utf8');
  await writeFile(join(DIST_DIR, 'llms.txt'), buildLlmsTxt(showcases), 'utf8');
  await writeFile(join(DIST_DIR, 'llms-full.txt'), buildLlmsFullTxt(showcases), 'utf8');

  await mkdir(join(DIST_DIR, 'guide'), { recursive: true });
  await writeFile(join(DIST_DIR, 'guide', 'index.html'), buildGuideHtml(showcases), 'utf8');

  for (const project of showcases) {
    const slug = getShowcaseSlug(project);
    const workDir = join(DIST_DIR, 'works', slug);
    await mkdir(workDir, { recursive: true });
    await writeFile(join(workDir, 'index.html'), buildWorkPageHtml(project, showcases), 'utf8');
  }

  // Cloudflare Pages セキュリティ & キャッシュヘッダー
  const headers = [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '',
    '/shared/*',
    '  X-Robots-Tag: noindex',
    '',
    '/js/*',
    '  X-Robots-Tag: noindex',
    '',
    '/art/*',
    '  Cache-Control: public, max-age=86400',
    '',
  ].join('\n');
  await writeFile(join(DIST_DIR, '_headers'), headers, 'utf8');

  const required = [
    'index.html',
    'favicon.svg',
    '_headers',
    'app-ads.txt',
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    'llms-full.txt',
    'guide/index.html',
    'works/rakugo/index.html',
    'works/dragon/index.html',
    'works/clinic/index.html',
    'works/elevator/index.html',
    'works/bakery/index.html',
    'works/boots/index.html',
    'works/station/index.html',
    'works/proof/index.html',
    'works/harbor/index.html',
    'js/browser-store.mjs',
    'js/browser-runner.mjs',
    'js/native-bridge.mjs',
    'js/ads.mjs',
    'shared/story-patterns.mjs',
    'shared/node-registry.mjs',
    'shared/presets.mjs',
    'art/rakugo/scene-art.jpg',
    'art/dragon/scene-art.jpg',
    'art/clinic/scene-art.jpg',
    'art/bakery/scene-art.jpg',
    'art/elevator/scene-art.jpg',
    'art/boots/scene-art.jpg',
  ];
  for (const rel of required) {
    if (!existsSync(join(DIST_DIR, rel))) {
      throw new Error(`必須成果物が不足しています: dist/${rel}`);
    }
  }

  const total = await countFiles(DIST_DIR);
  console.log(`StoryGraph 静的ビルド完了: dist/（${total} ファイル）`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
