// 静的公開（Cloudflare Pages）向け ブラウザ実行エンジン＋任意 BYOK（APIキーはブラウザ内のみ保存）

import { NODE_TYPES } from '../../shared/node-registry.mjs';
import {
  compileNodeExecution,
  topologicalOrder,
  markDownstreamStale,
} from '../../shared/graph-engine.mjs';
import {
  createEdition,
  sendScenarioToSpecialists,
  returnSpecialistToScenario,
  getRoundTripStatus,
  applyDiagnosisRevision,
} from '../../shared/roundtrip.mjs';
import { createStarterProject, createBlankProject } from '../../shared/presets.mjs';
import { demoGenerate } from '../../shared/demo-engine.mjs';

const BYOK_STORAGE_KEY = 'storygraph_byok_keys';

export function getByokKeys(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return { gemini: '', openai: '', anthropic: '' };
  try {
    const parsed = JSON.parse(storage.getItem(BYOK_STORAGE_KEY) || '{}');
    return {
      gemini: String(parsed.gemini || '').trim(),
      openai: String(parsed.openai || '').trim(),
      anthropic: String(parsed.anthropic || '').trim(),
    };
  } catch {
    return { gemini: '', openai: '', anthropic: '' };
  }
}

export function setByokKey(providerId, key, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!['gemini', 'openai', 'anthropic'].includes(providerId)) {
    throw new Error(`未対応のプロバイダです: ${providerId}`);
  }
  const current = getByokKeys(storage);
  current[providerId] = String(key || '').trim();
  if (storage) {
    storage.setItem(BYOK_STORAGE_KEY, JSON.stringify(current));
  }
  return current;
}

export function clearByokKeys(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (storage) {
    storage.removeItem(BYOK_STORAGE_KEY);
  }
  return { gemini: '', openai: '', anthropic: '' };
}

export function getBrowserProviderStatus(keysOverride = null) {
  const keys = keysOverride || getByokKeys();
  return {
    ok: true,
    mode: 'static',
    paidApiEnabled: true,
    defaultProvider: 'demo',
    recommendedCli: 'demo',
    providers: [
      {
        id: 'demo',
        label: 'デモ即生成（課金ゼロ・標準）',
        kind: 'free',
        icon: '⚡',
        available: true,
        note: '登録不要・通信0・待機0秒。全パラメータと因果の背骨・診断を反映した出力＆SVG設定画を生成',
      },
      {
        id: 'gemini',
        label: 'Gemini API（ご自身のキー）',
        kind: 'byok',
        icon: '✨',
        available: Boolean(keys.gemini),
        hasKey: Boolean(keys.gemini),
        note: keys.gemini
          ? 'キー保存済み（このブラウザから Google API へ直接送信）'
          : '下のキー設定欄から Gemini API キーを登録すると利用できます',
      },
      {
        id: 'openai',
        label: 'OpenAI API（ご自身のキー）',
        kind: 'byok',
        icon: '🧠',
        available: Boolean(keys.openai),
        hasKey: Boolean(keys.openai),
        note: keys.openai
          ? 'キー保存済み（このブラウザから OpenAI API へ直接送信）'
          : '下のキー設定欄から OpenAI API キーを登録すると利用できます',
      },
      {
        id: 'anthropic',
        label: 'Claude API（ご自身のキー）',
        kind: 'byok',
        icon: '💬',
        available: Boolean(keys.anthropic),
        hasKey: Boolean(keys.anthropic),
        note: keys.anthropic
          ? 'キー保存済み（このブラウザから Anthropic API へ直接送信）'
          : '下のキー設定欄から Claude API キーを登録すると利用できます',
      },
    ],
  };
}

function buildImageGuidanceResult(compiled, providerLabel) {
  return demoGenerate(compiled).then((demo) => ({
    value: `${demo.value}\n\n※ブラウザ版 ${providerLabel} はテキスト生成に対応しています。設定画・コンセプトアートは「画像プロンプトをコピー」で外部画像生成ツールに貼り、作成画像をドラッグ＆ドロップで差し替えできます。`,
    image: demo.image,
    origin: `${providerLabel}（SVGプレビュー）`,
  }));
}

