// StoryGraph 静的ビルドスクリプト（Cloudflare Pages 向け dist/ 生成・ゼロ依存 Node 22 ESM）
import { rm, mkdir, cp, readFile, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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
  const htmlPath = join(DIST_DIR, 'index.html');
  const html = await readFile(htmlPath, 'utf8');
  if (!html.includes('name="storygraph-mode"')) {
    const injected = html.replace(
      '<meta name="theme-color" content="#E60012">',
      '<meta name="theme-color" content="#E60012">\n  <meta name="storygraph-mode" content="static">',
    );
    await writeFile(htmlPath, injected, 'utf8');
  }

  // Cloudflare Pages セキュリティ & キャッシュヘッダー
  const headers = [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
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
    'js/browser-store.mjs',
    'js/browser-runner.mjs',
    'js/native-bridge.mjs',
    'js/ads.mjs',
    'shared/demo-engine.mjs',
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
