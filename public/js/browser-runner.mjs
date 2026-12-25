// 静的公開・iOS（Capacitor）向け API ランナー
// 既定: StoryGraph AI（Cloudflare Worker 経由で Anthropic → Google Gemini 自動切替・Vertex 画像生成）
// 上級者向け（任意）: ご自身の API キー（BYOK）をこのブラウザ内（localStorage）にのみ保存して直接呼び出し
// ※ demo（ルールベース擬似生成）は品質基準未達のため廃止済み。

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

const BYOK_STORAGE_KEY = 'storygraph_byok_keys';
const CONSENT_STORAGE_KEY = 'storygraph_ai_consent_v1';
const PRODUCTION_API_ORIGIN = 'https://story-graph.srapps.us';

export function resolveAiApiBase() {
  if (typeof window === 'undefined' || !window.location) return '';
  const proto = String(window.location.protocol || '');
  if (proto === 'capacitor:' || proto === 'ionic:' || proto === 'file:') {
    return PRODUCTION_API_ORIGIN;
  }
  return '';
}

export function hasAiConsent(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return false;
  try {
    return storage.getItem(CONSENT_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAiConsent(accepted = true, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return accepted;
  try {
    if (accepted) storage.setItem(CONSENT_STORAGE_KEY, '1');
    else storage.removeItem(CONSENT_STORAGE_KEY);
  } catch {}
  return accepted;
}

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

export function getBrowserProviderStatus(keysOverride = null, remoteStatus = null) {
  const keys = keysOverride || getByokKeys();
  const textOk = remoteStatus?.text?.available !== false;
  const imgNote = remoteStatus?.image?.configured && remoteStatus.image.remaining !== null && remoteStatus.image.remaining !== undefined
    ? `（本日の画像生成 残り${remoteStatus.image.remaining}枚）`
    : '';

  return {
    ok: true,
    mode: 'static',
    paidApiEnabled: true,
    defaultProvider: 'storygraph-ai',
    recommendedCli: 'storygraph-ai',
    remoteStatus: remoteStatus || null,
    providers: [
      {
        id: 'storygraph-ai',
        label: 'StoryGraph AI（標準）',
        kind: 'free',
        icon: 'sparkles',
        available: textOk,
        note: textOk
          ? `API キー不要ですぐに使えます${imgNote}`
          : '現在ご利用上限に達しています。時間を置いて再度お試しください。',
      },
      {
        id: 'gemini',
        label: 'Gemini API（ご自身のキー）',
        kind: 'byok',
        icon: 'sparkles',
        available: Boolean(keys.gemini),
        hasKey: Boolean(keys.gemini),
        note: keys.gemini
          ? 'キー保存済み（端末から直接接続）'
          : '下の欄に API キーを入力すると利用できます',
      },
      {
        id: 'openai',
        label: 'OpenAI API（ご自身のキー）',
        kind: 'byok',
        icon: 'cpu',
        available: Boolean(keys.openai),
        hasKey: Boolean(keys.openai),
        note: keys.openai
          ? 'キー保存済み（端末から直接接続）'
          : '下の欄に API キーを入力すると利用できます',
      },
      {
        id: 'anthropic',
        label: 'Claude API（ご自身のキー）',
        kind: 'byok',
        icon: 'cpu',
        available: Boolean(keys.anthropic),
        hasKey: Boolean(keys.anthropic),
        note: keys.anthropic
          ? 'キー保存済み（端末から直接接続）'
          : '下の欄に API キーを入力すると利用できます',
      },
    ],
  };
}

function buildByokImageNotice(providerLabel) {
  throw new Error(
    `${providerLabel} の API キー接続はテキスト生成のみ対応しています。設定画は「StoryGraph AI」で生成するか、「画像プロンプトをコピー」から画像を差し替えてください。`,
  );
}

function parseDataUriImage(dataUrl) {
  const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  return m ? { mimeType: m[1], data: m[2] } : null;
}

function collectVisionImages(compiled, maxCount = 2) {
  const out = [];
  for (const img of compiled?.images || []) {
    if (out.length >= maxCount) break;
    const parsed = parseDataUriImage(img?.image);
    if (parsed) out.push({ label: img.label || '参考画像', ...parsed, dataUrl: img.image });
  }
  return out;
}

export async function runBrowserProvider(providerId, compiled, fetchImpl = fetch, keysOverride = null, options = {}) {
  const effectiveId = providerId || 'storygraph-ai';
  if (effectiveId === 'demo') {
    throw new Error('この生成方式は現在利用できません。「StoryGraph AI」をご利用ください。');
  }

  if (options.aiExecutor) {
    return options.aiExecutor(effectiveId, compiled);
  }

  if (effectiveId === 'storygraph-ai') {
    const apiBase = options.apiBase ?? resolveAiApiBase();
    const res = await fetchImpl(`${apiBase}/api/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: compiled.prompt,
        medium: compiled.medium,
        nodeType: compiled.nodeType,
        imageSlot: compiled.imageSlot || '',
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || data.error || `StoryGraph AI エラー (HTTP ${res.status})`);
    }
    if (compiled.medium === 'image') {
      if (!data.image) throw new Error('画像データが返りませんでした。');
      return { value: data.value || 'AI 画像生成で設定画を作成しました。', image: data.image, origin: data.origin || 'StoryGraph AI' };
    }
    if (!data.value) throw new Error('StoryGraph AI から空の応答が返りました。');
    return { value: data.value, origin: data.origin || 'StoryGraph AI' };
  }

  const keys = keysOverride || getByokKeys();
  const visionImages = collectVisionImages(compiled, 2);

  if (effectiveId === 'gemini') {
    if (!keys.gemini) throw new Error('Gemini APIキーが設定されていません。「AI接続」から入力してください。');
    if (compiled.medium === 'image') return buildByokImageNotice('Gemini');
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent';
    const parts = [
      { text: compiled.prompt },
      ...visionImages.map((img) => ({ inlineData: { mimeType: img.mimeType, data: img.data } })),
    ];
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': keys.gemini },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini APIエラー (${res.status}): ${errText.slice(0, 140)}`);
    }
    const data = await res.json();
    const text = (data.candidates?.[0]?.content?.parts || []).filter((p) => !p?.thought).map((p) => p.text || '').join('').trim();
    if (!text) throw new Error('Gemini APIから空の応答が返りました。');
    return { value: text, origin: 'Gemini API' };
  }

  if (effectiveId === 'openai') {
    if (!keys.openai) throw new Error('OpenAI APIキーが設定されていません。「AI接続」から入力してください。');
    if (compiled.medium === 'image') return buildByokImageNotice('OpenAI');
    const userContent = visionImages.length
      ? [
          { type: 'text', text: compiled.prompt },
          ...visionImages.map((img) => ({ type: 'image_url', image_url: { url: img.dataUrl, detail: 'low' } })),
        ]
      : compiled.prompt;
    const res = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${keys.openai}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: userContent }],
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`OpenAI APIエラー (${res.status}): ${errText.slice(0, 140)}`);
    }
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('OpenAI APIから空の応答が返りました。');
    return { value: text, origin: 'OpenAI API' };
  }

  if (effectiveId === 'anthropic') {
    if (!keys.anthropic) throw new Error('Claude APIキーが設定されていません。「AI接続」から入力してください。');
    if (compiled.medium === 'image') return buildByokImageNotice('Claude');
    const userContent = visionImages.length
      ? [
          ...visionImages.map((img) => ({
            type: 'image',
            source: { type: 'base64', media_type: img.mimeType, data: img.data },
          })),
          { type: 'text', text: compiled.prompt },
        ]
      : compiled.prompt;
    const res = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': keys.anthropic,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5-5',
        max_tokens: 4096,
        messages: [{ role: 'user', content: userContent }],
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Claude APIエラー (${res.status}): ${errText.slice(0, 140)}`);
    }
    const data = await res.json();
    const text = (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
    if (!text) throw new Error('Claude APIから空の応答が返りました。');
    return { value: text, origin: 'Claude API' };
  }

  throw new Error('指定された AI 接続先が見つかりません。');
}

async function execSingle(project, boardKind, nodeId, providerId, fetchImpl, keysOverride, runOpts = {}) {
  const board = project.boards[boardKind];
  if (!board) throw new Error(`ボードが見つかりません: ${boardKind}`);
  const node = board.nodes.find((n) => n.id === nodeId);
  if (!node) throw new Error(`ノードが見つかりません: ${nodeId}`);
  const def = NODE_TYPES[node.type];
  if (!def || (def.medium !== 'text' && def.medium !== 'image')) {
    throw new Error('このノードは入力／設定ノードです。生成ノードを選んでください。');
  }
  const compiled = compileNodeExecution(project, boardKind, nodeId);
  const result = await runBrowserProvider(providerId, compiled, fetchImpl, keysOverride, runOpts);
  node.output = result.value || '';
  if (def.medium === 'image' && result.image) node.image = result.image;
  node.origin = result.origin || providerId;
  node.stale = false;
  node.lastRunAt = new Date().toISOString();
  markDownstreamStale(board, nodeId, false);
  project.updatedAt = node.lastRunAt;
  return { node, compiled, result };
}

async function execBoard(project, boardKind, options, fetchImpl, keysOverride, runOpts = {}) {
  const board = project.boards[boardKind];
  if (!board) throw new Error(`ボードが見つかりません: ${boardKind}`);
  const providerId = options.provider || 'storygraph-ai';
  const onlyStaleOrEmpty = options.onlyStaleOrEmpty !== false;
  const targetIds = options.targetNodeIds || null;
  const order = topologicalOrder(board, targetIds);
  const executed = [];
  for (const node of order) {
    const def = NODE_TYPES[node.type];
    if (!def || (def.medium !== 'text' && def.medium !== 'image')) continue;
    const hasOutput = def.medium === 'image' ? Boolean(node.image) : Boolean(node.output?.trim());
    if (onlyStaleOrEmpty && hasOutput && !node.stale) continue;
    const step = await execSingle(project, boardKind, node.id, providerId, fetchImpl, keysOverride, runOpts);
    executed.push({ nodeId: node.id, label: node.label, medium: def.medium, origin: step.result.origin });
  }
  return { executed, project };
}

export function createBrowserApi(store, options = {}) {
  const fetchImpl = options.fetchImpl || (typeof fetch !== 'undefined' ? fetch : null);
  const getKeys = options.getKeys || (() => getByokKeys());
  const runOpts = {
    aiExecutor: options.aiExecutor || null,
    apiBase: options.apiBase,
  };

  const loadTarget = async (draftProject) => {
    if (!draftProject?.id) throw new Error('作品IDが見つかりません。');
    if (draftProject.boards) return structuredClone(draftProject);
    const existing = await store.get(draftProject.id);
    if (!existing) throw new Error('作品が見つかりません。');
    return existing;
  };

  return {
    status: async () => {
      let remoteStatus = null;
      if (fetchImpl && !runOpts.aiExecutor) {
        try {
          const base = runOpts.apiBase ?? resolveAiApiBase();
          const res = await fetchImpl(`${base}/api/ai/status`, { headers: { Accept: 'application/json' } });
          if (res.ok) remoteStatus = await res.json();
        } catch {}
      }
      return getBrowserProviderStatus(getKeys(), remoteStatus);
    },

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

    runNode: async (project, boardKind, nodeId, provider = 'storygraph-ai') => {
      const target = await loadTarget(project);
      const out = await execSingle(target, boardKind, nodeId, provider, fetchImpl, getKeys(), runOpts);
      const saved = await store.save(target);
      return {
        project: saved,
        node: out.node,
        origin: out.result.origin,
        promptPreview: out.compiled.prompt,
      };
    },

    runBoard: async (project, boardKind, provider = 'storygraph-ai', opts = {}) => {
      const target = await loadTarget(project);
      const out = await execBoard(target, boardKind, { provider, ...opts }, fetchImpl, getKeys(), runOpts);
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

    applyRevision: async (project, sourceNodeId, targetKind = 'auto', provider = 'storygraph-ai', autoRun = true) => {
      const target = await loadTarget(project);
      const revision = applyDiagnosisRevision(target, sourceNodeId, targetKind);
      let executed = [];
      if (autoRun) {
        const out = await execBoard(target, 'scenario', { provider, onlyStaleOrEmpty: true }, fetchImpl, getKeys(), runOpts);
        executed = out.executed;
      }
      const saved = await store.save(target);
      return { revision, executed, project: saved, roundtrip: getRoundTripStatus(saved) };
    },
  };
}
