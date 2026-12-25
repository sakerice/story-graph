// Claude Desktop 等向け .mcpb（MCP Bundle）ビルドスクリプト（ゼロ依存）
// 出力: dist-mcpb/story-graph.mcpb
import { cp, mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOL_DEFS } from '../mcp/tools.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT_DIR = resolve(ROOT, 'dist-mcpb');
const STAGE_DIR = resolve(OUT_DIR, 'stage');
const OUT_FILE = resolve(OUT_DIR, 'story-graph.mcpb');

async function main() {
  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(STAGE_DIR, { recursive: true });

  for (const dir of ['mcp', 'server', 'shared', 'public']) {
    await cp(resolve(ROOT, dir), resolve(STAGE_DIR, dir), { recursive: true });
  }

  // Capacitor 等のモバイル依存を含まない最小 package.json
  await writeFile(
    resolve(STAGE_DIR, 'package.json'),
    JSON.stringify({
      name: 'story-graph-mcp',
      version: '1.0.0',
      type: 'module',
      description: 'StoryGraph ローカル MCP サーバー＋ライブ同期スタジオ',
      engines: { node: '>=22' },
    }, null, 2) + '\n',
    'utf8',
  );

  const manifest = {
    manifest_version: '0.3',
    name: 'story-graph',
    display_name: 'StoryGraph',
    version: '1.0.0',
    description: 'シナリオ・キャラクター・世界観の3ボードをノードで設計し、手元の AI で執筆・構成チェック・往復連携まで行えるローカル創作スタジオです。',
    author: {
      name: 'SRApps Lab',
      url: 'https://story-graph.srapps.us',
    },
    homepage: 'https://story-graph.srapps.us',
    repository: {
      type: 'git',
      url: 'https://github.com/sakerice/story-graph.git',
    },
    server: {
      type: 'node',
      entry_point: 'mcp/index.mjs',
      mcp_config: {
        command: 'node',
        args: ['${__dirname}/mcp/index.mjs'],
        env: {
          STORYGRAPH_DATA_DIR: '${user_config.data_dir}',
        },
      },
    },
    user_config: {
      data_dir: {
        type: 'directory',
        title: '作品データの保存フォルダ',
        description: '未指定の場合はホームフォルダ内の .story-graph/projects を使用します。',
        required: false,
      },
    },
    tools: TOOL_DEFS.map((t) => ({ name: t.name, description: t.description })),
  };

  await writeFile(
    resolve(STAGE_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8',
  );

  execFileSync('zip', ['-qr', OUT_FILE, '.'], { cwd: STAGE_DIR, stdio: 'inherit' });
  await rm(STAGE_DIR, { recursive: true, force: true });

  const info = await stat(OUT_FILE);
  const mb = (info.size / (1024 * 1024)).toFixed(2);
  console.log(`MCPB 生成完了: dist-mcpb/story-graph.mcpb（${mb} MB）`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