export async function runBrowserProvider(providerId, compiled, fetchImpl = fetch, keysOverride = null) {
  if (!providerId || providerId === 'demo') {
    return demoGenerate(compiled);
  }

  const keys = keysOverride || getByokKeys();

  if (providerId === 'gemini') {
    if (!keys.gemini) throw new Error('Gemini APIキーが設定されていません。「AI接続」から入力してください。');
    if (compiled.medium === 'image') return buildImageGuidanceResult(compiled, 'Gemini');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(keys.gemini)}`;
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: compiled.prompt }] }],
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini APIエラー (${res.status}): ${errText.slice(0, 140)}`);
    }
    const data = await res.json();
    const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
    if (!text) throw new Error('Gemini APIから空の応答が返りました。');
    return { value: text, origin: 'Gemini API（BYOK）' };
  }

  if (providerId === 'openai') {
    if (!keys.openai) throw new Error('OpenAI APIキーが設定されていません。「AI接続」から入力してください。');
    if (compiled.medium === 'image') return buildImageGuidanceResult(compiled, 'OpenAI');
    const res = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${keys.openai}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: compiled.prompt }],
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`OpenAI APIエラー (${res.status}): ${errText.slice(0, 140)}`);
    }
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('OpenAI APIから空の応答が返りました。');
    return { value: text, origin: 'OpenAI API（BYOK）' };
  }

  if (providerId === 'anthropic') {
    if (!keys.anthropic) throw new Error('Claude APIキーが設定されていません。「AI接続」から入力してください。');
    if (compiled.medium === 'image') return buildImageGuidanceResult(compiled, 'Claude');
    const res = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': keys.anthropic,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-latest',
        max_tokens: 4096,
        messages: [{ role: 'user', content: compiled.prompt }],
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Claude APIエラー (${res.status}): ${errText.slice(0, 140)}`);
    }
    const data = await res.json();
    const text = (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
    if (!text) throw new Error('Claude APIから空の応答が返りました。');
    return { value: text, origin: 'Claude API（BYOK）' };
  }

  throw new Error(`未知のAIプロバイダです: ${providerId}`);
}

async function execSingle(project, boardKind, nodeId, providerId, fetchImpl, keysOverride) {
  const board = project.boards[boardKind];
  if (!board) throw new Error(`ボードが見つかりません: ${boardKind}`);
  const node = board.nodes.find((n) => n.id === nodeId);
  if (!node) throw new Error(`ノードが見つかりません: ${nodeId}`);
  const def = NODE_TYPES[node.type];
  if (!def || (def.medium !== 'text' && def.medium !== 'image')) {
    throw new Error('このノードは入力／設定ノードです。生成ノードを選んでください。');
  }
  const compiled = compileNodeExecution(project, boardKind, nodeId);
  const result = await runBrowserProvider(providerId, compiled, fetchImpl, keysOverride);
  node.output = result.value || '';
  if (def.medium === 'image' && result.image) node.image = result.image;
  node.origin = result.origin || providerId;
  node.stale = false;
  node.lastRunAt = new Date().toISOString();
  markDownstreamStale(board, nodeId, false);
  project.updatedAt = node.lastRunAt;
  return { node, compiled, result };
}

async function execBoard(project, boardKind, options, fetchImpl, keysOverride) {
  const board = project.boards[boardKind];
  if (!board) throw new Error(`ボードが見つかりません: ${boardKind}`);
  const providerId = options.provider || 'demo';
  const onlyStaleOrEmpty = options.onlyStaleOrEmpty !== false;
  const targetIds = options.targetNodeIds || null;
  const order = topologicalOrder(board, targetIds);
  const executed = [];
  for (const node of order) {
    const def = NODE_TYPES[node.type];
    if (!def || (def.medium !== 'text' && def.medium !== 'image')) continue;
    const hasOutput = def.medium === 'image' ? Boolean(node.image) : Boolean(node.output?.trim());
    if (onlyStaleOrEmpty && hasOutput && !node.stale) continue;
    const step = await execSingle(project, boardKind, node.id, providerId, fetchImpl, keysOverride);
    executed.push({ nodeId: node.id, label: node.label, medium: def.medium, origin: step.result.origin });
  }
  return { executed, project };
}

export function createBrowserApi(store, options = {}) {
  const fetchImpl = options.fetchImpl || (typeof fetch !== 'undefined' ? fetch : null);
  const getKeys = options.getKeys || (() => getByokKeys());

  const loadTarget = async (draftProject) => {
    if (!draftProject?.id) throw new Error('作品IDが見つかりません。');
    if (draftProject.boards) return structuredClone(draftProject);
    const existing = await store.get(draftProject.id);
    if (!existing) throw new Error('作品が見つかりません。');
    return existing;
  };

  return {
    status: async () => getBrowserProviderStatus(getKeys()),

    listProjects: async () => ({
      projects: await store.listSummaries(),
    }),

    getProject: async (id) => {
      const p = await store.get(id);
      if (!p) throw new Error('作品が見つかりません。');
      return { project: p, roundtrip: getRoundTripStatus(p) };
    },

    createProject: async (payload = {}) => {
      let project;
      if (payload.mode === 'blank') {
        project = createBlankProject(payload.title);
      } else if (payload.mode === 'import' && payload.project?.boards) {
        project = structuredClone(payload.project);
        project.id = `proj-${crypto.randomUUID().slice(0, 8)}`;
        project.showcase = false;
      } else if (payload.mode === 'remix' && payload.sourceId) {
        const src = await store.get(payload.sourceId);
        if (!src) throw new Error('リミックス元の作品が見つかりません。');
        project = structuredClone(src);
        project.id = `proj-${crypto.randomUUID().slice(0, 8)}`;
        project.title = payload.title || `${src.title}（リミックス）`;
        project.showcase = false;
        project.badge = 'リミックス';
      } else {
        project = createStarterProject(Number(payload.presetIndex || 0));
        if (payload.title?.trim()) project.title = payload.title.trim();
      }
      const saved = await store.save(project);
      return { project: saved };
    },

    saveProject: async (project) => {
      if (!project?.boards) throw new Error('不正なプロジェクトデータです。');
      const saved = await store.save(project);
      return { project: saved, roundtrip: getRoundTripStatus(saved) };
    },

    deleteProject: async (id) => {
      const removed = await store.remove(id);
      if (!removed) throw new Error('作品が見つかりません。');
      return { ok: true };
    },

    runNode: async (project, boardKind, nodeId, provider = 'demo') => {
      const target = await loadTarget(project);
      const out = await execSingle(target, boardKind, nodeId, provider, fetchImpl, getKeys());
      const saved = await store.save(target);
      return {
        project: saved,
        node: out.node,
        origin: out.result.origin,
        promptPreview: out.compiled.prompt,
      };
    },

    runBoard: async (project, boardKind, provider = 'demo', opts = {}) => {
      const target = await loadTarget(project);
      const out = await execBoard(target, boardKind, { provider, ...opts }, fetchImpl, getKeys());
      const saved = await store.save(out.project);
      return {
        project: saved,
        executed: out.executed,
        roundtrip: getRoundTripStatus(saved),
      };
    },

    saveEdition: async (project, boardKind, nodeIds, title) => {
      const target = await loadTarget(project);
      const ed = createEdition(target, boardKind, nodeIds, title);
      const saved = await store.save(target);
      return { edition: ed, project: saved, roundtrip: getRoundTripStatus(saved) };
    },

    sendToSpecialists: async (project, editionId, targets = ['character', 'world']) => {
      const target = await loadTarget(project);
      const targetId = editionId || [...target.editions].filter((e) => e.kind === 'scenario').sort((a, b) => b.number - a.number)[0]?.id;
      if (!targetId) throw new Error('送信できるシナリオ版がまだありません。先にシナリオを保存してください。');
      const updated = sendScenarioToSpecialists(target, targetId, targets);
      const saved = await store.save(target);
      return { updated, project: saved, roundtrip: getRoundTripStatus(saved) };
    },

    returnToScenario: async (project, editionId) => {
      const target = await loadTarget(project);
      const out = returnSpecialistToScenario(target, editionId, { attachPriorScenario: true });
      const saved = await store.save(target);
      return { ...out, project: saved, roundtrip: getRoundTripStatus(saved) };
    },

    applyRevision: async (project, sourceNodeId, targetKind = 'auto', provider = 'demo', autoRun = true) => {
      const target = await loadTarget(project);
      const revision = applyDiagnosisRevision(target, sourceNodeId, targetKind);
      let executed = [];
      if (autoRun) {
        const out = await execBoard(target, 'scenario', { provider, onlyStaleOrEmpty: true }, fetchImpl, getKeys());
        executed = out.executed;
      }
      const saved = await store.save(target);
      return {
        revision,
        executed,
        project: saved,
        roundtrip: getRoundTripStatus(saved),
      };
    },
  };
}
