// マルチプロバイダ統合ルーター＆有償API安全ガード
import { demoGenerate } from '../../shared/demo-engine.mjs';
import { probeClaudeCli, claudeCliGenerate } from './claude-cli.mjs';
import { probeCodexCli, codexCliGenerate } from './codex-cli.mjs';
import { probeGeminiCli, geminiCliGenerate } from './gemini-cli.mjs';
import { anthropicApiGenerate } from './anthropic-api.mjs';
import { geminiApiGenerate } from './gemini-api.mjs';
import { openaiApiGenerate } from './openai-api.mjs';

export function paidApiAllowed(env = process.env) {
  return env.STORYGRAPH_ENABLE_PAID_API === '1';
}

export async function getProvidersStatus(env = process.env, probes = { probeClaudeCli, probeCodexCli, probeGeminiCli }) {
  const [claudeCli, codexCli, geminiCli] = await Promise.all([
    probes.probeClaudeCli(),
    probes.probeCodexCli(),
    probes.probeGeminiCli(),
  ]);
  const paidEnabled = paidApiAllowed(env);

  const list = [
    {
      id: 'demo',
      label: 'デモ即生成（課金ゼロ）',
      kind: 'free',
      icon: '⚡',
      available: true,
      note: 'トークン消費0・待機0秒。全パラメータと往復照会を反映した日本語出力＆SVG設定画を生成',
    },
    {
      id: 'claude-cli',
      label: 'Claude CLI（通常サブスク枠）',
      kind: 'subscription',
      icon: '🧠',
      available: claudeCli.installed && claudeCli.loggedIn !== false,
      version: claudeCli.version,
      note: !claudeCli.installed
        ? '未検出（claude コマンドが必要）'
        : claudeCli.loggedIn === false
          ? `検出済み (${claudeCli.version}) — ターミナルで \`claude auth login\` を実行すると利用できます`
          : `ローカル検出＆認証済み (${claudeCli.version})。APIキー不使用で稼働`,
    },
    {
      id: 'codex-cli',
      label: 'Codex CLI（ChatGPT枠）',
      kind: 'subscription',
      icon: '🎨',
      available: codexCli.installed && codexCli.loggedIn,
      note: codexCli.loggedIn ? 'ChatGPTログイン検出済み（画像生成対応）' : '未検出または未ログイン',
    },
    {
      id: 'gemini-cli',
      label: 'Gemini CLI（通常枠）',
      kind: 'subscription',
      icon: '✨',
      available: geminiCli.installed,
      version: geminiCli.version,
      note: geminiCli.installed ? `ローカル検出済み (${geminiCli.version})` : '未検出（gemini コマンドが必要）',
    },
    {
      id: 'anthropic',
      label: 'Claude API（有償）',
      kind: 'paid',
      icon: '🔒',
      available: paidEnabled && Boolean(env.ANTHROPIC_API_KEY),
      hasKey: Boolean(env.ANTHROPIC_API_KEY),
      note: paidEnabled ? (env.ANTHROPIC_API_KEY ? '有効' : 'ANTHROPIC_API_KEY 未設定') : '安全ロック中（STORYGRAPH_ENABLE_PAID_API=1 で解放）',
    },
    {
      id: 'gemini',
      label: 'Gemini API（有償）',
      kind: 'paid',
      icon: '🔒',
      available: paidEnabled && Boolean(env.GEMINI_API_KEY || env.GOOGLE_API_KEY),
      hasKey: Boolean(env.GEMINI_API_KEY || env.GOOGLE_API_KEY),
      note: paidEnabled ? ((env.GEMINI_API_KEY || env.GOOGLE_API_KEY) ? '有効' : 'GEMINI_API_KEY 未設定') : '安全ロック中（STORYGRAPH_ENABLE_PAID_API=1 で解放）',
    },
    {
      id: 'openai',
      label: 'OpenAI API（有償）',
      kind: 'paid',
      icon: '🔒',
      available: paidEnabled && Boolean(env.OPENAI_API_KEY),
      hasKey: Boolean(env.OPENAI_API_KEY),
      note: paidEnabled ? (env.OPENAI_API_KEY ? '有効' : 'OPENAI_API_KEY 未設定') : '安全ロック中（STORYGRAPH_ENABLE_PAID_API=1 で解放）',
    },
  ];

  // 開発時は誤ってトークン消費しすぎないよう既定を demo にしつつ、利用可能な Claude CLI を推奨表示
  return {
    paidApiEnabled: paidEnabled,
    defaultProvider: 'demo',
    recommendedCli: (claudeCli.installed && claudeCli.loggedIn !== false) ? 'claude-cli' : codexCli.loggedIn ? 'codex-cli' : geminiCli.installed ? 'gemini-cli' : 'demo',
    providers: list,
  };
}

export async function runWithProvider(providerId, compiled, env = process.env, handlers = {}) {
  if (!providerId || providerId === 'demo') {
    return (handlers.demo || demoGenerate)(compiled);
  }
  if (providerId === 'claude-cli') {
    return (handlers['claude-cli'] || claudeCliGenerate)(compiled);
  }
  if (providerId === 'codex-cli') {
    return (handlers['codex-cli'] || codexCliGenerate)(compiled);
  }
  if (providerId === 'gemini-cli') {
    return (handlers['gemini-cli'] || geminiCliGenerate)(compiled);
  }
  if (['anthropic', 'gemini', 'openai'].includes(providerId)) {
    if (!paidApiAllowed(env)) {
      throw new Error('有償APIは安全ガードにより無効化されています。起動時に STORYGRAPH_ENABLE_PAID_API=1 を指定してください。');
    }
    if (providerId === 'anthropic') return (handlers.anthropic || anthropicApiGenerate)(compiled, env);
    if (providerId === 'gemini') return (handlers.gemini || geminiApiGenerate)(compiled, env);
    if (providerId === 'openai') return (handlers.openai || openaiApiGenerate)(compiled, env);
  }
  throw new Error(`未知のAIプロバイダです: ${providerId}`);
}
